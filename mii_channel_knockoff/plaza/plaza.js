/* ============================================================
   MII PLAZA — the stage, the frame loop, and starting up
   The stage is the visible 70% of a larger roaming area, so Miis
   can wander off-screen for a while and come back.
   ============================================================ */

const VISIBLE = 0.7;      // share of the roam area you can actually see
const SEED    = 20260827; // only for where the crowd starts standing

let W = 0, H = 0, MX = 0, MY = 0;        // stage size, and how far the roam area over-hangs it
let people = [];                          // everybody, as made by makePerson()

function layout(){
  W = window.innerWidth; H = window.innerHeight;
  MX = W * (1/VISIBLE - 1) / 2;
  MY = H * (1/VISIBLE - 1) / 2;
  drawFloor(W, H);
  crowdEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
}

/* Painter's order: whoever is standing further back is drawn first. */
let sortT = 0;
function resort(){
  const order = people.slice().sort((a,b)=>a.y-b.y);
  for(const p of order) if(p !== carried) crowdEl.appendChild(p.g);
  if(carried) crowdEl.appendChild(carried.g);
}

let last = 0;
function frame(now){
  const dt = Math.min(0.05, (now - last)/1000 || 0);
  last = now;
  for(const p of people) step(p, dt);
  tickWhistle(now);
  trackPlate(now);
  if(now - sortT > 400){ sortT = now; resort(); }
  requestAnimationFrame(frame);
}

/* ---------- go ---------- */
layout();
loadCommitted().then(()=>{
  const rand = rngFrom(SEED ^ 0x9e37);
  people = mergedRoster().map(entry => makePerson(entry, rand));
  resort();
  requestAnimationFrame(now=>{ last = now; frame(now); });
});

let resizeT = 0;
window.addEventListener('resize', ()=>{
  clearTimeout(resizeT);
  resizeT = setTimeout(()=>{
    const ox = W, oy = H;
    layout();
    for(const p of people){ p.x *= W/ox || 1; p.y *= H/oy || 1; }
  }, 150);
});
