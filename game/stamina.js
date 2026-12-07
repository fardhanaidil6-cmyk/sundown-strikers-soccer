// stamina.js — one stamina pool per player: sprint drains it, rest restores it.
export function createStamina() {
  return { value: 100, sprinting: false, exhausted: false };
}

export function drainStamina(st, dt) {
  st.value = Math.max(0, st.value - 28 * dt);
  st.sprinting = true;
  if (st.value <= 0) st.exhausted = true;
}

export function regenStamina(st, dt, resting) {
  st.sprinting = false;
  st.value = Math.min(100, st.value + (resting ? 20 : 11) * dt);
  if (st.value > 25) st.exhausted = false;
}

export function canSprint(st) {
  return !st.exhausted && st.value > 12;
}

export function drawStaminaBar(ctx, x, y, st) {
  const w = 34;
  const frac = st.value / 100;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
  ctx.fillStyle = frac > 0.5 ? '#7ee787' : frac > 0.25 ? '#ffcf5c' : '#ff5c5c';
  ctx.fillRect(x - w / 2, y, w * frac, 4);
}
