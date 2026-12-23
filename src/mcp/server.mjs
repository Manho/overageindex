// 100% Offline Local Stdio MCP Server for OverageIndex.
// Spec-compliant newline-delimited JSON-RPC 2.0 over stdin/stdout.
// ZERO network calls, ZERO external dependencies, ZERO non-JSON-RPC output on stdout.

import {
  loadPricingSchema,
  loadPackageMeta,
  freshnessMeta,
  runAudit,
  runDrillNewRelic,
  runDrillGrafana,
  buildSchemasReport
} from '../cli/shared.mjs';

const SUPPORTED_PROTOCOLS = new Set(['2024-11-05', '2025-03-26']);
const DEFAULT_PROTOCOL = '2025-03-26';
const SCHEMA_RESOURCE_URI = 'overageindex://pricing-schemas/v1';

const READ_ONLY_ANNOTATIONS = Object.freeze({
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
});

const TOOLS = Object.freeze([
  {
    name: 'audit_log_overage',
    description:
      'Deterministically calculate 30-day hot log bills and incident spike deltas across Datadog Standard Logs, OpenObserve Cloud On-Demand, and SigNoz Cloud Teams using exact BigInt rational math. Explicitly refuses OpenObserve totals when queryGb is unknown or omitted (unless a built-in scenario 01..12 with queryGb is chosen). Returns USD strings, integer cents, 38.5x sync-vs-payload ratio, canonical #fragment shareUrl, Markdown memo, and schema freshness metadata.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        scenario: {
          type: 'string',
          description: 'Optional built-in workload preset ("01".."12" or scenario id such as "retry-storm-24h-sync").'
        },
        baselineGb: {
          type: ['number', 'string'],
          description: 'Baseline 30-day log ingest volume in GB (default 300).'
        },
        baselineEventsM: {
          type: ['number', 'string'],
          description: 'Baseline 30-day searchable log lines in millions (default 300).'
        },
        commitM: {
          type: ['number', 'string'],
          description: 'Locked Datadog monthly prepaid commitment in millions of events (default 300; pass 0 for pure on-demand).'
        },
        queryGb: {
          type: ['number', 'string', 'null'],
          description: 'OpenObserve monthly query scan volume in GB. Omit or pass null to explicitly refuse OpenObserve totals (partial_only).'
        },
        incidentQueryGb: {
          type: ['number', 'string', 'null'],
          description: 'Optional override for OpenObserve query scan volume in GB during the spike month.'
        },
        spikeHours: {
          type: ['number', 'string'],
          description: 'Incident spike duration in hours within a 720-hour 30-day month (0..720, default 24).'
        },
        spikeMultiplier: {
          type: ['number', 'string'],
          description: 'Traffic multiplier during the spike window (>= 1, default 5).'
        },
        spikeMode: {
          type: 'string',
          enum: ['sync', 'payload', 'baseline'],
          description: 'How volume grows during the spike: "sync" (events and GB scale together), "payload" (bytes per event grow, event count fixed), or "baseline" (no spike).'
        },
        roundShare: {
          type: 'boolean',
          description: 'If true, round numeric parameters in the returned canonical #fragment shareUrl.'
        }
      }
    },
    annotations: READ_ONLY_ANNOTATIONS
  },
  {
    name: 'drill_new_relic_seat_cliff',
    description:
      'Evaluate New Relic Standard (max 5 Full Users, $406/mo) vs Pro seat cliff pricing ($2,094 / $2,345.28 / $2,512.80 for 6 Full Users) and the 5 Full + 1 Core ($455/mo) alternative. Refuses Standard > 5 Full Users with over_limit instead of silently upgrading.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        edition: {
          type: 'string',
          enum: ['standard', 'pro'],
          description: 'New Relic edition ("standard" or "pro", default "standard").'
        },
        fullUsers: {
          type: 'integer',
          minimum: 0,
          description: 'Number of Full platform users (default 5).'
        },
        coreUsers: {
          type: 'integer',
          minimum: 0,
          description: 'Number of Core ($49/seat) users (default 0).'
        },
        billing: {
          type: 'string',
          enum: ['annual', 'monthly', 'payg'],
          description: 'Optional Pro billing cadence highlight ("annual", "monthly", or "payg").'
        }
      }
    },
    annotations: READ_ONLY_ANNOTATIONS
  },
  {
    name: 'drill_grafana_metrics_dpm',
    description:
      'Calculate Grafana Cloud Pro billable active metric series under DPM amplification: max(activeSeries, totalDPM / 1) minus 10,000 included series at the $6.50/1k illustrative starting tier (e.g. 8,000 series at 15s scrape -> 32,000 billable / 22,000 excess / $143.00).',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        activeSeries: {
          type: ['number', 'string'],
          description: 'Steady active metric series P95 (default 8000).'
        },
        scrapeIntervalSec: {
          type: ['number', 'string'],
          description: 'Prometheus scrape interval in seconds (> 0, default 60).'
        }
      }
    },
    annotations: READ_ONLY_ANNOTATIONS
  },
  {
    name: 'get_pricing_schemas',
    description:
      'Return the locked machine-readable pricing schema, USD list rates, official source URLs, verified date, Better Stack regional ingest calculation ($0.15 US / $0.10 EU / $0.35 SG after 3 GB free), and explicit Unverified boundaries (Better Stack retention/30d total, Honeycomb, Axiom, ClickHouse Observability).',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        monthlyGbForBetterStack: {
          type: ['number', 'string'],
          description: 'Optional monthly log volume in GB for the included Better Stack regional ingest calculation (default 303).'
        }
      }
    },
    annotations: READ_ONLY_ANNOTATIONS
  }
]);

const RESOURCES = Object.freeze([
  {
    uri: SCHEMA_RESOURCE_URI,
    name: 'OverageIndex Pricing Schemas v1',
    description:
      'Locked public list pricing rate card (data/pricing-schemas.json), official source URLs, revision log, and vendor coverage boundaries.',
    mimeType: 'application/json'
  }
]);

const TOOL_ALLOWED_KEYS = Object.freeze({
  audit_log_overage: new Set([
    'scenario',
    'baselineGb',
    'baselineEventsM',
    'commitM',
    'queryGb',
    'incidentQueryGb',
    'spikeHours',
    'spikeMultiplier',
    'spikeMode',
    'roundShare'
  ]),
  drill_new_relic_seat_cliff: new Set(['edition', 'fullUsers', 'coreUsers', 'billing']),
  drill_grafana_metrics_dpm: new Set(['activeSeries', 'scrapeIntervalSec']),
  get_pricing_schemas: new Set(['monthlyGbForBetterStack'])
});

function validateToolArgKeys(toolName, args) {
  if (args === undefined || args === null) return { ok: true, clean: {} };
  if (typeof args !== 'object' || Array.isArray(args)) {
    return { ok: false, errors: ['arguments: must be a JSON object'] };
  }
  const allowed = TOOL_ALLOWED_KEYS[toolName];
  const unknown = Object.keys(args).filter((k) => !allowed.has(k));
  if (unknown.length > 0) {
    return { ok: false, errors: [`Unknown argument(s) for ${toolName}: ${unknown.join(', ')}`] };
  }
  return { ok: true, clean: args };
}

function toolOk(payload) {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(payload, null, 2)
      }
    ]
  };
}

function toolError(schema, errors) {
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            ...freshnessMeta(schema),
            error: errors.join('; '),
            errors
          },
          null,
          2
        )
      }
    ]
  };
}

export function createMcpHandler() {
  const schema = loadPricingSchema();
  const pkg = loadPackageMeta();

  function handleToolCall(params) {
    if (!params || typeof params !== 'object' || typeof params.name !== 'string') {
      return { rpcError: { code: -32602, message: 'Invalid params: tool "name" string is required' } };
    }
    const { name, arguments: rawArgs } = params;
    if (!Object.prototype.hasOwnProperty.call(TOOL_ALLOWED_KEYS, name)) {
      return { rpcError: { code: -32602, message: `Unknown tool: ${name}` } };
    }

    const keyCheck = validateToolArgKeys(name, rawArgs);
    if (!keyCheck.ok) {
      return { result: toolError(schema, keyCheck.errors) };
    }
    const args = keyCheck.clean;

    try {
      if (name === 'audit_log_overage') {
        if (args.roundShare !== undefined && typeof args.roundShare !== 'boolean') {
          return { result: toolError(schema, ['roundShare: must be a boolean']) };
        }
        const res = runAudit(schema, args, { defaultQueryUnknown: true });
        if (!res.ok) return { result: toolError(schema, res.errors) };
        return { result: toolOk(res.data) };
      }

      if (name === 'drill_new_relic_seat_cliff') {
        if (args.fullUsers !== undefined && (typeof args.fullUsers !== 'number' || !Number.isInteger(args.fullUsers))) {
          return { result: toolError(schema, ['fullUsers: must be a non-negative integer']) };
        }
        if (args.coreUsers !== undefined && (typeof args.coreUsers !== 'number' || !Number.isInteger(args.coreUsers))) {
          return { result: toolError(schema, ['coreUsers: must be a non-negative integer']) };
        }
        const res = runDrillNewRelic(schema, args);
        if (!res.ok) return { result: toolError(schema, res.errors) };
        return { result: toolOk(res.data) };
      }

      if (name === 'drill_grafana_metrics_dpm') {
        const res = runDrillGrafana(schema, args);
        if (!res.ok) return { result: toolError(schema, res.errors) };
        return { result: toolOk(res.data) };
      }

      if (name === 'get_pricing_schemas') {
        const res = buildSchemasReport(schema, {
          monthlyGbForBetterStack:
            args.monthlyGbForBetterStack !== undefined ? args.monthlyGbForBetterStack : '303'
        });
        if (!res.ok) return { result: toolError(schema, res.errors) };
        return { result: toolOk(res.data) };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected tool execution error';
      return { result: toolError(schema, [msg]) };
    }

    return { rpcError: { code: -32602, message: `Unknown tool: ${name}` } };
  }

  function handleSingleMessage(msg) {
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
      return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
    }

    const hasId = Object.prototype.hasOwnProperty.call(msg, 'id');
    const id = hasId ? msg.id : null;

    if (msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || msg.method.length === 0) {
      return { jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid Request' } };
    }

    const { method, params } = msg;

    // Notifications (no id) never elicit a JSON-RPC response
    if (!hasId) {
      if (method === 'notifications/initialized' || method.startsWith('notifications/')) {
        return null;
      }
      return null;
    }

    try {
      if (method === 'initialize') {
        const requested = params && typeof params.protocolVersion === 'string' ? params.protocolVersion : DEFAULT_PROTOCOL;
        const protocolVersion = SUPPORTED_PROTOCOLS.has(requested) ? requested : DEFAULT_PROTOCOL;
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false }
            },
            serverInfo: {
              name: 'overageindex',
              version: pkg.version
            },
            instructions:
              '100% offline deterministic cloud log bill & observability overage calculator powered by BigInt rational arithmetic and verified public list prices (zero network calls, zero telemetry).'
          }
        };
      }

      if (method === 'ping') {
        return { jsonrpc: '2.0', id, result: {} };
      }

      if (method === 'tools/list') {
        return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
      }

      if (method === 'tools/call') {
        const outcome = handleToolCall(params);
        if (outcome.rpcError) {
          return { jsonrpc: '2.0', id, error: outcome.rpcError };
        }
        return { jsonrpc: '2.0', id, result: outcome.result };
      }

      if (method === 'resources/list') {
        return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };
      }

      if (method === 'resources/read') {
        if (!params || typeof params !== 'object' || typeof params.uri !== 'string') {
          return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Invalid params: resource "uri" string is required' } };
        }
        if (params.uri !== SCHEMA_RESOURCE_URI) {
          return { jsonrpc: '2.0', id, error: { code: -32002, message: `Resource not found: ${params.uri}` } };
        }
        const payload = {
          ...freshnessMeta(schema),
          ...schema
        };
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri: SCHEMA_RESOURCE_URI,
                mimeType: 'application/json',
                text: JSON.stringify(payload, null, 2)
              }
            ]
          }
        };
      }

      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
    } catch {
      return { jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal error' } };
    }
  }

  return function handleMessage(parsed) {
    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
      }
      const responses = [];
      for (const item of parsed) {
        const res = handleSingleMessage(item);
        if (res !== null) responses.push(res);
      }
      return responses.length > 0 ? responses : null;
    }
    return handleSingleMessage(parsed);
  };
}

export function startMcpServer({ input = process.stdin, output = process.stdout } = {}) {
  const handleMessage = createMcpHandler();
  let buffer = '';

  const send = (frame) => {
    if (!frame) return;
    output.write(`${JSON.stringify(frame)}\n`);
  };

  const processLine = (rawLine) => {
    const line = rawLine.replace(/\r$/, '').trim();
    if (!line) return;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    try {
      const response = handleMessage(parsed);
      send(response);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32603, message: 'Internal error' } });
    }
  };

  return new Promise((resolve) => {
    input.setEncoding('utf8');
    input.on('data', (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        processLine(line);
      }
    });

    input.on('end', () => {
      if (buffer.trim().length > 0) {
        processLine(buffer);
      }
      resolve(0);
    });

    input.on('error', () => {
      resolve(1);
    });
  });
}
