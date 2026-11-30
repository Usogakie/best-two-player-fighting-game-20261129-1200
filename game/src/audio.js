// Synthesised sound for Ember Clash II: plain Web Audio oscillators, no
// audio files. The audio context is created lazily on the first user gesture,
// so a headless screenshot load never throws. Music is a quiet pentatonic loop.

const AudioSynth = (function buildAudioSynth() {
  let ctx = null;
  let musicTimer = null;
  let musicStep = 0;
  let muted = false;

  function ensureContext() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (err) {
      ctx = null;
    }
    return ctx;
  }

  // Call from any real user gesture (key press / click) to unlock audio.
  function unlock() {
    const audio = ensureContext();
    if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;
    try {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, audio.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), audio.currentTime + duration);
      gain.gain.setValueAtTime(volume || 0.12, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + duration + 0.02);
    } catch (err) {
      // Audio is decoration; never let it break the game.
    }
  }

  function noiseBurst(duration, volume, lowFreq) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;
    try {
      const len = Math.floor(audio.sampleRate * duration);
      const buffer = audio.createBuffer(1, len, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = audio.createBufferSource();
      src.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowFreq || 1200;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(volume || 0.2, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start();
    } catch (err) {
      // Audio is decoration; never let it break the game.
    }
  }

  function playHit(heavy) {
    noiseBurst(heavy ? 0.16 : 0.09, heavy ? 0.28 : 0.18, heavy ? 900 : 1600);
    tone(heavy ? 140 : 220, heavy ? 0.18 : 0.1, 'triangle', heavy ? 0.22 : 0.14, 55);
  }

  function playBlock() {
    tone(520, 0.07, 'square', 0.08, 340);
    noiseBurst(0.05, 0.08, 3200);
  }

  function playJump() {
    tone(280, 0.14, 'sine', 0.08, 620);
  }

  function playSpecial() {
    tone(180, 0.28, 'sawtooth', 0.1, 980);
    noiseBurst(0.22, 0.1, 2400);
  }

  function playKo() {
    tone(392, 0.16, 'square', 0.16);
    setTimeout(() => tone(311, 0.16, 'square', 0.16), 140);
    setTimeout(() => tone(233, 0.5, 'square', 0.18), 280);
    noiseBurst(0.5, 0.25, 500);
  }

  function playRoundStart() {
    tone(523, 0.1, 'square', 0.12);
    setTimeout(() => tone(784, 0.22, 'square', 0.14), 110);
  }

  // Parry: a bright metallic ping. Clash: a clang. Surge: a rising sweep.
  function playParry() {
    tone(1240, 0.12, 'square', 0.12, 1800);
    tone(1860, 0.18, 'sine', 0.08, 2400);
  }

  function playClash() {
    tone(660, 0.1, 'square', 0.16, 220);
    noiseBurst(0.14, 0.22, 3600);
  }

  function playSurge() {
    tone(160, 0.4, 'sawtooth', 0.12, 1400);
    tone(880, 0.3, 'triangle', 0.08, 1760);
  }

  function playDizzy() {
    tone(440, 0.5, 'sine', 0.1, 110);
    tone(330, 0.5, 'sine', 0.07, 82);
  }

  // Little rising arpeggio when a feat unlocks.
  function playFeat() {
    tone(523, 0.09, 'triangle', 0.1);
    setTimeout(() => tone(659, 0.09, 'triangle', 0.1), 90);
    setTimeout(() => tone(784, 0.16, 'triangle', 0.12), 180);
  }

  // Dusk-temple pentatonic loop: A minor pentatonic, one soft note per beat.
  const MUSIC_NOTES = [220, 261.63, 293.66, 329.63, 392, 440, 392, 329.63];
  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (muted) return;
      const audio = ensureContext();
      if (!audio || audio.state !== 'running') return;
      const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
      musicStep += 1;
      tone(note, 0.5, 'triangle', 0.045);
      if (musicStep % 4 === 0) tone(note / 2, 0.7, 'sine', 0.035);
    }, 420);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock,
    playHit,
    playBlock,
    playJump,
    playSpecial,
    playKo,
    playRoundStart,
    playParry,
    playClash,
    playSurge,
    playDizzy,
    playFeat,
    startMusic,
    toggleMute,
  };
})();
