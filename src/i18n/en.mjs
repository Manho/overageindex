// English (en) canonical single-source dictionary for OverageIndex v2.0.
// Byte-faithful to the locked v2.0 Direction B Archival Print Broadsheet copy.
// Zero-import pure data module so it loads identically in Node SSR and browser ES modules.

const EN_LEGAL_DISCLAIMER =
  'Independent estimate; not affiliated with or endorsed by any listed vendor. Calculated from public list prices for the stated region, contract basis, volume, and verification date, covering listed line items only. Excludes private discounts, credits, taxes, migration labor, and unlisted services. Vendor metering and rounding may differ; refer to official order forms and invoices for actual charges.';

const en = {
  meta: {
    code: 'en',
    slug: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    nativeName: 'English',
    shortLabel: 'EN',
    homePath: '/',
    methodologyPath: '/methodology/',
    title: 'OverageIndex — 30-Day Hot Log Bill & Incident Spike Simulator',
    methodologyTitle: 'Methodology, Coverage Boundaries & Revision Log — OverageIndex',
    methodologyDescription:
      'Deterministic decimal calculation rules, 8-vendor coverage boundary table, public rate card revision log, and sponsorship independence charter for OverageIndex.',
    notFoundTitle: '404 — Page Not Found — OverageIndex',
    h1: '30-Day Hot Log Bill & Incident Spike Simulator',
    tagline:
      'Deterministic 30-day hot log bill comparison and incident spike simulator built from verified public list prices, fixed-point decimal math, and zero telemetry.'
  },
  nav: {
    primaryAria: 'Primary',
    simulator: 'Simulator',
    methodology: 'Methodology',
    langAria: 'Select language',
    edition: 'Synthetic Example · Public List Prices · Verified {verifiedAt}',
    deckPrefix: 'Fixed 30d (720h) · US public list · 100% indexed · $0 · Offline CLI recomputable (',
    deckSuffix: ')'
  },
  hero: {
    clause: {
      p1: 'Simulate ',
      p2: ' GB/mo baseline & ',
      p3: ' M indexed events, with Datadog commit ',
      locked: 'locked',
      p4: ' at ',
      p5: ' M and OpenObserve query scan ',
      p6: ' GB ',
      p7: ', under:'
    },
    gbAria: 'Baseline Ingest GB',
    eventsAria: 'Indexed Events Millions',
    commitAria: 'Locked Datadog Commitment Millions',
    queryAria: 'OpenObserve Query Scan GB',
    unknownPlaceholder: 'Unknown',
    unknownBtn: 'Unknown',
    presetsAria: 'Incident Spike Presets',
    preset24Sync: '24h 5× · Events 5×',
    preset24Payload: '24h 5× · Payload',
    preset72Sync: '72h 5× · Events 5×',
    presetBase: 'Baseline (0)',
    scenariosAria: '12 Audited Workload Scenarios',
    resetBtn: 'Reset',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× Retry Storm (Sync)',
      'json-bloat-24h-payload': '02 · 24h 5× JSON Bloat (Payload)',
      'weekend-loop-72h-sync': '03 · 72h 5× Weekend Loop (Sync)',
      'steady-baseline-300': '04 · Steady Baseline (300 GB / 300M)',
      'early-team-80gb-floor': '05 · Early Team 80 GB ($49 Floor)',
      'signoz-floor-edge-122-5': '06 · SigNoz Floor Edge (122.5 GB)',
      'ondemand-low-scan-3k': '07 · On-Demand Low Scan (Q=3k)',
      'exact-crossover-4-5k': '08 · Exact Crossover (Q=4.5k, $255)',
      'heavy-dashboard-scan-6k': '09 · Heavy Dashboard Scan (Q=6k)',
      'oo-query-unknown-refused': '10 · OO Query Unknown (Refused)',
      'recommit-flip-30m-10kb': '11 · Re-Commit Flip (30M / 10KB)',
      'high-volume-fleet-2400': '12 · High-Volume Fleet (2,400 GB)'
    }
  },
  verdict: {
    kicker: 'Same +{extraGB} GB Spike · Datadog Delta',
    syncLabel: 'Events Scale 5×',
    payloadLabel: 'Payload Only',
    overageNote: '+{amount} overage',
    zeroOverageNote: '$0.00 overage',
    svgAria: 'Proportional comparison of Datadog Events Scale 5x versus Payload Only delta'
  },
  ledger: {
    sectionAria: '30-Day Hot Log Reconciliation Ledger',
    heading: 'Schedule A · 30-Day Full-Index Hot Log Comparison (Fixed Alphabetical Order)',
    tableAria: 'Schedule A 30-day hot log ledger',
    colVendor: 'Vendor & Public Rate Basis',
    colBase: 'Baseline (30d)',
    colInc: 'Incident (30d)',
    colDelta: 'Delta (30d) & Penalty Split',
    scopeReadout: '{gb} GB · {events}M evts · rev {rev}{stale}',
    staleTag: ' · STALE',
    formulaToggle: '▸ Formula & verified sources',
    totalLabel: 'Total',
    verifiedPrefix: 'Verified',
    totalRefused: 'Total refused',
    refusedQUnknown: 'Refused (Q unknown)',
    ingestPrefix: 'Ingest {amount}',
    ingestDeltaOnly: 'ingest delta {amount} only',
    floorActive: '$49 floor active',
    unknownRefused: 'UNKNOWN (refused)',
    captionOverage: '+{amount} on-demand index overage',
    captionDdIngestOnly: 'ingest only · $0.00 index overage',
    captionLinearIngest: 'linear ingest only · no overage tier',
    captionFloorAbsorbed: 'absorbed inside $49 floor',
    captionNoSpike: 'no spike applied',
    planContractBasis: {
      'dd.logs.standard.monthly':
        'Month-to-month commitment + on-demand overage (explicitly assumed combination; commitment locked against slider changes)',
      'oo.cloud.ondemand':
        'On-Demand monthly list rates ($0.70/GB ingest + $0.01/GB scanned query; 12-month $0.50/GB contract noted separately)',
      'signoz.teams.monthly.logsOnly':
        'Standalone logs-only account ($49/mo minimum spend applies across account usage; incremental cost differs for existing accounts)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Log Ingestion',
      'dd.logs.standard.monthly:index': 'Indexed Log Events (30d)',
      'oo.cloud.ondemand:ingest': 'Log Ingestion (30d default retention)',
      'oo.cloud.ondemand:query': 'Query Data Scanned',
      'signoz.teams.monthly.logsOnly:ingest': 'Log Ingestion & 30d Retention'
    },
    avgBytesDerived: 'Derived avg: {base} B/event{inc}',
    avgBytesArrow: ' → {inc} B/event',
    avgBytesNA: 'Derived avg: N/A (0 indexed events)',
    inMemoryNote: 'In-memory only · 0 outbound requests',
    shareBtn: 'Share (#fragment)',
    copyMdBtn: 'Copy Markdown',
    copiedFeedback: 'Copied to clipboard.',
    manualCopyFeedback: 'Ready in preview box (copy manually).',
    appliedHashFeedback: 'Applied #fragment to address bar (client-side only).',
    sharePanelTitle: 'Client-Side URL Fragment Preview:',
    sharePanelNoteBefore: 'Per RFC 3986, browsers never transmit ',
    sharePanelNoteAfter:
      ' parameters to web servers, though fragments may appear in local browser history, sync, or recipient devices. Do not embed secrets, customer names, or private contract discounts.',
    shareRoundLabel: 'Round numbers to whole integers',
    shareDrillsLabel: 'Include Drill A/B & Better Stack inputs',
    sharePreviewAria: 'Share URL preview',
    copyShareBtn: 'Copy Share Link',
    applyHashBtn: 'Apply #fragment to Address Bar',
    mdPreviewLabel: 'Markdown Reconciliation Export (includes sources, exclusions & mandatory legal disclaimer):'
  },
  drawers: {
    customSummary: '▸ Custom spike window & incident query scan · Active: {active} · Incident Q = {q}',
    editLabel: 'Edit',
    windowLabel: 'Window (0–720h)',
    factorLabel: 'Multiplier (>=1×)',
    modeLabel: 'Mode',
    modeAria: 'Spike Mode',
    modeSync: 'Events scale synchronously',
    modePayload: 'Payload bytes only (events fixed)',
    modeBaseline: 'Baseline (no spike)',
    modeSyncShort: 'Events Sync',
    modePayloadShort: 'Payload Only',
    modeBaselineShort: 'Baseline',
    modeBaselineDesc: '0h (Baseline)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Incident OO Query (GB)',
    unknownText: 'Unknown',
    recommitSummary:
      '▸ Next-Month Re-Commitment Flip Point (does not alter locked contract C) · Parity at {events}M events ({bytes})',
    inspectLabel: 'Inspect',
    recommitTableAria: 'Next-month re-commitment flip point',
    colIndexedEvents: 'Indexed Events (G=300 GB)',
    colDdRecommit: 'Datadog Next-Month Re-Commit (C=I)',
    colSzStandalone: 'SigNoz Standalone',
    colDdLocked: 'Datadog w/ Locked C={commit}M',
    bPerEvt: '{bytes} B/evt',
    recommitNoteSSR:
      'Flip point at G = 300 GB occurs at 30M events (10,000 B/event, $120.00) only when re-contracting next month. Under a locked 300M commitment, Datadog stays at $930.00. SigNoz existing-account incremental formula: max($49, prior + added) − max($49, prior) ($40 prior + $20 added logs = +$11.00).',
    recommitNoteRuntime:
      'Flip point at G = 300 GB occurs at 30M events (10,000 B/event, $120.00) only when re-contracting next month. Under a locked {commit}M commitment, Datadog stays locked across spikes. SigNoz existing-account incremental note: max($49, prior + added) − max($49, prior), e.g. $40 prior + $20 added logs = +$11.00.'
  },
  crossover: {
    sectionAria: 'Query Scan Crossover',
    heading: 'Schedule A.2 · Query Scan Crossover (OpenObserve vs Datadog On-Demand)',
    meta: 'Fixed G = 300 GB · I = 60M events · C = 0M',
    plateTitle: '30-Day Bill ($) vs Scanned Query Volume (GB)',
    plateRight: 'Crossover: 4,500 GB ($255.00)',
    svgAria: 'OpenObserve vs Datadog On-Demand query scan crossover chart at 4,500 GB and $255',
    svgDdLabel: 'Datadog On-Demand $255.00',
    svgCrossLabel: 'Crossover: 4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: 'Query scan crossover points',
    colQueryScan: 'Query Scan (Q)',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO vs DD',
    colSzRef: 'SigNoz Ref',
    loadAria: 'Load query scan crossover point',
    loadBtn: 'Load Q = {q} GB',
    note: 'Sample: G = 300 GB, I = 60M events, C = 0 (pure on-demand). Every +1,500 GB queried shifts OpenObserve by +$15.00; only Datadog and OpenObserve cross at 4,500 GB ($255.00), while SigNoz remains $120.00.'
  },
  drills: {
    sectionAria: 'Standalone High-Frequency Metering Drills',
    heading: 'Standalone Metering Cliffs · Seat Cap & Scrape Amplification',
    meta: 'Separate vendor rate card drills (excluded from Schedule A log totals)',
    nr: {
      title: 'Drill A · New Relic Seat Cliff (5 → 6)',
      shareBtn: 'Share Drill A',
      svgAria: 'New Relic 5 to 6 seat cliff diagram',
      svg5Std: '5 Std: $406',
      svg6Cap: '6th Seat: Standard Cap Refused (Max 5)',
      svgProDelta: 'Pro delta: +$1,688 (+416%) min',
      svgStdFoot: 'Standard (Seats Only)',
      svgProFoot: 'Pro: $2,094 Annual · $2,345.28 Monthly · $2,512.80 PAYG',
      presetsAria: 'New Relic seat presets',
      p5: '5 Std ($406)',
      p6Std: '6th Std (Cliff)',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Edition',
      editionAria: 'New Relic Edition',
      optStd: 'Standard (max 5 Full)',
      optPro: 'Pro Edition',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Decrease Full Users',
      incFullAria: 'Increase Full Users',
      fullAria: 'Full Users',
      decCoreAria: 'Decrease Core Users',
      incCoreAria: 'Increase Core Users',
      coreAria: 'Core Users',
      perMo: '/ mo',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Pro Edition · {full} Full, {core} Core',
      overLimitStamp: 'OVER LIMIT · STANDARD CAP REFUSED',
      switchProBtn: 'Switch manually to Pro ({full} Full) →',
      overLimitMsg:
        'Standard edition caps at {max} Full Users and accounts cannot mix Standard and Pro Full Users. Explicitly switch edition to Pro or reassign seats to Core ($49/seat, reduced permissions).',
      altPrefix: 'Alternative: ',
      tryCoreBtn: 'Compare 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. Adding a 6th Full User exceeds the Standard plan cap (refused without silent upgrade); explicit Pro yields $2,094.00 (Annual upfront equiv.) / $2,345.28 (Monthly) / $2,512.80 (Pay-as-you-go). Reference (reduced permissions): 5 Full + 1 Core = ',
      stdNoteRuntime:
        '{formula}. Reference (reduced permissions): 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Seats only; excludes data ingest fees.',
      proTableAria: 'New Relic Pro billing options',
      colCadence: 'Pro Billing Cadence',
      colMonthly: 'Monthly Total',
      colDeltaVs5: 'Delta vs 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Annual Upfront (monthly equiv.)',
        monthlyBilling: 'Pro Monthly Billing',
        payAsYouGo: 'Pro Pay-As-You-Go (On-Demand)'
      },
      perSeat: '/seat',
      proNotePrefix: 'Reference (reduced permissions): 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Verified sources (New Relic)',
      invalidStamp: 'INVALID INPUT'
    },
    gf: {
      title: 'Drill B · Grafana Scrape Interval (60s → 15s)',
      shareBtn: 'Share Drill B',
      svgAria: 'Grafana Cloud DPM billable series gauge',
      svgIncluded: '10k Included',
      svgBillable: '{n} bill.',
      svgPreview15s: '15s preview: 32k → $143/mo',
      svgExcess: '+{excess} excess → {cost}/mo',
      svgWithinFree: 'Within 10k free (15s → 32k / $143)',
      svgSeriesAxis: '50k series',
      presetsAria: 'Grafana scrape interval presets',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 Active Series',
      intervalLabel: 'Scrape (sec)',
      lblDpm: 'Total DPM',
      lblBillable: 'Billable Series',
      lblExcess: 'Excess (>10k)',
      lblCost: '1st-Tier Overage',
      formulaNoteSSR:
        'Formula: {formula} × $6.50/1k = {cost}. At 15s scrape: {bill15} billable ({exc15} excess) → {cost15}/mo illustrative first-tier. Excludes $19.00 Pro platform fee & volume tiers.',
      formulaNoteRuntime:
        'Formula: {formula} × $6.50/1k = {cost}. Reverting to 60s removes excess immediately. Excludes ${fee} Pro platform fee & volume tiers.',
      sourcesToggle: '▸ Verified sources (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack Regional Reference Table',
    heading: 'Schedule B · Better Stack Telemetry Regional Ingest Reference',
    meta: '{ingested} GB ingest − {free} GB / {days}d free = {billable} GB billable · Retention & 30d total Unverified',
    inputLabel: 'Monthly Ingest Sample (GB)',
    inputHint: '3 GB free allowance deducted (303 → 300 GB billable)',
    tableAria: 'Better Stack Telemetry regional ingest reference',
    colRegion: 'Region',
    colIngestRate: 'Ingest Rate',
    colBillable: 'Billable GB',
    colIngestFee: 'Ingest Fee',
    colRetentionList: 'Retention List',
    colRetentionFee: '30d Retention Fee',
    colTotal30d: '30d Total',
    gbMoUnit: '/ GB-mo',
    unverifiedRefused: 'Unverified (total refused)',
    unverifiedNote:
      'Retention fee and 30-day total are marked Unverified and refused: public docs do not provide invoice-verified proof for cross-month inventory rollover, first-month ramp, or partial-month retention proration.',
    sourcesToggle: '▸ Verified sources (Better Stack)',
    regions: {
      US: 'United States',
      EU: 'Europe',
      SG: 'Singapore'
    }
  },
  statusLabels: {
    reproducible: '● Verified List',
    conditional: '◐ Assumed Contract',
    partial_only: '○ Partial · Refused',
    over_limit: '▲ Plan Cap Exceeded',
    invalid: '▲ Invalid Input'
  },
  errors: {
    bannerPrefix: 'Validation / Replay Error:',
    staleStamp: 'Stale · Last Valid Retained',
    replayFailedPrefix: 'Fragment replay failed: ',
    unsupportedVersion:
      'Unsupported scenario engine version "{got}". Expected v={expected}. Refusing to replay with incompatible rules.',
    unavailableRevision:
      'Unavailable rate revision "{got}". Loaded rate card is "{expected}". Refusing to silently substitute latest list prices.',
    disallowedParam: 'Disallowed fragment parameter: "{key}"',
    duplicateParam: 'Duplicate fragment parameter: "{key}"',
    malformedSegment: 'Malformed fragment segment: "{seg}"',
    invalidEncoding: 'Invalid percent-encoding in URL fragment',
    duplicateIncQuery: 'Duplicate incident query parameter: both "iq" and "incQ" present',
    commitRequired: 'committedM: required (explicitly pass 0 for pure on-demand)',
    fieldRequiredInt: '{field}: required integer',
    fieldNonNegInt: '{field}: must be a non-negative integer',
    fieldOutOfRange: '{field}: integer out of range',
    fieldRequired: '{field}: required',
    windowExceeds: 'spikeWindowHours: cannot exceed {max} hours in a 30-day period',
    factorMin: 'spikeFactor: must be >= 1',
    scrapePositive: 'scrapeIntervalSec: must be > 0',
    fieldNegative: '{field}: Negative value not allowed',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Audit Scope & Frequently Asked Questions',
    heading: 'Audit Scope & Frequently Asked Questions',
    meta: 'Matches JSON-LD FAQPage verbatim',
    items: [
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
    ]
  },
  methodology: {
    heroH1: 'Methodology, Coverage Boundaries & Revision Log',
    heroDesc:
      'Deterministic fixed-point calculation rules, eight-vendor coverage boundaries, public rate card revision log, and sponsorship independence charter.',
    tocAria: 'Methodology Sections',
    tocTitle: 'On This Sheet',
    toc: [
      '1. Calculation Basis',
      '2. Coverage Boundaries',
      '3. Revision Log',
      '4. Official Sources',
      '5. Independence Charter'
    ],
    s1Title: '1. Deterministic Calculation Basis & Verification Status Key',
    s1Meta: 'Engine v{engine} · rev {rev}',
    s1ProseBefore:
      'All calculations execute over exact rational BigInt arithmetic with zero intermediate rounding and zero floating-point drift. Currency values are rounded half-up to the cent only at final display formatting. Only four enumerated operators are permitted in the core log billing engine: ',
    s1ProseAnd: ', and ',
    s1ProseEnd: '.',
    s1StatusAria: 'Verification status key',
    s1StatusDescs: {
      reproducible:
        'All required inputs are explicit, within published plan scope, and verified against official public rate cards.',
      conditional:
        'Formula is deterministic under an explicitly disclosed contract or starting-tier assumption (e.g., Datadog month-to-month commitment + on-demand overage; Grafana first-tier linear rate without volume discounts).',
      partial_only:
        'One or more required billing inputs or rules are unverified or unknown (e.g., OpenObserve with unknown query GB; Better Stack retention/30d total). Known line items are shown; totals and cross-vendor deltas are refused.',
      over_limit:
        'Requested workload exceeds published plan caps (e.g., New Relic Standard > 5 Full Users; Honeycomb Pro > 750M events). Calculation for the exceeded tier is refused without silent auto-upgrade.',
      invalid:
        'Negative, non-numeric, out-of-range, missing required commitment, unknown engine version, or unavailable schema revision. Previous valid ledger is retained and marked Stale.'
    },
    s1SelfHostedStrong: 'Self-Hosted Exclusion:',
    s1SelfHostedText:
      ' OverageIndex does not model a zero-labor self-hosted baseline. Equivalent self-hosted comparisons must independently account for compute nodes, NVMe/SSD storage, object storage, cross-AZ transfer, backup/restore drills, and on-call engineering labor.',
    s2Title: '2. Vendor Coverage Boundary Table (8 Vendors + ClickHouse Deferred)',
    s2Meta: 'Verified {verifiedAt}',
    s2TableAria: 'Vendor coverage boundary table',
    s2Cols: ['Vendor', 'Placement', 'Status', 'Included Scope', 'Excluded / Refused Boundaries'],
    coverageRows: {
      Datadog: {
        placement: 'Main Table (30d Hot Logs)',
        included:
          'Standard Log Ingestion ($0.10/GB) + 30d Indexed Events (month-to-month commitment $3.00/M + on-demand overage $3.75/M).',
        excluded:
          'Hosts (HWMP/MHP), containers, custom metrics, APM spans, Flex Logs, 3/7/15d retention buckets, private discounts.'
      },
      OpenObserve: {
        placement: 'Main Table (30d Hot Logs)',
        included:
          'Cloud On-Demand log ingestion ($0.70/GB, 30d default retention) + explicit query scan volume ($0.01/GB). Refuses total if query GB is unknown.',
        excluded:
          '12-month contract ($0.50/GB noted separately), extended retention beyond 30d (+$0.02/GB per 30d), self-hosted enterprise.'
      },
      SigNoz: {
        placement: 'Main Table (30d Hot Logs)',
        included: 'Cloud Teams standalone logs-only account: max($49.00, $0.40/GB) for 30d retention.',
        excluded:
          'Shared multi-signal minimum spend allocation (incremental formula shown separately), metrics samples, traces, startup/enterprise plans.'
      },
      'New Relic': {
        placement: 'Standalone Drill A (Seats Only)',
        included:
          'Standard 5 Full User ceiling ($406), explicit Pro upgrade options ($2,094 / $2,345.28 / $2,512.80), and 5 Full + 1 Core ($455) comparison.',
        excluded:
          'Data ingest fees ($0.40 Original / $0.60 Data Plus beyond 100 GB free), EU surcharge, extended retention, Compute pricing.'
      },
      'Grafana Cloud': {
        placement: 'Standalone Drill B (Metrics DPM)',
        included:
          'Steady active series billable formula max(P95 active, P95 DPM / included DPM) - 10k and illustrative first-tier rate ($6.50/1k).',
        excluded:
          'Volume tier discounts, $19 Pro platform fee, active user seats, Grafana Logs processing/write/retention/query overage, traces.'
      },
      'Better Stack': {
        placement: 'Regional Reference Table (Ingest Only)',
        included: 'US ($0.15/GB), EU ($0.10/GB), and SG ($0.35/GB) pay-as-you-go ingest after 3 GB free allowance.',
        excluded:
          '30-day retention fee and 30-day total are marked Unverified and refused pending invoice proof of cross-month rollover and first-month ramp.'
      },
      Honeycomb: {
        placement: 'Excluded from Dollar Comparison',
        included:
          'Quota risk disclosure only: Free caps at 20M events/mo; Pro starts at $150 (50M) up to 750M events/mo with throttling risk after 2 consecutive over-limit months.',
        excluded:
          'No dollar estimate. Intermediate Pro tiers and overage billing are unpublished; linear $3/M extrapolation is strictly prohibited.'
      },
      Axiom: {
        placement: 'Excluded from Main Table',
        included:
          'Published Cloud structure ($25 platform fee, 1,000 GB ingest, 100 GB-hours query, tiered compressed storage) documented for transparency.',
        excluded:
          'Excluded from 30d log comparison because query metering uses compute GB-hours, which cannot be derived from scanned GB or ingest volume.'
      },
      'ClickHouse Observability': {
        placement: 'Deferred (Beta)',
        included: 'Managed Scale lists $0.20/GB uncompressed logs with temporary 50% beta pricing.',
        excluded:
          'Deferred from modeling until post-beta GA list rates and standard search quota boundaries are finalized.'
      }
    },
    s3Title: '3. Public Rate Card Revision Log',
    s3Meta: 'Discovery vs. Verification vs. Vendor Effective dates',
    s3TableAria: 'Public rate card revision log',
    s3Cols: ['Revision', 'Discovered', 'Verified', 'Vendor Effective', 'Site Updated', 'Summary'],
    notStated: 'Not stated',
    revSummaries: {
      '2026-12-23.v1':
        'Initial public rate card capture and verification for three 30-day hot log plans, two standalone metering drills, one regional ingest reference table, and three excluded/deferred vendor boundary notes.'
    },
    s4Title: '4. Verified Official Sources Registry',
    s4Meta: '{count} registered public URLs',
    s4TableAria: 'Verified official sources registry',
    s4Cols: ['Ref ID', 'Vendor', 'Official Source & Section', 'Checked', 'Audit Notes'],
    s5Title: '5. Sponsorship Independence Charter & Open-Source Corrections',
    s5Meta: 'Strict wall between advertising and arithmetic',
    s5IndepStrong: 'Calculation Independence:',
    s5IndepBefore:
      ' Vendor inclusion, alphabetical ordering, formulas, status grades, and error corrections are strictly insulated from commercial relationships. Any future paid placement is physically separated from calculation tables, labeled ',
    s5PaidAd: 'Paid Advertisement',
    s5IndepAfter: ', excluded from Markdown exports, and carries zero tracking pixels or workload forwarding.',
    s5IntakeStrong: 'Correction Intake:',
    s5IntakeText:
      ' Found a published list price revision, metering edge case, or formula discrepancy? Send the official vendor URL, region, contract basis, verification date, and redacted minimal numeric inputs (never send raw invoices, API keys, or customer identifiers) to {email}.'
  },
  footer: {
    disclosureLabel: 'Disclosure:',
    legalDisclaimer: EN_LEGAL_DISCLAIMER,
    charterLabel: 'Independence Charter:',
    charterText:
      'OverageIndex operates as an independent public rate-card audit. No affiliate links, no tracking scripts, no external fonts, and no paid rankings. Corrections (public source links and redacted numbers only): {email}.',
    linkSimulator: 'Simulator',
    linkMethodology: 'Methodology & Revision Log'
  },
  notFound: {
    kicker: 'HTTP 404 · Not Found · noindex',
    h1: '404 — Page Not Found',
    body: 'The requested path does not exist on OverageIndex. Return to the 30-Day Hot Log Bill & Incident Spike Simulator or inspect the Methodology & Revision Log.',
    btnSimulator: 'Open Simulator',
    btnMethodology: 'Methodology & Revision Log'
  },
  markdown: {
    title: '# OverageIndex — 30-Day Hot Log Reconciliation Sheet',
    invalidMsg: '# OverageIndex Reconciliation Sheet\n\nScenario is invalid and cannot be exported.',
    statusLabel: 'Status',
    statusValue: 'Synthetic Example · Public List Prices · Verified {verifiedAt}',
    revisionLabel: 'Schema Revision',
    engineLabel: 'Engine v{engine}',
    scopeLabel: 'Scope',
    scopeValue:
      '{days}-day period ({hours}h) · {region} · {channel} · {retention}d retention · {indexPct}% indexed · {currency}',
    baselineLabel: 'Baseline Inputs',
    baselineValue:
      'Ingest = `{gb} GB`, Indexed Events = `{events}M`, Locked Datadog Commitment = `{commit}M`, OpenObserve Query Scan = `{q}`',
    incidentLabel: 'Incident Scenario',
    incidentValue:
      '{mode} → Ingest = `{gb} GB` (+{extraGb} GB), Indexed Events = `{events}M` (+{extraEvents}M), Locked Commitment = `{commit}M` (unchanged), Query Scan = `{q}`',
    unknownRefused: 'Unknown (refused)',
    modeBaseline: 'Baseline (no incident spike)',
    modeSync: '{hours}h {factor}x spike (events scale synchronously)',
    modePayload: '{hours}h {factor}x spike (larger payload bytes only, event count fixed)',
    mainHeading: '## Main 30-Day Hot Log Comparison (Fixed Alphabetical Order)',
    tableHeaders: ['Vendor Plan', 'Baseline (30d)', 'Incident Month (30d)', 'Incident Delta', 'Status', 'Formula (Incident)'],
    partialRefused: 'Partial / Refused',
    refused: 'Refused',
    exclusionsHeading: '## Exclusions & Assumptions',
    exclusions: [
      'Public list prices only; excludes private enterprise discounts, committed spend credits, taxes, egress fees, migration labor, and unlisted signals (hosts, containers, metrics, APM traces).',
      'Equal billable ingest GB across vendors is an explicit modeling assumption; vendor compression and metering points differ.',
      'Datadog monthly commitment remains locked across incident toggles and is never auto-recontracted.',
      'SigNoz $49/mo minimum spend applies to standalone logs-only accounts; existing multi-signal accounts incur incremental spend only.',
      'OpenObserve requires explicit query scan GB; when unknown, only ingestion is shown and totals/deltas are refused.'
    ],
    sourcesHeading: '## Official Public Sources',
    verifiedWord: 'verified',
    disclaimerHeading: '## Disclaimer',
    offlineLine: 'Offline recomputation: `node scripts/recompute.mjs` · Canonical URL: {url}'
  }
};

export default en;
