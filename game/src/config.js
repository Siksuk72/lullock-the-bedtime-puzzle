// The Last Light — shared constants and small helpers.
// One slow rotating puzzle: turn the lamp, guide three boats home,
// the light dims, the sea quiets, and a slow breath closes the night.

const LL = {
  W: 1280,
  H: 720,
  HORIZON_Y: 430,
  TAU: Math.PI * 2,
};

// The lamp lives on the point at the left; its beam sweeps the sea.
const LAMP = {
  x: 170,
  y: 252,
  minAngle: -0.2, // radians from +x, slightly upward
  maxAngle: 1.0, // down across the sea
  maxSpeed: 0.30, // rad per second — the lamp never hurries
  beamLength: 1120,
  beamHalfAngle: 0.12,
};

// A boat is caught when the beam rests on it while barely moving.
const CATCH = {
  angleWindow: 0.10, // radians either side of the boat's bearing
  maxTurnSpeed: 0.06, // rad per second — "barely moving"
  settleSeconds: 1.2, // how long the beam must rest on the boat
  sailSeconds: 6.0, // the slow sail home
};

// 4-7-8 breathing: in for 4, hold for 7, out for 8.
const BREATH = {
  inSeconds: 4,
  holdSeconds: 7,
  outSeconds: 8,
  rounds: 2,
};

// Light falls by a third with every boat home, then nearly out.
const LIGHT_LEVELS = [1.0, 0.66, 0.38, 0.14];

const PALETTE = {
  skyTop: [26, 35, 64],
  skyHorizon: [58, 74, 107],
  seaTop: [22, 35, 61],
  seaDeep: [12, 21, 38],
  moon: [232, 228, 208],
  beam: [255, 214, 140],
  lamp: [255, 214, 140],
  stone: [138, 127, 114],
  stoneDark: [84, 76, 68],
  hull: [107, 74, 53],
  wood: [94, 70, 48],
  text: 'rgb(216,210,192)',
  textDim: 'rgb(178,174,158)',
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

// A color darkened by the falling light, never to full black.
function dimmed(rgb, light) {
  const f = 0.12 + 0.88 * light;
  return `rgb(${Math.round(rgb[0] * f)},${Math.round(rgb[1] * f)},${Math.round(rgb[2] * f)})`;
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
