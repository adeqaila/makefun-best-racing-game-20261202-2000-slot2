// The camera that follows the dust: a little shake and a drift of
// sand particles, both scaled by how much dust is in the air. At 30%
// dust the frame is almost still; at 78% it shudders and the sand
// streaks past. The shake is seeded, so the same moment always shakes
// the same way — a screenshot is deterministic.
import { mulberry32 } from '../random.js';

export function createCamera(seed = 33) {
  const rand = mulberry32(seed);
  const particles = [];
  for (let i = 0; i < 90; i += 1) {
    particles.push({
      x: rand(), y: rand(), size: 0.6 + rand() * 2.2,
      speed: 0.35 + rand() * 0.9, alpha: 0.12 + rand() * 0.3,
    });
  }
  return {
    // Pixel offset for this frame, from the dust percentage.
    shake(dustPct, frame) {
      const amp = (dustPct / 100) * 3.2;
      const t = frame * 0.9;
      return {
        x: Math.sin(t * 1.7) * amp + Math.sin(t * 3.1) * amp * 0.4,
        y: Math.cos(t * 2.3) * amp * 0.7,
      };
    },
    // Sand streaks drifting across the frame.
    drawDust(ctx, width, height, dustPct, frame) {
      const count = Math.floor(particles.length * (dustPct / 100));
      ctx.save();
      for (let i = 0; i < count; i += 1) {
        const p = particles[i];
        const x = ((p.x + frame * 0.0016 * p.speed) % 1) * width;
        const y = ((p.y + frame * 0.0004 * p.speed) % 1) * height;
        ctx.globalAlpha = p.alpha * (0.4 + (dustPct / 100) * 0.6);
        ctx.fillStyle = '#d9a066';
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}
