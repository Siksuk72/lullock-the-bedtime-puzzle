// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The session moves between four screens:
// title, play, breathe and done. Nothing here hurries: the dial turns slowly, the room
// dims over seconds, and the breathing cue closes the session at four, seven and eight.
//
// ?seed=N fixes the sky. ?shot=start|dim|breathe (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createDial, EVENT_ALL_SETTLED, EVENT_SETTLED } from './dial.js';
import { createDimming } from './dimming.js';
import { createBreathing } from './breathing.js';
import { createAmbience } from './ambience.js';
import { ACTION_BEGIN, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import {
  createRenderer,
  SCREEN_BREATHE,
  SCREEN_DONE,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const dial = createDial();
const dimming = createDimming();
const breathing = createBreathing();
const ambience = createAmbience();
const renderer = createRenderer(canvas, seed);

let screen = SCREEN_TITLE;
let time = 0;

const game = { dial, dimming, breathing };

/** Settle the picture the dial is resting on, through the dial's own slow ease. */
game.settleCurrent = function settleCurrent() {
  const current = dial.state.current;
  if (current < 0) return;
  dial.state.settling = current;
  dial.state.settleProgress = 0;
  dial.state.settleFrom = dial.state.angle;
  dial.state.settleTo = dial.state.angle;
  dial.state.velocity = 0;
  // Run the ease to its end at once: staging a scene skips the waiting, not the rules.
  while (dial.state.settling >= 0) dial.step(STEP);
};

/** A fresh quiet round: the dial, the dimming and the breathing cue all start over. */
function resetSession() {
  const fresh = createDial();
  dial.state.angle = fresh.state.angle;
  dial.state.velocity = fresh.state.velocity;
  dial.state.settled = fresh.state.settled;
  dial.state.settledAngle = fresh.state.settledAngle;
  dial.state.settling = fresh.state.settling;
  dial.state.settleProgress = fresh.state.settleProgress;
  dial.state.settledCount = fresh.state.settledCount;
  dial.state.current = fresh.state.current;
  dimming.state.level = 0;
  dimming.state.target = 0;
  dimming.state.quietTimer = 0;
  breathing.state.phase = 'inhale';
  breathing.state.phaseTime = 0;
  breathing.state.round = 1;
  breathing.state.done = false;
  screen = SCREEN_PLAY;
}

function runShot(name) {
  const scene = stageShot(name, game);
  screen = scene.screen;
  let painted = 0;
  function paint() {
    renderer.draw({
      dialState: dial.state,
      dimming,
      breathing,
      screen,
      time: 1.6,
      starAngle: (picture, s) => dial.starAngle(picture, s),
      gapToCurrent: () => dial.gapToCurrent(),
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      window.__shotInfo = {
        shot: name,
        screen,
        settled: dial.state.settledCount,
        dim: Number(dimming.state.level.toFixed(3)),
      };
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function begin() {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      announce('Lullock. Turn the dial until the stars meet their glimmers.');
    } else if (screen === SCREEN_DONE) {
      resetSession();
      announce('A fresh quiet round. Turn the dial, slowly.');
    }
    ambience.ensureStarted();
  }

  // The drag is tracked across frames: begin/end fire once, on the change, so the dial
  // keeps the hand's last speed and glides to rest when the hand lets go.
  let wasDragging = false;

  function step() {
    if (screen === SCREEN_TITLE || screen === SCREEN_DONE) return;
    if (screen === SCREEN_BREATHE) {
      if (breathing.step(STEP)) {
        screen = SCREEN_DONE;
        announce('Sleep well. Click to drift again.');
      }
      return;
    }
    const dragging = input.isDragging();
    if (dragging && !wasDragging) dial.beginDrag();
    if (!dragging && wasDragging) dial.endDrag();
    wasDragging = dragging;
    const drag = input.takeDrag();
    if (drag !== 0) dial.dragBy(drag);
    else if (!dragging) dial.nudge(STEP, input.direction());
    const events = dial.step(STEP);
    if (events & EVENT_SETTLED) {
      dimming.onSettled(dial.state.settledCount);
      ambience.setDim(dimming.state.target);
      ambience.chime();
      const settled = dial.state.settledCount;
      announce(
        settled === 1
          ? 'One star-picture resting. The room grows a little darker.'
          : settled === 2
            ? 'Two star-pictures resting. The room grows darker still.'
            : 'All three star-pictures resting. The room is nearly dark.',
      );
    }
    if (events & EVENT_ALL_SETTLED) {
      // The last picture is settled; the dimming decides when the breathing begins.
    }
    if (dimming.step(STEP)) {
      screen = SCREEN_BREATHE;
      announce('Breathe in… hold, softly… breathe out…');
    }
  }

  // The accumulator lives between frames: a leftover slice of a frame is kept for the
  // next one, so the world runs at the same speed on any display rate.
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    time += dt;
    const actions = input.takeActions();
    if (actions & ACTION_BEGIN) begin();
    if (actions & ACTION_MUTE) {
      const muted = ambience.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && screen === SCREEN_DONE) {
      resetSession();
      announce('A fresh quiet round. Turn the dial, slowly.');
    }
    accumulator += dt;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw({
      dialState: dial.state,
      dimming,
      breathing,
      screen,
      time,
      starAngle: (picture, s) => dial.starAngle(picture, s),
      gapToCurrent: () => dial.gapToCurrent(),
    });
  }

  // Leaving the tab rests the dial rather than letting a drag run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dial.endDrag();
  });

  announce('Lullock. A bedtime puzzle. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
