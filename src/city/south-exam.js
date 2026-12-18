import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { exams } from './south-access.js'
import { wall, light, iron, apron } from './south-trim.js'

const brick=0xb29368, limestone=0xcdbb9e
const metal=0x353739, wood=0x634332, ochre=0x987347

function framed(b,f,u,y,w,h,n=1,m=2) {
  light(b,f,u,y,.059,w,h,n,m,metal)
  f.box(u,y-h*.5-.044,.117,w+.16,.092,.234,limestone,5)
  f.box(u,y+h*.5+.031,.094,w+.106,.064,.169,metal)
  for(const s of [-1,1])panel(f,u+s*(w*.5+.016),y,.137,.064,h+.042,metal)
}

function spandrel(b,f,u,y,w) {
  const h=.998
  panel(f,u,y,.101,w,h,ochre,7)
  b.level=1
  panel(f,u,y,.123,w-.204,h-.166,0xb3966e,7)
  panel(f,u,y,.157,.247,.381,limestone,5)
  b.level=0
}

function stack(b,f,u,w,baseDoor=false) {
  framed(b,f,u,4.613,w,2.576,1,3)
  framed(b,f,u,8.247,w,2.163)
  framed(b,f,u,11.589,w,2.085)
  for(const y of [6.563,9.951,13.207])spandrel(b,f,u,y,w)
  if(!baseDoor)framed(b,f,u,.961,w,1.558,1,1)
}

function mouldings(f) {
  f.box(0,.081,.052,f.w,.221,.158,0x7b6f5e,5)
  for(const y of [2.029,3.121]) f.box(0,y,.062,f.w+.046,.443,.136,limestone,5)
  f.box(0,14.061,.031,f.w+.307,.19,.247,limestone,5)
  f.box(0,14.179,.074,f.w+.352,.057,.282,metal)
}

function historicDoor(f,u,labels) {
  f.box(u,1.541,.159,2.622,3.184,.198,wood,10)
  for(const sign of [-1,1]){
    const x=u+.502*sign
    f.box(x,1.224,.299,.966,2.356,.162,wood,10)
    panel(f,x,1.674,.388,.739,1.031,0x2d3739,14)
    panel(f,x,.628,.391,.704,.736,0x4f362c,10)
    f.box(x,1.674,.431,.047,1.102,.086,wood)
    f.box(x+sign*.432,1.336,.471,.062,.538,.107,0xa49275)
    f.box(u+sign*1.177,1.553,.213,.284,3.151,.379,0x9d8468,5)
    f.box(u+sign*1.295,2.912,.218,.374,.339,.466,limestone,5)
  }
  panel(f,u,2.598,.303,1.963,.364,0x303633,14)
  f.box(u,2.943,.29,2.564,.274,.505,limestone,5)
  f.box(u,3.192,.431,3.014,.159,.857,0x4f6f67,8)
  labels.add(f,u,2.944,.553,1.912,.26,'255 McCaul St','stone')
}

function contemporaryDoor(f,labels) {
  // The converted warehouse loading bay is north of the original
  // 255 McCaul doorway. Both are visible from the same short approach.
  const u=0
  f.box(u,2.353,.149,5.418,4.612,.309,metal)
  curtain(f,u,2.411,.322,5.105,4.091,4,1,{frame:metal,glass:0x273239})
  glassEntry(f,u,.084,.535,3.934,4,{frame:iron,mat:0x989791,h:2.773})
  f.box(u,4.71,.117,5.668,.479,.353,limestone,5)
  f.box(u,3.043,1.036,5.162,.153,1.862,metal)
  f.box(u,3.163,1.933,5.358,.115,.169,iron)
  for(const s of [-1,1]){
    f.box(s*2.529,1.553,1.069,.158,2.913,1.657,metal)
    f.box(s*2.627,1.177,.944,.217,2.179,1.615,0x737373,5)
  }
  for(const k of [-1,0,1])f.box(k*1.514,2.943,1.187,.281,.061,.231,0xf4dcb0,6)
  f.box(6.034,2.476,.193,1.318,.621,.221,0x223e57)
  labels.add(f,6.034,2.476,.309,1.281,.568,'Exam Centre')
  apron(f,0,0,5.912,3.233)
}

export function examCentre(b,labels){
  const m=frame(b,exams.x,exams.z,exams.a)
  // The survey preserves the uneven pitch and the thin brick pilasters.
  // The local surface sits just in front of the outer course of brick.
  const front=wall(b,57.925,372.068,58.127,437.762)
  panel(front,0,7.005,.017,front.w,14.114,brick,7)
  mouldings(front)
  const middle=(372.068+437.762)*.5
  for(const [a,c] of [[396.15,397.1],[397.4,398.4],[398.85,399.85],[400.15,401.5],
    [403.75,405.15],[405.7,407.05],[407.6,409.05],[410.55,411.95],
    [412.5,413.85],[414.4,415.85],[417.35,418.75],[419.3,420.65],
    [421.2,422.65],[424.15,425.55],[426.1,427.45],[428,429.45],
    [430.95,431.9],[432.25,433.2],[433.65,434.65],[434.95,436.3]]){
    const u=(a+c)*.5-middle
    stack(b,front,u,c-a,a>=397.4&&c<=399.85)
    front.box(u-(c-a)*.5-.174,8.653,.073,.296,10.869,.212,brick,7)
  }
  const northBays=[376.2,383.011,389.775]
  for(const z of northBays){
    const u=z-middle
    for(const y of [8.228,11.634])framed(b,front,u,y,5.214,2.118,6,1)
    for(const s of [-1,1])front.box(u+3.191*s,8.617,.064,.217,10.913,.241,brick,7)
    if(z===389.775)continue
    for(let i=-1;i<=1;i++)framed(b,front,u+1.952*i,3.438,1.44,4.967,1,4)
  }
  for(const y of [4.468,8.223,11.645])framed(b,front,394.24-middle,y,1.114,2.152,1,2)
  front.box(396.885-middle,15.673,-.084,3.473,3.581,.279,brick,7)
  front.box(396.885-middle,17.461,.026,3.622,.136,.347,limestone,5)
  contemporaryDoor(m,labels)
  historicDoor(front,398.625-middle,labels)
  const end=wall(b,58.35,437.81,92.85,437.648)
  panel(end,0,7.008,.051,end.w,14.093,brick,7)
  mouldings(end)
  for(let i=0;i<5;i++){
    const x=(i-2)*6.724
    for(let j=-1;j<=1;j++)stack(b,end,x+j*1.849,1.303)
    end.box(x-3.041,8.645,.099,.358,10.914,.261,brick,7)
  }
}

