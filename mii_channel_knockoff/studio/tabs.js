/* ============================================================
   WHAT IS ON EACH TAB
   view      the part of the Mii each tile shows
   sections  what the panel offers, in order:
     grid     pick one style          multi    switch several things on or off
     colors   swatches and a wheel    toggles  on/off buttons
     sliders  [path, label, min, max, step]
   when      only shown while this is true (`sub` = which grid is open)
   ============================================================ */

const TABS = [
 {id:'profile', label:'Mii Info', icon:IC.info, view:'56 34 400 700', sections:[{t:'profile'}]},
 {id:'body', label:'Body', icon:IC.body, view:'56 34 400 700', sections:[
   {t:'sliders', big:true, items:[['body.build','Build — narrow to wide',.78,1.28,.005]]},
   {t:'sliders', big:true, items:[['body.height','Height — short to tall',.8,1.2,.005]]}
 ]},
 {id:'face', label:'Face', icon:IC.face, view:'116 84 280 348', sections:[
   {t:'grid',   title:'Face Shape', path:'face.shape', items:FACES},
   {t:'colors', title:'Skin Tone',  path:'skin', list:SKINS},
   {t:'sliders', items:[
     ['face.size','Overall Size',.86,1.14,.005],
     ['face.width','Width',.86,1.16,.005],
     ['face.jaw','Jaw Width',.82,1.2,.005]]}
 ]},
 {id:'hair', label:'Hair', icon:IC.hair, view:'70 30 372 448', sections:[
   {t:'grid',   title:'Hair Style', path:'hair.style', items:HAIRS},
   {t:'colors', title:'Hair Colour', path:'hair.color', list:HAIRC},
   {t:'sliders', items:[
     ['hair.size','Size',.9,1.12,.005],
     ['hair.y','Vertical',-16,16,.5]]},
   {t:'toggles', items:[['hair.flip','Flip Parting']]}
 ]},
 {id:'brows', label:'Eyebrows', icon:IC.brows, view:'146 174 220 96', sections:[
   {t:'grid',   title:'Eyebrow Style', path:'brows.style', items:BROWS},
   {t:'colors', title:'Colour', path:'brows.color', list:HAIRC},
   {t:'sliders', items:[
     ['brows.size','Size',.7,1.35,.005],
     ['brows.spacing','Spacing (In/Out)',-14,24,.5],
     ['brows.y','Vertical (Up/Down)',-24,26,.5],
     ['brows.rot','Tilt',-25,25,1]]}
 ]},
 {id:'eyes', label:'Eyes', icon:IC.eyes, view:'142 210 228 108', sections:[
   {t:'grid',   title:'Eye Style', path:'eyes.style', items:EYES},
   {t:'colors', title:'Eye Colour', path:'eyes.color', list:EYEC},
   {t:'sliders', items:[
     ['eyes.size','Size',.72,1.3,.005],
     ['eyes.stretch','Stretch',.7,1.35,.005],
     ['eyes.spacing','Spacing (In/Out)',-12,26,.5],
     ['eyes.y','Vertical (Up/Down)',-26,28,.5],
     ['eyes.rot','Rotation',-22,22,1]]}
 ]},
 {id:'nose', label:'Nose', icon:IC.nose, view:'190 248 132 100', sections:[
   {t:'grid',   title:'Nose Style', path:'nose.style', items:NOSES},
   {t:'sliders', items:[
     ['nose.size','Size',.7,1.45,.005],
     ['nose.width','Width',.68,1.45,.005],
     ['nose.x','Horizontal',-32,32,.5],
     ['nose.y','Vertical',-26,30,.5]]}
 ]},
 {id:'mouth', label:'Mouth', icon:IC.mouth, view:'178 294 156 100', sections:[
   {t:'grid',   title:'Mouth Style', path:'mouth.style', items:MOUTHS},
   {t:'colors', title:'Lip / Inner Colour', path:'mouth.color', list:MOUTHC},
   {t:'sliders', items:[
     ['mouth.size','Size',.7,1.35,.005],
     ['mouth.stretch','Stretch',.7,1.4,.005],
     ['mouth.x','Horizontal',-34,34,.5],
     ['mouth.y','Vertical',-28,32,.5]]}
 ]},
 {id:'beard', label:'Facial Hair', icon:IC.beard, view:'138 246 236 216', sections:[
   {t:'grid',   title:'Moustache', path:'beard.must', items:MUSTACHES, view:'180 288 152 96'},
   {t:'grid',   title:'Beard',     path:'beard.style', items:BEARDS},
   {t:'colors', title:'Colour', path:'beard.color', list:HAIRC},
   {t:'sliders', when:(m,sub)=>sub===0, items:[
     ['beard.size','Moustache Size',.7,1.35,.005],
     ['beard.y','Moustache Height',-18,18,.5]]}
 ]},
 {id:'glasses', label:'Accessories', icon:IC.glass, view:'126 196 260 136', sections:[
   {t:'grid',   title:'Glasses', path:'glasses.style', items:GLASSES},
   {t:'grid',   title:'Hats',    path:'hat.style', items:HATS, view:'86 10 340 320'},
   {t:'multi',  title:'Jewellery', icon:IC.earring, view:'128 206 256 168', items:[
     {n:'Cartilage (left)',  path:'jewel.cartL'},
     {n:'Cartilage (right)', path:'jewel.cartR'},
     {n:'Stud (left)',       path:'jewel.studL'},
     {n:'Stud (right)',      path:'jewel.studR'},
     {n:'Drop (left)',       path:'jewel.dropL'},
     {n:'Drop (right)',      path:'jewel.dropR'},
     {n:'Pendant necklace',  path:'jewel.necklace', view:'148 336 216 146'},
     {n:'Choker',            path:'jewel.choker',   view:'148 336 216 146'}]},
   {t:'colors', title:'Frame Colour', path:'glasses.color', list:GLASSC, when:(m,sub)=>sub===0},
   {t:'colors', title:'Hat Colour',   path:'hat.color', list:HATC, when:(m,sub)=>sub===1},
   {t:'colors', title:'Jewellery Colour', path:'jewel.color', list:JEWELC, when:(m,sub)=>sub===2},
   {t:'sliders', when:(m,sub)=>sub===0, items:[
     ['glasses.size','Size',.75,1.25,.005],
     ['glasses.y','Vertical',-22,24,.5]]},
   {t:'toggles', items:[['mole.on','Beauty Spot']]},
   /* dark for a mole, or a shade under the skin for a dimple */
   {t:'colors', title:'Beauty Spot', path:'mole.color', list:m=>moleColors(m),
    when:m=>m.mole.on},
   {t:'sliders', when:m=>m.mole.on, items:[
     ['mole.size','Size',.6,1.8,.01],
     ['mole.x','Horizontal',-130,52,1],
     ['mole.y','Vertical',-70,60,1]]}
 ]}
];
