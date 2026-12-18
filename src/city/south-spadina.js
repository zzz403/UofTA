import { frame } from './geometry.js'
import { panel, glassEntry, curtain } from './curtain.js'
import { spadinaWest } from './south-access.js'
import { wall, apron, light, iron, zinc } from './south-trim.js'

const gold=0xaa8152, brick=0x906743, stone=0xaca18a, cap=0xd2c5aa
const frameWhite=0xd8d9ce, green=0x185344, shop=0x373335

// The eight groups on Spadina and six on College share narrow brick
// pilasters. Each terminal group loses one sash at the wide corner pier.
function streetWall(b,f,n){
  const pitch=f.w/n
  panel(f,0,10.016,.023,f.w,11.397,gold,7)
  f.box(0,15.725,.051,f.w+.133,.123,.277,cap,5)
  f.box(0,4.012,.043,f.w+.156,.987,.266,stone,5)
  f.box(0,4.505,.139,f.w+.188,.089,.273,cap,5)
  panel(f,0,4.306,.183,f.w,.046,0x62594b)
  for(let i=1;i<n;i++){
    const u=(i-n*.5)*pitch
    f.box(u,10.249,.129,.523,11.319,.294,brick,7)
    f.box(u,10.237,.245,.273,11.286,.178,gold,7)
    f.box(u,15.593,.141,.679,.755,.578,stone,5)
    f.box(u,15.943,.183,.763,.137,.655,cap,5)
    f.box(u,15.288,.269,.274,.421,.356,cap,5)
  }
  for(let i=0;i<n;i++){
    const ctr=(i+.5-n*.5)*pitch
    for(const d of [-1,0,1]){
      if(!i&&d===-1||i===n-1&&d===1)continue
      const x=ctr+d*pitch*.278,w=pitch*.218
      for(let j=0;j<3;j++){
        const h=5.952+j*3.516
        light(b,f,x,h,.101,w,2.475,1,1,frameWhite,(13*i+j+d)%4===0)
        b.level=1
        panel(f,x,h-.319,.157,w,.064,frameWhite)
        panel(f,x,h-.77,.163,.046,.901,frameWhite)
        f.box(x,h-1.283,.124,w+.143,.097,.27,stone,5)
        for(const s of [-1,1])f.box(x+s*(w*.5+.047),h,.109,.092,2.525,.192,brick,7)
        b.level=0
      }
      f.box(x,14.462,.103,.212,.402,.179,cap,5)
    }
  }
}

function boarded(f,x,w,h=1.759,y=1.629){
  // The former corner shop had been closed and boarded up by July 2026.
  const n=Math.ceil(w/1.244)
  f.box(x,y,.125,w+.121,h+.093,.134,0x715d47)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(f,u,y,.197,w/n-.023,h,i%2?0xc58f48:0xd0a560,10)
    bungs(f,u,y,w/n-.091,h-.093)
  }
}
function bungs(f,u,y,w,h){
  for(const s of [-1,1])for(const k of [-1,1])panel(f,u+s*w*.46,y+k*h*.457,.214,.035,.035,0x594636)
}

function vacant(f,a,c){
  const w=c-a,x=(a+c)*.5
  f.box(x,1.732,.049,w,3.57,.192,0xd9b962,5)
  f.box(x,.311,.087,w,.665,.186,0x807468,5)
  f.box(x,3.572,.164,w,1.147,.136,0x898372,5)
  for(let j=0;j<w-.134;j+=.309)panel(f,a+.123+j,4.263,.197,.123,.071,cap,5)
  for(let i=0;i<9;i++)panel(f,a+w*(i+.461)/9,3.677,.242,.11,.047,0x524d45)
}
function business(f,labels,x,w,name,shade,sign,entry){
  f.box(x,1.748,.048,w,3.596,.197,shop)
  curtain(f,x,1.366,.184,w-.142,2.584,Math.ceil(w/1.31),1,{frame:zinc,glass:0x293337,bar:.058})
  glassEntry(f,x+entry,.071,.386,1.113,1,{h:2.397,frame:iron})
  f.box(x,3.029,.363,w+.015,.722,.864,shade)
  f.box(x,3.421,.434,w+.068,.101,1.041,iron)
  f.box(x,2.662,.419,w,.071,.889,iron)
  for(const s of [-1,1]){
    f.box(x+s*(w*.5-.078),1.397,.146,.119,2.845,.386,stone,5)
    f.box(x+s*w*.328,2.643,.663,.531,.044,.238,0xffefc9,6)
  }
  labels.add(f,x,3.046,.81,w*.711,.512,name,sign)
}

function campusDoor(b,labels){
  const f=frame(b,spadinaWest.x,spadinaWest.z,spadinaWest.a)
  apron(f,0,0,3.214,5.816)
  f.box(0,1.612,.053,3.26,3.228,.154,0x4c4638)
  glassEntry(f,0,.083,.136,1.977,2,{h:2.431,frame:green,mat:0x988052})
  for(const s of [-1,1]){
    f.box(s*1.313,1.337,.156,.454,2.694,.423,stone,5)
    f.box(s*1.311,.614,.393,.404,.289,.106,cap,5)
    f.box(s*1.34,1.164,.413,.106,.203,.072,iron)
    f.box(s*.986,2.697,.966,.381,.037,.241,0xffefd6,6)
  }
  f.box(0,3.126,.812,3.24,.903,1.593,green)
  f.box(0,3.624,.823,3.351,.132,1.69,zinc)
  f.box(0,2.711,.779,3.273,.115,1.751,0xc8bfa6,5)
  labels.add(f,0,3.169,1.621,2.198,.552,'455 Spadina')
}

function yard(b,f,n){
  f.box(0,15.753,.062,f.w+.042,.123,.229,stone,5)
  f.box(0,.289,.036,f.w,.631,.168,stone,5)
  for(let j=0;j<n;j++)for(let i=0;i<4;i++){
    const x=(j+.5-n*.5)*f.w/n
    if(!i&&j===1){
      glassEntry(f,x,.073,.094,1.854,2,{frame:zinc,h:2.333})
    }else{
      const y=i===0?1.732:2.436+i*3.516
      light(b,f,x,y,.074,1.705,i?2.321:1.885,2,2,frameWhite)
    }
  }
}

function roof(b){
  const f=frame(b,-464.731,264.821,-.0179)
  f.box(0,.935+15.734,0,3.913,1.941,3.371,brick,7)
  f.box(0,17.693,0,4.22,.173,3.698,zinc)
  f.box(2.693,16.213,1.193,1.644,.992,2.274,stone)
  f.box(-3.412,16.338,-5.68,5.43,1.283,3.017,stone)
  for(const d of [-1,1])for(const x of [-1,0,1]){
    f.post(-3.412+x*1.623,16.962,-5.68+d*.694,.572,.113,iron,.531,8)
  }
}

export function spadinaCollege(b,labels){
  const west=wall(b,-476.5,251.05,-477.1,284.5)
  const south=wall(b,-477.1,284.5,-445.9,285.05)
  streetWall(b,west,8)
  streetWall(b,south,6)
  business(west,labels,-13.817,5.828,'Poutine',0x8d2621,'transit',1.467)
  business(west,labels,-7.722,6.344,'Caribbean',0x573e29,'stone',-.911)
  campusDoor(b,labels)
  vacant(west,-1.271,16.741)
  vacant(south,-15.612,1.127)
  boarded(west,.287,1.533)
  boarded(west,2.031,.865,2.785,1.464)
  for(const u of [5.665,10.222])boarded(west,u,4.209)
  boarded(west,14.391,2.148,2.726,1.473)
  boarded(west,16.065,1.187,2.741,1.478)
  boarded(south,-13.947,3.226,2.741,1.478)
  for(const u of [-10.113,-5.978,-1.586])boarded(south,u,3.846,2.153,1.811)
  south.box(-15.156,1.562,.464,.266,3.171,.251,frameWhite,5)
  south.box(-14.904,2.968,.314,2.684,.182,1.213,cap,5)
  business(south,labels,4.029,5.811,'Coffee',0x89231e,'transit',.611)
  business(south,labels,11.279,8.664,'254 College',0x5c5347,'stone',-2.816)
  for(const edge of [
    [-445.9,285.05,-445.6,266.65,6],
    [-445.85,266.35,-458.35,266.15,4],
    [-458.35,266.15,-458.05,251.35,5],
    [-458.05,251.35,-476.5,251.05,6],
  ])yard(b,wall(b,...edge.slice(0,4)),edge[4])
  roof(b)
}
