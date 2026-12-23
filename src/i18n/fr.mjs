// French (fr) single-source dictionary for OverageIndex v2.0.
// Authentic French Cloud / SRE / FinOps terminology.

const fr = {
  meta: {
    code: 'fr',
    slug: 'fr',
    htmlLang: 'fr',
    hreflang: 'fr',
    nativeName: 'Français',
    shortLabel: 'FR',
    homePath: '/fr/',
    methodologyPath: '/fr/methodology/',
    title: 'OverageIndex — Simulateur de facture logs 30j et pics d’incident',
    methodologyTitle: 'Méthodologie, périmètre et journal de révision — OverageIndex',
    methodologyDescription:
      'Règles déterministes en virgule fixe, tableau de périmètre pour huit fournisseurs, journal des tarifs publics et charte d’indépendance d’OverageIndex.',
    notFoundTitle: '404 — Page introuvable — OverageIndex',
    h1: 'Simulateur de facture logs 30j et pics d’incident',
    tagline:
      'Comparateur déterministe de factures de logs à chaud sur 30 jours et pics d’incident basé sur les tarifs publics vérifiés, calcul exact et zéro télémétrie.'
  },
  nav: {
    primaryAria: 'Navigation principale',
    simulator: 'Simulateur',
    methodology: 'Méthode',
    langAria: 'Choisir la langue',
    edition: 'Exemple synthétique · Tarifs publics · Vérifié le {verifiedAt}',
    deckPrefix: 'Fixe 30j (720h) · Tarifs publics US · 100 % indexé · 0 $ · Recalcul CLI hors ligne (',
    deckSuffix: ')'
  },
  hero: {
    clause: {
      p1: 'Simuler une base de ',
      p2: ' GB/mois ingérés et ',
      p3: ' M événements indexés, engagement Datadog ',
      locked: 'verrouillé',
      p4: ' à ',
      p5: ' M et scan de requêtes OpenObserve ',
      p6: ' GB ',
      p7: ', sous :'
    },
    gbAria: 'Volume d’ingestion de base en GB',
    eventsAria: 'Événements indexés en millions',
    commitAria: 'Engagement Datadog verrouillé en millions',
    queryAria: 'Volume scanné OpenObserve en GB',
    unknownPlaceholder: 'Inconnu',
    unknownBtn: 'Inconnu',
    presetsAria: 'Préréglages de pic d’incident',
    preset24Sync: '24h 5× · Événements 5×',
    preset24Payload: '24h 5× · Charge utile',
    preset72Sync: '72h 5× · Événements 5×',
    presetBase: 'Base (0)',
    scenariosAria: '12 scénarios de charge audités',
    resetBtn: 'Réinitialiser',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× Tempête de retries (Sync)',
      'json-bloat-24h-payload': '02 · 24h 5× Inflation JSON (Payload)',
      'weekend-loop-72h-sync': '03 · 72h 5× Boucle week-end (Sync)',
      'steady-baseline-300': '04 · Base stable (300 GB / 300M)',
      'early-team-80gb-floor': '05 · Petite équipe 80 GB (Plancher $49)',
      'signoz-floor-edge-122-5': '06 · Seuil plancher SigNoz (122,5 GB)',
      'ondemand-low-scan-3k': '07 · À la demande faible scan (Q=3k)',
      'exact-crossover-4-5k': '08 · Croisement exact (Q=4,5k, $255)',
      'heavy-dashboard-scan-6k': '09 · Scan tableaux intensif (Q=6k)',
      'oo-query-unknown-refused': '10 · Requête OO inconnue (Refusé)',
      'recommit-flip-30m-10kb': '11 · Bascule réengagement (30M / 10KB)',
      'high-volume-fleet-2400': '12 · Flotte haut volume (2 400 GB)'
    }
  },
  verdict: {
    kicker: 'Même pic +{extraGB} GB · Écart Datadog',
    syncLabel: 'Événements ×5',
    payloadLabel: 'Charge utile seule',
    overageNote: '+{amount} dépassement',
    zeroOverageNote: '$0.00 dépassement',
    svgAria: 'Comparaison proportionnelle de l’écart Datadog événements 5x contre charge utile seule'
  },
  ledger: {
    sectionAria: 'Grand livre de rapprochement logs à chaud 30 jours',
    heading: 'Annexe A · Comparatif logs à chaud 30j 100 % indexés (ordre alphabétique fixe)',
    tableAria: 'Annexe A grand livre logs à chaud 30 jours',
    colVendor: 'Fournisseur et base tarifaire publique',
    colBase: 'Base (30j)',
    colInc: 'Incident (30j)',
    colDelta: 'Écart (30j) et part dépassement',
    scopeReadout: '{gb} GB · {events}M évts · rév {rev}{stale}',
    staleTag: ' · OBSOLÈTE',
    formulaToggle: '▸ Formule et sources vérifiées',
    totalLabel: 'Total',
    verifiedPrefix: 'Vérifié',
    totalRefused: 'Total refusé',
    refusedQUnknown: 'Refusé (Q inconnu)',
    ingestPrefix: 'Ingestion {amount}',
    ingestDeltaOnly: 'écart ingestion {amount} seul',
    floorActive: 'plancher $49 actif',
    unknownRefused: 'INCONNU (refusé)',
    captionOverage: '+{amount} dépassement index à la demande',
    captionDdIngestOnly: 'ingestion seule · $0.00 dépassement index',
    captionLinearIngest: 'ingestion linéaire · sans palier de surcoût',
    captionFloorAbsorbed: 'absorbé dans le plancher $49',
    captionNoSpike: 'aucun pic appliqué',
    planContractBasis: {
      'dd.logs.standard.monthly':
        'Engagement mensuel + dépassement à la demande (hypothèse explicite ; engagement verrouillé en cas de pic)',
      'oo.cloud.ondemand':
        'Tarif public à la demande ($0.70/GB ingestion + $0.01/GB scanné en requête ; contrat 12 mois $0.50/GB noté à part)',
      'signoz.teams.monthly.logsOnly':
        'Compte autonome logs seuls (minimum $49/mois sur le compte ; coût incrémental différent sur compte existant)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Ingestion de logs',
      'dd.logs.standard.monthly:index': 'Événements indexés (30j)',
      'oo.cloud.ondemand:ingest': 'Ingestion de logs (rétention 30j par défaut)',
      'oo.cloud.ondemand:query': 'Données scannées en requête',
      'signoz.teams.monthly.logsOnly:ingest': 'Ingestion de logs et rétention 30j'
    },
    avgBytesDerived: 'Moyenne dérivée : {base} o/évt{inc}',
    avgBytesArrow: ' → {inc} o/évt',
    avgBytesNA: 'Moyenne dérivée : N/A (0 événement indexé)',
    inMemoryNote: 'Calcul en mémoire · 0 requête sortante',
    shareBtn: 'Partager (#fragment)',
    copyMdBtn: 'Copier Markdown',
    copiedFeedback: 'Copié dans le presse-papiers.',
    manualCopyFeedback: 'Prêt dans l’aperçu (copie manuelle).',
    appliedHashFeedback: '#fragment appliqué à la barre d’adresse (local uniquement).',
    sharePanelTitle: 'Aperçu du fragment URL côté client :',
    sharePanelNoteBefore: 'Selon la RFC 3986, les navigateurs ne transmettent jamais les paramètres ',
    sharePanelNoteAfter:
      ' aux serveurs web, bien qu’ils puissent apparaître dans l’historique local, la synchronisation ou chez le destinataire. N’incluez ni secrets, ni noms de clients, ni remises privées.',
    shareRoundLabel: 'Arrondir aux entiers',
    shareDrillsLabel: 'Inclure exercices A/B et Better Stack',
    sharePreviewAria: 'Aperçu du lien de partage',
    copyShareBtn: 'Copier le lien',
    applyHashBtn: 'Appliquer #fragment à l’URL',
    mdPreviewLabel: 'Export Markdown de rapprochement (inclut sources, exclusions et mention légale) :'
  },
  drawers: {
    customSummary: '▸ Fenêtre de pic personnalisée et scan incident · Actif : {active} · Q incident = {q}',
    editLabel: 'Modifier',
    windowLabel: 'Fenêtre (0–720h)',
    factorLabel: 'Facteur (>=1×)',
    modeLabel: 'Mode',
    modeAria: 'Mode de pic',
    modeSync: 'Les événements augmentent en phase',
    modePayload: 'Charge utile seule (événements fixes)',
    modeBaseline: 'Base (sans pic)',
    modeSyncShort: 'Événements Sync',
    modePayloadShort: 'Charge utile',
    modeBaselineShort: 'Base',
    modeBaselineDesc: '0h (Base)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Requête OO incident (GB)',
    unknownText: 'Inconnu',
    recommitSummary:
      '▸ Seuil de bascule au réengagement du mois suivant (ne modifie pas C verrouillé) · Parité à {events}M évts ({bytes})',
    inspectLabel: 'Voir',
    recommitTableAria: 'Seuil de bascule au réengagement du mois suivant',
    colIndexedEvents: 'Événements indexés (G=300 GB)',
    colDdRecommit: 'Datadog réengagé (C=I)',
    colSzStandalone: 'SigNoz seul',
    colDdLocked: 'Datadog verrouillé C={commit}M',
    bPerEvt: '{bytes} o/évt',
    recommitNoteSSR:
      'À G = 300 GB, le point de bascule survient à 30M événements (10 000 o/évt, $120.00) uniquement en cas de réengagement le mois suivant. Sous engagement verrouillé à 300M, Datadog reste à $930.00. Formule incrémentale SigNoz pour compte existant : max($49, existant + ajout) − max($49, existant) ($40 + $20 logs = +$11.00).',
    recommitNoteRuntime:
      'À G = 300 GB, le point de bascule survient à 30M événements (10 000 o/évt, $120.00) uniquement en cas de réengagement le mois suivant. Avec C verrouillé à {commit}M, Datadog ne modifie pas le contrat en cours de pic. Formule incrémentale SigNoz : max($49, existant + ajout) − max($49, existant), ex. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Croisement par volume de requête scanné',
    heading: 'Annexe A.2 · Croisement scan requêtes (OpenObserve vs Datadog à la demande)',
    meta: 'Fixe G = 300 GB · I = 60M évts · C = 0M',
    plateTitle: 'Facture 30j ($) vs Volume scanné en requête (GB)',
    plateRight: 'Croisement : 4 500 GB ($255.00)',
    svgAria: 'Graphique de croisement OpenObserve vs Datadog à la demande à 4 500 GB et $255',
    svgDdLabel: 'Datadog à la demande $255.00',
    svgCrossLabel: 'Croisement : 4 500 GB',
    svgSlopeLabel: '+$15 / 1 500 GB',
    tableAria: 'Points de croisement du scan requêtes',
    colQueryScan: 'Scan requête (Q)',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO vs DD',
    colSzRef: 'Réf. SigNoz',
    loadAria: 'Charger le point de croisement',
    loadBtn: 'Charger Q = {q} GB',
    note: 'Échantillon : G = 300 GB, I = 60M événements, C = 0 (pur à la demande). Chaque +1 500 GB scannés augmente OpenObserve de +$15.00 ; seuls Datadog et OpenObserve se croisent à 4 500 GB ($255.00), SigNoz restant à $120.00.'
  },
  drills: {
    sectionAria: 'Exercices autonomes de seuils tarifaires',
    heading: 'Seuils tarifaires autonomes · Plafond sièges et amplification de collecte',
    meta: 'Exercices séparés par fournisseur (exclus des totaux logs Annexe A)',
    nr: {
      title: 'Exercice A · Seuil sièges New Relic (5 → 6)',
      shareBtn: 'Partager Ex. A',
      svgAria: 'Schéma du seuil de 5 à 6 sièges Full New Relic',
      svg5Std: '5 Std : $406',
      svg6Cap: '6e siège : Plafond Standard refusé (Max 5)',
      svgProDelta: 'Écart Pro : +$1,688 (+416%) min',
      svgStdFoot: 'Standard (sièges seuls)',
      svgProFoot: 'Pro : $2,094 Annuel · $2,345.28 Mensuel · $2,512.80 PAYG',
      presetsAria: 'Préréglages sièges New Relic',
      p5: '5 Std ($406)',
      p6Std: '6e Std (Seuil)',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Édition',
      editionAria: 'Édition New Relic',
      optStd: 'Standard (max 5 Full)',
      optPro: 'Édition Pro',
      fullLabel: 'Full :',
      coreLabel: 'Core ($49) :',
      decFullAria: 'Réduire les utilisateurs Full',
      incFullAria: 'Augmenter les utilisateurs Full',
      fullAria: 'Utilisateurs Full',
      decCoreAria: 'Réduire les utilisateurs Core',
      incCoreAria: 'Augmenter les utilisateurs Core',
      coreAria: 'Utilisateurs Core',
      perMo: '/ mois',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Édition Pro · {full} Full, {core} Core',
      overLimitStamp: 'PLAFOND DÉPASSÉ · STANDARD REFUSÉ',
      switchProBtn: 'Basculer manuellement sur Pro ({full} Full) →',
      overLimitMsg:
        'L’édition Standard est plafonnée à {max} utilisateurs Full et un compte ne peut pas panacher Standard et Pro. Passez explicitement en Pro ou réaffectez des sièges en Core ($49/siège, droits réduits).',
      altPrefix: 'Alternative : ',
      tryCoreBtn: 'Comparer 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. L’ajout d’un 6e utilisateur Full dépasse le plafond Standard (refusé sans passage silencieux) ; Pro explicite coûte $2,094.00 (Annuel équiv. mensuel) / $2,345.28 (Mensuel) / $2,512.80 (À la demande). Référence (droits réduits) : 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Référence (droits réduits) : 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Sièges seuls ; hors frais d’ingestion de données.',
      proTableAria: 'Options de facturation New Relic Pro',
      colCadence: 'Rythme de facturation Pro',
      colMonthly: 'Total mensuel',
      colDeltaVs5: 'Écart vs 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Annuel d’avance (équiv. mensuel)',
        monthlyBilling: 'Pro Facturation mensuelle',
        payAsYouGo: 'Pro À la demande (Pay-As-You-Go)'
      },
      perSeat: '/siège',
      proNotePrefix: 'Référence (droits réduits) : 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Sources vérifiées (New Relic)',
      invalidStamp: 'ENTRÉE INVALIDE'
    },
    gf: {
      title: 'Exercice B · Intervalle scrape Grafana (60s → 15s)',
      shareBtn: 'Partager Ex. B',
      svgAria: 'Jauge des séries facturables DPM Grafana Cloud',
      svgIncluded: '10k incluses',
      svgBillable: '{n} fact.',
      svgPreview15s: 'Aperçu 15s : 32k → $143/mois',
      svgExcess: '+{excess} excédent → {cost}/mois',
      svgWithinFree: 'Dans le forfait 10k (15s → 32k / $143)',
      svgSeriesAxis: '50k séries',
      presetsAria: 'Préréglages d’intervalle Grafana',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Séries actives P95',
      intervalLabel: 'Scrape (s)',
      lblDpm: 'DPM total',
      lblBillable: 'Séries facturables',
      lblExcess: 'Excédent (>10k)',
      lblCost: 'Surcoût 1er palier',
      formulaNoteSSR:
        'Formule : {formula} × $6.50/1k = {cost}. À 15s : {bill15} facturables ({exc15} excédent) → {cost15}/mois indicatif 1er palier. Hors frais Pro $19.00 et remises sur volume.',
      formulaNoteRuntime:
        'Formule : {formula} × $6.50/1k = {cost}. Revenir à 60s supprime immédiatement l’excédent. Hors frais Pro ${fee} et remises sur volume.',
      sourcesToggle: '▸ Sources vérifiées (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Tableau régional d’ingestion Better Stack',
    heading: 'Annexe B · Référence régionale d’ingestion Better Stack Telemetry',
    meta: '{ingested} GB ingérés − {free} GB / {days}j offerts = {billable} GB facturables · Rétention et total 30j non vérifiés',
    inputLabel: 'Échantillon mensuel d’ingestion (GB)',
    inputHint: 'Franchise de 3 GB déduite (303 → 300 GB facturables)',
    tableAria: 'Référence régionale d’ingestion Better Stack Telemetry',
    colRegion: 'Région',
    colIngestRate: 'Tarif ingestion',
    colBillable: 'GB factur.',
    colIngestFee: 'Frais ingestion',
    colRetentionList: 'Liste rétention',
    colRetentionFee: 'Rétention 30j',
    colTotal30d: 'Total 30j',
    gbMoUnit: '/ GB-mois',
    unverifiedRefused: 'Non vérifié (total refusé)',
    unverifiedNote:
      'Les frais de rétention et le total sur 30 jours sont marqués Non vérifiés et refusés : la documentation publique ne fournit pas de preuve sur facture du report mensuel, de la montée initiale ou du prorata.',
    sourcesToggle: '▸ Sources vérifiées (Better Stack)',
    regions: {
      US: 'États-Unis',
      EU: 'Europe',
      SG: 'Singapour'
    }
  },
  statusLabels: {
    reproducible: '● Tarif vérifié',
    conditional: '◐ Contrat supposé',
    partial_only: '○ Partiel · Refusé',
    over_limit: '▲ Plafond dépassé',
    invalid: '▲ Entrée invalide'
  },
  errors: {
    bannerPrefix: 'Erreur de validation / relecture :',
    staleStamp: 'Obsolète · Dernier état valide conservé',
    replayFailedPrefix: 'Échec de relecture du fragment : ',
    unsupportedVersion: 'Version de moteur non prise en charge "{got}" (attendue v={expected}). Relecture refusée.',
    unavailableRevision: 'Révision tarifaire indisponible "{got}" (chargée "{expected}"). Substitution silencieuse refusée.',
    disallowedParam: 'Paramètre de fragment interdit : "{key}"',
    duplicateParam: 'Paramètre de fragment en double : "{key}"',
    malformedSegment: 'Segment de fragment mal formé : "{seg}"',
    invalidEncoding: 'Encodage pourcentage invalide dans le fragment URL',
    duplicateIncQuery: 'Paramètre de requête incident en double : "iq" et "incQ" présents ensemble',
    commitRequired: 'committedM : requis (indiquez explicitement 0 pour le pur à la demande)',
    fieldRequiredInt: '{field} : entier requis',
    fieldNonNegInt: '{field} : entier non négatif requis',
    fieldOutOfRange: '{field} : entier hors limites',
    fieldRequired: '{field} : champ requis',
    windowExceeds: 'spikeWindowHours : ne peut pas dépasser {max} heures sur 30 jours',
    factorMin: 'spikeFactor : doit être >= 1',
    scrapePositive: 'scrapeIntervalSec : doit être > 0',
    fieldNegative: '{field} : valeur négative interdite',
    fieldInvalid: '{field} : {detail}'
  },
  faq: {
    sectionAria: 'Périmètre d’audit et questions fréquentes',
    heading: 'Périmètre d’audit et questions fréquentes',
    meta: 'Identique mot pour mot au JSON-LD FAQPage',
    items: [
      {
        name: 'Que calcule OverageIndex et combien coûte son utilisation ?',
        answer:
          'OverageIndex est un calculateur statique web et CLI gratuit ($0) comparant les factures de logs à chaud 100 % indexés sur 30 jours entre Datadog Standard Logs ($0.10/GB ingestion, $3.00/M engagement mensuel, $3.75/M à la demande), OpenObserve Cloud On-Demand ($0.70/GB ingestion, $0.01/GB scanné en requête) et SigNoz Cloud Teams ($0.40/GB avec minimum mensuel de $49.00), plus des exercices dédiés pour New Relic et Grafana Cloud ainsi que la table régionale Better Stack.'
      },
      {
        name: 'Pourquoi l’engagement Datadog reste-t-il verrouillé durant un pic d’incident ?',
        answer:
          'Les engagements mensuels Datadog sont facturés intégralement même en cas de sous-utilisation, et un pic de trafic ne réécrit pas automatiquement un contrat actif. Verrouiller l’engagement isole le dépassement d’indexation à la demande ($3.75/M) de la seule hausse de charge utile. La simulation de réengagement du mois suivant figure dans un volet repliable distinct.'
      },
      {
        name: 'Pourquoi OpenObserve refuse-t-il d’afficher un total quand le scan requêtes est inconnu ?',
        answer:
          'OpenObserve Cloud facture $0.01 par GB scanné en requête en plus des $0.70/GB d’ingestion à la demande. Assimiler un volume inconnu à zéro masquerait des écarts majeurs, tels que les croisements à $240, $255 et $270 pour 3 000, 4 500 et 6 000 GB. Lorsque Q est omis, OverageIndex affiche l’ingestion seule et refuse le total et l’écart.'
      },
      {
        name: 'Pourquoi la rétention et les totaux 30j de Better Stack sont-ils marqués Non vérifiés ?',
        answer:
          'La documentation publique et l’API tarifaire Better Stack confirment les tarifs régionaux d’ingestion à l’usage ($0.15/GB US, $0.10/GB EU, $0.35/GB SG après 3 GB offerts), mais ne documentent pas avec preuve sur facture le report de stock intermensuel ni la montée du premier mois. Plutôt que de supposer, rétention et totaux 30 jours sont explicitement refusés jusqu’à vérification.'
      },
      {
        name: 'OverageIndex envoie-t-il mes volumes ou données d’usage à un serveur ?',
        answer:
          'Non. Tous les calculs s’exécutent en mémoire dans le navigateur, sans analytique tierce, sans polices externes et avec une Content-Security-Policy bloquant toute requête fetch ou XHR sortante. Lorsque vous partagez explicitement un scénario, les paramètres sont encodés dans un fragment hash URL côté client (#v=1&rev=...) que les navigateurs ne transmettent pas aux serveurs web, bien qu’il puisse rester dans l’historique local ou chez le destinataire.'
      },
      {
        name: 'Comment vérifier les calculs hors ligne ou signaler une correction tarifaire ?',
        answer:
          'Vous pouvez reproduire chaque calcul au centime près hors ligne à l’aide du fichier pricing-schemas.json publié et de node scripts/recompute.mjs. Pour signaler une mise à jour de tarif public ou une erreur de méthode avec liens officiels et valeurs anonymisées (aucune facture brute ni identifiant de compte), écrivez à audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Méthodologie, périmètre et journal de révision',
    heroDesc:
      'Règles déterministes en virgule fixe, tableau de périmètre pour huit fournisseurs, journal des tarifs publics et charte d’indépendance.',
    tocAria: 'Sections de méthodologie',
    tocTitle: 'Sur cette feuille',
    toc: ['1. Base de calcul', '2. Périmètre', '3. Révisions', '4. Sources officielles', '5. Indépendance'],
    s1Title: '1. Base déterministe et légende des statuts de vérification',
    s1Meta: 'Moteur v{engine} · rév {rev}',
    s1ProseBefore:
      'Tous les calculs s’effectuent en arithmétique rationnelle exacte BigInt, sans arrondi intermédiaire ni dérive flottante. L’arrondi au centime (Half-Up) n’intervient qu’au formatage monétaire final. Seuls quatre opérateurs énumérés sont autorisés dans le moteur central : ',
    s1ProseAnd: ' et ',
    s1ProseEnd: '.',
    s1StatusAria: 'Légende des statuts de vérification',
    s1StatusDescs: {
      reproducible: 'Toutes les entrées requises sont explicites, dans le périmètre publié et vérifiées sur les grilles officielles.',
      conditional:
        'Formule déterministe sous une hypothèse contractuelle ou de premier palier explicitement déclarée (ex. engagement mensuel Datadog + dépassement ; 1er palier linéaire Grafana sans remise).',
      partial_only:
        'Une ou plusieurs entrées ou règles restent non vérifiées ou inconnues (ex. OpenObserve sans Q ; rétention/total 30j Better Stack). Les postes connus sont affichés ; totaux et écarts sont refusés.',
      over_limit:
        'La charge dépasse le plafond publié du plan (ex. New Relic Standard > 5 Full ; Honeycomb Pro > 750M). Refus sans bascule silencieuse.',
      invalid:
        'Valeur négative, non numérique, hors bornes, engagement manquant, version moteur inconnue ou révision absente. Le dernier grand livre valide est conservé et marqué Obsolète.'
    },
    s1SelfHostedStrong: 'Exclusion de l’auto-hébergement :',
    s1SelfHostedText:
      ' OverageIndex ne modélise pas de référence auto-hébergée à coût humain nul. Une comparaison équivalente doit intégrer nœuds de calcul, NVMe/SSD, stockage objet, transferts inter-AZ, exercices de sauvegarde et astreinte.',
    s2Title: '2. Tableau de périmètre des fournisseurs (8 fournisseurs + ClickHouse différé)',
    s2Meta: 'Vérifié le {verifiedAt}',
    s2TableAria: 'Tableau de périmètre des fournisseurs',
    s2Cols: ['Fournisseur', 'Placement', 'Statut', 'Périmètre inclus', 'Limites exclues / refusées'],
    coverageRows: {
      Datadog: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Ingestion Standard ($0.10/GB) + événements indexés 30j (engagement mensuel $3.00/M + dépassement à la demande $3.75/M).',
        excluded: 'Hôtes (HWMP/MHP), conteneurs, métriques custom, spans APM, Flex Logs, rétentions 3/7/15j, remises privées.'
      },
      OpenObserve: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Ingestion Cloud à la demande ($0.70/GB, rétention 30j) + volume scanné explicite ($0.01/GB). Refus du total si Q inconnu.',
        excluded: 'Contrat 12 mois ($0.50/GB noté à part), rétention >30j (+$0.02/GB par 30j), Enterprise auto-hébergé.'
      },
      SigNoz: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Compte Cloud Teams logs seuls : max($49.00, $0.40/GB) en rétention 30j.',
        excluded: 'Répartition du minimum partagé multi-signaux (formule incrémentale à part), métriques, traces, offres startup/enterprise.'
      },
      'New Relic': {
        placement: 'Exercice A (sièges seuls)',
        included: 'Plafond Standard 5 Full ($406), options Pro explicites ($2,094 / $2,345.28 / $2,512.80) et comparaison 5 Full + 1 Core ($455).',
        excluded: 'Ingestion de données ($0.40 Original / $0.60 Data Plus au-delà de 100 GB offerts), surcoût UE, rétention étendue, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Exercice B (DPM métriques)',
        included: 'Formule de séries actives max(P95 active, P95 DPM / included DPM) − 10k et tarif indicatif 1er palier ($6.50/1k).',
        excluded: 'Remises sur volume, frais plateforme Pro $19, sièges actifs, surcoûts Grafana Logs, traces.'
      },
      'Better Stack': {
        placement: 'Tableau régional (ingestion seule)',
        included: 'Ingestion à l’usage US ($0.15/GB), EU ($0.10/GB) et SG ($0.35/GB) après 3 GB offerts.',
        excluded: 'Rétention 30j et total 30j marqués Non vérifiés et refusés faute de preuve sur facture du report mensuel.'
      },
      Honeycomb: {
        placement: 'Exclu du comparatif USD',
        included: 'Mention de risque de quota seule : Free plafonné à 20M/mois ; Pro dès $150 (50M) jusqu’à 750M/mois (bridage après 2 mois).',
        excluded: 'Aucune estimation en dollars. Paliers Pro intermédiaires non publiés ; extrapolation linéaire à $3/M interdite.'
      },
      Axiom: {
        placement: 'Exclu du tableau principal',
        included: 'Structure Cloud documentée ($25 base, 1 000 GB ingérés, 100 GB-hours requête, stockage compressé par paliers).',
        excluded: 'Exclu car les requêtes sont facturées en GB-heures de calcul, impossibles à déduire des GB scannés ou ingérés.'
      },
      'ClickHouse Observability': {
        placement: 'Différé (Bêta)',
        included: 'Managed Scale affiche $0.20/GB non compressé avec remise bêta temporaire de 50 %.',
        excluded: 'Différé jusqu’à la publication des tarifs GA définitifs et des quotas de recherche standard.'
      }
    },
    s3Title: '3. Journal de révision des tarifs publics',
    s3Meta: 'Dates distinctes de découverte, vérification et entrée en vigueur',
    s3TableAria: 'Journal de révision des tarifs publics',
    s3Cols: ['Révision', 'Découvert', 'Vérifié', 'Vigueur fournisseur', 'Site mis à jour', 'Résumé'],
    notStated: 'Non précisée',
    revSummaries: {
      '2026-12-23.v1':
        'Collecte et vérification initiales des tarifs publics pour trois plans logs à chaud 30 jours, deux exercices autonomes, une référence régionale d’ingestion et trois notes de périmètre exclu/différé.'
    },
    s4Title: '4. Registre vérifié des sources officielles',
    s4Meta: '{count} URLs publiques enregistrées',
    s4TableAria: 'Registre vérifié des sources officielles',
    s4Cols: ['ID Réf', 'Fournisseur', 'Source officielle et section', 'Vérifié', 'Notes d’audit'],
    s5Title: '5. Charte d’indépendance et corrections ouvertes',
    s5Meta: 'Séparation stricte entre publicité et arithmétique',
    s5IndepStrong: 'Indépendance de calcul :',
    s5IndepBefore:
      ' L’inclusion des fournisseurs, l’ordre alphabétique, les formules, les statuts et les corrections sont strictement isolés des relations commerciales. Tout espace sponsorisé futur sera séparé physiquement des tableaux, libellé ',
    s5PaidAd: 'Publicité payante',
    s5IndepAfter: ', exclu des exports Markdown et dépourvu de pixels de suivi ou transfert de données.',
    s5IntakeStrong: 'Signaler une correction :',
    s5IntakeText:
      ' Vous avez repéré un changement de tarif public, un cas limite ou un écart de formule ? Envoyez l’URL officielle, la région, la base contractuelle, la date de vérification et des valeurs minimales anonymisées (jamais de facture brute, clé API ou identifiant client) à {email}.'
  },
  footer: {
    disclosureLabel: 'Mention légale :',
    legalDisclaimer:
      'Estimation indépendante ; sans affiliation ni approbation d’aucun fournisseur listé. Calculée à partir des tarifs publics pour la région, la base contractuelle, le volume et la date de vérification indiqués, pour les seuls postes listés. Exclut les remises privées, crédits, taxes, coûts de migration et services non listés. Le comptage et l’arrondi peuvent différer ; reportez-vous aux bons de commande et factures officiels.',
    charterLabel: 'Charte d’indépendance :',
    charterText:
      'OverageIndex fonctionne comme un audit indépendant des tarifs publics. Aucun lien affilié, aucun script de suivi, aucune police externe et aucun classement payant. Corrections (liens publics et chiffres anonymisés uniquement) : {email}.',
    linkSimulator: 'Simulateur',
    linkMethodology: 'Méthodologie et révisions'
  },
  notFound: {
    kicker: 'HTTP 404 · Introuvable · noindex',
    h1: '404 — Page introuvable',
    body: 'Le chemin demandé n’existe pas sur OverageIndex. Revenez au Simulateur de facture logs 30j ou consultez la Méthodologie et le journal de révision.',
    btnSimulator: 'Ouvrir le simulateur',
    btnMethodology: 'Méthodologie et révisions'
  },
  markdown: {
    title: '# OverageIndex — Feuille de rapprochement logs à chaud (30 jours)',
    invalidMsg: '# Feuille de rapprochement OverageIndex\n\nLe scénario est invalide et ne peut pas être exporté.',
    statusLabel: 'Statut',
    statusValue: 'Exemple synthétique · Tarifs publics · Vérifié le {verifiedAt}',
    revisionLabel: 'Révision du schéma',
    engineLabel: 'Moteur v{engine}',
    scopeLabel: 'Périmètre',
    scopeValue: 'Période {days}j ({hours}h) · {region} · {channel} · rétention {retention}j · {indexPct}% indexé · {currency}',
    baselineLabel: 'Entrées de base',
    baselineValue:
      'Ingestion = `{gb} GB`, Événements indexés = `{events}M`, Engagement Datadog verrouillé = `{commit}M`, Scan OpenObserve = `{q}`',
    incidentLabel: 'Scénario d’incident',
    incidentValue:
      '{mode} → Ingestion = `{gb} GB` (+{extraGb} GB), Événements indexés = `{events}M` (+{extraEvents}M), Engagement verrouillé = `{commit}M` (inchangé), Scan = `{q}`',
    unknownRefused: 'Inconnu (refusé)',
    modeBaseline: 'Base (sans pic d’incident)',
    modeSync: 'Pic {hours}h {factor}x (événements en phase)',
    modePayload: 'Pic {hours}h {factor}x (charge utile seule, nombre d’événements fixe)',
    mainHeading: '## Comparatif principal logs à chaud 30 jours (ordre alphabétique fixe)',
    tableHeaders: ['Offre fournisseur', 'Base (30j)', 'Mois incident (30j)', 'Écart incident', 'Statut', 'Formule (incident)'],
    partialRefused: 'Partiel / Refusé',
    refused: 'Refusé',
    exclusionsHeading: '## Exclusions et hypothèses',
    exclusions: [
      'Tarifs publics catalogue uniquement ; exclut remises privées entreprise, crédits engagés, taxes, frais de sortie (egress), migration et signaux non listés (hôtes, conteneurs, métriques, traces APM).',
      'L’égalité des GB facturables ingérés entre fournisseurs est une hypothèse explicite ; compression et points de mesure diffèrent.',
      'L’engagement mensuel Datadog reste verrouillé lors des pics et n’est jamais renégocié automatiquement.',
      'Le plancher de $49/mois SigNoz s’applique aux comptes autonomes logs seuls ; les comptes multi-signaux existants paient le coût incrémental.',
      'OpenObserve exige un volume scanné explicite ; lorsqu’il est inconnu, seule l’ingestion est affichée et totaux/écarts sont refusés.'
    ],
    sourcesHeading: '## Sources publiques officielles',
    verifiedWord: 'vérifié le',
    disclaimerHeading: '## Mention légale',
    offlineLine: 'Recalcul hors ligne : `node scripts/recompute.mjs` · URL canonique : {url}'
  }
};

export default fr;
