# 04. Web セキュリティ編

## 何のために学ぶか
CodeQuest は **GitHub Pages 上で公開され、ユーザーが自由に HTML/CSS やあだ名を入力できる** アプリです。たとえサーバーを持たない静的サイトでも、入力の扱いを誤ると情報漏洩・画面乗っ取り・将来の機能拡張時の XSS につながります。

---

## CodeQuest で実装している 5 つの防御層

### 1. XSS（クロスサイトスクリプティング）対策
**脅威**：入力された `<script>` や `<img onerror=...>` がブラウザに HTML として解釈され、悪意ある JavaScript が実行される。

**CodeQuest の対策**：
- ユーザー入力の描画はすべて **`textContent`** を使用（`innerHTML` は空クリア `= ''` のみ）。
- `eval()`、`new Function()`、`document.write()`、`insertAdjacentHTML()`、`outerHTML =` を全面禁止（CI で自動検査）。

### 2. CSS インジェクション対策（`applySafeCssDeclarations`）
**脅威**：Hard モードの自由入力 CSS をそのまま `el.style.cssText += ...` へ渡すと、次の 2 つが起きうる。
1. **外部通信（情報送信）**：`background-image: url(https://evil.example/log)` 等でブラウザが外部へ勝手に通信し、IP や閲覧履歴が漏れる。
2. **UI Redressing（画面乗っ取り）**：`position: fixed; inset: 0; z-index: 99999;` でゲーム全体を偽 UI で覆い隠す。

**CodeQuest の対策（`js/main.js`）**：
- **許可リスト（Allowlist）方式**（`SAFE_CSS_PROPS`）：学習上必要なプロパティ以外はすべて無視。
- **危険値ブロック**（`UNSAFE_CSS_VALUE_RE`）：`\`（エスケープ回避）、`url(`、`image-set(`、`cross-fade(`、`element(`、`expression(`、`src(`、`paint(`、`@import`、`javascript:`、`vbscript:` を拒否。
- **`position` 制限**：`static` / `relative` / `absolute` のみ許可（`fixed` / `sticky` 拒否）。
- **`setProperty(prop, val)`** で 1 件ずつ安全に適用し、`!important` も除去。
- **多層防御**：CSS 側（`.stage-viewport`）でも `contain: layout paint;` をかけて枠外脱出を封鎖。

### 3. CSP（Content Security Policy）と Referrer-Policy（`index.html`）
万が一アプリのコードにバグがあっても、**ブラウザ自身に「怪しい実行・通信を止めてもらう」第 2 の防御壁** です。

| ディレクティブ | 設定値 | 意味 |
| :--- | :--- | :--- |
| `default-src` | `'self'` | 原則、同一オリジン（このサイト自身）のみ許可 |
| `script-src` | `'self'` | インライン `<script>`・外部 JS を禁止（`js/boot.js` 外出しの理由） |
| `style-src` | `'self' 'unsafe-inline'` | CSS ファイル＋`style` 属性等の互換用（`setProperty()` 等の CSSOM 操作は CSP 仕様上原則対象外） |
| `img-src` | `'self' data:` | 同一オリジン画像と data URI のみ許可 |
| `connect-src` | `'none'` | 外部への `fetch` / `XMLHttpRequest` / `WebSocket` 通信を全面禁止 |
| `object-src` | `'none'` | 古いプラグイン埋め込みを禁止 |
| `base-uri` / `form-action` | `'self'` | `<base>` 改ざんやフォーム送信先のすり替えを防止 |

> ※ GitHub Pages はカスタム HTTP レスポンスヘッダを設定できないため `<meta>` タグで CSP を宣言しています。ただし `<meta>` 経由の CSP では `frame-ancestors`（クリックジャッキング対策）はブラウザ仕様上無視される点に注意してください。

### 4. `localStorage`・入力値検証とプロトタイプ汚染対策
- **`localStorage` は信頼できない入力**：利用者がブラウザの DevTools から自由に書き換えられるため、`js/score.js` の `getTopScores()` で型・長さ（1〜12）・数値範囲（スコア 0〜100、タイム 0〜99999）・許可ランク（`S/A/B/C`）を検証。
- **`localStorage` のサイズ・走査上限（v0.22 統一）**：`js/score.js`（`raw.length > 20000` / 最大 100 件走査）および `js/achievements.js`（`raw.length > 50000`）で巨大データ保存時の自己 DoS を軽減。
- **セミコロン抜け厳格判定（v0.22）**：`applySafeCssDeclarations()` / `extractLastCssValue()` / `resolveSpecificityCss()` のすべてで、改行や空白越しに次の `prop:` が混入した壊れた宣言を無効扱いとし、見た目と判定のズレを根絶。
- **詳細度解決＆透過強制（v0.22）**：`resolveSpecificityCss()` で擬似クラス・属性セレクタ・結合子・`UNSAFE_CSS_VALUE_RE` を拒否し、描画時は `applySafeCssDeclarations()` を必ず経由。`hc-15-pointer-glass` の透過時も子要素へ `pointer-events: none` を強制。
- **クラスインジェクション防止**：描画側（`js/main.js` `renderRankingList`）でもランクを再度許可リストチェックしてから `rank-s` 等のクラス名に連結。
- **`Object.create(null)`**：`parseHtmlTag()` の `attrs` は通常 `{}` ではなくプロトタイプを持たないオブジェクトにして、`__proto__` / `constructor` との衝突を防止。
- **文字数上限**：Hard モードの `<textarea>` に `maxLength = 2000` を設定し、極端な長文貼付によるタブ固まり（クライアント DoS）を軽減。

### 5. CodeQL の実例：`js/incomplete-multi-character-sanitization`
初回 CodeQL スキャンで実際に **5 件（severity: high）** 検出された実例です。

**なぜ 1 回だけの `.replace()` が危険とされるのか？**
例えば `<<!--x-->!--y-->` という細工文字列に対して、1 回だけ置換すると：
```javascript
// NG: 1パス置換
'<<!--x-->!--y-->'.replace(/<!--[\s\S]*?-->/g, '');
// → 中央の <!--x--> が消えた結果、残った < と !--y--> が結合して
//   新しい "<!--y-->" が再構成されてしまう！
```

**修正（`js/main.js` の `stripHtmlComments` 等）**：
```javascript
function stripHtmlComments(code) {
  let current = String(code || '');
  let previous;
  do {
    previous = current;
    current = current.replace(/<!--[\s\S]*?-->/g, '');
  } while (current !== previous); // 1パス目: '<!--y-->' → 2パス目: '' で収束
  return current;
}
```
同じく `stripCssComments()`（例：`//*x*/*a*/` → `/*a*/` → `''`）と `stripHtmlTags()`（最後に孤立した `<` `>` も除去）へ統一し、**CodeQL アラートを 0 件** にしています。

> ※ 単独の不完全な `<!--` / `<!-->` や `*/` は残り得るため、HTML の描画は必ず `textContent` のみで行う設計を崩さないことが前提です。また、将来 `maxLength` を撤廃して長大な入力を扱う場合は、正規表現の O(N²) 負荷（ReDoS）を避けるため `indexOf` ベースの単一パス走査への置き換えを検討します。

---

## よくある落とし穴
1. **「フロントエンドだけだから安全」という思い込み**：CSP やサニタイザが無いと、外部コピペ経由の情報送信や画面偽装は静的サイトでも起きます。
2. **「1 箇所直したから安心」**：将来 Firebase 等でオンラインランキング化する場合は、**サーバー側（Firestore Security Rules）での型・範囲・認証チェックが必須**です（クライアント側の計算は改ざん可能）。
3. **ブラックリスト（拒否）よりホワイトリスト（許可）**：危険なものを全部並べるのは漏れやすいため、「許可するものだけ通す」設計が基本です。
