/**
 * ====================================================================
 * CodeQuest（仮） 共通インスペクタコンポーネント (window.CodeQuest.Inspector)
 * --------------------------------------------------------------------
 * パズル画面・ボス戦画面の右側エディタペインを一元化する再利用コンポーネント。
 * - 全オブジェクトのタブを必ず HTML（左）→ CSS（右）の順で統一表示
 * - 難易度（easy: 4択 / normal: ドロップダウン / hard: 自由コード）に応じてUIを固定
 *   （途中切替のアシストバー・半分に絞るボタンは持たない）
 * - 表示コードからの実テキストコピー（Ctrl+C）＆ドロップダウン選択中の貼付（Ctrl+V）対応
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});

  const TAB_ORDER = ['html', 'css'];

  let pasteListenerBound = false;

  function getSortedTabs(obj) {
    if (!obj || !Array.isArray(obj.tabs)) return [];
    return obj.tabs.slice().sort(function (a, b) {
      const ia = TAB_ORDER.indexOf(a && a.key);
      const ib = TAB_ORDER.indexOf(b && b.key);
      const ra = ia >= 0 ? ia : 99;
      const rb = ib >= 0 ? ib : 99;
      return ra - rb;
    });
  }

  function isObjectEditable(obj) {
    const tabs = getSortedTabs(obj);
    if (!tabs.length) return false;
    return tabs.some(function (t) {
      return !t.readOnly;
    });
  }

  function buildCodeFromTemplate(tab, slotMap) {
    if (!tab || !Array.isArray(tab.template)) return tab ? tab.initialCode || '' : '';
    let out = '';
    tab.template.forEach(function (part) {
      if (typeof part === 'string') {
        out += part;
      } else if (part && part.closeOf) {
        const openVal = slotMap && slotMap[part.closeOf] !== undefined ? slotMap[part.closeOf] : '';
        out += '</' + (openVal || 'div') + '>';
      } else if (part && part.id) {
        const val = slotMap && slotMap[part.id] !== undefined ? slotMap[part.id] : part.initial;
        out += val === '（なし）' ? '' : val === '（空白）' ? ' ' : val;
      }
    });
    return out;
  }

  function normalizePastedToken(rawText) {
    const bounded = String(rawText || '').slice(0, 500);
    const lines = bounded.split(/\r?\n/);
    let line = '';
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (trimmed) {
        line = trimmed;
        break;
      }
    }
    if (!line) return '';
    // data-need="key.png" や attr='val' 形式を貼り付けた場合は右辺の値を抽出
    if (/^[a-zA-Z_:][a-zA-Z0-9_.:-]*\s*=/.test(line)) {
      line = line.replace(/^[a-zA-Z_:][a-zA-Z0-9_.:-]*\s*=\s*/, '');
    }
    let start = 0;
    while (start < line.length && (line[start] === '"' || line[start] === "'")) start += 1;
    let end = line.length;
    while (end > start && (line[end - 1] === '"' || line[end - 1] === "'" || line[end - 1] === ';')) end -= 1;
    line = line.slice(start, end).trim();
    if (line.length > 60) line = line.slice(0, 60);
    return line;
  }

  function renderProgressiveHints(boxEl, btnEl, hints, revealedCount) {
    const list = Array.isArray(hints) ? hints : [];
    const total = list.length;
    const shown = Math.max(0, Math.min(total, revealedCount || 0));

    if (btnEl) {
      btnEl.textContent = 'ヒント (' + shown + '/' + total + ')';
      btnEl.disabled = total === 0 || shown >= total;
    }

    if (!boxEl) return;
    if (shown === 0 || total === 0) {
      boxEl.classList.add('hidden');
      boxEl.innerHTML = '';
      return;
    }

    boxEl.classList.remove('hidden');
    const ul = document.createElement('ul');
    ul.className = 'hint-list';
    for (let i = 0; i < shown; i++) {
      const li = document.createElement('li');
      li.className = 'hint-item';
      const badge = document.createElement('span');
      badge.className = 'hint-num';
      badge.textContent = 'ヒント' + (i + 1);
      const txt = document.createElement('span');
      txt.textContent = list[i];
      li.appendChild(badge);
      li.appendChild(txt);
      ul.appendChild(li);
    }
    boxEl.innerHTML = '';
    boxEl.appendChild(ul);
  }

  function bindGlobalSelectPaste() {
    if (pasteListenerBound) return;
    pasteListenerBound = true;
    document.addEventListener('paste', function (e) {
      const active = document.activeElement;
      if (
        !active ||
        !active.classList ||
        !active.classList.contains('code-select') ||
        typeof active._applyPaste !== 'function'
      ) {
        return;
      }
      const clip = e.clipboardData || global.clipboardData;
      const text = clip ? clip.getData('text') : '';
      if (!text) return;
      e.preventDefault();
      active._applyPaste(text);
    });
  }

  function create(options) {
    const opts = options || {};
    const mountEl = opts.mountEl;
    if (!mountEl) {
      return {
        render: function () {},
        setHints: function () {},
        setRunDisabled: function () {},
        destroy: function () {}
      };
    }

    bindGlobalSelectPaste();
    mountEl.innerHTML = '';

    // 共通ヘッダーバー（ファイル名のみシンプルに表示）
    const paneBar = document.createElement('div');
    paneBar.className = 'pane-bar pane-bar-dark';
    const fileLabelEl = document.createElement('span');
    fileLabelEl.className = 'file-label';
    fileLabelEl.textContent = 'インスペクタ';
    paneBar.appendChild(fileLabelEl);

    // オブジェクト選択ピル一覧
    const objListEl = document.createElement('div');
    objListEl.className = 'obj-selector-bar';
    if (opts.ariaLabel) objListEl.setAttribute('aria-label', opts.ariaLabel);

    // 編集/閲覧ターゲット表示バー
    const targetBarEl = document.createElement('div');
    targetBarEl.className = 'inspector-target-bar';
    targetBarEl.textContent = 'オブジェクトを選択';

    // HTML / CSS タブバー（常に左=HTML、右=CSS）
    const tabsBarEl = document.createElement('div');
    tabsBarEl.className = 'inspector-tabs';

    // 閲覧専用タブ または Easy モード時のコード表示（ドラッグコピー可）
    const codeBoxEl = document.createElement('div');
    codeBoxEl.className = 'editor-code-box hidden';

    // Normal モード：ドロップダウン埋め込みコード
    const dropdownBoxEl = document.createElement('div');
    dropdownBoxEl.className = 'code-template-box hidden';

    // Hard モード：自由コード入力エリア
    const editorWrapEl = document.createElement('div');
    editorWrapEl.className = 'coding-editor-wrap hidden';
    const textareaEl = document.createElement('textarea');
    textareaEl.className = 'inspector-textarea';
    textareaEl.rows = 5;
    textareaEl.maxLength = 2000;
    textareaEl.spellcheck = false;
    textareaEl.setAttribute('autocapitalize', 'none');
    textareaEl.setAttribute('autocomplete', 'off');
    editorWrapEl.appendChild(textareaEl);

    // Easy モード：4択ボタンエリア
    const chipsAreaEl = document.createElement('div');
    chipsAreaEl.className = 'editor-chips-area hidden';
    const chipsLabelEl = document.createElement('div');
    chipsLabelEl.className = 'chips-label';
    chipsLabelEl.textContent = '選択：';
    const chipsGridEl = document.createElement('div');
    chipsGridEl.className = 'chips-grid';
    chipsAreaEl.appendChild(chipsLabelEl);
    chipsAreaEl.appendChild(chipsGridEl);

    // 3段階ヒントボックス
    const hintBoxEl = document.createElement('div');
    hintBoxEl.className = 'hint-box hidden';

    // アクションバー（ヒント・任意のリセット・任意の実行）
    const actionBarEl = document.createElement('div');
    actionBarEl.className = 'action-bar';

    const btnHintEl = document.createElement('button');
    btnHintEl.type = 'button';
    btnHintEl.className = 'btn btn-ghost';
    btnHintEl.textContent = 'ヒント (0/3)';
    actionBarEl.appendChild(btnHintEl);

    let btnResetEl = null;
    if (opts.showReset) {
      btnResetEl = document.createElement('button');
      btnResetEl.type = 'button';
      btnResetEl.className = 'btn btn-ghost';
      btnResetEl.textContent = 'リセット';
      actionBarEl.appendChild(btnResetEl);
    }

    let btnRunEl = null;
    if (opts.showRun) {
      btnRunEl = document.createElement('button');
      btnRunEl.type = 'button';
      btnRunEl.className = opts.runBtnClass || 'btn btn-run';
      btnRunEl.textContent = opts.runLabel || 'できた！（実行）';
      actionBarEl.appendChild(btnRunEl);
    }

    mountEl.appendChild(paneBar);
    mountEl.appendChild(objListEl);
    mountEl.appendChild(targetBarEl);
    mountEl.appendChild(tabsBarEl);
    mountEl.appendChild(codeBoxEl);
    mountEl.appendChild(dropdownBoxEl);
    mountEl.appendChild(editorWrapEl);
    mountEl.appendChild(chipsAreaEl);
    mountEl.appendChild(hintBoxEl);
    mountEl.appendChild(actionBarEl);

    let lastCtx = null;

    function handleTextareaInput() {
      if (!lastCtx || lastCtx.isRunning) return;
      const objects = Array.isArray(lastCtx.objects) ? lastCtx.objects : [];
      const obj = objects.find(function (o) {
        return o.id === lastCtx.selectedObjId;
      });
      if (!obj) return;
      const tabs = getSortedTabs(obj);
      const tab =
        tabs.find(function (t) {
          return t.key === lastCtx.selectedTabKey;
        }) || tabs[0];
      if (!tab || tab.readOnly) return;

      const key = obj.id + ':' + tab.key;
      if (lastCtx.store && lastCtx.store.values) {
        lastCtx.store.values[key] = textareaEl.value;
      }
      if (typeof opts.onChange === 'function') {
        opts.onChange(obj.id, tab.key, textareaEl.value);
      }
    }

    textareaEl.addEventListener('input', handleTextareaInput);
    btnHintEl.addEventListener('click', function () {
      if (typeof opts.onHint === 'function') opts.onHint();
    });
    if (btnResetEl) {
      btnResetEl.addEventListener('click', function () {
        if (typeof opts.onReset === 'function') opts.onReset();
      });
    }
    if (btnRunEl) {
      btnRunEl.addEventListener('click', function () {
        if (typeof opts.onRun === 'function') opts.onRun();
      });
    }

    function renderObjPills(objects, selectedId, isRunning) {
      objListEl.innerHTML = '';
      objects.forEach(function (obj) {
        const editable = isObjectEditable(obj);
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className =
          'obj-pill' +
          (obj.id === selectedId ? ' is-active' : '') +
          (!editable ? ' is-readonly' : '');
        pill.textContent = (editable ? '✎ ' : '👁 ') + obj.name;
        pill.addEventListener('click', function () {
          if (isRunning) return;
          if (typeof opts.onSelectObject === 'function') opts.onSelectObject(obj.id);
        });
        objListEl.appendChild(pill);
      });
    }

    function renderTabs(obj, activeTabKey, isRunning) {
      const tabs = getSortedTabs(obj);
      tabsBarEl.innerHTML = '';
      if (!tabs.length) {
        tabsBarEl.classList.add('hidden');
        return;
      }
      tabsBarEl.classList.remove('hidden');
      tabs.forEach(function (t) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = t.key === activeTabKey;
        btn.className =
          'inspector-tab' +
          (isActive ? ' is-active' : '') +
          (t.readOnly ? ' is-readonly' : '');
        btn.textContent = (t.readOnly ? '👁 ' : '✎ ') + t.label;
        btn.title = t.readOnly ? t.label + '（閲覧専用・コピー可）' : t.label + '（編集可）';
        btn.addEventListener('click', function () {
          if (isRunning) return;
          if (typeof opts.onSelectTab === 'function') opts.onSelectTab(t.key);
        });
        tabsBarEl.appendChild(btn);
      });
    }

    function renderDropdown(tab, store, objId, isRunning) {
      const key = objId + ':' + tab.key;
      dropdownBoxEl.innerHTML = '';
      if (!Array.isArray(tab.template)) {
        dropdownBoxEl.textContent = tab.initialCode || '';
        return;
      }

      const closeNodes = {};

      tab.template.forEach(function (part) {
        if (typeof part === 'string') {
          dropdownBoxEl.appendChild(document.createTextNode(part));
        } else if (part && part.closeOf) {
          const openVal =
            store.slotValues &&
            store.slotValues[key] &&
            store.slotValues[key][part.closeOf] !== undefined
              ? store.slotValues[key][part.closeOf]
              : 'div';
          const textNode = document.createTextNode('</' + openVal + '>');
          if (!closeNodes[part.closeOf]) closeNodes[part.closeOf] = [];
          closeNodes[part.closeOf].push(textNode);
          dropdownBoxEl.appendChild(textNode);
        } else if (part && part.id) {
          const sel = document.createElement('select');
          sel.className = 'code-select';
          sel.disabled = !!isRunning;
          sel.setAttribute('aria-label', part.id + ' を選択');
          sel.title = '選択中に Ctrl+V でコピーした文字を貼り付けできます';
          const options =
            (store.shuffledOptions &&
              store.shuffledOptions[key] &&
              store.shuffledOptions[key][part.id]) ||
            part.options ||
            [];
          options.forEach(function (optVal) {
            const opt = document.createElement('option');
            opt.value = optVal;
            opt.textContent = optVal;
            sel.appendChild(opt);
          });
          const curVal =
            store.slotValues &&
            store.slotValues[key] &&
            store.slotValues[key][part.id] !== undefined
              ? store.slotValues[key][part.id]
              : part.initial;
          sel.value = curVal;

          function syncCloseTag(nextVal) {
            const nodes = closeNodes[part.id];
            if (nodes) {
              nodes.forEach(function (n) {
                n.textContent = '</' + (nextVal || 'div') + '>';
              });
            }
          }

          sel.addEventListener('change', function () {
            if (lastCtx && lastCtx.isRunning) return;
            if (!store.slotValues) store.slotValues = {};
            if (!store.slotValues[key]) store.slotValues[key] = {};
            store.slotValues[key][part.id] = sel.value;
            syncCloseTag(sel.value);
            const built = buildCodeFromTemplate(tab, store.slotValues[key]);
            if (store.values) store.values[key] = built;
            if (typeof opts.onChange === 'function') opts.onChange(objId, tab.key, built);
          });

          sel._applyPaste = function (rawText) {
            if (lastCtx ? lastCtx.isRunning : isRunning) return false;
            const val = normalizePastedToken(rawText);
            if (!val) return false;

            if (!store.shuffledOptions) store.shuffledOptions = {};
            if (!store.shuffledOptions[key]) store.shuffledOptions[key] = {};
            if (!Array.isArray(store.shuffledOptions[key][part.id])) {
              store.shuffledOptions[key][part.id] = Array.prototype.slice.call(part.options || []);
            }
            const optList = store.shuffledOptions[key][part.id];
            if (optList.indexOf(val) < 0) {
              optList.push(val);
              const opt = document.createElement('option');
              opt.value = val;
              opt.textContent = val;
              sel.appendChild(opt);
            }

            sel.value = val;
            if (!store.slotValues) store.slotValues = {};
            if (!store.slotValues[key]) store.slotValues[key] = {};
            store.slotValues[key][part.id] = val;
            syncCloseTag(val);
            const built = buildCodeFromTemplate(tab, store.slotValues[key]);
            if (store.values) store.values[key] = built;

            sel.classList.remove('is-pasted');
            void sel.offsetWidth;
            sel.classList.add('is-pasted');

            if (typeof opts.onChange === 'function') opts.onChange(objId, tab.key, built);
            if (typeof opts.onPasted === 'function') opts.onPasted(val);
            return true;
          };

          dropdownBoxEl.appendChild(sel);
        }
      });
    }

    function renderChoices(choices, objId, tab, store) {
      const list = Array.isArray(choices) ? choices : [];
      if (!list.length) {
        chipsAreaEl.classList.add('hidden');
        return;
      }
      chipsAreaEl.classList.remove('hidden');
      chipsLabelEl.textContent = '選択：';
      chipsGridEl.innerHTML = '';

      const key = objId + ':' + tab.key;
      const curCode = store && store.values ? store.values[key] : '';
      list.forEach(function (ch) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'code-chip' + (curCode === ch.code ? ' is-selected' : '');
        btn.textContent = ch.label;
        btn.addEventListener('click', function () {
          if (lastCtx && lastCtx.isRunning) return;
          if (store && store.values) store.values[key] = ch.code;
          codeBoxEl.textContent = ch.code;
          chipsGridEl.querySelectorAll('.code-chip').forEach(function (b) {
            b.classList.toggle('is-selected', b === btn);
          });
          if (typeof opts.onChange === 'function') opts.onChange(objId, tab.key, ch.code);
        });
        chipsGridEl.appendChild(btn);
      });
    }

    function setHints(hints, revealedCount) {
      renderProgressiveHints(hintBoxEl, btnHintEl, hints, revealedCount);
    }

    function setRunDisabled(disabled) {
      if (btnRunEl) btnRunEl.disabled = !!disabled;
    }

    function updateRunButton(ctx) {
      if (!btnRunEl) return;
      const showRunBtn = ctx.runVisible !== undefined ? !!ctx.runVisible : true;
      btnRunEl.classList.toggle('hidden', !showRunBtn);
      if (ctx.runLabel) btnRunEl.textContent = ctx.runLabel;
      btnRunEl.classList.toggle('is-pending-apply', !!ctx.runHighlight);
      btnRunEl.classList.toggle('is-danger-apply', !!ctx.runDanger);
      btnRunEl.disabled = !!ctx.runDisabled;
    }

    function render(ctx) {
      if (!ctx) return;
      lastCtx = ctx;

      const objects = Array.isArray(ctx.objects) ? ctx.objects : [];
      const diff = ctx.difficulty || 'normal';
      const store = ctx.store || { values: {}, slotValues: {}, shuffledOptions: {}, shuffledChoices: {} };
      const isRunning = !!ctx.isRunning;

      renderObjPills(objects, ctx.selectedObjId, isRunning);

      const obj = objects.find(function (o) {
        return o.id === ctx.selectedObjId;
      });
      if (!obj) {
        fileLabelEl.textContent = 'インスペクタ';
        targetBarEl.textContent = 'オブジェクトを選択';
        targetBarEl.className = 'inspector-target-bar is-readonly';
        tabsBarEl.classList.add('hidden');
        codeBoxEl.classList.add('hidden');
        dropdownBoxEl.classList.add('hidden');
        editorWrapEl.classList.add('hidden');
        chipsAreaEl.classList.add('hidden');
        setHints(ctx.hints, ctx.hintsRevealed);
        updateRunButton(ctx);
        return;
      }

      const tabs = getSortedTabs(obj);
      const tab =
        tabs.find(function (t) {
          return t.key === ctx.selectedTabKey;
        }) || tabs[0];

      if (!tab) {
        tabsBarEl.classList.add('hidden');
        codeBoxEl.classList.add('hidden');
        dropdownBoxEl.classList.add('hidden');
        editorWrapEl.classList.add('hidden');
        chipsAreaEl.classList.add('hidden');
        setHints(ctx.hints, ctx.hintsRevealed);
        updateRunButton(ctx);
        return;
      }

      const key = obj.id + ':' + tab.key;
      const curCode =
        store.values && store.values[key] !== undefined
          ? store.values[key]
          : tab.readOnlyCode || tab.initialCode || '';

      fileLabelEl.textContent = tab.fileLabel || obj.id + '.' + tab.key;
      renderTabs(obj, tab.key, isRunning);

      if (tab.readOnly) {
        targetBarEl.textContent = obj.name + '（閲覧）';
        targetBarEl.className = 'inspector-target-bar is-readonly';
        codeBoxEl.textContent = curCode;
        codeBoxEl.classList.remove('hidden');
        dropdownBoxEl.classList.add('hidden');
        editorWrapEl.classList.add('hidden');
        chipsAreaEl.classList.add('hidden');
      } else {
        targetBarEl.textContent = obj.name;
        targetBarEl.className = 'inspector-target-bar';

        if (diff === 'easy') {
          codeBoxEl.textContent = curCode;
          codeBoxEl.classList.remove('hidden');
          dropdownBoxEl.classList.add('hidden');
          editorWrapEl.classList.add('hidden');
          renderChoices(
            (store.shuffledChoices && store.shuffledChoices[key]) || tab.choices || [],
            obj.id,
            tab,
            store
          );
        } else if (diff === 'hard') {
          codeBoxEl.classList.add('hidden');
          dropdownBoxEl.classList.add('hidden');
          chipsAreaEl.classList.add('hidden');
          editorWrapEl.classList.remove('hidden');
          textareaEl.disabled = isRunning;
          if (textareaEl.value !== curCode) textareaEl.value = curCode;
        } else {
          // normal（デフォルト）：ドロップダウン
          codeBoxEl.classList.add('hidden');
          editorWrapEl.classList.add('hidden');
          chipsAreaEl.classList.add('hidden');
          dropdownBoxEl.classList.remove('hidden');
          renderDropdown(tab, store, obj.id, isRunning);
        }
      }

      setHints(ctx.hints, ctx.hintsRevealed);
      updateRunButton(ctx);
    }

    function destroy() {
      textareaEl.removeEventListener('input', handleTextareaInput);
      mountEl.innerHTML = '';
      lastCtx = null;
    }

    return {
      render: render,
      setHints: setHints,
      setRunDisabled: setRunDisabled,
      updateRunState: updateRunButton,
      destroy: destroy
    };
  }

  CodeQuest.Inspector = {
    TAB_ORDER: TAB_ORDER,
    getSortedTabs: getSortedTabs,
    isObjectEditable: isObjectEditable,
    buildCodeFromTemplate: buildCodeFromTemplate,
    normalizePastedToken: normalizePastedToken,
    renderProgressiveHints: renderProgressiveHints,
    create: create
  };
})(window);
