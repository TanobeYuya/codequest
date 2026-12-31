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
        return list
          .sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return (a.clearTimeSec || 9999) - (b.clearTimeSec || 9999);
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

      const record = {
        id: 'local-' + Date.now(),
        nickname: nickname,
        score: safeScore,
        rank: safeRank,
        hpLeft: Math.max(0, Number(entry.hpLeft) || 0),
        clearTimeSec: Math.max(0, Math.round(Number(entry.clearTimeSec) || 0)),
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
