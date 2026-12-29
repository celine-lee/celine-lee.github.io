/* ============================================================
   FEATURES
   Local space convention for paired parts:  +x = inner (nose side)
   The right-hand copy is drawn with scale(-1,1) so asymmetric
   styles mirror correctly, exactly like the real editor.
   ============================================================ */

const EYES = [
  {n:'Default', d:c=>`<ellipse rx="21" ry="15.5" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="1" r="9.6" fill="${c}"/><circle cy="1" r="4.6" fill="#221c17"/>
    <circle cx="-4.6" cy="-4.6" r="3.4" fill="#fff" opacity=".92"/>`},

  {n:'Round', d:c=>`<circle r="18" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="1" r="10.5" fill="${c}"/><circle cy="1" r="5" fill="#221c17"/>
    <circle cx="-5" cy="-5" r="3.8" fill="#fff" opacity=".92"/>`},

  {n:'Narrow', d:c=>`<ellipse rx="23" ry="10" fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle r="8.2" fill="${c}"/><circle r="4" fill="#221c17"/>
    <circle cx="-3.6" cy="-3" r="2.6" fill="#fff" opacity=".9"/>`},

  {n:'Tall', d:c=>`<ellipse rx="16" ry="19" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="1" r="10" fill="${c}"/><circle cy="1" r="4.8" fill="#221c17"/>
    <circle cx="-4" cy="-5.5" r="3.4" fill="#fff" opacity=".92"/>`},

  {n:'Sleepy', d:c=>`<ellipse rx="21" ry="15" fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle cy="3" r="9" fill="${c}"/><circle cy="3" r="4.4" fill="#221c17"/>
    <path d="M -22 -16 L 22 -16 L 22 -2 C 8 -6, -8 -6, -22 -2 Z" fill="${LINE}"/>`},

  {n:'Angry', d:c=>`<ellipse rx="21" ry="15" fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle cy="2" r="9" fill="${c}"/><circle cy="2" r="4.4" fill="#221c17"/>
    <path d="M -23 -18 L 23 -18 L 23 7 C 6 -3, -10 -12, -23 -12 Z" fill="${LINE}"/>`},

  {n:'Sad', d:c=>`<ellipse rx="21" ry="15" fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle cy="2" r="9" fill="${c}"/><circle cy="2" r="4.4" fill="#221c17"/>
    <path d="M -23 -18 L 23 -18 L 23 -12 C 10 -12, -6 -3, -23 7 Z" fill="${LINE}"/>`},

  {n:'Happy', d:c=>`<path d="M -21 5 Q 0 -17 21 5" fill="none" stroke="${LINE}"
    stroke-width="5.4" stroke-linecap="round"/>`},

  {n:'Closed', d:c=>`<path d="M -21 0 L 21 0" fill="none" stroke="${LINE}"
    stroke-width="5.4" stroke-linecap="round"/>`},

  {n:'Beady', d:c=>`<circle r="11.5" fill="${LINE}"/><circle cy="-1" r="6.2" fill="${c}"/>
    <circle cx="-3.6" cy="-4" r="2.9" fill="#fff" opacity=".9"/>`},

  {n:'Almond', d:c=>`<path d="M -24 0 C -16 -13, 16 -13, 24 0 C 16 13, -16 13, -24 0 Z"
    fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle r="9" fill="${c}"/><circle r="4.4" fill="#221c17"/>
    <circle cx="-4" cy="-4" r="3" fill="#fff" opacity=".9"/>`},

  {n:'Sharp', d:c=>`<path d="M -25 2 C -18 -14, 14 -16, 24 -3 C 18 12, -14 14, -25 2 Z"
    fill="#fff" stroke="${LINE}" stroke-width="3.2"/>
    <circle cx="-2" cy="-1" r="9.2" fill="${c}"/><circle cx="-2" cy="-1" r="4.4" fill="#221c17"/>
    <circle cx="-6" cy="-5" r="3" fill="#fff" opacity=".9"/>`},

  {n:'Sparkle', d:c=>`<ellipse rx="20" ry="17" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="1" r="11" fill="${c}"/><circle cy="1" r="5" fill="#221c17"/>
    <circle cx="-5" cy="-5.5" r="4.2" fill="#fff"/><circle cx="5" cy="6" r="2.4" fill="#fff" opacity=".85"/>`},

  {n:'Lashes', d:c=>`<ellipse rx="21" ry="15.5" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="1" r="9.6" fill="${c}"/><circle cy="1" r="4.6" fill="#221c17"/>
    <circle cx="-4.6" cy="-4.6" r="3.2" fill="#fff" opacity=".92"/>
    <path d="M -21 -10 L -30 -18 M -14 -14 L -19 -24 M -5 -16 L -7 -26"
      stroke="${LINE}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`},

  /* --- a closed upper arch over a bare dot: no sclera at all --- */
  {n:'Arch', d:c=>`<path d="M -19 -3 Q 0 -23 19 -3" fill="none" stroke="${LINE}"
    stroke-width="5" stroke-linecap="round"/>
    <circle cy="10" r="6" fill="${LINE}"/><circle cy="10" r="3.1" fill="${c}"/>`},

  /* --- brimming with tears, one about to run down the outer cheek --- */
  {n:'Teary', d:c=>`<ellipse rx="20" ry="18.5" fill="#fff" stroke="${LINE}" stroke-width="3.4"/>
    <circle cy="2" r="13.5" fill="${c}"/><circle cy="2" r="6.6" fill="#221c17"/>
    <path d="M -13 2 C -8 11, 8 11, 13 2 C 12 13, -12 13, -13 2 Z" fill="${tint('#bfe6f7')}" opacity=".92"/>
    <ellipse cx="-6.5" cy="-7" rx="6" ry="5" fill="#fff"/>
    <circle cx="6.5" cy="7.5" r="3.2" fill="#fff" opacity=".9"/>
    <path d="M -13 21 L -7.5 32 A 5.5 5.5 0 1 1 -18.5 32 Z"
      fill="${tint('#a5dcf3')}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>`}
];

const BROWS = [
  {n:'Straight',  d:c=>`<rect x="-26" y="-5.5" width="52" height="11.5" rx="5.8" fill="${c}"/>`},
  {n:'Thin',      d:c=>`<rect x="-28" y="-3.5" width="56" height="7.5" rx="3.8" fill="${c}"/>`},
  {n:'Bushy',     d:c=>`<path d="M -29 -9 Q 0 -15 29 -8 L 29 8 Q 14 3, 0 8 Q -14 13, -29 9 Z" fill="${c}"/>`},
  {n:'Angry',     d:c=>`<path d="M -29 -8 L 29 3 L 29 15 L -29 5 Z" fill="${c}"/>`},
  {n:'Worried',   d:c=>`<path d="M -29 4 L 29 -8 L 29 3 L -29 15 Z" fill="${c}"/>`},
  {n:'Arched',    d:c=>`<path d="M -28 8 Q 0 -15 28 7 L 28 16 Q 0 -4, -28 17 Z" fill="${c}"/>`},
  {n:'High Arch', d:c=>`<path d="M -27 10 Q 0 -14 27 9 L 27 15 Q 0 -6, -27 16 Z" fill="${c}"/>`},
  {n:'Tapered',   d:c=>`<path d="M -30 2 Q -6 -10 27 -5 L 29 5 Q -4 0, -30 10 Z" fill="${c}"/>`},
  {n:'Short',     d:c=>`<rect x="-19" y="-6" width="38" height="12.5" rx="6" fill="${c}"/>`},
  {n:'Blob',      d:c=>`<ellipse rx="20" ry="9" fill="${c}"/>`},
  {n:'Sharp',     d:c=>`<path d="M -30 6 L 22 -9 L 29 -2 L -28 14 Z" fill="${c}"/>`},
  {n:'Wavy',      d:c=>`<path d="M -29 0 Q -15 -12 0 -3 Q 15 6 29 -5 L 29 6 Q 15 16 0 8 Q -15 0 -29 11 Z" fill="${c}"/>`}
];

const NOSES = [
  {n:'Rounded',  d:w=>`<path d="M -13 10 C -13 0, -5 -10, 0 -16 C 5 -10, 13 0, 13 10
    C 13 17, 6 19, 0 19 C -6 19, -13 17, -13 10 Z" fill="none" stroke="${LINE}"
    stroke-width="${w}" stroke-linejoin="round"/>`},
  {n:'Arc',      d:w=>`<path d="M -16 -2 C -14 10, 14 10, 16 -2" fill="none" stroke="${LINE}"
    stroke-width="${w*1.1}" stroke-linecap="round"/>`},
  {n:'Upturned', d:w=>`<path d="M -14 12 C -14 2, -6 -8, 0 -12 C 6 -8, 14 2, 14 12"
    fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linecap="round"/>
    <ellipse cx="-7" cy="13" rx="4" ry="3" fill="${LINE}"/><ellipse cx="7" cy="13" rx="4" ry="3" fill="${LINE}"/>`},
  {n:'Hook',     d:w=>`<path d="M -10 14 C -12 0, -6 -14, 2 -20 C 10 -12, 13 2, 12 12
    C 11 19, 4 21, -1 20 C -6 19, -9 18, -10 14 Z" fill="none" stroke="${LINE}"
    stroke-width="${w}" stroke-linejoin="round"/>`},
  {n:'Nostrils', d:w=>`<ellipse cx="-8" cy="6" rx="4.6" ry="3.6" fill="${LINE}"/>
    <ellipse cx="8" cy="6" rx="4.6" ry="3.6" fill="${LINE}"/>`},
  {n:'Triangle', d:w=>`<path d="M 0 -14 L 14 14 L -14 14 Z" fill="none" stroke="${LINE}"
    stroke-width="${w}" stroke-linejoin="round"/>`}
];

const MOUTHS = [
  {n:'Smile',   d:c=>`<path d="M -27 -5 Q 0 17 27 -5" fill="none" stroke="${LINE}"
    stroke-width="5.2" stroke-linecap="round"/>`},
  {n:'Neutral', d:c=>`<path d="M -24 0 L 24 0" fill="none" stroke="${LINE}"
    stroke-width="5.2" stroke-linecap="round"/>`},
  {n:'Frown',   d:c=>`<path d="M -25 6 Q 0 -14 25 6" fill="none" stroke="${LINE}"
    stroke-width="5.2" stroke-linecap="round"/>`},
  {n:'Grin',    d:c=>`<path d="M -31 -7 L 31 -7 Q 27 20 0 22 Q -27 20 -31 -7 Z" fill="${LINE}"/>
    <path d="M -27 -4 L 27 -4 L 25 5 L -25 5 Z" fill="#fff"/>`},
  {n:'Small O',  d:c=>`<ellipse rx="10" ry="12" fill="${LINE}"/><ellipse rx="6" ry="7.5" cy="2" fill="${c}"/>`},
  {n:'Smirk',   d:c=>`<path d="M -24 2 Q 2 12 26 -8" fill="none" stroke="${LINE}"
    stroke-width="5.2" stroke-linecap="round"/>`},
  {n:'Wavy',    d:c=>`<path d="M -26 2 Q -13 -10 0 2 Q 13 14 26 2" fill="none" stroke="${LINE}"
    stroke-width="5" stroke-linecap="round"/>`},
  {n:'Laugh',   d:c=>`<path d="M -26 -12 Q 0 -20 26 -12 Q 30 24, 0 26 Q -30 24, -26 -12 Z" fill="${LINE}"/>
    <path d="M -21 -10 Q 0 -16 21 -10 L 19 -3 Q 0 0 -19 -3 Z" fill="#fff"/>
    <path d="M -14 13 Q 0 26 14 13 Q 0 7 -14 13 Z" fill="${c}"/>`},
  {n:'Lips',    d:c=>`<path d="M -25 -1 Q -14 -12 -6 -4 Q 0 -9 6 -4 Q 14 -12 25 -1
    Q 12 15 0 15 Q -12 15 -25 -1 Z" fill="${c}" stroke="${LINE}" stroke-width="2.4"/>
    <path d="M -25 -1 Q 0 6 25 -1" fill="none" stroke="${LINE}" stroke-width="2" opacity=".55"/>`},
  {n:'Pout',    d:c=>`<path d="M -14 -4 Q 0 -12 14 -4 Q 18 10 0 13 Q -18 10 -14 -4 Z"
    fill="${c}" stroke="${LINE}" stroke-width="2.6"/>`},
  {n:'Cat',     d:c=>`<path d="M -24 -4 Q -12 10 0 -2 Q 12 10 24 -4" fill="none" stroke="${LINE}"
    stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`},
  {n:'Teeth',   d:c=>`<path d="M -26 -8 L 26 -8 Q 28 16, 0 18 Q -28 16, -26 -8 Z" fill="${LINE}"/>
    <rect x="-22" y="-6" width="44" height="10" fill="#fff"/>
    <path d="M -8 -6 L -8 4 M 8 -6 L 8 4" stroke="${LINE}" stroke-width="1.6"/>`},
  {n:'Tongue',  d:c=>`<path d="M -24 -6 Q 0 -12 24 -6 Q 26 12, 0 14 Q -26 12, -24 -6 Z" fill="${LINE}"/>
    <path d="M -13 6 Q 0 30 13 6 Q 0 0 -13 6 Z" fill="${c}"/>`}
];

const MUSTACHES = [
  {n:'None',      d:c=>``},
  {n:'Pencil',    d:c=>`<path d="M -28 -2 Q 0 -12 28 -2 Q 0 5 -28 -2 Z" fill="${c}"/>`},
  {n:'Chevron',   d:c=>`<path d="M 0 -8 Q 20 -7 33 6 Q 17 4 0 11 Q -17 4 -33 6 Q -20 -7 0 -8 Z" fill="${c}"/>`},
  {n:'Handlebar', d:c=>`<path d="M 0 -5 Q 17 -9 29 -5 Q 43 0 41 12 Q 37 2 27 3 Q 13 4 0 11
    Q -13 4 -27 3 Q -37 2 -41 12 Q -43 0 -29 -5 Q -17 -9 0 -5 Z" fill="${c}"/>`},
  {n:'Walrus',    d:c=>`<path d="M -35 -5 Q 0 -14 35 -5 Q 35 19 17 24 Q 0 11 -17 24 Q -35 19 -35 -5 Z" fill="${c}"/>`},
  {n:'Toothbrush',d:c=>`<rect x="-13" y="-6" width="26" height="17" rx="4.5" fill="${c}"/>`},
  {n:'Horseshoe', d:c=>`<path d="M -33 -10 Q 0 -17 33 -10 L 33 4 Q 0 0 -33 4 Z" fill="${c}"/>
    <path d="M -34 0 L -23 1 Q -21 19 -24 35 L -35 34 Q -36 17 -34 0 Z" fill="${c}"/>
    <path d="M 34 0 L 23 1 Q 21 19 24 35 L 35 34 Q 36 17 34 0 Z" fill="${c}"/>`},
  {n:'Curled',    d:c=>`<path d="M 0 -4 Q 16 -9 27 -4 Q 40 3 33 13 Q 36 4 26 4 Q 12 5 0 11
    Q -12 5 -26 4 Q -36 4 -33 13 Q -40 3 -27 -4 Q -16 -9 0 -4 Z" fill="${c}"/>`},
  {n:'Brush',     d:c=>`<path d="M -24 -6 Q 0 -12 24 -6 Q 26 10 0 13 Q -26 10 -24 -6 Z" fill="${c}"/>`}
];

/* Beards are drawn INSIDE a clip-path of the live face outline, so they
   follow whatever jaw shape is selected.  `clip` = inside the face,
   `free` = allowed to hang past the chin. */
const BEARDS = [
  {n:'None'},

  {n:'Stubble', clip:(c,g,s)=>`<path d="M 104 ${g.chY+90} L 104 ${g.cY+34}
    Q ${CX} ${g.cY+140} 408 ${g.cY+34} L 408 ${g.chY+90} Z" fill="${c}" opacity=".3"/>`},

  {n:'Soul Patch', clip:(c,g,s)=>`<ellipse cx="${CX}" cy="${g.mouthY+24}" rx="10" ry="13" fill="${c}"/>`},

  {n:'Goatee', clip:(c,g,s)=>`<path d="M ${CX-34} ${g.mouthY-26} Q ${CX} ${g.mouthY-12} ${CX+34} ${g.mouthY-26}
    Q ${CX+40} ${g.chY+16} ${CX} ${g.chY+22} Q ${CX-40} ${g.chY+16} ${CX-34} ${g.mouthY-26} Z" fill="${c}"/>
    <ellipse cx="${g.mouthX}" cy="${g.mouthY}" rx="30" ry="17" fill="${s}"/>`},

  {n:'Anchor', clip:(c,g,s)=>`<path d="M ${CX-25} ${g.mouthY+8} Q ${CX} ${g.mouthY+20} ${CX+25} ${g.mouthY+8}
    Q ${CX+29} ${g.chY+14} ${CX} ${g.chY+20} Q ${CX-29} ${g.chY+14} ${CX-25} ${g.mouthY+8} Z" fill="${c}"/>
    <path d="M ${CX-33} ${g.mouthY-24} Q ${CX} ${g.mouthY-11} ${CX+33} ${g.mouthY-24}
    Q ${CX} ${g.mouthY-3} ${CX-33} ${g.mouthY-24} Z" fill="${c}"/>`},

  {n:'Chin Strap', clip:(c,g,s)=>`<path d="M 104 ${g.chY+90} L 104 ${g.earY-18}
    Q ${CX} ${g.cY+150} 408 ${g.earY-18} L 408 ${g.chY+90} Z" fill="${c}"/>
    <path d="${g.fp}" fill="${s}" transform="translate(${CX},${(g.tY+g.chY)/2}) scale(.845)
      translate(${-CX},${-(g.tY+g.chY)/2})"/>`},

  {n:'Full', clip:(c,g,s)=>`<path d="M 104 ${g.chY+90} L 104 ${g.cY+34}
    Q ${CX} ${g.cY+140} 408 ${g.cY+34} L 408 ${g.chY+90} Z" fill="${c}"/>
    <ellipse cx="${g.mouthX}" cy="${g.mouthY}" rx="34" ry="19" fill="${s}"/>`},

  {n:'Long',
   clip:(c,g,s)=>`<path d="M 104 ${g.chY+90} L 104 ${g.cY+34}
    Q ${CX} ${g.cY+140} 408 ${g.cY+34} L 408 ${g.chY+90} Z" fill="${c}"/>
    <ellipse cx="${g.mouthX}" cy="${g.mouthY}" rx="34" ry="19" fill="${s}"/>`,
   free:(c,g,s)=>`<path d="M ${CX-g.jW*0.9} ${g.chY-54} Q ${CX} ${g.chY+6} ${CX+g.jW*0.9} ${g.chY-54}
    Q ${CX+g.jW*0.66} ${g.chY+116} ${CX} ${g.chY+146} Q ${CX-g.jW*0.66} ${g.chY+116} ${CX-g.jW*0.9} ${g.chY-54} Z" fill="${c}"/>`},

  {n:'Mutton', clip:(c,g,s)=>`<path d="M 100 ${g.earY-46} L 198 ${g.earY-46}
    Q 184 ${g.jY+14} 122 ${g.jY+26} Z" fill="${c}"/>
    <path d="M 412 ${g.earY-46} L 314 ${g.earY-46} Q 328 ${g.jY+14} 390 ${g.jY+26} Z" fill="${c}"/>`},

  {n:'Sideburns', clip:(c,g,s)=>`<rect x="100" y="${g.earY-52}" width="66" height="${g.jY-g.earY+96}" fill="${c}"/>
    <rect x="346" y="${g.earY-52}" width="66" height="${g.jY-g.earY+96}" fill="${c}"/>`},

  /* Speckled stubble. The jitter is a fixed hash of the grid position, not
     Math.random, so the pattern is stable across re-renders. */
  {n:'Stubble Dots', clip:(c,g,s)=>{
    const COLS = 19, ROWS = 14;
    let d = '';
    for(let r = 0; r < ROWS; r++){
      for(let q = 0; q < COLS; q++){
        const jx = ((r*7 + q*13) % 5) - 2, jy = ((r*11 + q*5) % 5) - 2;
        const x  = 124 + q*15 + (r % 2 ? 7.5 : 0) + jx;
        const y  = g.cY + 8 + r*13 + jy;
        /* Top edge traces a real beard line: high at the sideburn, sweeping down
           across the cheek, then flat along the upper lip. */
        const t    = Math.min(1, Math.max(0, (Math.abs(x - CX) - 34) / 66));
        const yTop = (g.noseY + 18) - Math.pow(t, 1.6) * ((g.noseY + 18) - (g.cY + 16));
        if(y < yTop) continue;
        const lx = (x - g.mouthX) / 31, ly = (y - g.mouthY) / 14;
        if(lx*lx + ly*ly < 1) continue;                    // lips stay bare
        const rr = 1.8 + ((r*3 + q*7) % 3) * 0.4;
        d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}"/>`;
      }
    }
    return `<g fill="${c}" opacity=".8">${d}</g>`;
  }}
];
