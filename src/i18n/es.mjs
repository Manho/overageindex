// Spanish (es) single-source dictionary for OverageIndex v2.0.
// Authentic Spanish Cloud / SRE / FinOps terminology.

const es = {
  meta: {
    code: 'es',
    slug: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    nativeName: 'Español',
    shortLabel: 'ES',
    homePath: '/es/',
    methodologyPath: '/es/methodology/',
    title: 'OverageIndex — Simulador de facturas de logs (30 días) y picos',
    methodologyTitle: 'Metodología, límites de cobertura y registro — OverageIndex',
    methodologyDescription:
      'Reglas deterministas en coma fija, tabla de límites de cobertura de ocho proveedores, registro de tarifas públicas y carta de independencia de OverageIndex.',
    notFoundTitle: '404 — Página no encontrada — OverageIndex',
    h1: 'Simulador de facturas de logs (30 días) y picos',
    tagline:
      'Comparador determinista de facturas de logs calientes a 30 días y picos de incidente basado en tarifas públicas verificadas, aritmética exacta y cero telemetría.'
  },
  nav: {
    primaryAria: 'Navegación principal',
    simulator: 'Simulador',
    methodology: 'Método',
    langAria: 'Seleccionar idioma',
    edition: 'Ejemplo sintético · Tarifas públicas · Verificado {verifiedAt}',
    deckPrefix: 'Fijo 30d (720h) · Lista pública EE. UU. · 100 % indexado · $0 · Recálculo CLI local (',
    deckSuffix: ')'
  },
  hero: {
    clause: {
      p1: 'Simular base de ',
      p2: ' GB/mes y ',
      p3: ' M eventos, compromiso Datadog ',
      locked: 'bloqueado',
      p4: ' en ',
      p5: ' M y escaneo OpenObserve ',
      p6: ' GB ',
      p7: ', bajo:'
    },
    gbAria: 'Ingesta base en GB',
    eventsAria: 'Eventos indexados en millones',
    commitAria: 'Compromiso Datadog bloqueado en millones',
    queryAria: 'Escaneo de consultas OpenObserve en GB',
    unknownPlaceholder: 'Desconocido',
    unknownBtn: 'Desconocido',
    presetsAria: 'Escenarios predefinidos de pico',
    preset24Sync: '24h 5× · Eventos 5×',
    preset24Payload: '24h 5× · Solo payload',
    preset72Sync: '72h 5× · Eventos 5×',
    presetBase: 'Base (0)',
    scenariosAria: '12 escenarios auditados de carga',
    resetBtn: 'Restablecer',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× Tormenta de reintentos (Sync)',
      'json-bloat-24h-payload': '02 · 24h 5× Inflado JSON (Payload)',
      'weekend-loop-72h-sync': '03 · 72h 5× Bucle de fin de semana (Sync)',
      'steady-baseline-300': '04 · Base estable (300 GB / 300M)',
      'early-team-80gb-floor': '05 · Equipo inicial 80 GB (mínimo $49)',
      'signoz-floor-edge-122-5': '06 · Borde mínimo SigNoz (122.5 GB)',
      'ondemand-low-scan-3k': '07 · Bajo demanda, bajo escaneo (Q=3k)',
      'exact-crossover-4-5k': '08 · Cruce exacto (Q=4.5k, $255)',
      'heavy-dashboard-scan-6k': '09 · Escaneo intensivo paneles (Q=6k)',
      'oo-query-unknown-refused': '10 · Consulta OO desconocida (Rechazado)',
      'recommit-flip-30m-10kb': '11 · Cambio al renegociar (30M / 10KB)',
      'high-volume-fleet-2400': '12 · Flota alto volumen (2,400 GB)'
    }
  },
  verdict: {
    kicker: 'Mismo pico +{extraGB} GB · Diferencia Datadog',
    syncLabel: 'Eventos escalan 5×',
    payloadLabel: 'Solo carga útil',
    overageNote: '+{amount} excedente',
    zeroOverageNote: '$0.00 excedente',
    svgAria: 'Comparación proporcional del delta de Datadog con eventos 5x frente a solo carga útil'
  },
  ledger: {
    sectionAria: 'Libro mayor de conciliación de logs calientes a 30 días',
    heading: 'Anexo A · Comparativa de logs calientes 30 días al 100 % (orden alfabético fijo)',
    tableAria: 'Anexo A libro de logs calientes a 30 días',
    colVendor: 'Proveedor y tarifa pública base',
    colBase: 'Base (30d)',
    colInc: 'Incidente (30d)',
    colDelta: 'Delta (30d) y desglose de excedente',
    scopeReadout: '{gb} GB · {events}M evts · rev {rev}{stale}',
    staleTag: ' · DESACTUALIZADO',
    formulaToggle: '▸ Fórmula y fuentes verificadas',
    totalLabel: 'Total',
    verifiedPrefix: 'Verificado',
    totalRefused: 'Total rechazado',
    refusedQUnknown: 'Rechazado (Q desc.)',
    ingestPrefix: 'Ingesta {amount}',
    ingestDeltaOnly: 'solo delta ingesta {amount}',
    floorActive: 'mínimo $49 activo',
    unknownRefused: 'DESCONOCIDO (rechazado)',
    captionOverage: '+{amount} excedente indexación bajo demanda',
    captionDdIngestOnly: 'solo ingesta · $0.00 excedente indexación',
    captionLinearIngest: 'solo ingesta lineal · sin recargo por tramo',
    captionFloorAbsorbed: 'absorbido en mínimo de $49',
    captionNoSpike: 'sin pico aplicado',
    planContractBasis: {
      'dd.logs.standard.monthly':
        'Compromiso mensual + excedente bajo demanda (combinación explícita; compromiso bloqueado ante picos)',
      'oo.cloud.ondemand':
        'Tarifas públicas bajo demanda ($0.70/GB ingesta + $0.01/GB consulta escaneada; contrato 12 meses $0.50/GB aparte)',
      'signoz.teams.monthly.logsOnly':
        'Cuenta independiente solo de logs (mínimo de $49/mes en cuenta; el coste incremental varía en cuentas existentes)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Ingesta de logs',
      'dd.logs.standard.monthly:index': 'Eventos de log indexados (30d)',
      'oo.cloud.ondemand:ingest': 'Ingesta de logs (retención 30d por defecto)',
      'oo.cloud.ondemand:query': 'Datos escaneados en consultas',
      'signoz.teams.monthly.logsOnly:ingest': 'Ingesta de logs y retención 30d'
    },
    avgBytesDerived: 'Media derivada: {base} B/evento{inc}',
    avgBytesArrow: ' → {inc} B/evento',
    avgBytesNA: 'Media derivada: N/D (0 eventos indexados)',
    inMemoryNote: 'Solo en memoria · 0 solicitudes salientes',
    shareBtn: 'Compartir (#fragment)',
    copyMdBtn: 'Copiar Markdown',
    copiedFeedback: 'Copiado al portapapeles.',
    manualCopyFeedback: 'Listo en vista previa (copia manual).',
    appliedHashFeedback: '#fragment aplicado a la barra de direcciones (solo local).',
    sharePanelTitle: 'Vista previa de fragmento URL en cliente:',
    sharePanelNoteBefore: 'Según RFC 3986, los navegadores nunca envían parámetros ',
    sharePanelNoteAfter:
      ' a los servidores web, aunque pueden guardarse en el historial local, sincronización o dispositivos del destinatario. No incluyas secretos, nombres de clientes ni descuentos privados.',
    shareRoundLabel: 'Redondear cifras a enteros',
    shareDrillsLabel: 'Incluir ejercicios A/B y Better Stack',
    sharePreviewAria: 'Vista previa del enlace compartido',
    copyShareBtn: 'Copiar enlace compartido',
    applyHashBtn: 'Aplicar #fragment en barra de URL',
    mdPreviewLabel: 'Exportación Markdown de conciliación (incluye fuentes, exclusiones y aviso legal):'
  },
  drawers: {
    customSummary: '▸ Ventana de pico personalizada y escaneo de incidente · Activo: {active} · Q incidente = {q}',
    editLabel: 'Editar',
    windowLabel: 'Ventana (0–720h)',
    factorLabel: 'Multiplicador (>=1×)',
    modeLabel: 'Modo',
    modeAria: 'Modo de pico',
    modeSync: 'Los eventos escalan en sincronía',
    modePayload: 'Solo bytes de carga útil (eventos fijos)',
    modeBaseline: 'Base (sin pico)',
    modeSyncShort: 'Eventos Sync',
    modePayloadShort: 'Solo Payload',
    modeBaselineShort: 'Base',
    modeBaselineDesc: '0h (Base)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Consulta OO incidente (GB)',
    unknownText: 'Desconocido',
    recommitSummary:
      '▸ Punto de cruce al renegociar el mes siguiente (no altera C bloqueado) · Paridad en {events}M eventos ({bytes})',
    inspectLabel: 'Ver',
    recommitTableAria: 'Punto de cruce al renegociar el mes siguiente',
    colIndexedEvents: 'Eventos indexados (G=300 GB)',
    colDdRecommit: 'Datadog renegociado (C=I)',
    colSzStandalone: 'SigNoz solo logs',
    colDdLocked: 'Datadog bloqueado C={commit}M',
    bPerEvt: '{bytes} B/evt',
    recommitNoteSSR:
      'Con G = 300 GB, el punto de cruce ocurre en 30M eventos (10,000 B/evento, $120.00) únicamente al recontratar el mes siguiente. Con compromiso bloqueado en 300M, Datadog permanece en $930.00. Fórmula incremental SigNoz para cuentas existentes: max($49, previo + añadido) − max($49, previo) ($40 previo + $20 logs = +$11.00).',
    recommitNoteRuntime:
      'Con G = 300 GB, el punto de cruce ocurre en 30M eventos (10,000 B/evento, $120.00) únicamente al recontratar el mes siguiente. Bajo compromiso bloqueado de {commit}M, Datadog no cambia durante picos. Fórmula incremental SigNoz: max($49, previo + añadido) − max($49, previo), ej. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Cruce por volumen de consulta escaneado',
    heading: 'Anexo A.2 · Cruce por escaneo de consultas (OpenObserve vs Datadog bajo demanda)',
    meta: 'Fijo G = 300 GB · I = 60M eventos · C = 0M',
    plateTitle: 'Factura 30 días ($) vs Volumen escaneado (GB)',
    plateRight: 'Cruce: 4,500 GB ($255.00)',
    svgAria: 'Gráfico de cruce entre OpenObserve y Datadog bajo demanda en 4,500 GB y $255',
    svgDdLabel: 'Datadog bajo demanda $255.00',
    svgCrossLabel: 'Cruce: 4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: 'Puntos de cruce de escaneo de consultas',
    colQueryScan: 'Escaneo (Q)',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO vs DD',
    colSzRef: 'Ref. SigNoz',
    loadAria: 'Cargar punto de cruce de escaneo',
    loadBtn: 'Cargar Q = {q} GB',
    note: 'Muestra: G = 300 GB, I = 60M eventos, C = 0 (bajo demanda puro). Cada +1,500 GB consultados suman +$15.00 en OpenObserve; solo Datadog y OpenObserve se cruzan en 4,500 GB ($255.00), mientras SigNoz sigue en $120.00.'
  },
  drills: {
    sectionAria: 'Ejercicios independientes de saltos de tarifa',
    heading: 'Saltos de tarifa independientes · Límite de asientos y amplificación de scrape',
    meta: 'Ejercicios separados por proveedor (excluidos del total de logs del Anexo A)',
    nr: {
      title: 'Ejercicio A · Salto de asientos New Relic (5 → 6)',
      shareBtn: 'Compartir Ej. A',
      svgAria: 'Diagrama del salto de 5 a 6 asientos Full en New Relic',
      svg5Std: '5 Std: $406',
      svg6Cap: '6.º asiento: Límite Standard rechazado (Máx 5)',
      svgProDelta: 'Delta Pro: +$1,688 (+416%) mín.',
      svgStdFoot: 'Standard (solo asientos)',
      svgProFoot: 'Pro: $2,094 Anual · $2,345.28 Mensual · $2,512.80 PAYG',
      presetsAria: 'Preajustes de asientos New Relic',
      p5: '5 Std ($406)',
      p6Std: '6.º Std (Salto)',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Edición',
      editionAria: 'Edición de New Relic',
      optStd: 'Standard (máx. 5 Full)',
      optPro: 'Edición Pro',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Reducir usuarios Full',
      incFullAria: 'Aumentar usuarios Full',
      fullAria: 'Usuarios Full',
      decCoreAria: 'Reducir usuarios Core',
      incCoreAria: 'Aumentar usuarios Core',
      coreAria: 'Usuarios Core',
      perMo: '/ mes',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Edición Pro · {full} Full, {core} Core',
      overLimitStamp: 'LÍMITE EXCEDIDO · STANDARD RECHAZADO',
      switchProBtn: 'Cambiar manualmente a Pro ({full} Full) →',
      overLimitMsg:
        'La edición Standard limita a {max} usuarios Full y una cuenta no puede mezclar asientos Full Standard y Pro. Cambia explícitamente a Pro o reasigna plazas a Core ($49/asiento, permisos reducidos).',
      altPrefix: 'Alternativa: ',
      tryCoreBtn: 'Comparar 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. Añadir un 6.º usuario Full supera el límite Standard (rechazado sin ascenso silencioso); Pro explícito resulta en $2,094.00 (Anual equiv. mensual) / $2,345.28 (Mensual) / $2,512.80 (Pago por uso). Referencia (permisos reducidos): 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Referencia (permisos reducidos): 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Solo asientos; excluye tarifas de ingesta de datos.',
      proTableAria: 'Opciones de facturación New Relic Pro',
      colCadence: 'Modalidad de cobro Pro',
      colMonthly: 'Total mensual',
      colDeltaVs5: 'Delta vs 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Anual por adelantado (equiv. mensual)',
        monthlyBilling: 'Pro Facturación mensual',
        payAsYouGo: 'Pro Pago por uso (Pay-As-You-Go)'
      },
      perSeat: '/asiento',
      proNotePrefix: 'Referencia (permisos reducidos): 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Fuentes verificadas (New Relic)',
      invalidStamp: 'ENTRADA INVÁLIDA'
    },
    gf: {
      title: 'Ejercicio B · Intervalo scrape Grafana (60s → 15s)',
      shareBtn: 'Compartir Ej. B',
      svgAria: 'Medidor de series facturables DPM en Grafana Cloud',
      svgIncluded: '10k incluidas',
      svgBillable: '{n} fact.',
      svgPreview15s: 'Vista 15s: 32k → $143/mes',
      svgExcess: '+{excess} exceso → {cost}/mes',
      svgWithinFree: 'Dentro de 10k gratis (15s → 32k / $143)',
      svgSeriesAxis: '50k series',
      presetsAria: 'Preajustes de intervalo Grafana',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Series activas P95',
      intervalLabel: 'Scrape (seg.)',
      lblDpm: 'DPM total',
      lblBillable: 'Series facturables',
      lblExcess: 'Exceso (>10k)',
      lblCost: 'Excedente 1.er tramo',
      formulaNoteSSR:
        'Fórmula: {formula} × $6.50/1k = {cost}. Con scrape 15s: {bill15} facturables ({exc15} exceso) → {cost15}/mes ilustrativo en 1.er tramo. Excluye cuota Pro de $19.00 y descuentos por volumen.',
      formulaNoteRuntime:
        'Fórmula: {formula} × $6.50/1k = {cost}. Volver a 60s elimina el exceso de inmediato. Excluye cuota Pro de ${fee} y descuentos por volumen.',
      sourcesToggle: '▸ Fuentes verificadas (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Tabla regional de ingesta de Better Stack',
    heading: 'Anexo B · Referencia regional de ingesta Better Stack Telemetry',
    meta: '{ingested} GB ingesta − {free} GB / {days}d gratis = {billable} GB facturables · Retención y total 30d sin verificar',
    inputLabel: 'Muestra mensual de ingesta (GB)',
    inputHint: 'Se deducen 3 GB gratuitos (303 → 300 GB facturables)',
    tableAria: 'Referencia regional de ingesta Better Stack Telemetry',
    colRegion: 'Región',
    colIngestRate: 'Tarifa ingesta',
    colBillable: 'GB factur.',
    colIngestFee: 'Coste ingesta',
    colRetentionList: 'Lista retención',
    colRetentionFee: 'Retención 30d',
    colTotal30d: 'Total 30d',
    gbMoUnit: '/ GB-mes',
    unverifiedRefused: 'Sin verificar (total rechazado)',
    unverifiedNote:
      'La tarifa de retención y el total a 30 días se marcan como Sin verificar y se rechazan: la documentación pública no aporta prueba de factura sobre arrastre entre meses, rampa inicial ni prorrateo.',
    sourcesToggle: '▸ Fuentes verificadas (Better Stack)',
    regions: {
      US: 'Estados Unidos',
      EU: 'Europa',
      SG: 'Singapur'
    }
  },
  statusLabels: {
    reproducible: '● Lista verificada',
    conditional: '◐ Contrato asumido',
    partial_only: '○ Parcial · Rechazado',
    over_limit: '▲ Límite excedido',
    invalid: '▲ Entrada inválida'
  },
  errors: {
    bannerPrefix: 'Error de validación / reproducción:',
    staleStamp: 'Desactualizado · Último válido retenido',
    replayFailedPrefix: 'Falló la reproducción del fragmento: ',
    unsupportedVersion: 'Versión de motor no compatible "{got}" (esperada v={expected}). Reproducción rechazada.',
    unavailableRevision: 'Revisión de tarifas no disponible "{got}" (cargada "{expected}"). Sustitución silenciosa rechazada.',
    disallowedParam: 'Parámetro de fragmento no permitido: "{key}"',
    duplicateParam: 'Parámetro de fragmento duplicado: "{key}"',
    malformedSegment: 'Segmento de fragmento mal formado: "{seg}"',
    invalidEncoding: 'Codificación porcentual inválida en el fragmento URL',
    duplicateIncQuery: 'Parámetro de consulta de incidente duplicado: coexisten "iq" e "incQ"',
    commitRequired: 'committedM: obligatorio (indica 0 explícitamente para bajo demanda puro)',
    fieldRequiredInt: '{field}: se requiere un entero',
    fieldNonNegInt: '{field}: debe ser un entero no negativo',
    fieldOutOfRange: '{field}: entero fuera de rango',
    fieldRequired: '{field}: obligatorio',
    windowExceeds: 'spikeWindowHours: no puede superar {max} horas en 30 días',
    factorMin: 'spikeFactor: debe ser >= 1',
    scrapePositive: 'scrapeIntervalSec: debe ser > 0',
    fieldNegative: '{field}: no se permiten valores negativos',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Alcance de auditoría y preguntas frecuentes',
    heading: 'Alcance de auditoría y preguntas frecuentes',
    meta: 'Coincide literalmente con JSON-LD FAQPage',
    items: [
      {
        name: '¿Qué calcula OverageIndex y cuánto cuesta usarlo?',
        answer:
          'OverageIndex es una calculadora estática web y CLI gratuita ($0) que compara facturas de logs calientes al 100 % durante 30 días entre Datadog Standard Logs ($0.10/GB ingesta, $3.00/M compromiso mensual, $3.75/M bajo demanda), OpenObserve Cloud On-Demand ($0.70/GB ingesta, $0.01/GB consulta escaneada) y SigNoz Cloud Teams ($0.40/GB con mínimo mensual de $49.00), además de ejercicios independientes para New Relic y Grafana Cloud y la tabla regional de Better Stack.'
      },
      {
        name: '¿Por qué el compromiso de Datadog permanece bloqueado durante los picos?',
        answer:
          'Los compromisos mensuales de logs en Datadog se facturan completos incluso si baja el volumen real, y un pico de tráfico no reescribe automáticamente el contrato vigente. Mantenerlo bloqueado aísla el excedente de indexación bajo demanda de $3.75/M frente al crecimiento solo de carga útil. La renegociación del mes siguiente se muestra en un panel desplegable aparte.'
      },
      {
        name: '¿Por qué OpenObserve rechaza mostrar un total si se desconoce el escaneo de consultas?',
        answer:
          'OpenObserve Cloud cobra $0.01 por GB escaneado en consultas además de $0.70/GB de ingesta bajo demanda. Tratar un volumen de consulta desconocido como cero oculta diferencias decisivas, como los cruces de $240, $255 y $270 en 3,000, 4,500 y 6,000 GB. Cuando se omite Q, OverageIndex muestra solo ingesta y rechaza el total y el delta.'
      },
      {
        name: '¿Por qué la retención y los totales a 30 días de Better Stack figuran como Sin verificar?',
        answer:
          'La documentación pública y la API de precios de Better Stack confirman las tarifas regionales de ingesta por uso ($0.15/GB EE. UU., $0.10/GB Europa, $0.35/GB Singapur tras 3 GB gratis), pero no aportan reglas verificadas por factura para el arrastre intermensual o la rampa del primer mes. En lugar de adivinar, la retención y el total a 30 días se rechazan explícitamente hasta verificarse.'
      },
      {
        name: '¿Envía OverageIndex mis cifras de carga o datos de uso a algún servidor?',
        answer:
          'No. Todos los cálculos se ejecutan estrictamente en la memoria del navegador, sin analítica de terceros, sin fuentes externas y con una Content-Security-Policy que bloquea solicitudes fetch o XHR salientes. Solo al compartir explícitamente un escenario los parámetros se codifican en un fragmento hash URL en cliente (#v=1&rev=...) que los navegadores no envían a servidores web, aunque puede quedar en el historial local o en el dispositivo receptor.'
      },
      {
        name: '¿Cómo verificar los cálculos sin conexión o notificar una corrección de tarifas?',
        answer:
          'Puedes reproducir cada cálculo al centavo sin conexión usando el archivo pricing-schemas.json publicado y node scripts/recompute.mjs. Para informar un cambio de tarifa pública o un error metodológico con enlaces oficiales y entradas anonimizadas (sin facturas originales ni identificadores de cuenta), escribe a audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Metodología, límites de cobertura y registro de revisiones',
    heroDesc:
      'Reglas deterministas en coma fija, tabla de límites de cobertura para ocho proveedores, registro de tarifas públicas y carta de independencia.',
    tocAria: 'Secciones de metodología',
    tocTitle: 'En esta hoja',
    toc: ['1. Base de cálculo', '2. Límites de cobertura', '3. Revisiones', '4. Fuentes oficiales', '5. Independencia'],
    s1Title: '1. Base determinista y leyenda de estados de verificación',
    s1Meta: 'Motor v{engine} · rev {rev}',
    s1ProseBefore:
      'Todos los cálculos se ejecutan en aritmética racional exacta con BigInt, sin redondeos intermedios ni deriva de coma flotante. Los importes se redondean (Half-Up) al centavo únicamente al formatear la salida final. El motor central solo permite cuatro operadores enumerados: ',
    s1ProseAnd: ' y ',
    s1ProseEnd: '.',
    s1StatusAria: 'Leyenda de estados de verificación',
    s1StatusDescs: {
      reproducible: 'Todas las entradas obligatorias son explícitas, dentro del alcance publicado y verificadas en listas oficiales.',
      conditional:
        'Fórmula determinista bajo un supuesto explícito de contrato o primer tramo (p. ej., compromiso mensual Datadog + excedente; primer tramo lineal de Grafana sin descuentos por volumen).',
      partial_only:
        'Falta o no está verificada una entrada o regla de cobro (p. ej., OpenObserve sin Q; Better Stack retención/total 30d). Se muestran los conceptos conocidos y se rechazan totales y deltas.',
      over_limit:
        'La carga supera los límites publicados del plan (p. ej., New Relic Standard > 5 Full; Honeycomb Pro > 750M). Se rechaza sin ascenso automático silencioso.',
      invalid:
        'Valor negativo, no numérico, fuera de rango, compromiso faltante, versión de motor desconocida o revisión no cargada. Se conserva el último libro válido marcado como desactualizado.'
    },
    s1SelfHostedStrong: 'Exclusión de autohospedaje:',
    s1SelfHostedText:
      ' OverageIndex no modela una base autohospedada con coste laboral cero. Toda comparación equivalente debe contabilizar nodos de cómputo, NVMe/SSD, almacenamiento de objetos, tráfico entre zonas, pruebas de respaldo y guardias de ingeniería.',
    s2Title: '2. Tabla de límites de cobertura (8 proveedores + ClickHouse diferido)',
    s2Meta: 'Verificado {verifiedAt}',
    s2TableAria: 'Tabla de límites de cobertura de proveedores',
    s2Cols: ['Proveedor', 'Ubicación', 'Estado', 'Alcance incluido', 'Límites excluidos / rechazados'],
    coverageRows: {
      Datadog: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Ingesta Standard ($0.10/GB) + eventos indexados 30d (compromiso mensual $3.00/M + excedente bajo demanda $3.75/M).',
        excluded: 'Hosts (HWMP/MHP), contenedores, métricas personalizadas, trazas APM, Flex Logs, retenciones 3/7/15d, descuentos privados.'
      },
      OpenObserve: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Ingesta Cloud bajo demanda ($0.70/GB, retención 30d) + escaneo explícito de consultas ($0.01/GB). Rechaza total si Q es desconocido.',
        excluded: 'Contrato 12 meses ($0.50/GB anotado aparte), retención >30d (+$0.02/GB cada 30d), Enterprise autohospedado.'
      },
      SigNoz: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Cuenta Cloud Teams solo logs: max($49.00, $0.40/GB) con retención 30d.',
        excluded: 'Asignación de mínimo compartido multiseñal (fórmula incremental aparte), métricas, trazas, planes startup/enterprise.'
      },
      'New Relic': {
        placement: 'Ejercicio A (solo asientos)',
        included: 'Tope Standard de 5 Full ($406), opciones Pro explícitas ($2,094 / $2,345.28 / $2,512.80) y comparación 5 Full + 1 Core ($455).',
        excluded: 'Ingesta de datos ($0.40 Original / $0.60 Data Plus sobre 100 GB gratis), recargo UE, retención extendida, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Ejercicio B (DPM métricas)',
        included: 'Fórmula de series activas max(P95 active, P95 DPM / included DPM) − 10k y tarifa ilustrativa de 1.er tramo ($6.50/1k).',
        excluded: 'Descuentos por volumen, cuota Pro de $19, asientos activos, excedentes de Grafana Logs, trazas.'
      },
      'Better Stack': {
        placement: 'Tabla regional (solo ingesta)',
        included: 'Ingesta por uso en EE. UU. ($0.15/GB), Europa ($0.10/GB) y Singapur ($0.35/GB) tras 3 GB gratis.',
        excluded: 'Retención 30d y total 30d marcados Sin verificar y rechazados hasta disponer de prueba de factura.'
      },
      Honeycomb: {
        placement: 'Excluido de comparación en USD',
        included: 'Solo aviso de cuota: Free hasta 20M/mes; Pro desde $150 (50M) hasta 750M/mes con riesgo de limitación tras 2 meses.',
        excluded: 'Sin estimación en dólares. Tramos intermedios Pro no publicados; prohibida la extrapolación lineal de $3/M.'
      },
      Axiom: {
        placement: 'Excluido de tabla principal',
        included: 'Estructura Cloud documentada ($25 base, 1,000 GB ingesta, 100 GB-hours consulta, almacenamiento comprimido por tramos).',
        excluded: 'Excluido porque las consultas se miden en GB-horas de cómputo, no derivables de GB escaneados ni ingesta.'
      },
      'ClickHouse Observability': {
        placement: 'Diferido (Beta)',
        included: 'Managed Scale lista $0.20/GB sin comprimir con descuento beta temporal del 50 %.',
        excluded: 'Diferido hasta que se finalicen las tarifas GA y límites estándar de búsqueda.'
      }
    },
    s3Title: '3. Registro de revisiones de tarifas públicas',
    s3Meta: 'Fechas separadas de detección, verificación y vigencia del proveedor',
    s3TableAria: 'Registro de revisiones de tarifas públicas',
    s3Cols: ['Revisión', 'Detectado', 'Verificado', 'Vigencia proveedor', 'Sitio actualizado', 'Resumen'],
    notStated: 'No indicada',
    revSummaries: {
      '2026-12-23.v1':
        'Captura y verificación inicial de tarifas públicas para tres planes de logs calientes a 30 días, dos ejercicios independientes, una referencia regional de ingesta y tres límites excluidos/diferidos.'
    },
    s4Title: '4. Registro verificado de fuentes oficiales',
    s4Meta: '{count} URLs públicas registradas',
    s4TableAria: 'Registro verificado de fuentes oficiales',
    s4Cols: ['Ref ID', 'Proveedor', 'Fuente oficial y sección', 'Verificado', 'Notas de auditoría'],
    s5Title: '5. Carta de independencia de patrocinios y correcciones abiertas',
    s5Meta: 'Separación estricta entre publicidad y aritmética',
    s5IndepStrong: 'Independencia de cálculo:',
    s5IndepBefore:
      ' La inclusión de proveedores, el orden alfabético, las fórmulas, los estados y las correcciones están totalmente aislados de acuerdos comerciales. Cualquier espacio pago futuro se separará físicamente de las tablas, etiquetado como ',
    s5PaidAd: 'Anuncio pagado',
    s5IndepAfter: ', excluido de las exportaciones Markdown y sin píxeles de seguimiento ni reenvío de datos.',
    s5IntakeStrong: 'Recepción de correcciones:',
    s5IntakeText:
      ' ¿Detectaste un cambio de tarifa pública, un caso límite o una discrepancia en las fórmulas? Envía la URL oficial, región, base contractual, fecha de verificación y entradas numéricas mínimas anonimizadas (nunca facturas originales, claves API ni identificadores de clientes) a {email}.'
  },
  footer: {
    disclosureLabel: 'Aviso legal:',
    legalDisclaimer:
      'Estimación independiente; sin afiliación ni respaldo de ningún proveedor listado. Calculado a partir de tarifas públicas para la región, base contractual, volumen y fecha de verificación indicados, cubriendo solo los conceptos enumerados. Excluye descuentos privados, créditos, impuestos, mano de obra de migración y servicios no listados. La medición y el redondeo del proveedor pueden diferir; consulta órdenes de compra y facturas oficiales para importes reales.',
    charterLabel: 'Carta de independencia:',
    charterText:
      'OverageIndex opera como una auditoría independiente de tarifas públicas. Sin enlaces de afiliados, sin scripts de rastreo, sin fuentes externas y sin rankings pagados. Correcciones (solo enlaces públicos y cifras anonimizadas): {email}.',
    linkSimulator: 'Simulador',
    linkMethodology: 'Metodología y registro'
  },
  notFound: {
    kicker: 'HTTP 404 · No encontrado · noindex',
    h1: '404 — Página no encontrada',
    body: 'La ruta solicitada no existe en OverageIndex. Vuelve al Simulador de facturas de logs (30 días) o consulta la Metodología y registro de revisiones.',
    btnSimulator: 'Abrir simulador',
    btnMethodology: 'Metodología y registro'
  },
  markdown: {
    title: '# OverageIndex — Hoja de conciliación de logs calientes (30 días)',
    invalidMsg: '# Hoja de conciliación OverageIndex\n\nEl escenario no es válido y no puede exportarse.',
    statusLabel: 'Estado',
    statusValue: 'Ejemplo sintético · Tarifas públicas · Verificado {verifiedAt}',
    revisionLabel: 'Revisión de esquema',
    engineLabel: 'Motor v{engine}',
    scopeLabel: 'Alcance',
    scopeValue: 'Periodo de {days} días ({hours}h) · {region} · {channel} · retención {retention}d · {indexPct}% indexado · {currency}',
    baselineLabel: 'Entradas base',
    baselineValue:
      'Ingesta = `{gb} GB`, Eventos indexados = `{events}M`, Compromiso Datadog bloqueado = `{commit}M`, Escaneo OpenObserve = `{q}`',
    incidentLabel: 'Escenario de incidente',
    incidentValue:
      '{mode} → Ingesta = `{gb} GB` (+{extraGb} GB), Eventos indexados = `{events}M` (+{extraEvents}M), Compromiso bloqueado = `{commit}M` (sin cambios), Escaneo = `{q}`',
    unknownRefused: 'Desconocido (rechazado)',
    modeBaseline: 'Base (sin pico de incidente)',
    modeSync: 'Pico {hours}h {factor}x (eventos escalan en sincronía)',
    modePayload: 'Pico {hours}h {factor}x (solo mayor carga útil en bytes, eventos fijos)',
    mainHeading: '## Comparativa principal de logs calientes 30 días (orden alfabético fijo)',
    tableHeaders: ['Plan proveedor', 'Base (30d)', 'Mes incidente (30d)', 'Delta incidente', 'Estado', 'Fórmula (incidente)'],
    partialRefused: 'Parcial / Rechazado',
    refused: 'Rechazado',
    exclusionsHeading: '## Exclusiones y supuestos',
    exclusions: [
      'Solo tarifas públicas de lista; excluye descuentos privados empresariales, créditos comprometidos, impuestos, cargos de salida (egress), migración y señales no listadas (hosts, contenedores, métricas, trazas APM).',
      'Asumir los mismos GB facturables de ingesta entre proveedores es un supuesto explícito; la compresión y el punto de medición varían según el proveedor.',
      'El compromiso mensual de Datadog permanece bloqueado ante picos y nunca se recontrata automáticamente.',
      'El mínimo de $49/mes de SigNoz aplica a cuentas independientes solo de logs; las cuentas multiseñal existentes solo incurren en gasto incremental.',
      'OpenObserve requiere GB explícitos de consulta escaneada; si se desconoce, solo muestra ingesta y rechaza totales y deltas.'
    ],
    sourcesHeading: '## Fuentes públicas oficiales',
    verifiedWord: 'verificado',
    disclaimerHeading: '## Aviso legal',
    offlineLine: 'Recálculo sin conexión: `node scripts/recompute.mjs` · URL canónica: {url}'
  }
};

export default es;
