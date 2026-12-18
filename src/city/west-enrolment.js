import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { gable, casement } from './west-forms.js'
import { wall, light, sides, lip, paving } from './west-common.js'
import { enrolment } from './west-north-access.js'

const brick=0xb35d49, dark=0x683c36, grey=0x716966, trim=0x566361
const glass=0x495863, pale=0xcfcac1, slate=0x414752, copper=0x718d82
const stone=0xa8a196, iron=0x3a3d3a

// The URO doorway faces east. Three steps have the rounded, yellow-edged
// cheeks seen on the registrar's contact page, with a straight walk zone.
function registrarDoor(b,f,labels){
  const {h,n,pad,w,d,rise}=enrolment
  for(let j=0;j<n;j++){
    const H=h-j*rise,D=pad+(j+1)*d
    for(const sign of sides){
      const p=(a,y)=>[sign*(w*.5+(.523+j*.188)*Math.sin(a)),y,D-(.828+j*.199)*(1-Math.cos(a))]
      for(let i=0;i<5;i++){
        const a=i*Math.PI/10,k=(i+1)*Math.PI/10
        f.tri([sign*w*.5,H,.023],p(a,H),p(k,H),stone,5)
        f.quad(p(a,H),p(a,.018),p(k,.018),p(k,H),grey,5)
        f.quad(p(a,H+.014),p(a,H-.037),p(k,H-.037),p(k,H+.014),0xe4c54f)
      }
      const t=p(Math.PI/2,H)
      f.tri([sign*w*.5,H,.023],t,[t[0],H,.023],stone,5)
      f.quad(t,[t[0],.023,t[2]],[t[0],.023,.023],[t[0],H,.023],grey,5)
    }
    f.box(0,H+.013,D+.044,w+.114,.033,.077,0xfed961)
  }
  f.box(0,1.966,.088,4.283,3.195,.231,dark)
  curtain(f,0,h+1.424,.228,4.047,2.789,4,1,{bar:.077,frame:trim,glass})
  glassEntry(f,0,h,.291,2.12,2,{frame:trim,h:2.421,glass})
  for(const s of sides){
    const u=s*2.822
    f.box(u,1.773,.262,1.528,3.589,.828,brick,3)
    for(const y of [.514,.77,1.193])panel(f,u,y,.686,1.464,.108,0xca8b6c,7)
    light(f,s*.833,3.388,.792,.382)
  }
  f.box(0,3.745,.419,7.226,.662,.942,brick,3)
  f.box(0,3.671,.926,5.655,.358,.14,0xa5624d,3)
  f.box(0,3.478,.918,5.672,.079,.179,dark)
  labels.add(f,2.654,1.747,.696,1.072,.31,'172','stone')
  labels.add(f,-2.736,2.107,.707,1.255,.358,'Enrolment Services')
  paving(f,0,3.156,6.926,6.433,0xb2aa9e)
}

function pane(f,x,y,w,n){
  curtain(f,x,y,.093,w,2.045,n,1,{frame:trim,glass,bar:.077,low:true})
  for(const s of sides)f.box(x+s*w*.5,y,.139,.078,2.197,.263,0x775044)
  lip(f,x,y-1.074,.061,w+.123,.122,.186,metal)
}

const metal=0x828482
function trimCourse(f,w){
  for(const y of [.681,1.011,3.809,7.278,10.893])panel(f,w*.5,y,.034,w,.13,0x8c4b3d,3)
  lip(f,w*.5,11.169,.044,w+.223,.214,.258,copper,8)
}

function roof(f,w,setback){
  const Y=11.211,H=18.412
  f.quad([0,Y,.322],[w,Y,.322],[w-setback,H,-setback],[setback,H,-setback],slate,4)
  lip(f,w*.5,H,-setback-.074,w-2*setback+.173,.201,.209,pale)
}

function attic(f,x,w){
  const y=12.949
  f.box(x,y,-1.271,w,2.892,2.028,copper,8)
  curtain(f,x,y,-.232,w-.161,2.664,2,1,{frame:trim,glass:0x64727d})
  f.box(x,y+1.493,-1.294,w+.247,.132,2.386,copper,8)
  for(const s of sides)f.box(x+s*w*.5,y,-.202,.133,2.891,.226,pale)
}

export function registrar(b,labels){
  const {x,z,a}=enrolment
  const f=frame(b,x,z,a)
  registrarDoor(b,f,labels)
  for(const y of [5.877,9.368]){
    for(const u of [-1.858,1.844])pane(f,u,y,2.785,3)
    f.box(0,y,.081,.751,2.788,.203,brick,3)
  }
  for(const y of [7.243,10.949])lip(f,0,y,.032,7.213,.143,.265,brick,3)
  for(const [X,Z,U,V] of [[-194.9,-791.55,-194.9,-794.65],[-194.95,-801.85,-194.95,-805.45]]){
    const {f,w}=wall(b,X,Z,U,V)
    for(const y of [2.369,5.877,9.368])pane(f,w*.5,y,w-.833,2)
    trimCourse(f,w)
  }
  const corner=wall(b,-194.1,-787.65,-194.1,-791.55)
  const south=wall(b,-217.15,-787.65,-194.1,-787.65)
  const north=wall(b,-194.95,-805.45,-217.1,-805.5)
  const west=wall(b,-217.1,-805.5,-217.15,-787.65)
  for(const {f,w} of [corner,south,west,north]){
    trimCourse(f,w)
    for(const y of [2.354,5.877,9.368]){
      if(f===corner.f)pane(f,w*.5,y,3.402,3)
      else{
        const n=f===west.f?4:5
        for(let i=0;i<n;i++){
          const u=(i+.5)*w/n
          if(f===west.f&&i===2&&y<4)glassEntry(f,u,.062,.069,2.074)
          else casement(b,f,u,y,.103,w/n*.589,2.086,3,trim,grey)
        }
      }
    }
  }
  const g=corner.f
  g.box(1.965,12.743,-1.501,3.87,2.963,3.194,copper,8)
  curtain(g,1.965,12.719,.142,3.531,2.386,3,1,{frame:trim,glass})
  const rounded=g.local(.056,0,-1.79,-Math.PI/2)
  curtain(rounded,0,12.719,0,3.383,2.397,3,1,{frame:trim,glass})
  g.post(1.954,14.126,-1.532,2.731,4.755,slate,.096,8,4)
  g.post(1.954,18.733,-1.532,.079,.528,copper,.02,7)
  // Follow the stepped front rather than closing the roof with one flat gable.
  roof(south.f,south.w,2.551)
  roof(north.f,north.w,2.546)
  roof(west.f,west.w,2.573)
  const front=wall(b,-194.1,-787.65,-194.95,-805.45)
  roof(front.f,front.w,2.591)
  for(const {f,w} of [north,south,west]){
    for(const d of [.291,.63])attic(f,w*d,2.764)
  }
  gable(f,0,11.207,.521,7.226,5.851,5.172,slate,pale,4,slate)
  attic(f.local(0,0,1.04),0,3.476)
  for(const s of sides)f.line([s*3.652,11.101,.702],[0,17.075,.702],.076,copper,.076,5,8)
}
