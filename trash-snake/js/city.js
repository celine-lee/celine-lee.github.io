// Manhattan as the snake sees it: corners (nodes) joined by blocks (edges), each block divided into cells ("pixels").

import { PARKS, START } from './settings.js';

export const metersBetween = (a, b) => {
  const east = (b.lon - a.lon) * 111320 * Math.cos((Math.PI / 180) * ((a.lat + b.lat) / 2));
  return Math.hypot(east, (b.lat - a.lat) * 110540);
};

// '7th Avenue' -> { kind: 'avenue', number: 7 }, 'West 25th Street' -> { kind: 'street', number: 25 }, 'Broadway' -> null
export function parseStreet(name = '') {
  const first = name.split(';')[0].trim();
  const avenue = first.match(/(\d+)(?:st|nd|rd|th)?\s*(?:avenue|ave)\b/i);
  if (avenue) return { kind: 'avenue', number: +avenue[1] };
  const street = first.match(/(?:^|(?:east|west|north|south)\s+)(\d+)(?:st|nd|rd|th)?\s*(?:street|st)\b/i);
  return street && { kind: 'street', number: +street[1] };
}
export const sameStreet = (a, b) => !!a && !!b && a.kind === b.kind && a.number === b.number;

export class City {
  constructor({ nodes, edges, blockMeters, cellMeters }) {
    Object.assign(this, { edges, blockMeters, cellMeters });
    this.nodes = new Map(nodes.map(node => [node.id, { ...node, edges: [] }]));
    this.map = null; // the Leaflet map, once there is one
    for (const edge of edges) {
      edge.street = parseStreet(edge.name);
      edge.shops = []; // what is for sale on this block right now
      this.nodes.get(edge.a).edges.push(edge);
      this.nodes.get(edge.b).edges.push(edge);
    }
    this.start = this.findCorner(START);
    this.parks = PARKS.map(park => this.outline(park)).filter(Boolean);
  }

  // where a cell is
  place(edge, pixel) {
    const a = this.nodes.get(edge.a), b = this.nodes.get(edge.b), t = pixel / (edge.pixels - 1);
    return { lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t };
  }
  onScreen({ lat, lon }) {
    return this.map.latLngToContainerPoint([lat, lon]);
  }
  cellOnScreen(edge, pixel) {
    return this.onScreen(this.place(edge, pixel));
  }

  // which way a block runs on screen, leaving from one of its corners
  heading(edge, from) {
    const p = this.onScreen(this.nodes.get(from)), q = this.onScreen(this.nodes.get(from === edge.a ? edge.b : edge.a));
    const x = q.x - p.x, y = q.y - p.y, length = Math.hypot(x, y);
    return length < 1e-6 ? null : { x: x / length, y: y / length };
  }

  // the first cell of the starting avenue, at the starting street
  findCorner({ avenue, street }) {
    const on = (node, kind, number) => node.edges.some(e => sameStreet(e.street, { kind, number }));
    const corner = [...this.nodes.values()].find(node => on(node, 'avenue', avenue) && on(node, 'street', street));
    const edge = corner.edges.find(e => sameStreet(e.street, { kind: 'avenue', number: avenue }));
    return { edge, pixel: edge.a === corner.id ? 0 : edge.pixels - 1 };
  }

  // the cell nearest a shop, on the street in its address if we know it
  snap(shop) {
    const address = parseStreet(shop.street), onStreet = this.edges.filter(e => sameStreet(e.street, address));
    let best = null, closest = Infinity;
    for (const edge of onStreet.length ? onStreet : this.edges) {
      const a = this.nodes.get(edge.a), b = this.nodes.get(edge.b), x = b.lon - a.lon, y = b.lat - a.lat;
      const along = ((shop.lon - a.lon) * x + (shop.lat - a.lat) * y) / (x * x + y * y), t = Math.max(0, Math.min(1, along));
      const distance = (shop.lon - a.lon - t * x) ** 2 + (shop.lat - a.lat - t * y) ** 2;
      if (distance < closest) {
        closest = distance;
        best = { edge, pixel: Math.round(t * (edge.pixels - 1)) };
      }
    }
    return best;
  }

  // the four corners of a park
  outline({ streets: [south, north], avenues: [east, west] }) {
    const numberAt = (node, kind) => node.edges.findLast(e => e.street?.kind === kind)?.street.number;
    const corner = (avenue, end) => {
      const streetAt = node => numberAt(node, 'street');
      const along = [...this.nodes.values()].filter(n => numberAt(n, 'avenue') === avenue && streetAt(n) >= south && streetAt(n) <= north);
      return along.sort((a, b) => (streetAt(a) - streetAt(b)) * end)[0];
    };
    const corners = [corner(east, 1), corner(west, 1), corner(west, -1), corner(east, -1)];
    return corners.every(Boolean) && corners;
  }
}

export async function loadMap() {
  const response = await fetch('data/manhattan_map.json');
  if (!response.ok) throw new Error('The map did not load.');
  return response.json();
}
