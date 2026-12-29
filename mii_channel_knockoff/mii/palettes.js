/* ============================================================
   COLOURS
   Each list is what the swatches in the studio offer.  A Mii stores
   either a position in the list or a literal hex from the wheel.
   ============================================================ */
let LINE = '#3a3129';        // outline colour, swapped while drawing the flat picker tiles
const INK_BASE = LINE;

const SKINS = ['#ffcfd6','#ffe2c8','#f8caa4','#edad7c','#dd9159','#c47540','#a45c2d','#7f451f','#582d13'];
const HAIRC = ['#241d17','#3d2a1c','#5b3a22','#7a4a24','#9c6b3d',
               '#c08b4a','#dcae5f','#eed08a','#e6e8ea'];
const EYEC  = ['#2c2a28','#5b3a22','#8a6a34','#3f7a4a','#2f6ea8','#6a6f75'];
const MOUTHC= ['#c9553f','#d96a5a','#e07d7d','#b8404a','#8e3550','#d4788e','#a94c6b','#6d3a3a'];
const SHIRTC= ['#d0243c','#ff6600','#ffd400','#a4d820','#009a3d','#00a0e9',
               '#003cb4','#ff87b0','#7a26a0','#8c5a2b','#f2f4f6','#333a3f'];
const GLASSC= ['#2c2a28','#5b3a22','#8a6a34','#2f6ea8','#a83030','#b0b6bc','#d4a017','#c46aa0'];
const PANTSC= ['#3f5f92','#26304a','#2b3138','#5d6873','#8f7f61','#6b4a2f','#4a5c3a','#c9cdd2','#8c3a3a','#5a3d6b'];
const SHOEC = ['#f2f4f6','#2b3138','#c0392b','#2f6ea8','#6b4423','#8c959e','#2e7d5b','#d0699a'];
const FAV_PANTS = '#c25a24';   // worn by every favorite
const JEWELC = ['#e0b23c'];          // gold, plus the wheel for anything else
const HATC  = ['#d0243c','#ff6600','#ffd400','#2e7d5b','#00a0e9','#2f4f8f',
               '#7a26a0','#d0699a','#8c5a2b','#f2f4f6','#8c959e','#2b3138'];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pick = (list, v) => typeof v === 'string' ? v : list[clamp(Math.round(+v)||0, 0, list.length-1)];

function shade(hex, amt){                    // lighten (+) / darken (-) a hex colour
  const n = parseInt(hex.slice(1),16);
  const f = v => clamp(Math.round(v + 255*amt), 0, 255);
  return '#' + [f(n>>16&255), f(n>>8&255), f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('');
}

/* The beauty spot comes in two: a dark mole, or a shade just under the wearer's
   own skin, which reads as a dimple.  The second has to be worked out from the
   skin tone, so this is a function where the other palettes are flat lists. */
const MOLE_DARK = '#5a4030';
const moleColors = m => [MOLE_DARK, shade(pick(SKINS, m.skin), -.085)];

/* Full-colour render, or one of the flat picker tiles?  The tiles knock #fff
   back out to nothing, so anything tinted has to give way to white in them. */
const tint = hex => LINE === INK_BASE ? hex : '#fff';
