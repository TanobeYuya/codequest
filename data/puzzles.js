/**
 * ====================================================================
 * パズルデータ（1F〜4F 探索パズル／追加・編集専用ファイル）
 * --------------------------------------------------------------------
 * 世界法則（全ステージ共通）：
 *   - opacity: 0   ＝ 透明になるだけ（存在は残る・当たり判定あり）
 *   - display: none ＝ 存在しない（描画も当たり判定も消滅）
 *
 * v0.18 仕様：
 *   - クイズバトルを廃止し、全階層を視覚連動パズルへ一本化。
 *   - 2F「橋」の初期状態を空白に変更。
 *   - 3F「タグの閉じ忘れ」を passage.html / passage.css の1文書構成＋各3スロットに拡充。
 *   - 4F「存在しないプロパティ」を視覚変化でデバッグ。
 *   - 難易度選択（Easy=4択 / Normal=ドロップダウン / Hard=自由コード）で UI を確定。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});

  Data.FLOORS = [
    {
      floor: 1,
      id: 'f1-img-src',
      chapter: 'Chapter 1: HTML & CSS の基礎',
      kicker: 'FLOOR 1 / HTML編',
      title: '閉ざされた扉',
      desc: '岩の画像を書き換えて鍵を手に入れ、扉を開けて進もう。',
      puzzle: {
        mission: '扉を開けてゴール（G）へ向かおう。',
        startPos: { x: 42, y: 112 },
        goalRect: { x: 332, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'rock',
        hints: [
          '扉や看板に近づいて調べてみよう。',
          '道にある「岩」の HTML タブを開いて、画像ファイル名（src）に注目しよう。',
          '岩の src を "key.png" に変えて鍵にし、近づいて取ってから扉へ向かおう。'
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
                  { label: '<img src="rock.png">', code: '<img src="rock.png" alt="道にある岩">', correct: false },
                  { label: '<img src="key.png">', code: '<img src="key.png" alt="鍵">', correct: true },
                  { label: '<img src="wall.png">', code: '<img src="wall.png" alt="壁">', correct: false },
                  { label: '<img href="rock.png">', code: '<img href="rock.png" alt="岩">', correct: false }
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
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'door.html',
                readOnly: true,
                readOnlyCode: '<div class="door" data-need="key.png">\n  <!-- 施錠中 -->\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'door.css',
                readOnly: true,
                readOnlyCode: '.door {\n  /* 鍵が必要 */\n}'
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
            editable: true,
            signMessage: '扉のコードに鍵の手がかりがあるようだ。',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                initialCode: '<p class="sign">扉のコードに鍵の手がかりがあるようだ。</p>',
                template: [
                  '<',
                  { id: 'tag', options: ['p', 'h1', 'span'], initial: 'p' },
                  ' class="sign">',
                  { id: 'text', options: ['扉のコードに鍵の手がかりがあるようだ。', '透明にしても存在は消えない。', 'HELLO WORLD'], initial: '扉のコードに鍵の手がかりがあるようだ。' },
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '扉のコードに鍵の手がかりがある。', code: '<p class="sign">扉のコードに鍵の手がかりがある。</p>', correct: true },
                  { label: '透明にしても存在は消えない。', code: '<p class="sign">透明にしても存在は消えない。</p>', correct: true },
                  { label: 'HELLO WORLD', code: '<p class="sign">HELLO WORLD</p>', correct: false },
                  { label: '看板テキスト', code: '<p class="sign">看板テキスト</p>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'sign.css',
                initialCode: '.sign {\n  display: flex;\n  opacity: 1;\n}',
                template: [
                  '.sign {\n  display: ',
                  { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                  ';\n  opacity: ',
                  { id: 'op', options: ['1', '0'], initial: '1' },
                  ';\n}'
                ],
                choices: [
                  { label: 'display: none;', code: '.sign {\n  display: none;\n  opacity: 1;\n}', correct: false },
                  { label: 'opacity: 0;', code: '.sign {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                  { label: 'opacity: 1;', code: '.sign {\n  display: flex;\n  opacity: 1;\n}', correct: false },
                  { label: 'display: flex;', code: '.sign {\n  display: flex;\n  opacity: 1;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      },
      coding: {
        mission: '【実践HTML】ボタンを押せる状態にして「できた！」を押そう。',
        fileLabel: 'switch.html',
        initialCode: '<button disabled>扉を開く</button>',
        placeholder: '<button>扉を開く</button>',
        snippets: ['<button>', '</button>'],
        hints: [
          '<button> タグに付いている属性に注目してみよう。',
          'ボタンを無効化している論理属性を取り除く必要がある。',
          'disabled を削除して <button>扉を開く</button> にしよう。'
        ],
        previewType: 'html-button',
        validate: function (code, previewEl) {
          const btn = previewEl ? previewEl.querySelector('button') : null;
          if (!btn) {
            return { ok: false, msg: '<button> タグが見つかりません。' };
          }
          const helpers = global.CodeQuest && global.CodeQuest.CodeHelpers;
          const parsed = helpers && helpers.parseHtmlTag ? helpers.parseHtmlTag(code) : null;
          const attrs = parsed ? parsed.attrs : {};
          if (btn.disabled || Object.prototype.hasOwnProperty.call(attrs, 'disabled')) {
            return { ok: false, msg: 'ボタンはまだロックされたままだ。' };
          }
          if (Object.prototype.hasOwnProperty.call(attrs, 'enabled')) {
            return { ok: false, msg: '無効な属性が含まれているようだ。' };
          }
          return { ok: true, msg: 'ロック解除！スイッチを押せるようになった！' };
        }
      }
    },
    {
      floor: 2,
      id: 'f2-font-size',
      chapter: 'Chapter 1: HTML & CSS の基礎',
      kicker: 'FLOOR 2 / CSS編',
      title: '深い谷を渡る',
      desc: '文字サイズを操作して谷に橋を架け、向こう岸へ渡ろう。',
      puzzle: {
        mission: '深い谷を越えてゴール（G）へ向かおう。',
        startPos: { x: 38, y: 106 },
        goalRect: { x: 334, y: 98, w: 46, h: 48 },
        defaultSelectedObjId: 'bridge',
        hints: [
          '谷の向こう岸まで届く足場を作れないか調べてみよう。',
          '橋の HTML に横棒（ー）を入れて、CSS で文字サイズを大きくしよう。',
          'HTML を「ー」、CSS を font-size: 220px; にして反映すると向こう岸まで届く。'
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
                  { id: 'text', options: ['（空白）', 'ー', '・', '…', '○'], initial: '（空白）' },
                  { closeOf: 'tag' }
                ],
                choices: [
                  { label: '（空白）', code: '<span class="bridge"> </span>', correct: false },
                  { label: 'ー', code: '<span class="bridge">ー</span>', correct: true },
                  { label: '・', code: '<span class="bridge">・</span>', correct: false },
                  { label: '○', code: '<span class="bridge">○</span>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'bridge.css',
                initialCode: '.bridge {\n  font-size: 20px;\n  color: #92400e;\n}',
                template: [
                  '.bridge {\n  ',
                  { id: 'prop', options: ['font-size', 'font-color', 'width', 'padding'], initial: 'font-size' },
                  ': ',
                  { id: 'size', options: ['20px', '60px', '100px', '220px'], initial: '20px' },
                  ';\n  color: ',
                  { id: 'color', options: ['#92400e', 'red', 'blue', 'green'], initial: '#92400e' },
                  ';\n}'
                ],
                choices: [
                  { label: 'font-size: 20px;', code: '.bridge {\n  font-size: 20px;\n  color: #92400e;\n}', correct: false },
                  { label: 'font-size: 100px;', code: '.bridge {\n  font-size: 100px;\n  color: #92400e;\n}', correct: false },
                  { label: 'font-size: 220px;', code: '.bridge {\n  font-size: 220px;\n  color: #92400e;\n}', correct: true },
                  { label: 'font-color: 220px;', code: '.bridge {\n  font-color: 220px;\n  color: #92400e;\n}', correct: false }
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
            signMessage: 'この先、深い谷。足元が途切れると落ちてしまう。',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                readOnly: true,
                readOnlyCode: '<div class="sign">\n  <p>この先、深い谷。足元注意。</p>\n</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'sign.css',
                readOnly: true,
                readOnlyCode: '.sign {\n  color: #92400e;\n}'
              }
            ]
          },
          {
            id: 'player',
            name: '自機',
            assetKey: 'player',
            isRealPlayer: true,
            editable: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'player.html',
                readOnly: true,
                readOnlyCode: '<div class="player">■自</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'player.css',
                initialCode: '.player {\n  background-color: #dbeafe;\n  border-radius: 10px;\n}',
                template: [
                  '.player {\n  background-color: ',
                  { id: 'bg', options: ['#dbeafe', '#fef08a', '#fbcfe8', '#bbf7d0'], initial: '#dbeafe' },
                  ';\n  border-radius: ',
                  { id: 'rad', options: ['10px', '50%', '0px'], initial: '10px' },
                  ';\n}'
                ],
                choices: [
                  { label: '#fef08a', code: '.player {\n  background-color: #fef08a;\n  border-radius: 10px;\n}', correct: false },
                  { label: '#fbcfe8 / 50%', code: '.player {\n  background-color: #fbcfe8;\n  border-radius: 50%;\n}', correct: false },
                  { label: '#bbf7d0', code: '.player {\n  background-color: #bbf7d0;\n  border-radius: 10px;\n}', correct: false },
                  { label: '#dbeafe', code: '.player {\n  background-color: #dbeafe;\n  border-radius: 10px;\n}', correct: false }
                ]
              }
            ]
          }
        ]
      },
      coding: {
        mission: '【実践CSS】警告看板を「大きく」「赤文字」に整えよう！',
        fileLabel: 'sign.css',
        initialCode: 'font-size: 16px;\ncolor: #334155;',
        placeholder: 'font-size: 36px;\ncolor: red;',
        snippets: ['font-size: 36px;', 'color: red;', 'background-color: #fef2f2;'],
        hints: [
          '文字サイズと文字色の2つのプロパティを調整しよう。',
          '文字サイズは 32px 以上、文字色は赤系を指定する。',
          'font-size: 36px; と color: red; の2行を書いてみよう。'
        ],
        previewType: 'css-sign',
        validate: function (code, previewEl) {
          const target = previewEl ? previewEl.querySelector('.coding-preview-sign') : null;
          if (!target) return { ok: false, msg: 'プレビュー描画に失敗しました。' };
          if (/font-color/i.test(code)) {
            return { ok: false, msg: '存在しないプロパティが含まれている。' };
          }
          const cs = global.getComputedStyle(target);
          const fontSize = parseFloat(cs.fontSize);
          const rgb = cs.color.match(/\d+/g);
          const isReddish = rgb && Number(rgb[0]) >= 180 && Number(rgb[1]) <= 100 && Number(rgb[2]) <= 100;
          if (fontSize < 32) {
            return { ok: false, msg: 'まだ文字が小さいようだ（現在 ' + Math.round(fontSize) + 'px）。' };
          }
          if (!isReddish) {
            return { ok: false, msg: 'まだ文字が赤になっていない。' };
          }
          return { ok: true, msg: '警告看板が完成した！' };
        }
      }
    },
    {
      floor: 3,
      id: 'f3-unclosed-tag',
      chapter: 'Chapter 1: HTML & CSS の基礎',
      kicker: 'FLOOR 3 / HTMLデバッグ編',
      title: '飲み込まれた通路',
      desc: '赤い壁の枠が下の通路まで飲み込んでいる。コードを直して通路を解放しよう。',
      puzzle: {
        mission: '通路を解放してゴール（G）へ向かおう。',
        startPos: { x: 34, y: 100 },
        goalRect: { x: 334, y: 116, w: 46, h: 50 },
        defaultSelectedObjId: 'passage',
        hints: [
          '壁の赤い枠が、下の通路まで飲み込んでしまっているようだ。コードの構造をよく見てみよう。',
          '同じ HTML の中で壁タグが正しく閉じられていないと、後ろにある通路まで壁の中に巻き込まれてしまう。',
          'passage.html の壁の閉じタグを </div>（開始タグと一致する閉じタグ）に直して反映すると、壁と通路が分離して通れるようになる。'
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
                  { label: '<div> のまま', code: '<div class="wall">\n  壁\n<div>\n<div class="gate">\n  通路\n</div>', correct: false },
                  { label: '</span> で閉じる', code: '<div class="wall">\n  壁\n</span>\n<div class="gate">\n  通路\n</div>', correct: false },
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
                  { label: '.wall { display: none; }', code: '.wall {\n  display: none;\n  opacity: 1;\n}\n.gate {\n  display: flex;\n}', correct: false },
                  { label: '.wall { opacity: 0; }', code: '.wall {\n  display: flex;\n  opacity: 0;\n}\n.gate {\n  display: flex;\n}', correct: false },
                  { label: '.wall { display: flex; }', code: '.wall {\n  display: flex;\n  opacity: 1;\n}\n.gate {\n  display: flex;\n}', correct: false },
                  { label: '.wall { opacity: 0.3; }', code: '.wall {\n  display: flex;\n  opacity: 0.3;\n}\n.gate {\n  display: flex;\n}', correct: false }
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
            signMessage: '壁の枠が下の通路まで飲み込んでいるようだ。',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'sign.html',
                readOnly: true,
                readOnlyCode: '<p class="sign">\n  壁の枠が下の通路まで飲み込んでいるようだ。\n</p>'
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
    {
      floor: 4,
      id: 'f4-signal-color',
      chapter: 'Chapter 1: HTML & CSS の基礎',
      kicker: 'FLOOR 4 / CSSデバッグ編',
      title: '壊れた信号機',
      desc: '赤と書いてあるのに光らない信号機を修理して、交差点を渡ろう。',
      puzzle: {
        mission: '道路を渡ってゴール（G）へ向かおう。',
        startPos: { x: 183, y: 18 },
        goalRect: { x: 177, y: 166, w: 46, h: 44 },
        defaultSelectedObjId: 'signal',
        hints: [
          'コードには赤と書いてあるのに、画面の赤ランプが光っていない。プロパティ名をよく見よう。',
          '存在しないプロパティや文字色（color）ではランプ本体は光らない。また、青ランプも消灯する必要がある。',
          '.lamp-red を background-color: red;、.lamp-blue を background-color: gray; に直して反映しよう。'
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
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'car.html',
                readOnly: true,
                readOnlyCode: '<div class="car-lane">暴走車列</div>'
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'car.css',
                readOnly: true,
                readOnlyCode: '.car-lane {\n  /* 走行中 */\n}'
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
            signMessage: '赤ランプが点いていない。コード通りなら光るはずなのに…？',
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'notice.html',
                readOnly: true,
                readOnlyCode: '<p class="notice">\n  赤信号で止まれ。\n</p>'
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
      },
      coding: {
        mission: '【実践CSS】箱を右端のスイッチまで移動させよう！',
        fileLabel: 'box.css',
        initialCode: 'display: block;\njustify-content: flex-start;',
        placeholder: 'display: flex;\njustify-content: flex-end;',
        snippets: ['display: flex;', 'justify-content: flex-end;', 'justify-content: center;'],
        hints: [
          'まず Flexbox を有効にしてから、横方向の揃え方を指定しよう。',
          'display に flex、水平揃えに右寄せの値を指定する。',
          'display: flex; と justify-content: flex-end; を書こう。'
        ],
        previewType: 'css-flex',
        validate: function (code, previewEl) {
          const area = previewEl ? previewEl.querySelector('.coding-preview-flex') : null;
          if (!area) return { ok: false, msg: 'プレビュー描画に失敗しました。' };
          const cs = global.getComputedStyle(area);
          if (cs.display !== 'flex' && cs.display !== 'inline-flex') {
            return { ok: false, msg: 'Flexbox がまだ有効になっていない。' };
          }
          const isRowRev = cs.flexDirection === 'row-reverse';
          const jc = cs.justifyContent;
          const atEnd =
            (!isRowRev && (jc === 'flex-end' || jc === 'end' || jc === 'right')) ||
            (isRowRev && (jc === 'flex-start' || jc === 'start' || jc === 'left' || jc === 'normal'));
          if (!atEnd) {
            return { ok: false, msg: '箱がまだ右端のスイッチに届いていない。' };
          }
          return { ok: true, msg: '箱が右端のスイッチにピッタリ乗った！' };
        }
      }
    }
  ];
})(window);
