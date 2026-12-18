import { frame } from './geometry.js'
import { panel, parapet, glassEntry } from './curtain.js'
import { naylor, naylorSouth } from './south-access.js'
import { light, wall, apron, iron } from './south-trim.js'

const stone=0xbeb7aa, pale=0xdbd4c3, sill=0xa59580, bronze=0x483629, copper=0x4b685d
const floors=[5.075,9.075,13.075]
const eastSlots=[220.95,223.45,225.95,228.45,230.95,233.45,235.95,238.45,240.95]

// A 45-degree front at Queen's Park Crescent joins a broad north wall
// to the more closely spaced windows facing the road. The survey even
// retains nine window slots on the east, with a continuous wall behind.
// Keep the glass in front of that wall and behind the stone surrounds.
function masonry(b,f,screen=true) {
  if(screen)panel(f,0,8.45,.032,f.w,16.954,0xa69784,2)
  f.box(0,.521,.036,f.w,1.069,.153,0x948169,5)
  for(const y of [3.231,7.185,11.184])f.box(0,y,.057,f.w+.078,.159,.277,stone,5)
  f.box(0,14.873,.115,f.w+.165,.143,.392,sill,5)
  f.box(0,15.472,.148,f.w+.493,.231,.645,pale,5)
  f.box(0,15.674,.202,f.w+.613,.193,.712,stone,5)
  f.box(0,15.826,.209,f.w+.704,.074,.832,copper,8)
  f.box(0,16.947,.117,f.w+.434,.124,.481,stone,5)
  const n=Math.floor(f.w/.634)
  for(let j=0;j<n;j++)f.box((j+.5-n*.5)*f.w/n,15.105,.168,.227,.309,.486,stone,5)
  const m=Math.floor(f.w/3.611)
  for(let j=0;j<m;j++){
    const u=(j+.5-m*.5)*f.w/m
    panel(f,u,16.448,.069,1.64,.713,0x47433d)
    b.level=1
    for(let k=-2;k<=2;k++){
      panel(f,u+k*.284,16.443,.112,.143,.723,stone,5)
      panel(f,u+k*.284,16.371,.118,.192,.234,pale,5)
    }
    b.level=0
  }
}

function grid(b,f,u,j,v=.127,w=1.354) {
  const y=floors[j],t=2.218
  panel(f,u,y,.081,w+.441,t+.472,stone,5)
  light(b,f,u,y,v,w,t,3,4,iron)
  panel(f,u,y+.397,v+.062,w,.083,bronze)
  f.box(u,y-1.201,.089,w+.443,.139,.323,sill,5)
  f.box(u,y+1.258,.081,w+.522,.224,.278,stone,5)
  if(j===2)return
  f.quad([u-.158,y+1.151,.241],[u+.158,y+1.151,.241],[u+.233,y+1.623,.241],[u-.233,y+1.623,.241],pale,5)
}
function bay(b,f,u,low=true) {
  for(let j=0;j<3;j++)grid(b,f,u,j)
  if(low)light(b,f,u,1.94,.139,1.236,1.529,3,3,iron)
}

function east(b) {
  const f=wall(b,227.25,243.65,227.4,218.65)
  masonry(b,f,false)
  for(const z of eastSlots){
    const x=231.15-z
    light(b,f,x,1.951,.157,1.212,1.531,3,3)
    for(const y of floors){
      light(b,f,x,y,.048,1.325,2.132,3,4,iron)
      f.box(x,y-1.149,.052,1.663,.128,.378,sill,5)
      for(let s of [-1,1])f.box(x+s*.726,y,-.021,.13,2.463,.34,stone,5)
      f.box(x,y+1.163,.012,1.647,.151,.343,stone,5)
    }
  }
  for(let k=0;k<2;k++){
    const a=k?-6.015:6.691
    f.box(a,9.211,.098,.337,11.246,.227,pale,5)
  }
}

function gable(f) {
  const pt=(i,r,y)=>[r*Math.cos(i*.261799),10.274+y*Math.sin(i*.261799),.261]
  for(let i=0;i<12;i++)f.quad(pt(i,1.584,.918),pt(i,1.898,1.107),
    pt(i+1,1.898,1.107),pt(i+1,1.584,.918),pale,5)
  f.box(0,10.274,.126,4.016,.243,.497,sill,5)
  f.line([0,10.749,.209],[0,10.749,.458],.354,stone,.327,10,5)
  f.line([0,10.74,.453],[0,10.74,.494],.263,bronze,.252,8)
  for(let d of [-1,1]){
    f.box(d*1.184,8.748,.199,.352,3.104,.476,pale,5)
    f.box(d*1.184,10.073,.247,.474,.253,.573,stone,5)
  }
}

function entrance(b,labels){
  const f=frame(b,naylor.x,naylor.z,naylor.a)
  const h=naylor.h
  apron(f,0,naylor.length-.05,naylor.w,6.547)
  for(let k of [-1,1]){
    for(let j=0;j<8;j++)f.box(k*1.798,h*.5-j*.077,1.836+.331*j,.252,h-j*.154+.075,.359,stone,5)
    f.post(k*1.799,h-.093,.273,.032,1.086,iron)
    f.line([k*1.799,h+.958,.237],[k*1.799,h+.958,1.721],.041,iron)
    f.line([k*1.799,h+.958,1.692],[k*1.799,1.042,4.433],.041,iron)
    for(let j of [0,3,7])f.post(k*1.799,h-.048-j*.154,1.786+j*.331,.028,1.039,iron)
    const x=k*1.451
    f.post(x,h-.01,.472,.25,4.62,stone,.204,10,5)
    f.box(x,h+.224,.463,.618,.498,.711,sill,5)
    f.box(x,5.779,.498,.693,.489,.804,pale,5)
    f.box(x,5.432,.477,.541,.155,.654,stone,5)
    f.box(k*2.057,3.378,.241,.204,.456,.488,bronze)
    f.post(k*2.057,3.423,.416,.151,.629,0xffe8bd,.218,6,6)
    f.post(k*2.057,4.057,.416,.287,.13,bronze,.125,6)
    const u=k*.524
    f.box(u,h+1.397,.199,1.025,2.754,.138,bronze,10)
    for(let j=0;j<3;j++){
      const y=h+.513+j*.844
      panel(f,u,y,.275,.819,.674,0x675037,10)
      panel(f,u,y,.286,.746,.594,0x352920,10)
      panel(f,u,y,.297,.644,.502,j===2?0x28373a:bronze,j===2?14:10)
    }
    f.box(k*.163,h+1.383,.339,.054,.311,.101,0xb3965a)
  }
  f.box(0,4.384,.173,2.537,.647,.223,stone,5)
  panel(f,0,4.906,.166,2.096,.323,darkGlass,14)
  f.box(0,5.517,.183,2.581,.516,.389,sill,5)
  f.box(0,6.017,.417,3.771,.189,1.221,stone,5)
  f.box(0,6.307,.481,4.411,.428,1.349,pale,5)
  f.box(0,6.593,.582,4.509,.128,1.508,copper,8)
  f.box(0,5.18,1.078,3.954,.206,2.452,copper,8)
  for(let i=-4;i<=4;i++)f.box(i*.433,5.075,1.12,.078,.117,2.319,bronze)
  parapet(f,0,6.677,1.231,3.904,.779,stone)
  labels.add(f,0,4.366,.299,2.343,.371,'C. David Naylor','stone')
  light(b,f,0,8.603,.119,1.814,2.878,3,5,iron)
  gable(f)
  grid(b,f,0,2)
}
const darkGlass=0x38474d

export function naylorBuilding(b,labels){
  const face=wall(b,227.4,218.65,215.45,206.75)
  masonry(b,face)
  for(const x of [-7.031,-4.618,2.891,5.856])bay(b,face,x)
  for(const d of [-1,1]){
    for(let i=0;i<21;i++)face.box(d*(face.w*.5-.243),.407+i*.682,.085,.582+.176*(i%2),.656,.235,stone,5)
  }
  entrance(b,labels)
  east(b)
  const facades=[
    [215.45,206.75,182.9,206.55,11],
    [182.9,206.55,182.8,230.2,8],
    [182.8,230.2,199.05,230.3,5],
    [212.35,243.6,227.25,243.65,5],
  ]
  for(const [x,z,X,Z,n] of facades){
    const f=wall(b,x,z,X,Z)
    masonry(b,f)
    for(let i=0;i<n;i++)bay(b,f,(i+.5-n*.5)*f.w/n,z!==243.6||i!==n-1)
  }
  const s=wall(b,199.3,243.6,212.35,243.6)
  for(let j=0;j<5;j++){
    light(b,s,(j-2)*2.527,2.092,.068,1.293,1.81,2,3,iron)
    grid(b,s,(j-2)*2.527,0)
  }
  s.box(0,7.765,.094,13.25,.317,.377,stone,5)
  const f=frame(b,naylorSouth.x,naylorSouth.z,naylorSouth.a)
  apron(f,0,0,2.982,9.575)
  glassEntry(f,0,.083,.159,1.893,2,{frame:bronze,h:2.464,hood:1.352})
  labels.add(f,0,2.763,.283,1.814,.274,'6 Queen’s Park','street')
}
