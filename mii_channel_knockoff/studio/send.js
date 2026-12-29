/* ============================================================
   SENDING A MII TO THE PLAZA
   ============================================================ */

let toastT = 0;
function toast(msg){
  const el = $('#toast');
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(()=>el.classList.remove('on'), 2600);
}

/* Sending a Mii over drops them into this browser's plaza straight away, and
   then tries the postbox, which opens the pull request that makes it permanent.
   With no postbox — or a postbox that will not answer — the studio falls back
   to handing back the code, so the button always leads somewhere. */
async function copyText(t){
  try{ await navigator.clipboard.writeText(t); return true; }catch{ return false; }
}

function openSend(state){
  $('#sendCard').className = 'sendcard' + (state ? ' ' + state : '');
  $('#sendLink').textContent = '';
  $('#sendScrim').classList.add('on');
}

/* Copying can fail — an insecure origin, an old browser, a denied permission —
   so the code is always shown as selectable text too. */
function showSend(name, code, copied, why){
  openSend();
  $('#sendTitle').textContent = copied ? 'Copied.' : `${name} is ready to send.`;
  $('#sendNote').textContent  =
      (why ? why + ' ' : '')
    + (copied ? "Paste this to Celine however you like — she'll add you to the Plaza."
              : "Copy this and send it to Celine however you like — she'll add you to the Plaza.");
  const box = $('#sendCode');
  box.value = code;
  box.focus(); box.select();
  box.scrollTop = 0;                 // select() lands at the end; show the start
}

function showSending(name){
  openSend('sending');
  $('#sendTitle').textContent = `Sending ${name} over…`;
  $('#sendNote').textContent  = 'Knocking on the Plaza gate.';
}

function showSent(name, url){
  openSend('sent');
  $('#sendTitle').textContent = `${name} is on the way.`;
  $('#sendNote').textContent  =
    'Celine has been handed a pull request. Once she merges it you will be in the Plaza for everybody.';
  if(url){
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = 'Watch it land';
    $('#sendLink').replaceChildren(a);
  }
}

/* A refusal the visitor has to act on, so it gets the card rather than a toast
   that slides away while they are still reading it. */
function showRefused(title, note){
  openSend('plain');
  $('#sendTitle').textContent = title;
  $('#sendNote').textContent  = note;
}
const nameTaken = name => showRefused(`“${name}” is taken.`,
  'Somebody in the Plaza already goes by that nickname. Pick a different one under '
  + 'Mii Info and send this Mii over again.');
const alreadySent = name => showRefused(`${name} is already on the way.`,
  'You have sent this Mii over once already, and Celine has it. To send a second '
  + 'Mii, give it its own nickname under Mii Info first.');
const alreadyPending = name => showRefused(`“${name}” is already in the queue.`,
  'A Mii under that nickname is waiting for Celine to let it in. If that one was '
  + 'not yours, pick a different nickname under Mii Info and send again.');

function hideSend(){ $('#sendScrim').classList.remove('on'); }

let sending = false;
$('#btnExport').addEventListener('click', async ()=>{
  if(sending) return;                       // one send at a time, or one Mii arrives twice
  if(!mii.mingle){ toast('Turn Mingle on in Mii Info first.'); return; }

  const code = submissionCode(mii);
  const r    = rosterAdd(mii);
  const name = r.name || String(mii.name || '').trim();

  if(r.reason === 'noname')   return toast('Give this Mii a nickname first.');
  if(r.reason === 'resident') return nameTaken(name);
  if(r.reason === 'duplicate'){
    /* Already in this browser's plaza.  With no postbox the code is the whole
       point, so hand it back again; with one, this is either a second click on
       a Mii that already went through, or a retry after a send that did not. */
    if(!PLAZA_API)         return showSend(name, code, await copyText(code));
    if(rosterSent(name))   return alreadySent(name);
  }else{
    toast(`${name} joined your Plaza.`);
  }

  if(!PLAZA_API) return showSend(name, code, await copyText(code));

  showSending(name);
  sending = true;
  const sent = await sendToPlaza(mii).finally(()=>{ sending = false; });
  if(sent.ok){
    rosterMarkSent(name);
    return showSent(name, sent.url);
  }

  /* The nickname belongs to somebody else after all, so stop claiming it here
     too — otherwise the retry would look like a duplicate rather than a clash. */
  if(sent.reason === 'taken'){ rosterRemove(name); return nameTaken(name); }
  if(sent.reason === 'pending'){ rosterMarkSent(name); return alreadyPending(name); }
  if(sent.reason === 'rate' || sent.reason === 'queue')
    return showRefused('Not just now.', sent.message);

  /* Anything else is the postbox's problem rather than theirs: hand back the
     code so the send still goes somewhere. */
  showSend(name, code, await copyText(code), 'The Plaza postbox is not answering.');
});

$('#sendCopy').addEventListener('click', async ()=>{
  const box = $('#sendCode');
  box.focus(); box.select();
  $('#sendCopy').textContent = await copyText(box.value) ? 'Copied' : 'Press ⌘C';
  setTimeout(()=>{ $('#sendCopy').textContent = 'Copy again'; }, 1800);
});
$('#sendDone').addEventListener('click', hideSend);
$('#sendScrim').addEventListener('click', e=>{ if(e.target === $('#sendScrim')) hideSend(); });
document.addEventListener('keydown', e=>{ if(e.key === 'Escape') hideSend(); });
$('#btnPlaza').addEventListener('click', ()=>{ location.href = 'plaza.html'; });
$('#sendPlaza').addEventListener('click', ()=>{ location.href = 'plaza.html'; });
