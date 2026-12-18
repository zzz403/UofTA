// 1 Spadina Crescent. The measured south tower is almost perfectly axial
// to Spadina Ave. The new studio block behind it has a different centre.
import {frame} from './geometry.js'
import {lancet,pointed,pier} from './gothic.js'
import {canopy,glassEntry,curtain,dark,alloy} from './curtain.js'
import {slate,copper,sash} from './masonry.js'

const stone=0xa59a8d, pale=0xd3c6b3, ash=0xb9b1a1, ivory=0xe1ddd0
const roof=0x48525b,trim=0x766d63
const pi=Math.PI
function twin(f,x,y,z,w,h,lights=2,deep=false){
  const width=(w-.141*(lights-1))/lights
  for(let i=0;i<lights;i++){
    const a=x+(i-(lights-1)*.5)*(width+.141)
    lancet(f,a,y,z,width,h-lights*.04,{lights:1,thick:.078,rise:.617*width,trim:ivory,cross:2,glass:0x29353f})
  }
  const a=h*.27
  pointed(f,x,y+h-a+.01,z+.192,w*.5+.137,a+.214,.123,.259,deep?pale:ash,10)
  for(let s of [-1,1])f.box(x+s*(w*.5+.19),y+(h-a)*.5,z+.055,.114,h-a+.117,.202,deep?pale:ash,5)
  f.box(x,y-.086,z+.123,w+.63,.163,.413,pale,5)
}
function barge(f,x,y,z,w,h,cap=ash) {
  for(let sign of [-1,1]){
    const a=x+sign*w*.5
    f.line([a,y,z],[x,y+h,z],.153,cap,.153,4,2)
    f.line([a,y-.21,z-.052],[x,y+h-.216,z-.052],.075,trim,.075,4)
    f.box(a,y-.085,z-.028,.43,.214,.343,pale,5)
  }
  f.post(x,y+h-.07,z,.18,.482,cap,.082)
}
function oculus(f,u,y,v,r){
  const point=(a,s,z)=>[u+Math.cos(a)*s,y+Math.sin(a)*s,v+z]
  for(let j=0;j<20;j++){
    const a=j*pi*.1,b=a+pi*.1
    f.tri([u,y,v+.023],point(a,r,.023),point(b,r,.023),0x243242,12)
    f.quad(point(a,r,.13),point(a,r+.15,.13),point(b,r+.15,.13),point(b,r,.13),pale,5)
    f.quad(point(a,r+.15,.13),point(a,r+.15,-.037),point(b,r+.15,-.037),point(b,r+.15,.13),trim)
    if(j%4===0)f.line([u,y,v+.06],point(a,r,.06),.032,pale,.031,4)
  }
}
function range(f,x,z,w,section){
  const main=section===0,end=section===2
  for(let [h,t] of [[.46,.88],[1.15,.16],[5.17,.095],[9.517,.14],[11.818,.139]]){
    f.box(x,h,z+.061,w,t,main?.383:.272,h<1?stone:h===1.15?pale:ash,h<1?2:5)
  }
  const k=end?1:main?1:3
  const half=end?3.839:main?2.212:5.68
  for(let s of [-1,1]){
    const a=x+s*half
    if(end||main)pier(f,a,z,[[1.31,1],[5.18,.89],[9.53,.739],[11.92,.558]],.467,.455,stone,ash)
    if(end||main) {
      f.post(a,11.93,z+.108,.303,.387,ash,.329,6)
      f.post(a,12.27,z+.108,.329,.744,slate,.019,6)
    }
  }
  for(let i=0;i<k;i++){
    const u=x+(i-(k-1)*.5)*3.695
    if(!end){
      const y0=main?14.32:13.15
      barge(f,u,y0,z+.125,1.94,1.658)
    }
    for(let j=0;j<3;j++){
      const y=[1.721,5.939,10.373][j]+(main?.147:0)
      if(j===2&&end){
        twin(f,u,y,z,1.916,2.684,2)
        continue
      }
      const W=end?3.424:main?2.27:j===2?1.53:2.051
      twin(f,u,y,z,W,j===0?3.078:j===1?2.715:main?3.172:2.43,end?3:2,main)
    }
    if(!main&&!end&&i<2){
      const c=u+1.842
      f.box(c,13.64,z-3.21,.664,3.114,.74,stone,2)
      f.box(c,15.226,z-3.21,.828,.236,.942,pale,5)
      f.post(c,15.31,z-3.2,.183,.437,0x42362b)
    }
  }
  if(end){
    barge(f,x,11.937,z+.151,8.273,6.093)
    oculus(f,x,14.905,z,.571)
  }
}

function belfry(f){
  // Set the four faces on the actual survey. The projecting cornice over
  // the sound louvres supports the small octagon and oxidised spire.
  for(let j=0;j<4;j++){
    const g=f.local(0,0,-2.65,j*pi*.5)
    for(const [y,w,d,h,col] of [[14.26,5.63,2.79,.196,trim],[14.528,5.76,2.803,.177,pale],
       [18.839,5.45,2.664,.217,ash],[22.73,5.684,2.836,.217,trim],[23.087,5.984,2.976,.247,ash],
       [23.425,6.336,3.11,.274,roof],[25.047,5.79,2.893,.161,ash],[27.456,4.75,2.374,.119,pale],
       [30.115,3.27,1.713,.158,copper]])g.box(0,y,d,w,h,.339,col,5)
    for(let i=-5;i<=5;i++){
      g.box(i*.496,22.423,2.81,.218,.739,.556,stone,2)
      g.box(i*.496,14.067,2.794,.221,.372,.535,ash,5)
    }
    for(let s of [-1,1]){
      const u=s*.952
      lancet(g,u,15.056,2.564,1.503,5.265,{thick:.191,lights:1,rise:1.443,vent:true,cross:0,trim:ash})
      g.box(s*2.244,18.37,2.691,.421,7.815,.396,stone,2)
      g.post(s*2.706,23.369,2.71,.28,1.396,ash,.247,6)
      g.post(s*2.706,24.708,2.71,.32,1.85,roof,.017,6)
      g.post(s*.932,27.456,1.592,.149,2.651,copper,.168,6)
      lancet(g,s*.578,27.832,1.464,.974,1.524,{thick:.069,lights:1,rise:.52,vent:true,trim:copper})
    }
    const face=g.local(0,0,2.845)
    face.quad([-2.487,25,0],[2.487,25,0],[2.236,27.38,-.47],[-2.236,27.38,-.47],roof,4)
    for(let s of [-1,1]){
      const u=s*1.529
      const points=[[u,25.072,-.01],[u+.611,26.183,-.217],[u,27.32,-.439],[u-.611,26.183,-.217]]
      for(let i=0;i<4;i++)face.line(points[i],points[(i+1)%4],.084,pale,.084,5)
      face.tri([0,25.043,0],[0,27.311,-.432],[s*.779,26.18,-.214],0x222d33)
    }
    g.box(0,26.218,2.822,1.246,2.318,.164,roof)
    for(let k=0;k<4;k++)g.box(0,25.322+k*.566,2.954,1.243,.116,.139,pale)
  }
  f.post(0,37.428,-2.65,.067,1.151,slate,.041)
  f.post(0,37.65,-2.65,.163,.264,copper)
}

function tower(f,labels){
  for(let s of [-1,1]){
    pier(f,s*2.27,-.151,[[1.16,1],[5.14,.794],[9.51,.619],[14.28,.56]],.666,.777,stone,ash)
    f.line([s*1.763,.992,.136],[s*1.763,.991,1.357],.044,dark)
    f.line([s*1.763,1.872,1.37],[s*1.763,.973,3.635],.041,dark)
    for(let [u,h] of [[.12,.985],[1.37,.985],[2.68,.493],[3.544,.187]])f.post(s*1.763,h,u,.043,.883,dark)
    f.line([s*1.763,1.872,.073],[s*1.763,1.872,1.373],.039,dark)
  }
  f.box(0,5.158,-.033,4.396,.156,.421,ash,2)
  f.box(0,9.604,-.035,4.356,.182,.393,ash,2)
  lancet(f,0,.987,.017,2.343,3.867,{lights:2,door:true,thick:.209,rise:1.405,deep:true,trim:ash})
  pointed(f,0,3.467,.369,1.691,1.919,.154,.388,pale,17)
  twin(f,0,5.921,.012,1.924,2.961,2,true)
  twin(f,0,10.774,.008,2.591,2.47,3)
  labels.add(f,0,3.742,.214,1.18,.223,'1 Spadina','stone')
  belfry(f)
}


function eastGable(b){
  const f=frame(b,-457.884,96.826,pi*.5-.00427)
  barge(f,0,9.728,.146,11.592,8.303)
  for(let y of [.31,1.343,4.98,9.532])f.box(0,y,.04,11.654,y<1?.55:.193,.24,ash,5)
  oculus(f,0,11.995,.04,.684)
  for(let s of [-1,1]){
    const x=s*2.454
    twin(f,x,5.048,.087,2.183,3.045,2,true)
    for(let u of [-.593,.593])sash(f,x+u,3.012,.088,.891,2.49,{frame:trim,trim:pale,vertical:2})
    pier(f,s*5.378,0,[[.929,1],[5.148,.748],[9.471,.642]],.684,.442,ash,pale)
    f.post(s*5.378,9.494,.069,.483,1.401,ash,.468,8,2)
    f.post(s*5.378,10.837,.069,.51,2.448,roof,.032,8)
  }
  const w=frame(b,-533.087,95.92,-pi*.5-.00418)
  for(let s of [-1,1]) {
    for(let i=0;i<3;i++)twin(w,s*1.994,1.48+i*3.574,.028,1.944,i===2?2.308:2.78)
    pier(w,s*3.918,.03,[[1.24,.89],[5.17,.738],[11.85,.56]],.57,.411,ash)
  }
  for(let y of [.4,1.176,8.21,11.832])w.box(0,y,.057,8.626,y<1?.775:.154,.292,ash,5)
  barge(w,0,11.902,.183,8.59,6.09)
  oculus(w,0,14.427,.071,.628)
  // North return at the cantilevered studio entrance.
  const r=frame(b,-462.359,90.962,pi-.00505)
  for(let u of [-2.307,2.307]){
    for(let y of [3.41,7.756])sash(r,u,y,.042,1.365,2.193,{frame:trim,trim:pale})
  }
}
export function daniels(b,labels){
  const f=frame(b,-496.65,126.259,-.00539)
  for(let s of [-1,1]){
    range(f,s*5.354,.009,4.864,0)
    range(f,s*14.215,-2.157,12.987,1)
    range(f,s*24.905,.038,8.274,2)
  }
  tower(f.local(0,0,1.836),labels)
  eastGable(b)
}

function screen(f,side){
  // Four courses of vertical silver panels and tall, narrow strips of clear
  // glass. The fins face different directions at the east facade's fold.
  const w=side?11.121:10.041
  const n=4
  for(let i=0;i<n;i++){
    const x=(i+.5)/n*w
    const y=side?18.301+1.88*i/n:18.442-.44*Math.sin(i*.314)
    const base=side?5.156:.16
    for(let k=0;k<4;k++){
      const h=(y-base)/4
      f.box(x,base+h*(k+.5),.042,w/n-.288,h-.093,.157,k%2===0?0x999ea0:0x8e989d,15)
      for(let q of [-1,1])f.box(x+(w/n-.288)*q/6,base+h*(k+.5),.127,.021,h-.088,.035,0x767a78)
    }
    f.box(i*w/n,(base+y)*.5,.098,.086,y-base,.187,dark)
  }
}
export function studios(b,labels){
  const north=frame(b,-494.85,66.704,pi)
  for(let i=0;i<6;i++){
    const a=-28.15+i*56.3/6,b=a+56.3/6
    const h=j=>16.65+1.875*((j-3)/3)**2
    const x=(a+b)*.5,y=(h(i)+h(i+1))*.5
    north.quad([a,0,.033],[b,0,.033],[b,h(i+1),.033],[a,h(i),.033],i%2===0?0x374f59:0x3b535e,14)
    north.line([a,h(i),.08],[b,h(i+1),.08],.162,dark,.162,4)
    for(let k=0;k<8;k++){
      const H=h(i)+(h(i+1)-h(i))*k/8
      north.box(a+(b-a)*k/8,H/2,.176,.081,H,.228,dark)
    }
    for(let q of [4.281,8.772,12.739])north.box(x,q,.146,b-a,.127,.264,dark)
    for(let q of [2.842,7.48,11.539,15.847])north.box(x,q,.104,b-a,.048,.159,alloy)
    if(i===0||i===5)north.box(x+(i===0?-.5:.5)*(b-a),y*.5,.131,.282,y+.361,.517,0x4c5056)
  }
  for(let u of [-3.657,6.362]){
    glassEntry(north,u,.062,.35,2.414,2)
    north.box(u,2.726,.583,3.426,.176,.722,dark)
  }
  const east=frame(b,-466.648,66.76,pi*.5)
  // Positive u points north on the east face.
  const main=east.local(-24.181,0,0)
  curtain(main,12.061,2.51,.019,24.158,4.918,19,1,{frame:dark})
  screen(main.local(14.11,0,0),false)
  const corner=frame(b,-460.615,86.148,Math.atan2(9.33,-6.05))
  const glass=frame(b,-466.68,87.92,Math.atan2(1.67,6.05))
  screen(corner,true)
  curtain(glass,3.143,10.96,.061,6.275,11.515,11,3,{frame:dark})
  const entry=frame(b,-466.679,84.52,pi*.5)
  glassEntry(entry,0,.073,.259,4.122,4,{mat:0xc6c6b9})
  canopy(entry,3.906,3.46,.18,20.123,3.737,alloy)
  glassEntry(entry,11.96,.077,.257,2.107,2)
  labels.add(entry,0,2.988,.476,3.848,.587,'Daniels Faculty','campus')
  const west=frame(b,-523.035,66.75,-pi*.5)
  curtain(west,12.523,8.552,0,25.079,16.898,20,4,{frame:0x353b3c,slab:.524})
  for(let x of [8.22,20.931])glassEntry(west,x,.068,.23,2.272,2,{hood:1.86})
  labels.add(west,20.931,2.533,.29,2.794,.323,'Daniels Building','stone')
  for(let x of [3.37,6.24,14.131,21.8,24.539])west.box(x,8.435,.171,.158,16.847,.521,0x858889,15)
}

