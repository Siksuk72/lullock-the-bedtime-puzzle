// lullaby.js — the sound of the night, synthesized, never a file.
// Waves, a low warm pad, and one soft chime when a boat comes home.
// It only starts after the first touch or key, and it only ever quiets.

const lullaby = {
  ctx: null,
  master: null,
  waveGain: null,
  padGain: null,
  started: false,
};

function lullabyStart() {
  if (lullaby.started) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    lullaby.ctx = ctx;
    lullaby.master = ctx.createGain();
    lullaby.master.gain.value = 0.9;
    lullaby.master.connect(ctx.destination);

    // The waves: brown noise through a low pass, breathing slowly.
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 320;
    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.08; // one slow swell every twelve seconds
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 0.05;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveFilter.frequency);
    lullaby.waveGain = ctx.createGain();
    lullaby.waveGain.gain.value = 0.16;
    noise.connect(waveFilter);
    waveFilter.connect(lullaby.waveGain);
    lullaby.waveGain.connect(lullaby.master);
    noise.start();
    waveLfo.start();

    // The pad: two low sines, a fifth apart, barely there.
    lullaby.padGain = ctx.createGain();
    lullaby.padGain.gain.value = 0.05;
    lullaby.padGain.connect(lullaby.master);
    for (const freq of [110, 164.81]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(lullaby.padGain);
      osc.start();
    }

    lullaby.started = true;
  } catch (e) {
    // Silence is also calm: the game plays fine without sound.
    lullaby.started = false;
  }
}

// Called every frame: the sea quiets as the light falls.
function lullabyUpdate() {
  if (!lullaby.started || !lullaby.ctx) return;
  const q = quietLevel();
  const t = lullaby.ctx.currentTime;
  lullaby.waveGain.gain.setTargetAtTime(0.16 * q, t, 1.5);
  lullaby.padGain.gain.setTargetAtTime(0.05 * q, t, 1.5);
}

// One soft chime when a boat comes home.
function lullabyChime() {
  if (!lullaby.started || !lullaby.ctx) return;
  const ctx = lullaby.ctx;
  const t = ctx.currentTime;
  for (const [freq, when, vol] of [[880, 0, 0.12], [1318.5, 0.35, 0.08]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t + when);
    g.gain.linearRampToValueAtTime(vol, t + when + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + when + 2.5);
    osc.connect(g);
    g.connect(lullaby.master);
    osc.start(t + when);
    osc.stop(t + when + 2.6);
  }
}
