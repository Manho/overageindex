// Traditional Chinese (zh-TW) single-source dictionary for OverageIndex v2.0.
// Authentic Taiwanese backend / SRE engineer voice: natural, direct, zero translationese, zero Mainlandisms.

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
    title: 'OverageIndex — 雲端日誌月帳單與突發流量試算器',
    methodologyTitle: '計費說明、廠商涵蓋範圍與牌價紀錄 — OverageIndex',
    methodologyDescription:
      'OverageIndex 的精確十進位計費規則、9 家雲端觀測廠商涵蓋範圍表、官網公開牌價異動紀錄與獨立性原則。',
    notFoundTitle: '404 — 找不到頁面 — OverageIndex',
    h1: '雲端日誌月帳單與突發流量試算器',
    tagline:
      '算清楚一次 API 重試風暴或誤印大型 JSON，會讓月底的 30 天雲端日誌帳單多噴多少帳單超額費用——依據 Datadog、OpenObserve、SigNoz 官網公開牌價，本機離線瀏覽器運算、零遙測。'
  },
  nav: {
    primaryAria: '主導覽',
    simulator: '帳單試算',
    methodology: '計費說明與出處',
    langAria: '選擇語言',
    edition: '情境試算 · 依據原廠公開牌價 · {verifiedAt} 核對',
    deck: '算清一次線上事故或重試風暴，會讓 30 天可查雲端日誌月帳單在 Datadog、OpenObserve 與 SigNoz 上多付多少錢。'
  },
  film: {
    triggerLabel: '33 秒看懂帳單暴漲',
    triggerNote: '同源 MP4 · 按下後才載入',
    dialogTitle: '33 秒看懂雲端日誌帳單暴漲',
    dialogMeta: '情境 01 · 38.5× 費用落差 · 零遙測',
    closeLabel: '關閉',
    closeAria: '關閉示範影片視窗',
    videoAria: 'OverageIndex 33 秒帳單暴漲示範影片',
    noSupport: '目前的瀏覽器無法直接播放 MP4 影片。'
  },
  hero: {
    inputs: {
      gbLabel: '平時每月日誌量',
      gbUnit: 'GB/月',
      gbHint: '正常平穩的月份裡，所有服務送出的日誌資料匯入總容量',
      eventsLabel: '平時每月可搜尋筆數',
      eventsUnit: '百萬筆 (M)',
      eventsHint: '保留 30 天隨時可查的日誌總筆數（以每筆約 1 KB 估算，300 GB ≈ 300M 筆）',
      commitLabel: 'Datadog 預購月承諾量',
      commitUnit: 'M · 事故期鎖定',
      commitHint: '月初向 Datadog 預購的筆數額度；月中突發流量來不及改約，超額部分按隨選單價計費',
      queryLabel: '每月查日誌掃描量（OpenObserve）',
      queryUnit: 'GB/月',
      queryHint: '開儀表板與追查事故掃過的資料量；不確定可按右側「不清楚」'
    },
    gbAria: '平時每月日誌資料匯入量（GB）',
    eventsAria: '平時每月可搜尋日誌筆數（百萬筆）',
    commitAria: '鎖定的 Datadog 預購月承諾量（百萬筆）',
    queryAria: 'OpenObserve 每月查詢掃描量（GB）',
    unknownPlaceholder: '不清楚',
    unknownBtn: '不清楚',
    presetsAria: '常見突發流量情境',
    preset24Sync: '事故 24h · 筆數暴增 5×',
    preset24Payload: '事故 24h · 單筆變胖 5×',
    preset72Sync: '事故 72h · 週末連爆 5×',
    presetBase: '平時正常月（無事故）',
    scenariosAria: '12 組常見真實工作負載情境',
    scenarioCustom: '自訂參數（可選下方情境）',
    resetBtn: '重設預設值',
    scenarios: {
      'retry-storm-24h-sync': '01 · API 重試風暴：24 小時日誌筆數暴增 5 倍',
      'json-bloat-24h-payload': '02 · 誤印大型 JSON：24 小時單筆容量變大 5 倍',
      'weekend-loop-72h-sync': '03 · 週末無窮迴圈沒發現：連爆 72 小時（筆數 5 倍）',
      'steady-baseline-300': '04 · 平時正常月份：300 GB / 3 億筆（無突發流量）',
      'early-team-80gb-floor': '05 · 小團隊低用量：80 GB（套用 SigNoz $49 低消）',
      'signoz-floor-edge-122-5': '06 · SigNoz 剛好用滿 $49 低消門檻（122.5 GB）',
      'ondemand-low-scan-3k': '07 · 不綁約純隨選 · 較少查日誌（月掃 3,000 GB）',
      'exact-crossover-4-5k': '08 · 查詢費打平點：OO = DD（掃 4,500 GB，$255）',
      'heavy-dashboard-scan-6k': '09 · 儀表板高頻輪詢（月掃 6,000 GB）',
      'oo-query-unknown-refused': '10 · 不確定每月查多少日誌（OO 暫不算總額）',
      'recommit-flip-30m-10kb': '11 · 單筆 10 KB 大型日誌（3,000 萬筆 · 次月打平）',
      'high-volume-fleet-2400': '12 · 高流量正式環境叢集（2,400 GB / 預購 20 億筆）'
    }
  },
  verdict: {
    kicker: '同樣多送出 +{extraGB} GB 日誌 · Datadog 多付的錢差了',
    syncLabel: '筆數暴增 5×（如重試風暴）',
    payloadLabel: '單筆變胖 5×（如印大 JSON）',
    overageNote: '含 +{amount} 筆數帳單超額',
    zeroOverageNote: '$0.00 筆數帳單超額',
    plainExplain:
      'SigNoz（$0.40/GB）與 OpenObserve（$0.70/GB）依日誌容量收費，多寫入 40 GB 固定多花 +$16 或 +$28。Datadog 除了收 $0.10/GB 資料匯入費，超過月承諾量的每百萬筆還要收 $3.75（比預購價 $3.00 貴 25%）——因此重試風暴多印出 4,000 萬筆日誌，會直接多出 $150 的筆數超額費。',
    svgAria: 'Datadog 筆數暴增 5 倍與單筆容量變大 5 倍之帳單差額比例圖'
  },
  glossary: {
    summary: '不熟雲端日誌計費？30 秒看懂這 4 個詞',
    toggleLabel: '展開說明',
    closeLabel: '收合說明',
    items: [
      {
        term: '1. 資料匯入容量（GB）vs 可搜尋筆數（M）',
        body: '雲端日誌常見兩種計費方式：一種看總容量（GB），像寄包裹秤重；另一種看可搜尋筆數（M = 百萬筆，即原廠稱的 Indexed Events）按筆收錢。短日誌筆數超多但容量不大，按筆計費時帳單會飆得特別快。'
      },
      {
        term: '2. 預購月承諾量（Commit）與帳單超額單價',
        body: '使用 Datadog 保留 30 天可查日誌時，團隊通常會在月初預購固定筆數額度（月繳公開牌價 $3.00/百萬筆），沒用完也照扣。一旦線上突發流量衝破額度，多出來的筆數會改按 $3.75/百萬筆（加價 25%）計費。'
      },
      {
        term: '3. 筆數暴增 vs 單筆變胖',
        body: 'API 逾時引發瘋狂重試，會讓日誌行數翻好幾倍（筆數暴增），直接衝破筆數額度；若只是誤把大包 JSON 印進同一筆日誌，總容量雖然一樣增加，但筆數沒變（單筆變胖），不會觸發按筆超額費。'
      },
      {
        term: '4. 查詢掃描量（Query GB）與每月最低消費',
        body: 'OpenObserve 資料匯入單價較低（隨選 $0.70/GB），但每次搜日誌、刷儀表板會依掃過的資料量收 $0.01/GB 查詢費；SigNoz 團隊版不收按筆費與查詢費（單一價 $0.40/GB），但整個帳號每月有 $49 最低消費門檻。'
      }
    ]
  },
  ledger: {
    sectionAria: '30 天雲端日誌月帳單比較表',
    heading: '30 天可搜尋日誌月帳單比較（Datadog · OpenObserve · SigNoz）',
    tableAria: '30 天雲端日誌月帳單明細表',
    colVendor: '廠商與計費方式',
    colBase: '平時月帳單',
    colInc: '事故月帳單',
    colDelta: '因事故多付的錢',
    scopeReadout: '事故月：{gb} GB · {events}M 筆 · 牌價表 {rev}{stale} · 依字母排',
    staleTag: ' · 輸入有誤，暫留舊值',
    formulaToggle: '▸ 檢視算式與原廠牌價連結',
    totalLabel: '合計',
    verifiedPrefix: '核對日期',
    totalRefused: '暫不算總額',
    refusedQUnknown: '需填查詢掃描量',
    ingestPrefix: '僅資料匯入：{amount}',
    ingestDeltaOnly: '僅資料匯入增加 {amount}',
    floorActive: '套用 $49 月低消門檻',
    unknownRefused: '未填寫（暫不算總額）',
    captionOverage: '含 +{amount} 筆數帳單超額（$3.75/M）',
    captionDdIngestOnly: '僅多出資料匯入費 · 筆數未超額',
    captionLinearIngest: '依 GB 實算 · 無超額加價級距',
    captionFloorAbsorbed: '仍在 $49 每月最低消費額度內',
    captionNoSpike: '平時正常月（無事故）',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '資料匯入 $0.10/GB + 月承諾量 $3.00/百萬筆 + 超額 $3.75/百萬筆（月中突發流量期間承諾量維持鎖定）',
      'oo.cloud.ondemand':
        '隨選付費：資料匯入 $0.70/GB + 查日誌掃描 $0.01/GB（簽 12 個月年約匯入價為 $0.50/GB）',
      'signoz.teams.monthly.logsOnly':
        '單一價 $0.40/GB 含 30 天保留（帳號每月低消 $49；若既有指標或追蹤用量已達門檻，僅計新增部分）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '日誌資料匯入（$0.10/GB）',
      'dd.logs.standard.monthly:index': '可搜尋日誌筆數（30天）',
      'oo.cloud.ondemand:ingest': '日誌資料匯入（含 30 天保留）',
      'oo.cloud.ondemand:query': '查日誌掃描資料量',
      'signoz.teams.monthly.logsOnly:ingest': '日誌資料匯入與 30 天保留'
    },
    avgBytesDerived: '換算單筆大小：{base} B/筆{inc}',
    avgBytesArrow: ' → {inc} B/筆',
    avgBytesNA: '換算單筆大小：不適用（0 筆）',
    inMemoryNote: '本機離線記憶體運算 · 零遙測 · 0 對外請求',
    shareBtn: '產生分享連結',
    copyMdBtn: '複製 Markdown 試算表',
    copiedFeedback: '已複製至剪貼簿。',
    manualCopyFeedback: '已產生於下方預覽框（請手動複製）。',
    appliedHashFeedback: '已更新瀏覽器網址列（僅本機 # 參數）。',
    sharePanelTitle: '本機分享連結（#fragment）預覽：',
    sharePanelNoteBefore: '依據 RFC 3986 規範，瀏覽器不會將網址 ',
    sharePanelNoteAfter:
      ' 後方的參數傳給任何網頁伺服器，但仍會留在你的瀏覽紀錄與傳給他人的連結中。請勿填入公司機密名稱或私密合約折扣。',
    shareRoundLabel: '將數值四捨五入為整數',
    shareDrillsLabel: '一併附上 New Relic、Grafana 與 Better Stack 設定',
    sharePreviewAria: '分享連結預覽',
    copyShareBtn: '複製連結',
    applyHashBtn: '寫入目前網址列',
    mdPreviewLabel: 'Markdown 費用明細匯出（含算式、原廠出處與免責聲明）：'
  },
  drawers: {
    customSummary: '▸ 自訂事故持續幾小時、放大倍率與事故期查詢量 · 目前：{active} · 事故期掃描 = {q}',
    editLabel: '調整參數',
    windowLabel: '事故持續時長（0–720 小時）',
    factorLabel: '流量放大倍率（>=1×）',
    modeLabel: '事故放大方式',
    modeAria: '事故期間哪一項跟著放大',
    modeSync: '日誌筆數與容量同步放大',
    modePayload: '僅單筆日誌變胖（總筆數固定）',
    modeBaseline: '無事故（平時正常月）',
    modeSyncShort: '筆數暴增',
    modePayloadShort: '單筆變胖',
    modeBaselineShort: '無事故',
    modeBaselineDesc: '0h（無事故）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '事故月 OO 查詢掃描量（GB）',
    unknownText: '不清楚',
    recommitSummary:
      '▸ 如果下個月重新調整 Datadog 月承諾量呢？ · 單筆日誌達 10 KB 以上（300 GB 僅 {events}M 筆 / {bytes}）時 Datadog 才會追平 SigNoz',
    inspectLabel: '展開對照',
    recommitTableAria: '次月重調 Datadog 月承諾量之費用打平對照表',
    colIndexedEvents: '可搜尋筆數（固定 300 GB）',
    colDdRecommit: 'Datadog 次月依實重簽',
    colSzStandalone: 'SigNoz 純日誌帳號',
    colDdLocked: 'Datadog 維持 {commit}M 承諾量',
    bPerEvt: '{bytes} B/筆',
    recommitNoteSSR:
      '同樣每月 300 GB 日誌，只有在單筆日誌平均達 10,000 B（總共僅 3,000 萬筆）且次月將月承諾量剛好調成 3,000 萬筆時，Datadog（$120.00）才會與 SigNoz 打平。若當月承諾量鎖在 3 億筆，Datadog 仍為 $930.00。另外，若你的 SigNoz 帳號原本已有 $40 指標/追蹤用量，新增 $20 日誌只需補差額 +$11.00（超過 $49 低消後的部分）。',
    recommitNoteRuntime:
      '同樣每月 300 GB 日誌，只有在單筆日誌平均達 10,000 B（僅 3,000 萬筆）且次月重新調降月承諾量時，Datadog 才會在 $120.00 與 SigNoz 打平。在目前已鎖定的 {commit}M 承諾量下，當月帳單不會因事故結束而自動縮水。SigNoz 既有帳號新增日誌的實際增量算式：max($49, 原用量 + 新增) − max($49, 原用量)，如原用量 $40 + 新增日誌 $20 = 實付增加 +$11.00。'
  },
  crossover: {
    sectionAria: 'OpenObserve 與 Datadog 查詢費交叉臨界點',
    heading: '查日誌掃過多少資料，OpenObserve 總帳單才會反超 Datadog？',
    meta: '對照條件：每月 300 GB · 6,000 萬筆日誌 · Datadog 不綁約純隨選',
    intro:
      'OpenObserve 資料匯入較便宜（$0.70/GB），但每次搜日誌、刷儀表板會按掃過的資料量收 $0.01/GB。在 300 GB、6,000 萬筆且不綁約的情境下，每月查詢掃描一旦超過 4,500 GB（$255.00），總費用就會反超 Datadog 純隨選；而 SigNoz 查詢不收費，維持 $120.00。',
    plateTitle: '30 天總帳單（$）隨每月查詢掃描量（GB）之變化',
    plateRight: '打平點：掃描 4,500 GB（$255.00）',
    svgAria: 'OpenObserve 與 Datadog 純隨選於掃描 4,500 GB 與 $255 處交叉之折線圖',
    svgDdLabel: 'Datadog 純隨選 $255.00',
    svgCrossLabel: '打平點：4,500 GB',
    svgSlopeLabel: '每多掃 1,500 GB +$15',
    tableAria: '不同查詢掃描量下的三家帳單對照',
    colQueryScan: '每月查詢掃描量',
    colOO: 'OpenObserve',
    colDd: 'Datadog（純隨選）',
    colDiff: 'OO 比 DD 多/少',
    colSzRef: 'SigNoz（免查詢費）',
    loadAria: '將該查詢掃描量套用至上方主試算器',
    loadBtn: '套用掃描 {q} GB',
    note: '儀表板或人工追查每多掃 1,500 GB 日誌，OpenObserve 帳單就增加 +$15.00。按上方按鈕可將該組數值直接套入主表。'
  },
  drills: {
    sectionAria: '另外兩個常見的雲端觀測計費陷阱',
    heading: '另外兩個常見帳單地雷：席次懸崖與高頻抓取翻倍',
    meta: '獨立原廠牌價試算（不計入上方日誌月帳單）',
    nr: {
      title: 'New Relic 第 6 人席次懸崖（5 人 → 6 人）',
      intro:
        'New Relic Standard 方案最多只給開 5 個完整權限（Full）工程師席次（合計 $406/月）。一旦要給第 6 位工程師完整觀測權限，整組帳號就得全部升上 Pro 方案（至少 $2,094/月）——除非第 6 人改用權限受限的 $49 Core 席次（合計 $455/月）。',
      shareBtn: '分享 New Relic 試算',
      svgAria: 'New Relic 從 5 席 Standard $406 跳升至 6 席 Pro $2,094 以上之席次懸崖圖',
      svg5Std: '5 席 Std：$406',
      svg6Cap: '第 6 席 Full：撞上 Standard 5 席上限',
      svgProDelta: '整組升 Pro：每月至少多付 +$1,688 (+416%)',
      svgStdFoot: 'Standard 方案（僅計席次費）',
      svgProFoot: '6 席 Pro 方案：年繳折月 $2,094 · 月繳 $2,345.28 · 隨選 $2,512.80',
      presetsAria: 'New Relic 團隊席次預設',
      p5: '5 席 Std ($406)',
      p6Std: '加第 6 席（觸頂）',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 席全升 Pro ($2,094+)',
      editionLabel: '方案版本',
      editionAria: 'New Relic 方案版本',
      optStd: 'Standard（上限 5 席 Full）',
      optPro: 'Pro 方案',
      fullLabel: 'Full 完整席次：',
      coreLabel: 'Core ($49)：',
      decFullAria: '減少 1 席 Full 使用者',
      incFullAria: '增加 1 席 Full 使用者',
      fullAria: 'Full 完整權限人數',
      decCoreAria: '減少 1 席 Core 使用者',
      incCoreAria: '增加 1 席 Core 使用者',
      coreAria: 'Core 受限權限人數',
      perMo: '/ 月',
      stdTag: 'Standard · {full} 席 Full，{core} 席 Core',
      proTag: 'Pro 方案 · {full} 席 Full，{core} 席 Core',
      overLimitStamp: '超過 STANDARD 方案 5 席 FULL 上限',
      switchProBtn: '檢視整組升上 Pro 的費用（{full} 席）→',
      overLimitMsg:
        'Standard 方案最多只能開 {max} 席 Full 使用者，且同一帳號不能混搭 Standard 與 Pro 席次。你必須將所有 Full 席次一併升上 Pro，或改配權限受限的 Core 席次（$49/席）。',
      altPrefix: '省錢折衷作法：',
      tryCoreBtn: '比較 5 Full + 1 Core（{amount}）',
      stdNoteSSR:
        '{formula}。新增第 6 席 Full 使用者會撞上 Standard 5 席上限（本工具不會偷幫你自動升版）；若整組切換至 Pro，6 席月費為 $2,094.00（年繳折月）至 $2,512.80（隨選）。受限權限折衷作法：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。受限權限折衷作法：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。此處僅計人員席次費，不含超過 100 GB 免費額度後的資料匯入費。',
      proTableAria: 'New Relic Pro 繳費週期選項',
      colCadence: 'Pro 繳費方式',
      colMonthly: '每月席次總額',
      colDeltaVs5: '對比 5 席 Std 差額',
      proCadences: {
        annualMonthlyEquiv: 'Pro 年繳預付（折合月費）',
        monthlyBilling: 'Pro 按月計費',
        payAsYouGo: 'Pro 隨選計費（Pay-As-You-Go）'
      },
      perSeat: '/席',
      proNotePrefix: '受限權限折衷作法：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 檢視原廠牌價連結（New Relic）',
      invalidStamp: '請檢查輸入數值'
    },
    gf: {
      title: 'Grafana 指標抓取間隔翻倍陷阱（60 秒 → 15 秒）',
      intro:
        'Grafana Cloud Pro 內含的 10,000 條免費指標額度，預設你的 Prometheus 每 60 秒抓取一次（每分鐘寫入 1 點）。若有人將 scrape_interval 調密成 15 秒，每分鐘點數會暴增 4 倍——就算一條新指標都沒加，原本免費的 8,000 條指標也會被換算成 32,000 條計費（每月多付約 $143）。',
      shareBtn: '分享 Grafana 試算',
      svgAria: 'Grafana Cloud 於 15 秒抓取間隔下換算計費序列衝破 1 萬免費額度之標尺圖',
      svgIncluded: '1 萬條免費線',
      svgBillable: '換算 {n} 條計費',
      svgPreview15s: '若改 15 秒抓取：換算 3.2 萬條 → +$143/月',
      svgExcess: '超免費線 +{excess} 條 → {cost}/月',
      svgWithinFree: '在 1 萬免費額內（改 15s 會升至 32k / +$143）',
      svgSeriesAxis: '5 萬條序列',
      presetsAria: 'Prometheus 抓取間隔預設',
      p60: '60秒 · 1× ($0)',
      p30: '30秒 · 2× ($39)',
      p15: '15秒 · 4× ($143)',
      p10: '10秒 · 6× ($247)',
      seriesLabel: '活躍指標序列數（P95）',
      intervalLabel: '抓取間隔（秒）',
      lblDpm: '每分鐘寫入點數 (DPM)',
      lblBillable: '換算計費序列',
      lblExcess: '超過 1 萬免費額',
      lblCost: '預估超額月費',
      formulaNoteSSR:
        '算式：{formula} × $6.50/千條 = {cost}。將抓取間隔調成 15 秒後，換算計費序列升至 {bill15} 條（超過免費額 {exc15} 條）→ 依首級距單價約多付 {cost15}/月（不含 $19.00 Pro 平台月費與大量級距折扣）。',
      formulaNoteRuntime:
        '算式：{formula} × $6.50/千條 = {cost}。將抓取間隔調回 60 秒即可立即消除這筆超額費（不含 ${fee} Pro 平台月費與大量折扣）。',
      sourcesToggle: '▸ 檢視原廠牌價連結（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 各區域日誌資料匯入單價參考',
    heading: 'Better Stack 各區域日誌資料匯入單價參考（僅列匯入費）',
    meta: '匯入 {ingested} GB − 免費 {free} GB（{days}天）= 計費 {billable} GB · 30 天總額暫留白',
    intro:
      'Better Stack 依機房區域收取不同的日誌資料匯入單價（扣除 3 GB 免費額度後：歐洲 $0.10/GB、美國 $0.15/GB、新加坡 $0.35/GB）。我們僅列出已確認的資料匯入費，不填 30 天總額，因為公開文件未載明跨月留存日誌在實際帳單上的折算細節。',
    inputLabel: '每月日誌資料匯入量（GB）',
    inputHint: '已自動扣除前 3 GB 免費額度（如 303 → 按 300 GB 計費）',
    tableAria: 'Better Stack 各區域日誌資料匯入牌價表',
    colRegion: '區域',
    colIngestRate: '匯入單價',
    colBillable: '計費 GB',
    colIngestFee: '當月資料匯入費',
    colRetentionList: '官網儲存牌價',
    colRetentionFee: '30 天儲存費',
    colTotal30d: '30 天總帳單',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未算總額（規則未公開）',
    unverifiedNote:
      '為何後兩欄留白：Better Stack 官網與公開定價 API 可確認每 GB 資料匯入單價，但未公開「首月逐步寫入的日誌在跨月時如何滾動計算儲存費」的帳單實證規則。寧可誠實留白，也不硬猜一個可能算錯的總額。',
    sourcesToggle: '▸ 檢視原廠牌價連結（Better Stack）',
    regions: {
      US: '美國區',
      EU: '歐洲區',
      SG: '新加坡區'
    }
  },
  statusLabels: {
    reproducible: '● 官網公開牌價直算',
    conditional: '◐ 含常規方案前提',
    partial_only: '○ 缺參數暫不算總額',
    over_limit: '▲ 超過目前方案上限',
    invalid: '▲ 請檢查輸入數值'
  },
  errors: {
    bannerPrefix: '輸入或分享連結有誤：',
    staleStamp: '畫面暫時保留前次有效結果',
    replayFailedPrefix: '分享連結無法載入：',
    unsupportedVersion: '不支援此分享連結版本 "{got}"（目前支援 v={expected}），為防算錯已停止載入。',
    unavailableRevision: '找不到牌價表版本 "{got}"（目前載入 "{expected}"），系統不會偷換成新版牌價重算。',
    disallowedParam: '連結含有未開放的參數名稱："{key}"',
    duplicateParam: '連結出現重複的參數："{key}"',
    malformedSegment: '連結參數格式有誤："{seg}"',
    invalidEncoding: '連結 # 參數含有無效的字元編碼',
    duplicateIncQuery: '事故期查詢參數衝突：同時傳入了 "iq" 與 "incQ"',
    commitRequired: 'committedM：請填寫月承諾量（若不綁約純隨選請填 0）',
    fieldRequiredInt: '{field}：請輸入整數',
    fieldNonNegInt: '{field}：請輸入 0 或正整數',
    fieldOutOfRange: '{field}：數值超出可計算範圍',
    fieldRequired: '{field}：此欄位為必填',
    windowExceeds: 'spikeWindowHours：30 天（720 小時）內事故時長不得超過 {max} 小時',
    factorMin: 'spikeFactor：流量放大倍率至少為 1',
    scrapePositive: 'scrapeIntervalSec：抓取間隔必須大於 0 秒',
    fieldNegative: '{field}：不得輸入負數',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: '常見問題與試算範圍說明',
    heading: '常見問題與計費細節說明',
    meta: '關於牌價來源、方案前提與本機隱私的直白說明',
    items: [
      {
        name: 'OverageIndex 用來算什麼？使用需要付費嗎？',
        answer:
          'OverageIndex 是完全免費（$0）的靜態網頁與本機離線 CLI 試算工具，幫工程團隊算清楚「平時 30 天隨時可查的雲端日誌要多少錢，以及遇上一次線上突發流量會多付多少帳單超額費用」。主表依官網公開牌價比較 Datadog Standard Logs（資料匯入 $0.10/GB、月承諾量 $3.00/百萬筆、隨選超額 $3.75/百萬筆）、OpenObserve Cloud 隨選版（資料匯入 $0.70/GB、查詢掃描 $0.01/GB）與 SigNoz Cloud Teams（$0.40/GB，帳號每月最低消費 $49.00），下方另附 New Relic 席次懸崖、Grafana 抓取間隔翻倍與 Better Stack 區域資料匯入單價試算。'
      },
      {
        name: '為什麼測試突發流量時，Datadog 的月承諾量會鎖定不變？',
        answer:
          '在實際的按月合約裡，你月初跟 Datadog 簽了多少筆數承諾量，就算沒用滿也要照付全額；反過來說，週二半夜突然發生一場 24 小時重試風暴，當月合約也不會自動幫你調高額度。鎖住月承諾量，才能看清真實的月中帳單超額衝擊：筆數衝破額度後，每多 100 萬筆要付 $3.75；若只是單筆日誌變胖、總筆數沒變，就只多收 $0.10/GB 的資料匯入費。想看「下個月重新調整承諾量」誰比較划算，展開主表下方的第二個折疊抽屜即可。'
      },
      {
        name: '為什麼查詢掃描量選「不清楚」時，OpenObserve 就不顯示總額？',
        answer:
          '因為 OpenObserve Cloud 的費用分兩邊收：資料匯入每 GB 收 $0.70，每次刷儀表板或追查事故搜日誌還要依掃過的資料量收 $0.01/GB。如果在你不確定查詢量時直接當作 0 來算，會讓總帳單看起來偏低，掩蓋了「每月掃 3,000 GB、4,500 GB、6,000 GB 時總費用會從 $240 漲到 $255 再到 $270（反超 Datadog）」這個關鍵差異。因此未填查詢量時，我們只列出確定的資料匯入費，不硬湊總額。'
      },
      {
        name: '為什麼 Better Stack 只算資料匯入費，30 天儲存費與總額都留白？',
        answer:
          'Better Stack 官網與公開定價 API 清楚列出了扣除 3 GB 免費額度後的各區域資料匯入單價（美國區 $0.15/GB、歐洲區 $0.10/GB、新加坡區 $0.35/GB），這部分可以直接精確算出。但公開文件並未說明「月初與月底寫入的日誌，在跨月帳單上如何滾動折算儲存費」的實證規則。與其自己編一條可能跟真實帳單不符的公式，不如先列出確定的匯入費，將未驗證的總額誠實留白。'
      },
      {
        name: '我輸入的日誌容量與筆數會傳送到你們的伺服器嗎？',
        answer:
          '絕對不會。所有運算皆在本機離線瀏覽器記憶體內完成，零遙測、無第三方分析腳本、無外部字型，並透過嚴格的 Content-Security-Policy（connect-src \'none\'）封鎖所有對外連線。當你按下「產生分享連結」時，參數只會寫在網址 # 號後方（#v=1&rev=...），瀏覽器不會將 # 後方的內容傳給網頁伺服器；不過收到連結的人與本機瀏覽紀錄仍看得到這些數字，分享前請勿填入公司機密資訊。'
      },
      {
        name: '如何在本機離線自己驗算，或回報原廠牌價更新？',
        answer:
          '你可以直接下載頁尾公開的 pricing-schemas.json 設定檔，或拉取原始碼以 node scripts/recompute.mjs 在本機離線逐分重算，它與網頁使用完全相同的精確分數引擎。若發現某家原廠調整了公開牌價或算式有誤，歡迎附上官方公開網址與去識別化數值範例寄至 audit@overageindex.com（請勿寄送真實帳單或帳號識別碼）。'
      }
    ]
  },
  methodology: {
    heroH1: '計費說明、廠商涵蓋範圍與牌價紀錄',
    heroDesc: '精確至美分的運算邏輯、9 家雲端觀測廠商哪些算哪些不算、公開牌價異動紀錄與獨立性原則。',
    tocAria: '本頁章節導覽',
    tocTitle: '本頁內容',
    toc: ['1. 帳單怎麼算的', '2. 9 家廠商涵蓋範圍', '3. 牌價更新紀錄', '4. 原廠公開出處', '5. 獨立性與勘誤', '6. CLI 與本機 MCP'],
    s1Title: '1. 精確十進位運算與狀態標籤說明',
    s1Meta: '運算引擎 v{engine} · 牌價表 {rev}',
    s1ProseBefore:
      '為避免 JavaScript 浮點數誤差，OverageIndex 所有試算皆以精確有理數 BigInt 分數執行，僅在最終顯示金額時採四捨五入取至美分。核心日誌計費引擎沒有任何隱藏黑盒，僅允許 4 種公開透明的計費運算子：',
    s1ProseAnd: ' 與 ',
    s1ProseEnd: '。',
    s1StatusAria: '計費狀態標籤說明表',
    s1StatusDescs: {
      reproducible: '必要用量參數齊全，完全依原廠官網公開牌價直接算出。',
      conditional:
        '算式完全精確，但包含一項明確揭露的常規方案前提（例如 Datadog 月承諾量 + 隨選超額組合；或 Grafana 以首級距單價試算、不含大量折扣）。',
      partial_only:
        '缺少某項必要用量，或原廠未公開某項計費細則（如未填 OpenObserve 查詢掃描量，或 Better Stack 跨月儲存滾存規則）。僅列出已確認項目，不硬湊總額。',
      over_limit:
        '輸入用量超過該方案的硬上限（如 New Relic Standard 超過 5 席 Full 使用者，或 Honeycomb Pro 超過 7.5 億筆事件）。畫面會明確標示撞到上限，絕不私自幫你自動升版。',
      invalid:
        '輸入負數、非數字、超出範圍，或開啟了不相容版本的分享連結。畫面會保留前次有效結果並提示輸入有誤。'
    },
    s1SelfHostedStrong: '為何表裡沒有「自建開源 $0」這一列：',
    s1SelfHostedText:
      ' 在正式環境自建託管 ClickHouse、OpenObserve 或 SigNoz 絕非零成本。公平的自建比較必須另行計入運算節點、NVMe/SSD 磁碟、物件儲存、跨可用區傳輸、備份升版與工程師輪值維運人力。',
    s2Title: '2. 9 家雲端觀測廠商：哪些算了、哪些沒算',
    s2Meta: '{verifiedAt} 核對',
    s2TableAria: '廠商涵蓋與排除範圍表',
    s2Cols: ['廠商', '頁面位置', '狀態', '已納入計算項目', '未納入或暫留白部分'],
    coverageRows: {
      Datadog: {
        placement: '上方主表（30天可查日誌）',
        included: 'Standard 日誌資料匯入（$0.10/GB）+ 30 天可搜尋日誌筆數（月承諾量 $3.00/百萬筆 + 隨選超額 $3.75/百萬筆）。',
        excluded: '主機監控、容器、自訂指標、APM 追蹤、Flex Logs、3/7/15 天保留級距與企業私密折扣。'
      },
      OpenObserve: {
        placement: '上方主表（30天可查日誌）',
        included: 'Cloud 隨選日誌資料匯入（$0.70/GB，預設 30 天保留）+ 查日誌掃描量（$0.01/GB）。未填掃描量時不顯示總額。',
        excluded: '12 個月年約（匯入 $0.50/GB，已於副標註明）、超過 30 天延長保留（每 30 天 +$0.02/GB）、自建企業版。'
      },
      SigNoz: {
        placement: '上方主表（30天可查日誌）',
        included: 'Cloud Teams 純日誌帳號：含 30 天保留，依 max($49.00, $0.40/GB) 計算。',
        excluded: '與指標、追蹤共用 $49 月低消之分攤（已於折疊抽屜列出增量算式）、新創優惠與企業專案合約。'
      },
      'New Relic': {
        placement: '席次懸崖試算（僅計席次）',
        included: 'Standard 5 席 Full 上限（$406）、升上 Pro 三種繳費週期總額（$2,094 / $2,345.28 / $2,512.80）與 5 Full + 1 Core（$455）對照。',
        excluded: '超過 100 GB 免費額度後之資料匯入費（Original $0.40 / Data Plus $0.60）、歐洲區加價、延長保留與 Compute 計費。'
      },
      'Grafana Cloud': {
        placement: '抓取間隔試算（指標 DPM）',
        included: '依原廠算式 max(P95 活躍序列, P95 每分鐘點數 / 1) − 1 萬條免費額，乘上 $6.50/千條首級距單價。',
        excluded: '大量級距折扣、$19 Pro 平台月費、使用者席次費、Grafana 日誌與追蹤費用。'
      },
      'Better Stack': {
        placement: '各區域單價表（僅計匯入）',
        included: '扣除 3 GB 免費額度後之隨選資料匯入費：美國區 $0.15/GB、歐洲區 $0.10/GB、新加坡區 $0.35/GB。',
        excluded: '待公開跨月存量滾存與首月折算之帳單實證前，30 天儲存費與 30 天總額維持留白。'
      },
      Honeycomb: {
        placement: '不納入美元比價',
        included: '僅揭露額度限制：Free 上限 2,000 萬筆/月；Pro $150 起（5,000 萬）至 7.5 億筆/月，連續兩個月超限具限流風險。',
        excluded: '不提供美元估算。Pro 中間級距與超額單價未完整公開，嚴禁以 $3/百萬筆硬猜線性價格。'
      },
      Axiom: {
        placement: '未排入 30 天日誌主表',
        included: '記錄其 Cloud 公開計費結構（$25 平台月費、含 1,000 GB 資料匯入、含 100 GB-hours 查詢運算與分級壓縮儲存）供查閱。',
        excluded: '因 Axiom 查詢以運算型 GB-hours 計價，無法由日誌 GB 數或掃描 GB 數推導，故不排入主表硬比。'
      },
      'ClickHouse Observability': {
        placement: '暫緩納入（仍在 Beta 期）',
        included: 'Managed Scale 目前公告未壓縮日誌牌價 $0.20/GB，並處於暫時性 5 折 Beta 優惠期。',
        excluded: '待正式版（GA）公開牌價與標準搜尋額度定案後再納入互動比價。'
      }
    },
    s3Title: '3. 原廠公開牌價更新紀錄',
    s3Meta: '分別記載發現異動日、人工核對日與原廠生效日',
    s3TableAria: '公開牌價更新紀錄表',
    s3Cols: ['牌價版本', '發現日期', '核對日期', '原廠生效日', '本站更新日', '異動摘要'],
    notStated: '原廠未註明',
    revSummaries: {
      '2026-12-23.v1':
        '首次核對並收錄 3 家 30 天可搜尋日誌主表牌價、New Relic 席次級距、Grafana 指標抓取計費、Better Stack 各區域資料匯入單價與 3 家排除/Beta 廠商邊界註記。'
    },
    s4Title: '4. 原廠公開牌價連結清冊',
    s4Meta: '共登錄 {count} 筆官方公開網址',
    s4TableAria: '原廠公開牌價連結表',
    s4Cols: ['編號', '廠商', '官方頁面與對應章節', '核對日期', '核對備註'],
    s5Title: '5. 獨立性原則與牌價勘誤回報',
    s5Meta: '無分潤連結 · 商業贊助與算費邏輯嚴格隔離',
    s5IndepStrong: '算費完全獨立：',
    s5IndepBefore:
      ' 任何廠商皆無法付費購買收錄、調整排序或放寬計費假設；主表固定依英文字母順序排列。未來若增設贊助版位，必將置於試算表格之外並明確標示為 ',
    s5PaidAd: '付費廣告',
    s5IndepAfter: '，絕不進入 Markdown 匯出內容，且零追蹤碼。',
    s5IntakeStrong: '發現原廠改價或算式有誤？',
    s5IntakeText:
      ' 歡迎檢附官方公開牌價網址、區域、方案級距、查看日期與去識別化之最小數值範例寄至 {email}（嚴禁寄送真實帳單、API 金鑰或客戶識別碼）。',
    s6Title: '6. 本機離線 CLI 與 MCP 服務',
    s6Meta: 'Node >= 18 · 零外部相依 · 100% 本機離線 stdio',
    s6Intro:
      '可直接在終端機執行，或以本機 MCP 服務接上支援 MCP 的開發助手。CLI 與 MCP 共用同一套鎖定 BigInt 計費引擎與 pricing-schemas.json，全程零對外連線、零遙測。',
    s6CliLabel: 'CLI 快速上手（支援 JSON、Markdown 與純文字）：',
    s6McpLabel: '本機 Stdio MCP 服務（4 個唯讀工具 + 牌價表資源）：',
    s6McpNote:
      '透過標準輸入輸出（stdio）提供 audit_log_overage、drill_new_relic_seat_cliff、drill_grafana_metrics_dpm、get_pricing_schemas 與唯讀資源 overageindex://pricing-schemas/v1。'
  },
  footer: {
    scopeLabel: '計算範圍與本機離線重算：',
    offlineScope:
      '固定 30 天（720h）帳單週期 · 美國區原廠公開牌價 · 100% 全量可搜尋日誌 · 免費工具（$0），支援以 {cli} 在本機離線重算。',
    disclosureLabel: '免責聲明：',
    legalDisclaimer:
      '本工具為獨立試算參考，與所列任何廠商均無從屬或背書關係。所有金額僅依標明之區域、方案前提、用量與核對日期下的官網公開牌價計算列明項目；不含企業私密折扣、抵用額度、稅費、遷移人力與未列明服務。各廠商實際壓縮、取樣與進位規則可能不同，實際費用請以正式訂購單與帳單為準。',
    charterLabel: '獨立性承諾：',
    charterText:
      'OverageIndex 獨立整理各原廠公開牌價。無分潤連結、無追蹤腳本、無外部字型、無付費排名。牌價勘誤（僅受理公開網址與去識別化數值）：{email}。',
    linkSimulator: '帳單試算',
    linkMethodology: '計費說明與牌價紀錄'
  },
  notFound: {
    kicker: 'HTTP 404 · 找不到頁面',
    h1: '404 — 找不到這個頁面',
    body: '你造訪的網址在 OverageIndex 上不存在。請回到雲端日誌月帳單與突發流量試算器，或檢視計費說明。',
    btnSimulator: '開啟帳單試算器',
    btnMethodology: '檢視計費說明'
  },
  markdown: {
    title: '# OverageIndex — 30 天雲端日誌月帳單與突發流量試算表',
    invalidMsg: '# OverageIndex 試算表\n\n目前輸入參數無效，暫時無法匯出。',
    statusLabel: '資料說明',
    statusValue: '情境試算 · 依據原廠公開牌價 · {verifiedAt} 核對',
    revisionLabel: '牌價表版本',
    engineLabel: '引擎 v{engine}',
    scopeLabel: '試算前提',
    scopeValue: '{days} 天週期（{hours}h）· {region} 區 · {channel} · 保留 {retention} 天可查 · {indexPct}% 全量可搜尋 · {currency}',
    baselineLabel: '平時月用量',
    baselineValue:
      '資料匯入 = `{gb} GB`，可搜尋筆數 = `{events}M`，Datadog 鎖定月承諾量 = `{commit}M`，OpenObserve 查詢掃描 = `{q}`',
    incidentLabel: '突發流量情境',
    incidentValue:
      '{mode} → 資料匯入 = `{gb} GB` (+{extraGb} GB)，可搜尋筆數 = `{events}M` (+{extraEvents}M)，月承諾量 = `{commit}M`（鎖定不變），查詢掃描 = `{q}`',
    unknownRefused: '不清楚（暫不算總額）',
    modeBaseline: '平時正常月（無突發流量）',
    modeSync: '事故持續 {hours}h、放大 {factor} 倍（日誌筆數與容量同步成長）',
    modePayload: '事故持續 {hours}h、放大 {factor} 倍（僅單筆日誌變胖，總筆數固定）',
    mainHeading: '## 30 天可搜尋日誌月帳單比較（固定依字母排序）',
    tableHeaders: ['廠商方案', '平時月帳單', '事故月帳單', '因事故多付', '狀態', '算式（事故月）'],
    partialRefused: '缺參數 / 暫不算總額',
    refused: '暫不算差額',
    exclusionsHeading: '## 未計入項目與前提說明',
    exclusions: [
      '全部依原廠公開牌價計算；不含企業私密折扣、承諾消費抵用金、稅費、跨區傳輸費、遷移人力與其他觀測訊號（主機、容器、指標、APM 追蹤）。',
      '預設各廠商接收相同計費資料匯入 GB 數以便橫向對照；實際壓縮率與計量點因廠商而異。',
      '測試月中突發流量時，Datadog 當月承諾量全程鎖定，不會自動重簽合約。',
      'SigNoz $49/月最低消費適用於獨立純日誌新帳號；既有跨訊號帳號僅需計算超過 $49 後的新增費用。',
      'OpenObserve 須填寫查日誌掃描 GB 數；不確定時僅列資料匯入費，不硬湊總額與差額。'
    ],
    sourcesHeading: '## 原廠公開牌價出處',
    verifiedWord: '核對日期',
    disclaimerHeading: '## 免責聲明',
    offlineLine: '本機離線 CLI 重算：`node scripts/recompute.mjs` · 頁面網址：{url}'
  }
};

export default zhTW;
