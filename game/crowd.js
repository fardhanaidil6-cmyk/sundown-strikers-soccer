// crowd.js — the touchline crowd: rows of fans that bob, wave and erupt.
import { PITCH } from './pitch.js';

const SHIRTS = ['#ff5c5c', '#ffd23e', '#5c8dff', '#7ee787', '#ff9de2', '#ffffff', '#ff8c42', '#b388ff'];

export function createCrowd() {
  const fans = [];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 100; i++) {
      fans.push({
        x: 60 + i * 12 + (row % 2) * 6,
        y: row === 0 ? 44 + (i % 3) * 16 : 616 + (i % 3) * 16,
        shirt: SHIRTS[(i * 7 + row * 3) % SHIRTS.length],
        phase: Math.random() * Math.PI * 2,
        excited: 0,
      });
    }
  }
  return { fans, confetti: [], excitement: 0 };
}

export function eruptCrowd(crowd) {
  crowd.excitement = 1;
  for (const f of crowd.fans) f.excited = 0.6 + Math.random() * 0.4;
  // Confetti burst over the pitch.
  for (let i = 0; i < 150; i++) {
    crowd.confetti.push({
      x: 320 + Math.random() * 640,
      y: 120 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 160,
      vy: 60 + Math.random() * 160,
      color: SHIRTS[i % SHIRTS.length],
      size: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 8,
    });
  }
}

export function updateCrowd(crowd, dt, t) {
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.35);
  for (const f of crowd.fans) {
    f.excited = Math.max(0, f.excited - dt * 0.3);
  }
  for (const c of crowd.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 120 * dt;
    c.rot += c.vr * dt;
  }
  crowd.confetti = crowd.confetti.filter((c) => c.y < 700);
}

export function drawCrowd(ctx, crowd, t) {
  // Stands: dark bands above and below the pitch.
  ctx.fillStyle = '#241640';
  ctx.fillRect(0, 18, 1280, 78);
  ctx.fillRect(0, 600, 1280, 78);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 94, 1280, 3);
  ctx.fillRect(0, 600, 1280, 3);

  for (const f of crowd.fans) {
    const bounce = f.excited > 0
      ? Math.abs(Math.sin(t * 9 + f.phase)) * 10 * f.excited
      : Math.sin(t * 2 + f.phase) * 1.5;
    ctx.fillStyle = f.shirt;
    ctx.beginPath();
    ctx.arc(f.x, f.y - bounce, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Arms up when excited.
    if (f.excited > 0.25) {
      ctx.strokeStyle = f.shirt;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x - 4, f.y - bounce - 2);
      ctx.lineTo(f.x - 8, f.y - bounce - 12);
      ctx.moveTo(f.x + 4, f.y - bounce - 2);
      ctx.lineTo(f.x + 8, f.y - bounce - 12);
      ctx.stroke();
    }
  }

  for (const c of crowd.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  }
}
