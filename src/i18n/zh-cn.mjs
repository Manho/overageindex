// Simplified Chinese (zh-CN) single-source dictionary for OverageIndex v2.0.
// Authentic Mainland Cloud / SRE / FinOps terminology; zero marketing fluff.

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
    title: 'OverageIndex — 30天热日志与突发账单模拟器',
    methodologyTitle: '方法论、覆盖边界与修订日志 — OverageIndex',
    methodologyDescription:
      'OverageIndex 的确定性定点十进制算费规则、8 家云观测厂商覆盖边界表、公开标价修订日志与赞助独立性声明。',
    notFoundTitle: '404 — 页面未找到 — OverageIndex',
    h1: '30天热日志与突发账单模拟器',
    tagline:
      '基于已核验的公开标价、定点十进制精确算法与零遥测架构，对比 30 天全量索引热日志账单与突发故障流量成本。'
  },
  nav: {
    primaryAria: '主导航',
    simulator: '模拟计算',
    methodology: '方法论',
    langAria: '选择语言',
    edition: '合成示例 · 公开标价 · 核验于 {verifiedAt}',
    deckPrefix: '固定 30 天（720h）· 美国区公开标价 · 100% 索引 · $0 · 支持本地离线 CLI 复算（',
    deckSuffix: '）'
  },
  hero: {
    clause: {
      p1: '模拟每月基线摄取 ',
      p2: ' GB 与 ',
      p3: ' M 索引事件，Datadog 月度承诺量 ',
      locked: '已锁定',
      p4: ' 为 ',
      p5: ' M，OpenObserve 查询扫描量 ',
      p6: ' GB ',
      p7: '，在以下场景下：'
    },
    gbAria: '基线日志摄取量（GB）',
    eventsAria: '索引事件数（百万条）',
    commitAria: '锁定的 Datadog 月度承诺量（百万条）',
    queryAria: 'OpenObserve 查询扫描量（GB）',
    unknownPlaceholder: '未知',
    unknownBtn: '未知',
    presetsAria: '突发流量预设',
    preset24Sync: '24h 5× · 事件同步 5×',
    preset24Payload: '24h 5× · 仅负载膨胀',
    preset72Sync: '72h 5× · 事件同步 5×',
    presetBase: '基线（无突发）',
    scenariosAria: '12 组已审计工作负载场景',
    resetBtn: '重置',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× 重试风暴（事件同步）',
      'json-bloat-24h-payload': '02 · 24h 5× JSON 膨胀（仅负载）',
      'weekend-loop-72h-sync': '03 · 72h 5× 周末死循环（事件同步）',
      'steady-baseline-300': '04 · 稳态基线（300 GB / 300M）',
      'early-team-80gb-floor': '05 · 早期团队 80 GB（$49 最低消费）',
      'signoz-floor-edge-122-5': '06 · SigNoz 保底临界点（122.5 GB）',
      'ondemand-low-scan-3k': '07 · 纯按需低扫描（Q=3k）',
      'exact-crossover-4-5k': '08 · 精确交叉点（Q=4.5k，$255）',
      'heavy-dashboard-scan-6k': '09 · 高频看板扫描（Q=6k）',
      'oo-query-unknown-refused': '10 · OO 查询量未知（拒绝汇总）',
      'recommit-flip-30m-10kb': '11 · 次月重签翻转点（30M / 10KB）',
      'high-volume-fleet-2400': '12 · 高吞吐集群（2,400 GB）'
    }
  },
  verdict: {
    kicker: '同样 +{extraGB} GB 突发 · Datadog 账单差额',
    syncLabel: '事件数同步 5×',
    payloadLabel: '仅负载字节增长',
    overageNote: '+{amount} 超额索引费',
    zeroOverageNote: '$0.00 超额索引费',
    svgAria: 'Datadog 事件同步 5 倍与仅负载增长的账单增量比例对比图'
  },
  ledger: {
    sectionAria: '30 天热日志对账明细表',
    heading: '附表 A · 30 天全量索引热日志对比（固定字母顺序）',
    tableAria: '附表 A 30 天热日志对账表',
    colVendor: '厂商与公开标价口径',
    colBase: '基线（30天）',
    colInc: '突发月（30天）',
    colDelta: '增量（30天）与超额拆分',
    scopeReadout: '{gb} GB · {events}M 事件 · 修订 {rev}{stale}',
    staleTag: ' · 数据已过期',
    formulaToggle: '▸ 计算公式与已核验出处',
    totalLabel: '合计',
    verifiedPrefix: '核验于',
    totalRefused: '拒绝汇总',
    refusedQUnknown: '拒绝（Q 未知）',
    ingestPrefix: '仅摄取 {amount}',
    ingestDeltaOnly: '仅摄取增量 {amount}',
    floorActive: '已触发 $49 最低消费',
    unknownRefused: '未知（拒绝汇总）',
    captionOverage: '+{amount} 按需索引超额费',
    captionDdIngestOnly: '仅摄取增量 · $0.00 索引超额',
    captionLinearIngest: '线性摄取计费 · 无超额惩罚档',
    captionFloorAbsorbed: '已包含在 $49 最低消费内',
    captionNoSpike: '未叠加突发流量',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '按月承诺量 + 按需超额费（显式假设组合；承诺量在突发切换期间保持锁定）',
      'oo.cloud.ondemand':
        '按需月度公开标价（摄取 $0.70/GB + 查询扫描 $0.01/GB；12 个月 $0.50/GB 合约另行标注）',
      'signoz.teams.monthly.logsOnly':
        '独立纯日志账号口径（账户级 $49/月最低消费；已有其他信号消耗的账号仅计增量）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': '日志摄取（Ingest）',
      'dd.logs.standard.monthly:index': '索引日志事件（30天）',
      'oo.cloud.ondemand:ingest': '日志摄取（默认 30 天保留）',
      'oo.cloud.ondemand:query': '查询扫描数据量',
      'signoz.teams.monthly.logsOnly:ingest': '日志摄取与 30 天保留'
    },
    avgBytesDerived: '推算均值：{base} B/事件{inc}',
    avgBytesArrow: ' → {inc} B/事件',
    avgBytesNA: '推算均值：不适用（0 索引事件）',
    inMemoryNote: '纯浏览器内存计算 · 0 出站网络请求',
    shareBtn: '分享链接（#fragment）',
    copyMdBtn: '复制 Markdown 对账单',
    copiedFeedback: '已复制到剪贴板。',
    manualCopyFeedback: '已生成至预览框（请手动复制）。',
    appliedHashFeedback: '已将 #fragment 写入地址栏（仅限本地客户端）。',
    sharePanelTitle: '客户端 URL 片段（#fragment）预览：',
    sharePanelNoteBefore: '依据 RFC 3986，浏览器不会将 ',
    sharePanelNoteAfter:
      ' 参数发送至任何 Web 服务器，但该片段可能留在本地浏览历史、跨设备同步或接收方设备中。请勿填入密钥、客户名称或私密商务折扣。',
    shareRoundLabel: '数值取整为整数',
    shareDrillsLabel: '包含演练 A/B 与 Better Stack 参数',
    sharePreviewAria: '分享链接预览',
    copyShareBtn: '复制分享链接',
    applyHashBtn: '写入当前地址栏 #fragment',
    mdPreviewLabel: 'Markdown 对账单导出（含官方出处、排除项与强制法律免责声明）：'
  },
  drawers: {
    customSummary: '▸ 自定义突发窗口与突发期查询扫描量 · 当前：{active} · 突发期 Q = {q}',
    editLabel: '编辑',
    windowLabel: '突发时长（0–720h）',
    factorLabel: '峰值倍率（>=1×）',
    modeLabel: '突发模式',
    modeAria: '突发流量模式',
    modeSync: '事件数与体积同步放大',
    modePayload: '仅单条负载字节增大（事件数不变）',
    modeBaseline: '基线（无突发）',
    modeSyncShort: '事件同步',
    modePayloadShort: '仅负载',
    modeBaselineShort: '基线',
    modeBaselineDesc: '0h（基线）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '突发期 OO 查询量（GB）',
    unknownText: '未知',
    recommitSummary: '▸ 次月重新签约翻转点（不改变当月锁定承诺量 C）· 盈亏平衡点：{events}M 事件（{bytes}）',
    inspectLabel: '展开',
    recommitTableAria: '次月重签翻转点对照表',
    colIndexedEvents: '索引事件数（G=300 GB）',
    colDdRecommit: 'Datadog 次月重签（C=I）',
    colSzStandalone: 'SigNoz 独立账号',
    colDdLocked: 'Datadog 锁定 C={commit}M',
    bPerEvt: '{bytes} B/事件',
    recommitNoteSSR:
      '在 G = 300 GB 条件下，仅当次月重新签约时，翻转点出现在 30M 事件（10,000 B/事件，$120.00）。若当月承诺量锁定在 300M，Datadog 仍维持 $930.00。SigNoz 已有账号增量公式：max($49, 原消费 + 新增) − max($49, 原消费)（如原 $40 + 新增日志 $20 = +$11.00）。',
    recommitNoteRuntime:
      '在 G = 300 GB 条件下，仅当次月重新签约时，翻转点出现在 30M 事件（10,000 B/事件，$120.00）。在锁定 {commit}M 承诺量下，Datadog 承诺基线不会因突发自动改写。SigNoz 已有账号增量公式：max($49, 原消费 + 新增) − max($49, 原消费)，例如原 $40 + 新增日志 $20 = +$11.00。'
  },
  crossover: {
    sectionAria: '查询扫描量成本交叉点',
    heading: '附表 A.2 · 查询扫描量交叉点（OpenObserve 对比 Datadog 纯按需）',
    meta: '固定 G = 300 GB · I = 60M 事件 · C = 0M',
    plateTitle: '30 天账单（$）与查询扫描量（GB）关系',
    plateRight: '交叉点：4,500 GB（$255.00）',
    svgAria: 'OpenObserve 与 Datadog 纯按需在 4,500 GB 和 $255 处的成本交叉图',
    svgDdLabel: 'Datadog 按需 $255.00',
    svgCrossLabel: '交叉点：4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: '查询扫描量交叉点明细',
    colQueryScan: '查询扫描量（Q）',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO 与 DD 差值',
    colSzRef: 'SigNoz 参考',
    loadAria: '载入查询扫描交叉点参数',
    loadBtn: '载入 Q = {q} GB',
    note: '示例：G = 300 GB，I = 60M 事件，C = 0（纯按需）。查询扫描量每增加 +1,500 GB，OpenObserve 账单增加 +$15.00；仅 Datadog 与 OpenObserve 在 4,500 GB（$255.00）处交叉，而 SigNoz 始终保持 $120.00。'
  },
  drills: {
    sectionAria: '独立高频计量断崖演练',
    heading: '独立计量断崖 · 席位上限与抓取频率放大效应',
    meta: '分项厂商标价演练（不计入附表 A 热日志总额）',
    nr: {
      title: '演练 A · New Relic 席位断崖（5 → 6）',
      shareBtn: '分享演练 A',
      svgAria: 'New Relic 从 5 个升至 6 个全功能席位的成本断崖示意图',
      svg5Std: '5 席 Standard: $406',
      svg6Cap: '第 6 席：超 Standard 上限（最多 5 席）',
      svgProDelta: 'Pro 增量：至少 +$1,688 (+416%)',
      svgStdFoot: 'Standard（仅席位）',
      svgProFoot: 'Pro：年付 $2,094 · 月付 $2,345.28 · 按需 $2,512.80',
      presetsAria: 'New Relic 席位预设',
      p5: '5 席 Std ($406)',
      p6Std: '第 6 席 Std（断崖）',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6 席 Pro ($2,094+)',
      editionLabel: '版本',
      editionAria: 'New Relic 版本',
      optStd: 'Standard（最多 5 个 Full 席位）',
      optPro: 'Pro 版本',
      fullLabel: 'Full 席位：',
      coreLabel: 'Core ($49)：',
      decFullAria: '减少 Full 用户数',
      incFullAria: '增加 Full 用户数',
      fullAria: 'Full 用户数',
      decCoreAria: '减少 Core 用户数',
      incCoreAria: '增加 Core 用户数',
      coreAria: 'Core 用户数',
      perMo: '/ 月',
      stdTag: 'Standard · {full} Full，{core} Core',
      proTag: 'Pro 版本 · {full} Full，{core} Core',
      overLimitStamp: '超出上限 · 拒绝按 Standard 计费',
      switchProBtn: '手动切换至 Pro（{full} Full）→',
      overLimitMsg:
        'Standard 版本上限为 {max} 个 Full 用户，且同一账户不可混用 Standard 与 Pro 的 Full 席位。请显式切换至 Pro 版本，或改配权限受限的 Core 席位（$49/席）。',
      altPrefix: '替代参考：',
      tryCoreBtn: '对比 5 Full + 1 Core（{amount}）',
      stdNoteSSR:
        '{formula}。新增第 6 个 Full 用户会触发 Standard 版本上限（拒绝静默升级）；显式切换至 Pro 后为 $2,094.00（年付折合月费）/ $2,345.28（月付）/ $2,512.80（按需）。低权限参考：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。低权限参考：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。仅计席位费，不含数据摄取费。',
      proTableAria: 'New Relic Pro 计费周期对照',
      colCadence: 'Pro 付费周期',
      colMonthly: '月度合计',
      colDeltaVs5: '相对 5 席 Std 增量',
      proCadences: {
        annualMonthlyEquiv: 'Pro 年付预缴（折合月费）',
        monthlyBilling: 'Pro 按月计费',
        payAsYouGo: 'Pro 按需付费（Pay-As-You-Go）'
      },
      perSeat: '/席',
      proNotePrefix: '低权限参考：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 已核验出处（New Relic）',
      invalidStamp: '输入无效'
    },
    gf: {
      title: '演练 B · Grafana 抓取间隔（60s → 15s）',
      shareBtn: '分享演练 B',
      svgAria: 'Grafana Cloud DPM 计费时间序列标尺图',
      svgIncluded: '含 10k 免费',
      svgBillable: '{n} 计费序列',
      svgPreview15s: '15s 预览：32k → $143/月',
      svgExcess: '+{excess} 超额 → {cost}/月',
      svgWithinFree: '在 10k 免费额内（15s → 32k / $143）',
      svgSeriesAxis: '50k 序列',
      presetsAria: 'Grafana 抓取间隔预设',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 活跃序列数',
      intervalLabel: '抓取间隔（秒）',
      lblDpm: '总 DPM',
      lblBillable: '计费序列数',
      lblExcess: '超额（>10k）',
      lblCost: '首档超额估算',
      formulaNoteSSR:
        '公式：{formula} × $6.50/1k = {cost}。改为 15s 抓取时：{bill15} 计费序列（超额 {exc15}）→ {cost15}/月首档示例费。不含 $19.00 Pro 平台费与阶梯折扣。',
      formulaNoteRuntime:
        '公式：{formula} × $6.50/1k = {cost}。恢复 60s 间隔即可立即消除超额。不含 ${fee} Pro 平台费与阶梯折扣。',
      sourcesToggle: '▸ 已核验出处（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack 区域摄取参考表',
    heading: '附表 B · Better Stack Telemetry 分区域摄取标价参考',
    meta: '{ingested} GB 摄取 − {free} GB / {days}天免费额 = {billable} GB 计费 · 保留费与 30 天总额未验证',
    inputLabel: '月度摄取样本（GB）',
    inputHint: '扣除 3 GB 免费额度（303 → 300 GB 计费）',
    tableAria: 'Better Stack Telemetry 分区域摄取参考表',
    colRegion: '区域',
    colIngestRate: '摄取单价',
    colBillable: '计费 GB',
    colIngestFee: '摄取费用',
    colRetentionList: '保留标价',
    colRetentionFee: '30 天保留费',
    colTotal30d: '30 天总额',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未验证（拒绝汇总）',
    unverifiedNote:
      '保留费与 30 天总额明确标记为“未验证”并拒绝计算：公开文档未提供跨月存量滚存、首月爬坡或不足月按比例折算的账单实证规则。',
    sourcesToggle: '▸ 已核验出处（Better Stack）',
    regions: {
      US: '美国区',
      EU: '欧洲区',
      SG: '新加坡区'
    }
  },
  statusLabels: {
    reproducible: '● 已核验标价',
    conditional: '◐ 显式合约假设',
    partial_only: '○ 部分可算 · 拒绝汇总',
    over_limit: '▲ 超出套餐上限',
    invalid: '▲ 输入无效'
  },
  errors: {
    bannerPrefix: '校验 / 回放错误：',
    staleStamp: '数据已过期 · 保留上次有效结果',
    replayFailedPrefix: 'URL 片段回放失败：',
    unsupportedVersion: '不支持的场景引擎版本 "{got}"（期望 v={expected}），已拒绝按不兼容规则回放。',
    unavailableRevision: '未找到标价修订版本 "{got}"（当前加载 "{expected}"），拒绝静默替换为最新标价。',
    disallowedParam: '不允许的 URL 片段参数："{key}"',
    duplicateParam: '重复的 URL 片段参数："{key}"',
    malformedSegment: '格式错误的 URL 片段："{seg}"',
    invalidEncoding: 'URL 片段包含无效的百分号编码',
    duplicateIncQuery: '突发期查询参数重复：同时存在 "iq" 与 "incQ"',
    commitRequired: 'committedM：必填项（纯按需模式请显式填写 0）',
    fieldRequiredInt: '{field}：必须填写整数',
    fieldNonNegInt: '{field}：必须为非负整数',
    fieldOutOfRange: '{field}：整数超出允许范围',
    fieldRequired: '{field}：必填项',
    windowExceeds: 'spikeWindowHours：30 天周期内不得超过 {max} 小时',
    factorMin: 'spikeFactor：峰值倍率必须 >= 1',
    scrapePositive: 'scrapeIntervalSec：抓取间隔必须大于 0',
    fieldNegative: '{field}：不允许负数',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: '审计口径与常见问题',
    heading: '审计口径与常见问题',
    meta: '与 JSON-LD FAQPage 逐字一致',
    items: [
      {
        name: 'OverageIndex 计算哪些费用？使用需要付费吗？',
        answer:
          'OverageIndex 是一款完全免费（$0）的静态网页与离线 CLI 计算器，基于公开标价对比 30 天全量索引热日志账单：Datadog Standard Logs（$0.10/GB 摄取、$3.00/M 月度承诺量、$3.75/M 按需超额）、OpenObserve Cloud On-Demand（$0.70/GB 摄取、$0.01/GB 查询扫描）和 SigNoz Cloud Teams（$0.40/GB，账户最低消费 $49.00/月），并附带 New Relic 席位断崖、Grafana Cloud 抓取频率放大演练及 Better Stack 区域摄取参考表。'
      },
      {
        name: '为什么在模拟突发流量时 Datadog 承诺量始终锁定不变？',
        answer:
          '已生效的 Datadog 按月日志承诺量即使实际用量下降也需全额支付，而突发故障流量也不会自动改写当月生效合约。保持承诺量锁定，能够把 $3.75/M 按需索引超额费与单纯负载字节增长清晰剥离。次月重新签约的翻转点模型单独放在可折叠抽屉中展示。'
      },
      {
        name: '为什么 OpenObserve 在查询扫描量未知时拒绝显示总价？',
        answer:
          'OpenObserve Cloud 除了 $0.70/GB 按需摄取外，还按每 GB 查询扫描量收取 $0.01。若把未知查询量默认按 0 计算，会掩盖关键成本差异（例如查询量为 3,000、4,500、6,000 GB 时对应的 $240、$255、$270 交叉点）。因此当查询扫描量留空时，OverageIndex 仅展示摄取费用并明确拒绝汇总总价与增量。'
      },
      {
        name: '为什么 Better Stack 的保留费与 30 天总额标记为“未验证”？',
        answer:
          '公开文档与 Better Stack 官方定价 API 已核验其分区域按量摄取单价（扣除 3 GB 免费额后：美国区 $0.15/GB、欧洲区 $0.10/GB、新加坡区 $0.35/GB），但未提供跨月存量滚存与首月爬坡计费的账单级实证规则。为避免臆测，系统明确拒绝估算其保留费与 30 天总额。'
      },
      {
        name: 'OverageIndex 会把我的工作负载参数或用量数据发送到服务器吗？',
        answer:
          '不会。全部计算严格在浏览器本地内存中完成，零第三方统计脚本、零外部字体，且通过 Content-Security-Policy 阻断一切出站 fetch 与 XHR 请求。仅当您主动分享场景时，参数会被编码到客户端 URL 哈希片段（#v=1&rev=...）中；浏览器不会将其发送给 Web 服务器，但该片段可能保存在本地浏览历史或接收方设备中。'
      },
      {
        name: '如何离线复算结果或提交公开标价勘误？',
        answer:
          '您可以直接使用公开的 pricing-schemas.json 与 node scripts/recompute.mjs 在本地离线逐分复算每一项结果。如需报告公开标价变更或算法勘误，请附上官方公开链接与脱敏数值（切勿发送原始账单或账户标识）并发送邮件至 audit@overageindex.com。'
      }
    ]
  },
  methodology: {
    heroH1: '方法论、覆盖边界与修订日志',
    heroDesc: '确定性定点十进制计算规则、8 家云观测厂商覆盖边界表、公开标价修订日志及赞助独立性声明。',
    tocAria: '方法论目录',
    tocTitle: '本页目录',
    toc: ['1. 计算基准', '2. 覆盖边界', '3. 修订日志', '4. 官方出处', '5. 独立性声明'],
    s1Title: '1. 确定性计算基准与核验状态说明',
    s1Meta: '引擎 v{engine} · 修订 {rev}',
    s1ProseBefore:
      '全部算费均基于精确有理数 BigInt 运算执行，无任何中间舍入与浮点误差；仅在最终货币展示时执行四舍五入（Half-Up）保留至美分。核心日志计费引擎严格限制仅允许 4 种枚举算子：',
    s1ProseAnd: ' 与 ',
    s1ProseEnd: '。',
    s1StatusAria: '核验状态说明表',
    s1StatusDescs: {
      reproducible: '所有必需输入均已显式提供，位于公开套餐范围内，并与官方公开标价表一致。',
      conditional:
        '公式在明确披露的合约或首档假设下完全确定（例如 Datadog 按月承诺量 + 按需超额组合；Grafana 首档线性单价且不含阶梯折扣）。',
      partial_only:
        '一项或多项必要计费参数或规则未验证或未知（如 OpenObserve 查询量未知；Better Stack 保留费与 30 天总额）。仅展示已核验分项，拒绝输出总价与跨厂商差额。',
      over_limit:
        '请求用量超出公开套餐硬上限（如 New Relic Standard 超过 5 个 Full 用户；Honeycomb Pro 超过 750M 事件）。系统拒绝估算该档位且绝不静默自动升级。',
      invalid:
        '存在负数、非数字、越界、缺少必需承诺量、未知引擎版本或不可用的标价修订号。页面将保留上一组有效账单并加盖“数据已过期”标记。'
    },
    s1SelfHostedStrong: '自托管排除声明：',
    s1SelfHostedText:
      ' OverageIndex 不建立“零运维人力”的自托管基线模型。等价自托管对比须独立计入计算节点、NVMe/SSD 存储、对象存储、跨可用区流量、备份恢复演练及值班工程师人力成本。',
    s2Title: '2. 厂商覆盖边界表（8 家厂商 + ClickHouse 暂缓）',
    s2Meta: '核验于 {verifiedAt}',
    s2TableAria: '厂商覆盖边界表',
    s2Cols: ['厂商', '收录位置', '核验状态', '已纳入范围', '已排除 / 拒绝估算边界'],
    coverageRows: {
      Datadog: {
        placement: '主表（30天热日志）',
        included: 'Standard 日志摄取（$0.10/GB）+ 30 天索引事件（按月承诺 $3.00/M + 按需超额 $3.75/M）。',
        excluded: '主机（HWMP/MHP）、容器、自定义指标、APM 链路、Flex Logs、3/7/15 天保留档、私密折扣。'
      },
      OpenObserve: {
        placement: '主表（30天热日志）',
        included: 'Cloud 按需日志摄取（$0.70/GB，默认 30 天保留）+ 显式查询扫描量（$0.01/GB）。查询量未知时拒绝汇总。',
        excluded: '12 个月合约（$0.50/GB 另行注明）、超 30 天扩展保留（每 30 天 +$0.02/GB）、自托管企业版。'
      },
      SigNoz: {
        placement: '主表（30天热日志）',
        included: 'Cloud Teams 独立纯日志账号：30 天保留按 max($49.00, $0.40/GB) 计算。',
        excluded: '多信号共享最低消费分摊（增量公式另行说明）、指标采样、链路追踪、初创/企业定制方案。'
      },
      'New Relic': {
        placement: '独立演练 A（仅席位）',
        included: 'Standard 5 个 Full 用户上限（$406）、显式 Pro 升级三档（$2,094 / $2,345.28 / $2,512.80）及 5 Full + 1 Core（$455）对照。',
        excluded: '数据摄取费（超出 100 GB 免费额后 Original $0.40 / Data Plus $0.60）、欧洲区加价、扩展保留、Compute 计费。'
      },
      'Grafana Cloud': {
        placement: '独立演练 B（指标 DPM）',
        included: '稳态活跃序列计费公式 max(P95 active, P95 DPM / included DPM) − 10k 及首档示例单价（$6.50/1k）。',
        excluded: '阶梯用量折扣、$19 Pro 平台费、活跃用户席位、Grafana Logs 处理/写入/保留/查询超额、链路追踪。'
      },
      'Better Stack': {
        placement: '分区域参考表（仅摄取）',
        included: '扣除 3 GB 免费额后的按量摄取单价：美国区 $0.15/GB、欧洲区 $0.10/GB、新加坡区 $0.35/GB。',
        excluded: '30 天保留费与 30 天总额标记为“未验证”并拒绝汇总，等待跨月存量滚存与首月爬坡的账单实证。'
      },
      Honeycomb: {
        placement: '排除出金额对比',
        included: '仅披露配额风险：Free 上限 20M 事件/月；Pro 起价 $150（50M）最高 750M 事件/月，连续 2 个月超限存在限流风险。',
        excluded: '不提供美元估算。Pro 中间档位与超额计费未完整公开，严禁按 $3/M 线性外推。'
      },
      Axiom: {
        placement: '排除出主表',
        included: '公开其 Cloud 计费结构（$25 平台费、含 1,000 GB 摄取、含 100 GB-hours 查询、分级压缩存储）以供透明查阅。',
        excluded: '因查询计量单位为计算型 GB-hours，无法由查询扫描 GB 或摄取量推导，故排除出 30 天日志主表。'
      },
      'ClickHouse Observability': {
        placement: '暂缓收录（Beta）',
        included: 'Managed Scale 公布未压缩日志标价 $0.20/GB 并处于临时 50% Beta 折扣期。',
        excluded: '待正式版（GA）公开标价与标准查询配额边界最终敲定后再纳入建模。'
      }
    },
    s3Title: '3. 公开标价修订日志',
    s3Meta: '发现日期、核验日期与厂商生效日期分列记录',
    s3TableAria: '公开标价修订日志',
    s3Cols: ['修订版本', '发现日期', '核验日期', '厂商生效日', '站点更新日', '修订摘要'],
    notStated: '未公布',
    revSummaries: {
      '2026-12-23.v1':
        '首次采集并核验 3 套 30 天热日志主表方案、2 项独立计量断崖演练、1 份分区域摄取参考表及 3 项排除/暂缓厂商边界说明。'
    },
    s4Title: '4. 已核验官方出处清单',
    s4Meta: '已登记 {count} 条公开官方链接',
    s4TableAria: '已核验官方出处清单',
    s4Cols: ['编号', '厂商', '官方页面与条款章节', '核验日期', '审计备注'],
    s5Title: '5. 赞助独立性声明与开源勘误机制',
    s5Meta: '商业赞助与算费逻辑严格隔离',
    s5IndepStrong: '算费独立性：',
    s5IndepBefore:
      ' 厂商收录、字母排序、计算公式、核验等级与勘误流程与任何商业关系严格隔离。未来若存在付费展示位，将在物理布局上独立于计算表格，显著标注为 ',
    s5PaidAd: '付费广告',
    s5IndepAfter: '，不进入 Markdown 导出，且零追踪像素、零工作负载参数回传。',
    s5IntakeStrong: '勘误提交：',
    s5IntakeText:
      ' 如发现公开标价变更、计量边界特例或公式偏差，请将官方厂商 URL、区域、合约口径、核验日期及脱敏后的最小数值示例（严禁发送原始账单、API 密钥或客户标识）发送至 {email}。'
  },
  footer: {
    disclosureLabel: '免责声明：',
    legalDisclaimer:
      '本工具为独立估算结果，与所列任何厂商均无隶属或背书关系。全部金额仅依据所述区域、合约口径、用量与核验日期下的公开标价，针对已列明计费项计算；不含私密商务折扣、赠送额度、税费、迁移人力及未列明服务。实际厂商计量与舍入规则可能存在差异，请以正式订单与账单为准。',
    charterLabel: '独立性声明：',
    charterText:
      'OverageIndex 作为独立公开标价审计工具运行。无返佣推广链接、无第三方追踪脚本、无外部字体、无付费排名。标价勘误（仅限公开出处链接与脱敏数值）：{email}。',
    linkSimulator: '模拟计算',
    linkMethodology: '方法论与修订日志'
  },
  notFound: {
    kicker: 'HTTP 404 · 页面不存在 · noindex',
    h1: '404 — 页面未找到',
    body: '您访问的路径在 OverageIndex 上不存在。请返回 30 天热日志与突发账单模拟器，或查阅方法论与修订日志。',
    btnSimulator: '打开模拟计算器',
    btnMethodology: '方法论与修订日志'
  },
  markdown: {
    title: '# OverageIndex — 30 天热日志对账单',
    invalidMsg: '# OverageIndex 对账单\n\n当前场景参数无效，无法导出。',
    statusLabel: '状态',
    statusValue: '合成示例 · 公开标价 · 核验于 {verifiedAt}',
    revisionLabel: '标价修订号',
    engineLabel: '引擎 v{engine}',
    scopeLabel: '口径范围',
    scopeValue: '{days} 天周期（{hours}h）· {region} · {channel} · {retention} 天保留 · {indexPct}% 索引 · {currency}',
    baselineLabel: '基线输入',
    baselineValue:
      '摄取量 = `{gb} GB`，索引事件 = `{events}M`，Datadog 锁定承诺量 = `{commit}M`，OpenObserve 查询扫描量 = `{q}`',
    incidentLabel: '突发场景',
    incidentValue:
      '{mode} → 摄取量 = `{gb} GB` (+{extraGb} GB)，索引事件 = `{events}M` (+{extraEvents}M)，锁定承诺量 = `{commit}M`（不变），查询扫描量 = `{q}`',
    unknownRefused: '未知（拒绝汇总）',
    modeBaseline: '基线（无突发流量）',
    modeSync: '{hours}h {factor}x 突发（事件数同步放大）',
    modePayload: '{hours}h {factor}x 突发（仅单条负载字节增长，事件数不变）',
    mainHeading: '## 30 天热日志主表对比（固定字母顺序）',
    tableHeaders: ['厂商方案', '基线（30天）', '突发月（30天）', '突发增量', '状态', '计算公式（突发月）'],
    partialRefused: '部分可算 / 拒绝汇总',
    refused: '拒绝汇总',
    exclusionsHeading: '## 排除项与显式假设',
    exclusions: [
      '仅采纳公开标价；不含企业私密折扣、承诺消费抵扣、税费、出口流量费、迁移人力及未列明信号（主机、容器、指标、APM 链路）。',
      '各厂商按相同计费摄取 GB 建模属于显式假设；不同厂商压缩率与计量节点存在差异。',
      'Datadog 月度承诺量在突发切换期间始终锁定，绝不自动重新签约。',
      'SigNoz $49/月最低消费适用于独立纯日志账号；已有其他信号消耗的账号仅产生增量支出。',
      'OpenObserve 要求显式输入查询扫描 GB；未知时仅显示摄取费并拒绝汇总总额与增量。'
    ],
    sourcesHeading: '## 官方公开出处',
    verifiedWord: '核验于',
    disclaimerHeading: '## 免责声明',
    offlineLine: '本地离线复算：`node scripts/recompute.mjs` · 规范链接：{url}'
  }
};

export default zhCN;
