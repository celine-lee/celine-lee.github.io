/* ============================================================
   FACE SHAPES — generated from parameters so every shape stays smooth
   ============================================================ */
const CX = 256;              // horizontal centre of the head

const FACES = [
  {n:'Oval',    tY:120, tW:88,  cW:106, cY:236, jW:92,  jY:318, chW:34, chY:388},
  {n:'Round',   tY:118, tW:98,  cW:113, cY:246, jW:105, jY:322, chW:50, chY:384},
  {n:'Square',  tY:122, tW:95,  cW:108, cY:228, jW:105, jY:338, chW:68, chY:382},
  {n:'Pointed', tY:120, tW:88,  cW:104, cY:228, jW:82,  jY:312, chW:16, chY:394},
  {n:'Broad',   tY:126, tW:92,  cW:113, cY:252, jW:109, jY:330, chW:54, chY:380},
  {n:'Narrow',  tY:118, tW:78,  cW:94,  cY:238, jW:80,  jY:318, chW:30, chY:390},
  {n:'Heart',   tY:118, tW:99,  cW:111, cY:222, jW:80,  jY:314, chW:22, chY:390},
  {n:'Long',    tY:110, tW:84,  cW:100, cY:242, jW:88,  jY:340, chW:38, chY:408},
  {n:'Bread',   tY:120, tW:97,  cW:111, cY:250, jW:103, jY:332, chW:58, chY:386},
  {n:'Diamond', tY:126, tW:74,  cW:113, cY:250, jW:84,  jY:322, chW:24, chY:390},
  {n:'Chubby',  tY:124, tW:100, cW:117, cY:256, jW:112, jY:328, chW:62, chY:378},
  {n:'Chiseled',tY:118, tW:90,  cW:105, cY:232, jW:99,  jY:334, chW:44, chY:392}
];

function faceGeom(m){
  const f = FACES[m.face.shape];
  const w = m.face.width, j = m.face.jaw;
  return {
    tY:f.tY, tW:f.tW*w, cW:f.cW*w, cY:f.cY,
    jW:f.jW*w*j, jY:f.jY, chW:f.chW*w*j, chY:f.chY
  };
}
function facePath(g){
  const L=w=>CX-w, R=w=>CX+w;
  const a=(g.cY-g.tY), b=(g.jY-g.cY), c=(g.chY-g.jY);
  return [
    `M ${CX} ${g.tY}`,
    `C ${L(g.tW)} ${g.tY}, ${L(g.cW)} ${g.tY+a*0.34}, ${L(g.cW)} ${g.cY}`,
    `C ${L(g.cW)} ${g.cY+b*0.44}, ${L(g.jW)} ${g.jY-b*0.32}, ${L(g.jW)} ${g.jY}`,
    `C ${L(g.jW)} ${g.jY+c*0.5}, ${L(g.chW)} ${g.chY}, ${CX} ${g.chY}`,
    `C ${R(g.chW)} ${g.chY}, ${R(g.jW)} ${g.jY+c*0.5}, ${R(g.jW)} ${g.jY}`,
    `C ${R(g.jW)} ${g.jY-b*0.32}, ${R(g.cW)} ${g.cY+b*0.44}, ${R(g.cW)} ${g.cY}`,
    `C ${R(g.cW)} ${g.tY+a*0.34}, ${R(g.tW)} ${g.tY}, ${CX} ${g.tY}`,
    'Z'
  ].join(' ');
}
