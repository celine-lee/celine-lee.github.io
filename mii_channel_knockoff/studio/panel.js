/* ============================================================
   THE PANEL — tabs, option tiles, swatches and sliders
   ============================================================ */
const $ = s => document.querySelector(s);
const tabsEl = $('#tabs'), panelEl = $('#panel');
const PER_PAGE = 6;
let mii = DEFAULT();                    // the one being edited
let active = 0, sub = 0, page = 0;      // which tab, which grid on it, which page of that grid

function thumb(path, idx, view, selected){
  const t = structuredClone(mii);
  set(t, path, idx);
  return `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svgMii(t, selected ? 2 : 1, path.split('.')[0])}</svg>`;
}

const esc = v => String(v==null?'':v).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const opts = (n, sel) => Array.from({length:n}, (_,i)=>
  `<option value="${i+1}"${i+1===sel?' selected':''}>${String(i+1).padStart(2,'0')}</option>`).join('');

function profileHTML(){
  return `<div class="profile">
    <div class="pf s5"><span class="lab">Nickname</span>
      <input class="field" id="pfName" maxlength="16" value="${esc(mii.name)}" aria-label="Nickname"></div>

    <div class="pf s1"><span class="lab">Favorite?</span>
      <button class="field fav-btn${mii.favorite?' on':''}" data-pf="favorite"
        aria-pressed="${mii.favorite}" aria-label="Favorite"><span class="star">${SI.star}</span></button></div>

    <div class="pf s3"><span class="lab">Outfit</span>
      <button class="field" data-pf="outfit" aria-pressed="${mii.body.dress}"
        aria-label="Outfit">${mii.body.dress ? 'Dress' : 'Pants'}</button></div>

    <div class="pf s3"><span class="lab">Birthday</span>
      <div class="bday">
        <select class="field" data-pf="bm" aria-label="Birth month">${opts(12, mii.birthday.m)}</select>
        <span class="slash">/</span>
        <select class="field" data-pf="bd" aria-label="Birth day">${opts(31, mii.birthday.d)}</select>
      </div></div>

    <div class="pf s3"><span class="lab">Favorite Color</span>
      <div class="favgrid">${SHIRTC.map((c,i)=>
        `<button class="fav${i===mii.body.color?' on':''}" data-set="body.color" data-val="${i}"
           style="background:${c}" aria-label="Favourite colour ${i+1}"></button>`).join('')}</div></div>

    <div class="pf s3 pf--fill"><span class="lab">Mingle</span>
      <button class="field" data-pf="mingle" aria-pressed="${mii.mingle}" aria-label="Mingle">${mii.mingle?'On':'Off'}</button></div>
  </div>`;
}

function activeGrids(){
  return TABS[active].sections.filter(x =>
    (x.t === 'grid' || x.t === 'multi') && (!x.when || x.when(mii, sub)));
}
function syncPage(){
  const gs = activeGrids()[sub];
  page = (gs && gs.t === 'grid') ? Math.floor(get(mii, gs.path) / PER_PAGE) : 0;
}

/* Preview a single piece with the rest cleared, so each tile reads on its own. */
function jewelThumb(path, view, selected){
  const t = structuredClone(mii);
  JEWEL_KEYS.forEach(k => t.jewel[k] = false);
  set(t, path, true);
  t.hair.style = 0;                 // bare head, or hair hides the ears in the tile
  t.hat.style  = 0;
  return `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svgMii(t, selected ? 2 : 1, 'jewel')}</svg>`;
}

function drawTabs(){
  tabsEl.innerHTML = TABS.map((t,i)=>
    `<button class="tab ${i===active?'on':''}" data-tab="${i}" title="${t.label}"
       aria-label="${t.label}" aria-pressed="${i===active}">${t.icon}</button>`).join('');
}

function drawPanel(){
  const tab = TABS[active];
  if(tab.sections[0] && tab.sections[0].t === 'profile'){
    panelEl.innerHTML = `<div class="tray tray--full"><div class="tray-main">${profileHTML()}</div></div>`;
    return;
  }
  const grids = activeGrids();
  if(sub >= grids.length) sub = 0;
  let main = '', side = '';   // main = option picker (left); side = colours + sliders (right)

  if(grids.length > 1)
    main += `<div class="subs">` + grids.map((gs,i)=>
      `<button class="sub${i===sub?' on':''}" data-sub="${i}" title="${gs.title}"
         aria-label="${gs.title}">${gs.icon || SEC_IC[gs.path] || SI.small}</button>`).join('') + `</div>`;

  const gs = grids[sub];
  if(gs){
    const multi = gs.t === 'multi';
    const cur   = multi ? null : get(mii, gs.path);
    const pages = Math.ceil(gs.items.length / PER_PAGE);
    if(page >= pages) page = 0;
    const start = page * PER_PAGE;
    main += `<div class="box"><div class="pager">`
      + `<button class="pg" data-page="-1" aria-label="Previous options">${chev('<path d="M15 4l-8 8 8 8"/>')}</button>`
      + `<div class="grid">`
      + gs.items.slice(start, start + PER_PAGE).map((it,k)=>{
          const i = start + k;
          if(multi){
            const on = !!get(mii, it.path);
            return `<button class="tile${on?' on':''}" data-toggle="${it.path}" aria-pressed="${on}"
              title="${it.n}" aria-label="${it.n}">${jewelThumb(it.path, it.view || gs.view || tab.view, on)}</button>`;
          }
          return `<button class="tile${i===cur?' on':''}" data-set="${gs.path}" data-val="${i}"
            title="${it.n}" aria-label="${it.n}">${thumb(gs.path, i, gs.view || tab.view, i===cur)}</button>`;
        }).join('')
      + `</div>`
      + `<button class="pg" data-page="1" aria-label="Next options">${chev('<path d="M9 4l8 8-8 8"/>')}</button>`
      + `</div>`
      + `<div class="dots">` + Array.from({length: pages}, (_,d)=>
          `<span class="dot${d===page?' on':''}"></span>`).join('') + `</div></div>`;
  }

  for(const sec of tab.sections){
    if(sec.when && !sec.when(mii, sub)) continue;

    if(sec.t === 'sliders'){
      side += `<div class="sliders${sec.big ? ' big' : ''}">` + sec.items.map(([path,label,min,max,step])=>{
        const v = get(mii, path), pct = ((v-min)/(max-min)*100).toFixed(1), [l,r] = caps(path);
        return `<div class="slider" title="${label}">
            <span class="cap">${l}</span>
            <input type="range" min="${min}" max="${max}" step="${step}" value="${v}"
                   data-range="${path}" aria-label="${label}" style="--p:${pct}%">
            <span class="cap">${r}</span>
          </div>`;
      }).join('') + `</div>`;
    }

    if(sec.t === 'toggles'){
      side += `<div class="toggles">` + sec.items.map(([path,label])=>
        `<button class="toggle${get(mii,path)?' on':''}" data-toggle="${path}"
           title="${label}" aria-label="${label}">${TOG_IC[path] || SI.mark}</button>`).join('')
        + `</div>`;
    }

    if(sec.t === 'colors'){
      const list = typeof sec.list === 'function' ? sec.list(mii) : sec.list;
      const cur = get(mii, sec.path);
      const custom = typeof cur === 'string';
      side += `<div class="swatches">`
           +  list.map((c,i)=>
                `<button class="sw${!custom && i===cur ? ' on' : ''}" data-set="${sec.path}" data-val="${i}"
                   style="background:${c}" title="${sec.title}" aria-label="${sec.title} ${i+1}"></button>`).join('')
           +  `<label class="sw wheel${custom ? ' on' : ''}" title="${sec.title} — custom colour">
                 <input type="color" data-wheel="${sec.path}" value="${custom ? cur : pick(list, cur)}"
                        aria-label="${sec.title} colour picker"></label>`
           +  `</div>`;
    }
  }

  panelEl.innerHTML = `<div class="tray${main ? '' : ' tray--full'}">`
    + (main ? `<div class="tray-main">${main}</div>` : '')
    + (side ? `<aside class="tray-side"><div class="box side-stack">${side}</div></aside>` : '')
    + `</div>`;
}

/* ---------- events ---------- */
tabsEl.addEventListener('click', e=>{
  const b = e.target.closest('[data-tab]'); if(!b) return;
  if(+b.dataset.tab === active) return;
  active = +b.dataset.tab; sub = 0; syncPage(); drawTabs(); drawPanel(); zoomTo(true);
});

panelEl.addEventListener('click', e=>{
  const sw = e.target.closest('[data-sub]');
  if(sw){ sub = +sw.dataset.sub; syncPage(); drawPanel(); return; }
  const pg = e.target.closest('[data-page]');
  if(pg){
    const gs = activeGrids()[sub]; if(!gs) return;
    const pages = Math.ceil(gs.items.length / PER_PAGE);
    page = (page + (+pg.dataset.page) + pages) % pages;
    drawPanel(); return;
  }
  const t = e.target.closest('[data-set]');
  if(t){ set(mii, t.dataset.set, +t.dataset.val); drawPanel(); draw(); return; }
  const g = e.target.closest('[data-toggle]');
  if(g){ set(mii, g.dataset.toggle, !get(mii, g.dataset.toggle)); drawPanel(); draw(); return; }
  const pf = e.target.closest('[data-pf]');
  if(pf){
    const k = pf.dataset.pf;
    if(k === 'favorite') mii.favorite = !mii.favorite;
    if(k === 'mingle')   mii.mingle   = !mii.mingle;
    if(k === 'outfit')   mii.body.dress = !mii.body.dress;
    if(k === 'favorite' || k === 'mingle' || k === 'outfit'){ drawPanel(); draw(); }
  }
});

panelEl.addEventListener('input', e=>{
  const w = e.target.closest('[data-wheel]');
  if(w){ set(mii, w.dataset.wheel, w.value); draw(); return; }
  if(e.target.id === 'pfName'){ mii.name = e.target.value; persist(); return; }
  const r = e.target.closest('[data-range]'); if(!r) return;
  const v = +r.value;
  set(mii, r.dataset.range, v);
  r.style.setProperty('--p', ((v - +r.min) / (+r.max - +r.min) * 100).toFixed(1) + '%');
  draw();
});
panelEl.addEventListener('change', e=>{
  if(e.target.closest('[data-wheel]')){ drawPanel(); return; }
  const b = e.target.closest('[data-pf]');
  if(b && b.dataset.pf === 'bm'){ mii.birthday.m = +b.value; persist(); return; }
  if(b && b.dataset.pf === 'bd'){ mii.birthday.d = +b.value; persist(); return; }
  if(e.target.closest('[data-range]')) drawPanel();
});
