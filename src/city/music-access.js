// Edward Johnson Building. The west footbridge follows OSM 27765485,
// the east flight 1468106370; the long ramp follows the adjacent footway.
// The walk is locally level, so interpolate between the two thresholds.
export const musicStair={id:'EJ',x:219.383,z:-491.31,a:Math.PI/2,w:5.393,n:7,d:.277,rise:.156,pad:3.177}
const x=181.186,z=-489.124,a=-Math.PI/2-.04591
export const musicBridge={x,z,a,width:3.886,length:34.874}
export const slope={west:220.526,east:222.586,top:-488.621,bottom:-475.53}
export const musicColumns=Array.from({length:9},(_,i)=>-517.56+i*6.563)
const c=Math.cos(a),s=Math.sin(a)
export const westEnd=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
export const westLevel=v=>.071+.952*Math.min(1,Math.max(0,(musicBridge.length-v)/29.84))
export function eastLevel(z){
  const t=Math.max(0,Math.min(1,(slope.bottom-z)/(slope.bottom-slope.top)))
  return .068+(musicStair.h-.068)*t
}
export function musicLevel(X,Z){
  if(X<182){
    const dx=X-x,dz=Z-z,v=dx*s+dz*c
    if(v>-.189&&v<musicBridge.length+.049&&Math.abs(dx*c-dz*s)<musicBridge.width*.5+.02)return westLevel(v)
  }
  if(X>=slope.west&&X<=slope.east&&Z>=slope.top-.02&&Z<=slope.bottom)return eastLevel(Z)
  return 0
}
export function musicObstacles({line,post}){
  const stair=musicStair
  for(const i of [-1,1]){
    const u=i*musicBridge.width*.474
    line(...westEnd(u,.032),...westEnd(u,musicBridge.length-.056),.265)
    const at=stair.z+i*(stair.w*.5-.065)
    line(stair.x+stair.pad+.017,at,stair.x+stair.length,at,.191)
  }
  line(219.405,-493.911,222.539,-493.911,.216)
  line(219.402,-488.704,slope.west,-488.704,.229)
  for(const edge of [slope.west,slope.east])line(edge,slope.top,edge,slope.bottom,.214)
  for(const z of musicColumns)if(Math.abs(z-stair.z)>2.7)post(220.112,z,.292)
  for(const sign of [-1,1])post(220.811,stair.z+sign*3.286,.202)
  for(const t of [-3,-2,-1,1,2,3,4])post(180.422,-489.124-t*6.312,.235)
}
