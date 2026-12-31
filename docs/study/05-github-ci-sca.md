# 05. GitHub・CI/CD・SCA / SAST 編（YAML / Shell / Node.js）

## 何のために使う仕組みか
コードを書いて終わりではなく、**変更のたびに自動で構文チェック・セキュリティ検査・公開デプロイを回す仕組み** です。CodeQuest はすべて **GitHub の無料枠** だけで構築しています。

---

## 使用している言語・ファイル一覧

| ファイル | 言語 / 形式 | 目的 |
| :--- | :--- | :--- |
| `.github/dependabot.yml` | YAML | **SCA**：GitHub Actions の古い依存・脆弱性を週次自動チェックし更新 PR を作成 |
| `.github/workflows/codeql.yml` | YAML | **SAST**：CodeQL で JS コードのデータフロー脆弱性を自動検出 |
| `.github/workflows/security-ci.yml` | YAML + Bash + Node.js | 構文検査・危険 API/CSP 検査・**Trivy SCA/Secret/Misconfig**・PR 依存レビュー |
| `AGENTS.md` | Markdown | AI エージェント向けのレビュー必須ルール（QA ＋ `Security Auditor`） |

---

## SAST と SCA の違い（超重要）

| 用語 | 正式名称 | 何を調べるか | CodeQuest でのツール |
| :--- | :--- | :--- | :--- |
| **SAST** | Static Application Security Testing（静的解析） | **自分たちが書いたコード** の脆弱性（サニタイズ漏れ、危険 API 等） | **CodeQL**、Node.js 静的検査 |
| **SCA** | Software Composition Analysis（依存関係解析） | **借りている外部部品・ライブラリ・Action** の既知脆弱性・ライセンス | **Dependabot**、**Trivy**、**Dependency Review** |
| **Secret Scanning** | シークレット検出 | API キー・トークン等の誤コミット検知 | **GitHub Secret Scanning / Push Protection**（リポジトリ設定） |

---

## 実践したサプライチェーン＆CI セキュリティ技法

### 1. 40 桁フルコミット SHA ピン留め（最重要）
```yaml
# NG: タグ名は後から別の悪意あるコミットへ差し替えられるリスクがある
# uses: aquasecurity/trivy-action@0.28.0

# OK: 40桁のフルコミットSHAで固定し、末尾コメントに読めるタグ名をメモする
uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
```
**実例**：`aquasecurity/trivy-action@0.28.0` は 2026 年 3 月のサプライチェーン攻撃で侵害された旧タグ群に含まれていました。CodeQuest では再監査でこの問題を**実行前に発見**し、侵害後のクリーン版 `v0.36.0`（SHA 固定）へ差し替えました。

### 2. 最小権限（`permissions`）と `persist-credentials: false`
```yaml
permissions:
  contents: read          # デフォルトは読み取り専用にする

jobs:
  analyze:
    permissions:
      actions: read
      contents: read
      security-events: write  # 必要なジョブだけ結果書き込みを許可
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false  # 認証トークンをランナー内に残さない
```

### 3. 今回ハマって学んだ 2 つの正規表現トラブル（実録）
1. **GNU `grep -E` の否定先読み非対応**：
   - `grep -nE '<script(?![^>]*\bsrc=)[^>]*>'` は GNU `grep -E`（POSIX ERE）ではエラー終了（終了コード `2`）になり、`if` 条件の中だと**サイレント素通り**してしまいます。
   - **解決**：`security-ci.yml` では既に導入済みの **Node.js 22** を使って精密検査するように変更しました。
2. **正規表現の `\s*` バックトラックとクォート途切れ**：
   - `innerHTML\s*=\s*(?!''|...)` は `\s*` が戻って空白の前で判定するため `innerHTML = ''` を誤検知します → `\s*` を `(?!\s*...)` の**中に入れる**のが正解。
   - `content="default-src 'self'"` を `[^"']+` で抜くと `'self'` のシングルクォート `'` で途切れます → `(?:"([^"]+)"|'([^']+)')` で外側のクォート種別をペアで一致させるのが正解。

### 4. `if: ${{ !cancelled() && hashFiles('trivy-results.sarif') != '' }}`
`if: always()` だと Trivy が失敗して SARIF ファイルが作られなかったときもアップロードステップが走り、本当のエラーが隠れてしまいます。`hashFiles(...) != ''` を付けて「ファイルが存在するときだけアップロード」しています。

---

## スマホ × GitHub での開発ループ
1. 修正は GitHub リポジトリ `TanobeYuya/codequest` を正（Single Source of Truth）として管理。
2. `push` / `pull_request` のたびに **CodeQL・Security CI・Trivy・GitHub Pages** が自動実行される。
3. `main` ブランチへ反映された最新版は **https://tanobeyuya.github.io/codequest/** でスマホから即プレイ確認できる。
4. AI エージェントへ修正を依頼しても、`AGENTS.md` により **QA レビュー＋セキュリティ専門 Agent レビュー** が自動で要求される。
