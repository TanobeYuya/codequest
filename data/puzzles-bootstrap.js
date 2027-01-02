/**
 * ====================================================================
 * 2周目パズルデータ（Bootstrap 5 問題プール 12問・各3解法）
 * --------------------------------------------------------------------
 * - 1周目（HTML & CSS編）をクリアすると解放される2周目コース専用データ。
 * - 外部CDNは一切読み込まず、Bootstrap 5 のユーティリティクラスを
 *   ゲーム内ロジック＆スタイルで安全に評価・可視化する（CSP connect-src 'none' 準拠）。
 * - 毎回ランダムに 9問抽選（＋1F Bootstrapボスで計10ステージ）。
 * - 全ステージの解法は最大3つまで（solutions 配列で明示）。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});

  function hasCls(html, cls) {
    const h = CodeQuest.CodeHelpers;
    return !!(h && h.hasClass(html, cls));
  }

  Data.BOOTSTRAP_PUZZLES = [
    // ----------------------------------------------------------------
    // BS-01: 障壁を消す（d-none / collapse / pe-none）
    // ----------------------------------------------------------------
    {
      id: 'bs-01-display-none',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'trap',
      kicker: 'Bootstrap 5',
      title: '立ちふさがる障壁',
      desc: 'Bootstrap ユーティリティクラスで障壁を突破しよう。',
      solutions: [
        {
          id: 'd-none',
          title: 'd-none で存在消去',
          achievement: '存在ごとシュレッダー',
          desc: 'd-none は、要素を非表示にして画面上の場所・当たり判定からも取り除く Bootstrap クラス（CSS の display: none 相当）です。トゲ罠に付けることで罠そのものが消え、安全に通れるようになります。',
          codeHint: 'class="trap d-none"'
        },
        {
          id: 'collapse',
          title: 'collapse で折りたたみ封印',
          achievement: 'トゲを畳んでお片付け',
          desc: 'collapse は、開閉メニューやアコーディオンを折りたたんで隠す Bootstrap クラスです。show クラスがない間は非表示になるため、トゲ罠を閉じた状態にすれば通路から隠せます。',
          codeHint: 'class="trap collapse"'
        },
        {
          id: 'pe-none',
          title: 'pe-none で当たり判定すり抜け',
          achievement: 'すり抜け体質の達人',
          desc: 'pe-none は、クリックやタップなどのポインター操作を要素が受け取らないようにする Bootstrap クラス（CSS の pointer-events: none 相当）です。このゲーム内ではトゲ罠に付けることで、接触判定も含めて素通りできるようになります。',
          codeHint: 'class="trap pe-none"'
        }
      ],
      puzzle: {
        mission: 'Bootstrap クラスで障壁を突破してゴール（G）へ向かおう。',
        startPos: { x: 36, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'trap',
        hints: [
          'Bootstrap 5 では CSS を書かずに HTML の class 属性だけで表示を制御できる。',
          'opacity-0 や invisible は見た目だけで存在が残る！',
          'd-none ／ collapse ／ pe-none のいずれかを class に指定しよう。'
        ],
        evaluate: function (vals) {
          const html = vals['trap:html'] || '';
          if (hasCls(html, 'd-none')) {
            return { passable: true, solutionId: 'd-none', visual: { mode: 'hidden' }, statusLabel: 'd-none 消去' };
          }
          if (hasCls(html, 'collapse') && !hasCls(html, 'show')) {
            return { passable: true, solutionId: 'collapse', visual: { mode: 'commented' }, statusLabel: 'collapse 封印' };
          }
          if (hasCls(html, 'pe-none')) {
            return { passable: true, solutionId: 'pe-none', visual: { mode: 'commented' }, statusLabel: 'pe-none 透過' };
          }
          const transparent = hasCls(html, 'opacity-0') || hasCls(html, 'invisible');
          return {
            passable: false,
            solutionId: null,
            visual: { mode: transparent ? 'transparent' : 'solid' },
            statusLabel: 'BS障壁',
            blockMsg: transparent ? 'opacity-0 / invisible は透明なだけで当たり判定が残っている！' : 'Bootstrap 障壁が道を塞いでいる！'
          };
        },
        objects: [
          {
            id: 'trap',
            name: 'BS障壁',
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
                fileLabel: 'barrier.html',
                initialCode: '<div class="trap d-block">障壁</div>',
                template: [
                  '<div class="trap ',
                  { id: 'cls', options: ['d-block', 'd-none', 'collapse', 'pe-none', 'opacity-0', 'invisible'], initial: 'd-block' },
                  '">障壁</div>'
                ],
                choices: [
                  { label: 'class="trap d-none"', code: '<div class="trap d-none">障壁</div>', correct: true },
                  { label: 'class="trap collapse"', code: '<div class="trap collapse">障壁</div>', correct: true },
                  { label: 'class="trap pe-none"', code: '<div class="trap pe-none">障壁</div>', correct: true },
                  { label: 'class="trap opacity-0"', code: '<div class="trap opacity-0">障壁</div>', correct: false }
                ]
              },
              {
                key: 'css',
                label: 'CSS',
                fileLabel: 'bootstrap.css',
                readOnly: true,
                readOnlyCode: '/* Bootstrap 5 ユーティリティが有効です */'
              }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-02: Flex 床スイッチ（d-flex justify-content-end / flex-row-reverse / ms-auto）
    // ----------------------------------------------------------------
    {
      id: 'bs-02-flex-switch',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'flex-switch',
      kicker: 'Bootstrap Flex',
      title: 'BS5 床スイッチ',
      desc: 'Bootstrap の Flex ユーティリティで木箱を右端スイッチへ送ろう。',
      solutions: [
        {
          id: 'justify-end',
          title: 'd-flex justify-content-end',
          achievement: '右端ピタ止めマスター',
          desc: 'justify-content-end は、d-flex（Flexbox）の親要素内で子要素を横方向の右端へ揃える Bootstrap クラスです。レールに付けると木箱が右端スイッチの真上へ移動し、扉のロックが解除されます。',
          codeHint: 'class="track d-flex justify-content-end"'
        },
        {
          id: 'row-reverse',
          title: 'd-flex flex-row-reverse',
          achievement: '逆走でスイッチ起動',
          desc: 'flex-row-reverse は、Flexbox の並び方向を通常の左→右から右→左へ反転させる Bootstrap クラスです。木箱の配置起点が右端に変わるため、結果として箱がスイッチへ運ばれて開通します。',
          codeHint: 'class="track d-flex flex-row-reverse"'
        },
        {
          id: 'ms-auto',
          title: '箱に ms-auto（左マージン自動）',
          achievement: '余白の圧力で押し出し',
          desc: 'ms-auto は、Flex アイテムの開始側（左）の余白を自動で最大まで広げる Bootstrap クラス（CSS の margin-left: auto 相当）です。箱の左側に余白が集まるため箱が右端のスイッチまで押し出されます。',
          codeHint: 'class="box ms-auto"'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスで木箱を右端スイッチへ乗せ、ゴール（G）へ向かおう。',
        startPos: { x: 34, y: 152 },
        goalRect: { x: 334, y: 144, w: 46, h: 48 },
        defaultSelectedObjId: 'track',
        hints: [
          'まずレールに d-flex を付けないと Flex ユーティリティは効かない。',
          'Bootstrap 5 では左マージン自動は ml-auto ではなく ms-auto（margin-start）だ！',
          'レールに d-flex justify-content-end ／ d-flex flex-row-reverse、または d-flex ＋箱に ms-auto で「できた！」を押そう！'
        ],
        evaluate: function (vals) {
          const trackHtml = vals['track:html'] || '';
          const boxHtml = vals['box:html'] || '';
          const isFlex = hasCls(trackHtml, 'd-flex') || hasCls(trackHtml, 'd-inline-flex');
          if (isFlex && hasCls(trackHtml, 'justify-content-end') && !hasCls(trackHtml, 'flex-row-reverse')) {
            return { passable: true, solutionId: 'justify-end', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          if (isFlex && hasCls(trackHtml, 'flex-row-reverse') && !hasCls(trackHtml, 'justify-content-end') && !hasCls(trackHtml, 'justify-content-center')) {
            return { passable: true, solutionId: 'row-reverse', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          if (isFlex && hasCls(boxHtml, 'ms-auto')) {
            return { passable: true, solutionId: 'ms-auto', visual: { alignedRight: true }, statusLabel: 'スイッチON' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { alignedRight: false },
            statusLabel: '施錠中',
            blockMsg: !isFlex ? 'd-flex が付いていないため Flex クラスが効かない！' : '箱がまだ右端スイッチに届いていない。'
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
                initialCode: '<div class="track d-block justify-content-start"></div>',
                template: [
                  '<div class="track ',
                  { id: 'disp', options: ['d-block', 'd-flex'], initial: 'd-block' },
                  ' ',
                  { id: 'align', options: ['justify-content-start', 'justify-content-center', 'justify-content-end', 'flex-row-reverse'], initial: 'justify-content-start' },
                  '"></div>'
                ],
                choices: [
                  { label: 'd-flex justify-content-end', code: '<div class="track d-flex justify-content-end"></div>', correct: true },
                  { label: 'd-flex flex-row-reverse', code: '<div class="track d-flex flex-row-reverse"></div>', correct: true },
                  { label: 'd-flex justify-content-start', code: '<div class="track d-flex justify-content-start"></div>', correct: false },
                  { label: 'd-block justify-content-end', code: '<div class="track d-block justify-content-end"></div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap 5 Flex utilities */' }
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
                initialCode: '<div class="box ms-0">箱</div>',
                template: [
                  '<div class="box ',
                  { id: 'm', options: ['ms-0', 'ms-auto', 'me-auto', 'mx-auto'], initial: 'ms-0' },
                  '">箱</div>'
                ],
                choices: [
                  { label: 'class="box ms-auto"', code: '<div class="box ms-auto">箱</div>', correct: true },
                  { label: 'class="box me-auto"', code: '<div class="box me-auto">箱</div>', correct: false },
                  { label: 'class="box mx-auto"', code: '<div class="box mx-auto">箱</div>', correct: false },
                  { label: 'class="box ms-0"', code: '<div class="box ms-0">箱</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'box.css', readOnly: true, readOnlyCode: '/* BS5: ms = margin-start (left) */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-03: 12カラムグリッドの橋（col-12 / col-10 / w-100）
    // ----------------------------------------------------------------
    {
      id: 'bs-03-grid-bridge',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'bs-bridge',
      kicker: 'Bootstrap Grid',
      title: '12カラムの橋',
      desc: '短い col-2 の橋を Bootstrap のカラム・幅クラスで向こう岸まで伸ばそう。',
      solutions: [
        {
          id: 'col-12',
          title: 'col-12 で全幅12カラム架橋',
          achievement: '12分割フル活用の大橋',
          desc: 'col-12 は、Bootstrap の 12 分割グリッドで 12 個分（＝横幅 100%）を占めるクラスです。短かった橋を横幅いっぱいに伸ばせるため、深い谷の向こう岸までしっかり届いて渡れます。',
          codeHint: 'class="bridge col-12"'
        },
        {
          id: 'col-10',
          title: 'col-10 で対岸まで到達',
          achievement: '2割の遊び心を残す職人',
          desc: 'col-10 は、Bootstrap の 12 分割グリッドで 10 個分（約 83.3%）の幅を確保するクラスです。谷を跨ぐには十分な長さまで橋が広がるため、全幅にしなくても安全に対岸へ到達できます。',
          codeHint: 'class="bridge col-10"'
        },
        {
          id: 'w-100',
          title: 'w-100 で幅100%に拡張',
          achievement: '潔い100%ストレート架橋',
          desc: 'w-100 は、要素の横幅を親要素いっぱいの 100% にする Bootstrap の幅ユーティリティ（width: 100% 相当）です。橋に指定するだけで端から端まで伸び、確実に谷を渡れる足場が完成します。',
          codeHint: 'class="bridge w-100"'
        }
      ],
      puzzle: {
        mission: 'グリッドの橋を向こう岸まで伸ばしてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'bsBridge',
        hints: [
          'Bootstrap のグリッドは横 12 カラムで構成されている。今は col-2（1/6幅）しかない。',
          '谷を渡るには 10 カラム以上、または幅 100% が必要だ。',
          'col-12 ／ col-10 ／ w-100 のいずれかを指定して「できた！」を押そう！'
        ],
        evaluate: function (vals) {
          const html = vals['bsBridge:html'] || '';
          if (hasCls(html, 'col-12')) {
            return { passable: true, solutionId: 'col-12', visual: { widthPct: 100, label: 'col-12 架橋！' }, statusLabel: '架橋済' };
          }
          if (hasCls(html, 'col-10') || hasCls(html, 'col-11')) {
            return { passable: true, solutionId: 'col-10', visual: { widthPct: 86, label: 'col-10 架橋！' }, statusLabel: '架橋済' };
          }
          if (hasCls(html, 'w-100')) {
            return { passable: true, solutionId: 'w-100', visual: { widthPct: 100, label: 'w-100 架橋！' }, statusLabel: '架橋済' };
          }
          const pct = hasCls(html, 'col-6') || hasCls(html, 'w-50') ? 50 : hasCls(html, 'col-4') ? 34 : 20;
          return {
            passable: false,
            solutionId: null,
            visual: { widthPct: pct, label: '橋が短い…' },
            statusLabel: '未到達',
            blockMsg: '橋が向こう岸まで届いていない！もっと幅を広げよう。'
          };
        },
        objects: [
          {
            id: 'bsBridge',
            name: 'グリッドの橋',
            assetKey: 'bridgeItem',
            x: 112,
            y: 94,
            w: 184,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'bridge.html',
                initialCode: '<div class="bridge col-2">橋</div>',
                template: [
                  '<div class="bridge ',
                  { id: 'w', options: ['col-2', 'col-4', 'col-6', 'col-10', 'col-12', 'w-100'], initial: 'col-2' },
                  '">橋</div>'
                ],
                choices: [
                  { label: 'class="bridge col-12"', code: '<div class="bridge col-12">橋</div>', correct: true },
                  { label: 'class="bridge col-10"', code: '<div class="bridge col-10">橋</div>', correct: true },
                  { label: 'class="bridge w-100"', code: '<div class="bridge w-100">橋</div>', correct: true },
                  { label: 'class="bridge col-4"', code: '<div class="bridge col-4">橋</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap 12-column Grid */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-04: BS5 信号機（bg-danger + bg-secondary / d-none / collapse）
    // ----------------------------------------------------------------
    {
      id: 'bs-04-signal-bg',
      course: 'bootstrap',
      mechanic: 'traffic-signal',
      kicker: 'Bootstrap Color',
      title: 'BS5 三色信号機',
      desc: 'Bootstrap カラーユーティリティで赤信号を点けるか、車列を非表示にしよう。',
      solutions: [
        {
          id: 'fix-signal',
          title: 'bg-danger + bg-secondary で信号修理',
          achievement: '交通ルールを尊ぶ市民',
          desc: 'bg-danger（危険＝赤）と bg-secondary（補助＝グレー）は、背景色を設定する Bootstrap クラスです。上ランプを赤、下の青ランプを消灯グレーに戻すことで信号が赤になり、暴走車列が止まります。',
          codeHint: 'class="lamp-red bg-danger"'
        },
        {
          id: 'car-vanish',
          title: '車列に d-none で消去',
          achievement: '神の渋滞ゼロ宣言',
          desc: 'd-none は、要素を非表示にし画面上のスペースと当たり判定からも消す Bootstrap クラス（display: none 相当）です。車列に付けるだけで走る車ごと道路から消え、安全に横断できます。',
          codeHint: 'class="car-lane d-none"'
        },
        {
          id: 'car-collapse',
          title: '車列に collapse で封印',
          achievement: '全車まとめて立体収納',
          desc: 'collapse は、要素を折りたたみ非表示にする Bootstrap クラスです。車列に指定して show を持たせないことで車両が隠れ、横断歩道の上から危険が取り除かれます。',
          codeHint: 'class="car-lane collapse"'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスで道路を安全にしてゴール（G）へ向かおう。',
        startPos: { x: 183, y: 18 },
        goalRect: { x: 177, y: 166, w: 46, h: 44 },
        defaultSelectedObjId: 'signal',
        hints: [
          '赤ランプが text-danger（文字色）になっている！背景色は bg-danger だ。',
          '赤ランプを bg-danger にし、青ランプを bg-secondary（グレー）に消灯しよう。',
          'または暴走車列の HTML に d-none か collapse を付けても渡れる！'
        ],
        objects: [
          {
            id: 'signal',
            name: 'BS5信号機',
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
                initialCode: '<span class="lamp-red text-danger">赤</span>\n<span class="lamp-blue bg-primary">青</span>',
                template: [
                  '<span class="lamp-red ',
                  { id: 'rCls', options: ['text-danger', 'bg-danger', 'bg-secondary', 'bg-warning'], initial: 'text-danger' },
                  '">赤</span>\n<span class="lamp-blue ',
                  { id: 'bCls', options: ['bg-primary', 'bg-secondary', 'text-primary', 'bg-danger'], initial: 'bg-primary' },
                  '">青</span>'
                ],
                choices: [
                  { label: '赤: bg-danger / 青: bg-secondary', code: '<span class="lamp-red bg-danger">赤</span>\n<span class="lamp-blue bg-secondary">青</span>', correct: true },
                  { label: '赤: text-danger / 青: bg-secondary', code: '<span class="lamp-red text-danger">赤</span>\n<span class="lamp-blue bg-secondary">青</span>', correct: false },
                  { label: '赤: bg-danger / 青: bg-primary', code: '<span class="lamp-red bg-danger">赤</span>\n<span class="lamp-blue bg-primary">青</span>', correct: false },
                  { label: '赤: bg-warning / 青: bg-secondary', code: '<span class="lamp-red bg-warning">赤</span>\n<span class="lamp-blue bg-secondary">青</span>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* bg-danger=赤 / bg-secondary=灰 / bg-primary=青 */' }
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
                initialCode: '<div class="car-lane d-flex">暴走車列</div>',
                template: [
                  '<div class="car-lane ',
                  { id: 'cCls', options: ['d-flex', 'd-none', 'collapse', 'opacity-0'], initial: 'd-flex' },
                  '">暴走車列</div>'
                ],
                choices: [
                  { label: 'class="car-lane d-none"', code: '<div class="car-lane d-none">暴走車列</div>', correct: true },
                  { label: 'class="car-lane collapse"', code: '<div class="car-lane collapse">暴走車列</div>', correct: true },
                  { label: 'class="car-lane opacity-0"', code: '<div class="car-lane opacity-0">暴走車列</div>', correct: false },
                  { label: 'class="car-lane d-flex"', code: '<div class="car-lane d-flex">暴走車列</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'car.css', readOnly: true, readOnlyCode: '/* Bootstrap display / collapse utilities */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-05: 溢れる濁流（overflow-hidden / overflow-clip / overflow-y-hidden）
    // ----------------------------------------------------------------
    {
      id: 'bs-05-overflow-flood',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'flood',
      kicker: 'Bootstrap Overflow',
      title: 'BS5 溢れる濁流',
      desc: 'Bootstrap の overflow / 表示クラスで濁流を堰き止めよう。',
      solutions: [
        {
          id: 'overflow-hidden',
          title: 'overflow-hidden で堰き止め',
          achievement: 'はみ出し禁止令の発令者',
          desc: 'overflow-hidden は、要素の枠からはみ出た中身を切り取って隠す Bootstrap クラス（CSS の overflow: hidden 相当）です。水槽に付けることで枠外へ溢れた濁流がカットされ、通路が安全になります。',
          codeHint: 'class="tank overflow-hidden"'
        },
        {
          id: 'overflow-clip',
          title: 'overflow-clip で厳密カット',
          achievement: '1pxも逃さぬダム管理人',
          desc: 'overflow-clip は、はみ出した部分をスクロールすら作らず厳密に切り落とす Bootstrap クラス（CSS の overflow: clip 相当）です。水槽からはみ出た濁流を枠でスパッと断ち切り、浸水を防げます。',
          codeHint: 'class="tank overflow-clip"'
        },
        {
          id: 'overflow-y-hidden',
          title: 'overflow-y-hidden で縦の溢れを遮断',
          achievement: '縦方向ダムの専門技師',
          desc: 'overflow-y-hidden は、要素の上下（縦方向）にはみ出した中身だけを切り取って隠す Bootstrap クラスです。下へ溢れ出していた濁流を枠でピタッと止めることで、通路を安全に渡れるようになります。',
          codeHint: 'class="tank overflow-y-hidden"'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスで濁流を止めてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 122 },
        goalRect: { x: 334, y: 116, w: 46, h: 50 },
        defaultSelectedObjId: 'tank',
        hints: [
          '水槽が overflow-visible になっているため濁流が下に溢れている。',
          'はみ出しを隠すには overflow-hidden / overflow-clip / overflow-y-hidden のいずれかが使える。',
          '水槽コンテナの HTML で overflow クラスを切り替えてから「できた！」を押そう！'
        ],
        evaluate: function (vals) {
          const tankHtml = vals['tank:html'] || '';
          const waterHtml = vals['water:html'] || '';
          if (hasCls(tankHtml, 'overflow-hidden')) {
            return { passable: true, solutionId: 'overflow-hidden', visual: { floodMode: 'clipped' }, statusLabel: '堰き止め済' };
          }
          if (hasCls(tankHtml, 'overflow-clip')) {
            return { passable: true, solutionId: 'overflow-clip', visual: { floodMode: 'clipped' }, statusLabel: 'クリップ済' };
          }
          if (hasCls(tankHtml, 'overflow-y-hidden')) {
            return { passable: true, solutionId: 'overflow-y-hidden', visual: { floodMode: 'clipped' }, statusLabel: '縦溢れ遮断' };
          }
          const transparent = hasCls(waterHtml, 'opacity-0');
          return {
            passable: false,
            solutionId: null,
            visual: { floodMode: transparent ? 'transparent' : 'flooding' },
            statusLabel: '濁流',
            blockMsg: transparent ? 'opacity-0 では水は消えない！' : '溢れた濁流が通路を塞いでいる！'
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
                initialCode: '<div class="tank overflow-visible">水槽</div>',
                template: [
                  '<div class="tank ',
                  { id: 'ov', options: ['overflow-visible', 'overflow-hidden', 'overflow-clip', 'overflow-y-hidden', 'overflow-auto'], initial: 'overflow-visible' },
                  '">水槽</div>'
                ],
                choices: [
                  { label: 'overflow-hidden', code: '<div class="tank overflow-hidden">水槽</div>', correct: true },
                  { label: 'overflow-clip', code: '<div class="tank overflow-clip">水槽</div>', correct: true },
                  { label: 'overflow-y-hidden', code: '<div class="tank overflow-y-hidden">水槽</div>', correct: true },
                  { label: 'overflow-visible', code: '<div class="tank overflow-visible">水槽</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap overflow utilities */' }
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
                initialCode: '<div class="water d-block">濁流</div>',
                template: [
                  '<div class="water ',
                  { id: 'w', options: ['d-block', 'opacity-0', 'invisible'], initial: 'd-block' },
                  '">濁流</div>'
                ],
                choices: [
                  { label: 'class="water opacity-0"', code: '<div class="water opacity-0">濁流</div>', correct: false },
                  { label: 'class="water d-block"', code: '<div class="water d-block">濁流</div>', correct: false },
                  { label: 'class="water invisible"', code: '<div class="water invisible">濁流</div>', correct: false },
                  { label: 'class="water overflow-visible"', code: '<div class="water overflow-visible">濁流</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'water.css', readOnly: true, readOnlyCode: '/* Bootstrap display utilities */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-06: 密集トゲ（d-flex gap-5 / justify-content-between / justify-content-around）
    // ----------------------------------------------------------------
    {
      id: 'bs-06-gap-spikes',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'gap-spikes',
      kicker: 'Bootstrap Spacing',
      title: 'BS5 トゲの間隔',
      desc: 'Bootstrap の gap / justify-content クラスで密集トゲの隙間を広げよう。',
      solutions: [
        {
          id: 'gap-5',
          title: 'gap-5 で大きく間隔を空ける',
          achievement: 'ソーシャルディスタンス達人',
          desc: 'gap-5 は、Flexbox や Grid 内の子要素同士の間隔を最大サイズで広げる Bootstrap クラスです。縦に並んだトゲ同士の間に広い隙間が生まれ、真ん中を安全にくぐり抜けられます。',
          codeHint: 'class="spikes d-flex flex-column gap-5"'
        },
        {
          id: 'between',
          title: 'justify-content-between で上下分離',
          achievement: 'トゲを端へ追いやる外交官',
          desc: 'justify-content-between は、Flex コンテナの先頭と末尾を両端に寄せ、残りの空間を間に均等配分するクラスです。トゲが上下の端に分離されるため、中央に安全な一本道が開きます。',
          codeHint: 'justify-content-between'
        },
        {
          id: 'around',
          title: 'justify-content-around で均等分散',
          achievement: '黄金比でトゲを整理整頓',
          desc: 'justify-content-around は、各 Flex アイテムの前後へ均等な余白を配分する Bootstrap クラスです。トゲの周囲に余裕が生まれて間隔が広がり、間を安全に通れるようになります。',
          codeHint: 'justify-content-around'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスでトゲの間を広げてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 94 },
        goalRect: { x: 334, y: 88, w: 46, h: 48 },
        defaultSelectedObjId: 'spikes',
        hints: [
          '今は gap-0 と justify-content-center でトゲが中央に固まっている。',
          'Bootstrap の最大間隔 gap-5 を使うか、justify-content で上下に離そう。',
          'gap-5 ／ justify-content-between ／ justify-content-around の 3 通りで突破可能！'
        ],
        evaluate: function (vals) {
          const html = vals['spikes:html'] || '';
          const isFlex = hasCls(html, 'd-flex');
          if (isFlex && hasCls(html, 'gap-5')) {
            return { passable: true, solutionId: 'gap-5', visual: { spikeMode: 'gapped' }, statusLabel: 'gap-5 確保' };
          }
          if (isFlex && hasCls(html, 'justify-content-between')) {
            return { passable: true, solutionId: 'between', visual: { spikeMode: 'spread' }, statusLabel: '上下分離' };
          }
          if (isFlex && hasCls(html, 'justify-content-around')) {
            return { passable: true, solutionId: 'around', visual: { spikeMode: 'gapped' }, statusLabel: '均等分散' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { spikeMode: 'packed' },
            statusLabel: '密集トゲ',
            blockMsg: 'トゲ同士の隙間が狭くて通れない！'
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
                initialCode: '<div class="spikes d-flex flex-column justify-content-center gap-0"></div>',
                template: [
                  '<div class="spikes d-flex flex-column ',
                  { id: 'jc', options: ['justify-content-center', 'justify-content-between', 'justify-content-around'], initial: 'justify-content-center' },
                  ' ',
                  { id: 'g', options: ['gap-0', 'gap-1', 'gap-5'], initial: 'gap-0' },
                  '"></div>'
                ],
                choices: [
                  { label: 'gap-5', code: '<div class="spikes d-flex flex-column justify-content-center gap-5"></div>', correct: true },
                  { label: 'justify-content-between', code: '<div class="spikes d-flex flex-column justify-content-between gap-0"></div>', correct: true },
                  { label: 'justify-content-around', code: '<div class="spikes d-flex flex-column justify-content-around gap-0"></div>', correct: true },
                  { label: 'gap-1（狭い）', code: '<div class="spikes d-flex flex-column justify-content-center gap-1"></div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap gap & flex utilities */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-07: 壁裏の鍵（鍵 z-3 / 壁 z-n1 / 壁 z-0）
    // ----------------------------------------------------------------
    {
      id: 'bs-07-zindex-key',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'zindex-key',
      kicker: 'Bootstrap z-index',
      title: 'BS5 壁裏の鍵',
      desc: 'Bootstrap の z-* ユーティリティで鍵を壁より手前に取り出そう。',
      solutions: [
        {
          id: 'key-z3',
          title: '鍵に z-3 で手前表示',
          achievement: '鍵を主役に引き抜き成功',
          desc: 'z-3 は、要素の重なり順（z-index: 3）を高くして手前に描画する Bootstrap クラスで position-relative 等と組んで使います。壁（z-2）より前に出すことで埋まっていた鍵を掴んで扉を開けられます。',
          codeHint: 'class="hidden-key position-relative z-3"'
        },
        {
          id: 'wall-zn1',
          title: '壁に z-n1 で奥へ下げる',
          achievement: '壁を背景扱いする暴挙',
          desc: 'z-n1 は、要素の重なり順をマイナス（z-index: -1）にして背後へ送る Bootstrap クラスです。手前に覆いかぶさっていた壁を奥へ退かすことで、隠れていた鍵が表に出て取得できます。',
          codeHint: 'class="cover-wall position-relative z-n1"'
        },
        {
          id: 'wall-z0',
          title: '壁を z-0・鍵を z-1 で相対配置',
          achievement: '1の差で制したレイヤー師',
          desc: 'Bootstrap の z-* は、同じ position 指定を持つ要素同士の数値の大きさで重なり順を決めます。壁を z-0 に下げつつ鍵を position-relative z-1 にすれば、大きな値を使わずとも鍵が前に出ます。',
          codeHint: 'wall: z-0 / key: position-relative z-1'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスで壁裏の鍵を取り出し、ゴール（G）へ向かおう。',
        startPos: { x: 34, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'hiddenKey',
        hints: [
          'Bootstrap 5.3 では z-n1, z-0, z-1, z-2, z-3 のクラスで z-index を制御できる。',
          'position-static のままだと z-3 / z-1 が効かない！position-relative にしよう。',
          '鍵を position-relative z-3 ／ 壁を z-n1 ／ 壁を z-0 かつ鍵を z-1 の 3 通りで鍵が取れる！'
        ],
        evaluate: function (vals) {
          const keyHtml = vals['hiddenKey:html'] || '';
          const wallHtml = vals['coverWall:html'] || '';
          const keyPosOk = hasCls(keyHtml, 'position-relative') || hasCls(keyHtml, 'position-absolute');
          if (keyPosOk && hasCls(keyHtml, 'z-3')) {
            return { passable: true, solutionId: 'key-z3', visual: { keyOnTop: true, wallHidden: false }, statusLabel: 'z-3 手前！' };
          }
          if (hasCls(wallHtml, 'z-n1')) {
            return { passable: true, solutionId: 'wall-zn1', visual: { keyOnTop: true, wallHidden: false }, statusLabel: 'z-n1 奥へ！' };
          }
          if (keyPosOk && hasCls(keyHtml, 'z-1') && hasCls(wallHtml, 'z-0')) {
            return { passable: true, solutionId: 'wall-z0', visual: { keyOnTop: true, wallHidden: false }, statusLabel: 'z-1 > z-0' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { keyOnTop: false, wallHidden: false },
            statusLabel: '鍵が壁裏',
            blockMsg: !keyPosOk && (hasCls(keyHtml, 'z-3') || hasCls(keyHtml, 'z-1'))
              ? 'position-static では z-* が効かない！'
              : '鍵が石壁の奥に隠れている。'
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
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'key.html',
                initialCode: '<div class="hidden-key position-static z-0">鍵</div>',
                template: [
                  '<div class="hidden-key ',
                  { id: 'pos', options: ['position-static', 'position-relative'], initial: 'position-static' },
                  ' ',
                  { id: 'z', options: ['z-0', 'z-1', 'z-3'], initial: 'z-0' },
                  '">鍵</div>'
                ],
                choices: [
                  { label: 'position-relative z-3', code: '<div class="hidden-key position-relative z-3">鍵</div>', correct: true },
                  { label: 'position-static z-3', code: '<div class="hidden-key position-static z-3">鍵</div>', correct: false },
                  { label: 'position-relative z-1（壁z-0と併用）', code: '<div class="hidden-key position-relative z-1">鍵</div>', correct: true },
                  { label: 'position-static z-0', code: '<div class="hidden-key position-static z-0">鍵</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* BS5: z-n1(-1), z-0, z-1, z-2, z-3 */' }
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
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'wall.html',
                initialCode: '<div class="cover-wall position-relative z-2">石壁</div>',
                template: [
                  '<div class="cover-wall position-relative ',
                  { id: 'w', options: ['z-2', 'z-0', 'z-n1', 'opacity-0'], initial: 'z-2' },
                  '">石壁</div>'
                ],
                choices: [
                  { label: 'z-n1（奥へ下げる）', code: '<div class="cover-wall position-relative z-n1">石壁</div>', correct: true },
                  { label: 'z-0（鍵をz-1と併用）', code: '<div class="cover-wall position-relative z-0">石壁</div>', correct: true },
                  { label: 'opacity-0', code: '<div class="cover-wall position-relative opacity-0">石壁</div>', correct: false },
                  { label: 'z-2', code: '<div class="cover-wall position-relative z-2">石壁</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'wall.css', readOnly: true, readOnlyCode: '/* cover-wall default z-2 */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-08: 四角い大岩（rounded-circle / rounded-pill / justify-content-end）
    // ----------------------------------------------------------------
    {
      id: 'bs-08-round-boulder',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'boulder',
      kicker: 'Bootstrap Border',
      title: 'BS5 大岩を転がせ',
      desc: 'Bootstrap の角丸・配置クラスで大岩を右端スイッチへ送ろう。',
      solutions: [
        {
          id: 'rounded-circle',
          title: 'rounded-circle で真円にして転がす',
          achievement: '岩をボールにした彫刻家',
          desc: 'rounded-circle は、要素の角を 50% 丸めて円形にする Bootstrap クラス（border-radius: 50% 相当）です。引っかかっていた四角い岩を丸くすれば坂道を転がり落ち、スイッチを押してくれます。',
          codeHint: 'class="boulder rounded-circle"'
        },
        {
          id: 'rounded-pill',
          title: 'rounded-pill で丸く転がす',
          achievement: 'カプセル岩でスイッチON',
          desc: 'rounded-pill は、左右の角を大きく丸めてカプセル形状にする Bootstrap クラスです。岩の引っかかりがなくなって坂を滑らかに転がり、遠くのスイッチに命中して扉が開きます。',
          codeHint: 'class="boulder rounded-pill"'
        },
        {
          id: 'track-end',
          title: '坂レーンを justify-content-end へ',
          achievement: '重力無視のワープ搬入',
          desc: 'justify-content-end は、d-flex 指定した親要素の中身を右端へ揃える Bootstrap クラスです。丸めずに坂レーンごと右寄せすれば、岩がスイッチの真上へ移動して確実に開通します。',
          codeHint: 'class="slope d-flex justify-content-end"'
        }
      ],
      puzzle: {
        mission: 'BS5 クラスで大岩を右端スイッチへ送り、ゴール（G）へ向かおう。',
        startPos: { x: 34, y: 152 },
        goalRect: { x: 334, y: 144, w: 46, h: 48 },
        defaultSelectedObjId: 'boulder',
        hints: [
          'Bootstrap で要素を丸くするクラスは rounded-circle や rounded-pill だ。',
          'rounded-0 や rounded-1 だと四角いままで転がらないぞ。',
          '大岩を rounded-circle ／ rounded-pill にするか、坂レーンを d-flex justify-content-end にしよう！'
        ],
        evaluate: function (vals) {
          const bHtml = vals['boulder:html'] || '';
          const sHtml = vals['slope:html'] || '';
          if (hasCls(bHtml, 'rounded-circle')) {
            return { passable: true, solutionId: 'rounded-circle', visual: { boulderMode: 'rolled' }, statusLabel: '真円転がり！' };
          }
          if (hasCls(bHtml, 'rounded-pill')) {
            return { passable: true, solutionId: 'rounded-pill', visual: { boulderMode: 'rolled' }, statusLabel: 'カプセル転がり！' };
          }
          if (hasCls(sHtml, 'd-flex') && hasCls(sHtml, 'justify-content-end')) {
            return { passable: true, solutionId: 'track-end', visual: { boulderMode: 'shifted' }, statusLabel: '右端配置ON' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { boulderMode: 'stuck' },
            statusLabel: '引っ掛かり中',
            blockMsg: '大岩がスイッチに届いていない。丸くするか右端へ寄せよう。'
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
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'boulder.html',
                initialCode: '<div class="boulder rounded-0">大岩</div>',
                template: [
                  '<div class="boulder ',
                  { id: 'r', options: ['rounded-0', 'rounded-1', 'rounded-circle', 'rounded-pill'], initial: 'rounded-0' },
                  '">大岩</div>'
                ],
                choices: [
                  { label: 'rounded-circle', code: '<div class="boulder rounded-circle">大岩</div>', correct: true },
                  { label: 'rounded-pill', code: '<div class="boulder rounded-pill">大岩</div>', correct: true },
                  { label: 'rounded-1', code: '<div class="boulder rounded-1">大岩</div>', correct: false },
                  { label: 'rounded-0', code: '<div class="boulder rounded-0">大岩</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap border-radius utilities */' }
            ]
          },
          {
            id: 'slope',
            name: '坂レーン',
            assetKey: 'box',
            x: 34,
            y: 18,
            w: 332,
            h: 64,
            editable: true,
            isVirtualTarget: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'slope.html',
                initialCode: '<div class="slope d-flex justify-content-start"></div>',
                template: [
                  '<div class="slope d-flex ',
                  { id: 'jc', options: ['justify-content-start', 'justify-content-center', 'justify-content-end'], initial: 'justify-content-start' },
                  '"></div>'
                ],
                choices: [
                  { label: 'd-flex justify-content-end', code: '<div class="slope d-flex justify-content-end"></div>', correct: true },
                  { label: 'd-flex justify-content-center', code: '<div class="slope d-flex justify-content-center"></div>', correct: false },
                  { label: 'd-flex justify-content-start', code: '<div class="slope d-flex justify-content-start"></div>', correct: false },
                  { label: 'd-block', code: '<div class="slope d-block"></div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'slope.css', readOnly: true, readOnlyCode: '/* Bootstrap flex container */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-09: BS5 ボタン解除（btn-primary 有効化 / btn-success 有効化 / btn-outline-primary 有効化）
    // ----------------------------------------------------------------
    {
      id: 'bs-09-button-gate',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'gate-btn',
      kicker: 'Bootstrap Button',
      title: 'BS5 開閉ボタン',
      desc: '無効化された Bootstrap ボタンを有効にするか、ゲートを消して進もう。',
      solutions: [
        {
          id: 'btn-primary',
          title: 'btn-primary の disabled 解除',
          achievement: '王道プライマリー開門',
          desc: 'btn btn-primary は、Bootstrap 標準の主要アクションボタンを作るクラスですが、disabled が付くと押せなくなります。クラスと属性から disabled を外すことで正常なスイッチに戻り、ゲートが開きます。',
          codeHint: '<button class="btn btn-primary">開門</button>'
        },
        {
          id: 'btn-success',
          title: 'btn-success で緑ボタン起動',
          achievement: '青信号色の開門スイッチ',
          desc: 'btn-success は、成功や実行などのポジティブな操作を表す緑色ボタン用 Bootstrap クラスです。disabled を外して有効化することでスイッチが起動し、鉄格子ゲートが開きます。',
          codeHint: '<button class="btn btn-success">開門</button>'
        },
        {
          id: 'btn-outline',
          title: 'btn-outline-primary でスマート起動',
          achievement: '枠線派のスタイリッシュ開門',
          desc: 'btn-outline-primary は、塗りつぶしではなく枠線デザインで表現する Bootstrap ボタン用クラスです。disabled クラスと属性を外して有効化すれば、通常のボタンと同様にゲートが開きます。',
          codeHint: '<button class="btn btn-outline-primary">開門</button>'
        }
      ],
      puzzle: {
        mission: 'BS5 ボタンの無効化を解除して鉄格子を開け、ゴール（G）へ向かおう。',
        startPos: { x: 36, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'switchBtn',
        hints: [
          'ボタンには disabled クラスと disabled 属性の両方が付いているぞ。',
          'btn クラスを残しつつ disabled を両方外すとボタンが押せるようになる。',
          'btn-primary ／ btn-success ／ btn-outline-primary のどれかで「できた！」を押そう！'
        ],
        evaluate: function (vals, helpers) {
          const btnHtml = vals['switchBtn:html'] || '';
          const gateHtml = vals['gate:html'] || '';
          const parsed = helpers.parseHtmlTag(btnHtml);
          const attrs = parsed.attrs || {};
          const noDisabledAttr = !Object.prototype.hasOwnProperty.call(attrs, 'disabled');
          const noDisabledCls = !hasCls(btnHtml, 'disabled');

          if (parsed.tag === 'button' && noDisabledAttr && noDisabledCls && hasCls(btnHtml, 'btn')) {
            if (hasCls(btnHtml, 'btn-outline-primary')) {
              return { passable: true, solutionId: 'btn-outline', visual: { btnUnlocked: true, gateMode: 'opened' }, statusLabel: 'btn-outline 開門' };
            }
            if (hasCls(btnHtml, 'btn-success')) {
              return { passable: true, solutionId: 'btn-success', visual: { btnUnlocked: true, gateMode: 'opened' }, statusLabel: 'btn-success 開門' };
            }
            if (hasCls(btnHtml, 'btn-primary')) {
              return { passable: true, solutionId: 'btn-primary', visual: { btnUnlocked: true, gateMode: 'opened' }, statusLabel: 'btn-primary 開門' };
            }
          }
          const transparent = hasCls(gateHtml, 'opacity-0') || hasCls(gateHtml, 'invisible');
          return {
            passable: false,
            solutionId: null,
            visual: { btnUnlocked: false, gateMode: transparent ? 'transparent' : 'locked' },
            statusLabel: '鉄格子',
            blockMsg: transparent
              ? 'opacity-0 / invisible は透明なだけで鉄格子は残っている！'
              : 'ボタンが無効なまま、鉄格子が閉じている。'
          };
        },
        objects: [
          {
            id: 'switchBtn',
            name: 'BS5開閉ボタン',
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
                initialCode: '<button class="btn btn-primary disabled" disabled>開門</button>',
                template: [
                  '<button class="btn ',
                  { id: 'style', options: ['btn-primary', 'btn-success', 'btn-outline-primary', 'btn-secondary'], initial: 'btn-primary' },
                  ' ',
                  { id: 'dcls', options: ['disabled', '（なし）'], initial: 'disabled' },
                  '" ',
                  { id: 'dattr', options: ['disabled', '（なし）'], initial: 'disabled', hardOnly: true, normalValue: '（なし）' },
                  '>開門</button>'
                ],
                choices: [
                  { label: 'btn btn-primary（解除）', code: '<button class="btn btn-primary">開門</button>', correct: true },
                  { label: 'btn btn-success（解除）', code: '<button class="btn btn-success">開門</button>', correct: true },
                  { label: 'btn btn-outline-primary（解除）', code: '<button class="btn btn-outline-primary">開門</button>', correct: true },
                  { label: 'class に disabled 残存', code: '<button class="btn btn-primary disabled">開門</button>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap button components */' }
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
                initialCode: '<div class="gate d-flex">鉄格子</div>',
                template: [
                  '<div class="gate ',
                  { id: 'g', options: ['d-flex', 'opacity-0', 'invisible'], initial: 'd-flex' },
                  '">鉄格子</div>'
                ],
                choices: [
                  { label: 'class="gate opacity-0"', code: '<div class="gate opacity-0">鉄格子</div>', correct: false },
                  { label: 'class="gate d-flex"', code: '<div class="gate d-flex">鉄格子</div>', correct: false },
                  { label: 'class="gate invisible"', code: '<div class="gate invisible">鉄格子</div>', correct: false },
                  { label: 'class="gate d-block"', code: '<div class="gate d-block">鉄格子</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'gate.css', readOnly: true, readOnlyCode: '/* Bootstrap display utilities */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-10: 折り返された文字橋（text-nowrap fs-1 / w-100 text-nowrap / d-block w-100）
    // ----------------------------------------------------------------
    {
      id: 'bs-10-nowrap-bridge',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'bs-bridge',
      kicker: 'Bootstrap Text',
      title: '折り返された文字橋',
      desc: 'text-wrap で折り返されて途切れた文字橋を一本に伸ばして渡ろう。',
      solutions: [
        {
          id: 'nowrap-fs1',
          title: 'text-nowrap + fs-1 で巨大一本橋',
          achievement: '改行許さぬ巨大フォント橋',
          desc: 'text-nowrap は文章の自動改行を禁止するクラス、fs-1 は最大級の見出し文字サイズにする Bootstrap クラスです。橋の横棒を折り返させず巨大化することで、谷を跨ぐ一本の頑丈な橋になります。',
          codeHint: 'class="bridge text-nowrap fs-1"'
        },
        {
          id: 'w100-nowrap',
          title: 'w-100 + text-nowrap で全幅架橋',
          achievement: '1行厳守のフルスパン橋',
          desc: 'w-100 は親要素いっぱいの幅 100% にするクラス、text-nowrap は折り返しを止めるクラスです。2 つを組み合わせることで途中で下に折れず真っすぐ対岸まで伸びた橋が完成します。',
          codeHint: 'class="bridge w-100 text-nowrap"'
        },
        {
          id: 'block-w100',
          title: 'd-block + w-100 で板橋化',
          achievement: 'どっしりブロック板橋職人',
          desc: 'd-block は要素を幅いっぱいに広がるブロック要素へ変えるクラス（display: block 相当）、w-100 は幅 100% 指定です。インライン要素では効きにくい横幅がしっかり確保され、安定して渡れる板橋になります。',
          codeHint: 'class="bridge d-block w-100"'
        }
      ],
      puzzle: {
        mission: '折り返された橋を伸ばしてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 102 },
        goalRect: { x: 334, y: 94, w: 46, h: 50 },
        defaultSelectedObjId: 'bsBridge',
        hints: [
          '今は text-wrap と fs-6（小さい文字）のため途中で折り返されて届いていない。',
          'Bootstrap で折り返しを止めるのは text-nowrap、文字を大きくするのは fs-1 だ。',
          'text-nowrap fs-1 ／ w-100 text-nowrap ／ d-block w-100 のいずれかで架橋できる！'
        ],
        evaluate: function (vals) {
          const html = vals['bsBridge:html'] || '';
          if (hasCls(html, 'text-nowrap') && hasCls(html, 'fs-1')) {
            return { passable: true, solutionId: 'nowrap-fs1', visual: { widthPct: 100, label: 'ーーーーーーー' }, statusLabel: 'fs-1 架橋' };
          }
          if (hasCls(html, 'w-100') && hasCls(html, 'text-nowrap')) {
            return { passable: true, solutionId: 'w100-nowrap', visual: { widthPct: 100, label: 'ーーーーーーー' }, statusLabel: 'w-100 架橋' };
          }
          if (hasCls(html, 'd-block') && hasCls(html, 'w-100')) {
            return { passable: true, solutionId: 'block-w100', visual: { widthPct: 100, label: '═══════' }, statusLabel: '板橋完成' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { widthPct: 24, label: 'ーー\nーー' },
            statusLabel: '折り返し中',
            blockMsg: '文字橋が折り返されて谷の向こうへ届いていない！'
          };
        },
        objects: [
          {
            id: 'bsBridge',
            name: '折り返し橋',
            assetKey: 'bridgeItem',
            x: 112,
            y: 94,
            w: 184,
            h: 44,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'text-bridge.html',
                initialCode: '<span class="bridge text-wrap fs-6">ーーーー</span>',
                template: [
                  '<span class="bridge ',
                  { id: 'a', options: ['text-wrap', 'text-nowrap', 'd-block'], initial: 'text-wrap' },
                  ' ',
                  { id: 'b', options: ['fs-6', 'fs-1', 'w-100'], initial: 'fs-6' },
                  '">ーーーー</span>'
                ],
                choices: [
                  { label: 'text-nowrap fs-1', code: '<span class="bridge text-nowrap fs-1">ーーーー</span>', correct: true },
                  { label: 'text-nowrap w-100', code: '<span class="bridge text-nowrap w-100">ーーーー</span>', correct: true },
                  { label: 'd-block w-100', code: '<span class="bridge d-block w-100">ーーーー</span>', correct: true },
                  { label: 'text-wrap fs-6', code: '<span class="bridge text-wrap fs-6">ーーーー</span>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* fs-1 が最大、fs-6 が最小 */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-11: リフト足場を上げる（align-items-start / flex-column / mb-auto）
    // ----------------------------------------------------------------
    {
      id: 'bs-11-align-lift',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'bs-lift',
      kicker: 'Bootstrap Align',
      title: 'BS5 上昇リフト',
      desc: '下に沈んだリフト足場を上段まで引き上げてゴールへ渡ろう。',
      solutions: [
        {
          id: 'align-start',
          title: 'align-items-start で上揃え',
          achievement: '天辺キャッチのリフト技師',
          desc: 'align-items-start は、d-flex 内の子要素を交差軸（縦方向）の上端に揃える Bootstrap クラスです。下側に沈んでいたリフト足場を上段フロアの位置まで引き上げ、向こう側へ渡れるようにします。',
          codeHint: 'class="shaft d-flex align-items-start"'
        },
        {
          id: 'flex-col',
          title: 'flex-column で上詰め配置',
          achievement: '縦積みでエレベーター復旧',
          desc: 'flex-column は、Flexbox の並び方向を横から縦（上から下）へ変える Bootstrap クラスです。子要素であるリフトが上から順に配置されるため、自然と最上段へ到着して足場が繋がります。',
          codeHint: 'class="shaft d-flex flex-column"'
        },
        {
          id: 'mb-auto',
          title: 'リフトに mb-auto で上へ押し上げ',
          achievement: '下余白の浮力で天井到達',
          desc: 'mb-auto は、要素の下側の余白を自動で最大まで広げる Bootstrap クラス（CSS の margin-bottom: auto 相当）です。リフトの下側に全余白が集まるため、リフト本体が天井側へぐいっと押し上げられます。',
          codeHint: 'class="lift mb-auto"'
        }
      ],
      puzzle: {
        mission: 'リフトを上段へ上げてゴール（G）へ向かおう。',
        startPos: { x: 34, y: 26 },
        goalRect: { x: 334, y: 22, w: 46, h: 48 },
        defaultSelectedObjId: 'shaft',
        hints: [
          'リフトは今 align-items-end でシャフトの底に張り付いている。',
          '上揃えにする align-items-start や、縦並びの flex-column が使えるぞ。',
          'またはリフト側に mb-auto（margin-bottom: auto）を付けても上まで昇る！'
        ],
        evaluate: function (vals) {
          const shaftHtml = vals['shaft:html'] || '';
          const liftHtml = vals['lift:html'] || '';
          const isFlex = hasCls(shaftHtml, 'd-flex');
          if (isFlex && hasCls(shaftHtml, 'align-items-start')) {
            return { passable: true, solutionId: 'align-start', visual: { liftTop: true }, statusLabel: 'リフト上段！' };
          }
          if (isFlex && hasCls(shaftHtml, 'flex-column') && !hasCls(shaftHtml, 'justify-content-end')) {
            return { passable: true, solutionId: 'flex-col', visual: { liftTop: true }, statusLabel: 'リフト上段！' };
          }
          if (isFlex && hasCls(liftHtml, 'mb-auto')) {
            return { passable: true, solutionId: 'mb-auto', visual: { liftTop: true }, statusLabel: 'mb-auto 上昇！' };
          }
          return {
            passable: false,
            solutionId: null,
            visual: { liftTop: false },
            statusLabel: 'リフト下段',
            blockMsg: 'リフトが下段に沈んだままで上段通路を渡れない！'
          };
        },
        objects: [
          {
            id: 'shaft',
            name: 'リフトシャフト',
            assetKey: 'lift',
            x: 138,
            y: 16,
            w: 124,
            h: 184,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'shaft.html',
                initialCode: '<div class="shaft d-flex align-items-end"></div>',
                template: [
                  '<div class="shaft d-flex ',
                  { id: 'al', options: ['align-items-end', 'align-items-center', 'align-items-start', 'flex-column'], initial: 'align-items-end' },
                  '"></div>'
                ],
                choices: [
                  { label: 'd-flex align-items-start', code: '<div class="shaft d-flex align-items-start"></div>', correct: true },
                  { label: 'd-flex flex-column', code: '<div class="shaft d-flex flex-column"></div>', correct: true },
                  { label: 'd-flex align-items-center', code: '<div class="shaft d-flex align-items-center"></div>', correct: false },
                  { label: 'd-flex align-items-end', code: '<div class="shaft d-flex align-items-end"></div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap align-items utilities */' }
            ]
          },
          {
            id: 'lift',
            name: 'リフト足場',
            assetKey: 'lift',
            x: 146,
            y: 150,
            w: 108,
            h: 36,
            editable: true,
            isVirtualTarget: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'lift.html',
                initialCode: '<div class="lift mb-0">リフト</div>',
                template: [
                  '<div class="lift ',
                  { id: 'm', options: ['mb-0', 'mb-auto', 'mt-auto'], initial: 'mb-0' },
                  '">リフト</div>'
                ],
                choices: [
                  { label: 'class="lift mb-auto"', code: '<div class="lift mb-auto">リフト</div>', correct: true },
                  { label: 'class="lift mt-auto"', code: '<div class="lift mt-auto">リフト</div>', correct: false },
                  { label: 'class="lift mb-0"', code: '<div class="lift mb-0">リフト</div>', correct: false },
                  { label: 'class="lift m-0"', code: '<div class="lift m-0">リフト</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'lift.css', readOnly: true, readOnlyCode: '/* mb-auto = margin-bottom: auto */' }
            ]
          }
        ]
      }
    },

    // ----------------------------------------------------------------
    // BS-12: 通路パネルの順序入れ替え（order-first / order-last / order-1）
    // ----------------------------------------------------------------
    {
      id: 'bs-12-order-path',
      course: 'bootstrap',
      mechanic: 'barrier-gate',
      sceneType: 'bs-order',
      kicker: 'Bootstrap Order',
      title: '入れ違いの通路パネル',
      desc: 'Bootstrap の order-* クラスで上段の壁と下段の通路を入れ替えよう。',
      solutions: [
        {
          id: 'pass-first',
          title: '通路を order-first で先頭へ',
          achievement: '割り込み先頭ゲッター',
          desc: 'order-first は、HTML の記述順を変えずに Flex 要素を一番先頭（order: -1）へ表示する Bootstrap クラスです。下にいた開通パネルを正面の上段へ移動させることで、安全なルートが開きます。',
          codeHint: 'class="panel-pass order-first"'
        },
        {
          id: 'wall-last',
          title: '壁を order-last で末尾へ退避',
          achievement: '壁を後ろへ追放する策士',
          desc: 'order-last は、HTML の構造を保ったまま要素の表示順だけを末尾（order: 6）へ回す Bootstrap クラスです。邪魔な壁パネルを後ろへ送ると開通パネルが繰り上がり、正面が通れるようになります。',
          codeHint: 'class="panel-wall order-last"'
        },
        {
          id: 'order-num',
          title: 'order-0 と order-2 の数値指定で入替',
          achievement: '数字で順序を操る指揮者',
          desc: 'order-0〜order-5 は、Flex アイテムの表示順位を数値（小さいほど先頭）で細かく並べる Bootstrap クラスです。通路を order-0、壁を order-2 にすることで数字順どおりに通路が上段へ来ます。',
          codeHint: 'pass: order-0 / wall: order-2'
        }
      ],
      puzzle: {
        mission: '上段の正面に通路を配置してゴール（G）へ向かおう。',
        startPos: { x: 34, y: 42 },
        goalRect: { x: 334, y: 36, w: 46, h: 48 },
        defaultSelectedObjId: 'passPanel',
        hints: [
          '今は上段（先頭）に赤い壁、下段（末尾）に開通パネルが並んでいる。',
          'Bootstrap の order-first / order-last や数値の order-0〜order-5 で順序を変えられるぞ。',
          '通路を order-first ／ 壁を order-last ／ 通路 order-0 かつ壁 order-2 の 3 通りで開通する！'
        ],
        evaluate: function (vals) {
          const passHtml = vals['passPanel:html'] || '';
          const wallHtml = vals['wallPanel:html'] || '';
          if (hasCls(passHtml, 'order-0') && hasCls(wallHtml, 'order-2')) {
            return { passable: true, solutionId: 'order-num', visual: { passOnTop: true, wallHidden: false }, statusLabel: 'order 0 < 2' };
          }
          if (hasCls(passHtml, 'order-0')) {
            return { passable: true, solutionId: 'order-num', visual: { passOnTop: true, wallHidden: false }, statusLabel: 'order-0 開通' };
          }
          if (hasCls(passHtml, 'order-first')) {
            return { passable: true, solutionId: 'pass-first', visual: { passOnTop: true, wallHidden: false }, statusLabel: 'order-first 開通' };
          }
          if (hasCls(wallHtml, 'order-last') || hasCls(wallHtml, 'order-5')) {
            return { passable: true, solutionId: 'wall-last', visual: { passOnTop: true, wallHidden: false }, statusLabel: 'order-last 退避' };
          }
          const transparent = hasCls(wallHtml, 'opacity-0') || hasCls(wallHtml, 'invisible');
          return {
            passable: false,
            solutionId: null,
            visual: { passOnTop: false, wallHidden: false, wallTransparent: transparent },
            statusLabel: '壁が正面',
            blockMsg: transparent
              ? 'opacity-0 / invisible は透明なだけで壁パネルは残っている！'
              : '上段の正面を壁パネルが塞いでいる！順番を入れ替えよう。'
          };
        },
        objects: [
          {
            id: 'passPanel',
            name: '通路パネル',
            assetKey: 'gate',
            x: 152,
            y: 112,
            w: 96,
            h: 84,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'pass.html',
                initialCode: '<div class="panel-pass order-3">通路</div>',
                template: [
                  '<div class="panel-pass ',
                  { id: 'ord', options: ['order-3', 'order-0', 'order-first', 'order-last'], initial: 'order-3' },
                  '">通路</div>'
                ],
                choices: [
                  { label: 'class="panel-pass order-first"', code: '<div class="panel-pass order-first">通路</div>', correct: true },
                  { label: 'class="panel-pass order-0"', code: '<div class="panel-pass order-0">通路</div>', correct: true },
                  { label: 'class="panel-pass order-3"', code: '<div class="panel-pass order-3">通路</div>', correct: false },
                  { label: 'class="panel-pass order-last"', code: '<div class="panel-pass order-last">通路</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap flex order utilities */' }
            ]
          },
          {
            id: 'wallPanel',
            name: '壁パネル',
            assetKey: 'wall',
            x: 152,
            y: 18,
            w: 96,
            h: 84,
            editable: true,
            isCustomRender: true,
            tabs: [
              {
                key: 'html',
                label: 'HTML',
                fileLabel: 'wall.html',
                initialCode: '<div class="panel-wall order-1">壁</div>',
                template: [
                  '<div class="panel-wall ',
                  { id: 'ord', options: ['order-1', 'order-2', 'order-last', 'opacity-0'], initial: 'order-1' },
                  '">壁</div>'
                ],
                choices: [
                  { label: 'class="panel-wall order-last"', code: '<div class="panel-wall order-last">壁</div>', correct: true },
                  { label: 'class="panel-wall order-2"（通路order-0）', code: '<div class="panel-wall order-2">壁</div>', correct: true },
                  { label: 'class="panel-wall opacity-0"', code: '<div class="panel-wall opacity-0">壁</div>', correct: false },
                  { label: 'class="panel-wall order-1"', code: '<div class="panel-wall order-1">壁</div>', correct: false }
                ]
              },
              { key: 'css', label: 'CSS', fileLabel: 'wall.css', readOnly: true, readOnlyCode: '/* order-1 が先頭、order-last が末尾 */' }
            ]
          }
        ]
      }
    }
  ];
})(window);
