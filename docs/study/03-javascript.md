# 03. JavaScript（Vanilla JS）編（`js/` & `data/`）

## 何のために使う言語か
JavaScript は、ブラウザ上で **ユーザー操作に反応し、ゲームの状態を計算し、HTML/CSS を動的に書き換える** ためのプログラミング言語です。CodeQuest はビルドツールやフレームワーク（React 等）を使わない **ピュアな JavaScript（Vanilla JS）** で作られています。

---

## ファイルごとの役割分担

| ファイル | 役割 |
| :--- | :--- |
| `js/boot.js` | CSP 準拠で CSS/JS を `?t=Date.now()` 付きで順番に読み込む起動係 |
| `js/assets.js` | オブジェクトの見た目定義（必須 16 種＋自機 4 方向×2 歩行スプライト 6 枚を `assets/objects/*.png` で管理、プリロード＆点滅ゼロ切替・仮 `■` 自動フォールバック） |
| `js/sound.js` | Web Audio API チップチューン SE エンジン（全 17 種・ミュート設定を `localStorage` 保存・無音フォールバック付き） |
| `js/score.js` | 100 点満点スコア計算・S/A/B/C 判定・`localStorage` 読み書き（サイズ/件数上限付き） |
| `js/achievements.js` | 各ステージ最大 3 通りの実績記録（ユニーク実績名 `achievement`・徹底解説 `desc`）・初回チュートリアル管理・2 周目解放 |
| `js/inspector.js` | パズル画面とボス戦画面で**使い回す**右側コードエディタUIコンポーネント（自由手打ち `<textarea>` 廃止・難易度別スロット制御） |
| `data/puzzles.js` | 初回チュートリアル＋1 周目 HTML & CSS パズルプール（22 問・各 3 解法：`hc-19〜22` 超基礎 4 問を含む） |
| `data/puzzles-bootstrap.js` | 2 周目 Bootstrap 5 パズルプール（12 問・各 3 解法・CDN 不要） |
| `data/boss.js` | 1F 講師陣最終実技プール（1 周目 HTML/CSS 5 種＋2 周目 Bootstrap 4 種・各 3 解法） |
| `data/story.js` | ダイアゴナルラン 10F→1F 脱出シナリオ・紙芝居シーン（`assets/story/*.jpg`＋SVG フォールバック）・エンディングセリフ |
| `js/main.js` | ゲーム進行・層別ランダム抽選・入力・移動ループ・当たり判定・演出・セキュリティ処理 |

---

## 重要な実装パターン（注釈付き）

### 1. IIFE（即時実行関数）と単一名前空間 `window.CodeQuest`
`js/boot.js` を除く全 JS ファイルの先頭はこの形になっています（`js/boot.js` は `window.CodeQuest` を使わない単純な `(function () { ... })()` 形式）。

```javascript
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  // この中で宣言した const / let / function は外へ漏れない
})(window);
```
**何のためか**：ファイルが増えても変数名が衝突しないようにするため（グローバル汚染の防止）。

### 2. データ駆動設計（ロジックと設問の分離）
`js/main.js` にステージの問題文をベタ書きせず、`data/puzzles.js` と `data/boss.js` に配列データとして切り出しています。ステージの追加・文言修正・難易度調整はデータファイルだけを触れば済みます。

### 3. `requestAnimationFrame` とデルタタイム（`dt`）
パズルの移動・車ループ（`js/main.js` の `puzzleTick`）は `setInterval` ではなく `requestAnimationFrame` を使っています。

```javascript
// 前フレームからの経過秒数（最大 0.05s に制限してタブ復帰時のワープを防ぐ）
const dt = Math.min(0.05, Math.max(0.001, (nowMs - puzzle.lastFrameMs) / 1000));
puzzle.px += vx * PLAYER_SPEED * dt;
```
**メリット**：60Hz の画面でも 120Hz の画面でも、1 秒あたりの移動距離が同じになります。

### 4. AABB 矩形同士の当たり判定（`rectsOverlap`）
2 つの長方形 `a` と `b` が重なっているかを判定する定番の 1 行です。

```javascript
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
```
X 軸と Y 軸を別々に判定してから移動確定することで、壁に斜めにぶつかっても引っかからず滑って動けます。

### 5. 安全な DOM 操作（`createElement` + `textContent`）
HTML 文字列を組み立てて `innerHTML` に突っ込むのではなく、要素を 1 つずつ作って `textContent` に文字列を入れます。

```javascript
const badge = document.createElement('span');
badge.className = 'ranking-badge rank-' + safeRankKey;
badge.textContent = safeRankKey.toUpperCase(); // HTMLタグとして解釈されないため安全
```

### 6. リポジトリパターンと `async / await`（`js/score.js`）
現在はブラウザ内の `localStorage` に保存していますが、あえて `async getTopScores()` / `async saveScore()` にしています。将来 Firebase Firestore などのサーバー保存へ差し替えるときも、呼び出し側（`js/main.js`）の書き換えが最小限で済みます。

### 7. 「編集中の値」と「実行済みの値」の 2 層管理 & 難易度別スロット制御
Normal / Hard モードでは「できた！（3）」ボタンを押すまでステージに適用されません。

- `puzzle.values`：ドロップダウンの**編集中**の値
- `puzzle.appliedValues`：ステージの見た目と当たり判定に**実際に適用中**の値

Easy モードは即時コピー、Normal / Hard は「できた！」ボタン押下時のみコピーする設計です。また v0.29 で自由手打ち `<textarea>` を廃止し、`js/inspector.js` の `buildCodeFromTemplate(tab, slotMap, difficulty)` で Normal（`part.hardOnly` は固定トークン `<span class="code-fixed-token">` 表示・最大 2 か所）と Hard（全スロット解放＋`part.hardOptions` マージ・2〜3 か所）を切り替えています。

### 8. 三角関数によるビーム狙撃（1F 出口ロビー・講師陣最終実技）
砲台中心とボス中心の差分 `(dx, dy)` から距離と角度を計算しています。

```javascript
const dx = (bRect.left + bRect.width / 2) - (tRect.left + tRect.width / 2);
const dy = (bRect.top + bRect.height / 2) - (tRect.top + tRect.height / 2);
const len = Math.max(80, Math.round(Math.hypot(dx, dy)));
const angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
```
`Math.hypot` で斜辺の長さ、`Math.atan2` で方向を算出するため、スマホで画面幅が変わっても砲台の口からボスのど真ん中にビームが当たります。

### 9. Web Audio API によるゼロ依存 SE 合成（`js/sound.js`）
外部音声ファイルを使わず、ブラウザ標準の `OscillatorNode` / `GainNode` / ホワイトノイズバッファで全 17 種のチップチューン効果音を合成しています。
- 初回ユーザー操作まで `AudioContext` を作らない（自動再生制限への対応）
- `osc.onended` で `disconnect()` を呼び、メモリリークを防ぐ
- 連続鳴り防止として `typeBlip` に 35ms のクールダウン（スロットリング）を実装
- ミュート設定の `localStorage` 読み戻しはサイズ上限（256 文字）と `parsed.muted === true` で厳格検証

### 10. 自機 4 方向×2 フレーム歩行スプライト切替（`js/assets.js`）
`puzzleTick()` から `(vx, vy)` に応じた向き（`down` / `up` / `right` / `left`）と 0.18 秒間隔のフレーム（`0` ↔ `1`）を求め、`poseKey` が変化した瞬間だけ `Assets.setPlayerPose()` を呼び出します。
- DOM を作り直さず既存 `<img class="game-obj-img">` の `src` のみ切り替えるため点滅しない
- 左向き（`left`）は `right` 画像に `.is-facing-left`（`transform: scaleX(-1)`）を付けて画像枚数を節約
- 初回ステージ起動時に `preloadPlayerSprites()` で 6 枚を 1 回だけ事前読込（`SAFE_IMG_URL_RE` 検証済み）

---

## よくある落とし穴
1. **DOM 読み込み前の操作**：`<script>` の順序やタイミングを誤ると `getElementById` が `null` になります（CodeQuest では `js/boot.js` と `on()` ヘルパーで防止）。
2. **`Number(null)` が `0` になる**：スコアのクリアタイム等で `null` や `''` が混ざると `0`（最速タイム）扱いになるため、`js/score.js` で明示的に除外しています。
3. **正規表現の「1 回置換」**：`str.replace(/<!--[\s\S]*?-->/g, '')` の落とし穴は [04-security.md](./04-security.md) で詳しく解説しています。
