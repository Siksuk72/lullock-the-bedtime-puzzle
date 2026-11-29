// main.js — The Last Light. One slow session, no score, no timer.
// Title → play → the lamp goes out → one slow breath → sleep.

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // cover | home | breathe, or null for play
const frozen = shot !== null;

let state = 'title'; // title | play | breathing | done
let elapsed = 0;
let lastNow = 0;
let breathingStarted = false;

// The real dock handler: a chime, and the sea quiets with the light.
onBoatDocked = function () {
  lullabyChime();
};

function guidance() {
  const n = boatsHome();
  if (n === 0) return 'Turn the lamp slowly. Rest the beam on a boat, and hold it still.';
  if (n === 1) return 'One boat home. The lamp grows dimmer.';
  if (n === 2) return 'Two boats home. The sea is quieting.';
  return '';
}

function drawHud() {
  // Three small boat marks, top right: filled as each boat comes home.
  const n = boatsHome();
  for (let i = 0; i < 3; i++) {
    const x = LL.W - 110 + i * 34;
    const y = 34;
    ctx.fillStyle = i < n ? 'rgba(255,214,140,0.95)' : 'rgba(216,210,192,0.30)';
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.quadraticCurveTo(x, y + 7, x + 10, y);
    ctx.lineTo(x + 7, y - 5);
    ctx.lineTo(x - 7, y - 5);
    ctx.closePath();
    ctx.fill();
  }

  const g = guidance();
  if (g && state === 'play') {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '300 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(g, LL.W / 2, 44);
  }
}

function drawTitle() {
  ctx.fillStyle = 'rgba(8,12,24,0.45)';
  ctx.fillRect(0, 0, LL.W, LL.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '300 64px Georgia, serif';
  ctx.fillText('The Last Light', LL.W / 2, 300);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 300 24px Georgia, serif';
  ctx.fillText('bring the boats home before the lamp goes out', LL.W / 2, 344);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '300 20px Georgia, serif';
  ctx.fillText('Drag, or use the arrow keys, to turn the lamp.', LL.W / 2, 420);
  ctx.fillText('Rest the beam on a boat, hold it still, and it will sail home.', LL.W / 2, 452);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '300 18px Georgia, serif';
  ctx.fillText('Click or press any key to begin.  No score.  No timer.  Just the sea.', LL.W / 2, 512);
}

function render(t) {
  const light = dimming.light;
  ctx.clearRect(0, 0, LL.W, LL.H);
  drawSky(ctx, t, light);
  drawSea(ctx, t, light);
  drawHarbor(ctx, t, light);
  drawBeam(ctx, light);
  drawBoats(ctx, t, light);
  drawLighthouse(ctx, t, light);
  if (state === 'title') {
    drawTitle();
  } else {
    drawHud();
  }
  if (state === 'breathing' || state === 'done') {
    drawBreathing(ctx, t);
  }
}

function update(dt, t) {
  // The lamp turns toward where the player asks, never faster than slow.
  const prev = lighthouse.angle;
  let target = lighthouse.angle;
  if (input.dragging) {
    target = input.targetAngle;
  } else {
    if (input.leftHeld) target = lighthouse.angle - LAMP.maxSpeed * dt;
    if (input.rightHeld) target = lighthouse.angle + LAMP.maxSpeed * dt;
  }
  const step = LAMP.maxSpeed * dt;
  lighthouse.angle = clamp(target, LAMP.minAngle, LAMP.maxAngle);
  if (input.dragging) {
    const diff = lighthouse.angle - prev;
    lighthouse.angle = prev + clamp(diff, -step, step);
  }
  lighthouse.turnSpeed = dt > 0 ? (lighthouse.angle - prev) / dt : 0;

  updateBoats(dt, t);
  updateDimming(dt);
  lullabyUpdate();

  if (state === 'title' && input.started) {
    state = 'play';
  }
  if (state === 'play' && dimming.lampOut && dimming.lampOutT > 4.5 && !breathingStarted) {
    breathingStarted = true;
    state = 'breathing';
    startBreathing();
  }
  if (state === 'breathing') {
    updateBreathing(dt);
    if (breathingDone()) state = 'done';
  }
}

// Staged stills for the screenshots: real renders of the app's own code,
// frozen at a moment that reads at a glance when shrunk.
function applyShot(name) {
  if (name === 'cover') {
    state = 'play';
    elapsed = 8;
    lighthouse.angle = 0.55;
    dimming.light = 1.0;
    dimming.target = 1.0;
  } else if (name === 'home') {
    state = 'play';
    elapsed = 14;
    boats[0].state = 'docked';
    boats[0].x = boats[0].mooring.x;
    boats[0].y = boats[0].mooring.y;
    boats[1].state = 'sailing';
    boats[1].sail = 3.0;
    boats[1].sailFromX = boats[1].homeX;
    boats[1].sailFromY = boats[1].homeY;
    boats[1].x = lerp(boats[1].sailFromX, boats[1].mooring.x, easeInOut(0.5));
    boats[1].y = lerp(boats[1].sailFromY, boats[1].mooring.y, easeInOut(0.5));
    lighthouse.angle = Math.atan2(boats[1].y - LAMP.y, boats[1].x - LAMP.x);
    dimming.light = 0.66;
    dimming.target = 0.66;
  } else if (name === 'breathe') {
    state = 'breathing';
    elapsed = 20;
    for (const b of boats) {
      b.state = 'docked';
      b.x = b.mooring.x;
      b.y = b.mooring.y;
    }
    dimming.light = 0.14;
    dimming.target = 0.14;
    dimming.lampOut = true;
    dimming.lampOutT = 9;
    lighthouse.beamAlpha = 0;
    breathing.active = true;
    breathing.t = 2.5; // mid-inhale, the circle three-quarters open
    breathing.round = 0;
    breathingStarted = true;
  }
}

function frame(now) {
  const t = frozen ? elapsed : now / 1000;
  if (!frozen) {
    const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
    lastNow = now;
    elapsed = t;
    update(dt, t);
  }
  render(t);
  requestAnimationFrame(frame);
}

inputInit(canvas);
input.targetAngle = lighthouse.angle;
if (frozen) applyShot(shot);
requestAnimationFrame(frame);
