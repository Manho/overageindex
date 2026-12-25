// French (fr) single-source dictionary for OverageIndex v2.0.
// Natural French engineer voice: zero bureaucratic Annexe/Exercice labels, concise <select> options (zero clipping), 100% rate-card precision.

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
    title: 'OverageIndex — Calculateur de facture logs cloud et pics',
    methodologyTitle: 'Méthode de calcul, périmètre et suivi des tarifs — OverageIndex',
    methodologyDescription:
      'Calcul exact en virgule fixe, périmètre sur neuf fournisseurs d’observabilité, suivi des tarifs publics et charte d’indépendance.',
    notFoundTitle: '404 — Page introuvable — OverageIndex',
    h1: 'Calculateur de facture logs cloud et pics',
    tagline:
      'Estimez ce qu’une tempête de retries de 24h ou un bug JSON gonflé ajoute à votre facture de logs 30 jours sur Datadog, OpenObserve et SigNoz — à partir des tarifs publics vérifiés, sans envoi de données.'
  },
  nav: {
    primaryAria: 'Navigation principale',
    simulator: 'Calculateur',
    methodology: 'Calcul et sources',
    langAria: 'Choisir la langue',
    edition: 'Scénario d’exemple · Tarifs publics officiels · Vérifié le {verifiedAt}',
    deck: 'Estimez ce qu’un déploiement raté ou une tempête de retries ajoute à une facture de logs consultables 30 jours sur Datadog, OpenObserve et SigNoz.'
  },
  film: {
    triggerLabel: 'Voir la démo (33 s)',
    triggerNote: 'MP4 même origine · chargé au clic uniquement',
    dialogTitle: 'Aperçu en 33 secondes du pic de facturation',
    dialogMeta: 'Scénario 01 · écart de 38,5× · chargé localement, zéro télémétrie',
    closeLabel: 'Fermer',
    closeAria: 'Fermer la fenêtre de la vidéo de démonstration',
    videoAria: 'Vidéo de démonstration OverageIndex de 33 secondes',
    noSupport: 'Votre navigateur ne prend pas en charge la lecture MP4 intégrée.'
  },
  hero: {
    inputs: {
      gbLabel: 'Volume mensuel normal de logs',
      gbUnit: 'GB/mois',
      gbHint: 'Données de logs envoyées par vos services sur un mois calme de 30 jours',
      eventsLabel: 'Lignes consultables par mois',
      eventsUnit: 'M lignes',
      eventsHint: 'Lignes gardées indexées 30 jours (~1 Ko/ligne → 300 GB ≈ 300M)',
      commitLabel: 'Forfait mensuel Datadog engagé',
      commitUnit: 'M bloqué',
      commitHint: 'Quota prépayé au mois ; un pic en cours de mois ne modifie pas votre contrat',
      queryLabel: 'Données scannées en recherche (OpenObserve)',
      queryUnit: 'GB/mois',
      queryHint: 'Volume lu par vos tableaux et recherches (cliquez Inconnu si besoin)'
    },
    gbAria: 'Volume mensuel normal de logs en GB',
    eventsAria: 'Lignes consultables par mois en millions',
    commitAria: 'Forfait mensuel Datadog verrouillé en millions',
    queryAria: 'Volume scanné mensuel OpenObserve en GB',
    unknownPlaceholder: 'Inconnu',
    unknownBtn: 'Inconnu',
    presetsAria: 'Scénarios rapides de pic',
    preset24Sync: '24h · 5× plus de lignes',
    preset24Payload: '24h · Lignes 5× + lourdes',
    preset72Sync: '72h · 5× Week-end',
    presetBase: 'Mois normal',
    scenariosAria: '12 scénarios réels prédéfinis',
    scenarioCustom: 'Paramètres personnalisés — choisir',
    resetBtn: 'Réinitialiser',
    scenarios: {
      'retry-storm-24h-sync': '01 · Tempête retries : 24h, 5× + lignes',
      'json-bloat-24h-payload': '02 · Bug JSON : 24h, lignes 5× + lourdes',
      'weekend-loop-72h-sync': '03 · Boucle week-end : 72h, 5× + lignes',
      'steady-baseline-300': '04 · Mois calme : 300 GB / 300M lignes',
      'early-team-80gb-floor': '05 · Petite équipe 80 GB (min. $49)',
      'signoz-floor-edge-122-5': '06 · Seuil minimum SigNoz (122,5 GB)',
      'ondemand-low-scan-3k': '07 · Sans forfait · Scan léger (3 000 GB)',
      'exact-crossover-4-5k': '08 · Égalité scan : OO = DD (4 500 GB)',
      'heavy-dashboard-scan-6k': '09 · Tableaux très actifs (6 000 GB)',
      'oo-query-unknown-refused': '10 · Scan inconnu (total OO omis)',
      'recommit-flip-30m-10kb': '11 · Gros logs 10 Ko (30M · mois suiv.)',
      'high-volume-fleet-2400': '12 · Grande flotte (2 400 GB / 2 000M)'
    }
  },
  verdict: {
    kicker: 'Même pic +{extraGB} GB · L’écart sur le surcoût Datadog est de',
    syncLabel: '5× plus de lignes (Retries)',
    payloadLabel: 'Lignes 5× + lourdes (JSON)',
    overageNote: 'dont +{amount} de dépassement lignes',
    zeroOverageNote: '$0.00 de dépassement lignes',
    plainExplain:
      'SigNoz ($0.40/GB) et OpenObserve ($0.70/GB) facturent au gigaoctet : +40 GB coûtent toujours +$16 ou +$28. Datadog facture $0.10/GB d’ingestion plus $3.75 par million de lignes au-delà du forfait mensuel (+25 % vs $3.00/M prépayé) — 40M lignes en trop ajoutent donc +$150 de surcoût en plus des +$4 d’ingestion.',
    svgAria: 'Comparaison en barres du surcoût Datadog avec 5x plus de lignes contre lignes 5x plus lourdes'
  },
  glossary: {
    summary: 'Nouveau dans la facturation des logs cloud ? 4 notions en 30 secondes',
    toggleLabel: 'Lire',
    closeLabel: 'Masquer',
    items: [
      {
        term: '1. Volume de logs (GB) vs lignes consultables (M)',
        body: 'Les fournisseurs facturent soit au volume total envoyé (GB, comme le poids d’un colis), soit au million de lignes indexées consultables (« indexed events »). Beaucoup de lignes courtes pèsent peu en GB mais coûtent vite cher au million.'
      },
      {
        term: '2. Forfait mensuel (Commit) et tarif de dépassement',
        body: 'Sur Datadog Standard Logs (30 jours), les équipes réservent un quota mensuel à $3.00/M payé même s’il reste inutilisé. Lorsqu’un incident dépasse ce quota, chaque million de lignes en plus coûte $3.75/M.'
      },
      {
        term: '3. Plus de lignes vs lignes plus lourdes',
        body: 'Une boucle de retries écrit 5× plus d’entrées et explose le quota de lignes. Logger par erreur un gros bloc JSON rend chaque ligne 5× plus lourde en octets sans ajouter de lignes — $0 de dépassement par ligne.'
      },
      {
        term: '4. Scan de recherche (Query GB) et minimum mensuel',
        body: 'OpenObserve facture peu à l’ingestion ($0.70/GB à la demande), mais ajoute $0.01 par GB lu par vos tableaux et recherches. SigNoz facture $0.40/GB sans frais de ligne ni de requête, avec un minimum de $49/mois.'
      }
    ]
  },
  ledger: {
    sectionAria: 'Comparatif mensuel des logs 30 jours',
    heading: 'Comparatif mensuel des logs 30 jours (Datadog · OpenObserve · SigNoz)',
    tableAria: 'Tableau comparatif mensuel des factures de logs 30 jours',
    colVendor: 'Fournisseur et mode de calcul',
    colBase: 'Mois normal',
    colInc: 'Mois avec pic',
    colDelta: 'Surcoût lié au pic',
    scopeReadout: 'Mois pic : {gb} GB · {events}M lignes · tarifs {rev}{stale} · ordre A–Z',
    staleTag: ' · SAISIE À VÉRIFIER',
    formulaToggle: '▸ Formule exacte et liens tarifaires officiels',
    totalLabel: 'Total',
    verifiedPrefix: 'Vérifié',
    totalRefused: 'Total omis',
    refusedQUnknown: 'GB scannés requis',
    ingestPrefix: 'Ingestion seule : {amount}',
    ingestDeltaOnly: 'écart ingestion {amount} seul',
    floorActive: 'minimum $49/mois appliqué',
    unknownRefused: 'Non renseigné (total omis)',
    captionOverage: 'dont +{amount} dépassement lignes ($3.75/M)',
    captionDdIngestOnly: 'ingestion GB seule · $0.00 dépassement lignes',
    captionLinearIngest: 'tarif fixe au GB · sans majoration',
    captionFloorAbsorbed: 'couvert dans le minimum $49/mois',
    captionNoSpike: 'mois normal (sans pic)',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '$0.10/GB ingestion + $3.00/M forfait mensuel + $3.75/M dépassement (forfait fixe durant les pics)',
      'oo.cloud.ondemand':
        'À la demande : $0.70/GB ingestion + $0.01/GB scanné en recherche ($0.50/GB sur contrat 12 mois)',
      'signoz.teams.monthly.logsOnly':
        'Fixe $0.40/GB avec rétention 30j (minimum $49/mois ; métriques et traces existantes partagent ce minimum)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Ingestion des logs ($0.10/GB)',
      'dd.logs.standard.monthly:index': 'Lignes consultables (30j)',
      'oo.cloud.ondemand:ingest': 'Ingestion des logs (rétention 30j)',
      'oo.cloud.ondemand:query': 'Données scannées en recherche',
      'signoz.teams.monthly.logsOnly:ingest': 'Ingestion et stockage 30j'
    },
    avgBytesDerived: 'Taille moy. : {base} o/ligne{inc}',
    avgBytesArrow: ' → {inc} o/ligne',
    avgBytesNA: 'Taille moy. : N/A (0 ligne)',
    inMemoryNote: 'Calculé dans votre navigateur · 0 requête réseau',
    shareBtn: 'Partager le lien',
    copyMdBtn: 'Copier en Markdown',
    copiedFeedback: 'Copié dans le presse-papiers.',
    manualCopyFeedback: 'Prêt ci-dessous (copie manuelle).',
    appliedHashFeedback: 'URL mise à jour (#fragment local uniquement).',
    sharePanelTitle: 'Aperçu du lien privé (#fragment) :',
    sharePanelNoteBefore: 'Les navigateurs n’envoient jamais ce qui suit ',
    sharePanelNoteAfter:
      ' à un serveur (RFC 3986), mais le lien reste visible dans votre historique et partout où vous le collez. N’y mettez ni nom d’entreprise ni remise privée.',
    shareRoundLabel: 'Arrondir aux entiers',
    shareDrillsLabel: 'Inclure New Relic, Grafana et Better Stack',
    sharePreviewAria: 'Aperçu du lien de partage',
    copyShareBtn: 'Copier le lien',
    applyHashBtn: 'Mettre #fragment dans l’URL',
    mdPreviewLabel: 'Détail des coûts en Markdown (formules, sources officielles et mention légale) :'
  },
  drawers: {
    customSummary: '▸ Durée, multiplicateur et scan de recherche du pic · Actif : {active} · Scan = {q}',
    editLabel: 'Ajuster',
    windowLabel: 'Heures de pic (0–720h)',
    factorLabel: 'Multiplicateur (>=1×)',
    modeLabel: 'Ce qui augmente lors du pic',
    modeAria: 'Ce qui augmente pendant le pic',
    modeSync: 'Nombre de lignes et GB augmentent ensemble',
    modePayload: 'Seule la taille par ligne augmente (nombre de lignes fixe)',
    modeBaseline: 'Sans pic (mois normal)',
    modeSyncShort: 'Plus de lignes',
    modePayloadShort: 'Lignes + lourdes',
    modeBaselineShort: 'Sans pic',
    modeBaselineDesc: '0h (Sans pic)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Scan OO mois avec pic (GB)',
    unknownText: 'Inconnu',
    recommitSummary:
      '▸ Et si vous ajustez votre forfait Datadog le mois suivant ? · Datadog égale SigNoz dès ~10 Ko/ligne ({events}M lignes / {bytes})',
    inspectLabel: 'Comparer',
    recommitTableAria: 'Tableau d’égalité si vous ajustez Datadog le mois suivant',
    colIndexedEvents: 'Lignes consultables (pour 300 GB)',
    colDdRecommit: 'Datadog ajusté mois suiv.',
    colSzStandalone: 'SigNoz logs seuls',
    colDdLocked: 'Datadog forfait fixe {commit}M',
    bPerEvt: '{bytes} o/ligne',
    recommitNoteSSR:
      'À 300 GB/mois, Datadog n’égale SigNoz ($120.00) que si vos logs font ~10 Ko en moyenne (30M lignes) ET que vous réajustez votre forfait le mois suivant. Avec un forfait fixe de 300M, Datadog reste à $930.00. Si votre compte SigNoz dépense déjà $40 en métriques/traces, $20 de logs n’ajoutent que +$11.00 au-dessus du minimum de $49.',
    recommitNoteRuntime:
      'À 300 GB/mois, Datadog n’égale SigNoz ($120.00) qu’avec des logs de ~10 Ko (30M lignes) ET un réajustement le mois suivant. Avec votre forfait fixe de {commit}M, un pic ne baisse jamais le coût engagé. Sur un compte SigNoz existant : max($49, existant + ajout) − max($49, existant), ex. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Seuil où les recherches rendent OpenObserve plus cher que Datadog',
    heading: 'Quand les recherches intensives rendent OpenObserve plus cher que Datadog',
    meta: 'Exemple : 300 GB/mois · 60M lignes · $0 forfait Datadog',
    intro:
      'OpenObserve coûte moins cher à l’ingestion ($0.70/GB), mais facture $0.01 par GB lu par vos tableaux et recherches. Pour 300 GB et 60M lignes sans forfait Datadog, OpenObserve dépasse Datadog ($255.00) au-delà de 4 500 GB scannés par mois — tandis que SigNoz ne facture pas les requêtes et reste à $120.00.',
    plateTitle: 'Facture 30 jours ($) selon le volume scanné par mois (GB)',
    plateRight: 'Égalité : 4 500 GB ($255.00)',
    svgAria: 'Graphique montrant OpenObserve dépassant Datadog à la demande au-delà de 4 500 GB et $255',
    svgDdLabel: 'Datadog sans forfait $255.00',
    svgCrossLabel: 'Égalité : 4 500 GB',
    svgSlopeLabel: '+$15 par 1 500 GB scannés',
    tableAria: 'Points de comparaison par volume scanné',
    colQueryScan: 'Scan mensuel',
    colOO: 'OpenObserve',
    colDd: 'Datadog (sans forfait)',
    colDiff: 'OO vs Datadog',
    colSzRef: 'SigNoz ($0 requête)',
    loadAria: 'Charger cet exemple de scan dans le calculateur principal',
    loadBtn: 'Tester {q} GB scannés',
    note: 'Chaque tranche de 1 500 GB scannés en plus ajoute +$15.00 chez OpenObserve. Cliquez sur un bouton ci-dessus pour charger ce scénario.'
  },
  drills: {
    sectionAria: 'Deux autres pièges fréquents de facturation observabilité',
    heading: 'Deux autres surprises fréquentes : plafond de sièges et scrape rapide',
    meta: 'Calculateurs séparés aux tarifs officiels (non ajoutés aux factures logs ci-dessus)',
    nr: {
      title: 'Saut tarifaire du 6e siège Full New Relic (5 → 6 sièges)',
      intro:
        'New Relic Standard limite les ingénieurs en accès complet à 5 sièges ($406/mois). Donner l’accès complet à une 6e personne oblige toute l’organisation à passer en Pro ($2,094+/mois) — sauf si ce 6e membre utilise un siège Core limité à $49 ($455/mois).',
      shareBtn: 'Partager New Relic',
      svgAria: 'Schéma montrant le saut New Relic de $406 pour 5 sièges Standard à $2,094+ en Pro pour 6',
      svg5Std: '5 Std : $406',
      svg6Cap: '6e siège Full bloqué sur Standard (max 5)',
      svgProDelta: 'Passage Pro forcé : +$1,688/mois (+416%) min',
      svgStdFoot: 'Standard (sièges seuls)',
      svgProFoot: '6 sièges Pro : $2,094 Annuel · $2,345.28 Mensuel · $2,512.80 PAYG',
      presetsAria: 'Tailles d’équipe New Relic',
      p5: '5 Std ($406)',
      p6Std: '6e siège (Plafond)',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Offre',
      editionAria: 'Niveau d’offre New Relic',
      optStd: 'Standard (max 5 Full)',
      optPro: 'Offre Pro',
      fullLabel: 'Full :',
      coreLabel: 'Core ($49) :',
      decFullAria: 'Retirer un utilisateur Full',
      incFullAria: 'Ajouter un utilisateur Full',
      fullAria: 'Utilisateurs Full',
      decCoreAria: 'Retirer un utilisateur Core',
      incCoreAria: 'Ajouter un utilisateur Core',
      coreAria: 'Utilisateurs Core',
      perMo: '/ mois',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Offre Pro · {full} Full, {core} Core',
      overLimitStamp: 'PLAFOND STANDARD : MAX 5 UTILISATEURS FULL',
      switchProBtn: 'Voir le coût en Pro ({full} Full) →',
      overLimitMsg:
        'New Relic Standard autorise au maximum {max} utilisateurs Full et interdit de mélanger sièges Standard et Pro sur un même compte. Vous devez passer tous les Full en Pro ou attribuer un siège Core limité à $49.',
      altPrefix: 'Alternative moins chère : ',
      tryCoreBtn: 'Tester 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. Un 6e utilisateur Full bloque au plafond de 5 sièges Standard (nous ne simulons jamais un passage silencieux) ; passer les 6 en Pro coûte de $2,094.00/mois (annuel) à $2,512.80/mois (à la demande). Option à droits réduits : 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Option à droits réduits : 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Sièges seuls (hors ingestion de données au-delà de 100 GB offerts).',
      proTableAria: 'Options de facturation New Relic Pro',
      colCadence: 'Option de paiement Pro',
      colMonthly: 'Facture mensuelle sièges',
      colDeltaVs5: 'Saut vs 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Annuel d’avance (équiv. mois)',
        monthlyBilling: 'Pro Facturation mensuelle',
        payAsYouGo: 'Pro À la demande (Pay-As-You-Go)'
      },
      perSeat: '/siège',
      proNotePrefix: 'Option à droits réduits : 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Liens tarifaires officiels (New Relic)',
      invalidStamp: 'VÉRIFIER SAISIE'
    },
    gf: {
      title: 'Piège du scrape à 15s sur Grafana Cloud (60s → 15s)',
      intro:
        'Grafana Cloud Pro inclut 10 000 séries gratuites en supposant une collecte Prometheus toutes les 60 secondes (1 point/min). Passer scrape_interval à 15s envoie 4× plus de points par minute — transformant 8 000 séries gratuites en 32 000 séries facturées (+$143/mois) sans aucune nouvelle métrique.',
      shareBtn: 'Partager Grafana',
      svgAria: 'Jauge montrant les séries Grafana Cloud dépassant 10k gratuites avec un scrape à 15s',
      svgIncluded: '10k Gratuites',
      svgBillable: '{n} fact.',
      svgPreview15s: 'À 15s : 32k fact. → +$143/mois',
      svgExcess: '+{excess} au-delà → {cost}/mois',
      svgWithinFree: 'Dans les 10k gratuites (15s facturerait 32k / +$143)',
      svgSeriesAxis: '50k séries',
      presetsAria: 'Intervalles de scrape Prometheus',
      p60: '60s · 1× ($0)',
      p30: '30s · 2× ($39)',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Séries actives de métriques (P95)',
      intervalLabel: 'Scrape toutes les (s)',
      lblDpm: 'Points / min (DPM)',
      lblBillable: 'Séries facturées',
      lblExcess: 'Au-delà de 10k',
      lblCost: 'Surcoût est.',
      formulaNoteSSR:
        'Calcul : {formula} × $6.50/1k = {cost}. Passer à 15s porte les séries facturées à {bill15} ({exc15} en dépassement) → {cost15}/mois au tarif initial. Hors frais Pro $19.00 et remises volume.',
      formulaNoteRuntime:
        'Calcul : {formula} × $6.50/1k = {cost}. Remettre scrape_interval à 60s ramène immédiatement ce surcoût à $0. Hors frais Pro ${fee} et remises.',
      sourcesToggle: '▸ Liens tarifaires officiels (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Tarifs régionaux d’ingestion de logs Better Stack',
    heading: 'Tarifs d’ingestion de logs Better Stack par région (ingestion seule)',
    meta: '{ingested} GB envoyés − {free} GB ({days}j) offerts = {billable} GB facturés · total 30j omis',
    intro:
      'Better Stack facture l’ingestion au GB selon la région ($0.10 Europe, $0.15 États-Unis, $0.35 Singapour après 3 GB offerts). Nous affichons uniquement l’ingestion vérifiée et laissons le stockage et total 30 jours vides car la doc publique ne précise pas le prorata intermensuel sur facture.',
    inputLabel: 'Volume mensuel de logs (GB)',
    inputHint: 'Premiers 3 GB offerts déduits automatiquement (303 → 300 GB)',
    tableAria: 'Tarifs régionaux d’ingestion Better Stack',
    colRegion: 'Région',
    colIngestRate: 'Tarif ingestion',
    colBillable: 'GB factur.',
    colIngestFee: 'Coût ingestion',
    colRetentionList: 'Tarif stockage',
    colRetentionFee: 'Stockage 30j',
    colTotal30d: 'Total 30j',
    gbMoUnit: '/ GB-mois',
    unverifiedRefused: 'Non totalisé (règle non vérifiée)',
    unverifiedNote:
      'Pourquoi stockage et total 30j restent vides : le site et l’API tarifaire de Better Stack confirment les tarifs d’ingestion au GB, mais ne publient pas les règles sur facture pour le premier mois ni le report entre mois. Mieux vaut laisser vide que deviner.',
    sourcesToggle: '▸ Liens tarifaires officiels (Better Stack)',
    regions: {
      US: 'États-Unis',
      EU: 'Europe',
      SG: 'Singapour'
    }
  },
  statusLabels: {
    reproducible: '● Tarifs publics officiels',
    conditional: '◐ Hypothèse d’offre standard',
    partial_only: '○ Partiel — saisie manquante',
    over_limit: '▲ Plafond de l’offre atteint',
    invalid: '▲ Vérifier la saisie'
  },
  errors: {
    bannerPrefix: 'Erreur de saisie ou de lien :',
    staleStamp: 'Derniers chiffres valides conservés',
    replayFailedPrefix: 'Impossible de charger le lien partagé : ',
    unsupportedVersion: 'Version de lien non prise en charge "{got}" (attendue v={expected}). Chargement arrêté.',
    unavailableRevision: 'La révision tarifaire "{got}" n’est pas chargée (actuelle "{expected}"). Aucun remplacement silencieux.',
    disallowedParam: 'Paramètre URL inconnu : "{key}"',
    duplicateParam: 'Paramètre URL en double : "{key}"',
    malformedSegment: 'Segment URL mal formé : "{seg}"',
    invalidEncoding: 'Encodage URL invalide dans #fragment',
    duplicateIncQuery: 'Paramètres de scan en conflit : "iq" et "incQ" fournis ensemble',
    commitRequired: 'committedM : requis (entrez 0 si vous n’avez pas de forfait Datadog)',
    fieldRequiredInt: '{field} : saisissez un nombre entier',
    fieldNonNegInt: '{field} : saisissez 0 ou un entier positif',
    fieldOutOfRange: '{field} : nombre hors plage prise en charge',
    fieldRequired: '{field} : champ requis',
    windowExceeds: 'spikeWindowHours : ne peut pas dépasser {max} heures sur 30 jours',
    factorMin: 'spikeFactor : le multiplicateur doit être supérieur ou égal à 1',
    scrapePositive: 'scrapeIntervalSec : l’intervalle doit être supérieur à 0 seconde',
    fieldNegative: '{field} : les valeurs négatives sont interdites',
    fieldInvalid: '{field} : {detail}'
  },
  faq: {
    sectionAria: 'Questions fréquentes et périmètre',
    heading: 'Questions fréquentes et ce qui est inclus',
    meta: 'Explications claires sur les tarifs, hypothèses et vie privée',
    items: [
      {
        name: 'Que calcule OverageIndex et est-ce gratuit ?',
        answer:
          'OverageIndex est un calculateur gratuit ($0) dans le navigateur et en CLI qui montre combien coûte un mois normal de 30 jours de logs consultables — et un pic soudain en production — aux tarifs publics officiels sur Datadog Standard Logs ($0.10/GB ingestion, $3.00/M forfait mensuel, $3.75/M dépassement), OpenObserve Cloud On-Demand ($0.70/GB ingestion, $0.01/GB scanné) et SigNoz Cloud Teams ($0.40/GB avec minimum $49.00/mois), avec des outils pour les plafonds de sièges New Relic, le scrape Grafana et l’ingestion régionale Better Stack.'
      },
      {
        name: 'Pourquoi mon forfait Datadog reste-t-il bloqué quand je teste un pic ?',
        answer:
          'Sur un contrat mensuel Datadog actif, vous payez votre quota de lignes réservé même si le trafic est calme, et un bug de 24h un mardi ne renégocie pas ce mois rétroactivement. Garder le forfait fixe montre l’impact réel en cours de mois : les lignes supplémentaires coûtent $3.75/M, tandis que des logs plus gros au même nombre de lignes n’ajoutent que $0.10/GB d’ingestion. Pour simuler un ajustement le mois suivant, ouvrez le tiroir sous le tableau.'
      },
      {
        name: 'Pourquoi OpenObserve masque-t-il le total quand le scan de recherche est « Inconnu » ?',
        answer:
          'OpenObserve Cloud facture deux postes : $0.70 par GB ingéré plus $0.01 par GB scanné lors des recherches et tableaux de bord. Supposer zéro GB scanné rendrait la facture artificiellement basse — en masquant que 3 000, 4 500 ou 6 000 GB font passer 300 GB de $240 à $255 puis $270. Sans volume de scan, nous affichons l’ingestion exacte et omettons le total.'
      },
      {
        name: 'Pourquoi le stockage et le total 30 jours de Better Stack sont-ils laissés vides ?',
        answer:
          'La page tarifs et l’API JSON publique de Better Stack confirment clairement les tarifs d’ingestion au GB ($0.15/GB US, $0.10/GB EU, $0.35/GB Singapour après 3 GB offerts), que nous calculons directement. En revanche, la doc publique ne détaille pas sur facture la montée du premier mois ni le report entre mois ; nous préférons laisser le total vide jusqu’à vérification.'
      },
      {
        name: 'Mes volumes de logs sont-ils envoyés vers un serveur ?',
        answer:
          'Jamais. Tout s’exécute localement dans la mémoire de votre navigateur, sans script d’analyse, sans police externe et avec une Content-Security-Policy (connect-src \'none\') bloquant tout appel réseau sortant. Quand vous partagez un lien, vos valeurs suivent le # (#v=1&rev=...), que le navigateur n’envoie pas au serveur — elles restent toutefois lisibles dans votre historique et chez les destinataires.'
      },
      {
        name: 'Comment revérifier les calculs hors ligne ou signaler un changement de tarif ?',
        answer:
          'Téléchargez pricing-schemas.json ou exécutez node scripts/recompute.mjs en local — la CLI utilise exactement le même moteur exact au centime que la page web. Si un fournisseur change ses tarifs publics ou si vous repérez un écart, envoyez l’URL officielle et un petit exemple anonymisé (jamais de vraie facture ni d’ID de compte) à audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Méthode de calcul, périmètre et suivi des tarifs',
    heroDesc:
      'Règles exactes de calcul décimal, ce qui est inclus ou volontairement omis pour neuf fournisseurs d’observabilité, liens officiels et politique d’indépendance.',
    tocAria: 'Sections de cette page',
    tocTitle: 'Sur cette page',
    toc: ['1. Fonctionnement du calcul', '2. Périmètre sur 9 fournisseurs', '3. Suivi des tarifs', '4. Liens officiels', '5. Indépendance et corrections', '6. CLI et MCP local'],
    s1Title: '1. Calcul décimal exact et sens des statuts',
    s1Meta: 'Moteur v{engine} · tarifs {rev}',
    s1ProseBefore:
      'Chaque facture sur OverageIndex est calculée avec des fractions rationnelles exactes en BigInt — jamais en virgule flottante JavaScript — et arrondie au centime uniquement à l’affichage. Le moteur logs n’autorise que quatre opérations transparentes : ',
    s1ProseAnd: ' et ',
    s1ProseEnd: '.',
    s1StatusAria: 'Guide des statuts de calcul',
    s1StatusDescs: {
      reproducible: 'Calculé directement sur les tarifs publics officiels avec toutes les entrées requises.',
      conditional:
        'Calcul exact sous une hypothèse d’offre clairement indiquée (ex. forfait mensuel + dépassement Datadog, ou premier palier Grafana avant remises volume).',
      partial_only:
        'Une donnée d’usage ou règle fournisseur manque (ex. OpenObserve sans GB scannés, ou report mensuel Better Stack). Les postes vérifiés s’affichent ; le total est omis.',
      over_limit:
        'Vos valeurs dépassent un plafond strict de l’offre (ex. > 5 utilisateurs Full New Relic Standard ou > 750M événements Honeycomb Pro). Nous signalons le plafond sans basculer en silence.',
      invalid:
        'Une saisie est négative, non numérique, hors bornes ou issue d’un lien incompatible. Vos derniers chiffres valides restent affichés jusqu’à correction.'
    },
    s1SelfHostedStrong: 'Pourquoi il n’y a pas de ligne « $0 auto-hébergé » :',
    s1SelfHostedText:
      ' Exploiter soi-même ClickHouse, OpenObserve ou SigNoz en production n’est pas gratuit. Une comparaison honnête doit chiffrer serveurs, disques NVMe, stockage objet S3, trafic inter-AZ, mises à jour et astreinte.',
    s2Title: '2. Ce que nous couvrons (et refusons de deviner) sur 9 fournisseurs',
    s2Meta: 'Vérifié le {verifiedAt}',
    s2TableAria: 'Tableau de périmètre et exclusions par fournisseur',
    s2Cols: ['Fournisseur', 'Où affiché', 'Statut', 'Ce qui est modélisé', 'Ce qui est exclu ou omis'],
    coverageRows: {
      Datadog: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Ingestion Standard ($0.10/GB) + lignes consultables 30j ($3.00/M forfait mensuel + $3.75/M dépassement).',
        excluded: 'Hôtes, conteneurs, métriques custom, traces APM, Flex Logs, rétentions 3/7/15j, remises négociées.'
      },
      OpenObserve: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Ingestion Cloud à la demande ($0.70/GB, rétention 30j) + scan recherches ($0.01/GB). Total omis sans GB scannés.',
        excluded: 'Contrat 12 mois ($0.50/GB indiqué), rétention >30j (+$0.02/GB par 30j), licences auto-hébergées.'
      },
      SigNoz: {
        placement: 'Tableau principal (Logs 30j)',
        included: 'Compte Cloud Teams logs seuls : max($49.00, $0.40/GB) avec rétention 30 jours.',
        excluded: 'Partage du minimum $49 avec métriques/traces (formule incrémentale dans le tiroir), contrats entreprise.'
      },
      'New Relic': {
        placement: 'Outil plafond sièges (sièges seuls)',
        included: 'Plafond Standard 5 Full ($406), totaux Pro 6 sièges ($2,094 / $2,345.28 / $2,512.80) et 5 Full + 1 Core ($455).',
        excluded: 'Ingestion de données ($0.40 Original / $0.60 Data Plus après 100 GB offerts), surcoût UE, rétention étendue, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Outil scrape (métriques)',
        included: 'Formule max(P95 active, P95 DPM / 1) − 10k gratuites au tarif initial de $6.50/1k.',
        excluded: 'Remises volume, frais Pro $19, licences utilisateurs, Grafana Logs, traces.'
      },
      'Better Stack': {
        placement: 'Tableau régional (ingestion seule)',
        included: 'Ingestion à l’usage après 3 GB offerts : US ($0.15/GB), EU ($0.10/GB), Singapour ($0.35/GB).',
        excluded: 'Stockage et total 30j laissés vides tant que la montée du mois 1 et le report mensuel ne sont pas documentés.'
      },
      Honeycomb: {
        placement: 'Non chiffré en dollars',
        included: 'Mention de limites seule : Free max 20M/mois ; Pro dès $150 (50M) jusqu’à 750M/mois (bridage après 2 mois).',
        excluded: 'Pas d’estimation en dollars. Les paliers intermédiaires ne sont pas publiés ; pas d’extrapolation à $3/M.'
      },
      Axiom: {
        placement: 'Hors tableau principal',
        included: 'Tarifs Cloud publiés ($25 base, 1 000 GB ingérés, 100 GB-hours calcul requête, stockage par paliers) documentés.',
        excluded: 'Exclu car les requêtes sont facturées en GB-heures de calcul, non déductibles des GB ingérés ou scannés.'
      },
      'ClickHouse Observability': {
        placement: 'Différé (encore en Bêta)',
        included: 'Managed Scale affiche $0.20/GB non compressé avec remise bêta temporaire de 50 %.',
        excluded: 'En attente des tarifs GA définitifs et des quotas de recherche standard.'
      }
    },
    s3Title: '3. Journal des changements de tarifs publics',
    s3Meta: 'Date de changement vs date de vérification',
    s3TableAria: 'Journal des changements de tarifs publics',
    s3Cols: ['Révision', 'Repéré', 'Vérifié', 'Effectif le', 'Site mis à jour', 'Changement'],
    notStated: 'Non précisé',
    revSummaries: {
      '2026-12-23.v1':
        'Vérification initiale des tarifs publics pour trois offres logs 30 jours, sièges New Relic, scrape métriques Grafana, ingestion régionale Better Stack et trois notes d’exclusion/bêta.'
    },
    s4Title: '4. Sources tarifaires officielles',
    s4Meta: '{count} URLs publiques vérifiées',
    s4TableAria: 'Sources tarifaires officielles',
    s4Cols: ['ID Réf', 'Fournisseur', 'Page officielle et section', 'Vérifié', 'Notes de vérification'],
    s5Title: '5. Politique d’indépendance et signalement d’erreurs',
    s5Meta: 'Aucun lien affilié · Calculs isolés du sponsoring',
    s5IndepStrong: 'Indépendance éditoriale et mathématique :',
    s5IndepBefore:
      ' Aucun fournisseur ne peut payer pour être inclus, réordonné ou avantagé. L’ordre reste strictement alphabétique. Si un emplacement sponsorisé existe un jour, il restera hors des tableaux, clairement libellé ',
    s5PaidAd: 'Publicité payante',
    s5IndepAfter: ', absent des exports Markdown et sans script de suivi.',
    s5IntakeStrong: 'Tarif obsolète ou erreur de formule ?',
    s5IntakeText:
      ' Envoyez l’URL tarifaire officielle, la région, l’offre, la date de vérification et un petit exemple chiffré anonymisé (jamais de vraie facture, clé API ni nom de client) à {email}.',
    s6Title: '6. CLI hors ligne et serveur MCP local',
    s6Meta: 'Node >= 18 · Zéro dépendance · 100 % hors ligne via stdio',
    s6Intro:
      'Exécutez le même moteur BigInt verrouillé et pricing-schemas.json depuis votre terminal ou connectez-le à un agent compatible MCP sans aucun appel réseau sortant ni télémétrie.',
    s6CliLabel: 'Démarrage rapide CLI (JSON, Markdown ou texte) :',
    s6McpLabel: 'Serveur MCP local stdio (4 outils en lecture seule + ressource schéma) :',
    s6McpNote:
      'Expose audit_log_overage, drill_new_relic_seat_cliff, drill_grafana_metrics_dpm, get_pricing_schemas et overageindex://pricing-schemas/v1 sur stdio.'
  },
  footer: {
    scopeLabel: 'Périmètre et vérification hors ligne :',
    offlineScope:
      'Fenêtre fixe de 30 jours (720h) · Tarifs publics US · 100 % logs consultables · Outil gratuit ($0), vérifiable en local avec {cli}.',
    disclosureLabel: 'Mention légale :',
    legalDisclaimer:
      'Estimation indépendante ; sans affiliation ni approbation d’aucun fournisseur listé. Calculée à partir des tarifs publics pour la région, la base contractuelle, le volume et la date de vérification indiqués, pour les seuls postes listés. Exclut les remises privées, crédits, taxes, coûts de migration et services non listés. Le comptage et l’arrondi peuvent différer ; reportez-vous aux bons de commande et factures officiels.',
    charterLabel: 'Indépendance :',
    charterText:
      'OverageIndex est un calculateur indépendant de tarifs publics. Aucun lien affilié, aucun traceur, aucune police externe et aucun classement payant. Corrections (URLs publiques et chiffres anonymisés uniquement) : {email}.',
    linkSimulator: 'Calculateur',
    linkMethodology: 'Calcul et suivi des tarifs'
  },
  notFound: {
    kicker: 'HTTP 404 · Introuvable',
    h1: '404 — Page introuvable',
    body: 'Cette URL n’existe pas sur OverageIndex. Revenez au Calculateur de facture logs cloud et pics ou consultez Calcul et sources.',
    btnSimulator: 'Ouvrir le calculateur',
    btnMethodology: 'Calcul et sources'
  },
  markdown: {
    title: '# OverageIndex — Détail mensuel des logs cloud (30 jours)',
    invalidMsg: '# Détail OverageIndex\n\nLe scénario est invalide et ne peut pas être exporté.',
    statusLabel: 'Base',
    statusValue: 'Scénario d’exemple · Tarifs publics officiels · Vérifié le {verifiedAt}',
    revisionLabel: 'Révision tarifaire',
    engineLabel: 'Moteur v{engine}',
    scopeLabel: 'Périmètre',
    scopeValue: 'Période {days}j ({hours}h) · {region} · {channel} · rétention {retention}j · {indexPct}% consultable · {currency}',
    baselineLabel: 'Mois normal',
    baselineValue:
      'Volume = `{gb} GB`, Lignes consultables = `{events}M`, Forfait fixe Datadog = `{commit}M`, Scan OpenObserve = `{q}`',
    incidentLabel: 'Scénario avec pic',
    incidentValue:
      '{mode} → Volume = `{gb} GB` (+{extraGb} GB), Lignes = `{events}M` (+{extraEvents}M), Forfait fixe = `{commit}M` (inchangé), Scan = `{q}`',
    unknownRefused: 'Non renseigné (total omis)',
    modeBaseline: 'Mois normal (sans pic)',
    modeSync: 'Pic {hours}h {factor}x (lignes et GB augmentent ensemble)',
    modePayload: 'Pic {hours}h {factor}x (lignes plus lourdes, nombre de lignes fixe)',
    mainHeading: '## Comparatif mensuel des logs 30 jours (ordre alphabétique fixe)',
    tableHeaders: ['Offre fournisseur', 'Mois normal', 'Mois avec pic', 'Surcoût pic', 'Statut', 'Formule (mois pic)'],
    partialRefused: 'Partiel / Omis',
    refused: 'Omis',
    exclusionsHeading: '## Exclusions et hypothèses',
    exclusions: [
      'Tarifs publics officiels uniquement ; exclut remises privées, crédits, taxes, egress, migration et signaux non listés (hôtes, conteneurs, métriques, APM).',
      'L’égalité des GB facturables entre fournisseurs est une hypothèse explicite ; compression et points de mesure varient.',
      'Le forfait mensuel Datadog reste bloqué pendant les pics et n’est jamais renégocié automatiquement.',
      'Le minimum $49/mois SigNoz s’applique aux comptes logs seuls ; les comptes existants paient le surcoût.',
      'OpenObserve exige un volume scanné explicite ; sinon seule l’ingestion s’affiche et total/écart sont omis.'
    ],
    sourcesHeading: '## Sources publiques officielles',
    verifiedWord: 'vérifié',
    disclaimerHeading: '## Mention légale',
    offlineLine: 'Vérification locale hors ligne : `node scripts/recompute.mjs` · URL canonique : {url}'
  }
};

export default fr;
