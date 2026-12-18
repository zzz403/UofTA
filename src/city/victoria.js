import { frame,TAU } from './geometry.js'
import { oldVic } from './gates.js'
import { panel } from './curtain.js'
import { arch,sash } from './masonry.js'
import { lancet,pointed } from './gothic.js'

const red=0xae7660, sienna=0x935c47, earth=0x885345, trim=0xae7961
const sandstone=0xd1b89c, gold=0xd7b492, tile=0xb3593c, grey=0x545257
const metal=0x2e2f30, dark=0x241e1f
const two=[-1,1]

function gem(f,x,y,z,r,colour){
  f.quad([x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z],colour,5)
}
function roundWindow(f,x,y,z,w,h,lights=2,roundness=.93){
  const r=w*.5,rise=Math.min(r*roundness,h*.472)
  const spring=y+h-rise
  const pane=0x293941
  const segments=w>2.39?18:10
  panel(f,x,y+(h-rise)*.5,z+.084,w,h-rise,pane,1)
  const at=t=>[x+r*Math.cos(t),spring+rise*Math.sin(t),z+.083]
  for(let i=0;i<segments;i++)f.tri([x,spring,z+.083],at(i*Math.PI/segments),at((i+1)*Math.PI/segments),pane,1)
  arch(f,x,spring,z+.326,r,rise,.211,.314,sienna,segments,17)
  arch(f,x,spring,z+.283,r+.208,rise+.219,.103,.254,gold,segments,17)
  for(let j=0;j<=lights;j++){
    const u=x+w*(j/lights-.5), lift=j===lights||!j?0:rise*Math.sin(Math.acos((u-x)/r))
    f.box(u,(spring+y+lift)/2,z+.157,!lift?.181:.136,h-rise+lift,.243,sienna,17)
    f.box(u,spring-.021,z+.22,.244,.131,.216,trim,17)
    if(j<lights&&w/lights>1.18)panel(f,u+w/lights*.5,(y+spring)*.5,z+.115,.053,spring-y,metal)
  }
  f.box(x,spring-.019,z+.163,w+.13,.121,.182,earth,17)
  f.box(x,y-.155,z+.136,w+.73,.274,.519,trim,17)
}

function bay(f,u,bottom,z,n=3,h=3.186,w=1.183){
  const W=w*n
  f.box(u,bottom+h*.5,z+.057,W+.323,h+.316,.163,earth,17)
  for(let i=0;i<n;i++){
    const x=u+(i-(n-1)*.5)*w
    panel(f,x,bottom+h*.5,z+.173,w-.115,h-.187,0x3c4646,1)
    f.box(x-w*.5,bottom+h*.5,z+.209,.147,h+.121,.251,trim,17)
    f.box(x,bottom+h*.689,z+.226,w,.138,.113,sienna,17)
  }
  f.box(u+W*.5,bottom+h*.5,z+.207,.147,h+.121,.251,trim,17)
  for(const sign of two)f.box(u,bottom+h*(sign+1)*.5,z+.166,W+.563,.239,.517,trim,17)
}
function steep(f,u,y,z,r,h,colour=tile,count=12){
  f.post(u,y,z,r,h,colour,.063,count,4)
  for(let i=0;i<count;i++){
    const face=f.local(u,y,z,i*TAU/count)
    face.line([0,0,r+.006],[0,h,.049],.032,earth,.023,5)
  }
  f.post(u,y-.079,z,r*1.037,.201,earth,r*1.043,count,17)
  f.post(u,y+h-.053,z,.132,.529,metal,.069,7)
  f.post(u,y+h+.448,z,.141,.234,metal,.012,7)
}
function corner(f,x,bottom,z,r,top){
  f.post(x,bottom,z,r,top-bottom,sandstone,r,10,17)
  for(let i=0;i<=3;i++)f.post(x,bottom+(top-bottom)*i/3,z,r+.053,.191,sienna,r+.087,10,17)
  f.post(x,top+.087,z,r*1.136,.311,trim,r*1.173,10,17)
  steep(f,x,top+.384,z,r*1.239,r*3.96,earth,10)
}
function highGable(f,u,w,z,y,top,n,rows=1) {
  const r=w*.5
  f.tri([u-r,y,z],[u+r,y,z],[u,top,z],sandstone,17)
  for(const s of two){
    f.line([u+s*(r+.102),y-.061,z+.074],[u,top+.112,z+.074],.153,earth,.149,6,17)
    f.line([u+s*r,y-.238,z+.063],[u,top-.231,z+.063],.112,trim,.106,6,17)
    const a=[u+s*r,y,z],b=[u,top,z]
    f.quad(a,b,[u,top,z-w*.635],[u+s*r,y,z-w*.635],grey,4)
  }
  if(rows){
    const W=n===1?Math.min(w-1.826,5.462):(w-1.826)/n
    for(let i=0;i<n;i++){
      const x=u+(i-(n-1)*.5)*W
      const h=3.83+(i===(n-1)*.5?.44:0)
      roundWindow(f,x,y-2.611,z+.065,W-.559,h,n>1?1:3,n>1?.931:.42)
    }
  }
  f.post(u,top-.308,z,.251,.659,red,.196,8,17)
  f.post(u,top+.338,z,.191,.271,metal,.063,7)
}
function portico(f){
  const h=oldVic.rise,r=3.046,y=3.892,n=34
  // The flight and the recess share a three-dimensional opening. Looking
  // back from either side of the centre rail exposes the trees on the green.
  const edge=(i,z)=>[r*Math.cos(i*Math.PI/n),y+r*Math.sin(i*Math.PI/n),z]
  for(let i=0;i<n;i++){
    const a=edge(i,.161),b=edge(i+1,.161)
    f.quad(a,b,[b[0],7.221,.161],[a[0],7.221,.161],red,17)
    f.quad(a,edge(i,-3.046),edge(i+1,-3.046),b,0x735443,17)
  }
  for(let s of two){
    f.box(s*(r+.162),y*.5,-1.467,.392,y,3.22,earth,17)
    f.post(s*3.312,.035,.347,.429,y,trim,.433,12,17)
    f.post(s*3.32,3.748,.377,.586,.361,earth,.607,12,17)
    f.post(s*3.342,2.193,.357,.584,.392,sienna,.536,12,17)
    f.box(s*4.389,4.178,.144,.336,5.483,.604,sienna,17)
    for(let j=0;j<4;j++)f.box(s*4.39,2.381+j*.598,.339,.527,.156,.363,trim,17)
    for(let i=0;i<14;i++)gem(f,s*4.111,4.152+i*.221,.329,.113,sandstone)
    f.box(s*3.585,.548,5.517,.857,1.07,.816,red,17)
    f.box(s*3.585,1.026,5.541,.944,.19,.952,earth,17)
    const flight=5.084
    for(let i=0;i<15;i++)f.box(s*3.175,(h-i*.16+.512)*.5,.737+(i+.5)*flight/15,.491,h-i*.16+.512,.353,sienna,17)
    f.line([s*3.189,h+.474,.744],[s*3.189,.618,5.819],.133,gold,.154,8,17)
  }
  for(const [r1,t,d,col] of [[3.008,.201,.318,trim],[3.212,.121,.492,gold],[3.334,.506,.441,sienna],[3.836,.157,.654,red]]){
    arch(f,0,y,d,r1,r1,t,d+.159,col,30,17)
  }
  for(let j=0;j<36;j++){
    const theta=(.5+j)*Math.PI/36
    f.post(3.626*Math.cos(theta),y+3.624*Math.sin(theta)-.056,.456,.09,.139,red,.091,5,17)
  }
  const rear=f.local(0,h,-2.941)
  rear.box(0,2.292,-.053,6.326,5.046,.208,0x625244,10)
  for(let s of two){
    const x=s*.593
    rear.box(x,1.28,.079,1.151,2.562,.121,0x75432d,10)
    for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
      rear.box(x+i*.316,.326+j*.481,.152,.301,.414,.058,0x976446,10)
      panel(rear,x+i*.316,.326+j*.481,.186,.222,.327,0x603b2c,10)
    }
    rear.post(s*.144,.856,.284,.033,.424,0xb58443)
    sash(rear,s*1.971,1.611,.093,1.031,1.981,{trim:earth,frame:metal,vertical:1,horizontal:2})
    rear.box(s*1.268,1.361,.214,.209,2.772,.277,trim,17)
  }
  sash(rear,0,3.135,.009,2.231,.981,{frame:metal,trim:sienna,vertical:2,horizontal:1})
  f.post(0,5.711,-1.688,.287,.621,0xffdaa4,.264,6,6)
  f.post(0,6.332,-1.688,.394,.194,metal,.149,6)
  f.post(0,6.499,-1.688,.051,.487,bronzePaint)
  for(let j=0;j<5;j++)f.post(0,h-j*.533,.084+1.301*j,.038,.983,alloyPaint)
  f.line([0,h+.951,-.22],[0,h+.951,.821],.048,alloyPaint)
  f.line([0,h+.951,.821],[0,1.13,5.673],.048,alloyPaint)
}
const alloyPaint=0xb3aca1,bronzePaint=0x594337

function mansard(f,x,z,width,depth,y=17.954,h=3.923){
  const r=width*.5,d=depth*.5, k=Math.min(r,d)
  for(const s of two){
    const a=[x+s*r,y,z-d],b=[x+s*r,y,z+d]
    const c=[x+s*(r-k),y+h,z+d-k],e=[x+s*(r-k),y+h,z-d+k]
    if(d>k)f.quad(a,b,c,e,grey,4)
    else f.tri(a,b,c,grey,4)
    const l=[x-r,y,z+s*d],q=[x+r,y,z+s*d]
    const i=[x+r-k,y+h,z+s*(d-k)],j=[x-r+k,y+h,z+s*(d-k)]
    if(r>k)f.quad(l,q,i,j,grey,4)
    else f.tri(l,q,i,grey,4)
    for(let t of two)f.line([x+s*r,y,z+t*d],[x+s*(r-k),y+h,z+t*(d-k)],.091,metal)
  }
  f.box(x,y-.124,z,width+.07,.284,depth+.071,earth,17)
}
function victoriaRoofs(b,f){
  f.box(1,17.893,-17.961,41.51,.263,28.862,grey,4)
  mansard(f,-15.392,-16.417,9.921,33.277)
  mansard(f,1.37,-28.991,42.209,7.979,17.973,3.401)
  mansard(f,18.369,-17.912,7.411,26.134,17.964,3.217)
  mansard(f,-.153,-4.62,21.136,5.923,17.96,3.202)
  mansard(f,.122,-3.918,12.631,8.133,17.977,3.148)
  mansard(f,17.431,-7.296,9.02,7.82)
  f.post(-1.024,17.904,-31.691,6.023,4.288,grey,.63,20,4)
  for(const [x,z,w,d,h] of [[-5.69,-16.128,2.871,8.285,1.643],[6.314,-20.849,2.38,4.26,1.35],[.421,-11.545,4.32,1.42,1.34]]){
    f.box(x,18.02+h*.5,z,w,h,d,0x9e988f,5)
    f.box(x,18.042+h,z,w+.178,.101,d+.161,0xbdbcb9)
  }
  // Square tower with a steep four-sided roof, engaged shafts and nested
  // gables. The front and side turrets sit on the same string courses.
  const t=f.local(8.353,0,-4.003)
  t.box(0,15.821,.036,8.277,13.602,8.066,red,17)
  for(const [y,w,h,c] of [[8.113,8.414,.392,sienna],[12.829,8.876,.527,trim],[13.488,8.529,.152,gold],[18.904,8.723,.474,sienna],[19.209,8.774,.191,earth],[22.458,8.459,.461,red]]){
    t.box(0,y,.034,w,h,w-.148,c,17)
  }
  for(let k=0;k<4;k++){
    const side=t.local(0,0,0,k*Math.PI/2)
    const z=k%2?4.174:4.108
    const left=[-4.412,22.611,4.335],right=[4.412,22.611,4.335],tip=[0,33.083,0]
    side.tri(left,right,tip,tile,4)
    side.line(right,tip,.094,earth,.059,6)
    for(let m=-3;m<=3;m++)side.line([m*1.094,22.737,4.309],[m*.082,32.493,.273],.023,earth,.018,4)
    highGable(side,0,6.315,z+.001,22.536,26.08,0,0)
    gem(side,0,23.869,z+.133,.634,trim)
    gem(side,0,23.887,z+.163,.367,0x3e4444)
    for(let j=-1;j<=1;j++)roundWindow(side,1.34*j,19.608,z+.046,.917,2.374,1)
    if(k===2)continue
    roundWindow(side,0,13.811,z+.025,3.21,4.268,2)
    for(const s of two)roundWindow(side,s*2.414,13.808,z+.027,.917,3.219,1)
    if(k===0)bay(side,0,8.76,z,3,3.418,1.52)
  }
  for(const s of two)for(const q of two)corner(t,3.579*s,q>0?8.271:17.49,3.785*q,.815,22.641)
  t.post(0,32.66,0,.206,1.51,0x58675f,.159,10,8)
  t.post(0,33.458,0,.341,.58,0x5b8874,.06,9,8)
  t.post(0,34.035,0,.066,.627,0x49665a,.022)
  // Eastern round bay and the smaller, tiled conical roof.
  const c=frame(b,433.57,-475.707)
  c.post(0,7.994,0,5.167,11.277,red,5.207,12,17)
  for(const y of [7.583,12.831,17.943,19.031])c.post(0,y,0,5.29,.372,sienna,5.318,12,17)
  for(let j=0;j<8;j++){
    const face=c.local(0,0,0,(j-.5)*Math.PI/6)
    if(j<7){
      roundWindow(face,0,8.482,5.049,1.765,8.27,1)
      if(j!==3&&j!==4)bay(face,0,1.725,5.079,1,3.461,1.597)
    }
    face.box(0,12.874,5.184,2.673,.937,.234,sienna,17)
    face.box(0,18.24,5.084,2.672,1.421,.124,0x484338)
    for(let i=-2;i<=2;i++)face.post(i*.507,17.573,5.139,.095,1.486,gold,.081,6)
    if(j%2===0)corner(face,1.293,17.151,4.897,.292,19.342)
  }
  const entrance=c.local(5.096,0,0,Math.PI*.5)
  entrance.box(0,3.187,0,5.65,6.181,.512,red,17)
  entrance.box(0,2.831,.263,4.427,5.21,.104,0x34241f)
  for(const side of two){
    entrance.post(side*2.232,.091,.565,.331,3.293,gold,.304,12,17)
    entrance.post(side*2.232,3.329,.582,.473,.274,sienna,.491,10,17)
    const x=side*.575
    entrance.box(x,1.431,.369,1.129,2.757,.146,0x563020,10)
    entrance.box(x,1.819,.452,.881,1.51,.059,0x2d3537,12)
    entrance.post(side*.131,.979,.523,.029,.538,0xbf944b)
    entrance.box(side*1.566,1.924,.392,.478,3.126,.155,0x22201f)
  }
  arch(entrance,0,3.419,.927,2.099,1.963,.478,.847,red,23,17)
  arch(entrance,0,3.419,.956,2.619,2.433,.144,.604,gold,23,17)
  entrance.box(0,6.139,.245,5.928,.37,1.408,sienna,17)
  steep(c,0,19.487,0,5.342,10.106,tile,12)
}
export function victoria(b,labels){
  const f=frame(b,412.555,-458.733,oldVic.angle)
  victoriaRoofs(b,f)
  portico(f)
  f.box(0,7.931,.042,12.298,1.102,.213,red,17)
  for(const [u,w,v] of [[-15.402,9.633,.048],[-8.372,4.121,-1.844],[.089,12.508,0],[8.391,8.469,.021],[17.199,8.846,-3.649]]){
    for(const [y,h,col,d] of [[.491,.89,earth,.254],[1.147,.283,trim,.398],[5.443,.174,sienna,.322],[6.798,.221,trim,.246],[7.873,.354,sienna,.439],[8.358,.156,earth,.468],[12.591,.366,trim,.427],[13.126,.258,sienna,.369],[17.669,.18,earth,.381]]){
      if(u===.089&&y<7.71)continue
      f.box(u,y,v+.042,w+.091,h,d,col,17)
    }
    if(u< -10||u>16)bay(f,u,8.781,v+.117,4,3.18,1.579)
    if(u===.089||u===8.391)continue
    const n=w<5?1:3
    for(let j=0;j<n;j++)bay(f,u+(j-(n-1)*.5)*w*.254,1.942,v+.031,1,3.224,1.346)
  }
  for(const x of [6.991,9.792])bay(f,x,2.027,.063,1,3.351,1.377)
  for(const x of [-3.366,.061,3.116])bay(f,x,8.926,.093,2,2.629,1.191)
  for(const u of [-8.32,-.39]){
    const z=u< -4?-1.811:.092
    if(u< -4)bay(f,u,8.756,z,2,3.01,1.323)
    highGable(f,u,u< -4?4.027:5.54,z,17.063,u< -4?19.103:20.357,1)
  }
  highGable(f,-15.375,9.817,.077,17.452,21.191,3)
  for(let i=-1;i<=1;i++)panel(f,-15.375+i*.621,19.042,.136,.384,1.246,0x2f292a)
  highGable(f,17.15,8.811,-3.552,17.641,21.668,1)
  for(const [u,z] of [[-20.012,.119],[-10.829,.119],[-6.027,.103],[13.053,-3.631],[21.196,-3.619]])corner(f,u,8.444,z,.321,17.794)
  const west=frame(b,392.394,-458.94,-Math.PI/2+oldVic.angle)
  for(const x of [-4.236,-15.879,-26.025]){
    highGable(west,x,6.092,.143,17.773,20.177,2)
    bay(west,x,8.794,.152,3,3.476,1.527)
    bay(west,x,1.992,.163,3,3.277,1.542)
  }
  for(const y of [1.06,5.454,8.08,12.815,17.25])west.box(-16.399,y,.159,32.745,.338,.415,trim,17)
  labels.add(f,0,8.146,.386,6.025,.303,'THE TRUTH SHALL MAKE YOU FREE','stone')
  f.post(4.929,.093,6.202,.062,2.33,bronzePaint)
  labels.add(f,4.929,1.592,6.274,1.438,1.056,'Old Vic')
}


// Gate House between Charles Street and the Burwash quad, with tall paired
// windows over the public walk. Leave the middle open to match the nav mesh.
export function burwash(b,labels){
  const f=frame(b,480.36,-527.601)
  const rock=0xaaa89f,light=0xd9ceba
  f.box(0,9.752,0,6.795,11.047,7.377,rock,2)
  for(const s of two)f.box(s*2.55,2.15,0,1.714,4.311,7.259,rock,2)
  for(const [y,h,d] of [[10.656,.267,7.137],[14.675,.165,7.182],[15.397,.633,7.058],[15.887,.316,7.253]]){
    f.box(0,y,0,d,h,d+.692,light,5)
  }
  for(let k=0;k<4;k++){
    const edge=k%2?3.424:3.708
    const m=f.local(0,0,0,k*Math.PI/2)
    lancet(m,0,11.476,edge,1.758,2.708,{lights:3,vent:true,cross:0,deep:true,rise:1.094,thick:.173})
    for(const s of two){
      m.box(2.946*s,13.123,edge,.262,4.253,.192,light,5)
      m.box(2.946*s,15.892,edge+.082,.274,.863,.239,light,5)
    }
    if(k%2)continue
    for(const s of two){
      m.box(s*2.797,5.32,edge,.683,10.54,.544,rock,2)
      m.box(s*2.814,3.041,edge+.113,.75,5.979,.573,rock,2)
      for(const y of [.669,5.984,9.853])m.box(s*2.812,y,edge+.152,.837,.256,.814,light,5)
      m.box(s*2.812,.308,edge+.183,.943,.606,.873,0xbdb6a5,5)
      lancet(m,s*1.026,4.962,edge+.036,1.622,4.591,{lights:2,deep:true,thick:.142,rise:1.251})
      m.box(s*1.026,6.863,edge+.227,1.721,.169,.241,light,5)
      m.box(s*1.921,1.483,edge+.016,.259,2.938,.423,light,5)
      m.line([s*2.869,10.382,edge+.318],[0,11.423,edge+.319],.147,light,.149,5,5)
    }
    pointed(m,0,2.887,edge+.147,1.831,1.438,.226,.18,light,20)
    m.box(0,9.971,edge+.055,5.933,.152,.398,light,5)
    m.box(0,4.643,edge+.068,4.969,.118,.313,light,5)
    m.box(0,10.913,edge+.323,.512,.539,.263,0xb5a897,5)
    labels.add(m,2.284,1.67,edge+.251,.571,.344,'BURWASH','stone')
  }
}

