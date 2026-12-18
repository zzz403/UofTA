import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { arch, sash } from './masonry.js'
import { lip, paving, sides, wall } from './west-common.js'
import { casement, fan, gable, stairRails } from './west-forms.js'
import { sussexRow } from './west-north-access.js'

const brick=0x9f5c45, red=0x8a4635, grey=0x494e58, blue=0x414857
const steel=0x555456, ash=0xbab4a8, cream=0xe2dccb, iron=0x353333
const wood=0x714636, stone=0xbba485, tile=0x47474c

function frontDoor(b,labels,step,colour){
  const {x,z,h,w,n,pad,d,id}=step
  const f=frame(b,x,z)
  const main=id==='SX',r=main?.755:.632
  stairRails(f,h,n,pad,d,w,iron)
  f.box(0,h+1.232,.092,r*2+.18,2.523,.194,iron)
  for(const s of sides){
    const u=s*r*.5
    f.box(u,h+1.198,.214,r-.032,2.336,.077,wood,10)
    casement(b,f,u,h+1.496,.265,r-.193,1.04,1,wood,0,.54)
    for(const y of [.319,.701,2.172]){
      panel(f,u,h+y,.273,r-.169,.279,iron)
      panel(f,u,h+y,.285,r-.229,.219,0x8d6351,10)
    }
    f.post(s*.121,h+.856,.34,.027,.251,0xc0935b,.027,5)
  }
  const t=h+2.416
  fan(f,0,t,.259,r,main?.71:.493,.116,colour,0,11,wood)
  arch(f,0,t,.413,r+.098,main?.808:.59,.176,.411,colour,13,7)
  lip(f,0,t-.069,.083,2*r+.756,.107,.373,colour,7)
  casement(b,f,0,6.304,.087,.902,1.886,1,cream,cream,.771)
  fan(f,0,7.252,.108,.451,.39,.078,cream,5,9)
  arch(f,0,7.251,.292,.529,.469,.162,.269,colour,11,7)
  paving(f,0,5.487,main?1.455:1.343,3.988)
  f.box(r+.261,2.914,.086,.353,.241,.239,ash,5)
  labels.add(f,r+.261,2.914,.219,.31,.211,main?'40':id.slice(1),'stone')
}

// Bay windows at number 40 have two narrow lights on each side of the
// centre sash. One floor is square to the wall. The oriel above it splays.
function archedBay(b,f,y,v,w,h){
  const center=w*.506
  const side=(w-center-.224)*.5
  sash(f,0,y,v,center,h,{trim:cream,frame:cream,vertical:1,horizontal:2})
  for(const s of sides)casement(b,f,s*((w-side)*.5),y,v+.081,side,h,1,cream,0,.521)
  lip(f,0,y-h*.5-.078,v,w+.211,.143,.197,cream)
  const Y=y+h*.5+.02
  fan(f,0,Y,v+.076,w*.523,.326,.111,cream,5,13)
  arch(f,0,Y,v+.367,w*.523+.118,.447,.206,.362,grey,13,7)
  lip(f,0,Y-.01,v,w+.223,.094,.206,cream)
}

function forty(b,labels){
  const f=frame(b,-410.526,-493.75)
  // The survey wraps the upper bay in a rectangular envelope. Build the
  // three visible faces in front of it, continuous with the first floor.
  f.box(0,4.471,.071,4.973,9.027,.178,blue,7)
  f.box(-4.123,4.446,-1.277,3.387,9.021,.102,blue,7)
  for(const s of sides){
    const g=f.local(s*2.481,0,.049,s*Math.PI*.5)
    g.box(s*.693,4.491,0,1.471,9.001,.116,grey,7)
  }
  archedBay(b,f,2.187,.216,2.322,2.064)
  f.box(0,6.831,.508,2.717,4.772,.859,grey,7)
  archedBay(b,f,6.351,.997,1.855,2.068)
  for(const k of sides){
    const u=1.936*k
    const g=f.local(u,0,.513,.632*k)
    g.box(0,6.815,0,1.447,4.808,.156,blue,7)
    casement(b,g,0,6.382,.133,.84,2.036,1,cream,cream,.716)
    fan(g,0,7.412,.148,.419,.369,.092,cream,5,11)
    lip(g,0,4.862,.064,1.608,.126,.176,ash)
    f.box(k*1.335,6.737,.948,.197,4.74,.179,blue,7)
    f.box(k*1.336,4.532,.957,.324,.172,.295,grey,7)
    f.box(k*1.336,8.201,.928,.307,.178,.239,grey,7)
  }
  lip(f,0,4.888,.888,2.747,.162,.241,ash)
  lip(f,0,4.622,.879,2.878,.131,.266,grey)
  lip(f,-4.081,4.867,-1.286,3.255,.153,.266,ash)
  f.box(0,4.491,.482,2.916,.227,1.083,blue,7)
  for(const p of [[-1.416,.963,-2.531,.069],[1.416,.963,2.531,.069]]){
    f.tri([p[0],4.381,.051],[p[0],4.381,p[1]],[p[2],4.381,p[3]],grey,7)
  }
  gable(f,0,8.899,1.156,4.756,3.307,6.159,blue,cream,7,tile)
  f.box(0,9.201,1.055,2.483,.923,.262,grey,7)
  casement(b,f,0,9.825,1.257,1.554,1.407,2,cream,cream,.588)
  for(const s of sides)f.box(s*.847,9.808,1.303,.092,1.596,.194,cream)
  for(let j=0;j<7;j++){
    const u=(j-3)*.245
    f.tri([u-.141,8.997,1.401],[u+.141,8.997,1.401],[u,8.834,1.401],cream)
  }
  const back=wall(b,-416.25,-515.4,-410.75,-515.4)
  const side=wall(b,-408.05,-493.75,-408,-505.45)
  panel(side.f,side.w*.5,4.486,.084,side.w,9.01,grey,7)
  for(const g of [back,side]){
    const local=g===back?g.f.local(g.w,0,0,Math.PI):g.f
    const n=g===back?2:3
    for(let j=0;j<n;j++)for(const y of [2.282,6.432])casement(b,local,(j+.5)*g.w/n,y,.123,1.027,1.912,1,cream,ash,.533)
  }
  const sign=frame(b,-411.403,-489.872)
  sign.box(0,1.153,0,1.087,1.368,.115,cream,5)
  for(const s of sides){
    sign.post(s*.584,.03,.017,.035,1.875,steel,.037,7)
    sign.post(s*.584,.026,.017,.134,.071,steel,.135,7)
    sign.box(0,1.128+s*.502,.079,1.147,.053,.082,steel)
  }
  labels.add(sign,0,1.136,.082,1.069,.25,'40 Sussex Avenue','stone')
  labels.add(sign,0,1.74,.08,1.038,.187,'University of Toronto')
}

function pair(b,sign){
  const f=frame(b,sign<0?-426.089:-418.014,-495.05)
  const W=sign<0?3.174:3.554
  f.box(0,4.557,.386,W,9.185,.908,brick,3)
  lip(f,0,.727,.771,W,.954,.207,stone,2)
  lip(f,0,8.913,.769,W+.103,.212,.256,ash)
  for(const y of [2.912,6.315]){
    const n=y<4?1:2
    for(let i=0;i<n;i++){
      const u=n===1?0:i?-.631:.631
      casement(b,f,u,y,.917,n===1?1.978:.804,2.111,n===1?3:1,cream,ash,.646)
      f.box(u,y+1.179,.922,n===1?2.32:1.02,.224,.253,red,3)
    }
  }
  gable(f,0,8.951,1.004,W,2.72,6.339,brick,ash,3,tile)
  casement(b,f,0,9.713,1.102,.827,1.119,2,cream,ash)
  f.box(sign*1.061,9.252,-3.217,.568,4.329,.754,brick,3)
  f.box(sign*1.061,11.437,-3.217,.712,.235,.908,stone,5)
}

export function sussexHouses(b,labels){
  for(const step of sussexRow)frontDoor(b,labels,step,step.id==='SX'?blue:red)
  forty(b,labels)
  for(const sign of sides)pair(b,sign)
  for(const p of [[-427.7,-514.6,-427.7,-495.05],[-416.25,-514.6,-427.7,-514.6]]){
    const {f,w}=wall(b,...p)
    const n=w>13?5:4
    for(let i=0;i<n;i++)for(const y of [2.953,6.597])casement(b,f,(i+.5)*w/n,y,.1,1.021,1.826,1,ash,ash,.557)
    lip(f,w*.5,8.991,.009,w+.102,.143,.214,ash)
  }
  lip(frame(b,-422.054,-495.05),0,8.943,.095,4.427,.188,.247,ash)
}
