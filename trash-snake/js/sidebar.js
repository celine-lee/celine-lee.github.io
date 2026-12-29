// The panel on the left, and the message over the map.

import { PINK } from './settings.js';

const $ = id => document.getElementById(id);
const write = (id, text) => ($(id).textContent = text);

export const setStatus = text => write('status', text);

export function showMessage(title, text, { button } = {}) { // button = which one the sidebar offers, if any
  write('overlay-title', title);
  write('overlay-msg', text);
  $('overlay').classList.remove('hidden');
  offer(button);
}
export function hideMessage() {
  $('overlay').classList.add('hidden');
  offer('start');
}
function offer(button) {
  for (const id of ['start', 'restart']) $(id).hidden = id !== button;
}

// 'on 7th ave', 'on 25th street', 'on Broadway'
function describeStreet({ name }) {
  if (!name) return 'on an unmarked street';
  const number = name.match(/\d+/)?.[0];
  if (number && /avenue| ave/i.test(name)) return `on ${number}th ave`;
  if (number && /street| st/i.test(name)) return `on ${number}th street`;
  return `on ${name}`;
}

export function updateSidebar(snake) {
  write('collections', snake.score);
  write('survival', `${snake.seconds}s`);
  const { edge, dead, along } = snake;
  const where = [edge.park ?? edge.neighborhood, describeStreet(edge), !along && 'press an arrow to start'];
  write('location', dead ? '—' : where.filter(Boolean).join(' · '));
  write('dir-current', dead ? '—' : snake.headingName);
  write('dir-queued', dead ? '—' : snake.queuedName);
  if ($('pickup-log').childElementCount !== snake.eaten.length) $('pickup-log').replaceChildren(...snake.eaten.map(pickup));
}

function pickup({ name, category, emoji, image }) {
  const row = document.createElement('li'), icon = document.createElement('span'), label = document.createElement('span');
  if (category === PINK) row.className = 'crumbl-pickup';
  icon.className = 'pickup-log-icon';
  icon.append(image ? image.cloneNode() : emoji);
  label.className = 'pickup-log-name';
  label.textContent = name;
  row.append(icon, label);
  return row;
}
