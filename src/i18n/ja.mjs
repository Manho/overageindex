// Japanese (ja) single-source dictionary for OverageIndex v2.0.
// Authentic Japanese Cloud / SRE / FinOps terminology.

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
    title: 'OverageIndex — 30日間ホットログ料金・スパイク試算',
    methodologyTitle: '算出手法・対象範囲・改訂履歴 — OverageIndex',
    methodologyDescription:
      'OverageIndex の決定論的固定小数点算出ルール、8社の対象境界表、公開定価の改訂履歴、およびスポンサー独立性憲章。',
    notFoundTitle: '404 — ページが見つかりません — OverageIndex',
    h1: '30日間ホットログ料金・スパイク試算',
    tagline:
      '検証済みの公開定価表・固定小数点演算・ゼロテレメトリ設計により、30日間の全量インデックス・ホットログ料金と障害スパイク時の超過額を決定論的に比較します。'
  },
  nav: {
    primaryAria: 'メインナビゲーション',
    simulator: '試算ツール',
    methodology: '算出手法',
    langAria: '言語を選択',
    edition: '合成サンプル · 公開定価 · 検証日 {verifiedAt}',
    deckPrefix: '固定30日（720h）· 米国公開定価 · 100%インデックス · $0 · ローカルCLI再計算対応（',
    deckSuffix: '）'
  },
  hero: {
    clause: {
      p1: '月間ベースライン取り込み ',
      p2: ' GB・インデックス対象 ',
      p3: ' M件、Datadog月間コミット ',
      locked: '固定',
      p4: ' ',
      p5: ' M件、OpenObserveクエリスキャン ',
      p6: ' GB ',
      p7: ' の条件で試算：'
    },
    gbAria: 'ベースライン取り込み量（GB）',
    eventsAria: 'インデックス対象イベント数（百万件）',
    commitAria: '固定Datadog月間コミット量（百万件）',
    queryAria: 'OpenObserveクエリスキャン量（GB）',
    unknownPlaceholder: '不明',
    unknownBtn: '不明',
    presetsAria: '障害スパイクプリセット',
    preset24Sync: '24h 5× · 件数連動5×',
    preset24Payload: '24h 5× · 容量増のみ',
    preset72Sync: '72h 5× · 件数連動5×',
    presetBase: '通常時（0）',
    scenariosAria: '監査済み12ワークロードシナリオ',
    resetBtn: 'リセット',
    scenarios: {
      'retry-storm-24h-sync': '01 · 24h 5× リトライ嵐（件数連動）',
      'json-bloat-24h-payload': '02 · 24h 5× JSON肥大化（容量増のみ）',
      'weekend-loop-72h-sync': '03 · 72h 5× 週末ループ障害（件数連動）',
      'steady-baseline-300': '04 · 定常ベースライン（300 GB / 300M）',
      'early-team-80gb-floor': '05 · 小規模チーム 80 GB（$49最低利用額）',
      'signoz-floor-edge-122-5': '06 · SigNoz 最低利用額境界（122.5 GB）',
      'ondemand-low-scan-3k': '07 · オンデマンド低スキャン（Q=3k）',
      'exact-crossover-4-5k': '08 · 厳密交差ポイント（Q=4.5k, $255）',
      'heavy-dashboard-scan-6k': '09 · 高頻度ダッシュボード（Q=6k）',
      'oo-query-unknown-refused': '10 · OO クエリ量不明（合計算出不可）',
      'recommit-flip-30m-10kb': '11 · 翌月再契約反転点（30M / 10KB）',
      'high-volume-fleet-2400': '12 · 大規模クラスタ（2,400 GB）'
    }
  },
  verdict: {
    kicker: '同一 +{extraGB} GB スパイク · Datadog 増分差',
    syncLabel: 'イベント件数も5×',
    payloadLabel: 'ペイロード増のみ',
    overageNote: '+{amount} 超過課金',
    zeroOverageNote: '$0.00 超過課金',
    svgAria: 'Datadogのイベント件数5倍連動とペイロード増のみの差額比較グラフ'
  },
  ledger: {
    sectionAria: '30日間ホットログ料金照合台帳',
    heading: '別表 A · 30日間全量インデックス・ホットログ比較（アルファベット固定順）',
    tableAria: '別表 A 30日間ホットログ台帳',
    colVendor: 'ベンダーと公開定価ベース',
    colBase: '通常月（30日）',
    colInc: 'スパイク月（30日）',
    colDelta: '増分（30日）と超過内訳',
    scopeReadout: '{gb} GB · {events}M件 · rev {rev}{stale}',
    staleTag: ' · 古い値',
    formulaToggle: '▸ 計算式と検証済み出典',
    totalLabel: '合計',
    verifiedPrefix: '検証日',
    totalRefused: '合計算出不可',
    refusedQUnknown: '算出不可（Q不明）',
    ingestPrefix: '取り込みのみ {amount}',
    ingestDeltaOnly: '取り込み増分 {amount} のみ',
    floorActive: '$49 最低利用額適用',
    unknownRefused: '不明（算出拒否）',
    captionOverage: '+{amount} オンデマンド超過インデックス費',
    captionDdIngestOnly: '取り込み増のみ · $0.00 インデックス超過',
    captionLinearIngest: '線形取り込み課金のみ · 超過ペナルティなし',
    captionFloorAbsorbed: '$49 最低利用額内に吸収',
    captionNoSpike: 'スパイク未適用',
    planContractBasis: {
      'dd.logs.standard.monthly':
        '月間コミットメント＋オンデマンド超過（明示的前提；スパイク切替中もコミット固定）',
      'oo.cloud.ondemand':
        'オンデマンド月額定価（取り込み $0.70/GB ＋ クエリスキャン $0.01/GB；12か月 $0.50/GB 契約は別記）',
      'signoz.teams.monthly.logsOnly':
        'ログ単体アカウント基準（アカウント全体で月額最低 $49；既存他シグナル利用時は増分のみ）'
    },
    lineLabels: {
      'dd.logs.standard.monthly:ingest': 'ログ取り込み（Ingest）',
      'dd.logs.standard.monthly:index': 'インデックス対象イベント（30日）',
      'oo.cloud.ondemand:ingest': 'ログ取り込み（標準30日保持）',
      'oo.cloud.ondemand:query': 'クエリスキャンデータ量',
      'signoz.teams.monthly.logsOnly:ingest': 'ログ取り込み・30日保持'
    },
    avgBytesDerived: '推定平均：{base} B/件{inc}',
    avgBytesArrow: ' → {inc} B/件',
    avgBytesNA: '推定平均：算出対象外（0件）',
    inMemoryNote: 'ブラウザメモリ内完結 · 外部通信0件',
    shareBtn: '共有（#fragment）',
    copyMdBtn: 'Markdownをコピー',
    copiedFeedback: 'クリップボードにコピーしました。',
    manualCopyFeedback: 'プレビュー欄に出力しました（手動でコピーしてください）。',
    appliedHashFeedback: 'アドレスバーに #fragment を反映しました（ローカルのみ）。',
    sharePanelTitle: 'クライアント側 URL フラグメント（#fragment）プレビュー：',
    sharePanelNoteBefore: 'RFC 3986 に基づき、ブラウザは ',
    sharePanelNoteAfter:
      ' パラメータをWebサーバーへ送信しません。ただしローカル閲覧履歴・同期先・共有先端末には残る場合があります。機密情報・顧客名・個別値引きは入力しないでください。',
    shareRoundLabel: '数値を整数に丸める',
    shareDrillsLabel: 'ドリル A/B と Better Stack 入力を含める',
    sharePreviewAria: '共有URLプレビュー',
    copyShareBtn: '共有リンクをコピー',
    applyHashBtn: 'アドレスバーへ #fragment を反映',
    mdPreviewLabel: 'Markdown 照合レポート（出典・除外条件・必須免責事項を含む）：'
  },
  drawers: {
    customSummary: '▸ カスタムスパイク時間と障害時クエリスキャン · 現在：{active} · 障害時 Q = {q}',
    editLabel: '編集',
    windowLabel: '継続時間（0–720h）',
    factorLabel: '倍率（>=1×）',
    modeLabel: 'モード',
    modeAria: 'スパイクモード',
    modeSync: 'イベント件数も同期して増加',
    modePayload: 'ペイロード容量のみ増加（件数固定）',
    modeBaseline: 'ベースライン（スパイクなし）',
    modeSyncShort: '件数連動',
    modePayloadShort: '容量のみ',
    modeBaselineShort: '通常時',
    modeBaselineDesc: '0h（通常時）',
    modeActiveDesc: '{hours}h × {factor}×（{mode}）',
    incQueryLabel: '障害時 OO クエリ量（GB）',
    unknownText: '不明',
    recommitSummary:
      '▸ 翌月再コミット時の逆転点（当月固定コミット C は不変）· 均衡点：{events}M件（{bytes}）',
    inspectLabel: '詳細',
    recommitTableAria: '翌月再コミット逆転点テーブル',
    colIndexedEvents: 'インデックス件数（G=300 GB）',
    colDdRecommit: 'Datadog 翌月再契約（C=I）',
    colSzStandalone: 'SigNoz ログ単体',
    colDdLocked: 'Datadog 固定 C={commit}M',
    bPerEvt: '{bytes} B/件',
    recommitNoteSSR:
      'G = 300 GB での逆転点は、翌月再契約する場合に限り 30M件（10,000 B/件、$120.00）で発生します。300Mコミット固定中は Datadog が $930.00 のまま維持されます。SigNoz 既存アカウント増分式：max($49, 既存 + 追加) − max($49, 既存)（例：既存 $40 + ログ $20 = +$11.00）。',
    recommitNoteRuntime:
      'G = 300 GB での逆転点は、翌月再契約する場合に限り 30M件（10,000 B/件、$120.00）で発生します。{commit}M コミット固定下ではスパイク時も契約は自動変更されません。SigNoz 既存アカウント増分式：max($49, 既存 + 追加) − max($49, 既存)（例：既存 $40 + ログ $20 = +$11.00）。'
  },
  crossover: {
    sectionAria: 'クエリスキャン交差分析',
    heading: '別表 A.2 · クエリスキャン交差ポイント（OpenObserve 対 Datadog オンデマンド）',
    meta: '固定 G = 300 GB · I = 60M件 · C = 0M',
    plateTitle: '30日間料金（$）とクエリスキャン量（GB）',
    plateRight: '交差ポイント：4,500 GB（$255.00）',
    svgAria: '4,500 GB・$255 における OpenObserve と Datadog オンデマンドの料金交差グラフ',
    svgDdLabel: 'Datadog オンデマンド $255.00',
    svgCrossLabel: '交差：4,500 GB',
    svgSlopeLabel: '+$15 / 1,500 GB',
    tableAria: 'クエリスキャン交差ポイント一覧',
    colQueryScan: 'スキャン量（Q）',
    colOO: 'OpenObserve',
    colDd: 'Datadog (C=0)',
    colDiff: 'OO − DD',
    colSzRef: 'SigNoz 参考',
    loadAria: 'クエリスキャン交差ポイントを読み込む',
    loadBtn: 'Q = {q} GB を適用',
    note: '条件：G = 300 GB、I = 60M件、C = 0（純オンデマンド）。クエリ +1,500 GB ごとに OpenObserve が +$15.00 増加し、4,500 GB（$255.00）で Datadog と交差します。SigNoz は $120.00 で一定です。'
  },
  drills: {
    sectionAria: '単独メータリング崖ドリル',
    heading: '単独メータリング崖 · シート上限とスクレイプ間隔増幅',
    meta: 'ベンダー別の独立試算（別表 A のログ合計には含めません）',
    nr: {
      title: 'ドリル A · New Relic シート数の崖（5 → 6）',
      shareBtn: 'ドリル A を共有',
      svgAria: 'New Relic の5席から6席へのシート上限と料金崖の図解',
      svg5Std: '5席 Std: $406',
      svg6Cap: '6席目：Standard上限超過（最大5席）',
      svgProDelta: 'Pro増分：最小 +$1,688 (+416%)',
      svgStdFoot: 'Standard（シート費のみ）',
      svgProFoot: 'Pro：年払 $2,094 · 月払 $2,345.28 · 従量 $2,512.80',
      presetsAria: 'New Relic シートプリセット',
      p5: '5席 Std ($406)',
      p6Std: '6席目 Std（崖）',
      p5Core: '5+1 Core ($455)',
      p6Pro: '6席 Pro ($2,094+)',
      editionLabel: 'エディション',
      editionAria: 'New Relic エディション',
      optStd: 'Standard（Full 最大5名）',
      optPro: 'Pro エディション',
      fullLabel: 'Full:',
      coreLabel: 'Core ($49):',
      decFullAria: 'Fullユーザー数を減らす',
      incFullAria: 'Fullユーザー数を増やす',
      fullAria: 'Fullユーザー数',
      decCoreAria: 'Coreユーザー数を減らす',
      incCoreAria: 'Coreユーザー数を増やす',
      coreAria: 'Coreユーザー数',
      perMo: '/ 月',
      stdTag: 'Standard · Full {full}名, Core {core}名',
      proTag: 'Pro · Full {full}名, Core {core}名',
      overLimitStamp: '上限超過 · STANDARD 算出拒否',
      switchProBtn: '手動で Pro へ切替（Full {full}名）→',
      overLimitMsg:
        'Standard エディションの上限は Full {max}名であり、同一アカウント内で Standard と Pro の Full 席を混在させることはできません。明示的に Pro へ切り替えるか、権限を絞った Core（$49/席）へ割り当ててください。',
      altPrefix: '代替比較：',
      tryCoreBtn: '5 Full + 1 Core を比較（{amount}）',
      stdNoteSSR:
        '{formula}。6人目の Full ユーザー追加は Standard 上限を超過するため暗黙のアップグレードを行わず算出拒否します。明示的な Pro は $2,094.00（年払月換算）/ $2,345.28（月払）/ $2,512.80（従量）。権限縮小参考：5 Full + 1 Core = ',
      stdNoteRuntime: '{formula}。権限縮小参考：5 Standard Full + 1 Core = ',
      seatsOnlySuffix: '。シート費のみ（データ取り込み費を除く）。',
      proTableAria: 'New Relic Pro 支払いサイクル比較',
      colCadence: 'Pro 課金サイクル',
      colMonthly: '月額合計',
      colDeltaVs5: '5席 Std 比増分',
      proCadences: {
        annualMonthlyEquiv: 'Pro 年間一括（月額換算）',
        monthlyBilling: 'Pro 月次請求',
        payAsYouGo: 'Pro 従量課金（Pay-As-You-Go）'
      },
      perSeat: '/席',
      proNotePrefix: '権限縮小参考：5 Standard Full + 1 Core = ',
      sourcesToggle: '▸ 検証済み出典（New Relic）',
      invalidStamp: '入力エラー'
    },
    gf: {
      title: 'ドリル B · Grafana スクレイプ間隔（60s → 15s）',
      shareBtn: 'ドリル B を共有',
      svgAria: 'Grafana Cloud DPM 課金シリーズ数ゲージ',
      svgIncluded: '10k 無料枠',
      svgBillable: '課金 {n}',
      svgPreview15s: '15s時：32k → $143/月',
      svgExcess: '+{excess} 超過 → {cost}/月',
      svgWithinFree: '10k 無料枠内（15s → 32k / $143）',
      svgSeriesAxis: '50k シリーズ',
      presetsAria: 'Grafana スクレイプ間隔プリセット',
      p60: '60s · 1×',
      p30: '30s · 2×',
      p15: '15s · 4× ($143)',
      p10: '10s · 6× ($247)',
      seriesLabel: 'P95 アクティブシリーズ',
      intervalLabel: '間隔（秒）',
      lblDpm: '総 DPM',
      lblBillable: '課金シリーズ数',
      lblExcess: '超過（>10k）',
      lblCost: '第1階層超過目安',
      formulaNoteSSR:
        '式：{formula} × $6.50/1k = {cost}。15s 間隔では課金 {bill15}（超過 {exc15}）→ {cost15}/月（第1階層目安）。$19.00 Pro プラットフォーム費およびボリューム割引を除く。',
      formulaNoteRuntime:
        '式：{formula} × $6.50/1k = {cost}。60s に戻せば超過は即時解消します。${fee} Pro プラットフォーム費およびボリューム割引を除く。',
      sourcesToggle: '▸ 検証済み出典（Grafana Cloud）'
    }
  },
  betterStack: {
    sectionAria: 'Better Stack リージョン別取り込み参考表',
    heading: '別表 B · Better Stack Telemetry リージョン別取り込み参考',
    meta: '{ingested} GB 取り込み − 無料 {free} GB / {days}日 = 課金 {billable} GB · 保持費・30日合計は未検証',
    inputLabel: '月間取り込みサンプル（GB）',
    inputHint: '3 GB 無料枠を控除（303 → 300 GB 課金）',
    tableAria: 'Better Stack Telemetry リージョン別取り込み参考表',
    colRegion: 'リージョン',
    colIngestRate: '取り込み単価',
    colBillable: '課金 GB',
    colIngestFee: '取り込み費',
    colRetentionList: '保持定価',
    colRetentionFee: '30日保持費',
    colTotal30d: '30日合計',
    gbMoUnit: '/ GB·月',
    unverifiedRefused: '未検証（合計算出不可）',
    unverifiedNote:
      '保持費および30日合計は「未検証」として算出を拒否しています。公開ドキュメントに月跨ぎ在庫繰越・初月立ち上げ・日割り保持課金の請求書検証済みルールが存在しないためです。',
    sourcesToggle: '▸ 検証済み出典（Better Stack）',
    regions: {
      US: '米国',
      EU: '欧州',
      SG: 'シンガポール'
    }
  },
  statusLabels: {
    reproducible: '● 公開定価検証済',
    conditional: '◐ 契約前提明示',
    partial_only: '○ 一部算出・合計不可',
    over_limit: '▲ プラン上限超過',
    invalid: '▲ 入力不正'
  },
  errors: {
    bannerPrefix: '検証 / 再現エラー：',
    staleStamp: '古い結果 · 直前の有効値を保持',
    replayFailedPrefix: 'フラグメント再現に失敗：',
    unsupportedVersion: '未対応のエンジンバージョン "{got}"（期待値 v={expected}）。互換性のないルールでの再現を拒否しました。',
    unavailableRevision: '未収載の定価リビジョン "{got}"（読込済み "{expected}"）。最新定価への暗黙置換を拒否しました。',
    disallowedParam: '許可されていないフラグメントパラメータ："{key}"',
    duplicateParam: '重複したフラグメントパラメータ："{key}"',
    malformedSegment: '不正なフラグメント形式："{seg}"',
    invalidEncoding: 'URL フラグメントのパーセントエンコーディングが不正です',
    duplicateIncQuery: '障害時クエリパラメータが重複しています（"iq" と "incQ" が併存）',
    commitRequired: 'committedM：必須項目です（純オンデマンドの場合は 0 を明示指定してください）',
    fieldRequiredInt: '{field}：整数を入力してください',
    fieldNonNegInt: '{field}：0以上の整数を入力してください',
    fieldOutOfRange: '{field}：整数が許容範囲外です',
    fieldRequired: '{field}：必須項目です',
    windowExceeds: 'spikeWindowHours：30日間の上限 {max} 時間を超えられません',
    factorMin: 'spikeFactor：1以上の倍率を指定してください',
    scrapePositive: 'scrapeIntervalSec：0より大きい値を指定してください',
    fieldNegative: '{field}：負の値は指定できません',
    fieldInvalid: '{field}：{detail}'
  },
  faq: {
    sectionAria: '監査範囲とよくある質問',
    heading: '監査範囲とよくある質問',
    meta: 'JSON-LD FAQPage と完全一致',
    items: [
      {
        name: 'OverageIndex は何を計算しますか？利用料金はかかりますか？',
        answer:
          'OverageIndex は無料（$0）の静的Web・CLI試算ツールです。30日間全量インデックスのホットログ料金を Datadog Standard Logs（取り込み $0.10/GB、月間コミット $3.00/M、オンデマンド超過 $3.75/M）、OpenObserve Cloud On-Demand（取り込み $0.70/GB、クエリスキャン $0.01/GB）、SigNoz Cloud Teams（$0.40/GB、月額最低利用額 $49.00）で比較し、さらに New Relic シート上限・Grafana Cloud スクレイプ間隔ドリルと Better Stack リージョン別取り込み表を提供します。'
      },
      {
        name: '障害スパイク中も Datadog のコミットメント量が固定されるのはなぜですか？',
        answer:
          '有効な Datadog 月間ログコミット契約は実利用量が下回っても全額請求され、突発的なスパイクで当月契約が自動改定されることはありません。コミット量を固定することで、$3.75/M のオンデマンド超過課金とペイロード容量増のみの影響を明確に分離できます。翌月再契約時の逆転点は別の折りたたみ欄で確認できます。'
      },
      {
        name: 'クエリスキャン量が不明なとき OpenObserve の合計が算出拒否される理由は？',
        answer:
          'OpenObserve Cloud はオンデマンド取り込み $0.70/GB に加え、クエリスキャン量 $0.01/GB を課金します。不明なクエリ量を0として扱うと、3,000 / 4,500 / 6,000 GB スキャン時の $240 / $255 / $270 といった重要な交差点が隠れてしまいます。そのためクエリ量が空欄の場合は取り込み費のみ表示し、合計と増分は算出拒否します。'
      },
      {
        name: 'Better Stack の保持費と30日合計が「未検証」となっている理由は？',
        answer:
          '公開ドキュメントと Better Stack 公式料金APIによりリージョン別の従量取り込み単価（3 GB無料枠控除後：米国 $0.15/GB、欧州 $0.10/GB、シンガポール $0.35/GB）は検証済みですが、月跨ぎ在庫繰越や初月立ち上げ課金の請求書検証済み仕様が公開されていません。推測を避けるため、検証完了まで保持費と30日合計の算出を明示的に拒否しています。'
      },
      {
        name: '入力したワークロード数値や利用データがサーバーに送信されることはありますか？',
        answer:
          'ありません。すべての計算はブラウザのローカルメモリ内で完結し、外部解析スクリプトや外部フォントを一切読み込まず、Content-Security-Policy で外部への fetch / XHR 通信を遮断しています。明示的にシナリオを共有した場合のみ、パラメータがクライアント側URLハッシュフラグメント（#v=1&rev=...）に格納されます。フラグメントはWebサーバーに送信されませんが、ローカル履歴や共有先端末に残る点にはご注意ください。'
      },
      {
        name: 'オフラインで再計算を検証したり、定価改定を報告するにはどうすればよいですか？',
        answer:
          '公開済みの pricing-schemas.json と node scripts/recompute.mjs を使えば、オフライン環境で1セント単位まで全計算を再現できます。公開定価の改定や算出ロジックの誤りを報告される際は、公式出典URLと匿名化した最小数値（請求書原本やアカウントIDは不要）を添えて audit@overageindex.com までご連絡ください。'
      }
    ]
  },
  methodology: {
    heroH1: '算出手法・対象範囲・改訂履歴',
    heroDesc: '決定論的固定小数点算出ルール、8社の対象境界表、公開定価の改訂履歴、およびスポンサー独立性憲章。',
    tocAria: '算出手法の目次',
    tocTitle: 'ページ内目次',
    toc: ['1. 算出基準', '2. 対象境界', '3. 改訂履歴', '4. 公式出典', '5. 独立性憲章'],
    s1Title: '1. 決定論的算出基準と検証ステータス凡例',
    s1Meta: 'エンジン v{engine} · rev {rev}',
    s1ProseBefore:
      'すべての計算は厳密な有理数 BigInt 演算で実行され、途中丸めや浮動小数点誤差を排除しています。通貨表示時のみセント単位で四捨五入（Half-Up）を行います。コアログ課金エンジンで許可される演算子は次の4種のみです：',
    s1ProseAnd: '、および ',
    s1ProseEnd: '。',
    s1StatusAria: '検証ステータス凡例',
    s1StatusDescs: {
      reproducible: '必要入力がすべて明示され、公開プラン範囲内かつ公式公開定価表と一致しています。',
      conditional:
        '明示的に開示した契約・初期階層前提のもとで決定論的に算出されます（例：Datadog 月間コミット＋超過、Grafana 割引前第1階層単価）。',
      partial_only:
        '必要な入力または課金ルールの一部が未検証・不明です（例：OpenObserve クエリ量不明、Better Stack 保持費/30日合計）。確定項目のみ表示し、合計・ベンダー間差額は算出拒否します。',
      over_limit:
        '公開プラン上限を超過しています（例：New Relic Standard 5 Full超、Honeycomb Pro 750M超）。暗黙の自動アップグレードは行わず算出拒否します。',
      invalid:
        '負数・非数値・範囲外・必須コミット欠落・未知エンジン版・未収載定価リビジョン。直前の有効な台帳を保持し「古い結果」と表示します。'
    },
    s1SelfHostedStrong: 'セルフホスト除外方針：',
    s1SelfHostedText:
      ' OverageIndex は運用人件費ゼロを仮定したセルフホスト基準モデルを作成しません。同等のセルフホスト比較では、計算ノード・NVMe/SSD・オブジェクトストレージ・AZ間転送・バックアップ訓練・オンコール運用工数を別途計上する必要があります。',
    s2Title: '2. ベンダー対象境界表（8社＋ClickHouse 保留）',
    s2Meta: '検証日 {verifiedAt}',
    s2TableAria: 'ベンダー対象境界表',
    s2Cols: ['ベンダー', '掲載位置', 'ステータス', '対象範囲', '除外・算出拒否境界'],
    coverageRows: {
      Datadog: {
        placement: '主表（30日ホットログ）',
        included: 'Standard ログ取り込み（$0.10/GB）＋30日インデックスイベント（月間コミット $3.00/M ＋ オンデマンド超過 $3.75/M）。',
        excluded: 'ホスト（HWMP/MHP）、コンテナ、カスタムメトリクス、APMスパン、Flex Logs、3/7/15日保持、個別割引。'
      },
      OpenObserve: {
        placement: '主表（30日ホットログ）',
        included: 'Cloud オンデマンド取り込み（$0.70/GB、標準30日保持）＋明示クエリスキャン量（$0.01/GB）。クエリ量不明時は合計拒否。',
        excluded: '12か月契約（$0.50/GB 別記）、30日超延長保持（+$0.02/GB/30日）、セルフホスト Enterprise。'
      },
      SigNoz: {
        placement: '主表（30日ホットログ）',
        included: 'Cloud Teams ログ単体アカウント：30日保持 max($49.00, $0.40/GB)。',
        excluded: '複数シグナル共有最低利用額の按分（増分式を別途記載）、メトリクス、トレース、Enterprise 契約。'
      },
      'New Relic': {
        placement: '単独ドリル A（シート費のみ）',
        included: 'Standard Full 5名上限（$406）、明示Pro切替3プラン（$2,094 / $2,345.28 / $2,512.80）、5 Full + 1 Core（$455）比較。',
        excluded: 'データ取り込み費（無料100 GB超：$0.40 Original / $0.60 Data Plus）、EU追加費、延長保持、Compute 課金。'
      },
      'Grafana Cloud': {
        placement: '単独ドリル B（メトリクス DPM）',
        included: '定常アクティブシリーズ課金式 max(P95 active, P95 DPM / included DPM) − 10k と第1階層単価（$6.50/1k）。',
        excluded: 'ボリューム割引、$19 Pro プラットフォーム費、ユーザー席、Grafana Logs 超過、トレース。'
      },
      'Better Stack': {
        placement: 'リージョン参考表（取り込みのみ）',
        included: '3 GB無料枠控除後の従量取り込み：米国 $0.15/GB、欧州 $0.10/GB、シンガポール $0.35/GB。',
        excluded: '30日保持費と30日合計は月跨ぎ繰越・初月課金の請求証跡待ちのため「未検証」として算出拒否。'
      },
      Honeycomb: {
        placement: '金額比較から除外',
        included: 'クォータリスク開示のみ：Free 上限20M件/月、Pro $150（50M）〜最大750M件/月（2か月連続超過でスロットリング対象）。',
        excluded: '金額見積りなし。Pro 中間階層と超過単価が非公開のため $3/M 線形外挿を禁止。'
      },
      Axiom: {
        placement: '主表から除外',
        included: 'Cloud 公開構造（$25 基盤費、1,000 GB取り込み・100 GB-hoursクエリ含む、階層圧縮ストレージ）を参考掲載。',
        excluded: 'クエリ単位が計算量 GB-hours であり、スキャンGBや取り込み量から導出不能なため30日ログ主表から除外。'
      },
      'ClickHouse Observability': {
        placement: '保留（Beta）',
        included: 'Managed Scale 非圧縮ログ定価 $0.20/GB（暫定50% Beta割引中）。',
        excluded: 'GA後の正式定価および標準検索クォータ定義が確定するまでモデル化を保留。'
      }
    },
    s3Title: '3. 公開定価改訂履歴',
    s3Meta: '発見日・検証日・ベンダー発効日を分離記録',
    s3TableAria: '公開定価改訂履歴',
    s3Cols: ['リビジョン', '発見日', '検証日', 'ベンダー発効日', 'サイト更新日', '概要'],
    notStated: '記載なし',
    revSummaries: {
      '2026-12-23.v1':
        '30日ホットログ主表3社、単独メータリングドリル2件、リージョン別取り込み参考表1件、除外・保留3社の公開定価を初回取得・検証。'
    },
    s4Title: '4. 検証済み公式出典レジストリ',
    s4Meta: '登録済み公開URL {count} 件',
    s4TableAria: '検証済み公式出典レジストリ',
    s4Cols: ['参照ID', 'ベンダー', '公式ソース・該当セクション', '確認日', '監査メモ'],
    s5Title: '5. スポンサー独立性憲章と公開訂正受付',
    s5Meta: '広告と計算ロジックの完全分離',
    s5IndepStrong: '算出の独立性：',
    s5IndepBefore:
      ' ベンダー選定、アルファベット順表示、計算式、検証ランク、訂正対応は商業的関係から完全に独立しています。将来的に有料掲載枠を設ける場合も計算表から物理的に分離し、',
    s5PaidAd: '有料広告',
    s5IndepAfter: ' と明記したうえで Markdown 出力から除外し、追跡ピクセルや入力転送を一切行いません。',
    s5IntakeStrong: '訂正のご連絡：',
    s5IntakeText:
      ' 公開定価の改定、メータリング例外、計算式の誤りを見つけた場合は、公式ベンダーURL・リージョン・契約基準・検証日・匿名化した最小数値例（請求書原本・APIキー・顧客識別子は厳禁）を {email} までお送りください。'
  },
  footer: {
    disclosureLabel: '免責事項：',
    legalDisclaimer:
      '本試算は独立した概算であり、掲載ベンダーとの提携・推奨関係はありません。記載されたリージョン、契約形態、利用量、検証日時点の公開定価表に基づき、明記された課金項目のみを算出しています。個別割引、クレジット、税金、移行工数、未掲載サービスは含みません。実際の計測や丸め処理は異なる場合があるため、正式な注文書および請求書をご確認ください。',
    charterLabel: '独立性憲章：',
    charterText:
      'OverageIndex は独立した公開定価表監査ツールとして運営されています。アフィリエイトリンク、追跡スクリプト、外部フォント、有料順位操作は一切ありません。訂正連絡（公式出典URLと匿名化数値のみ）：{email}。',
    linkSimulator: '試算ツール',
    linkMethodology: '算出手法・改訂履歴'
  },
  notFound: {
    kicker: 'HTTP 404 · ページ未検出 · noindex',
    h1: '404 — ページが見つかりません',
    body: '指定されたパスは OverageIndex 上に存在しません。30日間ホットログ料金・スパイク試算ツール、または算出手法・改訂履歴へお戻りください。',
    btnSimulator: '試算ツールを開く',
    btnMethodology: '算出手法・改訂履歴'
  },
  markdown: {
    title: '# OverageIndex — 30日間ホットログ料金照合シート',
    invalidMsg: '# OverageIndex 照合シート\n\nシナリオ入力が無効なため出力できません。',
    statusLabel: 'ステータス',
    statusValue: '合成サンプル · 公開定価 · 検証日 {verifiedAt}',
    revisionLabel: 'スキーマ改訂版',
    engineLabel: 'エンジン v{engine}',
    scopeLabel: '対象範囲',
    scopeValue: '{days}日間（{hours}h）· {region} · {channel} · {retention}日保持 · {indexPct}%インデックス · {currency}',
    baselineLabel: 'ベースライン入力',
    baselineValue:
      '取り込み = `{gb} GB`, インデックス件数 = `{events}M`, Datadog固定コミット = `{commit}M`, OpenObserveクエリスキャン = `{q}`',
    incidentLabel: '障害スパイク条件',
    incidentValue:
      '{mode} → 取り込み = `{gb} GB` (+{extraGb} GB), インデックス件数 = `{events}M` (+{extraEvents}M), 固定コミット = `{commit}M`（不変）, クエリスキャン = `{q}`',
    unknownRefused: '不明（算出拒否）',
    modeBaseline: 'ベースライン（スパイクなし）',
    modeSync: '{hours}h {factor}x スパイク（イベント件数も連動増）',
    modePayload: '{hours}h {factor}x スパイク（ペイロード容量増のみ・件数固定）',
    mainHeading: '## 30日間ホットログ主要比較（アルファベット固定順）',
    tableHeaders: ['ベンダー・プラン', '通常月（30日）', 'スパイク月（30日）', 'スパイク増分', 'ステータス', '計算式（スパイク月）'],
    partialRefused: '一部のみ / 算出拒否',
    refused: '算出拒否',
    exclusionsHeading: '## 除外事項・前提条件',
    exclusions: [
      '公開定価のみを使用。個別エンタープライズ割引、コミットクレジット、税金、データ転送料、移行工数、未掲載シグナル（ホスト・コンテナ・メトリクス・APMトレース）は除外。',
      'ベンダー間で課金対象取り込みGBが同一という明示的前提。実際の圧縮率や計測ポイントはベンダーごとに異なります。',
      'Datadog の月間コミットメントはスパイク切替中も固定され、自動再契約されません。',
      'SigNoz の月額最低利用額 $49 はログ単体アカウント向け。既存マルチシグナル利用時は増分課金のみ発生します。',
      'OpenObserve はクエリスキャンGBの明示入力が必要。不明時は取り込み費のみ表示し合計・増分は拒否します。'
    ],
    sourcesHeading: '## 公式公開出典',
    verifiedWord: '検証日',
    disclaimerHeading: '## 免責事項',
    offlineLine: 'オフライン再計算：`node scripts/recompute.mjs` · 正規URL：{url}'
  }
};

export default ja;
