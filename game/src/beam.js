// beam.js — the lighthouse and its slow lamp.
// The beam is the one thing the player turns, and it never hurries.

const lighthouse = {
  angle: 0.55, // where the lamp points now, radians from +x
  turnSpeed: 0, // radians per second, measured each frame
  beamAlpha: 1, // fades to 0 when the last boat is home
};

function drawLighthouse(ctx, t, light) {
  const x = LAMP.x;

  // The rock the lighthouse stands on.
  ctx.fillStyle = dimmed(PALETTE.stoneDark, light);
  ctx.beginPath();
  ctx.moveTo(x - 78, LL.HORIZON_Y + 42);
  ctx.quadraticCurveTo(x - 60, LL.HORIZON_Y - 18, x - 34, LL.HORIZON_Y - 6);
  ctx.lineTo(x + 34, LL.HORIZON_Y - 6);
  ctx.quadraticCurveTo(x + 60, LL.HORIZON_Y - 18, x + 78, LL.HORIZON_Y + 42);
  ctx.closePath();
  ctx.fill();

  // The tower, tapering, with two pale bands.
  const topY = LAMP.y + 16;
  const baseY = LL.HORIZON_Y - 4;
  ctx.fillStyle = dimmed(PALETTE.stone, light);
  ctx.beginPath();
  ctx.moveTo(x - 30, baseY);
  ctx.lineTo(x - 17, topY);
  ctx.lineTo(x + 17, topY);
  ctx.lineTo(x + 30, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dimmed([196, 188, 172], light);
  ctx.fillRect(x - 26, baseY - 52, 52, 14);
  ctx.fillRect(x - 21, baseY - 108, 42, 14);

  // The lamp room: glass, and the warm light inside it.
  const lampGlow = 0.9 * light * lighthouse.beamAlpha + 0.1;
  const glow = ctx.createRadialGradient(LAMP.x, LAMP.y, 4, LAMP.x, LAMP.y, 90);
  glow.addColorStop(0, `rgba(255,214,140,${(0.55 * lampGlow).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(LAMP.x - 90, LAMP.y - 90, 180, 180);
  ctx.fillStyle = dimmed(PALETTE.stoneDark, light);
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 22, LAMP.y + 16);
  ctx.lineTo(LAMP.x - 14, LAMP.y - 12);
  ctx.lineTo(LAMP.x + 14, LAMP.y - 12);
  ctx.lineTo(LAMP.x + 22, LAMP.y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,222,150,${lampGlow.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 9, 0, LL.TAU);
  ctx.fill();
  // The little roof.
  ctx.fillStyle = dimmed(PALETTE.stoneDark, light);
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 20, LAMP.y - 12);
  ctx.lineTo(LAMP.x, LAMP.y - 26);
  ctx.lineTo(LAMP.x + 20, LAMP.y - 12);
  ctx.closePath();
  ctx.fill();
}

function drawBeam(ctx, light) {
  const a = lighthouse.angle;
  const alpha = 0.34 * light * lighthouse.beamAlpha;
  if (alpha < 0.01) return;
  const x0 = LAMP.x, y0 = LAMP.y;
  const tipX = x0 + Math.cos(a) * LAMP.beamLength;
  const tipY = y0 + Math.sin(a) * LAMP.beamLength;
  const spread = LAMP.beamHalfAngle;
  const leftX = x0 + Math.cos(a - spread) * LAMP.beamLength;
  const leftY = y0 + Math.sin(a - spread) * LAMP.beamLength;
  const rightX = x0 + Math.cos(a + spread) * LAMP.beamLength;
  const rightY = y0 + Math.sin(a + spread) * LAMP.beamLength;

  const g = ctx.createRadialGradient(x0, y0, 10, x0, y0, LAMP.beamLength);
  g.addColorStop(0, `rgba(255,220,150,${alpha.toFixed(3)})`);
  g.addColorStop(0.7, `rgba(255,214,140,${(alpha * 0.45).toFixed(3)})`);
  g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(leftX, leftY);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(rightX, rightY);
  ctx.closePath();
  ctx.fill();

  // A bright core line down the middle of the beam.
  ctx.strokeStyle = `rgba(255,230,170,${(alpha * 0.8).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
}
