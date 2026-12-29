/* ============================================================
   RENDER — a Mii's data in, a string of SVG out

     svgMii(mii)               the Mii, in full colour
     svgMii(mii, 1, 'eyes')    a picker tile: line art, everything but the eyes faded
     svgMii(mii, 2, 'eyes')    the same tile when selected: white lines on orange

   Drawn on a canvas 512 wide with the face centred at CX.  Bodies vary in
   height; bodyGeom() says where the feet end up.
   ============================================================ */
let uidN = 0;                              // keeps gradient ids unique between Miis on one page

/* One source of truth for proportions, so the drawing, the stage and the plaza agree. */
function bodyGeom(m){
  const bw = m.body.build, bh = m.body.height;
  const shoulderY = 392;                    // head sits straight on the body, almost no neck
  const waistY    = shoulderY + 172*bh;
  const hipY      = waistY + 12*bh;
  const legBotY   = hipY + 116*bh;
  return {
    bw, shoulderY, waistY, hipY, legBotY,
    shoulderHalf: 74*bw,                    // ~69% of head width, as in the reference
    waistHalf:    68*bw,
    hipHalf:      64*bw,                    // narrower than the shirt waist, so it hides behind it
    armW:         17*bw,
    handR:        22*bw,
    legW:         26*bw,
    legTopX:      38*bw,                    // legs emerge at the full width of the hips
    legBotX:      44*bw,
    footR:        29*bw,
    bottom: legBotY + 29*bw + 30
  };
}

/* What colour everything is.  A tile has only two: ink, and paper. */
function inksFor(m, mono){
  if(mono){
    const selected = mono === 2;
    const ink   = selected ? '#fffffe' : '#33383c';   // #fffffe reads as white; dodges the knockout at the end of svgMii
    const paper = selected ? 'none' : '#ffffff';
    return {
      line:ink, hair:ink, brows:ink, beard:ink, glasses:ink, jewel:ink,
      skin:paper, mouth:paper, shirt:paper, pants:paper, shoes:paper, hat:paper, hatTrim:paper,
      eyes: selected ? 'none' : '#3d4247',
      mole: selected ? 'none' : ink
    };
  }
  return {
    line   : INK_BASE,
    hair   : pick(HAIRC, m.hair.color),
    brows  : pick(HAIRC, m.brows.color),
    beard  : pick(HAIRC, m.beard.color),
    glasses: pick(GLASSC, m.glasses.color),
    jewel  : pick(JEWELC, m.jewel.color),
    skin   : pick(SKINS, m.skin),
    mouth  : pick(MOUTHC, m.mouth.color),
    shirt  : pick(SHIRTC, m.body.color),
    pants  : m.favorite ? FAV_PANTS : pick(PANTSC, m.body.pants),
    shoes  : pick(SHOEC, m.body.shoes),
    hat    : pick(HATC, m.hat.color),
    hatTrim: shade(pick(HATC, m.hat.color), -.17),
    eyes   : pick(EYEC, m.eyes.color),
    mole   : pick(moleColors(m), m.mole.color)
  };
}

function svgMii(m, mono, focus){
  const uid  = 'u' + (uidN++);
  const ink  = inksFor(m, mono);
  const face = faceGeom(m);
  LINE = ink.line;                              // the parts libraries draw their outlines with this

  /* On a picker tile, only the piece actually being chosen is drawn at full
     strength; the rest of the Mii drops back to a faint outline so the choice
     reads at a glance instead of competing with a whole face.  Without a focus
     — the live Mii, the Plaza — nothing is wrapped. */
  const lead = focus === 'skin' ? 'face' : focus;
  const part = (name, art) => (!lead || !art || name === 'face') ? art
    : `<g${name === lead ? '' : ' opacity=".2"'}>${art}</g>`;

  const {behind, head} = headArt(m, ink, mono, uid, face, part);
  const {shadow, body} = bodyArt(m, ink, mono, uid, face);
  const out = defs(uid, facePath(face), HAIRS[m.hair.style].hl ?? 180)
    + `${shadow}<g class="mii-bob">${behind}${part('body', body)}${head}</g>`;

  LINE = INK_BASE;                              // never leak a tile's ink into the live Mii
  // only the parts library's own hard-coded paper white (sclera, teeth) is knocked out
  return mono === 2 ? out.replace(/fill="#fff(?:fff)?"(?![0-9a-f])/gi, 'fill="none"') : out;
}

/* ---------- body: shaded torso + limbs, spherical hands / feet ---------- */
function bodyArt(m, ink, mono, uid, face){
  const b = bodyGeom(m);
  const shading = mono ? 'none' : `url(#b3${uid})`;     // single light source across the whole body
  const edge = mono ? `stroke="${LINE}" stroke-width="4"` : 'stroke="rgba(0,0,0,.07)" stroke-width="2"';

  const ball = (x, y, r, fill) => mono
    ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${LINE}" stroke-width="4"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>
       <circle cx="${x}" cy="${y}" r="${r}" fill="url(#sp${uid})"/>`;
  const line = (d, w, stroke) => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const tube = (d, w, fill) => (mono && fill !== 'none' ? line(d, w*2 + 4, LINE) : '')
    + [fill, shading].filter(c => c !== 'none').map(c => line(d, w*2, c)).join('');

  /* Each limb is its own group, pivoted at the shoulder or the hip, so the
     plaza can swing it by writing one transform instead of re-rendering. */
  const round = v => Math.round(v*100)/100;
  const limb = (name, side, [x, y], [endX, endY], w, fill, tip) => {
    const x0 = CX + side*x, x1 = CX + side*endX, pivot = `${round(x0)} ${round(y)}`;
    return `<g class="mii-limb mii-${name}" data-pivot="${pivot}" transform="rotate(0 ${pivot})">`
      + tube(`M ${x0} ${y} L ${x1} ${endY}`, w, fill) + ball(x1, tip.y, tip.r, tip.fill) + `</g>`;
  };
  const handY = b.waistY + 4;                    // arms hang ~22 degrees from vertical
  const arm = (name, side) => limb(name, side, [b.shoulderHalf*0.84, b.shoulderY + 26], [b.shoulderHalf + 50*b.bw, handY],
    b.armW, ink.shirt, {y:handY, r:b.handR, fill:ink.shirt});
  const leg = (name, side) => limb(name, side, [b.legTopX, b.hipY - 16], [b.legBotX, b.legBotY],
    b.legW, ink.pants, {y:b.legBotY + b.footR*0.46, r:b.footR, fill:ink.shoes});

  const cloth = (d, fill) => `<path d="${d}" fill="${fill}" ${edge}/><path d="${d}" fill="${shading}"/>`;
  const L = x => CX - x, R = x => CX + x;
  const hips =
    `M ${L(b.waistHalf)} ${b.waistY-12} L ${R(b.waistHalf)} ${b.waistY-12}
     Q ${R(b.hipHalf)} ${b.waistY+4}, ${R(b.hipHalf-5)} ${b.hipY+12}
     L ${L(b.hipHalf-5)} ${b.hipY+12}
     Q ${L(b.hipHalf)} ${b.waistY+4}, ${L(b.waistHalf)} ${b.waistY-12} Z`;
  const shoulders =
    `M ${L(b.shoulderHalf)} ${b.shoulderY+30}
     Q ${L(b.shoulderHalf)} ${b.shoulderY-1}, ${L(b.shoulderHalf-24)} ${b.shoulderY-4}
     L ${R(b.shoulderHalf-24)} ${b.shoulderY-4}
     Q ${R(b.shoulderHalf)} ${b.shoulderY-1}, ${R(b.shoulderHalf)} ${b.shoulderY+30}`;
  const shirt = shoulders + ` L ${R(b.waistHalf)} ${b.waistY+6} L ${L(b.waistHalf)} ${b.waistY+6} Z`;
  const dress = shoulders + `
     C ${R(b.shoulderHalf+4)} ${b.waistY-6}, ${R(b.hipHalf+30)} ${b.hipY+6}, ${R(b.hipHalf+38)} ${b.hipY+30}
     Q ${CX} ${b.hipY+50}, ${L(b.hipHalf+38)} ${b.hipY+30}
     C ${L(b.hipHalf+30)} ${b.hipY+6}, ${L(b.shoulderHalf+4)} ${b.waistY-6}, ${L(b.shoulderHalf)} ${b.shoulderY+30} Z`;
  const collar = mono ? '' : `<path d="M ${CX-30} ${b.shoulderY-2} Q ${CX} ${b.shoulderY+24} ${CX+30} ${b.shoulderY-2}"
     fill="none" stroke="rgba(0,0,0,.15)" stroke-width="7" stroke-linecap="round"/>`;

  const neck = `<path d="M ${CX-28} ${face.chY-60} L ${CX-28} ${b.shoulderY+22} L ${CX+28} ${b.shoulderY+22} L ${CX+28} ${face.chY-60} Z"
       fill="${ink.skin}"/>`
    + (mono ? '' : `<ellipse cx="${CX}" cy="${face.chY-8}" rx="30" ry="15" fill="rgba(0,0,0,.11)"/>`);

  const chinY = 254 + (face.chY - 254) * m.face.size;      // the head is scaled about 254
  const choker = `<path d="M ${CX-33} ${chinY-2} Q ${CX} ${chinY+17} ${CX+33} ${chinY-2}"
     fill="none" stroke="${ink.jewel}" stroke-width="7" stroke-linecap="round"/>`;
  const necklace = `<path d="M ${CX-39} ${chinY+1} Q ${CX} ${chinY+38} ${CX+39} ${chinY+1}"
     fill="none" stroke="${ink.jewel}" stroke-width="3.4"/>
     <circle cx="${CX}" cy="${chinY+40}" r="6.2" fill="${ink.jewel}"/>`;

  return {
    shadow: mono ? '' : `<ellipse cx="${CX}" cy="${b.legBotY + b.footR*1.30}" rx="${b.legBotX + b.footR*1.45}"
      ry="${b.footR*0.42}" fill="rgba(28,44,50,.20)" filter="url(#gs${uid})"/>`,
    body: neck
      + arm('armL', -1) + arm('armR', 1) + leg('legL', -1) + leg('legR', 1)
      + (m.body.dress ? cloth(dress, ink.shirt) : cloth(hips, ink.pants) + cloth(shirt, ink.shirt))
      + collar
      + (m.jewel.choker ? choker : '') + (m.jewel.necklace ? necklace : '')
  };
}

/* ---------- head: everything above the neck, back to front ---------- */
function headArt(m, ink, mono, uid, g, part){
  const outline = facePath(g);
  const at = (x, y, sx, sy, art) => `<g transform="translate(${x},${y}) scale(${sx},${sy})">${art}</g>`;

  /* ears, and what hangs from them */
  const earX = g.cW*0.74 + g.jW*0.26 + 6, earY = g.cY + 32;
  const onEar = (side, art) => at(CX + side*earX, earY, side, 1, art);
  const ear = `<ellipse rx="14" ry="21" fill="${ink.skin}" stroke="${mono ? LINE : 'rgba(0,0,0,.10)'}" stroke-width="${mono ? 4 : 1.8}"/>
    <path d="M 3 -10 C -5 -8, -6 6, 2 11" fill="none" stroke="${mono ? LINE : 'rgba(0,0,0,.13)'}"
      stroke-width="${mono ? 3 : 2.4}" stroke-linecap="round"/>`;
  const earrings = ['cart', 'stud', 'drop'].map(kind => {
    const art = JEWEL_EAR[kind](ink.jewel);
    return (m.jewel[kind + 'L'] ? onEar(-1, art) : '') + (m.jewel[kind + 'R'] ? onEar(1, art) : '');
  }).join('');

  const skull = mono
    ? `<path d="${outline}" fill="${ink.skin}" stroke="${LINE}" stroke-width="4.5"/>`
    : `<path d="${outline}" fill="${ink.skin}"/><path d="${outline}" fill="url(#sh${uid})"/>`;

  /* features; the mirrored pairs keep local +x pointing toward the nose */
  const pair = (art, y, apart, sx, sy, rot) => [-1, 1].map(side =>
    `<g transform="translate(${CX + side*apart},${y}) scale(${-side*sx},${sy}) rotate(${rot})">${art}</g>`).join('');
  const eyeY   = 262 + m.eyes.y;
  const noseX  = CX + m.nose.x,  noseY  = 302 + m.nose.y;
  const mouthX = CX + m.mouth.x, mouthY = 344 + m.mouth.y;
  const brows = pair(BROWS[m.brows.style].d(ink.brows), 220 + m.brows.y, 40 + m.brows.spacing, m.brows.size, m.brows.size, m.brows.rot);
  const eyes  = pair(EYES[m.eyes.style].d(ink.eyes), eyeY, 36 + m.eyes.spacing, m.eyes.size, m.eyes.size*m.eyes.stretch, m.eyes.rot);
  const nose  = at(noseX, noseY, m.nose.size*m.nose.width, m.nose.size,
    NOSES[m.nose.style].d(4 / Math.sqrt(m.nose.width)));       // keep the line weight even when stretched
  const mouth = at(mouthX, mouthY, m.mouth.size*m.mouth.stretch, m.mouth.size, MOUTHS[m.mouth.style].d(ink.mouth));
  const glasses = at(CX, eyeY + m.glasses.y, m.glasses.size, m.glasses.size, GLASSES[m.glasses.style].d(ink.glasses));
  const mole = m.mole.on
    ? `<circle cx="${mouthX+40+m.mole.x}" cy="${mouthY-22+m.mole.y}" r="${5*m.mole.size}" fill="${ink.mole}"/>` : '';

  /* facial hair */
  const {clip, free} = BEARDS[m.beard.style], room = {...g, mouthX, mouthY, noseY, earY, fp:outline};
  const beard = (clip ? `<g clip-path="url(#fc${uid})">${clip(ink.beard, room, ink.skin)}</g>` : '')
              + (free ? free(ink.beard, room, ink.skin) : '');
  const moustache = at(mouthX, mouthY - 21 + m.beard.y, m.beard.size, m.beard.size, MUSTACHES[m.beard.must].d(ink.beard));

  /* Hair and hats were drawn against a reference skull: 106 half-width at the
     cheeks, 88 at the crown.  Fit to whichever of those the live skull stretches
     more, and anchor the scale near the crown so shrinking cannot expose it. */
  const ANCHOR = 138, hair = HAIRS[m.hair.style], hat = HATS[m.hat.style];
  const fit = Math.max(g.cW / 106, g.tW / 88), tall = Math.max(1, fit * 0.88);
  const worn = (art, sx, sy, dy = 0, extra = '') => art
    ? `<g transform="translate(${CX},${ANCHOR+dy}) scale(${sx},${sy}) translate(${-CX},${-ANCHOR})"${extra}>${art}</g>` : '';
  const hairW = fit * 1.04 * (0.62 + 0.38*m.hair.size);        // width tracks the skull; Size mostly adds volume
  const hairLayer = art => worn(art, m.hair.flip ? -hairW : hairW, m.hair.size * tall, m.hair.y);
  const gloss = NO_GLOSS.has(hair.n) ? ''
    : `<path d="M 192 157 C 218 130, 266 123, 303 139" fill="none" stroke="${shade(ink.hair, .13)}"
         stroke-width="10" stroke-linecap="round" opacity=".8"/>`;
  /* No hand-drawn cap can fit every skull at every size, so the crown is filled
     in hair colour underneath, clipped above the style's hairline.  It only ever
     shows where a cap would have fallen short. */
  const midY = (g.tY + g.chY) / 2;
  const scalp = BARE_SCALP.has(hair.n) ? ''
    : `<g clip-path="url(#cp${uid})"><path d="${outline}" fill="${ink.hair}"
         transform="translate(${CX},${midY}) scale(1.03) translate(${-CX},${-midY})"/></g>`;
  const hatArt = hat.d && worn(hat.d(ink.hat, ink.hatTrim), fit*1.04, tall, 0,
    mono ? ` stroke="${LINE}" stroke-width="4" stroke-linejoin="round"` : '');

  const sized = art => `<g transform="translate(${CX},254) scale(${m.face.size}) translate(${-CX},-254)">${art}</g>`;
  return {
    behind: hair.back ? sized(part('hair', hairLayer(hair.back(ink.hair)))) : '',
    head: sized(
        part('hair', hair.mid && hairLayer(hair.mid(ink.hair)) || '')
      + part('face', onEar(-1, ear) + onEar(1, ear) + skull)
      + part('hair', scalp)
      + part('beard', beard)
      + part('brows', brows)
      + part('eyes', eyes)
      + part('nose', nose)
      + part('mouth', mouth)
      + part('beard', moustache)
      + part('hair', hairLayer(hair.front(ink.hair) + gloss))
      + part('jewel', earrings)
      + part('hat', hatArt || '')
      + part('glasses', glasses)
      + part('mole', mole))
  };
}

/* ---------- gradients and clips ---------- */
function defs(uid, outline, hairline){
  const stops = list => list.map(([at, colour, opacity]) =>
    `<stop offset="${at}%" stop-color="${colour}" stop-opacity="${opacity}"/>`).join('');
  return `<defs>
    <linearGradient id="sh${uid}" x1="0" y1="0" x2="0" y2="1">
      ${stops([[0,'#fff','.16'], [62,'#fff','0'], [100,'#000','.055']])}</linearGradient>
    <linearGradient id="b3${uid}" gradientUnits="userSpaceOnUse" x1="${CX-165}" y1="0" x2="${CX+175}" y2="0">
      ${stops([[0,'#fff','.13'], [34,'#fff','.07'], [64,'#000','0'], [100,'#000','.11']])}</linearGradient>
    <radialGradient id="sp${uid}" cx="35%" cy="30%" r="82%">
      ${stops([[0,'#fff','.2'], [58,'#fff','0'], [100,'#000','.1']])}</radialGradient>
    <filter id="gs${uid}" x="-60%" y="-180%" width="220%" height="460%"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="fc${uid}"><path d="${outline}"/></clipPath>
    <clipPath id="cp${uid}"><path d="M 0 0 H 512 V 254 C 340 254, 300 ${hairline} 256 ${hairline}
      C 212 ${hairline}, 172 254, 0 254 Z"/></clipPath>
  </defs>`;
}
