// The puzzle itself: one slow-turning moon-dial. The player turns it; when a star-picture's
// stars meet their glimmers in the sky, and the dial is barely moving, the picture settles
// with a slow ease, the room dims a little, and the hum quiets. Nothing here scores, times
// or fails: the only events are a picture settling and the last one finishing the session.
import { DIAL, PICTURES } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_ALL_SETTLED = 2;

/** Shortest signed distance between two angles, in (-PI, PI]. */
export function angleDifference(from, to) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff <= -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function createDial() {
  const state = {
    angle: 0,
    velocity: 0,
    dragging: false,
    /** settled[i] is true once picture i rests in the sky; settledAngle[i] is where it rests. */
    settled: PICTURES.map(() => false),
    settledAngle: PICTURES.map(() => 0),
    settling: -1,
    settleProgress: 0,
    settleFrom: 0,
    settleTo: 0,
    settledCount: 0,
    /** The picture the player is working toward now (the first unsettled one). */
    current: 0,
  };

  function nextCurrent() {
    for (let index = 0; index < PICTURES.length; index += 1) {
      if (!state.settled[index]) {
        state.current = index;
        return;
      }
    }
    state.current = -1;
  }

  /** The player starts a drag: the dial follows the hand, with no fling on release. */
  function beginDrag() {
    state.dragging = true;
    state.velocity = 0;
  }

  /** Turn the dial by `delta` radians, from a drag (the hand sets the pace, capped slow). */
  function dragBy(delta) {
    if (state.settling >= 0) return;
    state.angle += delta;
    state.velocity = Math.max(-DIAL.maxSpeed, Math.min(DIAL.maxSpeed, delta * 60));
  }

  function endDrag() {
    // The hand lets go; the dial keeps the last of the hand's speed and glides to rest.
    state.dragging = false;
  }

  /** Nudge the dial with the arrow keys: slower than any drag, always unhurried. */
  function nudge(dt, direction) {
    if (state.settling >= 0 || direction === 0) return;
    state.angle += direction * DIAL.keySpeed * dt;
    state.velocity = direction * DIAL.keySpeed;
  }

  function startSettling(index) {
    state.settling = index;
    state.settleProgress = 0;
    state.settleFrom = state.angle;
    state.settleTo = state.angle + angleDifference(state.angle, PICTURES[index].home);
    state.velocity = 0;
  }

  function finishSettling() {
    const index = state.settling;
    state.angle = state.settleTo;
    state.settled[index] = true;
    state.settledAngle[index] = state.settleTo;
    state.settledCount += 1;
    state.settling = -1;
    nextCurrent();
  }

  /**
   * One fixed step. Returns EVENT_SETTLED when a picture rests, and EVENT_ALL_SETTLED
   * as well when it was the last one. While a picture is settling, the dial eases into
   * place on its own and the player's hand waits.
   */
  function step(dt) {
    let events = 0;
    if (state.settling >= 0) {
      state.settleProgress += dt / DIAL.settleSeconds;
      const t = Math.min(1, state.settleProgress);
      const eased = t * t * (3 - 2 * t);
      state.angle = state.settleFrom + (state.settleTo - state.settleFrom) * eased;
      if (t >= 1) {
        finishSettling();
        events |= EVENT_SETTLED;
        if (state.settledCount === PICTURES.length) events |= EVENT_ALL_SETTLED;
      }
      return events;
    }
    if (!state.dragging) {
      state.angle += state.velocity * dt;
      state.velocity *= Math.max(0, 1 - DIAL.damping * dt);
      if (Math.abs(state.velocity) < 0.005) state.velocity = 0;
    }
    const current = state.current;
    if (current >= 0) {
      const gap = Math.abs(angleDifference(state.angle, PICTURES[current].home));
      if (gap <= DIAL.settleTolerance && Math.abs(state.velocity) <= DIAL.settleMaxSpeed) {
        startSettling(current);
      }
    }
    return events;
  }

  /** How far, in radians, the dial is from the current picture's home (for the hint glow). */
  function gapToCurrent() {
    if (state.current < 0) return 0;
    return Math.abs(angleDifference(state.angle, PICTURES[state.current].home));
  }

  /** Where picture i's stars are drawn: on the dial while un-settled, in the sky once settled. */
  function starAngle(pictureIndex, star) {
    const base = state.settled[pictureIndex] ? state.settledAngle[pictureIndex] : state.angle;
    return base + PICTURES[pictureIndex].stars[star].angle;
  }

  return { state, step, beginDrag, dragBy, endDrag, nudge, gapToCurrent, starAngle };
}
