// The room's dimming: one number, 0 (dusk, bright) to 1 (near-dark), that drifts toward
// its target — one third per settled star-picture — over seconds, never in a jump. The
// renderer reads it; the hum reads it too, and quiets as the room darkens.
import { DIM, PICTURES } from './config.js';

export function createDimming() {
  const state = { level: 0, target: 0, quietTimer: 0 };

  /** Called when a picture settles: the target darkens by one third of the room. */
  function onSettled(settledCount) {
    state.target = Math.min(1, settledCount / PICTURES.length);
    if (settledCount === PICTURES.length) state.quietTimer = DIM.quietSeconds;
  }

  /**
   * One fixed step. Returns true when the last picture has settled, the room has reached
   * near-dark, and the quiet has run out — the moment the breathing cue begins. The three
   * conditions are checked apart, so a slow dim can never strand the cue: the timer may
   * run out first, and the cue still begins the moment the room is dark enough.
   */
  function step(dt) {
    const rate = dt / DIM.easeSeconds;
    if (state.level < state.target) state.level = Math.min(state.target, state.level + rate);
    else if (state.level > state.target) state.level = Math.max(state.target, state.level - rate);
    if (state.quietTimer > 0) state.quietTimer -= dt;
    if (state.target >= 1 && state.quietTimer <= 0 && state.level >= 0.98) return true;
    return false;
  }

  return { state, onSettled, step };
}
