// Trash Snake: sets up the map, then runs the game.
//
//   settings.js   speeds, scores, parks, colours: start here to change how it plays
//   city.js       streets and corners
//   snake.js      steering, moving, eating, dying
//   shops.js      which shops are open
//   draw.js       the canvas            explosion.js  the end
//   sidebar.js    scores and messages

import { KEYS, LOOK, PINK_BOXES, SPEED, VIEW } from './settings.js';
import { City, loadMap } from './city.js';
import { Snake } from './snake.js';
import { Shops } from './shops.js';
import { draw } from './draw.js';
import { Explosion } from './explosion.js';
import { hideMessage, setStatus, showMessage, updateSidebar } from './sidebar.js';

const L = window.L; // Leaflet, from the script tag in index.html
const ctx = document.getElementById('game-canvas').getContext('2d');

let city, map, shops, nearbyStreets;
let snake = null, explosion = null;
let timer = 0, speed, speedOutsidePark; // speedOutsidePark is set only while in a park
let followFrom = 0; // the map leaves the snake alone until then

/* ---------- the map ---------- */
const lineFor = (edge, style) =>
  L.polyline([edge.a, edge.b].map(id => { const { lat, lon } = city.nodes.get(id); return [lat, lon]; }), { lineCap: 'round', lineJoin: 'round', ...style });

function makeMap() {
  map = city.map = L.map('leaflet-map', { keyboard: false });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
    maxZoom: 20,
    subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  }).addTo(map);
  for (const edge of city.edges) lineFor(edge, { color: LOOK.street, weight: 1.5, opacity: 1 }).addTo(map);
  nearbyStreets = L.layerGroup().addTo(map);

  // frame a share of the city around the start, and lock the zoom there
  const nodes = [...city.nodes.values()], start = city.place(city.start.edge, city.start.pixel);
  const [north, east] = ['lat', 'lon'].map(axis => {
    const values = nodes.map(node => node[axis]);
    return ((Math.max(...values) - Math.min(...values)) * VIEW.share) / 2;
  });
  map.fitBounds([[start.lat - north, start.lon - east], [start.lat + north, start.lon + east]], { padding: [VIEW.padding, VIEW.padding] });
  map.setMinZoom(map.getZoom()).setMaxZoom(map.getZoom());
  for (const zoom of ['scrollWheelZoom', 'doubleClickZoom', 'touchZoom', 'boxZoom']) map[zoom]?.disable();

  map.on('dragstart', () => (followFrom = Infinity));
  map.on('dragend', () => (followFrom = performance.now() + VIEW.pauseAfterDrag));
  setTimeout(() => map.invalidateSize(), 150);
}

function follow() {
  if (snake.dead || performance.now() < followFrom) return;
  const { edge, pixel } = snake, { lat, lon } = city.place(edge, pixel);
  const cell = city.cellOnScreen(edge, 0).distanceTo(city.cellOnScreen(edge, 1));
  const margin = Math.round((cell > 2 ? cell : LOOK.radius * 2) * VIEW.cellsAhead);
  map.panInside([lat, lon], { padding: [margin, margin], animate: false, noMoveStart: true });
}

// thicken the block the snake is on, those under its tail, and those it could turn into
let highlighted = '';
function highlightStreets() {
  const { edge, body, dead } = snake;
  const near = dead ? [] : [edge, ...body.map(cell => cell.edge), ...city.nodes.get(edge.a).edges, ...city.nodes.get(edge.b).edges];
  const ids = [...new Set(near.map(e => e.id))].sort((a, b) => a - b), key = ids.join();
  if (key === highlighted) return;
  highlighted = key;
  nearbyStreets.clearLayers();
  for (const id of ids) lineFor(city.edges[id], { color: LOOK.nearbyStreet, weight: 6, opacity: 0.9 }).addTo(nearbyStreets);
}

/* ---------- the game ---------- */
function setSpeed(ms) {
  speed = ms;
  clearInterval(timer);
  timer = setInterval(tick, speed);
}

function play() {
  if (!shops) return;
  explosion = null;
  shops.reset();
  hideMessage();
  snake = new Snake(city, {
    grow: () => setSpeed(speedOutsidePark ? speed : Math.max(SPEED.fastest, speed - SPEED.fasterPerPickup)),
    pickup: () => shops.pickedUp(snake.score),
    pink: shop => shops.pinkEaten(shop),
    death: () => {
      clearInterval(timer);
      explosion = new Explosion(city, snake.body);
      setStatus('Ouch!');
    },
  });
  shops.openFirstFew(snake);
  speedOutsidePark = null;
  setSpeed(SPEED.start);
  refresh();
}

function tick() {
  snake.step();
  shops.tick(snake);
  refresh();
  if (!snake.along) setStatus('Press ↑↓←→ or WASD to start');
}

function refresh() {
  follow();
  highlightStreets();
  updateSidebar(snake);
  if (snake.dead) return;
  setStatus(`${shops.open.length} shops on map`);
  if (snake.edge.park && !speedOutsidePark) {
    speedOutsidePark = speed;
    setSpeed(SPEED.start);
  } else if (!snake.edge.park && speedOutsidePark) {
    setSpeed(speedOutsidePark);
    speedOutsidePark = null;
  }
}

function frame() {
  requestAnimationFrame(frame);
  if (!snake) return;
  if (explosion && !explosion.finished) explosion.advance();
  draw(ctx, city, snake, explosion);
  if (explosion?.finished && !explosion.announced) {
    explosion.announced = true;
    showMessage('Trash! How much are you trying to consume?', `Collections ${snake.score} · ${snake.seconds}s survived. Go again?`, { button: 'restart' });
  }
}

document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (!KEYS[key]) return;
  event.preventDefault();
  if (!shops || snake?.dead) return;
  if (!snake) play();
  snake.steer(key);
  refresh();
}, true);
for (const id of ['start', 'restart', 'overlay-start']) document.getElementById(id).addEventListener('click', play);

/* ---------- go ---------- */
function loadImage(path) {
  const image = new Image();
  image.src = `data/${path}`;
  return image.decode().then(() => image, () => null); // no picture? the emoji stands in
}

try {
  const data = await loadMap();
  for (const shop of data.shops.filter(shop => shop.icon)) shop.image = loadImage(shop.icon);
  for (const shop of data.shops) shop.image = await shop.image;
  const everyShop = [...data.shops, ...PINK_BOXES];
  city = new City(data);
  makeMap();
  shops = new Shops(city, everyShop);
  setStatus(`${city.edges.length} walkable segments · ${everyShop.length} shops in pool`);
  showMessage('Trash Snake', 'Classic Snake on the Manhattan grid. Arrows change direction; keep moving to collect shops.', { button: 'start' });
  frame();
} catch (error) {
  setStatus(error.message);
  showMessage('Map required', 'The map did not load. Try reloading the page.');
}
