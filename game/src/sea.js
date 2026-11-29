// sea.js — the night sky, the moon, the stars, and the slow sea.
// Everything here is drawn in code; the light level dims it all.

const STARS = [];
for (let i = 0; i < 90; i++) {
  // A fixed, gentle scatter — the same sky every night.
  const x = ((i * 137.5) % 1280 + 1280) % 1280;
  const y = ((i * 89.3) % 380 + 380) % 380 + 8;
  const r = 0.6 + ((i * 7) % 10) / 10 * 0.9;
  const tw = ((i * 13) % 10) / 10;
  STARS.push({ x, y, r, tw });
}

function drawSky(ctx, t, light) {
  const g = ctx.createLinearGradient(0, 0, 0, LL.HORIZON_Y);
  g.addColorStop(0, dimmed(PALETTE.skyTop, light));
  g.addColorStop(1, dimmed(PALETTE.skyHorizon, light));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LL.W, LL.HORIZON_Y + 1);

  // Stars, twinkling almost too slowly to notice.
  for (const s of STARS) {
    const a = (0.25 + 0.55 * Math.abs(Math.sin(t * 0.25 + s.tw * 6.28))) * light;
    if (a < 0.03) continue;
    ctx.fillStyle = `rgba(235,232,220,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, LL.TAU);
    ctx.fill();
  }

  // The moon, pale and patient, high over the harbor.
  const mx = 1060, my = 120, mr = 46;
  const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.2);
  glow.addColorStop(0, `rgba(232,228,208,${0.20 * light})`);
  glow.addColorStop(1, 'rgba(232,228,208,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
  ctx.fillStyle = dimmed(PALETTE.moon, light);
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, LL.TAU);
  ctx.fill();
  // Two soft craters, barely there.
  ctx.fillStyle = rgba([190, 186, 168], 0.5 * light);
  ctx.beginPath();
  ctx.arc(mx - 14, my - 8, 9, 0, LL.TAU);
  ctx.arc(mx + 12, my + 14, 6, 0, LL.TAU);
  ctx.fill();
}

function drawSea(ctx, t, light) {
  const g = ctx.createLinearGradient(0, LL.HORIZON_Y, 0, LL.H);
  g.addColorStop(0, dimmed(PALETTE.seaTop, light));
  g.addColorStop(1, dimmed(PALETTE.seaDeep, light));
  ctx.fillStyle = g;
  ctx.fillRect(0, LL.HORIZON_Y, LL.W, LL.H - LL.HORIZON_Y);

  // Slow wave lines, three of them, drifting like breath.
  ctx.lineWidth = 1.4;
  for (let w = 0; w < 3; w++) {
    const yBase = LL.HORIZON_Y + 46 + w * 72;
    const a = (0.10 + 0.06 * w) * light;
    ctx.strokeStyle = `rgba(190,205,230,${a.toFixed(3)})`;
    ctx.beginPath();
    for (let x = 0; x <= LL.W; x += 16) {
      const y = yBase + Math.sin(x * 0.008 + t * 0.35 + w * 2.1) * 5
        + Math.sin(x * 0.021 - t * 0.22 + w) * 2.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // The moon's road on the water, shimmering and faint.
  const roadA = 0.10 * light;
  ctx.fillStyle = `rgba(232,228,208,${roadA.toFixed(3)})`;
  for (let i = 0; i < 14; i++) {
    const y = LL.HORIZON_Y + 18 + i * 18;
    const wob = Math.sin(t * 0.4 + i * 1.7) * 30 + Math.sin(i * 2.3) * 18;
    const w = 20 + i * 7 + Math.sin(i * 1.3) * 12;
    ctx.fillRect(1060 - w / 2 + wob, y, w, 3);
  }
}
