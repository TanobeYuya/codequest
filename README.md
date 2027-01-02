# CodeQuest（仮）— HTML & CSS 視覚連動パズル学習ゲーム

HTML & CSS の基礎（自己紹介 LP 作成済み程度）を学んだ方向けの、**コードを書くことで世界が視覚的に書き換わる**ブラウザパズルゲームです。ビルド不要のピュア HTML / CSS / Vanilla JS で動作し、スマホ画面にも対応しています。

## 公開 URL（GitHub Pages）

- プレイ URL：https://tanobeyuya.github.io/codequest/

## 特徴

- **ダイアゴナルラン 10F→1F 脱出シナリオ & 紙芝居導入ムービー（v0.30）**
  - Undertale 風の黒背景・セピア調 16bit ドット絵紙芝居イラスト（`assets/story/`、読込失敗時は既存 SVG へ自動フォールバック）＋タイプライター文字送り＋エレベーター爆破シェイク演出＋Web Audio API チップチューン SE（`js/sound.js`、ヘッダー＆タイトルのミュート切替対応）でプロローグが流れる（クリック／Enter で送り、Escape／スキップ可）
  - 本館 10F「1週目からLPを作るなんて正気じゃない！会」でエレベーターを爆破された受講者が、自宅へ帰るために 10F から 1 階ずつ降りて脱出を目指す
  - **学習順を保つ層別ランダム方式**：10F〜8F（HTML 基礎）→ 7F〜5F（CSS 基礎＆レイアウト）→ 4F〜2F（CSS 重なり＆実務デバッグ）の各層プールから毎回ランダム抽選
  - **1F 出口ロビー**：待ち構える **Tech0 講師陣の最終実技チェック（3 問）** をコードで突破すると脱出成功（2 周目「Bootstrap 5 別館 10F→1F」解放）
- **初回限定チュートリアル**：初回プレイ時は本館 10F がチュートリアル固定（9F〜8F 基礎 2 問＋応用 3 問＋実務 3 問＋1F 講師陣実技）。タイトル画面から導入ムービー・チュートリアルの再視聴／再プレイも可能
- **各ステージ最大 3 通りのクリア実績＆仕組み解説（全 44 ステージ・131 実績）**
  - すべてのステージ・実技フェーズの 131 解法に「そもそも何のためのコードか＋なぜ解決できるのか」の 2 文解説と、クリア状況をユーモラスに一言で表したユニーク実績名（`「{実績名}」を達成！`）を設定
  - `hc-19-selector-typo`（セレクタ誤記）・`hc-20-br-wrap`（`<br>` 改行）・`hc-21-list-order`（`<ul>`/`<ol>`＋`<li>`）・`hc-22-div-group`（`<div>`/`<section>` グループ化）の超基礎 4 ステージを 10F〜8F プールに新設
  - `display: none` / `d-none` の丸無視ルートは、世界法則学習用の 3 問（チュートリアル・`hc-05`・`bs-01`）と専用ギミック系 4 問（`hc-01`・`hc-03`・`hc-04`・`bs-04`）およびボス戦を維持し、他の汎用バリア系 **12 ステージ**（`hc-06`・`hc-08`・`hc-09`・`hc-10`・`hc-13`・`hc-15`・`hc-16`・`hc-18`・`bs-05`・`bs-07`・`bs-09`・`bs-12`）から廃止して学習価値の高い別解（`translateX` / `translateY` / `overflow: clip` / `space-around` / `div#id` / `order` 等）へ刷新
  - 廊下系背景で自機が壁エリアへめり込まない床侵入制限（`walkableMinY = 82`）を導入し、看板表記をオフィス向けの「ホワイトボード」へ統一
  - クリア時は `STAGE CLEAR (XF)` で進行し、パズル実行ボタンも親しみやすい **`できた！`** 表記へ統一
  - 達成した実績は `localStorage` へ自動記録し、**実績画面**（コース別フィルタ・達成率・コードヒント・解説付き）からいつでも復習可能
- **ドット絵スプライト（必須全 16 種＋自機 4 方向×2 歩行アニメ＋オフィス統一 4 種刷新）& 主要ステージ背景 4 種**
  - `player` / `goal` / `rock` / `key` / `wall` / `door` / `doorOpen` / `car` / `sign` / `boss` / `bsBoss` / `hammer` / `scythe` / `shield` / `turret` / `brokenImg` の **必須全 16 種**に加え、自機 3 方向×2 歩行スプライト（`player-{down,up,right}-{1,2}.png`、左向きは `scaleX(-1)` 反転）を追加して 4 方向×2 フレーム歩行アニメーションを実装
  - `sign`（キャスター付きホワイトボード）・`wall`（金属セキュリティバリケード）・`goal`（非常口／階段サイン）・`key`（IC カードキー）の 4 種をオフィス世界観に合わせて刷新（`rock.png` は設問コード `src="rock.png"` との整合のため維持）
  - 本館廊下・谷・道路・1F 出口ロビーの **主要背景 4 種**を `800×440` 軽量 JPEG（`assets/bg/`）で配置（別館は紫オーバーレイで演出、ハシゴ専用ステージは既存 CSS の青空＋地面＋崖を維持）
- **世界法則（全ステージ共通）**
  - `opacity: 0` / `opacity-0`：透明になるだけ（存在・当たり判定は残る）
  - `display: none` / `d-none`：存在そのものが消滅（描画も当たり判定も消える）
- **難易度選択（自由手打ち廃止・選択式に統一）**
  - **Easy**：1 か所・4 択形式（即適用・回数無制限）
  - **Normal**：最大 2 か所・コード内ドロップダウン（「できた！」3 回まで無料・超過 HP-1）
  - **Hard**：2〜3 か所・コード内ドロップダウン（`hardOnly` スロットも解放、「できた！」3 回まで無料・超過 HP-1）
- **スマホ対応・ランキング**
  - バーチャル十字キー / タップ選択 / 320px 幅対応 / `localStorage` ローカルランキング（100 点満点・S/A/B/C 判定・コース表示）

## ファイル構成

```text
.
├── AGENTS.md           # AIエージェント向けレビュー必須ルール（QA＋セキュリティ）
├── .github/
│   ├── dependabot.yml  # GitHub Actions 週次更新 PR（無料 SCA）
│   └── workflows/      # CodeQL（SAST）・Security CI（構文/静的/Trivy/PRレビュー）
├── index.html          # エントリポイント（CSP・Referrer-Policy・アチーブメント画面）
├── css/
│   └── style.css       # 全画面・ステージ・アチーブメント・スマホレスポンシブスタイル
├── js/
│   ├── boot.js         # 外部ブートローダー（CSP準拠・キャッシュ対策）
│   ├── assets.js       # オブジェクト見た目定義（後から画像差し替え可能）
│   ├── sound.js        # Web Audio API チップチューン SE エンジン（全17種・ミュート保存）
│   ├── score.js        # スコア計算・ランキング保存リポジトリ
│   ├── achievements.js # 解法アチーブメント・周回解放・チュートリアル進行管理
│   ├── inspector.js    # パズル・ボス戦共通の右側インスペクタUI
│   └── main.js         # ゲーム進行・ランダム出題・当たり判定・演出・アチーブメント画面制御
├── assets/
│   ├── bg/             # 主要ステージ背景イラスト（4枚・800×440 JPEG）
│   ├── objects/        # ゲーム内 16bit 透過ドット絵スプライト（必須16種＋自機歩行6種・128×128 PNG）
│   └── story/          # 導入ムービー用セピア調ドット絵紙芝居イラスト（5枚・960×540 JPEG）
├── data/
│   ├── puzzles.js      # 初回チュートリアル＋1周目 HTML & CSS パズルプール（22問・各3解法）
│   ├── puzzles-bootstrap.js # 2周目 Bootstrap 5 パズルプール（12問・各3解法・CDN不要）
│   ├── boss.js         # 1F 講師陣最終実技プール（1周目 HTML/CSS 5種＋2周目 Bootstrap 4種・各3解法）
│   └── story.js        # ダイアゴナルラン 10F→1F 脱出シナリオ・紙芝居シーン・エンディングセリフ
└── docs/
    ├── ideas.md        # カリキュラム案・ギミックアイデア集
    ├── bug-log.md      # 過去不具合の原因と再発防止チェックリスト
    ├── asset-guide.md  # アセット棚卸し・制作用プロンプト集（画像/BGM/SE）
    └── study/          # 技術・言語別の学習用教材（HTML/CSS/JS/Security/CI）
```

## 学習用教材（`docs/study/`）

実装内容そのものを初学者が後から読み返せるよう、技術・言語別にまとめています。

- [教材インデックス（全体構成）](docs/study/00-index.md)
- [01. HTML 編](docs/study/01-html.md) / [02. CSS 編](docs/study/02-css.md) / [03. JavaScript 編](docs/study/03-javascript.md)
- [04. Web セキュリティ編](docs/study/04-security.md) / [05. GitHub・CI/CD・SCA/SAST 編](docs/study/05-github-ci-sca.md)

## ローカル実行方法

ビルド不要です。VS Code の **Live Preview** や `Live Server` 等で `index.html` を開くだけで動作します。

## スマホからの開発ループ

1. GitHub リポジトリ（`TanobeYuya/codequest`）をハブとして運用
2. PC オフ時は Antigravity の Remote Agents 等でリポジトリへ直接修正・PR 作成
3. `main` ブランチへマージすると **GitHub Pages** が自動更新され、スマホのブラウザから即プレイ確認可能

## セキュリティ体制（無料構成）

- **アプリ側対策**：CSP（`script-src 'self'`・`connect-src 'none'`）、外部スクリプト化（`js/boot.js`）、`applySafeCssDeclarations()` 許可リストサニタイザ、`localStorage` 読み戻し厳格検証、`contain: layout paint;`
- **自動チェック（GitHub 無料枠）**：
  - Secret Scanning / Push Protection
  - Dependabot Alerts / Security Updates / Actions 更新 PR（`.github/dependabot.yml`）
  - CodeQL SAST（`.github/workflows/codeql.yml`）
  - 構文チェック・危険 API 静的検査・Trivy SCA/Secret/Misconfig スキャン・PR Dependency Review（`.github/workflows/security-ci.yml`）
- **レビュー運用**：変更時は必ず独立したセキュリティ専門 Agent（`Security Auditor`）のレビューを実施（詳細は `AGENTS.md`）
