# CodeQuest（仮）技術・言語別 学習教材インデックス

このフォルダ（`docs/study/`）は、**CodeQuest（仮）の実装そのものを教材として**「何を・どんな言語で・何のために・どのように書いているのか」を後から読み返せるように整理したリファレンスです。

## 全体アーキテクチャ

```mermaid
flowchart TD
    User["プレイヤー（PC / スマホブラウザ）"] --> HTML["index.html (HTML5 / CSP / Referrer-Policy)"]
    HTML --> Boot["js/boot.js (外部ブートローダー)"]
    Boot --> CSS["css/style.css (CSS3 / レイアウト / アニメーション)"]
    Boot --> Assets["js/assets.js (見た目定義)"]
    Assets --> ObjImg["assets/objects/*.png (透過ドット絵22枚：必須16＋自機歩行6)"]
    CSS --> BgImg["assets/bg/*.jpg (ステージ背景4種)"]
    Boot --> Sound["js/sound.js (Web Audio SEエンジン)"]
    Boot --> Score["js/score.js (スコア計算 / ランキング)"]
    Boot --> Puzzles["data/puzzles.js (チュートリアル＋1周目22問)"]
    Boot --> PuzzlesBS["data/puzzles-bootstrap.js (2周目BS5 12問)"]
    Boot --> Boss["data/boss.js (1F講師陣実技: 1周目5種＋2周目4種)"]
    Boot --> Story["data/story.js (Tech0 10F→1F脱出シナリオ)"]
    Story --> StoryImg["assets/story/*.jpg (紙芝居ドット絵5枚)"]
    Boot --> Ach["js/achievements.js (最大3解法アチーブメント)"]
    Boot --> Inspector["js/inspector.js (共通エディタUI)"]
    Boot --> Main["js/main.js (進行 / ランダム抽選 / 当たり判定 / サニタイザ)"]

    GH["GitHub (TanobeYuya/codequest)"] --> Pages["GitHub Pages (公開ホスティング)"]
    GH --> CodeQL["CodeQL (無料 SAST)"]
    GH --> SecCI["Security CI (Node.js構文 / 静的検査 / Trivy SCA)"]
    GH --> Dep["Dependabot (無料 SCA / 自動更新PR)"]
```

## 教材一覧（読むおすすめ順）

| # | ファイル | 対象技術・言語 | 学べること |
| :-: | :--- | :--- | :--- |
| 1 | [01-html.md](./01-html.md) | **HTML5** | 画面構成、セマンティックタグ、アクセシビリティ、`<meta>`（CSP・キャッシュ・Referrer）、外部スクリプト化の理由 |
| 2 | [02-css.md](./02-css.md) | **CSS3** | カスタムプロパティ、Flexbox / Grid、仮想座標 `%` 配置、`z-index` と `isolation`、`contain`、`@keyframes` 演出 |
| 3 | [03-javascript.md](./03-javascript.md) | **JavaScript (Vanilla JS)** | IIFE と名前空間、`textContent` DOM 生成、`requestAnimationFrame` ゲームループ、AABB 当たり判定、データ駆動設計、`async` リポジトリパターン |
| 4 | [04-security.md](./04-security.md) | **Web セキュリティ** | XSS 防御、CSS インジェクションと許可リスト、CSP の読み方、`localStorage` 検証、CodeQL 実例（`do...while` 除去ループ） |
| 5 | [05-github-ci-sca.md](./05-github-ci-sca.md) | **GitHub / YAML / Shell / Node.js** | GitHub Pages、GitHub Actions YAML、SAST（CodeQL）と SCA（Dependabot / Trivy / Dependency Review）、40 桁 SHA ピン留め |

## 迷ったときの「どこを見ればいい？」早見表

- **画面の骨組みやセキュリティ宣言を見たい** → `index.html` → [01-html.md](./01-html.md)
- **スマホ幅対応・色・アニメーションを変えたい** → `css/style.css` → [02-css.md](./02-css.md)
- **ステージや問題を追加・編集したい** → `data/puzzles.js` / `data/boss.js` → [03-javascript.md](./03-javascript.md)
- **ゲームの動き・当たり判定・キャラ挙動を追いたい** → `js/main.js` → [03-javascript.md](./03-javascript.md)
- **外部攻撃や誤入力をどう防いでいるか知りたい** → `js/main.js` / `js/score.js` / `index.html` → [04-security.md](./04-security.md)
- **自動チェック・GitHub 公開の仕組みを知りたい** → `.github/` → [05-github-ci-sca.md](./05-github-ci-sca.md)
