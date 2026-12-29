// Decides which shops are on the map, and when new ones open.

import { PINK, SHOPS } from './settings.js';
import { metersBetween } from './city.js';

export class Shops {
  constructor(city, shops) {
    this.city = city;
    const all = shops.map(shop => {
      const spot = city.snap(shop);
      return { ...shop, ...spot, at: city.place(spot.edge, spot.pixel) };
    });
    this.pink = all.filter(shop => shop.category === PINK);
    this.ordinary = all.filter(shop => shop.category !== PINK);
  }

  get open() {
    return this.city.edges.flatMap(edge => edge.shops);
  }

  reset() {
    for (const edge of this.city.edges) edge.shops = [];
    for (const shop of this.pink) this.show(shop);
    this.pinkBack = new Map(); // shop -> when it returns
    this.nextAt = performance.now() + SHOPS.everySoOften.wait;
    this.nextAfterPickup = Infinity;
  }

  show(shop) {
    shop.edge.shops.push(shop);
  }
  // the pink shop just eaten comes back in a while
  pinkEaten(shop) {
    this.pinkBack.set(shop, performance.now() + SHOPS.pinkReturns);
  }
  pickedUp(score) {
    this.nextAfterPickup = Math.min(this.nextAfterPickup, performance.now() + this.wait(SHOPS.afterPickup, score));
  }
  wait({ wait, min }, score) {
    return Math.max(min, wait * 0.997 ** score);
  }

  isOpen({ name, category }) {
    return this.open.some(shop => shop.name === name && shop.category === category);
  }

  // closed shops within reach of the snake, nearest first
  nearby(snake, blocks) {
    const head = this.city.place(snake.edge, snake.pixel), reach = blocks * this.city.blockMeters;
    return this.ordinary
      .map(shop => ({ shop, meters: metersBetween(head, shop) }))
      .filter(({ shop, meters }) => meters <= reach && metersBetween(head, shop.at) <= reach && !this.isOpen(shop))
      .sort((a, b) => a.meters - b.meters)
      .map(({ shop }) => shop);
  }

  openFirstFew(snake) {
    const { count, blocksAway, metersApart } = SHOPS.atStart, opened = [];
    for (const shop of this.nearby(snake, blocksAway)) {
      if (opened.length >= count) break;
      if (this.isOpen(shop) || opened.some(other => metersBetween(other.at, shop.at) < metersApart)) continue;
      if (shop.edge.shops.some(other => other.pixel === shop.pixel)) continue;
      this.show(shop);
      opened.push(shop);
    }
  }

  openOne(snake) {
    const open = this.open;
    if (open.filter(shop => shop.category !== PINK).length >= SHOPS.most) return;
    const choices = this.nearby(snake, SHOPS.blocksAway).slice(0, 24);
    for (let tries = choices.length; tries > 0; tries--) {
      const shop = choices[Math.floor(Math.random() * choices.length)];
      if (open.some(other => metersBetween(shop.at, other.at) < SHOPS.metersApart)) continue;
      return this.show(shop);
    }
  }

  tick(snake) {
    if (snake.dead) return;
    const now = performance.now();
    for (const [shop, at] of this.pinkBack) {
      if (now < at) continue;
      this.pinkBack.delete(shop);
      this.show(shop);
    }
    if (now >= this.nextAt) {
      this.openOne(snake);
      this.nextAt = now + this.wait(SHOPS.everySoOften, snake.score);
    }
    if (now >= this.nextAfterPickup) {
      this.openOne(snake);
      this.nextAfterPickup = Infinity;
    }
  }
}
