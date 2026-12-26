// The 3D film. You don't need this file to edit your writing.
// Captions, camera moves and glow outlines are under "things to edit".
{
/* ───────────── things to edit ───────────── */
// The magnet being filmed. bend/side = curve of the body, r = thickness along it, blunt = how square the ends are,
// folds = creases in the clay [where, depth, slant], red = how heavily it is painted.
const MAGNET={seed:37,len:3.3,blunt:12,bend:x=>.05*Math.sin(x*2.3+.4)+.02*x*x,side:x=>.05*Math.sin(x*1.7),
 r:x=>.30+.012*Math.pow(Math.abs(x)/1.6,4)-.035*Math.exp(-Math.pow((x-1.05)/.2,2)),folds:[[-.64,.08,.12],[.66,.15,-.1],[1.12,.12,.22]],red:.02};
// The four in the photo: x%, y%, width%, angle. filmed = the one above, with a finished spec sheet.
const FLEET=[{spot:[69.2,26.3,48,31],filmed:1},{spot:[17.8,54.4,43,-68]},{spot:[41.6,75,36,-37]},{spot:[49,35.6,45,31]}];
// The shot list. at = slice of the scroll. Every camera number moves from the first value to the second.
// yaw/pitch = angle (radians), look = point aimed at, w = half-width in frame, d = distance (small = wide-angle drama),
// blur = shallow focus, key = studio light level. Neighbouring film shots are hard cuts.
const SHOTS=[
 {at:[0,.10],  yaw:[1.12,.86], pitch:[.13,.11],look:[[.12,-.02,0],[.08,-.02,0]],        w:[1.72,1.6],d:[3.6,3.3],blur:0, key:[.35,1.1],cap:''},
 {at:[.10,.215],yaw:[-.95,-.55],pitch:[.10,.20],look:[[-.15,0,0],[.05,0,0]],         w:[1.6,1.55],d:[2.7,2.7],blur:.3,key:[1,1],   cap:'Hand-rolled polymer clay body.'},
 {at:[.215,.335],yaw:[-.45,.35], pitch:[.62,.55],look:[[-1.05,.10,.05],[.85,.22,.05]],  w:[.55,.6],  d:[1.5,1.5],blur:1, key:[1,1],   cap:'Red watercolor finish.'},
 {at:[.335,.40],yaw:[.35,.05],   pitch:[1.12,1.3],look:[[0,0,0],[0,0,0]],            w:[1.92,1.86],d:[3.4,3.4],blur:0, key:[1,1],   cap:''},
 {at:[.40,.46],yaw:[2.3,2.6],pitch:[.12,.16],look:[[0,0,0],[0,0,0]],              w:[1.7,1.65],d:[2.9,2.9],blur:.3,key:[1,1],   cap:'The rear. Also the front.'},
];
// When each move happens, as [start,end] fractions of the scroll.
const T={drawingIn:[.462,.492], cutIn:[.492,.535], sectionLabels:[.53,.55], cutOut:[.592,.606], turn:[.59,.65], explode:[.615,.69], partLabels:[.675,.69],
 drawingOut:[.735,.765], crack:[.742,.785], melt:[.752,.805], photo:[.795,.872]};
// Where each material sits in the photo (pixels; the photo is PW x 2016), how wide it is there, its tilt,
// go = when it dives to the table, settle = when it shrinks into the real one.
const DESK={magnet:{at:[799,725],w:13,turn:.1,go:.794,settle:.884},foil:{at:[702,764],w:54,turn:.12,go:.788,settle:.895},paint:{at:[867,1078],w:31,turn:.08,go:.799,settle:.906},clay:{at:[1235,1112],w:42,turn:-.12,go:.814,settle:.917},glue:{at:[1338,1392],w:60,turn:1.0,go:.809,settle:.928},tray:{settle:.917},cheeto:{settle:.942}},PW=1376,FLIGHT=.042,HOVER=2.6;
// What glows once a material has faded into it: outlines traced on the photo, in the same pixels as DESK.
const GLOW={
 magnet:'767,720 772,717 812,708 817,709 833,724 831,729 791,737 785,737 768,727',
 foil:'677,759 688,754 700,751 717,752 723,759 726,765 721,771 719,776 712,777 701,772 688,768',
 paint:'840,1024 905,1039 909,1036 1000,1042 1001,1054 985,1097 957,1158 951,1169 946,1171 858,1160 849,1155 779,1137 779,1121 814,1066',
 clay:'1220,1090 1229,1094 1251,1094 1255,1104 1257,1117 1254,1132 1237,1133 1223,1128 1217,1113 1214,1104',
  tray:'855,1273 861,1248 1048,1170 1085,1155 1130,1146 1162,1129 1233,1165 1235,1183 1323,1250 1386,1308 1387,1318 1272,1383 1056,1490 1045,1484',
 cheeto:'765,978 770,972 785,965 798,962 810,960 816,963 815,971 810,975 803,978 800,982 793,982 788,978 784,984 775,986 767,983', // the one she is painting: it lights last
 glue:'1437,1282 1460,1268 1478,1300 1512,1318 1512,1392 1440,1438 1384,1467 1352,1452 1322,1420 1300,1380 1303,1350 1345,1342 1400,1318'};
//                        // HOVER = how oversized it floats above its spot first
/* ────────────────────────────────────────── */

const $=s=>document.querySelector(s),stage=$('#stage'),cv=$('#gl');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {sin,cos,abs,min,max,pow,exp,sqrt,PI,floor,hypot,sign}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=t=>t*t*(3-2*t),at=(p,[a,b])=>clamp((p-a)/(b-a)),mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const hash=(x,y,z)=>{let h=x*374761393+y*668265263+z*2147483647|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
const noise=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k),h=(a,b,c)=>hash(i+a,j+b,k+c);
 return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)*2-1};

/* ── shapes: every form is the same u,v grid, so any one can melt into another ── */
const NU=208,NV=96,ROW=NV+1,N=(NU+1)*ROW,FLOOR=-.37;
const MAG={r:.44,h:.085,y:-.17,z:0};              // disc magnet: thick, lies flat, and pokes out of both flanks
const umap=t=>t-.05*sin(4*PI*t),vmap=j=>{const v=(j%NV)/NV*2*PI;const w=v-.3*sin(2*v);return w-.45*cos(w)}; // finer mesh at the tips and around the two slots
const grid=f=>{const P=new Float32Array(N*3);for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++)P.set(f(i/NU,vmap(j)),(i*ROW+j)*3);return{P,N:normals(P)}};
function normals(P){const Q=new Float32Array(N*3);let s=0;
 for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const jj=j%NV,
  a=(min(i+1,NU)*ROW+jj)*3,b=(max(i-1,0)*ROW+jj)*3,c=(i*ROW+(jj+1)%NV)*3,d=(i*ROW+(jj+NV-1)%NV)*3,k=(i*ROW+j)*3;
  const ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z);
  if(l<1e-9||i==0||i==NU){x=i<NU/2?-1e-6:1e-6;y=z=0;l=1e-6;if(i>0&&i<NU)l=1;Q[k]=x/l;continue}
  Q[k]=x/l;Q[k+1]=y/l;Q[k+2]=z/l;s+=Q[k+1]*sin(vmap(jj))+Q[k+2]*cos(vmap(jj))}
 if(s<0)for(let i=ROW;i<N-ROW;i++)for(let c=0;c<3;c++)Q[i*3+c]*=-1;
 return Q}

const body=S=>grid((t,v)=>{
 const s=2*umap(t)-1,x=s*S.len/2,m=exp(-pow(abs(x)/.68,3.2)),a=sin(v),b=cos(v),end=pow(max(0,1-pow(abs(s),S.blunt)),.5);
 let k=1+(.10*noise(x*2.1+S.seed,b*.9,a*.9+S.seed)+.06*noise(x*4.5+S.seed,b*2.2,a*2.2)+.022*noise(x*11,b*5+S.seed,a*5))*(1-.45*m);
 for(const[fx,d,sl]of S.folds){const q=x-fx-sl*a+.05*noise(b*2,a*2,fx*9);k*=1-d*exp(-pow(q/.045,2))+d*.45*exp(-pow((q+.09*sign(fx))/.07,2))} // where the clay was wrapped and pinched
 const sq=a<0?mix(1,pow(pow(abs(a),5)+pow(abs(b),5),-1/5),m):1;   // squarer underneath, so the slot can sit low
 let y=a*sq*mix(S.r(x),a>0?.405:.365,m)*end*k+(S.bend(x)-S.bend(0))*(1-m)-.03*(1-m),z=b*sq*mix(S.r(x),.30,m)*end*k+(S.side(x)-S.side(0))*(1-m);
 const h=.05;if(y<FLOOR+h)y=FLOOR+h*exp((y-FLOOR-h)/h);   // sits flat where it meets the fridge
 const g=z<0?-1:1,q=pow(pow(abs(x)/.468,7)+pow(abs(y-MAG.y)/.119,7),1/7),c=1-ease(clamp((q-.97)/.08)),lip=.035*exp(-pow((q-1.22)/.16,2)); // a rectangular slot straight through, with a rolled rim
 return[x,y,mix(z+g*lip,g*.006,c)]});
const boxy=(hx,hy,hz,n,groove)=>grid((t,v)=>{const a=PI*t,d=[-cos(a),sin(a)*sin(v),sin(a)*cos(v)],f=pow(d.reduce((q,c)=>q+pow(abs(c),n),0),-1/n),
 x=d[0]*f*hx,g=groove&&d[1]>0?.035*exp(-pow((((x/hx+1)*2)%1-.5)/.07,2))*clamp((d[1]*f-.8)*8):0;return[x,d[1]*f*hy-g,d[2]*f*hz]});
const clayBlob=grid((t,v)=>{const a=PI*t,s=-cos(a),r=sin(a)*(1.12-.34*exp(-pow((s-.08)/.32,2))),w=1+.09*noise(s*2+5,cos(v),sin(v));
 return[s*1.3*(1+.04*sin(v)*sin(a)),sin(v)*r*.52*w+.05*sin(s*4),cos(v)*r*.42*w]});
const clayBlock=boxy(1,.62,.85,14);
const paintBlob=grid((t,v)=>{const a=PI*t,s=-cos(a),r=sin(a)*mix(.12,.62,ease(clamp(t*1.25)))*(1+.1*noise(s*2,cos(v),sin(v)+9));
 return[s*.95,sin(v)*r*.72+.16*sin(s*2.4)+.02,cos(v)*r*.7]});
const paintPan=boxy(.152,.06,.142,8);
const glueA=grid((t,v)=>{const a=PI*t,d=[-cos(a),sin(a)*sin(v),sin(a)*cos(v)],f=pow(pow(pow(abs(d[0]),7)+pow(abs(d[1]),7),2.6/7)+pow(abs(d[2]),2.6),-1/2.6),x=d[0]*f,z=d[2]*f;
 return[x*(.452+.004*noise(d[2]*3,d[1]*2,4)),MAG.y+d[1]*f*(.093+.003*noise(x*3,z*4,2)),z*(.48+.045*noise(x*3.2+3,d[1]*4,sign(z)*2)+.014*noise(x*9,d[1]*11,7))]});
const glueStick=grid((t,v)=>{const s=2*umap(t)-1,r=.15*pow(max(0,1-pow(abs(s),40)),.5);return[s*.95,sin(v)*r,cos(v)*r]});

/* paint is cut into flakes: each vertex knows its flake, its distance from the crack, and when to go */
const FL=26,seeds=[...Array(FL)].map((_,i)=>{const x=((i+.5)/FL*2-1)*1.5,v=i*2.39996;return[x,sin(v)*.42,cos(v)*.42,hash(i,1,7),hash(i,2,7),hash(i,3,7)]});
const paint={src:[],flake:[],misc:[],idx:[]},near=Array(FL).fill(9),seedVert=[];
{const gd=new Float32Array(N*FL);
 for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const x=(2*umap(i/NU)-1)*1.55,v=vmap(j),y=sin(v)*.42,z=cos(v)*.42,
  wx=.13*noise(x*4,y*5,z*5),wy=.13*noise(x*4+9,y*5,z*5),wz=.13*noise(x*4,y*5+9,z*5);
  for(let f=0;f<FL;f++){const g=gd[(i*ROW+j)*FL+f]=hypot(x+wx-seeds[f][0],y+wy-seeds[f][1],z+wz-seeds[f][2]);if(g<near[f]){near[f]=g;seedVert[f]=i*ROW+j}}}
 for(let f=0;f<FL;f++){const e=new Float32Array(N),map=new Int32Array(N).fill(-1);
  for(let k=0;k<N;k++){let o=9;for(let g=0;g<FL;g++)if(g!=f)o=min(o,gd[k*FL+g]);e[k]=o-gd[k*FL+f]}
  const vert=k=>{if(map[k]<0){map[k]=paint.src.length;paint.src.push(k);paint.flake.push(f);paint.misc.push(e[k],...seeds[f].slice(3))}return map[k]};
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*ROW+j,b=a+1,c=a+ROW,d=c+1;
   for(const t of[[a,b,c],[b,d,c]])if(max(e[t[0]],e[t[1]],e[t[2]])>0)paint.idx.push(vert(t[0]),vert(t[1]),vert(t[2]))}}
}
/* the aluminum slip: one strip folded into a sleeve round the magnet. Ends overlap on top; a flat tail runs into the clay each side. */
const FOIL=(()=>{const c=MAG.y,h=.100,R=c+.012,L=c+.03,g=.014;
 let p=[[0.091,c+h],[0.442,c+h],[0.462,c+h-.02],[0.464,c-.0],[0.510,R+g+.012],[0.615,R+g],[0.955,R+g],[0.980,R],[0.955,R-g],[0.575,R-g],[0.510,R-g-.004],[0.464,c-.09],[0.442,c-h],[-0.442,c-h],[-0.462,c-h+.02],[-0.464,c-.05],[-0.520,L-g-.004],[-0.615,L-g],[-1.12,L-g],[-1.145,L],[-1.12,L+g],[-0.615,L+g],[-0.520,L+g+.004],[-0.464,c+.06],[-0.442,c+h],[-0.057,c+h+.002],[0.000,c+h+.026],[0.159,c+h+.028]];
 for(let k=0;k<2;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.75),mix(a[1],b[1],.75)])}q.push(p.at(-1));p=q}
 const n=p.length,w=10,th=.009,folded=i=>[...p[i],mix(.26,.14,ease(clamp((abs(p[i][0])-.468)/.07)))-.05*clamp((abs(p[i][0])-.80)/.3)],
 flat=i=>[(i/(n-1)*2-1)*1.15,.02*sin(i*.9)+.012*sin(i*2.3),.30],
 scrap=i=>{const t=i/(n-1)*2-1;return[t*1.15,.16*sin(i*.7)*(1-t*t*.5)+.07*sin(i*1.9+1),.5-.22*abs(sin(i*.23+.6))]};
 const make=F=>{const P=[],Q=[];for(const o of[1,-1])for(let i=0;i<n;i++){const a=F(max(0,i-1)),b=F(min(n-1,i+1)),c=F(i),l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*o,ny=(b[0]-a[0])/l*o;
   for(let j=0;j<=w;j++){P.push(c[0]+nx*th,c[1]+ny*th,(j/w*2-1)*c[2]);Q.push(nx,ny,0)}}return[new Float32Array(P),new Float32Array(Q)]};
 const I=[],W=w+1,B=n*W,quad=(a,b,c,d)=>I.push(a,b,c,b,d,c);
 for(let i=0;i<n-1;i++){for(let j=0;j<w;j++){const a=i*W+j;quad(a,a+1,a+W,a+W+1);quad(B+a,B+a+W,B+a+1,B+a+W+1)}
  const a=i*W,b=a+w;quad(a,a+W,B+a,B+a+W);quad(b,B+b,b+W,B+b+W)}
 for(const i of[0,n-1])for(let j=0;j<w;j++){const a=i*W+j;i?quad(a,a+1,B+a,B+a+1):quad(a,B+a,a+1,B+a+1)}
 return{I,A:[...make(folded),...make(flat),...make(scrap)]}})();

/* simple solids */
function disc(R,H){const P=[],Q=[],I=[],n=48,c=.02,ring=[[0,H,0,1],[R-c,H,0,1],[R-c,H,.7,.7],[R,H-c,.7,.7],[R,H-c,1,0],[R,-H+c,1,0],[R,-H+c,.7,-.7],[R-c,-H,.7,-.7],[R-c,-H,0,-1],[0,-H,0,-1]];
 ring.forEach(([r,y,a,b],i)=>{for(let j=0;j<=n;j++){const t=j/n*2*PI;P.push(cos(t)*r,y,sin(t)*r);Q.push(cos(t)*a,b,sin(t)*a);if(i&&j<n){const k=(i-1)*(n+1)+j;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}});return{P,Q,I}}
function block(h){const P=[],Q=[],I=[];for(let a=0;a<3;a++)for(const s of[1,-1]){const k=P.length/3;for(const[u,v]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const p=[],n=[0,0,0];p[a]=s*h[a];p[(a+1)%3]=u*h[(a+1)%3];p[(a+2)%3]=v*h[(a+2)%3];n[a]=s;P.push(...p);Q.push(...n)}I.push(k,k+1,k+2,k+1,k+3,k+2)}return{P,Q,I}}

/* ── GL ── scene pass writes colour + (normal, part id); the finish pass adds lens blur and grain, or inks the edges */
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 a0;layout(location=1)in vec3 n0;layout(location=2)in vec3 a1;layout(location=3)in vec3 n1;
layout(location=4)in vec3 a2;layout(location=5)in vec3 n2;layout(location=6)in vec3 cen;layout(location=7)in vec4 misc;
uniform mat4 VP,M0,M1;uniform int kind;uniform float lift,k1,k2,shell,blobY,mirror;
out vec3 vN,vW,vR;out float vE,vK;
vec3 rot(vec3 p,vec3 a,float t){return p*cos(t)+cross(a,p)*sin(t)+a*dot(a,p)*(1.-cos(t));}
void main(){
 vec3 p=a0,n=n0;float m=k1;vE=1.;vR=a0;
 if(kind==1){
  vE=misc.x;p+=n0*.008;
  float d=misc.w*.55,l=smoothstep(d,d+.45,lift);
  vec3 ax=normalize(misc.yzw-.5+vec3(.01)),o=vec3(0.,cen.yz)/max(length(cen.yz),.05);
  float t=l*(misc.y-.5)*2.6;
  p=rot(p-cen,ax,t)*mix(1.,.86,l)+cen;n=rot(n,ax,t);
  p+=o*l*.3+vec3(cen.x*.12*l,(misc.z-.5)*.6*l,(misc.y-.5)*.5*l)+vec3(0.,shell,0.);
  m=smoothstep(misc.z*.35,misc.z*.35+.65,k1);
  p=mix(p,a1+vec3(0.,blobY,0.),m);n=mix(n,n1,m);
 }else if(kind==2||kind==5||kind==7){p=mix(p,a1,m);n=mix(n,n1,m);}
 vK=m;
 vec4 w=M0*vec4(p,1.);vec3 N=mat3(M0)*n;
 if(kind==1||kind==2||kind==5||kind==7){w=mix(w,M1*vec4(mix(p,a2,k2),1.),k2);N=mix(N,mat3(M1)*mix(n,n2,k2),k2);}
 vN=N;vW=w.xyz;
 if(mirror>.5)w.y=2.*(-.375)-w.y;
 gl_Position=VP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp int;
in vec3 vN,vW,vR;in float vE,vK;layout(location=0)out vec4 o;layout(location=1)out vec4 o1;
uniform int kind;uniform vec3 col,eye;uniform float lift,k2,gloss,mirror,cut,sweep,key,wipe,floorA,id,off,red,clean,fade;uniform mat3 view;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float box(vec2 p,vec2 b,float s){vec2 q=smoothstep(b+s,b-s,abs(p));return q.x*q.y;}
// the studio: a long overhead softbox that glides along the body, a cool strip behind, a low card in front
vec3 studio(vec3 R,float ro){
 vec3 e=mix(vec3(.012),vec3(.05,.052,.06),smoothstep(-.3,.7,R.y));float s=.05+ro*.8,g=1./(1.+ro*2.2);
 if(R.y>.02){vec2 q=R.xz/R.y;e+=key*g*vec3(3.1,2.95,2.75)*box(q-vec2(sweep,.35),vec2(1.7,.26),s);}
 if(R.z<-.02){vec2 q=R.xy/-R.z;e+=g*vec3(1.5,1.75,2.2)*box(q-vec2(0.,.62),vec2(3.2,.16),s);}
 if(R.z>.02){vec2 q=R.xy/R.z;e+=key*g*vec3(.75,.7,.66)*box(q-vec2(sweep*-.8,.5),vec2(.9,.2),s);}
 return e;}
float slot(vec3 p){vec2 q=pow(abs(vec2(p.x/.468,(p.y+.17)/.119)),vec2(7.));return pow(q.x+q.y,1./7.);}   // 1 = edge of the rectangular slot
float ln(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w*f,(w+1.)*f,d);}
void main(){
 bool draw=gl_FragCoord.x<wipe;
 vec3 N=normalize(vN),V=normalize(eye-vW);
 bool back=gl_FrontFacing==(mirror>.5),cap=false;
 if(mirror>.5){if(draw||vW.y<-.38)discard;V=normalize(vec3(eye.x,-.75-eye.y,eye.z)-vW);}
 if(vW.z>cut)discard;
 if(clean>.5&&((kind==7&&!draw)||(kind==6&&draw)))discard;
 if(kind==4){ // studio floor
  if(draw)discard;
  float r=length(vW.xz*vec2(.75,1.)),pool=exp(-r*r*.16);
  float sh=1.-.93*exp(-pow(max(0.,length(vec2(max(abs(vW.x)-1.15,0.),vW.z))-.12)/.30,2.));
  float g=ns(vW*vec3(60.,1.,60.))*.012;
  vec3 c=(vec3(.115,.112,.118)*pool*(.35+.65*key)+g*pool)*sh;
  o=vec4(pow(c,vec3(1./2.2))*.86,.80)*smoothstep(8.,2.5,r)*floorA;o1=vec4(.5,.5,0.,1.);return;}
 bool flat1=false;vec3 c=col;float a=1.,ro=1.-gloss,spec=.05,sss=0.;
 if(back){N=-N;if(cut<2.&&mirror<.5){if(kind==1)discard;cap=true;N=vec3(0,0,1);}}
 if(kind==1){
  if(vE<mix(-1.,.04*lift,smoothstep(0.,.04,lift)*(1.-smoothstep(.8,1.,vK))))discard;
  vec3 q=vR*vec3(7.5,12.,12.)+20.,w=vec3(ns(q*1.3),ns(q*1.3+7.),ns(q*1.3+13.))-.5;
  float n1=ns(q*.42+w*.8),n2=ns(q*1.35+w*1.5+3.),n3=ns(q*3.1+w*3.+5.);
  vec3 b=vR+w*.075+(vec3(n1)-.5)*.10;float fib=ns(vec3(b.x*8.,b.yz*52.)+9.),fine=ns(vec3(b.x*22.,b.yz*120.));       // brush hairs, dragged along the length
  float up=smoothstep(-.34,.10,vR.y+.10*(n1-.5)),load=.5+(n1-.5)*.50+(n2-.5)*.40+(n3-.5)*.30+(fib-.5)*.62+(fine-.5)*.34+red+.05-(1.-up)*.20;
  float dense=smoothstep(.45,.57,load),wash=(.12+.34*n2+.26*fib)*mix(.35,1.,up);                     // loaded strokes over a thin wash
  float el=slot(vR),rim=smoothstep(1.12,1.38,el+(n3-.5)*.12);
  c=mix(vec3(.74,.045,.014),vec3(.52,.006,.012),smoothstep(.54,.76,load));
  a=max(wash,dense*(.86+.1*n3))*rim;
  float fr=pow(1.-abs(dot(N,V)),1.6);
  a=mix(a,mix(.62+.34*fr,.95,k2),vK);c=mix(c,vec3(.66,.02,.015),vK);ro=mix(.66-.12*dense,.12,vK);
  N=normalize(N+(vec3(fib,n3,fine)-.5)*.17*(1.-vK));spec=.06;sss=.4*vK;
  bool film1=draw&&off>.02&&vK<.5;if(film1){if(back||a<.12)discard;}
  if(a<.02)discard;flat1=film1;
  if(off>.02&&!draw)a=max(a,(.45+.5*dense)*(1.-vK));
 }else if(kind==2||kind==6){
  if(kind==2&&vK<.02&&off<.02&&cut>2.&&slot(vR)<1.03&&abs(vR.z)<.28)c*=mix(.10,1.,smoothstep(.10,.285,abs(vR.z)));
  if(kind==2&&(clean<.5||draw)&&vK<.02&&abs(vR.z)<.03&&slot(vR)<.98)discard;   // the slot really goes through
  float b=ns(vR*22.)+.5*ns(vR*47.);c*=mix(.92+.1*b,1.,vK*.7);N=normalize(N+(vec3(b,ns(vR*22.+9.),ns(vR*22.+5.))-.6)*.07*(1.-vK)*(cap?0.:1.));sss=.3;ro=.62;spec=.035;
 }
 float wr=0.;if(kind==5&&!cap&&!draw){vec3 q=vR*vec3(7.,11.,9.);wr=ns(q+ns(q*1.7)*2.);N=normalize(N+(vec3(ns(q*1.3+4.),wr,ns(q*2.1))-.5)*.32*(1.-.8*vK));}
 if(kind==7&&!cap){vec3 q=vR*vec3(17.,17.,13.);float a1=ns(q),b1=ns(q*2.3+5.);N=normalize(N+(vec3(a1,b1,ns(q*1.4+9.))-.5)*(draw?.12:.75));ro=.22;}
 float ndv=max(dot(N,V),0.),F=0.;
 if(draw){ // engineering drawing: pale flat tint, one shadow tone, station lines, hatched sections
  float t=.86+.14*smoothstep(-.1,.0,dot(N,normalize(vec3(-.4,.8,.5))));
  vec3 g=pow(c,vec3(1./2.2)),pc=mix(vec3(1.),g,kind==1?.72:.5)*t;float ink=0.;
  if((kind==1||kind==2)&&!cap&&!flat1&&vK<.5){ink=.32*ln(vR.x*5.,.0);ink=max(ink,.32*ln(vR.y*6.+.25,.0));}
  if(cap){pc=mix(vec3(1.),g,.55);float d=kind==6?vR.x-vR.y:vR.x+vR.y;
   if(kind==7)pc=vec3(.10);else if(kind==3){pc=vec3(.62,.64,.67);ink=.8*ln((vR.x+vR.y)*34.,.2);}else if(kind==5){pc=vec3(.82,.88,.90);ink=.55*ln((vR.x+vR.y)*26.,.2)*step(.5,fract(vR.x*22.));}
   else ink=.75*ln(d*(kind==6?24.:13.),.25);}
  if(kind==5)a=cap?1.:mix(.45,.6,vK);
  if(flat1)pc=g;
  pc=mix(pc,vec3(.09,.09,.1),ink);
  o=vec4(pc*a,a);
 }else{
  vec3 key1=vec3(1.,.95,.88)*key,L=normalize(vec3(sweep*.7-vW.x*.35,1.7,.75));
  float d=clamp((dot(N,L)+.18+sss)/(1.18+sss),0.,1.),rim=pow(clamp(dot(N,normalize(vec3(0.,.45,-1.))),0.,1.),1.3);
  vec3 r=c*(d*d*key1*1.4+rim*vec3(.45,.52,.66)*.8+(.5+.5*N.y)*.045+.03+sss*.05);
  float ao=mix(.45,1.,smoothstep(-.42,.05,vW.y));if(floorA>.01)r*=mix(1.,ao,floorA);
  vec3 R=reflect(-V,N),e=studio(R,ro);
  if(kind==7){r=c*e*.9+c*.10+c*d*.45*key+c*rim*.35;}

  else if(kind==3){r=c*e*.55+c*.09+c*d*.26*key+c*rim*.2;}
  else if(kind==5){F=.04+.96*pow(1.-ndv,3.);a=cap?.75:mix(.24+.16*wr,.58,vK)+.45*F;r=vec3(.27,.28,.27)*(d*.75*key+.12+rim*.45)*a+e*(F*.8+.045);}
  else{F=spec+(1.-spec)*pow(1.-ndv,5.)*(1.-ro)*.8;r=r*a+e*F*mix(1.,a,.7)*(1.+1.5*(1.-ro));}
  r=pow(1.-exp(-r*1.75),vec3(1./2.2));
  if(mirror>.5){float f=exp(-(vW.y+.37)*2.6);r*=f;a=max(a,0.);}
  o=vec4(r,kind==5?min(1.,a+e.g*.12):a);
 }
 vec3 vn=view*N;o*=fade;o1=flat1?vec4(.5,.5,0.,1.):vec4(vn.xy*.5+.5,id+(cap?.5:0.),1.);}`;
const VP2=`#version 300 es
in vec2 q;out vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0,1);}`;
const FP=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D C,G;uniform vec2 px;uniform float blur,focus,wipe,time,key,ss,wiping,glow,shade,pho,lod;uniform sampler2D P;uniform vec4 rect;
vec4 pic(vec2 u){vec2 t=(u-rect.xy)/rect.zw;if(pho<.5||t.x<0.||t.x>1.||t.y<0.||t.y>1.)return vec4(0.);vec3 c=textureLod(P,t,lod).rgb;
 float a=0.;for(int i=0;i<8;i++){float k=float(i)*2.4;a+=texture(C,u+px*ss*(vec2(-5.,8.)+vec2(cos(k),sin(k))*float(i+1)*1.1)).a;}return vec4(c*(1.-.045*a),1.);}
vec3 bg(vec2 u){vec4 f=pic(u);if(f.a>0.)return f.rgb;vec2 d=(u-vec2(.5,.60))*vec2(1.,1.25);return vec3(.052,.052,.058)+vec3(.105,.10,.108)*exp(-dot(d,d)*7.)*(.3+.7*key)*glow;}
vec3 get(vec2 u){vec4 s=texture(C,u);return s.rgb+bg(u)*(1.-s.a);}
void main(){float X=gl_FragCoord.x;vec3 c;
 if(X<wipe){
  vec3 P=vec3(.945,.95,.945);vec4 s=texture(C,uv);c=s.rgb+P*(1.-s.a);
  float e=0.;vec4 m=texture(G,uv);
  for(int i=0;i<4;i++){vec2 d=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(1,1):vec2(1,-1))*px*ss*.8;
   vec4 a=texture(G,uv+d),b=texture(G,uv-d);e=max(e,max(step(.03,abs(a.z-b.z)),smoothstep(.28,.6,length(a.xy-b.xy))));}
  c=mix(c,vec3(.08,.085,.09),e*.95);
 }else{
  float r=blur*smoothstep(.10,.55,abs(uv.y-focus))*.017;c=get(uv);
  if(r>.0006){float w=1.;vec2 asp=vec2(px.x/px.y,1.);for(int i=1;i<20;i++){float k=float(i)*2.39996,q=sqrt(float(i)/20.)*r;vec3 s=get(uv+vec2(cos(k),sin(k))*q*asp);float b=1.+3.*dot(s,s);c+=s*b;w+=b;}c/=w;}
  vec2 d=uv-.5;bool onP=pic(uv).a>0.;if(!onP)c*=1.-dot(d,d)*.75;c*=mix(1.,smoothstep(-.12,.46,uv.y),shade);
  c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)*(onP?.0:.028);
 }
 c=mix(c,vec3(.94,.227,.11),wiping*smoothstep(1.6*ss,.6*ss,abs(X-wipe)));
 o=vec4(c,1.);}`;
let U={},UP={},prog,post,meshes={},fbo,texC,texG,rb,tri;
function link(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
const names=(p,U)=>{for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;U[n]=gl.getUniformLocation(p,n)}};
const pick=A=>{const o=new Float32Array(paint.src.length*3);paint.src.forEach((k,i)=>{o[i*3]=A[k*3];o[i*3+1]=A[k*3+1];o[i*3+2]=A[k*3+2]});return o};
const cens=P=>{const o=new Float32Array(paint.flake.length*3);paint.flake.forEach((f,i)=>{const k=seedVert[f]*3;o[i*3]=P[k];o[i*3+1]=P[k+1];o[i*3+2]=P[k+2]});return o};
function mesh(I,A,solid=A.length==2){
 let s=0;const[P,Q]=A;for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
  const g=[0,1,2].reduce((q,i)=>q+[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx][i]*(Q[a+i]+Q[b+i]+Q[c+i]),0);
  if(solid){if(g<0)[I[t],I[t+1]]=[I[t+1],I[t]]}else s+=g}
 if(s<0)for(let t=0;t<I.length;t+=3)[I[t],I[t+1]]=[I[t+1],I[t]];   // outside faces front
 const v=gl.createVertexArray();gl.bindVertexArray(v);
 const b=A.map((a,i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i==7?4:3,gl.FLOAT,false,0,0);return b});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);return{v,b,n:I.length}}
function initGL(){
 prog=link(VS,FS);post=link(VP2,FP);U={};UP={};names(prog,U);names(post,UP);
 const I=()=>{const I=[];for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*ROW+j;I.push(a,a+1,a+ROW,a+1,a+ROW+1,a+ROW)}return I};
 meshes={clay:mesh(I(),[cur.P,cur.N,clayBlob.P,clayBlob.N,clayBlock.P,clayBlock.N]),glue:mesh(I(),[glueA.P,glueA.N,glueStick.P,glueStick.N,glueStick.P,glueStick.N]),foil:mesh([...FOIL.I],FOIL.A,true),
  paint:mesh([...paint.idx],[pick(cur.P),pick(cur.N),pick(paintBlob.P),pick(paintBlob.N),pick(paintPan.P),pick(paintPan.N),cens(cur.P),new Float32Array(paint.misc)])};
 for(const[k,g]of Object.entries({disc:disc(MAG.r,MAG.h),seat:block([.46,.121,.20]),
  ground:{P:[-9,0,-9,9,0,-9,9,0,9,-9,0,9],Q:[0,1,0,0,1,0,0,1,0,0,1,0],I:[0,2,1,0,3,2]}}))meshes[k]=mesh(g.I,[new Float32Array(g.P),new Float32Array(g.Q)]);
 tri=gl.createVertexArray();gl.bindVertexArray(tri);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const q=gl.getAttribLocation(post,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
 fbo=gl.createFramebuffer();texC=texG=rb=null}
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const tr=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
const mm=(...m)=>m.reduce(mul);

const draw=(m,M,kind,col,gloss,id)=>{gl.bindVertexArray(m.v);gl.uniformMatrix4fv(U.M0,false,M);gl.uniform1i(U.kind,kind);gl.uniform3fv(U.col,col);gl.uniform1f(U.gloss,gloss);gl.uniform1f(U.id,id);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};

/* ── state ── */
const cur=body(MAGNET);
let p=0,target=0,yaw=0,pitch=0,vy=0,drag=null,seen=true,last=0,W=1,H=1,raf=0,look=null,Q=1,slow=0,ss=1;
const desk=new Image();let photo=null;
function loadPhoto(){if(!desk.naturalWidth||!gl)return;photo=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,photo);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,desk);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)}
desk.onload=loadPhoto;
function resize(){const d=devicePixelRatio||1;W=stage.clientWidth;H=stage.clientHeight;
 ss=clamp(d,1.6,2)*Q;ss=min(ss,sqrt(2.8e6/(W*H)));const w=cv.width=Math.round(W*ss),h=cv.height=Math.round(H*ss);
 for(const t of[texC,texG])if(t)gl.deleteTexture(t);if(rb)gl.deleteRenderbuffer(rb);
 const tex=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
 texC=tex(gl.LINEAR);texG=tex(gl.NEAREST);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texC,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,texG,0);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
const readScroll=()=>{const s=$('#scroll');target=clamp(-s.getBoundingClientRect().top/(s.offsetHeight-innerHeight))};

const lin=h=>[1,3,5].map(i=>pow(parseInt(h.slice(i,i+2),16)/255,2.2));

const STEEL=[.62,.63,.66],CLAY=lin('#f7c04a'),PALE=lin('#f8d47c');

/* captions and callouts */
const CAPS=[...SHOTS.map(s=>({at:s.at,t:s.cap})),{at:[.535,.60],t:'Aluminum-reinforced chassis.',top:1}].filter(c=>c.t);
for(const c of CAPS){c.el=document.createElement('p');c.el.className=c.top?'cap top':'cap';c.el.textContent=c.t;$('#caps').append(c.el)}
const lab=t=>{const e=document.createElement('p');e.className='lab';e.textContent=t;$('#labs').append(e);return e};
const SECTION=[ // text, point on the part, where the words go
 ['Red watercolor',[-1.05,.205,.07],[-1.12,.86,.07]],['Clay body',[-.02,.20,.07],[0,.86,.07]],['Aluminum foil',[.74,-.158,.07],[1.12,.86,.07]],
 ['Magnet',[-.2,-.17,.07],[-.6,-.8,.07]]].map(([t,a,b])=>({el:lab(t),a,b}));
const PARTS=['Red watercolor','Clay body','Aluminum foil','Hot glue','Magnet'].map(lab);
for(const e of PARTS.slice(0,3))e.classList.add('one');
const dimL=lab('1 Cheeto');

function camera(p,wide){ // → yaw,pitch,look,w,h,d,blur,key
 for(const s of SHOTS)if(p<s.at[1]){const t=at(p,s.at),k=n=>mix(...s[n],t);return{yaw:k('yaw'),pitch:k('pitch'),look:mix3(...s.look,t),w:k('w')*(wide?1:k('w')>1?.97:.86),h:k('w')*(wide?.52:.3),d:k('d'),blur:s.blur,key:k('key')}}
 const tn=ease(at(p,T.turn)),ex=ease(at(p,T.explode)),me=ease(at(p,T.melt));
 const g=wide?1:1.3;
 return{yaw:mix(mix(0,.55,tn),0,me),pitch:mix(mix(0,.34,tn),0,me),look:mix3(mix3([0,0,0],[wide?.25:.05,.55*g,0],ex),[0,0,0],me),
  w:mix(mix(wide?1.9:1.78,wide?2.1:1.78,tn),wide?2:1.75,me),h:mix(mix(1.62,2.3*g,ex),wide?2.95:3.0,me)+(wide?.75:.2)*sin(PI*at(p,[.742,.805])),d:mix(16,11,me),blur:0,key:1}}

for(const[n,pts]of Object.entries(GLOW))$('#glow>g').insertAdjacentHTML('beforeend',`<g id="g-${n}" opacity="0"><polygon class="halo" points="${pts}"/><polygon points="${pts}"/></g>`);
const vis=(e,o)=>{e.style.opacity=o;e.style.visibility=o<.02?'hidden':''};
function render(time){
 const k=n=>ease(at(p,T[n])),wide=W/H>1.05,asp=W/H,g=wide?1:1.3;
 const C=camera(p,wide),idle=still?0:1,ex=k('explode'),me=k('melt'),ph=at(p,T.photo),hold=1-ease(clamp(ph*6));

 const auto=T.drawingIn[0]<=p&&p<T.drawingOut[1]?(p<T.drawingOut[0]?at(p,T.drawingIn):1-at(p,T.drawingOut)):0;
 const w=look===null?ease(auto):look,wipe=w<=0?-9:w>=1?1e5:w*cv.width;
 stage.classList.toggle('paper',w>.5);
 const clean=p<T.drawingIn[1],secret=p<T.drawingIn[0]; // film shows only the finished machine; foil and glue arrive with the drawing
 const flo=p<T.drawingIn[0]?1:(1-k('cutIn'))*1;
 const Yw=C.yaw+(yaw+sin(time*.00035)*.035*idle)*hold,Pt=clamp(C.pitch+pitch*hold,flo>.1?.03:-1.4,1.4),dist=C.d;
 const eye=[C.look[0]+dist*sin(Yw)*cos(Pt),C.look[1]+dist*sin(Pt),C.look[2]+dist*cos(Yw)*cos(Pt)];
 const f=1/(max(C.h,C.w/asp)/dist),zn=dist>5?2:.12,zf=40,V=mul(rx(Pt),mul(ry(-Yw),tr(-C.look[0],-C.look[1],-C.look[2])));V[14]-=dist;
 const VP=mul([f/asp,0,0,0,0,f,0,0,0,0,(zf+zn)/(zn-zf),-1,0,0,2*zf*zn/(zn-zf),0],V);
 const cut=p>T.cutIn[0]&&p<T.cutOut[1]?mix(mix(.62,MAG.z+.03,k('cutIn')),.62,k('cutOut')):9;

 // where each part is: exploded, then as raw material
 const E={paint:2.05*g*ex,body:1.0*g*ex,foil:.30*g*ex,glue:-.33*g*ex,mag:-.84*g*ex},out=sin(PI*ex)*.55;
 const M={blob:2.08,clay:.82,foil:-.34,glue:-1.05,mag:-1.95};
 const Bm=tr(0,mix(E.body,M.clay,me),0),Gm=tr(0,mix(E.glue,M.glue,me),out);
 const magP=[0,mix(MAG.y+E.mag,M.mag,me),mix(MAG.z+out,.1,me)];
 const sc=s=>[s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1];
 // the photo scrolls up behind; each material tracks its own spot on the table, lands, and dissolves into the real one
 const zoom=wide?1.45*H/2016:max(H/2016,W/1070),vw=W/zoom,vh=H/zoom,left=vw<PW?-clamp(918-vw/2,0,PW-vw)*zoom:(W-PW*zoom)/2,topY=-clamp(835-vh/2,0,max(0,2016-vh))*zoom+(1-ph)*(H*1.02+clamp(835-vh/2,0,2016)*zoom);
 const upp=2*max(C.h,C.w/asp)/H,spot=(n,size,tilt)=>{const d=DESK[n],t=ease(clamp((p-d.go)/FLIGHT)),e=clamp((p-d.settle)/.028);return{t,fade:1-ease(clamp((e-.6)/.4)),x:(left+d.at[0]*zoom-W/2)*upp,y:(H/2-topY-d.at[1]*zoom)*upp,s:d.w*zoom*upp/size*mix(HOVER,1,ease(clamp(e/.75))),
  get M(){return mm(tr(this.x,this.y,0),rz(d.turn),rx(tilt),sc(this.s))}}};
 const Hp=spot('paint',.304,.9),Hc=spot('clay',2,.55),Hf=spot('foil',2.3,.95),Hg=spot('glue',1.9,.3),Hm=spot('magnet',.77,.2);

 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,cv.width,cv.height);
 gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,0,1]);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(prog);
 const u=(n,v)=>gl.uniform1f(U[n],v);
 gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform3fv(U.eye,eye);gl.uniformMatrix3fv(U.view,false,[V[0],V[1],V[2],V[4],V[5],V[6],V[8],V[9],V[10]]);
 u('lift',at(p,T.crack));u('shell',E.paint);u('off',E.paint);u('red',MAGNET.red);u('clean',clean?1:0);u('fade',1);u('blobY',M.blob);u('wipe',wipe);u('floorA',flo);u('key',C.key);u('cut',cut);
 u('sweep',sin(time*.00045)*1.1*idle+mix(-1,1,(p*9)%1)*.7);
 const phi=mix(.75*me,PI/2-.25,Hm.t),mp=mix3(magP,[Hm.x,Hm.y,0],Hm.t),Dm=mm(tr(...mp),rx(phi),sc(mix(1,Hm.s,Hm.t)));
 const fade=f=>{u('fade',f);if(f<1)gl.enable(gl.BLEND);else gl.disable(gl.BLEND)};
 const parts=()=>{ // clay, magnet, floor layer, then the see-through things
  u('k1',me);u('k2',Hc.t);gl.uniformMatrix4fv(U.M1,false,Hc.M);fade(Hc.fade);draw(meshes.clay,Bm,2,mix3(mix3(CLAY,PALE,me),lin('#ecc93c'),Hc.t),.3,.1);
  u('k2',Hf.t);gl.uniformMatrix4fv(U.M1,false,Hf.M);fade(Hf.fade);if(!secret)draw(meshes.foil,mm(tr(0,mix(E.foil,M.foil,me),out),rx(.75*me)),7,[.66,.67,.69],.8,.5);
  u('k1',0);u('k2',0);if(clean)draw(meshes.seat,tr(0,MAG.y,0),6,CLAY.map(c=>c*.42),.2,.1);
  draw(meshes.disc,clean?mm(Dm,[1,0,0,0,0,mix(1.3,1,ease(auto)),0,0,0,0,1,0,0,0,0,1]):Dm,3,clean?STEEL.map(c=>c*.62):STEEL,clean?.74:.86,.2);

  gl.enable(gl.BLEND);u('k1',me);u('k2',Hp.t);gl.uniformMatrix4fv(U.M1,false,Hp.M);u('fade',Hp.fade);
  if(me>=1){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
  draw(meshes.paint,tr(0,0,0),1,[1,0,0],.6,.1);
  gl.uniformMatrix4fv(U.M1,false,Hg.M);u('k2',Hg.t);u('fade',Hg.fade);if(cut>2)gl.enable(gl.CULL_FACE);
  if(cut>2&&!clean)draw(meshes.glue,Gm,5,[.8,.8,.76],.88,.4);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)};
 if(flo>.01&&w<1){u('mirror',1);gl.frontFace(gl.CCW);parts();u('mirror',0);
  gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);u('k1',0);u('k2',0);draw(meshes.ground,tr(0,-.375,0),4,[0,0,0],0,0);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT)}
 u('mirror',0);
 parts();

 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texC);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texG);
 const q=(n,v)=>gl.uniform1f(UP[n],v);gl.uniform1i(UP.C,0);gl.uniform1i(UP.G,1);gl.uniform2f(UP.px,1/cv.width,1/cv.height);
 q('blur',C.blur);q('focus',.5);q('wipe',wipe);q('time',still?0:time%997);q('key',C.key);q('ss',ss);q('wiping',w>0&&w<1?1:0);q('shade',p<T.drawingIn[0]?1:0);q('glow',mix(1,1.25,me));q('pho',photo&&ph>0?1:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,photo||texC);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(UP.P,2);
 gl.uniform4f(UP.rect,left/W,1-(topY+2016*zoom)/H,PW*zoom/W,2016*zoom/H);q('lod',max(0,Math.log2(1240/(PW*zoom*ss))));
 gl.bindVertexArray(tri);gl.drawArrays(gl.TRIANGLES,0,3);

 $('#glow>g').setAttribute('transform',`translate(${left.toFixed(1)} ${topY.toFixed(1)}) scale(${zoom.toFixed(4)})`);
 for(const n in GLOW){const e=clamp((p-DESK[n].settle)/.028),a=ease(clamp((e-.6)/.4)),flare=still?0:.25*sin(PI*clamp((p-DESK[n].settle-.017)/.03));$('#g-'+n).setAttribute('opacity',(a*(.8+flare)).toFixed(3))} // the glow comes up as the material fades out
 overlay(VP,k,{E,M,me,ph,ex,wide})}

function overlay(VP,k,s){
 const scr=v=>{const o=[0,1,3].map(r=>VP[r]*v[0]+VP[4+r]*v[1]+VP[8+r]*v[2]+VP[12+r]);return[(o[0]/o[2]*.5+.5)*W,(.5-o[1]/o[2]*.5)*H]};
 const put=(el,[x,y],o,ax=-50,ay=-50)=>{vis(el,o);if(o>.02)el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax}%,${ay}%)`};
 let d='';const line=(a,b)=>d+=`M${a.map(v=>v.toFixed(1))}L${b.map(v=>v.toFixed(1))}`,dot=a=>d+=`M${(a[0]-2.5).toFixed(1)} ${a[1].toFixed(1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0`;
 for(const c of CAPS)vis(c.el,p>=c.at[0]&&p<c.at[1]?ease(clamp((p-c.at[0])/.01)):0);
 const so=p<T.cutOut[0]?k('sectionLabels'):0;
 for(const l of SECTION){const a=scr(l.a),b=scr(l.b),up=b[1]<a[1];put(l.el,b,so,-50,up?-100:0);if(so>.5){line(a,[b[0],b[1]+(up?6:-6)]);dot(a)}}
 let x0=9,x1=-9,y1=-9;if(so>0)for(let i=0;i<cur.P.length;i+=3){x0=min(x0,cur.P[i]);x1=max(x1,cur.P[i]);y1=max(y1,cur.P[i+1])}
 if(so>.5){const y=-1.3,a=scr([x0,y,.07]),b=scr([x1,y,.07]);line(scr([x0,-.5,.07]),[a[0],a[1]+6]);line(scr([x1,-.5,.07]),[b[0],b[1]+6]);line(a,b);
  for(const[q,s]of[[a,1],[b,-1]])d+=`M${q[0]+8*s} ${q[1]-4}L${q[0]} ${q[1]}L${q[0]+8*s} ${q[1]+4}`}
 put(dimL,scr([0,-1.3,.07]),so,-50,20);
 const po=p<T.drawingOut[0]?k('partLabels'):0,E=s.E;
 [s.wide?[1.75,E.paint,0]:[-.8,E.paint-.36,.3],s.wide?[1.75,E.body,0]:[-.8,E.body-.36,.3],s.wide?[1.3,-.2+E.foil,0]:[-.8,-.38+E.foil,.2],[.62,MAG.y+E.glue,.1],[.62,MAG.y+E.mag,.1]].forEach((a,i)=>{const b=scr(a);
  if(i<3&&!s.wide)put(PARTS[i],b,po,-50,0);else{put(PARTS[i],[b[0]+34,b[1]],po,0,-50);if(po>.5)line([b[0]-2,b[1]],[b[0]+28,b[1]])}});
 if(po>.5||(s.ex>.3&&p<T.drawingOut[0])){ // the axis everything was pulled apart along
  const a=scr([0,E.paint+.75,MAG.z]),b=scr([0,E.mag-.55,MAG.z]);let n=0,L=b[1]-a[1];for(let y=0;y<L;y+=n++%2?9:22)if(n%2==0)line([mix(a[0],b[0],y/L),a[1]+y],[mix(a[0],b[0],min(1,(y+16)/L)),min(b[1],a[1]+y+16)])}
 $('#lines').innerHTML=`<path d="${d}"/>`;
 const hero=1-clamp((p-.05)/.03);vis($('#title'),hero)}

function frame(t){raf=0;const dt=min(50,t-last||16);last=t;
 // film shots cut; the camera glides only inside a shot
 const shot=x=>SHOTS.findIndex(s=>x<s.at[1]);
 p=still||shot(p)!=shot(target)?target:p+(target-p)*(1-exp(-dt/110));if(abs(target-p)<1e-5)p=target;
 if(!drag){yaw+=vy*dt;vy*=exp(-dt/400);const rest=Math.round(yaw/(2*PI))*2*PI;yaw=mix(yaw,rest,(1-exp(-dt/1400))*(abs(vy)<.0006?1:0));pitch*=exp(-dt/900)}

 render(t);
 slow=dt>30?slow+1:max(0,slow-.5);if(slow>25&&Q>.5){Q*=.8;slow=0;resize()}   // drop resolution on slow phones
 if(seen&&!window.__hold)raf=requestAnimationFrame(frame)}
const wake=()=>{if(!raf&&seen){last=0;raf=requestAnimationFrame(frame)}};

/* input */
stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:e.timeStamp};vy=0;try{stage.setPointerCapture(e.pointerId)}catch{}});
stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=max(1,e.timeStamp-drag.t);yaw-=dx*.009;vy=mix(vy,-dx*.009/dt,.5);if(e.pointerType=='mouse')pitch=clamp(pitch+dy*.006,-1.2,1.2);drag={x:e.clientX,y:e.clientY,t:e.timeStamp}});
for(const n of['pointerup','pointercancel'])stage.addEventListener(n,()=>drag=null);
// tap a magnet in the photo to see its spec
const pickMagnet=(i,go)=>{document.querySelectorAll('.spot').forEach((b,j)=>b.setAttribute('aria-pressed',i==j));$('#sheet').hidden=!FLEET[i].filmed;$('#soon').hidden=!!FLEET[i].filmed;
 if(go)$('#spec').scrollIntoView({behavior:still?'auto':'smooth',block:'nearest'})};
FLEET.forEach((s,i)=>{const b=document.createElement('button');b.className='spot';b.setAttribute('aria-label','Magnet '+(i+1)+(s.filmed?', spec available':', spec to come'));const[x,y,w,r]=s.spot;b.style.cssText=`left:${x}%;top:${y}%;--w:${w}%;--r:${r}deg`;b.onclick=()=>pickMagnet(i,1);$('#photo').append(b)});
pickMagnet(FLEET.findIndex(f=>f.filmed));

if(gl){initGL();resize();desk.src=DESK_PHOTO;readScroll();p=target;
 new ResizeObserver(()=>{resize();readScroll();wake()}).observe(stage);addEventListener('scroll',readScroll,{passive:true});
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()}).observe(stage);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();seen=false});cv.addEventListener('webglcontextrestored',()=>{initGL();resize();loadPhoto();seen=true;wake()});
 window.zine={at(x,t=0,l){window.__hold=1;if(l!==undefined)look=l;p=target=x;render(t)}};
}else{$('#scroll').style.height='auto';stage.style.height='40vh';const n=document.createElement('p');n.textContent='This browser can’t show 3D. The finished magnets are below.';$('#title').append(n)}
}
