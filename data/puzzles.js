/**
 * ====================================================================
 * 1周目パズルデータ（チュートリアル 1問 ＋ HTML & CSS 問題プール 22問）
 * --------------------------------------------------------------------
 * 世界法則（全ステージ共通）：
 *   - opacity: 0    ＝ 透明になるだけ（存在は残る・当たり判定あり）
 *   - display: none ＝ 存在しない（描画も当たり判定も消滅）
 *
 * 仕様：
 *   - ステージごとの解法は最大3つまで（solutions 配列で明示・アチーブメント記録対象）。
 *   - 初回プレイ時は 10F が Data.TUTORIAL 固定、9F〜2F は Data.HTML_CSS_PUZZLES から
 *     層別ランダム 8問抽選（＋1F ボスで計10ステージ）。
 *   - 2回目以降は Data.HTML_CSS_PUZZLES から層別ランダム 9問抽選（＋1F ボスで計10ステージ）。
 *   - Easy(4択) / Normal(最大2か所ドロップダウン) / Hard(2〜3か所ドロップダウン) で遊べる。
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
  // 初回限定チュートリアル（10F固定・解法2つ）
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
        achievement: 'はじめての錬金術',
        desc: 'img タグの src 属性は、どの画像ファイルを読み込んで表示するかを指定する HTML 属性です。岩の画像パスを key.png に書き換えることで鍵が出現し、拾って扉を開けられます。',
        codeHint: '<img src="key.png">'
      },
      {
        id: 'door-vanish',
        title: '扉を存在ごと消去する',
        achievement: '鍵より先に扉を消した人',
        desc: 'display: none; は、要素を画面の描画だけでなくレイアウト・当たり判定からも完全に取り除く CSS です。施錠された扉に指定すれば鍵を探す手順ごと省略し、扉を消してそのまま進めます。',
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
        'Normal/Hard は「できた！」を押してから、WASD / 十字キーで鍵を取ってゴール（G）へ進もう！'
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
          name: 'チュートリアルホワイトボード',
          assetKey: 'sign',
          x: 36,
          y: 62,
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
  // 1周目：HTML & CSS パズルプール（全22問・各3解法）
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
          achievement: '岩を鍵に変えた錬金術師',
          desc: 'img タグの src 属性は、表示する画像データの中身を指定する HTML 属性です。岩（rock.png）を鍵（key.png）に差し替えるとアイテムの正体そのものが変わり、扉を開けられるようになります。',
          codeHint: '<img src="key.png">'
        },
        {
          id: 'door-unlock',
          title: '扉の disabled を解除',
          achievement: '鍵穴無視のデジタル解錠',
          desc: 'disabled は、ボタンなどの操作部品を押せない（無効）状態にする HTML 属性です。扉の <button> からこの属性を外すだけでロックが外れ、鍵がなくても扉を開けられるようになります。',
          codeHint: '<button>開錠</button>'
        },
        {
          id: 'door-vanish',
          title: '扉を display: none で消去',
          achievement: '開けるのが面倒で壁ごと撤去',
          desc: 'display: none; は、要素の見た目とレイアウト上の存在そのものを完全に消去する CSS です。透明にする opacity と違い当たり判定も消えるため、扉に指定すれば素通りしてゴールへ進めます。',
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
            name: '案内ホワイトボード',
            assetKey: 'sign',
            x: 40,
            y: 62,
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
          achievement: '巨大フォントの建築家',
          desc: 'font-size は、テキスト文字の大きさを指定する CSS プロパティです。横棒「ー」の文字サイズを 220px まで大きくすることで横幅が谷を越えるサイズになり、そのまま橋として渡れます。',
          codeHint: 'font-size: 220px;'
        },
        {
          id: 'repeat-chars',
          title: '横棒を増やして架橋',
          achievement: '力で伸ばした長音記号',
          desc: 'HTML のテキスト内容は、画面上にそのまま文字列として描画されます。CSS をいじらなくても横棒「ー」を複数並べるだけで物理的に横へ伸び、深い谷の対岸まで届く橋が完成します。',
          codeHint: '<span class="bridge">ーーーーーーー</span>'
        },
        {
          id: 'scale-x',
          title: '横スケールで引き伸ばし',
          achievement: '1文字を10倍にした魔術師',
          desc: 'transform: scaleX(...) は、要素の見た目を横方向に拡大・縮小する CSS です。1 文字の横棒「ー」を 10 倍に引き伸ばすことで、文字サイズを変えずに谷を渡り切る長さへ広げられます。',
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
            name: '案内ホワイトボード',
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
          achievement: '閉じタグを忘れない優等生',
          desc: 'HTML の終了タグ（</div>）は「その要素の範囲はここで終わり」とブラウザへ伝える記号です。閉じ忘れを直すことで壁に巻き込まれていた通路が独立して解放され、通れるようになります。',
          codeHint: '<div class="wall">壁</div>'
        },
        {
          id: 'tag-match',
          title: '別タグで開始・終了を統一',
          achievement: 'section に乗り換えた救出劇',
          desc: 'HTML は開始タグと終了タグの組が一致して初めて 1 つの要素として正しく区切られます。<section>...</section> のように対になるタグへ揃えることで、壁と通路の親子構造が解消されます。',
          codeHint: '<section class="wall">壁</section>'
        },
        {
          id: 'wall-vanish',
          title: '分離した壁ごと消去',
          achievement: '救出したついでに壁を解体',
          desc: 'display: none; は、要素を画面・レイアウト・当たり判定から消去する CSS です。先にタグを閉じて通路を切り離してから壁へ指定することで、通路を巻き込まずに壁だけを消せます。',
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
            name: '注意ホワイトボード',
            assetKey: 'sign',
            x: 28,
            y: 62,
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
          achievement: '模範的な交通整理係',
          desc: 'background-color は、要素の背景色を変更する CSS プロパティです。信号機の赤ランプを red、点灯中の青ランプを gray（消灯）へ直すことで赤信号として認識され、車列がピタッと止まります。',
          codeHint: 'background-color: red;'
        },
        {
          id: 'car-vanish',
          title: '車列を display: none で消去',
          achievement: '道路を貸し切りにした豪傑',
          desc: 'display: none; は、要素を描画だけでなくレイアウトや当たり判定からも消し去る CSS です。信号修理の代わりに車列そのものへ指定することで、走行する車が消えて安全に横断できます。',
          codeHint: '.car-lane { display: none; }'
        },
        {
          id: 'car-soft',
          title: '車を枕・羽根へ差し替え',
          achievement: '暴走車を寝具に変えた男',
          desc: 'img タグの src 属性は、どの画像ファイルを読み込むかを指定する HTML 属性です。車の画像を pillow.png（枕）や feather.png（羽根）に差し替えると無害なクッションになり、当たっても弾かれません。',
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
            name: '横断注意ホワイトボード',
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
          achievement: '<!-- なかったことにする術 -->',
          desc: 'HTML コメント（<!-- ... -->）は、囲んだ部分をブラウザに無視させて描画・処理対象から外すための記述です。トゲ罠のタグをまるごとコメントで囲めば、消さずに一時封印して通れます。',
          codeHint: '<!-- <div class="trap">トゲ</div> -->'
        },
        {
          id: 'vanish',
          title: 'display: none で消去',
          achievement: '危険物を丸ごとデリート',
          desc: 'display: none; は、要素を画面表示だけでなく空間や当たり判定からも完全に取り除く CSS です。トゲ罠自体に指定すれば物理的な障害が消え、まっすぐゴールへ進めます。',
          codeHint: 'display: none;'
        },
        {
          id: 'shrink',
          title: 'scale(0) で極小化',
          achievement: 'ミクロの世界へご招待',
          desc: 'transform: scale(0); は、要素の描画サイズを縦横ともに 0 倍まで縮小する CSS です。通路を塞いでいたトゲを極小サイズまで縮めることで無害化し、安全に通り抜けられるようになります。',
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
          '<!-- <div class="trap">トゲ</div> --> ／ display: none; ／ transform: scale(0); のいずれかで「できた！」を押そう。'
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
            name: '警告ホワイトボード',
            assetKey: 'sign',
            x: 28,
            y: 62,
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
    // 6. 閉ざされたゲートスイッチ（disabled解除 / translateY / translateX）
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
          achievement: '正規ルートで開門手続き',
          desc: 'disabled は、ボタン要素をクリック・操作できないロック状態にする HTML 属性です。スイッチの <button> からこの属性を削除すると押せる状態に戻り、連動する鉄格子ゲートが開きます。',
          codeHint: '<button>ゲートを開く</button>'
        },
        {
          id: 'gate-lift',
          title: 'translateY でゲートを持ち上げ',
          achievement: '力業のシャッター上げ',
          desc: 'transform: translateY(-160px); は、要素の見た目を垂直方向（マイナスは上）へ平行移動させる CSS です。スイッチを直さなくてもゲートを上へ押し上げれば、下が空いて通過できます。',
          codeHint: 'transform: translateY(-160px);'
        },
        {
          id: 'gate-slide',
          title: 'translateX でゲートを横スライド',
          achievement: '自動ドアも手動で横スライド',
          desc: 'transform: translateX(180px); は、要素を横方向（プラスは右）へ平行移動させる CSS です。スイッチを直さなくてもゲートを右へ退避させれば、通路が空いてそのまま通過できます。',
          codeHint: 'transform: translateX(180px);'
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
          'または鉄格子の CSS で transform: translateY(-160px); や translateX(180px); を使っても突破できる。'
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
          const tfVal = helpers.extractLastCssValue(gateCss, 'transform');
          const txMatch = tfVal.match(/translateX\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          if (txMatch && Math.abs(parseFloat(txMatch[1])) >= 120) {
            return { passable: true, solutionId: 'gate-slide', visual: { btnUnlocked: false, gateMode: 'slid' }, statusLabel: '横スライド' };
          }
          const tyMatch = tfVal.match(/translateY\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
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
                  '.gate {\n  display: flex;\n  transform: ',
                  { id: 'tf', options: ['translateY(0px)', 'translateY(-40px)', 'translateY(-160px)', 'translateX(180px)'], initial: 'translateY(0px)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: translateY(-160px);', code: '.gate {\n  display: flex;\n  transform: translateY(-160px);\n}', correct: true },
                  { label: 'transform: translateX(180px);', code: '.gate {\n  display: flex;\n  transform: translateX(180px);\n}', correct: true },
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
          achievement: 'Flexbox の優等生',
          desc: 'display: flex; と justify-content: flex-end; は、親コンテナ内の子要素を横方向の右端へ揃える CSS です。トラックに指定することで木箱が右端スイッチの上へ運ばれ、扉が開きます。',
          codeHint: 'display: flex; justify-content: flex-end;'
        },
        {
          id: 'row-reverse',
          title: 'flex-direction: row-reverse で反転',
          achievement: '逆転の発想でスイッチON',
          desc: 'flex-direction: row-reverse; は、Flexbox の横方向の並び起点を通常の左から右へ反転させる CSS です。箱が右端を起点に配置されるため、スイッチを押して道が開きます。',
          codeHint: 'display: flex; flex-direction: row-reverse;'
        },
        {
          id: 'margin-auto',
          title: '箱の margin-left: auto で押し出し',
          achievement: '余白で押すプロフェッショナル',
          desc: 'margin-left: auto; は、Flex コンテナ内の子要素で左側の余白を自動で最大まで確保する CSS です。左に余白が吸収された結果、木箱が右端のスイッチまでぐいっと押し出されます。',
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
    // 8. 溢れる濁流（overflow: hidden / overflow: clip / height: 0px）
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
          achievement: '枠内厳守のダム職人',
          desc: 'overflow: hidden; は、親ボックスの枠からはみ出した子要素の表示を切り取って隠す CSS です。水槽に指定すると溢れ出た濁流が枠外に出られなくなり、通路の浸水を止められます。',
          codeHint: 'overflow: hidden;'
        },
        {
          id: 'overflow-clip',
          title: '水槽を overflow: clip で切り抜き',
          achievement: 'はみ出しゼロの精密カッター',
          desc: 'overflow: clip; は、scroll のようなスクロール機能も持たずに枠外のはみ出しだけを厳密に切り取る CSS です。hidden と同様に水槽からの溢れを止めつつ、余計なスクロール発生も防げます。',
          codeHint: 'overflow: clip;'
        },
        {
          id: 'water-drain',
          title: '濁流の height: 0px で干上がらせる',
          achievement: '緊急排水ポンプ稼働',
          desc: 'height は、要素の縦の高さを決める CSS プロパティです。濁流の高さを 0px に縮めることで水面の広がりそのものがなくなり、通路から溢れていた水がきれいに引いて通れます。',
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
          '水槽に overflow: hidden; または overflow: clip; ／ 濁流に height: 0px; の 3 通りで突破可能！'
        ],
        evaluate: function (vals, helpers) {
          const tankCss = helpers.extractCss(vals['tank:css'] || '');
          const waterCss = helpers.extractCss(vals['water:css'] || '');
          const ov = helpers.extractLastCssValue(tankCss, 'overflow').toLowerCase();
          const hVal = helpers.extractLastCssValue(waterCss, 'height').toLowerCase();
          if (ov === 'clip') {
            return { passable: true, solutionId: 'overflow-clip', visual: { floodMode: 'clipped' }, statusLabel: '切り抜き止水' };
          }
          if (ov === 'hidden') {
            return { passable: true, solutionId: 'overflow-hidden', visual: { floodMode: 'clipped' }, statusLabel: '堰き止め済' };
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
                  { label: 'overflow: clip;', code: '.tank {\n  height: 58px;\n  overflow: clip;\n}', correct: true },
                  { label: 'overflow: visible;', code: '.tank {\n  height: 58px;\n  overflow: visible;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.tank {\n  height: 58px;\n  opacity: 0;\n}', correct: false }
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
                  '.water {\n  display: block;\n  height: ',
                  { id: 'h', options: ['180px', '120px', '0px'], initial: '180px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'height: 0px;', code: '.water {\n  display: block;\n  height: 0px;\n}', correct: true },
                  { label: 'height: 120px;', code: '.water {\n  display: block;\n  height: 120px;\n}', correct: false },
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
    // 9. 密集トゲ通路（gap / space-between / space-around）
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
          achievement: 'ちょうどいい距離感の達人',
          desc: 'gap は、Flexbox や Grid に並んだ子要素同士の「間」に余白を作るための CSS です。トゲの親コンテナに gap: 56px; を指定するとトゲ同士が離れ、中央に安全に通れる隙間ができます。',
          codeHint: 'display: flex; gap: 56px;'
        },
        {
          id: 'space-between',
          title: 'justify-content: space-between で両端分離',
          achievement: 'トゲを真っ二つに割るモーセ',
          desc: 'justify-content: space-between; は、先頭と末尾の子要素を両端に配置し、残りのスペースを間に均等に空ける CSS です。上下の端へトゲが追いやられ、真ん中に広い安全通路が生まれます。',
          codeHint: 'justify-content: space-between;'
        },
        {
          id: 'space-around',
          title: 'justify-content: space-around で均等配置',
          achievement: 'パーフェクト余白の調整師',
          desc: 'justify-content: space-around; は、各子要素の前後へ均等な余白を配分する Flexbox の CSS です。上下のトゲ同士がしっかり離れるため、真ん中に通り抜けられる安全な間隔が生まれます。',
          codeHint: 'justify-content: space-around;'
        }
      ],
      puzzle: {
        mission: '密集したトゲの間を抜けてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 94 },
        goalRect: { x: 334, y: 88, w: 46, h: 48 },
        defaultSelectedObjId: 'spikes',
        hints: [
          'トゲは縦並びの Flex コンテナ（flex-direction: column）に入っている。',
          '要素同士のすき間を広げる gap や、justify-content の space-between / space-around が使えるぞ。',
          'gap: 56px; ／ justify-content: space-between; ／ space-around; の 3 通りで突破できる！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['spikes:css'] || '');
          const isFlex = isFlexDisplay(css);
          const gapMatch = helpers.extractLastCssValue(css, 'gap').match(/^(\d+(?:\.\d+)?)px$/i);
          const jc = helpers.extractLastCssValue(css, 'justify-content').toLowerCase();
          if (isFlex && gapMatch && parseFloat(gapMatch[1]) >= 48) {
            return { passable: true, solutionId: 'flex-gap', visual: { spikeMode: 'gapped' }, statusLabel: '隙間確保' };
          }
          if (isFlex && jc === 'space-around') {
            return { passable: true, solutionId: 'space-around', visual: { spikeMode: 'spread' }, statusLabel: '均等分離' };
          }
          if (isFlex && jc === 'space-between') {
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
                  { id: 'disp', options: ['flex', 'block'], initial: 'flex', hardOnly: true, normalValue: 'flex' },
                  ';\n  flex-direction: column;\n  justify-content: ',
                  { id: 'jc', options: ['center', 'flex-start', 'space-between', 'space-around'], initial: 'center' },
                  ';\n  gap: ',
                  { id: 'gap', options: ['4px', '16px', '56px'], initial: '4px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'gap: 56px;', code: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 56px;\n}', correct: true },
                  { label: 'justify-content: space-between;', code: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 4px;\n}', correct: true },
                  { label: 'justify-content: space-around;', code: '.spikes {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-around;\n  gap: 4px;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.spikes {\n  display: flex;\n  opacity: 0;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 10. 壁裏の鍵（鍵 z-index 上昇 / 壁 z-index 下降 / 壁 translateX）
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
          achievement: '裏方から表舞台へ大抜擢',
          desc: 'z-index は、重なった要素のうちどれを手前に描くかを数値で決める CSS（position 指定時に有効）です。鍵の値を壁より大きくすると壁の裏から表へ飛び出し、そのまま拾えるようになります。',
          codeHint: 'position: relative; z-index: 20;'
        },
        {
          id: 'wall-back',
          title: '壁の z-index を奥へ下げる',
          achievement: '壁を地下送りにする職人',
          desc: 'z-index: -1; は、要素の重なり順を基準（0）より奥へ下げる CSS です。覆いかぶさっていた石壁を奥へ追いやることで、背後に埋まっていた鍵が自然と表に現れて取得できます。',
          codeHint: 'z-index: -1;'
        },
        {
          id: 'wall-slide',
          title: 'transform で石壁を横へ退避',
          achievement: 'スライド扉に改造された石壁',
          desc: 'transform: translateX(110px); は、要素を元のレイアウトを保ったまま横方向へ大きく移動させる CSS です。重なり順を変えなくても手前の石壁を横へずらすことで、背後の鍵が現れて拾えるようになります。',
          codeHint: 'transform: translateX(110px);'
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
          '鍵を position: relative; z-index: 20; ／ 壁を z-index: -1; ／ 壁を translateX(110px); で退避させると鍵が取れる！'
        ],
        evaluate: function (vals, helpers) {
          const keyCss = helpers.extractCss(vals['hiddenKey:css'] || '');
          const wallCss = helpers.extractCss(vals['coverWall:css'] || '');
          const wTf = helpers.extractLastCssValue(wallCss, 'transform');
          const wTxMatch = wTf.match(/translateX\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          if (wTxMatch && Math.abs(parseFloat(wTxMatch[1])) >= 80) {
            return { passable: true, solutionId: 'wall-slide', visual: { keyOnTop: true, wallHidden: false, wallSlid: true }, statusLabel: '壁スライド！' };
          }
          const kPos = (helpers.extractLastCssValue(keyCss, 'position') || 'static').toLowerCase();
          const wPos = (helpers.extractLastCssValue(wallCss, 'position') || 'relative').toLowerCase();
          const kZRaw = parseInt(helpers.extractLastCssValue(keyCss, 'z-index'), 10);
          const wZRaw = parseInt(helpers.extractLastCssValue(wallCss, 'z-index'), 10);
          const keyZ = Number.isFinite(kZRaw) ? kZRaw : 1;
          const wallZ = Number.isFinite(wZRaw) ? wZRaw : 10;

          if (kPos !== 'static' && keyZ > wallZ) {
            return { passable: true, solutionId: 'key-front', visual: { keyOnTop: true, wallHidden: false, wallSlid: false }, statusLabel: '鍵が手前！' };
          }
          if (wPos !== 'static' && wallZ < 0) {
            return { passable: true, solutionId: 'wall-back', visual: { keyOnTop: true, wallHidden: false, wallSlid: false }, statusLabel: '壁が奥へ！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { keyOnTop: false, wallHidden: false, wallSlid: false },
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
                initialCode: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: 10;\n  transform: translateX(0px);\n}',
                template: [
                  '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: ',
                  { id: 'z', options: ['10', '5', '-1'], initial: '10' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['translateX(0px)', 'translateX(110px)'], initial: 'translateX(0px)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'z-index: -1;', code: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: -1;\n  transform: translateX(0px);\n}', correct: true },
                  { label: 'transform: translateX(110px);', code: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: 10;\n  transform: translateX(110px);\n}', correct: true },
                  { label: 'opacity: 0;', code: '.cover-wall {\n  display: flex;\n  opacity: 0;\n  z-index: 10;\n}', correct: false },
                  { label: 'z-index: 10;', code: '.cover-wall {\n  display: flex;\n  position: relative;\n  z-index: 10;\n  transform: translateX(0px);\n}', correct: false }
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
          achievement: '90度ピタリの梯子職人',
          desc: 'transform: rotate(90deg); は、要素を時計回りに 90 度回転させて描画する CSS です。地面に倒れていた横長のハシゴを垂直に立てられるため、高い崖の上まで登れるようになります。',
          codeHint: 'transform: rotate(90deg);'
        },
        {
          id: 'rotate-neg90',
          title: 'rotate(-90deg) で逆回転起立',
          achievement: 'あえて逆回転のこだわり派',
          desc: 'transform: rotate(-90deg); は、マイナスの角度指定で要素を反時計回りに 90 度回転させる CSS です。どちら回りでも横倒しのハシゴは垂直に立つため、崖上へのルートが開通します。',
          codeHint: 'transform: rotate(-90deg);'
        },
        {
          id: 'tall-height',
          title: 'height: 150px で縦に伸ばす',
          achievement: '回さずに伸ばした天才肌',
          desc: 'height は、要素の縦方向の長さを決める CSS プロパティです。回転させなくてもハシゴの高さを 150px まで縦に伸ばせば地面から崖の上までしっかり届き、そのまま登って進めます。',
          codeHint: 'height: 150px;'
        }
      ],
      puzzle: {
        mission: 'ハシゴを立てて崖の上のゴール（G）へ向かおう。',
        startPos: { x: 36, y: 146 },
        goalRect: { x: 334, y: 34, w: 46, h: 46 },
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
            x: 92,
            y: 152,
            w: 120,
            h: 28,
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
          achievement: '角を丸くする丸め職人の鑑',
          desc: 'border-radius: 50%; は、要素の四隅を最大まで丸めて正円（または楕円）にする CSS です。角張って引っかかっていた大岩が丸くなることで坂を転がり落ち、スイッチを押して扉が開きます。',
          codeHint: 'border-radius: 50%;'
        },
        {
          id: 'translate-x',
          title: 'transform: translateX でスライド',
          achievement: '丸めずに水平輸送するプロ',
          desc: 'transform: translateX(160px); は、要素の見た目を横方向（プラスは右）へ平行移動する CSS です。岩を丸めなくても右へ 160px ずらすことでスイッチへ直接乗せられ、ロックが解けます。',
          codeHint: 'transform: translateX(160px);'
        },
        {
          id: 'margin-push',
          title: 'margin-left で押し込む',
          achievement: '余白で岩を押す怪力プログラマー',
          desc: 'margin-left は、要素の外側・左にどれだけの余白を空けるか指定する CSS です。左側に 160px の余白を作ることで岩全体が右へ押し出され、そのままスイッチが押されて開通します。',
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
    },

    // ----------------------------------------------------------------
    // 13. 伏せ字の暗証端末と金庫（input type / translateY / scale(0)）
    // ----------------------------------------------------------------
    {
      id: 'hc-13-password-vault',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'vault-terminal',
      kicker: 'HTML input属性',
      title: '伏せ字の暗証端末',
      desc: '伏せ字にされた端末の暗証番号を読み取って金庫扉を開錠しよう。',
      solutions: [
        {
          id: 'type-text',
          title: 'type="text" で伏せ字を解除',
          achievement: 'DevTools気分のカンニング成功',
          desc: 'input タグの type="password" は入力内容を「••••」の伏せ字にして隠すだけの HTML 属性です。type="text" に書き換えると内部の value（暗証番号）がそのまま見え、金庫を正規解錠できます。',
          codeHint: '<input type="text" value="4829" readonly>'
        },
        {
          id: 'vault-lift',
          title: '金庫扉を translateY で上へ退避',
          achievement: '天井収納型のハイテク金庫',
          desc: 'transform: translateY(-160px); は、要素を垂直方向（マイナスは上）へ平行移動させる CSS です。暗証番号を解く代わりに金庫扉を上へ大きく引き上げれば、通路が空いて安全に通り抜けられます。',
          codeHint: 'transform: translateY(-160px);'
        },
        {
          id: 'vault-shrink',
          title: '金庫扉を scale(0) で極小化',
          achievement: '重厚金庫をキーホルダー化',
          desc: 'transform: scale(0); は、要素のサイズを 0 倍まで縮小して表示する CSS です。頑丈な金庫扉を極小サイズまで縮めれば物理的に進路を塞げなくなり、安全にゴールへ通り抜けられます。',
          codeHint: 'transform: scale(0);'
        }
      ],
      puzzle: {
        mission: '金庫扉を開けてゴール（G）へ向かおう。',
        startPos: { x: 28, y: 112 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'terminal',
        hints: [
          '左上の暗証端末に番号が入っているが、伏せ字（●）で読めない。',
          '<input> の type="password" は見た目を隠すだけで、値自体は HTML に残っている。',
          '端末を type="text" にして「4829」を確認し、金庫の data-code="4829" にする（金庫の上退避・縮小も可）。'
        ],
        evaluate: function (vals, helpers) {
          const termParsed = helpers.parseHtmlTag(vals['terminal:html'] || '');
          const tType = String((termParsed.attrs && termParsed.attrs.type) || 'password').toLowerCase();
          const tVal = (termParsed.attrs && termParsed.attrs.value) || '4829';
          const termUnlocked = /^(text|number|search|email|tel|url)$/.test(tType);

          const vaultParsed = helpers.parseHtmlTag(vals['vault:html'] || '');
          const vCode = String((vaultParsed.attrs && vaultParsed.attrs['data-code']) || '');
          const vCss = helpers.extractCss(vals['vault:css'] || '');
          const vTf = helpers.extractLastCssValue(vCss, 'transform').toLowerCase();
          const vOp = parseFloat(helpers.extractLastCssValue(vCss, 'opacity'));
          const vShrunk = /scale\s*\(\s*0(?:\.0+)?\s*(?:,\s*0(?:\.0+)?\s*)?\)/.test(vTf);
          const vTyMatch = vTf.match(/translatey\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          const vLifted = !!(vTyMatch && Math.abs(parseFloat(vTyMatch[1])) >= 120);

          if (vLifted) {
            return {
              passable: true,
              solutionId: 'vault-lift',
              visual: { termType: tType, termText: termUnlocked ? tVal : '••••', vaultMode: 'lifted' },
              statusLabel: '退避通過！'
            };
          }
          if (vShrunk) {
            return {
              passable: true,
              solutionId: 'vault-shrink',
              visual: { termType: tType, termText: termUnlocked ? tVal : '••••', vaultMode: 'shrunk' },
              statusLabel: '極小化突破'
            };
          }
          if (termUnlocked && vCode === '4829') {
            return {
              passable: true,
              solutionId: 'type-text',
              visual: { termType: tType, termText: tVal, vaultMode: 'open' },
              statusLabel: '開錠！'
            };
          }
          if (!termUnlocked && vCode === '4829') {
            return {
              passable: false,
              solutionId: null,
              visual: { termType: tType, termText: tType === 'hidden' ? '（非表示）' : tType === 'checkbox' ? '☐' : '••••', vaultMode: 'locked' },
              statusLabel: '端末未確認',
              blockMsg: '先に左の暗証端末の伏せ字を解除して番号を確認しよう！'
            };
          }
          return {
            passable: false,
            solutionId: null,
            visual: {
              termType: tType,
              termText: termUnlocked ? tVal : tType === 'hidden' ? '（非表示）' : tType === 'checkbox' ? '☐' : '••••',
              vaultMode: Number.isFinite(vOp) && vOp <= 0.1 ? 'transparent' : 'locked'
            },
            statusLabel: '施錠中',
            blockMsg: Number.isFinite(vOp) && vOp <= 0.1
              ? '透明になっただけで金庫扉は残っている！'
              : '金庫扉は施錠されたままだ。'
          };
        },
        objects: [
          {
            id: 'terminal',
            name: '暗証端末',
            assetKey: 'terminal',
            x: 34,
            y: 20,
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
              { key: 'css', label: 'CSS', fileLabel: 'terminal.css', readOnly: true, readOnlyCode: '.terminal {\n  font-family: monospace;\n}' }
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
                  { id: 'lbl', options: ['施錠中', '解除'], initial: '施錠中' },
                  '</div>'
                ],
                choices: [
                  { label: 'data-code="4829"', code: '<div class="vault" data-code="4829">施錠中</div>', correct: true },
                  { label: 'data-code="0000"', code: '<div class="vault" data-code="0000">施錠中</div>', correct: false },
                  { label: 'data-code="1234"', code: '<div class="vault" data-code="1234">施錠中</div>', correct: false },
                  { label: 'data-code="9999"', code: '<div class="vault" data-code="9999">施錠中</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'vault.css',
                initialCode: '.vault {\n  display: flex;\n  transform: scale(1);\n}',
                template: [
                  '.vault {\n  display: flex;\n  transform: ',
                  { id: 'tf', options: ['scale(1)', 'scale(0)', 'translateY(-160px)'], initial: 'scale(1)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: translateY(-160px);', code: '.vault {\n  display: flex;\n  transform: translateY(-160px);\n}', correct: true },
                  { label: 'transform: scale(0);', code: '.vault {\n  display: flex;\n  transform: scale(0);\n}', correct: true },
                  { label: 'display: flex; opacity: 0;', code: '.vault {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'display: block;', code: '.vault {\n  display: block;\n  transform: scale(1);\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 14. 折り返された文字橋（white-space: nowrap / width 拡張 / scaleX）
    // ----------------------------------------------------------------
    {
      id: 'hc-14-nowrap-bridge',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'bs-bridge',
      kicker: 'CSS 折り返し制御',
      title: '折り返された文字橋',
      desc: '途中で折れ曲がって谷に届かない橋を、1 本の真っ直ぐな橋に伸ばそう。',
      solutions: [
        {
          id: 'nowrap',
          title: 'white-space: nowrap で 1 行化',
          achievement: '折り返し絶対許さぬ橋守',
          desc: 'white-space: nowrap; は、ボックス端でテキストが自動改行されるのを禁止し 1 行に保ち続ける CSS です。折れて垂れ下がっていた橋の部品を真っすぐ横へ伸ばし、対岸までしっかり繋げられます。',
          codeHint: 'white-space: nowrap;'
        },
        {
          id: 'wide-width',
          title: 'width: 220px で幅を拡張',
          achievement: '定規で測った幅拡張工事',
          desc: 'width は、要素の横幅を直接数値で指定する CSS プロパティです。狭すぎて改行が起きていた橋コンテナ自体を 220px に広げることで中身が横に収まり、谷を渡り切れる橋になります。',
          codeHint: 'width: 220px;'
        },
        {
          id: 'scale-x',
          title: 'transform: scaleX(3.5) で横伸長',
          achievement: 'ゴムゴムの横伸ばし架橋',
          desc: 'transform: scaleX(3.5); は、要素の横幅の見た目だけを 3.5 倍に引き伸ばす CSS です。元のコンテナ幅が狭いままでも水平方向へ大きく伸びるため、向こう岸まで届く足場が完成します。',
          codeHint: 'transform: scaleX(3.5);'
        }
      ],
      puzzle: {
        mission: '谷に橋を架けてゴール（G）へ向かおう。',
        startPos: { x: 30, y: 104 },
        goalRect: { x: 334, y: 98, w: 46, h: 48 },
        defaultSelectedObjId: 'bsBridge',
        hints: [
          '橋の文字は足りているのに、枠の幅が狭いため途中で折り返されている。',
          '折り返し禁止は white-space: nowrap;、ほかにも幅拡張や横スケールで対岸へ届く。',
          'white-space: nowrap; ／ width: 220px; ／ transform: scaleX(3.5); の 3 通り！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['bsBridge:css'] || '');
          const ws = helpers.extractLastCssValue(css, 'white-space').toLowerCase();
          const wM = helpers.extractLastCssValue(css, 'width').match(/^(-?\d+(?:\.\d+)?)px$/i);
          const wPx = wM ? parseFloat(wM[1]) : 60;
          const tf = helpers.extractLastCssValue(css, 'transform');
          const sxM = tf.match(/scaleX\s*\(\s*(-?\d+(?:\.\d+)?)\s*\)/i);
          const sx = sxM ? parseFloat(sxM[1]) : 1;

          if (ws === 'nowrap') {
            return { passable: true, solutionId: 'nowrap', visual: { widthPct: 100, label: 'nowrap 一本橋' }, statusLabel: '架橋完了！' };
          }
          if (wPx >= 180) {
            return { passable: true, solutionId: 'wide-width', visual: { widthPct: 100, label: 'width 拡張橋' }, statusLabel: '架橋完了！' };
          }
          if (sx >= 3) {
            return { passable: true, solutionId: 'scale-x', visual: { widthPct: 100, label: 'scaleX 橋' }, statusLabel: '架橋完了！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { widthPct: Math.max(52, Math.min(72, Math.round((wPx / 220) * 100))), label: '折返し' },
            statusLabel: '届かず',
            blockMsg: '橋が途中で折り返されて谷に届いていない！'
          };
        },
        objects: [
          {
            id: 'bsBridge',
            name: '折り返し橋',
            assetKey: 'bridgeItem',
            x: 136,
            y: 94,
            w: 96,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'bridge.html', readOnly: true, readOnlyCode: '<div class="wrap-bridge">ーー ーー ーー ーー</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'bridge.css',
                initialCode: '.wrap-bridge {\n  white-space: normal;\n  width: 60px;\n  transform: scaleX(1);\n}',
                template: [
                  '.wrap-bridge {\n  white-space: ',
                  { id: 'ws', options: ['normal', 'nowrap', 'pre-wrap'], initial: 'normal' },
                  ';\n  width: ',
                  { id: 'w', options: ['60px', '100px', '220px'], initial: '60px' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['scaleX(1)', 'scaleX(3.5)'], initial: 'scaleX(1)' },
                  ';\n}'
                ],
                choices: [
                  { label: 'white-space: nowrap;', code: '.wrap-bridge {\n  white-space: nowrap;\n  width: 60px;\n  transform: scaleX(1);\n}', correct: true },
                  { label: 'width: 220px;', code: '.wrap-bridge {\n  white-space: normal;\n  width: 220px;\n  transform: scaleX(1);\n}', correct: true },
                  { label: 'transform: scaleX(3.5);', code: '.wrap-bridge {\n  white-space: normal;\n  width: 60px;\n  transform: scaleX(3.5);\n}', correct: true },
                  { label: 'white-space: pre-wrap;', code: '.wrap-bridge {\n  white-space: pre-wrap;\n  width: 60px;\n  transform: scaleX(1);\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 15. 呪いの透明ガラス（pointer-events: none / translateX / z-index）
    // ----------------------------------------------------------------
    {
      id: 'hc-15-pointer-glass',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'pointer-glass',
      kicker: 'CSS クリック透過',
      title: '呪いの透明ガラス',
      desc: '開門ボタンを覆う透明なガラス膜を突破し、ボタンを押して扉を開けよう。',
      solutions: [
        {
          id: 'pointer-none',
          title: 'pointer-events: none で透過',
          achievement: '透明な邪魔者を完全スルー',
          desc: 'pointer-events: none; は、クリックやタップ等の操作判定を要素が受け取らず背後へ通過させる CSS です。上に覆い被さるガラス膜に指定すると、その下の開門ボタンを直接押せるようになります。',
          codeHint: 'pointer-events: none;'
        },
        {
          id: 'glass-slide',
          title: 'translateX で膜を横へ移動',
          achievement: '自動ドア風のガラス退避術',
          desc: 'transform: translateX(180px); は、要素を元の座標から横方向へ平行移動させる CSS です。透明なガラス膜をボタン上から右へスライドして退かせば、下の開門ボタンをそのまま押せるようになります。',
          codeHint: 'transform: translateX(180px);'
        },
        {
          id: 'layer-behind',
          title: 'z-index で膜を奥へ退避',
          achievement: 'バックヤード送りの達人',
          desc: 'z-index は、重なった要素の表示・クリック優先順位を決める CSS（position 指定時に有効）です。ガラス膜の値をボタンより小さくして奥へ下げることで、ボタンが最前面に出て押せるようになります。',
          codeHint: 'position: relative; z-index: 1;'
        }
      ],
      puzzle: {
        mission: '開門ボタンを押して扉を開け、ゴール（G）へ向かおう。',
        startPos: { x: 28, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'glassCover',
        hints: [
          '開門ボタンの手前に透明な膜が重なっていて、クリックが届かない。',
          'pointer-events: none; なら見た目があってもクリックがすり抜ける（z-index: 1; / Hard では translateX(180px); も可）。',
          'ガラス膜を透過・奥へ移動（または Hard で横スライド）させて「できた！」を押したら、ステージ上の「開門ボタン」をクリックしよう！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['glassCover:css'] || '');
          const pe = helpers.extractLastCssValue(css, 'pointer-events').toLowerCase();
          const vis = helpers.extractLastCssValue(css, 'visibility').toLowerCase();
          const opVal = parseFloat(helpers.extractLastCssValue(css, 'opacity'));
          const pos = helpers.extractLastCssValue(css, 'position').toLowerCase() || 'relative';
          const zi = parseInt(helpers.extractLastCssValue(css, 'z-index'), 10);
          const tf = helpers.extractLastCssValue(css, 'transform');
          const txMatch = tf.match(/translateX\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          const slid = !!(txMatch && Math.abs(parseFloat(txMatch[1])) >= 120);
          const behind = pos !== 'static' && Number.isFinite(zi) && zi < 10;
          const passThrough = pe === 'none' || behind || slid;
          const transparent = vis === 'hidden' || (Number.isFinite(opVal) && opVal <= 0.1);
          const opened = typeof helpers.isGlassOpened === 'function' ? helpers.isGlassOpened() : false;

          if (opened && passThrough) {
            const method = slid ? 'glass-slide' : pe === 'none' ? 'pointer-none' : 'layer-behind';
            return {
              passable: true,
              solutionId: method,
              visual: { passThrough: true, hidden: false, slid: slid, transparent: transparent, zIndex: pos === 'static' ? 12 : Number.isFinite(zi) ? zi : 12, opened: true },
              statusLabel: '開門！'
            };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { passThrough: passThrough, hidden: false, slid: slid, transparent: transparent, zIndex: pos === 'static' ? 12 : Number.isFinite(zi) ? zi : 12, opened: false },
            statusLabel: passThrough ? '押下可能' : '遮断中',
            blockMsg: passThrough
              ? 'ガラス膜は突破できている！ステージ上の「開門ボタン」をクリックしよう。'
              : '扉が閉まっている。透明ガラス膜を越えて開門ボタンを押そう。'
          };
        },
        objects: [
          {
            id: 'glassCover',
            name: '透明ガラス膜',
            assetKey: 'glass',
            x: 118,
            y: 66,
            w: 114,
            h: 88,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'glass.html', readOnly: true, readOnlyCode: '<div class="glass">透明な膜</div>\n<button class="open-btn">開門</button>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'glass.css',
                initialCode: '.glass {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  transform: translateX(0px);\n  display: flex;\n}',
                template: [
                  '.glass {\n  pointer-events: ',
                  { id: 'pe', options: ['auto', 'none'], initial: 'auto' },
                  ';\n  position: relative;\n  z-index: ',
                  { id: 'zi', options: ['12', '1'], initial: '12' },
                  ';\n  transform: ',
                  { id: 'tf', options: ['translateX(0px)', 'translateX(180px)'], initial: 'translateX(0px)', hardOnly: true, normalValue: 'translateX(0px)' },
                  ';\n  display: flex;\n}'
                ],
                choices: [
                  { label: 'pointer-events: none;', code: '.glass {\n  pointer-events: none;\n  position: relative;\n  z-index: 12;\n  transform: translateX(0px);\n  display: flex;\n}', correct: true },
                  { label: 'transform: translateX(180px);', code: '.glass {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  transform: translateX(180px);\n  display: flex;\n}', correct: true },
                  { label: 'position: relative; z-index: 1;', code: '.glass {\n  pointer-events: auto;\n  position: relative;\n  z-index: 1;\n  transform: translateX(0px);\n  display: flex;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.glass {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  opacity: 0;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'sign',
            name: '開門ホワイトボード',
            assetKey: 'sign',
            x: 24,
            y: 62,
            w: 38,
            h: 38,
            signMessage: '手前の膜に邪魔されて開門ボタンが押せない。',
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'sign.html', readOnly: true, readOnlyCode: '<p class="sign">クリックだけが膜に吸い込まれる。</p>' },
              { key: 'css', label: 'CSS', fileLabel: 'sign.css', readOnly: true, readOnlyCode: '.sign {\n  color: #92400e;\n}' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 16. 詳細度のロック装置（#id / #id.class / div#id）
    // ----------------------------------------------------------------
    {
      id: 'hc-16-specificity-lock',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'specificity-lock',
      kicker: 'CSS 詳細度',
      title: '詳細度のロック装置',
      desc: 'より強いセレクタで上書きされているロック装置を緑色に変えて開通させよう。',
      solutions: [
        {
          id: 'id-selector',
          title: 'IDセレクタ（#gate-lock）で上書き',
          achievement: '詳細度バトルの正当勝者',
          desc: 'CSS はセレクタの「詳細度（ID > クラス > タグ）」が高い指定が優先される仕組みです。既存のクラス指定よりも強い #gate-lock で green を指定することで、赤ロックを確実に緑へ上書きできます。',
          codeHint: '#gate-lock { background-color: green; }'
        },
        {
          id: 'id-class-combo',
          title: '複合セレクタで最優先指定',
          achievement: '念には念を重ねる慎重派',
          desc: '#gate-lock.lock-box のように ID とクラスを組み合わせると、単独の ID 指定よりもさらに高い詳細度になります。他の競合ルールに絶対に負けずに green を適用し、ロックを解除できます。',
          codeHint: '#gate-lock.lock-box { background-color: green; }'
        },
        {
          id: 'tag-id-combo',
          title: 'タグ＋IDセレクタで上書き',
          achievement: '詳細度を1点差で制した職人',
          desc: 'div#gate-lock のようにタグ名と ID を組み合わせると、単独の #gate-lock より詳細度が 1 点だけ高くなります。同じ ID を持つルール同士でも確実に上書きできる、実務でも効く優先度テクニックです。',
          codeHint: 'div#gate-lock { background-color: green; }'
        }
      ],
      puzzle: {
        mission: '封鎖壁を開けてゴール（G）へ向かおう。',
        startPos: { x: 28, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'lockDevice',
        hints: [
          'ロック装置に green を指定しても、元の赤い指定の方が優先（詳細度が高い）されている。',
          'CSS の強さは tag < .class < #id の順。後の行に書いても弱いセレクタでは勝てない。',
          'lock.css で #gate-lock、div#gate-lock、または #gate-lock.lock-box を green にしよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawCss = vals['lockDevice:css'] || '';
          const resolved = helpers.resolveSpecificityCss(rawCss, { id: 'gate-lock', classes: ['lock-box'], tag: 'div' });
          const bg = resolved['background-color'] || 'red';
          const isGreen = helpers.isGreenColorValue(bg);

          if (isGreen) {
            const cleanCss = typeof helpers.stripCssComments === 'function' ? helpers.stripCssComments(rawCss) : rawCss;
            const comboMatches = cleanCss.match(/(?:#gate-lock\.lock-box|\.lock-box#gate-lock)\s*\{([^}]*)\}/gi) || [];
            let hasCombo = false;
            for (let i = 0; i < comboMatches.length; i++) {
              const innerM = comboMatches[i].match(/\{([^}]*)\}/);
              if (innerM && helpers.isGreenColorValue(helpers.extractLastCssValue(innerM[1], 'background-color'))) {
                hasCombo = true;
              }
            }
            const tagIdMatches = cleanCss.match(/\bdiv#gate-lock\s*\{([^}]*)\}/gi) || [];
            let hasTagId = false;
            for (let i = 0; i < tagIdMatches.length; i++) {
              const innerM = tagIdMatches[i].match(/\{([^}]*)\}/);
              if (innerM && helpers.isGreenColorValue(helpers.extractLastCssValue(innerM[1], 'background-color'))) {
                hasTagId = true;
              }
            }
            return {
              passable: true,
              solutionId: hasCombo ? 'id-class-combo' : hasTagId ? 'tag-id-combo' : 'id-selector',
              visual: { bg: bg, wallHidden: false, open: true },
              statusLabel: 'OPEN!'
            };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { bg: bg, wallHidden: false, open: false },
            statusLabel: 'LOCK',
            blockMsg: 'ロック装置が赤いままのため通れない！より強いセレクタで上書きしよう。'
          };
        },
        objects: [
          {
            id: 'lockDevice',
            name: 'ロック装置',
            assetKey: 'panel',
            x: 84,
            y: 78,
            w: 84,
            h: 64,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'lock.html', readOnly: true, readOnlyCode: '<div id="gate-lock" class="lock-box">LOCK</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'lock.css',
                initialCode: '#gate-lock {\n  background-color: red;\n}\ndiv {\n  background-color: green;\n}',
                template: [
                  '#gate-lock {\n  background-color: red;\n}\n',
                  { id: 'sel', options: ['div', '.lock-box', '#gate-lock', 'div#gate-lock', '#gate-lock.lock-box'], initial: 'div' },
                  ' {\n  background-color: ',
                  { id: 'col', options: ['green', 'red'], initial: 'green', hardOnly: true, normalValue: 'green' },
                  ';\n}'
                ],
                choices: [
                  { label: '#gate-lock { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\n#gate-lock {\n  background-color: green;\n}', correct: true },
                  { label: 'div#gate-lock { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\ndiv#gate-lock {\n  background-color: green;\n}', correct: true },
                  { label: '#gate-lock.lock-box { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\n#gate-lock.lock-box {\n  background-color: green;\n}', correct: true },
                  { label: '.lock-box { background-color: green; }', code: '#gate-lock {\n  background-color: red;\n}\n.lock-box {\n  background-color: green;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'lockWall',
            name: '封鎖壁',
            assetKey: 'wall',
            x: 184,
            y: 0,
            w: 44,
            h: 220,
            editable: false,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'wall.html', readOnly: true, readOnlyCode: '<div class="lock-wall">封鎖中</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'wall.css',
                readOnly: true,
                readOnlyCode: '.lock-wall {\n  display: flex;\n  opacity: 1;\n}'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 17. 崩れた2カラム足場（box-sizing: border-box / width 縮小 / padding 0）
    // ----------------------------------------------------------------
    {
      id: 'hc-17-border-box-floor',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'border-box-floor',
      kicker: 'CSS box-sizing',
      title: '崩れた2カラムの足場',
      desc: 'padding と border の分で 2 段に崩れた足場を、横 1 列に揃えて谷を渡ろう。',
      solutions: [
        {
          id: 'border-box',
          title: 'box-sizing: border-box で内包',
          achievement: '実務の鉄則 border-box',
          desc: 'box-sizing: border-box; は、padding と border を width の計算の内側に含める CSS です。標準（content-box）だと 50%＋余白で 100% を超えて崩れる 2 枚の足場が、1 行にピッタリ収まり渡れます。',
          codeHint: 'box-sizing: border-box; width: 50%;'
        },
        {
          id: 'shrink-width',
          title: 'width を 30% 以下へ縮小',
          achievement: '引き算で収める堅実エンジニア',
          desc: 'content-box では「width＋padding＋border」の合計が要素全体の幅になります。width を 30% 以下に減らせば余白を含めても合計 100% 以内に収まるため、折り返さず 1 行の足場になります。',
          codeHint: 'width: 30%;'
        },
        {
          id: 'zero-padding',
          title: 'padding: 0px で余白を削減',
          achievement: '余白を削ってスリム化成功',
          desc: 'padding は、要素の中身と枠線（border）の間にとる内側の余白を決める CSS です。余計な padding を 0px に減らせば全体幅のはみ出しが解消され、2 枚の足場が横一列に並んで渡れます。',
          codeHint: 'padding: 0px; width: 46%;'
        }
      ],
      puzzle: {
        mission: '足場を横 1 列に並べて谷を渡り、ゴール（G）へ向かおう。',
        startPos: { x: 28, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'colFloor',
        hints: [
          'width: 50% の足場が 2 枚あるのに、padding: 12px と border の分ではみ出して 2 段に落ちている。',
          'box-sizing: border-box; にすると padding / border が width の内側に収まる。',
          'box-sizing: border-box; ／ width: 30%; ／ padding: 0px; width: 46%; の 3 通り！'
        ],
        evaluate: function (vals, helpers) {
          const css = helpers.extractCss(vals['colFloor:css'] || '');
          const bs = helpers.extractLastCssValue(css, 'box-sizing').toLowerCase() || 'content-box';
          const wRaw = helpers.extractLastCssValue(css, 'width').toLowerCase();
          const wPct = parseFloat(wRaw);
          const pRaw = helpers.extractLastCssValue(css, 'padding').toLowerCase();
          const pM = pRaw.match(/^(\d+(?:\.\d+)?)px$/);
          const padPx = pM ? parseFloat(pM[1]) : 12;

          if (bs === 'border-box' && wRaw.indexOf('%') >= 0 && Number.isFinite(wPct) && wPct >= 40 && wPct <= 50) {
            return { passable: true, solutionId: 'border-box', visual: { singleRow: true, css: css }, statusLabel: '1列架橋！' };
          }
          if (wRaw.indexOf('%') >= 0 && Number.isFinite(wPct) && wPct >= 24 && wPct <= 32) {
            return { passable: true, solutionId: 'shrink-width', visual: { singleRow: true, css: css }, statusLabel: '幅調整OK！' };
          }
          if (padPx <= 0 && wRaw.indexOf('%') >= 0 && Number.isFinite(wPct) && wPct >= 40 && wPct <= 46) {
            return { passable: true, solutionId: 'zero-padding', visual: { singleRow: true, css: css }, statusLabel: '余白調整OK！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { singleRow: false, css: css },
            statusLabel: '2段崩れ',
            blockMsg: '足場が 2 段に崩れていて谷を渡れない！'
          };
        },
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
              { key: 'html', label: 'HTML', fileLabel: 'floor.html', readOnly: true, readOnlyCode: '<div class="row">\n  <div class="col">足場A</div>\n  <div class="col">足場B</div>\n</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'floor.css',
                initialCode: '.col {\n  box-sizing: content-box;\n  width: 50%;\n  padding: 12px;\n}',
                template: [
                  '.col {\n  box-sizing: ',
                  { id: 'bs', options: ['content-box', 'border-box'], initial: 'content-box' },
                  ';\n  width: ',
                  { id: 'w', options: ['50%', '46%', '30%', '60%'], initial: '50%' },
                  ';\n  padding: ',
                  { id: 'pad', options: ['12px', '0px'], initial: '12px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'box-sizing: border-box; width: 50%;', code: '.col {\n  box-sizing: border-box;\n  width: 50%;\n  padding: 12px;\n}', correct: true },
                  { label: 'width: 30%;', code: '.col {\n  box-sizing: content-box;\n  width: 30%;\n  padding: 12px;\n}', correct: true },
                  { label: 'padding: 0px; width: 46%;', code: '.col {\n  box-sizing: content-box;\n  width: 46%;\n  padding: 0px;\n}', correct: true },
                  { label: 'box-sizing: content-box; width: 60%;', code: '.col {\n  box-sizing: content-box;\n  width: 60%;\n  padding: 12px;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 18. 複合デバッグ最終試験（position + セミコロン / 遮蔽物 z-index:-1 / 壁 translateX）
    // ----------------------------------------------------------------
    {
      id: 'hc-18-combo-debug',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'combo-debug',
      kicker: '実務デバッグ',
      title: '沈黙した起動パネル',
      desc: '重なり順と記述ミスの両方が絡んだパネルを修理して、封鎖を突破しよう。',
      solutions: [
        {
          id: 'fix-both',
          title: 'position と記述区切りを修正',
          achievement: 'バグの連鎖を断つ名探偵',
          desc: 'z-index は position（relative 等）指定がないと効かず、CSS 宣言の末尾にセミコロン（;）が抜けると次の行まで無効になります。両方を正しく直すことでパネルが手前で緑点灯し、封鎖が開きます。',
          codeHint: 'position: relative; z-index: 20; background-color: green;'
        },
        {
          id: 'cover-back',
          title: '遮蔽物を z-index: -1 で奥へ退避',
          achievement: '黒子を裏方へ送り返した',
          desc: 'z-index: -1; は、position 指定と組み合わせて要素の重なり順を奥へ下げる CSS です。遮蔽物をパネルの裏側へ回し、さらにパネル末尾のセミコロン（;）を補えば緑指定が有効になり起動します。',
          codeHint: '.cover { position: relative; z-index: -1; }'
        },
        {
          id: 'wall-slide',
          title: '封鎖壁を translateX で横スライド',
          achievement: '起動盤無視の力業スライド',
          desc: 'transform: translateX(110px); は、要素を元のレイアウト位置から右方向へ平行移動させる CSS です。複合バグのパネル修理をバイパスし、封鎖壁そのものを横へずらせばゴールへ進めます。',
          codeHint: '.lock-wall { transform: translateX(110px); }'
        }
      ],
      puzzle: {
        mission: '起動パネルを修理して封鎖を突破し、ゴール（G）へ向かおう。',
        startPos: { x: 28, y: 102 },
        goalRect: { x: 334, y: 96, w: 46, h: 48 },
        defaultSelectedObjId: 'comboPanel',
        hints: [
          'パネルが遮蔽物の裏に隠れており、緑色の指定もブラウザに無視されている。',
          'position: static では z-index が効かない。また直前の行末に区切りが無いと次の行が壊れる。',
          'panel.css で position: relative; ＋セミコロン補完（封鎖壁の横スライド、または Hard で遮蔽物の z-index: -1; も可）しよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawCss = vals['comboPanel:css'] || '';
          const pCss = helpers.extractCssForSelector(rawCss, '.panel') || helpers.extractCss(rawCss);
          const cCss = helpers.extractCssForSelector(rawCss, '.cover');
          const wCss = helpers.extractCss(vals['lockWall:css'] || '');
          const wTf = helpers.extractLastCssValue(wCss, 'transform');
          const wTxMatch = wTf.match(/translateX\s*\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
          const wSlid = !!(wTxMatch && Math.abs(parseFloat(wTxMatch[1])) >= 80);
          const cPos = (helpers.extractLastCssValue(cCss, 'position') || 'relative').toLowerCase();
          const cZ = parseInt(helpers.extractLastCssValue(cCss, 'z-index'), 10);
          const cBack = cPos !== 'static' && Number.isFinite(cZ) && cZ < 0;
          const pos = helpers.extractLastCssValue(pCss, 'position').toLowerCase() || 'static';
          const zi = parseInt(helpers.extractLastCssValue(pCss, 'z-index'), 10);
          const bg = helpers.extractLastCssValue(pCss, 'background-color');
          const bgGreen = helpers.isGreenColorValue(bg);

          if (wSlid) {
            return { passable: true, solutionId: 'wall-slide', visual: { panelCss: pCss, coverCss: cCss, coverHidden: false, wallHidden: false, wallSlid: true, open: true }, statusLabel: '壁スライド' };
          }
          if (cBack && bgGreen) {
            return { passable: true, solutionId: 'cover-back', visual: { panelCss: pCss, coverCss: cCss, coverHidden: false, wallHidden: false, wallSlid: false, open: true }, statusLabel: '遮蔽後退OK!' };
          }
          if (pos !== 'static' && Number.isFinite(zi) && zi > 10 && bgGreen) {
            return { passable: true, solutionId: 'fix-both', visual: { panelCss: pCss, coverCss: cCss, coverHidden: false, wallHidden: false, wallSlid: false, open: true }, statusLabel: '起動OK!' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { panelCss: pCss, coverCss: cCss, coverHidden: false, wallHidden: false, wallSlid: false, open: false },
            statusLabel: '停止中',
            blockMsg: '起動パネルがまだ正常に動いていない！2つの原因を確認しよう。'
          };
        },
        objects: [
          {
            id: 'comboPanel',
            name: '起動パネル',
            assetKey: 'panel',
            x: 80,
            y: 74,
            w: 92,
            h: 72,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'panel.html', readOnly: true, readOnlyCode: '<div class="cover">遮蔽物</div>\n<div class="panel">起動盤</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'panel.css',
                initialCode: '.cover {\n  position: relative;\n  z-index: 10;\n}\n.panel {\n  position: static;\n  z-index: 20\n  background-color: green;\n}',
                template: [
                  '.cover {\n  position: relative;\n  z-index: ',
                  { id: 'cZ', options: ['10', '-1'], initial: '10', hardOnly: true, normalValue: '10' },
                  ';\n}\n.panel {\n  position: ',
                  { id: 'pos', options: ['static', 'relative'], initial: 'static' },
                  ';\n  z-index: 20',
                  { id: 'semi', options: ['（なし）', ';'], initial: '（なし）' },
                  '\n  background-color: green;\n}'
                ],
                choices: [
                  { label: 'position: relative; / z-index: 20;', code: '.cover {\n  position: relative;\n  z-index: 10;\n}\n.panel {\n  position: relative;\n  z-index: 20;\n  background-color: green;\n}', correct: true },
                  { label: '.cover { z-index: -1; } / 緑有効', code: '.cover {\n  position: relative;\n  z-index: -1;\n}\n.panel {\n  position: static;\n  z-index: 20;\n  background-color: green;\n}', correct: true },
                  { label: 'position: static; / z-index: 20;', code: '.cover {\n  position: relative;\n  z-index: 10;\n}\n.panel {\n  position: static;\n  z-index: 20;\n  background-color: green;\n}', correct: false },
                  { label: 'position: relative; / z-index: 20（区切りなし）', code: '.cover {\n  position: relative;\n  z-index: 10;\n}\n.panel {\n  position: relative;\n  z-index: 20\n  background-color: green;\n}', correct: false }
                ]
              }
            ]
          },
          {
            id: 'lockWall',
            name: '封鎖壁',
            assetKey: 'wall',
            x: 184,
            y: 0,
            w: 44,
            h: 220,
            editable: true,
            isCustomRender: true,
            tabs: [
              { key: 'html', label: 'HTML', fileLabel: 'wall.html', readOnly: true, readOnlyCode: '<div class="lock-wall">封鎖中</div>' },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'wall.css',
                initialCode: '.lock-wall {\n  display: flex;\n  transform: translateX(0px);\n  opacity: 1;\n}',
                template: [
                  '.lock-wall {\n  display: flex;\n  transform: ',
                  { id: 'tf', options: ['translateX(0px)', 'translateX(40px)', 'translateX(110px)'], initial: 'translateX(0px)' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1', hardOnly: true, normalValue: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'transform: translateX(110px);', code: '.lock-wall {\n  display: flex;\n  transform: translateX(110px);\n  opacity: 1;\n}', correct: true },
                  { label: 'opacity: 0;', code: '.lock-wall {\n  display: flex;\n  transform: translateX(0px);\n  opacity: 0;\n}', correct: false },
                  { label: 'transform: translateX(40px);', code: '.lock-wall {\n  display: flex;\n  transform: translateX(40px);\n  opacity: 1;\n}', correct: false },
                  { label: 'display: block;', code: '.lock-wall {\n  display: block;\n  transform: translateX(0px);\n  opacity: 1;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 19. セレクタ誤記ゲート（.class / #id / div.class）
    // ----------------------------------------------------------------
    {
      id: 'hc-19-selector-typo',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'selector-typo',
      kicker: 'CSS セレクタ基礎',
      title: '届かないCSSの呪い',
      desc: 'CSS のセレクタ記法とスペルを正しく直してロック扉を緑点灯させよう。',
      solutions: [
        {
          id: 'dot-class',
          title: 'クラスセレクタ（.gate-lock）に修正',
          achievement: 'ドットひとつで世界が開く',
          desc: 'CSS で HTML の class 属性を指定するときは、名前の先頭にドット（.）を付ける決まりです。さらに綴りミス（gate-lck）を gate-lock へ直すことで初めてスタイルが一致し、扉が開きます。',
          codeHint: '.gate-lock { background-color: green; }'
        },
        {
          id: 'hash-id',
          title: 'IDセレクタ（#gate-main）に修正',
          achievement: '名指しでロックを解除する達人',
          desc: 'CSS で HTML の id 属性を指定するときは、先頭にシャープ（#）を付けて一意の要素を狙います。id="gate-main" と一致する #gate-main を選べば、確実に緑色の指定が効いて開門します。',
          codeHint: '#gate-main { background-color: green; }'
        },
        {
          id: 'combo-selector',
          title: 'タグ＋クラス（div.gate-lock）に修正',
          achievement: '念入りに的を絞るスナイパー',
          desc: 'div.gate-lock のようにタグ名とクラス名を続けると、そのタグかつ指定クラスの要素だけにスタイルを当てられます。先頭にタグ名を添えた正確な指定で対象を特定し、ロックを解除できます。',
          codeHint: 'div.gate-lock { background-color: green; }'
        }
      ],
      puzzle: {
        mission: 'セレクタの誤記を直して扉を緑点灯させ、ゴール（G）へ向かおう。',
        startPos: { x: 28, y: 112 },
        goalRect: { x: 334, y: 108, w: 46, h: 48 },
        defaultSelectedObjId: 'lockGate',
        hints: [
          'HTML の要素には id="gate-main" と class="gate-lock" が付いている。',
          'CSS で class を選ぶときは先頭に .、id を選ぶときは先頭に # が必要で、1文字でも綴りが違うと効かない。',
          '.gate-lock ／ #gate-main ／ div.gate-lock のいずれかで背景を green にしよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawCss = vals['lockGate:css'] || '';
          const cleanCss = typeof helpers.stripCssComments === 'function' ? helpers.stripCssComments(rawCss) : rawCss;
          const resolved = helpers.resolveSpecificityCss(cleanCss, { id: 'gate-main', classes: ['gate-lock'], tag: 'div' });
          const bg = resolved['background-color'] || '';
          const isGreen = helpers.isGreenColorValue(bg);

          if (isGreen) {
            let solId = 'dot-class';
            if (/#gate-main\b/i.test(cleanCss)) solId = 'hash-id';
            else if (/\bdiv\.gate-lock\b/i.test(cleanCss)) solId = 'combo-selector';
            return { passable: true, solutionId: solId, visual: { open: true }, statusLabel: 'OPEN!' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { open: false },
            statusLabel: 'LOCKED',
            blockMsg: 'CSS セレクタが HTML の要素に届いていない！先頭記号と綴りを確認しよう。'
          };
        },
        objects: [
          {
            id: 'lockGate',
            name: 'ロック扉',
            assetKey: 'door',
            x: 174,
            y: 86,
            w: 76,
            h: 106,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'gate.html',
                readOnly: true,
                readOnlyCode: '<div id="gate-main" class="gate-lock">\n  LOCKED\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'gate.css',
                initialCode: 'gate-lck {\n  background-color: green;\n}',
                template: [
                  { id: 'prefix', options: ['（なし）', '.', '#', 'div.'], initial: '（なし）' },
                  { id: 'name', options: ['gate-lck', 'gate-lock', 'gate-main'], initial: 'gate-lck' },
                  ' {\n  background-color: ',
                  { id: 'col', options: ['green', 'red'], initial: 'green', hardOnly: true, normalValue: 'green' },
                  ';\n}'
                ],
                choices: [
                  { label: '.gate-lock { background-color: green; }', code: '.gate-lock {\n  background-color: green;\n}', correct: true },
                  { label: '#gate-main { background-color: green; }', code: '#gate-main {\n  background-color: green;\n}', correct: true },
                  { label: 'div.gate-lock { background-color: green; }', code: 'div.gate-lock {\n  background-color: green;\n}', correct: true },
                  { label: '#gate-lock { background-color: green; }', code: '#gate-lock {\n  background-color: green;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 20. はみ出す案内バナー（<br> / <p>分割 / white-space: normal）
    // ----------------------------------------------------------------
    {
      id: 'hc-20-br-wrap',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'br-wrap',
      kicker: 'HTML 改行基礎',
      title: '通路を塞ぐ長文バナー',
      desc: '改行されず横にはみ出して通路を塞いでいる案内文を、読みやすく折り返そう。',
      solutions: [
        {
          id: 'br-tag',
          title: '<br> タグで改行を挿入',
          achievement: 'ここぞの一行カット職人',
          desc: '<br> は、同じ段落の途中で強制的に改行を入れるための HTML タグです。長すぎる案内文の区切りに <br> を入れることで横幅が半分ほどに収まり、通路のスペースが空きます。',
          codeHint: '重要ミーティング！<br>全員10F集合！'
        },
        {
          id: 'p-split',
          title: '<p> 段落を 2 つに分割',
          achievement: '読みやすい文章構成の優等生',
          desc: '<p> タグは文章の「段落（ブロック）」を表す HTML 要素で、段落ごとに自動で改行と余白が入ります。一文を </p><p> で 2 つの段落に分けると意味構造も整い、バナーがコンパクトに収まります。',
          codeHint: '</p><p>'
        },
        {
          id: 'css-wrap',
          title: 'white-space: normal で自動折り返し',
          achievement: '画面幅に優しい自動改行派',
          desc: 'white-space: normal; は、親の幅に合わせてブラウザが自動でテキストを折り返す CSS です。改行禁止（nowrap）を解除して最大幅を制限すれば、HTML を触らずとも文章がスッキリ収まります。',
          codeHint: 'white-space: normal;'
        }
      ],
      puzzle: {
        mission: 'はみ出した案内バナーを折り返して通路を空け、ゴール（G）へ向かおう。',
        startPos: { x: 24, y: 112 },
        goalRect: { x: 334, y: 108, w: 46, h: 48 },
        defaultSelectedObjId: 'banner',
        hints: [
          '1行に伸びきった案内バナーが廊下を横方向に塞いでいる。',
          'HTML なら <br> や </p><p> で行を分けられる。CSS なら white-space を確認しよう。',
          'banner.html で改行を入れるか、banner.css で white-space: normal;（max-width: 120px;）にしよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawHtml = helpers.stripHtmlComments(vals['banner:html'] || '');
          const css = helpers.extractCss(vals['banner:css'] || '');
          const ws = helpers.extractLastCssValue(css, 'white-space').toLowerCase();
          const mwMatch = helpers.extractLastCssValue(css, 'max-width').match(/^(\d+(?:\.\d+)?)px$/i);
          const mwOk = !mwMatch || parseFloat(mwMatch[1]) <= 180;

          if (/<br\s*\/?>/i.test(rawHtml)) {
            return { passable: true, solutionId: 'br-tag', visual: { wrapped: true, label: '本日19時から重要ミーティング！\n全員10F集合！' }, statusLabel: '改行OK' };
          }
          if (/^<p\b/i.test(rawHtml.trim()) && /<\/p>\s*<p\b[^>]*>/i.test(rawHtml) && /<\/p>\s*$/i.test(rawHtml.trim())) {
            return { passable: true, solutionId: 'p-split', visual: { wrapped: true, label: '本日19時から重要ミーティング！\n\n全員10F集合！' }, statusLabel: '段落分割OK' };
          }
          if ((ws === 'normal' || ws === 'pre-wrap') && mwOk) {
            return { passable: true, solutionId: 'css-wrap', visual: { wrapped: true, label: '本日19時から\n重要ミーティング！\n全員10F集合！' }, statusLabel: '自動折返OK' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { wrapped: false, label: '本日19時から重要ミーティング！全員10F集合！' },
            statusLabel: 'はみ出し中',
            blockMsg: '案内バナーが 1 行に伸びきって通路を塞いでいる！'
          };
        },
        objects: [
          {
            id: 'banner',
            name: '案内バナー',
            assetKey: 'sign',
            x: 108,
            y: 104,
            w: 196,
            h: 56,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'banner.html',
                initialCode: '<p class="banner">本日19時から重要ミーティング！全員10F集合！</p>',
                template: [
                  '<',
                  { id: 'tag', options: ['p', 'div'], initial: 'p', hardOnly: true, normalValue: 'p' },
                  ' class="banner">本日19時から重要ミーティング！',
                  { id: 'sep', options: ['（なし）', '<br>', '</p><p>'], initial: '（なし）' },
                  '全員10F集合！',
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '<br> で改行する', code: '<p class="banner">本日19時から重要ミーティング！<br>全員10F集合！</p>', correct: true },
                  { label: '</p><p> で段落を分ける', code: '<p class="banner">本日19時から重要ミーティング！</p><p>全員10F集合！</p>', correct: true },
                  { label: '改行なしのまま', code: '<p class="banner">本日19時から重要ミーティング！全員10F集合！</p>', correct: false },
                  { label: '<span> で囲む', code: '<p class="banner">本日19時から重要ミーティング！<span>全員10F集合！</span></p>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'banner.css',
                initialCode: '.banner {\n  white-space: nowrap;\n  max-width: 120px;\n}',
                template: [
                  '.banner {\n  white-space: ',
                  { id: 'ws', options: ['nowrap', 'normal', 'pre-wrap'], initial: 'nowrap' },
                  ';\n  max-width: ',
                  { id: 'mw', options: ['120px', '320px'], initial: '120px', hardOnly: true, normalValue: '120px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'white-space: normal;', code: '.banner {\n  white-space: normal;\n  max-width: 120px;\n}', correct: true },
                  { label: 'white-space: pre-wrap;', code: '.banner {\n  white-space: pre-wrap;\n  max-width: 120px;\n}', correct: true },
                  { label: 'white-space: nowrap;', code: '.banner {\n  white-space: nowrap;\n  max-width: 120px;\n}', correct: false },
                  { label: 'max-width: 320px;', code: '.banner {\n  white-space: nowrap;\n  max-width: 320px;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 21. 散らばった備品リスト（<ul><li> / <ol><li> / flex-direction: column）
    // ----------------------------------------------------------------
    {
      id: 'hc-21-list-order',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'list-order',
      kicker: 'HTML リスト基礎',
      title: '散らかった備品リスト',
      desc: '横に広がって通路を塞ぐ備品を、リスト構造や縦並びでコンパクトに片付けよう。',
      solutions: [
        {
          id: 'ul-list',
          title: '<ul><li> で箇条書きリスト化',
          achievement: '整理整頓のプロフェッショナル',
          desc: '<ul> と <li> は、順序のない箇条書きリストを作るための HTML タグです。span で横並びになっていた備品を正しいリスト構造に直すと、縦に整列してスッキリ通路が空きます。',
          codeHint: '<ul><li>PC</li>...</ul>'
        },
        {
          id: 'ol-list',
          title: '<ol><li> で番号付きリスト化',
          achievement: '手順書まで作れる几帳面派',
          desc: '<ol> と <li> は、連番の付いた手順リストを作るための HTML タグです。準備順に並んだ備品を番号付きリストへ変換することで視認性が上がり、縦に収まって通行できます。',
          codeHint: '<ol><li>PC</li>...</ol>'
        },
        {
          id: 'flex-column',
          title: 'flex-direction: column で縦並び化',
          achievement: '見た目だけ高速で縦積み完了',
          desc: 'flex-direction: column; は、Flexbox の子要素を横ではなく縦方向へ並べる CSS です。HTML タグを変えずに並び方向だけ縦へ切り替えても幅がスリムになり、廊下を通過できます。',
          codeHint: 'display: flex; flex-direction: column;'
        }
      ],
      puzzle: {
        mission: '横に散らかった備品を縦に片付け、ゴール（G）へ向かおう。',
        startPos: { x: 24, y: 112 },
        goalRect: { x: 334, y: 108, w: 46, h: 48 },
        defaultSelectedObjId: 'items',
        hints: [
          '備品 3 つが横一列に広がっていて通れない。',
          'HTML のリストは親が <ul> または <ol> で、各項目には <li> を使うのがルールだぞ。',
          'items.html を <ul>/<ol>＋<li> にするか、items.css で flex-direction: column; にしよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawHtml = helpers.stripHtmlComments(vals['items:html'] || '');
          const css = helpers.extractCss(vals['items:css'] || '');
          const liCount = (rawHtml.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || []).length;
          const isUl = /^<ul\b/i.test(rawHtml.trim()) && /<\/ul>\s*$/i.test(rawHtml.trim());
          const isOl = /^<ol\b/i.test(rawHtml.trim()) && /<\/ol>\s*$/i.test(rawHtml.trim());
          const isFlex = isFlexDisplay(css);
          const dir = helpers.extractLastCssValue(css, 'flex-direction').toLowerCase();

          if (isOl && liCount >= 3) {
            return { passable: true, solutionId: 'ol-list', visual: { ordered: true, numbered: true }, statusLabel: '番号リストOK' };
          }
          if (isUl && liCount >= 3) {
            return { passable: true, solutionId: 'ul-list', visual: { ordered: true, numbered: false }, statusLabel: '箇条書きOK' };
          }
          if (isFlex && dir === 'column') {
            return { passable: true, solutionId: 'flex-column', visual: { ordered: true, numbered: false }, statusLabel: '縦並びOK' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { ordered: false, numbered: false },
            statusLabel: '横並び中',
            blockMsg: '備品が横に広がったまま通れない！<ul>/<ol>＋<li> か縦並び CSS を試そう。'
          };
        },
        objects: [
          {
            id: 'items',
            name: '備品ボックス',
            assetKey: 'box',
            x: 118,
            y: 96,
            w: 174,
            h: 72,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'items.html',
                initialCode: '<div class="items">\n  <span>PC</span>\n  <span>電源</span>\n  <span>配線</span>\n</div>',
                template: [
                  '<',
                  { id: 'wrap', options: ['div', 'ul', 'ol'], initial: 'div' },
                  ' class="items">\n  ',
                  {
                    id: 'children',
                    options: [
                      '<span>PC</span>\n  <span>電源</span>\n  <span>配線</span>',
                      '<li>PC</li>\n  <li>電源</li>\n  <li>配線</li>'
                    ],
                    initial: '<span>PC</span>\n  <span>電源</span>\n  <span>配線</span>'
                  },
                  '\n',
                  { closeOf: 'wrap' }
                ],
                choices: [
                  { label: '<ul><li>...</li></ul>', code: '<ul class="items">\n  <li>PC</li>\n  <li>電源</li>\n  <li>配線</li>\n</ul>', correct: true },
                  { label: '<ol><li>...</li></ol>', code: '<ol class="items">\n  <li>PC</li>\n  <li>電源</li>\n  <li>配線</li>\n</ol>', correct: true },
                  { label: '<ul><span>...</span></ul>', code: '<ul class="items">\n  <span>PC</span>\n  <span>電源</span>\n  <span>配線</span>\n</ul>', correct: false },
                  { label: '<div><span>...</span></div>', code: '<div class="items">\n  <span>PC</span>\n  <span>電源</span>\n  <span>配線</span>\n</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'items.css',
                initialCode: '.items {\n  display: flex;\n  flex-direction: row;\n}',
                template: [
                  '.items {\n  display: ',
                  { id: 'disp', options: ['flex', 'block'], initial: 'flex', hardOnly: true, normalValue: 'flex' },
                  ';\n  flex-direction: ',
                  { id: 'dir', options: ['row', 'column'], initial: 'row' },
                  ';\n}'
                ],
                choices: [
                  { label: 'flex-direction: column;', code: '.items {\n  display: flex;\n  flex-direction: column;\n}', correct: true },
                  { label: 'flex-direction: row;', code: '.items {\n  display: flex;\n  flex-direction: row;\n}', correct: false },
                  { label: 'display: block; flex-direction: column;', code: '.items {\n  display: block;\n  flex-direction: column;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.items {\n  display: flex;\n  opacity: 0;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // 22. バラバラの荷物箱（<div class="group"> / <section> / margin-left: auto）
    // ----------------------------------------------------------------
    {
      id: 'hc-22-div-group',
      course: 'htmlcss',
      mechanic: 'barrier-gate',
      sceneType: 'div-group',
      kicker: 'HTML グループ化',
      title: '通路の箱をまとめて移動',
      desc: '荷物をコンテナタグでひとまとまりにし、まとめて右端へ片付けて道を開こう。',
      solutions: [
        {
          id: 'div-flex-end',
          title: '<div> でまとめ flex-end で右寄せ',
          achievement: '段ボール梱包のスペシャリスト',
          desc: '<div> は複数の要素をひとつの塊（コンテナ）としてまとめる基本の HTML タグです。箱を <div> で囲んで親に justify-content: flex-end; を効かせると、荷物全体を一括で右端へ動かせます。',
          codeHint: '<div class="group">...</div> / justify-content: flex-end;'
        },
        {
          id: 'section-group',
          title: '<section> で意味付きグループ化',
          achievement: 'セマンティック梱包の達人',
          desc: '<section> は関連する要素同士を「意味のある一つの区画」としてまとめる HTML タグです。ただの箱まとめに留まらず文書の構造が伝わりやすくなり、同じく右端へまとめて退避できます。',
          codeHint: '<section class="group">...</section>'
        },
        {
          id: 'div-margin-auto',
          title: 'margin-left: auto で右端へ押し出し',
          achievement: '左の余白で押す省エネ引っ越し',
          desc: 'Flex 子要素に margin-left: auto; を指定すると、空いている横幅すべてを左側の余白へ吸い込んで要素が右端にピタリと寄ります。<div> でまとめた荷物に使うと親の設定を変えずに片付きます。',
          codeHint: '.group { margin-left: auto; }'
        }
      ],
      puzzle: {
        mission: 'HTML で箱A・箱Bをグループ化し、CSS で右端へ片付けてゴール（G）へ向かおう。（両方修正が必要）',
        startPos: { x: 24, y: 112 },
        goalRect: { x: 334, y: 108, w: 46, h: 48 },
        defaultSelectedObjId: 'cargo',
        hints: [
          '今はインライン要素（<span>）で囲まれているため、ブロックの塊として正しく整理できていない。',
          'cargo.html で <div> か <section> に変えてまとめよう。',
          'cargo.css で justify-content: flex-end;（Hard では margin-left: auto; も可）にして右へ寄せよう。'
        ],
        evaluate: function (vals, helpers) {
          const rawHtml = helpers.stripHtmlComments(vals['cargo:html'] || '');
          const rawCss = vals['cargo:css'] || '';
          const roomCss = helpers.extractCssForSelector(rawCss, '.room') || helpers.extractCss(rawCss);
          const groupCss = helpers.extractCssForSelector(rawCss, '.group');
          const hasDiv = /<div\b[^>]*class\s*=\s*(?:"[^"]*\bgroup\b[^"]*"|'[^']*\bgroup\b[^']*')[^>]*>[\s\S]*<\/div>/i.test(rawHtml);
          const hasSection = /<section\b[^>]*class\s*=\s*(?:"[^"]*\bgroup\b[^"]*"|'[^']*\bgroup\b[^']*')[^>]*>[\s\S]*<\/section>/i.test(rawHtml);
          const grouped = hasDiv || hasSection;
          const isFlex = isFlexDisplay(roomCss);
          const jcEnd = helpers.extractLastCssValue(roomCss, 'justify-content').toLowerCase() === 'flex-end';
          const mlAuto = helpers.extractLastCssValue(groupCss, 'margin-left').toLowerCase() === 'auto';
          const movedRight = isFlex && (jcEnd || mlAuto);

          if (grouped && movedRight) {
            const solId = mlAuto ? 'div-margin-auto' : hasSection ? 'section-group' : 'div-flex-end';
            return { passable: true, solutionId: solId, visual: { grouped: true, movedRight: true }, statusLabel: '片付け完了！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { grouped: grouped, movedRight: movedRight },
            statusLabel: grouped ? 'まとめ済・未移動' : '未グループ化',
            blockMsg: !grouped
              ? '箱が <span> のままでブロックとしてまとまっていない！<div> か <section> で囲もう。'
              : '箱はまとまった！あとは CSS で右端（flex-end / margin-left: auto）へ寄せよう。'
          };
        },
        objects: [
          {
            id: 'cargo',
            name: '荷物コンテナ',
            assetKey: 'box',
            x: 112,
            y: 96,
            w: 178,
            h: 64,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'cargo.html',
                initialCode: '<div class="room">\n  <span class="group">\n    <div>箱A</div>\n    <div>箱B</div>\n  </span>\n</div>',
                template: [
                  '<div class="room">\n  <',
                  { id: 'wrap', options: ['span', 'div', 'section'], initial: 'span' },
                  ' class="group">\n    <div>箱A</div>\n    <div>箱B</div>\n  ',
                  { closeOf: 'wrap' },
                  '\n</div>'
                ],
                choices: [
                  { label: '<div class="group">...</div>', code: '<div class="room">\n  <div class="group">\n    <div>箱A</div>\n    <div>箱B</div>\n  </div>\n</div>', correct: true },
                  { label: '<section class="group">...</section>', code: '<div class="room">\n  <section class="group">\n    <div>箱A</div>\n    <div>箱B</div>\n  </section>\n</div>', correct: true },
                  { label: '<span class="group">...</span>', code: '<div class="room">\n  <span class="group">\n    <div>箱A</div>\n    <div>箱B</div>\n  </span>\n</div>', correct: false },
                  { label: '<br> で分けるだけ', code: '<div class="room">\n  <span>箱A</span><br><span>箱B</span>\n</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'cargo.css',
                initialCode: '.room {\n  display: flex;\n  justify-content: flex-start;\n}\n.group {\n  margin-left: 0px;\n}',
                template: [
                  '.room {\n  display: flex;\n  justify-content: ',
                  { id: 'jc', options: ['flex-start', 'flex-end'], initial: 'flex-start' },
                  ';\n}\n.group {\n  margin-left: ',
                  { id: 'ml', options: ['0px', 'auto'], initial: '0px', hardOnly: true, normalValue: '0px' },
                  ';\n}'
                ],
                choices: [
                  { label: 'justify-content: flex-end;', code: '.room {\n  display: flex;\n  justify-content: flex-end;\n}\n.group {\n  margin-left: 0px;\n}', correct: true },
                  { label: 'margin-left: auto;', code: '.room {\n  display: flex;\n  justify-content: flex-start;\n}\n.group {\n  margin-left: auto;\n}', correct: true },
                  { label: 'justify-content: flex-start;', code: '.room {\n  display: flex;\n  justify-content: flex-start;\n}\n.group {\n  margin-left: 0px;\n}', correct: false },
                  { label: 'margin-left: 0px;', code: '.room {\n  display: flex;\n  justify-content: flex-start;\n}\n.group {\n  margin-left: 0px;\n}', correct: false }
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
