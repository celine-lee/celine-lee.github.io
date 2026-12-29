/* ============================================================
   THE STUDIO — the Mii on the stage, saving it, and starting up
   ============================================================ */
const svgEl = $('#mii');

/* ---------- framing follows the tab: head for face parts, body for the rest ---------- */
const HEAD_TABS = new Set(['face','hair','brows','eyes','nose','mouth']);
const HEAD_VB = [80, 64, 352, 414];
const targetVB = () => HEAD_TABS.has(TABS[active].id)
  ? HEAD_VB.slice()
  : [56, 34, 400, bodyGeom(mii).bottom - 34];
const applyVB = v => svgEl.setAttribute('viewBox', v.map(n=>Math.round(n*100)/100).join(' '));

let vbCur = null, vbRAF = 0, vbAnimating = false;
function zoomTo(animate){
  const to = targetVB();
  if(!animate || !vbCur){ vbCur = to; vbAnimating = false; applyVB(vbCur); return; }
  cancelAnimationFrame(vbRAF);
  const from = vbCur.slice(), t0 = performance.now(), DUR = 300;
  vbAnimating = true;
  const step = now => {
    const k = Math.min(1, (now - t0) / DUR);
    const e = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2;
    vbCur = from.map((v,i) => v + (to[i]-v) * e);
    applyVB(vbCur);
    if(k < 1) vbRAF = requestAnimationFrame(step); else vbAnimating = false;
  };
  vbRAF = requestAnimationFrame(step);
}

function draw(){
  uidN = 0;
  svgEl.innerHTML = svgMii(mii);
  if(!vbAnimating) zoomTo(false);
  persist();
}
function drawAll(){ drawTabs(); drawPanel(); draw(); }

/* ---------- surprise me ---------- */
$('#btnRandom').addEventListener('click', ()=>{
  const keep = {name:mii.name, favorite:mii.favorite,
                mingle:mii.mingle, birthday:mii.birthday};
  mii = Object.assign(randomMii(), keep);
  mii.body.pants = DEFAULT().body.pants;
  mii.body.shoes = DEFAULT().body.shoes;
  drawAll();
});

/* ---------- export ---------- */
$('#btnSave').addEventListener('click', ()=>{
  const vb = svgEl.getAttribute('viewBox').split(' ').map(Number);
  const scale = 2.2, W = Math.round(vb[2]*scale), H = Math.round(vb[3]*scale);
  const src = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb.join(' ')}">${svgEl.innerHTML}</svg>`;
  const url = URL.createObjectURL(new Blob([src], {type:'image/svg+xml;charset=utf-8'}));
  const img = new Image();
  img.onload = ()=>{
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0,0,W,H);
    x.drawImage(img,0,0,W,H);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.download = (mii.name || 'mii').replace(/[^\w\-]+/g,'_') + '.png';
    a.href = c.toDataURL('image/png'); a.click();
  };
  img.onerror = ()=>{ URL.revokeObjectURL(url); alert('Could not export this Mii.'); };
  img.src = url;
});

/* ---------- persistence ---------- */
function persist(){ try{ localStorage.setItem('mii.studio.v2', JSON.stringify(mii)); }catch{} }
function restore(){
  try{
    const raw = localStorage.getItem('mii.studio.v2'); if(!raw) return;
    const saved = JSON.parse(raw), d = DEFAULT();
    for(const k in d){
      if(saved[k] == null) continue;
      mii[k] = (d[k] && typeof d[k] === 'object') ? Object.assign({}, d[k], saved[k]) : saved[k];
    }
    clampIndices();
  }catch{}
}

/* A save from an older build can hold a style or colour index that no longer
   exists (the nose list shrank, for one). Pull every index back in range. */
function clampIndices(){
  const fix = (path, list) => {
    const v = get(mii, path);
    if(typeof v === 'string') return;                 // a wheel colour, not an index
    set(mii, path, Math.min(Math.max(0, Math.round(+v) || 0), list.length - 1));
  };
  fix('skin', SKINS);              fix('face.shape', FACES);
  fix('hair.style', HAIRS);        fix('hair.color', HAIRC);
  fix('brows.style', BROWS);       fix('brows.color', HAIRC);
  fix('eyes.style', EYES);         fix('eyes.color', EYEC);
  fix('nose.style', NOSES);
  fix('mouth.style', MOUTHS);      fix('mouth.color', MOUTHC);
  fix('beard.must', MUSTACHES);    fix('beard.style', BEARDS);   fix('beard.color', HAIRC);
  fix('glasses.style', GLASSES);   fix('glasses.color', GLASSC);
  fix('hat.style', HATS);          fix('hat.color', HATC);
  fix('jewel.color', JEWELC);   fix('mole.color', moleColors(mii));
  fix('body.color', SHIRTC);       fix('body.pants', PANTSC);    fix('body.shoes', SHOEC);
}

/* ---------- go ---------- */
$('#btnRandom').innerHTML = SI.dice;
$('#btnSave').innerHTML   = SI.save;
$('#btnExport').innerHTML = SI.send;
$('#btnPlaza').innerHTML = $('#sendPlazaIc').innerHTML = SI.people;

restore();
syncPage();
drawAll();
loadCommitted();          // so a nickname a resident already holds is refused
