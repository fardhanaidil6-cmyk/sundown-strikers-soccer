// render.js — one frame: sky, pitch, crowd, players, ball, scoreboard, banners.
import { drawPitch } from './pitch.js';
import { drawPlayers } from './players.js';
import { drawBall } from './ball.js';
import { drawCrowd } from './crowd.js';
import { drawScoreboard, drawGoalBanner, drawFullTime, drawTitleCard } from './scoreboard.js';

export function drawFrame(ctx, state, t) {
  drawPitch(ctx);
  drawCrowd(ctx, state.crowd, t);
  drawPlayers(ctx, state, state.showStaminaBars);
  drawBall(ctx, state);
  drawScoreboard(ctx, state);
  drawGoalBanner(ctx, state, t);
  drawFullTime(ctx, state);
  drawTitleCard(ctx, state);
  drawControlsHint(ctx, state);
  drawShotMeter(ctx, state);
}

function drawControlsHint(ctx, state) {
  if (state.phase === 'fulltime' || state.phase === 'title') return;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('WASD / Arrows move · SPACE through-pass · hold X to shoot · SHIFT sprint · click a teammate to switch', 640, 700);
}

function drawShotMeter(ctx, state) {
  const ball = state.ball;
  if (!ball.charging) return;
  const me = state.teams.amber[state.controlled];
  const w = 96;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(me.x - w / 2 - 1, me.y - 40, w + 2, 10);
  ctx.fillStyle = ball.shotPower > 0.66 ? '#ff5c5c' : ball.shotPower > 0.33 ? '#ffcf5c' : '#7ee787';
  ctx.fillRect(me.x - w / 2, me.y - 39, w * ball.shotPower, 8);
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SHOT POWER', me.x, me.y - 48);
}
