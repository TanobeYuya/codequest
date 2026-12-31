# CodeQuest（仮）— HTML & CSS 視覚連動パズル学習ゲーム

HTML & CSS の基礎（自己紹介 LP 作成済み程度）を学んだ方向けの、**コードを書くことで世界が視覚的に書き換わる**ブラウザパズルゲームです。ビルド不要のピュア HTML / CSS / Vanilla JS で動作し、スマホ画面にも対応しています。

## 公開 URL（GitHub Pages）

- プレイ URL：https://tanobeyuya.github.io/codequest/

## 特徴

- **全 16 階層の段階的カリキュラム（15 パズル＋最終ボス 5 フェーズ＝計 20 問）**
  - **Chapter 1（1F〜4F・基礎）**：`img src` 岩→鍵／空白橋→`font-size`／閉じタグ忘れ／存在しないプロパティ
  - **Chapter 2（5F〜8F・HTML属性＆基本法則）**：`button disabled`／`display: none` vs `visibility: hidden` vs `opacity: 0`・コメントアウト／`input type="password"` 可視化／`flex` + `gap`・`space-between`
  - **Chapter 3（9F〜12F・レイアウト・変形・透過）**：`overflow: hidden` 洪水封鎖／`white-space: nowrap` 折り返し橋／`transform: rotate(90deg)` ハシゴ／`pointer-events: none` 透明膜
  - **Chapter 4（13F〜15F・実務デバッグ）**：CSS 詳細度（`#id` vs `.class`）／`box-sizing: border-box` カラム落ち／複合バグ（`position: static`＋セミコロン抜け）
  - **FINAL（16F・最終ボス戦 5 フェーズ）**：ハンマー・大鎌・レーザー（`overflow` / 鏡反射）・呪膜（`pointer-events` / `z-index`）・反撃ビーム
- **チャプター別ステージ選択＆クリア進捗保存**（`localStorage`）
- **世界法則（全ステージ共通）**
  - `opacity: 0`：透明になるだけ（存在・当たり判定は残る）
  - `display: none`：存在そのものが消滅（描画も当たり判定も消える）
- **難易度選択**
  - **Easy**：4 択形式（即時反映・回数無制限）
  - **Normal**：コード内ドロップダウン（反映 3 回まで無料・超過 HP-1）
  - **Hard**：ベースコード自由入力（反映 3 回まで無料・超過 HP-1）
- **スマホ対応・ランキング**
  - バーチャル十字キー / タップ選択 / `localStorage` ローカルランキング（100 点満点・S/A/B/C 判定）

## ファイル構成

```text
.
├── AGENTS.md           # AIエージェント向けレビュー必須ルール（QA＋セキュリティ）
├── .github/
│   ├── dependabot.yml  # GitHub Actions 週次更新 PR（無料 SCA）
│   └── workflows/      # CodeQL（SAST）・Security CI（構文/静的/Trivy/PRレビュー）
├── index.html          # エントリポイント（CSP・Referrer-Policy 設定済み）
├── css/
│   └── style.css       # 全画面・ステージ・スマホレスポンシブスタイル
├── js/
│   ├── boot.js         # 外部ブートローダー（CSP準拠・キャッシュ対策）
│   ├── assets.js       # オブジェクト見た目定義（後から画像差し替え可能）
│   ├── score.js        # スコア計算・ランキング保存リポジトリ
│   ├── inspector.js    # パズル・ボス戦共通の右側インスペクタUI
│   └── main.js         # ゲーム進行・移動・当たり判定・演出制御
├── data/
│   ├── puzzles.js      # 1F〜4F 基礎パズル定義データ
│   ├── puzzles-extra.js # 5F〜15F 応用・実務パズル定義データ
│   └── boss.js         # 16F 最終ボス戦 5 フェーズ定義データ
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
