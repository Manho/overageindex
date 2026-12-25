// Korean (ko) single-source dictionary for OverageIndex v2.0.
// Natural Korean engineer voice: zero bureaucratic schedules/drills, zero punitive refusal phrasing, 100% rate-card precision.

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
    title: 'OverageIndex — 클라우드 로그 월 요금·장애 급증 계산기',
    methodologyTitle: '계산 방식·포함 범위·가격 변경 이력 — OverageIndex',
    methodologyDescription:
      'OverageIndex의 정확한 고정소수점 요금 계산 규칙, 9개 벤더 포함·제외 범위, 공개 정가 변경 이력 및 독립성 원칙.',
    notFoundTitle: '404 — 페이지를 찾을 수 없음 — OverageIndex',
    h1: '클라우드 로그 월 요금·장애 급증 계산기',
    tagline:
      'API 재시도 폭주나 거대한 JSON 출력 버그가 30일 검색 가능 클라우드 로그 월 요금에 얼마를 더하는지 Datadog·OpenObserve·SigNoz 공식 정가로 바로 비교합니다. 데이터 업로드 없음.'
  },
  nav: {
    primaryAria: '기본 탐색',
    simulator: '요금 계산기',
    methodology: '계산 방식·출처',
    langAria: '언어 선택',
    edition: '예시 시나리오 · 공식 공개 정가 · {verifiedAt} 확인',
    deck: '하루짜리 재시도 폭주나 비대한 JSON 버그가 30일 검색 가능 로그 요금을 Datadog·OpenObserve·SigNoz에서 얼마나 늘리는지 바로 확인하세요.'
  },
  film: {
    triggerLabel: '33초 요금 급증 데모 보기',
    triggerNote: '동일 출처 MP4 · 클릭 시에만 로드',
    dialogTitle: '33초 만에 보는 로그 요금 급증 원리',
    dialogMeta: '시나리오 01 · 38.5× 격차 · 동일 출처 재생 · 외부 전송 없음',
    closeLabel: '닫기',
    closeAria: '데모 영상 창 닫기',
    videoAria: 'OverageIndex 33초 요금 급증 데모 영상',
    noSupport: '현재 브라우저는 인라인 MP4 재생을 지원하지 않습니다.'
  },
  hero: {
    inputs: {
      gbLabel: '평소 월간 로그 용량',
      gbUnit: 'GB/월',
      gbHint: '장애 없는 평범한 30일 동안 서비스에서 전송하는 총 로그 크기',
      eventsLabel: '평소 검색 가능 로그 줄 수',
      eventsUnit: '백만 줄 (M)',
      eventsHint: '30일간 검색 가능하게 보관하는 로그 건수 (1줄 약 1 KB 기준 300 GB ≈ 300M)',
      commitLabel: 'Datadog 월간 선약정 한도',
      commitUnit: 'M 고정',
      commitHint: '월초에 미리 약정한 줄 수 한도. 월중 급증에도 계약은 안 바뀌며 초과 단가가 적용됩니다',
      queryLabel: '월간 로그 검색 스캔량 (OpenObserve)',
      queryUnit: 'GB/월',
      queryHint: '대시보드와 장애 조회 시 스캔하는 데이터량 (모르면 오른쪽 ‘모름’ 클릭)'
    },
    gbAria: '평소 월간 로그 용량(GB)',
    eventsAria: '평소 검색 가능 로그 줄 수(백만 건)',
    commitAria: '고정된 Datadog 월간 선약정 한도(백만 건)',
    queryAria: 'OpenObserve 월간 검색 스캔량(GB)',
    unknownPlaceholder: '모름',
    unknownBtn: '모름',
    presetsAria: '장애 트래픽 급증 프리셋',
    preset24Sync: '24h · 로그 줄 수 5×',
    preset24Payload: '24h · 단일 로그 크기 5×',
    preset72Sync: '72h · 주말 루프 5×',
    presetBase: '평소 정상월 (급증 없음)',
    scenariosAria: '12가지 실무 워크로드 예시',
    scenarioCustom: '사용자 지정 값 (프리셋 선택)',
    resetBtn: '초기화',
    scenarios: {
      'retry-storm-24h-sync': '01 · API 재시도 폭주: 24시간, 로그 줄 수 5배',
      'json-bloat-24h-payload': '02 · 거대 JSON 출력 버그: 24시간, 1줄 크기 5배',
      'weekend-loop-72h-sync': '03 · 주말 무한 루프 방치: 72시간, 줄 수 5배',
      'steady-baseline-300': '04 · 평온한 정상월: 300 GB / 300M줄 (급증 없음)',
      'early-team-80gb-floor': '05 · 소규모 팀 80 GB (SigNoz $49 최소 요금)',
      'signoz-floor-edge-122-5': '06 · SigNoz $49 최소 요금 분기점 (122.5 GB)',
      'ondemand-low-scan-3k': '07 · 선약정 없음 · 검색 적음 (월 3,000 GB)',
      'exact-crossover-4-5k': '08 · 검색 비용 동률점: OO = DD (4,500 GB, $255)',
      'heavy-dashboard-scan-6k': '09 · 대시보드 고빈도 조회 (월 6,000 GB)',
      'oo-query-unknown-refused': '10 · 검색 스캔량 모름 (OO 합계 미표시)',
      'recommit-flip-30m-10kb': '11 · 1줄 10 KB 큰 로그 (30M줄 · 익월 동률점)',
      'high-volume-fleet-2400': '12 · 대규모 운영 클러스터 (2,400 GB / 2,000M 약정)'
    }
  },
  verdict: {
    kicker: '똑같이 +{extraGB} GB 늘었는데 · Datadog 추가 요금 차이',
    syncLabel: '로그 줄 수 5× (재시도 폭주)',
    payloadLabel: '단일 크기 5× (거대 JSON)',
    overageNote: '줄 수 초과 +{amount} 포함',
    zeroOverageNote: '줄 수 초과 $0.00',
    plainExplain:
      'SigNoz($0.40/GB)와 OpenObserve($0.70/GB)는 용량(GB) 기준이라 +40 GB가 늘면 언제나 +$16 또는 +$28입니다. 반면 Datadog은 수집 $0.10/GB 외에 선약정 한도를 넘긴 검색 로그에 100만 줄당 $3.75(약정가 $3.00 대비 +25%)를 부과해, 4,000만 줄이 더 쌓이면 수집 +$4 위에 초과 요금 +$150이 붙습니다.',
    svgAria: 'Datadog 로그 줄 수 5배 대비 단일 로그 크기 5배 추가 요금 비교 막대 그래프'
  },
  glossary: {
    summary: '클라우드 로그 요금이 낯선가요? 30초 핵심 용어 4가지',
    toggleLabel: '펼쳐보기',
    closeLabel: '접기',
    items: [
      {
        term: '1. 로그 용량(GB) vs 검색 가능 줄 수(M)',
        body: '클라우드 로그는 크게 두 방식으로 과금합니다. 전송한 총 용량(GB) 기준과, 30일간 검색되는 로그 건수(M = 100만 줄, 공식 명칭 Indexed Events) 기준입니다. 짧은 로그가 쏟아지면 용량은 작아도 줄 수 요금이 빠르게 불어납니다.'
      },
      {
        term: '2. 월간 선약정 한도(Commit)와 초과 단가',
        body: 'Datadog Standard Logs(30일 보관)는 월초에 줄 수 한도를 $3.00/M에 미리 약정하며 덜 써도 전액 청구됩니다. 장애로 한도를 넘긴 추가 줄 수에는 온디맨드 초과 단가 $3.75/M(+25%)가 적용됩니다.'
      },
      {
        term: '3. 줄 수 급증 vs 한 줄 크기 비대화',
        body: '재시도 루프는 로그 줄 수 자체를 5배로 늘려 약정 한도를 돌파합니다. 반면 큰 JSON을 한 줄에 잘못 찍으면 용량만 5배가 되고 줄 수는 그대로라 줄 수 초과 요금은 $0입니다.'
      },
      {
        term: '4. 검색 스캔량(Query GB)과 월 최소 요금',
        body: 'OpenObserve는 수집 단가가 $0.70/GB로 낮은 대신 대시보드나 검색 시 스캔한 데이터 1 GB당 $0.01를 받습니다. SigNoz는 줄 수·검색 비용 없이 $0.40/GB 단일 요율이지만 계정 전체에 월 $49 최소 요금이 있습니다.'
      }
    ]
  },
  ledger: {
    sectionAria: '30일 검색 가능 로그 월 요금 비교표',
    heading: '30일 검색 가능 로그 월 요금 비교 (Datadog · OpenObserve · SigNoz)',
    tableAria: '30일 클라우드 로그 월 요금 비교표',
    colVendor: '벤더 및 과금 방식',
    colBase: '평소 정상월',
    colInc: '장애 급증월',
    colDelta: '장애로 더 나온 비용',
    scopeReadout: '장애월: {gb} GB · {events}M줄 · 정가 {rev}{stale} · A–Z순',
    staleTag: ' · 입력 오류(이전 값)',
    formulaToggle: '▸ 계산식 및 공식 가격 페이지 보기',
    totalLabel: '합계',
    verifiedPrefix: '확인일',
    totalRefused: '합계 미표시',
    refusedQUnknown: '쿼리 스캔량 입력 필요',
    ingestPrefix: '수집비만: {amount}',
    ingestDeltaOnly: '수집 증가분 {amount}만 표시',
    floorActive: '월 $49 최소 요금 적용',
    unknownRefused: '미입력 (합계 미표시)',
    captionOverage: '줄 수 초과 +{amount} 포함 ($3.75/M)',
    captionDdIngestOnly: '수집 GB만 증가 · 줄 수 초과 $0.00',
    captionLinearIngest: 'GB당 단일 요율 · 초과 할증 없음',
    captionFloorAbsorbed: '월 $49 최소 요금 범위 내',
    captionNoSpike: '평소 정상월 (급증 없음)',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '수집 $0.10/GB + 월 선약정 $3.00/M + 초과 $3.75/M (월중 급증에도 약정 한도 고정)',
      'oo.cloud.ondemand':
        '종량제: 수집 $0.70/GB + 검색 스캔 $0.01/GB (12개월 약정 시 수집 $0.50/GB)',
      'signoz.teams.monthly.logsOnly':
        '단일 $0.40/GB·30일 보관 (계정 월 최소 $49; 기존 메트릭·트레이스 사용분과 $49 합산 공유)'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '로그 수집 ($0.10/GB)',
      'dd.logs.standard.monthly:index': '검색 가능 로그 줄 수 (30일)',
      'oo.cloud.ondemand:ingest': '로그 수집 (30일 보관 포함)',
      'oo.cloud.ondemand:query': '검색 스캔 데이터량',
      'signoz.teams.monthly.logsOnly:ingest': '로그 수집 및 30일 보관'
    },
    avgBytesDerived: '평균 로그 크기: {base} B/줄{inc}',
    avgBytesArrow: ' → {inc} B/줄',
    avgBytesNA: '평균 로그 크기: 해당 없음 (0줄)',
    inMemoryNote: '브라우저 메모리 계산 · 외부 요청 0건',
    shareBtn: '시나리오 링크 공유',
    copyMdBtn: 'Markdown 표 복사',
    copiedFeedback: '클립보드에 복사했습니다.',
    manualCopyFeedback: '아래에 생성되었습니다 (직접 복사하세요).',
    appliedHashFeedback: '주소창에 반영했습니다 (로컬 #fragment 전용).',
    sharePanelTitle: '로컬 공유 링크(#fragment) 미리보기:',
    sharePanelNoteBefore: 'RFC 3986 표준상 브라우저는 ',
    sharePanelNoteAfter:
      ' 뒤의 값을 서버로 보내지 않습니다. 다만 방문 기록이나 공유받은 기기에는 보이므로 회사명이나 비공개 할인 조건은 넣지 마세요.',
    shareRoundLabel: '입력 값을 정수로 반올림',
    shareDrillsLabel: 'New Relic·Grafana·Better Stack 설정도 포함',
    sharePreviewAria: '공유 URL 미리보기',
    copyShareBtn: '링크 복사',
    applyHashBtn: '주소창에 적용',
    mdPreviewLabel: 'Markdown 비용 상세 내보내기 (계산식·공식 출처·법적 고지 포함):'
  },
  drawers: {
    customSummary: '▸ 장애 시간·배율·장애월 검색 스캔량 직접 지정 · 현재: {active} · 검색 = {q}',
    editLabel: '직접 설정',
    windowLabel: '장애 지속 시간 (0–720시간)',
    factorLabel: '트래픽 배율 (>=1×)',
    modeLabel: '급증 시 증가 항목',
    modeAria: '급증 시 무엇이 늘어나는지 선택',
    modeSync: '로그 줄 수와 용량(GB)이 함께 증가',
    modePayload: '한 줄 크기(바이트)만 증가 (줄 수 고정)',
    modeBaseline: '급증 없음 (평소 정상월)',
    modeSyncShort: '줄 수 증가',
    modePayloadShort: '크기 증가',
    modeBaselineShort: '정상월',
    modeBaselineDesc: '0h (급증 없음)',
    modeActiveDesc: '{hours}h × {factor}× ({mode})',
    incQueryLabel: '장애월 OO 검색 스캔 (GB)',
    unknownText: '모름',
    recommitSummary:
      '▸ 다음 달에 Datadog 약정 한도를 다시 맞추면? · 1줄 10 KB 이상(300 GB당 {events}M줄 / {bytes})이어야 SigNoz와 동률',
    inspectLabel: '비교 보기',
    recommitTableAria: '다음 달 Datadog 약정 재조정 시 손익분기표',
    colIndexedEvents: '검색 가능 줄 수 (300 GB 고정)',
    colDdRecommit: 'Datadog 익월 재조정',
    colSzStandalone: 'SigNoz 로그 단독',
    colDdLocked: 'Datadog 현재 {commit}M 약정 유지',
    bPerEvt: '{bytes} B/줄',
    recommitNoteSSR:
      '월 300 GB에서 Datadog이 SigNoz($120.00)와 같아지려면 1줄 평균이 약 10,000 B(총 30M줄)로 크고, 다음 달에 약정 한도를 30M줄로 낮춰 다시 계약해야 합니다. 300M 약정이 묶여 있으면 $930.00가 유지됩니다. 이미 SigNoz에서 메트릭 등에 $40를 쓰는 계정은 $20 로그 추가 시 $49 최소 요금을 넘는 +$11.00만 더 냅니다.',
    recommitNoteRuntime:
      '월 300 GB에서 Datadog이 SigNoz($120.00)와 같아지려면 1줄 평균이 약 10,000 B(30M줄)이고 다음 달에 약정을 재조정해야 합니다. 현재 고정된 {commit}M 약정에서는 월중 급증 시 계약액이 줄어들지 않습니다. 기존 SigNoz 계정 증분식: max($49, 기존 + 추가) − max($49, 기존) (예: $40 + $20 = +$11.00).'
  },
  crossover: {
    sectionAria: 'OpenObserve 대 Datadog 검색 비용 역전 구간',
    heading: '로그 검색이 많아지면 OpenObserve가 Datadog보다 비싸지는 지점',
    meta: '예시: 월 300 GB · 60M줄 · Datadog 선약정 없음 ($0 한도)',
    intro:
      'OpenObserve는 수집 단가가 $0.70/GB로 저렴하지만 대시보드나 검색이 로그를 훑을 때마다 1 GB당 $0.01를 받습니다. 300 GB·60M줄·선약정 없음 기준에서는 월간 검색 스캔량이 4,500 GB($255.00)를 넘기면 Datadog보다 비싸집니다. SigNoz는 검색비가 $0이므로 $120.00로 일정합니다.',
    plateTitle: '30일 총 요금($) 대 월간 검색 스캔량(GB)',
    plateRight: '역전 지점: 4,500 GB ($255.00)',
    svgAria: '4,500 GB와 $255 지점에서 OpenObserve가 Datadog 온디맨드를 역전하는 그래프',
    svgDdLabel: 'Datadog 무약정 $255.00',
    svgCrossLabel: '동률: 4,500 GB',
    svgSlopeLabel: '1,500 GB 스캔당 +$15',
    tableAria: '검색 스캔량별 3사 요금 비교표',
    colQueryScan: '월간 검색 스캔량',
    colOO: 'OpenObserve',
    colDd: 'Datadog (무약정)',
    colDiff: 'OO vs DD 차이',
    colSzRef: 'SigNoz (검색 $0)',
    loadAria: '검색 스캔량 예시를 위 메인 계산기에 불러오기',
    loadBtn: '{q} GB 스캔 적용',
    note: '대시보드나 조회로 1,500 GB를 더 스캔할 때마다 OpenObserve 요금은 +$15.00 올라갑니다. 위 버튼을 누르면 해당 조건이 바로 메인 표에 들어갑니다.'
  },
  drills: {
    sectionAria: '로그 외 자주 겪는 관측 요금 급등 2가지',
    heading: '자주 마주치는 또 다른 요금 함정: 좌석 상한과 고빈도 메트릭 수집',
    meta: '공식 정가 기반 별도 계산기 (위 로그 월 요금에 합산되지 않음)',
    nr: {
      title: 'New Relic 6번째 Full 좌석 요금 급등 (5 → 6명)',
      intro:
        'New Relic Standard는 전체 권한(Full) 엔지니어를 최대 5명(월 $406)으로 제한합니다. 6번째 엔지니어에게도 Full 권한을 주면 조직 전체가 Pro 플랜(월 $2,094 이상)으로 올라가야 합니다. 다만 6번째 팀원에게 제한 권한인 $49 Core 좌석을 주면 월 $455에 맞출 수 있습니다.',
      shareBtn: 'New Relic 계산 공유',
      svgAria: 'New Relic 5명 Standard $406에서 6명 Pro $2,094 이상으로 뛰는 요금 도표',
      svg5Std: '5석 Std: $406',
      svg6Cap: '6번째 Full 좌석: Standard 상한(최대 5명) 초과',
      svgProDelta: 'Pro 전환 증가액: 최소 +$1,688/월 (+416%)',
      svgStdFoot: 'Standard (좌석 요금만)',
      svgProFoot: 'Pro 6석: 연납 $2,094 · 월납 $2,345.28 · 종량 $2,512.80',
      presetsAria: 'New Relic 팀 규모 프리셋',
      p5: '5석 Std ($406)',
      p6Std: '6번째 좌석 (상한 도달)',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6석 Pro ($2,094+)',
      editionLabel: '플랜',
      editionAria: 'New Relic 플랜 등급',
      optStd: 'Standard (Full 최대 5명)',
      optPro: 'Pro 플랜',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Full 사용자 1명 줄이기',
      incFullAria: 'Full 사용자 1명 늘리기',
      fullAria: 'Full 권한 사용자 수',
      decCoreAria: 'Core 사용자 1명 줄이기',
      incCoreAria: 'Core 사용자 1명 늘리기',
      coreAria: 'Core 권한 사용자 수',
      perMo: '/ 월',
      stdTag: 'Standard · Full {full}명, Core {core}명',
      proTag: 'Pro 플랜 · Full {full}명, Core {core}명',
      overLimitStamp: 'STANDARD 플랜 상한: FULL 최대 5명',
      switchProBtn: 'Pro 플랜 비용 보기 ({full} Full) →',
      overLimitMsg:
        'New Relic Standard는 Full 사용자가 최대 {max}명이며 한 계정에서 Standard와 Pro Full 좌석을 섞어 쓸 수 없습니다. 모든 Full 좌석을 Pro로 올리거나 추가 인원에게 제한 권한 $49 Core 좌석을 배정해야 합니다.',
      altPrefix: '비용 절감 대안: ',
      tryCoreBtn: '5 Full + 1 Core 해보기 ({amount})',
      stdNoteSSR:
        '{formula}. 6번째 Full 사용자는 Standard 5석 상한에 걸립니다(자동 업그레이드를 임의로 가정하지 않습니다). 6석 전체를 Pro로 올리면 월 $2,094.00(연납 월환산)~ $2,512.80(종량제)입니다. 제한 권한 대안: 5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}. 제한 권한 대안: 5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '. 좌석 요금만 포함(무료 100 GB 초과 수집비 별도).',
      proTableAria: 'New Relic Pro 결제 방식 비교',
      colCadence: 'Pro 결제 방식',
      colMonthly: '월간 좌석 합계',
      colDeltaVs5: '5석 Std 대비 증가',
      proCadences: {
        annualMonthlyEquiv: 'Pro 연간 선결제 (월 환산)',
        monthlyBilling: 'Pro 월간 청구',
        payAsYouGo: 'Pro 종량제 (Pay-As-You-Go)'
      },
      perSeat: '/석',
      proNotePrefix: '제한 권한 대안: 5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 공식 가격 링크 (New Relic)',
      invalidStamp: '입력값 확인'
    },
    gf: {
      title: 'Grafana 15초 스크레이프 4배 과금 함정 (60초 → 15초)',
      intro:
        'Grafana Cloud Pro의 무료 10,000 메트릭 시리즈는 Prometheus가 60초마다(분당 1포인트) 수집하는 기준입니다. scrape_interval을 15초로 줄이면 분당 전송량이 4배가 되어, 새 메트릭을 하나도 안 늘려도 무료였던 8,000 시리즈가 32,000 과금 시리즈(+$143/월)로 바뀝니다.',
      shareBtn: 'Grafana 계산 공유',
      svgAria: '15초 스크레이프 시 Grafana Cloud 과금 시리즈가 1만 무료 한도를 넘는 게이지',
      svgIncluded: '10k 무료 한도',
      svgBillable: '과금 {n}',
      svgPreview15s: '15초 수집 시 32k 과금 → +$143/월',
      svgExcess: '무료 한도 +{excess} 초과 → {cost}/월',
      svgWithinFree: '10k 무료 한도 내 (15초 변경 시 32k / +$143)',
      svgSeriesAxis: '50k 시리즈',
      presetsAria: 'Prometheus 스크레이프 간격 프리셋',
      p60: '60초 · 1× ($0)',
      p30: '30초 · 2× ($39)',
      p15: '15초 · 4× ($143)',
      p10: '10초 · 6× ($247)',
      seriesLabel: '활성 메트릭 시리즈 (P95)',
      intervalLabel: '수집 간격 (초)',
      lblDpm: '분당 포인트 (DPM)',
      lblBillable: '과금 환산 시리즈',
      lblExcess: '10k 초과분',
      lblCost: '예상 초과 요금',
      formulaNoteSSR:
        '계산식: {formula} × $6.50/1k = {cost}. 수집 간격을 15초로 줄이면 과금 환산이 {bill15}(초과 {exc15})로 늘어 시작 초과 단가 기준 월 {cost15}입니다. $19.00 Pro 기본료와 대량 할인 제외.',
      formulaNoteRuntime:
        '계산식: {formula} × $6.50/1k = {cost}. scrape_interval을 60초로 되돌리면 초과 요금이 바로 $0이 됩니다. ${fee} Pro 기본료와 대량 할인 제외.',
      sourcesToggle: '▸ 공식 가격 링크 (Grafana Cloud)'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 리전별 로그 수집 단가',
    heading: 'Better Stack 리전별 로그 수집 단가 (수집 요금만 표시)',
    meta: '전송 {ingested} GB − 무료 {free} GB ({days}일) = 과금 {billable} GB · 30일 합계는 비워 둠',
    intro:
      'Better Stack은 리전별로 GB당 로그 수집 단가가 다릅니다(3 GB 무료 차감 후 유럽 $0.10/GB, 미국 $0.15/GB, 싱가포르 $0.35/GB). 월 이월 보관 로그가 실제 청구서에서 어떻게 일할 계산되는지 공개 문서에 없어 확인된 수집 요금만 보여주고 30일 합계는 비워 두었습니다.',
    inputLabel: '월간 로그 용량 (GB)',
    inputHint: '처음 3 GB 무료 자동 차감 (303 → 300 GB 과금)',
    tableAria: 'Better Stack 리전별 로그 수집 단가표',
    colRegion: '리전',
    colIngestRate: '수집 단가',
    colBillable: '과금 GB',
    colIngestFee: '수집 요금',
    colRetentionList: '공개 보관 단가',
    colRetentionFee: '30일 보관비',
    colTotal30d: '30일 합계',
    gbMoUnit: '/ GB·월',
    unverifiedRefused: '합계 미표시 (규칙 미공개)',
    unverifiedNote:
      '30일 보관비와 합계가 비어 있는 이유: Better Stack 공식 페이지와 가격 API로 GB당 수집 단가는 확실히 확인할 수 있지만, 첫 달 점진적 적재와 월 이월 보관비 계산 규칙은 공개되어 있지 않습니다. 추측 대신 빈칸으로 남깁니다.',
    sourcesToggle: '▸ 공식 가격 링크 (Better Stack)',
    regions: {
      US: '미국',
      EU: '유럽',
      SG: '싱가포르'
    }
  },
  statusLabels: {
    reproducible: '● 공식 정가 직산출',
    conditional: '◐ 표준 플랜 전제 포함',
    partial_only: '○ 입력 누락 · 합계 생략',
    over_limit: '▲ 플랜 상한 초과',
    invalid: '▲ 입력값 확인'
  },
  errors: {
    bannerPrefix: '입력 또는 링크 오류:',
    staleStamp: '직전 유효한 결과 유지 중',
    replayFailedPrefix: '공유 링크를 불러오지 못했습니다: ',
    unsupportedVersion: '지원하지 않는 링크 버전 "{got}" (기대값 v={expected})이라 불러오기를 중단했습니다.',
    unavailableRevision: '가격표 버전 "{got}"이 로드되지 않았습니다 (현재 "{expected}"). 새 정가로 몰래 바꾸지 않습니다.',
    disallowedParam: '알 수 없는 URL 매개변수: "{key}"',
    duplicateParam: '중복된 URL 매개변수: "{key}"',
    malformedSegment: '형식이 잘못된 URL 항목: "{seg}"',
    invalidEncoding: 'URL #fragment의 문자 인코딩이 올바르지 않습니다',
    duplicateIncQuery: '장애 쿼리 매개변수 충돌: "iq"와 "incQ"가 동시에 들어 있습니다',
    commitRequired: 'committedM: 필수입니다 (선약정이 없으면 0을 입력하세요)',
    fieldRequiredInt: '{field}: 정수를 입력하세요',
    fieldNonNegInt: '{field}: 0 이상의 정수를 입력하세요',
    fieldOutOfRange: '{field}: 계산 가능한 범위를 벗어났습니다',
    fieldRequired: '{field}: 필수 입력 항목입니다',
    windowExceeds: 'spikeWindowHours: 30일(720시간) 기준 {max}시간을 넘을 수 없습니다',
    factorMin: 'spikeFactor: 배율은 1 이상이어야 합니다',
    scrapePositive: 'scrapeIntervalSec: 수집 간격은 0초보다 커야 합니다',
    fieldNegative: '{field}: 음수는 입력할 수 없습니다',
    fieldInvalid: '{field}: {detail}'
  },
  faq: {
    sectionAria: '자주 묻는 질문과 계산 범위',
    heading: '자주 묻는 질문과 포함 범위',
    meta: '가격 출처·계산 전제·로컬 개인정보 보호에 대한 솔직한 안내',
    items: [
      {
        name: 'OverageIndex는 무엇을 계산하며 무료인가요?',
        answer:
          'OverageIndex는 완전 무료($0) 브라우저·CLI 계산기로, 평소 30일 검색 가능 로그와 갑작스러운 장애 트래픽 급증 시 비용을 Datadog Standard Logs(수집 $0.10/GB, 월 선약정 $3.00/M, 초과 $3.75/M), OpenObserve Cloud 종량제(수집 $0.70/GB, 검색 스캔 $0.01/GB), SigNoz Cloud Teams($0.40/GB, 월 최소 $49.00) 공식 정가로 비교합니다. 아래에서 New Relic 좌석 상한, Grafana 스크레이프 간격, Better Stack 리전별 수집비도 함께 확인할 수 있습니다.'
      },
      {
        name: '장애 급증을 테스트할 때 Datadog 월 선약정 한도가 고정되는 이유는?',
        answer:
          '실제 월간 Datadog 계약에서는 트래픽이 적게 나와도 미리 약정한 줄 수 요금을 다 내고, 화요일 밤 24시간 재시도 폭주가 터졌다고 그달 계약 한도가 자동으로 늘어나지도 않습니다. 약정 한도를 고정해야 초과 줄 수의 $3.75/M 단가와 단일 로그 크기만 커진 경우($0.10/GB 수집비만 증가)의 차이를 있는 그대로 볼 수 있습니다. 다음 달 약정을 재조정할 때의 비교는 메인 표 바로 아래 접이식 패널에 있습니다.'
      },
      {
        name: '검색 스캔량을 ‘모름’으로 두면 OpenObserve 합계가 숨겨지는 이유는?',
        answer:
          'OpenObserve Cloud는 수집 $0.70/GB에 더해 대시보드나 검색 시 스캔한 1 GB당 $0.01를 따로 받습니다. 모르는 검색량을 0으로 치면 실제보다 싸게 보여 3,000 / 4,500 / 6,000 GB 스캔 시 요금이 $240 → $255 → $270으로 늘어 Datadog을 추월하는 핵심 사실을 가리게 됩니다. 그래서 검색량이 비어 있으면 확실한 수집비만 보여주고 합계는 생략합니다.'
      },
      {
        name: 'Better Stack의 30일 보관비와 30일 합계가 비어 있는 이유는?',
        answer:
          'Better Stack 공식 페이지와 가격 API는 3 GB 무료 차감 후 리전별 수집 단가(미국 $0.15/GB, 유럽 $0.10/GB, 싱가포르 $0.35/GB)를 명확히 확인해 주므로 그 부분은 정확히 계산합니다. 하지만 첫 달 적재나 월 이월 보관 로그가 실제 청구서에 어떻게 반영되는지는 공개 문서에 없어, 추측으로 숫자를 만들기보다 검증 전까지 빈칸으로 둡니다.'
      },
      {
        name: '입력한 로그 용량이나 수치가 서버로 전송되나요?',
        answer:
          '전혀 전송되지 않습니다. 모든 계산은 브라우저 메모리 안에서만 끝나며 외부 분석 스크립트와 외부 웹폰트가 없고, 엄격한 Content-Security-Policy(connect-src \'none\')로 외부 네트워크 요청을 차단합니다. 공유 링크를 만들 때도 숫자는 URL의 # 뒤(#v=1&rev=...)에만 들어가 서버로 가지 않지만, 브라우저 기록이나 링크를 받은 사람은 볼 수 있으니 회사 기밀은 넣지 마세요.'
      },
      {
        name: '오프라인에서 계산을 검증하거나 가격 변동을 제보하려면?',
        answer:
          '공개된 pricing-schemas.json을 내려받거나 저장소에서 node scripts/recompute.mjs를 실행하면 웹과 똑같은 정수비 엔진으로 센트 단위까지 똑같이 검산할 수 있습니다. 공식 정가가 바뀌었거나 계산 오류를 찾으셨다면 공식 가격 URL과 비식별 최소 숫자 예시(실제 청구서나 계정 ID 제외)를 audit@overageindex.com으로 보내주세요.'
      }
    ]
  },
  methodology: {
    heroH1: '계산 방식·포함 범위·가격 변경 이력',
    heroDesc: '센트 단위까지 정확한 계산 규칙, 관측 벤더 9곳의 포함·제외 기준, 공식 정가 변경 이력과 독립성 원칙.',
    tocAria: '이 페이지 목차',
    tocTitle: '목차',
    toc: ['1. 계산 방식', '2. 9개 벤더 범위', '3. 가격 변경 이력', '4. 공식 가격 출처', '5. 독립성과 제보', '6. CLI 및 로컬 MCP'],
    s1Title: '1. 정확한 소수 계산과 상태 표시 안내',
    s1Meta: '엔진 v{engine} · 정가 {rev}',
    s1ProseBefore:
      'JavaScript 부동소수점 오차를 없애기 위해 모든 계산은 BigInt 정확 분수로 처리하며 화면에 표시할 때만 센트 단위로 반올림합니다. 핵심 로그 계산 엔진에는 숨은 보정이 없으며 4가지 투명한 연산만 허용합니다: ',
    s1ProseAnd: ' 및 ',
    s1ProseEnd: '.',
    s1StatusAria: '상태 표시 안내',
    s1StatusDescs: {
      reproducible: '필요한 입력이 모두 채워져 공식 공개 정가표 그대로 계산했습니다.',
      conditional:
        '계산은 정확하지만 명시된 표준 플랜 전제(Datadog 월 선약정+초과, Grafana 대량 할인 전 시작 초과 단가 등)가 적용됩니다.',
      partial_only:
        '필수 입력이나 벤더의 공개 청구 규칙이 빠져 있습니다(OpenObserve 검색량 미입력, Better Stack 월 이월 보관비 등). 확실한 항목만 보여주고 합계는 생략합니다.',
      over_limit:
        '플랜의 고정 상한을 초과했습니다(New Relic Standard 5명 초과, Honeycomb Pro 750M 초과 등). 몰래 상위 플랜으로 올리지 않고 상한 도달을 알립니다.',
      invalid:
        '음수, 숫자 아님, 범위 초과 또는 호환되지 않는 공유 링크입니다. 직전 유효 결과를 유지하면서 입력 수정을 안내합니다.'
    },
    s1SelfHostedStrong: '“셀프호스팅 $0” 행이 없는 이유:',
    s1SelfHostedText:
      ' 운영 환경에서 ClickHouse, OpenObserve, SigNoz를 직접 운영하는 것은 무료가 아닙니다. 공정한 비교를 위해서는 서버 노드, NVMe 디스크, 오브젝트 스토리지, AZ 간 전송, 업그레이드 및 온콜 인건비를 별도로 산정해야 합니다.',
    s2Title: '2. 9개 관측 벤더 포함 범위 (계산 항목과 생략 기준)',
    s2Meta: '{verifiedAt} 확인',
    s2TableAria: '9개 벤더 포함 및 제외 범위표',
    s2Cols: ['벤더', '표시 위치', '상태', '계산 포함 항목', '제외 또는 생략 기준'],
    coverageRows: {
      Datadog: {
        placement: '메인 표 (30일 검색 로그)',
        included: 'Standard 로그 수집($0.10/GB) + 30일 검색 가능 줄 수(월 선약정 $3.00/M + 초과 $3.75/M).',
        excluded: '호스트, 컨테이너, 커스텀 메트릭, APM 트레이스, Flex Logs, 3/7/15일 보관, 개별 기업 할인.'
      },
      OpenObserve: {
        placement: '메인 표 (30일 검색 로그)',
        included: 'Cloud 종량제 수집($0.70/GB, 30일 보관 포함) + 검색 스캔($0.01/GB). 스캔량 미입력 시 합계 생략.',
        excluded: '12개월 약정($0.50/GB 부제목 표기), 30일 초과 연장 보관(+$0.02/GB/30일), 셀프호스팅 엔터프라이즈.'
      },
      SigNoz: {
        placement: '메인 표 (30일 검색 로그)',
        included: 'Cloud Teams 로그 단독 계정: 30일 보관 포함 max($49.00, $0.40/GB).',
        excluded: '기존 메트릭·트레이스 계정과 $49 최소 요금 분담(접이식 패널에 증분식 표기), 맞춤형 기업 계약.'
      },
      'New Relic': {
        placement: '좌석 상한 계산기 (좌석만)',
        included: 'Standard Full 5석 상한($406), Pro 전환 3종 결제 총액($2,094 / $2,345.28 / $2,512.80), 5 Full + 1 Core($455) 대안.',
        excluded: '무료 100 GB 초과 데이터 수집비($0.40 Original / $0.60 Data Plus), EU 할증, 연장 보관, Compute 과금.'
      },
      'Grafana Cloud': {
        placement: '스크레이프 계산기 (메트릭)',
        included: '공식 식 max(P95 active, P95 DPM / 1) − 10k 무료 한도에 시작 초과 단가 $6.50/1k 적용.',
        excluded: '대량 구간 할인, $19 Pro 기본료, 사용자 좌석, Grafana Logs 과금, 트레이스.'
      },
      'Better Stack': {
        placement: '리전별 단가표 (수집만)',
        included: '3 GB 무료 차감 후 종량 수집비: 미국 $0.15/GB, 유럽 $0.10/GB, 싱가포르 $0.35/GB.',
        excluded: '30일 보관비와 30일 합계는 첫 달 적재 및 월 이월 규칙이 공개될 때까지 비워 둠.'
      },
      Honeycomb: {
        placement: '달러 비교 제외',
        included: '한도 안내만 표기: Free 월 20M 제한, Pro $150(50M)~750M/월(2개월 연속 초과 시 제한 위험).',
        excluded: '달러 추정 제외. Pro 중간 구간과 초과 단가가 비공개라 $3/M 선형 추정을 하지 않습니다.'
      },
      Axiom: {
        placement: '메인 표 제외',
        included: '공개 Cloud 요금 구조($25 기본, 1,000 GB 수집·100 GB-hours 쿼리 포함, 계층 스토리지) 참고 기재.',
        excluded: '쿼리가 연산 GB-hours 기준이라 로그 용량이나 스캔 GB로 정직하게 환산할 수 없어 제외.'
      },
      'ClickHouse Observability': {
        placement: '보류 (Beta 단계)',
        included: 'Managed Scale 비압축 로그 정가 $0.20/GB(임시 50% 베타 할인 중) 안내.',
        excluded: '정식(GA) 공개 정가와 표준 검색 한도가 확정된 뒤 비교에 추가 예정.'
      }
    },
    s3Title: '3. 공식 공개 정가 변경 이력',
    s3Meta: '발견일·확인일·벤더 적용일을 구분해 기록',
    s3TableAria: '공식 공개 정가 변경 이력',
    s3Cols: ['버전', '발견일', '확인일', '벤더 적용일', '사이트 갱신일', '변경 내용'],
    notStated: '미기재',
    revSummaries: {
      '2026-12-23.v1':
        '30일 검색 로그 메인 3사, New Relic 좌석 단계, Grafana 스크레이프 과금, Better Stack 리전별 수집 단가 및 제외·베타 3개 벤더 기준 최초 확인.'
    },
    s4Title: '4. 공식 가격 페이지 출처',
    s4Meta: '확인된 공식 URL {count}건',
    s4TableAria: '공식 가격 페이지 출처',
    s4Cols: ['참조 ID', '벤더', '공식 페이지 및 항목', '확인일', '확인 메모'],
    s5Title: '5. 독립성 원칙 및 가격 정정 제보',
    s5Meta: '제휴 링크 없음 · 광고와 계산 완전 분리',
    s5IndepStrong: '편집 및 계산 독립성:',
    s5IndepBefore:
      ' 어떤 벤더도 돈을 내고 포함되거나 순서를 바꾸거나 유리한 가정을 넣을 수 없습니다. 표는 항상 알파벳순으로 고정됩니다. 향후 스폰서 영역이 생기더라도 계산표 밖에 두고 ',
    s5PaidAd: '유료 광고',
    s5IndepAfter: '로 명확히 표시하며, Markdown 내보내기에서 제외하고 추적 스크립트를 넣지 않습니다.',
    s5IntakeStrong: '바뀐 가격이나 계산 오류를 찾으셨나요?',
    s5IntakeText:
      ' 공식 가격 페이지 URL, 리전, 플랜 등급, 확인일과 비식별 최소 숫자 예시(실제 청구서·API 키·회사 식별자 금지)를 {email}로 보내주세요.',
    s6Title: '6. 오프라인 CLI 및 로컬 MCP 서버',
    s6Meta: 'Node >= 18 · 외부 의존성 0개 · 100% 오프라인 stdio',
    s6Intro:
      '웹과 동일한 잠금 BigInt 계산 엔진 및 pricing-schemas.json을 터미널에서 실행하거나 MCP 호환 코딩 에이전트에 연결할 수 있습니다. 외부 네트워크 호출과 원격 수집이 전혀 없습니다.',
    s6CliLabel: 'CLI 빠른 시작 (JSON, Markdown, 텍스트 지원):',
    s6McpLabel: '로컬 Stdio MCP 서버 (읽기 전용 도구 4개 + 스키마 리소스):',
    s6McpNote:
      '표준 입출력(stdio)으로 audit_log_overage, drill_new_relic_seat_cliff, drill_grafana_metrics_dpm, get_pricing_schemas 및 overageindex://pricing-schemas/v1을 제공합니다.'
  },
  footer: {
    scopeLabel: '계산 범위 및 오프라인 검증:',
    offlineScope:
      '30일(720h) 고정 주기 · 미국 공식 공개 정가 · 100% 검색 가능 로그 · 무료($0) 계산기, {cli}로 로컬 오프라인 검산 가능.',
    disclosureLabel: '면책 조항:',
    legalDisclaimer:
      '본 결과는 독립적인 추정치이며 명시된 어떤 벤더와도 제휴하거나 보증받지 않았습니다. 명시된 리전, 계약 기준, 사용량 및 확인일 기준의 공개 정가표로 열거된 항목만 계산하며 비공개 할인, 크레딧, 세금, 마이그레이션 인건비 및 미기재 서비스는 제외됩니다. 실제 벤더 계량 및 반올림 규칙은 다를 수 있으므로 공식 주문서와 청구서를 확인하세요.',
    charterLabel: '독립성 원칙:',
    charterText:
      'OverageIndex는 독립적인 공개 정가 계산기입니다. 제휴 링크, 분석 추적 스크립트, 외부 폰트, 유료 순위가 없습니다. 정정 제보(공식 URL과 비식별 수치만): {email}.',
    linkSimulator: '요금 계산기',
    linkMethodology: '계산 방식 및 가격 이력'
  },
  notFound: {
    kicker: 'HTTP 404 · 페이지 없음',
    h1: '404 — 페이지를 찾을 수 없습니다',
    body: '요청하신 주소는 OverageIndex에 존재하지 않습니다. 클라우드 로그 월 요금·장애 급증 계산기 또는 계산 방식 페이지로 이동하세요.',
    btnSimulator: '요금 계산기 열기',
    btnMethodology: '계산 방식 보기'
  },
  markdown: {
    title: '# OverageIndex — 30일 클라우드 로그 월 요금 계산표',
    invalidMsg: '# OverageIndex 계산표\n\n입력값이 유효하지 않아 내보낼 수 없습니다.',
    statusLabel: '기준',
    statusValue: '예시 시나리오 · 공식 공개 정가 · {verifiedAt} 확인',
    revisionLabel: '정가 버전',
    engineLabel: '엔진 v{engine}',
    scopeLabel: '계산 범위',
    scopeValue: '{days}일 주기({hours}h) · {region} · {channel} · {retention}일 보관 · {indexPct}% 검색 가능 · {currency}',
    baselineLabel: '평소 월 입력값',
    baselineValue:
      '로그 용량 = `{gb} GB`, 검색 가능 줄 수 = `{events}M`, Datadog 고정 약정 = `{commit}M`, OpenObserve 검색 스캔 = `{q}`',
    incidentLabel: '장애 급증 시나리오',
    incidentValue:
      '{mode} → 용량 = `{gb} GB` (+{extraGb} GB), 줄 수 = `{events}M` (+{extraEvents}M), 고정 약정 = `{commit}M`(변동 없음), 검색 스캔 = `{q}`',
    unknownRefused: '미입력 (합계 생략)',
    modeBaseline: '평소 정상월 (급증 없음)',
    modeSync: '{hours}h {factor}x 급증 (로그 줄 수와 용량 동시 증가)',
    modePayload: '{hours}h {factor}x 급증 (단일 로그 크기만 증가, 줄 수 고정)',
    mainHeading: '## 30일 검색 가능 로그 월 요금 비교 (고정 알파벳순)',
    tableHeaders: ['벤더 플랜', '평소 정상월', '장애 급증월', '장애 추가분', '상태', '계산식 (장애월)'],
    partialRefused: '일부 / 생략',
    refused: '생략',
    exclusionsHeading: '## 제외 항목 및 전제',
    exclusions: [
      '공식 공개 정가만 반영하며 기업 비공개 할인, 약정 크레딧, 세금, 송신 요금, 마이그레이션 인건비, 미기재 시그널(호스트·컨테이너·메트릭·APM)은 제외합니다.',
      '벤더 간 동일한 과금 수집 GB를 가정했으며 실제 압축률과 계량 지점은 벤더마다 다릅니다.',
      '장애 급증 전환 시 Datadog 월간 선약정 한도는 고정되며 자동 변경되지 않습니다.',
      'SigNoz 월 최소 $49는 로그 단독 계정 기준이며 기존 멀티 시그널 계정은 증분만 부담합니다.',
      'OpenObserve는 검색 스캔 GB 입력이 필요하며 미입력 시 수집비만 표시하고 합계·증감을 생략합니다.'
    ],
    sourcesHeading: '## 공식 공개 가격 출처',
    verifiedWord: '확인일',
    disclaimerHeading: '## 면책 조항',
    offlineLine: '오프라인 검산: `node scripts/recompute.mjs` · 정규 URL: {url}'
  }
};

export default ko;
