# 02. CSS 編（`css/style.css`）

## 何のために使う言語か
CSS（Cascading Style Sheets）は、HTML の要素に対して **色・大きさ・配置・重なり順・アニメーション** を指定する言語です。

---

## CodeQuest での実装箇所と解説

### 1. `:root` カスタムプロパティ（CSS 変数）
ファイル冒頭でテーマカラーを一元管理しています。色味を変えたいときはここを直すだけで全体に反映されます。

```css
:root {
  --primary: #2563eb;
  --surface-code: #0b1120;
}
/* 使う側 */
.editor-code-box {
  background: var(--surface-code);
}
```

### 2. レイアウトの使い分け（Flexbox と Grid）
- **Flexbox（1 次元：横または縦一列）**：ヘッダーのチップ並び、ボス戦のアリーナ（`justify-content` で左右回避）、ボタン行。
- **CSS Grid（2 次元：行×列）**：難易度ボタン 3 列、スマホ十字キー（`dpad-grid`）、ステージ画面の「左ステージ × 右インスペクタ」2 カラム。

### 3. 仮想座標 `400 × 220` と `%` 配置（スマホ対応の要）
パズル画面（`.puzzle-stage-inner`）は `aspect-ratio: 400 / 220` で比率を保ち、オブジェクトの `left / top / width / height` をすべて **`%`** で指定しています。

- **メリット**：PC でも 320px 幅のスマホでも「谷の位置・橋の長さ・当たり判定の割合」がズレません。
- 文字サイズには `clamp(最小, 推奨, 最大)` を使い、画面幅に応じて滑らかに縮みます。

### 4. 重なり順（`z-index`）と `isolation: isolate;`
- `z-index` は原則 `position: static` 以外（`relative` / `absolute` / `fixed`）または Flex/Grid 子要素で効きます。
- ボス戦 Phase 2（`.boss-layer-scene`）では `isolation: isolate;` を付けて **新しいスタッキングコンテキスト** を作っています。これにより、大鎌に `z-index: -1` を指定しても、背景色より奥に消えて見えなくなるのを防げます。

### 5. `contain: layout paint;`（セキュリティ＆描画分離）
`.stage-viewport` に `contain: layout paint;` を設定しています。

- **何のためか**：子要素に `position: absolute` や極端なサイズが指定されても、**ステージ枠の外へ飛び出して UI 全体を覆い隠せないようにする多層防御**（UI Redressing 対策）です。

### 6. `@keyframes` と CSS 変数連動アニメーション（5F ボス戦）
ビーム（`.beam-shot`）は JS で計算した距離・角度を CSS 変数に渡して斜め狙撃しています。

```css
.beam-shot {
  position: absolute;
  left: 50%;
  bottom: 50%;
  transform-origin: center bottom;
  /* JS から渡した --beam-angle で角度を回転 */
  transform: translateX(-50%) rotate(var(--beam-angle, 0deg));
  height: 0;
  transition: height 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.12s ease;
}
.beam-shot.is-firing {
  /* JS から渡した --beam-len まで一気に伸びる */
  height: var(--beam-len, 150px);
  opacity: 1;
}
```
また、着弾リング（`.boss-impact-fx`）は `width`/`height` ではなく `transform: scale()` でアニメーションさせているため、滑らかで上端見切れも起きません。

---

## よくある落とし穴
1. **存在しないプロパティ**：`font-color: red;` のような書き方はエラーにならず **無言で無視** されます（文字色は `color`、背景色は `background-color`）。
2. **`opacity: 0` と `display: none` の違い**：
   - `opacity: 0`：透明になるだけで、場所も当たり判定も残る。
   - `display: none`：レイアウトからも存在が完全に消える。
3. **単位忘れ**：`font-size: 220;` のように `0` 以外の数値に `px` を忘れると無視されます。
4. **CSS の「後勝ち」**：同じセレクタで同じプロパティを 2 回書いた場合、原則として**後に書いた宣言**が優先されます。
