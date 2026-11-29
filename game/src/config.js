// Every tuning number, colour and star-picture in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. Everything here is slow on purpose: this is a game for winding down.

export const FIELD = { width: 1280, height: 720, centerX: 640, centerY: 372 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The moon-dial: a wooden ring the player turns by dragging, or with the arrow keys. */
export const DIAL = {
  radius: 252,
  /** The fastest the dial is ever allowed to turn, radians per second: a slow, sleepy turn. */
  maxSpeed: 0.55,
  /** How quickly a flick dies away; the dial glides, then rests. */
  damping: 2.4,
  /** Arrow keys turn the dial at this speed: slower than any drag. */
  keySpeed: 0.22,
  /** How close, in radians, the dial must be to a star-picture's home for it to settle. */
  settleTolerance: 0.075,
  /** The dial must be turning slower than this (rad/s) before a picture may settle. */
  settleMaxSpeed: 0.16,
  /** Seconds a picture takes to drift into its settled place: no snap, a slow ease. */
  settleSeconds: 1.8,
  /** How near, in radians, counts as "almost there" for the gentle hint glow. */
  nearHint: 0.38,
};

/**
 * The three star-pictures. Each one is a small set of stars fixed to the dial at the
 * relative angles and radii below; the dial's home angle is where those stars meet their
 * glimmers in the sky. Original names, original shapes: a moth, a lantern, a sleeping fox.
 */
export const PICTURES = [
  {
    name: 'The Moth',
    home: 0.55,
    stars: [
      { angle: -0.42, radius: 236 },
      { angle: -0.18, radius: 262 },
      { angle: 0.0, radius: 228 },
      { angle: 0.2, radius: 260 },
      { angle: 0.44, radius: 238 },
    ],
  },
  {
    name: 'The Lantern',
    home: 2.62,
    stars: [
      { angle: -0.5, radius: 244 },
      { angle: -0.3, radius: 268 },
      { angle: -0.1, radius: 238 },
      { angle: 0.12, radius: 264 },
      { angle: 0.32, radius: 240 },
      { angle: 0.5, radius: 254 },
    ],
  },
  {
    name: 'The Sleeping Fox',
    home: 4.72,
    stars: [
      { angle: -0.46, radius: 232 },
      { angle: -0.22, radius: 258 },
      { angle: 0.02, radius: 230 },
      { angle: 0.24, radius: 262 },
      { angle: 0.46, radius: 242 },
    ],
  },
];

/** Dimming: each settled picture darkens the room by one third, eased, never jumped. */
export const DIM = {
  /** Seconds the room takes to drift from one dim level to the next. */
  easeSeconds: 4.0,
  /** How dark the overlay is at full dim (the breathing cue still shines through). */
  maxOverlay: 0.66,
  /** Seconds of near-dark quiet after the last picture before the breathing cue. */
  quietSeconds: 2.5,
};

/** The closing breathing cue: inhale 4, hold 7, exhale 8 — two slow rounds, then goodnight. */
export const BREATH = {
  inhale: 4,
  hold: 7,
  exhale: 8,
  rounds: 2,
  /** Circle radius, in logical pixels, at the bottom and top of a breath. */
  radiusSmall: 66,
  radiusLarge: 170,
};

/** The far stars scattered over the sky (seeded, so every visit looks the same). */
export const SKY_STARS = 110;

/** Calm, low-contrast dusk colours, bright and dark ends; dimming blends between them. */
export const PALETTE = {
  skyTopBright: [58, 63, 102],
  skyTopDark: [10, 13, 30],
  skyBottomBright: [217, 160, 107],
  skyBottomDark: [26, 32, 54],
  hillBright: [74, 66, 96],
  hillDark: [14, 17, 34],
  woodBright: [138, 106, 79],
  woodDark: [58, 47, 38],
  woodEdgeBright: [96, 72, 52],
  woodEdgeDark: [38, 30, 25],
  starBright: [255, 233, 184],
  starDark: [214, 226, 255],
  glimmer: [190, 200, 235],
  textBright: [244, 236, 220],
  textDark: [196, 204, 228],
  mutedBright: [203, 192, 178],
  mutedDark: [140, 148, 176],
  moonBright: [250, 238, 205],
  moonDark: [226, 232, 248],
};

export const FONT_SERIF = "Georgia, 'Times New Roman', serif";
export const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";
