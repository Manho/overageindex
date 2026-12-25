<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/brand/logo-lockup-dark.svg">
    <img src="./assets/brand/logo-lockup.svg" alt="OverageIndex" width="260">
  </picture>
</p>

# OverageIndex

Deterministic 30-day cloud log bill & incident spike simulator across three offline-verifiable surfaces — Static Web, Agent-Aware CLI (`npx overageindex`), and Local Stdio MCP Server (`npx overageindex mcp`) — powered by one locked BigInt rational engine and `data/pricing-schemas.json`.

- **Zero runtime dependencies**: pure Node.js (`>= 18`) ESM.
- **100% offline & zero telemetry**: no outbound network requests in CLI or MCP mode; strict `connect-src 'none'` CSP on the static web pages (including the optional on-demand 33-second audit walkthrough film at [overageindex.com](https://overageindex.com/)).
- **Exact cent-level math**: BigInt rational fractions with half-up cent rounding at display only.
- **Honest boundaries**: refuses OpenObserve totals when query scan GB is unknown, refuses New Relic Standard > 5 Full Users (`over_limit`), and marks Better Stack retention & 30-day totals `Unverified`.

## CLI Quick Start

```bash
# Default 24h 5x incident spike audit (JSON, Markdown, or aligned terminal text)
npx overageindex audit --json
npx overageindex audit --markdown
npx overageindex audit --text --share-url

# Run any of the 12 audited workload presets
npx overageindex audit --scenario 03 --json

# Explicitly refuse OpenObserve total when query scan GB is unknown
npx overageindex audit --query-unknown --json

# Standalone billing cliff drills
npx overageindex drill new-relic --full-users 6 --json
npx overageindex drill new-relic --edition pro --full-users 6 --billing annual --json
npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json
npx overageindex drill better-stack --monthly-gb 303 --json

# Inspect locked schema, USD rates, official sources, and Unverified boundaries
npx overageindex schemas --json
npx overageindex --version
```

Every CLI JSON, Markdown, and text output includes `schemaVersion`, `pricingVerifiedAt`, `verifyUrl` (`https://overageindex.com/methodology/`), and `offline: true`. Validation errors exit with code `2` (emitting clean JSON on `stderr` and zero bytes on `stdout` when `--json` is passed).

## Local Stdio MCP Server

Start the offline JSON-RPC 2.0 stdio server directly:

```bash
npx overageindex mcp
```

Example MCP client configuration:

```json
{
  "mcpServers": {
    "overageindex": {
      "command": "npx",
      "args": ["-y", "overageindex", "mcp"]
    }
  }
}
```

### Exposed MCP Capabilities

- **Protocol versions**: `2024-11-05` and `2025-03-26` (newline-delimited JSON-RPC 2.0 over stdio; `stdout` strictly reserved for JSON-RPC frames).
- **Read-only deterministic tools** (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`):
  1. `audit_log_overage` — 30-day hot log baseline, spike, delta, `38.5x` sync-vs-payload ratio, explicit OpenObserve refusal when `queryGb` is omitted/`null`, canonical `#fragment` `shareUrl`, and Markdown memo.
  2. `drill_new_relic_seat_cliff` — Standard 5-seat cap (`$406.00`), `over_limit` refusal at 6 seats, Pro upgrade cadences (`$2,094.00` / `$2,345.28` / `$2,512.80`), and `5 Full + 1 Core` (`$455.00`).
  3. `drill_grafana_metrics_dpm` — Scrape interval DPM amplification (`8,000` series at `15s` → `32,000` billable / `22,000` excess / `$143.00` first-tier illustrative).
  4. `get_pricing_schemas` — Locked schema, USD list rates, official source URLs, Better Stack regional ingest (`303 GB` → `$45.00` US / `$30.00` EU / `$105.00` SG), and explicit `Unverified` boundaries.
- **Read-only resource**: `overageindex://pricing-schemas/v1` (`application/json`).
- **MCP directories**: Listed on the [Official MCP Registry](https://registry.modelcontextprotocol.io/) (`io.github.Manho/overageindex`) and [Glama MCP Server Listing](https://glama.ai/mcp/servers/Manho/overageindex) (inspect tools, quality checks, and test online with [MCP Inspector](https://glama.ai/mcp/inspector)).

## Development & Verification Commands

- `npm run build` — Validate `data/pricing-schemas.json` and deterministically build the 8-locale static site (16 localized pages, 4 English topic pages and `404.html`) into `dist/`.
- `npm test` — Run all golden, mutation, i18n, GEO/compliance, table-parity, CLI, MCP, and mock monitor tests.
- `node scripts/recompute.mjs` — Offline deterministic golden verification ledger.
- `npm run preview` — Start local static preview server on `http://127.0.0.1:4173`.
- `node scripts/check-pricing-sources.mjs --dry-run` — Inspect registered official rate card sources for conditional GET monitoring.

## Disclaimer

Independent estimate; not affiliated with or endorsed by any listed vendor. Calculated from public list prices for the stated region, contract basis, volume, and verification date, covering listed line items only. Excludes private discounts, credits, taxes, migration labor, and unlisted services. Vendor metering and rounding may differ; refer to official order forms and invoices for actual charges.
