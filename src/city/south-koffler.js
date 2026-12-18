import { frame } from './geometry.js'
import { arch } from './masonry.js'
import { glassEntry, panel } from './curtain.js'
import { collegeKS, georgeKS } from './south-access.js'
import { wall, apron, light, iron, cap, zinc } from './south-trim.js'

const buff=0xdbc9aa, sandstone=0xcbb99f, pale=0xe0d1b6
const oak=0x543629, bronze=0x46382e

function pilaster(f,u,v,start=4.67) {
  const h=12.764-start
  f.box(u,start+h*.5,v+.268,.953,h,.537,buff,7)
  f.box(u,start+.144,v+.369,1.168,.246,.628,sandstone,5)
  f.box(u,start+.304,v+.351,1.087,.095,.613,pale,5)
  f.box(u,12.427,v+.339,1.039,.117,.656,sandstone,5)
  f.box(u,12.683,v+.364,1.156,.179,.723,sandstone,5)
  f.box(u,12.877,v+.417,1.325,.154,.826,pale,5)
  for(let i=-2;i<=2;i++){
    f.post(u+i*.231,12.456,v+.681,.049,.308,0xab967a,.122,5,5)
  }
}

function cornice(b,f,w,h=14.567){
  for(const [y,H,d,color] of [[.226,.337,.486,pale],[.434,.094,.387,zinc],[.689,.33,.31,sandstone],[1.024,.171,.402,pale],[1.39,.442,.199,sandstone],[1.69,.105,.36,pale]]){
    f.box(0,h-y,d*.45,w+d,H,d,color,5)
  }
  const n=Math.round(w/.566)
  b.level=1
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    panel(f,x,h-.923,.459,.183,.176,pale,5)
    f.quad([x-.092,h-1.011,.257],[x+.092,h-1.011,.257],[x+.092,h-1.011,.459],[x-.092,h-1.011,.459],sandstone,5)
  }
  b.level=0
}

function tallSash(b,f,u,width=2.532) {
  const y=8.82,h=4.547
  f.box(u,y,.035,width+.163,h+.154,.171,bronze)
  light(b,f,u,y,.132,width,h,3,3,bronze)
  for(const dir of [-1,1]){
    f.box(u+dir*width*.496,y,.223,.096,h+.124,.155,oak,10)
    panel(f,u+dir*width*.171,y,.237,.069,h,bronze)
  }
  f.box(u,y+.955,.207,width,.111,.137,oak,10)
  f.box(u,y-h/2-.116,.185,width+.506,.211,.495,sandstone,5)
  f.box(u,y-h/2-.212,.12,width+.116,.095,.319,pale,5)
  arch(f,u,y+h/2,.184,width*.515,.232,.126,.227,buff,7,7)
  f.box(u,y+h/2+.394,.164,.465,.386,.324,sandstone,5)
  f.box(u,y+h/2+.641,.116,width+.65,.103,.232,pale,5)
  f.box(u,5.642,.114,width,.624,.156,sandstone,5)
  panel(f,u,5.64,.198,width-.232,.464,buff,7)
}

function base(f,w) {
  f.box(0,2.242,.017,w,4.533,.173,sandstone,15)
  f.box(0,.446,.067,w,.861,.232,0x908571,5)
  f.box(0,.903,.086,w,.14,.361,0xb4a389,5)
  f.box(0,4.462,.126,w+.273,.219,.466,pale,5)
  f.box(0,4.616,.121,w+.314,.089,.511,zinc)
}

function groundLight(f,u,w=1.241) {
  f.box(u,2.712,.133,w+.239,2.555,.162,pale,5)
  panel(f,u,2.714,.225,w,2.324,0x302c29,14)
  panel(f,u-w*.493,2.714,.276,.059,2.334,bronze)
  f.box(u,1.529,.318,w+.377,.089,.241,sandstone,5)
}

function longWall(b,f,n){
  const pitch=(f.w-1.3)/n
  cornice(b,f,f.w)
  base(f,f.w)
  for(let i=0;i<n;i++){
    const u=pitch*(i+.5-n/2)
    tallSash(b,f,u)
    for(const d of [-1,1])groundLight(f,u+1.014*d)
    const x=u-pitch*.5
    f.box(x,8.745,.172,.391,8.173,.276,buff,7)
    f.box(x,12.661,.219,.614,.299,.486,sandstone,5)
  }
}

function entrance(b,f,h,number,labels) {
  const metal=number?oak:0x744531
  glassEntry(f,0,h,.301,1.972,2,{frame:metal,h:2.642,glass:0x202522,mat:0x79503a})
  for(const dir of [-1,1]){
    f.box(dir*.484,h+.498,.407,.923,.978,.128,metal,10)
    f.box(dir*1.116,h+1.836,.27,.213,3.692,.532,pale,5)
    f.box(dir*1.427,h+1.913,.319,.403,3.851,.643,sandstone,5)
    f.box(dir*1.329,h+1.874,.667,.109,3.751,.097,pale,5)
  }
  f.box(0,h+3.118,.271,2.189,.929,.325,bronze)
  panel(f,0,h+3.118,.439,1.969,.736,0x213039,14)
  f.box(0,h+3.751,.306,3.376,.357,.684,pale,5)
  f.box(0,h+4.051,.423,3.752,.246,.896,sandstone,5)
  f.box(0,h+4.203,.514,3.964,.134,1.067,zinc)
  f.box(0,h+3.771,.556,.713,.629,.517,sandstone,5)
  if(number)labels.add(f,0,h+3.133,.449,.893,.314,'214','stone')
}

function crown(b,f){
  // The survey includes the curved roof end. Give it a projecting
  // archivolt and small alternating dentils around the outer rim.
  const r=6.581,y=14.553,H=2.965
  arch(f,0,y,.542,r,H,.188,.535,pale,28,5)
  arch(f,0,y,.581,r-.312,H-.298,.117,.574,sandstone,28,5)
  for(let i=0;i<26;i++) {
    const a=(i+.5)*Math.PI/26
    f.box((r-.541)*Math.cos(a),y+(H-.52)*Math.sin(a),.263,.162,.202,.417,pale,5)
  }
  f.box(0,y+.312,.28,12.993,.262,.671,cap,5)
  const lo=[0,y+.712,.266], hi=[0,y+1.693,.266]
  f.quad(lo,[.507,y+1.221,.266],hi,[-.507,y+1.221,.266],pale,5)
}

function lamp(f,u){
  const base=1.677
  f.box(u,base*.5,3.947,1.065,base,1.202,sandstone,5)
  f.box(u,base+.076,3.947,1.137,.151,1.258,pale,5)
  f.post(u,base+.143,3.947,.183,.521,iron,.089)
  f.post(u,base+.583,3.947,.079,1.283,iron,.064)
  f.post(u,base+1.683,3.947,.201,.257,iron,.107)
  for(let i=0;i<4;i++){
    const a=f.local(u,base+1.776,3.947,i*Math.PI*.5)
    a.line([0,0,0],[.272,.274,0],.038,iron)
    a.post(.272,.238,0,.133,.107,iron,.079)
    a.post(.272,.33,0,.085,.149,0xefe7d9,.162,8,6)
    a.post(.272,.478,0,.162,.129,0xefe7d9,.047,8,6)
  }
  f.post(u,base+2.15,3.947,.104,.267,iron)
  f.post(u,base+2.403,3.947,.114,.18,0xf7edda,.226,8,6)
  f.post(u,base+2.577,3.947,.226,.172,0xf7edda,.07,8,6)
}

function collegeFront(b,labels){
  const s=collegeKS, f=frame(b,s.x,s.z,s.a)
  base(f,13.166)
  cornice(b,f,13.173,14.909)
  crown(b,f)
  entrance(b,f,s.h,true,labels)
  for(const d of [-1,1]){
    for(const u of [3.366,4.778])pilaster(f,d*u,0)
    lamp(f,4.638*d)
    f.box(4.641*d,.757,2.173,1.056,1.511,2.416,sandstone,5)
    f.box(d*4.642,1.535,2.173,1.124,.116,2.472,pale,5)
  }
  f.box(0,8.984,.168,2.804,2.477,.436,sandstone,5)
  f.box(0,9.013,.348,3.005,2.059,.303,pale,5)
  f.box(0,9.074,.506,2.713,1.617,.101,0xb48e75,5)
  for(const [j,word] of ['KOFFLER','STUDENT SERVICES','CENTRE'].entries()){
    labels.add(f,0,9.507-j*.43,.565,2.536,.471,word,'stone')
  }
  arch(f,0,10.103,.512,1.548,.408,.134,.493,sandstone,14,5)
  apron(f,0,s.length-.027,10.752,9.893,0xc3bbad)
  // Two runs separated by the resting landing in the height profile.
  const y=s.h+1.039, half=s.n*.5*s.d
  const points=[[0,y,s.pad+.12],[0,y-s.rise*8,s.pad+half+.12],
    [0,y-s.rise*8,s.pad+half+s.rest+.12],[0,1.082,s.length+.039]]
  for(let i=0;i<points.length;i++){
    const [u,h,v]=points[i]
    f.post(u,h-1.069,v,.042,1.069,iron)
    if(i)f.line(points[i-1],points[i],.041,iron)
  }
}

function bookshop(b,labels) {
  const s=georgeKS,f=frame(b,s.x,s.z,s.a)
  base(f,11.583)
  cornice(b,f,11.649,14.527)
  entrance(b,f,s.h,false,labels)
  for(const d of [-1,1]){
    groundLight(f,d*3.887,.692)
    pilaster(f,d*2.428,.066)
    f.box(d*1.974,3.221,.193,.244,.428,.243,iron)
    f.box(d*1.974,3.218,.287,.172,.311,.211,0xf1dfc3,6)
    f.line([d*2.401,1.664,.259],[d*2.401,1.664,1.429],.043,zinc)
    f.line([d*2.401,1.664,1.429],[d*2.401,1.11,2.891],.043,zinc)
    f.post(d*2.401,.083,2.877,.044,1.026,zinc)
    f.post(d*2.401,.603,1.388,.044,1.061,zinc)
  }
  f.box(3.031,2.375,.244,.952,1.238,.217,0x163456)
  labels.add(f,3.031,2.378,.362,.937,.881,'Book Shop')
  tallSash(b,f,0,2.805)
  apron(f,0,s.length-.011,5.341,4.37)
}

export function kofflerCentre(b,labels) {
  collegeFront(b,labels)
  bookshop(b,labels)
  longWall(b,wall(b,-238.85,274.5,-208.9,275.1),5)
  longWall(b,wall(b,-197.1,258.52,-196.35,221.4),6)
  longWall(b,wall(b,-195.75,277.1,-195.4,258.55),3)
  longWall(b,wall(b,-196.25,209.8,-196,196.6),2)
  const end=wall(b,-252.05,275.95,-238.9,276.2)
  cornice(b,end,end.w,14.819)
  crown(b,end)
  base(end,end.w)
  tallSash(b,end,0)
  for(const dir of [-1,1]){
    pilaster(end,dir*4.893,0)
    pilaster(end,dir*3.363,0)
    groundLight(end,dir*.947)
  }
}

