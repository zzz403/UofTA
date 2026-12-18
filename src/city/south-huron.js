import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { huron } from './south-access.js'
import { wall, apron, light, iron, zinc } from './south-trim.js'

const spandrel=0xb9b29f, top=0xd5ceb9, bronze=0x423d35, ceramic=0x7e796c
const glazing=[0x38464a,0x43565b,0x34414b,0x283b40,0x555e60,0x4c5c61,0x293538]

// The survey has alternating 1.8 and 2 m horizontal breaks, from
// 3.60 to 34 m. Its 2 m end piers turn the corner at both ends.
function ribbons(b,f,n) {
  const w=f.w-4.186,p=w/n
  for(const s of [-1,1]){
    const x=s*(f.w*.5-.949)
    f.box(x,20.266,.064,1.888,33.23,.234,spandrel,5)
    f.box(x-s*.91,20.279,.093,.189,33.258,.38,top,5)
  }
  f.box(0,35.443,.084,w+.277,2.973,.273,spandrel,5)
  f.box(0,36.87,.116,f.w+.262,.187,.434,zinc)
  for(let k=0;k<8;k++){
    const y=4.52+k*3.8
    panel(f,0,y,.084,w+.21,1.923,bronze)
    for(let j=0;j<n;j++){
      const u=p*(j+.5-n*.5)
      panel(f,u,y,.142,p-.054,1.789,glazing[(j*7+k*3+j*k+j)%7],14)
      b.level=1
      if((j*53+19*k)%11<3)panel(f,u,y+.666,.165,p-.082,.396,0x999789,5)
      panel(f,u,y-.486,.197,p,.047,zinc)
      panel(f,u-p*.5,y,.191,.047,1.881,top,5)
      b.level=0
    }
    f.box(0,y-.973,.118,w+.331,.151,.403,top,5)
    f.box(0,y+1.883,.056,w+.178,1.887,.269,spandrel,5)
    panel(f,0,y+2.728,.219,w+.139,.047,ceramic,5)
  }
  const g=Math.floor(n/3)
  for(let j=1;j<g;j++)f.box((j/g-.5)*w,18.818,.199,.133,30.685,.226,top,5)
}

function gallery(b,f,n,bottom=0){
  const w=f.w/n
  for(let j=0;j<n;j++){
    const u=(j+.5-n*.5)*w
    light(b,f,u,bottom+1.866,.117,w*.792,2.06,2,1,iron)
    f.box(u,bottom+.752,.147,w*.876,.177,.401,spandrel,5)
    panel(f,u,bottom+2.494,.189,w*.782,.046,iron)
  }
  f.box(0,bottom+3.597,.129,f.w+.087,.439,.373,spandrel,5)
}
function lowerWing(b) {
  for(const [x,z,X,Z,n] of [
    [-330.85,156.95,-331.15,191.9,12],
    [-293.35,157.2,-330.85,156.95,13],
    [-293.6,192.2,-293.35,157.2,12],
  ]){
    const f=wall(b,x,z,X,Z)
    gallery(b,f,n)
    f.box(0,3.994,.091,f.w+.183,.131,.316,zinc)
  }
}

function lobby(b,labels){
  const f=frame(b,huron.x,huron.z,huron.a)
  apron(f,0,0,5.646,7.254,0xb4aba1)
  curtain(f,0,1.618,.072,6.197,3.196,6,1,{frame:bronze,glass:0x30414b})
  glassEntry(f,0,.081,.227,2.063,2,{h:2.371,frame:bronze,mat:0xbbbbac})
  f.box(0,2.782,.173,2.629,.548,.286,iron)
  labels.add(f,0,2.781,.329,2.515,.516,'215 Huron')
  for(const d of [-1,1]){
    f.box(d*3.19,1.666,.173,.296,3.322,.428,top,5)
    f.box(d*1.067,1.226,.241,.143,2.476,.241,spandrel,5)
    f.box(d*2.416,3.039,.985,.461,.066,.336,0xffefd6,6)
  }
  f.box(0,3.183,.773,6.858,.217,1.828,spandrel,5)
  f.box(0,3.245,1.693,6.919,.396,.193,bronze)
  f.box(0,3.468,.857,6.994,.071,1.933,zinc)
  const sign=f.local(-3.101,0,.462)
  sign.box(0,1.486,0,.534,1.209,.117,iron)
  for(let i=0;i<6;i++)panel(sign,0,1.871-i*.148,.071,.427,.068,0xc9c1a8)
  for(let i of [-3,-2,-1,1,2,3]){
    const u=Math.sign(i)*1.953+i*3.047
    light(b,f,u,1.771,.154,2.593,2.364,2,2,bronze)
  }
  // Leave a gap at the middle of the plinth for the glazed entrance.
  for(let k of [-1,1])f.box(k*8.319,.321,.124,9.758,.633,.303,ceramic,5)
}
function loading(f) {
  f.box(0,2.5,.122,f.w,4.984,.278,spandrel,5)
  f.box(0,4.952,.164,f.w+.195,.176,.432,zinc)
  f.box(0,1.983,.301,3.922,3.993,.161,iron)
  for(let j=0;j<18;j++)panel(f,0,.163+j*.212,.404,3.673,.199,0x7e8585,15)
  for(let d of [-1,1])f.box(d*1.077,2.577,.439,1.699,.337,.089,0x33454e,14)
}
function serviceApron(b){
  const f=frame(b,-312.42,221.137,-.008)
  f.box(3.981,.014,5.809,31.55,.092,19.967,0x807f79,5)
  f.box(-17.433,.017,9.986,17.983,.097,10.774,0xa29d94,5)
  for(let i=0;i<5;i++){
    f.box(-10.418+i*2.858,.066,-.656,.093,.016,4.156,0xd3c7aa)
  }
}

export function huronTower(b,labels){
  lowerWing(b)
  const s=wall(b,-331.3,216.95,-293.8,217.2)
  const n=wall(b,-293.6,192.2,-331.15,191.9)
  const w=wall(b,-331.15,191.9,-331.3,216.95)
  const e=wall(b,-293.8,217.2,-293.6,192.2)
  ribbons(b,s,21)
  ribbons(b,n,21)
  ribbons(b,w,12)
  ribbons(b,e,12)
  gallery(b,wall(b,-324.25,217,-293.8,217.2),10)
  gallery(b,e,9)
  lobby(b,labels)
  loading(wall(b,-331.41,225.02,-324.31,225.07))
  for(const [x,z,X,Z] of [[-331.3,216.95,-331.41,225.02],[-324.31,225.07,-324.25,217]]){
    const f=wall(b,x,z,X,Z)
    f.box(0,4.952,.107,f.w+.426,.159,.453,zinc)
    for(let k=-1;k<=1;k++)light(b,f,k*2.29,3.396,.124,1.987,1.174,2,1,zinc)
  }
  const topFloor=frame(b,-312.53,204.277,-.007)
  topFloor.box(0,38.225,0,23.024,2.788,9.192,ceramic,5)
  topFloor.box(0,39.606,0,23.378,.157,9.463,zinc)
  for(let i of [-1,1]){
    const f=topFloor.local(0,0,i*4.669,i<0?Math.PI:0)
    for(let j=0;j<9;j++)panel(f,1.326,37.364+j*.227,.074,12.872,.107,iron)
  }
  serviceApron(b)
}
