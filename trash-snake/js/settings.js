// Everything worth tweaking about the game lives here.

export const START = { avenue: 7, street: 25 }; // the corner the snake sets off from

// speed = milliseconds per step, so smaller is faster
export const SPEED = { start: 110, fastest: 40, fasterPerPickup: 5 }; // parks slow you back down to `start`

export const VIEW = {
  share: 0.28, // how much of the map is on screen at once
  padding: 32, // pixels
  cellsAhead: 5, // the map scrolls when the head is this close to the edge
  pauseAfterDrag: 6000, // ms before the map follows the snake again
};

export const KEYS = {
  arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
};

// The pink dots: always on the map, worth more, and back a few seconds after you eat one.
export const PINK = 'crumbl';
export const POINTS = { shop: 1, pink: 5 };
export const PINK_BOXES = [
  { lat: 40.74435, lon: -73.9938 }, // Chelsea (7th & 25th)
  { lat: 40.76811, lon: -73.96167 }, // Upper East (1195 3rd Ave)
  { lat: 40.72932, lon: -74.00131 }, // West Village (195 Bleecker St)
  { lat: 40.77873, lon: -73.97743 }, // Upper West (301 Columbus Ave)
].map(place => ({ ...place, name: 'Pink Box Factory', category: PINK, emoji: '◉' }));

// Ordinary shops appear near the snake. Distances are in blocks or metres, times in ms.
// The waits shrink towards `min` as the score goes up.
export const SHOPS = {
  most: 22, blocksAway: 3, metersApart: 90,
  atStart: { count: 10, blocksAway: 5, metersApart: 48 },
  everySoOften: { wait: 14000, min: 4500 },
  afterPickup: { wait: 5000, min: 2200 },
  pinkReturns: 5000,
};

export const PARKS = [ // the streets and avenues at their edges
  { name: 'Union Square Park', streets: [14, 17], avenues: [4, 5] },
  { name: 'Madison Square Park', streets: [23, 26], avenues: [4, 5] },
  { name: 'Bryant Park', streets: [40, 42], avenues: [5, 6] },
  { name: 'Central Park', streets: [59, 110], avenues: [5, 8] },
];

export const LOOK = {
  radius: 8.4, // of the snake
  snake: '#3ecf8e', outline: '#0a1218', pink: '#ff4fa8', ink: '#0f1419',
  park: 'rgba(90, 155, 110, 0.28)', street: '#b8c4d4', nearbyStreet: '#8fa3be',
  explosion: 1500, // ms
};
