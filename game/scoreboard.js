// scoreboard.js — the scoreboard, match clock and banners.
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function drawScoreboard(ctx, state) {
  const w = 440, h = 68, x = 640 - w / 2, y = 12;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffb020';
  ctx.fillText('AMB', x + 52, y + h / 2 - 4);
  ctx.fillStyle = '#17b8a6';
  ctx.fillText('TEA', x + w - 52, y + h / 2 - 4);

  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${state.score.amber}  –  ${state.score.teal}`, 640, y + h / 2 - 3);

  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = state.clock <= 30 ? '#ff5c5c' : '#ffd678';
  ctx.fillText(formatClock(state.clock), 640, y + h - 9);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText('SUNDOWN STRIKERS · 3:00', 640, y + 11);
}

export function drawGoalBanner(ctx, state, t) {
  if (state.phase !== 'goal') return;
  const pulse = 1 + Math.sin(t * 6) * 0.04;
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(pulse, pulse);
  ctx.font = 'bold 96px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.strokeText('GOAL!', 0, 0);
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('GOAL!', 0, 0);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(state.goalText || '', 0, 62);
  ctx.restore();
}

export function drawFullTime(ctx, state) {
  if (state.phase !== 'fulltime') return;
  ctx.fillStyle = 'rgba(8, 6, 20, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillStyle = '#ffd678';
  ctx.fillText('FULL TIME', 640, 300);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`AMB ${state.score.amber}  –  ${state.score.teal} TEA`, 640, 372);
  const winner = state.score.amber > state.score.teal
    ? 'Amber take the dusk derby!'
    : state.score.teal > state.score.amber
      ? 'Teal steal it at sundown!'
      : 'Honours even under the sunset.';
  ctx.font = '22px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(winner, 640, 424);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('Press R to play again', 640, 470);
}

export function drawTitleCard(ctx, state) {
  if (state.phase !== 'title') return;
  ctx.fillStyle = 'rgba(8, 6, 20, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillStyle = '#ffd678';
  ctx.fillText('SUNDOWN STRIKERS', 640, 280);
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('5v5 street soccer at dusk — shape the move, then finish it.', 640, 340);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('WASD / Arrows move · SPACE through-pass · hold X to shoot · SHIFT sprint · click a teammate to switch', 640, 392);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#7ee787';
  ctx.fillText('Press ENTER or click to kick off', 640, 448);
}
