// Old Toronto Board of Education Administration Building. The old College
// Street front now looks into a narrow court behind 155 College. The door
// used today is around the corner, below the raised link to Health Sciences.
import {frame} from './geometry.js'
import {surround} from './masonry.js'
import {band,light} from './college-craft.js'
import {panel,curtain,glassEntry} from './curtain.js'
const terra=0xa48058,umber=0x776145,brick=0xa78a68,cream=0xe5d2ad
const stone=0xd6b88e,lime=0xceb997,rust=0x997857,metal=0x444039,black=0x343634
const lead=0x6a6f6c,copper=0x4a7775,pane=0x30434a,both=[-1,1]
const sash={cols:2,rows:1,trim:cream,stone,ink:umber,glass:pane,t:.089,cap:.082,nose:.284}
function traditional(f,u,y,z,w=1.395,h=2.627){
 light(f,u,y,z,w,h,sash)
 panel(f,u,y+.367,z+.081,w,.104,cream)
 for(const s of both)f.box(u+s*(w*.5+.069),y,z+.062,.152,h+.181,.222,rust,5)
 f.box(u,y+h*.5+.126,z+.067,w+.379,.137,.243,terra,5)
}
function coping(f,y,z,w,d=.527,col=lime){
 f.box(0,y,z,w,.163,d,col,5)
 f.box(0,y-.158,z-.056,w-.162,.192,d-.145,stone,5)
 f.box(0,y+.103,z+.091,w+.073,.068,d+.077,cream,5)
}
function ionic(f,x){
 const v=.586
 f.box(x,6.033,v,1.159,.413,1.005,rust,5)
 for(const [y,r,h] of [[6.222,.634,.18],[6.369,.565,.136],[6.472,.592,.15]]){
    f.post(x,y,v,r,h,lime,r,14,5)
 }
 f.post(x,6.579,v,.517,8.084,stone,.428,14,5)
 f.post(x,14.567,v,.516,.18,lime,.57,14,5)
 f.post(x,14.746,v,.557,.197,stone,.643,14,5)
 f.box(x,15.041,v,1.274,.161,.939,lime,5)
 f.box(x,15.176,v,1.406,.16,1.135,cream,5)
 // Forward scrolls on the Ionic capitals, visible even from under the bridge.
 for(const s of both){
   const u=x+s*.483
   f.line([u,14.836,v-.376],[u,14.836,v+.49],.246,lime,.232,12,5)
   f.line([u,14.833,v+.49],[u,14.833,v+.513],.149,umber,.155,10)
   f.line([u,14.833,v+.513],[u,14.833,v+.557],.108,cream,.093,9,5)
 }
}
function grille(f,x,y,z,w,h){
 for(const off of [.083,h-.049])f.box(x,y+off,z,w+.083,.068,.089,black)
 const n=Math.ceil(w/.144)
 for(let j=0;j<=n;j++){
   const a=x+(j/n-.5)*w
   f.box(a,y+h/2,z,.033,h,.037,black)
   if(!(j%2))f.box(a,y+h*.652,z,.061,.161,.057,metal)
 }
}
function weatheredPediment(f,labels){
 panel(f,0,2.886,.221,2.337,3.83,metal)
 light(f,0,2.824,.245,2.113,3.53,{cols:4,rows:4,t:.118,trim:metal,stone:0})
 for(const y of [1.846,3.868])f.box(0,y,.28,2.18,.122,.179,black)
 surround(f,0,2.868,.323,2.38,3.847,.128,.65,umber)
 surround(f,0,2.868,.407,2.66,4.069,.16,.835,stone)
 surround(f,0,2.868,.375,2.982,4.341,.139,.766,rust)
 for(const s of both){
   f.box(s*1.68,3.246,.343,.291,5.071,.877,stone,5)
   for(const y of [1.223,1.871,2.527,3.177,3.844,4.523,5.12])
     f.line([s*1.677,y,.771],[s*1.677,y,.813],.084,rust,.084,9,5)
   f.box(s*1.613,5.517,.742,.238,.449,.494,umber,5)
   f.box(s*2.359,2.778,.362,.593,1.251,.106,0x745f39)
   f.box(s*2.359,2.777,.423,.497,1.149,.027,0x36483d)
   for(let j=0;j<8;j++)panel(f,s*2.359,2.444+j*.096,.447,.318,.012,0xbeab76)
 }
 f.box(0,.568,.396,3.673,.953,.926,lime,5)
 f.box(0,5.452,.499,3.087,.684,.815,rust,5)
 f.box(0,5.857,.648,3.831,.155,1.055,cream,5)
 f.tri([-1.982,5.931,1.156],[1.982,5.931,1.156],[0,6.893,1.156],stone,5)
 f.tri([-1.331,6.051,1.172],[1.331,6.051,1.172],[0,6.718,1.172],rust,5)
 for(const s of both){
    band(f,0,6.903,2.056*s,5.912,1.221,.156,1.197,cream)
    band(f,0,7.017,2.101*s,5.994,1.285,.075,1.277,copper,8)
 }
 grille(f,0,1.068,.559,2.363,.903)
 labels.add(f,0,5.443,.921,2.658,.276,'ADMINISTRATION  BUILDING','stone')
}
export function boardFront(b,labels){
 const f=frame(b,110.875,365.22,Math.PI-.0025)
 f.box(0,.917,.088,20.342,1.922,.436,lime,5)
 for(let i=0;i<10;i++)f.box(0,2.091+i*.365,.081,20.149,.322,.274,i%3===0?0x9e855f:0xac8f66,7)
 coping(f,1.765,.077,20.431)
 coping(f,5.832,.077,20.642,.789)
 for(const s of both){
    for(const x of [3.966,7.959])traditional(f,s*x,3.623,.273,1.411,2.288)
    f.box(s*8.077,10.591,.304,3.914,9.315,.827,brick,7)
    for(const y of [8.379,12.811])traditional(f,s*7.959,y,.738)
    coping(f.local(8.077*s,0,.472),15.618,.133,4.087,.768)
    light(f,s*7.91,17.893,.06,1.288,1.906,sash)
 }
 for(let i=-1;i<=1;i++){
    const x=i*4.011
    panel(f,x,10.852,.059,3.93,8.926,metal)
    for(const y of [8.381,12.776]){
      light(f,x,y,.093,3.322,3.043,{trim:black,t:.119,stone:0,cols:6,rows:3,ink:metal,glass:0x475562})
      for(const q of [-1,0,1])f.box(x+q*1.036,y,.171,.083,3.174,.167,black)
    }
    for(const s of both)f.box(x,10.54+s*.607,.136,3.655,.105,.177,black)
    for(let j=-1;j<=1;j++)surround(f,x+1.089*j,10.537,.163,.897,.736,.059,.092,black)
    grille(f,x,6.087,.655,3.672,.966)
    for(const s of both)light(f,x+s*.747,17.913,.087,1.182,1.973,sash)
 }
 for(const u of [-5.989,-2.01,2.01,5.989])ionic(f,u)
 f.box(0,15.729,.584,12.476,1.124,1.26,terra,5)
 f.box(0,15.415,.661,12.811,.152,1.331,lime,5)
 labels.add(f,0,15.908,1.231,11.858,.571,'THE   BOARD   OF   EDUCATION','stone')
 f.box(0,16.361,.341,20.262,.273,1.687,lime,5)
 coping(f,16.778,.443,20.986,2.194)
 for(let j=-37;j<=37;j++)f.box(.271*j,16.536,1.251,.138,.254,.276,cream,5)
 coping(f,19.823,.117,20.581,.963)
 weatheredPediment(f,labels)
}

function attic(f,w,n){
 f.box(0,20.18,.166,w+.115,.545,.462,stone,5)
 f.quad([-w/2,20.549,1.206],[w/2,20.549,1.206],[w/2,24.185,.119],[-w/2,24.185,.119],copper,8)
 f.box(0,20.519,.626,w+.299,.161,1.415,metal)
 f.box(0,24.223,.026,w+.169,.154,.466,lead)
 for(const s of both)f.tri([s*w/2,20.518,1.202],[s*w/2,20.518,0],[s*w/2,24.198,0],copper,8)
 for(let i=0;i<=22;i++){
    const x=(i/22-.5)*w
    f.line([x,20.581,1.206],[x,24.177,.131],.037,metal,.037,4)
 }
 for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(w-1.427)/n
    f.box(x,22.148,.793,2.882,2.691,1.247,lead,8)
    f.box(x,23.518,.811,3.052,.191,1.536,metal)
    light(f,x,22.165,1.431,2.484,2.041,{...sash,trim:metal,stone:0,rows:2})
 }
}
function link(b){
 // The connector is supported at both ends of the short span above
 // the driveway. Its lowest soffit is the 4 m local survey plane.
 const f=frame(b,97.939,364.667,-Math.PI/2+.0023)
 for(const s of both){
   const g=s<0?f.local(0,0,-1.302,Math.PI):f.local(0,0,1.302)
   g.box(0,4.28,0,17.612,.613,.183,stone,5)
   g.box(0,8.19,0,17.623,.475,.128,stone,5)
   curtain(g,0,6.264,.089,17.482,3.249,11,1,{frame:metal,glass:0x435560,bar:.092,slab:.763})
   g.box(0,8.46,0,17.733,.139,.418,lead)
   for(const j of [-1,0,1])g.box(j*8.659,6.39,.177,.223,3.914,.311,cream,5)
 }
 for(const z of [358.893,363.74,368.613]){
   const g=frame(b,97.954,z)
   g.box(0,3.967,0,2.597,.094,.17,lead)
   g.box(0,3.901,0,.789,.048,.197,0xf5e1bc,6)
 }
 const block=frame(b,96.639,377.976,-Math.PI/2)
 block.box(0,4.492,.042,9.156,1.071,.201,stone,5)
 for(let j=-1.5;j<2;j++)light(block,2.11*j,6.778,.089,1.589,2.739,sash)
 coping(block,9.492,.122,9.463)
 const end=frame(b,98.72,382.501)
 light(end,0,6.638,.054,2.629,3.048,{...sash,cols:3,rows:2})
 coping(end,9.491,.091,4.473)
}
function adminEntry(f,labels,u){
 f.box(u,2.017,.171,3.795,3.788,.464,terra,5)
 surround(f,u,1.726,.429,2.986,3.211,.176,.412,stone,5)
 surround(f,u,1.726,.333,3.399,3.427,.128,.351,umber,5)
 panel(f,u,1.733,.423,2.881,3.113,black)
 glassEntry(f,u,.086,.462,1.833,2,{frame:black,mat:stone})
 for(const s of both){
    light(f,u+s*1.211,1.214,.49,.393,2.163,{cols:1,rows:1,trim:metal,stone:0})
    f.box(u+s*1.825,2.41,.541,.173,.307,.192,black)
    f.box(u+s*1.825,2.385,.661,.145,.214,.158,0xffd99b,6)
 }
 f.box(u+1.578,1.178,.651,.179,.342,.137,metal)
 panel(f,u+1.578,1.239,.727,.113,.073,0x95a7b4)
 f.box(u,3.384,.617,3.796,.156,1.343,stone,5)
 f.box(u,3.504,.649,3.885,.108,1.407,lead)
 f.box(u,3.307,1.108,.653,.093,.196,0xfadec0,6)
 curtain(f,u,2.821,.503,2.742,.77,4,1,{frame:metal})
 labels.add(f,u,2.769,.709,1.676,.318,'263   McCAUL','campus')
 labels.add(f,u-2.785,2.194,.363,1.386,.496,'Old Admin Building','campus')
}
function sides(f,w,n,west=false,east=false,labels){
 f.box(0,.746,.043,w+.08,1.572,.234,stone,5)
 for(let i=0;i<=n;i++){
    const x=(w-.81)*(i/n-.5)
    f.box(x,8.566,.118,.672,14.239,.349,brick,7)
    f.box(x,1.943,.161,.838,1.107,.495,rust,5)
 }
 for(let j=0;j<n;j++){
    const u=(w-.81)*(j/n+.5/n-.5)
    for(const [y,h] of [[.698,.825],[3.78,2.827],[8.332,2.838],[12.964,2.785],[17.957,1.766]]){
      if(west&&y<5&&(Math.abs(u+8.337)<3.274))continue
      if(west&&y>6&&y<10&&Math.abs(u+1.053)<5.834)continue
      if(east&&Math.abs(u)<2.62)continue
      if(y<1)light(f,u,y,.214,1.609,h,{...sash,trim:metal,rows:2,stone:0})
      else if(y>16)light(f,u,y,.079,1.418,h,{...sash,rows:2})
      else traditional(f,u,y,.067,1.588,h)
    }
 }
 for(const y of [1.449,5.812,15.769,19.726])coping(f,y,.121,w+.329,y>15?.904:.536)
 if(west)adminEntry(f,labels,-8.305)
}
export function adminSides(b,labels){
 const west=frame(b,100.825,378.91,-Math.PI/2+.00182)
 const east=frame(b,120.874,378.949,Math.PI/2+.00183)
 const back=frame(b,110.829,392.626,-.0025)
 sides(west,27.391,8,true,false,labels)
 sides(east,27.381,8,false,true)
 sides(back,20.041,6)
 const stair=frame(b,125.302,378.947,Math.PI/2)
 for(let i=0;i<5;i++)light(stair,0,2.482+i*4.368,.058,2.881,2.763,{...sash,cols:3,rows:3})
 coping(stair,23.987,.047,5.275)
 link(b)
}
export function adminRoof(b){
 for(const f of [frame(b,110.875,365.222,Math.PI-.0025),frame(b,110.828,392.627,-.0024)])attic(f,14.973,3)
 for(const f of [frame(b,100.826,378.918,-Math.PI/2+.00181),frame(b,120.874,378.952,Math.PI/2+.00181)])attic(f,20.127,4)
 const m=frame(b,110.85,378.924)
 m.box(0,28.393,0,5.726,.173,4.479,metal)
 for(const s of both){
   const end=m.local(0,0,2.145*s,s<0?Math.PI:0)
   panel(end,0,26.578,.031,3.73,1.636,lead)
   for(let j=0;j<9;j++)end.box(0,25.875+j*.173,.099,3.719,.068,.117,metal)
 }
}


// Raised bed and walk between the Exam Centre and the old building.
export function adminCourt(b,labels){
 const f=frame(b,83.941,366.547)
 // Interrupted for the north–south path from the exam building.
 for(const [u,w] of [[-16.541,8.882],[2.966,17.644]]){
   f.box(u,.121,0,w,.247,2.319,0xb4aea3,5)
   f.box(u,.258,0,w-.299,.096,1.991,0x665849,10)
   const n=Math.floor(w/1.033)
   for(let i=0;i<n;i++){
      const x=u+(i/(n-1)-.5)*(w-1.277)
      f.box(x,.35,0,1.175,.173,1.929,i%3?0x6c8040:0x7a8845,9)
   }
 }
 const sign=frame(b,95.347,366.176,-Math.PI/2-.195)
 sign.box(0,1.151,0,1.435,2.061,.134,0x152f53)
 for(const s of both)sign.box(s*.656,1.019,-.088,.079,2.043,.129,metal)
 labels.add(sign,0,1.941,.074,1.307,.244,'University of Toronto','campus')
 labels.add(sign,0,1.441,.074,1.283,.229,'263   McCAUL   ST','campus')
 labels.add(sign,0,.969,.074,1.195,.161,'Old Admin Building','campus')
 for(let j=0;j<5;j++){
    const u=j*1.771-3.421
    f.box(u,.029,2.913,.044,.11,2.491,lead)
 }
}

