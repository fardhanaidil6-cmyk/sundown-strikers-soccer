// match.js — the match itself: kickoff, clock, goals, full time, restarts.
import { createTeams, controlledPlayer, switchControl, updatePlayers } from './players.js';
import { createBall, resetBall, updateBall, passTo, shootBall } from './ball.js';
import { createCrowd, eruptCrowd, updateCrowd } from './crowd.js';
import { PITCH, insideGoalMouth } from './pitch.js';
import { consumeClicks, consumePass, consumeShootRelease } from './input.js';

export const MATCH_SECONDS = 180;

export function createMatch() {
  const state = {
    teams: createTeams(),
    ball: createBall(),
    crowd: createCrowd(),
    score: { amber: 0, teal: 0 },
    clock: MATCH_SECONDS,
    phase: 'title', // title -> play -> goal -> play ... -> fulltime
    goalTimer: 0,
    goalText: '',
    controlled: 3,
    showStaminaBars: false,
    t: 0,
    shootBall: (from, gx, gy, power) => shootBall(state, from, gx, gy, power),
  };
  state.ball.owner = state.teams.amber[3];
  gracePeriod(state);
  return state;
}

// A second of grace after every kickoff so the carrier can actually play.
function gracePeriod(state) {
  for (const p of state.teams.teal) p.kickCooldown = 1.2;
}

export function kickoff(state) {
  state.teams = createTeams();
  resetBall(state);
  state.ball.owner = state.teams.amber[3];
  state.controlled = 3;
  state.clock = MATCH_SECONDS;
  state.phase = 'play';
  state.goalTimer = 0;
  state.goalText = '';
  gracePeriod(state);
}

function restartAfterGoal(state) {
  const keep = { ...state.score };
  const phase = state.phase;
  state.teams = createTeams();
  resetBall(state);
  state.score = keep;
  state.phase = 'play';
  // The team that conceded kicks off.
  const conceding = state.lastScorer === 'amber' ? 'teal' : 'amber';
  const kicker = 3;
  state.ball.owner = state.teams[conceding][kicker];
  if (conceding === 'amber') state.controlled = kicker;
  state.goalTimer = 0;
  gracePeriod(state);
}

export function updateMatch(state, input, dt) {
  state.t += dt;

  if (state.phase === 'title') {
    if (input.anyKey || consumeClicks(input).length > 0) {
      state.phase = 'play';
      input.anyKey = false;
    }
    updateCrowd(state.crowd, dt, state.t);
    return;
  }

  if (state.phase === 'fulltime') {
    updateCrowd(state.crowd, dt, state.t);
    if (input.anyKey) kickoff(state);
    return;
  }

  // --- Clock: 3:00 down to 0:00, then the whistle.
  if (state.phase === 'play') {
    state.clock -= dt;
    if (state.clock <= 0) {
      state.clock = 0;
      state.phase = 'fulltime';
      state.ball.owner = null;
      return;
    }
  }

  // --- Goal celebration pause, then kickoff.
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    updateBall(state, dt);
    updateCrowd(state.crowd, dt, state.t);
    if (state.goalTimer <= 0) restartAfterGoal(state);
    return;
  }

  // --- Mouse: click a teammate to switch to them (or pass to them).
  for (const click of consumeClicks(input)) {
    let best = null, bd = 46;
    for (let i = 0; i < 5; i++) {
      const p = state.teams.amber[i];
      const d = Math.hypot(p.x - click.x, p.y - click.y);
      if (d < bd) { bd = d; best = i; }
    }
    if (best !== null && best !== state.controlled) {
      const me = controlledPlayer(state);
      if (state.ball.owner === me) passTo(state, me, state.teams.amber[best]);
      switchControl(state, best);
    }
  }

  // --- SPACE: through-pass to the teammate furthest upfield.
  if (consumePass(input)) {
    const me = controlledPlayer(state);
    if (state.ball.owner === me) {
      let target = null, bestScore = -Infinity;
      for (const p of state.teams.amber) {
        if (p === me) continue;
        const ahead = (p.x - me.x) * me.facing;
        const score = ahead * 2 - Math.hypot(p.x - me.x, p.y - me.y) * 0.4;
        if (score > bestScore) { bestScore = score; target = p; }
      }
      if (target) passTo(state, me, target);
    }
  }

  // --- X: hold to charge the shot, release to shoot at the far goal.
  const me = controlledPlayer(state);
  if (input.shootHeld && state.ball.owner === me) {
    state.ball.charging = true;
    state.ball.shotPower = Math.min(1, state.ball.shotPower + dt * 1.6);
  }
  if (consumeShootRelease(input)) {
    if (state.ball.charging && state.ball.owner === me) {
      const gy = PITCH.cy + (Math.random() - 0.5) * 110;
      shootBall(state, me, PITCH.right, gy, state.ball.shotPower);
    }
    state.ball.charging = false;
    state.ball.shotPower = 0;
  }

  updatePlayers(state, input, dt);
  updateBall(state, dt);
  updateCrowd(state.crowd, dt, state.t);

  // --- Did the ball cross a goal line inside the mouth?
  if (!state.ball.owner) {
    if (state.ball.x > PITCH.right + 6 && insideGoalMouth(state.ball, 'right')) {
      onGoal(state, 'amber');
    } else if (state.ball.x < PITCH.x - 6 && insideGoalMouth(state.ball, 'left')) {
      onGoal(state, 'teal');
    }
  }
}

function onGoal(state, scorer) {
  state.score[scorer] += 1;
  state.lastScorer = scorer;
  state.phase = 'goal';
  state.goalTimer = 2.4;
  state.goalText = scorer === 'amber'
    ? 'Amber strike under the sunset!'
    : 'Teal silence the crowd!';
  eruptCrowd(state.crowd);
  state.ball.vx = 0;
  state.ball.vy = 0;
}
