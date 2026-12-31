/**
 * ====================================================================
 * 5F ボス戦フェーズデータ（v0.15・追加／編集専用ファイル）
 * --------------------------------------------------------------------
 * 世界法則（全ゲーム共通）：
 *   - opacity: 0   ＝ 透明になるだけ（存在は残る → 攻撃は直撃／ボスは存在し続ける）
 *   - display: none ＝ 存在しない（描画も当たり判定も消滅 → 回避成功／強制勝利）
 *
 * ヒント設計：
 *   - 予告や失敗メッセージには具体的な答えを書かない。
 *   - hints 配列（3段階）でボタンを押された時だけ開示する。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});

  function isShrunkCss(css) {
    const src = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
    const decls = src.split(';');
    let lastTransform = '';
    for (let i = 0; i < decls.length; i++) {
      const m = decls[i].match(/^\s*transform\s*:\s*(.+)$/i);
      if (m) lastTransform = m[1].trim();
    }
    if (lastTransform) {
      const scaleFnRe = /\bscale(?:3d)?\s*\(([^)]*)\)/gi;
      let sm;
      while ((sm = scaleFnRe.exec(lastTransform)) !== null) {
        const args = sm[1].split(',');
        for (let j = 0; j < args.length; j++) {
          const val = parseFloat(args[j]);
          if (!isNaN(val) && Math.abs(val) <= 0.2) return true;
        }
      }
      const scaleAxisRe = /\bscale[xyz]\s*\(\s*(-?\d*\.?\d+)\s*\)/gi;
      let am;
      while ((am = scaleAxisRe.exec(lastTransform)) !== null) {
        if (Math.abs(parseFloat(am[1])) <= 0.2) return true;
      }
    }
    if (/(?:^|[\s;])(?:width|height)\s*:\s*0+(?:\.0+)?(?:px|%|em|rem|vw|vh)?(?=\s|;|$)/i.test(src)) return true;
    return false;
  }

  Data.BOSS_PHASES = [
    {
      id: 'boss-hammer',
      name: '巨大ハンマー振り下ろし',
      warning: '⚠ ボス予告：画面中央に巨大ハンマーを振り下ろす！',
      defaultSelectedObjId: 'arena',
      hints: [
        '自機を中央から動かすか、ハンマー側を無力化・消去・縮小する方法を考えてみよう。',
        '透明（opacity: 0）にしても存在は残るが、display: none や縮小（scale(0)）なら防げる。画像差し替えも有効。',
        'arena で justify-content: flex-end; ／ hammer の CSS で display: none; や transform: scale(0); ／ HTML で src="pillow.png" のどれかで防げる。'
      ],
      objects: [
        {
          id: 'arena',
          name: '自機・配置エリア',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'player-area.html',
              readOnly: true,
              readOnlyCode: '<div class="arena">\n  <div class="player">■自</div>\n</div>'
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'player-area.css',
              initialCode: '.arena {\n  display: flex;\n  justify-content: center;\n}',
              template: [
                '.arena {\n  display: ',
                { id: 'disp', options: ['flex', 'block', 'inline-flex'], initial: 'flex' },
                ';\n  ',
                { id: 'prop', options: ['justify-content', 'align-items', 'text-align'], initial: 'justify-content' },
                ': ',
                { id: 'val', options: ['center', 'flex-end', 'flex-start', 'baseline'], initial: 'center' },
                ';\n}'
              ],
              choices: [
                { label: 'justify-content: flex-end;', code: '.arena {\n  display: flex;\n  justify-content: flex-end;\n}', correct: true },
                { label: 'justify-content: center;', code: '.arena {\n  display: flex;\n  justify-content: center;\n}', correct: false },
                { label: 'justify-content: baseline;', code: '.arena {\n  display: flex;\n  justify-content: baseline;\n}', correct: false },
                { label: 'text-align: right;', code: '.arena {\n  display: flex;\n  text-align: right;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'hammer',
          name: '巨大ハンマー',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'hammer.html',
              initialCode: '<img src="hammer.png" alt="ハンマー">',
              template: [
                '<',
                { id: 'tag', options: ['img', 'p', 'div', 'button'], initial: 'img' },
                ' ',
                { id: 'attr', options: ['src', 'href', 'alt'], initial: 'src' },
                '="',
                { id: 'val', options: ['hammer.png', 'pillow.png', 'feather.png', 'rock.png'], initial: 'hammer.png' },
                '">'
              ],
              choices: [
                { label: 'src="pillow.png"', code: '<img src="pillow.png" alt="枕">', correct: true },
                { label: 'src="hammer.png"', code: '<img src="hammer.png" alt="ハンマー">', correct: false },
                { label: 'src="rock.png"', code: '<img src="rock.png" alt="岩">', correct: false },
                { label: 'href="pillow.png"', code: '<img href="pillow.png" alt="枕">', correct: false }
              ]
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'hammer.css',
              initialCode: '.hammer {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.hammer {\n  ',
                { id: 'prop', options: ['display', 'opacity', 'transform', 'color'], initial: 'display' },
                ': ',
                { id: 'val', options: ['flex', 'none', 'scale(0)', '0', 'red'], initial: 'flex' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.hammer {\n  display: none;\n}', correct: true },
                { label: 'opacity: 0;', code: '.hammer {\n  opacity: 0;\n}', correct: false },
                { label: 'opacity: 0.5;', code: '.hammer {\n  opacity: 0.5;\n}', correct: false },
                { label: 'display: flex;', code: '.hammer {\n  display: flex;\n  opacity: 1;\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const arenaCss = helpers.extractCss(vals['arena:css'] || '');
        const hammerCss = helpers.extractCss(vals['hammer:css'] || '');
        const hTag = helpers.parseHtmlTag(vals['hammer:html'] || '');
        const hammerImg = hTag.tag === 'img' ? hTag.attrs.src || '' : '';
        const isRock = /rock/i.test(hammerImg);
        const weaponName = isRock ? '大岩' : 'ハンマー';

        if (hTag.tag && hTag.tag !== 'img') {
          return {
            ok: true,
            method: 'not-img',
            msg: '<' + hTag.tag + '> タグでは画像が表示されず' + weaponName + 'が消滅した！反撃ヒット！'
          };
        }
        if (/(pillow|feather)/i.test(hammerImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: 'ナイス差し替え！' + (/pillow/i.test(hammerImg) ? '枕' : '羽根') + 'がポフッと当たっただけ！反撃ヒット！'
          };
        }
        if (/display\s*:\s*none/i.test(hammerCss)) {
          return {
            ok: true,
            method: 'vanish',
            msg: '存在消去！' + weaponName + 'が存在しないので無傷で反撃ヒット！'
          };
        }
        if (isShrunkCss(hammerCss)) {
          return {
            ok: true,
            method: 'shrink',
            msg: '縮小無力化！' + weaponName + 'を極小サイズにしてノーダメージ！反撃ヒット！'
          };
        }
        const isFlex = /(?:^|[\s;])display\s*:\s*(?:inline-)?flex/i.test(arenaCss);
        const isRowRev = /flex-direction\s*:\s*row-reverse/i.test(arenaCss);
        const jcMatch = arenaCss.match(/justify-content\s*:\s*([a-z-]+)/i);
        const movedByJc =
          isFlex &&
          jcMatch &&
          /^(flex-start|flex-end|start|end|left|right)$/i.test(jcMatch[1]);
        const movedByRev = isFlex && isRowRev && (!jcMatch || jcMatch[1].toLowerCase() !== 'center');
        if (movedByJc || movedByRev) {
          return {
            ok: true,
            method: 'dodge',
            hitKind: isRock ? 'rock' : 'hammer',
            msg: '回避成功！' + weaponName + 'を横にかわしてカウンターヒット！'
          };
        }
        if (hTag.tag === 'img' && !hammerImg) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'hammer',
            msg: '画像が壊れたまま、' + weaponName + 'の衝撃が直撃した！'
          };
        }
        const opMatch = hammerCss.match(/opacity\s*:\s*([0-9.]+)/i);
        if (opMatch && parseFloat(opMatch[1]) <= 0.1) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'hammer',
            msg: isRock
              ? '透明になっただけで、見えない大岩が頭上から直撃！岩でダメージを受けた！'
              : '透明になっただけで、見えないハンマーが直撃した！'
          };
        }
        if (!isFlex && jcMatch && /^(flex-start|flex-end|start|end)$/i.test(jcMatch[1])) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'hammer',
            msg: isRock
              ? 'その配置指定では位置が変わらず、大岩が直撃！岩でダメージを受けた！'
              : 'その配置指定では位置が変わらなかったようだ…'
          };
        }
        return {
          ok: false,
          hitKind: isRock ? 'rock' : 'hammer',
          msg: isRock
            ? '大岩が頭上から落ちてきて直撃！岩でダメージを受けた！'
            : 'ハンマーが直撃した！別の方法を試してみよう。'
        };
      }
    },
    {
      id: 'boss-scythe',
      name: '横薙ぎの大鎌',
      warning: '⚠ ボス予告：横薙ぎの大鎌が迫る！',
      defaultSelectedObjId: 'player',
      hints: [
        '自機・盾・大鎌の3つがある。レイヤーの前後関係か、大鎌そのものに注目しよう。',
        '透明（opacity: 0）では攻撃は残る。display: none や縮小（scale(0)）か、盾・大鎌の z-index を操作すれば防げる。',
        'player の z-index を盾より小さくする／shield の z-index を大きくする／scythe の z-index を -1・display: none;・transform: scale(0);・src="flower.png" にしよう。'
      ],
      objects: [
        {
          id: 'player',
          name: '自機',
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
              fileLabel: 'player-layer.css',
              initialCode: '.player {\n  position: relative;\n  z-index: 10;\n}',
              template: [
                '.player {\n  position: ',
                { id: 'pos', options: ['relative', 'static', 'fixed'], initial: 'relative' },
                ';\n  ',
                { id: 'prop', options: ['z-index', 'opacity', 'order'], initial: 'z-index' },
                ': ',
                { id: 'val', options: ['10', '5', '1', '-1'], initial: '10' },
                ';\n}'
              ],
              choices: [
                { label: 'z-index: -1;', code: '.player {\n  position: relative;\n  z-index: -1;\n}', correct: true },
                { label: 'z-index: 10;', code: '.player {\n  position: relative;\n  z-index: 10;\n}', correct: false },
                { label: 'z-index: 5;', code: '.player {\n  position: relative;\n  z-index: 5;\n}', correct: false },
                { label: 'z-index: 100;', code: '.player {\n  position: relative;\n  z-index: 100;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'shield',
          name: '盾ブロック',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'shield.html',
              readOnly: true,
              readOnlyCode: '<div class="shield">■盾</div>'
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'shield.css',
              initialCode: '.shield {\n  position: relative;\n  z-index: 5;\n}',
              template: [
                '.shield {\n  position: ',
                { id: 'pos', options: ['relative', 'static'], initial: 'relative' },
                ';\n  z-index: ',
                { id: 'val', options: ['5', '1', '20', '99'], initial: '5' },
                ';\n}'
              ],
              choices: [
                { label: 'z-index: 20;', code: '.shield {\n  position: relative;\n  z-index: 20;\n}', correct: true },
                { label: 'z-index: 5;', code: '.shield {\n  position: relative;\n  z-index: 5;\n}', correct: false },
                { label: 'z-index: 1;', code: '.shield {\n  position: relative;\n  z-index: 1;\n}', correct: false },
                { label: 'z-index: -1;', code: '.shield {\n  position: relative;\n  z-index: -1;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'scythe',
          name: '横薙ぎの大鎌',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'scythe.html',
              initialCode: '<img src="scythe.png" alt="大鎌">',
              template: [
                '<',
                { id: 'tag', options: ['img', 'p', 'div'], initial: 'img' },
                ' ',
                { id: 'attr', options: ['src', 'href', 'alt'], initial: 'src' },
                '="',
                { id: 'val', options: ['scythe.png', 'flower.png', 'paper.png', 'rock.png'], initial: 'scythe.png' },
                '">'
              ],
              choices: [
                { label: 'src="flower.png"', code: '<img src="flower.png" alt="花束">', correct: true },
                { label: 'src="scythe.png"', code: '<img src="scythe.png" alt="大鎌">', correct: false },
                { label: 'src="rock.png"', code: '<img src="rock.png" alt="岩">', correct: false },
                { label: 'href="flower.png"', code: '<img href="flower.png" alt="花束">', correct: false }
              ]
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'scythe.css',
              initialCode: '.scythe {\n  display: flex;\n  z-index: 7;\n  opacity: 1;\n}',
              template: [
                '.scythe {\n  ',
                { id: 'prop', options: ['display', 'opacity', 'z-index', 'transform'], initial: 'display' },
                ': ',
                { id: 'val', options: ['flex', 'none', '0', '-1', 'scale(0)'], initial: 'flex' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.scythe {\n  display: none;\n}', correct: true },
                { label: 'opacity: 0;', code: '.scythe {\n  opacity: 0;\n}', correct: false },
                { label: 'opacity: 0.7;', code: '.scythe {\n  opacity: 0.7;\n}', correct: false },
                { label: 'z-index: 20;', code: '.scythe {\n  z-index: 20;\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const pCss = helpers.extractCss(vals['player:css'] || '');
        const sCss = helpers.extractCss(vals['shield:css'] || '');
        const scCss = helpers.extractCss(vals['scythe:css'] || '');
        const scTag = helpers.parseHtmlTag(vals['scythe:html'] || '');
        const scImg = scTag.tag === 'img' ? scTag.attrs.src || '' : '';
        const isRock = /rock/i.test(scImg);
        const weaponName = isRock ? '大岩' : '大鎌';

        if (scTag.tag && scTag.tag !== 'img') {
          return {
            ok: true,
            method: 'not-img',
            msg: '<' + scTag.tag + '> タグでは' + weaponName + '画像が表示されず消滅した！反撃ヒット！'
          };
        }
        if (/(flower|paper)/i.test(scImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: '無害化成功！' + (/flower/i.test(scImg) ? '花束' : 'ぺらぺらの紙') + 'では傷ひとつ付かない！反撃ヒット！'
          };
        }
        if (/display\s*:\s*none/i.test(scCss)) {
          return {
            ok: true,
            method: 'vanish',
            msg: '存在消去！' + weaponName + 'が存在しないので無傷！カウンターヒット！'
          };
        }
        if (isShrunkCss(scCss)) {
          return {
            ok: true,
            method: 'shrink',
            msg: '縮小無力化！' + weaponName + 'を極小サイズにしてノーダメージ！反撃ヒット！'
          };
        }
        const pStatic = /position\s*:\s*static/i.test(pCss);
        const sStatic = /position\s*:\s*static/i.test(sCss);
        const scStatic = /position\s*:\s*static/i.test(scCss);
        const pZMatch = pCss.match(/z-index\s*:\s*(-?\d+)/i);
        const sZMatch = sCss.match(/z-index\s*:\s*(-?\d+)/i);
        const scZMatch = scCss.match(/z-index\s*:\s*(-?\d+)/i);
        const playerZ = pZMatch ? parseInt(pZMatch[1], 10) : 10;
        const shieldZ = sZMatch ? parseInt(sZMatch[1], 10) : 5;
        if (scZMatch && !scStatic && !sStatic) {
          const scytheZ = parseInt(scZMatch[1], 10);
          if (scytheZ < shieldZ) {
            return {
              ok: true,
              method: 'scythe-layer',
              hitKind: isRock ? 'rock' : 'scythe',
              msg: 'レイヤー操作成功！' + weaponName + 'を盾の裏の別レイヤーへ逃がしてかわした！反撃ヒット！'
            };
          }
        }
        if (playerZ < shieldZ && !pStatic && !sStatic) {
          return {
            ok: true,
            method: 'layer',
            hitKind: isRock ? 'rock' : 'scythe',
            msg: '防御成功！盾の後ろに隠れて' + weaponName + 'を完全ガード！反撃ヒット！'
          };
        }
        if (scTag.tag === 'img' && !scImg) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'scythe',
            msg: '画像が壊れたまま、' + weaponName + 'の衝撃が直撃した！'
          };
        }
        const opMatch = scCss.match(/opacity\s*:\s*([0-9.]+)/i);
        if (opMatch && parseFloat(opMatch[1]) <= 0.1) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'scythe',
            msg: isRock
              ? '透明になっただけで、見えない大岩が転がって直撃！岩でダメージを受けた！'
              : '透明になっただけで、見えない大鎌が直撃した！'
          };
        }
        if (pStatic || sStatic || scStatic) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'scythe',
            msg: isRock
              ? '重なり順が変わらず、大岩が直撃！岩でダメージを受けた！'
              : 'その指定では重なり順が変わらないようだ…'
          };
        }
        return {
          ok: false,
          hitKind: isRock ? 'rock' : 'scythe',
          msg: isRock
            ? '大岩が転がってきて直撃！岩でダメージを受けた！'
            : '大鎌が直撃した！別の方法を試してみよう。'
        };
      }
    },
    {
      id: 'boss-counter',
      name: 'トドメの反撃',
      warning: '⚠ ボス予告：反撃のチャンス！トドメを刺せ！',
      defaultSelectedObjId: 'turretBtn',
      hints: [
        '反撃ビームボタンを動くようにするか、ボス本体そのものに手を加えることもできる。',
        'ボタンの無効化属性を取り除く／ボス画像を別の存在へ差し替える／ボスの存在消去や縮小などの方法がある。',
        'disabled を削除する／boss の src を "slime.png" や "rock.png" にする／boss の CSS を display: none; や transform: scale(0); にしよう。'
      ],
      objects: [
        {
          id: 'turretBtn',
          name: '反撃ビームボタン',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'boss-counter.html',
              initialCode: '<button disabled onclick="fireBeam()">\n  反撃ビーム\n</button>',
              template: [
                '<',
                { id: 'tag', options: ['button', 'div', 'p'], initial: 'button' },
                ' ',
                { id: 'attr', options: ['disabled', '（なし）', 'enabled', 'readonly'], initial: 'disabled' },
                '>反撃ビーム',
                { closeOf: 'tag' }
              ],
              choices: [
                { label: 'disabled を削除', code: '<button onclick="fireBeam()">\n  反撃ビーム\n</button>', correct: true },
                { label: 'enabled に変更', code: '<button enabled onclick="fireBeam()">\n  反撃ビーム\n</button>', correct: false },
                { label: 'disabled="false"', code: '<button disabled="false" onclick="fireBeam()">\n  反撃ビーム\n</button>', correct: false },
                { label: 'readonly に変更', code: '<button readonly onclick="fireBeam()">\n  反撃ビーム\n</button>', correct: false }
              ]
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'boss-counter.css',
              readOnly: true,
              readOnlyCode: '.turret-btn {\n  cursor: pointer;\n}'
            }
          ]
        },
        {
          id: 'boss',
          name: 'ボス本体',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'boss.html',
              initialCode: '<img src="dragon.png" alt="ボス">',
              template: [
                '<',
                { id: 'tag', options: ['img', 'p', 'div'], initial: 'img' },
                ' ',
                { id: 'attr', options: ['src', 'href', 'alt'], initial: 'src' },
                '="',
                { id: 'val', options: ['dragon.png', 'slime.png', 'chick.png', 'rock.png'], initial: 'dragon.png' },
                '">'
              ],
              choices: [
                { label: 'src="slime.png"', code: '<img src="slime.png" alt="スライム">', correct: true },
                { label: 'src="dragon.png"', code: '<img src="dragon.png" alt="ボス">', correct: false },
                { label: 'alt="slime.png"', code: '<img src="dragon.png" alt="slime.png">', correct: false },
                { label: 'href="chick.png"', code: '<img href="chick.png" alt="ひよこ">', correct: false }
              ]
            },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'boss.css',
              initialCode: '.boss {\n  display: flex;\n  opacity: 1;\n  transform: scale(1);\n}',
              template: [
                '.boss {\n  display: ',
                { id: 'disp', options: ['flex', 'block', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0.8', '0'], initial: '1' },
                ';\n  transform: ',
                { id: 'tf', options: ['scale(1)', 'scale(0.8)', 'scale(0)'], initial: 'scale(1)' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.boss {\n  display: none;\n}', correct: true },
                { label: 'opacity: 0;', code: '.boss {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                { label: 'display: block;', code: '.boss {\n  display: block;\n  opacity: 1;\n}', correct: false },
                { label: 'transform: scale(0.8);', code: '.boss {\n  display: flex;\n  opacity: 1;\n  transform: scale(0.8);\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const btnHtml = String(vals['turretBtn:html'] || '');
        const btnTag = helpers.parseHtmlTag(btnHtml);
        const bTag = helpers.parseHtmlTag(vals['boss:html'] || '');
        const bossImg = bTag.tag === 'img' ? bTag.attrs.src || '' : '';
        const bossCss = helpers.extractCss(vals['boss:css'] || '');

        if (bTag.tag && bTag.tag !== 'img') {
          return {
            ok: true,
            method: 'not-img',
            msg: '<' + bTag.tag + '> タグではボス画像が表示されず消滅した！勝利！'
          };
        }
        if (/display\s*:\s*none/i.test(bossCss)) {
          return {
            ok: true,
            method: 'vanish',
            msg: '存在消去！ボスをこの世界から完全に消し去った！'
          };
        }
        if (isShrunkCss(bossCss)) {
          return {
            ok: true,
            method: 'shrink',
            msg: '縮小撃破！ボスを極小サイズにして無力化した！勝利！'
          };
        }
        if (/rock/i.test(bossImg)) {
          return {
            ok: true,
            method: 'petrify',
            msg: '石化封印！ボスがただの大岩になって動けなくなった！勝利！'
          };
        }
        if (/(slime|chick)/i.test(bossImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: '弱体化成功！ボスが' + (/slime/i.test(bossImg) ? 'よわよわスライム' : 'かわいいひよこ') + 'になって一撃撃破！'
          };
        }
        const btnAttrs = btnTag.attrs || {};
        const hasDisabled = Object.prototype.hasOwnProperty.call(btnAttrs, 'disabled');
        const hasEnabled = Object.prototype.hasOwnProperty.call(btnAttrs, 'enabled');
        const hasReadonly = Object.prototype.hasOwnProperty.call(btnAttrs, 'readonly');

        if (btnTag.tag === 'button' && !hasDisabled && !hasEnabled && !hasReadonly) {
          return {
            ok: true,
            method: 'beam',
            msg: 'ロック解除！反撃ビーム直撃でボス撃破！'
          };
        }
        if (bTag.tag === 'img' && !bossImg) {
          return {
            ok: false,
            msg: '画像が壊れたまま、ボスの攻撃を受けてしまった！'
          };
        }
        if (btnTag.tag !== 'button') {
          return {
            ok: false,
            msg: '<' + (btnTag.tag || '要素') + '> ではボタンとして押せない！ボスの攻撃を受けてしまった！'
          };
        }
        const opMatch = bossCss.match(/opacity\s*:\s*([0-9.]+)/i);
        if (opMatch && parseFloat(opMatch[1]) <= 0.1) {
          return {
            ok: false,
            msg: '透明になっただけで、ボスはまだそこに存在している！'
          };
        }
        if (hasEnabled) {
          return {
            ok: false,
            msg: 'その属性ではボタンは動かないようだ…'
          };
        }
        if (hasDisabled && String(btnAttrs.disabled).toLowerCase() === 'false') {
          return {
            ok: false,
            msg: 'その書き方ではまだロックされたままだ…'
          };
        }
        return {
          ok: false,
          msg: '反撃できず、ボスの攻撃を受けてしまった！'
        };
      }
    }
  ];
})(window);
