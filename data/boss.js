/**
 * ====================================================================
 * 10F ボス戦フェーズデータ（1周目 HTML&CSS編 ／ 2周目 Bootstrap 5編）
 * --------------------------------------------------------------------
 * 世界法則（全ゲーム共通）：
 *   - opacity: 0 / opacity-0 ＝ 透明になるだけ（存在は残る → 直撃）
 *   - display: none / d-none ＝ 存在しない（描画も当たり判定も消滅）
 *
 * 仕様：
 *   - 各ボスフェーズの解法は厳密に最大3つ（solutions 配列で明示）。
 *   - 1周目 HTML&CSS編：5フェーズプール（攻撃4種からランダム2種＋最終トドメ1種＝3フェーズ）。
 *   - 2周目 Bootstrap 5編：4フェーズプール（攻撃3種からランダム2種＋最終トドメ1種＝3フェーズ）。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});
  const Data = (CodeQuest.Data = CodeQuest.Data || {});

  function hasCls(html, cls) {
    const h = CodeQuest.CodeHelpers;
    return !!(h && h.hasClass(html, cls));
  }

  // ==================================================================
  // 1周目ボス：BUG DRAGON（HTML & CSS編・5フェーズプール・各3解法）
  // ==================================================================
  const HTML_CSS_BOSS_PHASES = [
    {
      id: 'boss-hc-hammer',
      sceneKind: 'hammer',
      isFinisher: false,
      name: '巨大ハンマー振り下ろし',
      warning: '⚠ 講師陣の出題：画面中央に巨大ハンマーを振り下ろす！',
      defaultSelectedObjId: 'arena',
      solutions: [
        {
          id: 'dodge',
          title: 'Flexbox で横へ回避',
          desc: 'arena の justify-content: flex-end; 等で中央から避ける。',
          codeHint: 'justify-content: flex-end;'
        },
        {
          id: 'vanish',
          title: 'ハンマーを display: none で消去',
          desc: 'ハンマーの CSS に display: none; を指定して存在ごと消す。',
          codeHint: 'display: none;'
        },
        {
          id: 'swap',
          title: 'ハンマーを枕・羽根に差し替え',
          desc: 'HTML の src を pillow.png / feather.png にして無害化する。',
          codeHint: '<img src="pillow.png">'
        }
      ],
      hints: [
        '自機エリアを横へずらすか、ハンマー自体を無害化・消去しよう。',
        'opacity: 0 は透明になるだけで直撃する。display: none; か src 差し替えを使おう。',
        'arena で justify-content: flex-end; ／ hammer で display: none; ／ src="pillow.png" の 3 通りで防げる！'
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
                { id: 'disp', options: ['flex', 'block'], initial: 'flex' },
                ';\n  ',
                { id: 'prop', options: ['justify-content', 'align-items', 'text-align'], initial: 'justify-content' },
                ': ',
                { id: 'val', options: ['center', 'flex-end', 'flex-start'], initial: 'center' },
                ';\n}'
              ],
              choices: [
                { label: 'justify-content: flex-end;', code: '.arena {\n  display: flex;\n  justify-content: flex-end;\n}', correct: true },
                { label: 'justify-content: center;', code: '.arena {\n  display: flex;\n  justify-content: center;\n}', correct: false },
                { label: 'text-align: right;', code: '.arena {\n  display: flex;\n  text-align: right;\n}', correct: false },
                { label: 'display: block;', code: '.arena {\n  display: block;\n  justify-content: flex-end;\n}', correct: false }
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
                '<img ',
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
                '.hammer {\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0'], initial: '1' },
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

        if (/(pillow|feather)/i.test(hammerImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: 'ナイス差し替え！' + (/pillow/i.test(hammerImg) ? '枕' : '羽根') + 'がポフッと当たっただけ！反撃ヒット！'
          };
        }
        if (helpers.extractLastCssValue(hammerCss, 'display').toLowerCase() === 'none') {
          return {
            ok: true,
            method: 'vanish',
            msg: '存在消去！' + weaponName + 'が存在しないので無傷で反撃ヒット！'
          };
        }
        const isFlex = /^(?:inline-)?flex$/i.test(helpers.extractLastCssValue(arenaCss, 'display'));
        const jcVal = helpers.extractLastCssValue(arenaCss, 'justify-content');
        if (isFlex && /^(flex-start|flex-end|start|end|left|right)$/i.test(jcVal)) {
          return {
            ok: true,
            method: 'dodge',
            hitKind: isRock ? 'rock' : 'hammer',
            msg: '回避成功！' + weaponName + 'を横にかわしてカウンターヒット！'
          };
        }
        const opVal = parseFloat(helpers.extractLastCssValue(hammerCss, 'opacity'));
        if (Number.isFinite(opVal) && opVal <= 0.1) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'hammer',
            msg: '透明になっただけで、見えない' + weaponName + 'が直撃した！'
          };
        }
        return {
          ok: false,
          hitKind: isRock ? 'rock' : 'hammer',
          msg: weaponName + 'が直撃した！回避・消去・差し替えのいずれかを試そう。'
        };
      }
    },

    {
      id: 'boss-hc-scythe',
      sceneKind: 'scythe',
      isFinisher: false,
      name: '横薙ぎの大鎌',
      warning: '⚠ 講師陣の出題：横薙ぎの大鎌が迫る！',
      defaultSelectedObjId: 'player',
      solutions: [
        {
          id: 'layer',
          title: 'z-index で盾の後ろへ防御',
          desc: '自機・盾の z-index を調整して盾の背後に隠れる。',
          codeHint: 'z-index: -1;'
        },
        {
          id: 'vanish',
          title: '大鎌を display: none で消去',
          desc: '大鎌の CSS に display: none; を指定して消す。',
          codeHint: 'display: none;'
        },
        {
          id: 'swap',
          title: '大鎌を花束・紙に差し替え',
          desc: '大鎌の HTML を src="flower.png" 等へ変えて無害化する。',
          codeHint: '<img src="flower.png">'
        }
      ],
      hints: [
        '自機・盾・大鎌の 3 つがある。レイヤーの前後関係か、大鎌そのものを操作しよう。',
        'opacity: 0 では直撃する。z-index で盾の裏に隠れるか、display: none / src 差し替えを使おう。',
        '自機 z-index: -1（または盾 z-index: 20）／ 大鎌 display: none; ／ src="flower.png" の 3 通りで防げる！'
      ],
      objects: [
        {
          id: 'player',
          name: '自機',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'player.html', readOnly: true, readOnlyCode: '<div class="player">■自</div>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'player-layer.css',
              initialCode: '.player {\n  position: relative;\n  z-index: 10;\n}',
              template: [
                '.player {\n  position: ',
                { id: 'pos', options: ['relative', 'static'], initial: 'relative' },
                ';\n  z-index: ',
                { id: 'val', options: ['10', '5', '-1'], initial: '10' },
                ';\n}'
              ],
              choices: [
                { label: 'z-index: -1;', code: '.player {\n  position: relative;\n  z-index: -1;\n}', correct: true },
                { label: 'z-index: 10;', code: '.player {\n  position: relative;\n  z-index: 10;\n}', correct: false },
                { label: 'position: static; z-index: -1;', code: '.player {\n  position: static;\n  z-index: -1;\n}', correct: false },
                { label: 'z-index: 100;', code: '.player {\n  position: relative;\n  z-index: 100;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'shield',
          name: '盾ブロック',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'shield.html', readOnly: true, readOnlyCode: '<div class="shield">■盾</div>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'shield.css',
              initialCode: '.shield {\n  position: relative;\n  z-index: 5;\n}',
              template: [
                '.shield {\n  position: ',
                { id: 'pos', options: ['relative', 'static'], initial: 'relative' },
                ';\n  z-index: ',
                { id: 'val', options: ['5', '1', '20'], initial: '5' },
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
                '<img ',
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
              initialCode: '.scythe {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.scythe {\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0'], initial: '1' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.scythe {\n  display: none;\n}', correct: true },
                { label: 'opacity: 0;', code: '.scythe {\n  opacity: 0;\n}', correct: false },
                { label: 'opacity: 0.7;', code: '.scythe {\n  opacity: 0.7;\n}', correct: false },
                { label: 'display: flex;', code: '.scythe {\n  display: flex;\n  opacity: 1;\n}', correct: false }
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

        if (/(flower|paper)/i.test(scImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: '無害化成功！' + (/flower/i.test(scImg) ? '花束' : 'ぺらぺらの紙') + 'では傷ひとつ付かない！反撃ヒット！'
          };
        }
        if (helpers.extractLastCssValue(scCss, 'display').toLowerCase() === 'none') {
          return {
            ok: true,
            method: 'vanish',
            msg: '存在消去！' + weaponName + 'が存在しないので無傷！カウンターヒット！'
          };
        }
        const pStatic = helpers.extractLastCssValue(pCss, 'position').toLowerCase() === 'static';
        const sStatic = helpers.extractLastCssValue(sCss, 'position').toLowerCase() === 'static';
        const pZRaw = parseInt(helpers.extractLastCssValue(pCss, 'z-index'), 10);
        const sZRaw = parseInt(helpers.extractLastCssValue(sCss, 'z-index'), 10);
        const playerZ = Number.isFinite(pZRaw) ? pZRaw : 10;
        const shieldZ = Number.isFinite(sZRaw) ? sZRaw : 5;
        if (playerZ < shieldZ && !pStatic && !sStatic) {
          return {
            ok: true,
            method: 'layer',
            hitKind: isRock ? 'rock' : 'scythe',
            msg: '防御成功！盾の後ろに隠れて' + weaponName + 'を完全ガード！反撃ヒット！'
          };
        }
        const opVal = parseFloat(helpers.extractLastCssValue(scCss, 'opacity'));
        if (Number.isFinite(opVal) && opVal <= 0.1) {
          return {
            ok: false,
            hitKind: isRock ? 'rock' : 'scythe',
            msg: '透明になっただけで、見えない' + weaponName + 'が直撃した！'
          };
        }
        return {
          ok: false,
          hitKind: isRock ? 'rock' : 'scythe',
          msg: weaponName + 'が直撃した！z-index・消去・差し替えのいずれかを試そう。'
        };
      }
    },

    {
      id: 'boss-hc-laser',
      sceneKind: 'laser',
      isFinisher: false,
      name: '上段スキャンレーザー',
      warning: '⚠ 講師陣の出題：上段いっぱいに破壊レーザーを発射する！',
      defaultSelectedObjId: 'arena',
      solutions: [
        {
          id: 'align-duck',
          title: 'align-items: flex-end でしゃがみ回避',
          desc: '自機エリアを align-items: flex-end; にして下段へ避ける。',
          codeHint: 'align-items: flex-end;'
        },
        {
          id: 'vanish',
          title: 'レーザーを display: none で消去',
          desc: 'レーザー本体に display: none; を指定して消滅させる。',
          codeHint: '.laser { display: none; }'
        },
        {
          id: 'overflow',
          title: '砲口を overflow: hidden で封印',
          desc: '照射口コンテナに overflow: hidden; を設定してビームを封じ込める。',
          codeHint: 'overflow: hidden;'
        }
      ],
      hints: [
        'レーザーは上段を横切る。下段へしゃがむか、レーザー自体・砲口を止めよう。',
        'Flex の縦揃えは align-items、はみ出し封印は overflow: hidden; だ。',
        'arena で align-items: flex-end; ／ laser で display: none; ／ cannon で overflow: hidden; の 3 通り！'
      ],
      objects: [
        {
          id: 'arena',
          name: '自機・配置エリア',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'arena.html', readOnly: true, readOnlyCode: '<div class="arena">\n  <div class="player">■自</div>\n</div>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'arena.css',
              initialCode: '.arena {\n  display: flex;\n  align-items: flex-start;\n}',
              template: [
                '.arena {\n  display: ',
                { id: 'disp', options: ['flex', 'block'], initial: 'flex' },
                ';\n  align-items: ',
                { id: 'al', options: ['flex-start', 'center', 'flex-end'], initial: 'flex-start' },
                ';\n}'
              ],
              choices: [
                { label: 'align-items: flex-end;', code: '.arena {\n  display: flex;\n  align-items: flex-end;\n}', correct: true },
                { label: 'align-items: flex-start;', code: '.arena {\n  display: flex;\n  align-items: flex-start;\n}', correct: false },
                { label: 'align-items: center;', code: '.arena {\n  display: flex;\n  align-items: center;\n}', correct: false },
                { label: 'display: block;', code: '.arena {\n  display: block;\n  align-items: flex-end;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'laser',
          name: '破壊レーザー',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'laser.html', readOnly: true, readOnlyCode: '<div class="cannon">\n  <div class="laser">⚡レーザー</div>\n</div>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'laser.css',
              initialCode: '.cannon {\n  overflow: visible;\n}\n.laser {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.cannon {\n  overflow: ',
                { id: 'ov', options: ['visible', 'hidden', 'clip'], initial: 'visible' },
                ';\n}\n.laser {\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0'], initial: '1' },
                ';\n}'
              ],
              choices: [
                { label: '.laser { display: none; }', code: '.cannon {\n  overflow: visible;\n}\n.laser {\n  display: none;\n}', correct: true },
                { label: '.cannon { overflow: hidden; }', code: '.cannon {\n  overflow: hidden;\n}\n.laser {\n  display: flex;\n}', correct: true },
                { label: '.laser { opacity: 0; }', code: '.cannon {\n  overflow: visible;\n}\n.laser {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                { label: '.cannon { overflow: visible; }', code: '.cannon {\n  overflow: visible;\n}\n.laser {\n  display: flex;\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const arenaCss = helpers.extractCss(vals['arena:css'] || '');
        const rawLaserCss = vals['laser:css'] || '';
        const cannonCss = helpers.extractCssForSelector(rawLaserCss, '.cannon') || helpers.extractCss(rawLaserCss);
        const beamCss = helpers.extractCssForSelector(rawLaserCss, '.laser') || helpers.extractCss(rawLaserCss);

        const ov = helpers.extractLastCssValue(cannonCss, 'overflow').toLowerCase();
        if (ov === 'hidden' || ov === 'clip') {
          return { ok: true, method: 'overflow', msg: '砲口封印！overflow でレーザーを閉じ込めて反撃ヒット！' };
        }
        if (helpers.extractLastCssValue(beamCss, 'display').toLowerCase() === 'none') {
          return { ok: true, method: 'vanish', msg: '存在消去！レーザーそのものを消して反撃ヒット！' };
        }
        const isFlex = /(?:^|[\s;])display\s*:\s*(?:inline-)?flex/i.test(arenaCss);
        const ai = helpers.extractLastCssValue(arenaCss, 'align-items').toLowerCase();
        if (isFlex && (ai === 'flex-end' || ai === 'end')) {
          return { ok: true, method: 'align-duck', msg: 'しゃがみ回避！上段レーザーの下を潜り抜けて反撃ヒット！' };
        }
        const op = parseFloat(helpers.extractLastCssValue(beamCss, 'opacity'));
        if (Number.isFinite(op) && op <= 0.1) {
          return { ok: false, msg: '透明なレーザーが直撃した！opacity: 0 では防げない！' };
        }
        return { ok: false, msg: '上段レーザーが直撃した！下段へ避けるか、消去・封印しよう。' };
      }
    },

    {
      id: 'boss-hc-curse',
      sceneKind: 'curse',
      isFinisher: false,
      name: '呪いのバリア越し防御',
      warning: '⚠ 講師陣の出題：防御ボタンの上に呪いの膜を張られた！',
      defaultSelectedObjId: 'curse',
      solutions: [
        {
          id: 'pointer-none',
          title: 'pointer-events: none で透過',
          desc: '呪いの膜のクリック判定だけをすり抜けさせてシールドを起動する。',
          codeHint: 'pointer-events: none;'
        },
        {
          id: 'layer-front',
          title: 'z-index でシールドを手前へ',
          desc: 'シールドボタンを膜より手前（または膜を奥）に配置して起動する。',
          codeHint: 'position: relative; z-index: 30;'
        },
        {
          id: 'curse-vanish',
          title: '呪いの膜を display: none で消去',
          desc: '呪いの膜そのものを存在ごと消去してシールドを起動する。',
          codeHint: '.curse { display: none; }'
        }
      ],
      hints: [
        '防御シールドボタンの手前に透明な膜（.curse）が重なっていて押せない。',
        'opacity: 0 ではクリックが遮られたままだ。クリック透過・レイヤー変更・存在消去を使おう。',
        'curse で pointer-events: none; ／ display: none; ／ guardBtn で z-index: 30; の 3 通り！'
      ],
      objects: [
        {
          id: 'curse',
          name: '呪いの膜',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'curse.html', readOnly: true, readOnlyCode: '<div class="curse">呪いの透明膜</div>\n<button class="guard-btn">シールド起動</button>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'curse.css',
              initialCode: '.curse {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  display: flex;\n}',
              template: [
                '.curse {\n  pointer-events: ',
                { id: 'pe', options: ['auto', 'none'], initial: 'auto' },
                ';\n  position: ',
                { id: 'pos', options: ['relative', 'static'], initial: 'relative' },
                ';\n  z-index: ',
                { id: 'zi', options: ['12', '-1'], initial: '12' },
                ';\n  display: ',
                { id: 'disp', options: ['flex', 'none'], initial: 'flex' },
                ';\n}'
              ],
              choices: [
                { label: 'pointer-events: none;', code: '.curse {\n  pointer-events: none;\n  position: relative;\n  z-index: 12;\n  display: flex;\n}', correct: true },
                { label: 'display: none;', code: '.curse {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  display: none;\n}', correct: true },
                { label: 'pointer-events: auto;', code: '.curse {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  display: flex;\n}', correct: false },
                { label: 'opacity: 0;', code: '.curse {\n  pointer-events: auto;\n  position: relative;\n  z-index: 12;\n  opacity: 0;\n}', correct: false }
              ]
            }
          ]
        },
        {
          id: 'guardBtn',
          name: 'シールドボタン',
          tabs: [
            { key: 'html', label: 'HTML', fileLabel: 'guard.html', readOnly: true, readOnlyCode: '<button class="guard-btn">シールド起動</button>' },
            {
              key: 'css',
              label: 'CSS',
              fileLabel: 'guard.css',
              initialCode: '.guard-btn {\n  position: relative;\n  z-index: 5;\n}',
              template: [
                '.guard-btn {\n  position: ',
                { id: 'pos', options: ['relative', 'static'], initial: 'relative' },
                ';\n  z-index: ',
                { id: 'zi', options: ['5', '30'], initial: '5' },
                ';\n}'
              ],
              choices: [
                { label: 'z-index: 30;', code: '.guard-btn {\n  position: relative;\n  z-index: 30;\n}', correct: true },
                { label: 'z-index: 5;', code: '.guard-btn {\n  position: relative;\n  z-index: 5;\n}', correct: false },
                { label: 'position: static; z-index: 30;', code: '.guard-btn {\n  position: static;\n  z-index: 30;\n}', correct: false },
                { label: 'z-index: 1;', code: '.guard-btn {\n  position: relative;\n  z-index: 1;\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const cCss = helpers.extractCss(vals['curse:css'] || '');
        const gCss = helpers.extractCss(vals['guardBtn:css'] || '');
        const pe = helpers.extractLastCssValue(cCss, 'pointer-events').toLowerCase();
        const cDisp = helpers.extractLastCssValue(cCss, 'display').toLowerCase();
        if (pe === 'none') {
          return { ok: true, method: 'pointer-none', msg: 'クリック透過！シールドを起動して完全防御＆反撃ヒット！' };
        }
        if (cDisp === 'none') {
          return { ok: true, method: 'curse-vanish', msg: '存在消去！呪いの膜を消してシールド起動！反撃ヒット！' };
        }
        const cPos = helpers.extractLastCssValue(cCss, 'position').toLowerCase() || 'relative';
        const gPos = helpers.extractLastCssValue(gCss, 'position').toLowerCase() || 'relative';
        const cZRaw = parseInt(helpers.extractLastCssValue(cCss, 'z-index'), 10);
        const gZRaw = parseInt(helpers.extractLastCssValue(gCss, 'z-index'), 10);
        const cZ = Number.isFinite(cZRaw) ? cZRaw : 12;
        const gZ = Number.isFinite(gZRaw) ? gZRaw : 5;
        if ((cPos === 'static' && gPos !== 'static') || (cPos !== 'static' && gPos !== 'static' && cZ < gZ)) {
          return { ok: true, method: 'layer-front', msg: 'レイヤー突破！シールドを手前に引き出して反撃ヒット！' };
        }
        const cOp = parseFloat(helpers.extractLastCssValue(cCss, 'opacity'));
        if (Number.isFinite(cOp) && cOp <= 0.1) {
          return { ok: false, msg: '膜が透明になっただけでクリックは遮られたまま！シールドを押せなかった！' };
        }
        return { ok: false, msg: '呪いの膜に阻まれてシールドを押せなかった！' };
      }
    },

    {
      id: 'boss-hc-counter',
      sceneKind: 'counter',
      isFinisher: true,
      name: 'トドメの反撃',
      warning: '⚠ 講師陣の出題：反撃のチャンス！トドメを刺せ！',
      defaultSelectedObjId: 'turretBtn',
      solutions: [
        {
          id: 'beam',
          title: '反撃ビームを起動',
          desc: '<button> の disabled 属性を外して反撃ビームを発射する。',
          codeHint: '<button>反撃ビーム</button>'
        },
        {
          id: 'swap',
          title: 'ボスを弱体化差し替え',
          desc: 'ボス画像を src="slime.png" や chick.png に変えて一撃撃破する。',
          codeHint: '<img src="slime.png">'
        },
        {
          id: 'vanish',
          title: 'ボスを display: none で消去',
          desc: 'ボス本体に display: none; を指定してこの世界から消し去る。',
          codeHint: '.boss { display: none; }'
        }
      ],
      hints: [
        '反撃ビームボタンを動かすか、ボス本体そのものを書き換えても決着がつくぞ。',
        'opacity: 0 ではボスは残ってしまう。display: none; か画像差し替えを使おう。',
        'button の disabled を削除 ／ boss の src="slime.png" ／ boss に display: none; の 3 通り！'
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
              initialCode: '<button disabled>反撃ビーム</button>',
              template: [
                '<button ',
                { id: 'attr', options: ['disabled', '（なし）', 'enabled', 'readonly'], initial: 'disabled' },
                '>反撃ビーム</button>'
              ],
              choices: [
                { label: 'disabled を削除', code: '<button>反撃ビーム</button>', correct: true },
                { label: 'enabled に変更', code: '<button enabled>反撃ビーム</button>', correct: false },
                { label: 'disabled="false"', code: '<button disabled="false">反撃ビーム</button>', correct: false },
                { label: 'readonly に変更', code: '<button readonly>反撃ビーム</button>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'boss-counter.css', readOnly: true, readOnlyCode: '.turret-btn {\n  cursor: pointer;\n}' }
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
                '<img ',
                { id: 'attr', options: ['src', 'href', 'alt'], initial: 'src' },
                '="',
                { id: 'val', options: ['dragon.png', 'slime.png', 'chick.png'], initial: 'dragon.png' },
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
              initialCode: '.boss {\n  display: flex;\n  opacity: 1;\n}',
              template: [
                '.boss {\n  display: ',
                { id: 'disp', options: ['flex', 'block', 'none'], initial: 'flex' },
                ';\n  opacity: ',
                { id: 'op', options: ['1', '0.5', '0'], initial: '1' },
                ';\n}'
              ],
              choices: [
                { label: 'display: none;', code: '.boss {\n  display: none;\n}', correct: true },
                { label: 'opacity: 0;', code: '.boss {\n  display: flex;\n  opacity: 0;\n}', correct: false },
                { label: 'display: block;', code: '.boss {\n  display: block;\n  opacity: 1;\n}', correct: false },
                { label: 'opacity: 0.5;', code: '.boss {\n  display: flex;\n  opacity: 0.5;\n}', correct: false }
              ]
            }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const btnTag = helpers.parseHtmlTag(vals['turretBtn:html'] || '');
        const bTag = helpers.parseHtmlTag(vals['boss:html'] || '');
        const bossImg = bTag.tag === 'img' ? bTag.attrs.src || '' : '';
        const bossCss = helpers.extractCss(vals['boss:css'] || '');

        if (helpers.extractLastCssValue(bossCss, 'display').toLowerCase() === 'none') {
          return { ok: true, method: 'vanish', msg: '存在消去！ボスをこの世界から完全に消し去った！' };
        }
        if (/(slime|chick)/i.test(bossImg)) {
          return {
            ok: true,
            method: 'swap',
            msg: '弱体化成功！ボスが' + (/slime/i.test(bossImg) ? 'よわよわスライム' : 'かわいいひよこ') + 'になって一撃撃破！'
          };
        }
        const btnAttrs = btnTag.attrs || {};
        const okBtn =
          btnTag.tag === 'button' &&
          !Object.prototype.hasOwnProperty.call(btnAttrs, 'disabled') &&
          !Object.prototype.hasOwnProperty.call(btnAttrs, 'enabled') &&
          !Object.prototype.hasOwnProperty.call(btnAttrs, 'readonly');
        if (okBtn) {
          return { ok: true, method: 'beam', msg: 'ロック解除！反撃ビーム直撃でボス撃破！' };
        }
        const opVal = parseFloat(helpers.extractLastCssValue(bossCss, 'opacity'));
        if (Number.isFinite(opVal) && opVal <= 0.1) {
          return { ok: false, msg: '透明になっただけで、ボスはまだそこに存在している！' };
        }
        return { ok: false, msg: '反撃できず、ボスの攻撃を受けてしまった！' };
      }
    }
  ];

  // ==================================================================
  // 2周目ボス：BOOTSTRAP TITAN（Bootstrap 5編・4フェーズプール・各3解法）
  // ==================================================================
  const BOOTSTRAP_BOSS_PHASES = [
    {
      id: 'boss-bs-hammer',
      sceneKind: 'hammer',
      isFinisher: false,
      name: 'BS巨大ハンマー',
      warning: '⚠ 講師陣の出題（BS5）：中央へ巨大ハンマーを振り下ろす！BS5で対処せよ！',
      defaultSelectedObjId: 'arena',
      solutions: [
        {
          id: 'dodge',
          title: 'justify-content-end で横回避',
          desc: '自機エリアに d-flex justify-content-end 等を付けてかわす。',
          codeHint: 'class="arena d-flex justify-content-end"'
        },
        {
          id: 'vanish',
          title: 'ハンマーに d-none で消去',
          desc: 'ハンマーに d-none を指定して存在ごと消す。',
          codeHint: 'class="hammer d-none"'
        },
        {
          id: 'collapse',
          title: 'ハンマーに collapse で封印',
          desc: 'ハンマーを collapse 状態にして無力化する。',
          codeHint: 'class="hammer collapse"'
        }
      ],
      hints: [
        'HTML の Bootstrap クラスだけで対処できる。',
        'opacity-0 では透明なだけで直撃する！',
        'arena に justify-content-end ／ hammer に d-none または collapse の 3 通り！'
      ],
      objects: [
        {
          id: 'arena',
          name: '自機・配置エリア',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'arena.html',
              initialCode: '<div class="arena d-flex justify-content-center">■自</div>',
              template: [
                '<div class="arena ',
                { id: 'd', options: ['d-flex', 'd-block'], initial: 'd-flex' },
                ' ',
                { id: 'j', options: ['justify-content-center', 'justify-content-end', 'justify-content-start'], initial: 'justify-content-center' },
                '">■自</div>'
              ],
              choices: [
                { label: 'd-flex justify-content-end', code: '<div class="arena d-flex justify-content-end">■自</div>', correct: true },
                { label: 'd-flex justify-content-center', code: '<div class="arena d-flex justify-content-center">■自</div>', correct: false },
                { label: 'd-block justify-content-end', code: '<div class="arena d-block justify-content-end">■自</div>', correct: false },
                { label: 'text-end', code: '<div class="arena text-end">■自</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap 5 Flex utilities */' }
          ]
        },
        {
          id: 'hammer',
          name: 'BS巨大ハンマー',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'hammer.html',
              initialCode: '<div class="hammer d-flex">槌</div>',
              template: [
                '<div class="hammer ',
                { id: 'c', options: ['d-flex', 'd-none', 'collapse', 'opacity-0'], initial: 'd-flex' },
                '">槌</div>'
              ],
              choices: [
                { label: 'class="hammer d-none"', code: '<div class="hammer d-none">槌</div>', correct: true },
                { label: 'class="hammer collapse"', code: '<div class="hammer collapse">槌</div>', correct: true },
                { label: 'class="hammer opacity-0"', code: '<div class="hammer opacity-0">槌</div>', correct: false },
                { label: 'class="hammer d-flex"', code: '<div class="hammer d-flex">槌</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'hammer.css', readOnly: true, readOnlyCode: '/* d-none / collapse */' }
          ]
        }
      ],
      evaluate: function (vals) {
        const aHtml = vals['arena:html'] || '';
        const hHtml = vals['hammer:html'] || '';
        if (hasCls(hHtml, 'd-none')) {
          return { ok: true, method: 'vanish', msg: 'd-none 消去！ハンマーが存在しないので無傷で反撃ヒット！' };
        }
        if (hasCls(hHtml, 'collapse') && !hasCls(hHtml, 'show')) {
          return { ok: true, method: 'collapse', msg: 'collapse 封印！ハンマーを折りたたんで反撃ヒット！' };
        }
        if (hasCls(aHtml, 'd-flex') && (hasCls(aHtml, 'justify-content-end') || hasCls(aHtml, 'justify-content-start'))) {
          return { ok: true, method: 'dodge', msg: 'Flex 回避成功！ハンマーをかわしてカウンターヒット！' };
        }
        if (hasCls(hHtml, 'opacity-0')) {
          return { ok: false, msg: 'opacity-0 では透明になっただけでハンマーが直撃した！' };
        }
        return { ok: false, msg: 'ハンマーが直撃した！BS5 クラスで回避・消去・封印しよう。' };
      }
    },

    {
      id: 'boss-bs-scythe',
      sceneKind: 'scythe',
      isFinisher: false,
      name: 'BS横薙ぎの大鎌',
      warning: '⚠ 講師陣の出題（BS5）：横薙ぎの大鎌が迫る！BS5で防げ！',
      defaultSelectedObjId: 'player',
      solutions: [
        {
          id: 'layer',
          title: 'z-n1 / z-3 で盾ガード',
          desc: '自機を z-n1（または盾を z-3）にして盾の裏へ隠れる。',
          codeHint: 'class="player position-relative z-n1"'
        },
        {
          id: 'vanish',
          title: '大鎌に d-none で消去',
          desc: '大鎌へ d-none を指定して消滅させる。',
          codeHint: 'class="scythe d-none"'
        },
        {
          id: 'collapse',
          title: '大鎌に collapse で封印',
          desc: '大鎌へ collapse を指定して折りたたむ。',
          codeHint: 'class="scythe collapse"'
        }
      ],
      hints: [
        '自機（z-2）と盾（z-1）の z-* クラス、または大鎌のクラスを編集しよう。',
        'position-static では z-index ユーティリティが効かないぞ。',
        '自機 z-n1（または盾 z-3）／ 大鎌 d-none ／ 大鎌 collapse の 3 通り！'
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
              initialCode: '<div class="player position-relative z-2">■自</div>',
              template: [
                '<div class="player ',
                { id: 'p', options: ['position-relative', 'position-static'], initial: 'position-relative' },
                ' ',
                { id: 'z', options: ['z-2', 'z-1', 'z-n1'], initial: 'z-2' },
                '">■自</div>'
              ],
              choices: [
                { label: 'position-relative z-n1', code: '<div class="player position-relative z-n1">■自</div>', correct: true },
                { label: 'position-static z-n1', code: '<div class="player position-static z-n1">■自</div>', correct: false },
                { label: 'position-relative z-2', code: '<div class="player position-relative z-2">■自</div>', correct: false },
                { label: 'position-relative z-3', code: '<div class="player position-relative z-3">■自</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* BS5 z-index utilities */' }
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
              initialCode: '<div class="shield position-relative z-1">■盾</div>',
              template: [
                '<div class="shield position-relative ',
                { id: 'z', options: ['z-1', 'z-0', 'z-3'], initial: 'z-1' },
                '">■盾</div>'
              ],
              choices: [
                { label: 'position-relative z-3', code: '<div class="shield position-relative z-3">■盾</div>', correct: true },
                { label: 'position-relative z-1', code: '<div class="shield position-relative z-1">■盾</div>', correct: false },
                { label: 'position-relative z-0', code: '<div class="shield position-relative z-0">■盾</div>', correct: false },
                { label: 'position-relative z-n1', code: '<div class="shield position-relative z-n1">■盾</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'shield.css', readOnly: true, readOnlyCode: '/* shield default z-1 */' }
          ]
        },
        {
          id: 'scythe',
          name: 'BS大鎌',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'scythe.html',
              initialCode: '<div class="scythe d-flex">鎌</div>',
              template: [
                '<div class="scythe ',
                { id: 'c', options: ['d-flex', 'd-none', 'collapse', 'opacity-0'], initial: 'd-flex' },
                '">鎌</div>'
              ],
              choices: [
                { label: 'class="scythe d-none"', code: '<div class="scythe d-none">鎌</div>', correct: true },
                { label: 'class="scythe collapse"', code: '<div class="scythe collapse">鎌</div>', correct: true },
                { label: 'class="scythe opacity-0"', code: '<div class="scythe opacity-0">鎌</div>', correct: false },
                { label: 'class="scythe d-flex"', code: '<div class="scythe d-flex">鎌</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'scythe.css', readOnly: true, readOnlyCode: '/* d-none / collapse */' }
          ]
        }
      ],
      evaluate: function (vals) {
        const pHtml = vals['player:html'] || '';
        const sHtml = vals['shield:html'] || '';
        const scHtml = vals['scythe:html'] || '';
        if (hasCls(scHtml, 'd-none')) {
          return { ok: true, method: 'vanish', msg: 'd-none 消去！大鎌を消し去ってカウンターヒット！' };
        }
        if (hasCls(scHtml, 'collapse') && !hasCls(scHtml, 'show')) {
          return { ok: true, method: 'collapse', msg: 'collapse 封印！大鎌を折りたたんで反撃ヒット！' };
        }
        const pStatic = hasCls(pHtml, 'position-static');
        const sStatic = hasCls(sHtml, 'position-static');
        const pRel = !pStatic && (hasCls(pHtml, 'position-relative') || hasCls(pHtml, 'position-absolute'));
        const sRel = !sStatic && (hasCls(sHtml, 'position-relative') || hasCls(sHtml, 'position-absolute'));
        const parseBsZ = function (html, fallback) {
          if (hasCls(html, 'z-n1')) return -1;
          if (hasCls(html, 'z-0')) return 0;
          if (hasCls(html, 'z-1')) return 1;
          if (hasCls(html, 'z-2')) return 2;
          if (hasCls(html, 'z-3')) return 3;
          return fallback;
        };
        const playerZ = parseBsZ(pHtml, 2);
        const shieldZ = parseBsZ(sHtml, 1);
        if (pRel && sRel && playerZ < shieldZ) {
          return { ok: true, method: 'layer', msg: 'レイヤー防御成功！盾の裏で完全ガードして反撃ヒット！' };
        }
        if (hasCls(scHtml, 'opacity-0')) {
          return { ok: false, msg: 'opacity-0 では透明になっただけで大鎌が直撃した！' };
        }
        return { ok: false, msg: '大鎌が直撃した！z-n1 / z-3 / d-none / collapse を試そう。' };
      }
    },

    {
      id: 'boss-bs-laser',
      sceneKind: 'laser',
      isFinisher: false,
      name: 'BS上段レーザー',
      warning: '⚠ 講師陣の出題（BS5）：上段へ破壊レーザー照射！BS5でかわすか封じろ！',
      defaultSelectedObjId: 'arena',
      solutions: [
        {
          id: 'align-duck',
          title: 'align-items-end で下段回避',
          desc: '自機エリアに d-flex align-items-end でしゃがみ回避する。',
          codeHint: 'class="arena d-flex align-items-end"'
        },
        {
          id: 'vanish',
          title: 'レーザーに d-none で消去',
          desc: 'レーザーに d-none を指定して消滅させる。',
          codeHint: 'class="laser d-none"'
        },
        {
          id: 'overflow',
          title: '砲口に overflow-hidden で封印',
          desc: '砲口コンテナへ overflow-hidden を付けてレーザーを封じる。',
          codeHint: 'class="cannon overflow-hidden"'
        }
      ],
      hints: [
        '上段レーザーの下へしゃがむか、レーザー・砲口に BS5 クラスを付けよう。',
        '下揃えは align-items-end、はみ出し封印は overflow-hidden だ。',
        'arena に align-items-end ／ laser に d-none ／ cannon に overflow-hidden の 3 通り！'
      ],
      objects: [
        {
          id: 'arena',
          name: '自機・配置エリア',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'arena.html',
              initialCode: '<div class="arena d-flex align-items-start">■自</div>',
              template: [
                '<div class="arena d-flex ',
                { id: 'al', options: ['align-items-start', 'align-items-center', 'align-items-end'], initial: 'align-items-start' },
                '">■自</div>'
              ],
              choices: [
                { label: 'd-flex align-items-end', code: '<div class="arena d-flex align-items-end">■自</div>', correct: true },
                { label: 'd-flex align-items-center', code: '<div class="arena d-flex align-items-center">■自</div>', correct: false },
                { label: 'd-flex align-items-start', code: '<div class="arena d-flex align-items-start">■自</div>', correct: false },
                { label: 'd-block', code: '<div class="arena d-block">■自</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap align-items */' }
          ]
        },
        {
          id: 'laser',
          name: 'BSレーザー砲口',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'laser.html',
              initialCode: '<div class="cannon overflow-visible">\n  <div class="laser d-flex">⚡</div>\n</div>',
              template: [
                '<div class="cannon ',
                { id: 'ov', options: ['overflow-visible', 'overflow-hidden', 'overflow-clip'], initial: 'overflow-visible' },
                '">\n  <div class="laser ',
                { id: 'd', options: ['d-flex', 'd-none', 'opacity-0'], initial: 'd-flex' },
                '">⚡</div>\n</div>'
              ],
              choices: [
                { label: 'laser に d-none', code: '<div class="cannon overflow-visible">\n  <div class="laser d-none">⚡</div>\n</div>', correct: true },
                { label: 'cannon に overflow-hidden', code: '<div class="cannon overflow-hidden">\n  <div class="laser d-flex">⚡</div>\n</div>', correct: true },
                { label: 'laser に opacity-0', code: '<div class="cannon overflow-visible">\n  <div class="laser opacity-0">⚡</div>\n</div>', correct: false },
                { label: '変更なし', code: '<div class="cannon overflow-visible">\n  <div class="laser d-flex">⚡</div>\n</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'laser.css', readOnly: true, readOnlyCode: '/* overflow-hidden / d-none */' }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const aHtml = vals['arena:html'] || '';
        const lHtml = helpers && helpers.stripHtmlComments ? helpers.stripHtmlComments(vals['laser:html'] || '') : vals['laser:html'] || '';
        if (/\boverflow-(?:hidden|clip)\b/i.test(lHtml)) {
          return { ok: true, method: 'overflow', msg: '砲口封印！overflow-hidden でレーザーを閉じ込めて反撃ヒット！' };
        }
        if (/\bd-none\b/i.test(lHtml)) {
          return { ok: true, method: 'vanish', msg: 'd-none 消去！レーザーを消し去って反撃ヒット！' };
        }
        if (hasCls(aHtml, 'd-flex') && hasCls(aHtml, 'align-items-end')) {
          return { ok: true, method: 'align-duck', msg: 'align-items-end でしゃがみ回避！反撃ヒット！' };
        }
        if (/\bopacity-0\b/i.test(lHtml)) {
          return { ok: false, msg: 'opacity-0 の見えないレーザーが直撃した！' };
        }
        return { ok: false, msg: '上段レーザーが直撃した！align-items-end・d-none・overflow-hidden を試そう。' };
      }
    },

    {
      id: 'boss-bs-counter',
      sceneKind: 'counter',
      isFinisher: true,
      name: 'BSトドメの反撃',
      warning: '⚠ 講師陣の出題（BS5）：決着の瞬間！Bootstrap クラスでトドメを刺せ！',
      defaultSelectedObjId: 'turretBtn',
      solutions: [
        {
          id: 'beam',
          title: 'BS5 反撃ボタンを起動',
          desc: 'ボタンの disabled クラスと属性を外して反撃ビームを撃つ。',
          codeHint: '<button class="btn btn-primary">反撃ビーム</button>'
        },
        {
          id: 'vanish',
          title: 'ボスに d-none で消去',
          desc: 'ボス本体に d-none を指定して完全消去する。',
          codeHint: 'class="boss d-none"'
        },
        {
          id: 'collapse',
          title: 'ボスに collapse で封印',
          desc: 'ボス本体を collapse で折りたたんで封印撃破する。',
          codeHint: 'class="boss collapse"'
        }
      ],
      hints: [
        '反撃ボタンを有効にするか、ボス本体に BS5 クラスを当てよう。',
        'ボタンの disabled クラスと disabled 属性の両方を外すのがポイント！',
        'ボタン disabled 解除 ／ ボスに d-none ／ ボスに collapse の 3 通りで勝利！'
      ],
      objects: [
        {
          id: 'turretBtn',
          name: 'BS反撃ボタン',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'boss-counter.html',
              initialCode: '<button class="btn btn-primary disabled" disabled>反撃ビーム</button>',
              template: [
                '<button class="btn btn-primary ',
                { id: 'dcls', options: ['disabled', '（なし）'], initial: 'disabled' },
                '" ',
                { id: 'dattr', options: ['disabled', '（なし）'], initial: 'disabled' },
                '>反撃ビーム</button>'
              ],
              choices: [
                { label: 'disabled クラス＆属性を削除', code: '<button class="btn btn-primary">反撃ビーム</button>', correct: true },
                { label: 'class に disabled 残存', code: '<button class="btn btn-primary disabled">反撃ビーム</button>', correct: false },
                { label: '属性に disabled 残存', code: '<button class="btn btn-primary" disabled>反撃ビーム</button>', correct: false },
                { label: 'opacity-0', code: '<button class="btn btn-primary opacity-0" disabled>反撃ビーム</button>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'bootstrap.css', readOnly: true, readOnlyCode: '/* Bootstrap button */' }
          ]
        },
        {
          id: 'boss',
          name: 'BOOTSTRAP TITAN',
          tabs: [
            {
              key: 'html',
              label: 'HTML',
              fileLabel: 'boss.html',
              initialCode: '<div class="boss d-flex">TITAN</div>',
              template: [
                '<div class="boss ',
                { id: 'b', options: ['d-flex', 'd-none', 'collapse', 'opacity-0'], initial: 'd-flex' },
                '">TITAN</div>'
              ],
              choices: [
                { label: 'class="boss d-none"', code: '<div class="boss d-none">TITAN</div>', correct: true },
                { label: 'class="boss collapse"', code: '<div class="boss collapse">TITAN</div>', correct: true },
                { label: 'class="boss opacity-0"', code: '<div class="boss opacity-0">TITAN</div>', correct: false },
                { label: 'class="boss d-flex"', code: '<div class="boss d-flex">TITAN</div>', correct: false }
              ]
            },
            { key: 'css', label: 'CSS', fileLabel: 'boss.css', readOnly: true, readOnlyCode: '/* d-none / collapse */' }
          ]
        }
      ],
      evaluate: function (vals, helpers) {
        const btnHtml = vals['turretBtn:html'] || '';
        const bossHtml = vals['boss:html'] || '';
        if (hasCls(bossHtml, 'd-none')) {
          return { ok: true, method: 'vanish', msg: 'd-none 消去！BOOTSTRAP TITAN を完全に消し去った！' };
        }
        if (hasCls(bossHtml, 'collapse') && !hasCls(bossHtml, 'show')) {
          return { ok: true, method: 'collapse', msg: 'collapse 封印！BOOTSTRAP TITAN を折りたたんで撃破！' };
        }
        const btnTag = helpers.parseHtmlTag(btnHtml);
        const attrs = btnTag.attrs || {};
        if (
          btnTag.tag === 'button' &&
          !Object.prototype.hasOwnProperty.call(attrs, 'disabled') &&
          !hasCls(btnHtml, 'disabled') &&
          hasCls(btnHtml, 'btn')
        ) {
          return { ok: true, method: 'beam', msg: 'ロック解除！反撃ビーム直撃で BOOTSTRAP TITAN 撃破！' };
        }
        if (hasCls(bossHtml, 'opacity-0')) {
          return { ok: false, msg: 'opacity-0 では透明なだけでボスはまだ残っている！' };
        }
        return { ok: false, msg: '反撃できず、TITAN の攻撃を受けてしまった！' };
      }
    }
  ];

  Data.BOSS_PHASES_BY_COURSE = {
    htmlcss: HTML_CSS_BOSS_PHASES,
    bootstrap: BOOTSTRAP_BOSS_PHASES
  };
  // 後方互換エイリアス
  Data.BOSS_PHASES = HTML_CSS_BOSS_PHASES;
})(window);
