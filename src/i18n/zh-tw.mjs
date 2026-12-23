// Traditional Chinese (zh-TW) single-source dictionary for OverageIndex v2.0.
// Authentic Taiwanese Mandarin Cloud / SRE / FinOps terminology (本機離線、零遙測、帳單超額、突發流量、承諾量、資料匯入、席次懸崖).
// NEVER mechanically converted from Mainland phrasing.

const zhTW = {
  meta: {
    code: 'zh-TW',
    slug: 'zh-tw',
    htmlLang: 'zh-TW',
    hreflang: 'zh-TW',
    nativeName: '繁體中文',
    shortLabel: '繁中',
    homePath: '/zh-tw/',
    methodologyPath: '/zh-tw/methodology/',
    title: 'OverageIndex — 30天熱日誌與突發帳單模擬器',
    methodologyTitle: '方法論、涵蓋邊界與修訂紀錄 — OverageIndex',
    methodologyDescription:
      'OverageIndex 的確定性定點十進位計費規則、8 家雲端觀測廠商涵蓋邊界表、公開牌價修訂紀錄與贊助獨立性憲章。',
    notFoundTitle: '404 — 找不到頁面 — OverageIndex',
    h1: '30天熱日誌與突發帳單模擬器',
    tagline:
      '依據已核驗之公開牌價、定點十進位精確運算與零遙測架構，比對 30 天全量索引熱日誌帳單與突發流量帳單超額成本。'
  },
  nav: {
    primaryAria: '主導覽',
    simulator: '模擬試算',
    methodology: '方法論',
    langAria: '選擇語言',
    edition: '合成範例 · 公開牌價 · 核驗於 {verifiedAt}',
    deckPrefix: '固定 30 天（720h）· 美國區公開牌價 · 100% 索引 · $0 · 支援本機離線 CLI 重算（',
    deckSuffix: '）'
  },
  hero: {
    clause: {
      p1: '模擬每月基線匯入 ',
      p2: ' GB 與 ',
      p3: ' M 索引事件，Datadog 月承諾量 ',
      locked: '已鎖定',
      p4: ' 為 ',
      p5: ' M，OpenObserve 查詢掃描量 ',
      p6: ' GB ',
      p7: '，於下列情境下：'
    },
    gbAria: '基線日誌資料匯入量（GB）',
    eventsAria: '索引事件數（百萬筆）',
    commitAria: '鎖定的 Datadog 月承諾量（百萬筆）',
    queryAria: 'OpenObserve 查詢掃描量（GB）',
    unknownPlaceholder: '未知',
    unknownBtn: '未知',
    presetsAria: '突發流量預設',
    preset24Sync: '24h 5× · 事件同步 5×',
    preset24Payload: '24h 5× · 僅負載膨脹',
    preset72Sync: '72h 5× · 事件同步 5×',
    presetBase: '基線（無突發）',
    scenariosAria: '12 組已稽核工作負載情境',
    resetBtn: '重設',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× 重試風暴（事件同步）',
      'json-bloat-24h-payload': '02 · 24h 5× JSON 膨脹（僅負載）',
      'weekend-loop-72h-sync': '03 · 72h 5× 週末無窮迴圈（事件同步）',
      'steady-baseline-300': '04 · 穩態基線（300 GB / 300M）',
      'early-team-80gb-floor': '05 · 早期團隊 80 GB（$49 低消）',
      'signoz-floor-edge-122-5': '06 · SigNoz 低消臨界點（122.5 GB）',
      'ondemand-low-scan-3k': '07 · 純隨選低掃描（Q=3k）',
      'exact-crossover-4-5k': '08 · 精確交叉點（Q=4.5k，$255）',
      'heavy-dashboard-scan-6k': '09 · 高頻儀表板掃描（Q=6k）',
      'oo-query-unknown-refused': '10 · OO 查詢量未知（拒絕彙總）',
      'recommit-flip-30m-10kb': '11 · 次月重簽反轉點（30M / 10KB）',
      'high-volume-fleet-2400': '12 · 高吞吐叢集（2,400 GB）'
    }
  },
  verdict: {
    kicker: '同樣 +{extraGB} GB 突發流量 · Datadog 帳單差額',
    syncLabel: '事件數同步 5×',
    payloadLabel: '僅負載位元組成長',
    overageNote: '+{amount} 帳單超額索引費',
    zeroOverageNote: '$0.00 帳單超額索引費',
    svgAria: 'Datadog 事件同步 5 倍與僅負載成長之帳單增量比例對照圖'
  },
  ledger: {
    sectionAria: '30 天熱日誌對帳明細表',
    heading: '附表 A · 30 天全量索引熱日誌對照（固定字母排序）',
    tableAria: '附表 A 30 天熱日誌對帳表',
    colVendor: '廠商與公開牌價口徑',
    colBase: '基線（30天）',
    colInc: '突發月（30天）',
    colDelta: '增量（30天）與超額拆分',
    scopeReadout: '{gb} GB · {events}M 事件 · 修訂 {rev}{stale}',
    staleTag: ' · 結果已過期',
    formulaToggle: '▸ 算式與已核驗出處',
    totalLabel: '合計',
    verifiedPrefix: '核驗於',
    totalRefused: '拒絕彙總',
    refusedQUnknown: '拒絕（Q 未知）',
    ingestPrefix: '僅資料匯入 {amount}',
    ingestDeltaOnly: '僅資料匯入增量 {amount}',
    floorActive: '已套用 $49 最低消費',
    unknownRefused: '未知（拒絕彙總）',
    captionOverage: '+{amount} 隨選索引帳單超額',
    captionDdIngestOnly: '僅資料匯入 · $0.00 索引超額',
    captionLinearIngest: '線性資料匯入計費 · 無超額懲罰級距',
    captionFloorAbsorbed: '已吸收於 $49 最低消費內',
    captionNoSpike: '未套用突發流量',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '按月承諾量 + 隨選超額費（明確假設組合；突發切換期間承諾量保持鎖定）',
      'oo.cloud.ondemand':
        '隨選月度公開牌價（資料匯入 $0.70/GB + 查詢掃描 $0.01/GB；12 個月 $0.50/GB 合約另行標註）',
      'signoz.teams.monthly.logsOnly':
        '獨立純日誌帳號口徑（帳戶級 $49/月最低消費；已有其他遙測用量之帳號僅計增量）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '日誌資料匯入（Ingest）',
      'dd.logs.standard.monthly:index': '索引日誌事件（30天）',
      'oo.cloud.ondemand:ingest': '日誌資料匯入（預設 30 天保留）',
      'oo.cloud.ondemand:query': '查詢掃描資料量',
      'signoz.teams.monthly.logsOnly:ingest': '日誌資料匯入與 30 天保留'
    },
    avgBytesDerived: '推算均值：{base} B/事件{inc}',
    avgBytesArrow: ' → {inc} B/事件',
    avgBytesNA: '推算均值：不適用（0 索引事件）',
    inMemoryNote: '本機離線記憶體運算 · 零遙測 · 0 出站請求',
    shareBtn: '分享連結（#fragment）',
    copyMdBtn: '複製 Markdown 對帳單',
    copiedFeedback: '已複製至剪貼簿。',
    manualCopyFeedback: '已產生於預覽框（請手動複製）。',
    appliedHashFeedback: '已將 #fragment 寫入網址列（僅限本機瀏覽器）。',
    sharePanelTitle: '用戶端 URL 片段（#fragment）預覽：',
    sharePanelNoteBefore: '依據 RFC 3986，瀏覽器不會將 ',
    sharePanelNoteAfter:
      ' 參數傳送至任何網頁伺服器，但該片段仍可能留存於本機瀏覽紀錄、裝置同步或收件端裝置。請勿填入機密金鑰、客戶名稱或私密合約折扣。',
    shareRoundLabel: '數值四捨五入為整數',
    shareDrillsLabel: '納入演練 A/B 與 Better Stack 參數',
    sharePreviewAria: '分享連結預覽',
    copyShareBtn: '複製分享連結',
    applyHashBtn: '套用 #fragment 至網址列',
    mdPreviewLabel: 'Markdown 對帳單匯出（含官方出處、排除項與強制法律免責聲明）：'
  },
  drawers: {
    customSummary: '▸ 自訂突發流量視窗與突發期查詢掃描量 · 目前：{active} · 突發期 Q = {q}',
    editLabel: '編輯',
    windowLabel: '突發時長（0–720h）',
    factorLabel: '峰值倍率（>=1×）',
    modeLabel: '突發模式',
    modeAria: '突發流量模式',
    modeSync: '事件數與容量同步放大',
    modePayload: '僅單筆負載位元組放大（事件數固定）',
    modeBaseline: '基線（無突發）',
    modeSyncShort: '事件同步',
    modePayloadShort: '僅負載',
    modeBaselineShort: '基線',
    modeBaselineDesc: '0h（基線）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '突發期 OO 查詢量（GB）',
    unknownText: '未知',
    recommitSummary: '▸ 次月重新簽約反轉點（不異動當月鎖定承諾量 C）· 平衡點：{events}M 事件（{bytes}）',
    inspectLabel: '檢視',
    recommitTableAria: '次月重簽反轉點對照表',
    colIndexedEvents: '索引事件數（G=300 GB）',
    colDdRecommit: 'Datadog 次月重簽（C=I）',
    colSzStandalone: 'SigNoz 獨立帳號',
    colDdLocked: 'Datadog 鎖定 C={commit}M',
    bPerEvt: '{bytes} B/事件',
    recommitNoteSSR:
      '於 G = 300 GB 條件下，僅在次月重新簽約時，反轉點落於 30M 事件（10,000 B/事件，$120.00）。若當月承諾量鎖定於 300M，Datadog 維持 $930.00。SigNoz 既有帳號增量算式：max($49, 原用量 + 新增) − max($49, 原用量)（如原 $40 + 新增日誌 $20 = +$11.00）。',
    recommitNoteRuntime:
      '於 G = 300 GB 條件下，僅在次月重新簽約時，反轉點落於 30M 事件（10,000 B/事件，$120.00）。於鎖定 {commit}M 承諾量下，Datadog 承諾基線不會因突發流量自動改寫。SigNoz 既有帳號增量算式：max($49, 原用量 + 新增) − max($49, 原用量)，例如原 $40 + 新增日誌 $20 = +$11.00。'
  },
  crossover: {
    sectionAria: '查詢掃描量成本交叉點',
    heading: '附表 A.2 · 查詢掃描量交叉點（OpenObserve 對比 Datadog 純隨選）',
    meta: '固定 G = 300 GB · I = 60M 事件 · C = 0M',
    plateTitle: '30 天帳單（$）與查詢掃描量（GB）對照',
    plateRight: '交叉點：4,500 GB（$255.00）',
    svgAria: 'OpenObserve 與 Datadog 純隨選於 4,500 GB 與 $255 處之成本交叉圖',
    svgDdLabel: 'Datadog 隨選 $255.00',
    svgCrossLabel: '交叉點：4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: '查詢掃描量交叉點明細',
    colQueryScan: '查詢掃描量（Q）',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO 與 DD 差額',
    colSzRef: 'SigNoz 參考',
    loadAria: '載入查詢掃描交叉點參數',
    loadBtn: '載入 Q = {q} GB',
    note: '範例：G = 300 GB、I = 60M 事件、C = 0（純隨選）。查詢掃描量每增加 +1,500 GB，OpenObserve 帳單增加 +$15.00；僅 Datadog 與 OpenObserve 於 4,500 GB（$255.00）處交叉，而 SigNoz 維持 $120.00。'
  },
  drills: {
    sectionAria: '獨立高頻計量懸崖演練',
    heading: '獨立計量懸崖 · 席次懸崖與抓取間隔放大效應',
    meta: '分項廠商牌價演練（不計入附表 A 熱日誌總額）',
    nr: {
      title: '演練 A · New Relic 席次懸崖（5 → 6）',
      shareBtn: '分享演練 A',
      svgAria: 'New Relic 由 5 席增至 6 席全功能使用者的席次懸崖示意圖',
      svg5Std: '5 席 Standard: $406',
      svg6Cap: '第 6 席：超過 Standard 上限（最多 5 席）',
      svgProDelta: 'Pro 差額：至少 +$1,688 (+416%)',
      svgStdFoot: 'Standard（僅席次）',
      svgProFoot: 'Pro：年繳 $2,094 · 月繳 $2,345.28 · 隨選 $2,512.80',
      presetsAria: 'New Relic 席次預設',
      p5: '5 席 Std ($406)',
      p6Std: '第 6 席 Std（懸崖）',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 席 Pro ($2,094+)',
      editionLabel: '版本',
      editionAria: 'New Relic 版本',
      optStd: 'Standard（最多 5 位 Full）',
      optPro: 'Pro 版本',
      fullLabel: 'Full 席次：',
      coreLabel: 'Core ($49)：',
      decFullAria: '減少 Full 使用者數',
      incFullAria: '增加 Full 使用者數',
      fullAria: 'Full 使用者數',
      decCoreAria: '減少 Core 使用者數',
      incCoreAria: '增加 Core 使用者數',
      coreAria: 'Core 使用者數',
      perMo: '/ 月',
      stdTag: 'Standard · {full} Full，{core} Core',
      proTag: 'Pro 版本 · {full} Full，{core} Core',
      overLimitStamp: '超過上限 · 拒絕以 Standard 計費',
      switchProBtn: '手動切換至 Pro（{full} Full）→',
      overLimitMsg:
        'Standard 版本上限為 {max} 位 Full 使用者，且同一帳戶不得混用 Standard 與 Pro 的 Full 席次。請明確切換至 Pro 版本，或改配權限受限之 Core 席次（$49/席）。',
      altPrefix: '替代對照：',
      tryCoreBtn: '比較 5 Full + 1 Core（{amount}）',
      stdNoteSSR:
        '{formula}。新增第 6 位 Full 使用者會超過 Standard 方案上限（拒絕靜默升級）；明確切換至 Pro 為 $2,094.00（年繳折合月費）/ $2,345.28（月繳）/ $2,512.80（隨選）。低權限參考：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。低權限參考：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。僅計席次費，不含資料匯入費用。',
      proTableAria: 'New Relic Pro 計費週期選項',
      colCadence: 'Pro 付費週期',
      colMonthly: '每月合計',
      colDeltaVs5: '對比 5 席 Std 差額',
      proCadences: {
        annualMonthlyEquiv: 'Pro 年繳預付（折合月費）',
        monthlyBilling: 'Pro 按月計費',
        payAsYouGo: 'Pro 隨選計費（Pay-As-You-Go）'
      },
      perSeat: '/席',
      proNotePrefix: '低權限參考：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 已核驗出處（New Relic）',
      invalidStamp: '輸入無效'
    },
    gf: {
      title: '演練 B · Grafana 抓取間隔（60s → 15s）',
      shareBtn: '分享演練 B',
      svgAria: 'Grafana Cloud DPM 計費時間序列標尺圖',
      svgIncluded: '內含 10k 免費',
      svgBillable: '{n} 計費序列',
      svgPreview15s: '15s 預覽：32k → $143/月',
      svgExcess: '+{excess} 超額 → {cost}/月',
      svgWithinFree: '於 10k 免費額內（15s → 32k / $143）',
      svgSeriesAxis: '50k 序列',
      presetsAria: 'Grafana 抓取間隔預設',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 活躍序列數',
      intervalLabel: '抓取間隔（秒）',
      lblDpm: '總 DPM',
      lblBillable: '計費序列數',
      lblExcess: '超額（>10k）',
      lblCost: '首級距超額估算',
      formulaNoteSSR:
        '算式：{formula} × $6.50/1k = {cost}。調為 15s 抓取時：{bill15} 計費序列（超額 {exc15}）→ {cost15}/月首級距示例費。不含 $19.00 Pro 平台費與量販級距折扣。',
      formulaNoteRuntime:
        '算式：{formula} × $6.50/1k = {cost}。調回 60s 間隔即可立即消除超額。不含 ${fee} Pro 平台費與量販級距折扣。',
      sourcesToggle: '▸ 已核驗出處（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 區域資料匯入參考表',
    heading: '附表 B · Better Stack Telemetry 區域資料匯入牌價參考',
    meta: '{ingested} GB 匯入 − {free} GB / {days}天免費額 = {billable} GB 計費 · 保留費與 30 天總額未驗證',
    inputLabel: '月度資料匯入樣本（GB）',
    inputHint: '扣除 3 GB 免費額度（303 → 300 GB 計費）',
    tableAria: 'Better Stack Telemetry 區域資料匯入參考表',
    colRegion: '區域',
    colIngestRate: '匯入單價',
    colBillable: '計費 GB',
    colIngestFee: '資料匯入費',
    colRetentionList: '保留牌價',
    colRetentionFee: '30 天保留費',
    colTotal30d: '30 天總額',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未驗證（拒絕彙總）',
    unverifiedNote:
      '保留費與 30 天總額明確標示為「未驗證」並拒絕計算：公開文件未提供跨月存量滾存、首月爬坡或未滿月按比例折算之帳單實證規則。',
    sourcesToggle: '▸ 已核驗出處（Better Stack）',
    regions: {
      US: '美國區',
      EU: '歐洲區',
      SG: '新加坡區'
    }
  },
  statusLabels: {
    reproducible: '● 已核驗牌價',
    conditional: '◐ 明確合約假設',
    partial_only: '○ 部分可算 · 拒絕彙總',
    over_limit: '▲ 超過方案上限',
    invalid: '▲ 輸入無效'
  },
  errors: {
    bannerPrefix: '驗證 / 重播錯誤：',
    staleStamp: '已過期 · 保留前次有效結果',
    replayFailedPrefix: 'URL 片段重播失敗：',
    unsupportedVersion: '不支援的情境引擎版本 "{got}"（預期 v={expected}），已拒絕以不相容規則重播。',
    unavailableRevision: '查無牌價修訂版本 "{got}"（目前載入 "{expected}"），拒絕靜默替換為最新牌價。',
    disallowedParam: '不允許的 URL 片段參數："{key}"',
    duplicateParam: '重複的 URL 片段參數："{key}"',
    malformedSegment: '格式錯誤的 URL 片段："{seg}"',
    invalidEncoding: 'URL 片段含有無效的百分比編碼',
    duplicateIncQuery: '突發期查詢參數重複：同時存在 "iq" 與 "incQ"',
    commitRequired: 'committedM：必填項目（純隨選模式請明確輸入 0）',
    fieldRequiredInt: '{field}：必須輸入整數',
    fieldNonNegInt: '{field}：必須為非負整數',
    fieldOutOfRange: '{field}：整數超出允許範圍',
    fieldRequired: '{field}：必填項目',
    windowExceeds: 'spikeWindowHours：30 天週期內不得超過 {max} 小時',
    factorMin: 'spikeFactor：峰值倍率必須 >= 1',
    scrapePositive: 'scrapeIntervalSec：抓取間隔必須大於 0',
    fieldNegative: '{field}：不得為負數',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: '稽核口徑與常見問題',
    heading: '稽核口徑與常見問題',
    meta: '與 JSON-LD FAQPage 逐字一致',
    items: [
      {
        name: 'OverageIndex 計算哪些項目？使用需要付費嗎？',
        answer:
          'OverageIndex 是一款免費（$0）的靜態網頁與本機離線 CLI 試算工具，依公開牌價比對 30 天全量索引熱日誌帳單：Datadog Standard Logs（$0.10/GB 資料匯入、$3.00/M 月承諾量、$3.75/M 隨選超額）、OpenObserve Cloud On-Demand（$0.70/GB 資料匯入、$0.01/GB 查詢掃描）與 SigNoz Cloud Teams（$0.40/GB，帳戶每月最低消費 $49.00），並附帶 New Relic 席次懸崖、Grafana Cloud 抓取間隔放大演練及 Better Stack 區域資料匯入參考表。'
      },
      {
        name: '為何在模擬突發流量時 Datadog 承諾量維持鎖定不變？',
        answer:
          '已生效的 Datadog 按月日誌承諾量即使實際用量低於合約額度仍須全額計費，突發流量也不會自動改寫當月生效合約。鎖定承諾量能將 $3.75/M 隨選索引帳單超額與單純負載位元組膨脹清楚拆離。次月重新簽約的反轉點模型另置於可折疊抽屜中。'
      },
      {
        name: '為何 OpenObserve 在查詢掃描量未知時拒絕顯示總額？',
        answer:
          'OpenObserve Cloud 除 $0.70/GB 隨選資料匯入外，亦對查詢掃描量收取每 GB $0.01。若將未知查詢量當作 0 計算，會掩蓋實質成本差異（例如查詢量為 3,000、4,500、6,000 GB 時對應的 $240、$255、$270 交叉點）。當查詢掃描量留空時，OverageIndex 僅顯示資料匯入費並拒絕輸出總額與差額。'
      },
      {
        name: '為何 Better Stack 的保留費與 30 天總額標示為「未驗證」？',
        answer:
          '公開文件與 Better Stack 官方定價 API 已核驗其區域隨選資料匯入單價（扣除 3 GB 免費額後：美國區 $0.15/GB、歐洲區 $0.10/GB、新加坡區 $0.35/GB），但未提供跨月存量滾存或首月爬坡計費的帳單實證規則。為避免臆測，在取得實證前明確拒絕估算保留費與 30 天總額。'
      },
      {
        name: 'OverageIndex 會將我的工作負載數值或用量傳送至任何伺服器嗎？',
        answer:
          '不會。所有運算皆在本機離線瀏覽器記憶體內執行，零遙測、無第三方分析、無外部字型，並以 Content-Security-Policy 阻斷所有出站 fetch 與 XHR 請求。僅當您主動分享情境時，參數才會編碼為用戶端 URL 雜湊片段（#v=1&rev=...）；瀏覽器不會將其傳送給網頁伺服器，但片段可能留存於本機瀏覽紀錄或收件端裝置。'
      },
      {
        name: '如何本機離線重算結果或回報公開牌價勘誤？',
        answer:
          '您可直接以公開的 pricing-schemas.json 檔案與 node scripts/recompute.mjs 在本機離線逐分重算每筆金額。若發現公開牌價異動或方法論勘誤，請檢附官方公開連結與去識別化數值（切勿寄送原始帳單或帳戶識別碼）寄至 audit@overageindex.com。'
      }
    ]
  },
  methodology: {
    heroH1: '方法論、涵蓋邊界與修訂紀錄',
    heroDesc: '確定性定點十進位運算規則、8 家雲端觀測廠商涵蓋邊界表、公開牌價修訂紀錄與贊助獨立性憲章。',
    tocAria: '方法論目錄',
    tocTitle: '本頁目錄',
    toc: ['1. 運算基準', '2. 涵蓋邊界', '3. 修訂紀錄', '4. 官方出處', '5. 獨立性憲章'],
    s1Title: '1. 確定性運算基準與核驗狀態說明',
    s1Meta: '引擎 v{engine} · 修訂 {rev}',
    s1ProseBefore:
      '全部試算均透過精確有理數 BigInt 算術執行，無任何中途捨入與浮點數誤差；僅於最終金額顯示階段採四捨五入（Half-Up）取至美分。核心日誌計費引擎僅允許 4 種列舉運算子：',
    s1ProseAnd: ' 與 ',
    s1ProseEnd: '。',
    s1StatusAria: '核驗狀態說明表',
    s1StatusDescs: {
      reproducible: '所有必要輸入皆已明確提供，位於公開方案範圍內，並與官方公開牌價表核對一致。',
      conditional:
        '算式於明確揭露的合約或首級距假設下完全確定（例如 Datadog 按月承諾量 + 隨選超額組合；Grafana 首級距線性費率且不含大量折扣）。',
      partial_only:
        '一項或多項必要計費參數或規則未驗證或未知（如 OpenObserve 查詢量未知；Better Stack 保留費與 30 天總額）。僅列出已知項目，拒絕輸出總額與跨廠商差額。',
      over_limit:
        '請求用量超過公開方案上限（如 New Relic Standard 超過 5 位 Full 使用者；Honeycomb Pro 超過 750M 事件）。系統拒絕估算該級距且絕不靜默自動升級。',
      invalid:
        '出現負數、非數字、超出範圍、缺少必要承諾量、未知引擎版本或不可用之牌價修訂號。系統保留前次有效帳本並標註為已過期。'
    },
    s1SelfHostedStrong: '自建託管排除聲明：',
    s1SelfHostedText:
      ' OverageIndex 不建立「零維運人力」的自建託管基線模型。對等自建託管比較須另行納入運算節點、NVMe/SSD 儲存、物件儲存、跨可用區傳輸、備份還原演練與值班工程人力成本。',
    s2Title: '2. 廠商涵蓋邊界表（8 家廠商 + ClickHouse 暫緩）',
    s2Meta: '核驗於 {verifiedAt}',
    s2TableAria: '廠商涵蓋邊界表',
    s2Cols: ['廠商', '收錄位置', '核驗狀態', '已納入範圍', '已排除 / 拒絕估算邊界'],
    coverageRows: {
      Datadog: {
        placement: '主表（30天熱日誌）',
        included: 'Standard 日誌資料匯入（$0.10/GB）+ 30 天索引事件（按月承諾量 $3.00/M + 隨選超額 $3.75/M）。',
        excluded: '主機（HWMP/MHP）、容器、自訂指標、APM 追蹤、Flex Logs、3/7/15 天保留級距、私密折扣。'
      },
      OpenObserve: {
        placement: '主表（30天熱日誌）',
        included: 'Cloud 隨選日誌資料匯入（$0.70/GB，預設 30 天保留）+ 明確查詢掃描量（$0.01/GB）。查詢量未知時拒絕彙總。',
        excluded: '12 個月合約（$0.50/GB 另行標註）、超過 30 天延長保留（每 30 天 +$0.02/GB）、自建企業版。'
      },
      SigNoz: {
        placement: '主表（30天熱日誌）',
        included: 'Cloud Teams 獨立純日誌帳號：30 天保留依 max($49.00, $0.40/GB) 計算。',
        excluded: '多訊號共用最低消費分攤（增量算式另行說明）、指標取樣、分散式追蹤、新創/企業方案。'
      },
      'New Relic': {
        placement: '獨立演練 A（僅席次）',
        included: 'Standard 5 位 Full 使用者上限（$406）、明確 Pro 升級三種週期（$2,094 / $2,345.28 / $2,512.80）與 5 Full + 1 Core（$455）對照。',
        excluded: '資料匯入費（超過 100 GB 免費額後 Original $0.40 / Data Plus $0.60）、歐洲區加價、延長保留、Compute 計費。'
      },
      'Grafana Cloud': {
        placement: '獨立演練 B（指標 DPM）',
        included: '穩態活躍序列計費算式 max(P95 active, P95 DPM / included DPM) − 10k 與首級距示例單價（$6.50/1k）。',
        excluded: '量販級距折扣、$19 Pro 平台費、活躍使用者席次、Grafana Logs 處理/寫入/保留/查詢超額、追蹤。'
      },
      'Better Stack': {
        placement: '區域參考表（僅資料匯入）',
        included: '扣除 3 GB 免費額度後之隨選資料匯入單價：美國區 $0.15/GB、歐洲區 $0.10/GB、新加坡區 $0.35/GB。',
        excluded: '30 天保留費與 30 天總額標示為「未驗證」並拒絕彙總，待取得跨月存量滾存與首月爬坡之帳單實證。'
      },
      Honeycomb: {
        placement: '排除於金額對照之外',
        included: '僅揭露配額風險：Free 上限 20M 事件/月；Pro 起價 $150（50M）最高 750M 事件/月，連續 2 個月超限具限流風險。',
        excluded: '不提供美元估算。Pro 中間級距與超額計費未完整公開，嚴禁以 $3/M 線性外推。'
      },
      Axiom: {
        placement: '排除於主表之外',
        included: '公開記錄其 Cloud 結構（$25 平台費、含 1,000 GB 資料匯入、含 100 GB-hours 查詢、分級壓縮儲存）供透明查核。',
        excluded: '因查詢計量為運算型 GB-hours，無法由查詢掃描 GB 或資料匯入量推導，故排除於 30 天日誌主表之外。'
      },
      'ClickHouse Observability': {
        placement: '暫緩收錄（Beta）',
        included: 'Managed Scale 牌價為未壓縮日誌 $0.20/GB，目前處於暫時性 50% Beta 折扣期。',
        excluded: '待正式版（GA）公開牌價與標準搜尋配額邊界定案後再行納入建模。'
      }
    },
    s3Title: '3. 公開牌價修訂紀錄',
    s3Meta: '發現日、核驗日與廠商生效日分欄記載',
    s3TableAria: '公開牌價修訂紀錄',
    s3Cols: ['修訂版本', '發現日期', '核驗日期', '廠商生效日', '網站更新日', '修訂摘要'],
    notStated: '未公告',
    revSummaries: {
      '2026-12-23.v1':
        '首次擷取並核驗 3 套 30 天熱日誌主表方案、2 項獨立計量懸崖演練、1 份區域資料匯入參考表與 3 項排除/暫緩廠商邊界註記。'
    },
    s4Title: '4. 已核驗官方出處清冊',
    s4Meta: '已登錄 {count} 筆公開官方網址',
    s4TableAria: '已核驗官方出處清冊',
    s4Cols: ['編號', '廠商', '官方來源與章節', '核驗日期', '稽核備註'],
    s5Title: '5. 贊助獨立性憲章與開源勘誤受理',
    s5Meta: '商業廣告與算費邏輯嚴格隔離',
    s5IndepStrong: '運算獨立性：',
    s5IndepBefore:
      ' 廠商收錄、字母排序、算式、核驗等級與勘誤流程皆與商業關係嚴格隔離。未來如有付費版位，將於版面上實體隔離於試算表之外，明確標示為 ',
    s5PaidAd: '付費廣告',
    s5IndepAfter: '，排除於 Markdown 匯出之外，且零追蹤像素、零工作負載參數轉送。',
    s5IntakeStrong: '勘誤通報：',
    s5IntakeText:
      ' 若發現公開牌價修訂、計量邊界特例或算式落差，請檢附官方廠商網址、區域、合約口徑、核驗日期與去識別化之最小數值範例（嚴禁寄送原始帳單、API 金鑰或客戶識別碼）至 {email}。'
  },
  footer: {
    disclosureLabel: '免責聲明：',
    legalDisclaimer:
      '本工具為獨立試算估算，與所列任何廠商均無從屬或背書關係。所有金額係依所述區域、合約口徑、用量與核驗日期之公開牌價，僅涵蓋列明之計費項目；不含私密合約折扣、抵用額度、稅費、遷移人力與未列明服務。各廠商實際計量與進位規則可能不同，實際費用請以正式訂購單與帳單為準。',
    charterLabel: '獨立性憲章：',
    charterText:
      'OverageIndex 以獨立公開牌價稽核工具運作。無分潤連結、無追蹤腳本、無外部字型、無付費排名。牌價勘誤（僅受理公開來源連結與去識別化數值）：{email}。',
    linkSimulator: '模擬試算',
    linkMethodology: '方法論與修訂紀錄'
  },
  notFound: {
    kicker: 'HTTP 404 · 找不到頁面 · noindex',
    h1: '404 — 找不到頁面',
    body: '您造訪的路徑在 OverageIndex 上不存在。請返回 30 天熱日誌與突發帳單模擬器，或檢視方法論與修訂紀錄。',
    btnSimulator: '開啟模擬試算器',
    btnMethodology: '方法論與修訂紀錄'
  },
  markdown: {
    title: '# OverageIndex — 30 天熱日誌對帳表',
    invalidMsg: '# OverageIndex 對帳表\n\n目前情境參數無效，無法匯出。',
    statusLabel: '狀態',
    statusValue: '合成範例 · 公開牌價 · 核驗於 {verifiedAt}',
    revisionLabel: '牌價修訂版本',
    engineLabel: '引擎 v{engine}',
    scopeLabel: '範圍口徑',
    scopeValue: '{days} 天週期（{hours}h）· {region} · {channel} · {retention} 天保留 · {indexPct}% 索引 · {currency}',
    baselineLabel: '基線輸入',
    baselineValue:
      '資料匯入 = `{gb} GB`，索引事件 = `{events}M`，Datadog 鎖定承諾量 = `{commit}M`，OpenObserve 查詢掃描量 = `{q}`',
    incidentLabel: '突發流量情境',
    incidentValue:
      '{mode} → 資料匯入 = `{gb} GB` (+{extraGb} GB)，索引事件 = `{events}M` (+{extraEvents}M)，鎖定承諾量 = `{commit}M`（未異動），查詢掃描量 = `{q}`',
    unknownRefused: '未知（拒絕彙總）',
    modeBaseline: '基線（無突發流量）',
    modeSync: '{hours}h {factor}x 突發（事件數同步放大）',
    modePayload: '{hours}h {factor}x 突發（僅單筆負載位元組放大，事件數固定）',
    mainHeading: '## 30 天熱日誌主表對照（固定字母排序）',
    tableHeaders: ['廠商方案', '基線（30天）', '突發月（30天）', '突發差額', '狀態', '算式（突發月）'],
    partialRefused: '部分可算 / 拒絕彙總',
    refused: '拒絕彙總',
    exclusionsHeading: '## 排除項目與明確假設',
    exclusions: [
      '僅採公開牌價；不含企業私密折扣、承諾消費抵用金、稅費、出口傳輸費、遷移人力與未列明訊號（主機、容器、指標、APM 追蹤）。',
      '各廠商以相同計費資料匯入 GB 建模為明確假設；實際壓縮率與計量點因廠商而異。',
      'Datadog 月承諾量於突發切換期間全程鎖定，絕不自動重簽合約。',
      'SigNoz $49/月最低消費適用於獨立純日誌帳號；既有跨訊號帳號僅負擔增量費用。',
      'OpenObserve 須明確輸入查詢掃描 GB；未知時僅顯示資料匯入費，拒絕彙總總額與差額。'
    ],
    sourcesHeading: '## 官方公開出處',
    verifiedWord: '核驗於',
    disclaimerHeading: '## 免責聲明',
    offlineLine: '本機離線重算：`node scripts/recompute.mjs` · 規範網址：{url}'
  }
};

export default zhTW;
