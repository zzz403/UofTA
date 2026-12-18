import { frame } from './geometry.js'
import { arch } from './masonry.js'
import { panel, glassEntry } from './curtain.js'
import { miningCollege, miningWest } from './south-access.js'
import { wall, light, apron } from './south-trim.js'

const sandstone=0x977967, sill=0xb29880, granite=0x988375
const clinker=0x894f3e, terra=0x855444, bronze=0x4b3730, oak=0x704531
const copper=0x356263, eaves=0x443e39, iron=0x2b3031

// A rough plinth, rusticated first floor, and a continuous stone belt
// below the two upper floors tie the projecting ends to each entrance.
function masonry(b,f,w) {
  panel(f,0,9.739,.032,w,19.483,clinker,7)
  f.box(0,1.826,.096,w,3.684,.274,granite,2)
  f.box(0,3.637,.156,w+.09,.226,.385,sill,5)
  f.box(0,5.884,.073,w,4.31,.204,sandstone,15)
  for(let i=0;i<9;i++)panel(f,0,4.074+i*.456,.191,w,.026,0x5f483b)
  f.box(0,8.017,.142,w+.188,.293,.456,sill,5)
  f.box(0,8.427,.087,w+.026,.536,.231,terra,7)
  f.box(0,8.751,.162,w+.167,.156,.36,sandstone,5)
  f.box(0,18.578,.077,w+.11,.176,.279,terra,7)
  f.box(0,18.957,.131,w+.32,.398,.57,eaves)
  f.box(0,19.217,.286,w+.771,.148,.799,copper)
  f.box(0,19.406,.235,w+.983,.264,.897,eaves)
  f.box(0,19.574,.31,w+1.093,.091,1.063,copper)
  const n=Math.round(w/.592)
  b.level=1
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*w/n
    panel(f,u,19.03,.453,.177,.174,sill,5)
  }
  b.level=0
}

function roundLight(f,x,y,v,w,h,metal) {
  const r=w*.5
  for(let i=0;i<14;i++){
    const at=t=>[x+r*Math.cos(t),y+h*Math.sin(t),v]
    f.tri([x,y,v],at(i*Math.PI/14),at((i+1)*Math.PI/14),0x344754,14)
  }
  f.box(x,y+h*.5,v+.037,.085,h,.094,metal)
  f.box(x,y,v+.042,w,.102,.103,metal)
}

function opening(b,f,u,y,w,h,cols,round=false,base=false) {
  const z=base?.278:.075
  light(b,f,u,y,z,w,h,cols,2,bronze)
  for(const d of [-1,1])panel(f,u+d*(w*.5+.034),y,z+.078,.097,h+.116,bronze)
  if(cols>1)panel(f,u,y,z+.127,.091,h,bronze)
  const spring=y+h/2
  if(round){
    roundLight(f,u,spring,z+.025,w,.879,bronze)
    arch(f,u,spring,z+.238,w*.51,.883,.169,.225,terra,9,7)
    arch(f,u,spring,z+.222,w*.51+.167,1.053,.132,.263,sandstone,8,7)
  }else{
    f.box(u,spring+.158,z+.113,w+.458,.293,.164,sandstone,5)
    panel(f,u,spring+.138,z+.221,.273,.406,sill,5)
  }
  f.box(u,y-h*.5-.079,z+.068,w+.318,.145,.377,sill,5)
}

function wing(b,f,n,arched=false) {
  masonry(b,f,f.w)
  const pitch=(f.w-.548)/n
  const width=Math.min(2.429,pitch*.654)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*pitch
    // The basement lights are narrow pairs below the granite string.
    light(b,f,x,1.642,.264,width,2.295,2,1,bronze)
    f.box(x,1.631,.341,.199,2.448,.251,granite,2)
    opening(b,f,x,5.814,width,2.951,2,false,true)
    opening(b,f,x,10.952,width,2.793,2)
    if(arched)opening(b,f,x,15.269,width,1.976,2,true)
    else opening(b,f,x,15.846,width,2.688,2)
  }
}

function pediment(b,f,w,peak){
  const span=w*.5+.386,y=19.541
  f.tri([-span,y,.604],[span,y,.604],[0,peak,.604],clinker,7)
  for(const d of [-1,1]){
    f.line([d*span,y,.64],[0,peak,.64],.162,eaves,.162,5)
    f.line([d*span,y+.109,.647],[0,peak+.109,.647],.092,copper,.092,6)
    f.line([d*(span-.872),y,.611],[0,peak-.371,.611],.054,sandstone,.054,5)
    for(let i=1;i<=8;i++){
      const s=i/9
      panel(f,d*(span-.785)*s,y+(peak-y-.462)*(1-s)-.084,.679,.164,.13,sill,5)
    }
  }
  b.level=1
  for(let i=-5;i<=5;i++){
    const h=.604-.068*Math.abs(i)
    panel(f,i*.114,20.473,.639,.067,h,bronze)
  }
  b.level=0
}

function pilasters(f,pitch) {
  for(const t of [-1.5,-.5,.5,1.5]){
    const u=pitch*t
    f.box(u,8.644,.232,1.138,.894,.686,sandstone,5)
    f.box(u,9.116,.254,1.179,.196,.711,sill,5)
    f.post(u,9.218,.103,.556,.227,terra,.481,10,7)
    f.post(u,9.416,.094,.473,8.545,clinker,.391,10,3)
    f.post(u,17.948,.138,.449,.327,sandstone,.552,10,5)
    f.box(u,18.382,.237,1.192,.144,.879,sill,5)
    for(const d of [-1,1]){
      const X=u+d*.431
      f.line([X,18.136,.391],[X,18.136,.741],.166,sandstone,.176,8,5)
      f.line([X,18.136,.732],[X,18.136,.789],.088,bronze,.069,7)
    }
  }
}

function door(f,labels,h,west){
  const spring=h+3.127,r=1.454
  f.box(0,h+1.558,.267,2.988,3.211,.134,bronze)
  panel(f,0,h+1.61,.356,2.82,3.084,0x3f4e4b,14)
  glassEntry(f,0,h,.374,1.931,2,{frame:oak,h:2.454,mat:0x946747})
  f.box(0,h+2.617,.44,2.084,.224,.231,oak,10)
  for(const d of [-1,1]){
    f.box(d*1.579,h+1.564,.284,.268,3.212,.624,sandstone,5)
    f.box(d*1.423,spring,.283,.391,.185,.677,sill,5)
    f.box(d*1.823,h+1.187,.31,.431,.543,.109,bronze)
    f.box(d*1.823,h+1.191,.375,.355,.46,.071,0xb39258,5)
    f.box(d*.483,h+.228,.522,.884,.428,.096,oak,10)
    if(west){
      f.box(d*2.354,h+2.013,.323,.328,.833,.359,iron)
      f.box(d*2.354,h+2.034,.485,.242,.646,.194,0xfce1aa,6)
    }
  }
  roundLight(f,0,spring,.329,2*r,1.387,bronze)
  arch(f,0,spring,.546,r*.611,.802,.079,.159,oak,10,10)
  arch(f,0,spring,.568,r,1.387,.224,.36,sandstone,13,5)
  arch(f,0,spring,.597,r+.224,1.613,.261,.462,sill,13,5)
  for(const d of [-1,1])f.line([.577*d,spring+.627,.442],[1.079*d,spring+.954,.442],.057,bronze)
  f.box(0,spring+1.836,.47,.637,.632,.411,sandstone,5)
  f.line([0,spring+1.841,.651],[0,spring+1.841,.784],.249,sill,.144,8,5)
  labels.add(f,0,h+2.617,.57,1.977,.253,'Lassonde Mining','stone')
}

function stairs(f,s,west) {
  const h=s.h,d=s.d,edge=s.w*.5
  const cut=west?0:5
  const L=s.length-cut*d
  for(const dir of [-1,1]){
    const u=dir*edge
    const run=L-s.pad
    // Tall piers meet the broad lower stair. Horizontal blocks turn
    // back in three shorter lengths to follow the rising flight.
    for(let i=0;i<3;i++){
      const H=h+.976-i*.497
      const z=s.pad+(i+.5)*run/3
      f.box(u,H*.5,z,.952,H,run/3+.015,granite,2)
      f.box(u,H+.068,z,1.054,.137,run/3+.061,0x857163,5)
    }
    f.box(u,(h+.931)*.5,s.pad*.501,.942,h+.931,s.pad+.053,granite,2)
    f.box(u,h+.975,s.pad*.501,1.04,.114,s.pad+.062,sandstone,5)
    f.box(u,1.327,L,.979,2.636,.583,granite,2)
    f.box(u,2.705,L,1.104,.138,.697,sill,5)
    if(!west){
      f.line([u,h-.995,L],[u,1.142,s.length+.029],.047,iron)
      f.post(u,.046,s.length+.021,.049,1.103,iron)
    }
  }
  const a=[0,h+1.054,s.pad+.097],z=[0,1.053,s.length+.063]
  f.line(a,z,.042,iron)
  f.line([0,h+.897,a[2]],[0,.886,z[2]],.021,iron)
  for(let i=0;i<=5;i++){
    const y=h-i*(h-.051)/5,v=s.pad+.119+i*(s.length-s.pad)/5
    f.post(0,y-.075,v,.035,1.131,iron)
  }
  apron(f,0,s.length-.067,s.w+1.13,west?2.129:2.976)
}

function portal(b,s,w,west,labels) {
  const f=frame(b,s.x,s.z,s.a)
  const pitch=west?3.946:4.904
  masonry(b,f,w)
  pediment(b,f,w,west?24.55:23.961)
  pilasters(f,pitch)
  for(let i=-1;i<=1;i++){
    const u=i*pitch
    if(i!==0){
      light(b,f,u,1.626,.26,2.079,2.244,2,1,bronze)
      opening(b,f,u,5.743,2.117,2.904,2,false,true)
    }
    opening(b,f,u,10.95,i?1.992:2.742,2.82,2)
    opening(b,f,u,15.874,i?2.051:2.713,2.861,2)
  }
  // Carved circular centre over the twin lights.
  arch(f,0,12.704,.386,.912,.797,.174,.293,sandstone,10,5)
  f.line([0,13.096,.134],[0,13.096,.418],.371,sill,.331,11,5)
  f.line([0,13.096,.413],[0,13.096,.472],.237,terra,.18,9,7)
  door(f,labels,s.h,west)
  stairs(f,s,west)
}

function rooflights(b) {
  // Two long strips of glazing behind the western section of the parapet.
  for(const side of [-1,1]){
    const left=38.727,right=51.337
    const at=(x,t)=>[x,24.703-t*.51,276.956-x*.00364+side*t]
    const p=side>0?[left,right]:[right,left]
    b.quad(at(p[0],6.297),at(p[1],6.297),at(p[1],3.709),at(p[0],3.709),0x68828c,14)
    for(const t of [3.709,6.297])b.rod(at(left,t),at(right,t),.108,copper,.108,4)
    for(let i=0;i<=6;i++){
      const x=left+(right-left)*i/6
      b.rod(at(x,3.673),at(x,6.352),.051,eaves,.051,5)
    }
  }
}

export function mining(b,labels) {
  portal(b,miningCollege,17.455,false,labels)
  portal(b,miningWest,13.647,true,labels)
  for(const [x,z,u,v,n,arched] of [
    [38,286.35,52.15,286.3,4,true],[69.6,286.25,83.75,286.2,4,true],
    [21.15,290.7,38.05,290.65,4,false],[83.75,290.45,100.7,290.4,4,false],
    [21,250.95,21.05,270.65,5,false],[21.1,284.4,21.15,290.7,2,false],
  ])wing(b,wall(b,x,z,u,v),n,arched)
  rooflights(b)
}

