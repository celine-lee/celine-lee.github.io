/* ============================================================
   A MII, AS DATA
   Everything about one Mii is in one of these objects.  `style` and `color`
   are positions in the part and colour lists; the rest are the sliders.
   ============================================================ */

/* What the studio opens on: a plain Mii with nothing picked out yet, so a first
   visit starts on a blank slate rather than on somebody else's face. */
const DEFAULT = () => ({
  name:'', favorite:false, mingle:true,
  birthday:{m:1, d:1}, skin:2,
  face   :{shape:0, size:1, width:1, jaw:1},
  hair   :{style:0, color:0, y:0, size:1, flip:false},
  brows  :{style:0, color:0, y:0, spacing:1, size:1, rot:0},
  eyes   :{style:0, color:0, y:0, spacing:1, size:1, stretch:1, rot:0},
  nose   :{style:0, x:0, y:0, size:1, width:1},
  mouth  :{style:0, color:0, x:0, y:0, size:1, stretch:1},
  beard  :{must:0, style:0, color:0, size:1, y:0},
  glasses:{style:0, color:0, y:0, size:1},
  hat    :{style:0, color:11},
  jewel  :{color:0, cartL:false, cartR:false, studL:false, studR:false,
           dropL:false, dropR:false, necklace:false, choker:false},
  mole   :{on:false, color:0, x:0, y:0, size:1},
  body   :{color:10, pants:3, shoes:0, dress:false, build:1, height:1}
});

/* Celine, who used to be that opening face.  She is still needed: the Plaza
   falls back to her when plaza.json cannot be read, so it is never empty. */
const CELINE = () => ({
  name:'Celine', favorite:true, mingle:true,
  birthday:{m:10, d:15}, skin:2,
  face   :{shape:0, size:1, width:1.02, jaw:1},
  hair   :{style:19, color:0, y:0, size:1, flip:false},
  brows  :{style:7, color:0, y:4.5, spacing:1, size:.9, rot:0},
  eyes   :{style:0, color:1, y:0, spacing:1, size:1.02, stretch:1, rot:0},
  nose   :{style:0, x:0, y:2, size:.88, width:.95},
  mouth  :{style:3, color:0, x:0, y:3, size:.95, stretch:1.05},
  beard  :{must:0, style:0, color:0, size:1, y:0},
  glasses:{style:0, color:0, y:0, size:1},
  hat    :{style:0, color:11},
  jewel  :{color:0, cartL:true, cartR:false, studL:false, studR:false,
           dropL:true, dropR:true, necklace:false, choker:false},
  mole   :{on:true, color:1, x:-85, y:15, size:.69},   // a dimple, left cheek
  body   :{color:10, pants:3, shoes:0, dress:false, build:.95, height:1}
});

/* Read and write by path: get(mii, 'eyes.color') */
const get = (o, path) => path.split('.').reduce((a, k) => a[k], o);
const set = (o, path, v) => {
  const keys = path.split('.'), last = keys.pop();
  keys.reduce((a, k) => a[k], o)[last] = v;
};

/* ============================================================
   RANDOM MII
   ============================================================ */
/* A small deterministic PRNG, so a seeded crowd comes out the same every time. */
function rngFrom(seed){
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let x = Math.imul(t ^ t >>> 15, 1 | t);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}

/* Nicknames for the crowd the plaza seeds itself with. */
const MII_NAMES = ['Ava','Bo','Cleo','Dez','Emi','Fitz','Gus','Hana','Ida','Jae','Kit','Lena',
  'Miko','Nan','Otis','Pip','Quin','Rae','Sol','Tam','Uma','Vic','Wren','Xio','Yuki','Zed',
  'Bea','Cass','Dot','Ezra','Flo','Gil','Hugo','Ines','Juno','Kai','Lou','Mo','Nia','Ollie'];

function randomMii(rand = Math.random){
  const ri = n => Math.floor(rand()*n);
  const rf = (a,b) => Math.round((a + rand()*(b-a)) * 1000) / 1000;
  const beardy = rand() < .35;
  return {
    name: MII_NAMES[ri(MII_NAMES.length)], favorite:false, mingle:true,
    birthday:{m:1, d:1},
    skin: ri(SKINS.length),
    face   :{shape:ri(FACES.length), size:rf(.92,1.08), width:rf(.9,1.1), jaw:rf(.88,1.14)},
    hair   :{style:ri(HAIRS.length), color:ri(HAIRC.length), y:rf(-8,8), size:rf(.95,1.08), flip:rand()<.5},
    brows  :{style:ri(BROWS.length), color:ri(HAIRC.length), y:rf(-10,10), spacing:rf(-6,10), size:rf(.85,1.2), rot:rf(-14,14)},
    eyes   :{style:ri(EYES.length), color:ri(EYEC.length), y:rf(-10,10), spacing:rf(-6,12), size:rf(.85,1.15), stretch:rf(.85,1.15), rot:rf(-12,12)},
    nose   :{style:ri(NOSES.length), x:rf(-6,6), y:rf(-10,12), size:rf(.85,1.25), width:rf(.8,1.3)},
    mouth  :{style:ri(MOUTHS.length), color:ri(MOUTHC.length), x:rf(-6,6), y:rf(-10,14), size:rf(.85,1.15), stretch:rf(.85,1.2)},
    beard  :{must: beardy?ri(MUSTACHES.length):0, style: beardy?ri(BEARDS.length):0, color:ri(HAIRC.length), size:rf(.85,1.2), y:rf(-8,8)},
    glasses:{style: rand()<.35 ? 1+ri(GLASSES.length-1) : 0, color:ri(GLASSC.length), y:rf(-6,6), size:rf(.9,1.1)},
    mole   :{on: rand()<.18, color: rand()<.65 ? 0 : 1,
              x:rf(-120,45), y:rf(-70,60), size:rf(.8,1.4)},
    hat    :{style: rand()<.35 ? 1+ri(HATS.length-1) : 0, color:ri(HATC.length)},
    jewel  :Object.assign({color:0}, Object.fromEntries(JEWEL_KEYS.map(k=>[k, rand()<.22]))),
    body   :{color:ri(SHIRTC.length), pants:ri(PANTSC.length), shoes:ri(SHOEC.length),
             dress:rand()<.4, build:rf(.86,1.16), height:rf(.9,1.1)}
  };
}
