// Single source of truth for site identity, canonical URLs, IndexNow key, and FAQ pairs.
// Used by scripts/build.mjs to generate HTML, JSON-LD @graph, llms.txt, robots.txt, and sitemap.xml.

export const SITE = {
  brand: 'OverageIndex',
  origin: 'https://overageindex.com',
  title: 'OverageIndex — 30-Day Hot Log Bill & Incident Spike Simulator',
  methodologyTitle: 'Methodology, Coverage Boundaries & Revision Log — OverageIndex',
  notFoundTitle: '404 — Page Not Found — OverageIndex',
  h1: '30-Day Hot Log Bill & Incident Spike Simulator',
  tagline:
    'Deterministic 30-day hot log bill comparison and incident spike simulator built from verified public list prices, fixed-point decimal math, and zero telemetry.',
  contactEmail: 'audit@overageindex.com',
  indexNowKey: '2cec9be29fe1b82d219c5396f57f493f',
  toolPriceUSD: '0'
};

export const FAQ_ITEMS = [
  {
    name: 'What does OverageIndex calculate and what does it cost to use?',
    answer:
      'OverageIndex is a free ($0) static web and CLI calculator that compares 30-day full-index hot log bills across Datadog Standard Logs ($0.10/GB ingest, $3.00/M monthly commitment, $3.75/M on-demand), OpenObserve Cloud On-Demand ($0.70/GB ingest, $0.01/GB scanned query), and SigNoz Cloud Teams ($0.40/GB with a $49.00 monthly minimum), plus standalone seat and scrape-interval drills for New Relic and Grafana Cloud and a regional ingest table for Better Stack.'
  },
  {
    name: 'Why does the Datadog commitment remain locked during incident spikes?',
    answer:
      'Existing month-to-month Datadog log commitments are billed in full even if actual volume drops, and traffic spikes do not automatically rewrite an active contract. Keeping the commitment locked isolates the $3.75/M on-demand index overage from payload-only byte growth. Next-month re-commitment modeling is shown in a separate collapsible drawer.'
  },
  {
    name: 'Why does OpenObserve refuse to display a total when query scan GB is unknown?',
    answer:
      'OpenObserve Cloud bills $0.01 per GB scanned in queries in addition to $0.70/GB on-demand ingestion. Treating unknown query volume as zero hides material cost differences, such as the $240, $255, and $270 crossover points at 3,000, 4,500, and 6,000 GB queried. When query GB is omitted, OverageIndex displays ingestion only and refuses the total and delta.'
  },
  {
    name: 'Why are Better Stack retention fees and 30-day totals marked Unverified?',
    answer:
      'Public documentation and the Better Stack pricing API verify regional pay-as-you-go ingest rates ($0.15/GB US, $0.10/GB EU, $0.35/GB SG after the 3 GB free allowance), but do not provide invoice-verified rules for cross-month inventory rollover or first-month ramp billing. Rather than guessing, retention fees and 30-day totals are explicitly refused until verified.'
  },
  {
    name: 'Does OverageIndex send my workload numbers or usage data to any server?',
    answer:
      'No. All calculations run strictly in browser memory with zero third-party analytics, zero external fonts, and a Content-Security-Policy blocking outbound fetch or XHR requests. When you explicitly share a scenario, parameters are encoded into a client-side URL hash fragment (#v=1&rev=...) that browsers do not transmit to web servers, though fragments may appear in local browser history or recipient devices.'
  },
  {
    name: 'How can I verify calculations offline or report a pricing correction?',
    answer:
      'You can reproduce every calculation to the exact cent offline using the published pricing-schemas.json file and node scripts/recompute.mjs. To report a public rate card change or methodology error with official source links and redacted inputs (no raw invoices or account identifiers), email audit@overageindex.com.'
  }
];
