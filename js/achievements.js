/**
 * ====================================================================
 * CodeQuest（仮） アチーブメント & 進行データ管理モジュール
 * --------------------------------------------------------------------
 * - ステージごとの解法（最大3つ）の発見記録を localStorage へ安全に保存する。
 * - 初回チュートリアル完了フラグ・1周目/2周目クリア状況（2周目Bootstrap解放）を管理する。
 * - セキュリティ原則：localStorage は信頼できない入力として扱い、読み戻し時に
 *   カタログ（許可リスト）照合・型チェック・範囲制限・Object.create(null) 適用を行う。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});

  const STORAGE_KEY = 'codequest_progress_v1';
  const MAX_SOLUTIONS_PER_STAGE = 3;

  function createEmptyProgress() {
    return {
      tutorialCompleted: false,
      introSeenHtmlcss: false,
      introSeenBootstrap: false,
      course1Cleared: false,
      course2Cleared: false,
      discovered: Object.create(null),
      clearCounts: {
        htmlcss: 0,
        bootstrap: 0
      }
    };
  }

  /**
   * 登録済み全ステージ・全ボスフェーズの解法カタログを構築する。
   * 各ステージの解法は最大3つまでに正規化する。
   */
  function getCatalog() {
    const Data = CodeQuest.Data || {};
    const items = [];

    function pushStage(entry, category, courseKey) {
      if (!entry || typeof entry.id !== 'string' || !entry.id) return;
      const rawSolutions = Array.isArray(entry.solutions) ? entry.solutions : [];
      const solutions = rawSolutions
        .filter(function (s) {
          return s && typeof s.id === 'string' && s.id;
        })
        .slice(0, MAX_SOLUTIONS_PER_STAGE)
        .map(function (s) {
          return {
            id: s.id,
            title: String(s.title || s.id),
            achievement: String(s.achievement || s.title || s.id),
            desc: String(s.desc || ''),
            codeHint: String(s.codeHint || '')
          };
        });
      items.push({
        id: entry.id,
        title: String(entry.title || entry.name || entry.id),
        category: category, // 'tutorial' | 'htmlcss' | 'bootstrap' | 'boss-htmlcss' | 'boss-bootstrap'
        course: courseKey,  // 'tutorial' | 'htmlcss' | 'bootstrap'
        isBoss: category.indexOf('boss-') === 0,
        solutions: solutions
      });
    }

    if (Data.TUTORIAL) {
      pushStage(Data.TUTORIAL, 'tutorial', 'tutorial');
    }
    if (Array.isArray(Data.HTML_CSS_PUZZLES)) {
      Data.HTML_CSS_PUZZLES.forEach(function (p) {
        pushStage(p, 'htmlcss', 'htmlcss');
      });
    }
    if (Data.BOSS_PHASES_BY_COURSE && Array.isArray(Data.BOSS_PHASES_BY_COURSE.htmlcss)) {
      Data.BOSS_PHASES_BY_COURSE.htmlcss.forEach(function (ph) {
        pushStage(ph, 'boss-htmlcss', 'htmlcss');
      });
    }
    if (Array.isArray(Data.BOOTSTRAP_PUZZLES)) {
      Data.BOOTSTRAP_PUZZLES.forEach(function (p) {
        pushStage(p, 'bootstrap', 'bootstrap');
      });
    }
    if (Data.BOSS_PHASES_BY_COURSE && Array.isArray(Data.BOSS_PHASES_BY_COURSE.bootstrap)) {
      Data.BOSS_PHASES_BY_COURSE.bootstrap.forEach(function (ph) {
        pushStage(ph, 'boss-bootstrap', 'bootstrap');
      });
    }

    return items;
  }

  /**
   * カタログから「ステージID → 許可された解法IDマップ」の許可リストを作る。
   */
  function buildAllowlist() {
    const map = Object.create(null);
    getCatalog().forEach(function (item) {
      const solSet = Object.create(null);
      item.solutions.forEach(function (s) {
        solSet[s.id] = s;
      });
      map[item.id] = {
        item: item,
        solutions: solSet
      };
    });
    return map;
  }

  function sanitizeProgress(rawObj) {
    const clean = createEmptyProgress();
    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
      return clean;
    }

    clean.tutorialCompleted = rawObj.tutorialCompleted === true;
    clean.introSeenHtmlcss = rawObj.introSeenHtmlcss === true;
    clean.introSeenBootstrap = rawObj.introSeenBootstrap === true;
    clean.course1Cleared = rawObj.course1Cleared === true;
    clean.course2Cleared = rawObj.course2Cleared === true;

    if (rawObj.clearCounts && typeof rawObj.clearCounts === 'object' && !Array.isArray(rawObj.clearCounts)) {
      const c1 = Number(rawObj.clearCounts.htmlcss);
      const c2 = Number(rawObj.clearCounts.bootstrap);
      clean.clearCounts.htmlcss = Number.isFinite(c1) ? Math.max(0, Math.min(99999, Math.floor(c1))) : 0;
      clean.clearCounts.bootstrap = Number.isFinite(c2) ? Math.max(0, Math.min(99999, Math.floor(c2))) : 0;
    }

    const allow = buildAllowlist();
    if (rawObj.discovered && typeof rawObj.discovered === 'object' && !Array.isArray(rawObj.discovered)) {
      Object.keys(allow).forEach(function (stageId) {
        if (!Object.prototype.hasOwnProperty.call(rawObj.discovered, stageId)) return;
        const entry = rawObj.discovered[stageId];
        if (!Array.isArray(entry)) return;
        const validIds = [];
        for (let i = 0; i < entry.length; i++) {
          const sid = entry[i];
          if (
            typeof sid === 'string' &&
            Object.prototype.hasOwnProperty.call(allow[stageId].solutions, sid) &&
            validIds.indexOf(sid) < 0
          ) {
            validIds.push(sid);
            if (validIds.length >= MAX_SOLUTIONS_PER_STAGE) break;
          }
        }
        if (validIds.length > 0) {
          clean.discovered[stageId] = validIds;
        }
      });
    }

    return clean;
  }

  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      // 巨大データによる自己DoS（パース・全件走査の負荷）を防ぐ
      if (!raw || raw.length > 50000) return createEmptyProgress();
      return sanitizeProgress(JSON.parse(raw));
    } catch (e) {
      return createEmptyProgress();
    }
  }

  function saveProgress(prog) {
    try {
      const safe = sanitizeProgress(prog);
      const plainDiscovered = {};
      Object.keys(safe.discovered).forEach(function (k) {
        plainDiscovered[k] = safe.discovered[k];
      });
      const payload = {
        tutorialCompleted: safe.tutorialCompleted,
        introSeenHtmlcss: safe.introSeenHtmlcss,
        introSeenBootstrap: safe.introSeenBootstrap,
        course1Cleared: safe.course1Cleared,
        course2Cleared: safe.course2Cleared,
        discovered: plainDiscovered,
        clearCounts: safe.clearCounts
      };
      const serialized = JSON.stringify(payload);
      if (serialized.length > 50000) return false;
      global.localStorage.setItem(STORAGE_KEY, serialized);
      return true;
    } catch (e) {
      return false;
    }
  }

  function isTutorialCompleted() {
    return loadProgress().tutorialCompleted;
  }

  function markTutorialCompleted() {
    const prog = loadProgress();
    if (!prog.tutorialCompleted) {
      prog.tutorialCompleted = true;
      saveProgress(prog);
    }
    return prog;
  }

  function isBootstrapUnlocked() {
    return loadProgress().course1Cleared;
  }

  function markCourseCleared(courseKey) {
    const prog = loadProgress();
    let newlyUnlockedBootstrap = false;
    if (courseKey === 'htmlcss') {
      if (!prog.course1Cleared) {
        prog.course1Cleared = true;
        newlyUnlockedBootstrap = true;
      }
      prog.clearCounts.htmlcss = Math.min(99999, (prog.clearCounts.htmlcss || 0) + 1);
      prog.tutorialCompleted = true;
    } else if (courseKey === 'bootstrap') {
      prog.course2Cleared = true;
      prog.clearCounts.bootstrap = Math.min(99999, (prog.clearCounts.bootstrap || 0) + 1);
    }
    saveProgress(prog);
    return {
      progress: prog,
      newlyUnlockedBootstrap: newlyUnlockedBootstrap
    };
  }

  /**
   * ステージクリア時の解法を記録する。
   * @returns {{ recorded: boolean, isNew: boolean, stageTitle: string, solution: object|null }}
   */
  function recordSolution(stageId, solutionId) {
    const allow = buildAllowlist();
    if (!stageId || !solutionId || !Object.prototype.hasOwnProperty.call(allow, stageId)) {
      return { recorded: false, isNew: false, stageTitle: '', solution: null };
    }
    const stageEntry = allow[stageId];
    if (!Object.prototype.hasOwnProperty.call(stageEntry.solutions, solutionId)) {
      return { recorded: false, isNew: false, stageTitle: stageEntry.item.title, solution: null };
    }

    const prog = loadProgress();
    const list = Array.isArray(prog.discovered[stageId]) ? prog.discovered[stageId].slice() : [];
    const isNew = list.indexOf(solutionId) < 0;
    if (isNew && list.length < MAX_SOLUTIONS_PER_STAGE) {
      list.push(solutionId);
      prog.discovered[stageId] = list;
      saveProgress(prog);
    }

    return {
      recorded: true,
      isNew: isNew,
      stageTitle: stageEntry.item.title,
      solution: stageEntry.solutions[solutionId]
    };
  }

  function getStats(filterCourse) {
    const prog = loadProgress();
    const catalog = getCatalog();
    let totalSolutions = 0;
    let foundSolutions = 0;
    let completedStages = 0;
    let totalStages = 0;

    catalog.forEach(function (item) {
      if (filterCourse && filterCourse !== 'all' && item.course !== filterCourse) return;
      totalStages += 1;
      const found = Array.isArray(prog.discovered[item.id]) ? prog.discovered[item.id] : [];
      totalSolutions += item.solutions.length;
      foundSolutions += found.length;
      if (item.solutions.length > 0 && found.length >= item.solutions.length) {
        completedStages += 1;
      }
    });

    const percent = totalSolutions > 0 ? Math.round((foundSolutions / totalSolutions) * 100) : 0;
    return {
      totalSolutions: totalSolutions,
      foundSolutions: foundSolutions,
      completedStages: completedStages,
      totalStages: totalStages,
      percent: percent,
      progress: prog
    };
  }

  function isIntroSeen(courseKey) {
    const prog = loadProgress();
    return courseKey === 'bootstrap' ? prog.introSeenBootstrap : prog.introSeenHtmlcss;
  }

  function markIntroSeen(courseKey) {
    const prog = loadProgress();
    const field = courseKey === 'bootstrap' ? 'introSeenBootstrap' : 'introSeenHtmlcss';
    if (!prog[field]) {
      prog[field] = true;
      saveProgress(prog);
    }
    return prog;
  }

  CodeQuest.Achievements = {
    MAX_SOLUTIONS_PER_STAGE: MAX_SOLUTIONS_PER_STAGE,
    getCatalog: getCatalog,
    loadProgress: loadProgress,
    isTutorialCompleted: isTutorialCompleted,
    markTutorialCompleted: markTutorialCompleted,
    isIntroSeen: isIntroSeen,
    markIntroSeen: markIntroSeen,
    isBootstrapUnlocked: isBootstrapUnlocked,
    markCourseCleared: markCourseCleared,
    recordSolution: recordSolution,
    getStats: getStats
  };
})(window);
