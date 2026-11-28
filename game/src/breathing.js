// The closing breathing cue: inhale 4, hold 7, exhale 8, twice round, then goodnight.
// One slow state machine; the renderer turns its phase and progress into the moon circle.
import { BREATH } from './config.js';

export const PHASE_INHALE = 'inhale';
export const PHASE_HOLD = 'hold';
export const PHASE_EXHALE = 'exhale';
export const PHASE_DONE = 'done';

const PHASES = [
  { name: PHASE_INHALE, seconds: BREATH.inhale },
  { name: PHASE_HOLD, seconds: BREATH.hold },
  { name: PHASE_EXHALE, seconds: BREATH.exhale },
];

export function createBreathing() {
  const state = { phase: PHASE_INHALE, phaseTime: 0, round: 1, done: false };

  /** One fixed step. Returns true on the step the last exhale ends. */
  function step(dt) {
    if (state.done) return true;
    state.phaseTime += dt;
    const current = PHASES.find((phase) => phase.name === state.phase);
    if (state.phaseTime < current.seconds) return false;
    state.phaseTime = 0;
    const index = PHASES.indexOf(current);
    if (index < PHASES.length - 1) {
      state.phase = PHASES[index + 1].name;
      return false;
    }
    if (state.round < BREATH.rounds) {
      state.round += 1;
      state.phase = PHASE_INHALE;
      return false;
    }
    state.phase = PHASE_DONE;
    state.done = true;
    return true;
  }

  /** How far through the current phase, 0 to 1, eased for the circle's swell. */
  function phaseProgress() {
    const current = PHASES.find((phase) => phase.name === state.phase);
    if (!current) return 1;
    const t = Math.min(1, state.phaseTime / current.seconds);
    return t * t * (3 - 2 * t);
  }

  /** The words the circle breathes with. */
  function words() {
    if (state.phase === PHASE_INHALE) return 'breathe in';
    if (state.phase === PHASE_HOLD) return 'hold, softly';
    if (state.phase === PHASE_EXHALE) return 'breathe out';
    return 'sleep well';
  }

  return { state, step, phaseProgress, words };
}
