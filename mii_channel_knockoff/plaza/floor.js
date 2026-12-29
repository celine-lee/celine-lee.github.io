const $ = s => document.querySelector(s);
const floorEl = $('#floor'), crowdEl = $('#crowd');

/* ============================================================
   THE FLOOR — a swirling checker
   Rings grow geometrically so every tile stays roughly square, and each ring
   is rotated a little further than the last, which curves the radial seams
   into the spiral the Wii plaza floor has.
   ============================================================ */
function drawFloor(w, h){
  const cx = w/2, cy = h*0.52;
  const R  = Math.hypot(Math.max(cx, w-cx), Math.max(cy, h-cy)) * 1.12;
  const S  = 24;                                  // tiles per ring
  const STEP  = 2*Math.PI/S;
  const GROW  = 1 + STEP*0.84;                    // ring thickness ~ tile width
  const TWIST = STEP * 0.40;                      // how far each ring is turned
  const GAP   = 2.2;                              // seam width, in pixels

  const pt = (r,a) => `${(cx + r*Math.cos(a)).toFixed(1)} ${(cy + r*Math.sin(a)).toFixed(1)}`;
  let light = '', dark = '';

  for(let ring = 0, r0 = 4.5; r0 < R; ring++, r0 *= GROW){
    const r1 = r0*GROW, ri0 = r0 + GAP/2, ri1 = r1 - GAP/2;
    if(ri1 <= ri0) continue;
    const pa0 = GAP/(2*ri0), pa1 = GAP/(2*ri1);   // angular padding for a constant seam
    for(let k = 0; k < S; k++){
      const a0 = k*STEP + ring*TWIST, a1 = a0 + STEP;
      const b0 = a0 + TWIST,          b1 = a1 + TWIST;
      const d = `M ${pt(ri0, a0+pa0)} A ${ri0.toFixed(1)} ${ri0.toFixed(1)} 0 0 1 ${pt(ri0, a1-pa0)}`
              + ` L ${pt(ri1, b1-pa1)} A ${ri1.toFixed(1)} ${ri1.toFixed(1)} 0 0 0 ${pt(ri1, b0+pa1)} Z`;
      if((ring + k) % 2) dark += `<path d="${d}"/>`; else light += `<path d="${d}"/>`;
    }
  }
  floorEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
  floorEl.innerHTML = `<rect width="${w}" height="${h}" fill="var(--floor)"/>
    <g fill="#fcfbf7">${light}</g><g fill="#e7e3d7">${dark}</g>`;
}
