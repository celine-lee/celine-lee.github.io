// Everything painted on the canvas that sits over the street map.

import { LOOK, PINK } from './settings.js';

const R = LOOK.radius;
const onCanvas = ({ x, y }, { width, height }) => x >= -24 && y >= -24 && x <= width + 24 && y <= height + 24;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}
function symbol(ctx, shop, x, y, size) {
  if (shop.image) return ctx.drawImage(shop.image, x - size / 2, y - size / 2, size, size);
  ctx.fillStyle = shop.category === PINK ? LOOK.pink : LOOK.ink;
  ctx.fillText(shop.emoji, x, y);
}
function font(ctx, size) {
  ctx.font = `${size}px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
}

// one cell of the snake: a plain dot, or the shop it grew from in a ring
export function drawCell(ctx, { shop }, x, y, isHead) {
  if (!shop) {
    circle(ctx, x, y, R);
    ctx.fillStyle = LOOK.snake;
    ctx.strokeStyle = LOOK.outline;
    ctx.lineWidth = isHead ? 4.8 : 1.8;
    ctx.fill();
    ctx.stroke();
    return;
  }
  const pink = shop.category === PINK, size = R * 2.35;
  font(ctx, size);
  symbol(ctx, shop, x, y, size);
  circle(ctx, x, y, size / 2 + (pink ? 1.5 : 1));
  ctx.strokeStyle = pink ? LOOK.pink : LOOK.snake;
  ctx.lineWidth = pink ? 2.4 : 1.8;
  ctx.stroke();
}

function drawShop(ctx, shop, { x, y }, now) {
  if (shop.category === PINK) { // a slow pulse
    const pulse = 0.5 + 0.5 * Math.sin(((now % 1500) / 1500) * Math.PI * 2);
    circle(ctx, x, y, R * (1.55 + 1.2 * pulse));
    ctx.fillStyle = `rgba(255, 79, 168, ${0.12 + 0.28 * pulse})`;
    ctx.fill();
  }
  font(ctx, R * 2);
  symbol(ctx, shop, x, y, R * 2.1);
}

export function draw(ctx, city, snake, explosion) {
  const { canvas } = ctx, now = performance.now(), { x: width, y: height } = city.map.getSize();
  Object.assign(canvas, { width, height }); // also wipes it

  ctx.fillStyle = LOOK.park;
  for (const corners of city.parks) {
    ctx.beginPath();
    for (const corner of corners) {
      const { x, y } = city.onScreen(corner);
      ctx.lineTo(x, y);
    }
    ctx.fill();
  }
  for (const edge of city.edges) for (const shop of edge.shops) {
    const at = city.cellOnScreen(edge, shop.pixel);
    if (onCanvas(at, canvas)) drawShop(ctx, shop, at, now);
  }
  if (explosion) return explosion.draw(ctx, now);
  if (snake.dead) return;
  for (let i = snake.body.length - 1; i >= 0; i--) { // the head goes on top
    const cell = snake.body[i], at = city.cellOnScreen(cell.edge, cell.pixel);
    if (i === 0 || onCanvas(at, canvas)) drawCell(ctx, cell, at.x, at.y, i === 0);
  }
}
