// The western stair from Harbord Street is a separate flight from the
// diagonal one facing St George. OSM way 395458834 gives its centreline,
// the two retaining walls and landing are fitted to the 2024 orthophoto.
// The intermediate landing and tread count are inferred from the east stair.
import {inside} from './data.js'
export const fisherWest={id:'RBW',x:-240.327,z:-335.204,a:-.00756,w:4.203,n:26,
  d:.405,rise:(3.7-.057)/26,pad:1.462,rest:1.97}

export function westPoint(u,v){
  const {x,z,a}=fisherWest
  return [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]
}
export const westApron=[
  westPoint(-fisherWest.w*.5,.064),[-242.447,-347.3],[-243.877,-354.944],
  [-230.162,-346.573],[-229.687,-343.652],[-232.314,-342.255],
  [-232.33,-338.15],[-236.566,-335.858],westPoint(fisherWest.w*.5,.064)
]
export const timeCapsule=[-246.36,-321.478,-.043]
export function westApronHeight(x,z){
  return inside(x,z,westApron)?fisherWest.h:0
}
export function fisherBarriers({line,post}){
  for(let i=1;i<westApron.length;i++)line(...westApron[i-1],...westApron[i],.269)
  const r=fisherWest.w*.5
  for(const u of [-r,r])line(...westPoint(u,0),...westPoint(u,fisherWest.length),.311)
  line(...westPoint(0,fisherWest.pad-.37),...westPoint(0,fisherWest.length+.267),.236)
  const [x,z,a]=timeCapsule
  const pt=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
  line(...pt(-1.094,-.779),...pt(-1.094,.779),.358)
  for(const s of [-1,1])post(...pt(1.094,.7*s),.161)
}
