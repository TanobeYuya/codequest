# 01. HTML 編（`index.html`）

## 何のために使う言語か
HTML（HyperText Markup Language）は、**ページの構造と意味（何がヘッダーで、どこがボタンで、どこが入力欄か）** をブラウザに伝える言語です。見た目（色・配置）は CSS、動き（クリック処理・ゲーム進行）は JavaScript に任せます。

---

## CodeQuest での実装箇所と解説

### 1. `<head>` のメタ情報（`index.html` 上部）
画面には表示されませんが、**スマホ表示・キャッシュ制御・セキュリティ**をここで宣言します。

```html
<!-- スマホ画面幅に合わせ、文字が極小にならないようにする -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

<!-- 古いファイルがキャッシュに残らないようにするヒント -->
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<meta http-equiv="Expires" content="0">

<!-- ブラウザに「何を読み込んでよいか／禁止するか」を伝える防御壁（詳細は 04-security.md） -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self';">

<!-- 外部サイトへ遷移した時に、元の URL を相手に送らない -->
<meta name="referrer" content="no-referrer">
```

### 2. 「1 HTML 複数画面」の SPA 風構成（`index.html` `<section>` 群）
CodeQuest はページ遷移せず、**`hidden` クラスを付け替えるだけ**で画面を切り替えています。

- `#screen-title`：タイトル＆コース・難易度選択
- `#screen-story`：ダイアゴナルラン 10F 紙芝居調導入ムービー画面（v0.26 Undertale 風ドット絵紙芝居 `assets/story/*.jpg`＋SVG フォールバック＋タイプライター＆SE 演出）
- `#screen-stage`：10F〜2F パズル画面（層別ランダム：基礎→応用→実務）
- `#screen-boss`：1F 出口ロビー・Tech0 講師陣 最終実技画面（既存ボス戦を演出統合）
- `#screen-achievements`：最大 3 解法のアチーブメント画面（コース別フィルタ付き）
- `#screen-result`：脱出リザルト・講師コメント・あだ名登録・解法ログ画面
- `#screen-ranking-only`：ランキング専用画面

**メリット**：画面が切り替わっても JavaScript の変数（HP・経過時間・スコア）が消えません。

### 3. アクセシビリティ属性（`role` / `aria-label` / `aria-live`）
視覚だけでなくスクリーンリーダー等にも意味を伝えるための標準属性です。

- `role="alert"`（`#runtime-alert`）：エラーが起きたときに即座に知らせる
- `role="status" aria-live="polite"`（`#stage-feedback`）：プレイヤーの操作結果を読み上げ通知する
- `aria-label="残りHP"`：記号（`●○`）だけでも意味が伝わるようにする

### 4. インライン `<script>` を置かない理由（`index.html` 末尾）
```html
<!-- NG: HTML の中に直接 JS を書く（インラインスクリプト） -->
<!-- <script>alert('hi')</script> -->

<!-- OK: 外部ファイルとして読み込む（CSP の script-src 'self' と両立） -->
<script src="js/boot.js" defer></script>
```
`defer` を付けると「HTML の骨組みを読み終わってから JS を実行する」ため、要素が見つからないエラーを防げます。

### 5. `maxlength` とフォーム属性
```html
<input id="input-nickname" class="text-input" type="text" maxlength="12" placeholder="例：ゆうしゃ" autocomplete="nickname">
```
HTML 側でも `maxlength="12"` を設定し、さらに JS 側（`js/score.js`）でも長さを再チェックしています（**クライアント入力と保存処理の二重チェック**）。

---

## よくある落とし穴
1. **閉じタグ忘れ**：`<div class="wall">` を閉じずに次の `<div class="gate">` を書くと、後ろの要素が壁の中に飲み込まれます（CodeQuest 3F のテーマそのもの）。
2. **`<button disabled="false">` の罠**：HTML の論理属性は「存在しているだけで無効」になるため、有効化するには属性自体を削除します（CodeQuest 5F / 16F 最終フェーズのテーマ）。
3. **画像タグの `src` とリンクの `href` の混同**：`<img>` は `src`、`<a>` は `href` です。
4. **`<!-- ... -->` コメントアウトと `<input type="password">`**：HTML コメント内の要素は描画も当たり判定も消えます（6F）。`type="password"` は画面上で伏せ字になるだけで、HTML ソースの `value` 自体は平文で残ります（7F：実務でもパスワードを HTML に直書きしない教訓）。
