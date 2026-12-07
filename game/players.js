// players.js — the two 5v5 squads: amber (you, attacking right) vs teal.
import { PITCH } from './pitch.js';
import { createStamina, drainStamina, regenStamina, canSprint, drawStaminaBar } from './stamina.js';

export const TEAMS = {
  amber: { name: 'AMB', kit: '#ffb020', trim: '#7a4a00', attack: 1 },
  teal: { name: 'TEA', kit: '#17b8a6', trim: '#063f39', attack: -1 },
};

// Formation spots, as fractions of the pitch (x from own goal, y from top).
const FORMATION = [
  { role: 'GK', x: 0.05, y: 0.50 },
  { role: 'DEF', x: 0.26, y: 0.24 },
  { role: 'DEF', x: 0.26, y: 0.76 },
  { role: 'FWD', x: 0.55, y: 0.32 },
  { role: 'FWD', x: 0.55, y: 0.68 },
];

export function createTeams() {
  const teams = {};
  for (const key of ['amber', 'teal']) {
    const dir = TEAMS[key].attack;
    teams[key] = FORMATION.map((spot, i) => {
      const fx = dir === 1 ? spot.x : 1 - spot.x;
      return {
        team: key,
        num: i + 1,
        role: spot.role,
        x: PITCH.x + fx * PITCH.w,
        y: PITCH.y + spot.y * PITCH.h,
        homeX: PITCH.x + fx * PITCH.w,
        homeY: PITCH.y + spot.y * PITCH.h,
        vx: 0, vy: 0,
        speed: spot.role === 'FWD' ? 242 : spot.role === 'DEF' ? 215 : 185,
        stamina: createStamina(),
        facing: dir,
        kickCooldown: 0,
      };
    });
  }
  return teams;
}

export function controlledPlayer(state) {
  return state.teams.amber[state.controlled];
}

export function switchControl(state, index) {
  state.controlled = index;
}

function clampToPitch(p) {
  p.x = Math.max(PITCH.x + 12, Math.min(PITCH.right - 12, p.x));
  p.y = Math.max(PITCH.y + 12, Math.min(PITCH.bottom - 12, p.y));
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) return;
  const s = Math.min(speed, (d / dt) * 0.9);
  p.x += (dx / d) * s * dt;
  p.y += (dy / d) * s * dt;
  p.facing = dx >= 0 ? 1 : -1;
}

export function updatePlayers(state, input, dt) {
  const ball = state.ball;
  const me = controlledPlayer(state);

  // --- The player you control: arrows / WASD, SHIFT sprints (drains stamina).
  let mx = 0, my = 0;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;
  if (input.up) my -= 1;
  if (input.down) my += 1;
  const moving = mx !== 0 || my !== 0;
  const wantSprint = input.sprint && moving && canSprint(me.stamina);
  const speed = me.speed * (wantSprint ? 1.45 : 1);
  if (moving) {
    const len = Math.hypot(mx, my);
    me.x += (mx / len) * speed * dt;
    me.y += (my / len) * speed * dt;
    me.facing = mx !== 0 ? Math.sign(mx) : me.facing;
  }
  if (wantSprint) drainStamina(me.stamina, dt);
  else regenStamina(me.stamina, dt, !moving);
  clampToPitch(me);
  if (me.kickCooldown > 0) me.kickCooldown -= dt;

  // --- Teammates drift to formation spots that lean toward the ball.
  for (let i = 0; i < 5; i++) {
    if (i === state.controlled) continue;
    const p = state.teams.amber[i];
    const lean = 0.35;
    const tx = p.homeX + (ball.x - p.homeX) * lean * 0.5;
    const ty = p.homeY + (ball.y - p.homeY) * lean * 0.5;
    moveToward(p, tx, ty, p.speed * 0.62, dt);
    regenStamina(p.stamina, dt, true);
    clampToPitch(p);
    if (p.kickCooldown > 0) p.kickCooldown -= dt;
  }

  // --- Teal AI: nearest player presses the ball, the rest hold a shifted shape.
  const teal = state.teams.teal;
  let nearest = teal[0], nd = Infinity;
  for (const p of teal) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < nd) { nd = d; nearest = p; }
  }
  for (const p of teal) {
    if (ball.owner === p) {
      // The teal carrier dribbles at your goal instead of standing still.
      moveToward(p, PITCH.x + 60, PITCH.cy + (p.y - PITCH.cy) * 0.3, p.speed * 0.92, dt);
    } else if (p === nearest) {
      const target = ball.owner && ball.owner.team === 'amber'
        ? ball.owner : ball;
      moveToward(p, target.x, target.y, p.speed * (ball.owner ? 0.9 : 0.9), dt);
      // Tackle: steal a loose or dribbled ball on contact.
      if (ball.owner && ball.owner.team === 'amber' &&
        Math.hypot(p.x - ball.owner.x, p.y - ball.owner.y) < 28 && p.kickCooldown <= 0) {
        ball.owner = p;
        ball.x = p.x; ball.y = p.y;
        p.kickCooldown = 0.8;
      }
    } else {
      const lean = 0.4;
      const tx = p.homeX + (ball.x - p.homeX) * lean * 0.5;
      const ty = p.homeY + (ball.y - p.homeY) * lean * 0.5;
      moveToward(p, tx, ty, p.speed * 0.6, dt);
    }
    regenStamina(p.stamina, dt, true);
    clampToPitch(p);
    if (p.kickCooldown > 0) p.kickCooldown -= dt;
  }

  // --- Teal shoots when it carries the ball close to your goal.
  const carrier = ball.owner;
  if (carrier && carrier.team === 'teal' && carrier.x < PITCH.x + 260 && carrier.kickCooldown <= 0) {
    const gy = PITCH.cy + (Math.random() - 0.5) * 90;
    state.shootBall(carrier, PITCH.x, gy, 0.75);
    carrier.kickCooldown = 1.2;
  }
}

export function drawPlayers(ctx, state, showBars) {
  for (const key of ['teal', 'amber']) {
    for (let i = 0; i < state.teams[key].length; i++) {
      const p = state.teams[key][i];
      const team = TEAMS[key];
      const isControlled = key === 'amber' && i === state.controlled;
      // Shadow.
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Kit: circle body with trim ring and number.
      ctx.fillStyle = team.kit;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = team.trim;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#101018';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y + 0.5);
      // Controlled-player ring.
      if (isControlled) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Stamina bar when drained or when the shot stages it.
      if (showBars || p.stamina.value < 99) {
        drawStaminaBar(ctx, p.x, p.y - 24, p.stamina);
      }
    }
  }
}
