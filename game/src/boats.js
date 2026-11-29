// boats.js — the three little boats drifting on the dark sea.
// A boat comes home when the beam rests on it while barely moving.

function makeBoat(x, y, mooring, tint) {
  return {
    x, y, // where it drifts now
    homeX: x, homeY: y, // where it started
    mooring, // where it docks
    tint, // its little sail color
    driftPhase: Math.random() * LL.TAU,
    state: 'drifting', // drifting | settling | sailing | docked
    settle: 0, // seconds the beam has rested on it
    sail: 0, // seconds spent sailing home
    sailFromX: x, sailFromY: y,
    caughtGlow: 0, // the soft ring that grows while the beam rests
  };
}

const boats = [
  makeBoat(520, 522, HARBOR.moorings[0], [214, 178, 138]),
  makeBoat(780, 584, HARBOR.moorings[1], [168, 196, 214]),
  makeBoat(1010, 622, HARBOR.moorings[2], [196, 168, 196]),
];

function boatBearing(b) {
  return Math.atan2(b.y - LAMP.y, b.x - LAMP.x);
}

function boatsHome() {
  return boats.filter((b) => b.state === 'docked').length;
}

function updateBoats(dt, t) {
  for (const b of boats) {
    if (b.state === 'drifting') {
      // A slow drift, never in a hurry, never far from home waters.
      b.x = b.homeX + Math.sin(t * 0.11 + b.driftPhase) * 22;
      b.y = b.homeY + Math.sin(t * 0.23 + b.driftPhase * 2.0) * 5;

      // Is the beam resting on this boat while barely moving?
      const diff = Math.abs(lighthouse.angle - boatBearing(b));
      const still = Math.abs(lighthouse.turnSpeed) < CATCH.maxTurnSpeed;
      if (diff < CATCH.angleWindow && still) {
        b.settle += dt;
        b.caughtGlow = clamp(b.settle / CATCH.settleSeconds, 0, 1);
        if (b.settle >= CATCH.settleSeconds) {
          b.state = 'sailing';
          b.sail = 0;
          b.sailFromX = b.x;
          b.sailFromY = b.y;
        }
      } else {
        b.settle = Math.max(0, b.settle - dt * 2);
        b.caughtGlow = clamp(b.settle / CATCH.settleSeconds, 0, 1);
      }
    } else if (b.state === 'sailing') {
      b.sail += dt;
      const k = easeInOut(clamp(b.sail / CATCH.sailSeconds, 0, 1));
      b.x = lerp(b.sailFromX, b.mooring.x, k);
      b.y = lerp(b.sailFromY, b.mooring.y, k);
      if (b.sail >= CATCH.sailSeconds) {
        b.state = 'docked';
        b.x = b.mooring.x;
        b.y = b.mooring.y;
        onBoatDocked(b);
      }
    } else if (b.state === 'docked') {
      // Moored boats bob almost imperceptibly.
      b.y = b.mooring.y + Math.sin(t * 0.3 + b.driftPhase) * 1.5;
    }
  }
}

// The parent (main.js) replaces this with the real handler.
let onBoatDocked = function () {};

function drawBoats(ctx, t, light) {
  for (const b of boats) {
    const bob = Math.sin(t * 0.9 + b.driftPhase) * 2;
    const sailing = b.state === 'sailing';
    const heading = sailing
      ? Math.atan2(b.mooring.y - b.y, b.mooring.x - b.x)
      : 0;

    ctx.save();
    ctx.translate(b.x, b.y + bob);

    // The ring that grows while the beam rests on the boat.
    if (b.caughtGlow > 0.02 && b.state === 'drifting') {
      ctx.strokeStyle = `rgba(255,220,150,${(0.75 * b.caughtGlow).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 16 + 14 * (1 - b.caughtGlow), 0, LL.TAU);
      ctx.stroke();
    }

    // Hull: a small wooden boat, lantern at the bow.
    ctx.rotate(sailing ? clamp(heading * 0.3, -0.3, 0.3) : 0);
    ctx.fillStyle = dimmed(PALETTE.hull, light);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(0, 12, 20, 0);
    ctx.lineTo(14, -8);
    ctx.lineTo(-14, -8);
    ctx.closePath();
    ctx.fill();
    // The little sail, tinted so each boat is its own.
    ctx.fillStyle = dimmed(b.tint, light);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, -30);
    ctx.lineTo(13, -8);
    ctx.closePath();
    ctx.fill();
    // Its lantern, always lit — the boats carry their own small light.
    const lg = ctx.createRadialGradient(14, -10, 1, 14, -10, 16);
    lg.addColorStop(0, `rgba(255,214,140,${(0.85 * light + 0.1).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(14 - 16, -10 - 16, 32, 32);
    ctx.fillStyle = `rgba(255,222,150,${(0.9 * light + 0.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(14, -10, 3, 0, LL.TAU);
    ctx.fill();

    ctx.restore();
  }
}
