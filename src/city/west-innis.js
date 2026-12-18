import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { arch, sash, limestone } from './masonry.js'
import { casement, fan, gable, stairRails } from './west-forms.js'
import { sides,wall,lip,light,paving,iron,trim } from './west-common.js'
import { innis,sussex } from './west-north-access.js'

const brick=0xba765b,red=0x9c4e3b,alum=0x9fa5a2,black=0x272c2b
const grey=0x74797a,green=0x31514a,lightGrey=0xcbc9bf
const heights=[2.69,6.525,10.159]

export function innisStyle(id,x,y,z,nx,nz) {
  if(id===3862){
    if(x> -196.979||z> -491.525)return 24
    if(x< -244.022)return y>11.8?14:24
    if(z< -536.3)return 24
    return 0
  }
  if(id===696){
    if(y>14.63)return 3
    if(x< -155.26&&z> -553.61&&z< -498.871)return 24
    return 0
  }
}

export function innisMain(b,labels){
  // Two Sussex. The first six metres of the corner return are glazed.
  // Offset the masonry field from its backing to shade the recessed doors.
  const {x,z,a,w,n,d,pad,h}=innis
  const f=frame(b,x,z,a)
  const piers=[[-10.182,.771],[-4.301,.582],[1.633,.7],[4.263,.628],[7.404,.717]]
  for(const [u,W] of piers)f.box(u,6.17,.427,W,12.343,.891,brick,3)
  for(const [u,W] of [[-7.249,5.379],[-1.334,5.298],[2.941,2.121],[5.772,2.629]]){
    if(u> -4)f.box(u,8.492,.256,W,7.686,.624,brick,3)
    for(const y of [4.854,8.519,12.118]){
      f.box(u,y,.661,W,.428,.429,brick,3)
      for(const dh of [-.211,-.102,.102])panel(f,u,y+dh,.884,W,.031,0x824837)
    }
    f.box(u,4.454,.444,W,.389,.871,brick,3)
  }
  for(const y of heights.slice(1))curtain(f,-7.255,y,.348,5.257,2.885,5,1,{frame:alum,depth:.163})
  curtain(f,-7.249,2.175,.052,5.237,4.186,4,2,{frame:grey})
  for(const [u,W,count] of [[-1.359,5.292,5],[2.932,1.981,2],[5.808,2.427,2]]){
    curtain(f,u,2.342,.022,W,3.776,count,2,{frame:alum,glass:0x293336})
    light(f,u,4.179,.462,.622)
  }
  glassEntry(f,-.565,h,.159,2.088,2,{frame:alum})
  labels.add(f,-.559,3.325,.296,1.684,.403,'2 Sussex Ave','stone')
  f.box(2.956,7.19,.568,1.974,1.247,.147,brick,3)
  labels.add(f,2.956,7.266,.658,1.852,.496,'Innis','stone')
  labels.add(f,2.956,6.786,.658,1.854,.458,'College','stone')
  // Lower the brick wall of the planters below the first sill.
  f.box(21.125,.447,.461,26.503,.851,1.079,0xa89c8b,5)
  lip(f,21.125,.872,-.024,26.56,.124,1.125,lightGrey)
  f.box(21.125,.962,.464,26.291,.148,.856,0x5a4a36)
  for(let j=0;j<8;j++){
    const u=9.671+j*3.219
    f.box(u,1.181,.537,3.21,.62+(j%3)*.114,.823,j%2?0x536638:0x525f32,9)
  }
  for(const y of heights)for(let j=0;j<4;j++){
    const u=11.224+j*6.596
    if(j===3&&y<4){
      curtain(f,u,2.084,.044,4.901,3.728,5,2,{frame:alum})
      continue
    }
    for(const s of sides)casement(b,f,u+s*1.372,y,.042,2.25,2.094,2,alum,grey)
  }
  for(const y of [4.827,8.483,12.123])lip(f,21.139,y,.014,26.596,.173,.139,brick,3)
  lip(f,11.987,12.378,-.034,45.24,.161,.996,alum)
  // Roof plant, exhaust stack, steel ventilation screen and sloped lantern.
  f.box(-6.18,13.582,-3.436,4.888,2.527,4.489,alum,16)
  f.box(-6.18,14.886,-3.436,5.384,.188,5.035,grey)
  f.post(-6.21,14.94,-2.621,.245,.417,iron)
  f.post(-6.21,15.341,-2.621,.526,.124,grey)
  f.box(12.625,12.978,-5.93,26.595,1.413,5.856,alum,16)
  lip(f,12.617,13.77,-3.333,26.967,.185,.589,grey)
  const north=frame(b,-202.494,-536.677,Math.PI+.0044)
  for(const y of heights)casement(b,north,.431,y,.061,2.263,2.103,2,alum,grey)
  lip(north,0,12.371,-.05,11.573,.128,.23,grey)
  paving(f,-5.311,2.539,11.985,5.32,0xbfb6ac)
  paving(f,.431,4.733,4.556,3.16,0xb9ac9c)
  stairRails(f,h,n,pad,d,w)
}

export function sussexFront(b,labels){
  const {f}=wall(b,-231.9,-491.335,-196.75,-491.5)
  for(const [u,W] of [[1.451,2.896],[20.637,3.573],[32.923,3.484]]){
    curtain(f,u,5.591,.053,W,10.975,3,3,{frame:alum,bar:.092,slab:.365})
    if(u<30){
      glassEntry(f,u,.062,.176,2.248,2,{frame:alum,hood:.901})
      paving(f,u,1.489,W,3.093)
    }
  }
  for(const u of [10.776,26.61]){
    const W=u>20?7.803:15.682
    const front=f.local(u,0,.041)
    front.box(0,11.893,-.197,W,.985,.589,brick,3)
    const count=u>20?1:2
    for(let j=0;j<=count;j++)front.box(W*(j/count-.5),6.207,.238,.583,12.409,.715,brick,3)
    for(let j=0;j<count;j++){
      const x=W*((j+.5)/count-.5)
      curtain(front,x,2.135,.024,W/count-.534,4.18,6,2,{frame:grey})
      for(const y of heights.slice(1)){
        if(u>20)curtain(front,x,y,.089,W/count-.513,2.842,6,1,{frame:alum})
        else front.box(x,y,.149,W/count-.499,3.633,.27,brick,3)
      }
      for(const y of [4.546,8.456,12.117]){
        front.box(x,y,.319,W/count,.432,.547,brick,3)
        panel(front,x,y-.117,.598,W/count,.032,0x824837)
      }
    }
    const edge=u>20?-1:1
    front.tri([edge*(W*.5-4.13),12.384,.554],[edge*(W*.5-4.13),15.351,.554],[edge*W*.5,12.384,.554],brick,3)
    front.box(-2.065*edge,13.864,-4.147,W-4.13,2.978,9.402,brick,3)
    front.quad([edge*(W*.5-4.13),15.389,.613],[edge*W*.5,12.384,.613],[edge*W*.5,12.384,-8.967],[edge*(W*.5-4.13),15.389,-8.967],alum,16)
    front.box(-2.065*edge,15.388,-4.147,W-3.976,.118,9.614,alum)
    lip(front,0,12.374,.017,W+.615,.173,.655,grey)
  }
  // Original house now incorporated into the Sussex elevation.
  const s=frame(b,sussex.x,sussex.z,sussex.a)
  s.box(.871,.687,.018,5.342,1.343,.282,0x9f8d79,2)
  gable(s,1.722,11.425,.484,5.462,3.687,11.118,red,green)
  s.box(1.723,11.319,.094,5.381,.292,.721,green)
  const upper={frame:green,trim:green,horizontal:2}
  sash(s,1.741,12.44,.506,1.653,1.453,upper)
  for(const y of [6.684,9.725]){
    s.box(1.85,y,.485,2.826,3.054,1.133,green,10)
    sash(s,1.85,y,1.036,2.434,2.015,{...upper,vertical:3})
    sash(s,-.571,y,.064,1.161,1.867,upper)
  }
  const t=s.local(0,0,.054)
  t.box(.025,2.259,.085,1.724,2.821,.148,0x462d20,10)
  casement(b,t,.015,2.845,.184,1.314,1.347,3,green)
  t.box(.465,1.946,.285,.054,.401,.091,limestone)
  fan(t,0,3.622,.193,.832,.935,.257,red,3)
  const {h,n,d,pad,w}=sussex
  stairRails(s,h,n,pad,d,w,black)
  for(const u of [1.977,2.94]){
    casement(b,s,u,2.535,.213,.826,2.157,1,green,limestone,.566)
    fan(s,u,3.612,.194,.416,.45,.092,red,3,9,green)
  }
  labels.add(s,-1.49,2.337,.182,.631,.711,'Innis')
  const west=frame(b,-241.25,-490.92,.006)
  for(const y of heights)for(const u of [-2.42,.089,2.5])casement(b,west,u,y,.089,1.113,2.311,1,black)
  const side=frame(b,-245.197,-498.827,-Math.PI*.5+.00641)
  for(const y of heights)for(const u of [-5.379,-1.549,2.139,5.486])casement(b,side,u,y,.052,1.043,2.358,1,black)
  lip(side,0,12.41,-.04,15.826,.193,.316,black)
}

// The west elevation is symmetrical around the surveyed three-metre-deep
// vestibule. A four-facet bay already exists in the municipal mesh.
export function innisResidence(b,labels){
  const f=frame(b,-158.2,-526.15,-Math.PI*.5-.00363)
  const bone=0xc8bba6, zinc=0x868a8d,wood=0x5b382f
  const door=f.local(0,0,-2.893)
  curtain(door,0,1.535,.042,3.523,2.978,4,1,{frame:wood,glass:0x292e30})
  glassEntry(door,0,.084,.177,2.167,2,{frame:wood,mat:bone})
  door.box(0,2.649,.264,3.461,.322,.122,wood,10)
  labels.add(door,0,2.658,.338,2.456,.281,'Innis Residence','stone')
  f.box(0,3.033,-.986,3.631,.127,3.94,0x5d5550)
  for(const s of sides)light(f,s*.844,2.955,-1.489,.206)
  paving(f,0,2.475,4.231,10.951,0xbdb1a4)
  // The bay begins at the third storey. Use a recessed dark fanlight
  // and a lintel below it, flush to the most projecting surveyed vertex.
  panel(f,0,4.417,.849,3.666,2.691,brick,3)
  fan(f,0,3.074,.896,1.818,1.739,.504,bone,5,23,zinc)
  f.box(0,3.268,.976,3.596,.374,.156,zinc,5)
  f.box(0,3.008,.511,3.586,.164,1.132,bone,5)
  for(const s of sides){
    f.box(s*2.064,1.538,.509,.505,3.073,1.149,bone,5)
    f.box(s*2.064,.932,.554,.544,1.861,1.166,bone,2)
    for(const h of [.46,.918,1.374,1.844])panel(f,s*2.064,h,1.144,.537,.026,0x80725f)
    f.box(s*1.285,5.11,.966,.121,1.394,.134,zinc)
    f.box(s*.182,5.345,.926,.095,.983,.199,zinc)
  }
  const path=[[-1.831,.041],[-1.049,.613],[.002,.877],[.994,.68],[1.82,.047]]
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i],width=Math.hypot(X-x,Z-z)
    const g=f.local((x+X)*.5,0,(z+Z)*.5,Math.atan2(z-Z,X-x))
    for(const y of [6.928,9.636]){
      panel(g,0,y+.36,.081,width,2.546,i%3?0x435058:0x797976,14)
      g.box(-width*.5,y+.324,.094,.063,2.786,.192,black)
      g.box(0,y-.352,.121,width+.065,.066,.063,black)
    }
    for(const y of [5.768,8.567,11.468]){
      g.box(0,y,.062,width+.041,.51,.451,alum,15)
      g.box(0,y+.206,.269,width+.089,.085,.072,zinc)
      g.box(0,y-.21,.274,width+.089,.072,.101,lightGrey)
    }
    for(const y of [11.989,12.539])g.box(0,y,.152,width+.074,.104,.107,zinc)
    g.box(-width*.5,12.133,.15,.078,.871,.121,zinc)
    if(i===path.length-1)g.box(width*.5,12.133,.15,.078,.871,.121,zinc)
  }
  for(const s of sides){
    for(const [u,w] of [[3.937,3.261],[8.92,6.384],[19.802,14.59]]){
      f.box(s*u,.905,.036,w,1.818,.182,bone,2)
      lip(f,s*u,1.807,.016,w,.113,.199,bone)
    }
    for(const [u,w,count] of [[4.118,2.452,4],[7.29,2.667,4],[10.56,2.482,3],[16.746,2.268,3],[19.966,2.875,4],[23.146,2.53,3],[25.832,2.008,3]]) {
      casement(b,f,u*s,1.613,.179,w,2.734,count,grey,0,.776)
      b.level=2
      for(let j=0;j<=14;j++)panel(f,u*s,.52+j*.127,.259,w-.107,.041,alum)
      b.level=0
    }
    for(const y of [4.329,7.144,9.922]){
      casement(b,f,s*3.329,y,.063,1.308,1.517,2,trim)
      casement(b,f,s*12.204,y,.004,1.487,1.521,2,trim)
      casement(b,f,s*17.632,y,.054,1.376,1.579,2,trim)
      casement(b,f,s*24.918,y,.061,1.478,1.524,2,trim)
    }
    // Burgundy oriels alternate with red-brick piers and narrow slate
    // dormers. The overhangs and chamfers follow the 3.10 m survey line.
    for(const [u,w] of [[7.991,4.508],[18.929,4.743]]){
      const o=f.local(u*s,0,.936)
      o.box(0,7.806,-.044,w,9.391,.138,0x92493f,7)
      for(const y of [4.325,7.139,9.939]){
        casement(b,o,0,y,.059,w-.394,1.584,4,trim)
        lip(o,0,y-.842,.042,w,.143,.214,0x754139)
      }
      o.box(0,3.11,-.394,w,.113,1.068,0x734039)
      if(u>15){
        o.box(0,13.442,-.236,w,2.273,.52,red,7)
        lip(o,0,14.586,-.244,w+.123,.121,.426,grey)
      }
    }
    lip(f,13.439*s,12.523,-.018,23.148,.114,.175,zinc)
    lip(f,s*4.086,9.045,.044,4.481,.085,.207,zinc)
    // Silver stepped upper wings flank the inset central court.
    const g=f.local(15.92*s,0,-6.883)
    gable(g,0,19.653,.083,8.239,2.916,8.981,lightGrey,zinc,16,grey)
    g.tri([-3.098,20.032,.128],[3.098,20.032,.128],[0,22.202,.128],0x334045,14)
    for(let i=-2;i<=2;i++){
      const H=2.064-.782*Math.abs(i)
      g.box(i,20.048+H*.5,.143,.061,H,.068,grey)
    }
    g.box(0,20.668,.165,4.637,.086,.062,grey)
    for(const y of [14.018,16.711]){
      const q=f.local(s*28.556,0,-4.767)
      q.box(0,y,-.031,4.303,2.647,.251,0x92493f,7)
      casement(b,q,0,y+.049,.104,3.882,1.866,4,trim)
      lip(q,0,y-.925,.036,4.457,.141,.302,0x81403f)
    }
  }
  labels.add(f,-2.078,2.313,1.12,.407,.196,'111','stone')
}
