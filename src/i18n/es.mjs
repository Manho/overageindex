// Spanish (es) single-source dictionary for OverageIndex v2.0.
// Natural Spanish engineer voice: zero bureaucratic Anexo/Ejercicio labels, compact 390px buttons, 100% rate-card precision.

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
    title: 'OverageIndex — Calculadora de factura de logs y picos',
    methodologyTitle: 'Cómo calculamos, cobertura y cambios de precios — OverageIndex',
    methodologyDescription:
      'Cálculo exacto en coma fija, alcance sobre nueve proveedores de observabilidad, historial de tarifas públicas y política de independencia.',
    notFoundTitle: '404 — Página no encontrada — OverageIndex',
    h1: 'Calculadora de factura de logs y picos',
    tagline:
      'Calcula cuánto añade una tormenta de reintentos de 24h o un bug de JSON inflado a tu factura mensual de logs a 30 días en Datadog, OpenObserve y SigNoz — con tarifas públicas verificadas y sin subir datos.'
  },
  nav: {
    primaryAria: 'Navegación principal',
    simulator: 'Calculadora',
    methodology: 'Cómo se calcula',
    langAria: 'Seleccionar idioma',
    edition: 'Escenario de ejemplo · Tarifas públicas oficiales · Revisado {verifiedAt}',
    deck: 'Cuánto añade un mal despliegue o una tormenta de reintentos a una factura de logs buscables a 30 días en Datadog, OpenObserve y SigNoz.'
  },
  film: {
    triggerLabel: 'Ver demo de 33 s',
    triggerNote: 'MP4 local · solo carga al pulsar',
    dialogTitle: 'Recorrido de 33 segundos sobre el pico de factura',
    dialogMeta: 'Escenario 01 · 38,5× de diferencia · carga local sin telemetría',
    closeLabel: 'Cerrar',
    closeAria: 'Cerrar ventana del vídeo de demostración',
    videoAria: 'Vídeo de demostración de 33 segundos de OverageIndex',
    noSupport: 'Tu navegador no puede reproducir vídeo MP4 integrado.'
  },
  hero: {
    inputs: {
      gbLabel: 'Volumen mensual normal de logs',
      gbUnit: 'GB/mes',
      gbHint: 'Total de datos de logs que envían tus servicios en un mes tranquilo de 30 días',
      eventsLabel: 'Líneas buscables al mes',
      eventsUnit: 'M líneas',
      eventsHint: 'Entradas buscables durante 30 días (~1 KB/línea → 300 GB ≈ 300M)',
      commitLabel: 'Cuota mensual prepagada Datadog',
      commitUnit: 'M fijo',
      commitHint: 'Líneas reservadas al mes; un pico a mitad de mes no reescribe tu contrato activo',
      queryLabel: 'Datos escaneados al buscar (OpenObserve)',
      queryUnit: 'GB/mes',
      queryHint: 'Datos que leen paneles y búsquedas cada mes (pulsa No sé si lo desconoces)'
    },
    gbAria: 'Volumen mensual normal de logs en GB',
    eventsAria: 'Líneas buscables al mes en millones',
    commitAria: 'Cuota mensual fija prepagada de Datadog en millones',
    queryAria: 'Volumen escaneado mensual en OpenObserve en GB',
    unknownPlaceholder: 'No sé',
    unknownBtn: 'No sé',
    presetsAria: 'Escenarios rápidos de pico',
    preset24Sync: '24h · 5× más líneas',
    preset24Payload: '24h · Líneas 5× mayores',
    preset72Sync: '72h · 5× Fin de semana',
    presetBase: 'Mes normal',
    scenariosAria: '12 escenarios reales predefinidos',
    scenarioCustom: 'Valores propios — elegir ejemplo',
    resetBtn: 'Restablecer',
    scenarios: {
      'retry-storm-24h-sync': '01 · Tormenta de reintentos: 24h, 5× más líneas',
      'json-bloat-24h-payload': '02 · Bug JSON inflado: 24h, líneas 5× mayores',
      'weekend-loop-72h-sync': '03 · Bucle de fin de semana: 72h, 5× más líneas',
      'steady-baseline-300': '04 · Mes tranquilo: 300 GB / 300M líneas (sin pico)',
      'early-team-80gb-floor': '05 · Equipo pequeño 80 GB (mínimo $49 SigNoz)',
      'signoz-floor-edge-122-5': '06 · Punto exacto mínimo SigNoz (122.5 GB)',
      'ondemand-low-scan-3k': '07 · Sin cuota fija · Poca búsqueda (3,000 GB)',
      'exact-crossover-4-5k': '08 · Empate por búsqueda: OO = DD (4,500 GB, $255)',
      'heavy-dashboard-scan-6k': '09 · Paneles con consulta intensiva (6,000 GB)',
      'oo-query-unknown-refused': '10 · Volumen de búsqueda desconocido (OO omitido)',
      'recommit-flip-30m-10kb': '11 · Logs grandes 10 KB (30M · empate mes sig.)',
      'high-volume-fleet-2400': '12 · Flota de alto volumen (2,400 GB / 2,000M)'
    }
  },
  verdict: {
    kicker: 'Mismo pico +{extraGB} GB · Diferencia en el recargo de Datadog',
    syncLabel: '5× más líneas (Reintentos)',
    payloadLabel: 'Líneas 5× mayores (JSON)',
    overageNote: 'incluye +{amount} por líneas extra',
    zeroOverageNote: '$0.00 por líneas extra',
    plainExplain:
      'SigNoz ($0.40/GB) y OpenObserve ($0.70/GB) cobran por gigabyte, así que +40 GB siempre añaden +$16 o +$28. Datadog cobra $0.10/GB por ingesta más $3.75 por cada millón de líneas extra sobre tu cuota prepagada (25 % sobre $3.00/M) — así que 40M líneas extra suman +$150 de recargo encima de +$4 de ingesta.',
    svgAria: 'Comparación de barras del coste extra en Datadog con 5x más líneas frente a líneas 5x mayores'
  },
  glossary: {
    summary: '¿Nuevo en precios de logs en la nube? 4 conceptos en 30 segundos',
    toggleLabel: 'Leer',
    closeLabel: 'Ocultar',
    items: [
      {
        term: '1. Volumen de logs (GB) vs. líneas buscables (M)',
        body: 'Los proveedores miden logs de dos formas: por gigabytes totales enviados (como el peso de un paquete) o por millones de líneas buscables («indexed events»). Muchas líneas cortas pesan poco en GB, pero salen caras cuando se pagan por millón.'
      },
      {
        term: '2. Cuota mensual prepagada (Commit) y excedente',
        body: 'En Datadog Standard Logs (30 días), los equipos reservan una cuota mensual de líneas a $3.00/M y la pagan aunque sobre. Si un incidente supera esa cuota, cada millón extra se factura a $3.75/M bajo demanda.'
      },
      {
        term: '3. Más líneas vs. líneas más grandes',
        body: 'Un bucle de reintentos escribe 5× más entradas y rompe la cuota de líneas. Imprimir por error un JSON enorme hace cada entrada 5× más pesada en bytes sin sumar líneas — $0 en recargos por línea.'
      },
      {
        term: '4. Escaneo de búsquedas (Query GB) y mínimo mensual',
        body: 'OpenObserve cobra poca ingesta ($0.70/GB bajo demanda), pero suma $0.01 por cada GB escaneado al consultar paneles o buscar logs. SigNoz cobra $0.40/GB sin recargo por línea ni consulta, con un mínimo de cuenta de $49/mes.'
      }
    ]
  },
  ledger: {
    sectionAria: 'Comparativa mensual de logs a 30 días',
    heading: 'Comparativa mensual de logs a 30 días (Datadog · OpenObserve · SigNoz)',
    tableAria: 'Tabla comparativa mensual de facturas de logs a 30 días',
    colVendor: 'Proveedor y cómo cobra',
    colBase: 'Mes normal',
    colInc: 'Mes con pico',
    colDelta: 'Coste extra del pico',
    scopeReadout: 'Mes con pico: {gb} GB · {events}M líneas · tarifas {rev}{stale} · orden A–Z',
    staleTag: ' · REVISAR ENTRADA',
    formulaToggle: '▸ Fórmula exacta y enlaces oficiales de precios',
    totalLabel: 'Total',
    verifiedPrefix: 'Revisado',
    totalRefused: 'Total omitido',
    refusedQUnknown: 'Faltan GB escaneados',
    ingestPrefix: 'Solo ingesta: {amount}',
    ingestDeltaOnly: 'solo cambio ingesta {amount}',
    floorActive: 'mínimo $49/mes aplicado',
    unknownRefused: 'Sin indicar (total omitido)',
    captionOverage: 'incluye +{amount} recargo líneas ($3.75/M)',
    captionDdIngestOnly: 'solo GB de ingesta · $0.00 recargo líneas',
    captionLinearIngest: 'tarifa fija por GB · sin recargo',
    captionFloorAbsorbed: 'cubierto en el mínimo de $49/mes',
    captionNoSpike: 'mes normal (sin pico)',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '$0.10/GB ingesta + $3.00/M cuota mensual prepagada + $3.75/M excedente (la cuota no cambia durante picos)',
      'oo.cloud.ondemand':
        'Pago por uso: $0.70/GB ingesta + $0.01/GB escaneado al buscar ($0.50/GB en contrato de 12 meses)',
      'signoz.teams.monthly.logsOnly':
        'Fijo $0.40/GB con 30 días de retención (mínimo $49/mes; métricas y trazas existentes comparten esos $49)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'Ingesta de logs ($0.10/GB)',
      'dd.logs.standard.monthly:index': 'Líneas buscables (30d)',
      'oo.cloud.ondemand:ingest': 'Ingesta de logs (retención 30d)',
      'oo.cloud.ondemand:query': 'Datos escaneados en búsquedas',
      'signoz.teams.monthly.logsOnly:ingest': 'Ingesta y retención 30d'
    },
    avgBytesDerived: 'Tamaño medio: {base} B/línea{inc}',
    avgBytesArrow: ' → {inc} B/línea',
    avgBytesNA: 'Tamaño medio: N/D (0 líneas)',
    inMemoryNote: 'Calculado en tu navegador · 0 peticiones de red',
    shareBtn: 'Compartir enlace',
    copyMdBtn: 'Copiar tabla Markdown',
    copiedFeedback: 'Copiado al portapapeles.',
    manualCopyFeedback: 'Listo abajo (copia manualmente).',
    appliedHashFeedback: 'URL actualizada (solo #fragment local).',
    sharePanelTitle: 'Vista previa del enlace privado (#fragment):',
    sharePanelNoteBefore: 'Los navegadores nunca envían nada tras ',
    sharePanelNoteAfter:
      ' al servidor (RFC 3986), aunque el enlace queda visible en tu historial o donde lo pegues. No incluyas nombres de empresa ni descuentos privados.',
    shareRoundLabel: 'Redondear valores a enteros',
    shareDrillsLabel: 'Incluir ajustes de New Relic, Grafana y Better Stack',
    sharePreviewAria: 'Vista previa del enlace compartido',
    copyShareBtn: 'Copiar enlace',
    applyHashBtn: 'Poner #fragment en URL',
    mdPreviewLabel: 'Desglose en Markdown (con fórmulas, fuentes oficiales y aviso legal):'
  },
  drawers: {
    customSummary: '▸ Duración, multiplicador y escaneo de búsquedas del pico · Activo: {active} · Búsqueda = {q}',
    editLabel: 'Ajustar',
    windowLabel: 'Horas del pico (0–720h)',
    factorLabel: 'Multiplicador (>=1×)',
    modeLabel: 'Qué crece en el pico',
    modeAria: 'Qué crece durante el pico',
    modeSync: 'Crecen juntas las líneas y los GB',
    modePayload: 'Solo crece el tamaño por línea (mismo número de líneas)',
    modeBaseline: 'Sin pico (mes normal)',
    modeSyncShort: 'Más líneas',
    modePayloadShort: 'Líneas mayores',
    modeBaselineShort: 'Sin pico',
    modeBaselineDesc: '0h (Sin pico)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: 'Escaneo OO en mes con pico (GB)',
    unknownText: 'No sé',
    recommitSummary:
      '▸ ¿Y si ajustas tu plan de Datadog el mes siguiente? · Datadog iguala a SigNoz desde ~10 KB/línea ({events}M líneas / {bytes})',
    inspectLabel: 'Comparar',
    recommitTableAria: 'Tabla de empate al reajustar cuota de Datadog el mes siguiente',
    colIndexedEvents: 'Líneas buscables (con 300 GB)',
    colDdRecommit: 'Datadog ajustado mes sig.',
    colSzStandalone: 'SigNoz solo logs',
    colDdLocked: 'Datadog cuota fija {commit}M',
    bPerEvt: '{bytes} B/línea',
    recommitNoteSSR:
      'Con 300 GB/mes, Datadog iguala a SigNoz ($120.00) solo si tus logs miden ~10 KB de media (30M líneas) Y reajustas tu cuota mensual el mes siguiente. Con cuota fija de 300M, Datadog sigue en $930.00. Si tu cuenta SigNoz ya gasta $40 en métricas/trazas, añadir $20 de logs solo suma +$11.00 sobre el mínimo de $49.',
    recommitNoteRuntime:
      'Con 300 GB/mes, Datadog iguala a SigNoz ($120.00) solo con logs de ~10 KB (30M líneas) Y reajustando cuota el mes siguiente. Con tu cuota fija de {commit}M, un pico no reduce el gasto comprometido. En cuentas SigNoz existentes: max($49, previo + nuevo) − max($49, previo), p. ej. $40 + $20 = +$11.00.'
  },
  crossover: {
    sectionAria: 'Punto donde las búsquedas encarecen OpenObserve frente a Datadog',
    heading: 'Cuándo buscar muchos logs hace que OpenObserve cueste más que Datadog',
    meta: 'Ejemplo: 300 GB/mes · 60M líneas · $0 cuota prepagada Datadog',
    intro:
      'OpenObserve es más barato al ingerir ($0.70/GB), pero cobra $0.01 por cada GB que escanean tus paneles y búsquedas. Con 300 GB y 60M líneas sin cuota prepagada de Datadog, OpenObserve supera a Datadog ($255.00) al pasar de 4,500 GB escaneados al mes — mientras SigNoz cobra $0 por búsquedas y sigue en $120.00.',
    plateTitle: 'Factura 30 días ($) vs. datos escaneados al mes (GB)',
    plateRight: 'Empate: 4,500 GB ($255.00)',
    svgAria: 'Gráfico donde OpenObserve supera a Datadog bajo demanda al pasar de 4,500 GB y $255',
    svgDdLabel: 'Datadog sin cuota $255.00',
    svgCrossLabel: 'Empate: 4,500 GB',
    svgSlopeLabel: '+$15 por 1,500 GB escaneados',
    tableAria: 'Puntos de comparación por volumen escaneado',
    colQueryScan: 'Escaneo mensual',
    colOO: 'OpenObserve',
    colDd: 'Datadog (sin cuota)',
    colDiff: 'OO frente a DD',
    colSzRef: 'SigNoz ($0 consulta)',
    loadAria: 'Cargar ejemplo de escaneo en la calculadora principal',
    loadBtn: 'Probar {q} GB escaneados',
    note: 'Cada 1,500 GB extra escaneados por paneles o consultas añaden +$15.00 en OpenObserve. Pulsa cualquier botón arriba para cargar ese escenario.'
  },
  drills: {
    sectionAria: 'Otras dos sorpresas habituales en facturas de observabilidad',
    heading: 'Otras dos sorpresas frecuentes: tope de asientos y scrape rápido de métricas',
    meta: 'Calculadoras independientes con tarifas oficiales (no se suman a los logs arriba)',
    nr: {
      title: 'Salto del 6.º asiento Full en New Relic (5 → 6 plazas)',
      intro:
        'New Relic Standard limita los usuarios con acceso completo a 5 plazas ($406/mes). Dar acceso completo a un 6.º ingeniero obliga a pasar toda la organización a Pro ($2,094+/mes) — salvo que ese 6.º miembro use un asiento Core limitado de $49 ($455/mes).',
      shareBtn: 'Compartir New Relic',
      svgAria: 'Diagrama del salto de New Relic de $406 por 5 asientos Standard a $2,094+ en Pro por 6',
      svg5Std: '5 plazas: $406',
      svg6Cap: '6.ª plaza Full bloqueada en Standard (máx. 5)',
      svgProDelta: 'Salto obligatorio a Pro: +$1,688/mes (+416%) mín.',
      svgStdFoot: 'Standard (solo asientos)',
      svgProFoot: '6 plazas Pro: $2,094 Anual · $2,345.28 Mensual · $2,512.80 PAYG',
      presetsAria: 'Tamaños de equipo en New Relic',
      p5: '5 Std ($406)',
      p6Std: '6.º asiento (Tope)',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 Pro ($2,094+)',
      editionLabel: 'Plan',
      editionAria: 'Nivel de plan New Relic',
      optStd: 'Standard (máx. 5 Full)',
      optPro: 'Plan Pro',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Quitar un usuario Full',
      incFullAria: 'Añadir un usuario Full',
      fullAria: 'Usuarios Full',
      decCoreAria: 'Quitar un usuario Core',
      incCoreAria: 'Añadir un usuario Core',
      coreAria: 'Usuarios Core',
      perMo: '/ mes',
      stdTag: 'Standard · {full} Full, {core} Core',
      proTag: 'Plan Pro · {full} Full, {core} Core',
      overLimitStamp: 'TOPE PLAN STANDARD: MÁX. 5 USUARIOS FULL',
      switchProBtn: 'Ver coste en Pro ({full} Full) →',
      overLimitMsg:
        'New Relic Standard permite como máximo {max} usuarios Full y no deja mezclar plazas Standard y Pro en una cuenta. Debes subir todos los asientos Full a Pro o asignar un asiento Core limitado de $49.',
      altPrefix: 'Opción más barata: ',
      tryCoreBtn: 'Probar 5 Full + 1 Core ({amount})',
      stdNoteSSR:
        '{formula}. El 6.º usuario Full toca el techo de 5 plazas de Standard (nunca asumimos una subida automática); pasar los 6 a Pro cuesta de $2,094.00/mes (anual) a $2,512.80/mes (pago por uso). Alternativa con permisos limitados: 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. Alternativa con permisos limitados: 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. Solo asientos de usuario (excluye ingesta de datos sobre 100 GB gratis).',
      proTableAria: 'Opciones de pago New Relic Pro',
      colCadence: 'Modalidad de pago Pro',
      colMonthly: 'Factura mensual asientos',
      colDeltaVs5: 'Salto vs. 5 Std',
      proCadences: {
        annualMonthlyEquiv: 'Pro Anual por adelantado (equiv. mes)',
        monthlyBilling: 'Pro Facturación mensual',
        payAsYouGo: 'Pro Pago por uso (Pay-As-You-Go)'
      },
      perSeat: '/plaza',
      proNotePrefix: 'Alternativa con permisos limitados: 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ Enlaces oficiales de precios (New Relic)',
      invalidStamp: 'REVISAR VALOR'
    },
    gf: {
      title: 'Multiplicador por scrape cada 15s en Grafana (60s → 15s)',
      intro:
        'Grafana Cloud Pro incluye 10,000 series gratis asumiendo que Prometheus recolecta cada 60 segundos (1 punto/min). Bajar scrape_interval a 15s envía 4× más puntos por minuto — convirtiendo 8,000 series gratuitas en 32,000 series facturables (+$143/mes) sin añadir ni una métrica nueva.',
      shareBtn: 'Compartir Grafana',
      svgAria: 'Medidor que muestra las series de Grafana Cloud superando las 10k gratis al recolectar cada 15s',
      svgIncluded: '10k Gratis',
      svgBillable: '{n} fact.',
      svgPreview15s: 'Cada 15s: 32k fact. → +$143/mes',
      svgExcess: '+{excess} sobre límite → {cost}/mes',
      svgWithinFree: 'Dentro de 10k gratis (15s facturaría 32k / +$143)',
      svgSeriesAxis: '50k series',
      presetsAria: 'Intervalos de scrape de Prometheus',
      p60: '60s · 1× ($0)',
      p30: '30s · 2× ($39)',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'Series activas de métricas (P95)',
      intervalLabel: 'Scrape cada (seg.)',
      lblDpm: 'Puntos / Min (DPM)',
      lblBillable: 'Series facturables',
      lblExcess: 'Sobre 10k gratis',
      lblCost: 'Excedente est.',
      formulaNoteSSR:
        'Cálculo: {formula} × $6.50/1k = {cost}. Bajar a 15s eleva las series facturables a {bill15} ({exc15} sobre lo incluido) → {cost15}/mes al tramo inicial. Excluye cuota Pro de $19.00 y descuentos por volumen.',
      formulaNoteRuntime:
        'Cálculo: {formula} × $6.50/1k = {cost}. Volver scrape_interval a 60s devuelve este excedente a $0 de inmediato. Excluye cuota Pro de ${fee} y descuentos.',
      sourcesToggle: '▸ Enlaces oficiales de precios (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Tarifas regionales de ingesta de Better Stack',
    heading: 'Tarifas de ingesta de logs de Better Stack por región (solo ingesta)',
    meta: '{ingested} GB enviados − {free} GB ({days}d) gratis = {billable} GB facturables · total 30d omitido',
    intro:
      'Better Stack cobra distinto por GB según la región ($0.10 Europa, $0.15 EE. UU., $0.35 Singapur tras 3 GB gratis). Mostramos solo la ingesta verificada y dejamos en blanco el almacenamiento y total a 30 días porque la documentación pública no aclara cómo se prorratean los logs entre meses.',
    inputLabel: 'Volumen mensual de logs (GB)',
    inputHint: 'Primeros 3 GB gratis descontados automáticamente (303 → 300 GB)',
    tableAria: 'Tarifas regionales de ingesta de logs de Better Stack',
    colRegion: 'Región',
    colIngestRate: 'Precio ingesta',
    colBillable: 'GB factur.',
    colIngestFee: 'Coste ingesta',
    colRetentionList: 'Tarifa almacenamiento',
    colRetentionFee: 'Almac. 30d',
    colTotal30d: 'Total 30d',
    gbMoUnit: '/ GB-mes',
    unverifiedRefused: 'Sin total (regla no verificada)',
    unverifiedNote:
      'Por qué almacenamiento y total 30d quedan en blanco: la web y API pública de Better Stack confirman el precio por GB de ingesta, pero no publican reglas comprobadas en factura para el primer mes ni el arrastre entre meses. Preferimos dejarlo en blanco antes que adivinar.',
    sourcesToggle: '▸ Enlaces oficiales de precios (Better Stack)',
    regions: {
      US: 'Estados Unidos',
      EU: 'Europa',
      SG: 'Singapur'
    }
  },
  statusLabels: {
    reproducible: '● Tarifa pública oficial',
    conditional: '◐ Supuesto de plan estándar',
    partial_only: '○ Parcial — falta un dato',
    over_limit: '▲ Supera el tope del plan',
    invalid: '▲ Revisa el valor'
  },
  errors: {
    bannerPrefix: 'Error en entrada o enlace:',
    staleStamp: 'Mostrando últimos datos válidos',
    replayFailedPrefix: 'No se pudo cargar el enlace compartido: ',
    unsupportedVersion: 'Versión de enlace no compatible "{got}" (esperada v={expected}). Carga detenida.',
    unavailableRevision: 'La revisión de precios "{got}" no está cargada (actual "{expected}"). No sustituimos tarifas en silencio.',
    disallowedParam: 'Parámetro URL desconocido: "{key}"',
    duplicateParam: 'Parámetro URL duplicado: "{key}"',
    malformedSegment: 'Segmento URL mal formado: "{seg}"',
    invalidEncoding: 'Codificación URL inválida en #fragment',
    duplicateIncQuery: 'Parámetros de búsqueda en conflicto: se pasaron "iq" e "incQ"',
    commitRequired: 'committedM: obligatorio (escribe 0 si no tienes cuota prepagada en Datadog)',
    fieldRequiredInt: '{field}: introduce un número entero',
    fieldNonNegInt: '{field}: introduce 0 o un entero positivo',
    fieldOutOfRange: '{field}: número fuera del rango admitido',
    fieldRequired: '{field}: obligatorio',
    windowExceeds: 'spikeWindowHours: no puede superar {max} horas en un mes de 30 días',
    factorMin: 'spikeFactor: el multiplicador debe ser 1 o mayor',
    scrapePositive: 'scrapeIntervalSec: el intervalo debe ser mayor que 0 segundos',
    fieldNegative: '{field}: no se admiten números negativos',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: 'Preguntas frecuentes y alcance',
    heading: 'Preguntas frecuentes y qué incluye',
    meta: 'Explicación directa sobre tarifas, supuestos y privacidad',
    items: [
      {
        name: '¿Qué calcula OverageIndex y es gratuito?',
        answer:
          'OverageIndex es una calculadora gratuita ($0) en navegador y línea de comandos que muestra cuánto cuesta un mes normal de 30 días de logs buscables — y un pico repentino en producción — a tarifas públicas oficiales en Datadog Standard Logs ($0.10/GB ingesta, $3.00/M cuota mensual, $3.75/M excedente), OpenObserve Cloud On-Demand ($0.70/GB ingesta, $0.01/GB escaneado) y SigNoz Cloud Teams ($0.40/GB con mínimo de $49.00/mes), junto con comprobadores para límites de asientos de New Relic, intervalos de Grafana e ingesta regional de Better Stack.'
      },
      {
        name: '¿Por qué mi cuota prepagada de Datadog sigue fija al probar un pico?',
        answer:
          'En un plan mensual activo de Datadog pagas tu cuota reservada incluso si el tráfico baja, y un fallo de 24 horas un martes no renegocia ese mes retroactivamente. Mantener la cuota fija muestra el impacto real a mitad de mes: las líneas extra pagan $3.75/M, mientras que logs más grandes con las mismas líneas solo suman $0.10/GB de ingesta. Para ver qué pasa si ajustas el plan el mes siguiente, abre el panel justo debajo de la tabla.'
      },
      {
        name: '¿Por qué OpenObserve oculta el total cuando marco los GB escaneados como «No sé»?',
        answer:
          'OpenObserve Cloud factura dos partes: $0.70 por GB ingerido más $0.01 por cada GB escaneado al consultar paneles o buscar logs. Fingir que un volumen desconocido es cero haría parecer la factura artificialmente baja — ocultando que escanear 3,000, 4,500 o 6,000 GB sube una factura de 300 GB de $240 a $255 y $270. Al dejarlo en blanco mostramos la ingesta exacta y omitimos el total.'
      },
      {
        name: '¿Por qué quedan en blanco el almacenamiento y total a 30 días de Better Stack?',
        answer:
          'La página de precios y la API JSON pública de Better Stack confirman claramente las tarifas por GB de ingesta ($0.15/GB EE. UU., $0.10/GB Europa, $0.35/GB Singapur tras 3 GB gratis), así que las calculamos directo. Pero su documentación pública no detalla cómo se factura el primer mes ni el arrastre entre meses, así que dejamos el total en blanco hasta verificarlo.'
      },
      {
        name: '¿Se envían mis volúmenes de logs a algún servidor?',
        answer:
          'Nunca. Todo se calcula localmente en la memoria de tu navegador, sin analítica de terceros, sin fuentes externas y con una política Content-Security-Policy (connect-src \'none\') que bloquea salidas de red. Al crear un enlace compartido, los números van tras el # (#v=1&rev=...), que el navegador no envía al servidor — aunque sí quedan visibles en tu historial o donde pegues el enlace.'
      },
      {
        name: '¿Cómo puedo verificar las cuentas sin conexión o avisar de un cambio de precio?',
        answer:
          'Descarga pricing-schemas.json o clona el repositorio y ejecuta node scripts/recompute.mjs en local — usa exactamente el mismo motor de enteros al centavo que la web. Si un proveedor cambia sus tarifas públicas o ves un caso mal calculado, envía la URL oficial y un ejemplo mínimo anonimizado (nunca facturas reales ni IDs de cuenta) a audit@overageindex.com.'
      }
    ]
  },
  methodology: {
    heroH1: 'Cómo calculamos, cobertura y cambios de precios',
    heroDesc:
      'Reglas exactas de cálculo decimal, qué incluimos o dejamos fuera en nueve proveedores de observabilidad, enlaces oficiales y política de independencia.',
    tocAria: 'Secciones de esta página',
    tocTitle: 'En esta página',
    toc: ['1. Cómo funciona el cálculo', '2. Cobertura de 9 proveedores', '3. Cambios de precios', '4. Enlaces oficiales', '5. Independencia y correcciones', '6. CLI y MCP local'],
    s1Title: '1. Cálculo decimal exacto y significado de los estados',
    s1Meta: 'Motor v{engine} · tarifas {rev}',
    s1ProseBefore:
      'Cada factura en OverageIndex se calcula con fracciones racionales BigInt exactas — nunca coma flotante de JavaScript — redondeando al centavo solo al mostrar el resultado. El motor principal solo admite cuatro operaciones transparentes: ',
    s1ProseAnd: ' y ',
    s1ProseEnd: '.',
    s1StatusAria: 'Guía de estados de cálculo',
    s1StatusDescs: {
      reproducible: 'Calculado directamente con tarifas públicas oficiales y todos los datos necesarios.',
      conditional:
        'Cálculo exacto bajo un supuesto de plan declarado claramente (por ejemplo, cuota mensual + excedente de Datadog, o tramo inicial de Grafana sin descuentos por volumen).',
      partial_only:
        'Falta un dato de uso o una regla pública del proveedor (como OpenObserve sin GB escaneados o el arrastre mensual de Better Stack). Mostramos lo verificado y omitimos el total.',
      over_limit:
        'Tus datos superan el tope duro del plan (como > 5 usuarios Full en New Relic Standard o > 750M eventos en Honeycomb Pro). Señalamos el límite sin subir de plan en silencio.',
      invalid:
        'Un valor es negativo, no numérico, fuera de rango o de un enlace incompatible. Mantenemos visibles tus últimos números válidos hasta corregirlo.'
    },
    s1SelfHostedStrong: 'Por qué no hay una fila de «$0 autohospedado»:',
    s1SelfHostedText:
      ' Operar ClickHouse, OpenObserve o SigNoz por tu cuenta en producción no es gratis. Una comparación justa requiere sumar nodos de cómputo, discos NVMe, almacenamiento S3, tráfico entre zonas, actualizaciones y guardias de ingeniería.',
    s2Title: '2. Qué cubrimos (y qué evitamos adivinar) en 9 proveedores',
    s2Meta: 'Revisado {verifiedAt}',
    s2TableAria: 'Tabla de cobertura y exclusiones por proveedor',
    s2Cols: ['Proveedor', 'Dónde aparece', 'Estado', 'Qué se calcula', 'Qué se excluye u omite'],
    coverageRows: {
      Datadog: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Ingesta Standard ($0.10/GB) + líneas buscables 30d ($3.00/M cuota mensual + $3.75/M excedente).',
        excluded: 'Hosts, contenedores, métricas custom, trazas APM, Flex Logs, retenciones 3/7/15d, descuentos negociados.'
      },
      OpenObserve: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Ingesta Cloud bajo demanda ($0.70/GB, retención 30d) + escaneo de búsquedas ($0.01/GB). Omite total sin GB escaneados.',
        excluded: 'Contrato 12 meses ($0.50/GB indicado), retención >30d (+$0.02/GB cada 30d), licencias autohospedadas.'
      },
      SigNoz: {
        placement: 'Tabla principal (Logs 30d)',
        included: 'Cuenta Cloud Teams solo logs: max($49.00, $0.40/GB) con 30 días de retención.',
        excluded: 'Reparto del mínimo de $49 con métricas/trazas en cuentas existentes (fórmula en el panel), planes enterprise.'
      },
      'New Relic': {
        placement: 'Comprobador de asientos (solo plazas)',
        included: 'Tope Standard de 5 Full ($406), totales Pro para 6 plazas ($2,094 / $2,345.28 / $2,512.80) y 5 Full + 1 Core ($455).',
        excluded: 'Ingesta de datos ($0.40 Original / $0.60 Data Plus sobre 100 GB gratis), recargo UE, retención extra, Compute.'
      },
      'Grafana Cloud': {
        placement: 'Comprobador de scrape (métricas)',
        included: 'Fórmula max(P95 active, P95 DPM / 1) − 10k gratis al tramo inicial de $6.50/1k.',
        excluded: 'Descuentos por volumen, cuota Pro de $19, licencias de usuario, Grafana Logs, trazas.'
      },
      'Better Stack': {
        placement: 'Tabla regional (solo ingesta)',
        included: 'Ingesta por uso tras 3 GB gratis: EE. UU. ($0.15/GB), Europa ($0.10/GB), Singapur ($0.35/GB).',
        excluded: 'Almacenamiento y total a 30 días en blanco hasta documentarse el primer mes y arrastre mensual.'
      },
      Honeycomb: {
        placement: 'Sin estimación en dólares',
        included: 'Solo nota de límites: Free hasta 20M/mes; Pro desde $150 (50M) hasta 750M/mes con riesgo de limitación tras 2 meses.',
        excluded: 'Sin cifra en dólares. Los tramos intermedios no son públicos; no extrapolamos linealmente a $3/M.'
      },
      Axiom: {
        placement: 'Fuera de tabla principal',
        included: 'Tarifas Cloud publicadas ($25 base, 1,000 GB ingesta, 100 GB-hours cómputo de consulta, almacenamiento por tramos).',
        excluded: 'Excluido porque factura consultas en GB-horas de cómputo, no derivables de GB de logs ni escaneados.'
      },
      'ClickHouse Observability': {
        placement: 'Pospuesto (en Beta)',
        included: 'Managed Scale lista $0.20/GB sin comprimir con descuento beta temporal del 50 %.',
        excluded: 'A la espera de tarifas GA definitivas y reglas estándar de búsqueda.'
      }
    },
    s3Title: '3. Historial de cambios en tarifas públicas',
    s3Meta: 'Cuándo cambió cada tarifa vs. cuándo la verificamos',
    s3TableAria: 'Historial de cambios de tarifas públicas',
    s3Cols: ['Revisión', 'Detectado', 'Revisado', 'Vigente desde', 'Web actualizada', 'Qué cambió'],
    notStated: 'No indicado',
    revSummaries: {
      '2026-12-23.v1':
        'Verificación inicial de tarifas públicas para tres planes de logs a 30 días, asientos New Relic, scrape de métricas Grafana, ingesta regional Better Stack y tres notas de exclusión/beta.'
    },
    s4Title: '4. Fuentes oficiales de precios',
    s4Meta: '{count} URLs públicas verificadas',
    s4TableAria: 'Fuentes oficiales de precios',
    s4Cols: ['Ref ID', 'Proveedor', 'Página oficial y sección', 'Revisado', 'Notas de verificación'],
    s5Title: '5. Política de independencia y cómo enviar correcciones',
    s5Meta: 'Sin enlaces de afiliados · Cálculos aislados de patrocinios',
    s5IndepStrong: 'Independencia editorial y matemática:',
    s5IndepBefore:
      ' Ningún proveedor puede pagar por aparecer, cambiar el orden o suavizar supuestos. Las filas siguen orden alfabético fijo. Si algún día existe un espacio patrocinado, irá fuera de las tablas, etiquetado como ',
    s5PaidAd: 'Anuncio pagado',
    s5IndepAfter: ', nunca saldrá en exportaciones Markdown y no cargará rastreadores.',
    s5IntakeStrong: '¿Ves un precio desactualizado o un error de fórmula?',
    s5IntakeText:
      ' Envía la URL oficial de precios, región, plan, fecha de revisión y un pequeño ejemplo numérico anonimizado (nunca facturas reales, claves API ni nombres de empresa) a {email}.',
    s6Title: '6. CLI sin conexión y servidor MCP local',
    s6Meta: 'Node >= 18 · Cero dependencias · 100 % sin conexión por stdio',
    s6Intro:
      'Ejecuta exactamente el mismo motor BigInt bloqueado y pricing-schemas.json desde tu terminal o conéctalo a un agente compatible con MCP sin llamadas de red salientes ni telemetría.',
    s6CliLabel: 'Inicio rápido de CLI (JSON, Markdown o texto):',
    s6McpLabel: 'Servidor MCP local por stdio (4 herramientas de solo lectura + recurso de esquema):',
    s6McpNote:
      'Expone audit_log_overage, drill_new_relic_seat_cliff, drill_grafana_metrics_dpm, get_pricing_schemas y overageindex://pricing-schemas/v1 sobre stdio.'
  },
  footer: {
    scopeLabel: 'Alcance y verificación sin conexión:',
    offlineScope:
      'Ventana fija de 30 días (720h) · Tarifas públicas EE. UU. · 100 % logs buscables · Herramienta gratuita ($0), verificable en local con {cli}.',
    disclosureLabel: 'Aviso legal:',
    legalDisclaimer:
      'Estimación independiente; sin afiliación ni respaldo de ningún proveedor listado. Calculado a partir de tarifas públicas para la región, base contractual, volumen y fecha de verificación indicados, cubriendo solo los conceptos enumerados. Excluye descuentos privados, créditos, impuestos, mano de obra de migración y servicios no listados. La medición y el redondeo del proveedor pueden diferir; consulta órdenes de compra y facturas oficiales para importes reales.',
    charterLabel: 'Independencia:',
    charterText:
      'OverageIndex es una calculadora independiente de tarifas públicas. Sin afiliados, sin analítica de rastreo, sin fuentes externas y sin rankings pagados. Correcciones (solo URLs públicas y cifras anonimizadas): {email}.',
    linkSimulator: 'Calculadora',
    linkMethodology: 'Cómo se calcula e historial'
  },
  notFound: {
    kicker: 'HTTP 404 · No encontrado',
    h1: '404 — Página no encontrada',
    body: 'Esa URL no existe en OverageIndex. Vuelve a la Calculadora de factura de logs y picos o revisa Cómo se calcula.',
    btnSimulator: 'Abrir calculadora',
    btnMethodology: 'Cómo se calcula'
  },
  markdown: {
    title: '# OverageIndex — Desglose mensual de logs en la nube (30 días)',
    invalidMsg: '# Desglose OverageIndex\n\nEl escenario no es válido y no puede exportarse.',
    statusLabel: 'Base',
    statusValue: 'Escenario de ejemplo · Tarifas públicas oficiales · Revisado {verifiedAt}',
    revisionLabel: 'Revisión de tarifas',
    engineLabel: 'Motor v{engine}',
    scopeLabel: 'Alcance',
    scopeValue: 'Periodo {days} días ({hours}h) · {region} · {channel} · retención {retention}d · {indexPct}% buscable · {currency}',
    baselineLabel: 'Mes normal',
    baselineValue:
      'Volumen = `{gb} GB`, Líneas buscables = `{events}M`, Cuota fija Datadog = `{commit}M`, Escaneo OpenObserve = `{q}`',
    incidentLabel: 'Escenario con pico',
    incidentValue:
      '{mode} → Volumen = `{gb} GB` (+{extraGb} GB), Líneas = `{events}M` (+{extraEvents}M), Cuota fija = `{commit}M` (sin cambios), Escaneo = `{q}`',
    unknownRefused: 'Sin indicar (total omitido)',
    modeBaseline: 'Mes normal (sin pico)',
    modeSync: 'Pico {hours}h {factor}x (crecen líneas y GB juntos)',
    modePayload: 'Pico {hours}h {factor}x (solo líneas más grandes, mismo total de líneas)',
    mainHeading: '## Comparativa mensual de logs a 30 días (orden alfabético fijo)',
    tableHeaders: ['Plan proveedor', 'Mes normal', 'Mes con pico', 'Coste extra', 'Estado', 'Fórmula (mes con pico)'],
    partialRefused: 'Parcial / Omitido',
    refused: 'Omitido',
    exclusionsHeading: '## Exclusiones y supuestos',
    exclusions: [
      'Solo tarifas públicas oficiales; excluye descuentos privados, créditos, impuestos, egress, migración y señales no listadas (hosts, contenedores, métricas, APM).',
      'Asumir los mismos GB facturables entre proveedores es un supuesto explícito; la compresión y el punto de medición varían.',
      'La cuota mensual de Datadog se mantiene fija durante picos y nunca se renegocia automáticamente.',
      'El mínimo de $49/mes de SigNoz aplica a cuentas solo logs; las cuentas existentes solo pagan el incremento.',
      'OpenObserve requiere GB escaneados en búsquedas; si se omiten, solo muestra ingesta y omite total y diferencia.'
    ],
    sourcesHeading: '## Fuentes públicas oficiales',
    verifiedWord: 'revisado',
    disclaimerHeading: '## Aviso legal',
    offlineLine: 'Verificación local sin conexión: `node scripts/recompute.mjs` · URL canónica: {url}'
  }
};

export default es;
