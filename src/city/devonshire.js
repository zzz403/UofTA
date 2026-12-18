// Devonshire House, 1–3 Devonshire Place. The three residential wings
// survive above the newer garden cloister and the Graham library vestibule.
import {frame,TAU} from './geometry.js'
import {panel} from './curtain.js'
import {arch} from './masonry.js'
import {band,flue,light,linedDoor,throat} from './college-craft.js'
import {grahamEast,gardenFrames,devonPool} from './central-access.js'

const brick=0x884c3d,belt=0xa15c49,base=0x9d897a,cap=0xb6a393,shadow=0x522f24
const lintel=0x855648,wood=0xad7441,glass=0x383b3e,steel=0x41352b,stone=0xbfac91
const pi=Math.PI,tilt=-.0111,side=[-1,1]
const sash={ink:0x422921,trim:0xa27353,stone:0x926654,t:.067,cols:1,rows:2,glass,cap:0,nose:.141}

// The original three gables are stepped back from the flat-roof corridor.
// The outer two bays are broad bedroom windows, the centre is a tall stair.
function bay(f,u,centre,back=false){
 const w=centre?6.22:8.75,h=centre?11.971:12.029
 const z=centre&&back?1.491:.856
 const a=centre?2.43:3.56
 const R=centre?1.86:2.169
 const top=h+R
 f.box(u,(h+4.33)*.5,z*.5-.177,w,h-4.33,z+.354,brick,3)
 f.tri([u-a,h,z],[u+a,h,z],[u,top,z],belt,3)
 for(const s of side){
   const k=u+s*a
   f.box(k+s*(w*.5-a)*.5,h-.036,z-.17,w*.5-a,.112,.437,cap,5)
   f.quad([k,h,z],[k,h,z-4.11],[u,top,z-4.11],[u,top,z],0x656462,4)
   band(f,k,h,u,top,z+.102,.124,.251,lintel,3)
   f.box(k,h-.18,z+.059,.423,.447,.271,belt,3)
   f.box(u+s*(w*.5-.419),8.174,z+.021,.394,7.728,.212,brick,3)
 }
 f.box(u,h-.212,z+.069,w,.122,.181,lintel,3)
 f.box(u,h+.421,z+.073,.211,1.159,.144,cap,5)
 if(centre){
   for(const [y,height] of [[5.56,1.75],[8.698,3.709]]){
     f.box(u,y,z+.035,3.274,height+.346,.213,stone,5)
     for(const i of [-1,0,1])light(f,u+i, y,z+.158,.873,height,{...sash,rows:2,t:.076,stone:0})
     if(y>8)f.box(u,y-.39,z+.221,2.963,.18,.138,stone,5)
   }
   for(const s of side)band(f,u+s*1.566,6.633,u,7.083,z+.273,.109,.292,belt,3)
 }else{
   for(const y of [5.746,9.136])for(const x of [-2.329,-1.167,1.167,2.329])light(f,u+x,y,z+.023,.904,1.771,sash)
   f.box(u,7.494,z+.056,w,.179,.168,belt,3)
 }
}

function dormitories(f,back=false,short=0){
 const width=short?35.69:42.898
 const center=short?-short*3.604:0
 for(const [h,t,d,col] of [[7.417,.095,.169,belt],[10.478,.221,.217,lintel],[10.691,.109,.291,belt],[10.813,.139,.378,cap]]){
   f.box(0,h,.037,42.983,t,d,col,3)
 }
 for(const i of [-1,0,1])bay(f,i*17.139,i===0,back)
 for(const s of side){
   for(const y of [5.754,9.19])for(const u of [4.531,6.65,7.761,9.945,11.086]){
     light(f,s*u,y,.047,.888,1.683,sash)
   }
   f.box(s*8.007,8.192,.059,.164,4.498,.157,belt,3)
 }
 if(back){
   f.box(0,.329,.169,43.061,.602,.475,base,5)
   f.box(0,3.84,.143,42.994,.167,.327,belt,3)
   for(const s of side){
     f.box(s*17.139,2.331,.285,8.741,4.673,1.122,brick,3)
     for(const x of [4.535,6.66,7.775,9.945,11.088,14.79,15.971,18.31,19.481])light(f,s*x,2.296,x>12?.882:.15,.885,1.893,sash)
   }
   return
 }
 // Continuous copper coping, with a shallow strip of shadow below.
 for(const [y,v,h,d,c,t] of [[.274,3.104,.399,.455,base,5],[3.591,3.026,.218,.199,belt,3],[4.385,3.134,.111,.312,shadow,3],[4.545,3.133,.171,.394,cap,5]]){
   if(y<3){
     for(const i of side){
      if(short===i)f.box(i*4.021,y,v,5.112,h,d,c,t)
      else f.box(i*11.5,y,v,20.019,h,d,c,t)
     }
   }else f.box(center,y,v,width,h,d,c,t)
 }
 for(const i of side){
   for(const x of [2.367,5.911,9.575,13.16,16.71,20.33]){
     if(i===short&&x>6)continue
     f.box(i*x,2.249,3.17,1.397,4.402,.828,brick,3)
     f.box(i*x,4.3,3.572,1.424,.185,.119,belt,3)
     f.box(i*x,.302,3.36,1.424,.412,.527,base,5)
     for(const h of [2.174,2.82])f.box(i*x,h,3.615,.047,.128,.13,steel)
     f.box(i*x,2.51,3.693,.083,.957,.095,steel)
   }
   for(const x of [4.138,7.771,11.375,14.94,18.53]){
     if(i===short&&x>6)continue
     light(f,i*x,1.951,3.011,2.218,2.913,{cols:2,rows:1,trim:wood,stone:0,ink:shadow,t:.143,glass})
     f.box(i*x,.514,3.124,2.222,.088,.267,stone,5)
     f.box(i*x,2.174,3.14,.065,2.846,.111,wood,10)
     f.box(i*x,1.04,3.121,2.192,.087,.113,wood,10)
   }
 }
}
function galleryDoor(f,labels,text){
 f.box(0,.083,3.45,3.339,.181,1.02,stone,5)
 const y=2.42,v=3.194
 throat(f,0,y,v,1.46,.674,0x2a2621)
 arch(f,0,y,v+.17,1.472,.649,.227,.248,lintel,17,3,.205)
 arch(f,0,y,v+.054,1.381,.562,.083,.092,wood,17,10,.168)
 for(const s of side)f.box(s*1.416,1.292,v,.151,2.487,.177,wood,10)
 linedDoor(f,0,.145,v+.011,2.701,2.252,wood,0xf0c885,3)
 f.box(0,y+.013,v+.054,2.874,.124,.153,wood,10)
 for(const s of side)f.box(.462*s,2.714,v+.046,.115,.574,.144,wood,10)
 labels.add(f,0,3.846,3.339,3.018,.327,text,'stone')
}
function cloister(b,labels,x,z,a,short,text){
 const f=frame(b,x,z,a)
 dormitories(f,false,short)
 galleryDoor(f,labels,text)
}
export function grahamLibrary(b,labels){
 cloister(b,labels,4.193,-381.007,-pi/2+tilt,0,'JOHN W. GRAHAM LIBRARY')
 const g=frame(b,16.486,-380.847,pi/2+tilt)
 dormitories(g,true)
 g.box(0,2.246,.696,5.925,4.481,1.596,brick,3)
 const f=frame(b,grahamEast.x,grahamEast.z,grahamEast.a)
 linedDoor(f,0,grahamEast.h,.039,1.963,2.116,0x79513a,wood)
 f.box(0,grahamEast.h+2.277,.03,2.453,.207,.351,stone,5)
 labels.add(f,0,grahamEast.h+2.687,.075,2.604,.32,'DEVONSHIRE HOUSE','stone')
 for(const s of side)flue(g,s*10.091,11.767,-4.853,.893,3.18,1.486,brick,cap)
}
function houses(b,labels,x,z,north){
 const sign=north?1:-1,a=north?tilt:pi+tilt
 cloister(b,labels,x,z,a,sign,'MUNK SCHOOL')
 const f=frame(b,x+.138*sign,z-12.298*sign,a+pi)
 dormitories(f,true)
 f.box(0,2.317,.643,6.221,4.629,1.696,brick,3)
 for(const u of [-1.13,0,1.13])light(f,u,2.269,1.517,.852,1.935,sash)
 flue(f,-sign*2.116,11.841,-5.463,.924,3.262,1.335,brick,cap)
 // Modern service core on Devonshire Place.
 const g=frame(b,north?-37.764:-38.49,north?-415.744:-347.057,-pi/2+tilt)
 for(const s of side){
   g.box(s*4.961,4.77,-.102,.421,9.442,.478,brick,3)
   for(const h of [2.22,5.42,8.569]){
     light(g,s*3.768,h,.19,1.332,2.027,{...sash,rows:3,cols:2,trim:stone})
     light(g,s*1.807,h,.19,1.338,2.027,{...sash,rows:3,cols:2,trim:stone})
   }
 }
 g.box(0,9.835,-.142,10.438,.249,.655,cap,5)
 linedDoor(g,0,.08,.136,1.851,2.328,0x55372d,wood)
}
export function devonNorth(b,labels){houses(b,labels,-8.705,-409.277,true)}
export function devonSouth(b,labels){houses(b,labels,-9.427,-352.962,false)}

function jet(f,u){
 f.post(u,.157,0,.174,.032,steel,.134)
 f.post(u,.162,0,.064,.51,0xd9eeeb,.043,8,20)
 for(let i=0;i<7;i++){
   const g=f.local(u,0,0,i*TAU/7)
   const h=.717+.058*Math.sin(i*2.182+u)
   g.line([0,.603,0],[.083,h,.091],.045,0xc2e1de,.019,5,20)
   g.line([.083,h,.091],[.142,.546,.182],.022,0x9bb8bd,.016,5,20)
   g.line([.142,.547,.182],[.187,.174,.258],.016,0xcadcd7,.009,5,20)
 }
 for(const r of [.385,.508,.84]){
   const p=(i,s)=>[u+s*Math.sin(TAU*i/24),.173,s*Math.cos(TAU*i/24)]
   for(let i=0;i<24;i++)f.quad(p(i,r),p(i+1,r),p(i+1,r+.016),p(i,r+.016),0x789895,19)
 }
}
export function devonGarden(b,labels){
 const [x,z,w,d]=devonPool,a=w*.5,c=d*.5
 const f=frame(b,x,z)
 f.box(0,.071,0,w,.157,d,0x675f53,5)
 f.quad([-a,.163,-c],[-a,.163,c],[a,.163,c],[a,.163,-c],0x204043,19)
 for(const s of side){
   f.box(a*s,.094,0,.29,.216,d+.28,base,5)
   f.box(0,.094,c*s,w,.216,.28,base,5)
   f.box(a*s,.199,0,.314,.07,d+.307,stone,5)
   f.box(0,.199,c*s,w,.07,.313,stone,5)
   for(let j=0;j<13;j++) f.box((j-6)*1.308,.237,c*s,.012,.006,.312,base)
 }
 for(const k of [-1,0,1])jet(f,k*6.451)
 const sign=frame(b,-35.105,-381.431,-pi/2)
 sign.box(0,.396,0,4.114,.772,.619,0xc8bbab,5)
 labels.add(sign,0,.463,.327,3.844,.385,'MUNK CENTRE FOR INTERNATIONAL STUDIES','stone')
 for(const [X,Z] of gardenFrames){
   const g=frame(b,X,Z)
   g.box(0,.129,0,1.254,.242,1.252,base,5)
   for(let i=0;i<4;i++){
      const plane=g.local(0,0,0,pi*i*.5)
      plane.box(-.519,1.956,.52,.062,3.531,.062,steel)
      for(let j=0;j<3;j++){
         const y=.228+j*1.166
         plane.box(0,y,.52,1.04,.042,.042,steel)
         for(const t of side)plane.line([t*.508,y,.52],[-t*.508,y+1.17,.52],.022,steel,.022,4)
      }
      plane.box(0,3.731,.52,1.08,.064,.064,steel)
   }
 }
}
