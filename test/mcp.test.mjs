// Real-process stdio end-to-end tests for `node bin/overageindex.mjs mcp`.
// Exercises full MCP JSON-RPC 2.0 handshake, tools/list, tools/call (all 4 tools + error recovery),
// resources/list, resources/read, malformed JSON recovery, and clean EOF shutdown with zero stray stdout.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const binPath = resolve(root, 'bin/overageindex.mjs');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));

function runMcpSession(linesToSend) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [binPath, 'mcp'], {
      cwd: root,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (d) => {
      stdout += d;
    });
    child.stderr.on('data', (d) => {
      stderr += d;
    });
    child.on('error', rejectPromise);
    child.on('close', (code) => {
      resolvePromise({ code, stdout, stderr });
    });

    for (const line of linesToSend) {
      child.stdin.write(`${typeof line === 'string' ? line : JSON.stringify(line)}\n`);
    }
    child.stdin.end();
  });
}

function assertFreshness(obj) {
  assert.equal(obj.schemaVersion, schema.revision);
  assert.equal(obj.pricingVerifiedAt, schema.verifiedAt);
  assert.equal(obj.verifyUrl, 'https://overageindex.com/methodology/');
  assert.equal(obj.offline, true);
}

test('MCP stdio E2E: full lifecycle across initialize (2024-11-05 & 2025-03-26), ping, 4 tools, resources, error recovery, and EOF', async () => {
  // Verify protocol 2024-11-05 negotiation in a dedicated session
  const session2024 = await runMcpSession([
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } }
    },
    { jsonrpc: '2.0', method: 'notifications/initialized' }
  ]);
  assert.equal(session2024.code, 0);
  assert.equal(session2024.stderr, '');
  const frames2024 = session2024.stdout.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(frames2024.length, 1, 'notifications/initialized must NOT produce a response frame');
  assert.equal(frames2024[0].result.protocolVersion, '2024-11-05');

  // Full session using protocol 2025-03-26
  const requests = [
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'qa-harness', version: '1.0' } }
    },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'ping' },
    { jsonrpc: '2.0', id: 3, method: 'tools/list' },
    // Tool 1a: audit_log_overage happy path (Scenario 01)
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { scenario: '01' } }
    },
    // Tool 1b: audit_log_overage with queryGb: null (explicit OpenObserve refusal)
    {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: {
        name: 'audit_log_overage',
        arguments: { baselineGb: 300, baselineEventsM: 300, commitM: 300, queryGb: null, spikeHours: 24, spikeMultiplier: 5, spikeMode: 'sync' }
      }
    },
    // Tool 1c: audit_log_overage with queryGb omitted (must also explicitly refuse OpenObserve total!)
    {
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: {
        name: 'audit_log_overage',
        arguments: { baselineGb: 300, baselineEventsM: 300, commitM: 300, spikeHours: 24, spikeMultiplier: 5, spikeMode: 'sync' }
      }
    },
    // Tool 2: drill_new_relic_seat_cliff (6 Standard -> over_limit)
    {
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'drill_new_relic_seat_cliff', arguments: { edition: 'standard', fullUsers: 6 } }
    },
    // Tool 2b: drill_new_relic_seat_cliff (6 Pro -> $2,094 / $2,345.28 / $2,512.80)
    {
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: { name: 'drill_new_relic_seat_cliff', arguments: { edition: 'pro', fullUsers: 6, billing: 'annual' } }
    },
    // Tool 3: drill_grafana_metrics_dpm (8000 series @ 15s -> 32k / 22k / $143)
    {
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: { name: 'drill_grafana_metrics_dpm', arguments: { activeSeries: 8000, scrapeIntervalSec: 15 } }
    },
    // Tool 4: get_pricing_schemas (Better Stack 303 GB + Unverified boundary)
    {
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'get_pricing_schemas', arguments: {} }
    },
    // Error recovery: invalid tool input -> isError: true without crashing
    {
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { baselineGb: -50 } }
    },
    // Error recovery: malformed JSON line -> -32700 Parse error without crashing
    '{this is not valid json',
    // Error recovery: invalid JSON-RPC request -> -32600
    { jsonrpc: '1.0', id: 12, method: 'ping' },
    // Error recovery: unknown method -> -32601
    { jsonrpc: '2.0', id: 13, method: 'nonexistent/method' },
    // Error recovery: unknown tool -> -32602
    { jsonrpc: '2.0', id: 14, method: 'tools/call', params: { name: 'does_not_exist', arguments: {} } },
    // Confirm server is STILL alive after all errors: resources/list & resources/read
    { jsonrpc: '2.0', id: 15, method: 'resources/list' },
    { jsonrpc: '2.0', id: 16, method: 'resources/read', params: { uri: 'overageindex://pricing-schemas/v1' } }
  ];

  const { code, stdout, stderr } = await runMcpSession(requests);
  assert.equal(code, 0, `MCP server exited with ${code}; stderr=${stderr}`);
  assert.equal(stderr, '', `Unexpected stderr output: ${stderr}`);

  // Every single stdout line must be strict valid JSON-RPC 2.0
  const rawLines = stdout.trim().split('\n');
  assert.equal(rawLines.length, 17, `Expected 17 JSON-RPC responses (18 messages minus 1 notification), got ${rawLines.length}`);
  const frames = rawLines.map((line, i) => {
    const parsed = JSON.parse(line);
    assert.equal(parsed.jsonrpc, '2.0', `Frame ${i} missing jsonrpc: "2.0"`);
    return parsed;
  });

  const byId = new Map(frames.filter((f) => f.id !== null).map((f) => [f.id, f]));

  // id=1 initialize
  assert.equal(byId.get(1).result.protocolVersion, '2025-03-26');
  assert.equal(byId.get(1).result.serverInfo.name, 'overageindex');

  // id=2 ping
  assert.deepEqual(byId.get(2).result, {});

  // id=3 tools/list
  const tools = byId.get(3).result.tools;
  assert.deepEqual(
    tools.map((t) => t.name),
    ['audit_log_overage', 'drill_new_relic_seat_cliff', 'drill_grafana_metrics_dpm', 'get_pricing_schemas']
  );
  for (const t of tools) {
    assert.deepEqual(t.annotations, {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    });
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.inputSchema.additionalProperties, false);
  }

  // id=4 audit_log_overage happy path
  const r4 = byId.get(4).result;
  assert.equal(r4.isError, undefined);
  const audit1 = JSON.parse(r4.content[0].text);
  assertFreshness(audit1);
  assert.equal(audit1.vendors.find((v) => v.vendor === 'Datadog').incidentUSD, '$1,084.00');
  assert.equal(audit1.vendors.find((v) => v.vendor === 'Datadog').incidentCents, 108400);
  assert.equal(audit1.vendors.find((v) => v.vendor === 'Datadog').deltaUSD, '+$154.00');
  assert.equal(audit1.datadogDivergence.syncVsPayloadRatio, '38.5x');
  assert.ok(audit1.shareUrl.startsWith(`https://overageindex.com/#v=1&rev=${schema.revision}`));
  assert.ok(audit1.markdown.includes('$1,084.00'));

  // id=5 & id=6 audit_log_overage queryGb: null & omitted -> OpenObserve refused
  for (const id of [5, 6]) {
    const payload = JSON.parse(byId.get(id).result.content[0].text);
    assertFreshness(payload);
    const oo = payload.vendors.find((v) => v.vendor === 'OpenObserve');
    assert.equal(oo.status, 'partial_only');
    assert.equal(oo.refused, true);
    assert.equal(oo.incidentUSD, null);
    assert.equal(oo.deltaUSD, null);
  }

  // id=7 New Relic 6 Standard -> over_limit
  const nrStd = JSON.parse(byId.get(7).result.content[0].text);
  assertFreshness(nrStd);
  assert.equal(nrStd.status, 'over_limit');
  assert.equal(nrStd.refused, true);
  assert.equal(nrStd.totalUSD, null);

  // id=8 New Relic 6 Pro -> $2,094.00 / $2,345.28 / $2,512.80
  const nrPro = JSON.parse(byId.get(8).result.content[0].text);
  assertFreshness(nrPro);
  assert.equal(nrPro.proOptions.annual.totalUSD, '$2,094.00');
  assert.equal(nrPro.proOptions.monthly.totalUSD, '$2,345.28');
  assert.equal(nrPro.proOptions.payg.totalUSD, '$2,512.80');
  assert.equal(nrPro.selectedTotalUSD, '$2,094.00');

  // id=9 Grafana 15s -> 32000 / 22000 / $143.00
  const gf = JSON.parse(byId.get(9).result.content[0].text);
  assertFreshness(gf);
  assert.equal(gf.billableSeries, '32000');
  assert.equal(gf.excessSeries, '22000');
  assert.equal(gf.illustrativeFirstTierUSD, '$143.00');
  assert.equal(gf.illustrativeFirstTierCents, 14300);

  // id=10 get_pricing_schemas -> Better Stack 303 GB + Unverified
  const sc = JSON.parse(byId.get(10).result.content[0].text);
  assertFreshness(sc);
  const bsRegions = Object.fromEntries(
    sc.regionalReferences.betterStackTelemetry.sampleEvaluation.regions.map((r) => [r.code, r])
  );
  assert.equal(bsRegions.US.ingestUSD, '$45.00');
  assert.equal(bsRegions.EU.ingestUSD, '$30.00');
  assert.equal(bsRegions.SG.ingestUSD, '$105.00');
  assert.equal(bsRegions.US.retentionStatus, 'Unverified');
  assert.equal(bsRegions.US.total30dStatus, 'Unverified');

  // id=11 invalid tool input -> isError: true
  const errTool = byId.get(11).result;
  assert.equal(errTool.isError, true);
  const errPayload = JSON.parse(errTool.content[0].text);
  assertFreshness(errPayload);
  assert.ok(errPayload.error.length > 0);

  // Malformed JSON -> -32700 Parse error (id: null)
  const parseErr = frames.find((f) => f.id === null && f.error && f.error.code === -32700);
  assert.ok(parseErr, 'Expected -32700 Parse error frame for malformed JSON');

  // id=12 -> -32600 Invalid Request
  assert.equal(byId.get(12).error.code, -32600);

  // id=13 -> -32601 Method not found
  assert.equal(byId.get(13).error.code, -32601);

  // id=14 -> -32602 Unknown tool
  assert.equal(byId.get(14).error.code, -32602);

  // id=15 resources/list
  const resources = byId.get(15).result.resources;
  assert.equal(resources.length, 1);
  assert.equal(resources[0].uri, 'overageindex://pricing-schemas/v1');
  assert.equal(resources[0].mimeType, 'application/json');

  // id=16 resources/read
  const readRes = byId.get(16).result.contents;
  assert.equal(readRes.length, 1);
  assert.equal(readRes[0].uri, 'overageindex://pricing-schemas/v1');
  assert.equal(readRes[0].mimeType, 'application/json');
  const resDoc = JSON.parse(readRes[0].text);
  assertFreshness(resDoc);
  assert.equal(resDoc.revision, schema.revision);
  assert.equal(resDoc.plans.length, 3);
});

test('MCP stdio E2E regressions (P1-1, P1-2, P1-3, P2-4, P2-5, P2-7): hostile objects, batch arrays, blank spike args, scenario:null, and precision', async () => {
  const requests = [
    // P1-1: hostile object with non-function toString on scenario, edition, billing -> isError: true, server stays alive!
    {
      jsonrpc: '2.0',
      id: 101,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { scenario: { toString: 1 } } }
    },
    {
      jsonrpc: '2.0',
      id: 102,
      method: 'tools/call',
      params: { name: 'drill_new_relic_seat_cliff', arguments: { edition: { toString: 1 }, billing: { toString: 1 } } }
    },
    // Verify server survived hostile objects cleanly
    { jsonrpc: '2.0', id: 103, method: 'ping' },

    // P1-2: JSON-RPC 2.0 batch arrays
    // (a) [ping1, ping2] -> 2-element array
    [
      { jsonrpc: '2.0', id: 201, method: 'ping' },
      { jsonrpc: '2.0', id: 202, method: 'ping' }
    ],
    // (b) mixed request + notification batch -> omits notification response
    [
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 203, method: 'ping' }
    ],
    // (c) notification-only batch -> emits NO line at all
    [{ jsonrpc: '2.0', method: 'notifications/initialized' }],
    // (d) empty batch [] -> single -32600 error object
    [],

    // P1-3: blank / whitespace-only spikeHours, spikeMultiplier, spikeMode -> isError: true
    {
      jsonrpc: '2.0',
      id: 301,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { spikeHours: '' } }
    },
    {
      jsonrpc: '2.0',
      id: 302,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { spikeHours: '   ' } }
    },
    {
      jsonrpc: '2.0',
      id: 303,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { spikeMultiplier: ' ' } }
    },
    {
      jsonrpc: '2.0',
      id: 304,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { spikeMode: '   ' } }
    },

    // P2-4: scenario: null rejected cleanly (must NOT silently populate OpenObserve $240/$268)
    {
      jsonrpc: '2.0',
      id: 401,
      method: 'tools/call',
      params: { name: 'audit_log_overage', arguments: { scenario: null } }
    },

    // P2-5: >4-decimal spikeHours & spikeMultiplier exact divergence parity
    {
      jsonrpc: '2.0',
      id: 501,
      method: 'tools/call',
      params: {
        name: 'audit_log_overage',
        arguments: {
          baselineGb: 100000,
          baselineEventsM: 100000,
          commitM: 100000,
          queryGb: 3000,
          spikeHours: '24.00004',
          spikeMultiplier: '5.00004',
          spikeMode: 'sync'
        }
      }
    },

    // P2-7: Grafana scrapeIntervalSec 0.001 preserved without truncating to "0"
    {
      jsonrpc: '2.0',
      id: 601,
      method: 'tools/call',
      params: {
        name: 'drill_grafana_metrics_dpm',
        arguments: { activeSeries: 8000, scrapeIntervalSec: 0.001 }
      }
    }
  ];

  const { code, stdout, stderr } = await runMcpSession(requests);
  assert.equal(code, 0, `MCP exited with ${code}; stderr=${stderr}`);
  assert.equal(stderr, '');

  // 14 input frames minus 1 notification-only batch = 13 output lines
  const lines = stdout.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(lines.length, 13, `Expected 13 output frames, got ${lines.length}`);

  // Hostile object checks (id 101, 102) + survival ping (id 103)
  assert.equal(lines[0].id, 101);
  assert.equal(lines[0].result.isError, true);
  assert.equal(lines[1].id, 102);
  assert.equal(lines[1].result.isError, true);
  assert.equal(lines[2].id, 103);
  assert.deepEqual(lines[2].result, {});

  // Batch [ping1, ping2]
  assert.ok(Array.isArray(lines[3]));
  assert.equal(lines[3].length, 2);
  assert.deepEqual(
    lines[3].map((r) => [r.id, r.result]),
    [
      [201, {}],
      [202, {}]
    ]
  );

  // Mixed batch [notification, ping] -> 1-element array
  assert.ok(Array.isArray(lines[4]));
  assert.equal(lines[4].length, 1);
  assert.equal(lines[4][0].id, 203);
  assert.deepEqual(lines[4][0].result, {});

  // Empty batch [] -> -32600 error object
  assert.equal(Array.isArray(lines[5]), false);
  assert.equal(lines[5].id, null);
  assert.equal(lines[5].error.code, -32600);

  // Blank/whitespace spike args (301..304) and scenario:null (401) -> all isError: true
  for (const [idx, expectedId] of [
    [6, 301],
    [7, 302],
    [8, 303],
    [9, 304],
    [10, 401]
  ]) {
    assert.equal(lines[idx].id, expectedId);
    assert.equal(lines[idx].result.isError, true, `Expected isError: true for id=${expectedId}`);
    const payload = JSON.parse(lines[idx].result.content[0].text);
    assertFreshness(payload);
  }

  // >4-decimal divergence parity (id 501)
  assert.equal(lines[11].id, 501);
  assert.equal(lines[11].result.isError, undefined);
  const p501 = JSON.parse(lines[11].result.content[0].text);
  const dd501 = p501.vendors.find((v) => v.vendor === 'Datadog');
  assert.equal(p501.datadogDivergence.syncIncidentCents, dd501.incidentCents);
  assert.equal(p501.datadogDivergence.syncDeltaCents, dd501.deltaCents);

  // Grafana scrapeIntervalSec 0.001 (id 601)
  assert.equal(lines[12].id, 601);
  assert.equal(lines[12].result.isError, undefined);
  const p601 = JSON.parse(lines[12].result.content[0].text);
  assert.equal(p601.scrapeIntervalSec, '0.001');
  assert.equal(p601.dpmPerSeries, '60000');
});

test('MCP stdio E2E regressions (P2-8): split-chunk multi-byte UTF-8 delivery and unterminated final line on EOF', async () => {
  const { code, stdout, stderr } = await new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [binPath, 'mcp'], {
      cwd: root,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let out = '';
    let err = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (d) => {
      out += d;
    });
    child.stderr.on('data', (d) => {
      err += d;
    });
    child.on('error', rejectPromise);
    child.on('close', (c) => resolvePromise({ code: c, stdout: out, stderr: err }));

    // Frame 1 contains multi-byte UTF-8 (Chinese + em-dash) split mid-character across Buffer chunks
    const frame1 = Buffer.from(
      `${JSON.stringify({
        jsonrpc: '2.0',
        id: 'utf8-测试—1',
        method: 'initialize',
        params: { protocolVersion: '2025-03-26', clientInfo: { name: '测试客户端—utf8', version: '1.0' } }
      })}\n`,
      'utf8'
    );
    // Frame 2 is intentionally NOT terminated by '\n' before EOF
    const frame2 = Buffer.from(JSON.stringify({ jsonrpc: '2.0', id: 'eof-final', method: 'ping' }), 'utf8');

    // Split frame1 inside multi-byte UTF-8 bytes
    const cut1 = frame1.indexOf(Buffer.from('测试', 'utf8')) + 1;
    const cut2 = cut1 + 3;
    child.stdin.write(frame1.subarray(0, cut1));
    setTimeout(() => {
      child.stdin.write(frame1.subarray(cut1, cut2));
      setTimeout(() => {
        child.stdin.write(frame1.subarray(cut2));
        child.stdin.end(frame2);
      }, 10);
    }, 10);
  });

  assert.equal(code, 0, `MCP exited with ${code}; stderr=${stderr}`);
  assert.equal(stderr, '');
  const frames = stdout.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(frames.length, 2);
  assert.equal(frames[0].id, 'utf8-测试—1');
  assert.equal(frames[0].result.protocolVersion, '2025-03-26');
  assert.equal(frames[1].id, 'eof-final');
  assert.deepEqual(frames[1].result, {});
});
