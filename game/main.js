// main.js — bootstrap: build the match, honour screenshot staging, run the loop.
import { createMatch, updateMatch, MATCH_SECONDS } from './match.js';
import { createInput } from './input.js';
import { drawFrame } from './render.js';
import { PITCH } from './pitch.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createMatch();
const input = createInput(canvas);

// Staging for screenshots: ?scene=cover|pass|goal|fulltime (the game honours them).
// Staged scenes freeze the physics so the shot stays exactly as composed.
const params = new URLSearchParams(location.search);
const scene = params.get('scene') || 'play';
applyScene(state, scene);

function applyScene(st, which) {
  st.phase = 'play';
  st.showStaminaBars = false;
  st.frozen = which !== 'play';
  if (which === 'cover') {
    // Full pitch, both goals, both teams, ball mid-pass with a trail.
    st.clock = 154; // 2:34
    st.score = { amber: 1, teal: 0 };
    st.ball.owner = null;
    st.ball.x = 700; st.ball.y = 360;
    st.ball.vx = 520; st.ball.vy = -60;
    st.ball.trail = [];
    for (let i = 0; i < 14; i++) {
      st.ball.trail.push({ x: 700 - i * 26, y: 360 + i * 3 });
    }
    st.teams.amber[3].x = 640; st.teams.amber[3].y = 380;
    st.teams.amber[4].x = 900; st.teams.amber[4].y = 300;
    st.teams.teal[2].x = 830; st.teams.teal[2].y = 400;
  } else if (which === 'pass') {
    // Through-pass shaping a move, stamina bars on show.
    st.clock = 107; // 1:47
    st.score = { amber: 1, teal: 1 };
    st.showStaminaBars = true;
    st.ball.owner = null;
    st.ball.x = 760; st.ball.y = 330;
    st.ball.vx = 520; st.ball.vy = 40;
    st.ball.trail = [];
    for (let i = 0; i < 14; i++) {
      st.ball.trail.push({ x: 760 - i * 26, y: 330 - i * 2 });
    }
    st.teams.amber[3].x = 690; st.teams.amber[3].y = 350;
    st.teams.amber[4].x = 980; st.teams.amber[4].y = 300;
    st.teams.amber[4].stamina.value = 42;
    st.teams.amber[2].stamina.value = 63;
    st.teams.teal[1].x = 880; st.teams.teal[1].y = 380;
  } else if (which === 'goal') {
    // Shot rising into the goal, crowd erupting, GOAL! banner up.
    st.clock = 61; // 1:01
    st.score = { amber: 2, teal: 0 };
    st.phase = 'goal';
    st.goalTimer = 2.0;
    st.goalText = 'Amber strike under the sunset!';
    st.ball.owner = null;
    st.ball.x = PITCH.right + 4; st.ball.y = 345;
    st.ball.z = 90; st.ball.vz = 120;
    st.ball.trail = [];
    for (let i = 0; i < 14; i++) {
      st.ball.trail.push({ x: PITCH.right - 60 - i * 30, y: 345 + i * 4 });
    }
    st.teams.amber[3].x = 950; st.teams.amber[3].y = 380;
    st.teams.amber[4].x = 1080; st.teams.amber[4].y = 300;
    st.teams.teal[0].x = PITCH.x + 90; st.teams.teal[0].y = 330;
    st.crowd.excitement = 1;
    for (const f of st.crowd.fans) f.excited = 0.8;
    for (let i = 0; i < 70; i++) {
      st.crowd.confetti.push({
        x: 500 + Math.random() * 500, y: 140 + Math.random() * 160,
        vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 120,
        color: ['#ffd23e', '#ff5c5c', '#7ee787', '#5c8dff'][i % 4],
        size: 5, rot: Math.random(), vr: 2,
      });
    }
  } else if (which === 'fulltime') {
    // The whistle has gone: final score on screen.
    st.clock = 0;
    st.score = { amber: 2, teal: 1 };
    st.phase = 'fulltime';
    st.ball.owner = null;
    st.ball.x = 900; st.ball.y = 500;
  } else {
    // Normal play: title card first, kick off on any key or click.
    st.phase = 'title';
    st.clock = MATCH_SECONDS;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) updateMatch(state, input, dt);
  else state.t += dt;
  drawFrame(ctx, state, state.t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
