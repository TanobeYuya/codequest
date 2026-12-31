/**
 * スコア計算（100点満点 + S/A/B/C判定）とランキング保存モジュール
 * --------------------------------------------------------------------
 * ScoreRepository は現在 localStorage で動作するが、
 * すべて async メソッドにしてあるため、将来的に Firebase Firestore へ
 * 差し替える際は getTopScores / saveScore の中身を書き換えるだけで移行できる。
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});

  const STORAGE_KEY = 'codequest_rankings_v1';
  const MAX_RANKINGS = 10;

  /**
   * 100点満点のスコアを計算する
   * - クリア基本点: 40点（ゲームオーバー時は到達階層に応じた部分点）
   * - 残りHPボーナス: 最大30点
   * - クリアタイムボーナス: 最大20点（90秒以内満点、300秒で0点）
   * - ボーナス点: 最大10点（チャレンジ達成 +4/回・ノーミス加点等、上限10）
   */
  function calculateScore(params) {
    const cleared = !!params.cleared;
    const hpLeft = Math.max(0, params.hpLeft || 0);
    const maxHp = Math.max(1, params.maxHp || 3);
    const clearTimeSec = Math.max(1, Math.round(params.clearTimeSec || 0));
    const challengeClearedCount = Math.max(0, params.challengeClearedCount || 0);
    const mistakeCount = Math.max(0, params.mistakeCount || 0);
    const floorsCleared = Math.max(0, params.floorsCleared || 0);
    const totalFloors = Math.max(1, params.totalFloors || 4);

    const baseScore = cleared
      ? 40
      : Math.round((floorsCleared / totalFloors) * 30);

    const hpRatio = Math.min(1, hpLeft / maxHp);
    const hpScore = Math.round(hpRatio * 30);

    let timeScore = 0;
    if (cleared) {
      if (clearTimeSec <= 90) {
        timeScore = 20;
      } else if (clearTimeSec >= 300) {
        timeScore = 0;
      } else {
        timeScore = Math.round(((300 - clearTimeSec) / (300 - 90)) * 20);
      }
    }

    const challengeBonus = Math.min(6, challengeClearedCount * 3);
    const noMistakeBonus = cleared && mistakeCount === 0 ? 4 : cleared && mistakeCount <= 2 ? 2 : 0;
    const bonusScore = Math.min(10, challengeBonus + noMistakeBonus);

    const total = Math.max(0, Math.min(100, baseScore + hpScore + timeScore + bonusScore));

    return {
      total: total,
      rank: getRank(total),
      breakdown: {
        base: baseScore,
        hp: hpScore,
        time: timeScore,
        bonus: bonusScore
      }
    };
  }

  function getRank(score) {
    if (score >= 90) return 'S';
    if (score >= 75) return 'A';
    if (score >= 55) return 'B';
    return 'C';
  }

  function formatTime(sec) {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  /**
   * ランキング保存リポジトリ（localStorage版）
   * ※ 将来 Firebase Firestore 版へ差し替える場合はここを置換する
   */
  const ScoreRepository = {
    async getTopScores() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(list)) return [];
        const allowedRanks = ['S', 'A', 'B', 'C'];
        return list
          .filter(function (item) {
            return item && typeof item === 'object' && !Array.isArray(item);
          })
          .map(function (item) {
            const nickname = typeof item.nickname === 'string' ? item.nickname.trim().slice(0, 12) : '';
            const rawScore = Number(item.score);
            const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
            const rank = allowedRanks.indexOf(item.rank) >= 0 ? item.rank : getRank(score);
            const rawTime = Number(item.clearTimeSec);
            const hasValidTime =
              item.clearTimeSec !== null &&
              item.clearTimeSec !== '' &&
              item.clearTimeSec !== undefined &&
              Number.isFinite(rawTime);
            const clearTimeSec = hasValidTime ? Math.max(0, Math.min(99999, Math.round(rawTime))) : 9999;
            const rawHp = Number(item.hpLeft);
            const hpLeft = Number.isFinite(rawHp) ? Math.max(0, Math.min(10, Math.round(rawHp))) : 0;
            return {
              id: typeof item.id === 'string' ? item.id.slice(0, 64) : 'local-unknown',
              nickname: nickname,
              score: score,
              rank: rank,
              hpLeft: hpLeft,
              clearTimeSec: clearTimeSec,
              cleared: !!item.cleared,
              createdAt: typeof item.createdAt === 'string' ? item.createdAt.slice(0, 40) : ''
            };
          })
          .filter(function (item) {
            return item.nickname.length >= 1;
          })
          .sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return a.clearTimeSec - b.clearTimeSec;
          })
          .slice(0, MAX_RANKINGS);
      } catch (e) {
        return [];
      }
    },

    async saveScore(entry) {
      const nickname = String(entry.nickname || '').trim();
      if (nickname.length < 1 || nickname.length > 12) {
        throw new Error('あだ名は1〜12文字で入力してください。');
      }

      const safeScore = Math.max(0, Math.min(100, Math.round(Number(entry.score) || 0)));
      const allowedRanks = ['S', 'A', 'B', 'C'];
      const safeRank = allowedRanks.indexOf(entry.rank) >= 0 ? entry.rank : getRank(safeScore);

      const rawHp = Number(entry.hpLeft);
      const rawTime = Number(entry.clearTimeSec);
      const record = {
        id: 'local-' + Date.now(),
        nickname: nickname,
        score: safeScore,
        rank: safeRank,
        hpLeft: Number.isFinite(rawHp) ? Math.max(0, Math.min(10, Math.round(rawHp))) : 0,
        clearTimeSec: Number.isFinite(rawTime) ? Math.max(0, Math.min(99999, Math.round(rawTime))) : 9999,
        cleared: !!entry.cleared,
        createdAt: new Date().toISOString()
      };

      const current = await this.getTopScores();
      current.push(record);
      current.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return (a.clearTimeSec || 9999) - (b.clearTimeSec || 9999);
      });

      const trimmed = current.slice(0, MAX_RANKINGS);
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    }
  };

  CodeQuest.Score = {
    calculateScore: calculateScore,
    getRank: getRank,
    formatTime: formatTime,
    ScoreRepository: ScoreRepository
  };
})(window);
