import { stairBeds } from './forecourt.js'
import { frame } from './geometry.js'
import { arch,sash } from './masonry.js'
import { glassEntry, curtain, panel, canopy, dark, alloy, concrete } from './curtain.js'
const ivory=0xddd9c9
const shell=0xded6c0
const graphite=0x313942
const steel=0x717d7e
const smoked=0x364952
const red=0x9a4835

function bahenHouse(b,labels) {
  // 44 St George survives in the north court, with contrasting brick
  // courses, an off-centre door and a steep white-trimmed gable.
  const f=frame(b,-201.576,127.827,Math.PI/2-.008)
  f.box(0,4.913,-.092,5.118,9.866,.318,0xd7bd91,7)
  f.box(0,.493,.086,5.222,1.023,.268,0x8d8b87,5)
  for(let h of [1.154,3.279,4.106,6.783,7.32,9.048])f.box(0,h,.127,5.172,.119,.123,red,3)
  for(const u of [-1.174,1.183]){
    const spec={trim:ivory,frame:ivory,vertical:1,horizontal:2,glass:0x263339}
    sash(f,u,5.362,.16,1.047,2.21,spec)
    sash(f,u*.824,8.387,.16,.666,1.306,spec)
    arch(f,u,6.529,.318,.657,.282,.158,.203,red,12,3)
    arch(f,u*.824,9.053,.286,.399,.354,.166,.197,ivory,10,5)
    if(u>0)sash(f,u,2.44,.159,1.019,1.641,spec)
  }
  glassEntry(f,-1.212,.879,.251,1.252,1,{frame:ivory,h:2.474,glass:0x2c3d3a})
  f.box(-1.212,3.565,.281,1.621,.343,.226,0x544e42)
  labels.add(f,-1.212,3.566,.415,1.197,.278,'44','stone')
  f.tri([-3.133,9.509,.044],[3.133,9.509,.044],[0,12.607,.044],ivory,5)
  for(let i=0;i<9;i++)f.box(0,9.687+i*.314,.071,5.639-.608*i,.062,.092,0x9d9e9a,5)
  f.box(0,9.546,.117,6.863,.149,.714,ivory,5)
  for(let s of [-1,1]){
    f.line([s*3.554,9.335,.152],[0,12.719,.152],.147,ivory,.147,5)
    f.line([s*3.554,9.422,.07],[0,12.861,.07],.151,graphite,.151,5)
  }
}
// The upper block is seven broad bays across, with a narrow operable
// vent, a strip of small accent panes and a projecting concrete frame.
// The paired blue lights here are coloured glass, not floodlights.
function laboratoryGrid(f,x,y,z,width,rows,count,level) {
  const bay=width/count, h=rows*level
  curtain(f,x,y+h*.5,z,width,h,count,rows,{frame:steel,bar:.088,
    glass:0x455d61,slab:.37})
  for(let i=0;i<=count;i++){
    const u=x+(i-.5*count)*bay
    f.box(u,y+h*.5,z+.243,.132,h+.242,.589,0xaba799,5)
    f.box(u+.062,y+h*.5,z+.548,.044,h+.219,.021,0x77796e)
    if(i===count)continue
    const vent=u+bay*.327
    f.box(vent,y+h*.5,z+.131,.053,h,.144,0x8e9c99)
    f.box(vent+.142,y+h*.5,z+.148,.033,h,.183,0xc6cfc9)
    for(let j=0;j<rows;j++){
      const a=y+level*j,mid=u+.5*bay
      panel(f,mid,a+level*.869,z+.068,bay-.123,level*.246,0x485557)
      panel(f,mid,a+level*.167,z+.067,bay-.139,level*.135,0x798e8b)
      for(const r of [.233,.598,.732])f.box(mid,a+r*level,z+.101,bay-.067,.046,.091,0xa2afae)
      const pos=a+.665*level
      panel(f,u+bay*.202,a+.395*level,z+.077,bay*.217,level*.526,
        (i+j)%3===0?0x21343a:0x253037,1)
      for(const r of [.627,.826,.946])panel(f,u+bay*r,pos,z+.142,.046,.139*level,0xd1d7d0)
      panel(f,u+bay*(j%2?.89:.735),pos,z+.139,bay*.106,level*.111,
        (i+j)%4===0?0x363574:0x2a315c)
    }
  }
  for(let j=0;j<=rows;j++){
    f.box(x,y+j*level,z+.204,width+.289,.163,.668,0xbbb6a7,5)
    if(j)f.box(x,y+j*level-.103,z+.289,width+.119,.052,.39,0x6f6b60)
  }
}

function bahenEast(wall) {
  // The fixed blades project clear of the panes on small brackets.
  // Their green leading edges catch the sky, while the inner faces are dark.
  const x=-14.322
  for(let s of [-1,1]){
    wall.box(x+s*2.266,7.563,.244,.094,7.182,.355,0xa79d8c,5)
    wall.box(x+s*1.358,7.566,.304,.044,7.116,.181,0x5d6b69)
  }
  for(let k=0;k<16;k++){
    const y=4.302+k*.431
    const l=x-2.225,r=x+2.225
    wall.quad([l,y,.571],[r,y,.571],[r,y+.163,.238],[l,y+.163,.238],0x5e827b,14)
    wall.quad([l,y+.133,.236],[r,y+.133,.236],[r,y-.027,.571],[l,y-.027,.571],0x334847,14)
    wall.box(x,y-.007,.572,4.464,.033,.033,0x89b5b0)
    for(const i of [-1,1])wall.box(x+1.358*i,y+.06,.31,.035,.071,.423,0x738180)
  }
  for(const [u,y,w,h] of [[-8.641,7.097,2.671,3.272],[3.17,7.114,15.36,3.337],[-10.793,10.917,.69,3.396]]){
    for(const side of [-1,1]){
      wall.box(u+side*(w*.5+.057),y,.197,.101,h+.09,.283,0xaeaa9f,5)
      wall.box(u,y+side*(h*.5+.046),.217,w+.202,.095,.279,side>0?0x999585:0xbfb8a4,5)
    }
  }
  for(let i=0;i<7;i++){
    const u=3.17+(i-3)*2.19
    panel(wall,u,8.312,.259,2.085,.488,0x36413e)
    panel(wall,u+.376,8.286,.278,.284,.357,0x232449)
    for(const j of [-1,1])wall.box(u+.376+j*.19,8.283,.293,.029,.411,.042,0xa6b5b8)
    wall.box(u,8.021,.283,2.112,.035,.051,0xc0cec8)
    wall.box(u-1.074,7.102,.348,.117,3.265,.512,0x9e9a8d,5)
  }
  for(const u of [-17.064,-11.484,-5.133,2.35,11.523,16.744]){
    wall.box(u,4.103,.081,.022,2.165,.045,0x766e60,5)
    wall.box(u,11.983,.081,.022,1.361,.045,0x766e60,5)
  }
}

export function bahen(b,labels){
  bahenHouse(b,labels)
  const g=frame(b,-196.846,160.712,Math.PI*.5-.007)
  curtain(g,0,1.304,.038,35.193,2.636,23,1,{frame:graphite,glass:0x283b3e})
  for(let i=0;i<6;i++){
    const z=144.24+i*6.259
    b.pillar(-195.908,z,0,2.783,.162,graphite,.155,10)
    b.pillar(-195.908,z,2.571,.264,.246,dark,.249,10)
  }
  const wall=frame(b,-195.098,159.746,Math.PI*.5-.007)
  wall.box(0,7.732,-.006,35.631,9.831,.165,shell,7)
  wall.box(0,2.911,.018,35.813,.221,.316,0x9d968a,5)
  wall.box(0,12.777,0,35.906,.213,.422,0xa6aba3,5)
  curtain(wall,3.17,7.114,.138,15.36,3.337,7,1,{frame:steel,slab:.566,bar:.082})
  wall.box(3.154,5.381,.224,15.782,.178,.604,concrete,5)
  curtain(wall,-8.641,7.097,.162,2.671,3.272,2,1,{frame:alloy,slab:.371})
  curtain(wall,-14.322,7.57,.144,4.43,7.089,3,2,{frame:steel})
  bahenEast(wall)
  curtain(wall,-10.793,10.917,.119,.69,3.396,1,1,{frame:alloy})
  wall.box(14.214,7.93,.223,4.024,1.577,.192,0x14375c)
  labels.add(wall,14.214,7.93,.326,3.917,1.184,'Engineering Science')
  // Upper recessed laboratory grid behind the buff brick street wall.
  const top=frame(b,-205.168,169.071,Math.PI*.5-.007)
  top.box(0,23.748,-.082,22.282,15.618,.327,concrete,5)
  laboratoryGrid(top,0,15.785,.129,21.67,4,7,3.954)
  top.box(0,33.139,.082,22.249,2.217,.192,0xbcb6a8,5)
  // The perpendicular laboratory return is visible from the south entry.
  const side=frame(b,-209.85,180.26,.007)
  side.box(0,24.203,.031,8.847,16.18,.169,shell,7)
  curtain(side,3.672,24.081,.198,1.15,15.684,1,4,{bar:.075,glass:0x2a4145,slab:.589})
  for(let i=0;i<4;i++){
    const y=16.52+i*3.954
    side.box(-.712,y+1.118,.131,6.193,.823,.102,0x253637)
    curtain(side,-.712,y+1.13,.213,6.011,.692,3,1,{frame:alloy,glass:0x1f3036,bar:.052})
    side.box(-.712,y+.712,.25,6.341,.095,.428,0xc0bcb0,5)
    side.box(.983,y+1.406,.152,1.246,2.151,.141,shell,7)
    curtain(side,.983,y+1.382,.268,.947,1.721,1,1,{frame:dark,glass:0x2e3e42,bar:.057})
  }
  side.box(0,32.341,.209,9.052,.214,.51,0x9b9787,5)
  const band=frame(b,-200.596,156.944,Math.PI*.5-.007)
  laboratoryGrid(band,0,12.786,.126,29.84,1,10,2.982)
  band.box(0,14.122,-.791,29.864,3.201,1.729,concrete,5)
  // Transparent slot above the south doorway framed by the historic wing.
  const p=frame(b,-198.363,182.746,Math.PI*.5-.007)
  const atrium=p.local(-.739,0,-2.082)
  curtain(atrium,0,7.606,.081,6.483,9.988,4,3,{glass:0x34606f,frame:graphite,bar:.077})
  for(let i=0;i<4;i++)atrium.box(0,2.931+i*3.118,.206,6.645,.179,.396,steel)
  glassEntry(p,-.463,.597,.137,3.965,4,{frame:alloy,h:2.066})
  canopy(p,-.329,3.082,.027,5.374,3.799,steel)
  p.box(-.32,2.714,-.31,4.501,.552,.798,steel)
  for(let sign of [-1,1])p.post(-.329+2.503*sign,.02,3.489,.073,2.997,dark,.078)
  p.box(-.333,2.841,3.721,5.228,.429,.22,dark)
  labels.add(p,-.333,2.845,3.843,2.914,.38,'BAHEN CENTRE','foil')
  for(const s of [-1,1]){
    const u=-.463+s*2.013
    p.box(u,1.653,.225,.136,2.17,.163,0x464d50)
    p.box(u,1.617,.331,.108,.156,.066,0x999484)
    p.box(u,1.632,.367,.075,.099,.012,0x364f66)
    p.box(-.329+s*2.503,.651,3.489,.217,.118,.217,0x636668)
    p.box(-.329+s*2.503,2.933,3.489,.18,.087,.18,0x404c4a)
  }
  for(let k=0;k<8;k++)p.box(-.32,.605,.347+k*.38,4.178,.006,.014,0x66675f)
  for(const x of [-1.346,-.32,.706])p.box(x,.604,1.713,.014,.007,3.19,0x756f62)
  p.box(-2.591,1.925,.169,.41,.755,.111,0x123b65)
  labels.add(p,-2.591,2.072,.229,.333,.254,'40','foil')
  p.box(-2.591,1.811,.229,.284,.027,.014,0xbebeb5)
  p.box(-2.591,1.748,.229,.205,.014,.014,0xbebeb5)
  for(let s of [-1,1]){
    p.box(2.278*s,.271,2.549,.286,.557,5.159,0x7d7c77,5)
    p.box(2.278*s,1.498,2.525,.063,.063,5.177,steel)
    for(let i=0;i<4;i++)p.post(2.278*s,.521,.139+i*1.631,.032,1.006,steel)
  }
  // Inner face of Koffler bounding the same court.
  const east=frame(b,-194.011,191.731,Math.PI*.5-.02)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const u=i*2.787,h=2.643+j*4.253
    sash(east,u,h,.094,1.586,2.863,{trim:0xc1ab8f,frame:alloy,vertical:3,horizontal:3})
    arch(east,u,h+1.412,.249,.844,.319,.114,.217,concrete,12)
  }
  const a=frame(b,-198.35,142.976,Math.PI)
  glassEntry(a,0,.064,.053,2.644,2)
  canopy(a,0,2.833,0,3.44,1.792)
}
function myhalDoor(f,u,labels){
  f.box(u,2.175,.109,3.663,4.35,.296,dark)
  glassEntry(f,u,.063,.293,2.829,2,{frame:0x99724e,mat:dark,h:2.934,glass:0x202c2e})
  for(let i of [-1,1])for(let j of [-1,1])f.box(u+i*.706+j*.307,1.527,.404,.224,2.79,.106,0xb48757,10)
  f.box(u,3.244,.315,3.085,.437,.174,0x4a4843)
  labels.add(f,u,3.245,.414,2.614,.318,'Myhal Centre','stone')
  panel(f,u,3.877,.286,2.91,.611,0x2b393b,14)
}

export function myhal(b,labels){
  const building=frame(b,-136.997,73.421,-.00659)
  for(let k=0;k<4;k++){
    const f=building.local(0,0,0,k*Math.PI*.5).local(0,0,21.678)
    curtain(f,0,2.317,.061,43.23,4.601,23,1,{glass:0x203139,frame:dark,bar:.076})
    f.box(0,4.561,.127,44.11,.276,1.912,dark)
    f.box(0,4.749,.266,44.177,.252,1.882,alloy)
    const side=k%2===1
    const count=side?14:16
    const w=43.283/count
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*w
      curtain(f,u,19.867,.164,w-.166,30.122,2,7,{frame:0x8a867e,glass:0x343e43,bar:.079,slab:.572,low:true})
      // Deep precast sun shades stand proud of the curtain wall.
      f.box(u-w*.5,20.976,.267,.191,32.306,1.118,ivory,5)
      if(side&&i%3===1)f.box(u,19.821,.391,.091,30.314,.779,0xb4ac98,5)
      f.box(u,36.047,.155,w-.023,2.344,.534,0xcec5b3,5)
    }
    f.box(21.64,20.939,.291,.183,32.309,1.095,ivory,5)
    for(let j=0;j<=7;j++)f.box(0,4.921+j*4.286,.226,44.159,j===1?.341:.226,1.532,concrete,5)
    f.box(0,37.398,.277,44.154,.312,1.61,ivory,5)
    if(k===0){
      const entrance=f.local(.533,0,3.385)
      curtain(entrance,0,2.245,.011,18.105,4.45,10,1,{frame:dark,glass:0x1b323e})
      myhalDoor(entrance,6.051,labels)
      myhalDoor(entrance,-6.611,labels)
      entrance.box(0,4.61,-1.333,19.348,.314,5.114,0x464646)
    }else if(k===2){
      myhalDoor(f,18.293,labels)
      myhalDoor(f,-18.428,labels)
    }
  }
}

// Galbraith, west entrance. The concrete piers are already in the survey.
// The door line is recessed across the full depth of the four middle bays.
export function galbraith(b,labels){
  const brick=0xb09d80, port=0x242b2f
  for(const [x,z,w,d] of stairBeds){
    b.box(x,.123,z,w,.232,d,0x756d64,0,5)
    b.box(x,.247,z,w+.051,.07,d+.047,0xb5ad9d,0,5)
    b.box(x,.269,z,w-.255,.042,d-.24,0x4d3729,0,9)
    for(let i=0;i<7;i++){
      b.box(x-w*.5+.731+i*1.49,.538+.051*Math.sin(i),z,1.489,.545,d-.38,0x553817,0,9)
    }
  }
  forecourt(b)
  const f=frame(b,-154.777,174.302,-Math.PI*.5-.00274)
  const bay=4.593
  for(let i=-6;i<=6;i++){
    const u=(i+.5)*bay,inside=i>=-2&&i<2
    if(!inside){
      f.box(u,9.805,-.005,3.939,19.113,.218,brick,7)
      for(let s of [-1,1]){
        const x=u+s*1.511
        windowBand(f,x,.145,1.045,.733,1.56)
      }
    }
    for(const [y,ht] of [[4.201,4.358],[8.887,4.39],[13.342,4.065],[17.691,3.697]]){
      if(inside&&y<5)continue
      if(inside)f.box(u,y,.042,3.921,4.78,.274,brick,7)
      const count=2
      for(let side=0;side<count;side++){
        const x=u+(count===1?0:(side-.5)*2.951)
        windowBand(f,x,.23,count===1?1.477:.975,y,ht)
      }
    }
  }
  for(let h of [6.531,11.21,15.577,19.82])f.box(2.32,h,.123,59.687,.209,.548,0xc1b4a3,5)
  for(let i=-6;i<=7;i++){
    const x=i*bay
    f.box(x,9.869,.354,.651,19.72,.687,0xcfc5b3,5)
    f.box(x,1.068,.417,.684,.514,.599,0x6d6258,5)
    for(let j=0;j<10;j++)f.box(x,1.27+j*1.91,.701,.651,.012,.016,0x897e6a,5)
    if(Math.abs(i)===1){
      f.box(x,3.726,.714,.398,.272,.042,0xb7aa98,5)
      labels.add(f,x,3.728,.75,.318,.224,'35','stone')
    }
  }
  const glass=frame(b,-148.665,174.318,-Math.PI/2-.003)
  curtain(glass,0,3.099,.064,17.474,4.499,14,2,{frame:graphite,glass:0x1b2932})
  glassEntry(glass,0,.822,.168,4.946,4,{frame:dark,h:2.286})
  glass.box(0,3.444,.247,7.619,.631,.271,port)
  labels.add(glass,0,3.444,.392,4.095,.426,'GALBRAITH BUILDING','foil')
  for(let s of [-1,1]){
    const flank=glass.local(8.662*s,0,3.041,-s*Math.PI*.5)
    flank.box(0,2.894,.014,6.188,4.828,.197,0xb6ad9e,5)
    flank.box(0,1.004,.056,6.133,.372,.204,0x4d4840,5)
    flank.box(.072,3.273,.116,4.086,.822,.124,0x7b5143,3)
    for(let j=0;j<13;j++)flank.box(-1.799+j*.309,3.266,.212,.053,.317+.302*Math.abs(Math.cos(3.61*j)),.089,0x905b47,3)
  }
  glass.box(0,5.378,3.013,17.749,.187,6.451,0x9d9584,5)
  for(let i=-2;i<=2;i++){
    glass.box(i*bay,5.213,3.065,.231,.22,6.589,0xcfc1a8,5)
    if(i<2)for(let j=0;j<2;j++){
      const u=(i+.5)*bay,v=1.612+j*3.027
      glass.box(u,5.238,v,.779,.128,.629,0x272829)
      glass.box(u,5.169,v,.664,.047,.507,0xffecc7,6)
    }
  }
  glass.box(0,5.83,6.23,17.68,.762,.206,0x42403e)
  for(let i=0;i<5;i++){
    const h=.822-i*.153
    for(let s of [-1,1]){
      const y=7.968+(i+1)*1.332
      glass.box(s*7.723,h+.061,y-1.331,1.529,.188,2.742,0x534e49,5)
      for(let j=0;j<13;j++)glass.box(s*(6.812-.134*j),h+.007,y-.116,.066,.011,.078,0xc7bba8)
    }
  }
}
function windowBand(f,x,v,w,y,h){
  panel(f,x,y,v,w,h,smoked,14)
  for(let s of [-1,1])f.box(x+w*.5*s,y,v+.011,.066,h+.09,.124,steel)
  const ht=Math.min(h*.176,.739)
  for(let s of [-1,1]){
    panel(f,x,y+(h-ht)*.5*s,v+.031,w,ht,0x383d3f)
    f.box(x,y+(h*.5-.074)*s,v+.045,w,.046,.072,0x24292b)
    if(s>0&&h>2.9)f.box(x,y-.287,v+.046,w,.031,.069,0x959397)
    f.box(x,y+(h*.5-ht)*s,v+.059,w,.057,.132,alloy)
  }
  f.box(x,y-h*.5,v+.082,w+.167,.106,.331,concrete,5)
}

// Folded planes on the long plinth south of the entrance. Keep the
// silhouette open and the walking obstruction down at the stone base.
function forecourt(b){
  const span=frame(b,-164.54,197.11,-Math.PI*.5+.008)
  span.box(0,.17,0,6.729,.312,2.286,0xb2a898,5)
  span.box(0,.325,0,6.809,.116,2.318,0xe1d2b8,5)
  const scarlet=0xb72e22,oxide=0x87221e
  for(const s of [-1,1]){
    span.box(1.841*s,1.582,.047*s,.163,2.432,1.397,scarlet)
    span.box(1.618*s,1.581,.682*s,.602,2.412,.142,oxide)
    span.box(1.727*s,.416,.024*s,.807,.062,1.453,0x65504a)
    for(const t of [-1,1])span.post(1.445*s,.436,.469*t,.051,.064,0xb4aba5)
  }
  span.box(0,1.933,0,3.649,.151,1.183,scarlet)
  const p=[-2.771,.381,.461],q=[2.428,3.394,-.411]
  const a=[p[0],p[1],p[2]-1.211],c=[q[0],q[1],q[2]+1.211]
  const high=v=>[v[0],v[1]+.122,v[2]]
  span.quad(a,p,c,q,oxide)
  span.quad(...[a,p,c,q].map(high),0xc44432)
  for(const [x,y] of [[a,p],[p,c],[c,q],[q,a]])span.quad(x,y,high(y),high(x),scarlet)
}

