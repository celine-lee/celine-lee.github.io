/* ============================================================
   HANDS — nameplates, and picking a Mii up
   ============================================================ */

/* ---------- nameplate ---------- */
const plateEl = $('#plate');
let plateFor = null, plateUntil = 0;

function showPlate(p){
  if(!p){ plateFor = null; plateEl.classList.remove('on'); return; }
  plateFor = p;
  plateUntil = performance.now() + 5000;
  plateEl.textContent = p.entry.name || 'Mii';
  plateEl.classList.add('on');
}
function trackPlate(now){
  if(!plateFor) return;
  if(now > plateUntil && plateFor.state !== 'carry'){ showPlate(null); return; }
  const p = plateFor;
  plateEl.style.left = p.x.toFixed(1) + 'px';
  plateEl.style.top  = (p.y - heightOf(p) - 10).toFixed(1) + 'px';
}

/* ---------- press and hold to pick a Mii up ---------- */
const HOLD_MS = 220;
let held = null, holdTimer = 0, carried = null;

function pickUp(p){
  carried = p;
  p.state = 'carry';
  p.swing = 1;
  p.g.classList.add('carried');
  $('#stage').classList.add('carrying');
  crowdEl.appendChild(p.g);                 // whoever is held is held in front
  showPlate(p);
}
function dropCarried(){
  if(!carried) return;
  const p = carried;
  carried = null;
  p.g.classList.remove('carried');
  $('#stage').classList.remove('carrying');
  p.state = lining ? 'line' : 'idle';
  p.arrived = false;
  p.timer = 0.5 + Math.random()*1.5;
  p.y = clamp(p.y, GROUND_TOP(), GROUND_BOT());
  plateUntil = performance.now() + 5000;
}

const personAt = e => {
  const g = e.target.closest('.mii');
  return g && people.find(p => p.g === g);
};
function carryTo(cx, cy){
  if(!carried) return;
  carried.x = cx;
  carried.y = cy + heightOf(carried) * 0.72;   // held from above, feet dangling
}

crowdEl.addEventListener('pointerdown', e=>{
  const p = personAt(e); if(!p) return;
  e.preventDefault();
  crowdEl.setPointerCapture(e.pointerId);
  held = p;
  showPlate(p);
  clearTimeout(holdTimer);
  holdTimer = setTimeout(()=>{ if(held === p){ pickUp(p); carryTo(e.clientX, e.clientY); } }, HOLD_MS);
});

crowdEl.addEventListener('pointermove', e=>{
  if(carried){ carryTo(e.clientX, e.clientY); return; }
  if(held) return;                              // a press that has not become a carry yet
  const p = personAt(e);
  if(p && p !== plateFor) showPlate(p);
});

crowdEl.addEventListener('pointerleave', ()=>{
  if(!carried && plateFor) plateUntil = Math.min(plateUntil, performance.now() + 900);
});

function endPointer(){
  clearTimeout(holdTimer);
  held = null;
  dropCarried();
}
crowdEl.addEventListener('pointerup', endPointer);
crowdEl.addEventListener('pointercancel', endPointer);
