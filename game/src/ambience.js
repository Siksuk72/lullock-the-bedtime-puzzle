// The sound of the room, synthesized in code — no audio files. A low, slow hum (two soft
// oscillators through a low-pass filter) that fades as the room dims, and one soft bell
// chime each time a star-picture settles. Nothing starts before the player's first gesture
// (browsers ask for that), and M mutes everything.
export function createAmbience() {
  let context = null;
  let humGain = null;
  let master = null;
  let muted = false;
  let started = false;

  /** Build the hum on the player's first gesture; callers may call this any time. */
  function ensureStarted() {
    if (started) {
      if (context && context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(master);
      humGain = context.createGain();
      humGain.gain.value = 0.055;
      humGain.connect(filter);
      const low = context.createOscillator();
      low.type = 'sine';
      low.frequency.value = 110;
      low.connect(humGain);
      low.start();
      const fifth = context.createOscillator();
      fifth.type = 'sine';
      fifth.frequency.value = 164.81;
      const fifthGain = context.createGain();
      fifthGain.gain.value = 0.4;
      fifth.connect(fifthGain);
      fifthGain.connect(humGain);
      fifth.start();
      const shimmer = context.createOscillator();
      shimmer.type = 'triangle';
      shimmer.frequency.value = 220;
      const shimmerGain = context.createGain();
      shimmerGain.gain.value = 0.12;
      shimmer.connect(shimmerGain);
      shimmerGain.connect(humGain);
      shimmer.start();
      // A breath-slow swell: the hum rises and falls over twelve seconds, forever.
      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1 / 12;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(humGain.gain);
      lfo.start();
      started = true;
    } catch {
      // Sound is a kindness, not a requirement: a browser without audio still plays.
    }
  }

  /** Follow the room's dimming: the hum fades to a whisper as the light goes. */
  function setDim(level) {
    if (!context || !humGain) return;
    const value = 0.055 * (1 - level * 0.72);
    humGain.gain.setTargetAtTime(value, context.currentTime, 1.2);
  }

  /** One soft bell when a star-picture settles: a sine and its fifth, dying slowly. */
  function chime() {
    if (!context || !master) return;
    try {
      const now = context.currentTime;
      const bell = context.createGain();
      bell.gain.setValueAtTime(0, now);
      bell.gain.linearRampToValueAtTime(0.16, now + 0.03);
      bell.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      bell.connect(master);
      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = 880;
      tone.connect(bell);
      tone.start(now);
      tone.stop(now + 3.4);
      const overtone = context.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.value = 1318.5;
      const overtoneGain = context.createGain();
      overtoneGain.gain.value = 0.35;
      overtone.connect(overtoneGain);
      overtoneGain.connect(bell);
      overtone.start(now);
      overtone.stop(now + 3.4);
    } catch {
      // A missed chime is nothing: the picture still settles.
    }
  }

  function toggleMute() {
    muted = !muted;
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.5, context.currentTime, 0.2);
    return muted;
  }

  return { ensureStarted, setDim, chime, toggleMute };
}
