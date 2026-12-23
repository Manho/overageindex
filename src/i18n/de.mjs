// German (de) single-source dictionary for OverageIndex v2.0.
// Authentic German Cloud / SRE / FinOps terminology; compact labels for 390px discipline.

const de = {
  meta: {
    code: 'de',
    slug: 'de',
    htmlLang: 'de',
    hreflang: 'de',
    nativeName: 'Deutsch',
    shortLabel: 'DE',
    homePath: '/de/',
    methodologyPath: '/de/methodology/',
    title: 'OverageIndex — 30-Tage-Hot-Log- & Incident-Spike-Rechner',
    methodologyTitle: 'Methodik, Abdeckungsgrenzen & Revisionslog — OverageIndex',
    methodologyDescription:
      'Deterministische Festkomma-Rechenregeln, Abdeckungsgrenzen für acht Anbieter, öffentliches Preislisten-Revisionslog und Unabhängigkeits-Charta von OverageIndex.',
    notFoundTitle: '404 — Seite nicht gefunden — OverageIndex',
    h1: '30-Tage-Hot-Log- & Incident-Spike-Rechner',
    tagline:
      'Deterministischer 30-Tage-Vergleich für Hot-Log-Rechnungen und Incident-Spikes auf Basis verifizierter Listenpreise, Festkomma-Arithmetik und ohne Telemetrie.'
  },
  nav: {
    primaryAria: 'Hauptnavigation',
    simulator: 'Rechner',
    methodology: 'Methodik',
    langAria: 'Sprache wählen',
    edition: 'Synthetisches Beispiel · Listenpreise · Geprüft {verifiedAt}',
    deckPrefix: 'Fix 30 Tage (720h) · US-Listenpreise · 100 % indiziert · 0 $ · Offline-CLI-Nachrechnung (',
    deckSuffix: ')'
  },
  hero: {
    clause: {
      p1: 'Simuliere ',
      p2: ' GB/Mon. Basis-Ingest & ',
      p3: ' Mio. indizierte Events, Datadog-Commitment ',
      locked: 'fixiert',
      p4: ' auf ',
      p5: ' Mio. und OpenObserve-Query-Scan ',
      p6: ' GB ',
      p7: ', unter:'
    },
    gbAria: 'Basis-Ingest in GB',
    eventsAria: 'Indizierte Events in Millionen',
    commitAria: 'Fixiertes Datadog-Commitment in Millionen',
    queryAria: 'OpenObserve Query-Scan in GB',
    unknownPlaceholder: 'Unbekannt',
    unknownBtn: 'Unbekannt',
    presetsAria: 'Incident-Spike-Vorgaben',
    preset24Sync: '24h 5× · Events 5×',
    preset24Payload: '24h 5× · Nur Payload',
    preset72Sync: '72h 5× · Events 5×',
    presetBase: 'Basis (0)',
    scenariosAria: '12 geprüfte Workload-Szenarien',
    resetBtn: 'Zurücksetzen',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× Retry-Sturm (Sync)',
      'json-bloat-24h-payload': '02 · 24h 5× JSON-Bloat (Payload)',
      'weekend-loop-72h-sync': '03 · 72h 5× Wochenend-Loop (Sync)',
      'steady-baseline-300': '04 · Stabile Basis (300 GB / 300M)',
      'early-team-80gb-floor': '05 · Kleines Team 80 GB ($49 Min.)',
      'signoz-floor-edge-122-5': '06 · SigNoz-Mindestgrenze (122,5 GB)',
      'ondemand-low-scan-3k': '07 · On-Demand wenig Scan (Q=3k)',
      'exact-crossover-4-5k': '08 · Exakter Schnittpunkt (Q=4,5k, $255)',
      'heavy-dashboard-scan-6k': '09 · Hoher Dashboard-Scan (Q=6k)',
      'oo-query-unknown-refused': '10 · OO Query unbekannt (Abgelehnt)',
      'recommit-flip-30m-10kb': '11 · Folge-Monat Kipppunkt (30M / 10KB)',
      'high-volume-fleet-2400': '12 · Großflotte (2.400 GB)'
    }
  },
  verdict: {
    kicker: 'Gleicher +{extraGB} GB Spike · Datadog-Delta',
    syncLabel: 'Events skalieren 5×',
    payloadLabel: 'Nur Payload-Bytes',
    overageNote: '+{amount} Overage',
    zeroOverageNote: '$0.00 Overage',
    svgAria: 'Proportionaler Vergleich von Datadog Events 5x gegenüber Nur-Payload-Delta'
  },
  ledger: {
    sectionAria: '30-Tage-Hot-Log-Prüfjournal',
    heading: 'Anlage A · 30-Tage-Hot-Log-Vergleich bei Vollindizierung (feste A–Z-Folge)',
    tableAria: 'Anlage A 30-Tage-Hot-Log-Tabelle',
    colVendor: 'Anbieter & Listenpreis-Basis',
    colBase: 'Basis (30T)',
    colInc: 'Vorfall (30T)',
    colDelta: 'Delta (30T) & Overage-Anteil',
    scopeReadout: '{gb} GB · {events}M Events · rev {rev}{stale}',
    staleTag: ' · VERALTET',
    formulaToggle: '▸ Formel & geprüfte Quellen',
    totalLabel: 'Gesamt',
    verifiedPrefix: 'Geprüft',
    totalRefused: 'Summe abgelehnt',
    refusedQUnknown: 'Abgelehnt (Q unbek.)',
    ingestPrefix: 'Nur Ingest {amount}',
    ingestDeltaOnly: 'nur Ingest-Delta {amount}',
    floorActive: '$49-Minimum aktiv',
    unknownRefused: 'UNBEKANNT (abgelehnt)',
    captionOverage: '+{amount} On-Demand-Index-Overage',
    captionDdIngestOnly: 'nur Ingest · $0.00 Index-Overage',
    captionLinearIngest: 'linearer Ingest · keine Overage-Stufe',
    captionFloorAbsorbed: 'im $49-Minimum enthalten',
    captionNoSpike: 'kein Spike aktiv',
    planContractBasis: {
      'dd.logs.standard.monthly':
        'Monats-Commitment + On-Demand-Overage (explizite Vertragsannahme; Commitment bei Spikes fixiert)',
      'oo.cloud.ondemand':
        'On-Demand-Listenpreise ($0.70/GB Ingest + $0.01/GB Query-Scan; 12-Monats-Vertrag $0.50/GB separat vermerkt)',
      'signoz.teams.monthly.logsOnly':
        'Eigenständiges Nur-Log-Konto ($49/Monat Mindestumsatz kontoübergreifend; bei Bestandskonten nur Mehrkosten)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Log-Aufnahme (Ingest)',
      'dd.logs.standard.monthly:index': 'Indizierte Log-Events (30T)',
      'oo.cloud.ondemand:ingest': 'Log-Aufnahme (30T Standard-Retention)',
      'oo.cloud.ondemand:query': 'Gescannte Abfragedaten',
      'signoz.teams.monthly.logsOnly:ingest': 'Log-Aufnahme & 30T Retention'
    },
    avgBytesDerived: 'Abgeleitet: Ø {base} B/Event{inc}',
    avgBytesArrow: ' → {inc} B/Event',
    avgBytesNA: 'Abgeleitet: k. A. (0 indizierte Events)',
    inMemoryNote: 'Nur im Browser-Speicher · 0 ausgehende Anfragen',
    shareBtn: 'Teilen (#fragment)',
    copyMdBtn: 'Markdown kopieren',
    copiedFeedback: 'In Zwischenablage kopiert.',
    manualCopyFeedback: 'In Vorschau bereit (manuell kopieren).',
    appliedHashFeedback: '#fragment in Adresszeile übernommen (nur lokal).',
    sharePanelTitle: 'Clientseitige URL-Fragment-Vorschau:',
    sharePanelNoteBefore: 'Gemäß RFC 3986 senden Browser ',
    sharePanelNoteAfter:
      '-Parameter niemals an Webserver; sie können jedoch im lokalen Verlauf, in der Synchronisierung oder auf Empfängergeräten erscheinen. Keine Geheimnisse, Kundennamen oder Sonderrabatte einbetten.',
    shareRoundLabel: 'Werte auf ganze Zahlen runden',
    shareDrillsLabel: 'Übung A/B & Better Stack einschließen',
    sharePreviewAria: 'Vorschau des Teilen-Links',
    copyShareBtn: 'Teilen-Link kopieren',
    applyHashBtn: '#fragment in Adresszeile setzen',
    mdPreviewLabel: 'Markdown-Prüfexport (inkl. Quellen, Ausschlüssen & Pflicht-Hinweis):'
  },
  drawers: {
    customSummary: '▸ Benutzerdefiniertes Spike-Fenster & Vorfall-Query-Scan · Aktiv: {active} · Vorfall Q = {q}',
    editLabel: 'Ändern',
    windowLabel: 'Fenster (0–720h)',
    factorLabel: 'Faktor (>=1×)',
    modeLabel: 'Modus',
    modeAria: 'Spike-Modus',
    modeSync: 'Events skalieren synchron',
    modePayload: 'Nur Payload-Bytes (Events konstant)',
    modeBaseline: 'Basis (kein Spike)',
    modeSyncShort: 'Events Sync',
    modePayloadShort: 'Nur Payload',
    modeBaselineShort: 'Basis',
    modeBaselineDesc: '0h (Basis)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Vorfall OO-Query (GB)',
    unknownText: 'Unbekannt',
    recommitSummary:
      '▸ Kipppunkt bei Neuvertrag im Folgemonat (ändert fixiertes C nicht) · Gleichstand bei {events}M Events ({bytes})',
    inspectLabel: 'Prüfen',
    recommitTableAria: 'Kipppunkt bei Neuvertrag im Folgemonat',
    colIndexedEvents: 'Indizierte Events (G=300 GB)',
    colDdRecommit: 'Datadog Neuvertrag (C=I)',
    colSzStandalone: 'SigNoz Solo',
    colDdLocked: 'Datadog fix C={commit}M',
    bPerEvt: '{bytes} B/Event',
    recommitNoteSSR:
      'Bei G = 300 GB liegt der Kipppunkt nur bei Neuvertrag im Folgemonat bei 30M Events (10.000 B/Event, $120.00). Mit fixiertem 300M-Commitment bleibt Datadog bei $930.00. SigNoz-Mehrkostenformel für Bestandskonten: max($49, Bestand + Zuwachs) − max($49, Bestand) ($40 + $20 Logs = +$11.00).',
    recommitNoteRuntime:
      'Bei G = 300 GB liegt der Kipppunkt nur bei Neuvertrag im Folgemonat bei 30M Events (10.000 B/Event, $120.00). Mit fixiertem {commit}M-Commitment ändert kein Spike den laufenden Vertrag. SigNoz-Mehrkosten für Bestandskonten: max($49, Bestand + Zuwachs) − max($49, Bestand), z. B. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Query-Scan-Schnittpunkt',
    heading: 'Anlage A.2 · Query-Scan-Schnittpunkt (OpenObserve vs. Datadog On-Demand)',
    meta: 'Fix G = 300 GB · I = 60M Events · C = 0M',
    plateTitle: '30-Tage-Rechnung ($) vs. gescanntes Query-Volumen (GB)',
    plateRight: 'Schnittpunkt: 4.500 GB ($255.00)',
    svgAria: 'Schnittpunktdiagramm OpenObserve vs. Datadog On-Demand bei 4.500 GB und $255',
    svgDdLabel: 'Datadog On-Demand $255.00',
    svgCrossLabel: 'Schnittpunkt: 4.500 GB',
    svgSlopeLabel: '+$15 / 1.500 GB',
    tableAria: 'Query-Scan-Schnittpunkte',
    colQueryScan: 'Query-Scan (Q)',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO vs. DD',
    colSzRef: 'SigNoz Ref.',
    loadAria: 'Query-Scan-Schnittpunkt laden',
    loadBtn: 'Q = {q} GB laden',
    note: 'Stichprobe: G = 300 GB, I = 60M Events, C = 0 (reines On-Demand). Jede +1.500 GB Query erhöhen OpenObserve um +$15.00; nur Datadog und OpenObserve kreuzen sich bei 4.500 GB ($255.00), während SigNoz bei $120.00 bleibt.'
  },
  drills: {
    sectionAria: 'Eigenständige Tarifsprung-Übungen',
    heading: 'Eigenständige Tarifsprünge · Sitzplatz-Limit & Scrape-Verstärkung',
    meta: 'Separate Listenpreis-Übungen (nicht in Anlage-A-Logsummen enthalten)',
    nr: {
      title: 'Übung A · New Relic Sitzplatz-Klippe (5 → 6)',
      shareBtn: 'Übung A teilen',
      svgAria: 'Diagramm zur New Relic Sitzplatz-Klippe von 5 auf 6 Full-User',
      svg5Std: '5 Std: $406',
      svg6Cap: '6. Platz: Standard-Limit abgelehnt (Max 5)',
      svgProDelta: 'Pro-Delta: mind. +$1,688 (+416%)',
      svgStdFoot: 'Standard (nur Sitze)',
      svgProFoot: 'Pro: $2,094 Jahr · $2,345.28 Monat · $2,512.80 PAYG',
      presetsAria: 'New Relic Sitzplatz-Vorgaben',
      p5: '5 Std ($406)',
      p6Std: '6. Std (Klippe)',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Edition',
      editionAria: 'New Relic Edition',
      optStd: 'Standard (max. 5 Full)',
      optPro: 'Pro Edition',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Full-Nutzer verringern',
      incFullAria: 'Full-Nutzer erhöhen',
      fullAria: 'Full-Nutzer',
      decCoreAria: 'Core-Nutzer verringern',
      incCoreAria: 'Core-Nutzer erhöhen',
      coreAria: 'Core-Nutzer',
      perMo: '/ Mon.',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Pro Edition · {full} Full, {core} Core',
      overLimitStamp: 'LIMIT ÜBERSCHRITTEN · STANDARD ABGELEHNT',
      switchProBtn: 'Manuell auf Pro wechseln ({full} Full) →',
      overLimitMsg:
        'Die Standard-Edition ist auf {max} Full-Nutzer begrenzt; Standard- und Pro-Full-Plätze lassen sich nicht im selben Konto mischen. Wechseln Sie explizit zu Pro oder weisen Sie Core-Plätze ($49/Platz, reduzierte Rechte) zu.',
      altPrefix: 'Alternative: ',
      tryCoreBtn: '5 Full + 1 Core vergleichen ({amount})',
      stdNoteSSR:
        '{formula}. Ein 6. Full-Nutzer überschreitet das Standard-Limit (abgelehnt ohne stilles Upgrade); explizites Pro kostet $2,094.00 (Jahres-Vorauszahlung/Monat) / $2,345.28 (Monatlich) / $2,512.80 (Pay-as-you-go). Referenz (reduzierte Rechte): 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Referenz (reduzierte Rechte): 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Nur Nutzerplätze; ohne Daten-Ingest-Gebühren.',
      proTableAria: 'New Relic Pro Abrechnungsoptionen',
      colCadence: 'Pro Abrechnungsmodell',
      colMonthly: 'Monatssumme',
      colDeltaVs5: 'Delta vs. 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Jahres-Vorauszahlung (mtl. Äquiv.)',
        monthlyBilling: 'Pro Monatliche Abrechnung',
        payAsYouGo: 'Pro Pay-As-You-Go (On-Demand)'
      },
      perSeat: '/Platz',
      proNotePrefix: 'Referenz (reduzierte Rechte): 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Geprüfte Quellen (New Relic)',
      invalidStamp: 'UNGÜLTIGE EINGABE'
    },
    gf: {
      title: 'Übung B · Grafana Scrape-Intervall (60s → 15s)',
      shareBtn: 'Übung B teilen',
      svgAria: 'Grafana Cloud DPM abrechenbare Serien-Skala',
      svgIncluded: '10k inklusive',
      svgBillable: '{n} abr.',
      svgPreview15s: '15s-Vorschau: 32k → $143/Mon.',
      svgExcess: '+{excess} über Limit → {cost}/Mon.',
      svgWithinFree: 'Innerhalb 10k frei (15s → 32k / $143)',
      svgSeriesAxis: '50k Serien',
      presetsAria: 'Grafana Scrape-Intervall-Vorgaben',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 Aktive Serien',
      intervalLabel: 'Scrape (Sek.)',
      lblDpm: 'Gesamt-DPM',
      lblBillable: 'Abrechenb. Serien',
      lblExcess: 'Überhang (>10k)',
      lblCost: '1.-Stufe Overage',
      formulaNoteSSR:
        'Formel: {formula} × $6.50/1k = {cost}. Bei 15s-Scrape: {bill15} abrechenbar ({exc15} Überhang) → {cost15}/Mon. indikative 1. Stufe. Ohne $19.00 Pro-Plattformgebühr & Staffelrabatte.',
      formulaNoteRuntime:
        'Formel: {formula} × $6.50/1k = {cost}. Rückkehr auf 60s beseitigt den Überhang sofort. Ohne ${fee} Pro-Plattformgebühr & Staffelrabatte.',
      sourcesToggle: '▸ Geprüfte Quellen (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack Regionale Ingest-Referenztabelle',
    heading: 'Anlage B · Better Stack Telemetry Regionale Ingest-Referenz',
    meta: '{ingested} GB Ingest − {free} GB / {days}T frei = {billable} GB abrechenbar · Retention & 30T-Summe nicht verifiziert',
    inputLabel: 'Monatliche Ingest-Stichprobe (GB)',
    inputHint: '3 GB Freibetrag abgezogen (303 → 300 GB abrechenbar)',
    tableAria: 'Better Stack Telemetry regionale Ingest-Referenz',
    colRegion: 'Region',
    colIngestRate: 'Ingest-Tarif',
    colBillable: 'Abrechenb. GB',
    colIngestFee: 'Ingest-Gebühr',
    colRetentionList: 'Retention-Liste',
    colRetentionFee: '30T Retention',
    colTotal30d: '30T Gesamt',
    gbMoUnit: '/ GB-Mon.',
    unverifiedRefused: 'Nicht verifiziert (Summe abgelehnt)',
    unverifiedNote:
      'Retention-Gebühr und 30-Tage-Summe sind als „Nicht verifiziert“ markiert und werden abgelehnt: Öffentliche Dokumente liefern keinen rechnungsgeprüften Nachweis zu Monatswechsel-Bestand, Anlaufmonat oder anteiliger Retention.',
    sourcesToggle: '▸ Geprüfte Quellen (Better Stack)',
    regions: {
      US: 'Vereinigte Staaten',
      EU: 'Europa',
      SG: 'Singapur'
    }
  },
  statusLabels: {
    reproducible: '● Geprüfte Liste',
    conditional: '◐ Vertragsannahme',
    partial_only: '○ Teilweise · Abgelehnt',
    over_limit: '▲ Plan-Limit erreicht',
    invalid: '▲ Ungültige Eingabe'
  },
  errors: {
    bannerPrefix: 'Validierungs- / Replay-Fehler:',
    staleStamp: 'Veraltet · Letzter gültiger Stand',
    replayFailedPrefix: 'Fragment-Wiedergabe fehlgeschlagen: ',
    unsupportedVersion: 'Nicht unterstützte Engine-Version "{got}" (erwartet v={expected}). Wiedergabe abgelehnt.',
    unavailableRevision: 'Nicht verfügbare Preisrevision "{got}" (geladen "{expected}"). Stille Ersetzung abgelehnt.',
    disallowedParam: 'Unzulässiger Fragment-Parameter: "{key}"',
    duplicateParam: 'Doppelter Fragment-Parameter: "{key}"',
    malformedSegment: 'Fehlerhaftes Fragment-Segment: "{seg}"',
    invalidEncoding: 'Ungültige Prozent-Kodierung im URL-Fragment',
    duplicateIncQuery: 'Doppelter Vorfall-Query-Parameter: "iq" und "incQ" gleichzeitig vorhanden',
    commitRequired: 'committedM: erforderlich (für reines On-Demand explizit 0 angeben)',
    fieldRequiredInt: '{field}: Ganzzahl erforderlich',
    fieldNonNegInt: '{field}: nicht-negative Ganzzahl erforderlich',
    fieldOutOfRange: '{field}: Ganzzahl außerhalb des zulässigen Bereichs',
    fieldRequired: '{field}: Pflichtfeld',
    windowExceeds: 'spikeWindowHours: darf {max} Stunden pro 30 Tage nicht überschreiten',
    factorMin: 'spikeFactor: muss >= 1 sein',
    scrapePositive: 'scrapeIntervalSec: muss > 0 sein',
    fieldNegative: '{field}: negative Werte nicht zulässig',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Prüfumfang & Häufige Fragen',
    heading: 'Prüfumfang & Häufige Fragen',
    meta: 'Wortgleich mit JSON-LD FAQPage',
    items: [
      {
        name: 'Was berechnet OverageIndex und was kostet die Nutzung?',
        answer:
          'OverageIndex ist ein kostenloser ($0) statischer Web- und CLI-Rechner für 30-Tage-Hot-Log-Rechnungen bei Vollindizierung über Datadog Standard Logs ($0.10/GB Ingest, $3.00/M Monats-Commitment, $3.75/M On-Demand), OpenObserve Cloud On-Demand ($0.70/GB Ingest, $0.01/GB Query-Scan) und SigNoz Cloud Teams ($0.40/GB mit $49.00 Monatsminimum) samt separaten Übungen für New Relic, Grafana Cloud und Better Stack.'
      },
      {
        name: 'Warum bleibt das Datadog-Commitment während eines Incident-Spikes fixiert?',
        answer:
          'Bestehende monatliche Datadog-Log-Commitments werden auch bei Unterauslastung voll berechnet, und Lastspitzen ändern einen laufenden Vertrag nicht automatisch. Die Fixierung trennt das $3.75/M On-Demand-Index-Overage sauber von reinem Payload-Byte-Wachstum. Eine Neuvertrags-Betrachtung für den Folgemonat befindet sich in einem separaten Ausklappbereich.'
      },
      {
        name: 'Warum verweigert OpenObserve eine Gesamtsumme bei unbekanntem Query-Scan?',
        answer:
          'OpenObserve Cloud berechnet zusätzlich zu $0.70/GB On-Demand-Ingest $0.01 pro gescanntem Query-GB. Ein unbekanntes Query-Volumen als Null anzusetzen würde wesentliche Kostenunterschiede wie die Schnittpunkte $240, $255 und $270 bei 3.000, 4.500 und 6.000 GB verschleiern. Fehlt der Query-Wert, zeigt OverageIndex nur Ingest und lehnt Summe sowie Delta ab.'
      },
      {
        name: 'Warum sind Better Stack Retention-Gebühren und 30-Tage-Summen als Nicht verifiziert markiert?',
        answer:
          'Öffentliche Dokumentation und Better Stack Preis-API bestätigen regionale Pay-as-you-go-Ingest-Sätze ($0.15/GB US, $0.10/GB EU, $0.35/GB SG nach 3 GB Freibetrag), liefern aber keine rechnungsgeprüften Regeln für Monatswechsel-Bestand oder Anlaufmonate. Statt zu raten werden Retention und 30-Tage-Summen bis zur Verifizierung ausdrücklich abgelehnt.'
      },
      {
        name: 'Sendet OverageIndex meine Workload-Zahlen oder Nutzungsdaten an einen Server?',
        answer:
          'Nein. Alle Berechnungen laufen ausschließlich im Browser-Speicher ohne Drittanbieter-Analytik, ohne externe Schriftarten und mit einer Content-Security-Policy, die ausgehende fetch- oder XHR-Anfragen blockiert. Beim expliziten Teilen werden Parameter im clientseitigen URL-Hash-Fragment (#v=1&rev=...) kodiert, das Browser nicht an Webserver übertragen; es kann jedoch im lokalen Verlauf oder bei Empfängern sichtbar bleiben.'
      },
      {
        name: 'Wie kann ich Berechnungen offline prüfen oder eine Preisänderung melden?',
        answer:
          'Sie können jede Berechnung offline auf den Cent genau mit pricing-schemas.json und node scripts/recompute.mjs nachvollziehen. Zur Meldung öffentlicher Preislistenänderungen oder Methodikfehler mit offiziellen Quellenlinks und geschwärzten Eingaben (keine Rohrechnungen oder Konto-IDs) schreiben Sie an audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Methodik, Abdeckungsgrenzen & Revisionslog',
    heroDesc:
      'Deterministische Festkomma-Rechenregeln, Abdeckungsgrenzen für acht Anbieter, öffentliches Preislisten-Revisionslog und Unabhängigkeits-Charta.',
    tocAria: 'Methodik-Abschnitte',
    tocTitle: 'Auf diesem Blatt',
    toc: ['1. Rechenbasis', '2. Abdeckungsgrenzen', '3. Revisionslog', '4. Offizielle Quellen', '5. Unabhängigkeit'],
    s1Title: '1. Deterministische Rechenbasis & Statusschlüssel',
    s1Meta: 'Engine v{engine} · rev {rev}',
    s1ProseBefore:
      'Alle Berechnungen erfolgen mit exakter rationaler BigInt-Arithmetik ohne Zwischenrundung und ohne Gleitkomma-Drift. Erst bei der finalen Währungsanzeige wird kaufmännisch (Half-Up) auf Cent gerundet. Im Kern-Log-Rechner sind ausschließlich vier enumerierte Operatoren zulässig: ',
    s1ProseAnd: ' und ',
    s1ProseEnd: '.',
    s1StatusAria: 'Verifizierungs-Statusschlüssel',
    s1StatusDescs: {
      reproducible: 'Alle Pflichtangaben sind explizit vorhanden, innerhalb des Plans und anhand offizieller Listenpreise geprüft.',
      conditional:
        'Formel ist unter einer offengelegten Vertrags- oder Einstiegsstufen-Annahme deterministisch (z. B. Datadog Monats-Commitment + Overage; Grafana 1. Stufe ohne Mengenrabatt).',
      partial_only:
        'Mindestens eine erforderliche Angabe oder Regel ist ungeprüft bzw. unbekannt (z. B. OpenObserve ohne Query-GB; Better Stack Retention/30T-Summe). Bekannte Positionen werden gezeigt; Summen und Deltas werden abgelehnt.',
      over_limit:
        'Workload überschreitet das dokumentierte Plan-Limit (z. B. New Relic Standard > 5 Full-Nutzer; Honeycomb Pro > 750M Events). Ablehnung ohne stilles Upgrade.',
      invalid:
        'Negativ, nicht numerisch, außerhalb des Bereichs, fehlendes Commitment, unbekannte Engine-Version oder nicht geladene Revision. Letzter gültiger Stand bleibt als veraltet erhalten.'
    },
    s1SelfHostedStrong: 'Ausschluss von Self-Hosting:',
    s1SelfHostedText:
      ' OverageIndex modelliert keine Self-Hosting-Basis mit Null-Arbeitsaufwand. Gleichwertige Vergleiche müssen Rechenknoten, NVMe/SSD, Object Storage, Cross-AZ-Transfer, Backup-Übungen und Bereitschaftsaufwand eigenständig berücksichtigen.',
    s2Title: '2. Anbieter-Abdeckungsgrenzen (8 Anbieter + ClickHouse zurückgestellt)',
    s2Meta: 'Geprüft {verifiedAt}',
    s2TableAria: 'Tabelle der Anbieter-Abdeckungsgrenzen',
    s2Cols: ['Anbieter', 'Einordnung', 'Status', 'Abgedeckter Umfang', 'Ausgeschlossene / abgelehnte Grenzen'],
    coverageRows: {
      Datadog: {
        placement: 'Haupttabelle (30T Hot Logs)',
        included: 'Standard Log Ingestion ($0.10/GB) + 30T indizierte Events (Monats-Commitment $3.00/M + On-Demand-Overage $3.75/M).',
        excluded: 'Hosts (HWMP/MHP), Container, Custom Metrics, APM Spans, Flex Logs, 3/7/15T Retention, Sonderrabatte.'
      },
      OpenObserve: {
        placement: 'Haupttabelle (30T Hot Logs)',
        included: 'Cloud On-Demand Log-Ingest ($0.70/GB, 30T Standard-Retention) + expliziter Query-Scan ($0.01/GB). Ablehnung bei unbekanntem Q.',
        excluded: '12-Monats-Vertrag ($0.50/GB separat genannt), Retention >30T (+$0.02/GB je 30T), Self-Hosted Enterprise.'
      },
      SigNoz: {
        placement: 'Haupttabelle (30T Hot Logs)',
        included: 'Cloud Teams Nur-Log-Konto: max($49.00, $0.40/GB) für 30T Retention.',
        excluded: 'Geteilter Mindestumsatz bei Multi-Signal-Konten (Mehrkostenformel separat), Metrik-Samples, Traces, Enterprise.'
      },
      'New Relic': {
        placement: 'Einzelübung A (nur Sitze)',
        included: 'Standard 5-Full-Limit ($406), explizite Pro-Optionen ($2,094 / $2,345.28 / $2,512.80) und 5 Full + 1 Core ($455).',
        excluded: 'Daten-Ingest ($0.40 Original / $0.60 Data Plus über 100 GB frei), EU-Zuschlag, erweiterte Retention, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Einzelübung B (Metrik-DPM)',
        included: 'Formel für aktive Serien max(P95 active, P95 DPM / included DPM) − 10k und indikative 1. Stufe ($6.50/1k).',
        excluded: 'Volumenrabatte, $19 Pro-Plattformgebühr, Nutzerplätze, Grafana Logs Overage, Traces.'
      },
      'Better Stack': {
        placement: 'Regionale Referenztabelle (nur Ingest)',
        included: 'US ($0.15/GB), EU ($0.10/GB) und SG ($0.35/GB) Pay-as-you-go Ingest nach 3 GB Freibetrag.',
        excluded: '30T-Retention und 30T-Summe sind bis zum Rechnungsnachweis für Monatswechsel und Anlauf als Nicht verifiziert abgelehnt.'
      },
      Honeycomb: {
        placement: 'Von Dollar-Vergleich ausgeschlossen',
        included: 'Nur Kontingent-Risikohinweis: Free max. 20M Events/Mon.; Pro ab $150 (50M) bis 750M mit Drosselung nach 2 Überziehungsmonaten.',
        excluded: 'Keine Dollar-Schätzung. Zwischenstufen und Overage sind unveröffentlicht; lineare $3/M-Extrapolation ist verboten.'
      },
      Axiom: {
        placement: 'Aus Haupttabelle ausgeschlossen',
        included: 'Veröffentlichte Cloud-Struktur ($25 Basis, 1.000 GB Ingest, 100 GB-hours Query, gestufter komprimierter Speicher).',
        excluded: 'Ausgeschlossen, da Query-Abrechnung in Compute-GB-Stunden erfolgt und nicht aus gescannten GB ableitbar ist.'
      },
      'ClickHouse Observability': {
        placement: 'Zurückgestellt (Beta)',
        included: 'Managed Scale listet $0.20/GB unkomprimierte Logs mit befristetem 50-%-Beta-Rabatt.',
        excluded: 'Zurückgestellt bis endgültige GA-Listenpreise und Standard-Suchkontingente feststehen.'
      }
    },
    s3Title: '3. Öffentliches Preislisten-Revisionslog',
    s3Meta: 'Entdeckungs-, Prüf- und Anbieter-Gültigkeitsdatum getrennt',
    s3TableAria: 'Öffentliches Preislisten-Revisionslog',
    s3Cols: ['Revision', 'Entdeckt', 'Geprüft', 'Anbieter gültig ab', 'Seite aktualisiert', 'Zusammenfassung'],
    notStated: 'Nicht angegeben',
    revSummaries: {
      '2026-12-23.v1':
        'Ersterfassung und Prüfung der öffentlichen Listenpreise für drei 30-Tage-Hot-Log-Tarife, zwei Einzelübungen, eine regionale Ingest-Referenz und drei Ausschluss-/Zurückstellungs-Hinweise.'
    },
    s4Title: '4. Geprüftes Register offizieller Quellen',
    s4Meta: '{count} registrierte öffentliche URLs',
    s4TableAria: 'Register offizieller Quellen',
    s4Cols: ['Ref-ID', 'Anbieter', 'Offizielle Quelle & Abschnitt', 'Geprüft', 'Prüfnotizen'],
    s5Title: '5. Unabhängigkeits-Charta & offene Korrekturen',
    s5Meta: 'Strikte Trennung zwischen Werbung und Arithmetik',
    s5IndepStrong: 'Rechen-Unabhängigkeit:',
    s5IndepBefore:
      ' Anbieterauswahl, alphabetische Reihenfolge, Formeln, Statusstufen und Korrekturen sind strikt von kommerziellen Interessen getrennt. Etwaige bezahlte Platzierungen werden physisch von Tabellen getrennt, als ',
    s5PaidAd: 'Bezahlte Anzeige',
    s5IndepAfter: ' gekennzeichnet, aus Markdown-Exporten ausgeschlossen und tragen null Tracking-Pixel.',
    s5IntakeStrong: 'Korrekturen melden:',
    s5IntakeText:
      ' Preisänderung, Abrechnungs-Sonderfall oder Formelabweichung entdeckt? Senden Sie offizielle Anbieter-URL, Region, Vertragsbasis, Prüfdatum und geschwärzte Minimalwerte (niemals Rohrechnungen, API-Keys oder Kundenkennungen) an {email}.'
  },
  footer: {
    disclosureLabel: 'Hinweis:',
    legalDisclaimer:
      'Unabhängige Schätzung; keine Verbindung zu oder Empfehlung durch gelistete Anbieter. Berechnet aus öffentlichen Listenpreisen für die angegebene Region, Vertragsbasis, Menge und das Prüfdatum ausschließlich für die aufgeführten Positionen. Ohne Sonderrabatte, Gutschriften, Steuern, Migrationsaufwand und ungelistete Dienste. Abweichungen bei Messung und Rundung möglich; maßgeblich sind offizielle Angebote und Rechnungen.',
    charterLabel: 'Unabhängigkeits-Charta:',
    charterText:
      'OverageIndex arbeitet als unabhängige Prüfung öffentlicher Listenpreise. Keine Affiliate-Links, keine Tracking-Skripte, keine externen Schriftarten und keine bezahlten Rankings. Korrekturen (nur öffentliche Quellenlinks und geschwärzte Zahlen): {email}.',
    linkSimulator: 'Rechner',
    linkMethodology: 'Methodik & Revisionslog'
  },
  notFound: {
    kicker: 'HTTP 404 · Nicht gefunden · noindex',
    h1: '404 — Seite nicht gefunden',
    body: 'Der angeforderte Pfad existiert auf OverageIndex nicht. Kehren Sie zum 30-Tage-Hot-Log-Rechner zurück oder prüfen Sie die Methodik.',
    btnSimulator: 'Rechner öffnen',
    btnMethodology: 'Methodik & Revisionslog'
  },
  markdown: {
    title: '# OverageIndex — 30-Tage-Hot-Log-Prüfblatt',
    invalidMsg: '# OverageIndex Prüfblatt\n\nSzenario ist ungültig und kann nicht exportiert werden.',
    statusLabel: 'Status',
    statusValue: 'Synthetisches Beispiel · Öffentliche Listenpreise · Geprüft {verifiedAt}',
    revisionLabel: 'Schema-Revision',
    engineLabel: 'Engine v{engine}',
    scopeLabel: 'Umfang',
    scopeValue: '{days}-Tage-Zeitraum ({hours}h) · {region} · {channel} · {retention}T Retention · {indexPct}% indiziert · {currency}',
    baselineLabel: 'Basis-Eingaben',
    baselineValue:
      'Ingest = `{gb} GB`, Indizierte Events = `{events}M`, Fixiertes Datadog-Commitment = `{commit}M`, OpenObserve Query-Scan = `{q}`',
    incidentLabel: 'Vorfall-Szenario',
    incidentValue:
      '{mode} → Ingest = `{gb} GB` (+{extraGb} GB), Indizierte Events = `{events}M` (+{extraEvents}M), Fixiertes Commitment = `{commit}M` (unverändert), Query-Scan = `{q}`',
    unknownRefused: 'Unbekannt (abgelehnt)',
    modeBaseline: 'Basis (kein Incident-Spike)',
    modeSync: '{hours}h {factor}x Spike (Events skalieren synchron)',
    modePayload: '{hours}h {factor}x Spike (nur größere Payload-Bytes, Eventzahl konstant)',
    mainHeading: '## 30-Tage-Hot-Log-Hauptvergleich (feste alphabetische Reihenfolge)',
    tableHeaders: ['Anbieter-Tarif', 'Basis (30T)', 'Vorfall-Monat (30T)', 'Vorfall-Delta', 'Status', 'Formel (Vorfall)'],
    partialRefused: 'Teilweise / Abgelehnt',
    refused: 'Abgelehnt',
    exclusionsHeading: '## Ausschlüsse & Annahmen',
    exclusions: [
      'Nur öffentliche Listenpreise; ohne Enterprise-Sonderrabatte, Credits, Steuern, Egress-Gebühren, Migrationsaufwand und ungelistete Signale (Hosts, Container, Metriken, APM-Traces).',
      'Gleiche abrechenbare Ingest-GB über alle Anbieter sind eine explizite Modellannahme; Kompression und Messpunkte unterscheiden sich je Anbieter.',
      'Das Datadog-Monatscommitment bleibt bei Spike-Umschaltungen fixiert und wird niemals automatisch neu abgeschlossen.',
      'Der SigNoz-Mindestumsatz von $49/Monat gilt für reine Log-Konten; bestehende Multi-Signal-Konten zahlen nur die Differenz.',
      'OpenObserve erfordert explizite Query-Scan-GB; bei unbekanntem Wert wird nur Ingest ausgewiesen und Summe/Delta abgelehnt.'
    ],
    sourcesHeading: '## Offizielle öffentliche Quellen',
    verifiedWord: 'geprüft',
    disclaimerHeading: '## Haftungsausschluss',
    offlineLine: 'Offline-Nachrechnung: `node scripts/recompute.mjs` · Kanonische URL: {url}'
  }
};

export default de;
