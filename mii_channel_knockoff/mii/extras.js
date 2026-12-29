/* ============================================================
   EXTRAS — hats, jewellery, glasses
   ============================================================ */

/* Hats sit above the hair, scaled to the skull the same way the hair is.
   d(c, a): c = main colour, a = accent (band, brim, shading). */
const HATS = [
  {n:'None'},

  {n:'Headband', d:(c,a)=>`<path d="M 142 206 C 146 174, 194 152, 256 152 C 318 152, 366 174, 370 206
    L 370 232 C 366 200, 318 178, 256 178 C 194 178, 146 200, 142 232 Z" fill="${c}"/>
    <path d="M 238 154 L 274 154 L 274 180 L 238 180 Z" fill="${a}"/>`},

  {n:'Top Hat', d:(c,a)=>`<path d="M 188 134 L 188 40 C 188 30, 200 24, 256 24
    C 312 24, 324 30, 324 40 L 324 134 Z" fill="${c}"/>
    <rect x="188" y="104" width="136" height="24" fill="${a}"/>
    <ellipse cx="256" cy="136" rx="120" ry="21" fill="${c}"/>
    <ellipse cx="256" cy="132" rx="120" ry="21" fill="${a}" opacity=".35"/>`},

  {n:'Cap Forward', d:(c,a)=>`<path d="M 154 176 C 154 110, 198 80, 256 80 C 314 80, 358 110, 358 176 Z" fill="${c}"/>
    <circle cx="256" cy="86" r="8" fill="${a}"/>
    <path d="M 148 172 C 152 202, 202 216, 256 216 C 310 216, 360 202, 364 172
    C 348 186, 308 194, 256 194 C 204 194, 164 186, 148 172 Z" fill="${a}"/>`},

  {n:'Cap Back', d:(c,a)=>`<path d="M 154 178 C 154 112, 198 82, 256 82 C 314 82, 358 112, 358 178 Z" fill="${c}"/>
    <path d="M 156 178 C 156 164, 158 152, 162 144 L 350 144 C 354 152, 356 164, 356 178 Z" fill="${a}"/>
    <rect x="234" y="144" width="44" height="36" rx="5" fill="${c}"/>
    <circle cx="256" cy="88" r="8" fill="${a}"/>`},

  {n:'Beanie', d:(c,a)=>`<path d="M 150 192 C 150 118, 196 90, 256 90 C 316 90, 362 118, 362 192 Z" fill="${c}"/>
    <rect x="144" y="176" width="224" height="32" rx="15" fill="${a}"/>
    <circle cx="256" cy="80" r="18" fill="${a}"/>`},

  {n:'Headphones', d:(c,a)=>`<path d="M 148 258 C 144 158, 196 116, 256 116 C 316 116, 368 158, 364 258"
    fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round"/>
    <rect x="118" y="232" width="50" height="76" rx="22" fill="${a}"/>
    <rect x="344" y="232" width="50" height="76" rx="22" fill="${a}"/>
    <rect x="130" y="246" width="26" height="48" rx="12" fill="${c}" opacity=".55"/>
    <rect x="356" y="246" width="26" height="48" rx="12" fill="${c}" opacity=".55"/>`},

  {n:'Shades Up', d:(c,a)=>`<path d="M 148 172 C 172 134, 340 134, 364 172" fill="none"
    stroke="${a}" stroke-width="12" stroke-linecap="round"/>
    <path d="M 150 164 C 172 140, 244 134, 252 158 C 258 182, 226 200, 190 197
    C 158 194, 147 180, 150 164 Z" fill="${c}"/>
    <path d="M 362 164 C 340 140, 268 134, 260 158 C 254 182, 286 200, 322 197
    C 354 194, 365 180, 362 164 Z" fill="${c}"/>
    <path d="M 252 155 L 260 155" stroke="${a}" stroke-width="9" stroke-linecap="round"/>`}
];

/* Jewellery is additive: each piece is its own toggle, so combinations do not
   have to be enumerated. Ear pieces are drawn in the ear's own space
   (+x = outward, +y = down the lobe); neck pieces sit on the chest. */
const JEWEL_KEYS = ['cartL','cartR','studL','studR','dropL','dropR','necklace','choker'];
const JEWEL_EAR = {
  cart: c=>`<circle cx="11" cy="-9" r="4.8" fill="none" stroke="${c}" stroke-width="2.6"/>`,
  stud: c=>`<circle cx="1" cy="18" r="3.6" fill="${c}"/>`,
  drop: c=>`<circle cx="1" cy="17" r="3" fill="${c}"/>
            <path d="M 1 19 L 1 27" stroke="${c}" stroke-width="2.2"/>
            <ellipse cx="1" cy="33" rx="5" ry="7" fill="${c}"/>`
};

const GLASSES = [
  {n:'None',  d:c=>``},
  {n:'Round', d:c=>`<circle cx="-38" cy="0" r="25" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <circle cx="38" cy="0" r="25" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <path d="M -13 0 L 13 0 M -63 -4 L -86 -12 M 63 -4 L 86 -12" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`},
  {n:'Square',d:c=>`<rect x="-64" y="-24" width="52" height="48" rx="7" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <rect x="12" y="-24" width="52" height="48" rx="7" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <path d="M -12 -4 L 12 -4 M -64 -12 L -86 -18 M 64 -12 L 86 -18" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`},
  {n:'Rect',  d:c=>`<rect x="-66" y="-17" width="56" height="34" rx="5" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.6"/>
    <rect x="10" y="-17" width="56" height="34" rx="5" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.6"/>
    <path d="M -10 -6 L 10 -6 M -66 -8 L -88 -14 M 66 -8 L 88 -14" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`},
  {n:'Shades',d:c=>`<path d="M -70 -20 L -10 -20 Q -6 -20 -6 -14 Q -6 18 -34 20 Q -66 22 -70 -6 Z" fill="${c}"/>
    <path d="M 70 -20 L 10 -20 Q 6 -20 6 -14 Q 6 18 34 20 Q 66 22 70 -6 Z" fill="${c}"/>
    <path d="M -6 -16 L 6 -16 M -70 -16 L -90 -22 M 70 -16 L 90 -22" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`},
  {n:'Half',  d:c=>`<path d="M -66 -14 L -10 -14 M 10 -14 L 66 -14" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M -66 -14 Q -64 20 -38 21 Q -12 20 -10 -14 M 66 -14 Q 64 20 38 21 Q 12 20 10 -14"
      fill="#fff" fill-opacity=".18" stroke="${c}" stroke-width="2.4"/>
    <path d="M -10 -14 L 10 -14 M -66 -14 L -88 -20 M 66 -14 L 88 -20" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`},
  {n:'Oval',  d:c=>`<ellipse cx="-38" cy="0" rx="29" ry="21" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <ellipse cx="38" cy="0" rx="29" ry="21" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <path d="M -9 0 L 9 0 M -67 -6 L -88 -13 M 67 -6 L 88 -13" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`},
  {n:'Thick', d:c=>`<rect x="-68" y="-25" width="58" height="50" rx="10" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="9"/>
    <rect x="10" y="-25" width="58" height="50" rx="10" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="9"/>
    <path d="M -10 -8 L 10 -8" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
    <path d="M -68 -14 L -90 -20 M 68 -14 L 90 -20" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`},
  {n:'Aviator',d:c=>`<path d="M -68 -16 Q -66 22 -38 23 Q -10 22 -10 -8 Q -10 -16 -20 -16 Z"
      fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.6"/>
    <path d="M 68 -16 Q 66 22 38 23 Q 10 22 10 -8 Q 10 -16 20 -16 Z"
      fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.6"/>
    <path d="M -10 -12 Q 0 -18 10 -12 M -68 -16 L -90 -22 M 68 -16 L 90 -22"
      fill="none" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`},
  {n:'Star',  d:c=>`<path d="M -38 -26 L -31 -9 L -13 -8 L -27 3 L -22 21 L -38 11 L -54 21 L -49 3
      L -63 -8 L -45 -9 Z" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.4" stroke-linejoin="round"/>
    <path d="M 38 -26 L 45 -9 L 63 -8 L 49 3 L 54 21 L 38 11 L 22 21 L 27 3
      L 13 -8 L 31 -9 Z" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4.4" stroke-linejoin="round"/>`},
  {n:'Visor', d:c=>`<path d="M -78 -14 Q 0 -26 78 -14 Q 76 20 0 22 Q -76 20 -78 -14 Z"
      fill="${c}" fill-opacity=".85" stroke="${c}" stroke-width="4"/>
    <path d="M -70 -10 Q 0 -20 70 -10" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/>`},
  {n:'Monocle',d:c=>`<circle cx="38" cy="0" r="27" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="5"/>
    <path d="M 38 27 Q 34 56 12 66" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`}
];
