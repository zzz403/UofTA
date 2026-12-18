import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { donnelly, forecourt } from './south-access.js'
import { wall } from './south-trim.js'

const steel=0x626e73, rail=0xb5c1bf, dark=0x263336, blind=0x9aaeb4
const accents=[0x7a9dbe,0xca5e48,0xc6c049,0x769148,0x9e5b77,0x4b7a9c]

// The south face is a double skin. A staggered vent alternates between
// the head and sill of adjacent panes, in front of groups of roller blinds.
function front(b,f,y0,y1,n,upper) {
  const w=f.w+.096, ws=w/16, h=(y1-y0)/n
  panel(f,0,(y1+y0)*.5,.142,w,y1-y0,0x415962,14)
  for(let j=0;j<n;j++){
    const y=y0+j*h
    const garden=upper ? j<3?1:-1 : -1
    const shift=garden*ws*2
    panel(f,-shift,y+.314,.159,w-ws*4,.536,0x536168,1)
    for(let i=0;i<16;i++){
      const x=ws*(i-7.5), r=(i*7+j*j*13+(i+3)*(j+1))%19
      if(garden===1&&i>11||garden===-1&&i<4)continue
      if(r<12){
        const d=(1.111+.197*r)*h/4
        panel(f,x,y+h-d*.5-.052,.197,ws-.061,d,blind,1)
        b.level=1
        for(let k=1;k<d/.179;k++)panel(f,x,y+h-k*.179,.202,ws-.082,.014,steel)
        b.level=0
      }
      const a=y+((i+j)%2===0?.181:1.107)
      panel(f,x,a,.242,ws-.016,.184,0x253139)
      b.level=1
      panel(f,x,a+.117,.265,ws-.012,.077,rail)
      panel(f,x,a-.126,.261,ws-.012,.053,rail)
      b.level=0
    }
    f.box(0,y+.042,.18,w+.08,.086,.233,steel)
    f.box(0,y+1.203,.164,w,.063,.23,rail)
  }
  for(let i=0;i<=16;i++){
    const x=ws*(i-8)
    panel(f,x,(y1+y0)*.5,.278,.046,y1-y0,rail)
    if(i%4===0)f.box(x,(y1+y0)*.5,.217,.063,y1-y0,.179,steel)
  }
  f.box(0,y1-.076,.114,w+.203,.159,.348,0x808889)
}

// The colour on the long elevations is concentrated in narrow laminated
// panels at desk height. Clerestory glass continues uninterrupted above.
function laboratory(b,f,y0,y1,n,m) {
  const h=(y1-y0)/n,w=f.w/m
  panel(f,0,(y0+y1)*.5,.138,f.w+.171,y1-y0,0x455863,14)
  for(let j=0;j<n;j++){
    const y=y0+j*h
    panel(f,0,y+.155,.163,f.w,.303,dark)
    for(let i=0;i<m;i++){
      const x=(i+.5-m/2)*w,t=(i*19+j*7+i*j)%31
      if(t<8)panel(f,x,y+.797,.186,w-.093,.974,accents[t%6],1)
      if(t>13)panel(f,x,y+h-.937,.188,w-.061,1.83,t>23?0xb1bcbe:0x83929a,1)
    }
    panel(f,0,y+1.308,.205,f.w,.065,dark)
    panel(f,0,y+.296,.206,f.w,.07,steel)
  }
  for(let i=0;i<=m;i++)panel(f,(i-m/2)*w,(y0+y1)*.5,.217,.071,y1-y0,steel)
  b.level=1
  for(let i=0;i<n*5;i++)panel(f,0,y0+(i+.5)*h/5,.203,f.w,.021,rail)
  b.level=0
}

function atrium(b,labels) {
  const south=wall(b,111.95,252.55,132.6,252.6)
  curtain(south,0,4.385,.066,south.w,8.734,13,1,{frame:steel,glass:0x344548,depth:.207})
  for(const y of [3.613,5.953])south.box(0,y,.211,south.w,.103,.232,steel)
  south.box(0,8.621,1.083,south.w+.78,.151,2.492,steel)
  south.box(0,8.504,2.316,south.w+.962,.139,.102,rail)
  for(let i=0;i<=13;i++)south.box((i-6.5)*1.582,8.466,1.182,.084,.224,2.262,steel)
  const f=frame(b,donnelly.x,donnelly.z,donnelly.a)
  f.box(0,1.472,.043,4.533,2.931,.121,dark)
  glassEntry(f,0,.094,.117,4.139,4,{frame:steel,h:2.292,glass:0x253538})
  f.box(0,2.892,-.209,4.923,.155,2.43,rail)
  panel(f,0,2.651,.148,4.283,.367,steel)
  labels.add(f,0,2.647,.161,3.746,.318,'Donnelly Centre')
  for(const d of [-1,1]){
    const flank=f.local(2.241*d,0,-.531,d*Math.PI/2)
    curtain(flank,0,1.419,.023,1.184,2.79,1,1,{frame:steel})
    f.box(d*1.38,2.804,.598,.633,.054,.204,0xffefd0,6)
    f.box(d*2.241,1.439,.15,.153,2.842,.152,rail)
    f.box(d*2.422,2.753,-.254,.04,.078,2.257,steel)
    f.line([d*2.322,2.888,.786],[d*2.322,3.817,-1.043],.029,steel)
  }
  labels.add(f,3.437,1.896,-.763,1.313,.612,'160 College','street')
  f.box(3.437,1.896,-.821,1.362,.67,.082,dark)
  f.box(4.901,.025,1.347,20.34,.106,5.388,0xb9b4ad,5)
  for(let z of [-.573,1.468,3.387])f.box(4.901,.075,z,20.34,.014,.081,0x8a8983)
  for(let i=0;i<10;i++)f.box(i*2.04-4.386,.072,1.347,.039,.022,5.388,0x88847e)
}

export function donnellyCentre(b,labels) {
  const main=wall(b,111.45,254.6,133,254.65)
  front(b,main,8.75,25.9,4,false)
  front(b,main,30.3,55.9,6,true)
  const east=wall(b,133,254.65,133.2,197.55)
  laboratory(b,east,8.75,25.9,4,36)
  laboratory(b,east,30.3,55.9,6,36)
  const west=wall(b,111.65,196.15,111.45,254.6)
  laboratory(b,west,30.3,55.9,6,37)
  const lower=wall(b,132.6,250.9,132.75,197.57)
  curtain(lower,0,4.376,.041,lower.w,8.71,32,3,{frame:steel,low:true})
  const middle=wall(b,113.75,246.55,131.45,246.6)
  panel(middle,0,28.093,.059,middle.w,4.373,dark)
  for(let i=0;i<15;i++)panel(middle,0,26.074+i*.287,.073,middle.w,.041,steel)
  main.box(0,30.322,-3.823,21.596,.089,7.873,0x435358)
  laboratory(b,wall(b,133.2,197.55,120.55,197.5),30.3,55.9,6,8)
  main.box(0,55.913,.139,21.888,.162,.445,steel)
  for(let i=0;i<13;i++)main.box((i-6)*1.764,56.363,.035,.051,.939,.08,steel)
  main.box(0,56.815,.034,21.514,.069,.08,steel)
  atrium(b,labels)
  const bench=wall(b,...forecourt)
  bench.box(0,.241,0,bench.w-.328,.436,.456,0x918e88,5)
  bench.box(0,.487,0,bench.w-.266,.073,.514,0xb4afa6,5)
}
