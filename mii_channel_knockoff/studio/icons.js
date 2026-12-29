/* ============================================================
   ICONS — the studio has no text labels, as on the Wii
   ============================================================ */

const outline = weight => shapes => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}"
  stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
const ic = outline(1.9), si = outline(2), chev = outline(3);
const fig = d => `<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>`;

/* the tabs, and other things a Mii has */
const IC = {
  info:  ic('<path d="M20.5 4.5h-17v12h5l3.2 3.6 3.2-3.6h5.6z"/>'
           + '<circle cx="9.4" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>'
           + '<circle cx="14.6" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>'
           + '<path d="M9.3 13.2c1.5 1.3 4 1.3 5.4 0"/>'),
  face:  ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <g fill="currentColor" stroke="none"><circle cx="9.2" cy="10.4" r="1.15"/><circle cx="14.8" cy="10.4" r="1.15"/></g>
           <path d="M8.6 14.9c1.6 1.8 5.2 1.8 6.8 0"/>`),
  hair:  ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <path fill="currentColor" stroke="none"
                 d="M12 2.9c-4.5 0-8.2 4.1-8.2 9.1 0 .4 0 .8.1 1.2.6-2.9 3.3-4.4 8.1-4.4s7.5 1.5 8.1 4.4c.1-.4.1-.8.1-1.2 0-5-3.7-9.1-8.2-9.1z"/>`),
  brows: ic('<path d="M2.5 13c2-3.2 6-3.2 8 0M13.5 13c2-3.2 6-3.2 8 0"/>'),
  eyes:  ic('<ellipse cx="7" cy="12" rx="4.2" ry="3.2"/><ellipse cx="17" cy="12" rx="4.2" ry="3.2"/><circle cx="7" cy="12" r="1.2" fill="currentColor"/><circle cx="17" cy="12" r="1.2" fill="currentColor"/>'),
  nose:  ic('<path d="M12 4c0 4.5-3 7.5-3 10.5a3 3 0 006 0"/>'),
  mouth: ic('<path d="M4.5 10.5c2.5 6.5 12.5 6.5 15 0"/>'),
  /* combined: moustache above a full beard */
  beard: ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <g fill="currentColor" stroke="none">
             <path d="M12 11.2c1.6-1.9 5.5-1.8 5.5 1.05 0 1.85-3.1 2.35-5.5-.2-2.4 2.55-5.5 2.05-5.5.2 0-2.85 3.9-2.95 5.5-1.05z"/>
             <path fill-rule="evenodd" d="M4.9 13.1C5.4 17.9 8.4 21.2 12 21.2
               C15.6 21.2 18.6 17.9 19.1 13.1 C17.6 15.6 15.1 16.6 12 16.6
               C8.9 16.6 6.4 15.6 4.9 13.1 Z
               M9.6 18.4 a2.4 1.1 0 1 0 4.8 0 a2.4 1.1 0 1 0 -4.8 0 Z"/>
           </g>`),
  /* full beard, the iconic one */
  beardFull: ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <path fill="currentColor" stroke="none" fill-rule="evenodd"
                 d="M4.1 9.7 C4.0 15.7 7.5 21.2 12 21.2 C16.5 21.2 20.0 15.7 19.9 9.7
                    C19.3 13.5 16.1 15.0 12 15.0 C7.9 15.0 4.7 13.5 4.1 9.7 Z
                    M9.2 17.3 a2.8 1.2 0 1 0 5.6 0 a2.8 1.2 0 1 0 -5.6 0 Z"/>`),
  /* moustache, sat on the face rather than floating */
  stacheFace: ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <path d="M9.4 17c1.3 1.1 3.9 1.1 5.2 0"/>
           <path fill="currentColor" stroke="none"
                 d="M12 12c1.6-1.9 5.6-1.8 5.6 1.05 0 1.9-3.15 2.4-5.6-.2-2.45 2.6-5.6 2.1-5.6.2C6.4 10.2 10.4 10.1 12 12z"/>`),
  /* a spot low on the cheek beside the mouth — framed like the beard icons */
  mole: ic(`<ellipse cx="12" cy="12" rx="8.2" ry="9.2"/>
           <path d="M9.4 17c1.3 1.1 3.9 1.1 5.2 0"/>
           <circle cx="7.4" cy="13.8" r="1.7" fill="currentColor" stroke="none"/>`),
  glass: ic(`<g fill="currentColor" stroke="none">
             <path d="M12 2.4c-3.5 0-6 2.3-6 5.8v1.7h12V8.2c0-3.5-2.5-5.8-6-5.8z"/>
             <rect x="2.6" y="10.4" width="18.8" height="2.7" rx="1.35"/>
           </g>
           <circle cx="7.1" cy="18" r="3.3"/><circle cx="16.9" cy="18" r="3.3"/>
           <path d="M10.4 17.6h3.2"/>`),
  earring: ic('<circle cx="12" cy="5.6" r="2.1" fill="currentColor" stroke="none"/>'
           + '<circle cx="12" cy="14.6" r="5.6"/>'),
  hat:   fig('<path d="M12 3c-3.7 0-6.4 2.5-6.4 6.3v2.6h12.8V9.3C18.4 5.5 15.7 3 12 3z"/>'
           + '<rect x="2.4" y="12.6" width="19.2" height="3.1" rx="1.55"/>'),
  glassOnly: ic('<circle cx="6.7" cy="13.5" r="4.3"/><circle cx="17.3" cy="13.5" r="4.3"/>'
           + '<path d="M11 13h2M2.4 10.8L4.6 8.8M21.6 10.8L19.4 8.8"/>'),
  body:  fig('<circle cx="12" cy="4.4" r="3.3"/>'
           + '<rect x="8.5" y="8.6" width="7" height="7.6" rx="2.6"/>'
           + '<rect x="9.1" y="15.8" width="2.6" height="4.8" rx="1.3"/>'
           + '<rect x="12.3" y="15.8" width="2.6" height="4.8" rx="1.3"/>')
};

/* slider ends and buttons */
const SI = {
  small : si('<circle cx="12" cy="12" r="3.2"/>'),
  big   : si('<circle cx="12" cy="12" r="8"/>'),
  narrow: si('<path d="M9 4v16M15 4v16"/>'),
  wide  : si('<path d="M4 4v16M20 4v16"/>'),
  squat : si('<path d="M4 14h16M4 19h16"/>'),
  tall  : si('<path d="M4 5h16M4 19h16"/>'),
  left  : si('<path d="M14 5l-7 7 7 7"/>'),
  right : si('<path d="M10 5l7 7-7 7"/>'),
  up    : si('<path d="M5 14l7-7 7 7"/>'),
  down  : si('<path d="M5 10l7 7 7-7"/>'),
  in    : si('<path d="M3 12h6M6 9l3 3-3 3M21 12h-6M18 9l-3 3 3 3"/>'),
  out   : si('<path d="M9 12H3M6 9l-3 3 3 3M15 12h6M18 9l3 3-3 3"/>'),
  rotL  : si('<path d="M4.5 11a8 8 0 1 1 1 6"/><path d="M3 6v5h5"/>'),
  rotR  : si('<path d="M19.5 11a8 8 0 1 0-1 6"/><path d="M21 6v5h-5"/>'),
  flat  : si('<path d="M4 9h16M4 15h16"/>'),
  stretch:si('<path d="M4 4h16M4 20h16"/>'),
  dice  : si('<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>'),
  save  : si('<path d="M12 3.5v10.5"/><path d="M8 10.5l4 4 4-4"/><path d="M4.5 17.5v3h15v-3"/>'),
  flip  : si('<path d="M12 3v18"/><path d="M8.5 7.5L4.5 12l4 4.5"/><path d="M15.5 7.5l4 4.5-4 4.5"/>'),
  mark  : si('<circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="7.5" opacity=".45"/>'),
  shirt : si('<path d="M8.5 4.5L12 6.5l3.5-2 4.5 3-2 3v9H6v-9L4 7.5z"/>'),
  pants : si('<path d="M6.5 4h11l-1 16h-3.6L12 11l-.9 9H7.5z"/>'),
  shoe  : si('<path d="M3 16.5V9.5h4l3 3h6.5a3.5 3.5 0 0 1 3.5 3.5v.5z"/>'),
  noseNarrow: fig('<path d="M12 4.6c-.9 2.7-2.7 6-2.7 8.5 0 2.2 1.2 3.5 2.7 3.5s2.7-1.3 2.7-3.5c0-2.5-1.8-5.8-2.7-8.5z"/>'),
  noseWide  : fig('<path d="M12 4.6c-1.9 2.7-5.4 6-5.4 8.5 0 2.2 2.4 3.5 5.4 3.5s5.4-1.3 5.4-3.5c0-2.5-3.5-5.8-5.4-8.5z"/>'),
  browNarrow: fig('<path d="M12 3.2C9.7 3.2 8.2 4.9 7.9 7.3 7.5 10 6.8 12 6.8 13.8 6.8 17.5 9.1 20.6 12 20.6'
              + ' 14.9 20.6 17.2 17.5 17.2 13.8 17.2 12 16.5 10 16.1 7.3 15.8 4.9 14.3 3.2 12 3.2Z"/>'),
  browWide  : fig('<path d="M12 2.9C8.5 2.9 5.9 4.9 5.6 7.9 5.3 10.3 5.2 12.1 5.2 13.8 5.2 17.5 8.2 20.6 12 20.6'
              + ' 15.8 20.6 18.8 17.5 18.8 13.8 18.8 12.1 18.7 10.3 18.4 7.9 18.1 4.9 15.5 2.9 12 2.9Z"/>'),
  jawNarrow : fig('<path d="M12 3C8.2 3 5.4 5.6 5.4 9.6 5.4 12 6 14 7.2 16.2 8.6 18.8 10.4 21.2 12 21.2'
              + ' 13.6 21.2 15.4 18.8 16.8 16.2 18 14 18.6 12 18.6 9.6 18.6 5.6 15.8 3 12 3Z"/>'),
  jawWide   : fig('<path d="M12 3.2C8.4 3.2 5.8 5.8 5.8 9.6 5.8 12 5.6 14.6 6 16.6 6.5 19.2 8.9 20.8 12 20.8'
              + ' 15.1 20.8 17.5 19.2 18 16.6 18.4 14.6 18.2 12 18.2 9.6 18.2 5.8 15.6 3.2 12 3.2Z"/>'),
  figThin : fig('<circle cx="12" cy="4.4" r="3.1"/><rect x="10" y="8.2" width="4" height="7.4" rx="1.6"/><rect x="9.9" y="15.2" width="1.9" height="5" rx=".95"/><rect x="12.2" y="15.2" width="1.9" height="5" rx=".95"/>'),
  figWide : fig('<circle cx="12" cy="4.2" r="3.6"/><rect x="6.4" y="8.4" width="11.2" height="7.2" rx="2.4"/><rect x="8" y="15.2" width="2.7" height="5" rx="1.35"/><rect x="13.3" y="15.2" width="2.7" height="5" rx="1.35"/>'),
  figShort: fig('<circle cx="12" cy="7.6" r="3.2"/><rect x="9.4" y="11.4" width="5.2" height="5.4" rx="1.8"/><rect x="9.6" y="16.4" width="2" height="3.4" rx="1"/><rect x="12.4" y="16.4" width="2" height="3.4" rx="1"/>'),
  figTall : fig('<circle cx="12" cy="3.2" r="2.9"/><rect x="9.5" y="6.6" width="5" height="6.6" rx="1.8"/><rect x="9.7" y="12.8" width="2" height="7.6" rx="1"/><rect x="12.3" y="12.8" width="2" height="7.6" rx="1"/>'),
  dress : si('<path d="M9.3 3.5h5.4l1.4 3.2-1.2 2 4.1 11.8H5l4.1-11.8-1.2-2z"/>'),
  star  : si('<path d="M12 3.6l2.6 5.4 5.9.85-4.25 4.15 1 5.9L12 17.05 6.75 19.9l1-5.9L3.5 9.85l5.9-.85z" fill="currentColor"/>'),
  people: si('<circle cx="12" cy="6.6" r="3.1"/><path d="M6.4 19.8v-1.9c0-2.4 2.5-3.9 5.6-3.9s5.6 1.5 5.6 3.9v1.9"/>'
           + '<circle cx="4.2" cy="9.6" r="2.3"/><path d="M1.4 18.6v-1.4c0-1.6 1.2-2.7 3-3"/>'
           + '<circle cx="19.8" cy="9.6" r="2.3"/><path d="M22.6 18.6v-1.4c0-1.6-1.2-2.7-3-3"/>'),
  send  : si('<circle cx="12" cy="13.6" r="2.9"/><path d="M6.6 21v-1c0-1.9 2.4-3 5.4-3s5.4 1.1 5.4 3v1"/>'
           + '<path d="M12 9.4V2.4"/><path d="M8.9 5.5L12 2.4l3.1 3.1"/>')
};

/* slider end-caps are derived from what the slider actually does */
function caps(path){
  if(path === 'body.build')  return [SI.figThin, SI.figWide];
  if(path === 'body.height') return [SI.figShort, SI.figTall];
  if(path === 'face.width')  return [SI.browNarrow, SI.browWide];   // skull width at the brow
  if(path === 'face.jaw')    return [SI.jawNarrow, SI.jawWide];
  if(path === 'nose.width')  return [SI.noseNarrow, SI.noseWide];
  const k = path.split('.').pop();
  if(k==='size')                       return [SI.small, SI.big];
  if(k==='width'||k==='jaw'||k==='build') return [SI.narrow, SI.wide];
  if(k==='height')                     return [SI.squat, SI.tall];
  if(k==='x')                          return [SI.left, SI.right];
  if(k==='y')                          return [SI.up, SI.down];
  if(k==='spacing')                    return [SI.in, SI.out];
  if(k==='rot')                        return [SI.rotL, SI.rotR];
  if(k==='stretch')                    return [SI.flat, SI.stretch];
  return [SI.small, SI.big];
}
/* which icon captions a colour box or a sub-category switch */
const SEC_IC = {
  'skin':IC.face, 'hair.color':IC.hair, 'brows.color':IC.brows, 'eyes.color':IC.eyes,
  'mouth.color':IC.mouth, 'beard.color':IC.beard, 'glasses.color':IC.glassOnly,
  'body.color':SI.shirt, 'body.pants':SI.pants, 'body.shoes':SI.shoe,
  'beard.must':IC.stacheFace, 'beard.style':IC.beardFull,
  'glasses.style':IC.glassOnly, 'hat.style':IC.hat, 'hat.color':IC.hat,
  'jewel.color':IC.earring
};
const TOG_IC = {'hair.flip':SI.flip, 'mole.on':IC.mole, 'body.dress':SI.dress};
