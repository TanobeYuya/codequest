/**
 * オブジェクト見た目定義（差し替え用レイヤー）
 * --------------------------------------------------------------------
 * 今はすべて「■」ベースの仮オブジェクトで描画している。
 * 後から画像（PNG/SVG）へ差し替えたい場合は、該当エントリの imgUrl に
 * 画像パス（例: "images/player.png"）を入れるだけで全ステージに反映される。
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
      imgUrl: null,
      alt: '自機'
    },
    goal: {
      symbol: '■',
      label: 'G',
      color: '#059669',
      bg: '#d1fae5',
      border: '#047857',
      imgUrl: null,
      alt: 'ゴール'
    },
    rock: {
      symbol: '■',
      label: '岩',
      color: '#475569',
      bg: '#cbd5e1',
      border: '#334155',
      imgUrl: null,
      alt: '岩'
    },
    key: {
      symbol: '■',
      label: '鍵',
      color: '#b45309',
      bg: '#fef08a',
      border: '#d97706',
      imgUrl: null,
      alt: '鍵'
    },
    wall: {
      symbol: '■',
      label: '壁',
      color: '#57534e',
      bg: '#a8a29e',
      border: '#44403c',
      imgUrl: null,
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
      imgUrl: null,
      alt: '扉'
    },
    doorOpen: {
      symbol: '□',
      label: '開',
      color: '#059669',
      bg: '#ecfdf5',
      border: '#10b981',
      imgUrl: null,
      alt: '開いた扉'
    },
    car: {
      symbol: '■',
      label: '車',
      color: '#dc2626',
      bg: '#fee2e2',
      border: '#b91c1c',
      imgUrl: null,
      alt: '車'
    },
    sign: {
      symbol: '■',
      label: '札',
      color: '#92400e',
      bg: '#fef3c7',
      border: '#d97706',
      imgUrl: null,
      alt: '看板'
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
      imgUrl: null,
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
      imgUrl: null,
      alt: 'ハンマー'
    },
    scythe: {
      symbol: '■',
      label: '鎌',
      color: '#701a75',
      bg: '#f5d0fe',
      border: '#4a044e',
      imgUrl: null,
      alt: '大鎌'
    },
    shield: {
      symbol: '■',
      label: '盾',
      color: '#0f766e',
      bg: '#99f6e4',
      border: '#115e59',
      imgUrl: null,
      alt: '盾ブロック'
    },
    turret: {
      symbol: '■',
      label: '砲',
      color: '#1d4ed8',
      bg: '#bfdbfe',
      border: '#1e3a8a',
      imgUrl: null,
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
      imgUrl: null,
      alt: '壊れた画像'
    },
    switchOff: {
      symbol: '□',
      label: 'OFF',
      color: '#475569',
      bg: '#cbd5e1',
      border: '#334155',
      imgUrl: null,
      alt: '停止中のスイッチ'
    },
    switchOn: {
      symbol: '■',
      label: 'ON',
      color: '#065f46',
      bg: '#a7f3d0',
      border: '#059669',
      imgUrl: null,
      alt: '起動中のスイッチ'
    },
    laser: {
      symbol: '━',
      label: '光線',
      color: '#991b1b',
      bg: '#fecaca',
      border: '#dc2626',
      imgUrl: null,
      alt: 'レーザー'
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
    spike: {
      symbol: '▲',
      label: '棘',
      color: '#7f1d1d',
      bg: '#fee2e2',
      border: '#b91c1c',
      imgUrl: null,
      alt: 'トゲ'
    },
    water: {
      symbol: '≈',
      label: '水',
      color: '#0369a1',
      bg: '#bae6fd',
      border: '#0284c7',
      imgUrl: null,
      alt: '溢れる水'
    },
    ladder: {
      symbol: '≡',
      label: '梯子',
      color: '#78350f',
      bg: '#fed7aa',
      border: '#c2410c',
      imgUrl: null,
      alt: 'ハシゴ'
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
    },
    mirror: {
      symbol: '◈',
      label: '鏡',
      color: '#0e7490',
      bg: '#cffafe',
      border: '#06b6d4',
      imgUrl: null,
      alt: '反射ミラー'
    }
  };

  /**
   * 定義から DOM 要素を生成するヘルパー
   */
  function createElement(key, opts) {
    const def = DEFINITIONS[key] || {
      symbol: '■',
      label: '?',
      color: '#334155',
      bg: '#e2e8f0',
      border: '#64748b',
      imgUrl: null,
      alt: key
    };
    const options = opts || {};
    const el = document.createElement('div');
    el.className = 'game-obj obj-' + key + (options.extraClass ? ' ' + options.extraClass : '');
    el.dataset.asset = key;

    if (def.imgUrl) {
      const img = document.createElement('img');
      img.src = def.imgUrl;
      img.alt = def.alt;
      img.className = 'game-obj-img';
      el.appendChild(img);
    } else {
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

    return el;
  }

  /**
   * 既存要素の中身を別のアセットへ差し替える
   */
  function updateElement(el, key) {
    const def = DEFINITIONS[key];
    if (!el || !def) return;
    el.dataset.asset = key;
    el.innerHTML = '';

    if (def.imgUrl) {
      const img = document.createElement('img');
      img.src = def.imgUrl;
      img.alt = def.alt;
      img.className = 'game-obj-img';
      el.style.backgroundColor = 'transparent';
      el.style.borderColor = 'transparent';
      el.appendChild(img);
    } else {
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
  }

  CodeQuest.Assets = {
    DEFINITIONS: DEFINITIONS,
    createElement: createElement,
    updateElement: updateElement
  };
})(window);
