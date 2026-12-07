// ball.js — the ball: dribbling, through-passes, rising shots and its trail.
import { PITCH, insideGoalMouth } from './pitch.js';

export function createBall() {
  return {
    x: PITCH.cx, y: PITCH.cy, z: 0, vz: 0,
    vx: 0, vy: 0,
    owner: null,
    trail: [],
    shotPower: 0,
    charging: false,
  };
}

export function resetBall(state) {
  state.ball.x = PITCH.cx;
  state.ball.y = PITCH.cy;
  state.ball.z = 0;
  state.ball.vz = 0;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.owner = null;
  state.ball.trail = [];
  state.ball.charging = false;
  state.ball.shotPower = 0;
}

export function passTo(state, from, target) {
  const ball = state.ball;
  const lead = 26;
  const tx = target.x + target.vx * 0.1 + lead * (target.x - from.x >= 0 ? 1 : -1) * 0.2;
  const ty = target.y;
  const dx = tx - ball.x, dy = ty - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 520;
  ball.vx = (dx / d) * speed;
  ball.vy = (dy / d) * speed;
  ball.owner = null;
  ball.passTarget = target;
}

export function shootBall(state, from, gx, gy, power) {
  const ball = state.ball;
  const dx = gx - ball.x, dy = gy - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 430 + 480 * power;
  ball.vx = (dx / d) * speed;
  ball.vy = (dy / d) * speed;
  ball.vz = 260 + 320 * power; // the shot rises off the turf
  ball.owner = null;
  ball.passTarget = null;
  ball.shotPower = power;
}

export function updateBall(state, dt) {
  const ball = state.ball;
  if (ball.owner) {
    // Dribble: the ball rides just ahead of its carrier.
    ball.x = ball.owner.x + ball.owner.facing * 16;
    ball.y = ball.owner.y + 6;
    ball.z = 0;
    ball.trail.push({ x: ball.x, y: ball.y });
  } else {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    // Height arc: rise, then gravity pulls it back to the turf.
    ball.z += ball.vz * dt;
    ball.vz -= 900 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
    // Turf friction.
    const f = Math.max(0, 1 - 1.2 * dt);
    ball.vx *= f;
    ball.vy *= f;
    if (Math.hypot(ball.vx, ball.vy) < 12) { ball.vx = 0; ball.vy = 0; }
    ball.trail.push({ x: ball.x, y: ball.y });
  }
  if (ball.trail.length > 16) ball.trail.shift();

  // A slow loose ball is picked up by the nearest player.
  if (!ball.owner && Math.hypot(ball.vx, ball.vy) < 220) {
    let best = null, bd = 30;
    for (const key of ['amber', 'teal']) {
      for (const p of state.teams[key]) {
        const d = Math.hypot(p.x - ball.x, p.y - ball.y);
        if (d < bd) { bd = d; best = p; }
      }
    }
    if (best) {
      ball.owner = best;
      ball.vx = 0; ball.vy = 0;
      if (best.team === 'amber') state.controlled = state.teams.amber.indexOf(best);
    }
  }

  // Bounce off the touchlines and the goal-line outside the mouths.
  if (ball.y < PITCH.y + 8) { ball.y = PITCH.y + 8; ball.vy = Math.abs(ball.vy) * 0.6; }
  if (ball.y > PITCH.bottom - 8) { ball.y = PITCH.bottom - 8; ball.vy = -Math.abs(ball.vy) * 0.6; }
  if (ball.x < PITCH.x + 8 && !insideGoalMouth(ball, 'left')) {
    ball.x = PITCH.x + 8; ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x > PITCH.right - 8 && !insideGoalMouth(ball, 'right')) {
    ball.x = PITCH.right - 8; ball.vx = -Math.abs(ball.vx) * 0.6;
  }
}

export function drawBall(ctx, state) {
  const ball = state.ball;
  // Motion trail: fading white dots behind the ball.
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const a = (i / ball.trail.length) * 0.45;
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3 + i * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  const lift = ball.z * 0.12;
  const by = ball.y - lift;
  const r = 9 + ball.z * 0.008;
  // Shadow stays on the turf.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 10, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // White ball with black pentagon patches.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22222e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#22222e';
  ctx.beginPath();
  ctx.arc(ball.x, by, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.6;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * r * 0.72, by + Math.sin(a) * r * 0.72, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
