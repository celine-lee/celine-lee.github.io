/* ============================================================
   ONE MII IN THE PLAZA — where they stand, and how they move
   ============================================================ */

/* Miis stand further back the higher up the stage they are, so the top of the
   plaza reads as depth rather than as a wall of the same-sized people. */
const GROUND_TOP = () => -MY + H*0.12;
const GROUND_BOT = () => H + MY;
function depthAt(y){
  const t = (y - GROUND_TOP()) / (GROUND_BOT() - GROUND_TOP());
  return 0.72 + 0.5 * clamp(t, 0, 1);
}

function makePerson(entry, rand){
  const g = document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('class','mii');
  g.innerHTML = svgMii(entry.mii);
  crowdEl.appendChild(g);

  const limbs = [...g.querySelectorAll('.mii-limb')].map(el=>{
    const [px,py] = el.dataset.pivot.split(' ').map(Number);
    const is = name => el.classList.contains('mii-' + name);
    /* an arm swings one way, the leg on the same side swings the other */
    return {el, px, py, arm: is('armL') ? 1 : is('armR') ? -1 : 0, leg: is('legL') ? -1 : is('legR') ? 1 : 0};
  });

  return {
    entry, g, limbs,
    bottom: bodyGeom(entry.mii).bottom,
    bob: g.querySelector('.mii-bob'),
    x: -MX + rand()*(W + 2*MX),
    y: GROUND_TOP() + rand()*(GROUND_BOT() - GROUND_TOP()),
    dx:0, dy:0, speed:0, phase: rand()*Math.PI*2,
    swing:0, lift:0, state:'idle', timer: rand()*2.5
  };
}

/* A loose wander: walk a while in one direction, stop a while, pick another. */
function retarget(p){
  if(p.state === 'walk'){
    p.state = 'idle';
    p.timer = 0.7 + Math.random()*3.2;
    p.speed = 0;
    return;
  }
  p.state = 'walk';
  p.timer = 1.2 + Math.random()*3.4;
  p.speed = 20 + Math.random()*26;

  /* Steer back toward the middle when they have drifted past the roam edge. */
  let a = Math.random()*Math.PI*2;
  const outX = p.x < -MX ? 1 : p.x > W + MX ? -1 : 0;
  const outY = p.y < GROUND_TOP() ? 1 : p.y > GROUND_BOT() ? -1 : 0;
  if(outX || outY) a = Math.atan2(outY || (Math.random()-0.5), outX || (Math.random()-0.5));
  p.dx = Math.cos(a);
  p.dy = Math.sin(a) * 0.55;             // the floor is shallow, so drift sideways more than up
}

/* `value` glides toward `goal`; higher rate = quicker */
const toward = (value, goal, rate, dt) => value + (goal - value) * Math.min(1, dt*rate);

const MOVES = {
  /* Held up in the air: the limbs swing loose and the body sways. */
  carry(p, dt){
    p.phase += dt * 17;
    p.swing  = toward(p.swing, 1, 8, dt);
    p.lift   = toward(p.lift, 1, 7, dt);
    pose(p, Math.sin(p.phase)*26, Math.sin(p.phase*1.17 + 0.9)*21, Math.sin(p.phase*0.8)*3);
    place(p, Math.sin(p.phase*0.62) * 5);
  },
  /* Called up by the whistle: run for your place, then stand still in it. */
  line(p, dt){
    const ax = p.tx - p.x, ay = p.ty - p.y, d = Math.hypot(ax, ay);
    p.arrived = d <= 1.5;
    if(p.arrived){ p.x = p.tx; p.y = p.ty; return stand(p, dt, 6); }
    const speed = Math.min(LINE_SPEED, 26 + d*3.2);           // ease off on the last stride
    stride(p, dt, ax/d * speed, ay/d * speed, speed, 7);
  },
  walk(p, dt){ stride(p, dt, p.dx * p.speed, p.dy * p.speed, p.speed, 6); },
  idle(p, dt){ stand(p, dt, 5); }
};
function stride(p, dt, vx, vy, speed, rate){
  p.x += vx * dt;
  p.y += vy * dt;
  p.phase += dt * (speed * 0.13 + 2.2);
  p.swing  = toward(p.swing, 1, rate, dt);
}
function stand(p, dt, rate){
  p.phase += dt * 1.6;
  p.swing  = toward(p.swing, 0, rate, dt);
}

function step(p, dt){
  if(p.state === 'carry') return MOVES.carry(p, dt);
  p.lift = toward(p.lift, 0, 7, dt);
  if(p.state !== 'line'){
    p.timer -= dt;
    if(p.timer <= 0) retarget(p);
  }
  MOVES[p.state](p, dt);

  /* a small bounce on each step, and a slow breath while standing still */
  const s = p.swing, swing = Math.sin(p.phase);
  pose(p, swing * 15 * s, swing * 17 * s,
    -Math.abs(Math.cos(p.phase)) * 7 * s - (1-s) * Math.sin(p.phase*0.9) * 1.6);
  place(p, 0);
}

function pose(p, arm, leg, bob){
  for(const {el, px, py, ...swings} of p.limbs)
    el.setAttribute('transform', `rotate(${(swings.arm*arm + swings.leg*leg).toFixed(2)} ${px} ${py})`);
  p.bob.setAttribute('transform', `translate(0 ${bob.toFixed(2)})`);
}

/* Everybody is scaled against one reference body rather than against their own
   height.  Dividing by a Mii's own height, as this used to, cancels exactly what
   the Build and Height sliders change, so a tall Mii came out the same size as
   a short one.  Against a fixed reference they keep their proportions.
   The spread is about ±9%: the head is a fixed size and only the body stretches,
   so that is genuinely how much taller a tall Mii is. */
const REF_BOTTOM = bodyGeom({body:{build:1, height:1}}).bottom;
const heightOf = p => scaleOf(p) * (p.bottom - 40);
function scaleOf(p){ return depthAt(p.y) * (1 + 0.16*p.lift) * (H * 0.17) / (REF_BOTTOM - 40); }
function place(p, rot){
  const sc = scaleOf(p);
  p.g.setAttribute('transform',
    `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${rot.toFixed(2)})`
    + ` scale(${sc.toFixed(4)}) translate(${-CX} ${-p.bottom})`);
}
