import { frame, TAU } from './geometry.js'
import { panel, curtain } from './curtain.js'
import { mech, astro } from './south-access.js'
import { wall, inset, light, apron, placard, courses, lobby, ashlar, cap, zinc, iron } from './south-trim.js'

const bronze = 0x343637
const tarnish = 0x648076
const stone = 0xc8bfad

function recessedDoor(f, width, height, depth, n) {
  const half=width*.5
  for(const s of [-1,1]){
    f.box(s*half,height*.5,depth*.5,.422,height,depth,stone,5)
    f.box(s*half,.563,depth*.5,.439,1.136,depth+.015,0xa59e92,5)
    f.box(s*half,height*.5,depth+.055,.464,height,.154,ashlar,5)
    f.box(s*half,1.112,depth+.068,.496,.086,.172,0xafa99e,5)
  }
  f.box(0,height,.116,width+.476,.363,.323,stone,5)
  f.box(0,height+.112,depth*.538,width+1.006,.151,depth*1.134,iron)
  f.box(0,height+.216,depth*.566,width+1.094,.088,depth*1.161,tarnish)
  f.box(0,height-.023,depth*.502,width+.481,.123,depth,0x938d7f,5)
  for(let i=0;i<n;i++) {
    const u=((i+.5)/n-.5)*(width-.442)
    for(const d of [.26,.73])f.box(u,height-.094,depth*d,(width-.44)/n-.078,.068,depth*.394,0xbeb7a8,5)
  }
  f.box(0,height-.16,depth*.603,.544,.084,.354,iron)
  f.box(0,height-.215,depth*.603,.439,.065,.25,0xfceac1,6)
}

function ribbon(b,f,u,y,w,n,k) {
  light(b,f,u,y,.103,w,1.702,n,1,bronze)
  for(const s of [-1,1]){
    f.box(u,y+s*.933,.121,w+.263,.131,.309,ashlar,5)
    f.box(u,y+s*.857,.197,w+.112,.072,.267,bronze)
  }
  for(let i=1;i<n;i++){
    const a=u+w*(i/n-.5)
    f.box(a,y,.176,.077,1.721,.147,bronze)
    if((i+k)%3===1){
      panel(f,a+w/n*.5,y+.328,.219,w/n-.081,.038,bronze)
      panel(f,a+w/n*.5,y+.569,.221,w/n-.103,.418,0xa4a095,5)
    }
  }
  for(const s of [-1,1])f.box(u+s*(w*.5+.056),y,.101,.126,1.843,.252,stone,5)
}

// The clock is set directly in the limestone. Individual metal markers
// follow the wall with an open centre rather than a separate dial.
function clock(f) {
  const u=-.67,h=18.446
  const point=(a,r,v=.192)=>[u+r*Math.sin(a),h+r*Math.cos(a),v]
  for(let i=0;i<12;i++) {
    const a=i*TAU/12
    f.line(point(a,.97),point(a,1.315),.041,bronze)
  }
  f.line(point(1.108,-.174,.241),point(1.108,.775,.241),.068,iron)
  f.line(point(4.087,-.272,.313),point(4.087,1.186,.313),.052,bronze)
  f.line([u,h,.065],[u,h,.384],.111,zinc,.083,10)
}

function limestoneWall(b,f,height) {
  // Large buff limestone courses with staggered vertical joints.
  const n=Math.round(height/.892),dy=height/n
  const tones=[0xc4b9a6,0xbeb6a8,0xc7beaf,0xc6bca9,0xbdb6a5,0xc4bbac]
  const right=f.w*.5
  panel(f,0,height*.5,.018,f.w,height,0xb4a996,5)
  b.level=1
  for(let i=0;i<n;i++){
    const w=1.703, first=-right-(i%2 ? w*.559 : 0)
    for(let x=first, j=0;x<right; x+=w,j++){
      const l=Math.max(x,-right),r=Math.min(x+w,right)
      if(r-l>.08)panel(f,(l+r)*.5,(i+.5)*dy,.029,r-l-.014,dy-.014,tones[(i*17+j*19+Math.floor(i*j*.05))%6],5)
    }
  }
  b.level=0
}

export function mechanicalEngineering(b,labels) {
  const f=frame(b,mech.x,mech.z,mech.a)
  const main=wall(b,20.15,189.4,20.1,222.65)
  limestoneWall(b,main,18.953)
  courses(main,18.975)
  main.box(0,.283,.042,main.w,.582,.164,0xa79e90,5)
  f.box(-15.83,3.946,.182,26.846,.232,.456,ashlar,5)
  f.box(-15.83,3.794,.194,26.883,.093,.481,iron)
  for(let i=0;i<8;i++)inset(b,f,-27.71+i*3.204,1.627,2.093,2.439,2,2,stone,bronze)
  for(let j=0;j<3;j++){
    const y=7.313+4.217*j
    ribbon(b,f,.015,y,3.264,3,j)
    ribbon(b,f,-9.102,y,10.947,10,j+1)
    ribbon(b,f,-22.743,y,10.851,10,j+2)
  }
  const tower=wall(b,18,222.75,18,230.5)
  limestoneWall(b,tower,22.951)
  courses(tower,22.971,.058)
  tower.box(0,22.281,.087,7.976,.123,.252,ashlar,5)
  clock(tower)
  // Projecting stair light at the south corner of the tower.
  tower.box(2.992,9.418,.198,1.622,13.902,.401,bronze)
  curtain(tower,2.991,9.44,.412,1.307,13.529,1,7,{glass:0x253643,frame:bronze})
  for(const s of [-1,1])tower.box(2.994+.779*s,9.44,.317,.175,13.92,.774,ashlar,5)
  tower.box(2.978,16.477,.425,2.125,.134,1.058,tarnish)
  const wing=wall(b,20.45,230.8,20.4,246.5)
  limestoneWall(b,wing,18.953)
  courses(wing,18.953)
  for(let j=0;j<3;j++)ribbon(b,wing,-.149,7.313+j*4.217,11.336,10,j)
  for(let i=-2;i<=2;i++)inset(b,wing,i*2.805,1.664,1.926,2.382,2,2,stone)
  recessedDoor(f,5.463,3.827,2.209,7)
  lobby(f,3.52,2.415,4,0x737675)
  for(const s of [-1,1]){
    f.box(s*6.505,.552,3.048,5.673,1.14,.782,stone,5)
    f.box(s*6.505,1.137,3.048,5.817,.112,.869,cap,5)
    f.box(s*7.707,.238,3.721,3.221,.482,.621,stone,5)
    f.box(s*7.707,.514,3.721,3.299,.099,.682,cap,5)
  }
  apron(f,0,0,7.188,14.94)
  f.box(1.982,.578,1.374,.679,1.052,1.132,0x98988d,5)
  f.box(1.982,1.112,1.374,.741,.081,1.172,0x747e7e)
  f.box(2.695,1.738,2.331,.433,.181,.024,0x747775)
  labels.add(f,2.695,1.738,2.352,.396,.153,'5','stone')
  placard(f,labels,10.468,5.012,'Mechanical Engineering')
}

const pewter=0xbdbab1
function observatoryWindows(b,f,count,levels=3) {
  const size=f.w/count
  courses(f,levels===3?16.358:13.86)
  f.box(0,.219,.028,f.w,.442,.111,0x948c7f,5)
  f.box(0,2.399,.049,f.w,.127,.204,ashlar,5)
  for(let i=0;i<count;i++){
    const u=(i+.5-count*.5)*size,w=Math.min(1.658,size*.606)
    inset(b,f,u,1.217,w,1.436,3,2,ashlar,pewter)
    for(let j=0;j<levels;j++){
      const y=5.167+4.214*j
      inset(b,f,u,y,w,2.825,3,5,ashlar,pewter)
      panel(f,u,y-1.131,.179,w-.433,.387,0x252f34)
      f.box(u,y-.909,.147,w-.024,.079,.114,pewter)
    }
  }
}

export function astronomy(b, labels) {
  const f = frame(b,astro.x,astro.z,astro.a)
  // The Russell Street entrance is offset, between the stairwell and
  // the long teaching wing. The end next to St George is a blind return.
  const front=wall(b,-228.95,82.85,-203.45,83.25)
  const wing=wall(b,-203.45,82.65,-195.05,82.75)
  const west=wall(b,-245.75,78.3,-233.25,78.45)
  const side=wall(b,-195.45,68.3,-195.25,50.2)
  const north=wall(b,-195.25,50.2,-204.45,50.1)
  courses(front,16.36)
  observatoryWindows(b,wing,3)
  observatoryWindows(b,west,4,2)
  observatoryWindows(b,side,6)
  observatoryWindows(b,north,3)
  const eastEnd=wall(b,-195.05,82.75,-194.95,74.95)
  const eastStair=wall(b,-194.5,74.95,-194.4,68.3)
  observatoryWindows(b,eastEnd,2)
  courses(eastStair,16.33)
  inset(b,eastStair,0,8.063,2.104,12.156,3,16,ashlar,pewter)
  const bays=wall(b,-224.893,82.921,-203.45,83.25)
  observatoryWindows(b,bays,8)
  inset(b,f,-2.822,7.655,1.628,12.655,3,16,ashlar,pewter)
  for(const y of [6.118,10.219])f.box(-2.822,y,.21,1.823,.43,.194,ashlar,5)
  for(const y of [7.875,12.737])inset(b,f,.29,y,2.761,3.112,4,5,ashlar,pewter)
  const small=wall(b,-233.3,82.85,-228.95,82.85)
  courses(small,14.161)
  for(const y of [3.524,7.81,12.14])inset(b,small,-1.116,y,.503,2.755,1,5,ashlar,pewter)
  apron(f,0,0,3.238,9.334,0xcfc7b8)
  recessedDoor(f,3.348,3.359,1.321,4)
  f.box(0,1.665,.015,3.187,3.279,.095,ashlar,5)
  lobby(f,1.78,2.256,2,0x252628)
  for(let i=1;i<=3;i++)f.box(0,.143+i*.511,.252,1.827,.066,.073,bronze)
  placard(f,labels,-5.374,4.599,'Astronomy & Astrophysics')
}

