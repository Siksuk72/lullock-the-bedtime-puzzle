// The screenshot scenes behind ?shot=start|dim|breathe. Each one is a real state of the
// game — built with the same functions the game itself uses (settling pictures, dimming,
// the breathing cue) — staged deterministically from a fresh world, so the same seed
// always gives the same frame. The loop then paints it twice and sets window.__shotReady.
import { BREATH, PICTURES, STEP } from './config.js';
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set the game to the named scene and return the screen to draw. `game` carries the
 * dial, the dimming and the breathing cue; `settlePicture` and `settleAll` are the game's
 * own settling steps, so a staged scene is one the game can really reach.
 */
export function stageShot(name, game) {
  const { dial, dimming, breathing } = game;
  if (name === 'dim') {
    // Mid-session: two pictures resting in the sky, the room two thirds dimmed.
    for (let index = 0; index < 2; index += 1) {
      dial.state.angle = PICTURES[index].home;
      dial.state.velocity = 0;
      game.settleCurrent();
      dimming.onSettled(dial.state.settledCount);
    }
    for (let index = 0; index < 240; index += 1) dimming.step(STEP);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breathe') {
    // The close: all three pictures resting, the room near-dark, a breath half drawn in.
    for (let index = 0; index < PICTURES.length; index += 1) {
      dial.state.angle = PICTURES[index].home;
      dial.state.velocity = 0;
      game.settleCurrent();
      dimming.onSettled(dial.state.settledCount);
    }
    for (let index = 0; index < 600; index += 1) dimming.step(STEP);
    breathing.state.phase = 'inhale';
    breathing.state.phaseTime = BREATH.inhale * 0.55;
    return { screen: SCREEN_BREATHE };
  }
  // The start: dusk, the dial untouched, the first picture waiting to be found.
  return { screen: SCREEN_TITLE };
}
