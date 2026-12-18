import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { prattNorth, prattEast } from './south-access.js'
import { wall, light, apron, iron } from './south-trim.js'

const buff=0xb59d89, warmer=0xae8a60, stone=0xd5cabe, white=0xe3ded1
const vent=0x4d5656, steel=0x969a95, dark=0x212827
const lights=[7.975,12.168,16.179]
const curve=[[-13.45,232],[-13.75,230.5],[-14.55,229.25],[-15.3,228.6],[-16.5,228.1],[-19.25,227.95]]

function base(b,f,n){
  const w=f.w
  panel(f,0,2.797,.036,w,5.521,0x92714e,7)
  panel(f,0,.547,.046,w,.897,0x504639,5)
  f.box(0,1.194,.074,w,.382,.236,stone,5)
  panel(f,0,4.584,.071,w,.547,dark)
  f.box(0,4.974,.048,w,.189,.213,warmer,7)
  panel(f,0,5.327,.045,w,.551,0x976e41,7)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*w/n, step=w/n
    light(b,f,x,.634,.083,step-.612,.629,5,1,iron)
    f.box(x-step*.5+.083,.517,.073,.286,1.097,.224,stone,5)
    for(let j of [-1,0,1]){
      const u=x+j*1.128
      panel(f,u,3.078,.073,.497,2.192,0x564336,7)
      panel(f,u,3.108,.082,.339,1.661,0x5d7374,14)
      for(let y of [2.051,4.102])f.box(u,y,.083,.492,.218,.184,0xc3aa87,5)
      for(let z=.038;z<1;z+=.5)panel(f,u+z,4.581,.109,.055,.564,steel)
    }
  }
}

function bands(f){
  panel(f,0,9.837,.049,f.w,8.443,buff,7)
  f.box(0,14.124,.016,f.w,.125,.187,0x807365,5)
  panel(f,0,16.198,.046,f.w,4.049,0xbfb4a5,5)
  f.box(0,18.213,.049,f.w,.156,.182,white,5)
}

function casements(b,f,n,ground=true) {
  if(ground)base(b,f,n)
  bands(f)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*f.w/n
    for(let j=0;j<2;j++)for(const d of [-1,1]){
      light(b,f,x+d*.782,lights[j],.096,1.045,2.174,1,1,dark)
      f.box(x+d*.782,lights[j]-1.128,.123,1.171,.074,.319,0x8e7d66,5)
    }
    light(b,f,x,lights[2],.091,3.44,2.235,4,1,iron)
    panel(f,x,17.316,.148,3.588,.077,dark)
    for(const d of [-1,1])panel(f,x+d*f.w/n*.499,9.842,.067,.044,8.298,0xd3c3b1,7)
  }
}

// Upper storeys turn back on the short surveyed facets. The first level
// remains rectangular, with a ribbon light immediately above the vents.
function corner(b) {
  for(let i=1;i<curve.length;i++){
    const f=wall(b,...curve[i-1],...curve[i])
    bands(f)
    const start=i===1?.32:0,end=i===curve.length-1?1.132:0
    const w=f.w-start-end,x=(start-end)*.5
    for(const y of lights){
      panel(f,x,y,.102,w+.03,2.394,dark)
      panel(f,x,y,.114,w-.052,2.194,0x41575e,14)
      panel(f,x-w*.5,y,.139,.082,2.367,iron)
      panel(f,x+w*.5,y,.139,.059,2.367,iron)
      panel(f,x,y+1.311,.074,w,.227,stone,5)
    }
  }
  const north=wall(b,-13.45,228,-19.25,227.95)
  base(b,north,1)
  north.box(0,5.468,.052,north.w+.149,.175,.297,white,5)
}

function king(b,labels){
  const f=wall(b,-13.5,249.2,-13.45,228)
  base(b,f,4)
  const upper=wall(b,-13.5,249.2,-13.45,232)
  casements(b,upper,3,false)
  f.box(f.w*.5-2.006,5.479,.082,4.183,.175,.36,white,5)
  f.box(2.637,2.213,.115,2.663,1.192,.143,0x3c386b)
  labels.add(f,2.637,2.432,.192,2.481,.444,'Building Science')
  labels.add(f,2.637,1.917,.193,2.481,.425,'Environmental Engineering')
  labels.add(f,8.211,1.219,.198,.661,.267,'1965','stone')
  corner(b)
}

function entry(b,labels) {
  const f=frame(b,prattNorth.x,prattNorth.z,prattNorth.a)
  apron(f,0,0,2.529,6.166)
  f.box(0,2,.048,2.788,4.082,.188,0x65584a,5)
  glassEntry(f,0,.089,.186,2.207,2,{frame:steel,h:2.441,hood:1.99})
  labels.add(f,0,3.561,.194,2.467,.472,'D. L. Pratt Building')
  for(const y of lights){
    light(b,f,0,y,.059,2.448,2.873,2,2,iron)
    f.box(0,y+1.564,.069,2.774,.197,.257,stone,5)
  }
  const east=frame(b,prattEast.x,prattEast.z,prattEast.a)
  apron(east,0,0,1.903,8.354)
  glassEntry(east,0,.08,.105,1.703,2,{frame:dark,h:2.371,hood:1.434})
  labels.add(east,0,3.428,.159,1.922,.358,'6 King’s College Rd','street')
  const tower=wall(b,-20.6,255.65,-20.6,251.55)
  for(const y of [3.337,...lights])light(b,tower,0,y,.081,1.334,2.483,2,2,dark)
  const south=wall(b,-24.45,255.6,-20.6,255.65)
  for(const y of lights)light(b,south,0,y,.072,1.392,2.764,2,3,iron)
}

function gallery(b) {
  // The survey already contains this crossing to Sandford Fleming and
  // the opening at 9.4 m. Model only the two exposed curtain walls.
  const a=wall(b,-56.45,205.77,-56.5,220.5)
  const d=wall(b,-53.15,220.5,-53.1,205.78)
  for(const f of [a,d]){
    light(b,f,0,11.407,.088,14.328,2.345,11,1,dark)
    f.box(0,9.789,.024,f.w,.753,.159,0x947250,7)
    f.box(0,12.88,.033,f.w,.46,.157,0x947250,7)
    f.box(0,13.154,.099,f.w,.089,.239,steel)
  }
}

function serviceYard(b){
  const f=wall(b,-44.8,244.8,-31.3,244.8)
  for(let i=-1;i<=1;i++){
    light(b,f,i*4.083,2.297,.068,3.785,3.759,4,4,steel)
    for(let y of lights)light(b,f,i*4.083,y,.069,2.617,2.211,3,1)
  }
  const corner=wall(b,-20.9,249.2,-13.5,249.2)
  for(let i of [-1,1])for(let y of lights)light(b,corner,i*1.652,y,.054,2.163,2.216,2,1)
  const west=wall(b,-66.65,231.9,-66.7,246.5)
  for(let i=-1;i<=1;i++)for(const y of [2.743,...lights])light(b,west,i*4.547,y,.081,2.692,2.234,3,1)
}

export function prattBuilding(b,labels) {
  king(b,labels)
  entry(b,labels)
  casements(b,wall(b,-22.5,226.85,-42.2,226.8),4)
  casements(b,wall(b,-46.2,220.55,-65.9,220.5),4)
  casements(b,wall(b,-46.25,229.05,-46.2,220.55),2)
  casements(b,wall(b,-65.9,220.5,-65.95,231.9),2)
  const mechanical=wall(b,-46.2,220.55,-61.2,220.5)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*3.335
    panel(mechanical,u,20.649,.054,2.364,2.091,vent)
    for(let j=0;j<6;j++)panel(mechanical,u,19.828+j*.309,.063,2.278,.106,steel)
  }
  gallery(b)
  serviceYard(b)
}
