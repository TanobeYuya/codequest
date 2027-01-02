# CodeQuest（仮） アセット棚卸し & 制作用プロンプト集（v0.28 進捗反映）

> **目的**：現在 `■`（仮オブジェクト）や SVG プレースホルダー・無音になっている **アイコン・オブジェクト・背景・紙芝居イラスト・BGM・SE** を、後から一気に差し替えられるように整理したドキュメント兼プロンプト集です。
>
> **世界観**：Undertale 風のレトロ・ドット絵感 × **「ダイアゴナルラン 10F からの脱出（1F 出口ロビー：Tech0 講師陣の最終実技）」**

---

## 1. 制作ツールの評価と「もっと良い方法」の提案

| 種別 | ユーザー想定ツール | 評価・弱点 | もっと良い方法（おすすめ順） |
| :--- | :--- | :--- | :--- |
| **オブジェクト / スプライト** | Copilot / Dreamina | ◯ 手軽で高品質<br>△ **背景透過（PNG アルファ）が出しにくい**<br>△ 1 枚ずつ作ると画風・頭身・縁取りがバラつきやすい | **① 内蔵 `image-generator`（Nano Banana）でリファレンス画像指定の統一量産**（1 枚目を基準に画風を固定できる）<br>**② スプライトシート一括生成 → 透過・切り出し**（1 枚に 4〜8 種まとめると画風が揃う）<br>**③ ドット絵特化ツール**（PixelLab / Retro Diffusion / Aseprite）<br>**④ UI 系は軽量 SVG**（数 KB でボケず CSP 相性◎） |
| **背景 / 紙芝居（5 枚）** | Dreamina / Copilot | **◎ 非常に相性良し！**<br>透過が不要で、構図・光の表現が得意 | **Dreamina / Copilot / Nano Banana** のどれでも OK。先に「共通スタイル」を固定して 5 枚連続生成すると統一感が出る |
| **BGM（5 曲＋ジングル 2）** | **Suno** | **◎ 最適！**<br>`Instrumental: ON` で高品質なゲーム BGM が数分で完成 | **Suno** で生成し、**Audacity（無料）** 等でイントロ／ループ切れ目をトリム → **OGG（または軽量 MP3）** 書き出し。<br>※ Public 公開・配布／商用利用時は **Suno の有料プラン権利条件** を必ず確認すること |
| **SE（効果音 16 種）** | Suno | **△ 不向き**<br>楽曲向けのため「0.1〜0.4 秒のキレ良い単発音」「無音余白ゼロ」が作りにくい | **① Web Audio API（コード内蔵チップチューン SE）：最推奨！** 無料・ファイル 0KB・読込ゼロ・CSP 準拠・レトロ感抜群<br>**② jsfxr / sfxr（無料ブラウザツール）**：1 クリックでドット絵系 SE（選択・爆発・コイン・ジャンプ等）を WAV 出力<br>**③ ElevenLabs SFX / 効果音ラボ**：リアルな爆発音・扉開閉音・紙めくり音が必要なときだけピンポイント利用 |

> [!TIP]
> **背景透過のコツ（Copilot / Dreamina 使用時）**
> プロンプト末尾に `isolated on solid flat magenta #FF00FF background, no shadow on background`（または純白 `#FFFFFF`）を入れ、生成後に remove.bg / Canva / Photopea（無料ブラウザ編集） / GIMP の「色を選択して削除」で透過 PNG にすると綺麗に抜けます。

---

## 2. ファイル配置・推奨仕様・組み込み手順

### 推奨ディレクトリ構成（`html-css-game/` 配下）

```text
assets/
├── icons/          # favicon.svg, ogp.png, ui-*.svg
├── objects/        # player.png, key.png, rock.png ... (128x128 透過 PNG / WebP)
├── bg/             # bg-hallway.webp, bg-valley.webp ... (800x440 横長 400:220 比率)
├── story/          # door.webp, building.webp, lecturers.webp, explosion.webp, stairs.webp (1280x720 16:9)
└── audio/
    ├── bgm/        # title.mp3, intro.mp3, main-puzzle.mp3, bootstrap.mp3, final-exam.mp3
    └── se/         # ※ Web Audio API 内蔵なら空で OK（外部ファイル化する場合のみ配置）
```

### 組み込み時の注意点（CodeQuest 固有）
1. **オブジェクト差し替え**：`js/assets.js` の各エントリにある `imgUrl: null` を `imgUrl: 'assets/objects/player.png'` に書き換えるだけで全ステージへ自動反映されます（`alt` も定義済み）。
2. **CSP（Content Security Policy）の確認**：
   - 画像（`assets/...`）：現行の `img-src 'self' data:` でそのまま読み込み可能（外部 URL は不可）。
   - 音声（`assets/audio/...`）：`index.html` の `default-src 'self'` が適用されるため、同一オリジンのローカルファイルなら OK です。必要に応じて `media-src 'self';` を明示すると分かりやすくなります。
3. **スマホ通信量・軽量化**：背景・紙芝居は PNG より **WebP（品質 80 前後）** 推奨。1 枚 50〜120KB 程度に抑えると GitHub Pages でも爆速で開きます。

---

## 3. 画風統一用の共通スタイルプロンプト

すべてのプロンプトの末尾に **A または B のどちらか 1 つ** をコピペして固定すると、ツールを変えても統一感が出ます。

### 推奨スタイル A：16bit レトロ・ドット絵風（Undertale 紙芝居と相性抜群）
- **英語**：`16-bit retro pixel art style, crisp dark outline, clean readable silhouette, indie RPG game sprite aesthetic, warm vibrant palette, no text, no watermark`
- **日本語**：`16ビット風レトロドット絵、くっきりした濃い輪郭線、視認性の高いシルエット、インディーRPG風ゲームスプライト、文字なし、透かしなし`

### 推奨スタイル B：ポップ＆フラット・テックイラスト風（モダン学習アプリ感）
- **英語**：`clean flat vector game art style, bold rounded outlines, friendly modern indie puzzle game aesthetic, vibrant pastel colors, no text, no watermark`
- **日本語**：`クリーンなフラットベクター調ゲームアート、太めで丸い輪郭線、親しみやすいパズルゲーム風、明るいパステルカラー、文字なし、透かしなし`

> **オブジェクト透過用サフィックス（オブジェクト専用）**
> `single centered game object, isolated on solid flat #FFFFFF white background, no drop shadow on background, generous padding`

---

## 4. 全アセット棚卸し & 制作用プロンプト集

### A. アイコン・メタ画像（4 種）

| ファイル名 | 用途 | 推奨サイズ / 形式 | 推奨ツール |
| :--- | :--- | :--- | :--- |
| `favicon.svg` | ブラウザタブアイコン | `64×64` SVG | 手書き / SVG 作成（`</>`＋鍵モチーフ） |
| `ogp.png` | SNS シェア画像 | `1200×630` PNG/WebP | Dreamina / Copilot＋Canva でロゴ重ね |
| `ui-hp-heart.svg` | 残り HP 表示（`●`/`○` 代替） | `32×32` SVG | 軽量 SVG |
| `ui-trophy.svg` | アチーブメント画面アイコン | `32×32` SVG | 軽量 SVG |

- **OGP プロンプト**：
  `16-bit retro pixel art banner, a modern tall office building at night lit up on the 10th floor labeled with glowing code brackets "</>" and "{ }", dramatic amber moonlight, adventurous indie game key art composition leaving open space at center for title logo, no text, no watermark, 16:9`
  （夜のオフィスビル 10F に光る `</>` と `{ }`、中央にロゴを置く余白がある 16:9 キーアート）

---

### B. ゲームオブジェクト（`js/assets.js` 全 41 キー棚卸し）

- 現行使用中：**38 種**（★必須 16 種 / ○準必須 12 種 / △CSS 描画維持で OK 10 種）
- 旧クイズバトル名残の未使用：**3 種（制作不要）** — `monsterTag`（トジワスレン）、`monsterCssMiss`（フォントカラーン）、`monsterBootstrap`（ブートスラッパー）

#### ★ 必須オブジェクト（16 種：まずはここを作ると劇的に変わる）

| `assets.js` キー | 名前 | 英語プロンプト（末尾に共通スタイル＋透過用サフィックスを付与） |
| :--- | :--- | :--- |
| `player` | 自機（Tech0 受講者） | `cute determined young programming student character wearing a hoodie and backpack holding a glowing laptop, front-facing chibi game sprite` |
| `goal` | ゴール旗 | `green and gold checkered exit goal flag standing upright on a small pedestal, glowing sparkle` |
| `rock` | 岩 | `chunky gray stone boulder blocking a path, top-down 3/4 view` |
| `key` | 鍵 | `shiny golden antique dungeon key with subtle glint, horizontal diagonal angle` |
| `wall` | 壁 / 封鎖壁 | `sturdy dark slate brick barrier wall block with hazard stripe edge` |
| `door` | 閉じた扉 | `heavy locked metal office security door with a prominent brass keyhole and red lock lamp` |
| `doorOpen` | 開いた扉 | `same metal office security door wide open revealing warm golden light inside` |
| `car` | 暴走車 | `side-view compact red city car rushing to the left, cartoon motion lines, glossy headlights` |
| `sign` | 看板（札） | `wooden standing signpost board with a tiny pinned white memo sheet` |
| `brokenImg` | 壊れた画像 | `cracked broken photo frame icon with a tiny red X corner badge`（✅ v0.28 実装済み） |
| `boss` | 1F 講師陣（HTML/CSS） | `comical intimidating tech instructor boss avatar wearing shiny glowing glasses and holding a giant HTML bracket staff, subtle aura` |
| `bsBoss` | 1F 講師陣（BS5） | `upgraded purple-armored tech instructor boss avatar wearing glowing glasses and futuristic grid shield cape, purple energy aura` |
| `hammer` | 巨大ハンマー | `oversized heavy cartoon steel mallet hammer pointing straight down, dramatic metallic shine` |
| `scythe` | 横薙ぎの大鎌 | `dramatic curved glowing cyan-and-steel crescent scythe blade held horizontally` |
| `shield` | 盾ブロック | `thick sturdy blue-and-steel protective code shield wall block with subtle hexagon pattern` |
| `turret` | 反撃砲 | `cute futuristic blue desktop energy cannon turret angled slightly up-right, glowing nozzle` |

#### ○ 準必須オブジェクト（12 種：ボス差し替えネタ＆ギミックの面白さが倍増）

| `assets.js` キー | 名前 | 英語プロンプト（共通スタイル＋透過用サフィックスを付与） |
| :--- | :--- | :--- |
| `pillow` | やわらかい枕 | `fluffy soft pastel white and light-blue bed pillow, comical plush feel` |
| `feather` | ふわふわの羽根 | `delicate soft white goose feather floating lightly` |
| `flower` | 花束 | `cheerful small bouquet of pink and yellow flowers wrapped with a ribbon` |
| `paper` | ぺらぺらの紙 | `thin curled single sheet of white paper fluttering gently` |
| `slime` | よわよわスライム | `tiny harmless squishy sky-blue baby slime monster with cute sleepy eyes` |
| `chick` | ひよこ | `adorable tiny round yellow baby chick facing forward` |
| `signal` | 信号機 | `compact upright traffic light housing frame`（※ 現行は 3 色ランプを CSS 描画で制御するため未配置・枠のみ維持） |
| `boulder` | 四角い大岩 | `heavy rough square-shaped stone block boulder with angry cracks` |
| `ladder` | ハシゴ | `horizontal wooden step ladder laid flat, warm oak color, crisp dark rungs` |
| `switchBtn` | スイッチ | `chunky floor push button switch, gray metal rim with bright blue glowing button cap` |
| `box` | 木箱 | `classic sturdy wooden crate box with diagonal brace slats` |
| `trap` | トゲ罠 | `metallic steel spike trap plate with sharp glowing crimson spikes` |

#### △ CSS 描画維持で OK（10 種：動的に伸縮・色変化・文字変更するため）
`bridgeItem`（板）、`valley`（深い谷）、`water`（濁流）、`laser`（レーザー）、`lift`（リフト）、`gate`（ゲート）、`terminal`（暗証端末）、`vault`（金庫扉）、`glass`（呪いの透明ガラス）、`panel`（起動パネル）
※ これらは `width` / `font-size` / `overflow` / `pointer-events` 等の CSS 変化そのものがパズル本体なので、無理に画像化せず現行 CSS 描画（必要なら背景テクスチャだけ追加）にする方が**見た目と判定のズレが起きず学習効果も高い**です。

---

### C. ステージ背景（全 6 種・`800×440` 横長 / 比率 `400:220`）

背景は透過不要のため **Dreamina / Copilot / Nano Banana** で高品質に作れます。キャラが見やすいよう「コントラスト控えめ（背景として一歩引く色）」を指定します。

| ファイル名 | 対象ステージ | 英語プロンプト（末尾に共通スタイルを付与） |
| :--- | :--- | :--- |
| `bg-hallway.jpg` | 10F〜2F 共通（本館廊下・部屋） | `soft muted interior corridor of a Japanese modern office building floor, light cream tiled floor, pale blue-gray walls, faint elevator door silhouettes, calm low-contrast top-down 2D game background, no characters, no text` |
| `bg-valley.jpg` | 谷と橋（`hc-02`, `hc-14`, `hc-17`, `bs-03`, `bs-10`） | `clean 2D side-view chasm puzzle background, grassy cliff edges on left and right sides with a deep dark misty canyon gap in the center, bright gentle daytime sky, low contrast background for gameplay clarity, no bridge, no characters, no text` |
| `bg-road.jpg` | 道路・信号（`hc-04`, `bs-04`） | `top-down 2D city crosswalk road background, dark asphalt road band across the center with crisp white horizontal zebra stripes, pale sidewalk curbs top and bottom, no cars, no characters, no text` |
| `bg-cliff-ladder.jpg` | 倒れたハシゴ（`hc-11` 専用・任意追加） | `clean 2D side-view platformer background, clear bright blue daytime sky, flat brown dirt ground strip along bottom 18 percent with green grass edge, tall gray stone cliff ledge rising on the right 44 percent topped with lush green grass, no ladder, no characters, no text` |
| `bg-lobby-exam.jpg` | 1F 出口ロビー（講師陣実技） | `dramatic modern building 1F entrance lobby at night, wide glass exit doors glowing softly in the distance, tiled floor spotlighted like an indie RPG battle arena, moody dark navy and warm amber accents, no characters, no text` |
| `bg-annex-bs.jpg` | 2 周目別館（Bootstrap 5 編・任意追加） | `clean modern coworking office floor interior with subtle violet and indigo accent lighting, faint blueprint grid floor texture, calm low-contrast 2D puzzle game background, no characters, no text` |

---

### D. 紙芝居導入ムービー（全 5 シーン・`1280×720` 16:9・Undertale 風セピア）

現在は `js/main.js` の SVG プレースホルダー（`renderStoryScene`）で描いています。**共通スタイルとして `Undertale-inspired sepia monochrome pixel art cutscene illustration, warm amber highlights on deep dark charcoal #120f0b background, dramatic storybook framing, subtle CRT film grain, no text, no watermark`** を末尾に付けて 5 枚連続生成すると統一感が出ます。

| `story.js` キー | ファイル名 | 英語プロンプト（末尾に共通スタイルを付与） |
| :--- | :--- | :--- |
| `door` | `story/door.webp` | `a lone hopeful young student with a backpack standing in front of double entrance doors of a coding academy glowing with warm golden light, sparkling dust motes of hope and nervousness` |
| `building` | `story/building.webp` | `looking up at a tall dramatic 10-story modern office skyscraper at night under a crescent moon, only the 10th floor windows glowing bright amber` |
| `lecturers` | `story/lecturers.webp` | `three comical shadowy tech instructors standing side by side on the 10th floor, shiny glowing rectangular glasses catching the light, faintly floating code brackets behind them, dramatic comedic tension` |
| `explosion` | `story/explosion.webp` | `comical dramatic cartoon explosion bursting out of a pair of office elevator doors, jagged amber and yellow blast cloud, billowing smoke, twisted metal door edges, humorous indie game cutscene moment` |
| `stairs` | `story/stairs.webp` | `a determined young student silhouette looking down a dramatic spiral emergency stairwell descending from 10F toward a glowing green EXIT door far below at 1F` |

---

### E. BGM（全 5 曲＋ジングル 2 種・**Suno** プロンプト）

**共通設定**：`Custom Mode` → **`Instrumental: ON`**（歌詞なし）。公開する際は **Suno 有料プランの権利条件** を確認してください。

| # | ファイル名 | 用途 | 推奨秒数 / ループ | Suno `Style of Music` プロンプト |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `bgm/title.mp3` | タイトル画面 | 60〜90s ループ | `retro 16-bit chiptune indie RPG title theme, nostalgic warm synth lead, hopeful and slightly mysterious coding adventure vibe, gentle arpeggio bass, BPM 112, clean loopable ending, instrumental` |
| 2 | `bgm/intro.mp3` | 紙芝居導入ムービー | 60〜90s ループ | `Undertale-inspired minimalist music box and soft sepia piano storytelling theme, emotional humble beginning turning slightly comedic and tense, slow gentle tempo BPM 82, nostalgic indie game cutscene, instrumental` |
| 3 | `bgm/main-puzzle.mp3` | 1 周目 本館（10F〜2F） | 90〜120s ループ | `quirky upbeat 16-bit puzzle game background music, playful pizzicato synth and crisp soft chiptune drums, clever thinking mood for escape room coding game, non-fatiguing loop, BPM 118, instrumental` |
| 4 | `bgm/bootstrap.mp3` | 2 周目 別館（BS5 編） | 90〜120s ループ | `stylish futuristic lo-fi chiptune synthwave puzzle BGM, crisp electric piano chords, sleek violet-city tech vibe, confident speed-building mood, clean steady groove BPM 124, instrumental` |
| 5 | `bgm/final-exam.mp3` | 1F 出口ロビー（講師陣実技） | 90〜120s ループ | `energetic comical indie RPG boss battle theme, driving 16-bit lead synth, urgent bassline, heroic playful final exam tension, retro arcade energy, BPM 148, instrumental` |
| 6 | `bgm/clear-fanfare.mp3` | 1F 脱出クリア（ジングル） | 4〜6s ワンショット | `short triumphant retro RPG victory fanfare jingle, bright brassy chiptune chords, celebratory escape clear ending, 5 seconds, clean resolve, instrumental` |
| 7 | `bgm/gameover.mp3` | ゲームオーバー（ジングル） | 4〜5s ワンショット | `short comedic sad retro game over jingle, descending wistful synth flute melody, gentle playful retry feeling, 4 seconds, instrumental` |

> **ループ加工のコツ**：Suno は曲末にフェードアウトや盛り上がりを作ることが多いため、**Audacity（無料）** で小節の区切りを切り出して軽くクロスフェードさせると、ゲーム中で自然に無限ループします。

---

### F. SE 効果音（全 16 種・イベント対応表）

**結論：SE は Suno ではなく、① Web Audio API（最推奨・0KB） または ② jsfxr / sfxr（無料）で作るのが圧倒的に高品質＆低コストです。**

| # | SE 名 | 鳴るタイミング | Web Audio API / jsfxr 推奨設定 | ElevenLabs SFX 英語プロンプト（リアル系にしたい場合） |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `type_blip` | 紙芝居 1 文字送り | 矩形波/三角波 440〜520Hz・25ms（Undertale 風） | `tiny soft retro RPG dialogue text blip, short 30ms` |
| 2 | `ev_boom` | 紙芝居エレベーター爆破 | ノイズ＋低音ピッチドロップ 120→30Hz・600ms | `comical punchy cartoon metal elevator explosion boom, crisp smoke decay, 0.8s` |
| 3 | `select` | オブジェクト選択 / タブ切替 | サイン波 660→880Hz・45ms | `clean soft UI glass click tick, game menu select, 0.1s` |
| 4 | `apply` | 「できた！」ボタン押下 | 三角波 520→780Hz・80ms | `snappy digital code compile confirm chime, light sci-fi blip, 0.15s` |
| 5 | `error_hit` | 誤答・衝突・HP-1 | ノコギリ波 220→110Hz・180ms | `short retro puzzle buzz error thud, soft impact, 0.25s` |
| 6 | `fall` | 谷に落下 | サイン波 600→150Hz 下降・350ms | `playful descending cartoon falling whistle thump, 0.4s` |
| 7 | `unlock` | 鍵入手・扉開錠・金庫開錠 | 2 音チャイム（660→990Hz）・220ms | `crisp metallic lock click open and bright chime, 0.3s` |
| 8 | `switch_on` | スイッチ起動・開門ボタン | クリック＋上昇音・120ms | `chunky mechanical office button click push on, 0.15s` |
| 9 | `transform` | 橋架橋・ハシゴ起立・大岩回転 | アルペジオ上昇・250ms | `magical pop whoosh expansion sound effect, puzzle solve transform, 0.3s` |
| 10 | `stage_clear` | パズル 1 階突破（解説表示） | ド→ミ→ソ→ド（500ms） | `bright short 4-note retro victory chime sparkle, 0.6s` |
| 11 | `ach_new` | 新解法アチーブメント発見 | きらめく高音アルペジオ（650ms） | `sparkling RPG rare achievement unlock fanfare chime, 0.7s` |
| 12 | `exam_warn` | 1F 講師陣のお題切替 | 低〜中音の警告ビープ 2 回（300ms） | `playful quiz show tension warning buzzer double beep, 0.4s` |
| 13 | `boss_attack` | ハンマー／大鎌／レーザー攻撃 | 低音ノイズ＋下降スイープ（350ms） | `heavy cartoon mallet slam whoosh impact, 0.4s` |
| 14 | `beam_fire` | 反撃ビーム発射＆着弾 | レーザー下降音＋着弾ノイズ（450ms） | `retro arcade energy laser beam firing zap and crisp hit, 0.5s` |
| 15 | `soft_swap` | 枕・花束・スライム差替成功 | ぽよん系サイン波ピッチベント（220ms） | `cute comical squeaky plush boing impact, 0.25s` |
| 16 | `escape_clear` | 1F 完全脱出成功 | `bgm/clear-fanfare.mp3` を兼用で OK | `bright confetti celebration pop fanfare, 1.0s` |

---

## 5. おすすめの制作ロードマップ（コスパ最強順）

1. **Phase 1（完了 ✅：v0.26）**
   - **Web Audio API で SE 17 種を内蔵実装**（`js/sound.js`・ミュートボタン付き）
   - **紙芝居イラスト 5 枚** を生成し `assets/story/` へ配置（SVG 自動フォールバック温存）
2. **Phase 2（主要完了 ✅：v0.28）**
   - **必須ドット絵オブジェクト 全 16 種（`assets/objects/*.png`）**：`player`, `goal`, `rock`, `key`, `wall`, `door`, `doorOpen`, `car`, `sign`, `boss`, `bsBoss`, `hammer`, `scythe`, `shield`, `turret`, `brokenImg` すべて配置＆`js/assets.js` 反映済み（`■` 自動フォールバック温存）
   - **主要ステージ背景 4 種（`assets/bg/*.jpg`）**：`bg-hallway`, `bg-valley`, `bg-road`, `bg-lobby-exam` 配置済み（別館は紫オーバーレイ、`hc-11` ハシゴは既存明瞭 CSS を維持）
   - **任意追加（残 2 背景）**：専用画像 `bg-cliff-ladder` / `bg-annex-bs` は必要に応じて後から差し替え可能
3. **Phase 3（仕上げ・公開強化）**
   - **Suno で BGM 5 曲＋ジングル 2 種** を生成・ループ調整して組み込み
   - 準必須オブジェクト 12 種（差し替えネタ用）と `favicon.svg` / `ogp.png` を追加

> [!NOTE]
> Antigravity 上でそのまま進める場合、**「まずは Web Audio API の SE エンジン（ミュート付き）を実装する」** または **「内蔵 `image-generator` で紙芝居 5 枚を統一スタイルで作って組み込む」** ことも可能です。必要なタイミングでお声がけください。
