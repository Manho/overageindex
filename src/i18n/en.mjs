// English (en) canonical single-source dictionary for OverageIndex v2.0.
// Human-first engineer prose + pro-verifiable rate-card precision.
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
    title: 'OverageIndex — Cloud Log Bill & Incident Spike Calculator',
    methodologyTitle: 'How We Calculate Bills, Coverage & Price Log — OverageIndex',
    methodologyDescription:
      'Exact fixed-point billing math, 9-vendor coverage scope, public price list change log, and editorial independence rules for OverageIndex.',
    notFoundTitle: '404 — Page Not Found — OverageIndex',
    h1: 'Cloud Log Bill & Incident Spike Calculator',
    tagline:
      'See what a 1-day retry storm or bloated JSON bug adds to your 30-day cloud log bill across Datadog, OpenObserve, and SigNoz — calculated from verified public prices with zero data uploads.'
  },
  nav: {
    primaryAria: 'Primary',
    simulator: 'Calculator',
    methodology: 'How It’s Calculated',
    langAria: 'Select language',
    edition: 'Sample Scenario · Official Public Prices · Checked {verifiedAt}',
    deck: 'See what one bad deploy or retry storm adds to a 30-day searchable cloud log bill across Datadog, OpenObserve, and SigNoz.'
  },
  film: {
    triggerLabel: 'Watch 33s audit film',
    triggerNote: 'Same-origin MP4 · loads only on click',
    dialogTitle: '33-Second Billing Spike Walkthrough',
    dialogMeta: 'Scenario 01 · 38.5× divergence · loaded locally with zero telemetry',
    closeLabel: 'Close',
    closeAria: 'Close audit film dialog',
    videoAria: 'OverageIndex 33-second audit walkthrough video',
    noSupport: 'Your browser cannot play inline MP4 video.'
  },
  hero: {
    inputs: {
      gbLabel: 'Normal monthly log volume',
      gbUnit: 'GB / mo',
      gbHint: 'Total log data your services ship in a calm 30-day month',
      eventsLabel: 'Normal searchable log lines',
      eventsUnit: 'M lines',
      eventsHint: 'Log entries kept searchable for 30 days (~1 KB/line → 300 GB ≈ 300M)',
      commitLabel: 'Datadog prepaid monthly quota',
      commitUnit: 'M locked',
      commitHint: 'Pre-booked monthly lines; a mid-month spike cannot rewrite your active plan',
      queryLabel: 'Data scanned by searches (OpenObserve)',
      queryUnit: 'GB / mo',
      queryHint: 'Log data scanned by dashboards & queries each month (click Not sure if unknown)'
    },
    gbAria: 'Normal monthly log volume in GB',
    eventsAria: 'Normal searchable log lines in millions',
    commitAria: 'Locked Datadog prepaid monthly quota in millions',
    queryAria: 'OpenObserve monthly query scan volume in GB',
    unknownPlaceholder: 'Not sure',
    unknownBtn: 'Not sure',
    presetsAria: 'Traffic spike presets',
    preset24Sync: '24h · 5× More Lines',
    preset24Payload: '24h · 5× Bigger Lines',
    preset72Sync: '72h · 5× Weekend Loop',
    presetBase: 'Normal Month',
    scenariosAria: '12 real-world workload presets',
    scenarioCustom: 'Custom parameters — choose a preset',
    resetBtn: 'Reset',
    scenarios: {
      'retry-storm-24h-sync': '01 · API Retry Storm: 24h, 5× more log lines',
      'json-bloat-24h-payload': '02 · Bloated JSON Bug: 24h, 5× bigger lines',
      'weekend-loop-72h-sync': '03 · Unnoticed Weekend Loop: 72h, 5× more lines',
      'steady-baseline-300': '04 · Calm Month: 300 GB / 300M lines (no spike)',
      'early-team-80gb-floor': '05 · Small Team 80 GB (hits SigNoz $49 minimum)',
      'signoz-floor-edge-122-5': '06 · SigNoz $49 Minimum Break-Even (122.5 GB)',
      'ondemand-low-scan-3k': '07 · No Prepaid Plan · Light Search (3,000 GB)',
      'exact-crossover-4-5k': '08 · Search Cost Tie: OO = DD (4,500 GB, $255)',
      'heavy-dashboard-scan-6k': '09 · Heavy Dashboard Polling (6,000 GB scanned)',
      'oo-query-unknown-refused': '10 · Search Volume Unknown (OO total omitted)',
      'recommit-flip-30m-10kb': '11 · Large 10 KB Logs (30M · next-month tie)',
      'high-volume-fleet-2400': '12 · High-Volume Fleet (2,400 GB / 2,000M quota)'
    }
  },
  verdict: {
    kicker: 'Same +{extraGB} GB Log Spike · Datadog Extra Bill Differs by',
    syncLabel: '5× More Lines (Retry Storm)',
    payloadLabel: '5× Bigger Lines (Fat JSON)',
    overageNote: 'includes +{amount} line overage',
    zeroOverageNote: '$0.00 line overage',
    plainExplain:
      'SigNoz ($0.40/GB) and OpenObserve ($0.70/GB) bill log volume by gigabyte, so +40 GB adds +$16 or +$28 either way. Datadog charges $0.10/GB to ingest plus $3.75 per million extra searchable lines above your prepaid quota (25% above the $3.00/M prepaid rate) — so 40M extra lines adds +$150 in line overages on top of +$4 ingest.',
    svgAria: 'Bar comparison showing Datadog 5x more lines versus 5x bigger lines extra cost'
  },
  glossary: {
    summary: 'New to cloud log billing? 30-second glossary (4 terms)',
    toggleLabel: 'Read',
    closeLabel: 'Hide',
    items: [
      {
        term: '1. Log Volume (GB) vs. Searchable Lines (M)',
        body: 'Vendors meter logs in two ways: by total gigabytes shipped (like parcel weight) or by millions of searchable log lines ("indexed events"). Lots of short lines cost very little by GB, but get expensive fast when billed per million lines.'
      },
      {
        term: '2. Prepaid Monthly Quota (Commit) & Overage',
        body: 'On Datadog Standard Logs (30-day retention), teams pre-book a monthly line quota at $3.00/M and pay for it even if underused. When an incident pushes volume past that quota, extra lines are billed at $3.75/M on-demand.'
      },
      {
        term: '3. More Lines vs. Bigger Lines',
        body: 'A retry loop prints 5× more log entries, blowing past a line quota. Accidentally logging a huge JSON payload makes each entry 5× heavier in bytes while keeping line count flat — triggering $0 in per-line overages.'
      },
      {
        term: '4. Search Scan (Query GB) & Monthly Minimum',
        body: 'OpenObserve charges a low ingest rate ($0.70/GB on-demand) plus $0.01 per GB scanned whenever dashboards or engineers search logs. SigNoz charges $0.40/GB with no per-line or query fee, subject to a $49/mo account minimum.'
      }
    ]
  },
  ledger: {
    sectionAria: '30-Day Cloud Log Bill Comparison',
    heading: '30-Day Searchable Log Bill Comparison (Datadog · OpenObserve · SigNoz)',
    tableAria: '30-day cloud log bill comparison table',
    colVendor: 'Vendor & How It Bills',
    colBase: 'Normal Month',
    colInc: 'Spike Month',
    colDelta: 'Extra Cost From Spike',
    scopeReadout: 'Spike month: {gb} GB · {events}M lines · rates {rev}{stale} · A–Z order',
    staleTag: ' · OUTDATED INPUT',
    formulaToggle: '▸ Exact math & official pricing links',
    totalLabel: 'Total',
    verifiedPrefix: 'Checked',
    totalRefused: 'Total omitted',
    refusedQUnknown: 'Needs query GB',
    ingestPrefix: 'Ingest only: {amount}',
    ingestDeltaOnly: 'ingest change {amount} only',
    floorActive: '$49/mo minimum applied',
    unknownRefused: 'Not entered (total omitted)',
    captionOverage: 'includes +{amount} line overage ($3.75/M)',
    captionDdIngestOnly: 'ingest GB only · $0.00 line overage',
    captionLinearIngest: 'flat per-GB rate · no overage markup',
    captionFloorAbsorbed: 'covered inside $49/mo minimum',
    captionNoSpike: 'normal month (no spike)',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '$0.10/GB ingest + $3.00/M prepaid monthly quota + $3.75/M overage (quota stays fixed during mid-month spikes)',
      'oo.cloud.ondemand':
        'Pay-as-you-go: $0.70/GB ingest + $0.01/GB scanned by searches ($0.50/GB on 12-month commit)',
      'signoz.teams.monthly.logsOnly':
        'Flat $0.40/GB w/ 30d retention ($49/mo account minimum; existing metrics/traces usage shares that $49 floor)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Log Ingestion ($0.10/GB)',
      'dd.logs.standard.monthly:index': 'Searchable Log Lines (30d)',
      'oo.cloud.ondemand:ingest': 'Log Ingestion (30d retention)',
      'oo.cloud.ondemand:query': 'Data Scanned by Searches',
      'signoz.teams.monthly.logsOnly:ingest': 'Log Ingestion & 30d Storage'
    },
    avgBytesDerived: 'Avg log size: {base} B/line{inc}',
    avgBytesArrow: ' → {inc} B/line',
    avgBytesNA: 'Avg log size: N/A (0 lines)',
    inMemoryNote: 'Calculated in your browser · 0 network requests',
    shareBtn: 'Share Scenario Link',
    copyMdBtn: 'Copy Markdown Table',
    copiedFeedback: 'Copied to clipboard.',
    manualCopyFeedback: 'Ready below (copy manually).',
    appliedHashFeedback: 'Updated browser URL bar (local #fragment only).',
    sharePanelTitle: 'Private URL Link (#fragment) Preview:',
    sharePanelNoteBefore: 'Browsers never send anything after ',
    sharePanelNoteAfter:
      ' to a server (RFC 3986), though links remain visible in browser history or anywhere you paste them. Do not include private discounts or company names.',
    shareRoundLabel: 'Round inputs to whole numbers',
    shareDrillsLabel: 'Include New Relic, Grafana & Better Stack settings',
    sharePreviewAria: 'Share URL preview',
    copyShareBtn: 'Copy Link',
    applyHashBtn: 'Put #fragment in URL Bar',
    mdPreviewLabel: 'Markdown Cost Breakdown (with formulas, official sources & disclaimer):'
  },
  drawers: {
    customSummary: '▸ Custom spike duration, multiplier & spike-month search scan · Active: {active} · Search = {q}',
    editLabel: 'Customize',
    windowLabel: 'Spike hours (0–720h)',
    factorLabel: 'Traffic multiplier (>=1×)',
    modeLabel: 'What grows during spike',
    modeAria: 'What grows during the spike',
    modeSync: 'Line count & GB grow together',
    modePayload: 'Only line size (bytes) grows; line count stays flat',
    modeBaseline: 'No spike (normal month)',
    modeSyncShort: 'More lines',
    modePayloadShort: 'Bigger lines',
    modeBaselineShort: 'No spike',
    modeBaselineDesc: '0h (No spike)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Spike-month OO search scan (GB)',
    unknownText: 'Not sure',
    recommitSummary:
      '▸ What if you resize your Datadog plan next month? · Datadog ties SigNoz when logs average 10 KB+ ({events}M lines / {bytes})',
    inspectLabel: 'Compare',
    recommitTableAria: 'Next-month Datadog plan resize break-even table',
    colIndexedEvents: 'Searchable Lines (at 300 GB)',
    colDdRecommit: 'Datadog Resized Next Month',
    colSzStandalone: 'SigNoz Logs-Only',
    colDdLocked: 'Datadog w/ Fixed {commit}M Quota',
    bPerEvt: '{bytes} B/line',
    recommitNoteSSR:
      'At 300 GB/mo, Datadog matches SigNoz ($120.00) only if your logs are ~10 KB each (30M lines) AND you right-size your monthly quota next month. With a locked 300M quota, Datadog stays $930.00. If your SigNoz account already spends $40 on metrics/traces, adding $20 of logs only adds +$11.00 above the $49 minimum.',
    recommitNoteRuntime:
      'At 300 GB/mo, Datadog matches SigNoz ($120.00) only if your logs are ~10 KB each (30M lines) AND you right-size your monthly quota next month. With your current {commit}M quota, mid-month spikes cannot shrink committed spend. Existing SigNoz accounts pay max($49, prior + added) − max($49, prior), e.g. $40 prior + $20 logs = +$11.00.'
  },
  crossover: {
    sectionAria: 'OpenObserve vs Datadog Search Cost Crossover',
    heading: 'When Heavy Log Searches Make OpenObserve Cost More Than Datadog',
    meta: 'Sample: 300 GB/mo · 60M lines · $0 prepaid Datadog quota',
    intro:
      'OpenObserve is cheaper to write to ($0.70/GB), but charges $0.01 for every GB your dashboards and engineers scan when searching logs. For 300 GB and 60M lines without a prepaid Datadog contract, OpenObserve crosses Datadog ($255.00) once monthly searches scan more than 4,500 GB — while SigNoz charges $0 for queries and stays at $120.00.',
    plateTitle: '30-Day Bill ($) vs. Monthly Data Scanned by Searches (GB)',
    plateRight: 'Break-even: 4,500 GB ($255.00)',
    svgAria: 'Chart showing OpenObserve crossing Datadog on-demand at 4,500 GB scanned and $255',
    svgDdLabel: 'Datadog On-Demand $255.00',
    svgCrossLabel: 'Tie: 4,500 GB',
    svgSlopeLabel: '+$15 per 1,500 GB scanned',
    tableAria: 'Search scan volume comparison points',
    colQueryScan: 'Monthly Search Scan',
    colOO: 'OpenObserve',
    colDd: 'Datadog (No Commit)',
    colDiff: 'OO vs. Datadog',
    colSzRef: 'SigNoz ($0 query)',
    loadAria: 'Load search scan sample into main calculator',
    loadBtn: 'Try {q} GB scanned',
    note: 'Every extra 1,500 GB scanned by dashboards or ad-hoc queries adds +$15.00 to OpenObserve. Click any button above to load that workload into the main table.'
  },
  drills: {
    sectionAria: 'Two Other Common Observability Billing Traps',
    heading: 'Two Other Common Billing Surprises: Seat Caps & Fast Metric Scraping',
    meta: 'Separate official price calculators (not added to the log bills above)',
    nr: {
      title: 'New Relic’s 6th-Engineer Seat Jump (5 → 6 Seats)',
      intro:
        'New Relic Standard caps full-access engineers at 5 seats ($406/mo total). Giving full observability access to a 6th engineer forces your entire organization onto Pro ($2,094+/mo) — unless that 6th teammate uses a limited $49 Core seat ($455/mo).',
      shareBtn: 'Share New Relic Calc',
      svgAria: 'Diagram showing New Relic cost jumping from $406 for 5 Standard seats to $2,094+ on Pro for 6 seats',
      svg5Std: '5 Std: $406',
      svg6Cap: '6th Full seat blocked on Standard (max 5)',
      svgProDelta: 'Forced Pro jump: +$1,688/mo (+416%) min',
      svgStdFoot: 'Standard (seat fees only)',
      svgProFoot: '6 seats on Pro: $2,094 Annual · $2,345.28 Monthly · $2,512.80 PAYG',
      presetsAria: 'New Relic team size presets',
      p5: '5 Std ($406)',
      p6Std: '6th Seat (Hits Cap)',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Plan',
      editionAria: 'New Relic plan tier',
      optStd: 'Standard (max 5 Full)',
      optPro: 'Pro Plan',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Remove one Full user',
      incFullAria: 'Add one Full user',
      fullAria: 'Full platform users',
      decCoreAria: 'Remove one Core user',
      incCoreAria: 'Add one Core user',
      coreAria: 'Core users',
      perMo: '/ mo',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Pro Plan · {full} Full, {core} Core',
      overLimitStamp: 'STANDARD PLAN CAP: MAX 5 FULL USERS',
      switchProBtn: 'See cost on Pro ({full} Full) →',
      overLimitMsg:
        'New Relic Standard allows at most {max} Full users and does not let you mix Standard and Pro seats on one account. You must either upgrade all Full seats to Pro or give extra teammates a limited $49 Core seat.',
      altPrefix: 'Cheaper workaround: ',
      tryCoreBtn: 'Try 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. Adding a 6th Full user hits the Standard 5-seat ceiling (we never silently auto-upgrade you); upgrading all 6 Full seats to Pro costs $2,094.00/mo (annual upfront) to $2,512.80/mo (pay-as-you-go). Lower-permission option: 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Lower-permission option: 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Covers user seats only (excludes data ingest above 100 GB free).',
      proTableAria: 'New Relic Pro payment options',
      colCadence: 'Pro Payment Option',
      colMonthly: 'Monthly Seat Bill',
      colDeltaVs5: 'Jump vs. 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Annual Upfront (monthly equiv.)',
        monthlyBilling: 'Pro Monthly Billing',
        payAsYouGo: 'Pro Pay-As-You-Go'
      },
      perSeat: '/seat',
      proNotePrefix: 'Lower-permission alternative: 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Official pricing links (New Relic)',
      invalidStamp: 'CHECK INPUT'
    },
    gf: {
      title: 'Grafana Cloud’s 15-Second Scrape Multiplier (60s → 15s)',
      intro:
        'Grafana Cloud Pro includes 10,000 free metric series assuming Prometheus scrapes once every 60 seconds (1 data point/min). Tightening scrape_interval to 15s sends 4× more points per minute — turning 8,000 free series into 32,000 billed series (+$143/mo) without adding a single new metric.',
      shareBtn: 'Share Grafana Calc',
      svgAria: 'Gauge showing Grafana Cloud billed metric series jumping past 10k free limit at 15s scrape interval',
      svgIncluded: '10k Free Tier',
      svgBillable: '{n} billed',
      svgPreview15s: 'At 15s scrape: 32k billed → +$143/mo',
      svgExcess: '+{excess} over free tier → {cost}/mo',
      svgWithinFree: 'Inside 10k free tier (15s would bill 32k / +$143)',
      svgSeriesAxis: '50k series',
      presetsAria: 'Prometheus scrape interval presets',
      p60: '60s · 1× ($0)',
      p30: '30s · 2× ($39)',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Active Metric Series (P95)',
      intervalLabel: 'Scrape Every (sec)',
      lblDpm: 'Points / Min (DPM)',
      lblBillable: 'Billed Series',
      lblExcess: 'Over 10k Free',
      lblCost: 'Est. Overage',
      formulaNoteSSR:
        'Math: {formula} × $6.50/1k = {cost}. Tightening scrape to 15s raises billed series to {bill15} ({exc15} over free tier) → {cost15}/mo at starting overage rate. Excludes $19.00 Pro base fee & high-volume discounts.',
      formulaNoteRuntime:
        'Math: {formula} × $6.50/1k = {cost}. Setting scrape_interval back to 60s drops this overage to $0 immediately. Excludes ${fee} Pro base fee & volume discounts.',
      sourcesToggle: '▸ Official pricing links (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack Log Ingest Rates by Region',
    heading: 'Better Stack Log Ingest Rates by Region (Ingest Fee Only)',
    meta: '{ingested} GB shipped − {free} GB ({days}d) free tier = {billable} GB billed · 30-day total omitted',
    intro:
      'Better Stack charges different per-GB log ingest rates depending on region ($0.10 EU, $0.15 US, $0.35 Singapore after 3 GB free). We show verified ingest charges only and leave 30-day storage totals blank because public docs do not document how multi-month stored logs prorate or roll over on real invoices.',
    inputLabel: 'Monthly Log Volume (GB)',
    inputHint: 'First 3 GB free deducted automatically (303 → 300 GB billed)',
    tableAria: 'Better Stack regional log ingest rates',
    colRegion: 'Region',
    colIngestRate: 'Ingest Rate',
    colBillable: 'Billed GB',
    colIngestFee: 'Ingest Charge',
    colRetentionList: 'Published Storage Rate',
    colRetentionFee: '30d Storage Charge',
    colTotal30d: '30d Total',
    gbMoUnit: '/ GB-mo',
    unverifiedRefused: 'Not totaled (rule unverified)',
    unverifiedNote:
      'Why 30-day storage and totals are blank: Better Stack’s website and public pricing API confirm per-GB ingest rates, but do not publish invoice-verified rules for how stored logs ramp in month 1 or roll over across months. We prefer leaving a cell blank over guessing.',
    sourcesToggle: '▸ Official pricing links (Better Stack)',
    regions: {
      US: 'United States',
      EU: 'Europe',
      SG: 'Singapore'
    }
  },
  statusLabels: {
    reproducible: '● Public list rates',
    conditional: '◐ Standard plan assumption',
    partial_only: '○ Partial — missing input',
    over_limit: '▲ Exceeds plan cap',
    invalid: '▲ Check input value'
  },
  errors: {
    bannerPrefix: 'Input or Link Error:',
    staleStamp: 'Showing last valid numbers',
    replayFailedPrefix: 'Could not load shared link: ',
    unsupportedVersion:
      'Unsupported link version "{got}" (expected v={expected}). Refusing to guess with mismatched rules.',
    unavailableRevision:
      'Price revision "{got}" is not loaded (current is "{expected}"). Refusing to silently swap in newer prices.',
    disallowedParam: 'Unknown URL parameter: "{key}"',
    duplicateParam: 'Duplicate URL parameter: "{key}"',
    malformedSegment: 'Malformed URL segment: "{seg}"',
    invalidEncoding: 'Invalid URL encoding in #fragment',
    duplicateIncQuery: 'Conflicting spike query parameters: both "iq" and "incQ" were provided',
    commitRequired: 'committedM: required (enter 0 if you have no prepaid Datadog plan)',
    fieldRequiredInt: '{field}: enter a whole number',
    fieldNonNegInt: '{field}: enter 0 or a positive whole number',
    fieldOutOfRange: '{field}: number is outside the supported range',
    fieldRequired: '{field}: required',
    windowExceeds: 'spikeWindowHours: cannot exceed {max} hours in a 30-day month',
    factorMin: 'spikeFactor: multiplier must be 1 or higher',
    scrapePositive: 'scrapeIntervalSec: scrape interval must be greater than 0 seconds',
    fieldNegative: '{field}: negative numbers are not allowed',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Common Questions & Scope Notes',
    heading: 'Common Questions & What’s Included',
    meta: 'Plain-language notes on rates, assumptions & privacy',
    items: [
      {
        name: 'What does OverageIndex calculate, and is it free?',
        answer:
          'OverageIndex is a free ($0) browser and command-line calculator that shows what a normal 30-day month of searchable logs — and a sudden production traffic spike — costs at official public list prices across Datadog Standard Logs ($0.10/GB ingest, $3.00/M monthly prepaid quota, $3.75/M on-demand overage), OpenObserve Cloud On-Demand ($0.70/GB ingest, $0.01/GB scanned by queries), and SigNoz Cloud Teams ($0.40/GB with a $49.00/mo minimum), alongside interactive checks for New Relic seat caps, Grafana scrape intervals, and Better Stack regional ingest rates.'
      },
      {
        name: 'Why does my Datadog prepaid quota stay locked when I test a traffic spike?',
        answer:
          'On an active month-to-month Datadog log plan, you pay for your pre-booked line quota even if traffic is quiet, and a 24-hour bug on a Tuesday does not retroactively renegotiate that month’s contract. Keeping the quota locked shows the real mid-month impact: extra lines above your quota hit the $3.75/M on-demand rate, while larger log payloads with the same line count only add $0.10/GB in ingestion. If you want to see what happens when you resize your contract next month, open the drawer right below the main table.'
      },
      {
        name: 'Why does OpenObserve hide the total when I mark search scan GB as "Not sure"?',
        answer:
          'OpenObserve Cloud bills two parts: $0.70 per GB ingested plus $0.01 per GB scanned whenever dashboards or engineers search logs. Pretending unknown search volume is zero would make the bill look artificially low — hiding the fact that scanning 3,000, 4,500, or 6,000 GB moves a 300 GB bill from $240 to $255 to $270. When you leave search scan blank, we show the exact ingestion charge and omit the total rather than guessing.'
      },
      {
        name: 'Why are Better Stack’s 30-day storage fee and 30-day total left blank?',
        answer:
          'Better Stack’s pricing page and public JSON API clearly confirm per-GB ingestion rates ($0.15/GB US, $0.10/GB EU, $0.35/GB Singapore after 3 GB free), so we calculate those directly. However, their public docs do not show invoice-level math for how stored logs ramp during month one or roll over across months. Rather than invent a formula that might not match a real invoice, we leave the 30-day total blank until verified.'
      },
      {
        name: 'Do my log volume numbers get sent to a server?',
        answer:
          'Never. Every calculation runs locally in your browser’s memory with zero analytics scripts, zero external fonts, and a strict Content-Security-Policy (connect-src \'none\') that blocks outbound network calls. When you create a share link, your inputs live after the # symbol (#v=1&rev=...), which browsers do not send to web servers — though anyone you send the link to (and your local browser history) can read those numbers, so keep company secrets out of shared URLs.'
      },
      {
        name: 'How can I double-check the math offline or report a price update?',
        answer:
          'Download pricing-schemas.json or clone the repo and run node scripts/recompute.mjs locally — it uses the exact same integer-ratio decimal engine as the web page, down to the cent. If a vendor updates its public pricing page or you spot an edge case we got wrong, send the official public URL and a minimal redacted example (please never send real invoices or account IDs) to audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'How We Calculate Bills, Coverage & Price Log',
    heroDesc:
      'Exact decimal billing rules, what is included or left out across nine observability vendors, official source links, and our independence policy.',
    tocAria: 'Methodology sections',
    tocTitle: 'On This Page',
    toc: [
      '1. How the Math Works',
      '2. Vendor Scope & Limits',
      '3. Price Change Log',
      '4. Official Pricing Links',
      '5. Independence & Corrections',
      '6. CLI & Local MCP'
    ],
    s1Title: '1. Exact Decimal Math & Status Badges Explained',
    s1Meta: 'Engine v{engine} · rates {rev}',
    s1ProseBefore:
      'Every bill on OverageIndex is calculated with exact BigInt rational fractions — never JavaScript floating-point math — and rounded half-up to the nearest cent only when displayed. To prevent hidden magic, the core log engine only allows four transparent billing operations: ',
    s1ProseAnd: ', and ',
    s1ProseEnd: '.',
    s1StatusAria: 'Calculation status badge guide',
    s1StatusDescs: {
      reproducible:
        'Calculated directly from official published list prices with all required usage inputs provided.',
      conditional:
        'Exact math under a clearly stated plan assumption (for example, Datadog month-to-month prepaid quota + on-demand overage, or Grafana’s starting overage tier before volume discounts).',
      partial_only:
        'A required usage input or vendor billing rule is missing (such as OpenObserve when search scan GB is unknown, or Better Stack’s multi-month storage rollover). Verified line items are shown; totals are omitted.',
      over_limit:
        'Your inputs exceed a hard plan cap (such as > 5 Full users on New Relic Standard or > 750M events on Honeycomb Pro). We flag the cap instead of silently upgrading your tier.',
      invalid:
        'An input is negative, non-numeric, out of range, or from an incompatible link version. We keep your last valid numbers on screen and mark them outdated until fixed.'
    },
    s1SelfHostedStrong: 'Why there is no "$0 self-hosted" row:',
    s1SelfHostedText:
      ' Self-hosting ClickHouse, OpenObserve, or SigNoz is not free in production. A fair self-hosted comparison requires pricing your own compute nodes, NVMe disks, S3 object storage, cross-AZ traffic, upgrades, and on-call engineering hours.',
    s2Title: '2. What We Cover (and Refuse to Guess) Across 9 Vendors',
    s2Meta: 'Checked {verifiedAt}',
    s2TableAria: 'Vendor scope and exclusions table',
    s2Cols: ['Vendor', 'Where Shown', 'Status', 'What Is Modeled', 'What Is Excluded or Omitted'],
    coverageRows: {
      Datadog: {
        placement: 'Main Table (30d Searchable Logs)',
        included:
          'Standard Log Ingestion ($0.10/GB) + 30d Searchable Log Lines ($3.00/M monthly prepaid quota + $3.75/M on-demand overage).',
        excluded:
          'Infrastructure hosts, containers, custom metrics, APM traces, Flex Logs, 3/7/15-day retention tiers, negotiated enterprise discounts.'
      },
      OpenObserve: {
        placement: 'Main Table (30d Searchable Logs)',
        included:
          'Cloud On-Demand log ingestion ($0.70/GB, 30d default retention) + data scanned by searches ($0.01/GB). Omits total when search scan GB is left blank.',
        excluded:
          '12-month contract ($0.50/GB noted in subtitle), retention beyond 30d (+$0.02/GB per 30d), self-hosted enterprise licenses.'
      },
      SigNoz: {
        placement: 'Main Table (30d Searchable Logs)',
        included: 'Cloud Teams logs-only account: max($49.00, $0.40/GB) including 30-day retention.',
        excluded:
          'Splitting the $49 minimum across metrics/traces on multi-signal accounts (incremental math noted in drawer), custom enterprise plans.'
      },
      'New Relic': {
        placement: 'Seat Cap Check (Seats Only)',
        included:
          'Standard 5-Full-user cap ($406), explicit 6-seat Pro upgrade totals ($2,094 / $2,345.28 / $2,512.80), and 5 Full + 1 Core ($455) workaround.',
        excluded:
          'Data ingest charges ($0.40 Original / $0.60 Data Plus past 100 GB free), EU region markup, extended retention, Compute CCU pricing.'
      },
      'Grafana Cloud': {
        placement: 'Scrape Multiplier Check (Metrics)',
        included:
          'Steady metric series formula max(P95 active, P95 DPM / 1) − 10k free tier at the $6.50/1k starting overage rate.',
        excluded:
          'High-volume tier discounts, $19 Pro base fee, user licenses, Grafana Logs ingest/query fees, traces.'
      },
      'Better Stack': {
        placement: 'Regional Ingest Table (Ingest Only)',
        included: 'Pay-as-you-go log ingest past 3 GB free: US ($0.15/GB), EU ($0.10/GB), Singapore ($0.35/GB).',
        excluded:
          '30-day storage charges and 30-day totals are left blank until public docs or verified invoices document month-1 ramp and rollover math.'
      },
      Honeycomb: {
        placement: 'Not Priced in Dollars',
        included:
          'Plan limit note only: Free caps at 20M events/mo; Pro runs from $150 (50M) to 750M events/mo with throttling risk after two consecutive over-limit months.',
        excluded:
          'No dollar estimate. Intermediate Pro tiers and overage rates are not publicly listed, so we refuse to fake a linear $3/M curve.'
      },
      Axiom: {
        placement: 'Excluded from Main Log Table',
        included:
          'Published Cloud rates ($25 base fee, 1,000 GB ingest included, 100 GB-hours query compute, tiered storage) documented for reference.',
        excluded:
          'Excluded from the 30-day table because Axiom bills queries in compute GB-hours, which cannot be derived honestly from log volume or scanned GB.'
      },
      'ClickHouse Observability': {
        placement: 'Deferred (Still in Beta)',
        included: 'Managed Scale currently lists $0.20/GB uncompressed logs under a temporary 50% beta discount.',
        excluded:
          'Waiting for finalized GA list prices and standard search quota rules before adding to interactive comparisons.'
      }
    },
    s3Title: '3. Public Price Card Change Log',
    s3Meta: 'Tracking when prices changed vs. when we verified them',
    s3TableAria: 'Public price card change log',
    s3Cols: ['Revision', 'Spotted', 'Checked', 'Vendor Effective', 'Site Updated', 'What Changed'],
    notStated: 'Not stated',
    revSummaries: {
      '2026-12-23.v1':
        'Initial verification of public list prices across three 30-day searchable log plans, New Relic seat tiers, Grafana metric scrape billing, Better Stack regional ingest, and three excluded/beta vendor scope notes.'
    },
    s4Title: '4. Official Vendor Pricing Sources',
    s4Meta: '{count} verified public URLs',
    s4TableAria: 'Official vendor pricing sources',
    s4Cols: ['Ref ID', 'Vendor', 'Official Page & Section', 'Checked', 'Verification Notes'],
    s5Title: '5. Independence Policy & How to Send Corrections',
    s5Meta: 'Zero affiliate links · Math isolated from sponsorships',
    s5IndepStrong: 'Editorial & Math Independence:',
    s5IndepBefore:
      ' Vendors cannot pay to be included, reordered, or given softer assumptions. Rows stay in fixed alphabetical order. If OverageIndex ever carries a sponsor slot in the future, it will sit outside calculation tables, be clearly labeled ',
    s5PaidAd: 'Paid Advertisement',
    s5IndepAfter: ', never appear in Markdown exports, and run zero tracking scripts.',
    s5IntakeStrong: 'Spot an outdated price or formula bug?',
    s5IntakeText:
      ' Email the official public pricing URL, region, plan tier, date checked, and a small redacted numeric example (never send real invoices, API keys, or company identifiers) to {email}.',
    s6Title: '6. Offline CLI & Local MCP Server',
    s6Meta: 'Node >= 18 · Zero dependencies · 100% offline stdio',
    s6Intro:
      'Run the identical locked BigInt billing engine and pricing-schemas.json from your terminal or connect it to an MCP-compatible coding agent with zero outbound network calls and zero telemetry.',
    s6CliLabel: 'CLI quick start (JSON, Markdown, or text):',
    s6McpLabel: 'Local Stdio MCP server (4 read-only tools + schema resource):',
    s6McpNote:
      'Exposes audit_log_overage, drill_new_relic_seat_cliff, drill_grafana_metrics_dpm, get_pricing_schemas, and overageindex://pricing-schemas/v1 over newline-delimited stdio.'
  },
  footer: {
    scopeLabel: 'Scope & Offline Verification:',
    offlineScope:
      'Fixed 30-day (720h) billing window · US public list prices · 100% indexed searchable logs · Free ($0) calculator, offline verifiable with {cli}.',
    disclosureLabel: 'Disclaimer:',
    legalDisclaimer: EN_LEGAL_DISCLAIMER,
    charterLabel: 'Independence:',
    charterText:
      'OverageIndex is an independent public-pricing calculator. Zero affiliate links, zero analytics trackers, zero external fonts, and zero paid rankings. Price corrections (public URLs & redacted numbers only): {email}.',
    linkSimulator: 'Calculator',
    linkMethodology: 'How It’s Calculated & Price Log'
  },
  notFound: {
    kicker: 'HTTP 404 · Not Found',
    h1: '404 — Page Not Found',
    body: 'That URL does not exist on OverageIndex. Head back to the Cloud Log Bill & Incident Spike Calculator or check How It’s Calculated.',
    btnSimulator: 'Open Calculator',
    btnMethodology: 'How It’s Calculated'
  },
  markdown: {
    title: '# OverageIndex — 30-Day Hot Log Reconciliation Sheet',
    invalidMsg: '# OverageIndex Reconciliation Sheet\n\nScenario is invalid and cannot be exported.',
    statusLabel: 'Status',
    statusValue: 'Sample Scenario · Public List Prices · Verified {verifiedAt}',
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
    unknownRefused: 'Not entered (omitted)',
    modeBaseline: 'Baseline (no incident spike)',
    modeSync: '{hours}h {factor}x spike (events scale synchronously)',
    modePayload: '{hours}h {factor}x spike (larger payload bytes only, event count fixed)',
    mainHeading: '## Main 30-Day Hot Log Comparison (Fixed Alphabetical Order)',
    tableHeaders: ['Vendor Plan', 'Baseline (30d)', 'Incident Month (30d)', 'Incident Delta', 'Status', 'Formula (Incident)'],
    partialRefused: 'Partial / Omitted',
    refused: 'Omitted',
    exclusionsHeading: '## Exclusions & Assumptions',
    exclusions: [
      'Public list prices only; excludes private enterprise discounts, committed spend credits, taxes, egress fees, migration labor, and unlisted signals (hosts, containers, metrics, APM traces).',
      'Equal billable ingest GB across vendors is an explicit modeling assumption; vendor compression and metering points differ.',
      'Datadog monthly commitment remains locked across incident toggles and is never auto-recontracted.',
      'SigNoz $49/mo minimum spend applies to standalone logs-only accounts; existing multi-signal accounts incur incremental spend only.',
      'OpenObserve requires explicit query scan GB; when unknown, only ingestion is shown and totals/deltas are omitted.'
    ],
    sourcesHeading: '## Official Public Sources',
    verifiedWord: 'verified',
    disclaimerHeading: '## Disclaimer',
    offlineLine: 'Offline recomputation: `node scripts/recompute.mjs` · Canonical URL: {url}'
  }
};

export default en;
