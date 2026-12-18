import { CatmullRomCurve3, Vector3 } from 'three'
import site from '../../site.json' with { type: 'json' }

// Arc-length samples of the actual paved ring, 1.3 m out from its centre
// line so the cart clears the bike racks. There is no duplicate seam knot.
let route
export function circuit() {
  if(route)return route
  const points=site.ring.slice(0,-1).map(([x,z])=>new Vector3(x*1.01625,0,z*1.01625))
  const curve=new CatmullRomCurve3([...points.slice(4),...points.slice(0,4)],true)
  curve.arcLengthDivisions=3072
  const length=curve.getLength(), n=1536, samples=curve.getSpacedPoints(n)
  function at(m,out={},across=0) {
    const i=((m%length+length)%length)*n/length
    const j=Math.floor(i),d=i-j
    const a=samples[j],b=samples[j+1]
    const prev=samples[(j+n-2)%n],next=samples[(j+3)%n]
    const yaw=Math.atan2(next.x-prev.x,next.z-prev.z)
    out.x=a.x+(b.x-a.x)*d+Math.cos(yaw)*across
    out.z=a.z+(b.z-a.z)*d-Math.sin(yaw)*across
    out.yaw=yaw
    return out
  }
  return route={at,length}
}

const distance=(p,x,z)=>(p.x-x)**2+(p.z-z)**2
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export const drawbar=1.76, rearHitch=1.518, tempo=106
function follow(front,back,length,radius){
  const dx=front.x-back.x,dz=front.z-back.z
  const stretch=Math.hypot(dx,dz)||length
  back.yaw=Math.atan2(dx,dz)
  back.x=front.x-length*dx/stretch
  back.z=front.z-length*dz/stretch
  back.roll=(back.roll+(stretch-length)/radius)%(2*Math.PI)
}
export const bobBeat=t=>(t*tempo/60)%1
export function longboard(nav) {
 const {at,length}=circuit()
 const board={},cart={},passenger={},test={},ahead={}
 const train=[board,cart,passenger]
 let metres=0,rate=0,offset=0,deflect=0,beat=0,wait=0,depart=0
 function reset(demo=false) {
   metres=length-(demo?.48:15.6)
   depart=demo?4.9:0
   rate=demo?1.32:4.28; offset=deflect=wait=0
   at(metres,board)
   at(metres-drawbar,cart)
   at(metres-drawbar-rearHitch,passenger)
   board.lean=board.roll=cart.roll=passenger.roll=0
   board.wave=0
 }
 reset()
 function step(dt,x,z,ring=false){
   beat+=dt
   board.wave=Math.max(0,board.wave-dt)
   wait=Math.max(0,wait-dt)
   const near=distance(board,x,z)<110
   let target=4.28+.25*Math.sin(beat*.67)
   depart=Math.max(0,depart-dt)
   if(depart)target-=2.97*Math.min(1,depart/1.83)
   if((near||distance(passenger,x,z)<95)&&ring&&wait<=0){
     board.wave=1.76
     wait=4
   }
   // Ease sideways around a spectator. Don't accept a detour through a
   // seat or a lamp. The trailer follows the hitch, not the board's yaw.
   deflect=Math.max(0,deflect-dt)
   let wanted=deflect>0?Math.sign(offset)*1.14:0
   if(near){
     at(metres,test)
     const dx=x-test.x,dz=z-test.z,s=Math.sin(test.yaw),c=Math.cos(test.yaw)
     const f=dx*s+dz*c,side=dx*c-dz*s
     if(f>-.48&&f<6.5&&Math.abs(side-offset)<1.01){
       wanted=deflect>0?Math.sign(offset)*1.14:(side>=0?-1.14:1.14)
       deflect=1.12
       target*=clamp((f-.79)/2.9,.065,1)
       if(f>-.04&&f<.83&&Math.abs(side-offset)<.64)target=0
     }
   }
   if(wanted||offset){
     const candidate=offset+(wanted-offset)*(1-Math.exp(-dt*5.35))
     at(metres+1.2,test,candidate)
     at(metres+dt*rate,ahead,candidate)
     if(nav.free(test.x,test.z)&&nav.free(ahead.x,ahead.z))offset=candidate
     else offset*=Math.exp(-dt*7)
     if(Math.abs(offset)<.0005)offset=0
   }
   rate+=(target-rate)*(1-Math.exp(-dt*(target<rate?14:3)))
   const d=rate*dt
   metres=(metres+d)%length
   at(metres,board,offset)
   at(metres+2.7,ahead)
   board.lean += (clamp(Math.sin(ahead.yaw-board.yaw)*1.7,-.18,.18)-board.lean)*(1-Math.exp(-dt*5))
   board.roll=(board.roll+d/.056)%(2*Math.PI)
   follow(board,cart,drawbar,.114)
   follow(cart,passenger,rearHitch,.123)
 }
 function free(x,z,u,v) {
   for(const p of train){
      const d=distance(p,x,z)
      if(d<(p===passenger?.83:.61)**2&&d<=distance(p,u,v))return false
   }
   return true
 }
 return {board,cart,passenger,step,reset,free,get time(){return beat},get at(){return metres}}
}
