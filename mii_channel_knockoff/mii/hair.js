/* ============================================================
   HAIR — each entry returns an SVG fragment.
   back()  draws behind the head, front() over it, and mid() behind the ears.
   hl      where the hairline sits, if not at the usual 180.
   To add a style, add an entry at the END: Miis are saved by position.
   ============================================================ */
const CAP = 'M 148 264 C 141 168, 190 110, 256 110 C 322 110, 371 168, 364 264 '
          + 'C 357 214, 336 180, 256 180 C 176 180, 155 214, 148 264 Z';

/* The whole skull, used as the short tapered underlayer of a fade. */
const FADE = 'M 147 266 C 140 170, 190 112, 256 112 C 322 112, 372 170, 365 266 '
           + 'C 357 218, 334 188, 256 188 C 178 188, 155 218, 147 266 Z';
/* The longer hair that sits on top of a fade, cut off by a flat line-up. */
const LINEUP = 'M 162 226 C 154 172, 196 116, 256 116 C 316 116, 358 172, 350 226 '
             + 'C 348 206, 344 194, 338 190 L 174 190 C 168 194, 164 206, 162 226 Z';


const HAIRS = [
  {n:'Bald', front:c=>``},

  {n:'Buzz', front:c=>`<path d="M 147 266 C 140 170, 190 112, 256 112 C 322 112, 372 170, 365 266
     C 357 218, 334 188, 256 188 C 178 188, 155 218, 147 266 Z" fill="${c}"/>`},

  {n:'Crew', front:c=>`<path d="${CAP}" fill="${c}"/>
     <path d="M 176 186 C 200 168, 312 168, 336 186 C 312 176, 200 176, 176 186 Z" fill="${shade(c,.07)}"/>`},

  {n:'Spiky', front:c=>`<path d="M 148 268 C 141 190, 168 136, 200 126 L 196 92 L 226 120 L 232 84
     L 258 118 L 272 86 L 292 122 L 320 100 L 320 132 C 352 152, 371 196, 364 268
     C 357 216, 336 182, 256 182 C 176 182, 155 216, 148 268 Z" fill="${c}"/>`},

  {n:'Side Part', front:c=>`<path d="M 148 268 C 141 168, 190 108, 256 108 C 326 108, 372 168, 364 268
     C 358 218, 340 186, 300 180 C 268 176, 214 206, 186 224 C 168 236, 156 252, 148 268 Z" fill="${c}"/>
     <path d="M 300 180 C 268 176, 214 206, 186 224 C 226 200, 268 188, 302 190 Z" fill="${shade(c,.08)}"/>`},

  {n:'Bowl', front:c=>`<path d="M 144 250 C 138 156, 190 104, 256 104 C 322 104, 374 156, 368 250
     L 368 214 C 340 196, 172 196, 144 214 Z" fill="${c}"/>
     <path d="M 144 214 C 172 196, 340 196, 368 214 L 368 250 C 366 226, 356 214, 256 214
     C 156 214, 146 226, 144 250 Z" fill="${c}"/>`},

  {n:'Messy', front:c=>`<path d="M 146 270 C 138 176, 186 106, 256 106 C 328 106, 374 176, 366 270
     C 360 234, 348 206, 330 198 Q 314 220 300 196 Q 284 220 266 194 Q 248 218 230 194
     Q 212 218 194 198 C 170 210, 152 236, 146 270 Z" fill="${c}"/>`},

  {n:'Slick', front:c=>`<path d="M 148 266 C 136 154, 186 96, 250 94 C 292 92, 318 108, 322 96
     C 340 108, 372 158, 364 266 C 356 208, 336 180, 256 180 C 184 180, 158 210, 148 266 Z" fill="${c}"/>
     <path d="M 172 176 C 196 138, 268 116, 330 122" fill="none" stroke="${shade(c,.15)}"
       stroke-width="8" stroke-linecap="round"/>
     <path d="M 176 202 C 202 164, 272 142, 340 150" fill="none" stroke="${shade(c,.1)}"
       stroke-width="7" stroke-linecap="round"/>
     <path d="M 186 224 C 212 190, 282 170, 348 180" fill="none" stroke="${shade(c,.07)}"
       stroke-width="6" stroke-linecap="round"/>`},

  {n:'Afro', front:c=>`<path d="M 256 76 C 172 76, 116 134, 116 208 C 116 258, 140 292, 172 300
     C 168 264, 176 214, 256 214 C 336 214, 344 264, 340 300 C 372 292, 396 258, 396 208
     C 396 134, 340 76, 256 76 Z" fill="${c}"/>
     <circle cx="168" cy="150" r="34" fill="${c}"/><circle cx="344" cy="150" r="34" fill="${c}"/>
     <circle cx="212" cy="104" r="34" fill="${c}"/><circle cx="300" cy="104" r="34" fill="${c}"/>
     <circle cx="256" cy="92"  r="34" fill="${c}"/>
     <circle cx="140" cy="214" r="30" fill="${c}"/><circle cx="372" cy="214" r="30" fill="${c}"/>`},

  {n:'Curly', front:c=>`<path d="${CAP}" fill="${c}"/>
     <circle cx="168" cy="176" r="26" fill="${c}"/><circle cx="214" cy="140" r="30" fill="${c}"/>
     <circle cx="256" cy="124" r="30" fill="${c}"/><circle cx="298" cy="140" r="30" fill="${c}"/>
     <circle cx="344" cy="176" r="26" fill="${c}"/><circle cx="150" cy="222" r="22" fill="${c}"/>
     <circle cx="362" cy="222" r="22" fill="${c}"/>`},

  {n:'Long', back:c=>`<path d="M 152 200 C 136 300, 138 420, 154 486 L 208 486 C 194 416, 192 300, 196 232 Z
     M 360 200 C 376 300, 374 420, 358 486 L 304 486 C 318 416, 320 300, 316 232 Z" fill="${c}"/>
     <path d="M 150 210 C 140 320, 146 420, 158 486 L 354 486 C 366 420, 372 320, 362 210 Z" fill="${shade(c,-.05)}"/>`,
   front:c=>`<path d="M 146 274 C 138 166, 190 104, 256 104 C 322 104, 374 166, 366 274
     C 360 216, 340 182, 306 178 C 286 200, 236 210, 196 200 C 172 210, 154 234, 146 274 Z" fill="${c}"/>`},

  {n:'Bob', back:c=>`<path d="M 148 220 C 130 300, 132 372, 146 404 L 366 404 C 380 372, 382 300, 364 220 Z" fill="${shade(c,-.05)}"/>`,
   front:c=>`<path d="M 144 300 C 134 170, 190 102, 256 102 C 322 102, 378 170, 368 300
     C 360 222, 342 182, 256 182 C 170 182, 152 222, 144 300 Z" fill="${c}"/>`},

  {n:'Ponytail', back:c=>`<path d="M 352 200 C 400 214, 418 268, 406 330 C 398 372, 372 396, 350 386
     C 372 350, 376 268, 344 230 Z" fill="${c}"/>`,
   front:c=>`<path d="M 148 264 C 140 158, 192 104, 256 104 C 322 104, 372 158, 364 264
     C 356 206, 336 178, 256 178 C 178 178, 156 206, 148 264 Z" fill="${c}"/>
     <path d="M 200 152 C 236 130, 288 132, 320 156 C 284 142, 236 140, 200 152 Z" fill="${shade(c,.08)}"/>`},

  {n:'Pigtails', back:c=>`<ellipse cx="128" cy="294" rx="38" ry="56" fill="${c}"/>
     <ellipse cx="384" cy="294" rx="38" ry="56" fill="${c}"/>`,
   front:c=>`<path d="${CAP}" fill="${c}"/>
     <path d="M 154 202 C 126 210, 110 238, 112 264 C 132 234, 152 220, 172 214 Z" fill="${c}"/>
     <path d="M 358 202 C 386 210, 402 238, 400 264 C 380 234, 360 220, 340 214 Z" fill="${c}"/>
     <rect x="96" y="238" width="34" height="15" rx="7.5" fill="${shade(c,-.14)}"/>
     <rect x="382" y="238" width="34" height="15" rx="7.5" fill="${shade(c,-.14)}"/>`},

  {n:'Mohawk', front:c=>`<path d="M 216 198 C 206 130, 228 80, 256 58 C 284 80, 306 130, 296 198 Z" fill="${c}"/>
     <path d="M 216 198 C 212 152, 230 106, 256 78 C 244 122, 236 160, 236 198 Z" fill="${shade(c,.09)}"/>
     <path d="M 150 262 C 148 226, 164 198, 200 188 L 204 214 C 176 222, 158 240, 150 262 Z"
       fill="${c}" opacity=".42"/>
     <path d="M 362 262 C 364 226, 348 198, 312 188 L 308 214 C 336 222, 354 240, 362 262 Z"
       fill="${c}" opacity=".42"/>`},

  {n:'Wavy Long', back:c=>`<path d="M 148 210 C 122 300, 128 420, 148 492 L 194 492
     C 176 428, 172 320, 186 240 Z M 364 210 C 390 300, 384 420, 364 492 L 318 492
     C 336 428, 340 320, 326 240 Z" fill="${c}"/>
     <path d="M 152 220 C 134 330, 140 428, 156 492 L 356 492 C 374 428, 378 330, 360 220 Z" fill="${shade(c,-.05)}"/>`,
   front:c=>`<path d="M 146 276 C 136 162, 190 100, 256 100 C 322 100, 376 162, 366 276
     C 358 216, 344 184, 316 178 C 292 202, 268 196, 250 182 C 224 194, 190 196, 168 214
     C 156 228, 149 250, 146 276 Z" fill="${c}"/>`},

  {n:'Top Bun', front:c=>`<circle cx="256" cy="86" r="34" fill="${c}"/>
     <path d="M 150 262 C 143 168, 192 108, 256 108 C 320 108, 369 168, 362 262
     C 356 212, 334 180, 256 180 C 178 180, 156 212, 150 262 Z" fill="${c}"/>
     <path d="M 232 118 C 244 108, 268 108, 280 118 C 268 112, 244 112, 232 118 Z" fill="${shade(c,.1)}"/>`},

  {n:'Fringe', front:c=>`<path d="M 146 268 C 138 164, 190 102, 256 102 C 322 102, 374 164, 366 268
     C 360 224, 344 194, 320 188 Q 304 226 288 192 Q 270 230 252 192 Q 234 226 216 192
     C 180 200, 152 226, 146 268 Z" fill="${c}"/>`},

  {n:'Receding', hl:172, front:c=>`<path d="M 148 274 C 140 172, 190 108, 256 108 C 322 108, 372 172, 364 274
     C 358 226, 344 190, 304 176 C 286 178, 274 202, 256 202
     C 238 202, 226 178, 208 176 C 168 190, 154 226, 148 274 Z" fill="${c}"/>`},

  /* --- long, straight, with a blunt fringe and side curtains --- */
  {n:'Blunt Long',
   back:c=>`<path d="M 150 206 C 132 302, 138 424, 156 490 L 356 490 C 374 424, 380 302, 362 206 Z" fill="${shade(c,-.06)}"/>
     <path d="M 152 202 C 138 300, 142 420, 158 486 L 206 486 C 192 414, 190 300, 196 234 Z
              M 360 202 C 374 300, 370 420, 354 486 L 306 486 C 320 414, 322 300, 316 234 Z" fill="${c}"/>`,
   front:c=>`<path d="M 142 348 C 134 166, 190 98, 256 98 C 322 98, 378 166, 370 348
     L 342 336 C 348 258, 346 214, 344 206 L 168 206 C 166 214, 164 258, 170 336 Z" fill="${c}"/>`},

  /* --- two textured afro puffs --- */
  {n:'Afro Puffs',
   back:c=>`<g fill="${c}">
     <circle cx="150" cy="178" r="54"/><circle cx="120" cy="216" r="32"/><circle cx="124" cy="140" r="32"/>
     <circle cx="184" cy="132" r="34"/><circle cx="180" cy="224" r="32"/><circle cx="204" cy="180" r="30"/>
     <circle cx="362" cy="178" r="54"/><circle cx="392" cy="216" r="32"/><circle cx="388" cy="140" r="32"/>
     <circle cx="328" cy="132" r="34"/><circle cx="332" cy="224" r="32"/><circle cx="308" cy="180" r="30"/></g>`,
   front:c=>`<path d="M 152 262 C 146 178, 192 122, 256 122 C 320 122, 366 178, 360 262
     C 354 212, 334 184, 256 184 C 178 184, 158 212, 152 262 Z" fill="${c}"/>
     <g fill="${c}"><circle cx="206" cy="146" r="24"/><circle cx="256" cy="132" r="26"/>
     <circle cx="306" cy="146" r="24"/></g>`},

  /* --- voluminous loose ringlets --- */
  {n:'Loose Curls',
   front:c=>`<path d="M 144 268 C 134 168, 188 104, 256 104 C 324 104, 378 168, 368 268
     C 360 216, 338 182, 256 182 C 174 182, 152 216, 144 268 Z" fill="${c}"/>
     <g fill="${c}"><circle cx="178" cy="152" r="30"/><circle cx="218" cy="120" r="34"/>
     <circle cx="262" cy="110" r="36"/><circle cx="306" cy="124" r="33"/><circle cx="342" cy="158" r="29"/>
     <circle cx="156" cy="200" r="26"/><circle cx="358" cy="200" r="26"/>
     <circle cx="194" cy="188" r="24"/><circle cx="320" cy="188" r="24"/></g>
`},

  /* --- short, neat, swept, high at the temples --- */
  {n:'Tapered', hl:176,
   front:c=>`<path d="M 150 262 C 144 172, 190 112, 256 112 C 322 112, 368 172, 362 262
     C 356 212, 338 184, 292 178 C 260 173, 216 192, 188 202
     C 168 210, 156 232, 150 262 Z" fill="${c}"/>
     <path d="M 292 178 C 260 173, 216 192, 188 202 C 222 187, 262 180, 294 185 Z" fill="${shade(c,.09)}"/>`},

  /* --- short textured crop, small irregular spikes --- */
  {n:'Textured',
   front:c=>`<path d="M 148 264 C 142 186, 174 132, 210 122
     L 214 104 L 228 122 L 238 102 L 252 120 L 264 100 L 278 120 L 290 104 L 302 122 L 314 108 L 316 128
     C 344 144, 368 192, 364 264 C 356 212, 334 180, 256 180 C 178 180, 156 212, 148 264 Z" fill="${c}"/>`},

  /* ============================================================
     TEXTURED / COILY STYLES
     A fade is two shapes: the whole skull in a lightened shade (the short,
     tapered sides), then the longer hair on top in the full colour, cut off
     by a flat line-up.  `hl` sits at the line-up so the scalp fill underneath
     never peeks past it.
     ============================================================ */

  /* --- brushed 360 waves over a taper --- */
  {n:'Waves', hl:186,
   front:c=>`<path d="${FADE}" fill="${shade(c,.22)}"/>
     <path d="${LINEUP}" fill="${c}"/>
     <g fill="none" stroke="${shade(c,.15)}" stroke-width="4.4" stroke-linecap="round">
       <path d="M 178 184 Q 256 152 334 184"/>
       <path d="M 174 166 Q 256 132 338 166"/>
       <path d="M 182 148 Q 256 118 330 148"/>
       <path d="M 202 132 Q 256 110 310 132"/>
     </g>`},

  /* --- short locs, cropped just past the skull --- */
  {n:'Short Locs', hl:184,
   front:c=>{
     let s = '';
     const cx = 256, cy = 206, N = 16;
     for(let i=0;i<N;i++){
       const a  = Math.PI*1.03 + i * (Math.PI*0.94/(N-1));
       const r1 = 104 + ((i*7) % 3) * 7;
       s += `<path d="M ${(cx+Math.cos(a)*44).toFixed(1)} ${(cy+Math.sin(a)*44).toFixed(1)}
         L ${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}"
         stroke="${i%2 ? shade(c,-.07) : c}" stroke-width="17" stroke-linecap="round" fill="none"/>`;
     }
     return `<path d="${CAP}" fill="${c}"/>${s}`;
   }},

  /* --- locs grown out past the shoulders --- */
  {n:'Long Locs', hl:184,
   back:c=>{
     let s = '';
     for(let i=0;i<9;i++){
       const x = 154 + i*26, len = 400 + ((i*11) % 4) * 26;
       const sway = ((i % 2) ? 10 : -10) + (x - 256) * 0.10;
       s += `<path d="M ${x} 200 C ${x+sway} 300, ${x-sway} 380, ${(x+sway*1.4).toFixed(1)} ${len}"
         stroke="${i%2 ? shade(c,-.06) : c}" stroke-width="21" stroke-linecap="round" fill="none"/>`;
     }
     return s;
   },
   front:c=>{
     let s = '';
     const cx = 256, cy = 208, N = 13;
     for(let i=0;i<N;i++){
       const a  = Math.PI*1.06 + i * (Math.PI*0.88/(N-1));
       const r1 = 100 + ((i*5) % 3) * 6;
       s += `<path d="M ${(cx+Math.cos(a)*42).toFixed(1)} ${(cy+Math.sin(a)*42).toFixed(1)}
         L ${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}"
         stroke="${i%2 ? shade(c,-.06) : c}" stroke-width="18" stroke-linecap="round" fill="none"/>`;
     }
     /* two locs falling in front of the shoulders, framing the face */
     s += `<path d="M 168 238 C 152 300, 152 360, 162 418" stroke="${c}" stroke-width="20"
         stroke-linecap="round" fill="none"/>
       <path d="M 344 238 C 360 300, 360 360, 350 418" stroke="${shade(c,-.06)}" stroke-width="20"
         stroke-linecap="round" fill="none"/>`;
     return `<path d="${CAP}" fill="${c}"/>${s}`;
   }},

  /* --- dense coils cropped close, a rounded natural silhouette --- */
  {n:'Coily Crop', hl:190,
   front:c=>{
     /* The outline is a ring of coils rather than a curve, and the inside is
        packed with more of them in a lighter shade so the crop reads as
        texture instead of a helmet.  Both rings are laid out arithmetically
        so the same Mii draws the same way every time. */
     const ring = (n, rad, squash, cy, sizes, step) => {
       let out = '';
       for(let i=0;i<n;i++){
         const a = Math.PI*1.02 + i * (Math.PI*0.96/(n-1));
         const r = rad + ((i*step) % 4) * 3;
         out += `<circle cx="${(256+Math.cos(a)*r).toFixed(1)}"
           cy="${(cy+Math.sin(a)*r*squash).toFixed(1)}" r="${sizes[i % sizes.length]}"/>`;
       }
       return out;
     };
     return `<path d="M 142 272 C 134 178, 186 110, 256 110 C 326 110, 378 178, 370 272
       C 362 216, 338 188, 256 188 C 174 188, 150 216, 142 272 Z" fill="${c}"/>
       <g fill="${c}">${ring(26, 114, .86, 200, [14,17,15], 7)}</g>
       <g fill="${shade(c,.08)}">${ring(19, 76, .84, 198, [11,14,12], 5)}</g>
       <g fill="${shade(c,.05)}">${ring(13, 42, .8, 196, [10,12], 3)}</g>`;
   }},

  /* --- a bob grown out to the collarbone, waved --- */
  {n:'Wavy Bob',
   back:c=>`<path d="M 146 216 C 122 300, 124 380, 140 434
       Q 169 458 198 436 Q 227 458 256 438 Q 285 458 314 436 Q 343 458 372 434
       C 388 380, 390 300, 366 216 Z" fill="${shade(c,-.06)}"/>`,
   /* The cap, then a waved strand down each side.  Front hair is drawn over the
      body, so these fall in front of the shoulders — which is the only place
      the wave is actually visible; a hem alone sits behind the shirt. */
   front:c=>{
     /* Tapered to a point up under the cap so the lock falls out of the hair
        rather than starting at a flat edge partway down the cheek. */
     const strand = (x, dir) => `<path d="M ${x + dir*12} 190
       Q ${x - dir*17} 296 ${x + dir*5} 342 Q ${x + dir*23} 388 ${x} 432
       L ${x + dir*48} 436
       Q ${x + dir*63} 388 ${x + dir*47} 342 Q ${x + dir*33} 288 ${x + dir*40} 236
       C ${x + dir*34} 212, ${x + dir*26} 194, ${x + dir*12} 190 Z"
       fill="${c}"/>`;
     return `<path d="M 140 302 C 130 168, 190 98, 256 98 C 322 98, 382 168, 372 302
         C 364 220, 344 180, 256 180 C 168 180, 148 220, 140 302 Z" fill="${c}"/>
       ${strand(140, 1)}${strand(372, -1)}
       <path d="M 166 190 C 202 162, 300 158, 344 184 C 300 170, 210 174, 166 190 Z"
         fill="${shade(c,.09)}"/>`;
   }},

  /* --- big ringlets, falling well past the shoulders --- */
  {n:'Big Curls', hl:188,
   back:c=>{
     /* A filled mass so no floor shows through the gaps, then ringlets down
        both edges to break the silhouette.  Everything is laid out from the
        index so the same Mii draws the same way every time. */
     let curls = '';
     for(let i = 0; i < 10; i++){
       const y = 222 + i*32;
       const w = 112 + Math.sin(i*0.62) * 20;          // the mass bells out at the chest
       const r = 27 + ((i*5) % 3) * 6;
       curls += `<circle cx="${(256-w).toFixed(1)}" cy="${y}" r="${r}"/>`
             +  `<circle cx="${(256+w).toFixed(1)}" cy="${y}" r="${r}"/>`
             +  `<circle cx="${(256-w+40).toFixed(1)}" cy="${y+15}" r="${r*0.78}"/>`
             +  `<circle cx="${(256+w-40).toFixed(1)}" cy="${y+15}" r="${r*0.78}"/>`;
     }
     return `<path d="M 152 208 C 116 300, 118 424, 148 502 L 364 502
         C 394 424, 396 300, 360 208 Z" fill="${shade(c,-.09)}"/>
       <g fill="${shade(c,-.04)}">${curls}</g>`;
   },
   /* Front hair draws over the body, so a curl put here falls in front of the
      shoulder where it can be seen; one left in the back panel is behind the
      shirt. */
   front:c=>{
     let crown = '', side = '';
     /* The crown is deliberately the calmest part: shallower ringlets sitting
        closer in, so the volume is there but the top reads round rather than
        knobbly, and the curl proper belongs to the fall. */
     for(let i = 0; i < 11; i++){                      // ringlets around the hairline
       const a = Math.PI*1.04 + i * (Math.PI*0.92/10);
       const r = 116 + ((i*7) % 3) * 4;
       crown += `<circle cx="${(256+Math.cos(a)*r).toFixed(1)}"
         cy="${(230+Math.sin(a)*r*0.86).toFixed(1)}" r="${20 + ((i*5)%3)*3}"/>`;
     }
     for(let i = 0; i < 5; i++){                       // and a fall down each side
       const y = 268 + i*40;
       const x = 150 - Math.sin(i*0.8)*12;
       const r = 26 + ((i*3) % 2) * 5;
       side += `<circle cx="${x.toFixed(1)}" cy="${y}" r="${r}"/>`
            +  `<circle cx="${(512-x).toFixed(1)}" cy="${y}" r="${r}"/>`;
     }
     return `<path d="M 146 268 C 136 168, 190 104, 256 104 C 322 104, 376 168, 366 268
         C 358 214, 336 184, 256 184 C 176 184, 154 214, 146 268 Z" fill="${c}"/>
       <g fill="${c}">${crown}${side}</g>`;
   }},

  /* --- long and centre parted, one soft layer breaking across each side --- */
  {n:'Layered', hl:158,
   back:c=>`<path d="M 150 206 C 132 310, 138 434, 156 500 L 356 500
     C 374 434, 380 310, 362 206 Z" fill="${shade(c,-.07)}"/>
     <path d="M 152 202 C 134 306, 138 428, 156 496 L 212 496 C 196 424, 192 304, 198 232 Z
              M 360 202 C 378 306, 374 428, 356 496 L 300 496 C 316 424, 320 304, 314 232 Z" fill="${c}"/>`,
   front:c=>{
     /* Tapered to a point up inside the cap, so the lock falls out of the hair
        instead of starting at a flat edge halfway down the cheek. */
     const side = `<path d="M 170 188 C 154 224, 149 302, 156 378
       C 160 406, 166 420, 172 428 C 180 394, 186 318, 184 250
       C 181 214, 176 196, 170 188 Z" fill="${shade(c,.1)}"/>`;
     const mirror = d => `<g transform="translate(512,0) scale(-1,1)">${d}</g>`;
     return `<path d="M 142 330 C 132 164, 190 98, 256 98 C 322 98, 380 164, 370 330
       C 362 252, 350 210, 326 196 C 302 184, 280 190, 256 190
       C 232 190, 210 184, 186 196 C 162 210, 150 252, 142 330 Z" fill="${c}"/>
       <path d="M 256 100 L 256 190" stroke="${shade(c,-.16)}" stroke-width="5"
         stroke-linecap="round" fill="none"/>` + side + mirror(side);
   }},

  /* --- two long tight plaits either side of a hard centre parting --- */
  {n:'Braids', hl:164,
   mid:c=>{
     const plait = (bx, dir) => {
       /* Both ties overlap the strands they hold, or they read as floating. */
       let s = `<rect x="${bx-19}" y="296" width="38" height="22" rx="9" fill="${shade(c,-.2)}"/>`;
       for(let i=0;i<12;i++){
         const y  = 326 + i*17;
         const rx = 19 - i*0.4;                      // barely tapers: a tight, even plait
         const t  = (i % 2 ? 1 : -1) * dir;
         const cx = bx + t*4;
         s += `<ellipse cx="${cx.toFixed(1)}" cy="${y}" rx="${rx.toFixed(1)}" ry="10.5"
                 transform="rotate(${t*19} ${cx.toFixed(1)} ${y})"
                 fill="${i % 2 ? shade(c,-.13) : c}"/>`;
       }
       return s + `<rect x="${bx-12}" y="516" width="24" height="13" rx="6.5" fill="${shade(c,-.2)}"/>`;
     };
     return plait(150, 1) + plait(362, -1);
   },
   front:c=>`<path d="M 140 320 C 130 160, 190 96, 256 96 C 322 96, 382 160, 372 320
     C 366 250, 354 206, 330 192 C 304 178, 280 186, 256 186
     C 232 186, 208 178, 182 192 C 158 206, 146 250, 140 320 Z" fill="${c}"/>
     <path d="M 256 98 L 256 186" stroke="${shade(c,-.2)}" stroke-width="5.5"
       stroke-linecap="round" fill="none"/>`}
];

/* Styles that should not get the soft highlight across the crown. */
const NO_GLOSS = new Set(['Bald','Mohawk','Slick','Side Part','Afro Puffs','Loose Curls','Tapered',
  'Waves','Short Locs','Long Locs']);
/* Styles that show the skull on purpose, so it is not filled in underneath. */
const BARE_SCALP = new Set(['Bald','Mohawk']);
