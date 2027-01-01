# CodeQuest（仮）— HTML & CSS 視覚連動パズル学習ゲーム

HTML & CSS の基礎（自己紹介 LP 作成済み程度）を学んだ方向けの、**コードを書くことで世界が視覚的に書き換わる**ブラウザパズルゲームです。ビルド不要のピュア HTML / CSS / Vanilla JS で動作し、スマホ画面にも対応しています。

## 公開 URL（GitHub Pages）

- プレイ URL：https://tanobeyuya.github.io/codequest/

## 特徴

- **全 10 階層（パズル 9 問＋ボス 1 戦）＆挑戦ごとにランダム出題**
  - **初回限定チュートリアル**：初めてプレイするときのみ **1F（1ステージ目）** がチュートリアル固定（2F〜9F ランダム 8 問＋10F ボス）。2回目以降はランダム 9 問＋ボス 1 戦（タイトル画面からチュートリアル再プレイも可）
  - **1周目：HTML & CSS 編**：全 18 問のパズルプールから毎回ランダム抽選＋専用ボス戦（5 フェーズプール：攻撃 4 種から 2 種＋トドメ 1 種）
  - **2周目：Bootstrap 5 編**：1周目をクリアすると解放。外部 CDN を使わず CSP 準拠で全 12 問の Bootstrap 5 パズルプール＋専用ボス戦に挑戦可能
- **各ステージ最大 3 解法＆アチーブメント機能**
  - すべてのステージ・ボスフェーズに最大 3 通りの解法を用意（全 40 ステージ・119 解法）
  - どの解法でクリアしたかを `localStorage` へ自動記録し、**アチーブメント画面**（コース別フィルタ・達成率・解法ヒント付き）から後から見返せる
- **世界法則（全ステージ共通）**
  - `opacity: 0` / `opacity-0`：透明になるだけ（存在・当たり判定は残る）
  - `display: none` / `d-none`：存在そのものが消滅（描画も当たり判定も消える）
- **難易度選択**
  - **Easy**：4 択形式（即時反映・回数無制限）
  - **Normal**：コード内ドロップダウン（反映 3 回まで無料・超過 HP-1）
  - **Hard**：ベースコード自由入力（反映 3 回まで無料・超過 HP-1）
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
│   ├── score.js        # スコア計算・ランキング保存リポジトリ
│   ├── achievements.js # 解法アチーブメント・周回解放・チュートリアル進行管理
│   ├── inspector.js    # パズル・ボス戦共通の右側インスペクタUI
│   └── main.js         # ゲーム進行・ランダム出題・当たり判定・演出・アチーブメント画面制御
├── data/
│   ├── puzzles.js      # 初回チュートリアル＋1周目 HTML & CSS パズルプール（18問・各3解法）
│   ├── puzzles-bootstrap.js # 2周目 Bootstrap 5 パズルプール（12問・各3解法・CDN不要）
│   └── boss.js         # 10F ボス戦プール（1周目 HTML/CSS 5種＋2周目 Bootstrap 4種・各3解法）
└── docs/
    ├── ideas.md        # カリキュラム案・ギミックアイデア集
    ├── bug-log.md      # 過去不具合の原因と再発防止チェックリスト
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
