// harbor.js — the little wooden pier where the boats come home.
// Two warm lanterns burn there all night, and never go out.

const HARBOR = {
  // The pier's edge and the three mooring spots.
  pierX: 1090,
  pierY: 648,
  moorings: [
    { x: 1072, y: 664 },
    { x: 1112, y: 672 },
    { x: 1152, y: 664 },
  ],
};

function drawHarbor(ctx, t, light) {
  // The pier: planks on posts, reaching into the dark water.
  ctx.fillStyle = dimmed(PALETTE.wood, light);
  ctx.fillRect(HARBOR.pierX - 6, HARBOR.pierY - 8, 190, 12);
  ctx.fillStyle = dimmed(PALETTE.stoneDark, light);
  for (let i = 0; i < 3; i++) {
    const px = HARBOR.pierX + 18 + i * 72;
    ctx.fillRect(px, HARBOR.pierY + 4, 8, 26);
  }
  // Plank seams.
  ctx.strokeStyle = rgba([40, 30, 22], 0.5 * light);
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const px = HARBOR.pierX + 8 + i * 22;
    ctx.beginPath();
    ctx.moveTo(px, HARBOR.pierY - 8);
    ctx.lineTo(px, HARBOR.pierY + 4);
    ctx.stroke();
  }

  // Two lanterns on the pier posts, warm and steady.
  for (const lx of [HARBOR.pierX + 8, HARBOR.pierX + 168]) {
    const flick = 0.85 + 0.15 * Math.sin(t * 1.1 + lx);
    const glow = ctx.createRadialGradient(lx, HARBOR.pierY - 22, 2, lx, HARBOR.pierY - 22, 34);
    glow.addColorStop(0, `rgba(255,214,140,${(0.55 * flick).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 34, HARBOR.pierY - 56, 68, 68);
    ctx.fillStyle = dimmed(PALETTE.stoneDark, light);
    ctx.fillRect(lx - 2, HARBOR.pierY - 34, 4, 26);
    ctx.fillStyle = `rgba(255,214,140,${(0.9 * flick).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx, HARBOR.pierY - 22, 5, 0, LL.TAU);
    ctx.fill();
  }
}
