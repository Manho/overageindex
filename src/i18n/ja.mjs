// Japanese (ja) single-source dictionary for OverageIndex v2.0.
// Natural Japanese engineer voice: zero bureaucratic schedules/drills, zero punitive refusal phrasing, 100% rate-card precision.

const ja = {
  meta: {
    code: 'ja',
    slug: 'ja',
    htmlLang: 'ja',
    hreflang: 'ja',
    nativeName: '日本語',
    shortLabel: '日本語',
    homePath: '/ja/',
    methodologyPath: '/ja/methodology/',
    title: 'OverageIndex — クラウドログ月額・障害スパイク試算ツール',
    methodologyTitle: '計算の仕組み・対象範囲・価格更新履歴 — OverageIndex',
    methodologyDescription:
      'OverageIndex の正確な固定小数点計算ルール、9社の対象範囲、公開定価の更新履歴、および独立性ポリシー。',
    notFoundTitle: '404 — ページが見つかりません — OverageIndex',
    h1: 'クラウドログ月額・障害スパイク試算ツール',
    tagline:
      'API リトライ嵐や巨大 JSON 出力などの障害で、30日間の検索可能クラウドログ請求額がどれだけ跳ね上がるかを Datadog・OpenObserve・SigNoz の公式公開定価で即座に比較できます。データ送信ゼロ。'
  },
  nav: {
    primaryAria: 'メインナビゲーション',
    simulator: '料金試算',
    methodology: '計算方法と出典',
    langAria: '言語を選択',
    edition: '試算サンプル · 公式公開定価 · {verifiedAt} 確認',
    deck: '1回の障害やリトライ嵐で、30日間検索できるクラウドログの月額請求が Datadog・OpenObserve・SigNoz でどれだけ増えるかを比較します。'
  },
  film: {
    triggerLabel: '33秒でわかる請求急増デモ',
    triggerNote: '同一オリジン MP4 · クリック時のみ読込',
    dialogTitle: '33秒でわかるログ請求急増の仕組み',
    dialogMeta: 'シナリオ 01 · 38.5× の差 · 同一オリジン再生・外部送信ゼロ',
    closeLabel: '閉じる',
    closeAria: 'デモ動画ダイアログを閉じる',
    videoAria: 'OverageIndex 33秒デモ動画',
    noSupport: 'お使いのブラウザはインライン MP4 再生に対応していません。'
  },
  hero: {
    inputs: {
      gbLabel: '通常月のログ容量',
      gbUnit: 'GB/月',
      gbHint: '障害のない通常30日間に各サービスから送られるログ総量',
      eventsLabel: '通常月の検索可能ログ行数',
      eventsUnit: '百万行 (M)',
      eventsHint: '30日間検索できるログ件数（1行あたり約1 KBなら 300 GB ≒ 300M行）',
      commitLabel: 'Datadog 事前契約の月間枠',
      commitUnit: 'M 固定',
      commitHint: '月初に契約済みの行数枠。月中の急増で契約枠は変わらず超過単価が適用されます',
      queryLabel: '毎月の検索スキャン量（OpenObserve）',
      queryUnit: 'GB/月',
      queryHint: 'ダッシュボードや調査検索で読み込むデータ量（不明なら右の「不明」を押下）'
    },
    gbAria: '通常月のログ容量（GB）',
    eventsAria: '通常月の検索可能ログ行数（百万行）',
    commitAria: '固定された Datadog 月間契約枠（百万行）',
    queryAria: 'OpenObserve の月間検索スキャン量（GB）',
    unknownPlaceholder: '不明',
    unknownBtn: '不明',
    presetsAria: '障害スパイクのプリセット',
    preset24Sync: '24h · ログ行数 5×',
    preset24Payload: '24h · 1行サイズ 5×',
    preset72Sync: '72h · 週末ループ 5×',
    presetBase: '通常月（障害なし）',
    scenariosAria: '12種類の実務ワークロード例',
    scenarioCustom: 'カスタム条件（プリセット選択）',
    resetBtn: 'リセット',
    scenarios: {
      'retry-storm-24h-sync': '01 · APIリトライ嵐：24時間、ログ行数 5倍',
      'json-bloat-24h-payload': '02 · 巨大JSON出力バグ：24時間、1行サイズ 5倍',
      'weekend-loop-72h-sync': '03 · 週末の無限ループ放置：72時間、行数 5倍',
      'steady-baseline-300': '04 · 静かな通常月：300 GB / 300M行（障害なし）',
      'early-team-80gb-floor': '05 · 小規模チーム 80 GB（SigNoz $49 最低額）',
      'signoz-floor-edge-122-5': '06 · SigNoz $49 最低額のちょうど分岐点（122.5 GB）',
      'ondemand-low-scan-3k': '07 · 事前契約なし · 検索少なめ（月 3,000 GB）',
      'exact-crossover-4-5k': '08 · 検索費の逆転点：OO = DD（4,500 GB / $255）',
      'heavy-dashboard-scan-6k': '09 · ダッシュボード高頻度更新（月 6,000 GB）',
      'oo-query-unknown-refused': '10 · 検索スキャン量不明（OO 合計は未算出）',
      'recommit-flip-30m-10kb': '11 · 1行10 KBの重いログ（30M行 · 翌月同額点）',
      'high-volume-fleet-2400': '12 · 大規模本番クラスタ（2,400 GB / 2,000M枠）'
    }
  },
  verdict: {
    kicker: '同じ +{extraGB} GB の急増でも · Datadog 追加請求の差',
    syncLabel: 'ログ行数 5×（リトライ嵐）',
    payloadLabel: '1行サイズ 5×（巨大JSON）',
    overageNote: '行数超過 +{amount} を含む',
    zeroOverageNote: '行数超過 $0.00',
    plainExplain:
      'SigNoz（$0.40/GB）と OpenObserve（$0.70/GB）は容量（GB）課金のため、+40 GB 増えても常に +$16 または +$28 です。Datadog は取り込み $0.10/GB に加え、事前契約枠を超えた検索行数に 100万行あたり $3.75（事前契約 $3.00 の 1.25倍）が掛かるため、4,000万行増えると取り込み +$4 の上に行数超過 +$150 が乗ります。',
    svgAria: 'Datadog でログ行数5倍と1行サイズ5倍の追加請求額を比較する棒グラフ'
  },
  glossary: {
    summary: 'クラウドログ課金が初めての方へ：30秒でわかる4つの用語',
    toggleLabel: '開く',
    closeLabel: '閉じる',
    items: [
      {
        term: '1. ログ容量（GB）と検索可能行数（M）の違い',
        body: 'クラウドログの課金軸は大きく2つです。送った総データ量（GB）で量る方式と、検索できるログ行数（M＝100万行、公式では Indexed Events）で数える方式です。短いログを大量に出すと GB は小さくても行数課金が急に膨らみます。'
      },
      {
        term: '2. 事前契約の月間枠（Commit）と超過単価',
        body: 'Datadog Standard Logs（30日保持）では月初に行数枠を $3.00/M で予約し、余っても全額支払います。障害でその枠を突破した分にはオンデマンド超過単価 $3.75/M（+25%）が適用されます。'
      },
      {
        term: '3. 「行数が増える」vs「1行が大きくなる」',
        body: 'リトライループはログ件数そのものを 5倍に増やすため行数枠を突き破ります。一方、巨大な JSON を1行に誤出力した場合は GB だけ 5倍になり行数は変わらないため、行数超過は $0 のままです。'
      },
      {
        term: '4. 検索スキャン量（Query GB）と月額最低利用額',
        body: 'OpenObserve は取り込みが $0.70/GB と抑えめな代わりに、検索やダッシュボードが読み込んだデータ量ごとに $0.01/GB 課金されます。SigNoz は $0.40/GB の一律課金で行数・検索費ゼロですが、アカウント全体に月額 $49 の最低利用額があります。'
      }
    ]
  },
  ledger: {
    sectionAria: '30日間検索可能ログの月額比較表',
    heading: '30日間検索可能ログの月額比較（Datadog · OpenObserve · SigNoz）',
    tableAria: '30日間クラウドログ月額比較表',
    colVendor: 'ベンダーと課金の仕組み',
    colBase: '通常月（30日）',
    colInc: '障害月（30日）',
    colDelta: '障害による追加費用',
    scopeReadout: '障害月：{gb} GB · {events}M行 · 定価版 {rev}{stale} · A–Z順',
    staleTag: ' · 入力エラー（前回値）',
    formulaToggle: '▸ 計算式と公式料金ページを見る',
    totalLabel: '合計',
    verifiedPrefix: '確認日',
    totalRefused: '合計は未算出',
    refusedQUnknown: 'クエリ量が必要',
    ingestPrefix: '取り込みのみ：{amount}',
    ingestDeltaOnly: '取り込み増分 {amount} のみ',
    floorActive: '$49/月 最低利用額を適用',
    unknownRefused: '未入力（合計は未算出）',
    captionOverage: '行数超過 +{amount} を含む（$3.75/M）',
    captionDdIngestOnly: '取り込み増分のみ · 行数超過 $0.00',
    captionLinearIngest: 'GB従量の一律単価 · 超過割増なし',
    captionFloorAbsorbed: '月額 $49 最低利用額の範囲内',
    captionNoSpike: '通常月（障害なし）',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '取り込み $0.10/GB ＋ 事前契約 $3.00/M ＋ 超過 $3.75/M（月中の障害時も事前契約枠は固定）',
      'oo.cloud.ondemand':
        '従量課金：取り込み $0.70/GB ＋ 検索スキャン $0.01/GB（12か月契約は取り込み $0.50/GB）',
      'signoz.teams.monthly.logsOnly':
        '一律 $0.40/GB・30日保持（アカウント月額最低 $49。既にメトリクス等を利用中なら $49 を合算共有）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'ログ取り込み（$0.10/GB）',
      'dd.logs.standard.monthly:index': '検索可能ログ行数（30日）',
      'oo.cloud.ondemand:ingest': 'ログ取り込み（30日保持込）',
      'oo.cloud.ondemand:query': '検索スキャンデータ量',
      'signoz.teams.monthly.logsOnly:ingest': 'ログ取り込み・30日保持'
    },
    avgBytesDerived: '平均サイズ：{base} B/行{inc}',
    avgBytesArrow: ' → {inc} B/行',
    avgBytesNA: '平均サイズ：該当なし（0行）',
    inMemoryNote: 'ブラウザ内で完結 · 外部通信 0件',
    shareBtn: '試算リンクを共有',
    copyMdBtn: 'Markdown表をコピー',
    copiedFeedback: 'クリップボードにコピーしました。',
    manualCopyFeedback: '下に生成しました（手動でコピーしてください）。',
    appliedHashFeedback: 'アドレスバーに反映しました（ローカルの #fragment のみ）。',
    sharePanelTitle: 'ローカル共有リンク（#fragment）プレビュー：',
    sharePanelNoteBefore: 'RFC 3986 により、ブラウザは ',
    sharePanelNoteAfter:
      ' より後ろの値をサーバーへ送信しません。ただし閲覧履歴や共有先の端末には残るため、社名や非公開の割引条件は入れないでください。',
    shareRoundLabel: '入力値を整数に丸める',
    shareDrillsLabel: 'New Relic・Grafana・Better Stack の設定も含める',
    sharePreviewAria: '共有URLプレビュー',
    copyShareBtn: 'リンクをコピー',
    applyHashBtn: 'URLバーに反映',
    mdPreviewLabel: 'Markdown 費用内訳（計算式・公式リンク・免責事項付き）：'
  },
  drawers: {
    customSummary: '▸ 障害時間・倍率・障害月の検索スキャン量をカスタム設定 · 現在：{active} · 検索 = {q}',
    editLabel: '詳細設定',
    windowLabel: '障害時間（0–720時間）',
    factorLabel: '増加倍率（>=1×）',
    modeLabel: '障害時の増え方',
    modeAria: '障害時に何が増えるか',
    modeSync: 'ログ行数と容量（GB）が一緒に増える',
    modePayload: '1行のサイズだけ増える（行数は固定）',
    modeBaseline: '障害なし（通常月）',
    modeSyncShort: '行数増',
    modePayloadShort: 'サイズ増',
    modeBaselineShort: '通常月',
    modeBaselineDesc: '0h（障害なし）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '障害月の OO 検索スキャン（GB）',
    unknownText: '不明',
    recommitSummary:
      '▸ 翌月に Datadog の契約枠を見直した場合は？ · 1行10 KB以上（300 GBで {events}M行 / {bytes}）で SigNoz と同額',
    inspectLabel: '比較を見る',
    recommitTableAria: '翌月 Datadog 契約枠見直し時の損益分岐表',
    colIndexedEvents: '検索可能行数（300 GB固定）',
    colDdRecommit: 'Datadog 翌月見直し時',
    colSzStandalone: 'SigNoz ログ単体',
    colDdLocked: 'Datadog 現行 {commit}M枠固定',
    bPerEvt: '{bytes} B/行',
    recommitNoteSSR:
      '月間 300 GB で Datadog が SigNoz（$120.00）と並ぶのは、1行あたり約 10,000 B（計 30M行）と非常に重く、かつ翌月に契約枠を 30M行へ見直した場合のみです。300M枠を固定したままでは $930.00 のままです。既に SigNoz でメトリクス等に $40 使っている場合、$20 のログ追加による実負担増は $49 最低額を超えた +$11.00 だけです。',
    recommitNoteRuntime:
      '月間 300 GB で Datadog が SigNoz（$120.00）と並ぶのは、1行あたり約 10,000 B（計 30M行）かつ翌月に契約枠を見直した場合のみです。現行の {commit}M枠では月中の障害で契約額は減りません。既存の SigNoz アカウントでは max($49, 既存 + 追加) − max($49, 既存) で計算されます（例：$40 + $20 = +$11.00）。'
  },
  crossover: {
    sectionAria: 'OpenObserve と Datadog の検索コスト逆転ライン',
    heading: '検索スキャンが増えると OpenObserve が Datadog を上回るライン',
    meta: '条件例：月 300 GB · 60M行 · Datadog 事前契約なし（$0枠）',
    intro:
      'OpenObserve は取り込みが $0.70/GB と割安ですが、ダッシュボード更新や障害調査でログを検索するたびに $0.01/GB 掛かります。300 GB・60M行・事前契約なしの条件では、月間スキャン量が 4,500 GB（$255.00）を超えると Datadog を逆転します。一方 SigNoz は検索無料のため $120.00 で一定です。',
    plateTitle: '30日間請求額（$）と月間検索スキャン量（GB）',
    plateRight: '逆転ライン：4,500 GB（$255.00）',
    svgAria: '4,500 GB と $255 で OpenObserve が Datadog オンデマンドを逆転するグラフ',
    svgDdLabel: 'Datadog 契約なし $255.00',
    svgCrossLabel: '同額：4,500 GB',
    svgSlopeLabel: '1,500 GB増ごとに +$15',
    tableAria: '検索スキャン量ごとの3社比較表',
    colQueryScan: '月間検索スキャン量',
    colOO: 'OpenObserve',
    colDd: 'Datadog（契約なし）',
    colDiff: 'OO と DD の差',
    colSzRef: 'SigNoz（検索無料）',
    loadAria: '検索スキャン量のサンプルを上の計算表へ反映',
    loadBtn: '{q} GB スキャンで試す',
    note: '検索やダッシュボードでスキャンが 1,500 GB 増えるごとに OpenObserve は +$15.00 増えます。上のボタンでそのままメイン表へ読み込めます。'
  },
  drills: {
    sectionAria: 'よく踏む別の監視課金トラップ2選',
    heading: 'ログ以外でよく踏む課金トラップ：シート上限とメトリクス高頻度収集',
    meta: '各社の公式定価による独立試算（上のログ合計には加算しません）',
    nr: {
      title: 'New Relic 6人目のフル権限シート跳ね上がり（5 → 6名）',
      intro:
        'New Relic Standard はフル権限エンジニアを最大 5名（月 $406）に制限しています。6人目にもフル権限を付与すると組織全体で Pro プラン（月 $2,094〜）へ移行が必要になりますが、6人目を機能限定の $49 Core 席にすれば月 $455 で収まります。',
      shareBtn: 'New Relic 試算を共有',
      svgAria: 'New Relic が5席 Standard の $406 から6席 Pro の $2,094 以上へ急増する図',
      svg5Std: '5席 Std：$406',
      svg6Cap: '6人目のフル席：Standard 上限（最大5席）超過',
      svgProDelta: 'Pro移行の増加額：最小 +$1,688/月 (+416%)',
      svgStdFoot: 'Standard（シート費のみ）',
      svgProFoot: 'Pro 6席：年払 $2,094 · 月払 $2,345.28 · 従量 $2,512.80',
      presetsAria: 'New Relic チーム人数プリセット',
      p5: '5席 Std ($406)',
      p6Std: '6人目（上限超過）',
      p5Core: '5 Full + 1 Core ($455)',
      p6Pro: '6席 Pro ($2,094+)',
      editionLabel: 'プラン',
      editionAria: 'New Relic プラン選択',
      optStd: 'Standard（Full 最大5名）',
      optPro: 'Pro プラン',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Fullユーザーを1名減らす',
      incFullAria: 'Fullユーザーを1名増やす',
      fullAria: 'Fullユーザー数',
      decCoreAria: 'Coreユーザーを1名減らす',
      incCoreAria: 'Coreユーザーを1名増やす',
      coreAria: 'Coreユーザー数',
      perMo: '/ 月',
      stdTag: 'Standard · Full {full}名, Core {core}名',
      proTag: 'Pro プラン · Full {full}名, Core {core}名',
      overLimitStamp: 'STANDARD プラン上限：FULL 最大5名',
      switchProBtn: 'Pro での費用を見る（Full {full}名）→',
      overLimitMsg:
        'New Relic Standard は Full ユーザー上限が {max}名で、1アカウント内で Standard と Pro の Full 席を混在できません。全員を Pro へ上げるか、追加メンバーに権限限定の $49 Core 席を割り当てる必要があります。',
      altPrefix: '割安な代替案：',
      tryCoreBtn: '5 Full + 1 Core を試す（{amount}）',
      stdNoteSSR:
        '{formula}。6人目の Full 席は Standard の 5席上限に当たります（本ツールは黙って自動アップグレードしません）。全員を Pro へ上げると月 $2,094.00（年払月換算）〜 $2,512.80（従量）。権限を絞る代替案：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。権限を絞る代替案：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。シート費のみ（100 GB無料枠を超えるデータ取り込み費は別）。',
      proTableAria: 'New Relic Pro 支払い方式一覧',
      colCadence: 'Pro 支払い方式',
      colMonthly: '月額シート合計',
      colDeltaVs5: '5席 Std との差',
      proCadences: {
        annualMonthlyEquiv: 'Pro 年間一括払い（月額換算）',
        monthlyBilling: 'Pro 月次請求',
        payAsYouGo: 'Pro 従量払い（Pay-As-You-Go）'
      },
      perSeat: '/席',
      proNotePrefix: '権限を絞る代替案：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 公式料金リンク（New Relic）',
      invalidStamp: '入力値を確認'
    },
    gf: {
      title: 'Grafana 15秒スクレイプの4倍課金トラップ（60秒 → 15秒）',
      intro:
        'Grafana Cloud Pro に含まれる 10,000 無料メトリクス枠は、Prometheus が60秒ごと（毎分1点）に収集する前提です。scrape_interval を15秒へ縮めると毎分の送信点数が4倍になり、メトリクスを1つも増やしていないのに 8,000本が 32,000本扱い（+$143/月）になります。',
      shareBtn: 'Grafana 試算を共有',
      svgAria: '15秒スクレイプで Grafana Cloud の課金シリーズ数が1万無料枠を超えるゲージ図',
      svgIncluded: '10k 無料枠',
      svgBillable: '課金 {n}本',
      svgPreview15s: '15秒収集なら 32k課金 → +$143/月',
      svgExcess: '無料枠を +{excess} 超過 → {cost}/月',
      svgWithinFree: '10k 無料枠内（15秒だと 32k / +$143）',
      svgSeriesAxis: '50k 本',
      presetsAria: 'Prometheus スクレイプ間隔プリセット',
      p60: '60秒 · 1× ($0)',
      p30: '30秒 · 2× ($39)',
      p15: '15秒 · 4× ($143)',
      p10: '10秒 · 6× ($247)',
      seriesLabel: 'アクティブシリーズ数（P95）',
      intervalLabel: '収集間隔（秒）',
      lblDpm: '毎分点数 (DPM)',
      lblBillable: '課金換算シリーズ',
      lblExcess: '10k枠の超過分',
      lblCost: '超過目安額',
      formulaNoteSSR:
        '計算式：{formula} × $6.50/1k = {cost}。収集間隔を15秒にすると課金換算は {bill15}（超過 {exc15}）となり、初期超過単価で {cost15}/月です。$19.00 Pro基本料とボリューム割引は別途。',
      formulaNoteRuntime:
        '計算式：{formula} × $6.50/1k = {cost}。scrape_interval を60秒へ戻せば超過額はすぐ $0 になります。${fee} Pro基本料とボリューム割引は別途。',
      sourcesToggle: '▸ 公式料金リンク（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack リージョン別ログ取り込み単価',
    heading: 'Better Stack リージョン別ログ取り込み単価（取り込み費のみ）',
    meta: '送信 {ingested} GB − 無料枠 {free} GB（{days}日）= 課金 {billable} GB · 30日合計は空欄',
    intro:
      'Better Stack はリージョンごとにログ取り込み単価が異なります（3 GB無料枠控除後：欧州 $0.10/GB、米国 $0.15/GB、シンガポール $0.35/GB）。月をまたぐ保存ログの日割り・繰越計算が公開ドキュメントにないため、確定できる取り込み費のみ表示し30日合計は空欄にしています。',
    inputLabel: '月間ログ容量（GB）',
    inputHint: '最初の 3 GB 無料枠を自動控除（303 → 300 GB 課金）',
    tableAria: 'Better Stack リージョン別ログ取り込み単価表',
    colRegion: 'リージョン',
    colIngestRate: '取り込み単価',
    colBillable: '課金 GB',
    colIngestFee: '取り込み料金',
    colRetentionList: '公開保存単価',
    colRetentionFee: '30日保存費',
    colTotal30d: '30日合計',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未算出（計算規則非公開）',
    unverifiedNote:
      '30日保存費と合計が空欄の理由：Better Stack の公式サイトと公開APIで GB あたりの取り込み単価は確認できますが、初月立ち上げや月跨ぎ保存の請求ルールが公開されていません。推測で誤った合計を出すより空欄で明示します。',
    sourcesToggle: '▸ 公式料金リンク（Better Stack）',
    regions: {
      US: '米国',
      EU: '欧州',
      SG: 'シンガポール'
    }
  },
  statusLabels: {
    reproducible: '● 公式公開定価で算出',
    conditional: '◐ 標準プラン前提あり',
    partial_only: '○ 一部未入力・合計なし',
    over_limit: '▲ プラン上限超過',
    invalid: '▲ 入力値を確認'
  },
  errors: {
    bannerPrefix: '入力またはリンクのエラー：',
    staleStamp: '前回の有効な結果を表示中',
    replayFailedPrefix: '共有リンクを読み込めませんでした：',
    unsupportedVersion: '未対応のリンク版 "{got}"（対応は v={expected}）のため読み込みを中止しました。',
    unavailableRevision: '価格表版 "{got}" が読み込まれていません（現在 "{expected}"）。新しい定価へ黙って差し替えません。',
    disallowedParam: '不明なURLパラメータ："{key}"',
    duplicateParam: '重複したURLパラメータ："{key}"',
    malformedSegment: '形式が正しくないURL項目："{seg}"',
    invalidEncoding: 'URL の #fragment に不正な文字エンコードがあります',
    duplicateIncQuery: '障害時クエリ指定が重複しています（"iq" と "incQ" が両方あり）',
    commitRequired: 'committedM：必須です（事前契約なしなら 0 を入力してください）',
    fieldRequiredInt: '{field}：整数を入力してください',
    fieldNonNegInt: '{field}：0以上の整数を入力してください',
    fieldOutOfRange: '{field}：計算可能な範囲を超えています',
    fieldRequired: '{field}：入力が必要です',
    windowExceeds: 'spikeWindowHours：30日間の上限 {max} 時間を超えられません',
    factorMin: 'spikeFactor：倍率は 1 以上を指定してください',
    scrapePositive: 'scrapeIntervalSec：収集間隔は 0 秒より大きい値にしてください',
    fieldNegative: '{field}：マイナスの値は使えません',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: 'よくある質問と計算の前提',
    heading: 'よくある質問と対象範囲',
    meta: '料金の根拠・前提条件・プライバシーについての率直な説明',
    items: [
      {
        name: 'OverageIndex では何が計算できますか？無料ですか？',
        answer:
          'OverageIndex は完全無料（$0）のブラウザ＆CLI 試算ツールです。30日間検索できるクラウドログの通常月と障害スパイク月の料金を、Datadog Standard Logs（取り込み $0.10/GB、月間事前契約 $3.00/M、超過 $3.75/M）、OpenObserve Cloud 従量（取り込み $0.70/GB、検索スキャン $0.01/GB）、SigNoz Cloud Teams（$0.40/GB、月額最低 $49.00）の公式公開定価で比較し、New Relic のシート上限、Grafana のスクレイプ間隔、Better Stack のリージョン別取り込み費も試算できます。'
      },
      {
        name: '障害スパイクを試すとき、Datadog の月間契約枠が固定されるのはなぜですか？',
        answer:
          '実際の月間契約では、月初に予約した行数枠が余っても全額請求されますし、火曜深夜の24時間リトライ嵐で当月の契約枠が自動的に増えることもありません。枠を固定することで、超過行数の $3.75/M と1行サイズ肥大化（取り込み $0.10/GB のみ）の差がそのまま見えます。翌月に契約枠を見直した場合の比較はメイン表のすぐ下の折りたたみから確認できます。'
      },
      {
        name: '検索スキャン量を「不明」にすると OpenObserve の合計が非表示になる理由は？',
        answer:
          'OpenObserve Cloud は取り込み $0.70/GB に加えて、検索やダッシュボードで読み込んだデータ量ごとに $0.01/GB 掛かります。不明なスキャン量を 0 として計算すると実際より安く見えてしまい、3,000 / 4,500 / 6,000 GB で $240 → $255 → $270 へ増えて Datadog と逆転する挙動が隠れます。そのため未入力時は確実な取り込み費だけを示し、合計は出しません。'
      },
      {
        name: 'Better Stack の30日保存費と30日合計が空欄なのはなぜですか？',
        answer:
          '公式サイトと公開料金APIから 3 GB 無料枠後のリージョン別取り込み単価（米国 $0.15/GB、欧州 $0.10/GB、シンガポール $0.35/GB）は確実に算出できます。一方で、初月に日々積み上がるログや月跨ぎ保存の正確な請求計算式が公開されていないため、推測で誤った合計を出すのではなく確認できるまで空欄にしています。'
      },
      {
        name: '入力したログ容量や利用状況がサーバーへ送信されることはありますか？',
        answer:
          '一切ありません。計算はすべてブラウザのメモリ上で完結し、解析タグも外部フォントもなく、厳格な Content-Security-Policy（connect-src \'none\'）で外部通信自体を遮断しています。共有リンクを作ったときも数値は URL の # 以降（#v=1&rev=...）にだけ入るためサーバーには届きませんが、ブラウザ履歴や共有相手には見えるので社外秘は入れないでください。'
      },
      {
        name: 'ローカルで計算を検算したり、価格改定を知らせる方法はありますか？',
        answer:
          '公開している pricing-schemas.json をダウンロードするか、リポジトリで node scripts/recompute.mjs を実行すれば、Web版とまったく同じ整数比エンジンで1セント単位まで再現できます。各社の価格改定や計算の誤りに気づいた場合は、公式URLと匿名化した最小限の数値例（実際の請求書やアカウントIDは不要）を audit@overageindex.com へお送りください。'
      }
    ]
  },
  methodology: {
    heroH1: '計算の仕組み・対象範囲・価格更新履歴',
    heroDesc: 'セント単位まで正確な計算ルール、クラウド監視9社の掲載範囲と除外理由、公開定価の更新履歴、独立性ポリシー。',
    tocAria: 'このページの目次',
    tocTitle: '目次',
    toc: ['1. 計算の仕組み', '2. 9社の対象範囲', '3. 価格更新履歴', '4. 公式料金リンク', '5. 独立性と訂正', '6. CLI とローカル MCP'],
    s1Title: '1. 正確な小数計算とステータス表示の意味',
    s1Meta: 'エンジン v{engine} · 定価版 {rev}',
    s1ProseBefore:
      'JavaScript の浮動小数点誤差を防ぐため、すべての計算は BigInt の正確な分数で行い、画面表示時のみセント単位へ四捨五入します。コアのログ計算エンジンにブラックボックスはなく、許可している演算は4つだけです：',
    s1ProseAnd: '、および ',
    s1ProseEnd: '。',
    s1StatusAria: 'ステータス表示の意味',
    s1StatusDescs: {
      reproducible: '必要な入力が揃っており、公式公開定価表から直接算出しています。',
      conditional:
        '計算自体は正確ですが、明示したプラン前提（Datadog の月間事前契約＋超過、Grafana の大口割引前の初期超過単価など）を置いています。',
      partial_only:
        '必要な入力またはベンダー側の請求ルールが不足しています（OpenObserve の検索量未入力、Better Stack の月跨ぎ保存計算など）。確実な項目のみ表示し合計は出しません。',
      over_limit:
        'プランの硬い上限を超えています（New Relic Standard 5名超、Honeycomb Pro 750M超など）。黙って上位プランへ切り替えることはしません。',
      invalid:
        '負数・数値以外・範囲外・非互換な共有リンクです。直前の有効な試算結果を残したまま修正を促します。'
    },
    s1SelfHostedStrong: '「セルフホスト $0」の行を入れない理由：',
    s1SelfHostedText:
      ' 本番環境で ClickHouse や OpenObserve、SigNoz を自前運用するのは無料ではありません。公平に比べるにはサーバー代、NVMe、オブジェクトストレージ、AZ間転送、アップデートや夜間オンコール工数を別途積む必要があります。',
    s2Title: '2. 9社の掲載範囲（算出するもの・推測しないもの）',
    s2Meta: '{verifiedAt} 確認',
    s2TableAria: '9社の掲載範囲と除外理由',
    s2Cols: ['ベンダー', '掲載場所', '状態', '計算に含む項目', '含まない・空欄にする項目'],
    coverageRows: {
      Datadog: {
        placement: 'メイン表（30日検索ログ）',
        included: 'Standard ログ取り込み（$0.10/GB）＋30日検索可能行数（月間事前契約 $3.00/M ＋ 超過 $3.75/M）。',
        excluded: 'ホスト監視、コンテナ、カスタムメトリクス、APM、Flex Logs、3/7/15日保持、個別エンタープライズ割引。'
      },
      OpenObserve: {
        placement: 'メイン表（30日検索ログ）',
        included: 'Cloud 従量取り込み（$0.70/GB・30日保持込）＋検索スキャン（$0.01/GB）。検索量未入力時は合計を非表示。',
        excluded: '12か月契約（$0.50/GB は注記済）、30日超の延長保持（+$0.02/GB/30日）、セルフホスト版。'
      },
      SigNoz: {
        placement: 'メイン表（30日検索ログ）',
        included: 'Cloud Teams ログ単体アカウント：30日保持込で max($49.00, $0.40/GB)。',
        excluded: 'メトリクスやトレースと $49 最低額を共有する既存アカウントの増分（折りたたみ内に式を記載）、個別契約。'
      },
      'New Relic': {
        placement: 'シート上限試算（シート費のみ）',
        included: 'Standard の Full 5名上限（$406）、Pro 移行時の3種支払い総額（$2,094 / $2,345.28 / $2,512.80）、5 Full + 1 Core（$455）比較。',
        excluded: '無料100 GB超のデータ取り込み費（Original $0.40 / Data Plus $0.60）、EU割増、延長保持、Compute課金。'
      },
      'Grafana Cloud': {
        placement: 'スクレイプ間隔試算（メトリクス）',
        included: '公式式 max(P95 active, P95 DPM / 1) − 10k 無料枠に、初期超過単価 $6.50/1k を掛けた目安額。',
        excluded: '大口ボリューム割引、$19 Pro基本料、ユーザー席、Grafana Logs の課金、トレース。'
      },
      'Better Stack': {
        placement: 'リージョン単価表（取り込みのみ）',
        included: '3 GB無料枠控除後の従量取り込み費：米国 $0.15/GB、欧州 $0.10/GB、シンガポール $0.35/GB。',
        excluded: '30日保存費と30日合計は、初月立ち上げと月跨ぎ繰越の請求ルールが公開されるまで空欄。'
      },
      Honeycomb: {
        placement: '金額比較から除外',
        included: '上限リスクの注意書きのみ：Free は月20M件上限、Pro は $150（50M）〜750M件/月で2か月連続超過時は制限リスクあり。',
        excluded: 'ドル試算なし。Pro 中間階層と超過単価が非公開のため $3/M の線形外挿を行いません。'
      },
      Axiom: {
        placement: 'メイン表から除外',
        included: '公開 Cloud 体系（基本 $25、取り込み 1,000 GB・クエリ 100 GB-hours 込、階層ストレージ）を参考記載。',
        excluded: 'クエリが計算量（GB-hours）課金であり、ログ容量やスキャン GB から誠実に換算できないため除外。'
      },
      'ClickHouse Observability': {
        placement: '保留中（Beta）',
        included: 'Managed Scale は非圧縮ログ $0.20/GB（暫定50% Beta割引中）を掲載。',
        excluded: '正式版（GA）定価と標準検索枠が確定してから比較へ追加予定。'
      }
    },
    s3Title: '3. 公開定価の更新履歴',
    s3Meta: '変更発見日・確認日・ベンダー発効日を分けて記録',
    s3TableAria: '公開定価の更新履歴',
    s3Cols: ['リビジョン', '発見日', '確認日', 'ベンダー発効日', 'サイト更新日', '変更内容'],
    notStated: '記載なし',
    revSummaries: {
      '2026-12-23.v1':
        '30日検索ログ主表3社、New Relic シート上限、Grafana スクレイプ間隔、Better Stack リージョン別取り込み単価、および除外・Beta 3社の公開定価を初回確認。'
    },
    s4Title: '4. 公式料金ページ一覧',
    s4Meta: '確認済みの公式URL {count} 件',
    s4TableAria: '公式料金ページ一覧',
    s4Cols: ['参照ID', 'ベンダー', '公式ページと該当項目', '確認日', '確認メモ'],
    s5Title: '5. 独立性ポリシーと訂正の連絡先',
    s5Meta: 'アフィリエイトなし · 広告と計算を完全分離',
    s5IndepStrong: '編集と計算の独立性：',
    s5IndepBefore:
      ' 掲載有無、アルファベット順、計算式、前提条件に商業的関与は一切入りません。将来スポンサー枠を設ける場合も計算表の外へ分離し、',
    s5PaidAd: '有料広告',
    s5IndepAfter: ' と明示したうえで Markdown 出力から除外し、追跡スクリプトも入れません。',
    s5IntakeStrong: '価格改定や計算ミスを見つけたら：',
    s5IntakeText:
      ' 公式料金ページのURL、リージョン、プラン名、確認日、匿名化した最小限の数値例（実際の請求書・APIキー・顧客名は厳禁）を {email} までお送りください。',
    s6Title: '6. オフライン CLI とローカル MCP サーバー',
    s6Meta: 'Node >= 18 · 依存パッケージ 0 · 100% オフライン stdio',
    s6Intro:
      'Web とまったく同じ BigInt 計算エンジンと pricing-schemas.json をターミナルや MCP 対応コーディングエージェントから実行できます。外部通信もテレメトリも一切行いません。',
    s6CliLabel: 'CLI クイックスタート（JSON・Markdown・テキスト対応）：',
    s6McpLabel: 'ローカル Stdio MCP サーバー（読み取り専用ツール 4 種＋スキーマ資源）：',
    s6McpNote:
      '標準入出力（stdio）経由で audit_log_overage、drill_new_relic_seat_cliff、drill_grafana_metrics_dpm、get_pricing_schemas および overageindex://pricing-schemas/v1 を提供します。'
  },
  footer: {
    scopeLabel: '計算条件とローカル検算：',
    offlineScope:
      '30日間（720h）固定 · 米国公式公開定価 · 100%検索可能ログ · 無料ツール（$0）、{cli} でオフライン検算可能。',
    disclosureLabel: '免責事項：',
    legalDisclaimer:
      '本試算は独立した概算であり、掲載ベンダーとの提携・推奨関係はありません。記載されたリージョン、契約形態、利用量、確認日時点の公開定価表に基づき、明記された課金項目のみを算出しています。個別割引、クレジット、税金、移行工数、未掲載サービスは含みません。実際の計測や丸め処理は異なる場合があるため、正式な注文書および請求書をご確認ください。',
    charterLabel: '独立性ポリシー：',
    charterText:
      'OverageIndex は独立した公開定価計算ツールです。アフィリエイトリンク、解析タグ、外部フォント、有料順位操作はありません。価格訂正の連絡（公式URLと匿名数値のみ）：{email}。',
    linkSimulator: '料金試算',
    linkMethodology: '計算方法と価格履歴'
  },
  notFound: {
    kicker: 'HTTP 404 · ページ未検出',
    h1: '404 — ページが見つかりません',
    body: '指定された URL は OverageIndex に存在しません。クラウドログ月額・障害スパイク試算ツール、または計算方法と出典へ戻ってください。',
    btnSimulator: '試算ツールを開く',
    btnMethodology: '計算方法と出典'
  },
  markdown: {
    title: '# OverageIndex — 30日間クラウドログ料金試算表',
    invalidMsg: '# OverageIndex 試算表\n\n入力値が無効なため出力できません。',
    statusLabel: '前提',
    statusValue: '試算サンプル · 公式公開定価 · {verifiedAt} 確認',
    revisionLabel: '定価版',
    engineLabel: 'エンジン v{engine}',
    scopeLabel: '対象条件',
    scopeValue: '{days}日間（{hours}h）· {region} · {channel} · {retention}日保持 · {indexPct}%検索可能 · {currency}',
    baselineLabel: '通常月の入力',
    baselineValue:
      'ログ容量 = `{gb} GB`, 検索可能行数 = `{events}M`, Datadog固定契約枠 = `{commit}M`, OpenObserve検索スキャン = `{q}`',
    incidentLabel: '障害スパイク条件',
    incidentValue:
      '{mode} → 容量 = `{gb} GB` (+{extraGb} GB), 行数 = `{events}M` (+{extraEvents}M), 固定契約枠 = `{commit}M`（不変）, 検索スキャン = `{q}`',
    unknownRefused: '未入力（合計未算出）',
    modeBaseline: '通常月（障害なし）',
    modeSync: '{hours}h {factor}x 障害（ログ行数と容量が同時増加）',
    modePayload: '{hours}h {factor}x 障害（1行サイズのみ増加・行数固定）',
    mainHeading: '## 30日間検索可能ログの月額比較（アルファベット固定順）',
    tableHeaders: ['ベンダー・プラン', '通常月（30日）', '障害月（30日）', '障害追加分', '状態', '計算式（障害月）'],
    partialRefused: '一部のみ / 未算出',
    refused: '未算出',
    exclusionsHeading: '## 除外項目と前提',
    exclusions: [
      '公式公開定価のみを使用。個別割引、クレジット、税金、データ転送料、移行工数、未掲載シグナル（ホスト・コンテナ・メトリクス・APM）は除外。',
      'ベンダー間で同一の課金取り込みGBを仮定。実際の圧縮率や計測ポイントはベンダーごとに異なります。',
      'Datadog の月間事前契約枠は障害切替中も固定され、自動変更されません。',
      'SigNoz の月額最低 $49 はログ単体アカウント前提。既存マルチシグナル利用時は増分のみ掛かります。',
      'OpenObserve は検索スキャン GB の入力が必要。未入力時は取り込み費のみ表示し合計・増分は省きます。'
    ],
    sourcesHeading: '## 公式料金ページ出典',
    verifiedWord: '確認日',
    disclaimerHeading: '## 免責事項',
    offlineLine: 'オフライン検算：`node scripts/recompute.mjs` · 正規URL：{url}'
  }
};

export default ja;
