/**
 * オブジェクト見た目定義（差し替え用レイヤー・v0.30）
 * --------------------------------------------------------------------
 * 必須全 16 種＋自機 4 方向×2 歩行スプライト 6 枚を `assets/objects/*.png`
 * で管理し、読込失敗時は「■」ベースの仮表示へ自動フォールバックする。
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});

  const DEFINITIONS = {
    player: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player.png',
      alt: '自機'
    },
    playerDown1: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-down-1.png',
      alt: '自機'
    },
    playerDown2: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-down-2.png',
      alt: '自機'
    },
    playerUp1: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-up-1.png',
      alt: '自機'
    },
    playerUp2: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-up-2.png',
      alt: '自機'
    },
    playerRight1: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-right-1.png',
      alt: '自機'
    },
    playerRight2: {
      symbol: '■',
      label: '自',
      color: '#2563eb',
      bg: '#dbeafe',
      border: '#1d4ed8',
      imgUrl: 'assets/objects/player-right-2.png',
      alt: '自機'
    },
    goal: {
      symbol: '■',
      label: 'G',
      color: '#059669',
      bg: '#d1fae5',
      border: '#047857',
      imgUrl: 'assets/objects/goal.png',
      alt: 'ゴール'
    },
    rock: {
      symbol: '■',
      label: '岩',
      color: '#475569',
      bg: '#cbd5e1',
      border: '#334155',
      imgUrl: 'assets/objects/rock.png',
      alt: '岩'
    },
    key: {
      symbol: '■',
      label: '鍵',
      color: '#b45309',
      bg: '#fef08a',
      border: '#d97706',
      imgUrl: 'assets/objects/key.png',
      alt: '鍵'
    },
    wall: {
      symbol: '■',
      label: '壁',
      color: '#57534e',
      bg: '#a8a29e',
      border: '#44403c',
      imgUrl: 'assets/objects/wall.png',
      alt: '壁'
    },
    bridgeItem: {
      symbol: '■',
      label: '板',
      color: '#7c2d12',
      bg: '#fed7aa',
      border: '#c2410c',
      imgUrl: null,
      alt: '板'
    },
    door: {
      symbol: '■',
      label: '扉',
      color: '#7c3aed',
      bg: '#ede9fe',
      border: '#6d28d9',
      imgUrl: 'assets/objects/door.png',
      alt: '扉'
    },
    doorOpen: {
      symbol: '□',
      label: '開',
      color: '#059669',
      bg: '#ecfdf5',
      border: '#10b981',
      imgUrl: 'assets/objects/doorOpen.png',
      alt: '開いた扉'
    },
    car: {
      symbol: '■',
      label: '車',
      color: '#dc2626',
      bg: '#fee2e2',
      border: '#b91c1c',
      imgUrl: 'assets/objects/car.png',
      alt: '車'
    },
    sign: {
      symbol: '■',
      label: 'WB',
      color: '#1e3a8a',
      bg: '#f8fafc',
      border: '#64748b',
      imgUrl: 'assets/objects/sign.png',
      alt: 'ホワイトボード'
    },
    signal: {
      symbol: '●',
      label: '信',
      color: '#166534',
      bg: '#bbf7d0',
      border: '#15803d',
      imgUrl: null,
      alt: '信号機'
    },
    valley: {
      symbol: '■',
      label: '谷',
      color: '#1e293b',
      bg: '#94a3b8',
      border: '#334155',
      imgUrl: null,
      alt: '深い谷'
    },
    boss: {
      symbol: '■',
      label: 'BOSS',
      color: '#991b1b',
      bg: '#fecaca',
      border: '#7f1d1d',
      imgUrl: 'assets/objects/boss.png',
      alt: 'ボス'
    },
    monsterTag: {
      symbol: '■',
      label: '</>',
      color: '#1d4ed8',
      bg: '#bfdbfe',
      border: '#1e3a8a',
      imgUrl: null,
      alt: 'トジワスレン'
    },
    monsterCssMiss: {
      symbol: '■',
      label: 'CSS?',
      color: '#b91c1c',
      bg: '#fecaca',
      border: '#7f1d1d',
      imgUrl: null,
      alt: 'フォントカラーン'
    },
    monsterBootstrap: {
      symbol: '■',
      label: 'BS5',
      color: '#6d28d9',
      bg: '#ddd6fe',
      border: '#4c1d95',
      imgUrl: null,
      alt: 'ブートスラッパー'
    },
    hammer: {
      symbol: '■',
      label: '槌',
      color: '#374151',
      bg: '#e5e7eb',
      border: '#111827',
      imgUrl: 'assets/objects/hammer.png',
      alt: 'ハンマー'
    },
    scythe: {
      symbol: '■',
      label: '鎌',
      color: '#701a75',
      bg: '#f5d0fe',
      border: '#4a044e',
      imgUrl: 'assets/objects/scythe.png',
      alt: '大鎌'
    },
    shield: {
      symbol: '■',
      label: '盾',
      color: '#0f766e',
      bg: '#99f6e4',
      border: '#115e59',
      imgUrl: 'assets/objects/shield.png',
      alt: '盾ブロック'
    },
    turret: {
      symbol: '■',
      label: '砲',
      color: '#1d4ed8',
      bg: '#bfdbfe',
      border: '#1e3a8a',
      imgUrl: 'assets/objects/turret.png',
      alt: '反撃砲'
    },
    pillow: {
      symbol: '■',
      label: '枕',
      color: '#0369a1',
      bg: '#e0f2fe',
      border: '#7dd3fc',
      imgUrl: null,
      alt: 'やわらかい枕'
    },
    feather: {
      symbol: '■',
      label: '羽',
      color: '#475569',
      bg: '#f8fafc',
      border: '#cbd5e1',
      imgUrl: null,
      alt: 'ふわふわの羽根'
    },
    flower: {
      symbol: '■',
      label: '花',
      color: '#be185d',
      bg: '#fce7f3',
      border: '#f472b6',
      imgUrl: null,
      alt: '花束'
    },
    paper: {
      symbol: '■',
      label: '紙',
      color: '#334155',
      bg: '#f1f5f9',
      border: '#94a3b8',
      imgUrl: null,
      alt: 'ぺらぺらの紙'
    },
    slime: {
      symbol: '■',
      label: '弱',
      color: '#0284c7',
      bg: '#bae6fd',
      border: '#0ea5e9',
      imgUrl: null,
      alt: 'よわよわスライム'
    },
    chick: {
      symbol: '■',
      label: '雛',
      color: '#b45309',
      bg: '#fef08a',
      border: '#f59e0b',
      imgUrl: null,
      alt: 'ひよこ'
    },
    brokenImg: {
      symbol: '✕',
      label: '画像?',
      color: '#991b1b',
      bg: '#fef2f2',
      border: '#ef4444',
      imgUrl: 'assets/objects/brokenImg.png',
      alt: '壊れた画像'
    },
    switchBtn: {
      symbol: '◎',
      label: '押',
      color: '#1d4ed8',
      bg: '#dbeafe',
      border: '#2563eb',
      imgUrl: null,
      alt: 'スイッチ'
    },
    box: {
      symbol: '■',
      label: '箱',
      color: '#9a3412',
      bg: '#ffedd5',
      border: '#ea580c',
      imgUrl: null,
      alt: '木箱'
    },
    trap: {
      symbol: '▲',
      label: '棘',
      color: '#991b1b',
      bg: '#fee2e2',
      border: '#dc2626',
      imgUrl: null,
      alt: 'トゲ罠'
    },
    water: {
      symbol: '≈',
      label: '水',
      color: '#0369a1',
      bg: '#bae6fd',
      border: '#0284c7',
      imgUrl: null,
      alt: '濁流'
    },
    ladder: {
      symbol: '≡',
      label: '梯',
      color: '#78350f',
      bg: '#fde68a',
      border: '#b45309',
      imgUrl: null,
      alt: 'ハシゴ'
    },
    boulder: {
      symbol: '■',
      label: '岩',
      color: '#334155',
      bg: '#cbd5e1',
      border: '#1e293b',
      imgUrl: null,
      alt: '大岩'
    },
    laser: {
      symbol: '⚡',
      label: '光',
      color: '#b91c1c',
      bg: '#fecaca',
      border: '#ef4444',
      imgUrl: null,
      alt: 'レーザー'
    },
    lift: {
      symbol: '▬',
      label: '床',
      color: '#0f766e',
      bg: '#ccfbf1',
      border: '#0d9488',
      imgUrl: null,
      alt: 'リフト'
    },
    gate: {
      symbol: '■',
      label: '門',
      color: '#6d28d9',
      bg: '#ede9fe',
      border: '#7c3aed',
      imgUrl: null,
      alt: 'ゲート'
    },
    bsBoss: {
      symbol: '■',
      label: 'BS5',
      color: '#5b21b6',
      bg: '#ddd6fe',
      border: '#4c1d95',
      imgUrl: 'assets/objects/bsBoss.png',
      alt: 'BOOTSTRAP TITAN'
    },
    terminal: {
      symbol: '■',
      label: '端末',
      color: '#1e3a8a',
      bg: '#bfdbfe',
      border: '#1d4ed8',
      imgUrl: null,
      alt: '暗証端末'
    },
    vault: {
      symbol: '■',
      label: '金庫',
      color: '#78350f',
      bg: '#fde68a',
      border: '#b45309',
      imgUrl: null,
      alt: '金庫扉'
    },
    glass: {
      symbol: '◇',
      label: '呪膜',
      color: '#5b21b6',
      bg: 'rgba(139, 92, 246, 0.25)',
      border: '#7c3aed',
      imgUrl: null,
      alt: '呪いの透明ガラス'
    },
    panel: {
      symbol: '■',
      label: '盤',
      color: '#0f766e',
      bg: '#ccfbf1',
      border: '#0d9488',
      imgUrl: null,
      alt: '起動パネル'
    }
  };

  const PLAYER_POSE_MAP = Object.freeze({
    down: Object.freeze(['playerDown1', 'playerDown2']),
    up: Object.freeze(['playerUp1', 'playerUp2']),
    right: Object.freeze(['playerRight1', 'playerRight2'])
  });
  let playerSpritesPreloaded = false;
  const preloadedPlayerImages = [];
  const failedPlayerUrls = Object.create(null);

  /**
   * 許可されたローカル相対パスのみ img.src へ設定する（Defense-in-Depth）
   */
  const SAFE_IMG_URL_RE = /^assets\/objects\/[a-zA-Z0-9_-]+\.(png|webp|jpg|jpeg)$/;

  Object.keys(DEFINITIONS).forEach(function (k) {
    Object.freeze(DEFINITIONS[k]);
  });
  Object.freeze(DEFINITIONS);

  /**
   * 仮オブジェクト（■＋ラベル）を描画する（画像未設定／読込失敗時フォールバック）
   */
  function renderFallbackPlaceholder(el, def) {
    el.classList.remove('has-sprite');
    el.innerHTML = '';
    el.style.color = def.color;
    el.style.backgroundColor = def.bg;
    el.style.borderColor = def.border;

    const sym = document.createElement('span');
    sym.className = 'obj-symbol';
    sym.textContent = def.symbol;

    const lbl = document.createElement('span');
    lbl.className = 'obj-label';
    lbl.textContent = def.label;

    el.appendChild(sym);
    el.appendChild(lbl);
  }

  /**
   * スプライト画像（読込失敗時は仮表示へ自動フォールバック）を描画する
   */
  function renderAssetContent(el, key, def) {
    el.innerHTML = '';
    const safeUrl =
      typeof def.imgUrl === 'string' && SAFE_IMG_URL_RE.test(def.imgUrl) ? def.imgUrl : '';
    if (safeUrl) {
      el.classList.add('has-sprite');
      el.style.color = '';
      el.style.backgroundColor = 'transparent';
      el.style.borderColor = 'transparent';
      const img = document.createElement('img');
      img.src = safeUrl;
      img.alt = def.alt;
      img.decoding = 'async';
      img.className = 'game-obj-img';
      img.onerror = function () {
        img.onerror = null;
        if (el.dataset.asset !== key || img.parentNode !== el) return;
        renderFallbackPlaceholder(el, def);
      };
      el.appendChild(img);
    } else {
      renderFallbackPlaceholder(el, def);
    }
  }

  /**
   * 定義から DOM 要素を生成するヘルパー
   */
  function createElement(key, opts) {
    const def = Object.prototype.hasOwnProperty.call(DEFINITIONS, key)
      ? DEFINITIONS[key]
      : {
          symbol: '■',
          label: '?',
          color: '#334155',
          bg: '#e2e8f0',
          border: '#64748b',
          imgUrl: null,
          alt: key
        };
    const safeClassKey = Object.prototype.hasOwnProperty.call(DEFINITIONS, key) ? key : 'unknown';
    const options = opts || {};
    const el = document.createElement('div');
    el.className = 'game-obj obj-' + safeClassKey + (options.extraClass ? ' ' + options.extraClass : '');
    el.dataset.asset = key;
    renderAssetContent(el, key, def);
    return el;
  }

  /**
   * 既存要素の中身を別のアセットへ差し替える
   */
  function updateElement(el, key) {
    const def = Object.prototype.hasOwnProperty.call(DEFINITIONS, key) ? DEFINITIONS[key] : null;
    if (!el || !def) return;
    el.dataset.asset = key;
    renderAssetContent(el, key, def);
  }

  /**
   * 自機 3 方向×2 フレーム歩行スプライトを 1 回だけ事前読込する
   */
  function preloadPlayerSprites() {
    if (playerSpritesPreloaded || typeof global.Image !== 'function') return;
    playerSpritesPreloaded = true;
    ['down', 'up', 'right'].forEach(function (dir) {
      PLAYER_POSE_MAP[dir].forEach(function (poseKey) {
        const def = Object.prototype.hasOwnProperty.call(DEFINITIONS, poseKey) ? DEFINITIONS[poseKey] : null;
        if (!def || typeof def.imgUrl !== 'string' || !SAFE_IMG_URL_RE.test(def.imgUrl)) return;
        const pre = new global.Image();
        pre.decoding = 'async';
        pre.onerror = function () {
          pre.onerror = null;
          failedPlayerUrls[def.imgUrl] = true;
        };
        pre.src = def.imgUrl;
        preloadedPlayerImages.push(pre);
      });
    });
  }

  /**
   * 自機コンテナ内の既存 <img> の src・反転クラスのみを切り替える（点滅ゼロ・安全フォールバック付き）
   */
  function setPlayerPose(containerEl, dir, frameIdx) {
    if (!containerEl) return;
    const objEl = containerEl.querySelector ? containerEl.querySelector('.game-obj') : null;
    if (!objEl) return;
    const baseDir =
      dir === 'left'
        ? 'right'
        : Object.prototype.hasOwnProperty.call(PLAYER_POSE_MAP, dir)
          ? dir
          : 'down';
    const safeFrame = frameIdx === 1 ? 1 : 0;
    const requestedKey = PLAYER_POSE_MAP[baseDir][safeFrame];
    const requestedDef = Object.prototype.hasOwnProperty.call(DEFINITIONS, requestedKey)
      ? DEFINITIONS[requestedKey]
      : null;
    const playerDef = Object.prototype.hasOwnProperty.call(DEFINITIONS, 'player') ? DEFINITIONS.player : null;
    let poseKey = requestedKey;
    let def = requestedDef;
    if (
      (!def || typeof def.imgUrl !== 'string' || !SAFE_IMG_URL_RE.test(def.imgUrl) || failedPlayerUrls[def.imgUrl]) &&
      playerDef &&
      typeof playerDef.imgUrl === 'string' &&
      !failedPlayerUrls[playerDef.imgUrl]
    ) {
      poseKey = 'player';
      def = playerDef;
    }
    const safeUrl = def && typeof def.imgUrl === 'string' && SAFE_IMG_URL_RE.test(def.imgUrl) ? def.imgUrl : '';
    const img = objEl.querySelector('.game-obj-img');
    if (!img || !safeUrl) return;
    img.classList.toggle('is-facing-left', dir === 'left');
    if (img.getAttribute('src') === safeUrl) return;
    img.onerror = function () {
      img.onerror = null;
      failedPlayerUrls[safeUrl] = true;
      if (objEl.dataset.asset !== poseKey || img.parentNode !== objEl) return;
      if (
        poseKey !== 'player' &&
        playerDef &&
        typeof playerDef.imgUrl === 'string' &&
        SAFE_IMG_URL_RE.test(playerDef.imgUrl) &&
        !failedPlayerUrls[playerDef.imgUrl]
      ) {
        objEl.dataset.asset = 'player';
        img.src = playerDef.imgUrl;
        return;
      }
      if (playerDef) {
        objEl.dataset.asset = 'player';
        renderFallbackPlaceholder(objEl, playerDef);
      }
    };
    objEl.dataset.asset = poseKey;
    img.src = safeUrl;
  }

  CodeQuest.Assets = Object.freeze({
    DEFINITIONS: DEFINITIONS,
    createElement: createElement,
    updateElement: updateElement,
    preloadPlayerSprites: preloadPlayerSprites,
    setPlayerPose: setPlayerPose
  });
})(window);
