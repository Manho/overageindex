// Korean (ko) single-source dictionary for OverageIndex v2.0.
// Authentic Korean Cloud / SRE / FinOps terminology.

const ko = {
  meta: {
    code: 'ko',
    slug: 'ko',
    htmlLang: 'ko',
    hreflang: 'ko',
    nativeName: '한국어',
    shortLabel: '한국어',
    homePath: '/ko/',
    methodologyPath: '/ko/methodology/',
    title: 'OverageIndex — 30일 핫 로그 비용 및 트래픽 급증 시뮬레이터',
    methodologyTitle: '산출 방식·적용 범위·개정 이력 — OverageIndex',
    methodologyDescription:
      'OverageIndex의 결정론적 고정소수점 과금 규칙, 8개 벤더 적용 경계표, 공개 정가 개정 이력 및 스폰서 독립성 헌장.',
    notFoundTitle: '404 — 페이지를 찾을 수 없음 — OverageIndex',
    h1: '30일 핫 로그 비용 및 트래픽 급증 시뮬레이터',
    tagline:
      '검증된 공개 정가표, 고정소수점 정밀 연산, 제로 텔레메트리 구조로 30일 전체 인덱싱 핫 로그 요금과 장애 급증 초과 과금을 비교합니다.'
  },
  nav: {
    primaryAria: '기본 탐색',
    simulator: '시뮬레이터',
    methodology: '산출 방식',
    langAria: '언어 선택',
    edition: '합성 예시 · 공개 정가 · 검증일 {verifiedAt}',
    deckPrefix: '고정 30일(720h) · 미국 공개 정가 · 100% 인덱싱 · $0 · 로컬 오프라인 CLI 재계산(',
    deckSuffix: ')'
  },
  hero: {
    clause: {
      p1: '월 기준 수집량 ',
      p2: ' GB·인덱싱 이벤트 ',
      p3: ' M건, Datadog 월간 약정 ',
      locked: '고정',
      p4: ' ',
      p5: ' M건, OpenObserve 쿼리 스캔 ',
      p6: ' GB ',
      p7: ' 조건에서 시뮬레이션:'
    },
    gbAria: '기준 수집량(GB)',
    eventsAria: '인덱싱 이벤트(백만 건)',
    commitAria: '고정 Datadog 월간 약정량(백만 건)',
    queryAria: 'OpenObserve 쿼리 스캔량(GB)',
    unknownPlaceholder: '미상',
    unknownBtn: '미상',
    presetsAria: '트래픽 급증 프리셋',
    preset24Sync: '24h 5× · 이벤트 5×',
    preset24Payload: '24h 5× · 페이로드만',
    preset72Sync: '72h 5× · 이벤트 5×',
    presetBase: '기준치 (0)',
    scenariosAria: '감사 완료 12개 워크로드 시나리오',
    resetBtn: '초기화',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× 재시도 폭주 (이벤트 연동)',
      'json-bloat-24h-payload': '02 · 24h 5× JSON 비대화 (페이로드만)',
      'weekend-loop-72h-sync': '03 · 72h 5× 주말 무한 루프 (이벤트 연동)',
      'steady-baseline-300': '04 · 정상 기준치 (300 GB / 300M)',
      'early-team-80gb-floor': '05 · 초기 팀 80 GB ($49 최소 과금)',
      'signoz-floor-edge-122-5': '06 · SigNoz 최소 과금 경계 (122.5 GB)',
      'ondemand-low-scan-3k': '07 · 온디맨드 저스캔 (Q=3k)',
      'exact-crossover-4-5k': '08 · 정확 교차점 (Q=4.5k, $255)',
      'heavy-dashboard-scan-6k': '09 · 대용량 대시보드 스캔 (Q=6k)',
      'oo-query-unknown-refused': '10 · OO 쿼리량 미상 (합계 거부)',
      'recommit-flip-30m-10kb': '11 · 익월 재약정 역전점 (30M / 10KB)',
      'high-volume-fleet-2400': '12 · 대규모 클러스터 (2,400 GB)'
    }
  },
  verdict: {
    kicker: '동일 +{extraGB} GB 급증 · Datadog 추가 비용',
    syncLabel: '이벤트 건수 5× 연동',
    payloadLabel: '페이로드 크기만 증가',
    overageNote: '+{amount} 초과 과금',
    zeroOverageNote: '$0.00 초과 과금',
    svgAria: 'Datadog 이벤트 5배 연동 대비 페이로드만 증가 시 추가 비용 비교 차트'
  },
  ledger: {
    sectionAria: '30일 핫 로그 대조 원장',
    heading: '별표 A · 30일 전체 인덱싱 핫 로그 비교 (고정 알파벳순)',
    tableAria: '별표 A 30일 핫 로그 원장',
    colVendor: '벤더 및 공개 정가 기준',
    colBase: '기준월 (30일)',
    colInc: '급증월 (30일)',
    colDelta: '증감 (30일) 및 초과 내역',
    scopeReadout: '{gb} GB · {events}M건 · rev {rev}{stale}',
    staleTag: ' · 만료됨',
    formulaToggle: '▸ 계산식 및 검증 출처',
    totalLabel: '합계',
    verifiedPrefix: '검증일',
    totalRefused: '합계 산출 거부',
    refusedQUnknown: '거부 (Q 미상)',
    ingestPrefix: '수집만 {amount}',
    ingestDeltaOnly: '수집 증감 {amount}만 표시',
    floorActive: '$49 최소 과금 적용',
    unknownRefused: '미상 (산출 거부)',
    captionOverage: '+{amount} 온디맨드 인덱싱 초과금',
    captionDdIngestOnly: '수집비만 증가 · $0.00 인덱싱 초과',
    captionLinearIngest: '선형 수집 과금 · 초과 할증 구간 없음',
    captionFloorAbsorbed: '$49 최소 과금 내 흡수',
    captionNoSpike: '트래픽 급증 미적용',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '월간 약정 + 온디맨드 초과 과금 (명시적 가정 조합; 급증 전환 시에도 약정량 고정)',
      'oo.cloud.ondemand':
        '온디맨드 월간 정가 (수집 $0.70/GB + 쿼리 스캔 $0.01/GB; 12개월 $0.50/GB 계약 별도 표기)',
      'signoz.teams.monthly.logsOnly':
        '로그 단독 계정 기준 (계정 전체 월 최소 $49; 기존 타 시그널 사용 시 증분만 부과)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '로그 수집 (Ingest)',
      'dd.logs.standard.monthly:index': '인덱싱 로그 이벤트 (30일)',
      'oo.cloud.ondemand:ingest': '로그 수집 (기본 30일 보관)',
      'oo.cloud.ondemand:query': '쿼리 스캔 데이터량',
      'signoz.teams.monthly.logsOnly:ingest': '로그 수집 및 30일 보관'
    },
    avgBytesDerived: '추정 평균: {base} B/건{inc}',
    avgBytesArrow: ' → {inc} B/건',
    avgBytesNA: '추정 평균: 해당 없음 (0건)',
    inMemoryNote: '브라우저 메모리 전용 · 외부 요청 0건',
    shareBtn: '공유 (#fragment)',
    copyMdBtn: 'Markdown 복사',
    copiedFeedback: '클립보드에 복사되었습니다.',
    manualCopyFeedback: '미리보기 상자에 생성됨 (직접 복사하세요).',
    appliedHashFeedback: '주소창에 #fragment를 적용했습니다 (클라이언트 전용).',
    sharePanelTitle: '클라이언트 URL 프래그먼트 (#fragment) 미리보기:',
    sharePanelNoteBefore: 'RFC 3986에 따라 브라우저는 ',
    sharePanelNoteAfter:
      ' 매개변수를 웹 서버로 전송하지 않습니다. 다만 로컬 방문 기록, 동기화 또는 수신자 기기에 남을 수 있으므로 비밀 키, 고객사명, 비공개 할인율은 입력하지 마세요.',
    shareRoundLabel: '숫자를 정수로 반올림',
    shareDrillsLabel: '드릴 A/B 및 Better Stack 입력 포함',
    sharePreviewAria: '공유 URL 미리보기',
    copyShareBtn: '공유 링크 복사',
    applyHashBtn: '주소창에 #fragment 적용',
    mdPreviewLabel: 'Markdown 대조표 내보내기 (공식 출처·제외 항목·필수 법적 고지 포함):'
  },
  drawers: {
    customSummary: '▸ 사용자 지정 급증 시간 및 장애 시 쿼리 스캔 · 활성: {active} · 장애 시 Q = {q}',
    editLabel: '편집',
    windowLabel: '지속 시간 (0–720h)',
    factorLabel: '배율 (>=1×)',
    modeLabel: '모드',
    modeAria: '급증 모드',
    modeSync: '이벤트 건수 동기 증가',
    modePayload: '페이로드 바이트만 증가 (건수 고정)',
    modeBaseline: '기준치 (급증 없음)',
    modeSyncShort: '이벤트 연동',
    modePayloadShort: '페이로드만',
    modeBaselineShort: '기준치',
    modeBaselineDesc: '0h (기준치)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: '장애 시 OO 쿼리 (GB)',
    unknownText: '미상',
    recommitSummary:
      '▸ 익월 재약정 역전점 (당월 고정 약정 C 불변) · 동등점: {events}M건 ({bytes})',
    inspectLabel: '보기',
    recommitTableAria: '익월 재약정 역전점 표',
    colIndexedEvents: '인덱싱 이벤트 (G=300 GB)',
    colDdRecommit: 'Datadog 익월 재약정 (C=I)',
    colSzStandalone: 'SigNoz 단독',
    colDdLocked: 'Datadog 고정 C={commit}M',
    bPerEvt: '{bytes} B/건',
    recommitNoteSSR:
      'G = 300 GB에서 역전점은 익월 재계약 시에만 30M건(10,000 B/건, $120.00)에 형성됩니다. 300M 약정이 고정된 경우 Datadog은 $930.00을 유지합니다. SigNoz 기존 계정 증분 식: max($49, 기존 + 추가) − max($49, 기존) (예: 기존 $40 + 로그 $20 = +$11.00).',
    recommitNoteRuntime:
      'G = 300 GB에서 역전점은 익월 재계약 시에만 30M건(10,000 B/건, $120.00)에 형성됩니다. 고정 {commit}M 약정 하에서는 급증 시에도 약정이 자동 변경되지 않습니다. SigNoz 기존 계정 증분 식: max($49, 기존 + 추가) − max($49, 기존) (예: 기존 $40 + 로그 $20 = +$11.00).'
  },
  crossover: {
    sectionAria: '쿼리 스캔 교차 분석',
    heading: '별표 A.2 · 쿼리 스캔 교차점 (OpenObserve vs Datadog 온디맨드)',
    meta: '고정 G = 300 GB · I = 60M건 · C = 0M',
    plateTitle: '30일 요금($) 대 쿼리 스캔량(GB)',
    plateRight: '교차점: 4,500 GB ($255.00)',
    svgAria: '4,500 GB 및 $255 지점의 OpenObserve 대 Datadog 온디맨드 요금 교차 그래프',
    svgDdLabel: 'Datadog 온디맨드 $255.00',
    svgCrossLabel: '교차점: 4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: '쿼리 스캔 교차 지점',
    colQueryScan: '쿼리 스캔 (Q)',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO − DD',
    colSzRef: 'SigNoz 참고',
    loadAria: '쿼리 스캔 교차점 불러오기',
    loadBtn: 'Q = {q} GB 적용',
    note: '예시: G = 300 GB, I = 60M건, C = 0 (순수 온디맨드). 쿼리 스캔 +1,500 GB마다 OpenObserve가 +$15.00 증가하며 4,500 GB ($255.00)에서 Datadog과 교차합니다. SigNoz는 $120.00로 일정합니다.'
  },
  drills: {
    sectionAria: '단독 고빈도 과금 절벽 드릴',
    heading: '단독 과금 절벽 · 시트 상한 및 스크랩 주기 증폭',
    meta: '벤더별 독립 정가 드릴 (별표 A 로그 합계에서 제외)',
    nr: {
      title: '드릴 A · New Relic 시트 절벽 (5 → 6)',
      shareBtn: '드릴 A 공유',
      svgAria: 'New Relic 5명에서 6명 풀 유저 전환 시 시트 상한 절벽 도표',
      svg5Std: '5석 Std: $406',
      svg6Cap: '6번째 시트: Standard 상한 초과 (최대 5석)',
      svgProDelta: 'Pro 증분: 최소 +$1,688 (+416%)',
      svgStdFoot: 'Standard (시트만)',
      svgProFoot: 'Pro: 연납 $2,094 · 월납 $2,345.28 · 종량 $2,512.80',
      presetsAria: 'New Relic 시트 프리셋',
      p5: '5석 Std ($406)',
      p6Std: '6석 Std (절벽)',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6석 Pro ($2,094+)',
      editionLabel: '에디션',
      editionAria: 'New Relic 에디션',
      optStd: 'Standard (Full 최대 5명)',
      optPro: 'Pro 에디션',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Full 사용자 수 감소',
      incFullAria: 'Full 사용자 수 증가',
      fullAria: 'Full 사용자 수',
      decCoreAria: 'Core 사용자 수 감소',
      incCoreAria: 'Core 사용자 수 증가',
      coreAria: 'Core 사용자 수',
      perMo: '/ 월',
      stdTag: 'Standard · Full {full}, Core {core}',
      proTag: 'Pro 에디션 · Full {full}, Core {core}',
      overLimitStamp: '한도 초과 · STANDARD 산출 거부',
      switchProBtn: '수동으로 Pro 전환 ({full} Full) →',
      overLimitMsg:
        'Standard 에디션은 Full 사용자 최대 {max}명으로 제한되며 한 계정에서 Standard와 Pro Full 시트를 혼용할 수 없습니다. 명시적으로 Pro로 전환하거나 제한 권한 Core($49/시트)로 배정하세요.',
      altPrefix: '대안 비교: ',
      tryCoreBtn: '5 Full + 1 Core 비교 ({amount})',
      stdNoteSSR:
        '{formula}. 6번째 Full 사용자를 추가하면 Standard 한도를 초과하여 묵시적 업그레이드 없이 산출이 거부됩니다. 명시적 Pro 전환 시 $2,094.00(연납 월환산) / $2,345.28(월납) / $2,512.80(종량제). 제한 권한 참고: 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. 제한 권한 참고: 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. 시트 요금만 포함(데이터 수집비 제외).',
      proTableAria: 'New Relic Pro 결제 주기 옵션',
      colCadence: 'Pro 결제 주기',
      colMonthly: '월 합계',
      colDeltaVs5: '5석 Std 대비 증감',
      proCadences: {
        annualMonthlyEquiv: 'Pro 연납 선결제 (월 환산)',
        monthlyBilling: 'Pro 월간 청구',
        payAsYouGo: 'Pro 종량제 (Pay-As-You-Go)'
      },
      perSeat: '/석',
      proNotePrefix: '제한 권한 참고: 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 검증 출처 (New Relic)',
      invalidStamp: '입력 오류'
    },
    gf: {
      title: '드릴 B · Grafana 스크랩 주기 (60s → 15s)',
      shareBtn: '드릴 B 공유',
      svgAria: 'Grafana Cloud DPM 과금 시리즈 게이지',
      svgIncluded: '10k 기본 포함',
      svgBillable: '과금 {n}',
      svgPreview15s: '15s 예시: 32k → $143/월',
      svgExcess: '+{excess} 초과 → {cost}/월',
      svgWithinFree: '10k 기본 한도 내 (15s → 32k / $143)',
      svgSeriesAxis: '50k 시리즈',
      presetsAria: 'Grafana 스크랩 주기 프리셋',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 활성 시리즈',
      intervalLabel: '주기 (초)',
      lblDpm: '총 DPM',
      lblBillable: '과금 시리즈',
      lblExcess: '초과 (>10k)',
      lblCost: '1구간 초과 추정',
      formulaNoteSSR:
        '계산식: {formula} × $6.50/1k = {cost}. 15s 주기 시 {bill15} 과금(초과 {exc15}) → 월 {cost15} (1구간 예시). $19.00 Pro 플랫폼비 및 볼륨 할인 제외.',
      formulaNoteRuntime:
        '계산식: {formula} × $6.50/1k = {cost}. 60s로 되돌리면 초과분이 즉시 해소됩니다. ${fee} Pro 플랫폼비 및 볼륨 할인 제외.',
      sourcesToggle: '▸ 검증 출처 (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 리전별 수집 참고표',
    heading: '별표 B · Better Stack Telemetry 리전별 수집 정가 참고',
    meta: '{ingested} GB 수집 − 무료 {free} GB / {days}일 = 과금 {billable} GB · 보관비 및 30일 합계 미검증',
    inputLabel: '월간 수집 샘플 (GB)',
    inputHint: '3 GB 무료 할당 차감 (303 → 300 GB 과금)',
    tableAria: 'Better Stack Telemetry 리전별 수집 참고표',
    colRegion: '리전',
    colIngestRate: '수집 단가',
    colBillable: '과금 GB',
    colIngestFee: '수집 요금',
    colRetentionList: '보관 정가',
    colRetentionFee: '30일 보관비',
    colTotal30d: '30일 합계',
    gbMoUnit: '/ GB·월',
    unverifiedRefused: '미검증 (합계 거부)',
    unverifiedNote:
      '보관비와 30일 합계는 미검증으로 표기하고 산출을 거부합니다. 공개 문서에 월 이월 재고, 첫 달 램프업 또는 부분 월 보관 일할 계산에 대한 청구서 검증 규칙이 없기 때문입니다.',
    sourcesToggle: '▸ 검증 출처 (Better Stack)',
    regions: {
      US: '미국',
      EU: '유럽',
      SG: '싱가포르'
    }
  },
  statusLabels: {
    reproducible: '● 공개 정가 검증',
    conditional: '◐ 계약 가정 명시',
    partial_only: '○ 일부 산출 · 합계 거부',
    over_limit: '▲ 플랜 한도 초과',
    invalid: '▲ 입력 오류'
  },
  errors: {
    bannerPrefix: '검증 / 재현 오류:',
    staleStamp: '만료됨 · 직전 유효값 유지',
    replayFailedPrefix: '프래그먼트 재현 실패: ',
    unsupportedVersion: '지원하지 않는 엔진 버전 "{got}" (기대값 v={expected}). 호환되지 않는 규칙으로 재현을 거부합니다.',
    unavailableRevision: '지원하지 않는 정가 개정판 "{got}" (로드됨 "{expected}"). 최신 정가로 임의 대체를 거부합니다.',
    disallowedParam: '허용되지 않는 프래그먼트 매개변수: "{key}"',
    duplicateParam: '중복된 프래그먼트 매개변수: "{key}"',
    malformedSegment: '잘못된 프래그먼트 구문: "{seg}"',
    invalidEncoding: 'URL 프래그먼트의 퍼센트 인코딩이 잘못되었습니다',
    duplicateIncQuery: '장애 쿼리 매개변수 중복: "iq"와 "incQ"가 동시에 존재합니다',
    commitRequired: 'committedM: 필수 입력입니다 (순수 온디맨드는 0을 명시하세요)',
    fieldRequiredInt: '{field}: 정수를 입력하세요',
    fieldNonNegInt: '{field}: 0 이상의 정수를 입력하세요',
    fieldOutOfRange: '{field}: 정수가 허용 범위를 벗어났습니다',
    fieldRequired: '{field}: 필수 입력입니다',
    windowExceeds: 'spikeWindowHours: 30일 주기에서 {max}시간을 초과할 수 없습니다',
    factorMin: 'spikeFactor: 1 이상이어야 합니다',
    scrapePositive: 'scrapeIntervalSec: 0보다 커야 합니다',
    fieldNegative: '{field}: 음수는 허용되지 않습니다',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: '감사 범위 및 자주 묻는 질문',
    heading: '감사 범위 및 자주 묻는 질문',
    meta: 'JSON-LD FAQPage와 1:1 일치',
    items: [
      {
        name: 'OverageIndex는 무엇을 계산하며 이용 요금이 있나요?',
        answer:
          'OverageIndex는 무료($0) 정적 웹·CLI 계산기로, Datadog Standard Logs(수집 $0.10/GB, 월간 약정 $3.00/M, 온디맨드 초과 $3.75/M), OpenObserve Cloud On-Demand(수집 $0.70/GB, 쿼리 스캔 $0.01/GB), SigNoz Cloud Teams($0.40/GB, 월 최소 $49.00)의 30일 전체 인덱싱 핫 로그 비용을 비교하며 New Relic 시트 절벽·Grafana Cloud 스크랩 주기 드릴과 Better Stack 리전 수집표를 제공합니다.'
      },
      {
        name: '트래픽 급증 시뮬레이션 중에도 Datadog 약정량이 고정되는 이유는 무엇인가요?',
        answer:
          '체결된 Datadog 월간 로그 약정은 실제 사용량이 줄어도 전액 청구되며, 일시적 급증으로 당월 계약이 자동 변경되지 않습니다. 약정량을 고정해야 $3.75/M 온디맨드 인덱싱 초과금과 페이로드 크기 증가만의 영향을 정확히 분리할 수 있습니다. 익월 재약정 역전 모델은 별도 접이식 패널에서 확인할 수 있습니다.'
      },
      {
        name: '쿼리 스캔량을 모를 때 OpenObserve가 합계 표시를 거부하는 이유는?',
        answer:
          'OpenObserve Cloud는 $0.70/GB 온디맨드 수집 외에도 스캔된 쿼리 GB당 $0.01를 과금합니다. 미상의 쿼리량을 0으로 처리하면 3,000 / 4,500 / 6,000 GB 기준 $240 / $255 / $270 교차점 같은 핵심 비용 차이가 가려집니다. 따라서 쿼리량이 비어 있으면 수집비만 표시하고 합계와 증감은 거부합니다.'
      },
      {
        name: 'Better Stack의 보관비와 30일 합계가 미검증으로 표시되는 이유는?',
        answer:
          '공개 문서와 Better Stack 가격 API로 리전별 종량 수집 단가(3 GB 무료 차감 후 미국 $0.15/GB, 유럽 $0.10/GB, 싱가포르 $0.35/GB)는 확인되지만, 월간 이월 재고나 첫 달 램프업 보관 과금에 대한 청구서 검증 규칙이 공개되지 않았습니다. 추측 대신 검증 전까지 보관비와 30일 합계 산출을 명시적으로 거부합니다.'
      },
      {
        name: '입력한 워크로드 수치나 사용 데이터가 외부 서버로 전송되나요?',
        answer:
          '아니요. 모든 계산은 브라우저 메모리 내에서만 실행되며 외부 분석 도구와 외부 웹폰트가 없고 Content-Security-Policy로 모든 외부 fetch·XHR 요청을 차단합니다. 사용자가 직접 공유할 때만 매개변수가 클라이언트 URL 해시 프래그먼트(#v=1&rev=...)로 인코딩되며, 브라우저는 이를 서버로 전송하지 않으나 로컬 방문 기록이나 수신자 기기에는 남을 수 있습니다.'
      },
      {
        name: '오프라인에서 계산을 검증하거나 정가 수정을 제보하려면 어떻게 하나요?',
        answer:
          '공개된 pricing-schemas.json 파일과 node scripts/recompute.mjs를 사용해 오프라인에서 센트 단위까지 모든 계산을 재현할 수 있습니다. 공개 정가 변경이나 산출 오류는 공식 출처 URL과 비식별 최소 수치(원본 청구서·계정 식별자 금지)를 첨부해 audit@overageindex.com으로 보내주세요.'
      }
    ]
  },
  methodology: {
    heroH1: '산출 방식·적용 범위·개정 이력',
    heroDesc: '결정론적 고정소수점 과금 규칙, 8개 벤더 적용 경계표, 공개 정가 개정 이력 및 스폰서 독립성 헌장.',
    tocAria: '산출 방식 목차',
    tocTitle: '목차',
    toc: ['1. 산출 기준', '2. 적용 경계', '3. 개정 이력', '4. 공식 출처', '5. 독립성 헌장'],
    s1Title: '1. 결정론적 산출 기준 및 검증 상태 범례',
    s1Meta: '엔진 v{engine} · rev {rev}',
    s1ProseBefore:
      '모든 계산은 중간 반올림과 부동소수점 오차가 없는 정확한 유리수 BigInt 연산으로 수행되며 최종 통화 표시 시에만 센트 단위 반올림(Half-Up)을 적용합니다. 핵심 로그 과금 엔진은 다음 4개의 열거 연산자만 허용합니다: ',
    s1ProseAnd: ' 및 ',
    s1ProseEnd: '.',
    s1StatusAria: '검증 상태 범례',
    s1StatusDescs: {
      reproducible: '필수 입력이 모두 명시되었고 공개 플랜 범위 내이며 공식 공개 정가표와 일치합니다.',
      conditional:
        '명시적으로 공개한 계약 또는 1구간 가정 하에서 결정론적으로 산출됩니다 (예: Datadog 월간 약정+초과, Grafana 할인 전 1구간 요율).',
      partial_only:
        '하나 이상의 필수 입력 또는 과금 규칙이 미검증·미상입니다 (예: OpenObserve 쿼리량 미상, Better Stack 보관비/30일 합계). 확인된 항목만 표시하고 합계와 벤더 간 차이는 거부합니다.',
      over_limit:
        '요청 워크로드가 공개 플랜 한도를 초과합니다 (예: New Relic Standard 5 Full 초과, Honeycomb Pro 750M 초과). 자동 업그레이드 없이 산출을 거부합니다.',
      invalid:
        '음수, 비숫자, 범위 초과, 필수 약정 누락, 미지원 엔진 버전 또는 없는 정가 개정판. 이전 유효 원장을 유지하고 만료 표시를 붙입니다.'
    },
    s1SelfHostedStrong: '셀프호스팅 제외 원칙:',
    s1SelfHostedText:
      ' OverageIndex는 운영 인건비 0원을 가정한 셀프호스팅 기준선을 모델링하지 않습니다. 동등한 셀프호스팅 비교에는 컴퓨트 노드, NVMe/SSD, 오브젝트 스토리지, AZ 간 전송, 백업/복구 훈련 및 온콜 엔지니어링 인건비를 별도로 반영해야 합니다.',
    s2Title: '2. 벤더 적용 경계표 (8개 벤더 + ClickHouse 보류)',
    s2Meta: '검증일 {verifiedAt}',
    s2TableAria: '벤더 적용 경계표',
    s2Cols: ['벤더', '배치 위치', '상태', '포함 범위', '제외 / 산출 거부 경계'],
    coverageRows: {
      Datadog: {
        placement: '주표 (30일 핫 로그)',
        included: 'Standard 로그 수집($0.10/GB) + 30일 인덱싱 이벤트(월간 약정 $3.00/M + 온디맨드 초과 $3.75/M).',
        excluded: '호스트(HWMP/MHP), 컨테이너, 커스텀 메트릭, APM 스팬, Flex Logs, 3/7/15일 보관, 비공개 할인.'
      },
      OpenObserve: {
        placement: '주표 (30일 핫 로그)',
        included: 'Cloud 온디맨드 로그 수집($0.70/GB, 기본 30일 보관) + 명시적 쿼리 스캔량($0.01/GB). 쿼리량 미상 시 합계 거부.',
        excluded: '12개월 계약($0.50/GB 별도 표기), 30일 초과 연장 보관(+$0.02/GB/30일), 셀프호스팅 엔터프라이즈.'
      },
      SigNoz: {
        placement: '주표 (30일 핫 로그)',
        included: 'Cloud Teams 로그 단독 계정: 30일 보관 max($49.00, $0.40/GB).',
        excluded: '멀티 시그널 공유 최소 과금 배분(증분 공식 별도 표기), 메트릭 샘플, 트레이스, 스타트업/엔터프라이즈 플랜.'
      },
      'New Relic': {
        placement: '단독 드릴 A (시트만)',
        included: 'Standard 5 Full 상한($406), 명시적 Pro 업그레이드($2,094 / $2,345.28 / $2,512.80), 5 Full + 1 Core($455) 비교.',
        excluded: '데이터 수집비(100 GB 무료 초과분 $0.40 Original / $0.60 Data Plus), EU 할증, 연장 보관, Compute 과금.'
      },
      'Grafana Cloud': {
        placement: '단독 드릴 B (메트릭 DPM)',
        included: '정상 활성 시리즈 과금식 max(P95 active, P95 DPM / included DPM) − 10k 및 1구간 예시 요율($6.50/1k).',
        excluded: '볼륨 구간 할인, $19 Pro 플랫폼비, 활성 사용자 시트, Grafana Logs 처리/쓰기/보관/쿼리 초과, 트레이스.'
      },
      'Better Stack': {
        placement: '리전 참고표 (수집만)',
        included: '3 GB 무료 차감 후 종량 수집: 미국 $0.15/GB, 유럽 $0.10/GB, 싱가포르 $0.35/GB.',
        excluded: '30일 보관비와 30일 합계는 월 이월 및 첫 달 램프업 청구서 증빙 전까지 미검증으로 산출 거부.'
      },
      Honeycomb: {
        placement: '금액 비교 제외',
        included: '할당량 위험 고지만 제공: Free 20M/월 상한, Pro $150(50M)~최대 750M/월(2개월 연속 초과 시 스로틀링 위험).',
        excluded: '달러 추정 제외. Pro 중간 구간 및 초과 단가 미공개로 $3/M 선형 외삽 엄격 금지.'
      },
      Axiom: {
        placement: '주표 제외',
        included: '공개 Cloud 구조($25 플랫폼비, 1,000 GB 수집·100 GB-hours 쿼리 포함, 계층 압축 스토리지) 투명 공개.',
        excluded: '쿼리 과금 단위가 연산 GB-hours여서 스캔 GB나 수집량으로 환산 불가능하므로 30일 로그 주표에서 제외.'
      },
      'ClickHouse Observability': {
        placement: '보류 (Beta)',
        included: 'Managed Scale 비압축 로그 정가 $0.20/GB(임시 50% 베타 할인 적용 중).',
        excluded: 'GA 정식 정가 및 표준 검색 한도 확정 전까지 모델링 보류.'
      }
    },
    s3Title: '3. 공개 정가 개정 이력',
    s3Meta: '발견일·검증일·벤더 발효일 구분 기록',
    s3TableAria: '공개 정가 개정 이력',
    s3Cols: ['개정판', '발견일', '검증일', '벤더 발효일', '사이트 갱신일', '요약'],
    notStated: '미기재',
    revSummaries: {
      '2026-12-23.v1':
        '30일 핫 로그 주표 3개 플랜, 단독 과금 드릴 2건, 리전 수집 참고표 1건, 제외/보류 벤더 3건의 공개 정가 최초 수집 및 검증.'
    },
    s4Title: '4. 검증된 공식 출처 레지스트리',
    s4Meta: '등록된 공개 URL {count}건',
    s4TableAria: '검증된 공식 출처 레지스트리',
    s4Cols: ['참조 ID', '벤더', '공식 출처 및 항목', '확인일', '감사 메모'],
    s5Title: '5. 스폰서 독립성 헌장 및 오픈소스 정정 접수',
    s5Meta: '광고와 계산 로직 간 엄격한 분리',
    s5IndepStrong: '계산 독립성:',
    s5IndepBefore:
      ' 벤더 포함 여부, 알파벳순 정렬, 수식, 검증 등급, 오류 정정은 모든 상업적 이해관계로부터 철저히 분리됩니다. 향후 유료 게재가 도입되더라도 계산표와 물리적으로 분리하고 ',
    s5PaidAd: '유료 광고',
    s5IndepAfter: '로 명시하며 Markdown 내보내기에서 제외하고 추적 픽셀이나 워크로드 전송을 일절 두지 않습니다.',
    s5IntakeStrong: '정정 제보:',
    s5IntakeText:
      ' 공개 정가 변경, 과금 예외 사례 또는 수식 불일치를 발견하시면 공식 벤더 URL, 리전, 계약 기준, 검증일 및 비식별 최소 수치(원본 청구서·API 키·고객 식별자 금지)를 {email}로 보내주세요.'
  },
  footer: {
    disclosureLabel: '법적 고지:',
    legalDisclaimer:
      '본 결과는 독립적인 추정치이며 명시된 어떤 벤더와도 제휴하거나 보증받지 않았습니다. 명시된 리전, 계약 기준, 사용량 및 검증일 기준의 공개 정가표로 열거된 항목만 계산하며 비공개 할인, 크레딧, 세금, 마이그레이션 인건비 및 미기재 서비스는 제외됩니다. 실제 벤더 계량 및 반올림 규칙은 다를 수 있으므로 공식 주문서와 청구서를 확인하세요.',
    charterLabel: '독립성 헌장:',
    charterText:
      'OverageIndex는 독립 공개 정가표 감사 도구로 운영됩니다. 제휴 링크, 추적 스크립트, 외부 폰트, 유료 순위가 없습니다. 정정 제보(공식 출처 링크 및 비식별 수치만): {email}.',
    linkSimulator: '시뮬레이터',
    linkMethodology: '산출 방식 및 개정 이력'
  },
  notFound: {
    kicker: 'HTTP 404 · 페이지 없음 · noindex',
    h1: '404 — 페이지를 찾을 수 없습니다',
    body: '요청하신 경로가 OverageIndex에 존재하지 않습니다. 30일 핫 로그 비용 및 트래픽 급증 시뮬레이터 또는 산출 방식·개정 이력으로 돌아가세요.',
    btnSimulator: '시뮬레이터 열기',
    btnMethodology: '산출 방식 및 개정 이력'
  },
  markdown: {
    title: '# OverageIndex — 30일 핫 로그 대조 시트',
    invalidMsg: '# OverageIndex 대조 시트\n\n시나리오가 유효하지 않아 내보낼 수 없습니다.',
    statusLabel: '상태',
    statusValue: '합성 예시 · 공개 정가 · 검증일 {verifiedAt}',
    revisionLabel: '스키마 개정판',
    engineLabel: '엔진 v{engine}',
    scopeLabel: '범위',
    scopeValue: '{days}일 주기({hours}h) · {region} · {channel} · {retention}일 보관 · {indexPct}% 인덱싱 · {currency}',
    baselineLabel: '기준 입력',
    baselineValue:
      '수집 = `{gb} GB`, 인덱싱 이벤트 = `{events}M`, 고정 Datadog 약정 = `{commit}M`, OpenObserve 쿼리 스캔 = `{q}`',
    incidentLabel: '급증 시나리오',
    incidentValue:
      '{mode} → 수집 = `{gb} GB` (+{extraGb} GB), 인덱싱 이벤트 = `{events}M` (+{extraEvents}M), 고정 약정 = `{commit}M`(변동 없음), 쿼리 스캔 = `{q}`',
    unknownRefused: '미상 (산출 거부)',
    modeBaseline: '기준치 (급증 없음)',
    modeSync: '{hours}h {factor}x 급증 (이벤트 건수 동기 증가)',
    modePayload: '{hours}h {factor}x 급증 (페이로드 바이트만 증가, 건수 고정)',
    mainHeading: '## 주요 30일 핫 로그 비교 (고정 알파벳순)',
    tableHeaders: ['벤더 플랜', '기준월 (30일)', '급증월 (30일)', '급증 증감', '상태', '계산식 (급증월)'],
    partialRefused: '일부 / 거부',
    refused: '거부',
    exclusionsHeading: '## 제외 항목 및 가정',
    exclusions: [
      '공개 정가만 적용하며 비공개 엔터프라이즈 할인, 약정 크레딧, 세금, 송신(Egress) 요금, 마이그레이션 인건비 및 미기재 시그널(호스트·컨테이너·메트릭·APM 트레이스)은 제외합니다.',
      '벤더 간 동일한 과금 수집 GB 적용은 명시적 모델링 가정이며, 실제 압축률과 계량 지점은 벤더마다 다릅니다.',
      'Datadog 월간 약정은 급증 전환 시에도 고정되며 자동 재계약되지 않습니다.',
      'SigNoz 월 최소 과금 $49는 로그 단독 계정 기준이며 기존 멀티 시그널 계정은 증분만 부담합니다.',
      'OpenObserve는 명시적 쿼리 스캔 GB가 필요하며 미상 시 수집비만 표시하고 합계·증감을 거부합니다.'
    ],
    sourcesHeading: '## 공식 공개 출처',
    verifiedWord: '검증일',
    disclaimerHeading: '## 법적 고지',
    offlineLine: '오프라인 재계산: `node scripts/recompute.mjs` · 정규 URL: {url}'
  }
};

export default ko;
