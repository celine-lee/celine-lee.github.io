// The snake bursting apart: every cell flies away from the middle and falls.

import { LOOK } from './settings.js';
import { drawCell } from './draw.js';

const jitter = size => (Math.random() - 0.5) * size;

export class Explosion {
  startedAt = performance.now();

  constructor(city, body) {
    const cells = body.map(cell => {
      const { x, y } = city.cellOnScreen(cell.edge, cell.pixel);
      return { cell, x, y };
    });
    const middle = axis => cells.reduce((sum, c) => sum + c[axis], 0) / cells.length;
    const mx = middle('x'), my = middle('y');
    this.pieces = cells.map(({ cell, x, y }) => {
      const away = Math.hypot(x - mx, y - my) || 1, speed = 2.4 + Math.random() * 4.8, wobble = jitter(3.2);
      return {
        cell, x, y, vx: ((x - mx) / away) * speed + wobble, vy: ((y - my) / away) * speed + wobble,
        angle: jitter(0.6), spin: jitter(0.22),
      };
    });
  }

  get finished() {
    return performance.now() - this.startedAt >= LOOK.explosion;
  }

  advance() {
    for (const p of this.pieces) {
      p.vx *= 0.985;
      p.vy = (p.vy + 0.35) * 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;
    }
  }

  draw(ctx, now) {
    const time = now - this.startedAt, fadeFrom = LOOK.explosion * 0.45;
    const fade = Math.min(1, 1 - (time - fadeFrom) / (LOOK.explosion - fadeFrom)) * (0.92 - time * 0.00008);
    this.pieces.forEach((p, i) => {
      ctx.save();
      ctx.globalAlpha = p.cell.shop ? Math.max(0, fade) : 1; // shops fade, plain cells don't
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      drawCell(ctx, p.cell, 0, 0, i === 0);
      ctx.restore();
    });
  }
}
