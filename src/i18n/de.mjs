// German (de) single-source dictionary for OverageIndex v2.0.
// Natural German engineer voice: zero bureaucratic Anlage/Übung labels, compact 390px buttons, 100% rate-card precision.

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
    title: 'OverageIndex — Cloud-Log-Rechner für Monatskosten & Spikes',
    methodologyTitle: 'Rechenweg, Anbieter-Umfang & Preis-Log — OverageIndex',
    methodologyDescription:
      'Exakte Festkomma-Berechnung, Umfang über neun Observability-Anbieter, Änderungsprotokoll der Listenpreise und Unabhängigkeitsregeln.',
    notFoundTitle: '404 — Seite nicht gefunden — OverageIndex',
    h1: 'Cloud-Log-Rechner für Monatskosten & Spikes',
    tagline:
      'Sieh sofort, was ein 24h-Retry-Sturm oder ein übergroßes JSON-Log bei Datadog, OpenObserve und SigNoz auf deine 30-Tage-Logrechnung aufschlägt — berechnet aus geprüften Listenpreisen ohne Daten-Upload.'
  },
  nav: {
    primaryAria: 'Hauptnavigation',
    simulator: 'Rechner',
    methodology: 'Rechenweg & Quellen',
    langAria: 'Sprache wählen',
    edition: 'Beispielszenario · Offizielle Listenpreise · Geprüft {verifiedAt}',
    deck: 'Was ein fehlerhafter Deploy oder Retry-Sturm auf eine 30-Tage-Logrechnung bei Datadog, OpenObserve und SigNoz aufschlägt.'
  },
  film: {
    triggerLabel: '33-Sek.-Audit-Film ansehen',
    triggerNote: 'Same-Origin-MP4 · lädt erst per Klick',
    dialogTitle: '33-Sekunden-Überblick zum Kosten-Spike',
    dialogMeta: 'Szenario 01 · 38,5× Unterschied · lokal geladen, null Telemetrie',
    closeLabel: 'Schließen',
    closeAria: 'Audit-Film-Dialog schließen',
    videoAria: 'OverageIndex 33-Sekunden-Audit-Video',
    noSupport: 'Ihr Browser unterstützt keine eingebettete MP4-Wiedergabe.'
  },
  hero: {
    inputs: {
      gbLabel: 'Normales Log-Volumen pro Monat',
      gbUnit: 'GB/Mon.',
      gbHint: 'Gesamte Log-Datenmenge deiner Dienste in einem ruhigen 30-Tage-Monat',
      eventsLabel: 'Durchsuchbare Log-Zeilen pro Monat',
      eventsUnit: 'Mio. Zeilen',
      eventsHint: '30 Tage durchsuchbare Einträge (bei ~1 KB/Zeile sind 300 GB ≈ 300 Mio.)',
      commitLabel: 'Datadog Monatskontingent (Commit)',
      commitUnit: 'Mio. fix',
      commitHint: 'Vorab gebuchte Zeilen pro Monat; ein Spike mitten im Monat ändert den Vertrag nicht',
      queryLabel: 'Durchsuchtes Volumen (OpenObserve)',
      queryUnit: 'GB/Mon.',
      queryHint: 'Datenmenge, die Dashboards & Suchen pro Monat scannen (oder „Unklar“ klicken)'
    },
    gbAria: 'Normales monatliches Log-Volumen in GB',
    eventsAria: 'Normale durchsuchbare Log-Zeilen in Millionen',
    commitAria: 'Fixiertes Datadog-Monatskontingent in Millionen',
    queryAria: 'Monatliches OpenObserve-Scan-Volumen in GB',
    unknownPlaceholder: 'Unklar',
    unknownBtn: 'Unklar',
    presetsAria: 'Vorfall-Spike-Vorgaben',
    preset24Sync: '24h · 5× mehr Zeilen',
    preset24Payload: '24h · 5× größere Zeilen',
    preset72Sync: '72h · 5× Wochenende',
    presetBase: 'Normalmonat',
    scenariosAria: '12 praxisnahe Workload-Beispiele',
    scenarioCustom: 'Eigene Werte — Beispiel wählen',
    resetBtn: 'Zurücksetzen',
    scenarios: {
      'retry-storm-24h-sync': '01 · API-Retry-Sturm: 24h, 5× mehr Log-Zeilen',
      'json-bloat-24h-payload': '02 · Aufgeblähtes JSON: 24h, 5× größere Zeilen',
      'weekend-loop-72h-sync': '03 · Wochenend-Endlosschleife: 72h, 5× mehr Zeilen',
      'steady-baseline-300': '04 · Ruhiger Monat: 300 GB / 300M Zeilen (kein Spike)',
      'early-team-80gb-floor': '05 · Kleines Team 80 GB (SigNoz $49 Minimum)',
      'signoz-floor-edge-122-5': '06 · SigNoz $49-Minimum-Schwelle (122,5 GB)',
      'ondemand-low-scan-3k': '07 · Ohne Kontingent · Wenig Suche (3.000 GB)',
      'exact-crossover-4-5k': '08 · Suchkosten-Gleichstand: OO = DD (4.500 GB, $255)',
      'heavy-dashboard-scan-6k': '09 · Häufiges Dashboard-Polling (6.000 GB Scan)',
      'oo-query-unknown-refused': '10 · Suchvolumen unklar (OO-Summe ausgelassen)',
      'recommit-flip-30m-10kb': '11 · Große 10-KB-Logs (30M · Gleichstand Folgemonat)',
      'high-volume-fleet-2400': '12 · Große Produktionsflotte (2.400 GB / 2.000M)'
    }
  },
  verdict: {
    kicker: 'Gleicher +{extraGB} GB Log-Spike · Datadog-Mehrkosten unterscheiden sich um',
    syncLabel: '5× mehr Zeilen (Retry-Sturm)',
    payloadLabel: '5× größere Zeilen (JSON-Bloat)',
    overageNote: 'inkl. +{amount} Zeilen-Overage',
    zeroOverageNote: '$0.00 Zeilen-Overage',
    plainExplain:
      'SigNoz ($0.40/GB) und OpenObserve ($0.70/GB) rechnen nach Gigabyte ab — +40 GB kosten immer +$16 bzw. +$28. Datadog berechnet $0.10/GB Ingest plus $3.75 pro Million zusätzlicher Zeilen über dem Monatskontingent (25 % über $3.00/M vorab) — 40M Extra-Zeilen kosten also +$150 Overage zusätzlich zu +$4 Ingest.',
    svgAria: 'Balkenvergleich der Datadog-Mehrkosten bei 5x mehr Zeilen gegenüber 5x größeren Zeilen'
  },
  glossary: {
    summary: 'Neu bei Cloud-Log-Preisen? 4 Begriffe in 30 Sekunden erklärt',
    toggleLabel: 'Lesen',
    closeLabel: 'Schließen',
    items: [
      {
        term: '1. Log-Volumen (GB) vs. durchsuchbare Zeilen (M)',
        body: 'Anbieter messen Logs auf zwei Arten: nach gesamten Gigabytes (wie Paketgewicht) oder nach Millionen durchsuchbarer Log-Zeilen („Indexed Events“). Viele kurze Zeilen wiegen wenig in GB, werden pro Million Zeilen aber schnell teuer.'
      },
      {
        term: '2. Monatskontingent (Commit) & Overage-Preis',
        body: 'Bei Datadog Standard Logs (30 Tage) buchen Teams vorab ein Zeilenkontingent für $3.00/M und zahlen es auch bei Unterauslastung. Sprengt ein Vorfall dieses Limit, kosten jede weiteren Millionen Zeilen $3.75/M.'
      },
      {
        term: '3. Mehr Zeilen vs. größere Zeilen',
        body: 'Eine Retry-Schleife erzeugt 5× mehr einzelne Log-Zeilen und sprengt das Kontingent. Ein riesiger JSON-Dump macht jede Zeile 5× schwerer in Bytes, lässt die Zeilenzahl aber gleich — $0 Zeilen-Overage.'
      },
      {
        term: '4. Such-Scan (Query GB) & Monatsminimum',
        body: 'OpenObserve ist beim Ingest günstig ($0.70/GB On-Demand), berechnet aber $0.01 pro GB, den Dashboards oder Suchen scannen. SigNoz kostet pauschal $0.40/GB ohne Zeilen- oder Suchgebühr, ab $49/Monat Mindestumsatz.'
      }
    ]
  },
  ledger: {
    sectionAria: '30-Tage-Log-Kostenvergleich',
    heading: '30-Tage-Log-Kostenvergleich (Datadog · OpenObserve · SigNoz)',
    tableAria: '30-Tage-Cloud-Log-Vergleichstabelle',
    colVendor: 'Anbieter & Preismodell',
    colBase: 'Normalmonat',
    colInc: 'Spike-Monat',
    colDelta: 'Mehrkosten durch Spike',
    scopeReadout: 'Spike-Monat: {gb} GB · {events}M Zeilen · Stand {rev}{stale} · A–Z',
    staleTag: ' · EINGABE PRÜFEN',
    formulaToggle: '▸ Genaue Formel & offizielle Preislinks',
    totalLabel: 'Gesamt',
    verifiedPrefix: 'Geprüft',
    totalRefused: 'Summe ausgelassen',
    refusedQUnknown: 'Scan-GB nötig',
    ingestPrefix: 'Nur Ingest: {amount}',
    ingestDeltaOnly: 'nur Ingest-Differenz {amount}',
    floorActive: '$49/Mon.-Minimum aktiv',
    unknownRefused: 'Nicht angegeben (Summe ausgelassen)',
    captionOverage: 'inkl. +{amount} Zeilen-Overage ($3.75/M)',
    captionDdIngestOnly: 'nur Ingest-GB · $0.00 Zeilen-Overage',
    captionLinearIngest: 'pauschaler GB-Preis · kein Overage-Aufschlag',
    captionFloorAbsorbed: 'im $49/Mon.-Minimum abgedeckt',
    captionNoSpike: 'Normalmonat (kein Spike)',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '$0.10/GB Ingest + $3.00/M Monatskontingent + $3.75/M Overage (Kontingent bleibt bei Spikes fix)',
      'oo.cloud.ondemand':
        'On-Demand: $0.70/GB Ingest + $0.01/GB Such-Scan ($0.50/GB bei 12-Monats-Vertrag)',
      'signoz.teams.monthly.logsOnly':
        'Pauschal $0.40/GB inkl. 30T Retention ($49/Mon. Kontominimum; Metriken/Traces teilen sich diese $49)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Log-Ingest ($0.10/GB)',
      'dd.logs.standard.monthly:index': 'Durchsuchbare Log-Zeilen (30T)',
      'oo.cloud.ondemand:ingest': 'Log-Ingest (inkl. 30T Retention)',
      'oo.cloud.ondemand:query': 'Durchsuchte Daten (Scan)',
      'signoz.teams.monthly.logsOnly:ingest': 'Log-Ingest & 30T Speicher'
    },
    avgBytesDerived: 'Ø Log-Größe: {base} B/Zeile{inc}',
    avgBytesArrow: ' → {inc} B/Zeile',
    avgBytesNA: 'Ø Log-Größe: k. A. (0 Zeilen)',
    inMemoryNote: 'Lokal im Browser berechnet · 0 Netzwerkanfragen',
    shareBtn: 'Szenario-Link teilen',
    copyMdBtn: 'Markdown-Tabelle kopieren',
    copiedFeedback: 'In Zwischenablage kopiert.',
    manualCopyFeedback: 'Unten bereit (manuell kopieren).',
    appliedHashFeedback: 'URL-Zeile aktualisiert (nur lokales #fragment).',
    sharePanelTitle: 'Privater URL-Link (#fragment) Vorschau:',
    sharePanelNoteBefore: 'Browser senden niemals Daten nach ',
    sharePanelNoteAfter:
      ' an einen Server (RFC 3986); der Link bleibt aber im Browserverlauf und überall sichtbar, wo du ihn teilst. Keine Firmennamen oder Sonderrabatte einfügen.',
    shareRoundLabel: 'Eingaben auf ganze Zahlen runden',
    shareDrillsLabel: 'New Relic, Grafana & Better Stack einbeziehen',
    sharePreviewAria: 'Vorschau des Teilen-Links',
    copyShareBtn: 'Link kopieren',
    applyHashBtn: '#fragment in URL-Zeile',
    mdPreviewLabel: 'Markdown-Kostenübersicht (mit Formeln, offiziellen Links & Hinweis):'
  },
  drawers: {
    customSummary: '▸ Eigene Spike-Dauer, Faktor & Spike-Suchvolumen · Aktiv: {active} · Scan = {q}',
    editLabel: 'Anpassen',
    windowLabel: 'Spike-Stunden (0–720h)',
    factorLabel: 'Traffic-Faktor (>=1×)',
    modeLabel: 'Was wächst beim Spike',
    modeAria: 'Was beim Spike wächst',
    modeSync: 'Zeilenzahl & GB wachsen zusammen',
    modePayload: 'Nur Zeilengröße (Bytes) wächst; Zeilenzahl bleibt gleich',
    modeBaseline: 'Kein Spike (Normalmonat)',
    modeSyncShort: 'Mehr Zeilen',
    modePayloadShort: 'Größere Zeilen',
    modeBaselineShort: 'Kein Spike',
    modeBaselineDesc: '0h (Kein Spike)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Spike-Monat OO-Such-Scan (GB)',
    unknownText: 'Unklar',
    recommitSummary:
      '▸ Was, wenn du dein Datadog-Kontingent nächsten Monat anpasst? · Gleichstand mit SigNoz ab ~10 KB/Zeile ({events}M Zeilen / {bytes})',
    inspectLabel: 'Vergleichen',
    recommitTableAria: 'Gleichstandstabelle bei Vertragsanpassung im Folgemonat',
    colIndexedEvents: 'Durchsuchbare Zeilen (bei 300 GB)',
    colDdRecommit: 'Datadog Folgemonat angepasst',
    colSzStandalone: 'SigNoz Nur-Logs',
    colDdLocked: 'Datadog fix {commit}M Kontingent',
    bPerEvt: '{bytes} B/Zeile',
    recommitNoteSSR:
      'Bei 300 GB/Monat erreicht Datadog erst dann SigNoz ($120.00), wenn deine Logs im Schnitt ~10 KB groß sind (30M Zeilen) UND du das Kontingent nächsten Monat passend herabsetzt. Bei festem 300M-Kontingent bleibt Datadog bei $930.00. Gibt dein SigNoz-Konto bereits $40 für Metriken/Traces aus, kosten $20 Logs nur +$11.00 über dem $49-Minimum.',
    recommitNoteRuntime:
      'Bei 300 GB/Monat zieht Datadog erst mit SigNoz ($120.00) gleich, wenn deine Logs ~10 KB groß sind (30M Zeilen) UND du nächsten Monat neu dimensionierst. Bei aktuellem {commit}M-Kontingent sinken laufende Fixkosten nicht. Bestehende SigNoz-Konten zahlen max($49, bisher + neu) − max($49, bisher), z. B. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Suchkosten-Schnittpunkt OpenObserve vs. Datadog',
    heading: 'Ab wann häufige Log-Suchen OpenObserve teurer machen als Datadog',
    meta: 'Beispiel: 300 GB/Mon. · 60M Zeilen · $0 Datadog-Kontingent',
    intro:
      'OpenObserve ist beim Schreiben günstiger ($0.70/GB), verlangt aber $0.01 pro GB, den Dashboards und Teams beim Suchen scannen. Bei 300 GB und 60M Zeilen ohne Datadog-Kontingent überholt OpenObserve Datadog ($255.00) ab mehr als 4.500 GB Scan-Volumen im Monat — SigNoz kostet $0 für Suchen und bleibt bei $120.00.',
    plateTitle: '30-Tage-Rechnung ($) vs. monatlich gescannte Daten (GB)',
    plateRight: 'Gleichstand: 4.500 GB ($255.00)',
    svgAria: 'Diagramm zum Schnittpunkt von OpenObserve und Datadog On-Demand bei 4.500 GB und $255',
    svgDdLabel: 'Datadog ohne Commit $255.00',
    svgCrossLabel: 'Gleichstand: 4.500 GB',
    svgSlopeLabel: '+$15 je 1.500 GB Scan',
    tableAria: 'Vergleichspunkte nach Such-Scan-Volumen',
    colQueryScan: 'Monatlicher Such-Scan',
    colOO: 'OpenObserve',
    colDd: 'Datadog (ohne Commit)',
    colDiff: 'OO − Datadog',
    colSzRef: 'SigNoz ($0 Suche)',
    loadAria: 'Such-Scan-Beispiel in den Hauptrechner laden',
    loadBtn: '{q} GB Scan testen',
    note: 'Jede zusätzlichen 1.500 GB Such-Scan kosten bei OpenObserve +$15.00. Klicke oben auf einen Button, um das Beispiel direkt zu laden.'
  },
  drills: {
    sectionAria: 'Zwei weitere häufige Observability-Kostenfallen',
    heading: 'Zwei weitere typische Kostenfallen: Seat-Limits & schnelle Metric-Scrapes',
    meta: 'Separate Listenpreis-Rechner (nicht in den Log-Rechnungen oben enthalten)',
    nr: {
      title: 'New Relic: Preissprung beim 6. Full-Seat (5 → 6 Plätze)',
      intro:
        'New Relic Standard begrenzt Vollzugriff auf 5 Engineers ($406/Monat). Sobald eine 6. Person Vollzugriff braucht, muss das gesamte Konto auf Pro ($2,094+/Monat) wechseln — es sei denn, diese 6. Person nutzt einen eingeschränkten $49-Core-Seat ($455/Monat).',
      shareBtn: 'New Relic teilen',
      svgAria: 'Diagramm zum New Relic Preissprung von $406 bei 5 Standard-Seats auf $2,094+ bei 6 Pro-Seats',
      svg5Std: '5 Std.: $406',
      svg6Cap: '6. Full-Seat auf Standard blockiert (max. 5)',
      svgProDelta: 'Pro-Sprung: mind. +$1,688/Mon. (+416%)',
      svgStdFoot: 'Standard (nur Seats)',
      svgProFoot: '6 Seats auf Pro: $2,094 Jahr · $2,345.28 Monat · $2,512.80 PAYG',
      presetsAria: 'New Relic Teamgrößen-Vorgaben',
      p5: '5 Std ($406)',
      p6Std: '6. Seat (Limit)',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Tarif',
      editionAria: 'New Relic Tarifstufe',
      optStd: 'Standard (max. 5 Full)',
      optPro: 'Pro-Tarif',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Einen Full-Nutzer entfernen',
      incFullAria: 'Einen Full-Nutzer hinzufügen',
      fullAria: 'Full-Plattform-Nutzer',
      decCoreAria: 'Einen Core-Nutzer entfernen',
      incCoreAria: 'Einen Core-Nutzer hinzufügen',
      coreAria: 'Core-Nutzer',
      perMo: '/ Mon.',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Pro-Tarif · {full} Full, {core} Core',
      overLimitStamp: 'STANDARD-LIMIT: MAX. 5 FULL-NUTZER',
      switchProBtn: 'Kosten auf Pro anzeigen ({full} Full) →',
      overLimitMsg:
        'New Relic Standard erlaubt höchstens {max} Full-Nutzer und lässt keine Mischung aus Standard- und Pro-Seats im selben Konto zu. Entweder wechseln alle auf Pro oder zusätzliche Teammitglieder bekommen einen $49-Core-Seat.',
      altPrefix: 'Günstigere Alternative: ',
      tryCoreBtn: '5 Full + 1 Core testen ({amount})',
      stdNoteSSR:
        '{formula}. Ein 6. Full-Nutzer stößt an das Standard-Limit von 5 Seats (kein stilles Upgrade). Alle 6 auf Pro kosten $2,094.00/Mon. (jährlich) bis $2,512.80/Mon. (Pay-as-you-go). Günstigere Option mit reduzierten Rechten: 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Option mit reduzierten Rechten: 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Nur Nutzerplätze (ohne Daten-Ingest über 100 GB frei).',
      proTableAria: 'New Relic Pro Zahlungsoptionen',
      colCadence: 'Pro-Zahlungsmodell',
      colMonthly: 'Monatliche Seat-Kosten',
      colDeltaVs5: 'Sprung vs. 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Jahresvorauszahlung (mtl. Äquiv.)',
        monthlyBilling: 'Pro Monatliche Abrechnung',
        payAsYouGo: 'Pro Pay-As-You-Go'
      },
      perSeat: '/Seat',
      proNotePrefix: 'Option mit reduzierten Rechten: 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Offizielle Preislinks (New Relic)',
      invalidStamp: 'EINGABE PRÜFEN'
    },
    gf: {
      title: 'Grafana Cloud: 15-Sekunden-Scrape-Falle (60s → 15s)',
      intro:
        'Grafana Cloud Pro enthält 10.000 kostenlose Metrik-Serien bei 60-Sekunden-Scrape (1 Datenpunkt/Min.). Verkürzt jemand scrape_interval auf 15s, fallen 4× so viele Punkte an — aus 8.000 freien Serien werden 32.000 bezahlte Serien (+$143/Mon.), ohne eine einzige neue Metrik.',
      shareBtn: 'Grafana teilen',
      svgAria: 'Skala zum Sprung der bezahlten Grafana-Serien über 10k bei 15s Scrape-Intervall',
      svgIncluded: '10k Freikontingent',
      svgBillable: '{n} abger.',
      svgPreview15s: 'Bei 15s-Scrape: 32k → +$143/Mon.',
      svgExcess: '+{excess} über Limit → {cost}/Mon.',
      svgWithinFree: 'Im 10k-Freikontingent (15s → 32k / +$143)',
      svgSeriesAxis: '50k Serien',
      presetsAria: 'Prometheus Scrape-Intervall-Vorgaben',
      p60: '60s · 1× ($0)',
      p30: '30s · 2× ($39)',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Aktive Metrik-Serien (P95)',
      intervalLabel: 'Scrape alle (Sek.)',
      lblDpm: 'Punkte / Min. (DPM)',
      lblBillable: 'Abrechenbare Serien',
      lblExcess: 'Über 10k frei',
      lblCost: 'Gesch. Overage',
      formulaNoteSSR:
        'Formel: {formula} × $6.50/1k = {cost}. Bei 15s steigen abrechenbare Serien auf {bill15} ({exc15} über Limit) → {cost15}/Mon. zum Einstiegssatz. Ohne $19.00 Pro-Grundgebühr & Staffelrabatte.',
      formulaNoteRuntime:
        'Formel: {formula} × $6.50/1k = {cost}. Zurückstellen auf 60s senkt diesen Overage sofort auf $0. Ohne ${fee} Pro-Grundgebühr & Rabatte.',
      sourcesToggle: '▸ Offizielle Preislinks (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack Log-Ingest-Preise nach Region',
    heading: 'Better Stack Log-Ingest-Preise nach Region (nur Ingest-Gebühr)',
    meta: '{ingested} GB gesendet − {free} GB ({days}T) frei = {billable} GB abgerechnet · 30T-Summe ausgelassen',
    intro:
      'Better Stack berechnet je nach Region unterschiedliche GB-Preise für Log-Ingest ($0.10 EU, $0.15 US, $0.35 Singapur nach 3 GB frei). Wir zeigen nur verifizierte Ingest-Gebühren und lassen 30-Tage-Speicher und Summe leer, da öffentliche Docs den Monatswechsel-Bestand nicht rechnungsreif erklären.',
    inputLabel: 'Monatliches Log-Volumen (GB)',
    inputHint: 'Erste 3 GB frei automatisch abgezogen (303 → 300 GB berechnet)',
    tableAria: 'Regionale Better Stack Log-Ingest-Preise',
    colRegion: 'Region',
    colIngestRate: 'Ingest-Preis',
    colBillable: 'Abgerechn. GB',
    colIngestFee: 'Ingest-Kosten',
    colRetentionList: 'Speicher-Listenpreis',
    colRetentionFee: '30T Speicher',
    colTotal30d: '30T Gesamt',
    gbMoUnit: '/ GB-Mon.',
    unverifiedRefused: 'Nicht summiert (Regel ungeprüft)',
    unverifiedNote:
      'Warum 30-Tage-Speicher und Summe leer bleiben: Website und Preis-API von Better Stack bestätigen die GB-Ingest-Preise, veröffentlichen aber keine rechnungsgeprüfte Regel für Anlaufmonat oder Monatswechsel-Speicher. Lieber transparent leer lassen als raten.',
    sourcesToggle: '▸ Offizielle Preislinks (Better Stack)',
    regions: {
      US: 'USA',
      EU: 'Europa',
      SG: 'Singapur'
    }
  },
  statusLabels: {
    reproducible: '● Offizielle Listenpreise',
    conditional: '◐ Standard-Tarifannahme',
    partial_only: '○ Teilweise — Eingabe fehlt',
    over_limit: '▲ Tariflimit erreicht',
    invalid: '▲ Eingabe prüfen'
  },
  errors: {
    bannerPrefix: 'Eingabe- oder Linkfehler:',
    staleStamp: 'Letzte gültige Zahlen bleiben sichtbar',
    replayFailedPrefix: 'Geteilter Link konnte nicht geladen werden: ',
    unsupportedVersion: 'Nicht unterstützte Link-Version "{got}" (erwartet v={expected}). Laden abgebrochen.',
    unavailableRevision: 'Preisstand "{got}" ist nicht geladen (aktuell "{expected}"). Kein stilles Ersetzen.',
    disallowedParam: 'Unbekannter URL-Parameter: "{key}"',
    duplicateParam: 'Doppelter URL-Parameter: "{key}"',
    malformedSegment: 'Ungültiges URL-Segment: "{seg}"',
    invalidEncoding: 'Ungültige URL-Kodierung im #fragment',
    duplicateIncQuery: 'Widersprüchliche Spike-Query-Parameter: "iq" und "incQ" gleichzeitig angegeben',
    commitRequired: 'committedM: erforderlich (0 eingeben, wenn kein Datadog-Kontingent besteht)',
    fieldRequiredInt: '{field}: ganze Zahl eingeben',
    fieldNonNegInt: '{field}: 0 oder positive ganze Zahl eingeben',
    fieldOutOfRange: '{field}: Zahl außerhalb des zulässigen Bereichs',
    fieldRequired: '{field}: Pflichtfeld',
    windowExceeds: 'spikeWindowHours: maximal {max} Stunden in einem 30-Tage-Monat',
    factorMin: 'spikeFactor: Faktor muss mindestens 1 sein',
    scrapePositive: 'scrapeIntervalSec: Scrape-Intervall muss größer als 0 Sekunden sein',
    fieldNegative: '{field}: negative Zahlen sind nicht zulässig',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Häufige Fragen & Umfang',
    heading: 'Häufige Fragen & was enthalten ist',
    meta: 'Klartext zu Preisen, Annahmen und Datenschutz',
    items: [
      {
        name: 'Was berechnet OverageIndex und ist es kostenlos?',
        answer:
          'OverageIndex ist ein kostenloser ($0) Browser- und CLI-Rechner, der zeigt, was ein normaler 30-Tage-Monat durchsuchbarer Logs — und ein plötzlicher Traffic-Spike — zu offiziellen Listenpreisen bei Datadog Standard Logs ($0.10/GB Ingest, $3.00/M Monatskontingent, $3.75/M Overage), OpenObserve Cloud On-Demand ($0.70/GB Ingest, $0.01/GB Such-Scan) und SigNoz Cloud Teams ($0.40/GB mit $49.00/Mon. Minimum) kostet, plus Rechner für New Relic Seat-Limits, Grafana Scrape-Intervalle und Better Stack Regional-Ingest.'
      },
      {
        name: 'Warum bleibt mein Datadog-Kontingent beim Spike-Test unverändert?',
        answer:
          'In einem laufenden Datadog-Monatsvertrag zahlst du dein vorab gebuchtes Zeilenkontingent auch in ruhigen Monaten, und ein 24h-Bug am Dienstag ändert den aktiven Vertrag nicht rückwirkend. Das feste Kontingent zeigt die reale Auswirkung mitten im Monat: Extra-Zeilen kosten $3.75/M, während größere JSON-Payloads bei gleicher Zeilenzahl nur $0.10/GB Ingest hinzufügen. Die Anpassung im Folgemonat findest du im Ausklappbereich direkt unter der Haupttabelle.'
      },
      {
        name: 'Warum blendet OpenObserve die Summe aus, wenn Such-Scan „Unklar“ ist?',
        answer:
          'OpenObserve Cloud berechnet zwei Teile: $0.70 pro GB Ingest plus $0.01 pro GB, den Dashboards oder Suchen scannen. Ein unbekanntes Suchvolumen als 0 anzusetzen würde die Rechnung künstlich drücken — und verbergen, dass 3.000, 4.500 oder 6.000 GB Scan eine 300-GB-Rechnung von $240 über $255 auf $270 treiben. Bleibt der Scan leer, zeigen wir nur den exakten Ingest und lassen die Summe aus.'
      },
      {
        name: 'Warum bleiben 30-Tage-Speicher und Gesamtsumme bei Better Stack leer?',
        answer:
          'Preisseite und öffentliche JSON-API von Better Stack bestätigen die regionalen Ingest-Preise ($0.15/GB US, $0.10/GB EU, $0.35/GB Singapur nach 3 GB frei), die wir direkt berechnen. Die öffentlichen Docs liefern jedoch keine rechnungsgeprüfte Formel für Anlaufmonat oder Monatswechsel-Speicher. Statt zu raten, lassen wir diese Zellen bis zur Prüfung leer.'
      },
      {
        name: 'Werden meine Log-Zahlen an einen Server gesendet?',
        answer:
          'Niemals. Jede Berechnung läuft lokal im Arbeitsspeicher deines Browsers — ohne Tracking-Skripte, ohne externe Schriftarten und mit strikter Content-Security-Policy (connect-src \'none\'), die ausgehende Requests blockiert. Beim Teilen stehen Werte nur hinter dem # (#v=1&rev=...), was Browser nicht an Webserver senden; im Browserverlauf und bei Empfängern sind sie aber lesbar, also teile keine Firmengeheimnisse.'
      },
      {
        name: 'Wie kann ich offline nachrechnen oder eine Preisänderung melden?',
        answer:
          'Lade pricing-schemas.json herunter oder führe node scripts/recompute.mjs lokal aus — die CLI nutzt exakt dieselbe rationale Ganzzahl-Engine auf den Cent genau. Wenn ein Anbieter Preise ändert oder du einen Fehler entdeckst, sende die offizielle Preis-URL samt minimalem anonymisierten Beispiel (keine echten Rechnungen oder Konto-IDs) an audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Rechenweg, Anbieter-Umfang & Preis-Log',
    heroDesc:
      'Exakte Festkomma-Regeln, was bei neun Observability-Anbietern enthalten oder bewusst ausgelassen ist, offizielle Links und unsere Unabhängigkeitsregeln.',
    tocAria: 'Abschnitte',
    tocTitle: 'Auf dieser Seite',
    toc: ['1. Wie gerechnet wird', '2. Umfang über 9 Anbieter', '3. Preis-Änderungslog', '4. Offizielle Preislinks', '5. Unabhängigkeit & Korrekturen', '6. CLI & Lokaler MCP'],
    s1Title: '1. Exakte Dezimal-Arithmetik & Status-Markierungen',
    s1Meta: 'Engine v{engine} · Stand {rev}',
    s1ProseBefore:
      'Jede Rechnung auf OverageIndex wird mit exakten BigInt-Brüchen berechnet — niemals mit JavaScript-Gleitkommazahlen — und erst bei der Ausgabe kaufmännisch auf Cent gerundet. Der Kern-Log-Rechner kennt genau vier transparente Operationen: ',
    s1ProseAnd: ' und ',
    s1ProseEnd: '.',
    s1StatusAria: 'Bedeutung der Status-Markierungen',
    s1StatusDescs: {
      reproducible: 'Direkt aus offiziellen Listenpreisen mit allen nötigen Nutzungsdaten berechnet.',
      conditional:
        'Exakte Rechnung unter einer offen genannten Tarifannahme (z. B. Datadog Monatskontingent + Overage oder Grafana Einstiegsstufe vor Mengenrabatten).',
      partial_only:
        'Eine nötige Eingabe oder Anbieterregel fehlt (z. B. OpenObserve ohne Such-GB oder Better Stack Monatswechsel-Speicher). Gesicherte Posten werden gezeigt, Summen ausgelassen.',
      over_limit:
        'Deine Eingaben überschreiten ein festes Tariflimit (z. B. > 5 Full-Nutzer bei New Relic Standard oder > 750M Events bei Honeycomb Pro). Wir zeigen das Limit statt still hochzustufen.',
      invalid:
        'Eingabe ist negativ, keine Zahl, außerhalb des Bereichs oder aus einer inkompatiblen Link-Version. Die letzten gültigen Zahlen bleiben bis zur Korrektur sichtbar.'
    },
    s1SelfHostedStrong: 'Warum es keine „$0 Self-Hosted“-Zeile gibt:',
    s1SelfHostedText:
      ' ClickHouse, OpenObserve oder SigNoz produktiv selbst zu betreiben ist nicht kostenlos. Ein fairer Vergleich muss Compute-Nodes, NVMe-Platten, Object Storage, Cross-AZ-Traffic, Upgrades und Bereitschaftszeit mitrechnen.',
    s2Title: '2. Was wir bei 9 Anbietern abdecken (und bewusst nicht raten)',
    s2Meta: 'Geprüft {verifiedAt}',
    s2TableAria: 'Anbieter-Umfang und Ausschlüsse',
    s2Cols: ['Anbieter', 'Wo gezeigt', 'Status', 'Modellierter Umfang', 'Ausgeschlossen oder ausgelassen'],
    coverageRows: {
      Datadog: {
        placement: 'Haupttabelle (30T Logs)',
        included: 'Standard Log Ingest ($0.10/GB) + 30T durchsuchbare Zeilen ($3.00/M Monatskontingent + $3.75/M Overage).',
        excluded: 'Hosts, Container, Custom Metrics, APM-Traces, Flex Logs, 3/7/15-Tage-Retention, individuelle Rabatte.'
      },
      OpenObserve: {
        placement: 'Haupttabelle (30T Logs)',
        included: 'Cloud On-Demand Log-Ingest ($0.70/GB, 30T Retention) + Such-Scan ($0.01/GB). Ohne Scan-GB keine Summe.',
        excluded: '12-Monats-Vertrag ($0.50/GB im Untertitel vermerkt), Retention >30T (+$0.02/GB je 30T), Self-Hosted Enterprise.'
      },
      SigNoz: {
        placement: 'Haupttabelle (30T Logs)',
        included: 'Cloud Teams Nur-Log-Konto: max($49.00, $0.40/GB) inkl. 30 Tagen Retention.',
        excluded: 'Aufteilung des $49-Minimums mit Metriken/Traces (Mehrkostenformel im Ausklappbereich), Enterprise-Verträge.'
      },
      'New Relic': {
        placement: 'Seat-Limit-Rechner (nur Seats)',
        included: 'Standard-Limit von 5 Full-Seats ($406), 6-Seat-Pro-Preise ($2,094 / $2,345.28 / $2,512.80) und 5 Full + 1 Core ($455).',
        excluded: 'Daten-Ingest ($0.40 Original / $0.60 Data Plus über 100 GB frei), EU-Zuschlag, längere Retention, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Scrape-Faktor-Rechner (Metriken)',
        included: 'Formel max(P95 active, P95 DPM / 1) − 10k Freikontingent zum Einstiegssatz $6.50/1k.',
        excluded: 'Staffelrabatte, $19 Pro-Grundgebühr, Nutzerplätze, Grafana Logs Ingest/Query, Traces.'
      },
      'Better Stack': {
        placement: 'Regionale Tabelle (nur Ingest)',
        included: 'On-Demand Log-Ingest nach 3 GB frei: US ($0.15/GB), EU ($0.10/GB), Singapur ($0.35/GB).',
        excluded: '30T-Speicher und 30T-Summe bleiben leer bis Monatswechsel- und Anlaufregeln belegt sind.'
      },
      Honeycomb: {
        placement: 'Nicht in Dollar beziffert',
        included: 'Nur Kontingent-Hinweis: Free max. 20M/Mon.; Pro $150 (50M) bis 750M/Mon. mit Drosselungsrisiko nach 2 Monaten.',
        excluded: 'Keine Dollar-Schätzung. Zwischenstufen sind nicht öffentlich; lineare $3/M-Hochrechnung wird abgelehnt.'
      },
      Axiom: {
        placement: 'Nicht in Haupttabelle',
        included: 'Veröffentlichte Cloud-Sätze ($25 Basis, 1.000 GB Ingest, 100 GB-hours Query-Compute, gestufter Speicher) dokumentiert.',
        excluded: 'Ausgeschlossen, weil Query-Compute in GB-Stunden abgerechnet wird und nicht aus Scan-GB ableitbar ist.'
      },
      'ClickHouse Observability': {
        placement: 'Zurückgestellt (noch Beta)',
        included: 'Managed Scale listet $0.20/GB unkomprimierte Logs mit befristetem 50-%-Beta-Rabatt.',
        excluded: 'Wartet auf finale GA-Listenpreise und Standard-Suchkontingente.'
      }
    },
    s3Title: '3. Änderungsprotokoll der Listenpreise',
    s3Meta: 'Wann sich Preise änderten vs. wann wir sie geprüft haben',
    s3TableAria: 'Änderungsprotokoll der Listenpreise',
    s3Cols: ['Revision', 'Entdeckt', 'Geprüft', 'Gültig ab', 'Seite aktualisiert', 'Änderung'],
    notStated: 'Nicht angegeben',
    revSummaries: {
      '2026-12-23.v1':
        'Erstprüfung der öffentlichen Listenpreise für drei 30-Tage-Log-Tarife, New Relic Seats, Grafana Scrape-Metriken, Better Stack Regional-Ingest und drei Ausschluss-/Beta-Hinweise.'
    },
    s4Title: '4. Offizielle Anbieter-Preisquellen',
    s4Meta: '{count} geprüfte öffentliche URLs',
    s4TableAria: 'Offizielle Anbieter-Preisquellen',
    s4Cols: ['Ref-ID', 'Anbieter', 'Offizielle Seite & Abschnitt', 'Geprüft', 'Prüfnotizen'],
    s5Title: '5. Unabhängigkeit & Korrekturen melden',
    s5Meta: 'Keine Affiliate-Links · Rechnung getrennt von Sponsoring',
    s5IndepStrong: 'Redaktionelle & rechnerische Unabhängigkeit:',
    s5IndepBefore:
      ' Kein Anbieter kann für Aufnahme, Reihenfolge oder wohlwollende Annahmen zahlen. Zeilen bleiben streng alphabetisch. Sollte es je einen Sponsor-Platz geben, steht er außerhalb der Tabellen, klar als ',
    s5PaidAd: 'Bezahlte Anzeige',
    s5IndepAfter: ' markiert, nie in Markdown-Exporten und ohne Tracking-Skripte.',
    s5IntakeStrong: 'Veralteten Preis oder Rechenfehler entdeckt?',
    s5IntakeText:
      ' Sende die offizielle Preis-URL, Region, Tarifstufe, Prüfdatum und ein kleines anonymisiertes Rechenbeispiel (niemals echte Rechnungen, API-Keys oder Kundendaten) an {email}.',
    s6Title: '6. Offline-CLI & Lokaler MCP-Server',
    s6Meta: 'Node >= 18 · Null Abhängigkeiten · 100 % offline über stdio',
    s6Intro:
      'Führe exakt dieselbe BigInt-Rechenengine und pricing-schemas.json im Terminal aus oder binde sie als lokalen MCP-Server an kompatible Coding-Agenten an — ohne Netzwerkzugriff und ohne Telemetrie.',
    s6CliLabel: 'CLI-Schnellstart (JSON, Markdown oder Text):',
    s6McpLabel: 'Lokaler Stdio-MCP-Server (4 schreibgeschützte Tools + Schema-Ressource):',
    s6McpNote:
      'Stellt audit_log_overage, drill_new_relic_seat_cliff, drill_grafana_metrics_dpm, get_pricing_schemas sowie overageindex://pricing-schemas/v1 über zeilengetrenntes stdio bereit.'
  },
  footer: {
    scopeLabel: 'Rahmen & Offline-Prüfung:',
    offlineScope:
      'Fester 30-Tage-Zeitraum (720h) · US-Listenpreise · 100 % durchsuchbare Logs · Kostenloser Rechner ($0), offline nachrechenbar mit {cli}.',
    disclosureLabel: 'Hinweis:',
    legalDisclaimer:
      'Unabhängige Schätzung; keine Verbindung zu oder Empfehlung durch gelistete Anbieter. Berechnet aus öffentlichen Listenpreisen für die angegebene Region, Vertragsbasis, Menge und das Prüfdatum ausschließlich für die aufgeführten Positionen. Ohne Sonderrabatte, Gutschriften, Steuern, Migrationsaufwand und ungelistete Dienste. Abweichungen bei Messung und Rundung möglich; maßgeblich sind offizielle Angebote und Rechnungen.',
    charterLabel: 'Unabhängigkeit:',
    charterText:
      'OverageIndex ist ein unabhängiger Listenpreis-Rechner. Keine Affiliate-Links, keine Analytics-Skripte, keine externen Schriftarten und keine bezahlten Rankings. Korrekturen (nur offizielle URLs & anonymisierte Zahlen): {email}.',
    linkSimulator: 'Rechner',
    linkMethodology: 'Rechenweg & Preis-Log'
  },
  notFound: {
    kicker: 'HTTP 404 · Nicht gefunden',
    h1: '404 — Seite nicht gefunden',
    body: 'Diese URL existiert auf OverageIndex nicht. Kehre zum Cloud-Log-Rechner zurück oder lies den Rechenweg.',
    btnSimulator: 'Rechner öffnen',
    btnMethodology: 'Rechenweg ansehen'
  },
  markdown: {
    title: '# OverageIndex — 30-Tage-Cloud-Log-Kostenübersicht',
    invalidMsg: '# OverageIndex Kostenübersicht\n\nSzenario ist ungültig und kann nicht exportiert werden.',
    statusLabel: 'Stand',
    statusValue: 'Beispielszenario · Offizielle Listenpreise · Geprüft {verifiedAt}',
    revisionLabel: 'Preisstand',
    engineLabel: 'Engine v{engine}',
    scopeLabel: 'Rahmen',
    scopeValue: '{days}-Tage-Zeitraum ({hours}h) · {region} · {channel} · {retention}T Retention · {indexPct}% durchsuchbar · {currency}',
    baselineLabel: 'Normalmonat-Eingaben',
    baselineValue:
      'Log-Volumen = `{gb} GB`, Durchsuchbare Zeilen = `{events}M`, Fixes Datadog-Kontingent = `{commit}M`, OpenObserve Such-Scan = `{q}`',
    incidentLabel: 'Spike-Szenario',
    incidentValue:
      '{mode} → Volumen = `{gb} GB` (+{extraGb} GB), Zeilen = `{events}M` (+{extraEvents}M), Fixes Kontingent = `{commit}M` (unverändert), Such-Scan = `{q}`',
    unknownRefused: 'Unklar (Summe ausgelassen)',
    modeBaseline: 'Normalmonat (kein Spike)',
    modeSync: '{hours}h {factor}x Spike (Zeilenzahl & GB wachsen zusammen)',
    modePayload: '{hours}h {factor}x Spike (nur Zeilengröße wächst, Zeilenzahl konstant)',
    mainHeading: '## 30-Tage-Log-Kostenvergleich (feste A–Z-Reihenfolge)',
    tableHeaders: ['Anbieter-Tarif', 'Normalmonat', 'Spike-Monat', 'Spike-Mehrkosten', 'Status', 'Formel (Spike-Monat)'],
    partialRefused: 'Teilweise / Ausgelassen',
    refused: 'Ausgelassen',
    exclusionsHeading: '## Ausschlüsse & Annahmen',
    exclusions: [
      'Nur offizielle Listenpreise; ohne Sonderrabatte, Credits, Steuern, Egress-Gebühren, Migrationsaufwand und ungelistete Signale (Hosts, Container, Metriken, APM).',
      'Gleiche abrechenbare Ingest-GB über alle Anbieter sind eine explizite Annahme; Kompression und Messpunkte variieren je Anbieter.',
      'Das Datadog-Monatskontingent bleibt bei Spikes fix und wird nie automatisch angepasst.',
      'Das SigNoz-Minimum von $49/Monat gilt für reine Log-Konten; bestehende Konten zahlen nur die Differenz.',
      'OpenObserve benötigt explizite Such-Scan-GB; ohne Angabe wird nur Ingest ausgewiesen und Summe/Delta ausgelassen.'
    ],
    sourcesHeading: '## Offizielle Preisquellen',
    verifiedWord: 'geprüft',
    disclaimerHeading: '## Hinweis',
    offlineLine: 'Offline-Nachrechnung: `node scripts/recompute.mjs` · Kanonische URL: {url}'
  }
};

export default de;
