/**
 * ====================================================================
 * 1周目パズルデータ（チュートリアル 1問 ＋ HTML & CSS 問題プール 12問）
 * --------------------------------------------------------------------
 * 世界法則（全ステージ共通）：
 *   - opacity: 0    ＝ 透明になるだけ（存在は残る・当たり判定あり）
 *   - display: none ＝ 存在しない（描画も当たり判定も消滅）
 *
 * 仕様：
 *   - ステージごとの解法は最大3つまで（solutions 配列で明示・アチーブメント記録対象）。
 *   - 初回プレイ時は 1F が Data.TUTORIAL 固定、2F〜9F は Data.HTML_CSS_PUZZLES から
 *     ランダム 8問抽選（＋10F ボスで計10ステージ）。
 *   - 2回目以降は Data.HTML_CSS_PUZZLES からランダム 9問抽選（＋10F ボスで計10ステージ）。
 *   - Easy(4択) / Normal(ドロップダウン) / Hard(自由コード) すべてで全解法に到達可能。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});

  function hasDecl(css, prop, valRe) {
    const helpers = CodeQuest.CodeHelpers;
    if (!helpers) return false;
    const v = helpers.extractLastCssValue(css, prop);
    return !!(v && valRe.test(v));
  }

  function isDisplayNone(css) {
    return hasDecl(css, 'display', /^none$/i);
  }

  function isOpacityZero(css) {
    const helpers = CodeQuest.CodeHelpers;
    if (!helpers) return false;
    const v = helpers.extractLastCssValue(css, 'opacity');
    if (v === '') return false;
    const num = parseFloat(v);
    return Number.isFinite(num) && num <= 0.1;
  }

  function isFlexDisplay(css) {
    return hasDecl(css, 'display', /^(?:inline-)?flex$/i);
  }

  // ==================================================================
  // 初回限定チュートリアル（1F固定・解法2つ）
  // ==================================================================
  Data.TUTORIAL = {
    id: 'tut-first-door',
    course: 'tutorial',
    mechanic: 'door-key',
    isTutorial: true,
    kicker: 'TUTORIAL / 1F',
    title: 'はじめてのコード改変',
    desc: '移動してオブジェクトを選び、コードを書き換えて扉の先へ進もう。',
    solutions: [
      {
        id: 'key-swap',
        title: '岩を鍵に書き換える',
        desc: '岩の HTML で src="key.png" に変えて鍵を取り、扉を開ける。',
        codeHint: '<img src="key.png">'
      },
      {
        id: 'door-vanish',
        title: '扉を存在ごと消去する',
        desc: '扉の CSS で display: none; を指定して扉そのものを消す。',
        codeHint: 'display: none;'
      }
    ],
    puzzle: {
      mission: '【チュートリアル】コードを変えてゴール（G）へ進もう！',
      startPos: { x: 40, y: 108 },
      goalRect: { x: 332, y: 94, w: 46, h: 50 },
      defaultSelectedObjId: 'rock',
      hints: [
        'まずは右のインスペクタで「岩」または「扉」を選んでみよう。',
        '岩の HTML で src を "key.png" に変えるか、扉の CSS で display: none; にしてみよう（opacity: 0 は透明になるだけ）。',
        'Normal/Hard は「反映」を押してから、WASD / 十字キーで鍵を取ってゴール（G）へ進もう！'
      ],
      objects: [
        {
          id: 'rock',
          name: '岩',
          assetKey: 'rock',
          x: 172,
          y: 100,
          w: 46,
          h: 46,
          editable: true,
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'rock.html',
              initialCode: '<img src="rock.png" alt="道にある岩">',
              template: [
                '<img ',
                { id: 'attr', options: ['src', 'alt', 'href'], initial: 'src' },
                '="',
                { id: 'val', options: ['rock.png', 'key.png', 'wall.png'], initial: 'rock.png' },
                '">'
              ],
              choices: [
                { label: '<img src="key.png">', code: '<img src="key.png" alt="鍵">', correct: true },
                { label: '<img src="rock.png">', code: '<img src="rock.png" alt="岩">', correct: false },
                { label: '<img src="wall.png">', code: '<img src="wall.png" alt="壁">', correct: false },
                { label: '<img href="key.png">', code: '<img href="key.png" alt="鍵">', correct: false }
              ]
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'rock.css',
              initialCode: '.rock {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.rock {\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0'], initial: '1' },
                ';\n}'
              ],
              choices: [
                { label: 'display: flex;', code: '.rock {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                { label: 'opacity: 0;', code: '.rock {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                { label: 'display: none;', code: '.rock {\n  display: none;\n  opacity: 1;\n}', correct: false },
                { label: 'opacity: 0.4;', code: '.rock {\n  display: flex;\n  opacity: 0.4;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'door',
          name: '施錠された扉',
          assetKey: 'door',
          x: 332,
          y: 94,
          w: 46,
          h: 50,
          editable: true,
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'door.html',
              readOnly: true,
              readOnlyCode: '<div class="door" data-need="key.png">\n  <!-- 鍵が必要 -->\n</div>'
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'door.css',
              initialCode: '.door {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.door {\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0'], initial: '1' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.door {\n  display: none;\n  opacity: 1;\n}', correct: true },
                { label: 'opacity: 0;', code: '.door {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                { label: 'display: flex;', code: '.door {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                { label: 'opacity: 0.3;', code: '.door {\n  display: flex;\n  opacity: 0.3;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'sign',
          name: 'チュートリアル看板',
          assetKey: 'sign',
          x: 36,
          y: 18,
          w: 38,
          h: 38,
          signMessage: '岩を鍵に変えるか、扉を display: none; で消すと進めるぞ！',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'guide.html',
              readOnly: true,
              readOnlyCode: '<p>操作：WASD / 十字キーで移動。\nオブジェクトをクリックしてコードを書き換えよう！</p>'
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'guide.css',
              readOnly: true,
              readOnlyCode: '/* opacity: 0 は透明なだけ / display: none は存在消滅 */'
            }
          ]
        }
      ]
    }
  };

  // ==================================================================
  // 1周目：HTML & CSS パズルプール（全12問・各3解法）
  // ==================================================================
  Data.HTML_CSS_PUZZLES = [
    // ----------------------------------------------------------------
    // 1. 閉ざされた扉（HTML src / button disabled / CSS display:none）
    // ----------------------------------------------------------------
    {
      id: 'hc-01-door-key',
      course: 'htmlcss',
      mechanic: 'door-key',
      kicker: 'HTML & CSS',
      title: '閉ざされた扉',
      desc: '鍵を作るか、扉のロック・存在を操作してゴールへ向かおう。',
      solutions: [
        {
          id: 'key-swap',
          title: '岩の画像を鍵に差し替え',
          desc: '岩の <img src="key.png"> で鍵を生成して扉を開ける。',
          codeHint: '<img src="key.png">'
        },
        {
          id: 'door-unlock',
          title: '扉の disabled を解除',
          desc: '扉 HTML の <button> から disabled 属性を外して開錠する。',
          codeHint: '<button>開錠</button>'
        },
        {
          id: 'door-vanish',
          title: '扉を display: none で消去',
          desc: '扉の CSS に display: none; を指定して扉を消す。',
          codeHint: 'display: none;'
        }
      ],
      puzzle: {
        mission: '扉を突破してゴール（G）へ向かおう。',
        startPos: { x: 42, y: 112 },
        goalRect: { x: 332, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'rock',
        hints: [
          '岩と扉の両方のコードを調べられるぞ。HTML と CSS タブを切り替えよう。',
          '岩の src を "key.png" にする／扉の disabled を外す／扉を display: none; の 3 通りの解法がある。',
          '岩に <img src="key.png">、または扉の HTML から disabled を消すか CSS を display: none; にしよう。'
        ],
        objects: [
          {
            id: 'rock',
            name: '岩',
            assetKey: 'rock',
            x: 174,
            y: 102,
            w: 46,
            h: 46,
            editable: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'rock.html',
                initialCode: '<img src="rock.png" alt="道にある岩">',
                template: [
                  '<',
                  { id: 'tag', options: ['img', 'p', 'div', 'a'], initial: 'img' },
                  ' ',
                  { id: 'attr', options: ['src', 'href', 'alt', 'class'], initial: 'src' },
                  '="',
                  { id: 'val', options: ['rock.png', 'key.png', 'wall.png', 'bridge.png'], initial: 'rock.png' },
                  '">'
                ],
                choices: [
                  { label: '<img src="key.png">', code: '<img src="key.png" alt="鍵">', correct: true },
                  { label: '<img src="rock.png">', code: '<img src="rock.png" alt="岩">', correct: false },
                  { label: '<img src="wall.png">', code: '<img src="wall.png" alt="壁">', correct: false },
                  { label: '<img href="key.png">', code: '<img href="key.png" alt="鍵">', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'rock.css',
                initialCode: '.rock {\n  display: flex;\n  opacity: 1;\n}',
                template: [
                  '.rock {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0', '0.3'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.rock {\n  display: none;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.rock {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'opacity: 0.3;', code: '.rock {\n  display: flex;\n  opacity: 0.3;\n}', correct: false },
                  { label: 'display: flex;', code: '.rock {\n  display: flex;\n  opacity: 1;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'door',
            name: '施錠された扉',
            assetKey: 'door',
            x: 332,
            y: 94,
            w: 46,
            h: 50,
            editable: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'door.html',
                initialCode: '<button disabled data-need="key.png">扉ロック</button>',
                template: [
                  '<',
                  { id: 'tag', options: ['button', 'div', 'span'], initial: 'button' },
                  ' ',
                  { id: 'attr', options: ['disabled', '（なし）', 'readonly', 'enabled'], initial: 'disabled' },
                  '>扉ロック',
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '<button>扉ロック</button>', code: '<button>扉ロック</button>', correct: true },
                  { label: '<button disabled>', code: '<button disabled>扉ロック</button>', correct: false },
                  { label: '<button enabled>', code: '<button enabled>扉ロック</button>', correct: false },
                  { label: '<div class="door">', code: '<div class="door">扉ロック</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'door.css',
                initialCode: '.door {\n  display: flex;\n  opacity: 1;\n}',
                template: [
                  '.door {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.door {\n  display: none;\n  opacity: 1;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.door {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'display: flex;', code: '.door {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0.4;', code: '.door {\n  display: flex;\n  opacity: 0.4;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '案内の看板',
            assetKey: 'sign',
            x: 40,
            y: 20,
            w: 38,
            h: 38,
            signMessage: '岩を鍵に変えるか、扉そのもののコードを調べてみよう。',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                readOnly: true,
                readOnlyCode: '<p class="sign">扉は鍵でも解除スイッチでも開くらしい。</p>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'sign.css',
                readOnly: true,
                readOnlyCode: '.sign {\n  color: #92400e;\n}'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 2. 深い谷を渡る（font-size / 文字増量 / transform: scaleX）
    // ----------------------------------------------------------------
    {
      id: 'hc-02-bridge-size',
      course: 'htmlcss',
      mechanic: 'bridge-valley',
      kicker: 'HTML & CSS',
      title: '深い谷を渡る',
      desc: '谷の向こう岸まで届く橋を作って渡ろう。',
      solutions: [
        {
          id: 'font-size',
          title: '文字サイズで巨大化架橋',
          desc: '横棒「ー」を font-size: 220px; で巨大化して橋を架ける。',
          codeHint: 'font-size: 220px;'
        },
        {
          id: 'repeat-chars',
          title: '横棒を増やして架橋',
          desc: 'HTML の文字列を「ーーーーーーー」に増やして橋を伸ばす。',
          codeHint: '<span class="bridge">ーーーーーーー</span>'
        },
        {
          id: 'scale-x',
          title: '横スケールで引き伸ばし',
          desc: '横棒「ー」を transform: scaleX(10); で横に引き伸ばす。',
          codeHint: 'transform: scaleX(10);'
        }
      ],
      puzzle: {
        mission: '深い谷に橋を架けてゴール（G）へ向かおう。',
        startPos: { x: 38, y: 106 },
        goalRect: { x: 334, y: 98, w: 46, h: 48 },
        defaultSelectedObjId: 'bridge',
        hints: [
          'まず橋の HTML にすき間のない横棒（ー）を入れてみよう。',
          '「ー」を伸ばす方法は font-size を大きくする・文字数を増やす・transform で横拡大の 3 通りある。',
          'HTML を「ーーーーーーー」にするか、「ー」＋ font-size: 220px; または transform: scaleX(10); を試そう。'
        ],
        objects: [
          {
            id: 'bridge',
            name: '橋',
            assetKey: 'bridgeItem',
            x: 112,
            y: 100,
            w: 184,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'bridge.html',
                initialCode: '<span class="bridge"> </span>',
                template: [
                  '<',
                  { id: 'tag', options: ['span', 'p', 'div'], initial: 'span' },
                  ' class="bridge">',
                  { id: 'text', options: ['（空白）', 'ー', 'ーーーーーーー', '・', '○'], initial: '（空白）' },
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: 'ー（1本）', code: '<span class="bridge">ー</span>', correct: true },
                  { label: 'ーーーーーーー（長い橋）', code: '<span class="bridge">ーーーーーーー</span>', correct: true },
                  { label: '・・・（すき間あり）', code: '<span class="bridge">・・・</span>', correct: false },
                  { label: '（空白）', code: '<span class="bridge"> </span>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'bridge.css',
                initialCode: '.bridge {\n  font-size: 24px;\n  transform: scaleX(1);\n}',
                template: [
                  '.bridge {\n  ',
                  { id: 'prop', options: ['font-size', 'font-color', 'padding'], initial: 'font-size' },
                  ': ',
                  { id: 'size', options: ['24px', '80px', '220px'], initial: '24px' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['scaleX(1)', 'scaleX(3)', 'scaleX(10)'], initial: 'scaleX(1)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'font-size: 220px;', code: '.bridge {\n  font-size: 220px;\n  transform: scaleX(1);\n}', correct: true },
                  { label: 'transform: scaleX(10);', code: '.bridge {\n  font-size: 24px;\n  transform: scaleX(10);\n}', correct: true },
                  { label: 'font-size: 24px;', code: '.bridge {\n  font-size: 24px;\n  transform: scaleX(1);\n}', correct: false },
                  { label: 'font-color: 220px;', code: '.bridge {\n  font-color: 220px;\n  transform: scaleX(1);\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '案内札',
            assetKey: 'sign',
            x: 30,
            y: 18,
            w: 38,
            h: 38,
            signMessage: '足元が途切れると谷に落ちる。文字の形と長さに注意！',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                readOnly: true,
                readOnlyCode: '<div class="sign">\n  <p>横棒で橋を架けて渡ろう。</p>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'sign.css',
                readOnly: true,
                readOnlyCode: '.sign {\n  color: #92400e;\n}'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 3. 飲み込まれた通路（閉じタグ忘れデバッグ）
    // ----------------------------------------------------------------
    {
      id: 'hc-03-unclosed-tag',
      course: 'htmlcss',
      mechanic: 'unclosed-wall',
      kicker: 'HTMLデバッグ',
      title: '飲み込まれた通路',
      desc: '赤い壁のタグが閉じておらず下の通路まで飲み込んでいる。コードを直して進もう。',
      solutions: [
        {
          id: 'close-div',
          title: '</div> で正しく閉じる',
          desc: '壁タグの閉じ忘れを </div> に修正して通路を分離する。',
          codeHint: '<div class="wall">壁</div>'
        },
        {
          id: 'tag-match',
          title: '別タグで開始・終了を統一',
          desc: '壁を <section>...</section> 等の一致するタグ対に書き換えて分離する。',
          codeHint: '<section class="wall">壁</section>'
        },
        {
          id: 'wall-vanish',
          title: '分離した壁ごと消去',
          desc: '壁タグを閉じて通路を救出したうえで .wall { display: none; } にする。',
          codeHint: '.wall { display: none; }'
        }
      ],
      puzzle: {
        mission: '通路を解放してゴール（G）へ向かおう。',
        startPos: { x: 34, y: 100 },
        goalRect: { x: 334, y: 116, w: 46, h: 50 },
        defaultSelectedObjId: 'passage',
        hints: [
          '壁タグが閉じられていないため、後ろの通路まで壁の内側に入っている。',
          'passage.html の壁の閉じタグを </div> や <section>...</section> のように開始タグと一致させよう。',
          '壁を分離した後なら .wall { display: none; } で上の壁ごと消して進むこともできる。'
        ],
        objects: [
          {
            id: 'passage',
            name: '壁と通路',
            assetKey: 'wall',
            x: 136,
            y: 14,
            w: 128,
            h: 192,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'passage.html',
                initialCode: '<div class="wall">\n  壁\n<div>\n<div class="gate">\n  通路\n</div>',
                template: [
                  '<',
                  { id: 'wallTag', options: ['div', 'section', 'p'], initial: 'div' },
                  ' class="wall">\n  壁\n',
                  { id: 'wallClose', options: ['<div>', '</div>', '</section>', '</p>', '<div/>'], initial: '<div>' },
                  '\n<div class="gate">\n  通路\n',
                  { id: 'gateClose', options: ['</div>', '<div>', '</span>'], initial: '</div>' }
                ],
                choices: [
                  { label: '</div> で閉じる', code: '<div class="wall">\n  壁\n</div>\n<div class="gate">\n  通路\n</div>', correct: true },
                  { label: '<section>...</section> に統一', code: '<section class="wall">\n  壁\n</section>\n<div class="gate">\n  通路\n</div>', correct: true },
                  { label: '<div> のまま', code: '<div class="wall">\n  壁\n<div>\n<div class="gate">\n  通路\n</div>', correct: false },
                  { label: '<div/> にする', code: '<div class="wall">\n  壁\n<div/>\n<div class="gate">\n  通路\n</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'passage.css',
                initialCode: '.wall {\n  display: flex;\n  opacity: 1;\n}\n.gate {\n  display: flex;\n}',
                template: [
                  '.wall {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n}\n.gate {\n  display: ',
                  { id: 'gateDisp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n}'
                ],
                choices: [
                  { label: '.wall { display: none; }', code: '.wall {\n  display: none;\n  opacity: 1;\n}\n.gate {\n  display: flex;\n}', correct: true },
                  { label: '.wall { opacity: 0; }', code: '.wall {\n  display: flex;\n  opacity: 0;\n}\n.gate {\n  display: flex;\n}', correct: false },
                  { label: '.wall { display: flex; }', code: '.wall {\n  display: flex;\n  opacity: 1;\n}\n.gate {\n  display: flex;\n}', correct: false },
                  { label: '.gate { display: none; }', code: '.wall {\n  display: flex;\n  opacity: 1;\n}\n.gate {\n  display: none;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '注意の看板',
            assetKey: 'sign',
            x: 28,
            y: 16,
            w: 38,
            h: 38,
            signMessage: '壁の枠が下の通路まで飲み込んでいるようだ。閉じタグを確認しよう。',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                readOnly: true,
                readOnlyCode: '<p class="sign">開始タグと閉じタグを対応させよう。</p>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'sign.css',
                readOnly: true,
                readOnlyCode: '.sign {\n  color: #92400e;\n}'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 4. 壊れた信号機（信号修理 / 車列消去 / 車を枕に差し替え）
    // ----------------------------------------------------------------
    {
      id: 'hc-04-traffic-signal',
      course: 'htmlcss',
      mechanic: 'traffic-signal',
      kicker: 'CSSデバッグ',
      title: '壊れた信号機',
      desc: '暴走する車列を止めるか無力化して交差点を渡ろう。',
      solutions: [
        {
          id: 'fix-signal',
          title: '三色信号を修理して停止',
          desc: '.lamp-red を background-color: red;、.lamp-blue を gray にして車を止める。',
          codeHint: 'background-color: red;'
        },
        {
          id: 'car-vanish',
          title: '車列を display: none で消去',
          desc: '車列の CSS を display: none; にして道路を空にする。',
          codeHint: '.car-lane { display: none; }'
        },
        {
          id: 'car-soft',
          title: '車を枕・羽根へ差し替え',
          desc: '車の HTML で src="pillow.png" に変えてぶつかっても無害にする。',
          codeHint: '<img src="pillow.png">'
        }
      ],
      puzzle: {
        mission: '道路を渡ってゴール（G）へ向かおう。',
        startPos: { x: 183, y: 18 },
        goalRect: { x: 177, y: 166, w: 46, h: 44 },
        defaultSelectedObjId: 'signal',
        hints: [
          '信号機だけでなく「暴走車列」もクリックして編集できるぞ。',
          '信号機の font-color は無効プロパティ。background-color で赤点灯＋青消灯しよう。',
          '車を display: none; で消すか、src="pillow.png" に変えても安全に渡れる！'
        ],
        objects: [
          {
            id: 'signal',
            name: '三色信号機',
            assetKey: 'signal',
            x: 20,
            y: 16,
            w: 92,
            h: 36,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'signal.html',
                readOnly: true,
                readOnlyCode: '<div class="traffic-light">\n  <span class="lamp-red">赤</span>\n  <span class="lamp-yellow">黄</span>\n  <span class="lamp-blue">青</span>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'signal.css',
                initialCode: '.lamp-red {\n  font-color: red;\n}\n.lamp-blue {\n  background-color: blue;\n}',
                template: [
                  '.lamp-red {\n  ',
                  { id: 'rProp', options: ['font-color', 'color', 'background-color', 'bg-color'], initial: 'font-color' },
                  ': ',
                  { id: 'rVal', options: ['red', 'gray', 'yellow', 'blue'], initial: 'red' },
                  ';\n}\n.lamp-blue {\n  ',
                  { id: 'bProp', options: ['background-color', 'font-color', 'color'], initial: 'background-color' },
                  ': ',
                  { id: 'bVal', options: ['blue', 'gray', 'red', 'yellow'], initial: 'blue' },
                  ';\n}'
                ],
                choices: [
                  { label: '赤: background-color: red / 青: gray', code: '.lamp-red {\n  background-color: red;\n}\n.lamp-blue {\n  background-color: gray;\n}', correct: true },
                  { label: '赤: font-color: red / 青: gray', code: '.lamp-red {\n  font-color: red;\n}\n.lamp-blue {\n  background-color: gray;\n}', correct: false },
                  { label: '赤: color: red / 青: gray', code: '.lamp-red {\n  color: red;\n}\n.lamp-blue {\n  background-color: gray;\n}', correct: false },
                  { label: '赤: background-color: red / 青: blue', code: '.lamp-red {\n  background-color: red;\n}\n.lamp-blue {\n  background-color: blue;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'car',
            name: '暴走車列',
            assetKey: 'car',
            x: 300,
            y: 98,
            w: 46,
            h: 40,
            editable: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'car.html',
                initialCode: '<img src="car.png" alt="車">',
                template: [
                  '<img src="',
                  { id: 'val', options: ['car.png', 'pillow.png', 'feather.png', 'rock.png'], initial: 'car.png' },
                  '" alt="車">'
                ],
                choices: [
                  { label: '<img src="pillow.png">', code: '<img src="pillow.png" alt="枕">', correct: true },
                  { label: '<img src="car.png">', code: '<img src="car.png" alt="車">', correct: false },
                  { label: '<img src="rock.png">', code: '<img src="rock.png" alt="岩">', correct: false },
                  { label: '<img src="wall.png">', code: '<img src="wall.png" alt="壁">', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'car.css',
                initialCode: '.car-lane {\n  display: flex;\n  opacity: 1;\n}',
                template: [
                  '.car-lane {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.car-lane {\n  display: none;\n  opacity: 1;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.car-lane {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'display: flex;', code: '.car-lane {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0.4;', code: '.car-lane {\n  display: flex;\n  opacity: 0.4;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '横断注意の看板',
            assetKey: 'sign',
            x: 326,
            y: 18,
            w: 38,
            h: 38,
            signMessage: '赤ランプが光らない…あるいは車自体をどうにかできないか？',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'notice.html',
                readOnly: true,
                readOnlyCode: '<p class="notice">赤信号で止まれ。</p>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'notice.css',
                readOnly: true,
                readOnlyCode: '.notice {\n  color: red;\n}'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 5. 呪いのトゲ罠（コメントアウト / display:none / scale(0)）
    // ----------------------------------------------------------------
    {
      id: 'hc-05-comment-trap',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'trap',
      kicker: 'HTML & CSS',
      title: '呪いのトゲ罠',
      desc: '通路を塞ぐトゲ罠を無効化してゴールへ進もう。',
      solutions: [
        {
          id: 'comment-out',
          title: 'HTMLコメントで封印',
          desc: '<!-- ... --> でトゲ罠のHTMLをコメントアウトして無効化する。',
          codeHint: '<!-- <div class="trap">トゲ</div> -->'
        },
        {
          id: 'vanish',
          title: 'display: none で消去',
          desc: 'CSS で display: none; を指定してトゲを消す。',
          codeHint: 'display: none;'
        },
        {
          id: 'shrink',
          title: 'scale(0) で極小化',
          desc: 'transform: scale(0); でトゲを極小サイズにして無力化する。',
          codeHint: 'transform: scale(0);'
        }
      ],
      puzzle: {
        mission: 'トゲ罠を突破してゴール（G）へ向かおう。',
        startPos: { x: 36, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'trap',
        hints: [
          'トゲ罠の HTML タブと CSS タブの両方を見てみよう。',
          'HTML コメント <!-- ... --> で要素を無効化できるほか、CSS の消去・縮小も有効だ。',
          '<!-- <div class="trap">トゲ</div> --> ／ display: none; ／ transform: scale(0); のいずれかを反映しよう。'
        ],
        evaluate: function (vals, helpers) {
          const html = vals['trap:html'] || '';
          const css = helpers.extractCss(vals['trap:css'] || '');
          if (helpers.isCommentedOut(html)) {
            return { passable: true, solutionId: 'comment-out', visual: { mode: 'commented' }, statusLabel: 'コメント封印済' };
          }
          if (isDisplayNone(css)) {
            return { passable: true, solutionId: 'vanish', visual: { mode: 'hidden' }, statusLabel: '消滅' };
          }
          if (hasDecl(css, 'transform', /scale(?:3d|x|y)?\s*\(\s*0(?:\.0+)?\s*(?:,\s*0(?:\.0+)?\s*)*\)/i)) {
            return { passable: true, solutionId: 'shrink', visual: { mode: 'shrunk' }, statusLabel: '極小化' };
          }
          const transparent = isOpacityZero(css);
          return {
            passable: false,
            solutionId: null,
            visual: { mode: transparent ? 'transparent' : 'solid' },
            statusLabel: 'トゲ罠',
            blockMsg: transparent ? '透明にしただけで見えないトゲに刺さった！' : 'トゲ罠が通路を塞いでいる！'
          };
        },
        objects: [
          {
            id: 'trap',
            name: 'トゲ罠',
            assetKey: 'trap',
            x: 164,
            y: 12,
            w: 72,
            h: 196,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'trap.html',
                initialCode: '<div class="trap">トゲ罠</div>',
                template: [
                  { id: 'pre', options: ['（なし）', '<!-- ', '// ', '/* '], initial: '（なし）' },
                  '<div class="trap">トゲ罠</div>',
                  { id: 'post', options: ['（なし）', ' -->', ' */'], initial: '（なし）' }
                ],
                choices: [
                  { label: '<!-- コメントアウト -->', code: '<!-- <div class="trap">トゲ罠</div> -->', correct: true },
                  { label: '<div class="trap">', code: '<div class="trap">トゲ罠</div>', correct: false },
                  { label: '// スラッシュ', code: '// <div class="trap">トゲ罠</div>', correct: false },
                  { label: '/* CSSコメント */', code: '/* <div class="trap">トゲ罠</div> */', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'trap.css',
                initialCode: '.trap {\n  display: flex;\n  opacity: 1;\n  transform: scale(1);\n}',
                template: [
                  '.trap {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['scale(1)', 'scale(0.8)', 'scale(0)'], initial: 'scale(1)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.trap {\n  display: none;\n  opacity: 1;\n  transform: scale(1);\n}', correct: true },
                  { label: 'transform: scale(0);', code: '.trap {\n  display: flex;\n  opacity: 1;\n  transform: scale(0);\n}', correct: true },
                  { label: 'opacity: 0;', code: '.trap {\n  display: flex;\n  opacity: 0;\n  transform: scale(1);\n}', correct: false },
                  { label: 'transform: scale(0.8);', code: '.trap {\n  display: flex;\n  opacity: 1;\n  transform: scale(0.8);\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '警告の看板',
            assetKey: 'sign',
            x: 28,
            y: 16,
            w: 38,
            h: 38,
            signMessage: 'HTMLのコメントは <!-- と --> で囲む。opacity: 0 だと刺さるぞ。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'hint.html', readOnly: true, readOnlyCode: '<p>HTMLコメントで要素を無効化できる。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'hint.css', readOnly: true, readOnlyCode: '/* CSSコメントはHTMLには効かない */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 6. 閉ざされたゲートスイッチ（disabled解除 / display:none / translateY）
    // ----------------------------------------------------------------
    {
      id: 'hc-06-button-gate',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'gate-btn',
      kicker: 'HTML & CSS',
      title: '鉄格子の開閉スイッチ',
      desc: '無効化されたスイッチを有効にするか、鉄格子自体を動かして進もう。',
      solutions: [
        {
          id: 'enable-btn',
          title: 'スイッチの disabled を削除',
          desc: '<button> から disabled 属性を取り除いてゲートを開ける。',
          codeHint: '<button>ゲートを開く</button>'
        },
        {
          id: 'gate-lift',
          title: 'translateY でゲートを持ち上げ',
          desc: 'ゲートの CSS に transform: translateY(-160px); を指定して上へ退かす。',
          codeHint: 'transform: translateY(-160px);'
        },
        {
          id: 'gate-vanish',
          title: 'ゲートを display: none で消去',
          desc: 'ゲートに display: none; を指定して消してしまう。',
          codeHint: 'display: none;'
        }
      ],
      puzzle: {
        mission: '鉄格子を開けてゴール（G）へ向かおう。',
        startPos: { x: 36, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'switchBtn',
        hints: [
          'スイッチの <button> にある属性を確認してみよう。',
          'disabled="false" や enabled ではボタンは有効にならない。属性自体を削除しよう。',
          'または鉄格子の CSS で display: none; や transform: translateY(-160px); を使っても突破できる。'
        ],
        evaluate: function (vals, helpers) {
          const btnTag = helpers.parseHtmlTag(vals['switchBtn:html'] || '');
          const gateCss = helpers.extractCss(vals['gate:css'] || '');
          const attrs = btnTag.attrs || {};
          const btnValid =
            btnTag.tag === 'button' &&
            !Object.prototype.hasOwnProperty.call(attrs, 'disabled') &&
            !Object.prototype.hasOwnProperty.call(attrs, 'enabled') &&
            !Object.prototype.hasOwnProperty.call(attrs, 'readonly');

          if (btnValid) {
            return { passable: true, solutionId: 'enable-btn', visual: { btnUnlocked: true, gateMode: 'opened' }, statusLabel: 'スイッチ開放' };
          }
          if (isDisplayNone(gateCss)) {
            return { passable: true, solutionId: 'gate-vanish', visual: { btnUnlocked: false, gateMode: 'hidden' }, statusLabel: '消滅' };
          }
          const tyMatch = helpers.extractLastCssValue(gateCss, 'transform').match(/translateY\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          if (tyMatch && Math.abs(parseFloat(tyMatch[1])) >= 120) {
            return { passable: true, solutionId: 'gate-lift', visual: { btnUnlocked: false, gateMode: 'lifted' }, statusLabel: 'ゲート上昇' };
          }
          const transparent = isOpacityZero(gateCss);
          return {
            passable: false,
            solutionId: null,
            visual: { btnUnlocked: false, gateMode: transparent ? 'transparent' : 'locked' },
            statusLabel: '鉄格子',
            blockMsg: transparent ? '透明な鉄格子にぶつかった！' : '鉄格子が閉まっていて進めない。'
          };
        },
        objects: [
          {
            id: 'switchBtn',
            name: '開閉スイッチ',
            assetKey: 'switchBtn',
            x: 84,
            y: 34,
            w: 62,
            h: 40,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'switch.html',
                initialCode: '<button disabled>ゲートを開く</button>',
                template: [
                  '<',
                  { id: 'tag', options: ['button', 'div', 'p'], initial: 'button' },
                  ' ',
                  { id: 'attr', options: ['disabled', '（なし）', 'enabled', 'readonly'], initial: 'disabled' },
                  '>ゲートを開く',
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '<button>ゲートを開く</button>', code: '<button>ゲートを開く</button>', correct: true },
                  { label: '<button disabled>', code: '<button disabled>ゲートを開く</button>', correct: false },
                  { label: '<button enabled>', code: '<button enabled>ゲートを開く</button>', correct: false },
                  { label: '<button disabled="false">', code: '<button disabled="false">ゲートを開く</button>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'switch.css',
                readOnly: true,
                readOnlyCode: '.switch-btn {\n  cursor: pointer;\n}'
              }
            ]
          },
          {
            id: 'gate',
            name: '鉄格子ゲート',
            assetKey: 'gate',
            x: 196,
            y: 12,
            w: 54,
            h: 196,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'gate.html',
                readOnly: true,
                readOnlyCode: '<div class="gate">鉄格子</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'gate.css',
                initialCode: '.gate {\n  display: flex;\n  transform: translateY(0px);\n}',
                template: [
                  '.gate {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['translateY(0px)', 'translateY(-40px)', 'translateY(-160px)'], initial: 'translateY(0px)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: translateY(-160px);', code: '.gate {\n  display: flex;\n  transform: translateY(-160px);\n}', correct: true },
                  { label: 'display: none;', code: '.gate {\n  display: none;\n  transform: translateY(0px);\n}', correct: true },
                  { label: 'opacity: 0;', code: '.gate {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'translateY(-40px);', code: '.gate {\n  display: flex;\n  transform: translateY(-40px);\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 7. Flexbox 床スイッチ（justify-content / row-reverse / margin-left: auto）
    // ----------------------------------------------------------------
    {
      id: 'hc-07-flex-switch',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'flex-switch',
      kicker: 'CSS Flexbox',
      title: '右端の床スイッチ',
      desc: '木箱を右端の床スイッチまで移動させて扉を開けよう。',
      solutions: [
        {
          id: 'flex-end',
          title: 'justify-content: flex-end で右寄せ',
          desc: 'トラックを display: flex; justify-content: flex-end; にして箱を右端へ寄せる。',
          codeHint: 'display: flex; justify-content: flex-end;'
        },
        {
          id: 'row-reverse',
          title: 'flex-direction: row-reverse で反転',
          desc: 'display: flex; flex-direction: row-reverse; で並び順を右起点にする。',
          codeHint: 'display: flex; flex-direction: row-reverse;'
        },
        {
          id: 'margin-auto',
          title: '箱の margin-left: auto で押し出し',
          desc: 'Flexコンテナ内の箱に margin-left: auto; を付けて右端へ押し出す。',
          codeHint: 'margin-left: auto;'
        }
      ],
      puzzle: {
        mission: '箱を右端スイッチに乗せて扉を開け、ゴール（G）へ向かおう。',
        startPos: { x: 34, y: 152 },
        goalRect: { x: 334, y: 144, w: 46, h: 48 },
        defaultSelectedObjId: 'track',
        hints: [
          'まず箱が入っている「レール（.track）」の display が block のままだと Flexbox が効かないぞ。',
          'display: flex; にしたうえで、justify-content: flex-end; または flex-direction: row-reverse; を試そう。',
          '箱（.box）側に margin-left: auto; を指定しても（親が flex なら）右端へ押し出せる！'
        ],
        evaluate: function (vals, helpers) {
          const trackCss = helpers.extractCss(vals['track:css'] || '');
          const boxCss = helpers.extractCss(vals['box:css'] || '');
          const isFlex = isFlexDisplay(trackCss);
          const jc = helpers.extractLastCssValue(trackCss, 'justify-content').toLowerCase();
          const fd = helpers.extractLastCssValue(trackCss, 'flex-direction').toLowerCase();
          const ml = helpers.extractLastCssValue(boxCss, 'margin-left').toLowerCase();

          if (isFlex && /^(flex-end|end|right)$/.test(jc) && fd !== 'row-reverse') {
            return { passable: true, solutionId: 'flex-end', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          if (isFlex && fd === 'row-reverse' && !/^(flex-end|end|right|center)$/.test(jc)) {
            return { passable: true, solutionId: 'row-reverse', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          if (isFlex && ml === 'auto') {
            return { passable: true, solutionId: 'margin-auto', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { alignedRight: false },
            statusLabel: '施錠中',
            blockMsg: !isFlex ? 'display: flex; が有効でないため箱が動いていない。' : '箱がまだ右端のスイッチに届いていない。'
          };
        },
        objects: [
          {
            id: 'track',
            name: '箱のレール',
            assetKey: 'box',
            x: 34,
            y: 18,
            w: 332,
            h: 64,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'track.html',
                readOnly: true,
                readOnlyCode: '<div class="track">\n  <div class="box">箱</div>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'track.css',
                initialCode: '.track {\n  display: block;\n  justify-content: flex-start;\n  flex-direction: row;\n}',
                template: [
                  '.track {\n  display: ',
                  { id: 'disp', options: ['block', 'flex', 'inline'], initial: 'block' },
                  ';\n  justify-content: ',
                  { id: 'jc', options: ['flex-start', 'center', 'flex-end'], initial: 'flex-start' },
                  ';\n  flex-direction: ',
                  { id: 'fd', options: ['row', 'row-reverse'], initial: 'row' },
                  ';\n}'
                ],
                choices: [
                  { label: 'flex + justify-content: flex-end;', code: '.track {\n  display: flex;\n  justify-content: flex-end;\n  flex-direction: row;\n}', correct: true },
                  { label: 'flex + flex-direction: row-reverse;', code: '.track {\n  display: flex;\n  justify-content: flex-start;\n  flex-direction: row-reverse;\n}', correct: true },
                  { label: 'display: flex;（初期左寄せ）', code: '.track {\n  display: flex;\n  justify-content: flex-start;\n  flex-direction: row;\n}', correct: false },
                  { label: 'block + flex-end（無効）', code: '.track {\n  display: block;\n  justify-content: flex-end;\n  flex-direction: row;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'box',
            name: '木箱',
            assetKey: 'box',
            x: 42,
            y: 28,
            w: 44,
            h: 44,
            editable: true,
            isVirtualTarget: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'box.html',
                readOnly: true,
                readOnlyCode: '<div class="box">箱</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'box.css',
                initialCode: '.box {\n  margin-left: 0px;\n}',
                template: [
                  '.box {\n  margin-left: ',
                  { id: 'ml', options: ['0px', '40px', 'auto'], initial: '0px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'margin-left: auto;', code: '.box {\n  margin-left: auto;\n}', correct: true },
                  { label: 'margin-left: 40px;', code: '.box {\n  margin-left: 40px;\n}', correct: false },
                  { label: 'margin-left: 0px;', code: '.box {\n  margin-left: 0px;\n}', correct: false },
                  { label: 'margin-right: auto;', code: '.box {\n  margin-right: auto;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 8. 溢れる濁流（overflow: hidden / display: none / height: 0px）
    // ----------------------------------------------------------------
    {
      id: 'hc-08-overflow-flood',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'flood',
      kicker: 'CSS ボックス',
      title: '溢れる濁流を止めろ',
      desc: '水槽から通路へ溢れ出した濁流を止めてゴールへ渡ろう。',
      solutions: [
        {
          id: 'overflow-hidden',
          title: '水槽を overflow: hidden で堰き止め',
          desc: '親の水槽に overflow: hidden;（または clip）を設定して溢れを止める。',
          codeHint: 'overflow: hidden;'
        },
        {
          id: 'water-vanish',
          title: '濁流を display: none で消去',
          desc: '濁流要素に display: none; を指定して消す。',
          codeHint: '.water { display: none; }'
        },
        {
          id: 'water-drain',
          title: '濁流の height: 0px で干上がらせる',
          desc: '濁流の高さを height: 0px; にして通路から水を引く。',
          codeHint: 'height: 0px;'
        }
      ],
      puzzle: {
        mission: '溢れた濁流を止めてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 122 },
        goalRect: { x: 334, y: 116, w: 46, h: 50 },
        defaultSelectedObjId: 'tank',
        hints: [
          '上の水槽（.tank）から水（.water）がはみ出して通路を塞いでいる。',
          'はみ出しを切り取る CSS プロパティ overflow を水槽に設定してみよう。',
          '水槽に overflow: hidden; ／ 濁流に display: none; または height: 0px; の 3 通りで突破可能！'
        ],
        evaluate: function (vals, helpers) {
          const tankCss = helpers.extractCss(vals['tank:css'] || '');
          const waterCss = helpers.extractCss(vals['water:css'] || '');
          const ov = helpers.extractLastCssValue(tankCss, 'overflow').toLowerCase();
          const hVal = helpers.extractLastCssValue(waterCss, 'height').toLowerCase();
          if (ov === 'hidden' || ov === 'clip') {
            return { passable: true, solutionId: 'overflow-hidden', visual: { floodMode: 'clipped' }, statusLabel: '堰き止め済' };
          }
          if (isDisplayNone(waterCss)) {
            return { passable: true, solutionId: 'water-vanish', visual: { floodMode: 'hidden' }, statusLabel: '水消滅' };
          }
          if (/^0+(?:\.0+)?(?:px|%|em|rem|vh)?$/.test(hVal)) {
            return { passable: true, solutionId: 'water-drain', visual: { floodMode: 'drained' }, statusLabel: '干上がった' };
          }
          const transparent = isOpacityZero(waterCss);
          return {
            passable: false,
            solutionId: null,
            visual: { floodMode: transparent ? 'transparent' : 'flooding' },
            statusLabel: '濁流',
            blockMsg: transparent ? '透明な水に足を取られた！' : '溢れた濁流が激しくて通れない！'
          };
        },
        objects: [
          {
            id: 'tank',
            name: '水槽コンテナ',
            assetKey: 'water',
            x: 146,
            y: 12,
            w: 108,
            h: 58,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'tank.html',
                readOnly: true,
                readOnlyCode: '<div class="tank">\n  <div class="water">濁流</div>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'tank.css',
                initialCode: '.tank {\n  height: 58px;\n  overflow: visible;\n}',
                template: [
                  '.tank {\n  height: 58px;\n  overflow: ',
                  { id: 'ov', options: ['visible', 'hidden', 'clip'], initial: 'visible' },
                  ';\n}'
                ],
                choices: [
                  { label: 'overflow: hidden;', code: '.tank {\n  height: 58px;\n  overflow: hidden;\n}', correct: true },
                  { label: 'overflow: visible;', code: '.tank {\n  height: 58px;\n  overflow: visible;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.tank {\n  height: 58px;\n  opacity: 0;\n}', correct: false },
                  { label: 'display: block;', code: '.tank {\n  height: 58px;\n  display: block;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'water',
            name: '溢れる濁流',
            assetKey: 'water',
            x: 146,
            y: 70,
            w: 108,
            h: 138,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'water.html',
                readOnly: true,
                readOnlyCode: '<div class="water">溢れる濁流</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'water.css',
                initialCode: '.water {\n  display: block;\n  height: 180px;\n}',
                template: [
                  '.water {\n  display: ',
                  { id: 'disp', options: ['block', 'none'], initial: 'block' },
                  ';\n  height: ',
                  { id: 'h', options: ['180px', '120px', '0px'], initial: '180px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.water {\n  display: none;\n  height: 180px;\n}', correct: true },
                  { label: 'height: 0px;', code: '.water {\n  display: block;\n  height: 0px;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.water {\n  display: block;\n  opacity: 0;\n}', correct: false },
                  { label: 'height: 180px;', code: '.water {\n  display: block;\n  height: 180px;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 9. 密集トゲ通路（gap / space-between / display:none）
    // ----------------------------------------------------------------
    {
      id: 'hc-09-gap-spikes',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'gap-spikes',
      kicker: 'CSS Flexbox',
      title: '密集トゲの隙間',
      desc: '縦に密集したトゲの間隔を広げて中央をすり抜けよう。',
      solutions: [
        {
          id: 'flex-gap',
          title: 'gap でトゲの間隔を広げる',
          desc: '親に display: flex; gap: 56px; を指定して通れる隙間を作る。',
          codeHint: 'display: flex; gap: 56px;'
        },
        {
          id: 'space-between',
          title: 'justify-content: space-between で両端分離',
          desc: 'トゲを上下の端へ離して中央に安全な通路を作る。',
          codeHint: 'justify-content: space-between;'
        },
        {
          id: 'spikes-vanish',
          title: 'トゲ列を display: none で消去',
          desc: 'トゲ列そのものを display: none; で消してしまう。',
          codeHint: 'display: none;'
        }
      ],
      puzzle: {
        mission: '密集したトゲの間を抜けてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 94 },
        goalRect: { x: 334, y: 88, w: 46, h: 48 },
        defaultSelectedObjId: 'spikes',
        hints: [
          'トゲは縦並びの Flex コンテナ（flex-direction: column）に入っている。',
          '要素同士のすき間を広げる gap や、両端配置にする justify-content: space-between が使えるぞ。',
          'gap: 56px; ／ justify-content: space-between; ／ display: none; の 3 通りで突破できる！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['spikes:css'] || '');
          if (isDisplayNone(css)) {
            return { passable: true, solutionId: 'spikes-vanish', visual: { spikeMode: 'hidden' }, statusLabel: 'トゲ消滅' };
          }
          const isFlex = isFlexDisplay(css);
          const gapMatch = helpers.extractLastCssValue(css, 'gap').match(/^(\d+(?:\.\d+)?)px$/i);
          const jc = helpers.extractLastCssValue(css, 'justify-content').toLowerCase();
          if (isFlex && gapMatch && parseFloat(gapMatch[1]) >= 48) {
            return { passable: true, solutionId: 'flex-gap', visual: { spikeMode: 'gapped' }, statusLabel: '隙間確保' };
          }
          if (isFlex && (jc === 'space-between' || jc === 'space-around')) {
            return { passable: true, solutionId: 'space-between', visual: { spikeMode: 'spread' }, statusLabel: '上下分離' };
          }
          const transparent = isOpacityZero(css);
          return {
            passable: false,
            solutionId: null,
            visual: { spikeMode: transparent ? 'transparent' : 'packed' },
            statusLabel: '密集トゲ',
            blockMsg: transparent ? '見えないトゲが密集していて通れない！' : 'トゲ同士の隙間が狭すぎて通れない！'
          };
        },
        objects: [
          {
            id: 'spikes',
            name: 'トゲの列',
            assetKey: 'trap',
            x: 168,
            y: 12,
            w: 64,
            h: 196,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'spikes.html',
                readOnly: true,
                readOnlyCode: '<div class="spikes">\n  <span>▲</span>\n  <span>▲</span>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'spikes.css',
                initialCode: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 4px;\n}',
                template: [
                  '.spikes {\n  display: ',
                  { id: 'disp', options: ['flex', 'block', 'none'], initial: 'flex' },
                  ';\n  flex-direction: column;\n  justify-content: ',
                  { id: 'jc', options: ['center', 'flex-start', 'space-between'], initial: 'center' },
                  ';\n  gap: ',
                  { id: 'gap', options: ['4px', '16px', '56px'], initial: '4px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'gap: 56px;', code: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 56px;\n}', correct: true },
                  { label: 'justify-content: space-between;', code: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 4px;\n}', correct: true },
                  { label: 'display: none;', code: '.spikes {\n  display: none;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.spikes {\n  display: flex;\n  opacity: 0;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 10. 壁裏の鍵（鍵 z-index 上昇 / 壁 z-index 下降 / 壁 display:none）
    // ----------------------------------------------------------------
    {
      id: 'hc-10-zindex-key',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'zindex-key',
      kicker: 'CSS レイヤー',
      title: '壁の裏に隠れた鍵',
      desc: '石壁の奥に隠れた鍵の重なり順を操作して手に入れよう。',
      solutions: [
        {
          id: 'key-front',
          title: '鍵の z-index を手前へ',
          desc: '鍵に position: relative; z-index: 20; を指定して壁より手前に出す。',
          codeHint: 'position: relative; z-index: 20;'
        },
        {
          id: 'wall-back',
          title: '壁の z-index を奥へ下げる',
          desc: '壁の z-index を -1 にして鍵より奥へ下げる。',
          codeHint: 'z-index: -1;'
        },
        {
          id: 'wall-vanish',
          title: '石壁を display: none で消去',
          desc: '石壁を display: none; で消して鍵をむき出しにする。',
          codeHint: '.wall { display: none; }'
        }
      ],
      puzzle: {
        mission: '壁の奥の鍵を取り出して扉を開け、ゴール（G）へ向かおう。',
        startPos: { x: 34, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'hiddenKey',
        hints: [
          '鍵が石壁の後ろ（z-index: 1 vs 10）に隠れて取れない。',
          'z-index を効かせるには position が static 以外（relative 等）である必要があるぞ。',
          '鍵を position: relative; z-index: 20; ／ 壁を z-index: -1; ／ 壁を display: none; のどれかで鍵が取れる！'
        ],
        evaluate: function (vals, helpers) {
          const keyCss = helpers.extractCss(vals['hiddenKey:css'] || '');
          const wallCss = helpers.extractCss(vals['coverWall:css'] || '');
          if (isDisplayNone(wallCss)) {
            return { passable: true, solutionId: 'wall-vanish', visual: { keyOnTop: true, wallHidden: true }, statusLabel: '壁消滅' };
          }
          const kPos = (helpers.extractLastCssValue(keyCss, 'position') || 'static').toLowerCase();
          const wPos = (helpers.extractLastCssValue(wallCss, 'position') || 'relative').toLowerCase();
          const kZRaw = parseInt(helpers.extractLastCssValue(keyCss, 'z-index'), 10);
          const wZRaw = parseInt(helpers.extractLastCssValue(wallCss, 'z-index'), 10);
          const keyZ = Number.isFinite(kZRaw) ? kZRaw : 1;
          const wallZ = Number.isFinite(wZRaw) ? wZRaw : 10;

          if (kPos !== 'static' && keyZ > wallZ) {
            return { passable: true, solutionId: 'key-front', visual: { keyOnTop: true, wallHidden: false }, statusLabel: '鍵が手前！' };
          }
          if (wPos !== 'static' && wallZ < 0) {
            return { passable: true, solutionId: 'wall-back', visual: { keyOnTop: true, wallHidden: false }, statusLabel: '壁が奥へ！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { keyOnTop: false, wallHidden: false },
            statusLabel: '鍵が壁裏',
            blockMsg: kPos === 'static' && keyZ > wallZ ? 'position: static のままだと z-index が効かない！' : '鍵が石壁の後ろに隠れて取れない。'
          };
        },
        objects: [
          {
            id: 'hiddenKey',
            name: '隠れた鍵',
            assetKey: 'key',
            x: 170,
            y: 94,
            w: 48,
            h: 48,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'key.html', readOnly: true, readOnlyCode: '<div class="hidden-key">鍵</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'key.css',
                initialCode: '.hidden-key {\n  position: static;\n  z-index: 1;\n}',
                template: [
                  '.hidden-key {\n  position: ',
                  { id: 'pos', options: ['static', 'relative', 'absolute'], initial: 'static' },
                  ';\n  z-index: ',
                  { id: 'z', options: ['1', '5', '20'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'position: relative; z-index: 20;', code: '.hidden-key {\n  position: relative;\n  z-index: 20;\n}', correct: true },
                  { label: 'position: static; z-index: 20;', code: '.hidden-key {\n  position: static;\n  z-index: 20;\n}', correct: false },
                  { label: 'position: relative; z-index: 5;', code: '.hidden-key {\n  position: relative;\n  z-index: 5;\n}', correct: false },
                  { label: 'position: static; z-index: 1;', code: '.hidden-key {\n  position: static;\n  z-index: 1;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'coverWall',
            name: '手前の石壁',
            assetKey: 'wall',
            x: 158,
            y: 80,
            w: 74,
            h: 74,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'wall.html', readOnly: true, readOnlyCode: '<div class="cover-wall">石壁</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'wall.css',
                initialCode: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: 10;\n}',
                template: [
                  '.cover-wall {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  position: relative;\n  z-index: ',
                  { id: 'z', options: ['10', '5', '-1'], initial: '10' },
                  ';\n}'
                ],
                choices: [
                  { label: 'z-index: -1;', code: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: -1;\n}', correct: true },
                  { label: 'display: none;', code: '.cover-wall {\n  display: none;\n  position: relative;\n  z-index: 10;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.cover-wall {\n  display: flex;\n  opacity: 0;\n  z-index: 10;\n}', correct: false },
                  { label: 'z-index: 10;', code: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: 10;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 11. 倒れたハシゴ（rotate(90deg) / rotate(-90deg) / height 伸長）
    // ----------------------------------------------------------------
    {
      id: 'hc-11-rotate-ladder',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'ladder',
      kicker: 'CSS 変形',
      title: '倒れたハシゴを立てろ',
      desc: '横倒しのハシゴを垂直に立てて高い崖の上へ登ろう。',
      solutions: [
        {
          id: 'rotate-90',
          title: 'rotate(90deg) で回転起立',
          desc: 'transform: rotate(90deg); でハシゴを時計回りに立てる。',
          codeHint: 'transform: rotate(90deg);'
        },
        {
          id: 'rotate-neg90',
          title: 'rotate(-90deg) で逆回転起立',
          desc: 'transform: rotate(-90deg); で反時計回りに立てる。',
          codeHint: 'transform: rotate(-90deg);'
        },
        {
          id: 'tall-height',
          title: 'height: 150px で縦に伸ばす',
          desc: 'ハシゴ自体の高さを height: 150px; にして崖上まで届かせる。',
          codeHint: 'height: 150px;'
        }
      ],
      puzzle: {
        mission: 'ハシゴを立てて崖の上のゴール（G）へ向かおう。',
        startPos: { x: 40, y: 162 },
        goalRect: { x: 334, y: 24, w: 46, h: 46 },
        defaultSelectedObjId: 'ladder',
        hints: [
          '今はハシゴが横向き（0deg）で、崖の上に届いていない。',
          '要素を回転させる CSS プロパティは transform: rotate(...deg); だ。',
          'transform: rotate(90deg); ／ rotate(-90deg); ／ height: 150px; の 3 通りで崖上へ登れる！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['ladder:css'] || '');
          const tf = helpers.extractLastCssValue(css, 'transform');
          const rotM = tf.match(/rotate\s*\(\s*(-?\d+(?:\.\d+)?)deg\s*\)/i);
          if (rotM) {
            const deg = parseFloat(rotM[1]);
            const norm = ((deg % 360) + 360) % 360;
            if (Math.abs(norm - 90) <= 15) {
              return { passable: true, solutionId: 'rotate-90', visual: { ladderMode: 'rot90' }, statusLabel: 'ハシゴ起立！' };
            }
            if (Math.abs(norm - 270) <= 15) {
              return { passable: true, solutionId: 'rotate-neg90', visual: { ladderMode: 'rotNeg90' }, statusLabel: 'ハシゴ起立！' };
            }
          }
          const hM = helpers.extractLastCssValue(css, 'height').match(/^(\d+(?:\.\d+)?)px$/i);
          if (hM && parseFloat(hM[1]) >= 130) {
            return { passable: true, solutionId: 'tall-height', visual: { ladderMode: 'tall' }, statusLabel: '縦伸長！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { ladderMode: 'flat' },
            statusLabel: '横倒し',
            blockMsg: '崖が高くて登れない！ハシゴを縦にしよう。'
          };
        },
        objects: [
          {
            id: 'ladder',
            name: '倒れたハシゴ',
            assetKey: 'ladder',
            x: 154,
            y: 120,
            w: 112,
            h: 34,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'ladder.html', readOnly: true, readOnlyCode: '<div class="ladder">≡ ハシゴ ≡</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'ladder.css',
                initialCode: '.ladder {\n  transform: rotate(0deg);\n  height: 34px;\n}',
                template: [
                  '.ladder {\n  transform: ',
                  { id: 'rot', options: ['rotate(0deg)', 'rotate(45deg)', 'rotate(90deg)', 'rotate(-90deg)', 'rotate(180deg)'], initial: 'rotate(0deg)' },
                  ';\n  height: ',
                  { id: 'h', options: ['34px', '70px', '150px'], initial: '34px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: rotate(90deg);', code: '.ladder {\n  transform: rotate(90deg);\n  height: 34px;\n}', correct: true },
                  { label: 'transform: rotate(-90deg);', code: '.ladder {\n  transform: rotate(-90deg);\n  height: 34px;\n}', correct: true },
                  { label: 'height: 150px;', code: '.ladder {\n  transform: rotate(0deg);\n  height: 150px;\n}', correct: true },
                  { label: 'transform: rotate(180deg);', code: '.ladder {\n  transform: rotate(180deg);\n  height: 34px;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 12. 四角い大岩と坂スイッチ（border-radius: 50% / translateX / margin-left）
    // ----------------------------------------------------------------
    {
      id: 'hc-12-round-boulder',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'boulder',
      kicker: 'CSS ボックス',
      title: '四角い大岩を転がせ',
      desc: '坂で引っ掛かった四角い大岩を右端スイッチまで動かして扉を開けよう。',
      solutions: [
        {
          id: 'round-roll',
          title: 'border-radius: 50% で丸めて転がす',
          desc: '岩の角を丸めて坂道を転がり落とし、スイッチを押す。',
          codeHint: 'border-radius: 50%;'
        },
        {
          id: 'translate-x',
          title: 'transform: translateX でスライド',
          desc: '岩を横方向に 160px 平行移動してスイッチに乗せる。',
          codeHint: 'transform: translateX(160px);'
        },
        {
          id: 'margin-push',
          title: 'margin-left で押し込む',
          desc: '左余白を 160px 広げて岩をスイッチまで押す。',
          codeHint: 'margin-left: 160px;'
        }
      ],
      puzzle: {
        mission: '大岩を右端スイッチまで動かしてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 152 },
        goalRect: { x: 334, y: 144, w: 46, h: 48 },
        defaultSelectedObjId: 'boulder',
        hints: [
          '四角いままでは坂道を転がらない。丸くするか、右へ直接ずらしてみよう。',
          '角を丸くするプロパティは border-radius: 50%;（border-round ではないぞ）。',
          'border-radius: 50%; ／ transform: translateX(160px); ／ margin-left: 160px; の 3 通りでスイッチが押せる！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['boulder:css'] || '');
          const br = helpers.extractLastCssValue(css, 'border-radius');
          if (/^(?:50%|999px|100%)$/i.test(br) || (/^(\d+)px$/i.test(br) && parseInt(br, 10) >= 24)) {
            return { passable: true, solutionId: 'round-roll', visual: { boulderMode: 'rolled' }, statusLabel: '丸く転がった！' };
          }
          const txM = helpers.extractLastCssValue(css, 'transform').match(/translateX\s*\(\s*(\d+(?:\.\d+)?)px\s*\)/i);
          if (txM && parseFloat(txM[1]) >= 140) {
            return { passable: true, solutionId: 'translate-x', visual: { boulderMode: 'shifted' }, statusLabel: 'スライドON' };
          }
          const mlM = helpers.extractLastCssValue(css, 'margin-left').match(/^(\d+(?:\.\d+)?)px$/i);
          if (mlM && parseFloat(mlM[1]) >= 140) {
            return { passable: true, solutionId: 'margin-push', visual: { boulderMode: 'shifted' }, statusLabel: '余白プッシュON' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { boulderMode: 'stuck' },
            statusLabel: '引っ掛かり中',
            blockMsg: '大岩がスイッチに届いておらず扉が閉まっている。'
          };
        },
        objects: [
          {
            id: 'boulder',
            name: '四角い大岩',
            assetKey: 'boulder',
            x: 34,
            y: 18,
            w: 332,
            h: 64,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'boulder.html', readOnly: true, readOnlyCode: '<div class="boulder">大岩</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'boulder.css',
                initialCode: '.boulder {\n  border-radius: 0px;\n  transform: translateX(0px);\n  margin-left: 0px;\n}',
                template: [
                  '.boulder {\n  border-radius: ',
                  { id: 'br', options: ['0px', '8px', '50%'], initial: '0px' },
                  ';\n  transform: ',
                  { id: 'tx', options: ['translateX(0px)', 'translateX(50px)', 'translateX(160px)'], initial: 'translateX(0px)' },
                  ';\n  margin-left: ',
                  { id: 'ml', options: ['0px', '50px', '160px'], initial: '0px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'border-radius: 50%;', code: '.boulder {\n  border-radius: 50%;\n}', correct: true },
                  { label: 'transform: translateX(160px);', code: '.boulder {\n  transform: translateX(160px);\n}', correct: true },
                  { label: 'margin-left: 160px;', code: '.boulder {\n  margin-left: 160px;\n}', correct: true },
                  { label: 'border-round: 50%;', code: '.boulder {\n  border-round: 50%;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    }
  ];

  // 後方互換エイリアス
  Data.FLOORS = Data.HTML_CSS_PUZZLES;
})(window);
