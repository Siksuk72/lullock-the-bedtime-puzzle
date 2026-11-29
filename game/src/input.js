// input.js — turn the lamp, slowly, with a drag or the arrow keys.
// The lamp's speed is capped in main.js; here we only read intent.

const input = {
  dragging: false,
  targetAngle: 0.55, // where the player is asking the lamp to point
  leftHeld: false,
  rightHeld: false,
  started: false, // true after the first touch or key (starts sound, leaves title)
};

function inputInit(canvas) {
  const toAngle = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * LL.W;
    const y = ((clientY - rect.top) / rect.height) * LL.H;
    // Aim from the lamp toward the pointer, clamped to the lamp's sweep.
    const a = Math.atan2(y - LAMP.y, x - LAMP.x);
    return clamp(a, LAMP.minAngle, LAMP.maxAngle);
  };

  canvas.addEventListener('pointerdown', (e) => {
    input.started = true;
    lullabyStart();
    input.dragging = true;
    input.targetAngle = toAngle(e.clientX);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!input.dragging) return;
    input.targetAngle = toAngle(e.clientX);
  });
  const endDrag = () => { input.dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      input.started = true;
      lullabyStart();
      if (e.key === 'ArrowLeft') input.leftHeld = true;
      if (e.key === 'ArrowRight') input.rightHeld = true;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      input.started = true;
      lullabyStart();
    }
    if (e.key === 'r' || e.key === 'R') {
      // A quiet restart, for anyone who wants another night.
      location.reload();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') input.leftHeld = false;
    if (e.key === 'ArrowRight') input.rightHeld = false;
  });
}
