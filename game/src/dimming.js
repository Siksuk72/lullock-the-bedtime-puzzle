// dimming.js — the light that falls, a third at a time, as boats come home.
// The lamp never jumps darker; it sinks, slowly, like the evening.

const dimming = {
  light: 1.0, // what the scene is lit by right now
  target: 1.0, // where it is sinking toward
  lampOut: false, // true once the last boat is home and the lamp goes out
  lampOutT: 0, // seconds since the lamp began to go out
};

function updateDimming(dt) {
  const target = LIGHT_LEVELS[boatsHome()];
  dimming.target = target;
  // Sink gently toward the target — about four seconds a third.
  const rate = 0.25;
  if (dimming.light > dimming.target) {
    dimming.light = Math.max(dimming.target, dimming.light - rate * dt);
  } else if (dimming.light < dimming.target) {
    dimming.light = Math.min(dimming.target, dimming.light + rate * dt);
  }

  // When the last boat is home, the lamp itself goes out.
  if (boatsHome() === boats.length && !dimming.lampOut) {
    dimming.lampOut = true;
    dimming.lampOutT = 0;
  }
  if (dimming.lampOut) {
    dimming.lampOutT += dt;
    lighthouse.beamAlpha = Math.max(0, 1 - dimming.lampOutT / 4);
  }
}

// How quiet the sea has become: 1 at dusk, ~0.25 when the lamp is out.
function quietLevel() {
  return 0.25 + 0.75 * dimming.light;
}
