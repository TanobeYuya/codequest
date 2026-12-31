/**
 * CodeQuest（仮） v0.21
 * 全16階層（15パズル＋16F最終ボス5フェーズ＝計20問）＆チャプター別ステージ選択対応
 * セキュリティ強化（CSP準拠・CSS許可リストサニタイザ・localStorage検証強化・CodeQL 0件化）
 * 各関数には初学者向けの解説コメント（何のために・どう動くか）を記載している。
 * （1F 岩→鍵 / 2F 空白橋→文字サイズ / 3F passage.html閉じタグ忘れ / 4F 壊れた信号機 / 5F ボス）
 * パズル反映回数制限（Normal/Hard は「反映する」3回まで／超過HP-1、Easy は即時反映＆無限）
 */
(function (global) {
  const CodeQuest = global.CodeQuest;
  const Assets = CodeQuest.Assets;
  const Score = CodeQuest.Score;
  const Inspector = CodeQuest.Inspector;
  const Data = CodeQuest.Data || {};

  const FLOORS = Data.FLOORS || [];
  const BOSS_PHASES = Data.BOSS_PHASES || [];

  // 全16階層コースを data/puzzles.js + data/puzzles-extra.js から動的生成し、最後にボス戦を置く
  const COURSE = FLOORS.map(function (_floor, idx) {
    return { type: 'puzzle', floorIndex: idx };
  }).concat([{ type: 'boss' }]);
  const TOTAL_FLOORS = COURSE.length;
  const PUZZLE_FREE_APPLIES = 3;

  const MAX_HP = 3;
  const BOSS_TIME_BY_DIFF = {
    easy: 35,
    normal: 25,
    hard: 20
  };
  const DIFF_LABELS = {
    easy: 'Easy',
    normal: 'Normal',
    hard: 'Hard'
  };

  // 仮想ステージ論理サイズ
  const STAGE_W = 400;
  const STAGE_H = 220;
  const PLAYER_W = 34;
  const PLAYER_H = 34;
  const PLAYER_SPEED = 135;

  // ------------------------------------------------------------------
  // 共通ユーティリティ（シャッフル・自由コード解析）
  // ------------------------------------------------------------------
  function shuffleArray(list) {
    const arr = Array.prototype.slice.call(list || []);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * 【セキュリティ対策】CSSコメント（/* ... *\/）を変化がなくなるまで繰り返し除去する。
   * ※ JSDoc 内の `*\/` は、このコメント自体が途中で閉じられたと誤認されるのを防ぐエスケープ。
   * なぜループが必要か？
   *   1回だけの .replace() だと、`//*x*\/`＋`*a*\/` のような細工文字列で
   *   1パス目に `/*a*\/` が再構成されて残る恐れがある（CodeQL: incomplete-multi-character-sanitization）。
   *   そのため do...while で「前後の文字列が完全に同じになる」まで繰り返す。
   */
  function stripCssComments(code) {
    let current = String(code || '');
    let previous;
    do {
      previous = current;
      current = current.replace(/\/\*[\s\S]*?\*\//g, '');
    } while (current !== previous);
    return current;
  }

  /**
   * 【セキュリティ対策】HTMLコメント（<!-- ... -->）を変化がなくなるまで繰り返し除去する。
   * 例: `<<!--x-->!--y-->` を1回置換すると外側の `<!--y-->` が新しく組み上がって残るため、
   * 置換結果が安定するまで do...while で再置換する（2パス目で `''` になる）。
   * ※ 単独の不完全な `<!--` / `-->` / `<!-->` は残り得るが、描画は textContent のみのため無害。
   */
  function stripHtmlComments(code) {
    let current = String(code || '');
    let previous;
    do {
      previous = current;
      current = current.replace(/<!--[\s\S]*?-->/g, '');
    } while (current !== previous);
    return current;
  }

  /**
   * 【セキュリティ対策】HTMLタグ（<...>）を変化がなくなるまで繰り返し除去し、
   * 最後に残った孤立した `<` `>` も取り除いて純粋なテキストだけにする。
   */
  function stripHtmlTags(code) {
    let current = String(code || '');
    let previous;
    do {
      previous = current;
      current = current.replace(/<[^>]*>/g, '');
    } while (current !== previous);
    return current.replace(/[<>]/g, '');
  }

  /**
   * CSSテキストから最初の `{ ... }` ブロックの中身（宣言リスト）を取り出す。
   * ブロックが無い場合はそのまま返す（Hardモードで宣言だけ書いた場合にも対応）。
   */
  function extractCssDeclarations(code) {
    const noComments = stripCssComments(code);
    const braceMatch = noComments.match(/\{([^}]*)\}/);
    return (braceMatch ? braceMatch[1] : noComments).trim();
  }

  /**
   * 複数セレクタを含むCSS（例: `.lamp-red { ... } .lamp-blue { ... }`）から、
   * 指定セレクタ（例: `.lamp-red`）に一致する全ブロックの宣言を順番に結合して返す。
   * 複数ブロックある場合に後勝ちで反映させるための仕組み。
   */
  function extractCssForSelector(code, selector) {
    const noComments = stripCssComments(code);
    const target = String(selector || '').trim().toLowerCase();
    const blockRe = /([^{}]+)\{([^}]*)\}/g;
    const chunks = [];
    let m;
    while ((m = blockRe.exec(noComments)) !== null) {
      const selectors = m[1].split(',').map(function (s) {
        return s.trim().toLowerCase();
      });
      if (selectors.indexOf(target) >= 0 && m[2].trim()) {
        chunks.push(m[2].trim());
      }
    }
    return chunks.join(';');
  }

  /**
   * 【セキュリティ対策：許可リスト（Allowlist）】
   * プレイヤーがCSS自由入力（Hardモード）やコードの貼付（NormalモードのCtrl+V等）で指定できる
   * 安全なCSSプロパティの一覧。ここに無いプロパティは無視される。
   * Object.freeze() で実行中の誤変更を防ぐ。
   */
  const SAFE_CSS_PROPS = Object.freeze({
    display: true,
    opacity: true,
    visibility: true,
    color: true,
    background: true,
    'background-color': true,
    'font-size': true,
    'font-weight': true,
    'line-height': true,
    'text-align': true,
    border: true,
    'border-width': true,
    'border-style': true,
    'border-color': true,
    'border-radius': true,
    outline: true,
    'outline-color': true,
    'outline-style': true,
    'outline-width': true,
    padding: true,
    'padding-top': true,
    'padding-right': true,
    'padding-bottom': true,
    'padding-left': true,
    margin: true,
    'margin-top': true,
    'margin-right': true,
    'margin-bottom': true,
    'margin-left': true,
    width: true,
    height: true,
    'min-width': true,
    'max-width': true,
    'min-height': true,
    'max-height': true,
    transform: true,
    'transform-origin': true,
    'justify-content': true,
    'align-items': true,
    'align-content': true,
    'flex-direction': true,
    'flex-wrap': true,
    gap: true,
    order: true,
    'z-index': true,
    position: true,
    top: true,
    right: true,
    bottom: true,
    left: true,
    'box-shadow': true,
    'text-shadow': true,
    cursor: true,
    overflow: true,
    'white-space': true,
    'word-break': true,
    'pointer-events': true,
    'box-sizing': true
  });

  /**
   * 【セキュリティ対策：危険なCSS値の拒否リスト】
   * - `\`            : CSSエスケープ（例: \75 rl()）による検査すり抜け対策
   * - `url(` 等      : 外部サーバーへの画像読込を悪用した情報送信（Exfiltration）対策
   * - `expression(`  : 古いブラウザ向けのスクリプト実行構文対策
   * - `@import` 等   : 外部CSS読込や疑似プロトコル実行対策
   */
  const UNSAFE_CSS_VALUE_RE = /\\|url\s*\(|image-set\s*\(|cross-fade\s*\(|element\s*\(|expression\s*\(|src\s*\(|paint\s*\(|@import|javascript:|vbscript:/i;

  /**
   * 【セキュリティ対策】ユーザー入力CSSを検証しながら1プロパティずつ安全に適用する。
   * 生の `el.style.cssText += ...` を使わず、`setProperty()` と許可リストを通すことで、
   * 外部通信（url()）や画面乗っ取り（position: fixed）を防ぐ。
   */
  function applySafeCssDeclarations(el, declStr) {
    if (!el || !declStr) return;
    const clean = stripCssComments(declStr);
    const parts = clean.split(';');
    for (let i = 0; i < parts.length; i++) {
      const item = parts[i].trim();
      if (!item) continue;
      const colonIdx = item.indexOf(':');
      if (colonIdx <= 0) continue;
      const prop = item.slice(0, colonIdx).trim().toLowerCase();
      // 許可リストに含まれないプロパティは適用しない（hasOwnPropertyでprototype衝突も回避）
      if (!Object.prototype.hasOwnProperty.call(SAFE_CSS_PROPS, prop)) continue;
      // 末尾の !important は取り除き、ゲーム側の制御を破壊されないようにする
      const val = item
        .slice(colonIdx + 1)
        .replace(/\s*!important\s*$/i, '')
        .trim();
      // セミコロン抜け（改行／空白越しに次の宣言 prop: が混入）は無効として弾く
      if (!val || /[\r\n]\s*[a-z-]+\s*:|\s+[a-z][a-z-]+\s*:/i.test(val) || UNSAFE_CSS_VALUE_RE.test(val)) continue;
      // position: fixed / sticky はステージ外へ飛び出して画面を覆えるため拒否する
      if (prop === 'position' && !/^(static|relative|absolute)$/i.test(val)) continue;
      el.style.setProperty(prop, val);
    }
  }

  /**
   * CSS宣言文字列の中から、指定プロパティの「最後（後勝ち）の値」を取得する。
   * セミコロン抜け（改行越しに次の宣言が混入）は実描画と同様に無効扱いとする。
   */
  function extractLastCssValue(declStr, propName) {
    const clean = stripCssComments(declStr);
    const target = String(propName || '').trim().toLowerCase();
    if (!target) return '';
    const parts = clean.split(';');
    let last = '';
    for (let i = 0; i < parts.length; i++) {
      const item = parts[i].trim();
      if (!item) continue;
      const ci = item.indexOf(':');
      if (ci <= 0) continue;
      const prop = item.slice(0, ci).trim().toLowerCase();
      if (prop !== target) continue;
      const val = item
        .slice(ci + 1)
        .replace(/\s*!important\s*$/i, '')
        .trim();
      if (!val || /[\r\n]\s*[a-z-]+\s*:|\s+[a-z][a-z-]+\s*:/i.test(val) || UNSAFE_CSS_VALUE_RE.test(val)) continue;
      last = val;
    }
    return last;
  }

  /** HTML文字列の <img> タグから src 属性の値を取り出す（CodeQL対策でループ除去を使用） */
  function extractImgSrc(code) {
    const noComments = stripHtmlComments(code);
    const m = noComments.match(/<img\b[^>]*\bsrc\s*=\s*["']?([^"'\s>]+)["']?/i);
    return m ? m[1].trim() : '';
  }

  /** HTML文字列からタグとコメントを除いた中身テキストを安全に取り出す */
  function extractInnerText(code, fallback) {
    const noComments = stripHtmlComments(code).trim();
    const m = noComments.match(/>([^<]*)</);
    if (m && m[1].trim()) return m[1].trim();
    const stripped = stripHtmlTags(noComments).trim();
    return stripped || fallback;
  }

  function isCssColorRed(el) {
    if (!el) return false;
    const rgb = global.getComputedStyle(el).backgroundColor.match(/\d+/g);
    if (!rgb || rgb.length < 3) return false;
    return Number(rgb[0]) >= 180 && Number(rgb[1]) <= 100 && Number(rgb[2]) <= 100;
  }

  function isCssColorGray(el) {
    if (!el) return false;
    const rgb = global.getComputedStyle(el).backgroundColor.match(/\d+/g);
    if (!rgb || rgb.length < 3) return false;
    const r = Number(rgb[0]);
    const g = Number(rgb[1]);
    const b = Number(rgb[2]);
    return Math.max(r, g, b) - Math.min(r, g, b) <= 25 && r >= 0 && r <= 205;
  }

  function isCssColorBlue(el) {
    if (!el) return false;
    const rgb = global.getComputedStyle(el).backgroundColor.match(/\d+/g);
    if (!rgb || rgb.length < 3) return false;
    return Number(rgb[2]) >= 160 && Number(rgb[0]) <= 110;
  }

  function isCssColorYellow(el) {
    if (!el) return false;
    const rgb = global.getComputedStyle(el).backgroundColor.match(/\d+/g);
    if (!rgb || rgb.length < 3) return false;
    return Number(rgb[0]) >= 190 && Number(rgb[1]) >= 160 && Number(rgb[2]) <= 100;
  }

  function isValidBridgeShape(text) {
    const trimmed = String(text || '').replace(/\s+/g, '');
    if (!trimmed) return false;
    // 連続する長音符・ハイフン・罫線横棒など「橋の形状」の文字のみ許可
    return /^[ー\-－―─━=＝_＿]+$/.test(trimmed);
  }

  /**
   * プレイヤー入力HTMLの先頭タグ名・属性・内部テキストを解析する。
   * attrs に Object.create(null) を使うのは、`__proto__` や `constructor` など
   * Object.prototype 由来のプロパティ名と衝突するのを防ぐため（Prototype Pollution対策）。
   */
  function parseHtmlTag(code) {
    const cleaned = stripHtmlComments(code).trim();
    const tagMatch = cleaned.match(/<([a-zA-Z0-9-]+)([^>]*?)(\/?)>/);
    const result = {
      tag: '',
      attrs: Object.create(null),
      innerText: ''
    };
    if (!tagMatch) {
      result.innerText = cleaned;
      return result;
    }
    result.tag = tagMatch[1].toLowerCase();
    const attrStr = tagMatch[2] || '';
    const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let am;
    while ((am = attrRe.exec(attrStr)) !== null) {
      const name = am[1].toLowerCase();
      const val = am[2] !== undefined ? am[2] : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : '';
      result.attrs[name] = val;
    }
    result.innerText = extractInnerText(cleaned, '');
    return result;
  }

  function renderImageHtmlState(el, htmlCode, opts) {
    const parsed = parseHtmlTag(htmlCode);
    if (!el) return parsed;

    el.style.cssText = '';

    if (parsed.tag !== 'img') {
      el.dataset.htmlKind = 'non-img';
      el.dataset.asset = 'non-img';
      el.classList.add('is-non-img-tag');
      el.classList.remove('is-broken-img');
      el.innerHTML = '';
      const tagLabel = document.createElement('span');
      tagLabel.className = 'non-img-tag-label';
      tagLabel.textContent = '<' + (parsed.tag || '?') + '>';
      const subLabel = document.createElement('span');
      subLabel.className = 'non-img-sub';
      subLabel.textContent = '画像なし';
      el.appendChild(tagLabel);
      el.appendChild(subLabel);
    } else if (!parsed.attrs.src) {
      el.dataset.htmlKind = 'broken-img';
      el.classList.remove('is-non-img-tag');
      el.classList.add('is-broken-img');
      Assets.updateElement(el, 'brokenImg');
    } else {
      const mappedKey = opts && typeof opts.mapSrc === 'function' ? opts.mapSrc(parsed.attrs.src.toLowerCase()) : opts.defaultKey;
      const key = mappedKey || 'brokenImg';
      el.dataset.htmlKind = key === 'brokenImg' ? 'broken-img' : 'img';
      el.classList.remove('is-non-img-tag');
      el.classList.toggle('is-broken-img', key === 'brokenImg');
      if (el.dataset.asset !== key || el.children.length === 0) {
        Assets.updateElement(el, key);
      } else {
        const def = Assets.DEFINITIONS[key];
        if (def && !def.imgUrl) {
          el.style.color = def.color;
          el.style.backgroundColor = def.bg;
          el.style.borderColor = def.border;
        }
      }
    }

    if (opts && opts.cssDeclarations) {
      applySafeCssDeclarations(el, opts.cssDeclarations);
    }
    return parsed;
  }

  function hasHtmlClass(attrStr, className) {
    const m = String(attrStr || '').match(/(?:^|\s)class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
    if (!m) return false;
    const raw = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3] || '';
    return raw.split(/\s+/).indexOf(className) >= 0;
  }

  /**
   * 6F用：HTML全体が `<!-- ... -->` でコメントアウトされているか判定する。
   */
  function isHtmlCommentedOut(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed) return false;
    return /^<!--[\s\S]*-->$/.test(trimmed) && stripHtmlComments(trimmed).trim() === '';
  }

  /**
   * 13F用：CSS詳細度（id数, class数, tag数）と出現順（後勝ち）を考慮して
   * 対象要素に最終的に適用されるプロパティ値を解決するヘルパー。
   */
  function resolveSpecificityCss(rawCss, meta) {
    const clean = stripCssComments(rawCss);
    const blockRe = /([^{}]+)\{([^}]*)\}/g;
    const winners = Object.create(null);
    let order = 0;
    let m;

    function calcMatchScore(sel) {
      const s = String(sel || '').trim().toLowerCase();
      if (!s) return null;
      // 擬似クラス・属性セレクタ・結合子を含む未対応セレクタは誤マッチ防止のため弾く
      if (/[:[\]\s>+~]/.test(s)) return null;
      const idMatches = s.match(/#([a-z0-9_-]+)/g) || [];
      const clsMatches = s.match(/\.([a-z0-9_-]+)/g) || [];
      const tagMatch = s.match(/^[a-z][a-z0-9-]*/);
      for (let i = 0; i < idMatches.length; i++) {
        if (idMatches[i].slice(1) !== String(meta.id || '').toLowerCase()) return null;
      }
      for (let j = 0; j < clsMatches.length; j++) {
        if ((meta.classes || []).indexOf(clsMatches[j].slice(1)) < 0) return null;
      }
      if (tagMatch && tagMatch[0] !== String(meta.tag || '').toLowerCase()) return null;
      if (idMatches.length === 0 && clsMatches.length === 0 && !tagMatch) return null;
      return idMatches.length * 10000 + clsMatches.length * 100 + (tagMatch ? 1 : 0);
    }

    while ((m = blockRe.exec(clean)) !== null) {
      const selectors = m[1].split(',');
      const decls = m[2].split(';');
      selectors.forEach(function (sel) {
        const score = calcMatchScore(sel);
        if (score === null) return;
        decls.forEach(function (d) {
          const ci = d.indexOf(':');
          if (ci <= 0) return;
          const prop = d.slice(0, ci).trim().toLowerCase();
          const val = d.slice(ci + 1).replace(/\s*!important\s*$/i, '').trim();
          // セミコロン抜けや危険なCSS値（url() 等）は無視する
          if (!val || /\n\s*[a-z-]+\s*:/i.test(val) || UNSAFE_CSS_VALUE_RE.test(val)) return;
          order += 1;
          const prev = winners[prop];
          if (!prev || score > prev.score || (score === prev.score && order > prev.order)) {
            winners[prop] = { score: score, order: order, val: val };
          }
        });
      });
    }

    const out = Object.create(null);
    Object.keys(winners).forEach(function (k) {
      out[k] = winners[k].val;
    });
    return out;
  }

  /** 色文字列（red / green / #16a34a 等）を簡易的に緑系か判定する */
  function isGreenColorValue(val) {
    const v = String(val || '').trim().toLowerCase();
    if (!v) return false;
    if (/^(green|lime|emerald|seagreen|forestgreen|mediumseagreen)$/.test(v)) return true;
    const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      const h = hex[1].length === 3
        ? hex[1][0] + hex[1][0] + hex[1][1] + hex[1][1] + hex[1][2] + hex[1][2]
        : hex[1];
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      return g >= 100 && g > r + 25 && g > b + 20;
    }
    const rgb = v.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
    if (rgb) {
      const r = Number(rgb[1]);
      const g = Number(rgb[2]);
      const b = Number(rgb[3]);
      return g >= 100 && g > r + 25 && g > b + 20;
    }
    return false;
  }

  /** 11F用：transform: rotate(...) の角度が垂直かつ極端に縮小されていないか判定する */
  function isVerticalRotation(cssDecl) {
    const tf = extractLastCssValue(cssDecl, 'transform');
    const scRe = /scale(?:3d|X|Y|Z)?\(\s*([^)]*)\)/gi;
    let sc;
    while ((sc = scRe.exec(tf)) !== null) {
      const args = sc[1].split(',');
      for (let i = 0; i < args.length; i++) {
        const n = Math.abs(parseFloat(args[i]));
        if (Number.isFinite(n) && n < 0.4) return false;
      }
    }
    const m = tf.match(/rotate\(\s*(-?[0-9.]+)deg\s*\)/i);
    if (!m) return false;
    const deg = parseFloat(m[1]);
    if (!Number.isFinite(deg)) return false;
    const norm = ((deg % 180) + 180) % 180;
    return norm >= 80 && norm <= 100;
  }

  /** 15F用：CSS末尾セミコロン抜けを壊れたまま判定する厳格宣言パーサ */
  function hasValidBgGreen(cssDecl) {
    const val = extractLastCssValue(cssDecl, 'background-color');
    return isGreenColorValue(val);
  }

  function isButtonUnlocked(htmlCode) {
    const parsed = parseHtmlTag(htmlCode);
    if (parsed.tag !== 'button') return false;
    const attrs = parsed.attrs || Object.create(null);
    return (
      !Object.prototype.hasOwnProperty.call(attrs, 'disabled') &&
      !Object.prototype.hasOwnProperty.call(attrs, 'enabled') &&
      !Object.prototype.hasOwnProperty.call(attrs, 'readonly')
    );
  }

  function parsePxValue(val, fallback) {
    const m = String(val || '').match(/^(-?[0-9.]+)px$/i);
    if (!m) return fallback;
    const n = parseFloat(m[1]);
    return Number.isFinite(n) ? n : fallback;
  }

  /**
   * 3F（passage.html）のHTMLを先頭から走査し、
   * `.wall` と `.gate` の開始タグ・閉じタグが正しく対応しているか判定する。
   * - wallClosed: `.gate` より前に `.wall` が同じタグ名で閉じられているか
   * - gateClosed: `.gate` 自身も正しく閉じられているか
   */
  function evaluateUnclosedWallHtml(htmlCode) {
    const cleaned = stripHtmlComments(htmlCode);
    const tokenRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*?)(\/?)>/g;
    let wallFound = false;
    let wallTag = 'div';
    let depth = 0;
    let lastInvalid = '';
    let gateFound = false;
    let gateTag = 'div';
    let gateDepth = 0;
    let gateClosed = false;
    let wallClosed = false;
    let extraMismatch = false;
    let m;

    while ((m = tokenRe.exec(cleaned)) !== null) {
      const isClose = m[1] === '/';
      const tag = m[2].toLowerCase();
      const attrStr = m[3] || '';
      const isSelfClose = m[4] === '/';
      const isWallStart = !isClose && hasHtmlClass(attrStr, 'wall');
      const isGateStart = !isClose && hasHtmlClass(attrStr, 'gate');

      if (!wallFound) {
        if (isWallStart) {
          wallFound = true;
          wallTag = tag;
          depth = 1;
          if (isSelfClose) lastInvalid = 'self-close';
        }
        continue;
      }

      if (!gateFound) {
        if (isGateStart) {
          gateFound = true;
          gateTag = tag;
          gateDepth = 1;
          wallClosed = depth === 0 && !extraMismatch;
          if (isSelfClose) lastInvalid = 'self-close';
          continue;
        }

        if (isSelfClose) {
          if (tag === wallTag) lastInvalid = 'self-close';
          continue;
        }

        if (isClose) {
          if (depth === 0) {
            extraMismatch = true;
            lastInvalid = 'tag-mismatch';
          } else if (tag === wallTag) {
            depth -= 1;
          } else {
            lastInvalid = 'tag-mismatch';
          }
        } else if (tag === wallTag) {
          depth += 1;
          lastInvalid = 'slash-missing';
        }
        continue;
      }

      if (isSelfClose) {
        if (tag === gateTag) lastInvalid = 'self-close';
        continue;
      }

      if (isClose) {
        if (gateDepth === 0) {
          extraMismatch = true;
          gateClosed = false;
          lastInvalid = 'tag-mismatch';
        } else if (tag === gateTag) {
          gateDepth -= 1;
          if (gateDepth === 0 && !extraMismatch) gateClosed = true;
        } else {
          extraMismatch = true;
          gateClosed = false;
          lastInvalid = 'tag-mismatch';
        }
      } else if (tag === gateTag) {
        gateDepth += 1;
        gateClosed = false;
        lastInvalid = 'slash-missing';
      }
    }

    if (!wallFound) {
      return { closed: false, wallClosed: false, gateClosed: false, gateMissing: true, reason: 'missing', wallTag: wallTag };
    }
    if (!gateFound) {
      const wc = depth === 0 && !extraMismatch;
      return { closed: false, wallClosed: wc, gateClosed: false, gateMissing: true, reason: 'gate-missing', wallTag: wallTag };
    }
    const fullyClosed = wallClosed && gateClosed;
    return {
      closed: fullyClosed,
      wallClosed: wallClosed,
      gateClosed: gateClosed,
      gateMissing: false,
      reason: fullyClosed ? 'ok' : lastInvalid || 'missing',
      wallTag: wallTag
    };
  }

  const CodeHelpers = {
    extractCss: extractCssDeclarations,
    extractImgSrc: extractImgSrc,
    extractInnerText: extractInnerText,
    parseHtmlTag: parseHtmlTag,
    evaluateUnclosedWallHtml: evaluateUnclosedWallHtml
  };
  CodeQuest.CodeHelpers = CodeHelpers;

  // ------------------------------------------------------------------
  // ゲーム全体ステート
  // ------------------------------------------------------------------
  const state = {
    difficulty: 'normal',
    floorIndex: 0,
    hp: MAX_HP,
    bossHp: BOSS_PHASES.length,
    bossPhaseIndex: 0,
    challengeClearedCount: 0,
    mistakeCount: 0,
    floorsCleared: 0,
    isPracticeJump: false,
    startTimeMs: 0,
    totalTimerId: null,
    bossTimerId: null,
    bossTimeLeft: 25,
    bossTimerMax: 25,
    bossLastTickMs: 0,
    currentScreen: 'screen-title',
    isRunning: false,
    lastResult: null,
    scoreSaved: false,
    timeouts: []
  };

  const puzzle = {
    floorData: null,
    px: 0,
    py: 0,
    hasKey: false,
    doorOpen: false,
    bridgeLowered: false,
    glassOpened: false,
    selectedObjId: null,
    selectedTabKey: 'html',
    usedAssist: false,
    hintsRevealed: 0,
    values: {},
    appliedValues: {},
    applyLeft: PUZZLE_FREE_APPLIES,
    hasPendingChanges: false,
    slotValues: {},
    shuffledOptions: {},
    shuffledChoices: {},
    cars: [0, 100, 200, 300],
    carEls: [],
    carSpeed: 230,
    lockedMessageCooldown: 0,
    signBubbleTimer: null,
    keys: { up: false, down: false, left: false, right: false },
    rafId: null,
    lastFrameMs: 0,
    objEls: {},
    playerEl: null,
    goalEl: null
  };

  const bossState = {
    selectedObjId: null,
    selectedTabKey: 'html',
    usedAssist: false,
    hintsRevealed: 0,
    values: {},
    slotValues: {},
    shuffledOptions: {},
    shuffledChoices: {},
    objEls: {}
  };

  let puzzleInspector = null;
  let bossInspector = null;

  function isPuzzleObjDisplayNone(objId) {
    const css = extractCssDeclarations(puzzle.appliedValues[objId + ':css'] || '');
    return /display\s*:\s*none/i.test(css);
  }

  function isPuzzleObjTransparent(objId) {
    const css = extractCssDeclarations(puzzle.appliedValues[objId + ':css'] || '');
    const m = css.match(/opacity\s*:\s*([0-9.]+)/i);
    return !!(m && parseFloat(m[1]) <= 0.1);
  }

  function hasPuzzlePendingDiff() {
    const keys = {};
    Object.keys(puzzle.values).forEach(function (k) {
      keys[k] = true;
    });
    Object.keys(puzzle.appliedValues).forEach(function (k) {
      keys[k] = true;
    });
    return Object.keys(keys).some(function (k) {
      return puzzle.values[k] !== puzzle.appliedValues[k];
    });
  }

  function updatePuzzleApplyBadge() {
    const el = $('puzzle-apply-status');
    if (!el) return;
    if (state.difficulty === 'easy') {
      el.className = 'puzzle-apply-chip hidden';
      el.textContent = '';
    } else if (puzzle.applyLeft <= 0) {
      el.textContent = '反映 0（次HP-1）';
      el.className = 'puzzle-apply-chip is-danger';
    } else {
      el.textContent = '反映 ' + puzzle.applyLeft + '/' + PUZZLE_FREE_APPLIES;
      el.className = 'puzzle-apply-chip' + (puzzle.hasPendingChanges ? ' is-pending' : '');
    }
  }

  function applyPuzzleChanges() {
    if (state.isRunning || !puzzle.floorData) return;
    if (state.difficulty === 'easy') {
      puzzle.appliedValues = Object.assign({}, puzzle.values);
      puzzle.hasPendingChanges = false;
      syncPuzzleVisuals();
      return;
    }

    if (!hasPuzzlePendingDiff()) {
      setFeedback($('stage-feedback'), '変更がありません。', 'info');
      return;
    }

    let penaltyTriggered = false;
    if (puzzle.applyLeft > 0) {
      puzzle.applyLeft -= 1;
    } else {
      penaltyTriggered = true;
      state.hp = Math.max(0, state.hp - 1);
      state.mistakeCount += 1;
      updateHud();
      puzzle.applyLeft = PUZZLE_FREE_APPLIES - 1;
    }

    puzzle.appliedValues = Object.assign({}, puzzle.values);
    puzzle.hasPendingChanges = false;
    const isDead = penaltyTriggered && state.hp <= 0;
    if (isDead) state.isRunning = true;

    syncPuzzleVisuals();
    updatePuzzleApplyBadge();
    renderPuzzleInspector();

    if (isDead) {
      setFeedback($('stage-feedback'), 'HP が 0 になった…', 'fail');
      schedule(function () {
        finishGame(false);
      }, 950);
      return;
    }

    if (penaltyTriggered) {
      setFeedback(
        $('stage-feedback'),
        'HP -1（残りHP ' + state.hp + '）反映しました（残り ' + puzzle.applyLeft + '）',
        'fail'
      );
    } else if (puzzle.applyLeft === 0) {
      setFeedback($('stage-feedback'), '反映しました（次は HP-1 / 回数+2）', 'info');
    } else {
      setFeedback($('stage-feedback'), '反映しました（残り ' + puzzle.applyLeft + '）', 'success');
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function showRuntimeAlert(msg) {
    const box = $('runtime-alert');
    const txt = $('runtime-alert-msg');
    if (txt && msg) txt.textContent = msg;
    if (box) box.classList.remove('hidden');
    if (global.console && typeof global.console.error === 'function') {
      global.console.error('[CodeQuest]', msg);
    }
  }

  function on(id, event, handler) {
    const el = $(id);
    if (!el) {
      showRuntimeAlert(
        '画面要素が見つかりませんでした（#' +
          id +
          '）。HTML と JS のキャッシュがズレている可能性があります。'
      );
      return false;
    }
    el.addEventListener(event, handler);
    return true;
  }

  function safeCall(label, fn) {
    try {
      return fn();
    } catch (err) {
      if (global.console && typeof global.console.error === 'function') {
        global.console.error('[CodeQuest]', label, err);
      }
      showRuntimeAlert('処理中にエラーが発生しました。再読み込みをお試しください。');
      return undefined;
    }
  }

  function schedule(fn, delay) {
    const id = global.setTimeout(function () {
      state.timeouts = state.timeouts.filter(function (t) {
        return t !== id;
      });
      fn();
    }, delay);
    state.timeouts.push(id);
    return id;
  }

  function clearScheduled() {
    state.timeouts.forEach(function (id) {
      global.clearTimeout(id);
    });
    state.timeouts = [];
  }

  function stopBossTimer() {
    if (state.bossTimerId !== null) {
      global.clearInterval(state.bossTimerId);
      state.bossTimerId = null;
    }
  }

  function stopTotalTimer() {
    if (state.totalTimerId !== null) {
      global.clearInterval(state.totalTimerId);
      state.totalTimerId = null;
    }
  }

  function stopPuzzleLoop() {
    if (puzzle.rafId !== null) {
      global.cancelAnimationFrame(puzzle.rafId);
      puzzle.rafId = null;
    }
    if (puzzle.signBubbleTimer !== null) {
      global.clearTimeout(puzzle.signBubbleTimer);
      puzzle.signBubbleTimer = null;
    }
    puzzle.keys.up = false;
    puzzle.keys.down = false;
    puzzle.keys.left = false;
    puzzle.keys.right = false;
    document.querySelectorAll('.dpad-btn.is-pressed').forEach(function (el) {
      el.classList.remove('is-pressed');
    });
  }

  function showSignPopup(signWrap, signDef, text, tagName) {
    if (!signWrap) return;
    signWrap.classList.remove('anim-sign-bump');
    void signWrap.offsetWidth;
    signWrap.classList.add('anim-sign-bump');

    const stageInner = signWrap.parentElement;
    if (!stageInner) return;

    let bubble = stageInner.querySelector('.sign-popup-bubble');
    if (!bubble) {
      bubble = document.createElement('div');
      bubble.className = 'sign-popup-bubble';
      stageInner.appendChild(bubble);
    }
    bubble.classList.toggle('is-tag-h1', tagName === 'h1');
    bubble.classList.toggle('is-tag-span', tagName === 'span');
    bubble.textContent = text;

    const sx = signDef ? signDef.x : 0;
    const sy = signDef ? signDef.y : 0;
    const sh = signDef ? signDef.h : 38;

    // 縦位置：上半分なら看板の下、下半分なら看板の上に出してステージ内に収める
    const topPx = sy < STAGE_H * 0.5 ? Math.min(STAGE_H - 44, sy + sh + 6) : Math.max(6, sy - 42);
    bubble.style.top = (topPx / STAGE_H) * 100 + '%';
    bubble.style.bottom = 'auto';

    // 横位置：左右端の看板では内側へ寄せてはみ出し防止
    if (sx < STAGE_W * 0.35) {
      bubble.style.left = '8px';
      bubble.style.right = 'auto';
      bubble.style.transform = 'none';
    } else if (sx > STAGE_W * 0.65) {
      bubble.style.right = '8px';
      bubble.style.left = 'auto';
      bubble.style.transform = 'none';
    } else {
      bubble.style.left = '50%';
      bubble.style.right = 'auto';
      bubble.style.transform = 'translateX(-50%)';
    }

    if (puzzle.signBubbleTimer !== null) {
      global.clearTimeout(puzzle.signBubbleTimer);
    }
    puzzle.signBubbleTimer = global.setTimeout(function () {
      const b = stageInner.querySelector('.sign-popup-bubble');
      if (b) b.remove();
      puzzle.signBubbleTimer = null;
    }, 2800);
  }

  function getElapsedSec() {
    if (!state.startTimeMs) return 0;
    return Math.max(0, Math.floor((Date.now() - state.startTimeMs) / 1000));
  }

  function updateHud() {
    const floorNum = Math.min(state.floorIndex + 1, TOTAL_FLOORS);
    $('hud-floor').textContent = floorNum + 'F / ' + TOTAL_FLOORS + 'F';
    $('hud-diff').textContent = DIFF_LABELS[state.difficulty] || 'Normal';

    let hpDots = '';
    for (let i = 0; i < MAX_HP; i++) {
      hpDots += i < state.hp ? '●' : '○';
    }
    $('hud-hp').textContent = 'HP ' + hpDots;
    $('hud-time').textContent = Score.formatTime(getElapsedSec());

    const buffsEl = $('hud-buffs');
    if (buffsEl) buffsEl.innerHTML = '';
  }

  function showScreen(screenId) {
    if (screenId !== 'screen-stage') stopPuzzleLoop();
    if (screenId !== 'screen-boss') stopBossTimer();

    state.currentScreen = screenId;
    const screens = [
      'screen-title',
      'screen-stage-select',
      'screen-stage',
      'screen-boss',
      'screen-result',
      'screen-ranking-only'
    ];
    screens.forEach(function (id) {
      const el = $(id);
      if (el) el.classList.toggle('hidden', id !== screenId);
    });

    const showHeader =
      screenId !== 'screen-title' &&
      screenId !== 'screen-ranking-only' &&
      screenId !== 'screen-result';
    $('game-header').classList.toggle('hidden', !showHeader);
    global.scrollTo(0, 0);
  }

  function setFeedback(el, msg, type) {
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'stage-feedback' + (type ? ' is-' + type : '');
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // ------------------------------------------------------------------
  // タブデータ初期化（readOnly タブ対応）
  // ------------------------------------------------------------------
  function initTabData(targetStore, objId, tab) {
    const key = objId + ':' + tab.key;
    if (tab.readOnly) {
      targetStore.values[key] = tab.readOnlyCode || tab.initialCode || '';
      return;
    }
    targetStore.values[key] = tab.initialCode || '';
    targetStore.slotValues[key] = {};
    targetStore.shuffledOptions[key] = {};
    if (Array.isArray(tab.template)) {
      tab.template.forEach(function (part) {
        if (part && typeof part === 'object' && part.id) {
          targetStore.slotValues[key][part.id] = part.initial;
          targetStore.shuffledOptions[key][part.id] = shuffleArray(part.options);
        }
      });
      targetStore.values[key] = Inspector.buildCodeFromTemplate(tab, targetStore.slotValues[key]);
    }
    targetStore.shuffledChoices[key] = shuffleArray(tab.choices || []);
  }

  // ------------------------------------------------------------------
  // ゲーム開始・進行
  // ------------------------------------------------------------------
  function startNewGame() {
    startFromFloorIndex(0);
  }

  function startFromFloorIndex(startIdx) {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();

    state.floorIndex = Math.max(0, Math.min(COURSE.length - 1, startIdx || 0));
    state.hp = MAX_HP;
    state.bossHp = BOSS_PHASES.length;
    state.bossPhaseIndex = 0;
    state.challengeClearedCount = 0;
    state.mistakeCount = 0;
    state.isPracticeJump = state.floorIndex > 0;
    state.floorsCleared = 0;
    state.startTimeMs = Date.now();
    state.isRunning = false;
    state.lastResult = null;
    state.scoreSaved = false;

    state.totalTimerId = global.setInterval(updateHud, 1000);
    updateHud();
    openCurrentFloor();
  }

  /**
   * ステージ選択画面（チャプター別一覧・クリア進捗マーク付き）を構築する。
   */
  function openStageSelectScreen() {
    const container = $('stage-select-list');
    if (!container) return;
    container.innerHTML = '';

    const clearedIds = Score.ProgressRepository ? Score.ProgressRepository.getClearedIds() : [];
    const groups = [];
    const groupMap = Object.create(null);

    FLOORS.forEach(function (floorData, idx) {
      const ch = floorData.chapter || 'Chapter 1: HTML & CSS の基礎';
      if (!groupMap[ch]) {
        groupMap[ch] = { name: ch, items: [] };
        groups.push(groupMap[ch]);
      }
      groupMap[ch].items.push({ floorData: floorData, idx: idx });
    });

    groups.forEach(function (group) {
      const sec = document.createElement('div');
      sec.className = 'stage-select-chapter';

      const heading = document.createElement('h3');
      heading.className = 'stage-select-heading';
      heading.textContent = group.name;
      sec.appendChild(heading);

      const grid = document.createElement('div');
      grid.className = 'stage-select-grid';

      group.items.forEach(function (entry) {
        const fd = entry.floorData;
        const isCleared = clearedIds.indexOf(fd.id) >= 0;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'stage-card' + (isCleared ? ' is-cleared' : '');

        const top = document.createElement('div');
        top.className = 'stage-card-top';
        const num = document.createElement('span');
        num.className = 'stage-card-floor';
        num.textContent = (entry.idx + 1) + 'F';
        top.appendChild(num);
        if (isCleared) {
          const badge = document.createElement('span');
          badge.className = 'stage-cleared-badge';
          badge.textContent = 'CLEAR';
          top.appendChild(badge);
        }

        const title = document.createElement('div');
        title.className = 'stage-card-title';
        title.textContent = fd.title;

        const sub = document.createElement('div');
        sub.className = 'stage-card-kicker';
        sub.textContent = fd.kicker || '';

        card.appendChild(top);
        card.appendChild(title);
        card.appendChild(sub);
        card.addEventListener('click', function () {
          safeCall('ステージ開始', function () {
            startFromFloorIndex(entry.idx);
          });
        });
        grid.appendChild(card);
      });

      sec.appendChild(grid);
      container.appendChild(sec);
    });

    // 最終ボスカード
    const bossSec = document.createElement('div');
    bossSec.className = 'stage-select-chapter';
    const bossHeading = document.createElement('h3');
    bossHeading.className = 'stage-select-heading';
    bossHeading.textContent = 'FINAL: 総合ボス戦（全5フェーズ）';
    bossSec.appendChild(bossHeading);

    const bossCleared = clearedIds.indexOf('final-boss') >= 0;
    const bossCard = document.createElement('button');
    bossCard.type = 'button';
    bossCard.className = 'stage-card stage-card-boss' + (bossCleared ? ' is-cleared' : '');
    const bTop = document.createElement('div');
    bTop.className = 'stage-card-top';
    const bNum = document.createElement('span');
    bNum.className = 'stage-card-floor';
    bNum.textContent = TOTAL_FLOORS + 'F BOSS';
    bTop.appendChild(bNum);
    if (bossCleared) {
      const bb = document.createElement('span');
      bb.className = 'stage-cleared-badge';
      bb.textContent = 'CLEAR';
      bTop.appendChild(bb);
    }
    const bTitle = document.createElement('div');
    bTitle.className = 'stage-card-title';
    bTitle.textContent = 'BUG DRAGON 決戦（全5フェーズ）';
    const bSub = document.createElement('div');
    bSub.className = 'stage-card-kicker';
    bSub.textContent = 'ハンマー / 大鎌 / レーザー / 呪膜 / 反撃ビーム';
    bossCard.appendChild(bTop);
    bossCard.appendChild(bTitle);
    bossCard.appendChild(bSub);
    bossCard.addEventListener('click', function () {
      safeCall('ボス戦開始', function () {
        startFromFloorIndex(COURSE.length - 1);
      });
    });
    bossSec.appendChild(bossCard);
    container.appendChild(bossSec);

    showScreen('screen-stage-select');
  }

  function returnToTitle() {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();
    state.isRunning = false;
    const bossVp = $('boss-viewport');
    if (bossVp) bossVp.classList.remove('anim-shake');
    showScreen('screen-title');
  }

  function openCurrentFloor() {
    clearScheduled();
    stopBossTimer();
    stopPuzzleLoop();
    state.isRunning = false;

    if (state.hp <= 0) {
      finishGame(false);
      return;
    }

    const step = COURSE[state.floorIndex];
    if (!step) {
      finishGame(true);
      return;
    }

    updateHud();

    if (step.type === 'puzzle') {
      const floorData = FLOORS[step.floorIndex];
      if (!floorData) {
        finishGame(true);
        return;
      }
      safeCall('パズル画面遷移', function () {
        startPuzzleStage(floorData, { keepApplies: false });
      });
    } else if (step.type === 'boss') {
      safeCall('ボス戦開始', startBossBattle);
    }
  }

  function advanceFloor() {
    state.floorsCleared += 1;
    state.floorIndex += 1;
    openCurrentFloor();
  }

  // ------------------------------------------------------------------
  // 探索＆オブジェクト選択パズル（Normal/Hard は「反映する」3回制限）
  // ------------------------------------------------------------------
  function startPuzzleStage(floorData, opts) {
    stopPuzzleLoop();
    clearScheduled();

    const keepApplies = !!(opts && opts.keepApplies);
    state.isRunning = false;
    puzzle.floorData = floorData;
    puzzle.px = floorData.puzzle.startPos.x;
    puzzle.py = floorData.puzzle.startPos.y;
    puzzle.hasKey = false;
    puzzle.doorOpen = false;
    puzzle.bridgeLowered = false;
    puzzle.glassOpened = false;
    puzzle.cars = [0, 100, 200, 300];
    puzzle.carEls = [];
    puzzle.lockedMessageCooldown = 0;
    puzzle.selectedTabKey = 'html';
    puzzle.usedAssist = false;
    puzzle.hintsRevealed = 0;
    puzzle.values = {};
    puzzle.appliedValues = {};
    puzzle.hasPendingChanges = false;
    if (!keepApplies) {
      puzzle.applyLeft = PUZZLE_FREE_APPLIES;
    }
    puzzle.slotValues = {};
    puzzle.shuffledOptions = {};
    puzzle.shuffledChoices = {};

    floorData.puzzle.objects.forEach(function (obj) {
      if (Array.isArray(obj.tabs)) {
        obj.tabs.forEach(function (tab) {
          initTabData(puzzle, obj.id, tab);
        });
      }
    });
    puzzle.appliedValues = Object.assign({}, puzzle.values);

    const modeBadge = $('stage-mode-badge');
    if (modeBadge) {
      modeBadge.textContent = 'パズル';
      modeBadge.className = 'mode-badge';
    }
    const missionEl = $('stage-mission');
    if (missionEl) missionEl.textContent = floorData.puzzle.mission;
    const keyStatusEl = $('puzzle-key-status');
    if (keyStatusEl) keyStatusEl.textContent = floorData.id === 'f1-img-src' ? '状態：鍵なし' : '';
    updatePuzzleApplyBadge();

    setFeedback(
      $('stage-feedback'),
      keepApplies
        ? '初期配置に戻しました。'
        : state.difficulty === 'easy'
          ? 'オブジェクトを選んで変更しよう。'
          : '編集して「反映」で適用（3回まで）',
      'info'
    );

    // 先に画面を切り替えて currentScreen を確定させてからループ起動
    showScreen('screen-stage');
    buildPuzzleStageDOM(floorData);
    const defaultId = floorData.puzzle.defaultSelectedObjId || floorData.puzzle.objects[0].id;
    selectPuzzleObject(defaultId, false);

    puzzle.lastFrameMs = performance.now();
    puzzle.rafId = global.requestAnimationFrame(puzzleTick);
  }

  function findPuzzleObject(objId) {
    if (!puzzle.floorData) return null;
    return (
      puzzle.floorData.puzzle.objects.find(function (o) {
        return o.id === objId;
      }) || null
    );
  }

  function buildPuzzleStageDOM(floorData) {
    const vp = $('stage-viewport');
    vp.innerHTML = '';

    const inner = document.createElement('div');
    inner.className = 'puzzle-stage-inner';

    const stageId = floorData.id;

    // フロア背景（2Fは谷 left:34% width:24% に完全整合）
    if (stageId === 'f2-font-size') {
      const grassL = document.createElement('div');
      grassL.className = 'puzzle-bg-grass';
      grassL.style.left = '0%';
      grassL.style.width = '34%';
      const grassR = document.createElement('div');
      grassR.className = 'puzzle-bg-grass';
      grassR.style.left = '58%';
      grassR.style.width = '42%';
      const pathL = document.createElement('div');
      pathL.className = 'puzzle-bg-path';
      pathL.style.left = '0%';
      pathL.style.width = '34%';
      const pathR = document.createElement('div');
      pathR.className = 'puzzle-bg-path';
      pathR.style.left = '58%';
      pathR.style.width = '42%';
      const valleyBg = document.createElement('div');
      valleyBg.className = 'puzzle-bg-valley';
      valleyBg.id = 'puzzle-valley-bg';
      valleyBg.textContent = '深い谷';
      inner.appendChild(grassL);
      inner.appendChild(valleyBg);
      inner.appendChild(grassR);
      inner.appendChild(pathL);
      inner.appendChild(pathR);
    } else if (stageId === 'f3-unclosed-tag') {
      const topCap = document.createElement('div');
      topCap.className = 'puzzle-wall-cap puzzle-wall-cap-top';
      const bottomCap = document.createElement('div');
      bottomCap.className = 'puzzle-wall-cap puzzle-wall-cap-bottom';
      const voidPit = document.createElement('div');
      voidPit.className = 'puzzle-wall-void hidden';
      voidPit.id = 'puzzle-wall-void';
      voidPit.textContent = '通路ごと消滅！';
      inner.appendChild(topCap);
      inner.appendChild(bottomCap);
      inner.appendChild(voidPit);
    } else if (stageId === 'f4-signal-color') {
      const road = document.createElement('div');
      road.className = 'puzzle-bg-road';
      const cw = document.createElement('div');
      cw.className = 'puzzle-bg-crosswalk';
      inner.appendChild(road);
      inner.appendChild(cw);
    } else if (stageId === 'f5-disabled-bridge') {
      const river = document.createElement('div');
      river.className = 'puzzle-bg-valley puzzle-f5-river';
      river.id = 'puzzle-f5-river';
      river.textContent = '川';
      const deck = document.createElement('div');
      deck.className = 'puzzle-f5-deck';
      deck.id = 'puzzle-f5-deck';
      deck.textContent = '跳ね橋';
      inner.appendChild(river);
      inner.appendChild(deck);
    } else if (stageId === 'f10-nowrap-bridge' || stageId === 'f14-border-box-floor') {
      const gL = document.createElement('div');
      gL.className = 'puzzle-bg-grass';
      gL.style.left = '0%';
      gL.style.width = stageId === 'f10-nowrap-bridge' ? '28%' : '23%';
      const gR = document.createElement('div');
      gR.className = 'puzzle-bg-grass';
      gR.style.left = stageId === 'f10-nowrap-bridge' ? '74%' : '79%';
      gR.style.width = stageId === 'f10-nowrap-bridge' ? '26%' : '21%';
      const vBg = document.createElement('div');
      vBg.className = 'puzzle-bg-valley';
      vBg.id = 'puzzle-valley-bg';
      vBg.style.left = stageId === 'f10-nowrap-bridge' ? '28%' : '23%';
      vBg.style.width = stageId === 'f10-nowrap-bridge' ? '46%' : '56%';
      vBg.textContent = '深い谷';
      inner.appendChild(gL);
      inner.appendChild(vBg);
      inner.appendChild(gR);
    } else if (stageId === 'f11-rotate-ladder') {
      const cliff = document.createElement('div');
      cliff.className = 'puzzle-f11-cliff';
      cliff.textContent = '高い崖';
      inner.appendChild(cliff);
    } else if (stageId === 'f12-pointer-glass') {
      const doorGate = document.createElement('div');
      doorGate.className = 'puzzle-f12-gate';
      doorGate.id = 'puzzle-f12-gate';
      doorGate.textContent = '閉門';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'puzzle-f12-open-btn';
      openBtn.id = 'puzzle-f12-open-btn';
      openBtn.textContent = '開門ボタン';
      openBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (state.isRunning) return;
        puzzle.glassOpened = true;
        syncPuzzleVisuals();
        setFeedback($('stage-feedback'), '開門ボタンが押されて扉が開いた！', 'success');
      });
      inner.appendChild(doorGate);
      inner.appendChild(openBtn);
    } else if (stageId === 'f13-specificity-lock' || stageId === 'f15-combo-debug') {
      const bar = document.createElement('div');
      bar.className = 'puzzle-lock-wall';
      bar.id = 'puzzle-lock-wall';
      bar.textContent = '封鎖中';
      inner.appendChild(bar);
    }

    const g = floorData.puzzle.goalRect;
    const goalEl = document.createElement('div');
    goalEl.className = 'puzzle-goal-sprite';
    goalEl.style.left = (g.x / STAGE_W) * 100 + '%';
    goalEl.style.top = (g.y / STAGE_H) * 100 + '%';
    goalEl.style.width = (g.w / STAGE_W) * 100 + '%';
    goalEl.style.height = (g.h / STAGE_H) * 100 + '%';
    goalEl.appendChild(Assets.createElement('goal'));
    if (stageId === 'f1-img-src') goalEl.style.opacity = '0.35';
    inner.appendChild(goalEl);
    puzzle.goalEl = goalEl;

    puzzle.objEls = {};
    puzzle.carEls = [];
    floorData.puzzle.objects.forEach(function (obj) {
      if (obj.isRealPlayer) return;

      if (stageId === 'f4-signal-color' && obj.id === 'car') {
        puzzle.cars.forEach(function (startX, idx) {
          const wrap = document.createElement('div');
          wrap.className = 'puzzle-selectable puzzle-car-item';
          wrap.dataset.objId = 'car';
          wrap.title = obj.name + '（クリックで選択）';
          wrap.style.left = (startX / STAGE_W) * 100 + '%';
          wrap.style.top = (obj.y / STAGE_H) * 100 + '%';
          wrap.style.width = (obj.w / STAGE_W) * 100 + '%';
          wrap.style.height = (obj.h / STAGE_H) * 100 + '%';
          wrap.appendChild(Assets.createElement(obj.assetKey));
          wrap.addEventListener('click', function (e) {
            e.stopPropagation();
            selectPuzzleObject('car', false);
          });
          inner.appendChild(wrap);
          puzzle.carEls.push(wrap);
          if (idx === 0) puzzle.objEls.car = wrap;
        });
        return;
      }

      const wrap = document.createElement('div');
      wrap.className = 'puzzle-selectable';
      wrap.dataset.objId = obj.id;
      wrap.title = obj.name + '（クリックで選択）';
      wrap.style.left = (obj.x / STAGE_W) * 100 + '%';
      wrap.style.top = (obj.y / STAGE_H) * 100 + '%';
      wrap.style.width = (obj.w / STAGE_W) * 100 + '%';
      wrap.style.height = (obj.h / STAGE_H) * 100 + '%';

      if (obj.id === 'bridge') {
        const bWrap = document.createElement('div');
        bWrap.className = 'puzzle-bridge-render';
        const bChar = document.createElement('span');
        bChar.className = 'puzzle-bridge-char';
        bChar.id = 'puzzle-bridge-char';
        const bGlyph = document.createElement('span');
        bGlyph.className = 'puzzle-bridge-glyph';
        bGlyph.id = 'puzzle-bridge-glyph';
        bGlyph.textContent = '';
        bChar.appendChild(bGlyph);
        bWrap.appendChild(bChar);
        wrap.appendChild(bWrap);
      } else if (obj.id === 'passage' && stageId === 'f3-unclosed-tag') {
        wrap.classList.add('puzzle-passage-wrap');
        const wallBox = document.createElement('div');
        wallBox.className = 'puzzle-wall-box is-swallowing';
        wallBox.id = 'puzzle-wall-box';
        const codeTag = document.createElement('span');
        codeTag.className = 'wall-code-tag';
        codeTag.id = 'puzzle-wall-tag';
        codeTag.textContent = '<div class="wall">';
        const note = document.createElement('span');
        note.className = 'wall-swallow-note';
        note.id = 'puzzle-wall-note';
        note.textContent = '赤い壁';
        wallBox.appendChild(codeTag);
        wallBox.appendChild(note);

        const gateBox = document.createElement('div');
        gateBox.className = 'puzzle-gate-box is-swallowed';
        gateBox.id = 'puzzle-gate-box';
        const gateTag = document.createElement('span');
        gateTag.className = 'gate-code-tag';
        gateTag.textContent = '<div class="gate">';
        const gateLabel = document.createElement('span');
        gateLabel.className = 'gate-status-label';
        gateLabel.id = 'puzzle-gate-label';
        gateLabel.textContent = '通行不可';
        gateBox.appendChild(gateTag);
        gateBox.appendChild(gateLabel);

        wrap.appendChild(wallBox);
        wrap.appendChild(gateBox);
      } else if (obj.id === 'switchBtn' && stageId === 'f5-disabled-bridge') {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'puzzle-f5-switch';
        sw.id = 'puzzle-f5-switch';
        sw.textContent = '橋を下ろす';
        sw.addEventListener('click', function (e) {
          e.stopPropagation();
          if (state.isRunning) return;
          selectPuzzleObject('switchBtn', false);
          if (isButtonUnlocked(puzzle.appliedValues['switchBtn:html'] || '')) {
            puzzle.bridgeLowered = true;
            syncPuzzleVisuals();
            setFeedback($('stage-feedback'), 'スイッチ起動！跳ね橋が下りた！', 'success');
          } else {
            setFeedback($('stage-feedback'), 'スイッチはロックされていて押せない。', 'fail');
          }
        });
        wrap.appendChild(sw);
      } else if (obj.id === 'barrier' && stageId === 'f6-visibility-barrier') {
        const barBox = document.createElement('div');
        barBox.className = 'puzzle-f6-barrier';
        barBox.id = 'puzzle-f6-barrier';
        barBox.textContent = 'レーザー壁';
        wrap.appendChild(barBox);
      } else if (obj.id === 'terminal' && stageId === 'f7-password-vault') {
        const termBox = document.createElement('div');
        termBox.className = 'puzzle-f7-terminal';
        termBox.id = 'puzzle-f7-terminal';
        const lbl = document.createElement('span');
        lbl.className = 'puzzle-f7-term-lbl';
        lbl.textContent = '暗証番号';
        const val = document.createElement('span');
        val.className = 'puzzle-f7-term-val';
        val.id = 'puzzle-f7-term-val';
        val.textContent = '••••';
        termBox.appendChild(lbl);
        termBox.appendChild(val);
        wrap.appendChild(termBox);
      } else if (obj.id === 'vault' && stageId === 'f7-password-vault') {
        const vBox = document.createElement('div');
        vBox.className = 'puzzle-f7-vault';
        vBox.id = 'puzzle-f7-vault';
        vBox.textContent = '施錠中';
        wrap.appendChild(vBox);
      } else if (obj.id === 'spikeRow' && stageId === 'f8-flex-gap') {
        const row = document.createElement('div');
        row.className = 'puzzle-f8-spikerow';
        row.id = 'puzzle-f8-spikerow';
        const sp1 = document.createElement('div');
        sp1.className = 'puzzle-f8-spike';
        sp1.textContent = '▲トゲ▲';
        const sp2 = document.createElement('div');
        sp2.className = 'puzzle-f8-spike';
        sp2.textContent = '▲トゲ▲';
        row.appendChild(sp1);
        row.appendChild(sp2);
        wrap.appendChild(row);
      } else if (obj.id === 'tank' && stageId === 'f9-overflow-flood') {
        const tank = document.createElement('div');
        tank.className = 'puzzle-f9-tank';
        tank.id = 'puzzle-f9-tank';
        const tLbl = document.createElement('span');
        tLbl.textContent = '水槽 (.tank)';
        const flood = document.createElement('div');
        flood.className = 'puzzle-f9-flood';
        flood.id = 'puzzle-f9-flood';
        flood.textContent = '≈ 溢れた水 ≈';
        tank.appendChild(tLbl);
        tank.appendChild(flood);
        wrap.appendChild(tank);
      } else if (obj.id === 'wrapBridge' && stageId === 'f10-nowrap-bridge') {
        const wb = document.createElement('div');
        wb.className = 'puzzle-f10-wrapbridge';
        wb.id = 'puzzle-f10-wrapbridge';
        wb.textContent = 'ーー ーー ーー ーー';
        wrap.appendChild(wb);
      } else if (obj.id === 'ladder' && stageId === 'f11-rotate-ladder') {
        const ld = document.createElement('div');
        ld.className = 'puzzle-f11-ladder';
        ld.id = 'puzzle-f11-ladder';
        ld.textContent = '≡ ハシゴ ≡';
        wrap.appendChild(ld);
      } else if (obj.id === 'glassCover' && stageId === 'f12-pointer-glass') {
        wrap.classList.add('puzzle-f12-glass-wrap');
        const gl = document.createElement('div');
        gl.className = 'puzzle-f12-glass';
        gl.id = 'puzzle-f12-glass';
        gl.textContent = '透明な膜';
        wrap.appendChild(gl);
      } else if (obj.id === 'lockDevice' && stageId === 'f13-specificity-lock') {
        const lk = document.createElement('div');
        lk.className = 'puzzle-f13-lock';
        lk.id = 'puzzle-f13-lock';
        lk.textContent = 'LOCK';
        wrap.appendChild(lk);
      } else if (obj.id === 'colFloor' && stageId === 'f14-border-box-floor') {
        const cf = document.createElement('div');
        cf.className = 'puzzle-f14-row';
        cf.id = 'puzzle-f14-row';
        const c1 = document.createElement('div');
        c1.className = 'puzzle-f14-col';
        c1.textContent = '足場A';
        const c2 = document.createElement('div');
        c2.className = 'puzzle-f14-col';
        c2.textContent = '足場B';
        cf.appendChild(c1);
        cf.appendChild(c2);
        wrap.appendChild(cf);
      } else if (obj.id === 'comboPanel' && stageId === 'f15-combo-debug') {
        const stack = document.createElement('div');
        stack.className = 'puzzle-f15-stack';
        const cover = document.createElement('div');
        cover.className = 'puzzle-f15-cover';
        cover.textContent = '遮蔽物';
        const panel = document.createElement('div');
        panel.className = 'puzzle-f15-panel';
        panel.id = 'puzzle-f15-panel';
        panel.textContent = '起動盤';
        stack.appendChild(cover);
        stack.appendChild(panel);
        wrap.appendChild(stack);
      } else if (obj.id === 'signal') {
        const sWrap = document.createElement('div');
        sWrap.className = 'puzzle-signal-wrap is-tricolor';

        const lamps = [
          { id: 'signal-lamp-red', text: '赤', bg: 'gray' },
          { id: 'signal-lamp-yellow', text: '黄', bg: 'gray' },
          { id: 'signal-lamp-blue', text: '青', bg: 'blue' }
        ];
        lamps.forEach(function (info) {
          const lamp = document.createElement('div');
          lamp.className = 'signal-lamp';
          lamp.id = info.id;
          lamp.textContent = info.text;
          lamp.style.backgroundColor = info.bg;
          sWrap.appendChild(lamp);
        });
        wrap.appendChild(sWrap);
      } else {
        wrap.appendChild(Assets.createElement(obj.assetKey));
      }

      wrap.addEventListener('click', function (e) {
        e.stopPropagation();
        selectPuzzleObject(obj.id, false);
      });

      inner.appendChild(wrap);
      puzzle.objEls[obj.id] = wrap;
    });

    const playerWrap = document.createElement('div');
    playerWrap.className = 'puzzle-player-sprite';
    playerWrap.appendChild(Assets.createElement('player'));
    if (findPuzzleObject('player')) {
      playerWrap.title = '自機（クリックでCSS編集）';
      playerWrap.addEventListener('click', function (e) {
        e.stopPropagation();
        selectPuzzleObject('player', false);
      });
      puzzle.objEls.player = playerWrap;
    }
    inner.appendChild(playerWrap);
    puzzle.playerEl = playerWrap;

    vp.appendChild(inner);
    syncPuzzleVisuals();
  }

  function selectPuzzleObject(objId, keepTabIfExists) {
    const obj = findPuzzleObject(objId);
    if (!obj) return;

    puzzle.selectedObjId = obj.id;
    const sortedTabs = Inspector.getSortedTabs(obj);
    if (
      !keepTabIfExists ||
      !sortedTabs.some(function (t) {
        return t.key === puzzle.selectedTabKey;
      })
    ) {
      puzzle.selectedTabKey = sortedTabs[0] ? sortedTabs[0].key : 'html';
    }

    Object.keys(puzzle.objEls).forEach(function (id) {
      const el = puzzle.objEls[id];
      el.classList.toggle('is-selected-obj', id === obj.id);
    });

    renderPuzzleInspector();
  }

  function renderPuzzleInspector() {
    if (!puzzle.floorData || !puzzleInspector) return;
    const isEasy = state.difficulty === 'easy';
    puzzleInspector.render({
      objects: puzzle.floorData.puzzle.objects,
      selectedObjId: puzzle.selectedObjId,
      selectedTabKey: puzzle.selectedTabKey,
      difficulty: state.difficulty,
      store: puzzle,
      hints: puzzle.floorData.puzzle.hints || [],
      hintsRevealed: puzzle.hintsRevealed,
      isRunning: state.isRunning,
      runVisible: !isEasy,
      runLabel: puzzle.applyLeft > 0 ? '反映（' + puzzle.applyLeft + '）' : '反映（HP-1）',
      runHighlight: !isEasy && puzzle.hasPendingChanges,
      runDanger: !isEasy && puzzle.applyLeft <= 0,
      runDisabled: state.isRunning
    });
  }

  function is1FRockKey() {
    const parsed = parseHtmlTag(puzzle.appliedValues['rock:html'] || '');
    return parsed.tag === 'img' && /key/i.test(parsed.attrs.src || '');
  }

  function is1FRockSolid() {
    if (puzzle.hasKey || isPuzzleObjDisplayNone('rock')) return false;
    const parsed = parseHtmlTag(puzzle.appliedValues['rock:html'] || '');
    return parsed.tag === 'img';
  }

  function is4FSignalStopped() {
    const redOn = isCssColorRed($('signal-lamp-red'));
    const blueOff = isCssColorGray($('signal-lamp-blue'));
    return redOn && blueOff;
  }

  function syncPuzzlePositions() {
    if (!puzzle.floorData) return;
    if (puzzle.playerEl) {
      puzzle.playerEl.style.left = (puzzle.px / STAGE_W) * 100 + '%';
      puzzle.playerEl.style.top = (puzzle.py / STAGE_H) * 100 + '%';
    }
    if (puzzle.floorData.id === 'f4-signal-color' && puzzle.carEls && puzzle.carEls.length > 0) {
      puzzle.carEls.forEach(function (el, idx) {
        if (puzzle.cars[idx] !== undefined) {
          el.style.left = (puzzle.cars[idx] / STAGE_W) * 100 + '%';
        }
      });
    }
  }

  function syncPuzzleVisuals() {
    if (!puzzle.floorData) return;
    syncPuzzlePositions();

    if (puzzle.playerEl) {
      const pObj = puzzle.playerEl.querySelector('.game-obj');
      if (pObj && puzzle.appliedValues['player:css'] !== undefined) {
        pObj.style.cssText = '';
        pObj.style.color = Assets.DEFINITIONS.player.color;
        pObj.style.backgroundColor = Assets.DEFINITIONS.player.bg;
        pObj.style.borderColor = Assets.DEFINITIONS.player.border;
        const decls = extractCssDeclarations(puzzle.appliedValues['player:css']);
        if (decls) applySafeCssDeclarations(pObj, decls);
      }
    }

    const stageId = puzzle.floorData.id;

    if (stageId === 'f1-img-src') {
      const rockWrap = puzzle.objEls.rock;
      if (rockWrap) {
        if (puzzle.hasKey) {
          rockWrap.classList.remove('is-css-hidden', 'is-non-img-wrap', 'is-transparent-wrap', 'is-selected-obj');
          rockWrap.style.opacity = '0.15';
          rockWrap.style.pointerEvents = 'none';
        } else {
          const rockHidden = isPuzzleObjDisplayNone('rock');
          const rockCss = extractCssDeclarations(puzzle.appliedValues['rock:css'] || '');
          const rockHtml = puzzle.appliedValues['rock:html'] || '';
          const objEl = rockWrap.querySelector('.game-obj');

          const parsedRock = renderImageHtmlState(objEl, rockHtml, {
            defaultKey: 'rock',
            cssDeclarations: rockCss,
            mapSrc: function (src) {
              if (src.indexOf('key') >= 0) return 'key';
              if (src.indexOf('wall') >= 0) return 'wall';
              if (src.indexOf('bridge') >= 0) return 'bridgeItem';
              if (src.indexOf('rock') >= 0) return 'rock';
              return 'brokenImg';
            }
          });
          // display: none は完全に存在消滅。非 img タグは画像なしの空タグとして選択は残す
          const rockTransparent = !rockHidden && parsedRock.tag === 'img' && isPuzzleObjTransparent('rock');
          rockWrap.classList.toggle('is-css-hidden', rockHidden);
          rockWrap.classList.toggle('is-non-img-wrap', !rockHidden && parsedRock.tag !== 'img');
          rockWrap.classList.toggle('is-transparent-wrap', rockTransparent);
          rockWrap.style.opacity = '1';
          rockWrap.style.pointerEvents = rockHidden ? 'none' : 'auto';
        }
      }

      const signWrap = puzzle.objEls.sign;
      if (signWrap) {
        const signHidden = isPuzzleObjDisplayNone('sign');
        const signCss = extractCssDeclarations(puzzle.appliedValues['sign:css'] || '');
        const sObj = signWrap.querySelector('.game-obj');
        if (sObj) {
          sObj.style.cssText = '';
          const def = Assets.DEFINITIONS.sign;
          sObj.style.color = def.color;
          sObj.style.backgroundColor = def.bg;
          sObj.style.borderColor = def.border;
          if (signCss) applySafeCssDeclarations(sObj, signCss);
        }
        signWrap.classList.toggle('is-css-hidden', signHidden);
      }

      const doorWrap = puzzle.objEls.door;
      if (doorWrap) {
        const doorEl = doorWrap.querySelector('.game-obj');
        const nextDoor = puzzle.doorOpen ? 'doorOpen' : 'door';
        if (doorEl && doorEl.dataset.asset !== nextDoor) Assets.updateElement(doorEl, nextDoor);
      }
    } else if (stageId === 'f2-font-size') {
      const bChar = $('puzzle-bridge-char');
      const bGlyph = $('puzzle-bridge-glyph');
      if (bChar && bGlyph) {
        const parsedBridge = parseHtmlTag(puzzle.appliedValues['bridge:html'] || '<span class="bridge"> </span>');
        const isBlockTag = parsedBridge.tag === 'p' || parsedBridge.tag === 'div';
        bGlyph.textContent = parsedBridge.innerText || '';
        bChar.style.cssText = '';
        bGlyph.style.cssText = '';
        bChar.style.display = isBlockTag ? 'block' : 'inline-block';
        bChar.classList.toggle('is-block-tag', isBlockTag);

        const decls = extractCssDeclarations(puzzle.appliedValues['bridge:css'] || '');
        if (decls) applySafeCssDeclarations(bChar, decls);

        // 狭い画面幅でも 100px=届かない / 220px=届く を一致させるため font-size をステージ実幅でスケール
        const vp = $('stage-viewport');
        const stageScale = vp && vp.clientWidth > 0 ? Math.min(1, vp.clientWidth / STAGE_W) : 1;
        const fsLast = extractLastCssValue(decls, 'font-size');
        const fsMatch = fsLast.match(/^([0-9.]+)px$/i);
        if (fsMatch) {
          const rawFs = parseFloat(fsMatch[1]);
          const safeFs = Number.isFinite(rawFs) ? Math.max(0, Math.min(600, rawFs)) : 16;
          const scaledPx = safeFs * stageScale;
          bGlyph.style.fontSize = scaledPx + 'px';
          bChar.style.setProperty('font-size', '16px', 'important');
        }
      }
    } else if (stageId === 'f3-unclosed-tag') {
      const wallState = evaluateUnclosedWallHtml(puzzle.appliedValues['passage:html'] || '');
      const rawPassageCss = puzzle.appliedValues['passage:css'] || '';
      const wallCss = extractCssForSelector(rawPassageCss, '.wall');
      const gateCss = extractCssForSelector(rawPassageCss, '.gate');
      const wallDisp = extractLastCssValue(wallCss, 'display').toLowerCase();
      const gateDisp = extractLastCssValue(gateCss, 'display').toLowerCase();
      const wallOpStr = extractLastCssValue(wallCss, 'opacity');
      const gateOpStr = extractLastCssValue(gateCss, 'opacity');
      const wallHidden = wallDisp === 'none';
      const gateHidden = gateDisp === 'none';
      const wallTransparent = !wallHidden && wallOpStr !== '' && parseFloat(wallOpStr) <= 0.1;

      const passageWrap = puzzle.objEls.passage;
      const wallBox = $('puzzle-wall-box');
      const wallTagEl = $('puzzle-wall-tag');
      const wallNoteEl = $('puzzle-wall-note');
      const gateBox = $('puzzle-gate-box');
      const gateLabelEl = $('puzzle-gate-label');
      const voidPit = $('puzzle-wall-void');

      const swallowedGone = !wallState.wallClosed && (wallHidden || wallState.gateMissing);
      const separatedGateGone = wallState.wallClosed && !wallState.gateMissing && gateHidden;
      const missingGateOnly = wallState.wallClosed && wallState.gateMissing;
      const showVoid = swallowedGone || separatedGateGone || missingGateOnly;

      if (voidPit) {
        voidPit.classList.toggle('hidden', !showVoid);
        voidPit.classList.toggle('is-lower-half', separatedGateGone || missingGateOnly);
        if (showVoid) {
          voidPit.textContent = separatedGateGone
            ? '通路が消えている！'
            : missingGateOnly
              ? '通路が見つからない！'
              : '通路ごと消滅！';
        }
      }

      if (passageWrap) {
        passageWrap.classList.toggle('is-transparent-wrap', !swallowedGone && wallTransparent);
      }

      if (wallBox) {
        wallBox.style.cssText = '';
        if (wallCss) applySafeCssDeclarations(wallBox, wallCss);

        if (swallowedGone) {
          wallBox.classList.add('is-css-hidden');
        } else if (wallState.wallClosed) {
          wallBox.classList.toggle('is-css-hidden', wallHidden);
          wallBox.classList.remove('is-swallowing');
          wallBox.classList.add('is-separated');
          if (wallTagEl) wallTagEl.textContent = '<' + wallState.wallTag + ' class="wall">';
          if (wallNoteEl) wallNoteEl.textContent = '赤い壁';
        } else {
          wallBox.classList.remove('is-css-hidden');
          wallBox.classList.add('is-swallowing');
          wallBox.classList.remove('is-separated');
          if (wallTagEl) wallTagEl.textContent = '<' + wallState.wallTag + ' class="wall">';
          if (wallNoteEl) wallNoteEl.textContent = '赤い壁';
        }
      }

      if (gateBox) {
        gateBox.style.cssText = '';
        if (gateCss) applySafeCssDeclarations(gateBox, gateCss);

        if (swallowedGone || missingGateOnly) {
          gateBox.classList.add('is-css-hidden');
        } else if (wallState.closed) {
          gateBox.classList.toggle('is-css-hidden', gateHidden);
          gateBox.classList.remove('is-swallowed', 'is-gate-broken');
          gateBox.classList.add('is-freed');
          if (gateLabelEl) gateLabelEl.textContent = '開通！';
          if (gateOpStr !== '') {
            const gOpFree = parseFloat(gateOpStr);
            if (Number.isFinite(gOpFree)) {
              gateBox.style.opacity = String(Math.max(0, Math.min(1, gOpFree)));
            }
          }
        } else {
          gateBox.classList.remove('is-css-hidden');
          gateBox.classList.add('is-swallowed');
          gateBox.classList.toggle('is-gate-broken', wallState.wallClosed);
          gateBox.classList.remove('is-freed');
          if (gateLabelEl) gateLabelEl.textContent = '通行不可';
          // 未分離は親子ネスト状態のため、親(.wall)と子(.gate)の opacity を乗算して伝搬する
          if (!wallState.wallClosed && (wallOpStr !== '' || gateOpStr !== '')) {
            const wOp = wallOpStr !== '' ? parseFloat(wallOpStr) : 1;
            const gOp = gateOpStr !== '' ? parseFloat(gateOpStr) : 1;
            if (Number.isFinite(wOp) && Number.isFinite(gOp)) {
              gateBox.style.opacity = String(Math.max(0, Math.min(1, wOp)) * Math.max(0, Math.min(1, gOp)));
            }
          } else if (gateOpStr !== '') {
            const gOpLocked = parseFloat(gateOpStr);
            if (Number.isFinite(gOpLocked)) {
              gateBox.style.opacity = String(Math.max(0, Math.min(1, gOpLocked)));
            }
          }
        }
      }
    } else if (stageId === 'f4-signal-color') {
      const rawCss = puzzle.appliedValues['signal:css'] || '';
      const redEl = $('signal-lamp-red');
      const yellowEl = $('signal-lamp-yellow');
      const blueEl = $('signal-lamp-blue');

      if (redEl) {
        redEl.style.cssText = '';
        redEl.style.backgroundColor = 'gray';
        const rDecl = extractCssForSelector(rawCss, '.lamp-red');
        if (rDecl) applySafeCssDeclarations(redEl, rDecl);
        redEl.style.boxShadow = isCssColorRed(redEl) ? '0 0 10px rgba(239, 68, 68, 0.95)' : 'none';
      }
      if (yellowEl) {
        yellowEl.style.cssText = '';
        yellowEl.style.backgroundColor = 'gray';
        const yDecl = extractCssForSelector(rawCss, '.lamp-yellow');
        if (yDecl) applySafeCssDeclarations(yellowEl, yDecl);
        yellowEl.style.boxShadow = isCssColorYellow(yellowEl) ? '0 0 10px rgba(250, 204, 21, 0.9)' : 'none';
      }
      if (blueEl) {
        blueEl.style.cssText = '';
        blueEl.style.backgroundColor = 'blue';
        const bDecl = extractCssForSelector(rawCss, '.lamp-blue');
        if (bDecl) applySafeCssDeclarations(blueEl, bDecl);
        blueEl.style.boxShadow = isCssColorBlue(blueEl) ? '0 0 10px rgba(59, 130, 246, 0.95)' : 'none';
      }
    } else if (stageId === 'f5-disabled-bridge') {
      const sw = $('puzzle-f5-switch');
      const deck = $('puzzle-f5-deck');
      const swCss = extractCssDeclarations(puzzle.appliedValues['switchBtn:css'] || '');
      const swHtml = puzzle.appliedValues['switchBtn:html'] || '';
      const swParsed = parseHtmlTag(swHtml);
      const swWrap = puzzle.objEls.switchBtn;
      const unlocked = isButtonUnlocked(swHtml);
      const swHidden = extractLastCssValue(swCss, 'display').toLowerCase() === 'none';
      if (swWrap) {
        swWrap.classList.toggle('is-css-hidden', swHidden);
      }
      if (swHidden && !puzzle.bridgeLowered) {
        setFeedback($('stage-feedback'), 'スイッチが display: none で消えて押せない！CSS を直そう。', 'fail');
      }
      if (sw) {
        sw.style.cssText = '';
        applySafeCssDeclarations(sw, swCss);
        sw.classList.toggle('is-not-button', swParsed.tag !== 'button');
        sw.classList.toggle('is-ready', unlocked);
        sw.textContent = swParsed.tag !== 'button' ? '<' + (swParsed.tag || '?') + '>' : unlocked ? '起動OK!' : '橋を下ろす';
      }
      if (deck) deck.classList.toggle('is-lowered', !!puzzle.bridgeLowered);
    } else if (stageId === 'f6-visibility-barrier') {
      const barWrap = puzzle.objEls.barrier;
      const barBox = $('puzzle-f6-barrier');
      const barCss = extractCssDeclarations(puzzle.appliedValues['barrier:css'] || '');
      const commented = isHtmlCommentedOut(puzzle.appliedValues['barrier:html'] || '');
      const disp = extractLastCssValue(barCss, 'display').toLowerCase();
      const vis = extractLastCssValue(barCss, 'visibility').toLowerCase();
      const opVal = parseFloat(extractLastCssValue(barCss, 'opacity'));
      const hidden = commented || disp === 'none';
      const transparent = !hidden && (vis === 'hidden' || (Number.isFinite(opVal) && opVal <= 0.1));
      if (barWrap) {
        barWrap.classList.toggle('is-css-hidden', hidden);
        barWrap.classList.toggle('is-transparent-wrap', transparent);
      }
      if (barBox) {
        barBox.style.cssText = '';
        applySafeCssDeclarations(barBox, barCss);
      }
    } else if (stageId === 'f7-password-vault') {
      const termVal = $('puzzle-f7-term-val');
      const termParsed = parseHtmlTag(puzzle.appliedValues['terminal:html'] || '');
      const tType = String((termParsed.attrs && termParsed.attrs.type) || 'password').toLowerCase();
      const realCode = (termParsed.attrs && termParsed.attrs.value) || '4829';
      const termUnlocked = /^(text|number|search|email|tel|url)$/.test(tType);
      if (termVal) {
        if (tType === 'hidden') termVal.textContent = '（非表示）';
        else if (tType === 'checkbox') termVal.textContent = '☐';
        else if (termUnlocked) termVal.textContent = realCode;
        else termVal.textContent = '••••';
      }
      const vaultParsed = parseHtmlTag(puzzle.appliedValues['vault:html'] || '');
      const vCode = (vaultParsed.attrs && vaultParsed.attrs['data-code']) || '';
      const vOpen = termUnlocked && vCode === '4829';
      const vBox = $('puzzle-f7-vault');
      if (vBox) {
        vBox.classList.toggle('is-open', vOpen);
        vBox.textContent = vOpen ? '開錠！' : '施錠中';
      }
    } else if (stageId === 'f8-flex-gap') {
      const row = $('puzzle-f8-spikerow');
      const css = extractCssDeclarations(puzzle.appliedValues['spikeRow:css'] || '');
      if (row) {
        row.style.cssText = '';
        applySafeCssDeclarations(row, css);
      }
    } else if (stageId === 'f9-overflow-flood') {
      const rawCss = puzzle.appliedValues['tank:css'] || '';
      const tankCss = extractCssForSelector(rawCss, '.tank');
      const waterCss = extractCssForSelector(rawCss, '.water');
      const tankEl = $('puzzle-f9-tank');
      const floodEl = $('puzzle-f9-flood');
      const ov = extractLastCssValue(tankCss, 'overflow').toLowerCase();
      const wDisp = extractLastCssValue(waterCss, 'display').toLowerCase();
      const floodGone = wDisp === 'none' || /^(hidden|auto|scroll|clip)$/.test(ov);
      if (tankEl) {
        tankEl.style.cssText = '';
        applySafeCssDeclarations(tankEl, tankCss);
      }
      if (floodEl) {
        floodEl.style.cssText = '';
        applySafeCssDeclarations(floodEl, waterCss);
        floodEl.classList.toggle('hidden', floodGone);
      }
    } else if (stageId === 'f10-nowrap-bridge') {
      const wb = $('puzzle-f10-wrapbridge');
      const css = extractCssDeclarations(puzzle.appliedValues['wrapBridge:css'] || '');
      const ws = extractLastCssValue(css, 'white-space').toLowerCase();
      if (wb) {
        wb.style.cssText = '';
        applySafeCssDeclarations(wb, css);
        if (ws === 'nowrap') {
          // インライン width: 60px が .is-spanning の width: 100% に勝たないよう解除する
          wb.style.removeProperty('width');
        }
        wb.classList.toggle('is-spanning', ws === 'nowrap');
      }
    } else if (stageId === 'f11-rotate-ladder') {
      const ldWrap = puzzle.objEls.ladder;
      const ld = $('puzzle-f11-ladder');
      const css = extractCssDeclarations(puzzle.appliedValues['ladder:css'] || '');
      if (ld) {
        ld.style.cssText = '';
        applySafeCssDeclarations(ld, css);
      }
      if (ldWrap) {
        ldWrap.style.transform = '';
        const tf = extractLastCssValue(css, 'transform');
        // ユーザー入力CSS値は必ずサニタイザ（applySafeCssDeclarations）経由で適用する
        if (tf) applySafeCssDeclarations(ldWrap, 'transform: ' + tf);
        if (ld) ld.style.transform = 'none';
      }
    } else if (stageId === 'f12-pointer-glass') {
      const gWrap = puzzle.objEls.glassCover;
      const gBox = $('puzzle-f12-glass');
      const gate = $('puzzle-f12-gate');
      const css = extractCssDeclarations(puzzle.appliedValues['glassCover:css'] || '');
      const pe = extractLastCssValue(css, 'pointer-events').toLowerCase();
      const disp = extractLastCssValue(css, 'display').toLowerCase();
      const vis = extractLastCssValue(css, 'visibility').toLowerCase();
      const opVal = parseFloat(extractLastCssValue(css, 'opacity'));
      const pos = extractLastCssValue(css, 'position').toLowerCase() || 'relative';
      const ziVal = parseInt(extractLastCssValue(css, 'z-index'), 10);
      const layerBehind = pos !== 'static' && Number.isFinite(ziVal) && ziVal < 10;
      const passThrough = disp === 'none' || vis === 'hidden' || pe === 'none' || layerBehind;
      const transparent = disp !== 'none' && (vis === 'hidden' || (Number.isFinite(opVal) && opVal <= 0.1));
      if (gWrap) {
        gWrap.style.pointerEvents = passThrough ? 'none' : 'auto';
        gWrap.style.zIndex = pos === 'static' ? '12' : Number.isFinite(ziVal) ? String(ziVal) : '12';
        gWrap.classList.toggle('is-css-hidden', disp === 'none');
        gWrap.classList.toggle('is-transparent-wrap', transparent);
      }
      if (gBox) {
        gBox.style.cssText = '';
        applySafeCssDeclarations(gBox, css);
        // 親が透過状態なら子が pointer-events: auto 等で上書きしてクリックを奪わないよう強制する
        if (passThrough) gBox.style.pointerEvents = 'none';
      }
      if (gate) {
        gate.classList.toggle('is-open', !!puzzle.glassOpened);
        gate.textContent = puzzle.glassOpened ? '開門！' : '閉門';
      }
    } else if (stageId === 'f13-specificity-lock') {
      const rawCss = puzzle.appliedValues['lockDevice:css'] || '';
      const resolved = resolveSpecificityCss(rawCss, { id: 'gate-lock', classes: ['lock-box'], tag: 'div' });
      const bg = resolved['background-color'] || 'red';
      const isOpen = isGreenColorValue(bg);
      const lockEl = $('puzzle-f13-lock');
      const wallEl = $('puzzle-lock-wall');
      if (lockEl) {
        lockEl.style.backgroundColor = '';
        applySafeCssDeclarations(lockEl, 'background-color: ' + bg);
        lockEl.textContent = isOpen ? 'OPEN!' : 'LOCK';
      }
      if (wallEl) {
        wallEl.classList.toggle('is-open', isOpen);
        wallEl.textContent = isOpen ? '開通' : '封鎖中';
      }
    } else if (stageId === 'f14-border-box-floor') {
      const css = extractCssDeclarations(puzzle.appliedValues['colFloor:css'] || '');
      const row = $('puzzle-f14-row');
      if (row) {
        row.querySelectorAll('.puzzle-f14-col').forEach(function (col) {
          col.style.cssText = '';
          applySafeCssDeclarations(col, css);
        });
      }
    } else if (stageId === 'f15-combo-debug') {
      const css = extractCssDeclarations(puzzle.appliedValues['comboPanel:css'] || '');
      const panel = $('puzzle-f15-panel');
      const wallEl = $('puzzle-lock-wall');
      const pos = extractLastCssValue(css, 'position').toLowerCase() || 'static';
      const zi = parseInt(extractLastCssValue(css, 'z-index'), 10);
      const bgGreen = hasValidBgGreen(css);
      const isOpen = pos !== 'static' && Number.isFinite(zi) && zi > 10 && bgGreen;
      if (panel) {
        panel.style.cssText = '';
        applySafeCssDeclarations(panel, css);
        panel.textContent = isOpen ? '起動OK!' : '起動盤';
      }
      if (wallEl) {
        wallEl.classList.toggle('is-open', isOpen);
        wallEl.textContent = isOpen ? '開通' : '封鎖中';
      }
    }
  }

  function puzzleTick(nowMs) {
    if (state.currentScreen !== 'screen-stage' || !puzzle.floorData) return;

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - puzzle.lastFrameMs) / 1000));
    puzzle.lastFrameMs = nowMs;

    if (puzzle.lockedMessageCooldown > 0) puzzle.lockedMessageCooldown -= dt;

    if (!state.isRunning) {
      let vx = 0;
      let vy = 0;

      if (puzzle.keys.left) vx -= 1;
      if (puzzle.keys.right) vx += 1;
      if (puzzle.keys.up) vy -= 1;
      if (puzzle.keys.down) vy += 1;
      if (vx !== 0 && vy !== 0) {
        const inv = 1 / Math.SQRT2;
        vx *= inv;
        vy *= inv;
      }

      const stageId = puzzle.floorData.id;
      const signDef = findPuzzleObject('sign');
      const rockDef = stageId === 'f1-img-src' ? findPuzzleObject('rock') : null;
      const canCollideSign = signDef && !isPuzzleObjDisplayNone('sign');
      const canCollideRock = stageId === 'f1-img-src' && is1FRockSolid();

      let wall3State = null;
      let wall3Hidden = false;
      let wall3Transparent = false;
      let gate3Hidden = false;
      let wall3Obstacles = [];
      if (stageId === 'f3-unclosed-tag') {
        wall3State = evaluateUnclosedWallHtml(puzzle.appliedValues['passage:html'] || '');
        const rawPassageCss = puzzle.appliedValues['passage:css'] || '';
        const wall3Css = extractCssForSelector(rawPassageCss, '.wall');
        const gate3Css = extractCssForSelector(rawPassageCss, '.gate');
        wall3Hidden = extractLastCssValue(wall3Css, 'display').toLowerCase() === 'none';
        gate3Hidden = extractLastCssValue(gate3Css, 'display').toLowerCase() === 'none';
        const opVal = extractLastCssValue(wall3Css, 'opacity');
        wall3Transparent = !wall3Hidden && opVal !== '' && parseFloat(opVal) <= 0.1;

        if (!wall3State.wallClosed || wall3State.gateMissing) {
          wall3Obstacles.push({ x: 136, y: 0, w: 128, h: STAGE_H, kind: 'swallowed' });
        } else if (gate3Hidden) {
          if (!wall3Hidden) {
            wall3Obstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          }
          wall3Obstacles.push({ x: 136, y: 96, w: 128, h: STAGE_H - 96, kind: 'gate-hidden' });
        } else if (!wall3State.gateClosed) {
          if (!wall3Hidden) {
            wall3Obstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          }
          wall3Obstacles.push({ x: 136, y: 96, w: 128, h: STAGE_H - 96, kind: 'gate-blocked' });
        } else {
          if (!wall3Hidden) {
            wall3Obstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          }
          wall3Obstacles.push({ x: 136, y: 202, w: 128, h: 18, kind: 'edge' });
        }
      } else if (stageId === 'f5-disabled-bridge') {
        if (!puzzle.bridgeLowered) {
          wall3Obstacles.push({ x: 168, y: 0, w: 72, h: STAGE_H, kind: 'generic-blocked', msg: '跳ね橋が上がったまま渡れない。' });
        } else {
          // 橋が下りた後は、見た目通り橋のY範囲（90..143px）のみ通行可能にする
          wall3Obstacles.push({ x: 168, y: 0, w: 72, h: 90, kind: 'generic-blocked', msg: '川の上は渡れない！跳ね橋の上を通ろう。' });
          wall3Obstacles.push({ x: 168, y: 143, w: 72, h: STAGE_H - 143, kind: 'generic-blocked', msg: '川の上は渡れない！跳ね橋の上を通ろう。' });
        }
      } else if (stageId === 'f6-visibility-barrier') {
        const bCss = extractCssDeclarations(puzzle.appliedValues['barrier:css'] || '');
        const bGone = isHtmlCommentedOut(puzzle.appliedValues['barrier:html'] || '') || extractLastCssValue(bCss, 'display').toLowerCase() === 'none';
        if (!bGone) {
          const bVis = extractLastCssValue(bCss, 'visibility').toLowerCase();
          const bOp = parseFloat(extractLastCssValue(bCss, 'opacity'));
          const invisible = bVis === 'hidden' || (Number.isFinite(bOp) && bOp <= 0.1);
          wall3Obstacles.push({
            x: 168,
            y: 0,
            w: 58,
            h: STAGE_H,
            kind: 'generic-blocked',
            msg: invisible ? '見えない壁にぶつかった！存在は残っている。' : 'レーザー壁に阻まれて通れない。'
          });
        }
      } else if (stageId === 'f7-password-vault') {
        const termParsed = parseHtmlTag(puzzle.appliedValues['terminal:html'] || '');
        const tType = String((termParsed.attrs && termParsed.attrs.type) || 'password').toLowerCase();
        const termUnlocked = /^(text|number|search|email|tel|url)$/.test(tType);
        const vParsed = parseHtmlTag(puzzle.appliedValues['vault:html'] || '');
        const vCode = (vParsed.attrs && vParsed.attrs['data-code']) || '';
        if (!termUnlocked) {
          wall3Obstacles.push({ x: 204, y: 0, w: 62, h: STAGE_H, kind: 'generic-blocked', msg: 'まずは左の暗証端末の伏せ字を解除して番号を確認しよう！' });
        } else if (vCode !== '4829') {
          wall3Obstacles.push({ x: 204, y: 0, w: 62, h: STAGE_H, kind: 'generic-blocked', msg: '金庫扉は施錠されたままだ。' });
        }
      } else if (stageId === 'f8-flex-gap') {
        const sCss = extractCssDeclarations(puzzle.appliedValues['spikeRow:css'] || '');
        const sDisp = extractLastCssValue(sCss, 'display').toLowerCase();
        const sJc = extractLastCssValue(sCss, 'justify-content').toLowerCase();
        const sGap = parsePxValue(extractLastCssValue(sCss, 'gap'), 4);
        const wideEnough = sDisp === 'flex' && (sGap >= 44 || /^(space-between|space-around|space-evenly)$/.test(sJc));
        if (!wideEnough) {
          wall3Obstacles.push({ x: 0, y: 92, w: STAGE_W, h: 44, kind: 'generic-blocked', msg: 'トゲの間が狭くて通り抜けられない！' });
        } else {
          // 左右のトゲ本体は引き続き障害物にし、中央の隙間だけ通れるようにする
          wall3Obstacles.push({ x: 0, y: 92, w: 146, h: 44, kind: 'generic-blocked', msg: 'トゲに阻まれて通れない！中央の隙間を通ろう。' });
          wall3Obstacles.push({ x: 254, y: 92, w: STAGE_W - 254, h: 44, kind: 'generic-blocked', msg: 'トゲに阻まれて通れない！中央の隙間を通ろう。' });
        }
      } else if (stageId === 'f9-overflow-flood') {
        const rawCss = puzzle.appliedValues['tank:css'] || '';
        const tCss = extractCssForSelector(rawCss, '.tank');
        const tDisp = extractLastCssValue(tCss, 'display').toLowerCase();
        const ov = extractLastCssValue(tCss, 'overflow').toLowerCase();
        const wCss = extractCssForSelector(rawCss, '.water');
        const wDisp = extractLastCssValue(wCss, 'display').toLowerCase();
        const wOp = parseFloat(extractLastCssValue(wCss, 'opacity'));
        if (tDisp !== 'none' && wDisp !== 'none' && !/^(hidden|auto|scroll|clip)$/.test(ov)) {
          wall3Obstacles.push({
            x: 136,
            y: 75,
            w: 128,
            h: STAGE_H - 75,
            kind: 'generic-blocked',
            msg: Number.isFinite(wOp) && wOp <= 0.1 ? '透明になっただけで水が溢れたまま通れない！' : '溢れた水に阻まれて通れない。'
          });
        }
      } else if (stageId === 'f11-rotate-ladder') {
        const ldCss = extractCssDeclarations(puzzle.appliedValues['ladder:css'] || '');
        if (!isVerticalRotation(ldCss)) {
          wall3Obstacles.push({ x: 0, y: 58, w: STAGE_W, h: 96, kind: 'generic-blocked', msg: '崖が高くて登れない！ハシゴが横倒しのままだ。' });
        } else {
          // ハシゴを立てた後は、ハシゴ幅（x: 170..230）のみ登れるようにする
          wall3Obstacles.push({ x: 0, y: 58, w: 170, h: 96, kind: 'generic-blocked', msg: '崖は登れない！ハシゴの上を通ろう。' });
          wall3Obstacles.push({ x: 230, y: 58, w: STAGE_W - 230, h: 96, kind: 'generic-blocked', msg: '崖は登れない！ハシゴの上を通ろう。' });
        }
      } else if (stageId === 'f12-pointer-glass' && !puzzle.glassOpened) {
        wall3Obstacles.push({ x: 266, y: 0, w: 44, h: STAGE_H, kind: 'generic-blocked', msg: '扉は閉まっている。開門ボタンを押そう。' });
      } else if (stageId === 'f13-specificity-lock') {
        const resolved = resolveSpecificityCss(puzzle.appliedValues['lockDevice:css'] || '', { id: 'gate-lock', classes: ['lock-box'], tag: 'div' });
        if (!isGreenColorValue(resolved['background-color'] || 'red')) {
          wall3Obstacles.push({ x: 176, y: 0, w: 48, h: STAGE_H, kind: 'generic-blocked', msg: 'ロック装置が赤いままのため通れない。' });
        }
      } else if (stageId === 'f15-combo-debug') {
        const cCss = extractCssDeclarations(puzzle.appliedValues['comboPanel:css'] || '');
        const pos = extractLastCssValue(cCss, 'position').toLowerCase() || 'static';
        const zi = parseInt(extractLastCssValue(cCss, 'z-index'), 10);
        const bgGreen = hasValidBgGreen(cCss);
        if (!(pos !== 'static' && Number.isFinite(zi) && zi > 10 && bgGreen)) {
          wall3Obstacles.push({ x: 176, y: 0, w: 48, h: STAGE_H, kind: 'generic-blocked', msg: '起動パネルがまだ正常に動いていない。' });
        }
      }

      let hitSign = false;
      let hitRock = false;
      let hitWall3 = null;

      // X軸移動 & 衝突解決
      const nextX = Math.max(0, Math.min(STAGE_W - PLAYER_W, puzzle.px + vx * PLAYER_SPEED * dt));
      const rectX = { x: nextX, y: puzzle.py, w: PLAYER_W, h: PLAYER_H };
      const blockedWallX = wall3Obstacles.find(function (ob) {
        return rectsOverlap(rectX, ob);
      });
      if (canCollideSign && rectsOverlap(rectX, { x: signDef.x, y: signDef.y, w: signDef.w, h: signDef.h })) {
        hitSign = true;
      } else if (canCollideRock && rectsOverlap(rectX, { x: rockDef.x, y: rockDef.y, w: rockDef.w, h: rockDef.h })) {
        hitRock = true;
      } else if (blockedWallX) {
        hitWall3 = blockedWallX;
      } else {
        puzzle.px = nextX;
      }

      // Y軸移動 & 衝突解決
      const nextY = Math.max(0, Math.min(STAGE_H - PLAYER_H, puzzle.py + vy * PLAYER_SPEED * dt));
      const rectY = { x: puzzle.px, y: nextY, w: PLAYER_W, h: PLAYER_H };
      const blockedWallY = wall3Obstacles.find(function (ob) {
        return rectsOverlap(rectY, ob);
      });
      if (canCollideSign && rectsOverlap(rectY, { x: signDef.x, y: signDef.y, w: signDef.w, h: signDef.h })) {
        hitSign = true;
      } else if (canCollideRock && rectsOverlap(rectY, { x: rockDef.x, y: rockDef.y, w: rockDef.w, h: rockDef.h })) {
        hitRock = true;
      } else if (blockedWallY) {
        if (!hitWall3) hitWall3 = blockedWallY;
      } else {
        puzzle.py = nextY;
      }

      if (hitWall3 && puzzle.lockedMessageCooldown <= 0) {
        puzzle.lockedMessageCooldown = 0.85;
        if (hitWall3.kind === 'generic-blocked') {
          setFeedback($('stage-feedback'), hitWall3.msg || '道が塞がれている。', 'fail');
        } else if (hitWall3.kind === 'gate-hidden') {
          setFeedback($('stage-feedback'), '通路が消えていて渡れない。', 'fail');
        } else if (hitWall3.kind === 'gate-blocked') {
          setFeedback($('stage-feedback'), '通路が塞がれて通れない。', 'fail');
        } else if (hitWall3.kind === 'swallowed') {
          if (wall3State && wall3State.reason === 'gate-missing' && wall3State.wallClosed) {
            setFeedback($('stage-feedback'), '通路が見つからず渡れない。', 'fail');
          } else if (wall3Hidden || (wall3State && wall3State.gateMissing)) {
            setFeedback($('stage-feedback'), '通路ごと消えてしまって渡れない。', 'fail');
          } else if (wall3Transparent) {
            setFeedback($('stage-feedback'), '見えない壁にぶつかった。', 'fail');
          } else {
            setFeedback($('stage-feedback'), '壁に塞がれて通れない。', 'fail');
          }
        } else if (hitWall3.kind === 'wall') {
          setFeedback(
            $('stage-feedback'),
            wall3Transparent ? '見えない壁にぶつかった。' : '上の壁は通れない。',
            'info'
          );
        }
      }

      const pRect = { x: puzzle.px, y: puzzle.py, w: PLAYER_W, h: PLAYER_H };

      // 札（看板）への接触イベント（全フロア共通：吹き出し＋メッセージ）
      if (hitSign && puzzle.lockedMessageCooldown <= 0) {
        puzzle.lockedMessageCooldown = 0.7;
        const htmlTab =
          signDef && Array.isArray(signDef.tabs)
            ? signDef.tabs.find(function (t) {
                return t.key === 'html';
              })
            : null;
        const parsedSign =
          htmlTab && !htmlTab.readOnly && puzzle.appliedValues['sign:html'] !== undefined
            ? parseHtmlTag(puzzle.appliedValues['sign:html'])
            : { tag: 'p', innerText: '' };
        const signText =
          htmlTab && !htmlTab.readOnly && puzzle.appliedValues['sign:html'] !== undefined
            ? parsedSign.innerText || (signDef && signDef.signMessage) || '看板'
            : (signDef && signDef.signMessage) || '看板';
        const prefix = isPuzzleObjTransparent('sign') ? '見えない看板にぶつかった！ ' : '';
        showSignPopup(puzzle.objEls.sign, signDef, signText, parsedSign.tag);
        setFeedback($('stage-feedback'), prefix + '📋 看板：「' + signText + '」', 'info');
      }

      // 1F 岩／鍵の接触イベント
      if (hitRock) {
        if (is1FRockKey()) {
          puzzle.hasKey = true;
          puzzle.doorOpen = true;
          syncPuzzleVisuals();
          $('puzzle-key-status').textContent = '状態：鍵GET！扉が開いた！';
          setFeedback($('stage-feedback'), '鍵を手に入れて扉が開いた！', 'success');
        } else if (puzzle.lockedMessageCooldown <= 0) {
          puzzle.lockedMessageCooldown = 0.8;
          const rockParsed = parseHtmlTag(puzzle.appliedValues['rock:html'] || '');
          const isBroken = rockParsed.tag === 'img' && !rockParsed.attrs.src;
          setFeedback(
            $('stage-feedback'),
            isPuzzleObjTransparent('rock')
              ? '見えない何かにぶつかった！透明にしても存在は残っているようだ。'
              : isBroken
                ? '壊れた画像が道を塞いでいる。'
                : '岩が道を塞いでいる。',
            'fail'
          );
        }
      }

      if (stageId === 'f2-font-size') {
        const valleyEl = $('puzzle-valley-bg');
        const glyphEl = $('puzzle-bridge-glyph');
        const wrapEl = puzzle.objEls.bridge;
        const pEl = puzzle.playerEl;
        if (valleyEl && glyphEl && wrapEl && pEl) {
          const vRect = valleyEl.getBoundingClientRect();
          const bRect = glyphEl.getBoundingClientRect();
          const wrapRect = wrapEl.getBoundingClientRect();
          const pr = pEl.getBoundingClientRect();
          const pCenterX = pr.left + pr.width / 2;
          const pCenterY = pr.top + pr.height / 2;

          if (pCenterX > vRect.left + 4 && pCenterX < vRect.right - 4) {
            const validShape = isValidBridgeShape(glyphEl.textContent);
            const marginRatio = 0.05;
            const bridgeLeft = bRect.left + bRect.width * marginRatio;
            const bridgeRight = bRect.right - bRect.width * marginRatio;
            const bridgeCenterY = wrapRect.top + wrapRect.height / 2;
            const bridgeHalfH = Math.max(16, Math.min(24, wrapRect.height * 0.48));
            const onBridgeX = pCenterX >= bridgeLeft && pCenterX <= bridgeRight;
            const onBridgeY =
              pCenterY >= bridgeCenterY - bridgeHalfH && pCenterY <= bridgeCenterY + bridgeHalfH;

            if (!validShape) {
              state.mistakeCount += 1;
              puzzle.px = puzzle.floorData.puzzle.startPos.x;
              puzzle.py = puzzle.floorData.puzzle.startPos.y;
              const isEmptyBridge = !String(glyphEl.textContent || '').trim();
              setFeedback(
                $('stage-feedback'),
                isEmptyBridge ? '足場がなく、谷に落ちてしまった！' : '橋の形になっておらず、すき間から落ちてしまった！',
                'fail'
              );
            } else if (!onBridgeX || !onBridgeY) {
              state.mistakeCount += 1;
              puzzle.px = puzzle.floorData.puzzle.startPos.x;
              puzzle.py = puzzle.floorData.puzzle.startPos.y;
              setFeedback(
                $('stage-feedback'),
                !onBridgeY ? '橋の上を通らないと谷に落ちてしまう！' : '橋が届かず、谷に落ちてしまった！',
                'fail'
              );
            }
          }
        }
      } else if (stageId === 'f10-nowrap-bridge') {
        const valleyEl = $('puzzle-valley-bg');
        const wbEl = $('puzzle-f10-wrapbridge');
        const pEl = puzzle.playerEl;
        if (valleyEl && pEl) {
          const vRect = valleyEl.getBoundingClientRect();
          const pr = pEl.getBoundingClientRect();
          const pCenterX = pr.left + pr.width / 2;
          const pCenterY = pr.top + pr.height / 2;
          if (pCenterX > vRect.left + 4 && pCenterX < vRect.right - 4) {
            const bCss = extractCssDeclarations(puzzle.appliedValues['wrapBridge:css'] || '');
            const ws = extractLastCssValue(bCss, 'white-space').toLowerCase();
            const wPx = parsePxValue(extractLastCssValue(bCss, 'width'), 60);
            const okSpan = ws === 'nowrap' || wPx >= 200;
            const bRect = wbEl ? wbEl.getBoundingClientRect() : null;
            const onBridgeY = !!bRect && pCenterY >= bRect.top - 8 && pCenterY <= bRect.bottom + 8;
            if (!okSpan || !onBridgeY) {
              state.mistakeCount += 1;
              puzzle.px = puzzle.floorData.puzzle.startPos.x;
              puzzle.py = puzzle.floorData.puzzle.startPos.y;
              setFeedback(
                $('stage-feedback'),
                !okSpan ? '橋が途中で途切れて谷に落ちてしまった！' : '橋の上を通らないと谷に落ちてしまう！',
                'fail'
              );
            }
          }
        }
      } else if (stageId === 'f14-border-box-floor') {
        const valleyEl = $('puzzle-valley-bg');
        const rowEl = $('puzzle-f14-row');
        const pEl = puzzle.playerEl;
        if (valleyEl && pEl) {
          const vRect = valleyEl.getBoundingClientRect();
          const pr = pEl.getBoundingClientRect();
          const pCenterX = pr.left + pr.width / 2;
          const pCenterY = pr.top + pr.height / 2;
          if (pCenterX > vRect.left + 4 && pCenterX < vRect.right - 4) {
            const cols = rowEl ? rowEl.querySelectorAll('.puzzle-f14-col') : [];
            let singleRow = false;
            if (cols.length >= 2) {
              const c1 = cols[0].getBoundingClientRect();
              const c2 = cols[1].getBoundingClientRect();
              // 2つの足場が実描画で同じ行（top差6px未満）に並んでいれば1列判定OK
              singleRow = Math.abs(c1.top - c2.top) < 6 && c1.left < c2.left;
            }
            const rRect = rowEl ? rowEl.getBoundingClientRect() : null;
            const onFloorY = !!rRect && pCenterY >= rRect.top - 8 && pCenterY <= rRect.bottom + 8;
            if (!singleRow || !onFloorY) {
              state.mistakeCount += 1;
              puzzle.px = puzzle.floorData.puzzle.startPos.x;
              puzzle.py = puzzle.floorData.puzzle.startPos.y;
              setFeedback(
                $('stage-feedback'),
                !singleRow ? '足場が2段に崩れていて谷に落ちてしまった！' : '足場の上を通らないと谷に落ちてしまう！',
                'fail'
              );
            }
          }
        }
      } else if (stageId === 'f4-signal-color') {
        const stopped = is4FSignalStopped();
        const carDef = findPuzzleObject('car');
        const cwStart = 130;
        const cwEnd = 250;

        for (let i = 0; i < puzzle.cars.length; i++) {
          const cx = puzzle.cars[i];
          const carRight = cx + (carDef ? carDef.w : 46);
          const onCrosswalk = cx < cwEnd && carRight > cwStart;

          if (!stopped || onCrosswalk) {
            puzzle.cars[i] -= puzzle.carSpeed * dt;
            if (!stopped && puzzle.cars[i] < -60) puzzle.cars[i] += STAGE_W;
          }

          if (carDef && (!stopped || onCrosswalk)) {
            const cRect = { x: puzzle.cars[i], y: carDef.y, w: carDef.w, h: carDef.h };
            if (rectsOverlap(pRect, cRect)) {
              state.mistakeCount += 1;
              puzzle.px = puzzle.floorData.puzzle.startPos.x;
              puzzle.py = puzzle.floorData.puzzle.startPos.y;
              const redEl = $('signal-lamp-red');
              const blueEl = $('signal-lamp-blue');
              const redOn = isCssColorRed(redEl);
              const blueOff = isCssColorGray(blueEl);
              setFeedback(
                $('stage-feedback'),
                !redOn
                  ? '赤ランプが点いていないため、車が止まらない。'
                  : !blueOff
                    ? '青ランプが消えていないため、車が止まらない。'
                    : '車に弾き飛ばされてしまった！',
                'fail'
              );
              break;
            }
          }
        }
      }

      const g = puzzle.floorData.puzzle.goalRect;
      if (rectsOverlap({ x: puzzle.px, y: puzzle.py, w: PLAYER_W, h: PLAYER_H }, g)) {
        if (stageId === 'f1-img-src' && !puzzle.doorOpen) {
          puzzle.px = Math.min(puzzle.px, g.x - PLAYER_W);
          if (puzzle.lockedMessageCooldown <= 0) {
            puzzle.lockedMessageCooldown = 0.8;
            setFeedback($('stage-feedback'), '扉には鍵がかかっている。', 'fail');
          }
        } else {
          state.isRunning = true;
          if (Score.ProgressRepository && puzzle.floorData && puzzle.floorData.id) {
            Score.ProgressRepository.markCleared(puzzle.floorData.id);
          }
          if (!puzzle.usedAssist && state.difficulty !== 'easy') {
            state.challengeClearedCount += 1;
            setFeedback($('stage-feedback'), '✨ 自力突破！ボーナス獲得して次の階層へ！', 'success');
          } else {
            setFeedback($('stage-feedback'), 'ゴール到達！パズル突破おめでとう！', 'success');
          }
          schedule(function () {
            state.isRunning = false;
            advanceFloor();
          }, 900);
        }
      }

      syncPuzzlePositions();
    }

    puzzle.rafId = global.requestAnimationFrame(puzzleTick);
  }

  // ------------------------------------------------------------------
  // 5F ボス戦（難易度対応＋Date.now()基準の確実なカウントダウン）
  // ------------------------------------------------------------------
  function startBossBattle() {
    state.bossHp = BOSS_PHASES.length;
    state.bossPhaseIndex = 0;
    state.isRunning = false;
    $('chk-no-timer').checked = false;
    updateHud();
    // 先に画面表示を確定してからフェーズとタイマーを開始
    showScreen('screen-boss');
    loadBossPhase();
  }

  function updateBossHpText() {
    let dots = '';
    for (let i = 0; i < BOSS_PHASES.length; i++) {
      dots += i < state.bossHp ? '■' : '□';
    }
    $('boss-hp').textContent = 'HP ' + dots;
  }

  function findBossObject(phase, objId) {
    if (!phase || !Array.isArray(phase.objects)) return null;
    return (
      phase.objects.find(function (o) {
        return o.id === objId;
      }) || null
    );
  }

  function getCurrentBossTab(phase) {
    const obj = findBossObject(phase, bossState.selectedObjId);
    if (!obj || !Array.isArray(obj.tabs)) return null;
    return (
      obj.tabs.find(function (t) {
        return t.key === bossState.selectedTabKey;
      }) || obj.tabs[0]
    );
  }

  function loadBossPhase() {
    stopBossTimer();
    clearScheduled();

    const phase = BOSS_PHASES[state.bossPhaseIndex];
    if (!phase) {
      finishGame(true);
      return;
    }

    state.isRunning = false;
    bossState.values = {};
    bossState.slotValues = {};
    bossState.shuffledOptions = {};
    bossState.shuffledChoices = {};
    bossState.objEls = {};
    bossState.usedAssist = false;
    bossState.hintsRevealed = 0;

    phase.objects.forEach(function (obj) {
      obj.tabs.forEach(function (tab) {
        initTabData(bossState, obj.id, tab);
      });
    });

    bossState.selectedObjId = phase.defaultSelectedObjId || phase.objects[0].id;
    bossState.selectedTabKey = 'html';

    updateBossHpText();
    $('boss-warning').textContent = phase.warning;
    const bossVp = $('boss-viewport');
    if (bossVp) bossVp.classList.remove('anim-shake');
    if (bossInspector) bossInspector.setRunDisabled(false);

    setFeedback($('boss-feedback'), '時間内にコードで対処して「できた！」を押そう。', 'info');

    buildBossScene(phase);
    selectBossObject(bossState.selectedObjId, false);
    applyBossPreview(phase);
    startBossTimer();
  }

  function selectBossObject(objId, keepTabIfExists) {
    const phase = BOSS_PHASES[state.bossPhaseIndex];
    const obj = findBossObject(phase, objId);
    if (!obj) return;

    bossState.selectedObjId = obj.id;
    const sortedTabs = Inspector.getSortedTabs(obj);
    if (
      !keepTabIfExists ||
      !sortedTabs.some(function (t) {
        return t.key === bossState.selectedTabKey;
      })
    ) {
      bossState.selectedTabKey = sortedTabs[0] ? sortedTabs[0].key : 'html';
    }

    Object.keys(bossState.objEls).forEach(function (id) {
      const el = bossState.objEls[id];
      if (el) el.classList.toggle('is-selected-obj', id === obj.id);
    });

    renderBossInspector(phase);
  }

  function renderBossInspector(phase) {
    if (!phase || !bossInspector) return;
    bossInspector.render({
      objects: phase.objects,
      selectedObjId: bossState.selectedObjId,
      selectedTabKey: bossState.selectedTabKey,
      difficulty: state.difficulty,
      store: bossState,
      hints: phase.hints || [],
      hintsRevealed: bossState.hintsRevealed,
      isRunning: state.isRunning,
      runDisabled: state.isRunning
    });
  }

  function makeBossSelectable(el, objId, label) {
    el.classList.add('boss-selectable');
    el.title = label + '（クリックで選択）';
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (state.isRunning) return;
      selectBossObject(objId, false);
    });
    bossState.objEls[objId] = el;
  }

  function buildBossScene(phase) {
    const phaseId = phase.id;
    const vp = $('boss-viewport');
    vp.innerHTML = '';

    const topRow = document.createElement('div');
    topRow.className = 'boss-top-row';
    const boss = Assets.createElement('boss', { extraClass: 'boss-entity' });
    boss.id = 'boss-entity';
    if (phaseId === 'boss-counter') makeBossSelectable(boss, 'boss', 'ボス本体');
    const impactFx = document.createElement('div');
    impactFx.id = 'boss-impact-fx';
    impactFx.className = 'boss-impact-fx';
    impactFx.setAttribute('aria-hidden', 'true');
    topRow.appendChild(boss);
    topRow.appendChild(impactFx);
    vp.appendChild(topRow);

    if (phaseId === 'boss-hammer') {
      const arena = document.createElement('div');
      arena.className = 'boss-arena';
      arena.id = 'boss-arena';
      makeBossSelectable(arena, 'arena', '自機・配置エリア');

      const zone = document.createElement('div');
      zone.className = 'boss-danger-zone';
      zone.textContent = '危険';

      const hammer = Assets.createElement('hammer', { extraClass: 'boss-hammer' });
      hammer.id = 'boss-hammer';
      makeBossSelectable(hammer, 'hammer', '巨大ハンマー');

      const player = Assets.createElement('player');
      player.id = 'boss-player';
      player.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!state.isRunning) selectBossObject('arena', false);
      });

      arena.appendChild(zone);
      arena.appendChild(hammer);
      arena.appendChild(player);
      vp.appendChild(arena);
    } else if (phaseId === 'boss-scythe') {
      const scene = document.createElement('div');
      scene.className = 'boss-layer-scene';

      const shield = Assets.createElement('shield', { extraClass: 'boss-shield' });
      shield.id = 'boss-shield';
      makeBossSelectable(shield, 'shield', '盾ブロック');

      const player = Assets.createElement('player', { extraClass: 'boss-player-layer' });
      player.id = 'boss-player-layer';
      makeBossSelectable(player, 'player', '自機');

      const scythe = Assets.createElement('scythe', { extraClass: 'boss-scythe' });
      scythe.id = 'boss-scythe';
      makeBossSelectable(scythe, 'scythe', '横薙ぎの大鎌');

      const tag = document.createElement('span');
      tag.className = 'layer-tag';
      tag.id = 'boss-layer-tag';
      tag.textContent = '自機と盾のレイヤー';

      scene.appendChild(shield);
      scene.appendChild(player);
      scene.appendChild(scythe);
      scene.appendChild(tag);
      vp.appendChild(scene);
    } else if (phaseId === 'boss-laser') {
      const emitter = document.createElement('div');
      emitter.className = 'boss-emitter';
      emitter.id = 'boss-emitter';
      makeBossSelectable(emitter, 'emitter', 'レーザー放出口');

      const laser = Assets.createElement('laser', { extraClass: 'boss-laser-obj' });
      laser.id = 'boss-laser';
      makeBossSelectable(laser, 'laser', '追尾レーザー');

      emitter.appendChild(laser);
      vp.appendChild(emitter);
    } else if (phaseId === 'boss-curse') {
      const scene = document.createElement('div');
      scene.className = 'boss-curse-scene';

      const guardBtn = document.createElement('button');
      guardBtn.type = 'button';
      guardBtn.className = 'boss-guard-btn';
      guardBtn.id = 'boss-guard-btn';
      guardBtn.textContent = 'シールド起動';
      makeBossSelectable(guardBtn, 'guardBtn', 'シールドボタン');

      const curse = document.createElement('div');
      curse.className = 'boss-curse-film';
      curse.id = 'boss-curse';
      curse.textContent = '呪いの膜';
      makeBossSelectable(curse, 'curse', '呪いの膜');

      scene.appendChild(guardBtn);
      scene.appendChild(curse);
      vp.appendChild(scene);
    } else if (phaseId === 'boss-counter') {
      const scene = document.createElement('div');
      scene.className = 'boss-beam-scene';

      const turretWrap = document.createElement('div');
      turretWrap.className = 'boss-turret-wrap';
      turretWrap.id = 'boss-turret-wrap';
      const turret = Assets.createElement('turret');
      turret.id = 'boss-turret';

      const beam = document.createElement('div');
      beam.className = 'beam-shot';
      beam.id = 'boss-beam-shot';

      turretWrap.appendChild(turret);
      turretWrap.appendChild(beam);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'boss-turret-btn';
      btn.className = 'boss-turret-btn';
      btn.textContent = '反撃ビーム（LOCKED）';
      btn.disabled = false;
      makeBossSelectable(btn, 'turretBtn', '反撃ビームボタン');

      scene.appendChild(turretWrap);
      scene.appendChild(btn);
      vp.appendChild(scene);
    }
  }

  function applyBossPreview(phase) {
    const phaseId = phase.id;
    const vals = bossState.values;

    if (phaseId === 'boss-hammer') {
      const arena = $('boss-arena');
      const arenaPlayer = $('boss-player');
      if (arena) {
        arena.style.cssText = '';
        arena.style.display = 'flex';
        arena.style.justifyContent = 'center';
        const decls = extractCssDeclarations(vals['arena:css'] || '');
        if (decls) applySafeCssDeclarations(arena, decls);
        if (arenaPlayer) {
          const isFlexArena = global.getComputedStyle(arena).display === 'flex';
          arenaPlayer.style.margin = isFlexArena ? '0' : '0 auto';
        }
      }

      const hammer = $('boss-hammer');
      if (hammer) {
        const hCss = extractCssDeclarations(vals['hammer:css'] || '');
        const isNone = /display\s*:\s*none/i.test(hCss);
        renderImageHtmlState(hammer, vals['hammer:html'] || '', {
          defaultKey: 'hammer',
          cssDeclarations: hCss,
          mapSrc: function (src) {
            if (src.indexOf('pillow') >= 0) return 'pillow';
            if (src.indexOf('feather') >= 0) return 'feather';
            if (src.indexOf('rock') >= 0) return 'rock';
            if (src.indexOf('hammer') >= 0) return 'hammer';
            return 'brokenImg';
          }
        });
        hammer.classList.toggle('is-css-hidden', isNone);
      }
    } else if (phaseId === 'boss-scythe') {
      const player = $('boss-player-layer');
      const shield = $('boss-shield');
      const scythe = $('boss-scythe');
      const tag = $('boss-layer-tag');

      const pCss = extractCssDeclarations(vals['player:css'] || '');
      const sCss = extractCssDeclarations(vals['shield:css'] || '');
      const pZM = pCss.match(/z-index\s*:\s*(-?\d+)/i);
      const sZM = sCss.match(/z-index\s*:\s*(-?\d+)/i);
      const playerZ = pZM ? parseInt(pZM[1], 10) : 10;
      const shieldZ = sZM ? parseInt(sZM[1], 10) : 5;
      const pStatic = /position\s*:\s*static/i.test(pCss);
      const sStatic = /position\s*:\s*static/i.test(sCss);
      const pOpMatch = pCss.match(/opacity\s*:\s*(-?[0-9.]+)/i);

      if (player) {
        player.style.position = pStatic ? 'static' : 'relative';
        player.style.zIndex = pStatic ? 'auto' : String(playerZ);
        if (pOpMatch) {
          const parsedOp = parseFloat(pOpMatch[1]);
          player.style.opacity = Number.isFinite(parsedOp) ? String(Math.max(0, Math.min(1, parsedOp))) : '';
        } else {
          player.style.opacity = '';
        }
        player.classList.toggle('is-behind-shield', !pStatic && !sStatic && playerZ < shieldZ);
      }
      if (shield) {
        shield.style.position = sStatic ? 'static' : 'absolute';
        shield.style.zIndex = sStatic ? 'auto' : String(shieldZ);
      }
      const scCss = extractCssDeclarations(vals['scythe:css'] || '');
      const scZM = scCss.match(/z-index\s*:\s*(-?\d+)/i);
      const scStatic = /position\s*:\s*static/i.test(scCss);
      const scytheZ = scZM ? parseInt(scZM[1], 10) : 7;
      const scTagInfo = parseHtmlTag(vals['scythe:html'] || '');
      const scIsRock = scTagInfo.tag === 'img' && /rock/i.test(scTagInfo.attrs.src || '');
      if (scythe) {
        const isNone = /display\s*:\s*none/i.test(scCss);
        renderImageHtmlState(scythe, vals['scythe:html'] || '', {
          defaultKey: 'scythe',
          cssDeclarations: scCss,
          mapSrc: function (src) {
            if (src.indexOf('flower') >= 0) return 'flower';
            if (src.indexOf('paper') >= 0) return 'paper';
            if (src.indexOf('rock') >= 0) return 'rock';
            if (src.indexOf('scythe') >= 0) return 'scythe';
            return 'brokenImg';
          }
        });
        scythe.dataset.isRock = scIsRock ? '1' : '';
        scythe.classList.toggle('is-css-hidden', isNone);
      }
      if (tag) {
        const scBehind = !!scZM && !sStatic && !scStatic && scytheZ < shieldZ;
        const behind = !pStatic && !sStatic && playerZ < shieldZ;
        if (sStatic || pStatic || scStatic) {
          tag.textContent = 'position: static では重なり順が無効';
        } else if (scBehind) {
          tag.textContent = (scIsRock ? '大岩' : '大鎌') + '：盾の後ろ（別レイヤー）';
        } else {
          tag.textContent = behind ? '自機：盾の後ろ' : '自機：盾の前';
        }
      }
    } else if (phaseId === 'boss-laser') {
      const emitter = $('boss-emitter');
      const laser = $('boss-laser');
      if (emitter) {
        emitter.style.cssText = '';
        applySafeCssDeclarations(emitter, extractCssDeclarations(vals['emitter:css'] || ''));
      }
      if (laser) {
        const lsCss = extractCssDeclarations(vals['laser:css'] || '');
        const isNone = extractLastCssValue(lsCss, 'display').toLowerCase() === 'none';
        renderImageHtmlState(laser, vals['laser:html'] || '', {
          defaultKey: 'laser',
          cssDeclarations: lsCss,
          mapSrc: function (src) {
            if (src.indexOf('mirror') >= 0) return 'mirror';
            if (src.indexOf('rock') >= 0) return 'rock';
            if (src.indexOf('laser') >= 0) return 'laser';
            return 'brokenImg';
          }
        });
        const lsTagInfo = parseHtmlTag(vals['laser:html'] || '');
        const lsIsMirror = lsTagInfo.tag === 'img' && /mirror/i.test(lsTagInfo.attrs.src || '');
        laser.classList.toggle('is-css-hidden', isNone);
        laser.classList.toggle('is-mirror', lsIsMirror);
      }
    } else if (phaseId === 'boss-curse') {
      const curse = $('boss-curse');
      const guardBtn = $('boss-guard-btn');
      const cCss = extractCssDeclarations(vals['curse:css'] || '');
      const gCss = extractCssDeclarations(vals['guardBtn:css'] || '');
      if (curse) {
        curse.style.cssText = '';
        applySafeCssDeclarations(curse, cCss);
        const cGone = extractLastCssValue(cCss, 'display').toLowerCase() === 'none';
        curse.classList.toggle('is-css-hidden', cGone);
      }
      if (guardBtn) {
        guardBtn.style.cssText = '';
        applySafeCssDeclarations(guardBtn, gCss);
      }
    } else if (phaseId === 'boss-counter') {
      const btn = $('boss-turret-btn');
      if (btn) {
        const btnHtml = String(vals['turretBtn:html'] || '');
        const btnTag = parseHtmlTag(btnHtml);
        if (btnTag.tag !== 'button') {
          btn.classList.add('is-not-button');
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.opacity = '';
          btn.textContent = '<' + (btnTag.tag || '?') + '>反撃ビーム</' + (btnTag.tag || '?') + '>（押せない）';
        } else {
          btn.classList.remove('is-not-button');
          const btnAttrs = btnTag.attrs || {};
          const unlocked =
            !Object.prototype.hasOwnProperty.call(btnAttrs, 'disabled') &&
            !Object.prototype.hasOwnProperty.call(btnAttrs, 'enabled') &&
            !Object.prototype.hasOwnProperty.call(btnAttrs, 'readonly');
          btn.style.background = unlocked ? '#2563eb' : '#475569';
          btn.style.borderColor = unlocked ? '#60a5fa' : '#64748b';
          btn.style.opacity = unlocked ? '1' : '0.75';
          btn.textContent = unlocked ? '反撃ビーム（READY!）' : '反撃ビーム（LOCKED）';
        }
      }

      const boss = $('boss-entity');
      if (boss) {
        const bCss = extractCssDeclarations(vals['boss:css'] || '');
        const isNone = /display\s*:\s*none/i.test(bCss);
        renderImageHtmlState(boss, vals['boss:html'] || '', {
          defaultKey: 'boss',
          cssDeclarations: bCss,
          mapSrc: function (src) {
            if (src.indexOf('slime') >= 0) return 'slime';
            if (src.indexOf('chick') >= 0) return 'chick';
            if (src.indexOf('rock') >= 0) return 'rock';
            if (src.indexOf('dragon') >= 0 || src.indexOf('boss') >= 0) return 'boss';
            return 'brokenImg';
          }
        });
        boss.classList.toggle('is-css-hidden', isNone);
        boss.classList.remove('is-vanished');
      }
    }
  }

  function startBossTimer() {
    stopBossTimer();
    const maxSec = BOSS_TIME_BY_DIFF[state.difficulty] || 25;
    state.bossTimerMax = maxSec;
    state.bossTimeLeft = maxSec;
    state.bossLastTickMs = Date.now();
    renderBossTimer();

    state.bossTimerId = global.setInterval(function () {
      const now = Date.now();
      const dtSec = Math.min(0.5, Math.max(0, (now - state.bossLastTickMs) / 1000));
      state.bossLastTickMs = now;

      if (state.currentScreen !== 'screen-boss' || state.isRunning || $('chk-no-timer').checked) {
        return;
      }

      state.bossTimeLeft = Math.max(0, state.bossTimeLeft - dtSec);
      renderBossTimer();

      if (state.bossTimeLeft <= 0) {
        stopBossTimer();
        // 時間切れ時にも現在のコード状態で攻撃＆判定を実行する
        runBossPhase(true);
      }
    }, 100);
  }

  function renderBossTimer() {
    const noTimer = $('chk-no-timer').checked;
    $('boss-timer-text').textContent = noTimer ? '停止中' : state.bossTimeLeft.toFixed(1) + 's';
    const pct = noTimer ? 100 : Math.max(0, (state.bossTimeLeft / Math.max(1, state.bossTimerMax)) * 100);
    $('boss-timer-bar').style.width = pct + '%';
  }

  function runBossPhase(isTimeout) {
    if (state.isRunning) return;
    stopBossTimer();
    state.isRunning = true;
    if (bossInspector) bossInspector.setRunDisabled(true);

    const phase = BOSS_PHASES[state.bossPhaseIndex];
    const fb = $('boss-feedback');
    const bossEl = $('boss-entity');
    const impactFx = $('boss-impact-fx');
    const result = phase.evaluate(bossState.values, CodeHelpers);

    if (isTimeout && !result.ok) {
      result.msg = '時間切れ！' + result.msg;
    }

    if (
      phase.id === 'boss-hammer' &&
      result.method !== 'not-img' &&
      result.method !== 'vanish' &&
      result.method !== 'shrink'
    ) {
      const hammer = $('boss-hammer');
      if (hammer) hammer.classList.add(result.ok && result.method === 'swap' ? 'is-soft-hit' : 'is-striking');
    } else if (
      phase.id === 'boss-scythe' &&
      result.method !== 'not-img' &&
      result.method !== 'vanish' &&
      result.method !== 'shrink'
    ) {
      const scythe = $('boss-scythe');
      if (scythe) {
        if (result.ok && result.method === 'swap') {
          scythe.classList.add('is-soft-hit');
        } else {
          scythe.classList.add('is-sweeping');
          if (result.hitKind === 'rock') scythe.classList.add('is-rolling');
        }
      }
    } else if (phase.id === 'boss-laser') {
      const laser = $('boss-laser');
      if (laser && result.method !== 'vanish' && result.method !== 'shrink') {
        laser.classList.add(result.ok && result.method === 'swap' ? 'is-reflecting' : 'is-firing');
      }
    } else if (phase.id === 'boss-curse') {
      const curse = $('boss-curse');
      const guardBtn = $('boss-guard-btn');
      if (result.ok) {
        if (curse && result.method !== 'vanish') curse.classList.add('is-passed');
        if (guardBtn) guardBtn.classList.add('is-activated');
      }
    } else if (phase.id === 'boss-counter' && result.ok && result.method === 'beam') {
      const beam = $('boss-beam-shot');
      const turret = $('boss-turret');
      if (beam && turret && bossEl) {
        const tRect = turret.getBoundingClientRect();
        const bRect = bossEl.getBoundingClientRect();
        const dx = (bRect.left + bRect.width / 2) - (tRect.left + tRect.width / 2);
        const dy = (bRect.top + bRect.height / 2) - (tRect.top + tRect.height / 2);
        const len = Math.max(80, Math.round(Math.hypot(dx, dy)));
        const angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
        beam.style.setProperty('--beam-len', len + 'px');
        beam.style.setProperty('--beam-angle', angleDeg.toFixed(2) + 'deg');
      }
      if (beam) beam.classList.add('is-firing');
      schedule(function () {
        if (impactFx) impactFx.classList.add('is-beam-impact');
        if (bossEl) bossEl.classList.add('is-beam-hit');
      }, 200);
    }

    schedule(function () {
      if (result.ok) {
        state.bossHp -= 1;
        updateBossHpText();
        const isBeamSuccess = phase.id === 'boss-counter' && result.method === 'beam';
        const isHiddenBoss =
          phase.id === 'boss-counter' &&
          (result.method === 'shrink' || result.method === 'vanish' || result.method === 'not-img');
        if (!isBeamSuccess) {
          if (isHiddenBoss) {
            const topRow = bossEl ? bossEl.parentElement : null;
            if (topRow) topRow.classList.add('anim-shake');
          } else if (bossEl) {
            bossEl.classList.add('anim-hit', 'anim-shake');
          }
        }
        if (impactFx && !impactFx.classList.contains('is-beam-impact')) {
          impactFx.classList.add('is-counter-impact');
        }
        const bonusTag = !bossState.usedAssist && state.difficulty !== 'easy' ? '（✨ ノーアシスト突破！）' : '';
        if (!bossState.usedAssist && state.difficulty !== 'easy') state.challengeClearedCount += 1;
        setFeedback(fb, (isTimeout ? 'ギリギリ間に合った！ ' : '') + result.msg + bonusTag, 'success');

        schedule(function () {
          state.bossPhaseIndex += 1;
          if (state.bossHp <= 0 || state.bossPhaseIndex >= BOSS_PHASES.length) {
            if (Score.ProgressRepository) Score.ProgressRepository.markCleared('final-boss');
            state.floorsCleared += 1;
            finishGame(true);
          } else {
            loadBossPhase();
          }
        }, 1100);
      } else {
        state.hp -= 1;
        state.mistakeCount += 1;
        updateHud();
        $('boss-viewport').classList.add('anim-shake');
        setFeedback(fb, result.msg, 'fail');

        schedule(function () {
          $('boss-viewport').classList.remove('anim-shake');
          if (state.hp <= 0) finishGame(false);
          else loadBossPhase();
        }, 1300);
      }
    }, 450);
  }

  // ------------------------------------------------------------------
  // リザルト & ランキング
  // ------------------------------------------------------------------
  function finishGame(cleared) {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();
    state.isRunning = false;

    const clearTimeSec = getElapsedSec();
    const scoreData = Score.calculateScore({
      cleared: cleared,
      hpLeft: state.hp,
      maxHp: MAX_HP,
      clearTimeSec: clearTimeSec,
      challengeClearedCount: state.challengeClearedCount,
      mistakeCount: state.mistakeCount,
      floorsCleared: state.floorsCleared,
      totalFloors: TOTAL_FLOORS
    });

    state.lastResult = {
      cleared: cleared,
      hpLeft: state.hp,
      clearTimeSec: clearTimeSec,
      score: scoreData.total,
      rank: scoreData.rank
    };
    state.scoreSaved = false;

    $('result-kicker').textContent = cleared ? (state.isPracticeJump ? 'STAGE CLEAR!' : 'ALL CLEAR!') : 'GAME OVER';
    $('result-title').textContent = cleared
      ? (state.isPracticeJump
        ? 'クリアおめでとう！（途中開始・ランキング対象外）'
        : '全' + COURSE.length + '階層クリアおめでとう！')
      : 'また挑戦してリベンジしよう！';

    const rankEl = $('result-rank');
    rankEl.textContent = scoreData.rank;
    rankEl.className = 'result-rank rank-' + scoreData.rank.toLowerCase();

    $('result-score').textContent = String(scoreData.total);
    $('result-breakdown').textContent =
      '基本 ' + scoreData.breakdown.base +
      ' ＋ HP ' + scoreData.breakdown.hp +
      ' ＋ タイム ' + scoreData.breakdown.time +
      ' ＋ ボーナス ' + scoreData.breakdown.bonus +
      '（難易度 ' + DIFF_LABELS[state.difficulty] + '・残りHP ' + state.hp + '/' + MAX_HP + '・タイム ' + Score.formatTime(clearTimeSec) + '）';

    const saveMsg = $('ranking-save-msg');
    if (state.isPracticeJump) {
      saveMsg.textContent = '※ 途中ステージからの開始のため、ランキング登録は対象外です（1F から挑戦すると登録できます）。';
      saveMsg.className = 'save-msg';
      $('btn-save-score').disabled = true;
    } else {
      saveMsg.textContent = '';
      saveMsg.className = 'save-msg';
      $('btn-save-score').disabled = false;
    }
    $('input-nickname').value = '';

    renderRankingList($('ranking-list'));
    showScreen('screen-result');
  }

  async function renderRankingList(targetEl) {
    const list = await Score.ScoreRepository.getTopScores();
    targetEl.innerHTML = '';

    if (!list.length) {
      const empty = document.createElement('li');
      empty.className = 'ranking-empty';
      empty.textContent = 'まだ記録がありません。最初の1人になってみよう！';
      targetEl.appendChild(empty);
      return;
    }

    list.forEach(function (item, idx) {
      const li = document.createElement('li');
      li.className = 'ranking-row';

      const pos = document.createElement('span');
      pos.className = 'ranking-pos';
      pos.textContent = idx + 1 + '位';

      const name = document.createElement('span');
      name.className = 'ranking-name';
      name.textContent = item.nickname;

      const score = document.createElement('span');
      score.className = 'ranking-score';
      score.textContent = item.score + '点';

      const safeRankKey = ['s', 'a', 'b', 'c'].indexOf(String(item.rank || '').toLowerCase()) >= 0
        ? String(item.rank).toLowerCase()
        : 'c';
      const badge = document.createElement('span');
      badge.className = 'ranking-badge rank-' + safeRankKey;
      badge.textContent = safeRankKey.toUpperCase();

      const time = document.createElement('span');
      time.className = 'ranking-time';
      time.textContent = Score.formatTime(item.clearTimeSec);

      li.appendChild(pos);
      li.appendChild(name);
      li.appendChild(score);
      li.appendChild(badge);
      li.appendChild(time);
      targetEl.appendChild(li);
    });
  }

  // ------------------------------------------------------------------
  // キーボード & バーチャル十字キー入力
  // ------------------------------------------------------------------
  function isTypingFocused() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function mapKeyToDir(key) {
    const k = String(key || '').toLowerCase();
    if (k === 'w' || k === 'arrowup') return 'up';
    if (k === 's' || k === 'arrowdown') return 'down';
    if (k === 'a' || k === 'arrowleft') return 'left';
    if (k === 'd' || k === 'arrowright') return 'right';
    return null;
  }

  function bindMovementInputs() {
    global.addEventListener('keydown', function (e) {
      if (state.currentScreen !== 'screen-stage' || isTypingFocused()) return;
      const dir = mapKeyToDir(e.key);
      if (dir) {
        e.preventDefault();
        puzzle.keys[dir] = true;
      }
    });

    global.addEventListener('keyup', function (e) {
      const dir = mapKeyToDir(e.key);
      if (dir) puzzle.keys[dir] = false;
    });

    global.addEventListener('blur', function () {
      puzzle.keys.up = false;
      puzzle.keys.down = false;
      puzzle.keys.left = false;
      puzzle.keys.right = false;
    });

    document.querySelectorAll('.dpad-btn').forEach(function (btn) {
      const dir = btn.dataset.dir;
      if (!dir) return;

      const press = function (e) {
        e.preventDefault();
        puzzle.keys[dir] = true;
        btn.classList.add('is-pressed');
      };
      const release = function () {
        puzzle.keys[dir] = false;
        btn.classList.remove('is-pressed');
      };

      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });
  }

  // ------------------------------------------------------------------
  // イベント配線（すべて on() / safeCall() 経由で null 安全化）
  // ------------------------------------------------------------------
  function bindEvents() {
    // btn-force-reload は js/boot.js で配線済み（重複防止）

    // タイトル画面：難易度選択
    document.querySelectorAll('.diff-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const diff = btn.dataset.diff;
        if (!diff) return;
        state.difficulty = diff;
        document.querySelectorAll('.diff-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      });
    });

    on('btn-start', 'click', function () {
      safeCall('ゲーム開始', startNewGame);
    });
    on('btn-open-stage-select', 'click', function () {
      safeCall('ステージ選択表示', openStageSelectScreen);
    });
    on('btn-stage-select-back', 'click', returnToTitle);
    on('btn-home', 'click', returnToTitle);
    on('btn-result-home', 'click', returnToTitle);
    on('btn-retry', 'click', function () {
      safeCall('ゲーム再開', startNewGame);
    });

    on('btn-open-ranking', 'click', function () {
      renderRankingList($('ranking-only-list'));
      showScreen('screen-ranking-only');
    });
    on('btn-ranking-back', 'click', returnToTitle);

    // パズル・ボス戦 共通インスペクタコンポーネント初期化（使い回し）
    puzzleInspector = Inspector.create({
      mountEl: $('puzzle-inspector-mount'),
      ariaLabel: 'ステージ内オブジェクト一覧',
      showReset: true,
      showRun: true,
      runLabel: '反映（' + PUZZLE_FREE_APPLIES + '）',
      runBtnClass: 'btn btn-run btn-apply-puzzle',
      onSelectObject: function (id) {
        selectPuzzleObject(id, false);
      },
      onSelectTab: function (tabKey) {
        if (state.isRunning) return;
        puzzle.selectedTabKey = tabKey;
        renderPuzzleInspector();
      },
      onChange: function () {
        if (state.difficulty === 'easy') {
          puzzle.appliedValues = Object.assign({}, puzzle.values);
          puzzle.hasPendingChanges = false;
          syncPuzzleVisuals();
        } else {
          puzzle.hasPendingChanges = hasPuzzlePendingDiff();
          updatePuzzleApplyBadge();
          // DOM再生成を避け、ボタン状態のみ軽量更新（フォーカス・カーソル位置・IME・貼付演出を維持）
          puzzleInspector.updateRunState({
            runVisible: true,
            runLabel: puzzle.applyLeft > 0 ? '反映（' + puzzle.applyLeft + '）' : '反映（HP-1）',
            runHighlight: puzzle.hasPendingChanges,
            runDanger: puzzle.applyLeft <= 0,
            runDisabled: state.isRunning
          });
        }
      },
      onPasted: function (val) {
        if (state.difficulty === 'easy') {
          setFeedback($('stage-feedback'), '「' + val + '」を貼り付けました', 'success');
        } else {
          setFeedback($('stage-feedback'), '「' + val + '」を貼り付けました（「反映」で適用）', 'info');
        }
      },
      onHint: function () {
        if (!puzzle.floorData) return;
        const hints = puzzle.floorData.puzzle.hints || [];
        if (puzzle.hintsRevealed < hints.length) {
          puzzle.hintsRevealed += 1;
          puzzle.usedAssist = true;
        }
        puzzleInspector.setHints(hints, puzzle.hintsRevealed);
      },
      onReset: function () {
        if (state.isRunning || !puzzle.floorData) return;
        safeCall('パズルリセット', function () {
          startPuzzleStage(puzzle.floorData, { keepApplies: true });
        });
      },
      onRun: function () {
        safeCall('パズルコード反映', applyPuzzleChanges);
      }
    });

    bossInspector = Inspector.create({
      mountEl: $('boss-inspector-mount'),
      ariaLabel: 'ボス戦オブジェクト一覧',
      showReset: false,
      showRun: true,
      runLabel: 'できた！（実行）',
      runBtnClass: 'btn btn-run btn-run-boss',
      onSelectObject: function (id) {
        selectBossObject(id, false);
      },
      onSelectTab: function (tabKey) {
        const phase = BOSS_PHASES[state.bossPhaseIndex];
        if (!phase || state.isRunning) return;
        bossState.selectedTabKey = tabKey;
        renderBossInspector(phase);
      },
      onChange: function () {
        const phase = BOSS_PHASES[state.bossPhaseIndex];
        if (phase) applyBossPreview(phase);
      },
      onPasted: function (val) {
        setFeedback($('boss-feedback'), '📋 「' + val + '」を貼り付けて反映しました！', 'success');
      },
      onHint: function () {
        const phase = BOSS_PHASES[state.bossPhaseIndex];
        if (!phase) return;
        const hints = phase.hints || [];
        if (bossState.hintsRevealed < hints.length) {
          bossState.hintsRevealed += 1;
          bossState.usedAssist = true;
        }
        bossInspector.setHints(hints, bossState.hintsRevealed);
      },
      onRun: function () {
        safeCall('ボス戦判定', function () {
          runBossPhase(false);
        });
      }
    });

    // ボス画面（時間停止トグル）
    on('chk-no-timer', 'change', function () {
      state.bossLastTickMs = Date.now();
      renderBossTimer();
    });

    // ランキング登録
    on('ranking-form', 'submit', async function (e) {
      e.preventDefault();
      if (!state.lastResult || state.scoreSaved || state.isPracticeJump) return;

      const msgEl = $('ranking-save-msg');
      const nicknameEl = $('input-nickname');
      const nickname = nicknameEl ? nicknameEl.value.trim() : '';

      try {
        await Score.ScoreRepository.saveScore({
          nickname: nickname,
          score: state.lastResult.score,
          rank: state.lastResult.rank,
          hpLeft: state.lastResult.hpLeft,
          clearTimeSec: state.lastResult.clearTimeSec,
          cleared: state.lastResult.cleared
        });
        state.scoreSaved = true;
        const saveBtn = $('btn-save-score');
        if (saveBtn) saveBtn.disabled = true;
        if (msgEl) {
          msgEl.className = 'save-msg';
          msgEl.textContent = '「' + nickname + '」さんの記録を保存しました！';
        }
        renderRankingList($('ranking-list'));
      } catch (err) {
        if (msgEl) {
          msgEl.className = 'save-msg is-error';
          msgEl.textContent = err && err.message ? err.message : '保存に失敗しました。';
        }
      }
    });

    global.addEventListener('resize', function () {
      if (state.currentScreen === 'screen-stage' && puzzle.floorData && puzzle.floorData.id === 'f2-font-size') {
        syncPuzzleVisuals();
      }
    });

    bindMovementInputs();
  }

  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    safeCall('イベント初期化', bindEvents);
  }

  if (document.readyState === 'loading') {
    global.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
