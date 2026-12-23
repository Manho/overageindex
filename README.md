# OverageIndex

30-Day Hot Log Bill & Incident Spike Simulator (local static build, pre-launch).

## Commands

- `npm run build` — Validate `data/pricing-schemas.json` and build static site into `dist/`.
- `npm test` — Run golden, mutation, GEO/URL compliance, and local HTTP mock monitor tests.
- `node scripts/recompute.mjs` — Offline deterministic CLI recomputation matching hand calculations and browser output to the exact cent.
- `npm run preview` — Start local static preview server on `http://127.0.0.1:4173`.
- `node scripts/check-pricing-sources.mjs --dry-run` — Inspect registered official rate card sources for conditional GET monitoring.
