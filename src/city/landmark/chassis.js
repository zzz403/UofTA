import { inside } from '../data.js'
import { hitsPost, overlaps } from './bounds.js'
import { ramp, stairs } from './plan.js'

// Half the wheelbase and the height of the lower body in carBody().
// The contact patch is inset from the doors. A kerb can pass under the
// bumper or between the tyres, but a raised stair landing cannot.
export const axle = 1.34
const clearance = .162
const surfaceLevel = [0, .012, .013, .105, .058, .043, .022, .022, .024, .021, .026]
const floor = (nav,x,z) => Math.max(nav.groundY(x,z), surfaceLevel[nav.surface?.(x,z)] || 0)

// Fit a plane to the four contact points. Keep the two world slopes for
// both the driver's view and the parked model, even when parked diagonally.
export function roadBed(nav, box, check = false) {
  const {x,z,c,s,w,d} = box
  const track = w - .105
  const at = (u,v) => floor(nav,x + c*u + s*v,z + s*u - c*v)
  const fl=at(-track,axle), fr=at(track,axle)
  const rl=at(-track,-axle), rr=at(track,-axle)
  const h=(fl+fr+rl+rr)*.25
  const along=(fl+fr-rl-rr)/(4*axle), across=(fr+rr-fl-rl)/(4*track)
  if(check){
    // No single wheel may hang over a deep drop or lift far off the
    // suspension plane. Reject a ridge under the floor *before* moving.
    if(Math.abs(along)>.32||Math.abs(across)>.25||Math.abs(fl+rr-fr-rl)>.36)return false
    const end=d-.16
    for(let i=-1;i<=1;i++){
      const u=i*track, base=h+across*u
      for(let j=-4;j<=4;j++){
        const v=end*j*.25
        const delta=at(u,v)-base-along*v
        if(delta>clearance||delta<-.26)return false
      }
    }
    return true
  }
  return {height:h,slopeX:s*along+c*across,slopeZ:-c*along+s*across}
}

export function fence([x,z],[a,b],depth=.092){
  const span=Math.hypot(a-x,b-z)
  return {x:(a+x)/2,z:(b+z)/2,w:span/2+depth,d:depth,c:(a-x)/span,s:(b-z)/span}
}

// A covered garage occupies the same map coordinates as the grass. Only
// the open wells cut the surface. Their side rails are in the city index.
const wells=stairs.map(p=>{
  const [x,z]=p.at(0,p.cut/2)
  return {x,z,w:p.half,d:p.cut/2,c:p.c,s:-p.s}
})

export function surfaceSpace(nav){
  const walls=[],posts=[],nearby=new Set()
  let lastX=Infinity,lastZ=Infinity
  function collect(x,z){
    if(Math.abs(x-lastX)<5&&Math.abs(z-lastZ)<5)return
    lastX=x
    lastZ=z
    walls.length=posts.length=0
    nearby.clear()
    // The walking index already expands each obstacle by a pedestrian
    // radius. Replace that padding with the actual oriented vehicle body.
    for(const {a,b,c,d,r,d2} of nav.nearbyWalls?.(x,z,8,nearby)||[]){
      const size=Math.max(.025,r-.225)
      if(d2)walls.push(fence([a,b],[c,d],size))
      else posts.push({x:a,z:b,r:size})
    }
  }
  return box=>{
    const {x,z,w,d,c,s}=box
    if(nav.outline)for(const u of [-w,w])for(const v of [-d,d]){
      if(!inside(x+c*u+s*v,z+s*u-c*v,nav.outline))return false
    }
    collect(x,z)
    for(const wall of walls)if(overlaps(box,wall))return false
    for(const p of posts)if(hitsPost(box,p.x,p.z,p.r))return false
    for(const well of wells)if(overlaps(box,well))return false
    return roadBed(nav,box,true)
  }
}

// The slope is finite in both axes. Projecting an entire campus onto
// the ramp's centreline would sink surface cars driving west of the lawn.
export function incline(x,z){
  if(x<59||x>99||z< -70||z> -49)return null
  const [u,v]=ramp.local(x,z)
  if(Math.abs(u)>ramp.half||v<0||v>ramp.length)return null
  return v
}
