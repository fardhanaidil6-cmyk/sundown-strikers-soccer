// pitch.js — the dusk pitch: geometry, stripes, markings and both goals.
export const PITCH = {
  x: 70, y: 110, w: 1140, h: 470,
  goalDepth: 30, goalMouth: 150,
  get cx() { return this.x + this.w / 2; },
  get cy() { return this.y + this.h / 2; },
  get right() { return this.x + this.w; },
  get bottom() { return this.y + this.h; },
};

export function goalMouth(side) {
  const cy = PITCH.cy;
  const half = PITCH.goalMouth / 2;
  if (side === 'left') return { x: PITCH.x - PITCH.goalDepth, y: cy - half, w: PITCH.goalDepth, h: PITCH.goalMouth };
  return { x: PITCH.right, y: cy - half, w: PITCH.goalDepth, h: PITCH.goalMouth };
}

export function insideGoalMouth(ball, side) {
  const g = goalMouth(side);
  return ball.y > g.y + 4 && ball.y < g.y + g.h - 4;
}

export function drawPitch(ctx) {
  const p = PITCH;
  // Dusk sky wash behind the pitch.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#3b1d5e');
  sky.addColorStop(0.45, '#7a2d5e');
  sky.addColorStop(1, '#2c1a4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // Glowing dusk sun behind the far (right) goal.
  const sun = ctx.createRadialGradient(1150, 140, 8, 1150, 140, 200);
  sun.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 140, 66, 0.55)');
  sun.addColorStop(1, 'rgba(255, 120, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(920, 0, 360, 360);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.arc(1150, 140, 46, 0, Math.PI * 2);
  ctx.fill();

  // Mowed stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3f9e4d' : '#35873f';
    ctx.fillRect(p.x + (i * p.w) / 10, p.y, p.w / 10, p.h);
  }

  // Outer line, halfway line and centre circle.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.beginPath();
  ctx.moveTo(p.cx, p.y);
  ctx.lineTo(p.cx, p.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.cx, p.cy, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(p.cx, p.cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes and six-yard boxes, both ends.
  for (const side of ['left', 'right']) {
    const bx = side === 'left' ? p.x : p.right - 190;
    ctx.strokeRect(bx, p.cy - 110, 190, 220);
    const sx = side === 'left' ? p.x : p.right - 80;
    ctx.strokeRect(sx, p.cy - 62, 80, 124);
    // Penalty spot.
    ctx.beginPath();
    ctx.arc(side === 'left' ? p.x + 130 : p.right - 130, p.cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Corner arcs.
  for (const [cx, cy, a0] of [
    [p.x, p.y, 0], [p.right, p.y, Math.PI / 2],
    [p.x, p.bottom, -Math.PI / 2], [p.right, p.bottom, Math.PI],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }

  drawGoal(ctx, 'left');
  drawGoal(ctx, 'right');
}

function drawGoal(ctx, side) {
  const g = goalMouth(side);
  ctx.fillStyle = '#f4f1e8';
  ctx.fillRect(g.x, g.y, g.w, g.h);
  // Net mesh.
  ctx.strokeStyle = 'rgba(60,60,80,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y + (i * g.h) / 6);
    ctx.lineTo(g.x + g.w, g.y + (i * g.h) / 6);
    ctx.stroke();
  }
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(g.x + (i * g.w) / 3, g.y);
    ctx.lineTo(g.x + (i * g.w) / 3, g.y + g.h);
    ctx.stroke();
  }
  // Posts.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(g.x - 3, g.y - 4, 6, 8);
  ctx.fillRect(g.x - 3, g.y + g.h - 4, 6, 8);
  if (side === 'right') {
    ctx.fillRect(g.x + g.w - 3, g.y - 4, 6, 8);
    ctx.fillRect(g.x + g.w - 3, g.y + g.h - 4, 6, 8);
  }
}
