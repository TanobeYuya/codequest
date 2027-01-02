/**
 * ====================================================================
 * CodeQuest（仮） Web Audio API チップチューン SE エンジン（v0.26）
 * --------------------------------------------------------------------
 * 【何のために自前合成しているか】
 *   - 外部音声ファイルを使わないため、通信量 0KB・著作権リスクゼロ・無料。
 *   - CSP の `connect-src 'none'` や `media-src` 制約に一切触れず動作する。
 *   - ブラウザの自動再生ポリシーに配慮し、初回ユーザー操作時に遅延生成する。
 *   - 未対応環境や AudioContext 生成失敗時は例外を出さず無音フォールバックする。
 * ====================================================================
 */
(function (global) {
  const CodeQuest = (global.CodeQuest = global.CodeQuest || {});

  const STORAGE_KEY = 'codequest_sound_v1';
  const MAX_STORAGE_LEN = 256;
  const TYPE_BLIP_COOLDOWN_MS = 35;
  const DEFAULT_COOLDOWN_MS = 45;
  const MAX_ACTIVE_VOICES = 24;

  let ctx = null;
  let noiseBuffer = null;
  let muted = loadMutedSetting();
  let lastTypeBlipMs = 0;
  let lastPlayedByName = Object.create(null);
  let activeVoices = 0;

  /**
   * localStorage は信頼できない入力として扱い、サイズ上限と型を厳格に検証する。
   */
  function loadMutedSetting() {
    try {
      if (!global.localStorage) return false;
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (typeof raw !== 'string' || !raw || raw.length > MAX_STORAGE_LEN) {
        return false;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return false;
      }
      return Object.prototype.hasOwnProperty.call(parsed, 'muted') && parsed.muted === true;
    } catch (_err) {
      return false;
    }
  }

  function saveMutedSetting(flag) {
    try {
      if (!global.localStorage) return;
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted: flag === true }));
    } catch (_err) {
      // プライベートブラウジング等の保存不可環境では静かに無視する
    }
  }

  /**
   * 初回ユーザー操作タイミングで AudioContext を遅延生成・再開する。
   */
  function ensureContext() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const res = ctx.resume();
        if (res && typeof res.catch === 'function') {
          res.catch(function () {});
        }
      }
      return ctx;
    } catch (_err) {
      return null;
    }
  }

  function getNoiseBuffer(audioCtx) {
    if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) {
      return noiseBuffer;
    }
    const durationSec = 0.5;
    const sampleCount = Math.floor(audioCtx.sampleRate * durationSec);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  /**
   * 単音トーン（周波数スイープ対応）を鳴らし、終了後にノードを自動解放する。
   */
  function playTone(audioCtx, opts) {
    const now = audioCtx.currentTime;
    const start = now + (opts.delay || 0);
    const dur = Math.max(0.02, opts.duration || 0.08);
    const freqStart = Math.max(40, opts.freq || 440);
    const freqEnd = Math.max(40, opts.freqEnd || freqStart);
    const peakGain = Math.min(0.14, Math.max(0.01, opts.gain || 0.08));

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, start + dur);
    }

    // プチノイズ防止のため短時間で立ち上げ・減衰させる
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.012, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    if (activeVoices >= MAX_ACTIVE_VOICES) return;
    activeVoices += 1;
    let released = false;
    function releaseVoice() {
      if (released) return;
      released = true;
      activeVoices = Math.max(0, activeVoices - 1);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch (_e) {}
    }
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.onended = releaseVoice;
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  /**
   * ホワイトノイズ＋ローパスフィルタで爆発・衝撃音を作る。
   */
  function playNoise(audioCtx, opts) {
    const now = audioCtx.currentTime;
    const start = now + (opts.delay || 0);
    const dur = Math.max(0.04, opts.duration || 0.25);
    const peakGain = Math.min(0.14, Math.max(0.01, opts.gain || 0.1));

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.filterStart || 1400, start);
    if (opts.filterEnd) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.filterEnd), start + dur);
    }

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    if (activeVoices >= MAX_ACTIVE_VOICES) return;
    activeVoices += 1;
    let released = false;
    function releaseVoice() {
      if (released) return;
      released = true;
      activeVoices = Math.max(0, activeVoices - 1);
      try {
        src.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch (_e) {}
    }
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.onended = releaseVoice;
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  /**
   * 名前付きチップチューン SE を再生する（全17種）。
   */
  const EFFECTS = {
    typeBlip: function (ac) {
      const nowMs = Date.now();
      if (nowMs - lastTypeBlipMs < TYPE_BLIP_COOLDOWN_MS) return;
      lastTypeBlipMs = nowMs;
      playTone(ac, { type: 'square', freq: 520 + Math.floor(Math.random() * 60), duration: 0.032, gain: 0.05 });
    },
    evBoom: function (ac) {
      playNoise(ac, { duration: 0.42, gain: 0.12, filterStart: 1800, filterEnd: 120 });
      playTone(ac, { type: 'sawtooth', freq: 140, freqEnd: 42, duration: 0.38, gain: 0.11 });
    },
    select: function (ac) {
      playTone(ac, { type: 'triangle', freq: 660, freqEnd: 880, duration: 0.055, gain: 0.07 });
    },
    apply: function (ac) {
      playTone(ac, { type: 'square', freq: 523, duration: 0.05, gain: 0.06 });
      playTone(ac, { type: 'square', freq: 784, delay: 0.05, duration: 0.075, gain: 0.07 });
    },
    errorHit: function (ac) {
      playTone(ac, { type: 'sawtooth', freq: 210, freqEnd: 130, duration: 0.12, gain: 0.08 });
      playTone(ac, { type: 'square', freq: 140, freqEnd: 95, delay: 0.08, duration: 0.12, gain: 0.07 });
    },
    fall: function (ac) {
      playTone(ac, { type: 'triangle', freq: 520, freqEnd: 110, duration: 0.32, gain: 0.09 });
    },
    unlock: function (ac) {
      playTone(ac, { type: 'triangle', freq: 784, duration: 0.07, gain: 0.08 });
      playTone(ac, { type: 'triangle', freq: 1047, delay: 0.065, duration: 0.11, gain: 0.09 });
    },
    switchOn: function (ac) {
      playTone(ac, { type: 'square', freq: 392, freqEnd: 784, duration: 0.09, gain: 0.07 });
    },
    transform: function (ac) {
      playTone(ac, { type: 'sine', freq: 440, freqEnd: 660, duration: 0.06, gain: 0.07 });
      playTone(ac, { type: 'sine', freq: 660, freqEnd: 990, delay: 0.05, duration: 0.08, gain: 0.07 });
    },
    stageClear: function (ac) {
      const notes = [523, 659, 784, 1047];
      notes.forEach(function (f, idx) {
        playTone(ac, {
          type: 'square',
          freq: f,
          delay: idx * 0.07,
          duration: idx === notes.length - 1 ? 0.22 : 0.08,
          gain: 0.08
        });
      });
    },
    achNew: function (ac) {
      const notes = [587, 740, 880, 1175, 1480];
      notes.forEach(function (f, idx) {
        playTone(ac, {
          type: 'triangle',
          freq: f,
          delay: idx * 0.06,
          duration: idx === notes.length - 1 ? 0.28 : 0.085,
          gain: 0.09
        });
      });
    },
    examWarn: function (ac) {
      playTone(ac, { type: 'square', freq: 622, duration: 0.09, gain: 0.08 });
      playTone(ac, { type: 'square', freq: 622, delay: 0.13, duration: 0.09, gain: 0.08 });
    },
    bossAttack: function (ac) {
      playNoise(ac, { duration: 0.22, gain: 0.09, filterStart: 900, filterEnd: 150 });
      playTone(ac, { type: 'sawtooth', freq: 185, freqEnd: 65, duration: 0.24, gain: 0.1 });
    },
    beamFire: function (ac) {
      playTone(ac, { type: 'sawtooth', freq: 320, freqEnd: 1320, duration: 0.22, gain: 0.08 });
      playTone(ac, { type: 'square', freq: 880, freqEnd: 1560, delay: 0.08, duration: 0.18, gain: 0.07 });
    },
    softSwap: function (ac) {
      playTone(ac, { type: 'sine', freq: 260, freqEnd: 460, duration: 0.09, gain: 0.09 });
      playTone(ac, { type: 'sine', freq: 420, freqEnd: 300, delay: 0.08, duration: 0.11, gain: 0.08 });
    },
    escapeClear: function (ac) {
      const notes = [523, 659, 784, 1047, 784, 1047, 1319];
      const delays = [0, 0.08, 0.16, 0.24, 0.36, 0.44, 0.54];
      const durs = [0.09, 0.09, 0.09, 0.14, 0.08, 0.08, 0.38];
      notes.forEach(function (f, idx) {
        playTone(ac, { type: 'square', freq: f, delay: delays[idx], duration: durs[idx], gain: 0.085 });
      });
    },
    gameOver: function (ac) {
      playTone(ac, { type: 'triangle', freq: 392, duration: 0.18, gain: 0.09 });
      playTone(ac, { type: 'triangle', freq: 349, delay: 0.18, duration: 0.18, gain: 0.09 });
      playTone(ac, { type: 'triangle', freq: 294, freqEnd: 220, delay: 0.36, duration: 0.38, gain: 0.09 });
    }
  };

  function play(name) {
    if (muted || typeof name !== 'string') return;
    const fn = Object.prototype.hasOwnProperty.call(EFFECTS, name) ? EFFECTS[name] : null;
    if (!fn) return;
    if (name !== 'typeBlip') {
      const nowMs = Date.now();
      const prevMs = lastPlayedByName[name] || 0;
      if (nowMs - prevMs < DEFAULT_COOLDOWN_MS) return;
      lastPlayedByName[name] = nowMs;
    }
    const ac = ensureContext();
    if (!ac) return;
    try {
      fn(ac);
    } catch (_err) {
      // 再生不可環境では静かに無音フォールバックする
    }
  }

  function isMuted() {
    return muted;
  }

  function setMuted(flag) {
    muted = flag === true;
    saveMutedSetting(muted);
    if (!muted) {
      ensureContext();
    }
    return muted;
  }

  function toggleMuted() {
    return setMuted(!muted);
  }

  function unlock() {
    if (muted) return;
    ensureContext();
  }

  CodeQuest.Sound = {
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMuted: toggleMuted,
    unlock: unlock,
    play: play
  };
})(window);
