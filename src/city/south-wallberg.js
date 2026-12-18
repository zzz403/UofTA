import { frame } from './geometry.js'
import { glassEntry, panel } from './curtain.js'
import { wallbergSteps } from './south-access.js'
import { wall, light, jambs, apron, ashlar, cap, iron, zinc } from './south-trim.js'

const steel=0xaca791
const brick=0x9a5f4e
const trim=0xd2c5af
const stone=0xc7b7a1

function front(f, w, height=13.031){
  f.box(0,.631,.112,w,1.292,.329,stone,5)
  f.box(0,1.314,.176,w+.189,.136,.459,trim,5)
  f.box(0,height-.244,.136,w+.293,.273,.368,ashlar,5)
  f.box(0,height-.043,.217,w+.443,.149,.577,cap,5)
  f.box(0,height+.052,.209,w+.49,.078,.63,zinc)
}

function run(b,f,n){
  front(f,f.w)
  const pitch=(f.w-.369)/n
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5-n/2)
    const w=Math.min(pitch*.662,2.889)
    for(let j=0;j<3;j++){
      const y=2.844+j*3.734
      light(b,f,x,y,.102,w,2.392,6,5,steel,(i*3+j*7)%8===1)
      f.box(x,y,.208,.087,2.418,.219,trim,5)
      f.box(x,y-1.233,.161,w+.281,.133,.347,stone,5)
      f.box(x,y+1.237,.148,w+.189,.134,.307,trim,5)
      jambs(f,x,y,w,2.416,.263,trim)
    }
  }
}

function balusters(b,f,u) {
  // Nine cut stone balusters sit between two returned sills. Taper
  // each broad face with a short convex waist and a chamfered base.
  f.box(u,1.562,.707,3.187,.151,.713,stone,5)
  f.box(u,2.688,.701,3.294,.155,.744,trim,5)
  f.box(u,2.785,.697,3.348,.078,.783,cap,5)
  const profile=[[1.628,.124],[1.777,.082],[1.978,.139],[2.339,.061],[2.538,.124],[2.617,.124]]
  b.level=1
  for(let i=-4;i<=4;i++){
    const x=u+i*.335
    for(let j=1;j<profile.length;j++){
      const [h,r]=profile[j-1], [y,R]=profile[j]
      f.quad([x-r,h,.721+r],[x+r,h,.721+r],[x+R,y,.721+R],[x-R,y,.721+R],trim,5)
      f.quad([x+r,h,.721+r],[x+r,h,.721-r],[x+R,y,.721-R],[x+R,y,.721+R],stone,5)
      f.quad([x+r,h,.721-r],[x-r,h,.721-r],[x-R,y,.721-R],[x+R,y,.721-R],stone,5)
      f.quad([x-r,h,.721-r],[x-r,h,.721+r],[x-R,y,.721+R],[x-R,y,.721-R],stone,5)
    }
  }
  b.level=0
}

function grille(f,u,y,v) {
  for(const s of [-1,1]){
    const x=u+s*.682
    const loop=[[0,.567],[.137,.396],[.137,-.396],[0,-.567],[-.137,-.396],[-.137,.396],[0,.567]]
    for(let i=1;i<loop.length;i++){
      const pt=([a,h])=>[x+a,y+h,v]
      f.line(pt(loop[i-1]),pt(loop[i]),.017,steel,.017,4)
    }
    for(const side of [-1,1])f.box(x+.354*side,y,v,.033,1.319,.067,zinc)
  }
}

function portal(b,labels,s,w,index){
  const f=frame(b,s.x,s.z,s.a)
  const y=s.h
  front(f,w,13.623)
  // Three deep stone vertical recesses, raised above a shared stair.
  // Blank spandrels carry masonry inscriptions above each central door.
  for(let i=-1;i<=1;i++){
    const u=i*4.861
    f.box(u,7.062,.133,3.745,11.133,.331,trim,5)
    for(const dir of [-1,1]){
      f.box(u+dir*1.714,7.067,.348,.311,11.166,.771,stone,5)
      f.box(u+dir*1.94,7.067,.351,.172,11.164,.857,trim,5)
      f.box(u+dir*1.533,7.067,.318,.094,11.106,.463,0xaf9e88,5)
    }
    f.box(u,12.683,.35,4.171,.111,.882,trim,5)
    f.box(u,12.772,.415,4.273,.086,1.042,zinc)
    for(let j=0;j<3;j++) {
      if(i===0 && j===0) continue
      const h=[3.646,7.588,11.013][j]
      const height=[3.023,2.697,2.327][j]
      light(b,f,u,h,.347,2.933,height,6,j===2?5:6,steel)
      f.box(u,h,.414,.144,height,.178,cap,5)
      f.box(u,h-height*.5-.067,.434,2.967,.123,.304,stone,5)
      f.box(u,h-height*.5+.011,.49,2.924,.045,.304,zinc)
    }
    if(i!==0)balusters(b,f,u)
  }
  // Narrow brick piers stand forward of the limestone bays.
  for(const dir of [-1,1]){
    f.box(dir*2.43,7.052,.291,.847,11.187,.799,brick,3)
    f.box(dir*7.916,7.031,.27,w*.5-6.321,11.14,.727,brick,3)
  }
  f.box(0,3.307,.33,3.041,3.761,.101,iron)
  panel(f,0,3.315,.399,2.774,3.667,0x253439,14)
  glassEntry(f,0,y,.415,1.922,2,{h:2.195,frame:zinc,mat:steel})
  f.box(0,3.817,.482,2.803,.244,.109,iron)
  labels.add(f,0,3.818,.544,.743,.208,index?'200':'184','stone')
  for(const h of [3.678,3.969,5.173])f.box(0,h,.517,2.818,.056,.118,steel)
  grille(f,0,4.596,.596)
  for(let i=0;i<3;i++)labels.add(f,0,6.005-i*.28,.323,2.008,.288,['WALLBERG','MEMORIAL','BUILDING'][i],'stone')
  labels.add(f,-4.865,5.663,.318,2.773,.31,'University of Toronto','stone')
  // The open upper terrace is flanked by return walls, away from the
  // path down the middle of the steps.
  for(const d of [-1,1]){
    const u=d*(s.w*.5+.123)
    f.box(u,.698,1.831,.49,1.396,3.613,stone,5)
    f.box(u,1.433,1.843,.576,.121,3.706,cap,5)
    const x=d*3.031
    f.line([x,y+1.072,1.873],[x,1.106,s.length+.068],.043,0x514c40)
    for(let i=0;i<=3;i++){
      const v=1.883+(s.length-1.871)*i/3
      const base=y-(y-.057)*i/3
      f.post(x,base-.079,v,.039,1.171,0x514c40)
    }
  }
  apron(f,0,s.length-.032,s.w+.165,5.592,0xb1a99f)
}

export function wallberg(b,labels){
  // College Street is not parallel to the grid. The two projecting
  // entrances share a datum, while the long infill runs step back.
  run(b,wall(b,-158.55,287,-130.45,287.25),7)
  run(b,wall(b,-112.15,286.65,-64.05,287.05),12)
  run(b,wall(b,-45.35,286.75,-13.3,287.05),8)
  portal(b,labels,wallbergSteps[0],18.7,0)
  portal(b,labels,wallbergSteps[1],18.3,1)
}

