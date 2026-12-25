// Simplified Chinese (zh-CN) single-source dictionary for OverageIndex v2.0.
// Human-first Chinese engineer plain speech: zero translationese, zero bureaucratic audit jargon, 100% rate-card precision.

const zhCN = {
  meta: {
    code: 'zh-CN',
    slug: 'zh-cn',
    htmlLang: 'zh-CN',
    hreflang: 'zh-CN',
    nativeName: '简体中文',
    shortLabel: '简中',
    homePath: '/zh-cn/',
    methodologyPath: '/zh-cn/methodology/',
    title: 'OverageIndex — 云日志月账单与故障流量暴增试算器',
    methodologyTitle: '计费说明、厂商范围与价格更新记录 — OverageIndex',
    methodologyDescription:
      'OverageIndex 的精确小数算费规则、9 家云观测厂商纳入与排除说明、官网公开价更新记录及独立性声明。',
    notFoundTitle: '404 — 页面未找到 — OverageIndex',
    h1: '云日志月账单与故障流量暴增试算器',
    tagline:
      '算清一次接口重试风暴或误打大段 JSON，会让月底的 30 天云日志账单多花多少钱——基于 Datadog、OpenObserve、SigNoz 官网公开价，纯浏览器本地计算，零数据上传。'
  },
  nav: {
    primaryAria: '主导航',
    simulator: '账单试算',
    methodology: '计费说明与出处',
    langAria: '选择语言',
    edition: '示例测算 · 基于厂商官网公开价 · {verifiedAt} 核对',
    deck: '算清一次线上故障或重试风暴，会让 30 天可查云日志月账单在 Datadog、OpenObserve 和 SigNoz 上多花多少钱。'
  },
  film: {
    triggerLabel: '33 秒看懂账单暴涨',
    triggerNote: '同源 MP4 · 点击后才加载',
    dialogTitle: '33 秒看懂云日志账单暴涨',
    dialogMeta: '场景 01 · 38.5× 费用差距 · 零外发请求',
    closeLabel: '关闭',
    closeAria: '关闭演示视频窗口',
    videoAria: 'OverageIndex 33 秒账单暴涨演示视频',
    noSupport: '当前浏览器不支持内联播放 MP4 视频。'
  },
  hero: {
    inputs: {
      gbLabel: '平时每月日志量',
      gbUnit: 'GB/月',
      gbHint: '风平浪静的正常月份里，所有服务写入的日志总大小',
      eventsLabel: '平时每月可检索条数',
      eventsUnit: '百万条 (M)',
      eventsHint: '保留 30 天随时可搜的日志总行数（按每条约 1 KB 算，300 GB ≈ 300M 条）',
      commitLabel: 'Datadog 提前包月额度',
      commitUnit: 'M · 故障期锁定',
      commitHint: '你在 Datadog 预购的月度条数包；月中突发故障来不及改合同，超出部分按超额价算',
      queryLabel: '每月查日志扫描量（OpenObserve）',
      queryUnit: 'GB/月',
      queryHint: '刷监控面板与排障搜日志扫过的数据量；不确定可点右侧“不清楚”'
    },
    gbAria: '平时每月日志写入量（GB）',
    eventsAria: '平时每月可检索日志条数（百万条）',
    commitAria: '锁定的 Datadog 提前包月条数额度（百万条）',
    queryAria: 'OpenObserve 每月查日志扫描量（GB）',
    unknownPlaceholder: '不清楚',
    unknownBtn: '不清楚',
    presetsAria: '常见故障暴增场景',
    preset24Sync: '故障 24h · 条数暴增 5×',
    preset24Payload: '故障 24h · 单条变大 5×',
    preset72Sync: '故障 72h · 周末连爆 5×',
    presetBase: '正常月份（无故障）',
    scenariosAria: '12 组常见真实场景预设',
    scenarioCustom: '自定义参数（可选下方预设）',
    resetBtn: '恢复默认',
    scenarios: {
      'retry-storm-24h-sync': '01 · 接口重试风暴：24 小时日志条数暴增 5 倍',
      'json-bloat-24h-payload': '02 · 误打大段 JSON：24 小时单条日志变大 5 倍',
      'weekend-loop-72h-sync': '03 · 周末死循环没人管：连爆 72 小时（条数 5 倍）',
      'steady-baseline-300': '04 · 平时正常月份：300 GB / 3 亿条（无故障）',
      'early-team-80gb-floor': '05 · 小团队低用量：80 GB（触发 SigNoz $49 保底）',
      'signoz-floor-edge-122-5': '06 · SigNoz 刚好用满 $49 保底线（122.5 GB）',
      'ondemand-low-scan-3k': '07 · 不包月纯按量 · 查日志较少（月扫 3,000 GB）',
      'exact-crossover-4-5k': '08 · 查询费打平点：OO = DD（扫 4,500 GB，$255）',
      'heavy-dashboard-scan-6k': '09 · 监控大盘高频轮询（月扫 6,000 GB）',
      'oo-query-unknown-refused': '10 · 不清楚每月查多少日志（OO 暂不算总价）',
      'recommit-flip-30m-10kb': '11 · 单条 10 KB 大日志（3,000 万条 · 次月打平）',
      'high-volume-fleet-2400': '12 · 大流量生产集群（2,400 GB / 包月 20 亿条）'
    }
  },
  verdict: {
    kicker: '同样多写 +{extraGB} GB 日志 · Datadog 多掏的钱差了',
    syncLabel: '条数暴增 5×（如重试风暴）',
    payloadLabel: '单条变大 5×（如打大 JSON）',
    overageNote: '含 +{amount} 条数超额费',
    zeroOverageNote: '$0.00 条数超额费',
    plainExplain:
      'SigNoz（$0.40/GB）和 OpenObserve（$0.70/GB）按日志体积收钱，多写 40 GB 固定多花 +$16 或 +$28。Datadog 除了收 $0.10/GB 写入费，超出包月额度的每百万条还要按 $3.75 计费（比包月价 $3.00 贵 25%）——所以重试风暴多打 4,000 万条日志，会直接多扣 $150 条数超额费。',
    svgAria: 'Datadog 条数暴增 5 倍与单条体积变大 5 倍的多出费用对比图'
  },
  glossary: {
    summary: '不熟云日志计费？30 秒看懂这 4 个词',
    toggleLabel: '展开说明',
    closeLabel: '收起说明',
    items: [
      {
        term: '1. 日志体积（GB）vs 可检索条数（M）',
        body: '云日志常见两种收钱方式：一种按总体积（GB）算，像寄快递称重；另一种按可检索条数（M = 百万条，即官网说的 Indexed Events）按行收费。短日志条数极多但体积不大，按条收费时账单会涨得非常快。'
      },
      {
        term: '2. 提前包月额度（Commit）与超额价',
        body: '用 Datadog 保留 30 天可查日志时，团队通常会月初预购固定条数包（月付公开价 $3.00/百万条），没用完也照扣。一旦某天线上故障把额度打穿，超出的条数按 $3.75/百万条（贵 25%）收超额费。'
      },
      {
        term: '3. 条数暴增 vs 单条变大',
        body: '接口超时引发疯狂重试，会让日志行数翻几倍（条数暴增），直接打穿条数额度；而不小心把大段 JSON 打进一条日志里，总体积虽然也涨了，但行数没变（单条变大），不会触发按条超额费。'
      },
      {
        term: '4. 查日志扫描量（Query GB）与月最低消费',
        body: 'OpenObserve 写入费较低（按量 $0.70/GB），但每次搜日志、刷看板会按扫过的数据量收 $0.01/GB 查询费；SigNoz 团队版不收按条费和查询费（一口价 $0.40/GB），但整个账号每月有 $49 最低消费保底。'
      }
    ]
  },
  ledger: {
    sectionAria: '30 天云日志月账单对比表',
    heading: '30 天可检索日志月账单对比（Datadog · OpenObserve · SigNoz）',
    tableAria: '30 天云日志月账单对比明细表',
    colVendor: '厂商与计费方式',
    colBase: '平时月账单',
    colInc: '故障月账单',
    colDelta: '因故障多花的钱',
    scopeReadout: '故障月：{gb} GB · {events}M 条 · 价格表 {rev}{stale} · 按字母排',
    staleTag: ' · 输入有误，暂显旧值',
    formulaToggle: '▸ 查看算式与官网价格链接',
    totalLabel: '合计',
    verifiedPrefix: '核对日期',
    totalRefused: '暂不算总价',
    refusedQUnknown: '需填查询扫描量',
    ingestPrefix: '仅写入费：{amount}',
    ingestDeltaOnly: '仅写入费增加 {amount}',
    floorActive: '按 $49 月最低消费计',
    unknownRefused: '未填写（暂不算总价）',
    captionOverage: '含 +{amount} 条数超额费（$3.75/M）',
    captionDdIngestOnly: '仅多出写入费 · 条数未超额度',
    captionLinearIngest: '按 GB 实算 · 无超额加价',
    captionFloorAbsorbed: '仍在 $49 月最低消费额度内',
    captionNoSpike: '正常月份（无故障）',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '写入 $0.10/GB + 包月 $3.00/百万条 + 超额 $3.75/百万条（月中突发故障期间包月额度保持不变）',
      'oo.cloud.ondemand':
        '按量付费：写入 $0.70/GB + 查日志扫描 $0.01/GB（若签 1 年合约写入价为 $0.50/GB）',
      'signoz.teams.monthly.logsOnly':
        '一口价 $0.40/GB 含 30 天保留（账号月最低消费 $49；若已用它跑指标或链路，共同抵扣这 $49 保底）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '日志写入费（$0.10/GB）',
      'dd.logs.standard.monthly:index': '可检索日志条数（30天）',
      'oo.cloud.ondemand:ingest': '日志写入费（含 30 天保留）',
      'oo.cloud.ondemand:query': '查日志扫描数据量',
      'signoz.teams.monthly.logsOnly:ingest': '日志写入与 30 天保留'
    },
    avgBytesDerived: '折算单条大小：{base} B/条{inc}',
    avgBytesArrow: ' → {inc} B/条',
    avgBytesNA: '折算单条大小：不适用（0 条）',
    inMemoryNote: '纯浏览器本地计算 · 0 网络请求',
    shareBtn: '生成分享链接',
    copyMdBtn: '复制 Markdown 测算表',
    copiedFeedback: '已复制到剪贴板。',
    manualCopyFeedback: '已在下方生成（请手动复制）。',
    appliedHashFeedback: '已更新浏览器地址栏（仅本地 # 参数）。',
    sharePanelTitle: '本地分享链接（#fragment）预览：',
    sharePanelNoteBefore: '根据浏览器规范（RFC 3986），网址 ',
    sharePanelNoteAfter:
      ' 后面的参数不会发给任何服务器，但会留在本地浏览记录及你发给别人的链接里。请勿填入公司内部名称或私密折扣价。',
    shareRoundLabel: '把参数四舍五入为整数',
    shareDrillsLabel: '同时带上 New Relic、Grafana 与 Better Stack 参数',
    sharePreviewAria: '分享链接预览',
    copyShareBtn: '复制链接',
    applyHashBtn: '写入当前地址栏',
    mdPreviewLabel: 'Markdown 费用明细导出（含计算公式、官网链接与免责声明）：'
  },
  drawers: {
    customSummary: '▸ 自定义故障持续几小时、翻几倍及故障期查日志量 · 当前：{active} · 故障期扫描 = {q}',
    editLabel: '修改参数',
    windowLabel: '故障持续时长（0–720 小时）',
    factorLabel: '流量放大倍数（>=1×）',
    modeLabel: '故障放大方式',
    modeAria: '故障期间什么在增长',
    modeSync: '日志条数与体积一起翻倍',
    modePayload: '只有单条日志变大（总条数不变）',
    modeBaseline: '无故障（平时正常月）',
    modeSyncShort: '条数暴增',
    modePayloadShort: '单条变大',
    modeBaselineShort: '无故障',
    modeBaselineDesc: '0h（无故障）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '故障月 OO 查日志扫描量（GB）',
    unknownText: '不清楚',
    recommitSummary:
      '▸ 如果下个月重新调整 Datadog 包月额度呢？ · 单条日志达 10 KB 以上（300 GB 仅 {events}M 条 / {bytes}）时 Datadog 才会追平 SigNoz',
    inspectLabel: '展开对比',
    recommitTableAria: '下月重调 Datadog 包月额度的费用打平对比表',
    colIndexedEvents: '可检索条数（固定 300 GB）',
    colDdRecommit: 'Datadog 下月按实重签',
    colSzStandalone: 'SigNoz 纯日志账号',
    colDdLocked: 'Datadog 保持 {commit}M 包月',
    bPerEvt: '{bytes} B/条',
    recommitNoteSSR:
      '同样每月 300 GB 日志，只有当单条日志平均长达 10,000 B（总共仅 3,000 万条）且下个月把包月额度刚好调到 3,000 万条时，Datadog（$120.00）才会追平 SigNoz。若当前合同锁在 3 亿条，Datadog 仍需付 $930.00。另外，若你的 SigNoz 账号原本已有 $40 指标/链路消费，新增 $20 日志只需补差价 +$11.00（凑满 $49 保底后的超出部分）。',
    recommitNoteRuntime:
      '同样每月 300 GB 日志，只有当单条日志平均长达 10,000 B（仅 3,000 万条）且下个月重新调低包月额度时，Datadog 才会与 SigNoz 在 $120.00 打平。在当前已锁定的 {commit}M 包月额度下，当月账单不会自动缩水。SigNoz 已有账号新增日志的实际增量公式：max($49, 原消费 + 新增) − max($49, 原消费)，如原消费 $40 + 新增日志 $20 = 实付多出 +$11.00。'
  },
  crossover: {
    sectionAria: 'OpenObserve 与 Datadog 查询费反超临界点',
    heading: '查日志扫多少数据，OpenObserve 总账单才会反超 Datadog？',
    meta: '对比条件：每月 300 GB · 6,000 万条日志 · Datadog 不包月纯按量',
    intro:
      'OpenObserve 写入便宜（$0.70/GB），但每次搜日志、刷监控看板要按扫描的数据量收 $0.01/GB。在 300 GB、6,000 万条日志且不包月的场景下，每月查日志扫过的数据一旦超过 4,500 GB（$255.00），总费用就会反超 Datadog 纯按量；而 SigNoz 查日志不收费，固定为 $120.00。',
    plateTitle: '30 天总账单（$）随每月查询扫描量（GB）的变化',
    plateRight: '打平点：扫描 4,500 GB（$255.00）',
    svgAria: 'OpenObserve 与 Datadog 纯按量在扫描 4,500 GB、$255 处费用交叉的折线图',
    svgDdLabel: 'Datadog 纯按量 $255.00',
    svgCrossLabel: '打平点：4,500 GB',
    svgSlopeLabel: '每多扫 1,500 GB +$15',
    tableAria: '不同查询扫描量下的三家账单对比',
    colQueryScan: '每月查日志扫描量',
    colOO: 'OpenObserve',
    colDd: 'Datadog（不包月）',
    colDiff: 'OO 比 DD 多/少',
    colSzRef: 'SigNoz（免查询费）',
    loadAria: '把该查询扫描量载入上方主计算器',
    loadBtn: '代入扫描 {q} GB',
    note: '监控面板或人工排障每多扫 1,500 GB 日志，OpenObserve 账单增加 +$15.00。点上方按钮可将该组数字直接代入主表。'
  },
  drills: {
    sectionAria: '另外两个常见的云监控账单跳档点',
    heading: '另外两个容易踩坑的计费点：席位跳档与高频抓取翻倍',
    meta: '独立官网价格试算（不计入上方日志月账单）',
    nr: {
      title: 'New Relic 第 6 个全权限席位跳档（5 人 → 6 人）',
      intro:
        'New Relic Standard 版最多只允许开 5 个全权限（Full）工程师席位（合计 $406/月）。当团队第 6 个工程师也需要完整排障权限时，整套账号必须全部升到 Pro 版（至少 $2,094/月）——除非第 6 个人改用权限受限的 $49 Core 席位（合计 $455/月）。',
      shareBtn: '分享 New Relic 测算',
      svgAria: 'New Relic 从 5 个 Standard 席位 $406 跳升至 6 个 Pro 席位 $2,094 以上的示意图',
      svg5Std: '5 人 Std：$406',
      svg6Cap: '第 6 个全权限：触发 Standard 5 人封顶',
      svgProDelta: '整号升 Pro：每月至少多花 +$1,688 (+416%)',
      svgStdFoot: 'Standard 版（仅算席位费）',
      svgProFoot: '6 人 Pro 版：年付折月 $2,094 · 月付 $2,345.28 · 按需 $2,512.80',
      presetsAria: 'New Relic 团队人数预设',
      p5: '5 人 Std ($406)',
      p6Std: '加第 6 人（触顶）',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6 人全升 Pro ($2,094+)',
      editionLabel: '套餐版本',
      editionAria: 'New Relic 套餐版本',
      optStd: 'Standard（上限 5 个 Full）',
      optPro: 'Pro 版本',
      fullLabel: 'Full 全权限：',
      coreLabel: 'Core ($49)：',
      decFullAria: '减少 1 个 Full 席位',
      incFullAria: '增加 1 个 Full 席位',
      fullAria: 'Full 全权限人数',
      decCoreAria: '减少 1 个 Core 席位',
      incCoreAria: '增加 1 个 Core 席位',
      coreAria: 'Core 受限席位人数',
      perMo: '/ 月',
      stdTag: 'Standard · {full} 个 Full，{core} 个 Core',
      proTag: 'Pro 版本 · {full} 个 Full，{core} 个 Core',
      overLimitStamp: '超出 STANDARD 版 5 个全权限席位上限',
      switchProBtn: '查看整号升至 Pro 的费用（{full} 人）→',
      overLimitMsg:
        'Standard 版最多只能开 {max} 个 Full 全权限席位，且同一个账号不能混搭 Standard 和 Pro 席位。你只能把所有人一起升到 Pro 版，或者给第 6 位同事分配权限受限的 Core 席位（$49/人）。',
      altPrefix: '省钱折中方案：',
      tryCoreBtn: '试试 5 Full + 1 Core（{amount}）',
      stdNoteSSR:
        '{formula}。开第 6 个 Full 席位会撞上 Standard 版 5 人上限（工具不会偷偷帮你默认升级）；若整号升到 Pro 版，6 人月费为 $2,094.00（年付折月）至 $2,512.80（按需）。受限权限折中方案：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。受限权限折中方案：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。此处仅算人员席位费，不含超出 100 GB 免费额度后的数据写入费。',
      proTableAria: 'New Relic Pro 付款方式对比',
      colCadence: 'Pro 版付款方式',
      colMonthly: '每月席位总价',
      colDeltaVs5: '比 5 人 Std 多花',
      proCadences: {
        annualMonthlyEquiv: 'Pro 按年预付（折合每月）',
        monthlyBilling: 'Pro 按月付费',
        payAsYouGo: 'Pro 纯按需付费（Pay-As-You-Go）'
      },
      perSeat: '/人',
      proNotePrefix: '受限权限折中方案：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 查看官网价格链接（New Relic）',
      invalidStamp: '请检查输入数值'
    },
    gf: {
      title: 'Grafana 指标抓取间隔翻倍陷阱（60 秒 → 15 秒）',
      intro:
        'Grafana Cloud Pro 套餐自带的 10,000 条免费指标额度，默认你每 60 秒抓取一次（每分钟写 1 个点）。如果有人把 Prometheus 的 scrape_interval 改成 15 秒，每分钟写入点数会翻 4 倍——哪怕一条新指标都没加，原本免费的 8,000 条指标也会被折算成 32,000 条计费（每月多花约 $143）。',
      shareBtn: '分享 Grafana 测算',
      svgAria: 'Grafana Cloud 在 15 秒抓取间隔下折算计费指标数冲破 1 万免费额度的标尺图',
      svgIncluded: '1 万条免费线',
      svgBillable: '折算 {n} 条计费',
      svgPreview15s: '若改 15 秒抓取：折算 3.2 万条 → +$143/月',
      svgExcess: '超免费线 +{excess} 条 → {cost}/月',
      svgWithinFree: '在 1 万免费额度内（改 15s 会升至 32k / +$143）',
      svgSeriesAxis: '5 万条指标',
      presetsAria: 'Prometheus 抓取间隔预设',
      p60: '60秒 · 1× ($0)',
      p30: '30秒 · 2× ($39)',
      p15: '15秒 · 4× ($143)',
      p10: '10秒 · 6× ($247)',
      seriesLabel: '活跃指标条数（P95）',
      intervalLabel: '抓取间隔（秒）',
      lblDpm: '每分钟写入点数 (DPM)',
      lblBillable: '折算计费条数',
      lblExcess: '超出 1 万免费额',
      lblCost: '预估超额月费',
      formulaNoteSSR:
        '算式：{formula} × $6.50/千条 = {cost}。把抓取间隔调密到 15 秒后，折算计费指标升至 {bill15} 条（超出免费额 {exc15} 条）→ 按首档单价约多花 {cost15}/月（不含 $19.00 Pro 基础月租与大客户阶梯折扣）。',
      formulaNoteRuntime:
        '算式：{formula} × $6.50/千条 = {cost}。把抓取间隔改回 60 秒即可立刻把这笔超额费降回 $0（不含 ${fee} Pro 基础月租与阶梯折扣）。',
      sourcesToggle: '▸ 查看官网价格链接（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 各地区日志写入单价参考',
    heading: 'Better Stack 各地区日志写入单价参考（仅列写入费）',
    meta: '写入 {ingested} GB − 免费 {free} GB（{days}天）= 计费 {billable} GB · 30 天总价暂留空',
    intro:
      'Better Stack 按机房地区收取不同的日志写入费（扣掉 3 GB 免费额度后：欧洲 $0.10/GB、美国 $0.15/GB、新加坡 $0.35/GB）。我们只列出官网已确认的写入费，不填 30 天总价，因为官网公开文档没写清跨月留存日志在真实账单上如何按天折算。',
    inputLabel: '每月日志写入量（GB）',
    inputHint: '已自动扣除前 3 GB 免费额度（如 303 → 按 300 GB 计费）',
    tableAria: 'Better Stack 各地区日志写入价格表',
    colRegion: '地区',
    colIngestRate: '写入单价',
    colBillable: '计费 GB',
    colIngestFee: '当月写入费',
    colRetentionList: '官网存储标价',
    colRetentionFee: '30 天存储费',
    colTotal30d: '30 天总账单',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未算总价（规则未公开）',
    unverifiedNote:
      '为什么后两列留空：Better Stack 官网页面和公开定价接口可以核实每 GB 写入单价，但没有公开“首月逐步写入的日志在跨月时怎么算存储费”的真实账单细则。宁可留空说明，也不瞎猜一个可能算错的总价。',
    sourcesToggle: '▸ 查看官网价格链接（Better Stack）',
    regions: {
      US: '美国',
      EU: '欧洲',
      SG: '新加坡'
    }
  },
  statusLabels: {
    reproducible: '● 官网公开价直算',
    conditional: '◐ 含常规套餐前提',
    partial_only: '○ 缺参数暂不算总价',
    over_limit: '▲ 超出当前套餐上限',
    invalid: '▲ 请检查输入数值'
  },
  errors: {
    bannerPrefix: '输入或分享链接有误：',
    staleStamp: '当前仍显示上一次有效结果',
    replayFailedPrefix: '分享链接无法载入：',
    unsupportedVersion: '不支持该分享链接版本 "{got}"（当前支持 v={expected}），为防算错已停止载入。',
    unavailableRevision: '未找到价格表版本 "{got}"（当前页面为 "{expected}"），不会偷偷替换成新版价格重算。',
    disallowedParam: '链接中含有未知的参数名："{key}"',
    duplicateParam: '链接中出现了重复的参数："{key}"',
    malformedSegment: '链接参数格式不正确："{seg}"',
    invalidEncoding: '链接 # 参数中包含无法解析的字符编码',
    duplicateIncQuery: '故障期查询参数冲突：同时传入了 "iq" 和 "incQ"',
    commitRequired: 'committedM：请填写包月额度（如果不包月纯按量，请填 0）',
    fieldRequiredInt: '{field}：请填写整数',
    fieldNonNegInt: '{field}：请填写 0 或正整数',
    fieldOutOfRange: '{field}：数值超出可计算范围',
    fieldRequired: '{field}：此项不能为空',
    windowExceeds: 'spikeWindowHours：30 天（720 小时）内故障时长不能超过 {max} 小时',
    factorMin: 'spikeFactor：流量放大倍数至少为 1',
    scrapePositive: 'scrapeIntervalSec：抓取间隔必须大于 0 秒',
    fieldNegative: '{field}：不能填负数',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: '常见问题与计算范围说明',
    heading: '常见问题与计费细节说明',
    meta: '关于价格来源、合约前提与本地隐私的直白说明',
    items: [
      {
        name: 'OverageIndex 用来算什么？使用收费吗？',
        answer:
          'OverageIndex 是一个完全免费（$0）的网页与本地命令行试算工具，专门帮开发团队算清“平时 30 天在线可查的云日志要花多少钱，以及遇到一次线上故障暴增会多掏多少冤枉钱”。主表按官网公开价对比 Datadog Standard Logs（写入 $0.10/GB、按月预购额度 $3.00/百万条、超额 $3.75/百万条）、OpenObserve Cloud 按量版（写入 $0.70/GB、查询扫描 $0.01/GB）和 SigNoz Cloud Teams（$0.40/GB，账号月保底 $49.00），下方还附带 New Relic 席位跳档、Grafana 抓取间隔翻倍和 Better Stack 各地区写入单价测算。'
      },
      {
        name: '为什么测试线上故障暴增时，Datadog 的包月额度是锁定不变的？',
        answer:
          '在真实的按月付费合同里，你月初在 Datadog 认购了多少条数额度，哪怕没用完也要全额付钱；反过来，周二半夜突然来了一场 24 小时重试风暴，当月合同也不会自动帮你改大额度。把包月额度锁住，才能看清真实的月中超额账单：条数打穿额度后，每多 100 万条要付 $3.75；而如果只是单条日志变胖、条数没涨，就只多收 $0.10/GB 的写入费。如果你想看“下个月重新调整包月额度”谁更划算，点开主表下方的第二栏折叠抽屉即可。'
      },
      {
        name: '为什么把查询扫描量设成“不清楚”时，OpenObserve 就不显示总价了？',
        answer:
          '因为 OpenObserve Cloud 的账单分两头收：写入每 GB 收 $0.70，每次刷监控看板或排障搜日志还要按扫过的数据量收 $0.01/GB。如果我们在你不清楚查询量时默认当成 0 来算，会让它的总价显得虚低，掩盖了“每月扫 3,000 GB、4,500 GB、6,000 GB 时总账单会从 $240 涨到 $255 再到 $270（反超 Datadog）”这个关键事实。所以没填查询量时，我们只列出确定的写入费，不硬凑总价。'
      },
      {
        name: '为什么 Better Stack 只算写入费，30 天存储费和总价都留空？',
        answer:
          'Better Stack 官网和公开定价 API 明确写出了扣掉 3 GB 免费额度后的各地区写入单价（美国 $0.15/GB、欧洲 $0.10/GB、新加坡 $0.35/GB），这部分能算得一分不差。但官网文档没有披露“第一天写进去的日志和月底写进去的日志，在跨月账单上具体怎么滚动收存储费”的核实规则。与其拍脑袋编一个公式误导你，不如先把确定的写入费列出来，把没把握的总价诚实留空。'
      },
      {
        name: '我填进去的日志用量数据会上传到你们的服务器吗？',
        answer:
          '绝对不会。所有加减乘除都在你自己的浏览器内存里算完，页面没有挂任何第三方统计代码、没有加载外部字体，而且用严格的浏览器安全策略（CSP connect-src \'none\'）彻底封死了联网请求。当你主动点“生成分享链接”时，参数只写在网址的 # 号后面（#v=1&rev=...），浏览器不会把 # 后面的内容发给服务器；不过收到这条链接的人和你本机的浏览器历史记录能看到这些数字，分享前别把公司机密写进去就行。'
      },
      {
        name: '我怎么在本地自己验算一遍，或者反馈某家官网改价了？',
        answer:
          '你可以直接下载页面底部公开的 pricing-schemas.json，或者拉取代码在本地运行 node scripts/recompute.mjs，它和网页用的是同一套精确分数引擎，算出来的每一美分都完全一致。如果发现哪家厂商官网调价了，或者某条计费规则有疏漏，欢迎把官网公开链接和脱敏后的数字例子发到 audit@overageindex.com（请千万不要发真实公司账单或账号信息）。'
      }
    ]
  },
  methodology: {
    heroH1: '计费说明、厂商范围与价格更新记录',
    heroDesc: '精确到美分的算费逻辑、9 家云观测厂商哪些算哪些不算、官网公开价变更记录以及独立性原则。',
    tocAria: '本页章节导航',
    tocTitle: '本页内容',
    toc: ['1. 账单怎么算的', '2. 9 家厂商纳入范围', '3. 价格表更新记录', '4. 官网价格出处', '5. 独立性与纠错', '6. CLI 与本地 MCP'],
    s1Title: '1. 精确算费逻辑与状态标签含义',
    s1Meta: '计算引擎 v{engine} · 价格表 {rev}',
    s1ProseBefore:
      '为了避免 JavaScript 浮点数带来的一分钱误差，OverageIndex 所有运算都用 BigInt 精确分数完成，只在最后展示金额时按四舍五入保留到美分。核心日志引擎没有任何隐藏黑盒，只允许 4 种公开透明的基础计费方式：',
    s1ProseAnd: ' 和 ',
    s1ProseEnd: '。',
    s1StatusAria: '计费状态标签说明',
    s1StatusDescs: {
      reproducible: '所需用量参数齐全，完全按厂商官网公开标价表直接算出。',
      conditional:
        '算式完全精确，但带有一条写明的常规套餐前提（例如 Datadog 按月预购额度 + 按需超额组合；或 Grafana 按首档超额单价算、未计大客户阶梯折扣）。',
      partial_only:
        '缺少某项必填用量，或厂商未公开某项细则（如未填 OpenObserve 查询扫描量，或 Better Stack 跨月存储滚存细则）。只展示能确定的分项，不硬凑总价。',
      over_limit:
        '输入用量超过了该套餐的硬上限（如 New Relic Standard 超过 5 个 Full 用户，或 Honeycomb Pro 超过 7.5 亿事件）。页面会明确提示撞上限，绝不偷偷替你自动升级套餐。',
      invalid:
        '填入了负数、非数字、超范围数值，或打开了不兼容版本的分享链接。页面会保留上一次算出的有效数字，并提示输入有误。'
    },
    s1SelfHostedStrong: '为什么表里没有“自建开源 $0”这一行：',
    s1SelfHostedText:
      ' 在生产环境自己搭 ClickHouse、OpenObserve 或 SigNoz 并不是免费的。公平的自建成本对比必须另行算上云服务器、NVMe 硬盘、对象存储、跨可用区流量、升级备份以及工程师半夜起来排障的值班人力。',
    s2Title: '2. 9 家云观测厂商：哪些算了、哪些没算',
    s2Meta: '{verifiedAt} 核对',
    s2TableAria: '厂商计费覆盖与排除范围表',
    s2Cols: ['厂商', '页面位置', '状态', '已算进来的项目', '未包含或暂留空的部分'],
    coverageRows: {
      Datadog: {
        placement: '上方主表（30天可查日志）',
        included: 'Standard 日志写入（$0.10/GB）+ 30 天可检索日志条数（按月预购 $3.00/百万条 + 超额 $3.75/百万条）。',
        excluded: '主机监控、容器、自定义指标、APM 链路、Flex Logs 冷存、3/7/15 天保留档及大客户私密折扣。'
      },
      OpenObserve: {
        placement: '上方主表（30天可查日志）',
        included: 'Cloud 按量日志写入（$0.70/GB，含 30 天保留）+ 查日志扫描数据量（$0.01/GB）。未填扫描量时不显示总价。',
        excluded: '1 年合约价（写入 $0.50/GB，已在副标题注明）、超过 30 天的延长保留（每 30 天 +$0.02/GB）、自建企业版。'
      },
      SigNoz: {
        placement: '上方主表（30天可查日志）',
        included: 'Cloud Teams 纯日志账号：含 30 天保留，按 max($49.00, $0.40/GB) 计算。',
        excluded: '与指标、链路共用 $49 月保底时的分摊（已在折叠抽屉给出增量算法）、初创优惠与企业定制合同。'
      },
      'New Relic': {
        placement: '席位跳档测算（仅算席位）',
        included: 'Standard 版 5 个 Full 席位封顶（$406）、升 Pro 版三种付款周期总价（$2,094 / $2,345.28 / $2,512.80）及 5 Full + 1 Core（$455）折中方案。',
        excluded: '超出 100 GB 免费额度后的数据写入费（Original $0.40 / Data Plus $0.60）、欧洲区加价、延长保留与 Compute 算力计费。'
      },
      'Grafana Cloud': {
        placement: '抓取间隔测算（指标 DPM）',
        included: '按官网公式 max(P95 活跃条数, P95 每分钟点数 / 1) − 1 万条免费额，乘以 $6.50/千条首档超额单价。',
        excluded: '高用量阶梯折扣、$19 Pro 基础月租、用户席位费、Grafana 日志与链路追踪费用。'
      },
      'Better Stack': {
        placement: '各地区单价表（仅算写入）',
        included: '扣除 3 GB 免费额度后的各地区按量写入费：美国 $0.15/GB、欧洲 $0.10/GB、新加坡 $0.35/GB。',
        excluded: '在官网公开跨月存储滚存与首月折算的账单细则前，30 天存储费与 30 天总价保持留空。'
      },
      Honeycomb: {
        placement: '不参与美元比价',
        included: '仅提示套餐额度限制：免费版封顶 2,000 万事件/月；Pro 版 $150 起（5,000 万）至 7.5 亿事件/月，连续两个月超限有被限流风险。',
        excluded: '不输出美元估算。Pro 中间档位与超额单价未完全公开，不能按 $3/百万条硬猜线性价格。'
      },
      Axiom: {
        placement: '未放入 30 天日志主表',
        included: '记录其 Cloud 公开价格结构（$25 基础月费、含 1,000 GB 写入、含 100 GB-hours 查询算力与分级压缩存储）供参考。',
        excluded: '因为 Axiom 查询按计算时长（GB-hours）收费，没法从日志 GB 数或扫描 GB 数换算出来，所以不能放进主表硬比。'
      },
      'ClickHouse Observability': {
        placement: '暂缓加入（仍在 Beta 期）',
        included: 'Managed Scale 目前公布未压缩日志标价 $0.20/GB，并处于临时 5 折 Beta 优惠期。',
        excluded: '等正式版（GA）公开价格和标准查询额度规则定型后再加入交互对比。'
      }
    },
    s3Title: '3. 官网公开价格表更新记录',
    s3Meta: '分别记录发现变动日、人工核对日与厂商生效日',
    s3TableAria: '官网公开价格更新记录表',
    s3Cols: ['价格版本号', '发现日期', '核对日期', '厂商生效日', '本站更新日', '更新内容'],
    notStated: '官网未注明',
    revSummaries: {
      '2026-12-23.v1':
        '首次核对并录入 3 家 30 天可检索日志主表价格、New Relic 席位档位、Grafana 指标抓取计费、Better Stack 分地区写入价及 3 家排除/测试期厂商边界说明。'
    },
    s4Title: '4. 官网公开价格链接清单',
    s4Meta: '共收录 {count} 条官方公开链接',
    s4TableAria: '官网公开价格链接表',
    s4Cols: ['编号', '厂商', '官网页面与对应章节', '核对日期', '核对备注'],
    s5Title: '5. 独立性原则与价格纠错方式',
    s5Meta: '无返佣链接 · 商业合作绝不碰算费公式',
    s5IndepStrong: '算费完全独立：',
    s5IndepBefore:
      ' 任何厂商都不能花钱买收录、改排序或调宽计费假设；主表固定按英文字母顺序排列。哪怕未来某天页面增加赞助位，也会放在计算表格之外并醒目标注 ',
    s5PaidAd: '付费广告',
    s5IndepAfter: '，绝不放进 Markdown 导出结果，也绝不挂任何追踪代码。',
    s5IntakeStrong: '发现官网改价或公式算错了？',
    s5IntakeText:
      ' 欢迎把厂商官网公开价格链接、所在区域、套餐档位、查看日期以及脱敏后的最小数字例子发到 {email}（请千万不要发送真实公司账单、API 密钥或客户名称）。',
    s6Title: '6. 离线命令行 CLI 与本地 MCP 服务',
    s6Meta: 'Node >= 18 · 零外部依赖 · 100% 离线 stdio',
    s6Intro:
      '可以直接在终端运行，或作为本地 MCP 服务接入支持 MCP 的编程助手。CLI 与 MCP 共用同一套锁定 BigInt 计费引擎与 pricing-schemas.json，全程无任何联网请求、零遥测。',
    s6CliLabel: 'CLI 快速上手（支持 JSON、Markdown 与纯文本）：',
    s6McpLabel: '本地 Stdio MCP 服务（4 个只读工具 + 价格表资源）：',
    s6McpNote:
      '通过标准输入输出（stdio）提供 audit_log_overage、drill_new_relic_seat_cliff、drill_grafana_metrics_dpm、get_pricing_schemas 及只读资源 overageindex://pricing-schemas/v1。'
  },
  footer: {
    scopeLabel: '计算范围与离线复算：',
    offlineScope:
      '固定 30 天（720h）账单周期 · 美国区官网公开价 · 100% 全量可查日志 · 免费工具（$0），支持用 {cli} 在本地离线复算。',
    disclosureLabel: '免责声明：',
    legalDisclaimer:
      '本工具为独立测算参考，与所列任何厂商均无隶属或合作背书关系。所有金额仅按所标明的区域、套餐前提、用量与核对日期下的官网公开价计算已列明项目；不含大客户私密折扣、赠送额度、税费、迁移人力及其他未列明监控服务。各厂商实际压缩、采样与舍入规则可能不同，真实费用请以厂商正式订单和账单为准。',
    charterLabel: '独立性承诺：',
    charterText:
      'OverageIndex 独立整理各厂商公开价格表。无返佣推广链接、无统计追踪脚本、无外部字体、无付费排名。价格纠错（仅收公开链接与脱敏数字）：{email}。',
    linkSimulator: '账单试算',
    linkMethodology: '计费说明与价格更新记录'
  },
  notFound: {
    kicker: 'HTTP 404 · 页面不存在',
    h1: '404 — 找不到这个页面',
    body: '你访问的地址在 OverageIndex 上不存在。可以回到云日志月账单与故障流量暴增试算器，或查看计费说明。',
    btnSimulator: '回到账单试算器',
    btnMethodology: '查看计费说明'
  },
  markdown: {
    title: '# OverageIndex — 30 天云日志月账单与故障暴增测算表',
    invalidMsg: '# OverageIndex 测算表\n\n当前输入参数有误，暂时无法导出。',
    statusLabel: '数据说明',
    statusValue: '示例测算 · 基于厂商官网公开价 · {verifiedAt} 核对',
    revisionLabel: '价格表版本',
    engineLabel: '引擎 v{engine}',
    scopeLabel: '计算前提',
    scopeValue: '{days} 天周期（{hours}h）· {region} 区 · {channel} · 保留 {retention} 天可查 · {indexPct}% 全量可检索 · {currency}',
    baselineLabel: '平时月用量',
    baselineValue:
      '日志写入 = `{gb} GB`，可检索条数 = `{events}M`，Datadog 锁定包月额度 = `{commit}M`，OpenObserve 查询扫描 = `{q}`',
    incidentLabel: '故障暴增场景',
    incidentValue:
      '{mode} → 写入 = `{gb} GB` (+{extraGb} GB)，可检索条数 = `{events}M` (+{extraEvents}M)，包月额度 = `{commit}M`（锁定不变），查询扫描 = `{q}`',
    unknownRefused: '不清楚（暂不算总价）',
    modeBaseline: '正常月份（无故障暴增）',
    modeSync: '故障持续 {hours}h、放大 {factor} 倍（日志条数与体积一起增长）',
    modePayload: '故障持续 {hours}h、放大 {factor} 倍（仅单条日志变大，总条数不变）',
    mainHeading: '## 30 天可检索日志月账单对比（固定按字母排序）',
    tableHeaders: ['厂商方案', '平时月账单', '故障月账单', '因故障多花', '状态', '计算公式（故障月）'],
    partialRefused: '缺参数 / 暂不算总价',
    refused: '暂不算差额',
    exclusionsHeading: '## 未计入项与前提说明',
    exclusions: [
      '全部按厂商官网公开价计算；不含企业私密折扣、预充值抵扣、税费、跨区流量费、迁移人力及其他监控费用（主机、容器、指标、APM 链路）。',
      '默认各厂商接收相同的计费 GB 数以便横向对比；实际接入时各家压缩率与计量位置会有差异。',
      '模拟月中突发故障时，Datadog 当月包月额度保持锁定，不会自动改签合同。',
      'SigNoz $49/月最低消费按纯日志新账号计算；已在用指标或链路的老账号只需算超出 $49 后的新增部分。',
      'OpenObserve 需填写查日志扫描 GB 数；若不确定则只列写入费，不硬凑总价与差额。'
    ],
    sourcesHeading: '## 官网公开价格出处',
    verifiedWord: '核对日期',
    disclaimerHeading: '## 免责声明',
    offlineLine: '本地命令行复算：`node scripts/recompute.mjs` · 页面链接：{url}'
  }
};

export default zhCN;
