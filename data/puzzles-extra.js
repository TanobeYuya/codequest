/**
 * ====================================================================
 * 拡張パズルデータ（5F〜15F／追加・編集専用ファイル・v0.21）
 * --------------------------------------------------------------------
 * 基礎（1F〜4F：data/puzzles.js）に続き、HTML属性・CSSボックスモデル・
 * レイアウト・詳細度・複合デバッグまで段階的に学べる 11 ステージを定義する。
 *
 * 共通ルール：
 *   - 全オブジェクトを [HTML, CSS] の 2 タブ構成へ統一（常に HTML 始まり）。
 *   - すべての編集可能タブ（Normal）に 2 スロット以上を設ける。
 *   - Easy 4択は解法タブで correct: true をちょうど 1 個にする。
 *   - ミッション文には答えのネタバレを書かず、hints（3段階）に集約する。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});
  Data.FLOORS = Data.FLOORS || [];

  Data.FLOORS.push(
    // ================================================================
    // Chapter 2: HTML属性とCSSの基本法則（5F〜8F）
    // ================================================================
    {
      floor: 5,
      id: 'f5-disabled-bridge',
      chapter: 'Chapter 2: HTML属性と基本法則',
      kicker: 'FLOOR 5 / HTML属性編',
      title: 'ロックされた跳ね橋',
      desc: '跳ね橋スイッチを操作して橋を下ろし、ゴールへ進もう。',
      puzzle: {
        mission: '跳ね橋を下ろしてゴール（G）へ向かおう。',
        startPos: { x: 30, y: 100 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'switchBtn',
        hints: [
          'スイッチの HTML を確認しよう。ボタンを押せない状態になっているようだ。',
          '論理属性 disabled は、値が "false" でも付いているだけで無効になる。さらに <button> 以外のタグではボタンとして機能しない。',
          'switch.html を <button> かつ disabled を「（なし）」にして反映し、スイッチをクリックして起動しよう。'
        ],
        objects: [
          {
            id: 'switchBtn',
            name: '跳ね橋スイッチ',
            assetKey: 'switchOff',
            x: 68,
            y: 44,
            w: 58,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'switch.html',
                initialCode: '<button disabled>橋を下ろす</button>',
                template: [
                  '<',
                  { id: 'tag', options: ['button', 'div', 'span', 'p'], initial: 'button' },
                  { id: 'attr', options: [' disabled', '（なし）', ' enabled', ' readonly'], initial: ' disabled' },
                  '>橋を下ろす',
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '<button>橋を下ろす</button>', code: '<button>橋を下ろす</button>', correct: true },
                  { label: '<button disabled="false">', code: '<button disabled="false">橋を下ろす</button>', correct: false },
                  { label: '<button enabled>', code: '<button enabled>橋を下ろす</button>', correct: false },
                  { label: '<div>橋を下ろす</div>', code: '<div>橋を下ろす</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'switch.css',
                initialCode: '.switch-btn {\n  display: flex;\n  opacity: 1;\n}',
                template: [
                  '.switch-btn {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0.5'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: flex; opacity: 1;', code: '.switch-btn {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                  { label: 'display: none;', code: '.switch-btn {\n  display: none;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0.5;', code: '.switch-btn {\n  display: flex;\n  opacity: 0.5;\n}', correct: false },
                  { label: 'display: flex; opacity: 0.8;', code: '.switch-btn {\n  display: flex;\n  opacity: 0.8;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '注意の看板',
            assetKey: 'sign',
            x: 24,
            y: 162,
            w: 38,
            h: 38,
            signMessage: 'スイッチが固くロックされていて動かないようだ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">スイッチがロックされている。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 6,
      id: 'f6-visibility-barrier',
      chapter: 'Chapter 2: HTML属性と基本法則',
      kicker: 'FLOOR 6 / 表示と存在編',
      title: '見えない壁の法則',
      desc: '赤いレーザー壁をどうにかして突破し、ゴールへ到達しよう。',
      puzzle: {
        mission: '赤いレーザー壁を越えてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 100 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'barrier',
        hints: [
          '見た目だけ隠れても、物理的な存在が残っていると進めない。',
          'CSS の opacity: 0 や visibility: hidden は領域が残る。存在ごと消すプロパティを思い出そう。',
          'barrier.css で display: none; にするか、barrier.html で要素をコメントアウト（<!-- ... -->）して反映しよう。'
        ],
        objects: [
          {
            id: 'barrier',
            name: 'レーザー壁',
            assetKey: 'laser',
            x: 168,
            y: 0,
            w: 58,
            h: 220,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'barrier.html',
                initialCode: '<div class="barrier">レーザー壁</div>',
                template: [
                  { id: 'prefix', options: ['（なし）', '<!-- '], initial: '（なし）' },
                  '<div class="barrier">レーザー壁</div>',
                  { id: 'suffix', options: ['（なし）', ' -->'], initial: '（なし）' }
                ],
                choices: [
                  { label: '<!-- <div class="barrier">…</div> -->', code: '<!-- <div class="barrier">レーザー壁</div> -->', correct: true },
                  { label: 'そのまま残す', code: '<div class="barrier">レーザー壁</div>', correct: false },
                  { label: '<!-- <div class="barrier">…</div>', code: '<!-- <div class="barrier">レーザー壁</div>', correct: false },
                  { label: '<div class="barrier">…</div> -->', code: '<div class="barrier">レーザー壁</div> -->', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'barrier.css',
                initialCode: '.barrier {\n  display: flex;\n  visibility: visible;\n  opacity: 1;\n}',
                template: [
                  '.barrier {\n  display: ',
                  { id: 'disp', options: ['flex', 'block', 'none'], initial: 'flex' },
                  ';\n  visibility: ',
                  { id: 'vis', options: ['visible', 'hidden'], initial: 'visible' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.barrier {\n  display: none;\n  visibility: visible;\n  opacity: 1;\n}', correct: true },
                  { label: 'visibility: hidden;', code: '.barrier {\n  display: flex;\n  visibility: hidden;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.barrier {\n  display: flex;\n  visibility: visible;\n  opacity: 0;\n}', correct: false },
                  { label: 'display: block;', code: '.barrier {\n  display: block;\n  visibility: visible;\n  opacity: 1;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '研究員のメモ',
            assetKey: 'sign',
            x: 26,
            y: 22,
            w: 38,
            h: 38,
            signMessage: '「見えない」と「存在しない」は別物だ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">見えないことと存在しないことは別物だ。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 7,
      id: 'f7-password-vault',
      chapter: 'Chapter 2: HTML属性と基本法則',
      kicker: 'FLOOR 7 / フォーム属性編',
      title: '暗証番号の金庫扉',
      desc: '伏せ字になった暗証番号を読み取り、金庫を開けて進もう。',
      puzzle: {
        mission: '金庫を開けてゴール（G）へ向かおう。',
        startPos: { x: 32, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'terminal',
        hints: [
          '左の端末には暗証番号が入っているが、伏せ字（●）で読めなくなっている。',
          '<input> の type 属性が password になっているため中身が隠されている。別の type に変えてみよう。',
          'terminal.html を type="text" にして反映すると「4829」が見える。金庫（vault.html）の code に "4829" を入れて反映しよう。'
        ],
        objects: [
          {
            id: 'terminal',
            name: '暗証端末',
            assetKey: 'terminal',
            x: 42,
            y: 22,
            w: 112,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'terminal.html',
                initialCode: '<input type="password" value="4829" readonly>',
                template: [
                  '<input type="',
                  { id: 'inputType', options: ['password', 'text', 'hidden', 'checkbox'], initial: 'password' },
                  '" value="4829" ',
                  { id: 'ro', options: ['readonly', '（なし）'], initial: 'readonly' },
                  '>'
                ],
                choices: [
                  { label: 'type="text"', code: '<input type="text" value="4829" readonly>', correct: true },
                  { label: 'type="password"', code: '<input type="password" value="4829" readonly>', correct: false },
                  { label: 'type="hidden"', code: '<input type="hidden" value="4829" readonly>', correct: false },
                  { label: 'type="checkbox"', code: '<input type="checkbox" value="4829" readonly>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'terminal.css',
                readOnly: true,
                readOnlyCode: '.terminal {\n  font-family: monospace;\n}'
              }
            ]
          },
          {
            id: 'vault',
            name: '金庫扉',
            assetKey: 'vault',
            x: 204,
            y: 0,
            w: 62,
            h: 220,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'vault.html',
                initialCode: '<div class="vault" data-code="0000">施錠中</div>',
                template: [
                  '<div class="vault" data-code="',
                  { id: 'code', options: ['0000', '1234', '4829', '9999'], initial: '0000' },
                  '">',
                  { id: 'label', options: ['施錠中', '解除'], initial: '施錠中' },
                  '</div>'
                ],
                choices: [
                  { label: 'data-code="4829"', code: '<div class="vault" data-code="4829">解除</div>', correct: true },
                  { label: 'data-code="0000"', code: '<div class="vault" data-code="0000">施錠中</div>', correct: false },
                  { label: 'data-code="1234"', code: '<div class="vault" data-code="1234">解除</div>', correct: false },
                  { label: 'data-code="9999"', code: '<div class="vault" data-code="9999">解除</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'vault.css',
                readOnly: true,
                readOnlyCode: '.vault {\n  /* 正しい4桁コードで開錠 */\n}'
              }
            ]
          }
        ]
      }
    },
    {
      floor: 8,
      id: 'f8-flex-gap',
      chapter: 'Chapter 2: HTML属性と基本法則',
      kicker: 'FLOOR 8 / Flexbox間隔編',
      title: 'トゲだらけの狭い道',
      desc: '密集したトゲの間隔を広げて、安全に通り抜けよう。',
      puzzle: {
        mission: 'トゲの間を抜けてゴール（G）へ向かおう。',
        startPos: { x: 183, y: 16 },
        goalRect: { x: 177, y: 168, w: 46, h: 44 },
        defaultSelectedObjId: 'spikeRow',
        hints: [
          'トゲ同士がくっついていて、自機が通るすき間がない。',
          'Flexbox を有効にしたうえで、子要素同士の間隔（gap）または左右分散（justify-content: space-between）を使ってみよう。',
          'spikeRow.css で display: flex; gap: 60px;（または justify-content: space-between;）にして反映しよう。'
        ],
        objects: [
          {
            id: 'spikeRow',
            name: 'トゲ列',
            assetKey: 'spike',
            x: 20,
            y: 92,
            w: 360,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'spikes.html',
                readOnly: true,
                readOnlyCode: '<div class="spike-row">\n  <div class="spike">▲</div>\n  <div class="spike">▲</div>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'spikes.css',
                initialCode: '.spike-row {\n  display: block;\n  justify-content: center;\n  gap: 4px;\n}',
                template: [
                  '.spike-row {\n  display: ',
                  { id: 'disp', options: ['block', 'flex'], initial: 'block' },
                  ';\n  justify-content: ',
                  { id: 'jc', options: ['center', 'space-between'], initial: 'center' },
                  ';\n  gap: ',
                  { id: 'gap', options: ['4px', '20px', '64px'], initial: '4px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: flex; gap: 64px;', code: '.spike-row {\n  display: flex;\n  justify-content: center;\n  gap: 64px;\n}', correct: true },
                  { label: 'display: block; gap: 64px;', code: '.spike-row {\n  display: block;\n  justify-content: center;\n  gap: 64px;\n}', correct: false },
                  { label: 'display: flex; gap: 4px;', code: '.spike-row {\n  display: flex;\n  justify-content: center;\n  gap: 4px;\n}', correct: false },
                  { label: 'display: flex; gap: 20px;', code: '.spike-row {\n  display: flex;\n  justify-content: center;\n  gap: 20px;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '案内札',
            assetKey: 'sign',
            x: 24,
            y: 18,
            w: 38,
            h: 38,
            signMessage: 'トゲ同士の間が狭すぎる。もう少し広がれば抜けられそうだ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">トゲ同士の間を広げたい。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },

    // ================================================================
    // Chapter 3: ボックスモデル・変形・ポインタ制御（9F〜12F）
    // ================================================================
    {
      floor: 9,
      id: 'f9-overflow-flood',
      chapter: 'Chapter 3: レイアウト・変形・重なり',
      kicker: 'FLOOR 9 / はみ出し制御編',
      title: '枠から溢れる洪水',
      desc: '水槽から溢れ出して通路を塞ぐ水を収め、ゴールへ進もう。',
      puzzle: {
        mission: '通路の水を引かせてゴール（G）へ向かおう。',
        startPos: { x: 32, y: 146 },
        goalRect: { x: 334, y: 140, w: 46, h: 48 },
        defaultSelectedObjId: 'tank',
        hints: [
          '上の水槽（.tank）から水（.water）が外へ溢れ出して、下の通路まで塞いでいる。',
          '親要素の枠からはみ出た子要素を切り抜いて隠す、または内側に収める CSS プロパティを使おう。',
          'tank.css で overflow: hidden;（または overflow: auto;）にするか、.water を display: none; にすると通れる。'
        ],
        objects: [
          {
            id: 'tank',
            name: '水槽と水',
            assetKey: 'water',
            x: 136,
            y: 16,
            w: 128,
            h: 82,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'tank.html',
                readOnly: true,
                readOnlyCode: '<div class="tank">\n  <div class="water">≈ 溢れる水 ≈</div>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'tank.css',
                initialCode: '.tank {\n  overflow: visible;\n}\n.water {\n  display: flex;\n}',
                template: [
                  '.tank {\n  overflow: ',
                  { id: 'ov', options: ['visible', 'hidden', 'auto'], initial: 'visible' },
                  ';\n}\n.water {\n  display: ',
                  { id: 'wDisp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n}'
                ],
                choices: [
                  { label: 'overflow: hidden;', code: '.tank {\n  overflow: hidden;\n}\n.water {\n  display: flex;\n}', correct: true },
                  { label: 'overflow: visible;', code: '.tank {\n  overflow: visible;\n}\n.water {\n  display: flex;\n}', correct: false },
                  { label: 'overflow: clip-none;', code: '.tank {\n  overflow: clip-none;\n}\n.water {\n  display: flex;\n}', correct: false },
                  { label: 'display: block;', code: '.tank {\n  overflow: visible;\n}\n.water {\n  display: block;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '排水の看板',
            assetKey: 'sign',
            x: 24,
            y: 22,
            w: 38,
            h: 38,
            signMessage: '水槽の枠に水が収まりきっていないようだ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">水槽から水が溢れている。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 10,
      id: 'f10-nowrap-bridge',
      chapter: 'Chapter 3: レイアウト・変形・重なり',
      kicker: 'FLOOR 10 / テキスト折り返し編',
      title: '折り返された崩れ橋',
      desc: '途中で折り返されて谷に届かない橋を、真っ直ぐ一本に伸ばそう。',
      puzzle: {
        mission: '谷に橋を真っ直ぐ架けてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 104 },
        goalRect: { x: 334, y: 98, w: 46, h: 48 },
        defaultSelectedObjId: 'wrapBridge',
        hints: [
          '橋の文字（ーーー）はたくさんあるのに、狭い枠の中で縦に折り返されている。',
          '文字を折り返さずに 1 行のまま伸ばす CSS プロパティ、または親要素の幅を広げる方法を試してみよう。',
          'bridge.css で white-space: nowrap;（または width: 220px;）にして反映すると谷の向こう岸まで届く。'
        ],
        objects: [
          {
            id: 'wrapBridge',
            name: '折り返し橋',
            assetKey: 'bridgeItem',
            x: 112,
            y: 96,
            w: 184,
            h: 48,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'bridge.html',
                readOnly: true,
                readOnlyCode: '<div class="wrap-bridge">ーー ーー ーー ーー</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'bridge.css',
                initialCode: '.wrap-bridge {\n  white-space: normal;\n  width: 60px;\n}',
                template: [
                  '.wrap-bridge {\n  white-space: ',
                  { id: 'ws', options: ['normal', 'nowrap', 'pre-wrap'], initial: 'normal' },
                  ';\n  width: ',
                  { id: 'w', options: ['60px', '100px', '220px'], initial: '60px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'white-space: nowrap;', code: '.wrap-bridge {\n  white-space: nowrap;\n  width: 60px;\n}', correct: true },
                  { label: 'white-space: normal;', code: '.wrap-bridge {\n  white-space: normal;\n  width: 60px;\n}', correct: false },
                  { label: 'white-space: pre-wrap;', code: '.wrap-bridge {\n  white-space: pre-wrap;\n  width: 60px;\n}', correct: false },
                  { label: 'width: 100px;', code: '.wrap-bridge {\n  white-space: normal;\n  width: 100px;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '案内札',
            assetKey: 'sign',
            x: 24,
            y: 18,
            w: 38,
            h: 38,
            signMessage: '板の枚数は足りているのに、途中で折れ曲がっている。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">途中で折り返されている橋。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 11,
      id: 'f11-rotate-ladder',
      chapter: 'Chapter 3: レイアウト・変形・重なり',
      kicker: 'FLOOR 11 / 変形 transform 編',
      title: '倒れたハシゴ',
      desc: '横に倒れているハシゴを起こして、高い崖の上のゴールへ登ろう。',
      puzzle: {
        mission: '崖の上のゴール（G）へ登ろう。',
        startPos: { x: 183, y: 170 },
        goalRect: { x: 177, y: 12, w: 46, h: 40 },
        defaultSelectedObjId: 'ladder',
        hints: [
          'ハシゴが横に倒れているため、上と下の崖が繋がっていない。',
          '要素を回転させる CSS プロパティ transform: rotate(...) を使って縦向き（90度 / -90度 / 270度）にしてみよう。',
          'ladder.css で transform: rotate(90deg); にして反映すると上下が繋がり、登ってゴールできる。'
        ],
        objects: [
          {
            id: 'ladder',
            name: 'ハシゴ',
            assetKey: 'ladder',
            x: 136,
            y: 92,
            w: 128,
            h: 34,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'ladder.html',
                readOnly: true,
                readOnlyCode: '<div class="ladder">≡ ハシゴ ≡</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'ladder.css',
                initialCode: '.ladder {\n  transform: rotate(0deg);\n  opacity: 1;\n}',
                template: [
                  '.ladder {\n  transform: ',
                  { id: 'tf', options: ['rotate(0deg)', 'rotate(45deg)', 'rotate(90deg)', 'rotate(180deg)'], initial: 'rotate(0deg)' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0.5'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: rotate(90deg);', code: '.ladder {\n  transform: rotate(90deg);\n  opacity: 1;\n}', correct: true },
                  { label: 'transform: rotate(0deg);', code: '.ladder {\n  transform: rotate(0deg);\n  opacity: 1;\n}', correct: false },
                  { label: 'transform: rotate(45deg);', code: '.ladder {\n  transform: rotate(45deg);\n  opacity: 1;\n}', correct: false },
                  { label: 'transform: rotate(180deg);', code: '.ladder {\n  transform: rotate(180deg);\n  opacity: 1;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '崖下の看板',
            assetKey: 'sign',
            x: 24,
            y: 162,
            w: 38,
            h: 38,
            signMessage: '倒れたハシゴを真っ直ぐ立てれば上へ登れそうだ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">ハシゴが横向きに倒れている。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 12,
      id: 'f12-pointer-glass',
      chapter: 'Chapter 3: レイアウト・変形・重なり',
      kicker: 'FLOOR 12 / クリック透過編',
      title: '呪いの透明ガラス',
      desc: '開門ボタンを覆う透明な膜を突破し、ボタンを押して扉を開けよう。',
      puzzle: {
        mission: '開門ボタンを押して扉を開け、ゴール（G）へ向かおう。',
        startPos: { x: 30, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'glassCover',
        hints: [
          '開門ボタンをクリックしようとしても、手前の透明なガラス膜（.glass）に邪魔されて押せない。',
          'クリック判定だけをすり抜けさせる CSS プロパティ pointer-events: none; がある（z-index を後ろへ送る・display: none も別解）。',
          'glass.css で pointer-events: none; にして反映し、ステージ上の「開門ボタン」をクリックしよう。'
        ],
        objects: [
          {
            id: 'glassCover',
            name: '透明ガラス膜',
            assetKey: 'glass',
            x: 118,
            y: 66,
            w: 116,
            h: 88,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'glass.html',
                readOnly: true,
                readOnlyCode: '<div class="glass">透明な呪いの膜</div>\n<button class="open-btn">開門</button>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'glass.css',
                initialCode: '.glass {\n  pointer-events: auto;\n  z-index: 12;\n  display: flex;\n}',
                template: [
                  '.glass {\n  pointer-events: ',
                  { id: 'pe', options: ['auto', 'none'], initial: 'auto' },
                  ';\n  z-index: ',
                  { id: 'zi', options: ['12', '1'], initial: '12' },
                  ';\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n}'
                ],
                choices: [
                  { label: 'pointer-events: none;', code: '.glass {\n  pointer-events: none;\n  z-index: 12;\n  display: flex;\n}', correct: true },
                  { label: 'pointer-events: auto;', code: '.glass {\n  pointer-events: auto;\n  z-index: 12;\n  display: flex;\n}', correct: false },
                  { label: 'z-index: 20;', code: '.glass {\n  pointer-events: auto;\n  z-index: 20;\n  display: flex;\n}', correct: false },
                  { label: 'display: block;', code: '.glass {\n  pointer-events: auto;\n  z-index: 12;\n  display: block;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '案内札',
            assetKey: 'sign',
            x: 24,
            y: 22,
            w: 38,
            h: 38,
            signMessage: '透明な膜が邪魔をして、奥の開門ボタンが押せない！',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">奥のボタンにクリックが届かない。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },

    // ================================================================
    // Chapter 4: 実務トラブルシューティング（13F〜15F）
    // ================================================================
    {
      floor: 13,
      id: 'f13-specificity-lock',
      chapter: 'Chapter 4: 実務トラブルシューティング',
      kicker: 'FLOOR 13 / CSS詳細度編',
      title: '勝てないスタイル',
      desc: '緑に変更しているはずなのに赤のままのロック装置を、緑に切り替えよう。',
      puzzle: {
        mission: 'ロック装置を緑にしてゴール（G）へ向かおう。',
        startPos: { x: 32, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'lockDevice',
        hints: [
          'コードには green と書いてあるのに、画面の装置は赤いままになっている。',
          'CSS ではクラスセレクタ（.lock-box）より ID セレクタ（#gate-lock）の方が優先度（詳細度）が高いため上書きされてしまう。',
          'lock.css の下側セレクタを #gate-lock（または #gate-lock.lock-box）にし、background-color: green; で上書きして反映しよう。'
        ],
        objects: [
          {
            id: 'lockDevice',
            name: '詳細度ロック',
            assetKey: 'panel',
            x: 158,
            y: 78,
            w: 84,
            h: 64,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'lock.html',
                readOnly: true,
                readOnlyCode: '<div id="gate-lock" class="lock-box">LOCK</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'lock.css',
                initialCode: '#gate-lock {\n  background-color: red;\n}\n.lock-box {\n  background-color: green;\n}',
                template: [
                  '#gate-lock {\n  background-color: red;\n}\n',
                  { id: 'sel', options: ['.lock-box', 'div', '#gate-lock', '#gate-lock.lock-box'], initial: '.lock-box' },
                  ' {\n  background-color: ',
                  { id: 'col', options: ['green', 'red', 'gray'], initial: 'green' },
                  ';\n}'
                ],
                choices: [
                  { label: '#gate-lock { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\n#gate-lock {\n  background-color: green;\n}', correct: true },
                  { label: '.lock-box { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\n.lock-box {\n  background-color: green;\n}', correct: false },
                  { label: 'div { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\ndiv {\n  background-color: green;\n}', correct: false },
                  { label: '#gate-lock { background-color: red; }', code: '#gate-lock {\n  background-color: red;\n}\n#gate-lock {\n  background-color: red;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '整備メモ',
            assetKey: 'sign',
            x: 24,
            y: 22,
            w: 38,
            h: 38,
            signMessage: 'green を書いたはずなのに、なぜか red が勝ち続けている…。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">後から書いた色が反映されない。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 14,
      id: 'f14-border-box-floor',
      chapter: 'Chapter 4: 実務トラブルシューティング',
      kicker: 'FLOOR 14 / box-sizing 編',
      title: '崩れた2カラムの足場',
      desc: '2 段に折り返されて谷に届かない足場を、横 1 列に並べ直して渡ろう。',
      puzzle: {
        mission: '足場を横並びにして谷を渡り、ゴール（G）へ向かおう。',
        startPos: { x: 28, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'colFloor',
        hints: [
          'width: 50% の足場が 2 つあるのに、padding と border の分だけはみ出して 2 段目に落ちている。',
          'padding と border を width の「内側」に含める box-sizing の設定を変更してみよう。',
          'floor.css で box-sizing: border-box; にすると 50% + 50% = 100% にピタッと収まり、横 1 列で谷を渡れる。'
        ],
        objects: [
          {
            id: 'colFloor',
            name: '2カラム足場',
            assetKey: 'bridgeItem',
            x: 92,
            y: 86,
            w: 224,
            h: 72,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'floor.html',
                readOnly: true,
                readOnlyCode: '<div class="row">\n  <div class="col">足場A</div>\n  <div class="col">足場B</div>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'floor.css',
                initialCode: '.col {\n  box-sizing: content-box;\n  width: 50%;\n  padding: 12px;\n}',
                template: [
                  '.col {\n  box-sizing: ',
                  { id: 'bs', options: ['content-box', 'border-box'], initial: 'content-box' },
                  ';\n  width: ',
                  { id: 'w', options: ['50%', '60%'], initial: '50%' },
                  ';\n  padding: 12px;\n}'
                ],
                choices: [
                  { label: 'box-sizing: border-box; width: 50%;', code: '.col {\n  box-sizing: border-box;\n  width: 50%;\n  padding: 12px;\n}', correct: true },
                  { label: 'box-sizing: content-box; width: 50%;', code: '.col {\n  box-sizing: content-box;\n  width: 50%;\n  padding: 12px;\n}', correct: false },
                  { label: 'box-sizing: border-box; width: 60%;', code: '.col {\n  box-sizing: border-box;\n  width: 60%;\n  padding: 12px;\n}', correct: false },
                  { label: 'box-sizing: content-box; width: 60%;', code: '.col {\n  box-sizing: content-box;\n  width: 60%;\n  padding: 12px;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '現場メモ',
            assetKey: 'sign',
            x: 24,
            y: 18,
            w: 38,
            h: 38,
            signMessage: '50% が 2 枚あるのに、なぜか横並びにならない…。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">50%+50%なのにカラム落ちしている。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },
    {
      floor: 15,
      id: 'f15-combo-debug',
      chapter: 'Chapter 4: 実務トラブルシューティング',
      kicker: 'FLOOR 15 / 実務複合デバッグ編',
      title: '壊れた起動パネル',
      desc: '2 つのバグが重なって停止中の起動パネルを修復し、最終決戦へ進もう。',
      puzzle: {
        mission: '起動パネルを緑で手前に表示させ、ゴール（G）へ向かおう。',
        startPos: { x: 30, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'comboPanel',
        hints: [
          'パネルの CSS に 2 つ問題がある。1 つは重なり順（z-index）、もう 1 つは色の指定が効いていない原因だ。',
          'position: static では z-index が効かない。さらに、前の行末にセミコロン（;）が無いと次のプロパティが丸ごと壊れる。',
          'panel.css で position: relative; と z-index: 20; の末尾に「;」を付けて background-color: green; を有効にしよう。'
        ],
        objects: [
          {
            id: 'comboPanel',
            name: '起動パネル',
            assetKey: 'panel',
            x: 152,
            y: 74,
            w: 96,
            h: 72,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'panel.html',
                readOnly: true,
                readOnlyCode: '<div class="shield-cover">遮蔽物</div>\n<div class="panel">起動盤</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'panel.css',
                initialCode: '.panel {\n  position: static;\n  z-index: 20\n  background-color: green;\n}',
                template: [
                  '.panel {\n  position: ',
                  { id: 'pos', options: ['static', 'relative'], initial: 'static' },
                  ';\n  z-index: ',
                  { id: 'zi', options: ['20', '1'], initial: '20' },
                  { id: 'semi', options: ['（なし）', ';'], initial: '（なし）' },
                  '\n  background-color: green;\n}'
                ],
                choices: [
                  { label: 'position: relative; / z-index: 20;', code: '.panel {\n  position: relative;\n  z-index: 20;\n  background-color: green;\n}', correct: true },
                  { label: 'position: static; / z-index: 20;', code: '.panel {\n  position: static;\n  z-index: 20;\n  background-color: green;\n}', correct: false },
                  { label: 'position: relative; / z-index: 20（区切りなし）', code: '.panel {\n  position: relative;\n  z-index: 20\n  background-color: green;\n}', correct: false },
                  { label: 'position: relative; / z-index: 1;', code: '.panel {\n  position: relative;\n  z-index: 1;\n  background-color: green;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '最終注意札',
            assetKey: 'sign',
            x: 24,
            y: 22,
            w: 38,
            h: 38,
            signMessage: '起動盤が遮蔽物の裏に隠れ、色も反応していないようだ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">2つの原因が重なってパネルが動かない。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    }
  );
})(window);
