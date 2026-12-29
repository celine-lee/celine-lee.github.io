/* ============================================================
   THE WHISTLE
   One blow calls the whole plaza in to stand in rows, sorted by name, back row
   first so the alphabet reads the way a class photo does.  They hold the line
   for a few seconds and then go back to wandering.
   ============================================================ */
const LINE_SPEED = 260;      // px/s, a good deal faster than a stroll
const LINE_HOLD  = 5000;     // how long the rows stand once everybody is in
const LINE_GIVEUP = 9000;    // ...and the longest anyone is waited for

const whistleEl = $('#whistle');
let lining = false, holdFrom = 0, calledAt = 0;

function formation(n){
  const cols = Math.max(3, Math.min(n, Math.round(Math.sqrt(n * 2.4))));
  const rows = Math.ceil(n / cols);
  const gapX = Math.min(W * 0.82 / cols, 150);
  const backY  = H * (rows > 1 ? 0.40 : 0.60);
  const frontY = H * 0.80;
  const spots = [];
  for(let i = 0; i < n; i++){
    const r = Math.floor(i / cols);
    const inRow = Math.min(cols, n - r*cols);        // a short last row still centres
    const c = i - r*cols;
    spots.push({
      x: W/2 + (c - (inRow - 1)/2) * gapX,
      y: rows > 1 ? backY + (frontY - backY) * (r/(rows - 1)) : backY
    });
  }
  return spots;
}

function callEveryone(){
  if(lining || !people.length) return;
  lining = true;
  holdFrom = 0;
  calledAt = performance.now();
  whistleEl.classList.add('on');

  const queue = people.slice().sort((a,b)=>
    (a.entry.name||'').localeCompare(b.entry.name||'', undefined, {sensitivity:'base'}));
  const spots = formation(queue.length);
  queue.forEach((p, i)=>{
    p.tx = spots[i].x;
    p.ty = spots[i].y;
    p.arrived = false;
    if(p.state !== 'carry') p.state = 'line';        // whoever is held keeps being held
  });
}

function dismiss(){
  lining = false;
  whistleEl.classList.remove('on');
  for(const p of people){
    if(p.state !== 'line') continue;
    p.state = 'idle';
    p.timer = 0.2 + Math.random()*1.2;               // they break rank raggedly
    p.arrived = false;
  }
}

/* Watched once a frame: fall in, hold, fall out. */
function tickWhistle(now){
  if(!lining) return;
  if(!holdFrom){
    const waiting = people.filter(p => p.state === 'line');
    if((waiting.length && waiting.every(p => p.arrived)) || now - calledAt > LINE_GIVEUP){
      holdFrom = now;
    }
    return;
  }
  if(now - holdFrom > LINE_HOLD) dismiss();
}

whistleEl.addEventListener('click', callEveryone);
