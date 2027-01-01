# CodeQuest（仮）リポジトリ運用ルール（AI エージェント共通）

このリポジトリに対してローカルまたはクラウド（Remote Agents / スマホ）から変更を行う AI エージェントは、以下のルールを必ず遵守すること。

## 必須レビュー体制（完了報告・PR 作成前に必ず実施）

コード・UI・入力処理・DOM/CSS 反映・`localStorage`・CSP・CI/ワークフロー・依存パッケージのいずれかを変更した場合は、ユーザーへ完了報告または PR 作成を行う前に、**独立したサブエージェントによる以下 2 系統のレビューを必ず通すこと**。

1. **QA & コードレビュー Agent（`Game QA & Code Reviewer`）**
   - 観点：外観（スマホ 320px 幅含む）・動作・体験・コードエラー。
2. **セキュリティ専門 Agent（`Security Auditor`）**
   - 観点：XSS / HTML インジェクション、CSS インジェクション・外部通信、`CSP` / セキュリティヘッダ、`localStorage`・外部入力検証、DOM Clobbering / Prototype Pollution、シークレット混入、GitHub Actions 権限最小化、サプライチェーン安全性。
   - **Critical / High 指摘が 0 件になるまで修正・再監査を完了させてから完了報告または PR を作成すること。**

## CodeQuest 固有のセキュリティ原則

- **DOM 生成**：ユーザー入力・データ由来の文字列は必ず `textContent` / `createTextNode` を使い、非空文字列の `innerHTML`、`insertAdjacentHTML`、`outerHTML`、`document.write`、`eval`、`new Function` を禁止する。
- **ユーザー入力 CSS 反映**：生の `el.style.cssText += ...` へのユーザー入力流し込みを禁止する。必ず `js/main.js` の許可リストサニタイザ `applySafeCssDeclarations()` を経由し、`url()` / `image-set()` / `position: fixed` / `\` 等を拒否すること。
- **CSP 維持**：`index.html` の `Content-Security-Policy` メタタグを削除・不用意に緩和しない。インライン `<script>` は追加せず `js/` 配下の外部ファイルへ置くこと。
- **入力・保存データ検証**：`localStorage` 読み戻しや自由入力値は必ず型・長さ・範囲・許可リストで検証すること。
- **CI / ワークフロー**：GitHub Actions の `permissions` はジョブ単位で最小権限に設定し、秘密情報（トークン・メール・ローカルパス等）をコミットしない。
- **並行開発時の競合防止**：リモートへプッシュする直前に必ず `main` の最新 HEAD コミットを確認し、別セッションや PR が先にマージされていた場合は上書きせず統合（または PR 経由）すること。
