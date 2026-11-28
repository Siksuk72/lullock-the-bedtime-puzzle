// Pointer and keyboard input, and nothing else. Dragging turns the dial by the angle of
// the hand around its centre; the arrow keys turn it slowly; Space or a click begins;
// M mutes; R begins a fresh quiet round once the breathing cue has ended.
import { FIELD } from './config.js';

export const ACTION_BEGIN = 1;
export const ACTION_MUTE = 2;
export const ACTION_RESTART = 4;

export function createInput(canvas) {
  let actions = 0;
  let keyDirection = 0;
  let dragging = false;
  let lastAngle = 0;
  let dragDelta = 0;
  const keys = new Set();

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX - FIELD.centerX;
    const y = (event.clientY - rect.top) * scaleY - FIELD.centerY;
    return Math.atan2(y, x);
  }

  function onPointerDown(event) {
    canvas.setPointerCapture(event.pointerId);
    dragging = true;
    lastAngle = pointerAngle(event);
    dragDelta = 0;
    actions |= ACTION_BEGIN;
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // One frame's turn is capped, so a wild flick can never spin the dial fast.
    dragDelta += Math.max(-0.06, Math.min(0.06, delta));
    lastAngle = angle;
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_BEGIN;
    else if (event.code === 'KeyM') actions |= ACTION_MUTE;
    else if (event.code === 'KeyR') actions |= ACTION_RESTART;
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
    updateDirection();
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    updateDirection();
  }

  function updateDirection() {
    const left = keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0;
    const right = keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0;
    keyDirection = left + right;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  /** The drag's turn since the last frame, in radians; the dial consumes it once. */
  function takeDrag() {
    const taken = dragDelta;
    dragDelta = 0;
    return taken;
  }

  function isDragging() {
    return dragging;
  }

  function direction() {
    return keyDirection;
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return { takeActions, takeDrag, isDragging, direction };
}
