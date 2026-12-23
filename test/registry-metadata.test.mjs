// Consistency & schema tests for npm package.json metadata and Official MCP Registry server.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const server = JSON.parse(readFileSync(resolve(root, 'server.json'), 'utf8'));
const binPath = resolve(root, 'bin/overageindex.mjs');

test('package.json contains required npm & Official MCP Registry ownership metadata', () => {
  assert.equal(pkg.name, 'overageindex');
  assert.equal(pkg.version, '1.0.0');
  assert.equal(pkg.mcpName, 'io.github.Manho/overageindex');
  assert.equal(pkg.author, 'Wenhao <audit@overageindex.com>');
  assert.deepEqual(pkg.repository, {
    type: 'git',
    url: 'git+https://github.com/Manho/overageindex.git'
  });
  assert.deepEqual(pkg.bugs, {
    url: 'https://github.com/Manho/overageindex/issues'
  });
  assert.equal(pkg.homepage, 'https://overageindex.com/');
  assert.equal(pkg.bin?.overageindex, './bin/overageindex.mjs');

  // Ensure published files array remains minimal (no dev/test/dist/deploy bloat)
  assert.ok(Array.isArray(pkg.files) && pkg.files.length > 0);
  for (const forbidden of ['test/', 'dist/', 'scripts/', 'cloudflare.config.ts', 'wrangler.jsonc', 'server.json']) {
    assert.equal(pkg.files.includes(forbidden), false, `package.json files should not include ${forbidden}`);
  }
});

test('server.json matches package.json and Official MCP Registry 2025-12-11 schema rules', () => {
  assert.equal(
    server.$schema,
    'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json'
  );
  assert.equal(server.name, pkg.mcpName);
  assert.match(server.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
  assert.ok(server.name.length >= 3 && server.name.length <= 200);

  assert.equal(typeof server.title, 'string');
  assert.ok(server.title.length >= 1 && server.title.length <= 100);

  assert.equal(typeof server.description, 'string');
  assert.ok(
    server.description.length >= 1 && server.description.length <= 100,
    `server.json description must be 1..100 chars (got ${server.description.length})`
  );

  assert.equal(server.version, pkg.version);
  assert.match(server.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/);
  assert.notEqual(server.version, 'latest');

  assert.equal(server.websiteUrl, pkg.homepage);
  assert.ok(server.websiteUrl.startsWith('https://'));

  assert.deepEqual(server.repository, {
    url: 'https://github.com/Manho/overageindex',
    source: 'github'
  });
  assert.equal(`git+${server.repository.url}.git`, pkg.repository.url);

  // Compact JSON size well below the 128 KiB official registry submission limit
  const compactBytes = Buffer.byteLength(JSON.stringify(server), 'utf8');
  assert.ok(compactBytes <= 131072, `server.json compact size ${compactBytes} exceeds 128 KiB`);

  // Zero banned words in server.json
  const rawLower = JSON.stringify(server).toLowerCase();
  for (const word of ['stripe', 'panelize', 'contact sheet', 'contactsheet', 'cuelock', 'rivetcards']) {
    assert.equal(rawLower.includes(word), false, `Banned word "${word}" found in server.json`);
  }

  // Package entry matches npm package + stdio transport + positional "mcp" subcommand
  assert.ok(Array.isArray(server.packages) && server.packages.length === 1);
  const npmPkg = server.packages[0];
  assert.equal(npmPkg.registryType, 'npm');
  assert.equal(npmPkg.registryBaseUrl, 'https://registry.npmjs.org');
  assert.equal(npmPkg.identifier, pkg.name);
  assert.equal(npmPkg.version, pkg.version);
  assert.equal(npmPkg.runtimeHint, 'npx');
  assert.deepEqual(npmPkg.transport, { type: 'stdio' });
  assert.equal(npmPkg.environmentVariables, undefined, 'Zero env vars required for offline stdio mode');
  assert.equal(npmPkg.fileSha256, undefined, 'npm packages must not set MCPB-only fileSha256');
  assert.deepEqual(npmPkg.packageArguments, [
    {
      type: 'positional',
      value: 'mcp'
    }
  ]);
});

test('server.json packageArguments actually start stdio MCP mode with matching serverInfo', async () => {
  const args = server.packages[0].packageArguments.map((arg) => arg.value);
  assert.deepEqual(args, ['mcp']);

  const result = await new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [binPath, ...args], {
      cwd: root,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', rejectPromise);
    child.on('close', (code) => resolvePromise({ code, stdout, stderr }));

    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'registry-metadata-test', version: '1.0' }
        }
      })}\n`
    );
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
    child.stdin.end();
  });

  assert.equal(result.code, 0, `Expected exit 0, got ${result.code} (stderr=${result.stderr})`);
  assert.equal(result.stderr, '');
  const frames = result.stdout.trim().split('\n').map((line) => JSON.parse(line));
  assert.equal(frames.length, 1);
  assert.equal(frames[0].result.serverInfo.name, pkg.name);
  assert.equal(frames[0].result.serverInfo.version, pkg.version);
});
