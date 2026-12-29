/* ============================================================
   PLAZA ROSTER

   The plaza is fed from two places:

   * plaza.json, committed to the repo — the curated residents. Everybody
     who loads the site sees these, and nothing in the browser can remove
     them; they are edited by changing the file and pushing.
   * localStorage — the Miis this one visitor has sent over from the studio.
     They live in that visitor's browser only, so sending a Mii also copies
     a submission code to paste into plaza.json to make it permanent.

   Each entry is {id, name, mii}; the nickname is the id, and a nickname
   already taken by a resident or a local Mii cannot be used again.
   ============================================================ */
const PLAZA_KEY  = 'mii.plaza.roster.v1';
const PLAZA_FILE = 'plaza.json';

const rosterKey = name => String(name || '').trim().toLowerCase();

/* ---- the committed residents ---- */
let COMMITTED = [];

function normEntry(e, committed){
  const name = String(e && e.name || '').trim();
  if(!name || !e.mii) return null;
  return {id: rosterKey(name), name, mii: e.mii, sent: !!(e && e.sent), committed: !!committed};
}

/* Falls back to an empty list when plaza.json cannot be read — opening the
   page straight off disk, say — so the plaza still works locally.

   GitHub Pages serves the roster with a ten-minute max-age, so for that long
   after a merge the edge keeps handing back the old one and a newly admitted
   Mii is nowhere to be seen.  cache:'no-cache' only revalidates, and the edge
   answers the revalidation from the very copy that is stale — so ask for a URL
   it has not cached instead.  A minute's granularity keeps a page that loads
   the roster twice from fetching it twice. */
async function loadCommitted(url = PLAZA_FILE){
  try{
    const bust = `${url}${url.includes('?') ? '&' : '?'}v=${Math.floor(Date.now() / 60000)}`;
    const res = await fetch(bust, {cache:'no-cache'});
    if(!res.ok) throw new Error(res.status);
    const data = await res.json();
    COMMITTED = (Array.isArray(data) ? data : []).map(e => normEntry(e, true)).filter(Boolean);
  }catch{
    COMMITTED = [];
  }
  return COMMITTED;
}

/* ---- this visitor's own Miis ---- */
function loadRoster(){
  try{
    const r = JSON.parse(localStorage.getItem(PLAZA_KEY));
    return Array.isArray(r) ? r.map(e => normEntry(e, false)).filter(Boolean) : [];
  }catch{ return []; }
}
function saveRoster(list){
  try{
    localStorage.setItem(PLAZA_KEY,
      JSON.stringify(list.map(({id,name,mii,sent}) => ({id,name,mii,sent: !!sent}))));
  }catch{}
}

/* Residents first; a local Mii whose nickname a resident already holds is
   dropped, so the committed file always wins. */
function mergedRoster(){
  const seen = new Set(COMMITTED.map(e => e.id));
  const out  = COMMITTED.slice();
  for(const e of loadRoster()) if(!seen.has(e.id)){ seen.add(e.id); out.push(e); }
  /* Never show an empty plaza: if plaza.json could not be read and this
     visitor has sent nobody over, Celine stands in for it. */
  if(!out.length){
    const mii = CELINE();
    out.push({id:'celine', name:'Celine', mii, committed:true});
  }
  return out;
}

function rosterAdd(m){
  const name = String(m.name || '').trim();
  if(!name) return {ok:false, reason:'noname'};
  const id = rosterKey(name);
  if(COMMITTED.some(e => e.id === id)) return {ok:false, reason:'resident', name};
  const list = loadRoster();
  if(list.some(e => e.id === id))      return {ok:false, reason:'duplicate', name};
  list.push({id, name, mii: structuredClone(m)});
  saveRoster(list);
  return {ok:true, id, name};
}

/* Did the postbox actually take this one?  A Mii that was added here but never
   accepted — the postbox was down, or busy — has to be allowed another run at
   it, or one failed send would lock that nickname out of this browser for good.
   Only a Mii that really went through counts as a double-submit. */
function rosterSent(name){
  const id = rosterKey(name);
  return loadRoster().some(e => e.id === id && e.sent);
}
function rosterMarkSent(name){
  const id   = rosterKey(name);
  const list = loadRoster();
  const hit  = list.find(e => e.id === id);
  if(hit){ hit.sent = true; saveRoster(list); }
}
/* The nickname turned out to belong to somebody else, so this browser should
   not go on claiming it either. */
function rosterRemove(name){
  const id = rosterKey(name);
  saveRoster(loadRoster().filter(e => e.id !== id));
}

/* ---- sending a Mii on for real ----
   The plaza is fed by one file per Mii in _data/plaza/, so a submission is just
   that file's contents. The studio copies it to the clipboard and the visitor
   passes it on however they like; Celine saves it into the folder and pushes. */
function submissionCode(m){
  const name = String(m.name || '').trim();
  return JSON.stringify({id: rosterKey(name), name, mii: m}, null, 2);
}

/* ---- the postbox ----
   A small service that takes a Mii and opens the pull request itself, so a
   visitor needs nothing but this page.  Empty means there is no postbox and the
   studio hands back the code to paste instead — which is also what happens when
   the postbox is unreachable, so the send button never simply fails.
   Deploying one: see plaza-api/README.md. */
const PLAZA_API = 'https://celine-lee-github-io-mii.vercel.app/api/submit';

async function sendToPlaza(m){
  if(!PLAZA_API) return {ok:false, reason:'nopost'};
  try{
    const res  = await fetch(PLAZA_API, {
      method : 'POST',
      headers: {'content-type':'application/json'},
      body   : JSON.stringify({name: String(m.name || '').trim(), mii: m})
    });
    const data = await res.json().catch(()=>null);
    if(res.ok && data && data.ok) return {ok:true, url: data.url};
    return {ok:false,
            reason : (data && data.reason)  || 'http',
            message: (data && data.message) || 'The Plaza postbox did not answer.'};
  }catch{
    return {ok:false, reason:'offline', message:'Could not reach the Plaza postbox.'};
  }
}
