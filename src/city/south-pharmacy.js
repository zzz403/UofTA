import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { pharmacy, pharmacyNorth } from './south-access.js'
import { wall, apron } from './south-trim.js'

const charcoal=0x252f30, cap=0x575f60, mullion=0x3d4749

// The city survey includes the circular pilotis, the east vestibule and
// seven lab floors above the 18.2 m soffit. Preserve these volumes. Vary
// the area of frit on each face instead of adding a second set of windows.
function researchRange(b,f,n,opaque) {
  const w=f.w+.062, pale=0xb7bfbe
  panel(f,0,37.94,.129,w,39.452,0x788688,1)
  for(let i=0;i<7;i++){
    const y=18.201+i*4.15
    panel(f,0,y+1.011,.164,w,2.02,pale,1)
    panel(f,0,y+3.057,.173,w,2.063,0x2c3c43,14)
    const t=n===13&&i>2 ? opaque+2 : opaque
    if(t>0)panel(f,(t/n-1)*w*.5,y+3.592,.189,w*t/n,1.004,0xb2bcb9,1)
    b.level=1
    for(const y0 of [0,1.007,2.055,3.123])
      panel(f,0,y+y0,.214,w,.048,charcoal)
    b.level=0
    panel(f,0,y+.051,.217,w,.097,mullion)
  }
  panel(f,0,52.501,.171,w,10.423,pale,1)
  for(let j=0;j<11;j++)panel(f,0,47.252+j*1.039,.204,w,.065,cap)
  for(let j=0;j<=n;j++)panel(f,w*(j/n-.5),37.94,.223,.052,39.536,cap)
  f.box(0,57.689,.134,w+.264,.147,.314,mullion)
  f.box(0,18.207,.099,w+.211,.18,.278,charcoal)
}

// A shallow section of a suspended teaching pod sits between the
// glazing and the back-painted atrium wall. The silhouette changes on
// the corner, with the curtain-wall uprights remaining in front.
function pod(f,x,h,w,d) {
  const colours=[0x4b7378,0x659a9b,0x70b1b3,0x9fc8c3,0xc7d6cb,0x9dafab]
  const point=(i,j)=>{
    const a=Math.PI*i/16,t=Math.PI*(j/6-.5),r=Math.pow(Math.sin(a),.59)
    return [x-w*.5*Math.cos(a),h+d*.5*r*Math.sin(t),.097+.134*r*Math.cos(t)]
  }
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
    const tone=colours[j]
    const a=point(i,j),c=point(i+1,j),e=point(i+1,j+1),g=point(i,j+1)
    if(i===0)f.tri(a,c,e,tone,1)
    else if(i===15)f.tri(a,c,g,tone,1)
    else f.quad(a,c,e,g,tone,1)
  }
}

function atrium(b,f,n,face) {
  const w=f.w+.019
  panel(f,0,9.09,.056,w,18.171,0x16292c,14)
  if(face==='east') {
    pod(f,-7.429,6.608,11.91,5.327)
    pod(f,4.971,12.333,8.878,4.138)
  }
  if(face==='south')pod(f,11.039,6.608,11.034,5.327)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w
    if(face==='west'||face==='north')panel(f,x,9.104,.123,.107,18.19,mullion)
    else {
      f.box(x,9.104,.256,.116,18.191,.129,charcoal)
      panel(f,x,9.104,.331,.061,18.19,cap)
    }
  }
  for(let j=0;j<6;j++){
    const y=j*3.626+.094
    f.box(0,y,.167,w+.141,.102,.303,charcoal)
    if(j===0||j===5)continue
    b.level=1
    panel(f,0,y+1.823,.334,w,.044,cap)
    for(let i=1;i<n;i++)panel(f,w*(i/n-.5),y+.184,.351,.176,.088,0x879392)
    b.level=0
  }
}

function eastVestibule(f,labels){
  apron(f,0,0,4.132,10.906,0xbfbeb7)
  f.box(0,1.811,.031,4.168,3.506,.162,charcoal)
  glassEntry(f,0,.093,.131,3.643,4,{frame:mullion,glass:0x263332,h:2.538})
  f.box(0,3.495,-.674,4.555,.158,2.368,cap)
  panel(f,0,3.013,.161,3.792,.673,0x425052,14)
  labels.add(f,0,3.021,.208,3.201,.435,'Leslie Dan Pharmacy')
  for(const s of [-1,1]){
    const wing=f.local(s*2.067,0,-.691,s*Math.PI*.5)
    curtain(wing,0,1.766,.029,1.52,3.384,2,1,{frame:cap,glass:0x24383c})
    f.box(s*2.111,1.757,.101,.121,3.429,.203,cap)
    f.box(s*1.338,3.409,.266,.486,.063,.178,0xfff0d1,6)
  }
}

export function leslieDan(b,labels){
  const faces=[
    // Outside face, inner curtain wall, panel and mullion counts.
    [185.4,289.95,227,290.05,187.8,286.25,222.2,286.35,13,22,8,'south'],
    [227,290.05,227.1,255.45,222.2,286.35,222.25,259.1,11,17,4,'east'],
    [227.1,255.45,185.5,255.35,222.25,259.1,187.9,259.05,13,22,0,'north'],
    [185.5,255.35,185.4,289.95,187.9,259.05,187.8,286.25,11,17,7,'west'],
  ]
  for(const [x,z,X,Z,u,v,U,V,n,m,t,name] of faces){
    const f=wall(b,x,z,X,Z)
    researchRange(b,f,n,t)
    atrium(b,wall(b,u,v,U,V),m,name)
    for(let j=0;j<n;j++){
      const dx=f.w*((j+.5)/n-.5)
      f.box(dx,18.116,-.694,.25,.082,.234,charcoal)
      f.box(dx,18.061,-.694,.185,.046,.155,0xffe4b9,6)
    }
  }
  b.box(206.219,18.157,272.717,41.75,.098,34.699,0x605e58,-.002578)
  b.box(224.58,.019,272.403,4.866,.091,34.441,0xb5b4ab,-.002578,5)
  b.box(203.886,.019,288.07,36.53,.091,3.492,0xb5b4ab,-.002578,5)
  eastVestibule(frame(b,pharmacy.x,pharmacy.z,pharmacy.a),labels)
  const back=frame(b,pharmacyNorth.x,pharmacyNorth.z,pharmacyNorth.a)
  apron(back,0,0,2.681,10.127,0xb7b7ae)
  back.box(0,3.464,-.61,2.847,.148,2.136,cap)
  panel(back,0,2.882,.067,2.273,.929,0x304147,14)
  glassEntry(back,0,.081,.069,2.093,2,{frame:cap})
}
