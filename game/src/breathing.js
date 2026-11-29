// breathing.js — the 4-7-8 breath that closes the session.
// In for four, hold for seven, out for eight, twice, then sleep.

const breathing = {
  active: false,
  t: 0, // seconds since the first breath began
  round: 0,
};

const BREATH_CYCLE = BREATH.inSeconds + BREATH.holdSeconds + BREATH.outSeconds;

function startBreathing() {
  breathing.active = true;
  breathing.t = 0;
  breathing.round = 0;
}

function updateBreathing(dt) {
  if (!breathing.active) return;
  breathing.t += dt;
  breathing.round = Math.floor(breathing.t / BREATH_CYCLE);
}

function breathingDone() {
  return breathing.active && breathing.round >= BREATH.rounds;
}

// Where the breath is right now: 'in' | 'hold' | 'out' | 'done'.
function breathPhase() {
  if (!breathing.active) return 'in';
  const inCycle = breathing.t % BREATH_CYCLE;
  if (breathing.round >= BREATH.rounds) return 'done';
  if (inCycle < BREATH.inSeconds) return 'in';
  if (inCycle < BREATH.inSeconds + BREATH.holdSeconds) return 'hold';
  return 'out';
}

// 0 at the start of the inhale, 1 at its fullest, back to 0 at the exhale's end.
function breathFill() {
  const inCycle = breathing.t % BREATH_CYCLE;
  if (inCycle < BREATH.inSeconds) return inCycle / BREATH.inSeconds;
  if (inCycle < BREATH.inSeconds + BREATH.holdSeconds) return 1;
  const outT = inCycle - BREATH.inSeconds - BREATH.holdSeconds;
  return 1 - outT / BREATH.outSeconds;
}

function breathWords() {
  const p = breathPhase();
  if (p === 'in') return 'breathe in…';
  if (p === 'hold') return 'hold…';
  if (p === 'out') return 'breathe out…';
  return 'The sea is quiet now';
}

function drawBreathing(ctx, t) {
  if (!breathing.active) return;
  const cx = LL.W / 2, cy = 330;
  const fill = breathFill();
  const r = 60 + fill * 90;

  // The breathing circle, soft as a held lantern.
  const glow = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.6);
  glow.addColorStop(0, `rgba(200,210,235,${(0.20 + 0.25 * fill).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(200,210,235,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  ctx.strokeStyle = 'rgba(220,225,240,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, LL.TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,225,240,0.10)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, LL.TAU);
  ctx.fill();

  // The words, low and slow.
  ctx.fillStyle = PALETTE.text;
  ctx.font = '300 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(breathWords(), cx, cy + 8);

  if (breathingDone()) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '300 34px Georgia, serif';
    ctx.fillText('Sleep well.', cx, cy + 130);
  }
}
