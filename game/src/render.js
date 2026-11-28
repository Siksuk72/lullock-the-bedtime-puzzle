// All the drawing, and nothing else: the dusk sky, the far stars, the wooden moon-dial,
// the star-pictures and their glimmers, the dimming overlay, and the breathing moon.
// Everything is drawn in code (canvas shapes and gradients); no image is loaded.
// The logical field is 1280x720; the canvas scales it to the window with a letterbox.
import {
  BREATH,
  DIAL,
  FIELD,
  FONT_SERIF,
  FONT_SANS,
  PALETTE,
  PICTURES,
  SKY_STARS,
} from './config.js';
import { PHASE_DONE, PHASE_HOLD, PHASE_INHALE } from './breathing.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_DONE = 'done';

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function css(rgb, alpha = 1) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const random = createRandom(seed);
  const skyStars = [];
  for (let index = 0; index < SKY_STARS; index += 1) {
    skyStars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height * 0.62,
      radius: 0.6 + random() * 1.5,
      twinkle: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.5,
    });
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.floor(canvas.clientWidth * dpr);
    const height = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function frame() {
    resize();
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = '#05060f';
    ctx.fillRect(-offsetX / scale, -offsetY / scale, canvas.width / scale, canvas.height / scale);
  }

  function sky(dim, time) {
    const top = mix(PALETTE.skyTopBright, PALETTE.skyTopDark, dim);
    const bottom = mix(PALETTE.skyBottomBright, PALETTE.skyBottomDark, dim);
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, css(top));
    gradient.addColorStop(0.62, css(mix(top, bottom, 0.55)));
    gradient.addColorStop(1, css(bottom));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Far stars, twinkling slowly; they grow clearer as the room darkens.
    for (const star of skyStars) {
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.twinkle));
      ctx.globalAlpha = (0.35 + dim * 0.6) * glow;
      ctx.fillStyle = css(PALETTE.starBright);
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The low moon, a soft pale disc that watches the dial.
    const moon = mix(PALETTE.moonBright, PALETTE.moonDark, dim);
    const halo = ctx.createRadialGradient(1092, 108, 8, 1092, 108, 130);
    halo.addColorStop(0, css(moon, 0.5));
    halo.addColorStop(1, css(moon, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(950, 0, 280, 240);
    ctx.fillStyle = css(moon, 0.85);
    ctx.beginPath();
    ctx.arc(1092, 108, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(PALETTE.skyTopBright, PALETTE.skyTopDark, dim), 0.16);
    ctx.beginPath();
    ctx.arc(1078, 98, 9, 0, Math.PI * 2);
    ctx.arc(1104, 120, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function hills(dim) {
    const hill = mix(PALETTE.hillBright, PALETTE.hillDark, dim);
    ctx.fillStyle = css(hill, 0.9);
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 668);
    for (let x = 0; x <= FIELD.width; x += 16) {
      ctx.lineTo(x, 668 - Math.sin(x * 0.004 + 0.6) * 22 - Math.sin(x * 0.011) * 8);
    }
    ctx.lineTo(FIELD.width, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = css(mix(hill, [5, 6, 15], 0.45), 0.95);
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 694);
    for (let x = 0; x <= FIELD.width; x += 16) {
      ctx.lineTo(x, 694 - Math.sin(x * 0.003 + 2.2) * 14);
    }
    ctx.lineTo(FIELD.width, 720);
    ctx.closePath();
    ctx.fill();
  }

  function glimmer(x, y, radius, alpha) {
    ctx.strokeStyle = css(PALETTE.glimmer, alpha);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = css(PALETTE.glimmer, alpha * 0.5);
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function star(x, y, radius, alpha, warm) {
    const colour = warm ? PALETTE.starBright : PALETTE.starDark;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.4);
    glow.addColorStop(0, css(colour, alpha));
    glow.addColorStop(0.35, css(colour, alpha * 0.45));
    glow.addColorStop(1, css(colour, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css([255, 250, 235], alpha);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function polar(angle, radius) {
    return {
      x: FIELD.centerX + Math.cos(angle) * radius,
      y: FIELD.centerY + Math.sin(angle) * radius,
    };
  }

  function dial(dim, dialState, time) {
    const wood = mix(PALETTE.woodBright, PALETTE.woodDark, dim);
    const edge = mix(PALETTE.woodEdgeBright, PALETTE.woodEdgeDark, dim);
    // The ring's shadow on the sky.
    ctx.fillStyle = 'rgba(4, 5, 14, 0.28)';
    ctx.beginPath();
    ctx.arc(FIELD.centerX + 6, FIELD.centerY + 10, DIAL.radius + 16, 0, Math.PI * 2);
    ctx.fill();
    // The wooden ring.
    ctx.fillStyle = css(wood);
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, DIAL.radius + 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(PALETTE.skyTopBright, PALETTE.skyTopDark, dim));
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, DIAL.radius - 14, 0, Math.PI * 2);
    ctx.fill();
    // Wood grain: slow arcs that turn with the dial.
    ctx.save();
    ctx.translate(FIELD.centerX, FIELD.centerY);
    ctx.rotate(dialState.angle);
    ctx.strokeStyle = css(edge, 0.55);
    ctx.lineWidth = 1.4;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, DIAL.radius - 2 - index * 9, 0.4, Math.PI * 1.6);
      ctx.stroke();
    }
    // Sixty small ticks around the ring, one for each slow breath of a minute.
    for (let index = 0; index < 60; index += 1) {
      const angle = (index / 60) * Math.PI * 2;
      const long = index % 5 === 0;
      const r1 = DIAL.radius + (long ? 2 : 6);
      const r2 = DIAL.radius + (long ? 14 : 11);
      ctx.strokeStyle = css(edge, long ? 0.9 : 0.5);
      ctx.lineWidth = long ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }
    ctx.restore();
    // The hub: a small crescent moon that never turns.
    ctx.fillStyle = css(edge);
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(PALETTE.moonBright, PALETTE.moonDark, dim));
    ctx.beginPath();
    ctx.arc(FIELD.centerX - 3, FIELD.centerY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(PALETTE.skyTopBright, PALETTE.skyTopDark, dim));
    ctx.beginPath();
    ctx.arc(FIELD.centerX + 9, FIELD.centerY - 4, 20, 0, Math.PI * 2);
    ctx.fill();
    void time;
  }

  function pictures(dim, dialState, starAngle, time) {
    const current = dialState.current;
    for (let index = 0; index < PICTURES.length; index += 1) {
      const picture = PICTURES[index];
      const settled = dialState.settled[index];
      // The glimmers: hollow circles in the sky where the stars belong. The picture the
      // player is working on glimmers a little brighter, pulsing slowly.
      if (!settled) {
        const isCurrent = index === current;
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.7 + index * 2.1);
        const alpha = isCurrent ? 0.34 + 0.3 * pulse : 0.16;
        for (const s of picture.stars) {
          const at = polar(picture.home + s.angle, s.radius);
          glimmer(at.x, at.y, 7, alpha);
        }
      }
      // The stars themselves: on the dial while un-settled, resting in the sky once settled.
      const points = [];
      for (let s = 0; s < picture.stars.length; s += 1) {
        const angle = starAngle(index, s);
        const at = polar(angle, picture.stars[s].radius);
        points.push(at);
        const size = settled ? 5.2 : 4.4;
        const alpha = settled ? 0.95 : 0.85;
        star(at.x, at.y, size, alpha, true);
      }
      // A settled picture is joined by faint lines, like a drawing in the sky.
      if (settled) {
        ctx.strokeStyle = css(PALETTE.starBright, 0.5);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let s = 1; s < points.length; s += 1) ctx.lineTo(points[s].x, points[s].y);
        ctx.stroke();
      }
    }
  }

  function text(lines, dim) {
    const colour = mix(PALETTE.textBright, PALETTE.textDark, dim);
    const muted = mix(PALETTE.mutedBright, PALETTE.mutedDark, dim);
    for (const line of lines) {
      ctx.fillStyle = css(line.muted ? muted : colour, line.alpha ?? 1);
      ctx.font = line.font;
      ctx.textAlign = line.align ?? 'center';
      ctx.fillText(line.text, line.x, line.y);
    }
    ctx.textAlign = 'left';
  }

  function breathingCircle(dim, breathing, time) {
    const progress = breathing.phaseProgress();
    const phase = breathing.state.phase;
    let radius = BREATH.radiusSmall;
    if (phase === PHASE_INHALE) radius = BREATH.radiusSmall + (BREATH.radiusLarge - BREATH.radiusSmall) * progress;
    else if (phase === PHASE_HOLD) radius = BREATH.radiusLarge;
    else if (phase !== PHASE_DONE) radius = BREATH.radiusLarge - (BREATH.radiusLarge - BREATH.radiusSmall) * progress;
    const glow = ctx.createRadialGradient(
      FIELD.centerX, FIELD.centerY, 0, FIELD.centerX, FIELD.centerY, radius * 1.7,
    );
    const moon = mix(PALETTE.moonBright, PALETTE.moonDark, dim);
    glow.addColorStop(0, css(moon, 0.55));
    glow.addColorStop(0.55, css(moon, 0.16));
    glow.addColorStop(1, css(moon, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(FIELD.centerX - radius * 1.8, FIELD.centerY - radius * 1.8, radius * 3.6, radius * 3.6);
    ctx.strokeStyle = css(moon, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = css(moon, 0.28);
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
    void time;
  }

  /**
   * Paint one frame. `session` carries the dial, the dimming, the breathing cue, the
   * screen, and the clock; the renderer never changes any of them.
   */
  function draw(session) {
    const { dialState, dimming, breathing, screen, time } = session;
    const dim = dimming.state.level;
    frame();
    sky(dim, time);
    hills(dim);
    if (screen === SCREEN_BREATHE || screen === SCREEN_DONE) {
      // Near-dark: the dial has done its work, so it rests out of sight.
      ctx.fillStyle = `rgba(5, 7, 18, ${0.1 + dim * 0.5})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      breathingCircle(dim, breathing, time);
      const words = breathing.words();
      text([
        { text: 'Lullock', font: `italic 30px ${FONT_SERIF}`, x: FIELD.centerX, y: 92, muted: true },
        { text: words, font: `46px ${FONT_SERIF}`, x: FIELD.centerX, y: FIELD.centerY + 8 },
        { text: 'inhale 4 · hold 7 · breathe out 8', font: `17px ${FONT_SANS}`, x: FIELD.centerX, y: FIELD.centerY + 208, muted: true },
        {
          text: screen === SCREEN_DONE ? 'Sleep well.' : `a slow breath, round ${breathing.state.round} of ${BREATH.rounds}`,
          font: `italic 22px ${FONT_SERIF}`, x: FIELD.centerX, y: FIELD.centerY + 248,
        },
      ], dim);
      if (screen === SCREEN_DONE) {
        text([
          { text: 'click, or press R, to drift again', font: `15px ${FONT_SANS}`, x: FIELD.centerX, y: FIELD.centerY + 282, muted: true },
        ], dim);
      }
      return;
    }
    if (screen === SCREEN_TITLE) {
      // The title needs the top of the sky to itself, so the dial rests a little smaller.
      ctx.save();
      ctx.translate(FIELD.centerX, FIELD.centerY);
      ctx.scale(0.82, 0.82);
      ctx.translate(-FIELD.centerX, -FIELD.centerY);
      dial(dim, dialState, time);
      pictures(dim, dialState, session.starAngle, time);
      ctx.restore();
    } else {
      dial(dim, dialState, time);
      pictures(dim, dialState, session.starAngle, time);
    }
    // The darkening veil: drawn over the scene, under the glowing stars' second pass.
    if (dim > 0) {
      ctx.fillStyle = `rgba(6, 8, 20, ${dim * 0.28})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) {
      text([
        { text: 'Lullock', font: `italic 74px ${FONT_SERIF}`, x: FIELD.centerX, y: 128 },
        { text: 'the bedtime puzzle that dims you to sleep', font: `italic 24px ${FONT_SERIF}`, x: FIELD.centerX, y: 168, muted: true },
        { text: 'Turn the dial until the stars meet their glimmers.', font: `21px ${FONT_SANS}`, x: FIELD.centerX, y: 634 },
        { text: 'Three star-pictures, then the room goes dark — and one slow breath to close.', font: `17px ${FONT_SANS}`, x: FIELD.centerX, y: 662, muted: true },
        { text: 'drag the dial, slowly · or use ← → · click or Space to begin', font: `15px ${FONT_SANS}`, x: FIELD.centerX, y: 690, muted: true },
      ], dim);
    } else {
      const settled = dialState.settledCount;
      const current = dialState.current;
      let hint = 'drag the dial, slowly';
      if (dialState.settling >= 0) hint = 'there… let it settle';
      else if (current >= 0 && session.gapToCurrent() <= 0.38) hint = 'almost… hold it there, gently';
      else if (settled === 1) hint = 'one picture resting · two more to find';
      else if (settled === 2) hint = 'two pictures resting · one more, slowly';
      text([
        { text: 'Lullock', font: `italic 26px ${FONT_SERIF}`, x: 52, y: 48, align: 'left' },
        {
          text: current >= 0 ? `find ${PICTURES[current].name}` : 'the room is ready',
          font: `italic 24px ${FONT_SERIF}`, x: FIELD.centerX, y: 52,
        },
        { text: hint, font: `17px ${FONT_SANS}`, x: FIELD.centerX, y: 664, muted: true },
        { text: 'M — sound on or off', font: `14px ${FONT_SANS}`, x: FIELD.centerX, y: 694, muted: true, alpha: 0.8 },
      ], dim);
    }
  }

  return { draw };
}
