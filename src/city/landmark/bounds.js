// Full body extents, including the overhang beyond each axle. The artwork
// faces local +Z, while the player's heading is measured from world -Z.
const widths=[.91,.94,.87],lengths=[2.26,2.34,2.08]
export function bodyBox(car,x=car.x,z=car.z,yaw=Math.PI-car.angle){
  return {x,z,w:widths[car.type],d:lengths[car.type],c:Math.cos(yaw),s:Math.sin(yaw)}
}
export function contains(box,x,z,pad=0){
  const a=x-box.x,b=z-box.z
  return Math.abs(a*box.c+b*box.s)<box.w+pad&&Math.abs(a*box.s-b*box.c)<box.d+pad
}
export function hitsPost(box,x,z,r){
  const a=x-box.x,b=z-box.z
  if(Math.abs(a)>3+r||Math.abs(b)>3+r)return false
  const u=Math.max(0,Math.abs(a*box.c+b*box.s)-box.w)
  const v=Math.max(0,Math.abs(a*box.s-b*box.c)-box.d)
  return u*u+v*v<r*r
}
// Project both oriented rectangles onto each of their four axes. This
// also works for the narrow rectangles along the walls of the bend.
export function overlaps(a,b){
  const x=a.x-b.x,z=a.z-b.z
  const c=Math.abs(a.c*b.c+a.s*b.s),s=Math.abs(a.c*b.s-a.s*b.c)
  return Math.abs(x*a.c+z*a.s)<a.w+b.w*c+b.d*s &&
    Math.abs(x*a.s-z*a.c)<a.d+b.w*s+b.d*c &&
    Math.abs(x*b.c+z*b.s)<b.w+a.w*c+a.d*s &&
    Math.abs(x*b.s-z*b.c)<b.d+a.w*s+a.d*c
}
