/**
 * CodeQuest（仮） v0.30
 * --------------------------------------------------------------------
 * - シナリオ：ダイアゴナルラン 10F → 1F 脱出（Undertale 風ドット絵紙芝居＋Web Audio SE）
 * - 構成：層別ランダム 9パズル（基礎10F〜8F → 応用7F〜5F → 実務4F〜2F）＋1F 講師陣最終実技
 * - 初回プレイ：10F がチュートリアル固定＋9F〜8F 基礎2問＋応用3問＋実務3問＋1F 講師陣実技
 * - 解法アチーブメント：各ステージ最大3解法を記録し、アチーブメント画面で見返せる
 * - セキュリティ原則：CSP準拠、textContent のみで DOM 生成、CSS 許可リスト適用
 */
(function (global) {
  const CodeQuest = global.CodeQuest;
  const Assets = CodeQuest.Assets;
  const Sound = CodeQuest.Sound || null;
  const Score = CodeQuest.Score;
  const Inspector = CodeQuest.Inspector;
  const Achievements = CodeQuest.Achievements;
  const Data = CodeQuest.Data || {};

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
  const COURSE_LABELS = {
    htmlcss: '1周目 HTML/CSS',
    bootstrap: '2周目 Bootstrap'
  };

  // 仮想ステージ論理サイズ
  const STAGE_W = 400;
  const STAGE_H = 220;
  const PLAYER_W = 34;
  const PLAYER_H = 34;
  const PLAYER_SPEED = 135;

  // ------------------------------------------------------------------
  // 共通ユーティリティ（シャッフル・安全な HTML/CSS/Bootstrap 解析）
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
   * 【セキュリティ対策】HTMLタグ（<...>）を変化がなくなるまで繰り返し除去する。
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

  function extractCssDeclarations(code) {
    const noComments = stripCssComments(code);
    const braceMatch = noComments.match(/\{([^}]*)\}/);
    return (braceMatch ? braceMatch[1] : noComments).trim();
  }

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
   */
  const SAFE_CSS_PROPS = Object.freeze({
    display: true,
    opacity: true,
    visibility: true,
    overflow: true,
    'overflow-x': true,
    'overflow-y': true,
    'white-space': true,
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
    'justify-self': true,
    'align-items': true,
    'align-content': true,
    'align-self': true,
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
    'pointer-events': true,
    'box-sizing': true,
    'word-break': true
  });

  const UNSAFE_CSS_VALUE_RE = /\\|url\s*\(|image\s*\(|image-set\s*\(|cross-fade\s*\(|element\s*\(|expression\s*\(|src\s*\(|paint\s*\(|@import|javascript:|vbscript:/i;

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
      if (!Object.prototype.hasOwnProperty.call(SAFE_CSS_PROPS, prop)) continue;
      const val = item
        .slice(colonIdx + 1)
        .replace(/\s*!important\s*$/i, '')
        .trim();
      // セミコロン抜け（改行／空白越しに次の宣言 prop: が混入）や危険CSS値を弾く
      if (!val || /[\r\n]\s*[a-z-]+\s*:|\s+[a-z][a-z-]+\s*:/i.test(val) || UNSAFE_CSS_VALUE_RE.test(val)) continue;
      if (prop === 'position' && !/^(static|relative|absolute)$/i.test(val)) continue;
      el.style.setProperty(prop, val);
    }
  }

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

  /**
   * 詳細度（#id > .class > tag）と後勝ち順を考慮して最終CSSプロパティ値を解決する。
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
          if (!Object.prototype.hasOwnProperty.call(SAFE_CSS_PROPS, prop)) return;
          const val = d.slice(ci + 1).replace(/\s*!important\s*$/i, '').trim();
          if (!val || /[\r\n]\s*[a-z-]+\s*:|\s+[a-z][a-z-]+\s*:/i.test(val) || UNSAFE_CSS_VALUE_RE.test(val)) return;
          if (prop === 'position' && !/^(static|relative|absolute)$/i.test(val)) return;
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

  /** 色文字列が緑系か簡易判定する */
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

  function extractImgSrc(code) {
    const noComments = stripHtmlComments(code);
    const m = noComments.match(/<img\b[^>]*\bsrc\s*=\s*["']?([^"'\s>]+)["']?/i);
    return m ? m[1].trim() : '';
  }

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
    return /^[ー\-－―─━=＝_＿]+$/.test(trimmed);
  }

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

  function parseHtmlClasses(code) {
    const parsed = parseHtmlTag(code);
    const raw = parsed && parsed.attrs && parsed.attrs.class ? String(parsed.attrs.class) : '';
    if (!raw.trim()) return [];
    return raw
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
  }

  function hasClass(code, className) {
    const target = String(className || '').trim().toLowerCase();
    if (!target) return false;
    return parseHtmlClasses(code).indexOf(target) >= 0;
  }

  function isCommentedOut(code) {
    const raw = String(code || '').trim();
    if (!raw) return false;
    if (raw.indexOf('<!--') < 0 || raw.indexOf('-->') < 0) return false;
    return stripHtmlComments(raw).trim() === '';
  }

  function renderImageHtmlState(el, htmlCode, opts) {
    const parsed = parseHtmlTag(htmlCode);
    if (!el) return parsed;

    el.style.cssText = '';

    if (parsed.tag !== 'img') {
      el.dataset.htmlKind = 'non-img';
      el.dataset.asset = 'non-img';
      el.classList.remove('has-sprite');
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
        const def = Object.prototype.hasOwnProperty.call(Assets.DEFINITIONS, key) ? Assets.DEFINITIONS[key] : null;
        if (def && (!def.imgUrl || !el.classList.contains('has-sprite'))) {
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
    stripCssComments: stripCssComments,
    stripHtmlComments: stripHtmlComments,
    extractCss: extractCssDeclarations,
    extractCssForSelector: extractCssForSelector,
    extractLastCssValue: extractLastCssValue,
    extractImgSrc: extractImgSrc,
    extractInnerText: extractInnerText,
    parseHtmlTag: parseHtmlTag,
    parseHtmlClasses: parseHtmlClasses,
    hasClass: hasClass,
    isCommentedOut: isCommentedOut,
    evaluateUnclosedWallHtml: evaluateUnclosedWallHtml,
    resolveSpecificityCss: resolveSpecificityCss,
    isGreenColorValue: isGreenColorValue,
    isGlassOpened: function () {
      return !!puzzle.glassOpened;
    }
  };
  CodeQuest.CodeHelpers = CodeHelpers;

  // ------------------------------------------------------------------
  // ゲーム全体ステート（動的コース生成・周回・アチーブメント連動）
  // ------------------------------------------------------------------
  const state = {
    courseKey: 'htmlcss', // 'htmlcss' | 'bootstrap'
    isTutorialOnly: false,
    difficulty: 'normal',
    course: [],           // 今回のランで抽選された全10階層（または単体チュートリアル）
    bossPhases: [],       // 今回のボス戦で抽選された3フェーズ
    floorIndex: 0,
    hp: MAX_HP,
    bossHp: 3,
    bossPhaseIndex: 0,
    challengeClearedCount: 0,
    mistakeCount: 0,
    floorsCleared: 0,
    startTimeMs: 0,
    totalTimerId: null,
    bossTimerId: null,
    bossTimeLeft: 25,
    bossTimerMax: 25,
    bossLastTickMs: 0,
    currentScreen: 'screen-title',
    achFilter: 'all',
    isRunning: false,
    lastResult: null,
    scoreSaved: false,
    runDiscoveries: [],
    timeouts: []
  };

  const puzzle = {
    floorData: null,
    px: 0,
    py: 0,
    hasKey: false,
    doorOpen: false,
    glassOpened: false,
    evalState: null,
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
    goalEl: null,
    facing: 'down',
    walkAnimTime: 0,
    walkFrame: 0,
    lastPoseKey: ''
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

  const storyState = {
    courseKey: 'htmlcss',
    pages: [],
    index: 0,
    startAfter: false,
    fullText: '',
    shownLen: 0,
    isTyping: false,
    typingTimerId: null
  };

  // クリア解説オーバーレイ状態（自動遷移を廃止し、タップ／クリックで次へ進む）
  const clearOverlayState = {
    activeKind: null, // 'puzzle' | 'boss' | null
    readyAtMs: 0,
    onProceed: null
  };

  let puzzleInspector = null;
  let bossInspector = null;

  // ------------------------------------------------------------------
  // 層別ランダムコース生成（10F〜8F 基礎 → 7F〜5F 応用 → 4F〜2F 実務 → 1F 講師陣実技）
  // ------------------------------------------------------------------
  const STAGE_TIERS = Object.assign(Object.create(null), {
    htmlcss: {
      1: ['hc-01-door-key', 'hc-03-unclosed-tag', 'hc-05-comment-trap', 'hc-06-button-gate', 'hc-13-password-vault', 'hc-19-selector-typo', 'hc-20-br-wrap', 'hc-21-list-order', 'hc-22-div-group'],
      2: ['hc-02-bridge-size', 'hc-04-traffic-signal', 'hc-07-flex-switch', 'hc-08-overflow-flood', 'hc-09-gap-spikes', 'hc-14-nowrap-bridge', 'hc-17-border-box-floor'],
      3: ['hc-10-zindex-key', 'hc-11-rotate-ladder', 'hc-12-round-boulder', 'hc-15-pointer-glass', 'hc-16-specificity-lock', 'hc-18-combo-debug']
    },
    bootstrap: {
      1: ['bs-01-display-none', 'bs-04-signal-bg', 'bs-05-overflow-flood', 'bs-09-button-gate'],
      2: ['bs-02-flex-switch', 'bs-03-grid-bridge', 'bs-06-gap-spikes', 'bs-10-nowrap-bridge'],
      3: ['bs-07-zindex-key', 'bs-08-round-boulder', 'bs-11-align-lift', 'bs-12-order-path']
    }
  });

  function pickTieredPuzzles(pool, courseKey, counts) {
    const tiers = STAGE_TIERS[courseKey] || { 1: [], 2: [], 3: [] };
    const picked = [];
    const usedIds = Object.create(null);

    function pickFrom(list, count) {
      const shuffled = shuffleArray(list);
      let taken = 0;
      for (let i = 0; i < shuffled.length && taken < count; i++) {
        const item = shuffled[i];
        if (!item || usedIds[item.id]) continue;
        usedIds[item.id] = true;
        picked.push(item);
        taken += 1;
      }
      return taken;
    }

    [1, 2, 3].forEach(function (tierNum, idx) {
      const need = counts[idx] || 0;
      if (need <= 0) return;
      const ids = Array.isArray(tiers[tierNum]) ? tiers[tierNum] : [];
      const tierPool = pool.filter(function (p) {
        return p && ids.indexOf(p.id) >= 0;
      });
      const got = pickFrom(tierPool, need);
      // もし Tier 定義に漏れ・不足があっても残りプールから安全に補完する
      if (got < need) {
        pickFrom(pool, need - got);
      }
    });

    return picked;
  }

  function buildCourseForRun(courseKey, tutorialOnly) {
    if (tutorialOnly && Data.TUTORIAL) {
      return [{ type: 'puzzle', floorData: Data.TUTORIAL }];
    }

    const steps = [];
    if (courseKey === 'bootstrap') {
      const pool = Array.isArray(Data.BOOTSTRAP_PUZZLES) ? Data.BOOTSTRAP_PUZZLES : [];
      pickTieredPuzzles(pool, 'bootstrap', [3, 3, 3]).forEach(function (p) {
        steps.push({ type: 'puzzle', floorData: p });
      });
      steps.push({ type: 'boss', courseKey: 'bootstrap' });
      return steps;
    }

    const hcPool = Array.isArray(Data.HTML_CSS_PUZZLES) ? Data.HTML_CSS_PUZZLES : [];
    const needTutorialFirst = !!(Achievements && !Achievements.isTutorialCompleted() && Data.TUTORIAL);
    if (needTutorialFirst) {
      steps.push({ type: 'puzzle', floorData: Data.TUTORIAL });
      pickTieredPuzzles(hcPool, 'htmlcss', [2, 3, 3]).forEach(function (p) {
        steps.push({ type: 'puzzle', floorData: p });
      });
    } else {
      pickTieredPuzzles(hcPool, 'htmlcss', [3, 3, 3]).forEach(function (p) {
        steps.push({ type: 'puzzle', floorData: p });
      });
    }
    steps.push({ type: 'boss', courseKey: 'htmlcss' });
    return steps;
  }

  function buildBossPhasesForRun(courseKey) {
    const map = Data.BOSS_PHASES_BY_COURSE || {};
    const pool = Array.isArray(map[courseKey]) ? map[courseKey] : Data.BOSS_PHASES || [];
    const attacks = pool.filter(function (ph) {
      return !ph.isFinisher;
    });
    const finishers = pool.filter(function (ph) {
      return !!ph.isFinisher;
    });
    const picked = shuffleArray(attacks).slice(0, 2);
    if (finishers.length > 0) {
      picked.push(finishers[0]);
    }
    return picked.length ? picked : pool.slice(0, 3);
  }

  // ------------------------------------------------------------------
  // 共通DOM / タイマー / 通知ヘルパー / サウンド
  // ------------------------------------------------------------------
  function playSe(name) {
    if (Sound && typeof Sound.play === 'function') {
      Sound.play(name);
    }
  }

  function syncSoundButtons() {
    const isMuted = !!(Sound && typeof Sound.isMuted === 'function' && Sound.isMuted());
    const hudBtn = $('btn-sound-toggle');
    if (hudBtn) {
      hudBtn.textContent = isMuted ? '🔇' : '🔊';
      hudBtn.classList.toggle('is-muted', isMuted);
      hudBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
      hudBtn.setAttribute('aria-label', isMuted ? 'サウンド切替（現在オフ）' : 'サウンド切替（現在オン）');
    }
    const titleBtn = $('btn-title-sound');
    if (titleBtn) {
      titleBtn.textContent = isMuted ? '🔇 効果音：OFF' : '🔊 効果音：ON';
      titleBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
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

  function getElapsedSec() {
    if (!state.startTimeMs) return 0;
    return Math.max(0, Math.floor((Date.now() - state.startTimeMs) / 1000));
  }

  function updateHud() {
    const totalFloors = Math.max(1, state.course.length);
    const courseChip = $('hud-course');
    if (courseChip) {
      if (state.isTutorialOnly) {
        courseChip.textContent = '🔰 チュートリアル';
        courseChip.className = 'hud-chip hud-course is-tutorial';
      } else {
        courseChip.textContent = COURSE_LABELS[state.courseKey] || '1周目 HTML/CSS';
        courseChip.className =
          'hud-chip hud-course' + (state.courseKey === 'bootstrap' ? ' is-bootstrap' : '');
      }
    }
    const floorChip = $('hud-floor');
    if (floorChip) {
      if (state.isTutorialOnly) {
        floorChip.textContent = '10F チュートリアル';
      } else {
        // 10F から 1F 出口へ向かって降りていくカウントダウン表示
        const descFloor = Math.max(1, totalFloors - state.floorIndex);
        floorChip.textContent = descFloor === 1 ? '1F 出口' : '現在 ' + descFloor + 'F';
      }
    }
    const diffChip = $('hud-diff');
    if (diffChip) diffChip.textContent = DIFF_LABELS[state.difficulty] || 'Normal';

    let hpDots = '';
    for (let i = 0; i < MAX_HP; i++) {
      hpDots += i < state.hp ? '●' : '○';
    }
    const hpChip = $('hud-hp');
    if (hpChip) hpChip.textContent = 'HP ' + hpDots;
    const timeChip = $('hud-time');
    if (timeChip) timeChip.textContent = Score.formatTime(getElapsedSec());

    const buffsEl = $('hud-buffs');
    if (buffsEl) buffsEl.innerHTML = '';
  }

  function hideClearOverlays() {
    clearOverlayState.activeKind = null;
    clearOverlayState.readyAtMs = 0;
    clearOverlayState.onProceed = null;
    const pOv = $('stage-clear-overlay');
    if (pOv) pOv.classList.add('hidden');
    const bOv = $('boss-clear-overlay');
    if (bOv) bOv.classList.add('hidden');
  }

  function showPuzzleClearOverlay(info, onProceed) {
    const safeInfo = info || {};
    const ov = $('stage-clear-overlay');
    if (!ov) {
      if (typeof onProceed === 'function') onProceed();
      return;
    }
    const badge = $('clear-badge');
    if (badge) badge.textContent = safeInfo.badge || '🎉 STAGE CLEAR';
    const achBanner = $('clear-ach-banner');
    if (achBanner) {
      achBanner.textContent = safeInfo.achText || '';
      achBanner.classList.toggle('hidden', !safeInfo.achText);
      achBanner.classList.toggle('is-new', !!safeInfo.achIsNew);
    }
    const title = $('clear-sol-title');
    if (title) title.textContent = safeInfo.solTitle || 'クリア！';
    const code = $('clear-sol-code');
    if (code) {
      code.textContent = safeInfo.codeHint || '';
      const wrap = code.parentElement;
      if (wrap) wrap.classList.toggle('hidden', !safeInfo.codeHint);
    }
    const desc = $('clear-sol-desc');
    if (desc) desc.textContent = safeInfo.desc || '';
    const bc = $('clear-broadcast');
    if (bc) {
      bc.textContent = safeInfo.broadcast || '';
      bc.classList.toggle('hidden', !safeInfo.broadcast);
    }
    const btn = $('btn-clear-next');
    if (btn) btn.textContent = safeInfo.btnLabel || 'タップ / クリックして次へ ▶';

    clearOverlayState.activeKind = 'puzzle';
    clearOverlayState.readyAtMs = Date.now() + 280;
    clearOverlayState.onProceed = typeof onProceed === 'function' ? onProceed : null;
    ov.classList.remove('hidden');
    if (btn && typeof btn.focus === 'function') btn.focus({ preventScroll: true });
    if (typeof ov.scrollIntoView === 'function') ov.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function showBossClearOverlay(info, onProceed) {
    const safeInfo = info || {};
    const ov = $('boss-clear-overlay');
    if (!ov) {
      if (typeof onProceed === 'function') onProceed();
      return;
    }
    const badge = $('boss-clear-badge');
    if (badge) badge.textContent = safeInfo.badge || '🎉 STAGE CLEAR';
    const achBanner = $('boss-clear-ach-banner');
    if (achBanner) {
      achBanner.textContent = safeInfo.achText || '';
      achBanner.classList.toggle('hidden', !safeInfo.achText);
      achBanner.classList.toggle('is-new', !!safeInfo.achIsNew);
    }
    const title = $('boss-clear-title');
    if (title) title.textContent = safeInfo.solTitle || 'クリア！';
    const code = $('boss-clear-code');
    if (code) {
      code.textContent = safeInfo.codeHint || '';
      const wrap = code.parentElement;
      if (wrap) wrap.classList.toggle('hidden', !safeInfo.codeHint);
    }
    const desc = $('boss-clear-desc');
    if (desc) desc.textContent = safeInfo.desc || '';
    const btn = $('btn-boss-clear-next');
    if (btn) btn.textContent = safeInfo.btnLabel || 'タップ / クリックして次のお題へ ▶';

    clearOverlayState.activeKind = 'boss';
    clearOverlayState.readyAtMs = Date.now() + 280;
    clearOverlayState.onProceed = typeof onProceed === 'function' ? onProceed : null;
    ov.classList.remove('hidden');
    if (btn && typeof btn.focus === 'function') btn.focus({ preventScroll: true });
    if (typeof ov.scrollIntoView === 'function') ov.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function proceedFromClearOverlay() {
    if (!clearOverlayState.activeKind) return;
    if (Date.now() < clearOverlayState.readyAtMs) return;
    const fn = clearOverlayState.onProceed;
    hideClearOverlays();
    playSe('select');
    if (typeof fn === 'function') fn();
  }

  function showScreen(screenId) {
    if (screenId !== 'screen-stage') stopPuzzleLoop();
    if (screenId !== 'screen-boss') stopBossTimer();
    if (screenId !== 'screen-story') stopStoryTyping();
    hideClearOverlays();

    state.currentScreen = screenId;
    const screens = [
      'screen-title',
      'screen-story',
      'screen-stage',
      'screen-boss',
      'screen-result',
      'screen-ranking-only',
      'screen-achievements'
    ];
    screens.forEach(function (id) {
      const el = $(id);
      if (el) el.classList.toggle('hidden', id !== screenId);
    });

    const showHeader = screenId === 'screen-stage' || screenId === 'screen-boss';
    const header = $('game-header');
    if (header) header.classList.toggle('hidden', !showHeader);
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

  function recordStageSolution(stageId, solutionId) {
    if (!Achievements || !stageId || !solutionId) return null;
    const res = Achievements.recordSolution(stageId, solutionId);
    if (res && res.recorded && res.solution) {
      state.runDiscoveries.push({
        stageId: stageId,
        stageTitle: res.stageTitle,
        solutionTitle: res.solution.title,
        achievementName: res.solution.achievement || res.solution.title,
        isNew: res.isNew
      });
    }
    return res;
  }

  // ------------------------------------------------------------------
  // タイトル画面メタ更新（2周目解放状態・チュートリアル案内・達成率）
  // ------------------------------------------------------------------
  function refreshTitleUI() {
    const bsUnlocked = !!(Achievements && Achievements.isBootstrapUnlocked());
    const tutDone = !!(Achievements && Achievements.isTutorialCompleted());
    if (!bsUnlocked && state.courseKey === 'bootstrap') {
      state.courseKey = 'htmlcss';
    }

    const btnHc = $('btn-course-htmlcss');
    const btnBs = $('btn-course-bootstrap');
    const bsKicker = $('bs-course-kicker');
    const bsMeta = $('bs-course-meta');
    const noteEl = $('title-course-note');
    const achBadge = $('title-ach-badge');

    if (btnHc) btnHc.classList.toggle('is-active', state.courseKey === 'htmlcss');
    if (btnBs) {
      btnBs.classList.toggle('is-locked', !bsUnlocked);
      btnBs.classList.toggle('is-active', bsUnlocked && state.courseKey === 'bootstrap');
    }
    if (bsKicker) bsKicker.textContent = bsUnlocked ? '2周目 🔓 解放済' : '2周目 🔒';
    if (bsMeta) bsMeta.textContent = bsUnlocked ? '別館 10F→2F＋1F 講師実技' : '1周目脱出で解放';

    if (noteEl) {
      if (state.courseKey === 'bootstrap') {
        noteEl.textContent = '2周目 ダイアゴナルラン別館 10F→1F：Bootstrap 5 を解いて自宅へ帰ろう！';
      } else if (!tutDone) {
        noteEl.textContent = '🔰 初回は導入ムービー後に本館 10F チュートリアルから始まります。';
      } else {
        noteEl.textContent = 'ダイアゴナルラン 10F→2F を降り、1F の講師陣実技を突破して脱出しよう！';
      }
    }

    if (achBadge && Achievements) {
      const stats = Achievements.getStats('all');
      achBadge.textContent = stats.foundSolutions + '/' + stats.totalSolutions;
    }
  }

  // ------------------------------------------------------------------
  // タブデータ初期化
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
          let opts = Array.isArray(part.options) ? part.options.slice() : [];
          if (state.difficulty === 'hard' && Array.isArray(part.hardOptions)) {
            part.hardOptions.forEach(function (extra) {
              if (opts.indexOf(extra) < 0) opts.push(extra);
            });
          }
          targetStore.shuffledOptions[key][part.id] = shuffleArray(opts);
        }
      });
      if (state.difficulty !== 'easy') {
        targetStore.values[key] = Inspector.buildCodeFromTemplate(
          tab,
          targetStore.slotValues[key],
          state.difficulty
        );
      }
    }
    targetStore.shuffledChoices[key] = shuffleArray(tab.choices || []);
  }

  // ------------------------------------------------------------------
  // パズル状態ヘルパー（実行回数制限・CSSチェック）
  // ------------------------------------------------------------------
  function isPuzzleObjDisplayNone(objId) {
    const css = extractCssDeclarations(puzzle.appliedValues[objId + ':css'] || '');
    return extractLastCssValue(css, 'display').toLowerCase() === 'none';
  }

  function isPuzzleObjTransparent(objId) {
    const css = extractCssDeclarations(puzzle.appliedValues[objId + ':css'] || '');
    const op = parseFloat(extractLastCssValue(css, 'opacity'));
    return Number.isFinite(op) && op <= 0.1;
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
      el.textContent = 'できた！ 0（次HP-1）';
      el.className = 'puzzle-apply-chip is-danger';
    } else {
      el.textContent = 'できた！ ' + puzzle.applyLeft + '/' + PUZZLE_FREE_APPLIES;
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
      playSe('gameOver');
      setFeedback($('stage-feedback'), 'HP が 0 になった…', 'fail');
      schedule(function () {
        finishGame(false);
      }, 950);
      return;
    }

    if (penaltyTriggered) {
      playSe('errorHit');
      setFeedback(
        $('stage-feedback'),
        'HP -1（残りHP ' + state.hp + '）コードを実行した！（残り ' + puzzle.applyLeft + '）',
        'fail'
      );
    } else if (puzzle.applyLeft === 0) {
      playSe('apply');
      setFeedback($('stage-feedback'), 'コードを実行した！（次は HP-1 / 回数+2）', 'info');
    } else {
      playSe('apply');
      setFeedback($('stage-feedback'), 'コードを実行した！（残り ' + puzzle.applyLeft + '）', 'success');
    }
  }

  // ------------------------------------------------------------------
  // 導入ムービー画面（Undertale 風・SVG 紙芝居調 & タイプライター）
  // ------------------------------------------------------------------
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ALLOWED_SVG_TAGS = Object.freeze({
    svg: true,
    rect: true,
    line: true,
    text: true,
    polygon: true,
    circle: true
  });

  function svgEl(tag, attrs, text) {
    if (!Object.prototype.hasOwnProperty.call(ALLOWED_SVG_TAGS, tag)) {
      return document.createElementNS(SVG_NS, 'g');
    }
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (/^on/i.test(k) || /^(href|xlink:href|style)$/i.test(k)) return;
        el.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined) el.textContent = String(text);
    return el;
  }

  const ALLOWED_STORY_SCENES = Object.freeze({
    door: true,
    building: true,
    lecturers: true,
    explosion: true,
    stairs: true
  });

  /**
   * 紙芝居のセピア／アンバー調 SVG シーン（画像読込失敗時のフォールバックとして温存）。
   * （innerHTML ゼロ・外部画像ゼロ・CSP 完全準拠）
   */
  function renderStorySceneSvg(sceneName) {
    const mount = $('story-scene-mount');
    if (!mount) return;
    mount.innerHTML = '';

    const svg = svgEl('svg', {
      viewBox: '0 0 320 180',
      class: 'story-svg',
      preserveAspectRatio: 'xMidYMid slice'
    });

    // 共通背景（暗めのセピア黒）
    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 320, height: 180, fill: '#120f0b' }));
    svg.appendChild(svgEl('rect', { x: 0, y: 142, width: 320, height: 38, fill: '#2a2016' }));
    svg.appendChild(svgEl('line', { x1: 0, y1: 142, x2: 320, y2: 142, stroke: '#c79a5b', 'stroke-width': 2 }));

    if (sceneName === 'door') {
      // Tech0 の光る扉の前に立つ受講者シルエット
      svg.appendChild(svgEl('rect', { x: 112, y: 24, width: 96, height: 118, fill: '#3d2c1c', stroke: '#f0c47a', 'stroke-width': 3 }));
      svg.appendChild(svgEl('rect', { x: 120, y: 32, width: 80, height: 110, fill: '#573d22' }));
      svg.appendChild(svgEl('line', { x1: 160, y1: 32, x2: 160, y2: 142, stroke: '#f0c47a', 'stroke-width': 1.5, opacity: '0.6' }));
      svg.appendChild(svgEl('rect', { x: 128, y: 8, width: 64, height: 16, rx: 3, fill: '#1f1710', stroke: '#f0c47a', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { x: 160, y: 20, 'text-anchor': 'middle', fill: '#ffe3a8', 'font-size': 10, 'font-weight': 900 }, 'TECH 0'));
      // 光の帯
      svg.appendChild(svgEl('polygon', { points: '120,142 200,142 232,180 88,180', fill: '#f0c47a', opacity: '0.18' }));
      // 受講者シルエット
      svg.appendChild(svgEl('circle', { cx: 160, cy: 108, r: 9, fill: '#f7d8a1' }));
      svg.appendChild(svgEl('rect', { x: 149, y: 118, width: 22, height: 26, rx: 4, fill: '#f0c47a' }));
      // キラキラ（夢と希望）
      svg.appendChild(svgEl('text', { x: 64, y: 52, fill: '#ffe3a8', 'font-size': 14 }, '✦'));
      svg.appendChild(svgEl('text', { x: 248, y: 66, fill: '#ffe3a8', 'font-size': 11 }, '✦'));
      svg.appendChild(svgEl('text', { x: 84, y: 94, fill: '#c79a5b', 'font-size': 9 }, '✦'));
    } else if (sceneName === 'building') {
      // 夜空とそびえ立つダイアゴナルラン
      svg.appendChild(svgEl('circle', { cx: 262, cy: 36, r: 16, fill: '#ffe3a8', opacity: '0.88' }));
      svg.appendChild(svgEl('circle', { cx: 256, cy: 32, r: 15, fill: '#120f0b' }));
      svg.appendChild(svgEl('rect', { x: 108, y: 18, width: 104, height: 124, fill: '#2a2016', stroke: '#f0c47a', 'stroke-width': 2.5 }));
      // 10F〜1F の窓
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 4; c++) {
          const lit = r === 0 || (r === 2 && c === 1) || (r === 4 && c === 2);
          svg.appendChild(svgEl('rect', {
            x: 120 + c * 22,
            y: 28 + r * 17,
            width: 14,
            height: 10,
            fill: lit ? '#fde68a' : '#3e3022',
            opacity: lit ? '0.95' : '0.8'
          }));
        }
      }
      // 看板ラベル
      svg.appendChild(svgEl('rect', { x: 76, y: 148, width: 168, height: 22, rx: 4, fill: '#1a140e', stroke: '#f0c47a', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl('text', { x: 160, y: 163, 'text-anchor': 'middle', fill: '#ffe3a8', 'font-size': 10, 'font-weight': 900 }, 'DIAGONAL RUN  10F'));
      // 10F の強調矢印（ビル左枠線 x=108 に重ならないよう右寄せ配置）
      svg.appendChild(svgEl('text', { x: 102, y: 37, 'text-anchor': 'end', fill: '#fde68a', 'font-size': 10, 'font-weight': 900 }, '10F ▶'));
    } else if (sceneName === 'lecturers') {
      // 10F に現れた講師陣シルエット 3 人（メガネ・笑顔の圧）
      const xs = [96, 160, 224];
      xs.forEach(function (cx, i) {
        const dy = i === 1 ? -4 : 2;
        svg.appendChild(svgEl('circle', { cx: cx, cy: 68 + dy, r: 16, fill: '#e5b976' }));
        svg.appendChild(svgEl('rect', { x: cx - 22, y: 86 + dy, width: 44, height: 58 - dy, rx: 8, fill: i === 1 ? '#573d22' : '#3d2c1c', stroke: '#f0c47a', 'stroke-width': 2 }));
        // 光るメガネ
        svg.appendChild(svgEl('rect', { x: cx - 12, y: 63 + dy, width: 9, height: 6, rx: 1, fill: '#fff7d6' }));
        svg.appendChild(svgEl('rect', { x: cx + 3, y: 63 + dy, width: 9, height: 6, rx: 1, fill: '#fff7d6' }));
        svg.appendChild(svgEl('line', { x1: cx - 3, y1: 66 + dy, x2: cx + 3, y2: 66 + dy, stroke: '#120f0b', 'stroke-width': 1.5 }));
      });
      // 背景にうっすら </HTML> と {CSS}
      svg.appendChild(svgEl('text', { x: 34, y: 36, fill: '#c79a5b', 'font-size': 12, opacity: '0.45', 'font-weight': 800 }, '<html>'));
      svg.appendChild(svgEl('text', { x: 242, y: 36, fill: '#c79a5b', 'font-size': 12, opacity: '0.45', 'font-weight': 800 }, '{ CSS }'));
      svg.appendChild(svgEl('rect', { x: 68, y: 148, width: 184, height: 22, rx: 4, fill: '#1a140e', stroke: '#f0c47a', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl('text', { x: 160, y: 163, 'text-anchor': 'middle', fill: '#ffe3a8', 'font-size': 10, 'font-weight': 900 }, '脱出条件：HTML & CSS 習得'));
    } else if (sceneName === 'explosion') {
      // 爆破されたエレベーター扉
      svg.appendChild(svgEl('rect', { x: 96, y: 26, width: 128, height: 116, fill: '#2a2016', stroke: '#f0c47a', 'stroke-width': 3 }));
      svg.appendChild(svgEl('polygon', { points: '104,34 156,34 146,142 104,142', fill: '#3d2f22', stroke: '#a17c47', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl('polygon', { points: '164,34 216,34 216,142 174,142', fill: '#3d2f22', stroke: '#a17c47', 'stroke-width': 1.5 }));
      // 爆風ギザギザ
      svg.appendChild(svgEl('polygon', {
        points: '160,22 176,56 218,40 198,74 242,88 200,104 222,134 178,120 160,142 142,120 98,134 120,104 78,88 122,74 102,40 144,56',
        fill: '#f59e0b',
        stroke: '#fef08a',
        'stroke-width': 2
      }));
      svg.appendChild(svgEl('polygon', {
        points: '160,46 170,68 194,60 182,82 206,90 182,100 192,118 170,110 160,128 150,110 128,118 138,100 114,90 138,82 126,60 150,68',
        fill: '#fef08a'
      }));
      svg.appendChild(svgEl('text', { x: 160, y: 95, 'text-anchor': 'middle', fill: '#7f1d1d', 'font-size': 17, 'font-weight': 900 }, 'ドカーン!!'));
      svg.appendChild(svgEl('rect', { x: 96, y: 148, width: 128, height: 22, rx: 4, fill: '#7f1d1d', stroke: '#fca5a5', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl('text', { x: 160, y: 163, 'text-anchor': 'middle', fill: '#fee2e2', 'font-size': 9.5, 'font-weight': 900 }, 'EV OUT OF ORDER'));
    } else {
      // 'stairs'：10F から 1F 出口へ続く非常階段
      for (let i = 0; i < 6; i++) {
        svg.appendChild(svgEl('rect', {
          x: 42 + i * 36,
          y: 34 + i * 18,
          width: 48,
          height: 12,
          fill: '#4b3722',
          stroke: '#f0c47a',
          'stroke-width': 1.8
        }));
      }
      // 1F EXIT 看板
      svg.appendChild(svgEl('rect', { x: 244, y: 102, width: 52, height: 40, fill: '#065f46', stroke: '#6ee7b7', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { x: 270, y: 120, 'text-anchor': 'middle', fill: '#d1fae5', 'font-size': 9, 'font-weight': 900 }, '1F EXIT'));
      svg.appendChild(svgEl('text', { x: 270, y: 134, 'text-anchor': 'middle', fill: '#a7f3d0', 'font-size': 8.5, 'font-weight': 800 }, '自宅へ→'));
      // 階段を降りる受講者
      svg.appendChild(svgEl('circle', { cx: 68, cy: 14, r: 7, fill: '#fde68a' }));
      svg.appendChild(svgEl('rect', { x: 60, y: 22, width: 16, height: 14, rx: 3, fill: '#f0c47a' }));
      // 左上ラベル
      svg.appendChild(svgEl('text', { x: 20, y: 158, fill: '#ffe3a8', 'font-size': 10, 'font-weight': 900 }, '10F'));
      svg.appendChild(svgEl('text', { x: 52, y: 158, fill: '#c79a5b', 'font-size': 10, 'font-weight': 800 }, '―― 非常階段で脱出 ――▶'));
      svg.appendChild(svgEl('text', { x: 224, y: 158, fill: '#6ee7b7', 'font-size': 10, 'font-weight': 900 }, '1F'));
    }

    mount.appendChild(svg);
  }

  /**
   * 紙芝居イラストを描画する。
   * 許可リストで検証した `assets/story/<scene>.jpg` を優先表示し、
   * 読込に失敗した環境では既存 SVG（renderStorySceneSvg）へ自動フォールバックする。
   */
  function renderStoryScene(sceneName) {
    const mount = $('story-scene-mount');
    if (!mount) return;
    const safeScene =
      typeof sceneName === 'string' && Object.prototype.hasOwnProperty.call(ALLOWED_STORY_SCENES, sceneName)
        ? sceneName
        : 'door';
    mount.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'story-img';
    img.alt = '';
    img.decoding = 'async';
    img.src = 'assets/story/' + safeScene + '.jpg';
    img.onerror = function () {
      img.onerror = null;
      if (img.parentNode !== mount) return;
      renderStorySceneSvg(safeScene);
    };
    mount.appendChild(img);
  }

  function stopStoryTyping() {
    if (storyState.typingTimerId !== null) {
      global.clearTimeout(storyState.typingTimerId);
      storyState.typingTimerId = null;
    }
    storyState.isTyping = false;
    const txtEl = $('story-text');
    if (txtEl) txtEl.classList.remove('is-typing');
  }

  function completeStoryTyping() {
    stopStoryTyping();
    storyState.shownLen = storyState.fullText.length;
    const txtEl = $('story-text');
    if (txtEl) {
      txtEl.textContent = storyState.fullText;
      txtEl.classList.remove('is-typing');
    }
    const hintEl = $('story-tap-hint');
    if (hintEl) hintEl.classList.add('is-ready');
  }

  function startStoryTyping(text) {
    stopStoryTyping();
    storyState.fullText = String(text || '');
    storyState.shownLen = 0;
    storyState.isTyping = true;

    const txtEl = $('story-text');
    if (txtEl) {
      txtEl.textContent = '';
      txtEl.classList.add('is-typing');
    }
    const hintEl = $('story-tap-hint');
    if (hintEl) hintEl.classList.remove('is-ready');

    function step() {
      if (state.currentScreen !== 'screen-story') {
        stopStoryTyping();
        return;
      }
      if (storyState.shownLen >= storyState.fullText.length) {
        completeStoryTyping();
        return;
      }
      storyState.shownLen += 1;
      const slice = storyState.fullText.slice(0, storyState.shownLen);
      const lastCh = slice.charAt(slice.length - 1);
      if (txtEl) txtEl.textContent = slice;
      if (lastCh && !/[\s\n]/.test(lastCh)) {
        playSe('typeBlip');
      }
      // Undertale らしく句読点・改行で少し間を置く
      const delay = /[、。！？」\n]/.test(lastCh) ? 105 : 34;
      storyState.typingTimerId = global.setTimeout(step, delay);
    }

    storyState.typingTimerId = global.setTimeout(step, 40);
  }

  function openStoryScreen(courseKey, startAfter) {
    const storyData = Data.STORY && Data.STORY.intros ? Data.STORY.intros : {};
    const key = courseKey === 'bootstrap' ? 'bootstrap' : 'htmlcss';
    const pages = Array.isArray(storyData[key]) ? storyData[key] : [];
    if (!pages.length) {
      if (startAfter) startNewGame({ tutorialOnly: false, skipIntro: true });
      else returnToTitle();
      return;
    }

    storyState.courseKey = key;
    storyState.pages = pages;
    storyState.index = 0;
    storyState.startAfter = !!startAfter;
    showScreen('screen-story');
    renderStoryPage();
  }

  function renderStoryPage() {
    const page = storyState.pages[storyState.index];
    if (!page) return;
    const kickerEl = $('story-kicker');
    if (kickerEl) kickerEl.textContent = storyState.courseKey === 'bootstrap' ? 'PROLOGUE / 別館' : 'PROLOGUE / 本館';
    const badgeEl = $('story-floor-badge');
    if (badgeEl) badgeEl.textContent = page.floorBadge || 'ダイアゴナルラン 10F';
    const spEl = $('story-speaker');
    if (spEl) spEl.textContent = page.speaker || '';
    const progEl = $('story-progress');
    if (progEl) progEl.textContent = (storyState.index + 1) + ' / ' + storyState.pages.length;
    const nextBtn = $('btn-story-next');
    if (nextBtn) {
      const isLast = storyState.index >= storyState.pages.length - 1;
      nextBtn.textContent = isLast ? (storyState.startAfter ? '10F から脱出開始！' : 'タイトルへ戻る') : '次へ';
    }

    // 紙芝居イラスト生成＆フェードイン／爆発シェイク演出
    renderStoryScene(page.scene || 'door');
    const frame = $('story-stage-frame');
    const flash = $('story-flash');
    if (frame) {
      frame.classList.remove('is-fade-in', 'is-boom');
      void frame.offsetWidth;
      frame.classList.add(page.effect === 'boom' ? 'is-boom' : 'is-fade-in');
    }
    if (flash) {
      flash.classList.remove('is-flashing');
      if (page.effect === 'boom') {
        void flash.offsetWidth;
        flash.classList.add('is-flashing');
        playSe('evBoom');
      }
    }

    startStoryTyping(page.text || '');
  }

  function finishStory() {
    stopStoryTyping();
    if (Achievements) Achievements.markIntroSeen(storyState.courseKey);
    if (storyState.startAfter) {
      startNewGame({ tutorialOnly: false, skipIntro: true });
    } else {
      returnToTitle();
    }
  }

  function nextStoryPage() {
    // タイプライター途中なら全文を即表示してから、次の操作で次ページへ進む
    if (storyState.isTyping) {
      completeStoryTyping();
      return;
    }
    if (storyState.index >= storyState.pages.length - 1) {
      finishStory();
      return;
    }
    storyState.index += 1;
    renderStoryPage();
  }

  // ------------------------------------------------------------------
  // ゲーム開始・進行
  // ------------------------------------------------------------------
  function startNewGame(opts) {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();

    const tutorialOnly = !!(opts && opts.tutorialOnly);
    const skipIntro = !!(opts && opts.skipIntro);
    state.isTutorialOnly = tutorialOnly;
    if (!tutorialOnly && state.courseKey === 'bootstrap' && Achievements && !Achievements.isBootstrapUnlocked()) {
      state.courseKey = 'htmlcss';
    }

    // 本編の初回挑戦時のみ、先にプロローグ（Tech0 ビル 10F）を表示する
    if (!tutorialOnly && !skipIntro && Achievements && !Achievements.isIntroSeen(state.courseKey)) {
      openStoryScreen(state.courseKey, true);
      return;
    }

    state.course = buildCourseForRun(state.courseKey, tutorialOnly);
    state.bossPhases = buildBossPhasesForRun(state.courseKey);
    state.floorIndex = 0;
    state.hp = MAX_HP;
    state.bossHp = state.bossPhases.length;
    state.bossPhaseIndex = 0;
    state.challengeClearedCount = 0;
    state.mistakeCount = 0;
    state.floorsCleared = 0;
    state.startTimeMs = Date.now();
    state.isRunning = false;
    state.lastResult = null;
    state.scoreSaved = false;
    state.runDiscoveries = [];

    state.totalTimerId = global.setInterval(updateHud, 1000);
    updateHud();
    openCurrentFloor();
  }

  function returnToTitle() {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();
    stopStoryTyping();
    hideClearOverlays();
    state.isRunning = false;
    const bossVp = $('boss-viewport');
    if (bossVp) bossVp.classList.remove('anim-shake');
    refreshTitleUI();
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

    const step = state.course[state.floorIndex];
    if (!step) {
      if (state.isTutorialOnly) {
        returnToTitle();
      } else {
        finishGame(true);
      }
      return;
    }

    updateHud();

    if (step.type === 'puzzle') {
      if (!step.floorData) {
        finishGame(true);
        return;
      }
      safeCall('パズル画面遷移', function () {
        startPuzzleStage(step.floorData, { keepApplies: false });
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
  // パズル画面（全5メカニクス対応）
  // ------------------------------------------------------------------
  /**
   * 背景テーマに応じて、自機が侵入できる Y 座標の上限（壁エリアの手前）を返す。
   */
  function getStageWalkableMinY(fd) {
    if (!fd) return 0;
    if (fd.puzzle && typeof fd.puzzle.walkableMinY === 'number') {
      return Math.max(0, Math.min(STAGE_H - PLAYER_H, fd.puzzle.walkableMinY));
    }
    const mech = fd.mechanic;
    const st = fd.sceneType || '';
    if (
      mech === 'bridge-valley' ||
      mech === 'traffic-signal' ||
      st === 'bs-bridge' ||
      st === 'border-box-floor' ||
      st === 'ladder' ||
      st === 'bs-lift' ||
      st === 'bs-order'
    ) {
      return 0;
    }
    // bg-hallway.jpg のガラス壁と床の境目（Y=91px）の手前を自然な立ち位置上限にする
    return 82;
  }

  function startPuzzleStage(floorData, opts) {
    stopPuzzleLoop();
    clearScheduled();
    hideClearOverlays();

    const keepApplies = !!(opts && opts.keepApplies);
    const minY = getStageWalkableMinY(floorData);
    state.isRunning = false;
    puzzle.floorData = floorData;
    puzzle.px = floorData.puzzle.startPos.x;
    puzzle.py = Math.max(minY, floorData.puzzle.startPos.y);
    puzzle.hasKey = false;
    puzzle.doorOpen = false;
    puzzle.glassOpened = false;
    puzzle.evalState = null;
    puzzle.cars = [0, 100, 200, 300];
    puzzle.carEls = [];
    puzzle.lockedMessageCooldown = 0;
    puzzle.facing = 'down';
    puzzle.walkAnimTime = 0;
    puzzle.walkFrame = 0;
    puzzle.lastPoseKey = '';
    if (Assets && typeof Assets.preloadPlayerSprites === 'function') {
      Assets.preloadPlayerSprites();
    }
    puzzle.selectedTabKey = 'html';
    puzzle.values = {};
    puzzle.appliedValues = {};
    puzzle.hasPendingChanges = false;
    if (!keepApplies) {
      puzzle.usedAssist = false;
      puzzle.hintsRevealed = 0;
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
      modeBadge.textContent = floorData.isTutorial ? '🔰 チュートリアル' : floorData.kicker || 'パズル';
      modeBadge.className = 'mode-badge';
    }
    const missionEl = $('stage-mission');
    if (missionEl) missionEl.textContent = floorData.title + '：' + floorData.puzzle.mission;
    const keyStatusEl = $('puzzle-key-status');
    if (keyStatusEl) {
      keyStatusEl.textContent = floorData.mechanic === 'door-key' ? '状態：鍵なし' : '';
    }
    updatePuzzleApplyBadge();

    setFeedback(
      $('stage-feedback'),
      keepApplies
        ? '初期配置に戻しました。'
        : state.difficulty === 'easy'
          ? 'オブジェクトを選んで変更しよう（解法は最大3通り！）。'
          : 'コードを書いて「できた！」で実行（3回まで／別ルートで実績も狙える！）',
      'info'
    );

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
    const topPx = sy < STAGE_H * 0.5 ? Math.min(STAGE_H - 44, sy + sh + 6) : Math.max(6, sy - 42);
    bubble.style.top = (topPx / STAGE_H) * 100 + '%';
    bubble.style.bottom = 'auto';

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

  function buildPuzzleStageDOM(floorData) {
    const vp = $('stage-viewport');
    vp.innerHTML = '';

    const inner = document.createElement('div');
    inner.className = 'puzzle-stage-inner';

    const mech = floorData.mechanic;
    const sceneType = floorData.sceneType || '';

    // 背景テーマクラス付与（当たり判定要素はそのまま残し、視覚背景だけ切り替える）
    if (mech === 'bridge-valley' || sceneType === 'bs-bridge' || sceneType === 'border-box-floor') {
      inner.classList.add('bg-theme-valley');
    } else if (mech === 'traffic-signal') {
      inner.classList.add('bg-theme-road');
    } else if (sceneType !== 'ladder') {
      inner.classList.add(floorData.course === 'bootstrap' ? 'bg-theme-annex' : 'bg-theme-hallway');
    }

    // 背景演出
    if (mech === 'bridge-valley' || sceneType === 'bs-bridge') {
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
    } else if (mech === 'unclosed-wall') {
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
    } else if (mech === 'traffic-signal') {
      const road = document.createElement('div');
      road.className = 'puzzle-bg-road';
      const cw = document.createElement('div');
      cw.className = 'puzzle-bg-crosswalk';
      inner.appendChild(road);
      inner.appendChild(cw);
    } else if (sceneType === 'ladder') {
      // 青空・下の地面通路・高い崖・上段芝生をはっきり区別する
      inner.classList.add('is-ladder-sky');
      const ground = document.createElement('div');
      ground.className = 'bg-ladder-ground';
      ground.textContent = '下の通路（地面）';
      const cliff = document.createElement('div');
      cliff.className = 'bg-cliff-wall';
      const cliffLbl = document.createElement('span');
      cliffLbl.className = 'bg-cliff-label';
      cliffLbl.textContent = '高い崖';
      cliff.appendChild(cliffLbl);
      inner.appendChild(ground);
      inner.appendChild(cliff);
    } else if (sceneType === 'pointer-glass') {
      const gate = document.createElement('div');
      gate.className = 'bg-pg-gate';
      gate.id = 'bg-pg-gate';
      gate.textContent = '閉門';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'bg-pg-open-btn';
      openBtn.id = 'bg-pg-open-btn';
      openBtn.textContent = '開門ボタン';
      openBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (state.isRunning) return;
        // CSS の pointer-events はマウス操作しか遮らないため、キーボード操作でのすり抜けも防ぐ
        if (!puzzle.evalState || !puzzle.evalState.visual || !puzzle.evalState.visual.passThrough) return;
        puzzle.glassOpened = true;
        playSe('unlock');
        syncPuzzleVisuals();
        setFeedback($('stage-feedback'), '開門ボタンが押されて扉が開いた！', 'success');
      });
      inner.appendChild(gate);
      inner.appendChild(openBtn);
    } else if (sceneType === 'border-box-floor') {
      const gL = document.createElement('div');
      gL.className = 'puzzle-bg-grass';
      gL.style.left = '0%';
      gL.style.width = '23%';
      const gR = document.createElement('div');
      gR.className = 'puzzle-bg-grass';
      gR.style.left = '79%';
      gR.style.width = '21%';
      const vBg = document.createElement('div');
      vBg.className = 'puzzle-bg-valley';
      vBg.id = 'puzzle-valley-bg';
      vBg.style.left = '23%';
      vBg.style.width = '56%';
      vBg.textContent = '深い谷';
      inner.appendChild(gL);
      inner.appendChild(vBg);
      inner.appendChild(gR);
    }

    // ゴール
    const g = floorData.puzzle.goalRect;
    const goalEl = document.createElement('div');
    goalEl.className = 'puzzle-goal-sprite';
    goalEl.style.left = (g.x / STAGE_W) * 100 + '%';
    goalEl.style.top = (g.y / STAGE_H) * 100 + '%';
    goalEl.style.width = (g.w / STAGE_W) * 100 + '%';
    goalEl.style.height = (g.h / STAGE_H) * 100 + '%';
    goalEl.appendChild(Assets.createElement('goal'));
    if (mech === 'door-key') goalEl.style.opacity = '0.35';
    inner.appendChild(goalEl);
    puzzle.goalEl = goalEl;

    // スイッチ連動扉（flex-switch / boulder / zindex-key）
    if (sceneType === 'flex-switch' || sceneType === 'boulder' || sceneType === 'zindex-key') {
      const doorBar = document.createElement('div');
      doorBar.className = 'bg-door-barrier';
      doorBar.id = 'bg-door-barrier';
      doorBar.style.left = (g.x / STAGE_W) * 100 + '%';
      doorBar.style.top = (g.y / STAGE_H) * 100 + '%';
      doorBar.style.width = (g.w / STAGE_W) * 100 + '%';
      doorBar.style.height = (g.h / STAGE_H) * 100 + '%';
      doorBar.textContent = '🔒扉';
      inner.appendChild(doorBar);
    }

    puzzle.objEls = {};
    puzzle.carEls = [];
    floorData.puzzle.objects.forEach(function (obj) {
      if (obj.isRealPlayer || obj.isVirtualTarget) return;

      if (mech === 'traffic-signal' && obj.id === 'car') {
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

      if (obj.id === 'bridge' && mech === 'bridge-valley') {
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
      } else if (obj.id === 'passage' && mech === 'unclosed-wall') {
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
      } else if (obj.id === 'signal' && mech === 'traffic-signal') {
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
      } else if (mech === 'barrier-gate') {
        buildBarrierGateObjectDOM(wrap, obj, sceneType);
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
    playerWrap.appendChild(Assets.createElement('playerDown1', { extraClass: 'obj-player' }));
    inner.appendChild(playerWrap);
    puzzle.playerEl = playerWrap;
    puzzle.lastPoseKey = 'down:0';

    vp.appendChild(inner);
    syncPuzzleVisuals();
  }

  function buildBarrierGateObjectDOM(wrap, obj, sceneType) {
    if (sceneType === 'trap' && obj.id === 'trap') {
      const card = document.createElement('div');
      card.className = 'bg-scene-card bg-trap-card';
      card.id = 'bg-trap-card';
      card.textContent = '▲▲ トゲ罠 ▲▲';
      wrap.appendChild(card);
    } else if (sceneType === 'gate-btn' && obj.id === 'switchBtn') {
      const btn = document.createElement('div');
      btn.className = 'bg-switch-btn';
      btn.id = 'bg-switch-btn';
      btn.textContent = 'LOCKED';
      wrap.appendChild(btn);
    } else if (sceneType === 'gate-btn' && obj.id === 'gate') {
      const card = document.createElement('div');
      card.className = 'bg-scene-card bg-gate-card';
      card.id = 'bg-gate-card';
      card.textContent = '鉄格子';
      wrap.appendChild(card);
    } else if ((sceneType === 'flex-switch' && obj.id === 'track') || (sceneType === 'boulder' && obj.id === 'boulder')) {
      const track = document.createElement('div');
      track.className = 'bg-flex-track';
      track.id = 'bg-flex-track';
      const sw = document.createElement('div');
      sw.className = 'bg-track-switch';
      sw.id = 'bg-track-switch';
      sw.textContent = 'SW';
      const box = document.createElement('div');
      box.className = 'bg-track-box' + (sceneType === 'boulder' ? ' is-boulder' : '');
      box.id = 'bg-track-box';
      box.textContent = sceneType === 'boulder' ? '大岩' : '箱';
      if (sceneType === 'flex-switch' && findPuzzleObject('box')) {
        box.title = '木箱（クリックで選択）';
        box.addEventListener('click', function (e) {
          e.stopPropagation();
          selectPuzzleObject('box', false);
        });
      }
      if (sceneType === 'boulder' && findPuzzleObject('slope')) {
        sw.title = '坂レーン（クリックで選択）';
        sw.addEventListener('click', function (e) {
          e.stopPropagation();
          selectPuzzleObject('slope', false);
        });
      }
      track.appendChild(sw);
      track.appendChild(box);
      wrap.appendChild(track);
    } else if (sceneType === 'flood' && obj.id === 'tank') {
      const tank = document.createElement('div');
      tank.className = 'bg-scene-card bg-tank-card';
      tank.id = 'bg-tank-card';
      tank.textContent = '水槽 (.tank)';
      wrap.appendChild(tank);
    } else if (sceneType === 'flood' && obj.id === 'water') {
      const water = document.createElement('div');
      water.className = 'bg-scene-card bg-water-card';
      water.id = 'bg-water-card';
      water.textContent = '≈≈ 溢れる濁流 ≈≈';
      wrap.appendChild(water);
    } else if (sceneType === 'gap-spikes' && obj.id === 'spikes') {
      const col = document.createElement('div');
      col.className = 'bg-spikes-col';
      col.id = 'bg-spikes-col';
      const s1 = document.createElement('div');
      s1.className = 'bg-spike-unit';
      s1.textContent = '▲棘';
      const s2 = document.createElement('div');
      s2.className = 'bg-spike-unit';
      s2.textContent = '▲棘';
      col.appendChild(s1);
      col.appendChild(s2);
      wrap.appendChild(col);
    } else if (sceneType === 'ladder' && obj.id === 'ladder') {
      const lad = document.createElement('div');
      lad.className = 'bg-scene-card bg-ladder-card';
      lad.id = 'bg-ladder-card';
      lad.textContent = '≡ ハシゴ ≡';
      wrap.appendChild(lad);
    } else if (sceneType === 'bs-bridge' && obj.id === 'bsBridge') {
      const tr = document.createElement('div');
      tr.className = 'bg-bs-bridge-track';
      const bar = document.createElement('div');
      bar.className = 'bg-bs-bridge-bar';
      bar.id = 'bg-bs-bridge-bar';
      bar.style.width = '20%';
      bar.textContent = '橋';
      tr.appendChild(bar);
      wrap.appendChild(tr);
    } else if (sceneType === 'bs-lift' && obj.id === 'shaft') {
      const shaft = document.createElement('div');
      shaft.className = 'bg-lift-shaft';
      shaft.id = 'bg-lift-shaft';
      const plat = document.createElement('div');
      plat.className = 'bg-lift-platform';
      plat.id = 'bg-lift-platform';
      plat.textContent = '▬ リフト ▬';
      if (findPuzzleObject('lift')) {
        plat.title = 'リフト足場（クリックで選択）';
        plat.addEventListener('click', function (e) {
          e.stopPropagation();
          selectPuzzleObject('lift', false);
        });
      }
      shaft.appendChild(plat);
      wrap.appendChild(shaft);
    } else if (sceneType === 'bs-order' && obj.id === 'passPanel') {
      const p = document.createElement('div');
      p.className = 'bg-scene-card bg-order-pass';
      p.id = 'bg-order-pass';
      p.textContent = '開通パネル';
      wrap.appendChild(p);
    } else if (sceneType === 'bs-order' && obj.id === 'wallPanel') {
      const w = document.createElement('div');
      w.className = 'bg-scene-card bg-order-wall';
      w.id = 'bg-order-wall';
      w.textContent = '壁パネル';
      wrap.appendChild(w);
    } else if (sceneType === 'vault-terminal' && obj.id === 'terminal') {
      const term = document.createElement('div');
      term.className = 'bg-vt-terminal';
      const lbl = document.createElement('span');
      lbl.className = 'bg-vt-lbl';
      lbl.textContent = '暗証番号';
      const val = document.createElement('span');
      val.className = 'bg-vt-val';
      val.id = 'bg-vt-term-val';
      val.textContent = '••••';
      term.appendChild(lbl);
      term.appendChild(val);
      wrap.appendChild(term);
    } else if (sceneType === 'vault-terminal' && obj.id === 'vault') {
      const vault = document.createElement('div');
      vault.className = 'bg-vt-vault';
      vault.id = 'bg-vt-vault';
      vault.textContent = '施錠中';
      wrap.appendChild(vault);
    } else if (sceneType === 'pointer-glass' && obj.id === 'glassCover') {
      wrap.classList.add('bg-pg-glass-wrap');
      const gl = document.createElement('div');
      gl.className = 'bg-pg-glass';
      gl.id = 'bg-pg-glass';
      gl.textContent = '透明な膜';
      wrap.appendChild(gl);
    } else if (sceneType === 'specificity-lock' && obj.id === 'lockDevice') {
      const lk = document.createElement('div');
      lk.className = 'bg-sp-lock';
      lk.id = 'bg-sp-lock';
      lk.textContent = 'LOCK';
      wrap.appendChild(lk);
    } else if ((sceneType === 'specificity-lock' || sceneType === 'combo-debug') && obj.id === 'lockWall') {
      const lw = document.createElement('div');
      lw.className = 'bg-lock-wall';
      lw.id = 'bg-lock-wall';
      lw.textContent = '封鎖中';
      wrap.appendChild(lw);
    } else if (sceneType === 'border-box-floor' && obj.id === 'colFloor') {
      const row = document.createElement('div');
      row.className = 'bg-bb-row';
      row.id = 'bg-bb-row';
      const c1 = document.createElement('div');
      c1.className = 'bg-bb-col';
      c1.textContent = '足場A';
      const c2 = document.createElement('div');
      c2.className = 'bg-bb-col';
      c2.textContent = '足場B';
      row.appendChild(c1);
      row.appendChild(c2);
      wrap.appendChild(row);
    } else if (sceneType === 'combo-debug' && obj.id === 'comboPanel') {
      const stack = document.createElement('div');
      stack.className = 'bg-cd-stack';
      const cover = document.createElement('div');
      cover.className = 'bg-cd-cover';
      cover.id = 'bg-cd-cover';
      cover.textContent = '遮蔽物';
      const panel = document.createElement('div');
      panel.className = 'bg-cd-panel';
      panel.id = 'bg-cd-panel';
      panel.textContent = '起動盤';
      stack.appendChild(cover);
      stack.appendChild(panel);
      wrap.appendChild(stack);
    } else if (sceneType === 'selector-typo' && obj.id === 'lockGate') {
      const sg = document.createElement('div');
      sg.className = 'bg-st-gate';
      sg.id = 'bg-st-gate';
      sg.textContent = 'LOCKED';
      wrap.appendChild(sg);
    } else if (sceneType === 'br-wrap' && obj.id === 'banner') {
      const bn = document.createElement('div');
      bn.className = 'bg-br-banner';
      bn.id = 'bg-br-banner';
      bn.textContent = '本日19時から重要ミーティング！全員10F集合！';
      wrap.appendChild(bn);
    } else if (sceneType === 'list-order' && obj.id === 'items') {
      const bx = document.createElement('div');
      bx.className = 'bg-lo-box';
      bx.id = 'bg-lo-box';
      ['PC', '電源', '配線'].forEach(function (t) {
        const chip = document.createElement('span');
        chip.className = 'bg-lo-chip';
        chip.textContent = t;
        bx.appendChild(chip);
      });
      wrap.appendChild(bx);
    } else if (sceneType === 'div-group' && obj.id === 'cargo') {
      const room = document.createElement('div');
      room.className = 'bg-dg-room';
      room.id = 'bg-dg-room';
      const grp = document.createElement('div');
      grp.className = 'bg-dg-group';
      grp.id = 'bg-dg-group';
      ['箱A', '箱B'].forEach(function (t) {
        const item = document.createElement('div');
        item.className = 'bg-dg-item';
        item.textContent = t;
        grp.appendChild(item);
      });
      room.appendChild(grp);
      wrap.appendChild(room);
    } else {
      wrap.appendChild(Assets.createElement(obj.assetKey));
    }
  }

  function selectPuzzleObject(objId, keepTabIfExists) {
    if (state.isRunning) return;
    const obj = findPuzzleObject(objId);
    if (!obj) return;

    puzzle.selectedObjId = obj.id;
    playSe('select');
    const sortedTabs = Inspector.getSortedTabs(obj);
    if (
      !keepTabIfExists ||
      !sortedTabs.some(function (t) {
        return t.key === puzzle.selectedTabKey;
      })
    ) {
      const firstEditable = sortedTabs.find(function (t) {
        return !t.readOnly;
      });
      puzzle.selectedTabKey = (firstEditable || sortedTabs[0] || { key: 'html' }).key;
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
      runLabel: puzzle.applyLeft > 0 ? 'できた！（' + puzzle.applyLeft + '）' : 'できた！（HP-1）',
      runHighlight: !isEasy && puzzle.hasPendingChanges,
      runDanger: !isEasy && puzzle.applyLeft <= 0,
      runDisabled: state.isRunning
    });
  }

  // ------------------------------------------------------------------
  // 個別メカニクス判定ヘルパー
  // ------------------------------------------------------------------
  function isDoorKeyRockKey() {
    const parsed = parseHtmlTag(puzzle.appliedValues['rock:html'] || '');
    return parsed.tag === 'img' && /key/i.test(parsed.attrs.src || '');
  }

  function isDoorKeyRockSolid() {
    if (puzzle.hasKey || isPuzzleObjDisplayNone('rock')) return false;
    const parsed = parseHtmlTag(puzzle.appliedValues['rock:html'] || '');
    return parsed.tag === 'img';
  }

  function isDoorKeyDoorUnlockedByHtml() {
    const doorObj = findPuzzleObject('door');
    if (!doorObj) return false;
    const htmlTab = doorObj.tabs && doorObj.tabs.find(function (t) { return t.key === 'html'; });
    if (!htmlTab || htmlTab.readOnly) return false;
    const parsed = parseHtmlTag(puzzle.appliedValues['door:html'] || '');
    const attrs = parsed.attrs || {};
    return (
      parsed.tag === 'button' &&
      !Object.prototype.hasOwnProperty.call(attrs, 'disabled') &&
      !Object.prototype.hasOwnProperty.call(attrs, 'enabled') &&
      !Object.prototype.hasOwnProperty.call(attrs, 'readonly')
    );
  }

  function isDoorKeyPassable() {
    return puzzle.hasKey || isPuzzleObjDisplayNone('door') || isDoorKeyDoorUnlockedByHtml();
  }

  function isTrafficCarVanished() {
    if (!puzzle.floorData) return false;
    if (puzzle.floorData.course === 'bootstrap') {
      const cHtml = puzzle.appliedValues['car:html'] || '';
      return hasClass(cHtml, 'd-none') || (hasClass(cHtml, 'collapse') && !hasClass(cHtml, 'show'));
    }
    return isPuzzleObjDisplayNone('car');
  }

  function isTrafficCarSoft() {
    if (!puzzle.floorData || puzzle.floorData.course === 'bootstrap') return false;
    const parsed = parseHtmlTag(puzzle.appliedValues['car:html'] || '');
    return parsed.tag === 'img' && /(pillow|feather)/i.test(parsed.attrs.src || '');
  }

  function isSignalStopped() {
    const redOn = isCssColorRed($('signal-lamp-red'));
    const blueOff = isCssColorGray($('signal-lamp-blue'));
    return redOn && blueOff;
  }

  function detectCurrentPuzzleSolutionId() {
    const fd = puzzle.floorData;
    if (!fd) return null;
    const mech = fd.mechanic;

    if (mech === 'door-key') {
      if (isPuzzleObjDisplayNone('door')) return 'door-vanish';
      if (isDoorKeyDoorUnlockedByHtml()) return 'door-unlock';
      if (puzzle.hasKey) return 'key-swap';
      return 'key-swap';
    }

    if (mech === 'bridge-valley') {
      const bCss = extractCssDeclarations(puzzle.appliedValues['bridge:css'] || '');
      const bHtml = puzzle.appliedValues['bridge:html'] || '';
      const parsed = parseHtmlTag(bHtml);
      const fs = parseFloat(extractLastCssValue(bCss, 'font-size'));
      const tf = extractLastCssValue(bCss, 'transform');
      const sxM = tf.match(/scaleX?\s*\(\s*(\d+(?:\.\d+)?)/i);
      if (Number.isFinite(fs) && fs >= 160) return 'font-size';
      if (sxM && parseFloat(sxM[1]) >= 4) return 'scale-x';
      if (String(parsed.innerText || '').replace(/\s+/g, '').length >= 5) return 'repeat-chars';
      return 'font-size';
    }

    if (mech === 'unclosed-wall') {
      const wallState = evaluateUnclosedWallHtml(puzzle.appliedValues['passage:html'] || '');
      const wallCss = extractCssForSelector(puzzle.appliedValues['passage:css'] || '', '.wall');
      if (extractLastCssValue(wallCss, 'display').toLowerCase() === 'none') return 'wall-vanish';
      if (wallState.wallTag && wallState.wallTag !== 'div') return 'tag-match';
      return 'close-div';
    }

    if (mech === 'traffic-signal') {
      if (fd.course === 'bootstrap') {
        const cHtml = puzzle.appliedValues['car:html'] || '';
        if (hasClass(cHtml, 'd-none')) return 'car-vanish';
        if (hasClass(cHtml, 'collapse') && !hasClass(cHtml, 'show')) return 'car-collapse';
        return 'fix-signal';
      }
      if (isPuzzleObjDisplayNone('car')) return 'car-vanish';
      if (isTrafficCarSoft()) return 'car-soft';
      return 'fix-signal';
    }

    if (mech === 'barrier-gate') {
      return puzzle.evalState ? puzzle.evalState.solutionId : null;
    }

    return null;
  }

  function syncPuzzlePositions() {
    if (!puzzle.floorData) return;
    if (puzzle.playerEl) {
      puzzle.playerEl.style.left = (puzzle.px / STAGE_W) * 100 + '%';
      puzzle.playerEl.style.top = (puzzle.py / STAGE_H) * 100 + '%';
    }
    if (puzzle.floorData.mechanic === 'traffic-signal' && puzzle.carEls && puzzle.carEls.length > 0) {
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

    const fd = puzzle.floorData;
    const mech = fd.mechanic;

    if (mech === 'door-key') {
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
          const rockTransparent = !rockHidden && parsedRock.tag === 'img' && isPuzzleObjTransparent('rock');
          rockWrap.classList.toggle('is-css-hidden', rockHidden);
          rockWrap.classList.toggle('is-non-img-wrap', !rockHidden && parsedRock.tag !== 'img');
          rockWrap.classList.toggle('is-transparent-wrap', rockTransparent);
          rockWrap.style.opacity = '1';
          rockWrap.style.pointerEvents = rockHidden ? 'none' : 'auto';
        }
      }

      const doorWrap = puzzle.objEls.door;
      if (doorWrap) {
        const doorHidden = isPuzzleObjDisplayNone('door');
        const doorUnlocked = isDoorKeyPassable();
        puzzle.doorOpen = doorUnlocked;
        const doorEl = doorWrap.querySelector('.game-obj');
        const doorCss = extractCssDeclarations(puzzle.appliedValues['door:css'] || '');
        if (doorEl) {
          const nextDoor = doorUnlocked && !doorHidden ? 'doorOpen' : 'door';
          if (doorEl.dataset.asset !== nextDoor) Assets.updateElement(doorEl, nextDoor);
          doorEl.style.opacity = !doorHidden && isPuzzleObjTransparent('door') ? '0.08' : '1';
          if (doorCss && !doorHidden) applySafeCssDeclarations(doorEl, doorCss);
        }
        doorWrap.classList.toggle('is-css-hidden', doorHidden);
        doorWrap.style.pointerEvents = doorHidden ? 'none' : 'auto';
        if (puzzle.goalEl) puzzle.goalEl.style.opacity = doorUnlocked ? '1' : '0.35';
        const keyStatusEl = $('puzzle-key-status');
        if (keyStatusEl) {
          keyStatusEl.textContent = doorHidden
            ? '状態：扉が消滅！'
            : isDoorKeyDoorUnlockedByHtml()
              ? '状態：扉ロック解除！'
              : puzzle.hasKey
                ? '状態：鍵GET！扉が開いた！'
                : '状態：鍵なし';
        }
      }
    } else if (mech === 'bridge-valley') {
      const bChar = $('puzzle-bridge-char');
      const bGlyph = $('puzzle-bridge-glyph');
      if (bChar && bGlyph) {
        const parsedBridge = parseHtmlTag(puzzle.appliedValues['bridge:html'] || '<span class="bridge"> </span>');
        const isBlockTag = parsedBridge.tag === 'p' || parsedBridge.tag === 'div';
        bGlyph.textContent = parsedBridge.innerText || '';
        bChar.style.cssText = '';
        bGlyph.style.cssText = '';
        bChar.style.display = isBlockTag ? 'block' : 'inline-block';
        bChar.style.transformOrigin = 'left center';
        bChar.classList.toggle('is-block-tag', isBlockTag);

        const decls = extractCssDeclarations(puzzle.appliedValues['bridge:css'] || '');
        if (decls) applySafeCssDeclarations(bChar, decls);

        const vp = $('stage-viewport');
        const stageScale = vp && vp.clientWidth > 0 ? Math.min(1, vp.clientWidth / STAGE_W) : 1;
        const fsLast = extractLastCssValue(decls, 'font-size');
        const fsMatch = fsLast.match(/^([0-9.]+)px$/i);
        if (fsMatch) {
          const rawFs = parseFloat(fsMatch[1]);
          const safeFs = Number.isFinite(rawFs) ? Math.max(0, Math.min(600, rawFs)) : 24;
          const scaledPx = safeFs * stageScale;
          bGlyph.style.fontSize = scaledPx + 'px';
          bChar.style.setProperty('font-size', '16px', 'important');
        }
      }
    } else if (mech === 'unclosed-wall') {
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
        } else {
          gateBox.classList.remove('is-css-hidden');
          gateBox.classList.add('is-swallowed');
          gateBox.classList.toggle('is-gate-broken', wallState.wallClosed);
          gateBox.classList.remove('is-freed');
          if (gateLabelEl) gateLabelEl.textContent = '通行不可';
        }
      }
    } else if (mech === 'traffic-signal') {
      const redEl = $('signal-lamp-red');
      const yellowEl = $('signal-lamp-yellow');
      const blueEl = $('signal-lamp-blue');

      if (fd.course === 'bootstrap') {
        const sHtml = stripHtmlComments(puzzle.appliedValues['signal:html'] || '');
        const extractLampClasses = function (lampToken) {
          const tagRe = /<[a-zA-Z0-9-]+\b[^>]*\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>/gi;
          let tm;
          while ((tm = tagRe.exec(sHtml)) !== null) {
            const clsVal = (tm[1] !== undefined ? tm[1] : tm[2] !== undefined ? tm[2] : tm[3] || '').toLowerCase();
            const tokens = clsVal.split(/\s+/).filter(Boolean);
            if (tokens.indexOf(lampToken) >= 0) return tokens;
          }
          return [];
        };
        const redTokens = extractLampClasses('lamp-red');
        const blueTokens = extractLampClasses('lamp-blue');
        if (redEl) {
          redEl.style.backgroundColor =
            redTokens.indexOf('bg-danger') >= 0
              ? 'red'
              : redTokens.indexOf('bg-warning') >= 0
                ? 'gold'
                : 'gray';
          redEl.style.boxShadow = isCssColorRed(redEl) ? '0 0 10px rgba(239, 68, 68, 0.95)' : 'none';
        }
        if (blueEl) {
          blueEl.style.backgroundColor =
            blueTokens.indexOf('bg-secondary') >= 0
              ? 'gray'
              : blueTokens.indexOf('bg-danger') >= 0
                ? 'red'
                : 'blue';
          blueEl.style.boxShadow = isCssColorBlue(blueEl) ? '0 0 10px rgba(59, 130, 246, 0.95)' : 'none';
        }
      } else {
        const rawCss = puzzle.appliedValues['signal:css'] || '';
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
      }

      // 車列の見た目同期（消去 / 透明 / 枕差し替え）
      const carHidden = isTrafficCarVanished();
      const carSoft = isTrafficCarSoft();
      const carHtml = puzzle.appliedValues['car:html'] || '';
      const carTransparent =
        !carHidden &&
        (fd.course === 'bootstrap' ? hasClass(carHtml, 'opacity-0') : isPuzzleObjTransparent('car'));
      const softKey = /feather/i.test(carHtml) ? 'feather' : 'pillow';
      puzzle.carEls.forEach(function (el) {
        el.classList.toggle('is-css-hidden', carHidden);
        el.style.opacity = carTransparent ? '0.12' : '1';
        const innerObj = el.querySelector('.game-obj');
        if (innerObj) {
          const wantKey = carSoft ? softKey : 'car';
          if (innerObj.dataset.asset !== wantKey) Assets.updateElement(innerObj, wantKey);
        }
      });
    } else if (mech === 'barrier-gate') {
      const ev =
        typeof fd.puzzle.evaluate === 'function'
          ? fd.puzzle.evaluate(puzzle.appliedValues, CodeHelpers)
          : { passable: false, solutionId: null, visual: {} };
      puzzle.evalState = ev;
      syncBarrierGateVisuals(fd.sceneType || '', ev);
    }
  }

  function syncBarrierGateVisuals(sceneType, ev) {
    const v = (ev && ev.visual) || {};
    const doorBar = $('bg-door-barrier');
    if (doorBar) {
      doorBar.classList.toggle('is-open', !!ev.passable);
      doorBar.textContent = ev.passable ? '🔓開通' : '🔒扉';
    }

    if (sceneType === 'trap') {
      const trapWrap = puzzle.objEls.trap;
      const card = $('bg-trap-card');
      if (trapWrap) {
        trapWrap.classList.toggle('is-css-hidden', v.mode === 'hidden');
        trapWrap.style.opacity = v.mode === 'transparent' ? '0.12' : '1';
      }
      if (card) {
        card.classList.toggle('is-commented', v.mode === 'commented');
        card.classList.toggle('is-shrunk', v.mode === 'shrunk');
        card.textContent = ev.statusLabel || 'トゲ罠';
      }
    } else if (sceneType === 'gate-btn') {
      const btn = $('bg-switch-btn');
      const gateWrap = puzzle.objEls.gate;
      const gateCard = $('bg-gate-card');
      if (btn) {
        btn.classList.toggle('is-unlocked', !!v.btnUnlocked);
        btn.textContent = v.btnUnlocked ? 'READY!' : 'LOCKED';
      }
      if (gateWrap) {
        gateWrap.classList.toggle('is-css-hidden', v.gateMode === 'hidden');
        gateWrap.style.opacity = v.gateMode === 'transparent' ? '0.12' : '1';
      }
      if (gateCard) {
        gateCard.classList.toggle('is-opened', v.gateMode === 'opened' || v.gateMode === 'lifted' || v.gateMode === 'slid');
        gateCard.classList.toggle('is-slid', v.gateMode === 'slid');
        gateCard.textContent = ev.statusLabel || '鉄格子';
      }
    } else if (sceneType === 'flex-switch' || sceneType === 'boulder') {
      const track = $('bg-flex-track');
      const sw = $('bg-track-switch');
      const box = $('bg-track-box');
      const isRight = !!(v.alignedRight || v.boulderMode === 'rolled' || v.boulderMode === 'shifted');
      if (track) track.classList.toggle('is-right', isRight);
      if (sw) {
        sw.classList.toggle('is-on', isRight);
        sw.textContent = isRight ? 'ON!' : 'SW';
      }
      if (box) {
        box.classList.toggle('is-round', v.boulderMode === 'rolled');
      }
    } else if (sceneType === 'flood') {
      const tank = $('bg-tank-card');
      const waterWrap = puzzle.objEls.water;
      const waterCard = $('bg-water-card');
      if (tank) tank.classList.toggle('is-clipped', v.floodMode === 'clipped');
      if (waterWrap) {
        waterWrap.classList.toggle('is-css-hidden', v.floodMode === 'hidden' || v.floodMode === 'clipped');
        waterWrap.style.opacity = v.floodMode === 'transparent' ? '0.12' : '1';
      }
      if (waterCard) {
        waterCard.classList.toggle('is-drained', v.floodMode === 'drained');
      }
    } else if (sceneType === 'gap-spikes') {
      const wrap = puzzle.objEls.spikes;
      const col = $('bg-spikes-col');
      if (wrap) {
        wrap.classList.toggle('is-css-hidden', v.spikeMode === 'hidden');
        wrap.style.opacity = v.spikeMode === 'transparent' ? '0.12' : '1';
      }
      if (col) {
        col.classList.toggle('is-gapped', v.spikeMode === 'gapped');
        col.classList.toggle('is-spread', v.spikeMode === 'spread');
      }
    } else if (sceneType === 'zindex-key') {
      const keyWrap = puzzle.objEls.hiddenKey;
      const wallWrap = puzzle.objEls.coverWall;
      if (wallWrap) {
        wallWrap.classList.toggle('is-css-hidden', !!v.wallHidden);
        wallWrap.classList.toggle('is-wall-slid', !!v.wallSlid);
        wallWrap.style.zIndex = v.keyOnTop ? '1' : '6';
      }
      if (keyWrap) {
        keyWrap.style.zIndex = v.keyOnTop ? '8' : '2';
      }
    } else if (sceneType === 'ladder') {
      const lad = $('bg-ladder-card');
      if (lad) {
        lad.classList.toggle('is-rot90', v.ladderMode === 'rot90');
        lad.classList.toggle('is-rotneg90', v.ladderMode === 'rotNeg90');
        lad.classList.toggle('is-tall', v.ladderMode === 'tall');
      }
    } else if (sceneType === 'bs-bridge') {
      const bar = $('bg-bs-bridge-bar');
      if (bar) {
        bar.style.width = (v.widthPct || 20) + '%';
        bar.classList.toggle('is-ok', !!ev.passable);
        bar.textContent = v.label || '橋';
      }
    } else if (sceneType === 'bs-lift') {
      const shaft = $('bg-lift-shaft');
      if (shaft) shaft.classList.toggle('is-top', !!v.liftTop);
    } else if (sceneType === 'bs-order') {
      const passWrap = puzzle.objEls.passPanel;
      const wallWrap = puzzle.objEls.wallPanel;
      if (wallWrap) {
        wallWrap.classList.toggle('is-css-hidden', !!v.wallHidden);
        wallWrap.style.opacity = !v.wallHidden && v.wallTransparent ? '0.12' : '1';
        wallWrap.style.top = v.passOnTop ? (112 / STAGE_H) * 100 + '%' : (18 / STAGE_H) * 100 + '%';
      }
      if (passWrap) {
        passWrap.style.top = v.passOnTop ? (18 / STAGE_H) * 100 + '%' : (112 / STAGE_H) * 100 + '%';
      }
    } else if (sceneType === 'vault-terminal') {
      const termVal = $('bg-vt-term-val');
      const vaultWrap = puzzle.objEls.vault;
      const vaultEl = $('bg-vt-vault');
      if (termVal) termVal.textContent = v.termText || '••••';
      if (vaultWrap) {
        vaultWrap.classList.toggle('is-css-hidden', v.vaultMode === 'hidden');
        vaultWrap.classList.toggle('is-transparent-wrap', v.vaultMode === 'transparent');
      }
      if (vaultEl) {
        vaultEl.classList.toggle('is-open', v.vaultMode === 'open');
        vaultEl.classList.toggle('is-shrunk', v.vaultMode === 'shrunk');
        vaultEl.classList.toggle('is-lifted', v.vaultMode === 'lifted');
        vaultEl.style.opacity = v.vaultMode === 'transparent' ? '0.12' : '1';
        vaultEl.textContent =
          v.vaultMode === 'open'
            ? '開錠！'
            : v.vaultMode === 'shrunk'
              ? '極小'
              : v.vaultMode === 'lifted'
                ? '退避中'
                : '施錠中';
      }
    } else if (sceneType === 'pointer-glass') {
      const gWrap = puzzle.objEls.glassCover;
      const gBox = $('bg-pg-glass');
      const openBtn = $('bg-pg-open-btn');
      const gate = $('bg-pg-gate');
      const css = extractCssDeclarations(puzzle.appliedValues['glassCover:css'] || '');
      if (gWrap) {
        gWrap.style.pointerEvents = v.passThrough ? 'none' : 'auto';
        gWrap.style.zIndex = String(v.zIndex !== undefined ? v.zIndex : 12);
        gWrap.classList.toggle('is-css-hidden', !!v.hidden);
        gWrap.classList.toggle('is-glass-slid', !!v.slid);
        gWrap.classList.toggle('is-transparent-wrap', !!v.transparent);
      }
      if (gBox) {
        gBox.style.cssText = '';
        applySafeCssDeclarations(gBox, css);
        // 親要素の .is-glass-slid と二重に translateX がかからないようリセットする
        if (v.slid) gBox.style.transform = '';
        // 親が透過状態なら子が pointer-events: auto 等でクリックを奪わないよう強制する
        if (v.passThrough) gBox.style.pointerEvents = 'none';
      }
      if (openBtn) {
        // ガラス未突破の間は Tab フォーカス＋Enter/Space でのバイパスを物理的に防ぐ
        openBtn.disabled = !v.passThrough;
        openBtn.tabIndex = v.passThrough ? 0 : -1;
      }
      if (gate) {
        gate.classList.toggle('is-open', !!v.opened);
        gate.textContent = v.opened ? '開門！' : '閉門';
      }
    } else if (sceneType === 'specificity-lock') {
      const lk = $('bg-sp-lock');
      const lwWrap = puzzle.objEls.lockWall;
      const lw = $('bg-lock-wall');
      if (lk) {
        lk.style.backgroundColor = '';
        if (v.bg) applySafeCssDeclarations(lk, 'background-color: ' + v.bg);
        lk.textContent = v.open ? 'OPEN!' : 'LOCK';
      }
      if (lwWrap) {
        lwWrap.classList.toggle('is-css-hidden', !!v.wallHidden);
        lwWrap.classList.toggle('is-wall-slid', !!v.wallSlid);
      }
      if (lw) {
        lw.classList.toggle('is-open', !!v.open);
        lw.textContent = v.open ? '開通' : '封鎖中';
      }
    } else if (sceneType === 'border-box-floor') {
      const row = $('bg-bb-row');
      if (row) {
        row.querySelectorAll('.bg-bb-col').forEach(function (col) {
          col.style.cssText = '';
          if (v.css) applySafeCssDeclarations(col, v.css);
        });
      }
    } else if (sceneType === 'combo-debug') {
      const cover = $('bg-cd-cover');
      const panel = $('bg-cd-panel');
      const lwWrap = puzzle.objEls.lockWall;
      const lw = $('bg-lock-wall');
      if (cover) {
        cover.style.cssText = '';
        if (v.coverCss) applySafeCssDeclarations(cover, v.coverCss);
        cover.classList.toggle('is-css-hidden', !!v.coverHidden);
      }
      if (panel) {
        panel.style.cssText = '';
        if (v.panelCss) applySafeCssDeclarations(panel, v.panelCss);
        panel.textContent = v.open ? '起動OK!' : '起動盤';
      }
      if (lwWrap) {
        lwWrap.classList.toggle('is-css-hidden', !!v.wallHidden);
        lwWrap.classList.toggle('is-wall-slid', !!v.wallSlid);
      }
      if (lw) {
        lw.classList.toggle('is-open', !!v.open);
        lw.textContent = v.open ? '開通' : '封鎖中';
      }
    } else if (sceneType === 'selector-typo') {
      const sg = $('bg-st-gate');
      if (sg) {
        sg.classList.toggle('is-open', !!v.open);
        sg.textContent = v.open ? 'OPEN!' : 'LOCKED';
      }
    } else if (sceneType === 'br-wrap') {
      const bn = $('bg-br-banner');
      if (bn) {
        bn.classList.toggle('is-wrapped', !!v.wrapped);
        bn.textContent = v.label || '本日19時から重要ミーティング！全員10F集合！';
      }
    } else if (sceneType === 'list-order') {
      const bx = $('bg-lo-box');
      if (bx) {
        bx.classList.toggle('is-ordered', !!v.ordered);
        const items = ['PC', '電源', '配線'];
        bx.innerHTML = '';
        items.forEach(function (t, idx) {
          const chip = document.createElement('span');
          chip.className = 'bg-lo-chip';
          chip.textContent = v.ordered ? (v.numbered ? (idx + 1) + '. ' : '・') + t : t;
          bx.appendChild(chip);
        });
      }
    } else if (sceneType === 'div-group') {
      const room = $('bg-dg-room');
      const grp = $('bg-dg-group');
      if (room) room.classList.toggle('is-right', !!v.movedRight);
      if (grp) grp.classList.toggle('is-grouped', !!v.grouped);
    }
  }

  function buildBarrierObstacles(fd) {
    const ev = puzzle.evalState || { passable: false };
    const st = fd.sceneType || '';
    const obs = [];
    if (ev.passable) return obs;

    const objMap = {
      trap: 'trap',
      'gate-btn': 'gate',
      flood: 'water',
      'gap-spikes': 'spikes',
      'bs-lift': 'shaft',
      'bs-order': 'wallPanel',
      'vault-terminal': 'vault',
      'specificity-lock': 'lockWall',
      'combo-debug': 'lockWall',
      'selector-typo': 'lockGate',
      'br-wrap': 'banner',
      'list-order': 'items',
      'div-group': 'cargo'
    };

    if (st === 'bs-bridge') {
      // 谷（left: 34% = 136px, width: 24% = 96px）に正確に合わせる
      obs.push({ x: 136, y: 0, w: 96, h: STAGE_H, msg: ev.blockMsg || '橋が届いていない！' });
    } else if (st === 'border-box-floor') {
      // 谷（left: 23% = 92px, width: 56% = 224px）
      obs.push({ x: 92, y: 0, w: 224, h: STAGE_H, msg: ev.blockMsg || '足場が 2 段に崩れていて谷を渡れない！' });
    } else if (st === 'pointer-glass') {
      obs.push({ x: 266, y: 0, w: 44, h: STAGE_H, msg: ev.blockMsg || '扉が閉まっている。開門ボタンを押そう。' });
    } else if (st === 'ladder') {
      // ハシゴステージは puzzleTick 側の重力・崖側面衝突・ハシゴ昇降で厳密制御する
      return obs;
    } else if (Object.prototype.hasOwnProperty.call(objMap, st)) {
      const target = findPuzzleObject(objMap[st]);
      const bx = target ? target.x : 160;
      const bw = target ? target.w : 72;
      obs.push({ x: bx, y: 0, w: bw, h: STAGE_H, msg: ev.blockMsg || '障害物に阻まれて進めない！' });
    }
    return obs;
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

      const fd = puzzle.floorData;
      const mech = fd.mechanic;
      const g = fd.puzzle.goalRect;
      const signDef = findPuzzleObject('sign');
      const rockDef = mech === 'door-key' ? findPuzzleObject('rock') : null;
      const canCollideSign = signDef && !isPuzzleObjDisplayNone('sign');
      const canCollideRock = mech === 'door-key' && isDoorKeyRockSolid();
      const isGoalDoorLocked =
        (mech === 'door-key' && !isDoorKeyPassable()) ||
        (mech === 'barrier-gate' && puzzle.evalState && !puzzle.evalState.passable);

      let wall3State = null;
      let wall3Hidden = false;
      let wall3Transparent = false;
      const wallObstacles = [];

      if (mech === 'unclosed-wall') {
        wall3State = evaluateUnclosedWallHtml(puzzle.appliedValues['passage:html'] || '');
        const rawPassageCss = puzzle.appliedValues['passage:css'] || '';
        const wall3Css = extractCssForSelector(rawPassageCss, '.wall');
        const gate3Css = extractCssForSelector(rawPassageCss, '.gate');
        wall3Hidden = extractLastCssValue(wall3Css, 'display').toLowerCase() === 'none';
        const gate3Hidden = extractLastCssValue(gate3Css, 'display').toLowerCase() === 'none';
        const opVal = extractLastCssValue(wall3Css, 'opacity');
        wall3Transparent = !wall3Hidden && opVal !== '' && parseFloat(opVal) <= 0.1;

        if (!wall3State.wallClosed || wall3State.gateMissing) {
          wallObstacles.push({ x: 136, y: 0, w: 128, h: STAGE_H, kind: 'swallowed' });
        } else if (gate3Hidden) {
          if (!wall3Hidden) wallObstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          wallObstacles.push({ x: 136, y: 96, w: 128, h: STAGE_H - 96, kind: 'gate-hidden' });
        } else if (!wall3State.gateClosed) {
          if (!wall3Hidden) wallObstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          wallObstacles.push({ x: 136, y: 96, w: 128, h: STAGE_H - 96, kind: 'gate-blocked' });
        } else {
          if (!wall3Hidden) wallObstacles.push({ x: 136, y: 0, w: 128, h: 96, kind: 'wall' });
          wallObstacles.push({ x: 136, y: 202, w: 128, h: 18, kind: 'edge' });
        }
      } else if (mech === 'barrier-gate') {
        buildBarrierObstacles(fd).forEach(function (ob) {
          wallObstacles.push(ob);
        });
      }

      if (isGoalDoorLocked) {
        wallObstacles.push({
          x: g.x,
          y: g.y,
          w: g.w,
          h: g.h,
          kind: 'locked-goal',
          msg: (puzzle.evalState && puzzle.evalState.blockMsg) || '扉には鍵がかかっている。'
        });
      }

      let hitSign = false;
      let hitRock = false;
      let hitObstacle = null;

      // X軸移動
      const isLadderStage = fd.sceneType === 'ladder';
      if (vx !== 0 || vy !== 0) {
        if (Math.abs(vx) > 0) {
          puzzle.facing = vx > 0 ? 'right' : 'left';
        } else {
          puzzle.facing = vy > 0 ? 'down' : 'up';
        }
        puzzle.walkAnimTime += dt;
        if (puzzle.walkAnimTime >= 0.18) {
          puzzle.walkAnimTime = 0;
          puzzle.walkFrame = puzzle.walkFrame === 0 ? 1 : 0;
        }
      } else {
        puzzle.walkAnimTime = 0;
        puzzle.walkFrame = 0;
      }
      const nextPoseKey = puzzle.facing + ':' + puzzle.walkFrame;
      if (nextPoseKey !== puzzle.lastPoseKey) {
        puzzle.lastPoseKey = nextPoseKey;
        if (Assets && typeof Assets.setPlayerPose === 'function') {
          Assets.setPlayerPose(puzzle.playerEl, puzzle.facing, puzzle.walkFrame);
        }
      }
      const LADDER_GROUND_Y = 146; // 地面上端 180 - PLAYER_H(34)
      const LADDER_CLIFF_Y = 46;   // 崖上端 80 - PLAYER_H(34)
      const LADDER_CLIFF_X = 224;
      const ladderUp = isLadderStage && !!(puzzle.evalState && puzzle.evalState.passable);

      const nextX = Math.max(0, Math.min(STAGE_W - PLAYER_W, puzzle.px + vx * PLAYER_SPEED * dt));
      const rectX = { x: nextX, y: puzzle.py, w: PLAYER_W, h: PLAYER_H };
      const blockedX = wallObstacles.find(function (ob) {
        return rectsOverlap(rectX, ob);
      });
      // 右方向移動のみ崖側面衝突を判定する（左への脱出スタック防止）
      if (isLadderStage && nextX > puzzle.px && nextX + PLAYER_W > LADDER_CLIFF_X && puzzle.py > LADDER_CLIFF_Y + 8) {
        hitObstacle = {
          msg: ladderUp
            ? '崖の壁は通れない！立てたハシゴから上（↑）へ登ろう。'
            : (puzzle.evalState && puzzle.evalState.blockMsg) || '崖が高くて登れない！ハシゴを縦にしよう。'
        };
      } else if (canCollideSign && rectsOverlap(rectX, { x: signDef.x, y: signDef.y, w: signDef.w, h: signDef.h })) {
        hitSign = true;
      } else if (canCollideRock && rectsOverlap(rectX, { x: rockDef.x, y: rockDef.y, w: rockDef.w, h: rockDef.h })) {
        hitRock = true;
      } else if (blockedX) {
        hitObstacle = blockedX;
      } else {
        puzzle.px = nextX;
      }

      // Y軸移動（ハシゴステージのみ重力＆接地・ハシゴ昇降を適用）
      if (isLadderStage) {
        const GRAVITY_SPEED = 260;
        // 自機中心がハシゴ実幅（x: 194..224）付近にあるときだけ昇降可能（空中歩行を防止）
        const playerCenterX = puzzle.px + PLAYER_W / 2;
        const onLadderNow = ladderUp && playerCenterX >= 188 && playerCenterX <= 232;
        if (onLadderNow) {
          puzzle.py = Math.max(LADDER_CLIFF_Y, Math.min(LADDER_GROUND_Y, puzzle.py + vy * PLAYER_SPEED * dt));
        } else {
          // 崖の上にいるときは崖上端へ、それ以外は地面へ重力で接地する
          const targetY = puzzle.px + PLAYER_W > LADDER_CLIFF_X + 2 && puzzle.py <= LADDER_CLIFF_Y + 14
            ? LADDER_CLIFF_Y
            : LADDER_GROUND_Y;
          if (puzzle.py < targetY) {
            puzzle.py = Math.min(targetY, puzzle.py + GRAVITY_SPEED * dt);
          } else {
            puzzle.py = targetY;
          }
          if (vy < 0 && !hitObstacle && puzzle.lockedMessageCooldown <= 0) {
            hitObstacle = {
              msg: ladderUp ? 'ここでは登れない。ハシゴの位置で上（↑）を押そう！' : 'ジャンプしても届かない！ハシゴを立てて登ろう。'
            };
          }
        }
      } else {
        const minY = getStageWalkableMinY(fd);
        const nextY = Math.max(minY, Math.min(STAGE_H - PLAYER_H, puzzle.py + vy * PLAYER_SPEED * dt));
        const rectY = { x: puzzle.px, y: nextY, w: PLAYER_W, h: PLAYER_H };
        const blockedY = wallObstacles.find(function (ob) {
          return rectsOverlap(rectY, ob);
        });
        if (canCollideSign && rectsOverlap(rectY, { x: signDef.x, y: signDef.y, w: signDef.w, h: signDef.h })) {
          hitSign = true;
        } else if (canCollideRock && rectsOverlap(rectY, { x: rockDef.x, y: rockDef.y, w: rockDef.w, h: rockDef.h })) {
          hitRock = true;
        } else if (blockedY) {
          if (!hitObstacle) hitObstacle = blockedY;
        } else {
          puzzle.py = nextY;
        }
      }

      if (hitObstacle && puzzle.lockedMessageCooldown <= 0) {
        puzzle.lockedMessageCooldown = 0.85;
        playSe('errorHit');
        if (hitObstacle.msg) {
          setFeedback($('stage-feedback'), hitObstacle.msg, 'fail');
        } else if (hitObstacle.kind === 'gate-hidden') {
          setFeedback($('stage-feedback'), '通路が消えていて渡れない。', 'fail');
        } else if (hitObstacle.kind === 'gate-blocked') {
          setFeedback($('stage-feedback'), '通路が塞がれて通れない。', 'fail');
        } else if (hitObstacle.kind === 'swallowed') {
          setFeedback(
            $('stage-feedback'),
            wall3Transparent ? '見えない壁にぶつかった。' : '壁に塞がれて通れない。',
            'fail'
          );
        } else if (hitObstacle.kind === 'wall') {
          setFeedback($('stage-feedback'), wall3Transparent ? '見えない壁にぶつかった。' : '上の壁は通れない。', 'info');
        }
      }

      const pRect = { x: puzzle.px, y: puzzle.py, w: PLAYER_W, h: PLAYER_H };

      if (hitSign && puzzle.lockedMessageCooldown <= 0) {
        puzzle.lockedMessageCooldown = 0.7;
        playSe('select');
        const signText = (signDef && signDef.signMessage) || 'ホワイトボード';
        showSignPopup(puzzle.objEls.sign, signDef, signText, 'p');
        setFeedback($('stage-feedback'), '📝 ホワイトボード：「' + signText + '」', 'info');
      }

      if (hitRock) {
        if (isDoorKeyRockKey()) {
          puzzle.hasKey = true;
          puzzle.doorOpen = true;
          playSe('unlock');
          syncPuzzleVisuals();
          setFeedback($('stage-feedback'), '鍵を手に入れて扉が開いた！', 'success');
        } else if (puzzle.lockedMessageCooldown <= 0) {
          puzzle.lockedMessageCooldown = 0.8;
          playSe('errorHit');
          setFeedback(
            $('stage-feedback'),
            isPuzzleObjTransparent('rock')
              ? '見えない何かにぶつかった！透明にしても存在は残っているようだ。'
              : '岩が道を塞いでいる。',
            'fail'
          );
        }
      }

      if (mech === 'bridge-valley') {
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

            if (!validShape || !onBridgeX || !onBridgeY) {
              state.mistakeCount += 1;
              playSe('fall');
              puzzle.px = fd.puzzle.startPos.x;
              puzzle.py = fd.puzzle.startPos.y;
              setFeedback(
                $('stage-feedback'),
                !validShape
                  ? '橋の形になっておらず谷に落ちてしまった！'
                  : !onBridgeY
                    ? '橋の上を通らないと谷に落ちてしまう！'
                    : '橋が届かず、谷に落ちてしまった！',
                'fail'
              );
            }
          }
        }
      } else if (mech === 'traffic-signal') {
        const stopped = isSignalStopped();
        const vanished = isTrafficCarVanished();
        const soft = isTrafficCarSoft();
        const carDef = findPuzzleObject('car');
        const cwStart = 130;
        const cwEnd = 250;

        if (!vanished) {
          for (let i = 0; i < puzzle.cars.length; i++) {
            const cx = puzzle.cars[i];
            const carRight = cx + (carDef ? carDef.w : 46);
            const onCrosswalk = cx < cwEnd && carRight > cwStart;

            if (!stopped || onCrosswalk) {
              puzzle.cars[i] -= puzzle.carSpeed * dt;
              if (!stopped && puzzle.cars[i] < -60) puzzle.cars[i] += STAGE_W + 60;
            }

            if (!soft && carDef && (!stopped || onCrosswalk)) {
              const cRect = { x: puzzle.cars[i], y: carDef.y, w: carDef.w, h: carDef.h };
              if (rectsOverlap(pRect, cRect)) {
                state.mistakeCount += 1;
                playSe('errorHit');
                puzzle.px = fd.puzzle.startPos.x;
                puzzle.py = fd.puzzle.startPos.y;
                setFeedback($('stage-feedback'), '暴走車に弾き飛ばされてしまった！', 'fail');
                break;
              }
            }
          }
        }
      }

      // ゴール到達判定（自動遷移を廃止し、簡潔な解説＋タップ／クリックで次ステージへ）
      if (!isGoalDoorLocked && rectsOverlap({ x: puzzle.px, y: puzzle.py, w: PLAYER_W, h: PLAYER_H }, g)) {
        puzzle.walkFrame = 0;
        puzzle.walkAnimTime = 0;
        puzzle.lastPoseKey = puzzle.facing + ':0';
        if (Assets && typeof Assets.setPlayerPose === 'function') {
          Assets.setPlayerPose(puzzle.playerEl, puzzle.facing, 0);
        }
        state.isRunning = true;
        stopPuzzleLoop();
        renderPuzzleInspector();
        const solId = detectCurrentPuzzleSolutionId();
        const rec = recordStageSolution(fd.id, solId);
        playSe(rec && rec.isNew ? 'achNew' : 'stageClear');
        if (fd.isTutorial && Achievements) {
          Achievements.markTutorialCompleted();
        }
        if (!puzzle.usedAssist && state.difficulty !== 'easy') {
          state.challengeClearedCount += 1;
        }
        const totalFloors = Math.max(1, state.course.length);
        const curFloorNum = Math.max(1, totalFloors - state.floorIndex);
        const nextFloorNum = Math.max(1, totalFloors - (state.floorIndex + 1));
        const fcMap = Data.STORY && Data.STORY.floorComments ? Data.STORY.floorComments : null;
        const floorComments = fcMap
          ? Array.isArray(fcMap)
            ? fcMap
            : state.courseKey === 'bootstrap'
              ? fcMap.bootstrap || []
              : fcMap.htmlcss || []
          : [];
        const comment = !state.isTutorialOnly && floorComments.length
          ? floorComments[state.floorIndex % floorComments.length]
          : '';
        const solInfo =
          (rec && rec.solution) ||
          (Array.isArray(fd.solutions) &&
            fd.solutions.find(function (s) {
              return s && s.id === solId;
            })) ||
          null;
        const badgeText = state.isTutorialOnly
          ? '🔰 STAGE CLEAR (TUTORIAL)'
          : '🎉 STAGE CLEAR (' + curFloorNum + 'F)';
        const achName = (solInfo && (solInfo.achievement || solInfo.title)) || '';
        const achText =
          rec && rec.isNew && achName
            ? '🏆 「' + achName + '」を達成！'
            : achName
              ? '🏆 実績「' + achName + '」'
              : '';
        const btnLabel = state.isTutorialOnly
          ? 'タイトルへ戻る ▶'
          : nextFloorNum === 1
            ? '1F 出口ロビーへ進む ▶'
            : nextFloorNum + 'F へ降りる ▶';
        const shortFeedback =
          rec && rec.isNew && achName ? '🏆 「' + achName + '」を達成！' : 'STAGE CLEAR!';
        setFeedback($('stage-feedback'), shortFeedback, 'success');
        syncPuzzlePositions();
        showPuzzleClearOverlay(
          {
            badge: badgeText,
            achText: achText,
            achIsNew: !!(rec && rec.isNew),
            solTitle: solInfo ? solInfo.title : fd.title || 'ステージクリア！',
            codeHint: solInfo ? solInfo.codeHint || '' : '',
            desc: solInfo ? solInfo.desc || '' : 'コードの書き換えで障害をクリアしました！',
            broadcast: comment,
            btnLabel: btnLabel
          },
          function () {
            state.isRunning = false;
            advanceFloor();
          }
        );
        return;
      }

      syncPuzzlePositions();
    }

    puzzle.rafId = global.requestAnimationFrame(puzzleTick);
  }

  // ------------------------------------------------------------------
  // 1F 出口ロビー（講師陣最終実技：HTML/CSS ＆ Bootstrap 5・毎回ランダム3フェーズ）
  // ------------------------------------------------------------------
  function startBossBattle() {
    state.bossHp = state.bossPhases.length;
    state.bossPhaseIndex = 0;
    state.isRunning = false;
    $('chk-no-timer').checked = false;
    const bossNameEl = $('boss-name');
    if (bossNameEl) {
      bossNameEl.textContent =
        state.courseKey === 'bootstrap' ? 'Tech0 講師陣（BS5 実技）' : 'Tech0 講師陣（最終実技）';
    }
    updateHud();
    playSe('examWarn');
    showScreen('screen-boss');
    loadBossPhase();
  }

  function updateBossHpText() {
    let dots = '';
    for (let i = 0; i < state.bossPhases.length; i++) {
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

  function loadBossPhase() {
    stopBossTimer();
    clearScheduled();
    hideClearOverlays();

    const phase = state.bossPhases[state.bossPhaseIndex];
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

    const bossIntroMap = Data.STORY && Data.STORY.bossIntro ? Data.STORY.bossIntro : {};
    const introText = state.courseKey === 'bootstrap' ? bossIntroMap.bootstrap : bossIntroMap.htmlcss;
    const introMsg =
      state.bossPhaseIndex === 0 && introText
        ? introText
        : '時間内にコードで対処して「できた！」を押そう（解法は最大3通り）。';
    setFeedback($('boss-feedback'), introMsg, 'info');

    buildBossScene(phase);
    selectBossObject(bossState.selectedObjId, false);
    applyBossPreview(phase);
    startBossTimer();
  }

  function selectBossObject(objId, keepTabIfExists) {
    if (state.isRunning) return;
    const phase = state.bossPhases[state.bossPhaseIndex];
    const obj = findBossObject(phase, objId);
    if (!obj) return;

    bossState.selectedObjId = obj.id;
    playSe('select');
    const sortedTabs = Inspector.getSortedTabs(obj);
    if (
      !keepTabIfExists ||
      !sortedTabs.some(function (t) {
        return t.key === bossState.selectedTabKey;
      })
    ) {
      const firstEditable = sortedTabs.find(function (t) {
        return !t.readOnly;
      });
      bossState.selectedTabKey = (firstEditable || sortedTabs[0] || { key: 'html' }).key;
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
    const kind = phase.sceneKind;
    const vp = $('boss-viewport');
    vp.innerHTML = '';

    const bossAssetKey = state.courseKey === 'bootstrap' ? 'bsBoss' : 'boss';
    const topRow = document.createElement('div');
    topRow.className = 'boss-top-row';
    const boss = Assets.createElement(bossAssetKey, { extraClass: 'boss-entity' });
    boss.id = 'boss-entity';
    if (kind === 'counter') makeBossSelectable(boss, 'boss', 'ボス本体');
    const impactFx = document.createElement('div');
    impactFx.id = 'boss-impact-fx';
    impactFx.className = 'boss-impact-fx';
    impactFx.setAttribute('aria-hidden', 'true');
    topRow.appendChild(boss);
    topRow.appendChild(impactFx);
    vp.appendChild(topRow);

    if (kind === 'hammer') {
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
    } else if (kind === 'scythe') {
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
    } else if (kind === 'laser') {
      const scene = document.createElement('div');
      scene.className = 'boss-laser-scene';
      scene.id = 'boss-laser-scene';
      makeBossSelectable(scene, 'arena', '自機・配置エリア');

      const cannon = document.createElement('div');
      cannon.className = 'boss-laser-cannon';
      cannon.id = 'boss-laser-cannon';
      makeBossSelectable(cannon, 'laser', '破壊レーザー');

      const beam = document.createElement('div');
      beam.className = 'boss-laser-beam';
      beam.id = 'boss-laser-beam';
      beam.textContent = '⚡ LASER ⚡';
      cannon.appendChild(beam);

      const player = Assets.createElement('player');
      player.id = 'boss-laser-player';
      player.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!state.isRunning) selectBossObject('arena', false);
      });

      scene.appendChild(cannon);
      scene.appendChild(player);
      vp.appendChild(scene);
    } else if (kind === 'curse') {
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
      curse.textContent = '呪いの透明膜';
      makeBossSelectable(curse, 'curse', '呪いの膜');

      scene.appendChild(guardBtn);
      scene.appendChild(curse);
      vp.appendChild(scene);
    } else if (kind === 'counter') {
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
    const kind = phase.sceneKind;
    const isBs = state.courseKey === 'bootstrap';
    const vals = bossState.values;

    if (kind === 'hammer') {
      const arena = $('boss-arena');
      const hammer = $('boss-hammer');
      if (arena) {
        arena.style.cssText = '';
        arena.style.display = 'flex';
        arena.style.justifyContent = 'center';
        if (isBs) {
          const aHtml = vals['arena:html'] || '';
          const isFlex = hasClass(aHtml, 'd-flex') || hasClass(aHtml, 'd-inline-flex');
          if (!isFlex) {
            arena.style.display = 'block';
          } else if (hasClass(aHtml, 'justify-content-end')) {
            arena.style.justifyContent = 'flex-end';
          } else if (hasClass(aHtml, 'justify-content-start')) {
            arena.style.justifyContent = 'flex-start';
          }
        } else {
          const decls = extractCssDeclarations(vals['arena:css'] || '');
          if (decls) applySafeCssDeclarations(arena, decls);
        }
      }
      if (hammer) {
        if (isBs) {
          const hHtml = vals['hammer:html'] || '';
          const hidden = hasClass(hHtml, 'd-none') || (hasClass(hHtml, 'collapse') && !hasClass(hHtml, 'show'));
          hammer.classList.toggle('is-css-hidden', hidden);
          hammer.style.opacity = !hidden && hasClass(hHtml, 'opacity-0') ? '0.1' : '1';
        } else {
          const hCss = extractCssDeclarations(vals['hammer:css'] || '');
          const isNone = extractLastCssValue(hCss, 'display').toLowerCase() === 'none';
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
      }
    } else if (kind === 'scythe') {
      const player = $('boss-player-layer');
      const shield = $('boss-shield');
      const scythe = $('boss-scythe');
      const tag = $('boss-layer-tag');

      if (isBs) {
        const pHtml = vals['player:html'] || '';
        const sHtml = vals['shield:html'] || '';
        const scHtml = vals['scythe:html'] || '';
        const pStatic = hasClass(pHtml, 'position-static');
        const sStatic = hasClass(sHtml, 'position-static');
        const pRel = !pStatic && (hasClass(pHtml, 'position-relative') || hasClass(pHtml, 'position-absolute'));
        const sRel = !sStatic && (hasClass(sHtml, 'position-relative') || hasClass(sHtml, 'position-absolute'));
        const parseBsZ = function (html, fallback) {
          if (hasClass(html, 'z-n1')) return -1;
          if (hasClass(html, 'z-0')) return 0;
          if (hasClass(html, 'z-1')) return 1;
          if (hasClass(html, 'z-2')) return 2;
          if (hasClass(html, 'z-3')) return 3;
          return fallback;
        };
        const playerZ = parseBsZ(pHtml, 2);
        const shieldZ = parseBsZ(sHtml, 1);
        const behind = pRel && sRel && playerZ < shieldZ;
        if (player) {
          player.style.position = pRel ? 'relative' : 'static';
          player.style.zIndex = pRel ? String(playerZ) : 'auto';
          player.classList.toggle('is-behind-shield', behind);
        }
        if (shield) {
          shield.style.zIndex = sRel ? String(shieldZ) : 'auto';
        }
        if (scythe) {
          const hidden = hasClass(scHtml, 'd-none') || (hasClass(scHtml, 'collapse') && !hasClass(scHtml, 'show'));
          scythe.classList.toggle('is-css-hidden', hidden);
          scythe.style.opacity = !hidden && hasClass(scHtml, 'opacity-0') ? '0.1' : '1';
        }
        if (tag) {
          tag.textContent = !pRel || !sRel ? 'position-static では無効' : behind ? '自機：盾の後ろ' : '自機：盾の前';
        }
      } else {
        const pCss = extractCssDeclarations(vals['player:css'] || '');
        const sCss = extractCssDeclarations(vals['shield:css'] || '');
        const pZRaw = parseInt(extractLastCssValue(pCss, 'z-index'), 10);
        const sZRaw = parseInt(extractLastCssValue(sCss, 'z-index'), 10);
        const playerZ = Number.isFinite(pZRaw) ? pZRaw : 10;
        const shieldZ = Number.isFinite(sZRaw) ? sZRaw : 5;
        const pStatic = extractLastCssValue(pCss, 'position').toLowerCase() === 'static';
        const sStatic = extractLastCssValue(sCss, 'position').toLowerCase() === 'static';
        const behind = !pStatic && !sStatic && playerZ < shieldZ;
        if (player) {
          player.style.position = pStatic ? 'static' : 'relative';
          player.style.zIndex = pStatic ? 'auto' : String(playerZ);
          player.classList.toggle('is-behind-shield', behind);
        }
        if (shield) {
          shield.style.position = sStatic ? 'static' : 'absolute';
          shield.style.zIndex = sStatic ? 'auto' : String(shieldZ);
        }
        const scCss = extractCssDeclarations(vals['scythe:css'] || '');
        if (scythe) {
          const isNone = extractLastCssValue(scCss, 'display').toLowerCase() === 'none';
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
          scythe.classList.toggle('is-css-hidden', isNone);
        }
        if (tag) {
          tag.textContent = pStatic || sStatic ? 'position: static では無効' : behind ? '自機：盾の後ろ' : '自機：盾の前';
        }
      }
    } else if (kind === 'laser') {
      const scene = $('boss-laser-scene');
      const cannon = $('boss-laser-cannon');
      const beam = $('boss-laser-beam');
      if (isBs) {
        const aHtml = vals['arena:html'] || '';
        const lHtml = stripHtmlComments(vals['laser:html'] || '');
        const isFlex = hasClass(aHtml, 'd-flex') || hasClass(aHtml, 'd-inline-flex');
        if (scene) {
          scene.style.alignItems =
            isFlex && hasClass(aHtml, 'align-items-end')
              ? 'flex-end'
              : isFlex && hasClass(aHtml, 'align-items-center')
                ? 'center'
                : 'flex-start';
        }
        if (cannon) cannon.classList.toggle('is-clipped', /\boverflow-(?:hidden|clip)\b/i.test(lHtml));
        if (beam) {
          beam.classList.toggle('is-css-hidden', /\bd-none\b/i.test(lHtml));
          beam.style.opacity = /\bopacity-0\b/i.test(lHtml) ? '0.1' : '1';
        }
      } else {
        const aCss = extractCssDeclarations(vals['arena:css'] || '');
        const rawL = vals['laser:css'] || '';
        const cCss = extractCssForSelector(rawL, '.cannon') || extractCssDeclarations(rawL);
        const bCss = extractCssForSelector(rawL, '.laser') || extractCssDeclarations(rawL);
        if (scene) {
          const isFlex = /^(?:inline-)?flex$/i.test(extractLastCssValue(aCss, 'display'));
          const ai = extractLastCssValue(aCss, 'align-items').toLowerCase();
          const safeAi = /^(flex-start|flex-end|center|start|end|stretch|baseline)$/.test(ai) ? ai : 'flex-start';
          scene.style.alignItems = isFlex ? safeAi : 'flex-start';
        }
        const ov = extractLastCssValue(cCss, 'overflow').toLowerCase();
        if (cannon) cannon.classList.toggle('is-clipped', ov === 'hidden' || ov === 'clip');
        if (beam) {
          const isNone = extractLastCssValue(bCss, 'display').toLowerCase() === 'none';
          const op = parseFloat(extractLastCssValue(bCss, 'opacity'));
          beam.classList.toggle('is-css-hidden', isNone);
          beam.style.opacity = Number.isFinite(op) && op <= 0.1 ? '0.1' : '1';
        }
      }
    } else if (kind === 'curse') {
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
    } else if (kind === 'counter') {
      const btn = $('boss-turret-btn');
      if (btn) {
        const btnHtml = String(vals['turretBtn:html'] || '');
        const btnTag = parseHtmlTag(btnHtml);
        const attrs = btnTag.attrs || {};
        const unlocked =
          btnTag.tag === 'button' &&
          !Object.prototype.hasOwnProperty.call(attrs, 'disabled') &&
          !Object.prototype.hasOwnProperty.call(attrs, 'enabled') &&
          !Object.prototype.hasOwnProperty.call(attrs, 'readonly') &&
          (!isBs || (hasClass(btnHtml, 'btn') && !hasClass(btnHtml, 'disabled')));
        btn.style.background = unlocked ? '#2563eb' : '#475569';
        btn.style.borderColor = unlocked ? '#60a5fa' : '#64748b';
        btn.style.opacity = unlocked ? '1' : '0.75';
        btn.textContent = unlocked ? '反撃ビーム（READY!）' : '反撃ビーム（LOCKED）';
      }

      const boss = $('boss-entity');
      if (boss) {
        if (isBs) {
          const bHtml = vals['boss:html'] || '';
          const hidden = hasClass(bHtml, 'd-none') || (hasClass(bHtml, 'collapse') && !hasClass(bHtml, 'show'));
          boss.classList.toggle('is-css-hidden', hidden);
          boss.style.opacity = !hidden && hasClass(bHtml, 'opacity-0') ? '0.1' : '1';
        } else {
          const bCss = extractCssDeclarations(vals['boss:css'] || '');
          const isNone = extractLastCssValue(bCss, 'display').toLowerCase() === 'none';
          renderImageHtmlState(boss, vals['boss:html'] || '', {
            defaultKey: 'boss',
            cssDeclarations: bCss,
            mapSrc: function (src) {
              if (src.indexOf('slime') >= 0) return 'slime';
              if (src.indexOf('chick') >= 0) return 'chick';
              if (src.indexOf('dragon') >= 0 || src.indexOf('boss') >= 0) return 'boss';
              return 'brokenImg';
            }
          });
          boss.classList.toggle('is-css-hidden', isNone);
        }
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
      const chkNoTimer = $('chk-no-timer');
      if (state.currentScreen !== 'screen-boss' || state.isRunning || (chkNoTimer && chkNoTimer.checked)) {
        return;
      }
      state.bossTimeLeft = Math.max(0, state.bossTimeLeft - dtSec);
      renderBossTimer();
      if (state.bossTimeLeft <= 0) {
        stopBossTimer();
        runBossPhase(true);
      }
    }, 100);
  }

  function renderBossTimer() {
    const chk = $('chk-no-timer');
    const txt = $('boss-timer-text');
    const bar = $('boss-timer-bar');
    const noTimer = !!(chk && chk.checked);
    if (txt) txt.textContent = noTimer ? '停止中' : state.bossTimeLeft.toFixed(1) + 's';
    const pct = noTimer ? 100 : Math.max(0, (state.bossTimeLeft / Math.max(1, state.bossTimerMax)) * 100);
    if (bar) bar.style.width = pct + '%';
  }

  function runBossPhase(isTimeout) {
    if (state.isRunning) return;
    stopBossTimer();
    state.isRunning = true;

    const phase = state.bossPhases[state.bossPhaseIndex];
    if (phase) renderBossInspector(phase);
    if (bossInspector) bossInspector.setRunDisabled(true);

    const fb = $('boss-feedback');
    const bossEl = $('boss-entity');
    const impactFx = $('boss-impact-fx');
    const result = phase.evaluate(bossState.values, CodeHelpers);

    if (isTimeout && !result.ok) {
      result.msg = '時間切れ！' + result.msg;
    }

    if (phase.sceneKind === 'hammer' && result.method !== 'vanish' && result.method !== 'collapse') {
      const hammer = $('boss-hammer');
      if (hammer) hammer.classList.add(result.ok && result.method === 'swap' ? 'is-soft-hit' : 'is-striking');
      playSe(result.ok && result.method === 'swap' ? 'softSwap' : 'bossAttack');
    } else if (phase.sceneKind === 'scythe' && result.method !== 'vanish' && result.method !== 'collapse') {
      const scythe = $('boss-scythe');
      if (scythe) scythe.classList.add(result.ok && result.method === 'swap' ? 'is-soft-hit' : 'is-sweeping');
      playSe(result.ok && result.method === 'swap' ? 'softSwap' : 'bossAttack');
    } else if (phase.sceneKind === 'laser' && result.method !== 'vanish' && result.method !== 'overflow') {
      const beam = $('boss-laser-beam');
      if (beam) beam.classList.add('is-firing');
      playSe('bossAttack');
    } else if (phase.sceneKind === 'curse' && result.ok) {
      const curse = $('boss-curse');
      const guardBtn = $('boss-guard-btn');
      if (curse && result.method !== 'curse-vanish') curse.classList.add('is-passed');
      if (guardBtn) guardBtn.classList.add('is-activated');
      playSe('switchOn');
    } else if (phase.sceneKind === 'counter' && result.ok && result.method === 'beam') {
      playSe('beamFire');
      const beam = $('boss-beam-shot');
      const turret = $('boss-turret');
      if (beam && turret && bossEl) {
        const tRect = turret.getBoundingClientRect();
        const bRect = bossEl.getBoundingClientRect();
        const dx = bRect.left + bRect.width / 2 - (tRect.left + tRect.width / 2);
        const dy = bRect.top + bRect.height / 2 - (tRect.top + tRect.height / 2);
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
        const rec = recordStageSolution(phase.id, result.method);
        playSe(rec && rec.isNew ? 'achNew' : 'stageClear');
        if (bossEl && result.method !== 'vanish' && result.method !== 'collapse') {
          bossEl.classList.add('anim-hit', 'anim-shake');
        }
        if (impactFx && !impactFx.classList.contains('is-beam-impact')) {
          impactFx.classList.add('is-counter-impact');
        }
        if (!bossState.usedAssist && state.difficulty !== 'easy') state.challengeClearedCount += 1;
        const achNameBoss =
          (rec && rec.solution && (rec.solution.achievement || rec.solution.title)) || '';
        const achSuffix =
          rec && rec.isNew && achNameBoss ? ' 🏆 「' + achNameBoss + '」を達成！' : '';
        setFeedback(fb, (isTimeout ? 'ギリギリ間に合った！ ' : '') + result.msg + achSuffix, 'success');

        const solInfo =
          (rec && rec.solution) ||
          (Array.isArray(phase.solutions) &&
            phase.solutions.find(function (s) {
              return s && s.id === result.method;
            })) ||
          null;
        const solAchName = (solInfo && (solInfo.achievement || solInfo.title)) || achNameBoss;
        const bossAchText =
          rec && rec.isNew && solAchName
            ? '🏆 「' + solAchName + '」を達成！'
            : solAchName
              ? '🏆 実績「' + solAchName + '」'
              : '';
        const isFinalPhase = state.bossHp <= 0 || state.bossPhaseIndex + 1 >= state.bossPhases.length;

        schedule(function () {
          showBossClearOverlay(
            {
              badge:
                '🎉 STAGE CLEAR (1F ' +
                (state.bossPhaseIndex + 1) +
                '/' +
                state.bossPhases.length +
                ')',
              achText: bossAchText,
              achIsNew: !!(rec && rec.isNew),
              solTitle: solInfo ? solInfo.title : phase.name || 'クリア！',
              codeHint: solInfo ? solInfo.codeHint || '' : '',
              desc: solInfo ? solInfo.desc || result.msg : result.msg,
              btnLabel: isFinalPhase ? '脱出リザルトを見る ▶' : 'タップ / クリックして次のお題へ ▶'
            },
            function () {
              state.bossPhaseIndex += 1;
              if (state.bossHp <= 0 || state.bossPhaseIndex >= state.bossPhases.length) {
                state.floorsCleared += 1;
                finishGame(true);
              } else {
                loadBossPhase();
              }
            }
          );
        }, 650);
      } else {
        state.hp -= 1;
        state.mistakeCount += 1;
        playSe('errorHit');
        updateHud();
        const bossVp = $('boss-viewport');
        if (bossVp) bossVp.classList.add('anim-shake');
        setFeedback(fb, result.msg, 'fail');

        schedule(function () {
          const vpNow = $('boss-viewport');
          if (vpNow) vpNow.classList.remove('anim-shake');
          if (state.hp <= 0) finishGame(false);
          else loadBossPhase();
        }, 1300);
      }
    }, 450);
  }

  // ------------------------------------------------------------------
  // リザルト & ランキング & アチーブメント画面
  // ------------------------------------------------------------------
  function finishGame(cleared) {
    clearScheduled();
    stopBossTimer();
    stopTotalTimer();
    stopPuzzleLoop();
    state.isRunning = false;

    let newlyUnlockedBootstrap = false;
    if (cleared && Achievements && !state.isTutorialOnly) {
      const clearRes = Achievements.markCourseCleared(state.courseKey);
      newlyUnlockedBootstrap = !!(clearRes && clearRes.newlyUnlockedBootstrap);
    }
    playSe(cleared ? 'escapeClear' : 'gameOver');

    const totalFloors = Math.max(1, state.course.length);
    const clearTimeSec = getElapsedSec();
    const scoreData = Score.calculateScore({
      cleared: cleared,
      hpLeft: state.hp,
      maxHp: MAX_HP,
      clearTimeSec: clearTimeSec,
      challengeClearedCount: state.challengeClearedCount,
      mistakeCount: state.mistakeCount,
      floorsCleared: state.floorsCleared,
      totalFloors: totalFloors
    });

    state.lastResult = {
      cleared: cleared,
      course: state.courseKey,
      hpLeft: state.hp,
      clearTimeSec: clearTimeSec,
      score: scoreData.total,
      rank: scoreData.rank
    };
    state.scoreSaved = false;

    const isTutorialRun = state.isTutorialOnly;
    const courseName = isTutorialRun ? 'チュートリアル' : COURSE_LABELS[state.courseKey] || '1周目 HTML/CSS';
    const kickerEl = $('result-kicker');
    if (kickerEl) kickerEl.textContent = cleared ? (isTutorialRun ? 'TUTORIAL CLEAR!' : 'ESCAPED!') : isTutorialRun ? 'TUTORIAL RETRY' : 'GAME OVER';
    const titleEl = $('result-title');
    if (titleEl) {
      titleEl.textContent = cleared
        ? isTutorialRun
          ? 'チュートリアル完了！本番の 10F 脱出に挑戦しよう！'
          : courseName + ' 10F→1F 脱出成功！'
        : isTutorialRun
          ? 'チュートリアル：もう一度挑戦してみよう！'
          : courseName + '：脱出失敗…リベンジしよう！';
    }

    const storyBox = $('result-story-box');
    if (storyBox) {
      const endings = Data.STORY && Data.STORY.endings ? Data.STORY.endings : {};
      const endText = cleared
        ? isTutorialRun
          ? endings.tutorialClear || ''
          : state.courseKey === 'bootstrap'
            ? endings.bootstrapClear || ''
            : endings.htmlcssClear || ''
        : endings.gameOver || '';
      storyBox.textContent = endText;
      storyBox.classList.toggle('hidden', !endText);
    }

    const unlockBanner = $('result-unlock-banner');
    if (unlockBanner) {
      unlockBanner.classList.toggle('hidden', !newlyUnlockedBootstrap);
    }

    const rankEl = $('result-rank');
    if (rankEl) {
      rankEl.textContent = scoreData.rank;
      rankEl.className = 'result-rank rank-' + scoreData.rank.toLowerCase();
    }

    const scoreEl = $('result-score');
    if (scoreEl) scoreEl.textContent = String(scoreData.total);
    const breakdownEl = $('result-breakdown');
    if (breakdownEl) {
      breakdownEl.textContent =
        '基本 ' + scoreData.breakdown.base +
        ' ＋ HP ' + scoreData.breakdown.hp +
        ' ＋ タイム ' + scoreData.breakdown.time +
        ' ＋ ボーナス ' + scoreData.breakdown.bonus +
        '（' + courseName + ' / ' + DIFF_LABELS[state.difficulty] + '・残りHP ' + state.hp + '/' + MAX_HP + '・タイム ' + Score.formatTime(clearTimeSec) + '）';
    }

    renderRunDiscoveries();

    const rankForm = $('ranking-form');
    if (rankForm) rankForm.classList.toggle('hidden', isTutorialRun);
    const saveMsg = $('ranking-save-msg');
    if (saveMsg) {
      saveMsg.textContent = '';
      saveMsg.className = 'save-msg';
    }
    const saveBtn = $('btn-save-score');
    if (saveBtn) saveBtn.disabled = isTutorialRun;
    const nickInput = $('input-nickname');
    if (nickInput) nickInput.value = '';

    const rankList = $('ranking-list');
    if (rankList) renderRankingList(rankList);
    showScreen('screen-result');
  }

  function renderRunDiscoveries() {
    const wrap = $('result-solutions-wrap');
    const listEl = $('result-solutions-list');
    if (!wrap || !listEl) return;
    listEl.innerHTML = '';

    if (!state.runDiscoveries.length) {
      wrap.classList.add('hidden');
      return;
    }

    wrap.classList.remove('hidden');
    state.runDiscoveries.forEach(function (d) {
      const li = document.createElement('li');
      li.className = 'result-sol-item';

      const stageSpan = document.createElement('span');
      stageSpan.className = 'result-sol-stage';
      stageSpan.textContent = d.stageTitle;

      const rightSpan = document.createElement('span');
      rightSpan.className = 'result-sol-name';
      rightSpan.textContent = d.achievementName || d.solutionTitle;

      if (d.isNew) {
        const badge = document.createElement('span');
        badge.className = 'result-sol-new';
        badge.textContent = '達成!';
        rightSpan.appendChild(badge);
      }

      li.appendChild(stageSpan);
      li.appendChild(rightSpan);
      listEl.appendChild(li);
    });
  }

  async function renderRankingList(targetEl) {
    if (!targetEl) return;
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
      const nameText = document.createElement('span');
      nameText.className = 'ranking-name-text';
      nameText.textContent = item.nickname;
      const courseTag = document.createElement('span');
      courseTag.className = 'ranking-course-tag' + (item.course === 'bootstrap' ? ' is-bootstrap' : '');
      courseTag.textContent = item.course === 'bootstrap' ? 'BS5' : 'HTML/CSS';
      name.appendChild(nameText);
      name.appendChild(courseTag);

      const score = document.createElement('span');
      score.className = 'ranking-score';
      score.textContent = item.score + '点';

      const safeRankKey =
        ['s', 'a', 'b', 'c'].indexOf(String(item.rank || '').toLowerCase()) >= 0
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

  function renderAchievementsScreen(filterCourse) {
    if (!Achievements) return;
    state.achFilter = filterCourse || 'all';

    document.querySelectorAll('.ach-filter-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.filter === state.achFilter);
    });

    const stats = Achievements.getStats(state.achFilter);
    const prog = stats.progress;

    const countEl = $('ach-summary-count');
    if (countEl) {
      countEl.textContent =
        '発見済み解法：' +
        stats.foundSolutions +
        ' / ' +
        stats.totalSolutions +
        '（' +
        stats.percent +
        '%・完全制覇 ' +
        stats.completedStages +
        '/' +
        stats.totalStages +
        '）';
    }
    const clearsEl = $('ach-summary-clears');
    if (clearsEl) {
      clearsEl.textContent =
        '1周目クリア ' +
        (prog.clearCounts.htmlcss || 0) +
        '回 / 2周目クリア ' +
        (prog.clearCounts.bootstrap || 0) +
        '回';
    }
    const barEl = $('ach-progress-bar');
    if (barEl) barEl.style.width = stats.percent + '%';

    const listEl = $('ach-stage-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const catalog = Achievements.getCatalog();
    catalog.forEach(function (stage) {
      if (state.achFilter !== 'all' && stage.course !== state.achFilter) return;

      const foundIds = Array.isArray(prog.discovered[stage.id]) ? prog.discovered[stage.id] : [];
      const isComplete = stage.solutions.length > 0 && foundIds.length >= stage.solutions.length;

      const card = document.createElement('div');
      card.className = 'ach-stage-card' + (isComplete ? ' is-complete' : '');

      const head = document.createElement('div');
      head.className = 'ach-stage-head';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'ach-stage-title-wrap';

      const tag = document.createElement('span');
      tag.className =
        'ach-course-tag' +
        (stage.course === 'tutorial'
          ? ' is-tutorial'
          : stage.isBoss
            ? ' is-boss'
            : stage.course === 'bootstrap'
              ? ' is-bootstrap'
              : '');
      tag.textContent =
        stage.course === 'tutorial'
          ? 'チュートリアル'
          : stage.category === 'boss-htmlcss'
            ? '1周目ボス'
            : stage.category === 'boss-bootstrap'
              ? '2周目ボス'
              : stage.course === 'bootstrap'
                ? '2周目 BS5'
                : '1周目 HTML/CSS';

      const title = document.createElement('span');
      title.className = 'ach-stage-title';
      title.textContent = stage.title;

      titleWrap.appendChild(tag);
      titleWrap.appendChild(title);

      const ratio = document.createElement('span');
      ratio.className = 'ach-stage-ratio';
      ratio.textContent = (isComplete ? '★ ' : '') + foundIds.length + ' / ' + stage.solutions.length + ' 解法';

      head.appendChild(titleWrap);
      head.appendChild(ratio);
      card.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'ach-sol-grid';

      stage.solutions.forEach(function (sol, idx) {
        const found = foundIds.indexOf(sol.id) >= 0;
        const slot = document.createElement('div');
        slot.className = 'ach-sol-slot' + (found ? ' is-found' : '');

        const sHead = document.createElement('div');
        sHead.className = 'ach-sol-head';
        const achLabel = sol.achievement || sol.title;
        sHead.textContent = found ? '🏆 ' + achLabel : '🔒 実績 ' + (idx + 1) + '：???';
        slot.appendChild(sHead);

        if (found) {
          const sTech = document.createElement('div');
          sTech.className = 'ach-sol-tech';
          sTech.textContent = sol.title;
          slot.appendChild(sTech);
        }

        const sDesc = document.createElement('div');
        sDesc.className = 'ach-sol-desc';
        sDesc.textContent = found ? sol.desc : '別のアプローチでクリアすると実績が解放されます';
        slot.appendChild(sDesc);

        if (found && sol.codeHint) {
          const codeEl = document.createElement('code');
          codeEl.className = 'ach-sol-code';
          codeEl.textContent = sol.codeHint;
          slot.appendChild(codeEl);
        }

        grid.appendChild(slot);
      });

      card.appendChild(grid);
      listEl.appendChild(card);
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
    // 初回ユーザー操作時に Web Audio API をアンロックする
    const unlockOnce = function () {
      if (Sound && typeof Sound.unlock === 'function') Sound.unlock();
    };
    document.addEventListener('pointerdown', unlockOnce, { passive: true, once: true });
    document.addEventListener('keydown', unlockOnce, { passive: true, once: true });

    const handleSoundToggle = function () {
      if (Sound && typeof Sound.toggleMuted === 'function') {
        const nowMuted = Sound.toggleMuted();
        syncSoundButtons();
        if (!nowMuted) playSe('select');
      }
    };
    on('btn-sound-toggle', 'click', handleSoundToggle);
    on('btn-title-sound', 'click', handleSoundToggle);

    // コース選択
    on('btn-course-htmlcss', 'click', function () {
      state.courseKey = 'htmlcss';
      playSe('select');
      refreshTitleUI();
    });

    on('btn-course-bootstrap', 'click', function () {
      if (Achievements && !Achievements.isBootstrapUnlocked()) {
        playSe('errorHit');
        const noteEl = $('title-course-note');
        if (noteEl) {
          noteEl.textContent = '🔒 2周目（Bootstrap 5）は 1周目（HTML & CSS）をクリアすると解放されます！';
        }
        const btn = $('btn-course-bootstrap');
        if (btn) {
          btn.classList.remove('anim-shake');
          void btn.offsetWidth;
          btn.classList.add('anim-shake');
        }
        return;
      }
      state.courseKey = 'bootstrap';
      playSe('select');
      refreshTitleUI();
    });

    // 難易度選択
    document.querySelectorAll('.diff-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const diff = btn.dataset.diff;
        if (!diff) return;
        state.difficulty = diff;
        playSe('select');
        document.querySelectorAll('.diff-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      });
    });

    on('btn-start', 'click', function () {
      safeCall('ゲーム開始', function () {
        startNewGame({ tutorialOnly: false });
      });
    });

    on('btn-play-tutorial', 'click', function () {
      safeCall('チュートリアル開始', function () {
        startNewGame({ tutorialOnly: true });
      });
    });

    on('btn-open-story', 'click', function () {
      safeCall('プロローグ表示', function () {
        openStoryScreen(state.courseKey, false);
      });
    });
    on('btn-story-next', 'click', function () {
      safeCall('シナリオ送り', nextStoryPage);
    });
    on('btn-story-skip', 'click', function () {
      safeCall('シナリオスキップ', finishStory);
    });
    on('story-dialogue', 'click', function () {
      safeCall('シナリオ送り', nextStoryPage);
    });
    on('story-stage-frame', 'click', function () {
      safeCall('シナリオ送り', nextStoryPage);
    });
    on('btn-clear-next', 'click', function (e) {
      e.stopPropagation();
      safeCall('クリア解説送り', proceedFromClearOverlay);
    });
    on('btn-boss-clear-next', 'click', function (e) {
      e.stopPropagation();
      safeCall('実技解説送り', proceedFromClearOverlay);
    });
    global.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      if (
        clearOverlayState.activeKind &&
        ((clearOverlayState.activeKind === 'puzzle' && state.currentScreen === 'screen-stage') ||
          (clearOverlayState.activeKind === 'boss' && state.currentScreen === 'screen-boss')) &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        const t = e.target;
        if (t && (t.isContentEditable || (typeof t.closest === 'function' && t.closest('button, a, input, select, textarea')))) {
          return;
        }
        e.preventDefault();
        safeCall('クリア解説送り', proceedFromClearOverlay);
        return;
      }
      if (state.currentScreen !== 'screen-story') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        safeCall('シナリオスキップ', finishStory);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target;
        // ボタン等にフォーカスがある時は二重発火を防ぐ
        if (target && typeof target.closest === 'function' && target.closest('button, a, input, select, textarea')) {
          return;
        }
        e.preventDefault();
        safeCall('シナリオ送り', nextStoryPage);
      }
    });

    on('btn-home', 'click', returnToTitle);
    on('btn-result-home', 'click', returnToTitle);
    on('btn-retry', 'click', function () {
      safeCall('ゲーム再開', function () {
        startNewGame({ tutorialOnly: state.isTutorialOnly, skipIntro: true });
      });
    });

    on('btn-open-ranking', 'click', function () {
      renderRankingList($('ranking-only-list'));
      showScreen('screen-ranking-only');
    });
    on('btn-ranking-back', 'click', returnToTitle);

    on('btn-open-achievements', 'click', function () {
      renderAchievementsScreen('all');
      showScreen('screen-achievements');
    });
    on('btn-result-achievements', 'click', function () {
      renderAchievementsScreen('all');
      showScreen('screen-achievements');
    });
    on('btn-ach-back', 'click', returnToTitle);

    document.querySelectorAll('.ach-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderAchievementsScreen(btn.dataset.filter || 'all');
      });
    });

    // パズル・ボス共通インスペクタ初期化
    puzzleInspector = Inspector.create({
      mountEl: $('puzzle-inspector-mount'),
      ariaLabel: 'ステージ内オブジェクト一覧',
      showReset: true,
      showRun: true,
      runLabel: 'できた！（' + PUZZLE_FREE_APPLIES + '）',
      runBtnClass: 'btn btn-run btn-apply-puzzle',
      onSelectObject: function (id) {
        if (state.isRunning) return;
        selectPuzzleObject(id, false);
      },
      onSelectTab: function (tabKey) {
        if (state.isRunning) return;
        puzzle.selectedTabKey = tabKey;
        renderPuzzleInspector();
      },
      onChange: function () {
        if (state.isRunning) return;
        if (state.difficulty === 'easy') {
          puzzle.appliedValues = Object.assign({}, puzzle.values);
          puzzle.hasPendingChanges = false;
          playSe('transform');
          syncPuzzleVisuals();
        } else {
          puzzle.hasPendingChanges = hasPuzzlePendingDiff();
          updatePuzzleApplyBadge();
          puzzleInspector.updateRunState({
            runVisible: true,
            runLabel: puzzle.applyLeft > 0 ? 'できた！（' + puzzle.applyLeft + '）' : 'できた！（HP-1）',
            runHighlight: puzzle.hasPendingChanges,
            runDanger: puzzle.applyLeft <= 0,
            runDisabled: state.isRunning
          });
        }
      },
      onPasted: function (val) {
        playSe('transform');
        setFeedback(
          $('stage-feedback'),
          state.difficulty === 'easy'
            ? '「' + val + '」を貼り付けました'
            : '「' + val + '」を貼り付けました（「できた！」で実行）',
          state.difficulty === 'easy' ? 'success' : 'info'
        );
      },
      onHint: function () {
        if (state.isRunning || !puzzle.floorData) return;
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
        if (state.isRunning) return;
        selectBossObject(id, false);
      },
      onSelectTab: function (tabKey) {
        const phase = state.bossPhases[state.bossPhaseIndex];
        if (!phase || state.isRunning) return;
        bossState.selectedTabKey = tabKey;
        renderBossInspector(phase);
      },
      onChange: function () {
        if (state.isRunning) return;
        const phase = state.bossPhases[state.bossPhaseIndex];
        if (phase) applyBossPreview(phase);
      },
      onPasted: function (val) {
        setFeedback($('boss-feedback'), '📋 「' + val + '」を貼り付けました！', 'success');
      },
      onHint: function () {
        const phase = state.bossPhases[state.bossPhaseIndex];
        if (!phase || state.isRunning) return;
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

    on('chk-no-timer', 'change', function () {
      state.bossLastTickMs = Date.now();
      renderBossTimer();
    });

    on('ranking-form', 'submit', async function (e) {
      e.preventDefault();
      if (!state.lastResult || state.scoreSaved) return;

      const msgEl = $('ranking-save-msg');
      const nicknameEl = $('input-nickname');
      const nickname = nicknameEl ? nicknameEl.value.trim() : '';

      try {
        await Score.ScoreRepository.saveScore({
          nickname: nickname,
          score: state.lastResult.score,
          rank: state.lastResult.rank,
          course: state.lastResult.course,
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
      if (state.currentScreen === 'screen-stage' && puzzle.floorData && puzzle.floorData.mechanic === 'bridge-valley') {
        syncPuzzleVisuals();
      }
    });

    bindMovementInputs();
    syncSoundButtons();
    refreshTitleUI();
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
