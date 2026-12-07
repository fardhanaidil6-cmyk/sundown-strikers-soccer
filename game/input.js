// input.js — keyboard and mouse: move, pass, shoot, sprint, switch.
export function createInput(canvas) {
  const input = {
    up: false, down: false, left: false, right: false,
    sprint: false,
    passPressed: false,
    shootHeld: false,
    shootReleased: false,
    clicks: [],
    anyKey: false,
  };
  const keys = {};
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
  };
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyX'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = true;
    input.anyKey = true;
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = true;
    if (e.code === 'Space') input.passPressed = true;
    if (e.code === 'KeyX') input.shootHeld = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
    if (e.code === 'KeyX' && input.shootHeld) {
      input.shootHeld = false;
      input.shootReleased = true;
    }
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    input.clicks.push({ x, y });
    input.anyKey = true;
  });
  return input;
}

export function consumeClicks(input) {
  const clicks = input.clicks;
  input.clicks = [];
  return clicks;
}

export function consumePass(input) {
  const p = input.passPressed;
  input.passPressed = false;
  return p;
}

export function consumeShootRelease(input) {
  const r = input.shootReleased;
  input.shootReleased = false;
  return r;
}
