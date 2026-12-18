// The ground-floor auditorium at 5 Bancroft has a ramp around the north
// face of the elliptical drum. The survey follows the outer masonry at
// body height. Keep the floor, both rails and the player on the same arc.
const cx=-365.03,cz=26.025,rx=10.962,rz=13.48
export const arcStart=-.929,arcEnd=.911,arcEdge=1.189
const n=34
export const arcAngles=Array.from({length:n+1},(_,i)=>arcStart+i*(arcEnd-arcStart)/n)
export function arcXY(t,d=1){
  return [cx-Math.sin(t)*rx*d,cz-Math.cos(t)*rz*d]
}
export function arcRise(t){
  return .072+.914*Math.max(0,Math.min(1,(t-arcStart-.046)/(arcEnd-arcStart-.172)))
}
export function bancroftHeight(x,z){
  const u=(cx-x)/rx,v=(cz-z)/rz
  const r=u*u+v*v
  if(v<0||r<.973||r>1.453)return 0
  const t=Math.atan2(u,v)
  // atan2(sin(t),cos(t)) can land one ulp behind the first seam.
  if(t<arcStart-1e-8||t>arcEnd+.063)return 0
  return arcRise(t)
}

export function bancroftObstacles({line,post}){
  for(let i=1;i<arcAngles.length;i++){
    const a=arcAngles[i-1],b=arcAngles[i]
    line(...arcXY(a,arcEdge),...arcXY(b,arcEdge),.302)
    line(...arcXY(a,1.012),...arcXY(b,1.012),.273)
  }
  line(...arcXY(arcEnd,1),...arcXY(arcEnd,arcEdge),.287)
  for(const z of [3.41,7.62])post(-333.555,z,.328)
}

