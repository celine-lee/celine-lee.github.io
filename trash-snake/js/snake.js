// The snake: where it is, where it is heading, and what it has eaten.

import { KEYS, PINK, POINTS } from './settings.js';
import { metersBetween, sameStreet } from './city.js';

const dot = (a, b) => a.x * b.x + a.y * b.y;
const ENOUGH = 0.35; // how closely a block has to point the way you asked
const NAMES = Object.entries({ up: KEYS.arrowup, right: KEYS.arrowright, down: KEYS.arrowdown, left: KEYS.arrowleft });

// the entry pointing most nearly along `way`, if any beats `atLeast`
function closest(way, options, atLeast = ENOUGH) {
  let best = null;
  for (const [option, heading] of options) {
    const match = dot(way, heading);
    if (match > atLeast) [best, atLeast] = [option, match];
  }
  return best;
}
const nameOf = way => (way && closest(way, NAMES)) ?? '—';

export class Snake {
  score = 0;
  eaten = []; // newest first, for the sidebar
  dead = false;
  along = 0; // 1 or -1 = up or down the block; 0 = not moving yet
  wanted = null; // the way the player last asked to go
  arriving = []; // eaten, but not yet part of the tail

  constructor(city, on) {
    this.city = city;
    this.on = on; // { grow, pickup, pink, death }
    this.edge = city.start.edge;
    this.pixel = city.start.pixel;
    this.body = [{ edge: this.edge, pixel: this.pixel }]; // head first; every cell but the head carries the shop it grew from
    this.startedAt = performance.now();
  }

  get seconds() {
    return Math.floor(((this.diedAt ?? performance.now()) - this.startedAt) / 1000);
  }

  /* ---------- steering ---------- */
  get heading() {
    return this.along ? this.city.heading(this.edge, this.along > 0 ? this.edge.a : this.edge.b) : null;
  }
  get headingName() {
    return nameOf(this.heading);
  }
  get queuedName() {
    const going = this.wanted && this.heading;
    return !this.wanted || (going && dot(going, this.wanted) > 0.92) ? '—' : nameOf(this.wanted);
  }

  steer(key) {
    const way = KEYS[key];
    if (this.along) return void (this.wanted = way);
    const { edge, city } = this; // the first press sets off along whichever way the block allows
    const setOff = closest(way, [[1, city.heading(edge, edge.a)], [-1, city.heading(edge, edge.b)]]);
    if (!setOff) return;
    this.wanted = way;
    this.along = setOff;
    this.step();
  }

  // at a corner: the way asked for, else straight on along the same street, else whatever goes most nearly forward
  nextBlock(corner) {
    const going = this.heading;
    const ways = this.city.nodes.get(corner).edges
      .filter(edge => edge !== this.edge)
      .map(edge => [edge, this.city.heading(edge, corner)])
      .filter(([, way]) => way && dot(going, way) >= -0.7); // no U-turns
    const straightOn = ways.filter(([edge]) => sameStreet(edge.street, this.edge.street));
    return closest(this.wanted ?? going, ways) ?? closest(going, straightOn, 0.75) ?? closest(going, ways);
  }

  /* ---------- moving ---------- */
  step() {
    if (this.dead || !this.along) return;
    this.pixel += this.along;
    if (this.pixel < 0 || this.pixel >= this.edge.pixels) {
      const corner = this.along > 0 ? this.edge.b : this.edge.a, next = this.nextBlock(corner);
      if (!next) return this.die();
      this.edge = next;
      this.along = corner === next.a ? 1 : -1;
      this.pixel = this.along > 0 ? 0 : next.pixels - 1;
    }
    this.eat();
    const head = { edge: this.edge, pixel: this.pixel }, growing = this.arriving.length > 0;
    const inTheWay = growing ? this.body.slice(1) : this.body.slice(1, -1); // the last cell is about to move out of the way
    if (inTheWay.some(cell => this.touching(head, cell))) return this.die();

    // shops ride one place behind the head, so shuffle them back as the cells move up
    const shops = this.body.slice(1).map(cell => cell.shop);
    if (growing) shops.unshift(this.arriving.shift());
    const cells = [head, ...this.body].slice(0, shops.length + 1);
    this.body = cells.map(({ edge, pixel }, i) => ({ edge, pixel, shop: shops[i - 1] }));
  }

  touching(a, b) {
    if (a.edge === b.edge && a.pixel === b.pixel) return true;
    return metersBetween(this.city.place(a.edge, a.pixel), this.city.place(b.edge, b.pixel)) < this.city.cellMeters * 0.55;
  }

  eat() {
    const here = this.edge.shops.filter(shop => shop.pixel === this.pixel);
    this.edge.shops = this.edge.shops.filter(shop => shop.pixel !== this.pixel);
    for (const shop of here) {
      const pink = shop.category === PINK;
      if (pink) this.on.pink(shop);
      this.score += pink ? POINTS.pink : POINTS.shop;
      this.eaten.unshift(shop);
      this.arriving.push(shop);
      this.on.grow();
      this.on.pickup();
    }
  }

  die() {
    this.diedAt = performance.now();
    this.dead = true;
    this.on.death();
  }
}
