#!/usr/bin/env node
// OverageIndex zero-dependency offline CLI & local stdio MCP entrypoint.

import { runCli } from '../src/cli/index.mjs';

try {
  const code = await runCli(process.argv.slice(2));
  process.exitCode = Number.isInteger(code) ? code : 0;
} catch (err) {
  const wantsJson = process.argv.includes('--json');
  const message = err instanceof Error ? err.message : String(err);
  if (wantsJson) {
    process.stderr.write(
      `${JSON.stringify({ error: message, code: 'RUNTIME_ERROR', offline: true }, null, 2)}\n`
    );
  } else {
    process.stderr.write(`Error: ${message}\n`);
  }
  process.exitCode = 1;
}
