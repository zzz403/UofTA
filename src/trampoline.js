// Classic only. Replay the jump press, never a client-supplied grade or target.
import { finish } from './routes.js'

export const pads = [[12,-41], [-31,-13]]
// The occupied bed has no calibration, landing target or interaction.
export const showPad = [-26,-35]
export const bedRadius = 2.3, bedHeight = .42, rimRadius = 2.64
export const MOUNT = 16384, SPRING = 32768, TOUCHDOWN = 65536, CONTACT = 131072, FALL = 262144
export const sweeps = [78,66], zones = [.055,.27,.66]
export const cursor = (tick,index) => 1 - 2*Math.abs(tick/sweeps[index] - 1)
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t)
const turn = (a,b,t) => a + Math.atan2(Math.sin(b-a),Math.cos(b-a))*ease(t)
const bearing = ([x,z],[tx,tz]) => Math.atan2(tx-x,z-tz)

// Each row is [flight ticks, height, left landing, optional right landing].
// Only a perfect first jump lands on the next bed.
const targets = [
  [[120,6.4,pads[1]], [105,5,[-18,-7],[-24,-20]],
    [84,3.6,[-1,-22],[-10,-34]], [70,2.6,[28,-42]]],
  [[126,7,[-41,38]], [108,5.2,[-31,24],[-48,21]],
    [84,3.6,[-20,5],[-42,6]], [70,2.6,[-17,-22]]],
]
export function calibration(tick,index) {
  const aim=cursor(tick,index)
  const grade=zones.filter(edge=>Math.abs(aim)>edge).length
  const [ticks,peak,left,right=left]=targets[index][grade]
  return {grade,ticks,peak,landing:aim>0 ? right : left,chain:index===0 && grade===0}
}

const stepOn=12, contact=14, airborne=38, period=contact+airborne
// The spectator bed follows one clock for the mat, feet and limb pose.
// 18 ticks of compression and 68 ticks of free flight under gravity.
export function showBounce(tick) {
  const cycle=tick/86, t=tick%86
  const compression=t<18 ? Math.sin(Math.PI*t/18) : 0
  const u=Math.max(0,(t-18)/68)
  const air=4*u*(1-u)
  const lift=.5*9.81*(68/60)**2*u*(1-u)-.31*compression
  const sag=t<18 ? .31*compression : -.09*Math.sin((t-18)*.54)*Math.exp(-(t-18)*.12)*(1-u)
  return {cycle,compression,air,lift,sag}
}
function startBounce(s,index,entry) {
  s.bounce={index,entry,tick:0,age:0,release:0,fromX:s.x,fromZ:s.z,yaw:s.yaw,target:null}
  s.isDash=s.cleanJump=s.cleared=s.wasWet=false
  s.speed=s.up=s.call=s.soak=s.slow=s.lockJump=0
  s.grip=1
}
export function mountPad(s) {
  if (s.air) return false
  const index=pads.findIndex(([x,z])=>(s.x-x)**2+(s.z-z)**2<=bedRadius**2)
  if (index<0) return false
  startBounce(s,index,stepOn)
  return true
}

// Each cycle alternates spring contact and free flight. Locking a grade
// preserves the phase: push off at the next upward crossing of bed height.
export function deflection(t) {
  if (t<0) return 0
  const phase=t%period
  if (phase<contact) return .31*Math.sin(Math.PI*phase/contact)
  const air=phase-contact
  return -.105*Math.sin(air*.53)*Math.exp(-air*.105)*(1-air/airborne)
}
export function bounceHeight(t) {
  if (t<0) return bedHeight*ease(1+t/stepOn)
  const phase=t%period
  if (phase<=contact) return bedHeight-deflection(t)
  const u=(phase-contact)/airborne
  return bedHeight+4*.68*u*(1-u)
}
export const flight = b => b?.target ? Math.max(0,(b.age-b.release)/b.target.ticks) : 0

export function stepBounce(s,jump) {
  const b=s.bounce, index=b.index, origin=pads[index]
  if (!b.target && (jump || b.tick>=2*sweeps[index])) {
    b.target=calibration(b.tick,index)
    const phase=(b.tick-b.entry)%period
    b.release=contact-phase+(phase>=contact ? period : 0)
  }
  if (b.target) b.age++
  else b.tick++
  const elapsed=b.tick+b.age, t=elapsed-b.entry, u=flight(b)
  const oldX=s.x, oldZ=s.z
  const align=b.entry ? ease(elapsed/b.entry) : 1
  s.x=b.fromX+(origin[0]-b.fromX)*align
  s.z=b.fromZ+(origin[1]-b.fromZ)*align
  s.yaw=turn(b.yaw,bearing(origin,pads[index+1] || finish),elapsed/26)
  s.air=bounceHeight(t)
  if (b.target) {
    const {grade,landing,peak,chain}=b.target
    const [x,z]=landing
    // Ease horizontal velocity into the arc and brake before touching down.
    const travel=u-.72*Math.sin(2*Math.PI*u)/(2*Math.PI)
    s.x+=(x-origin[0])*travel
    s.z+=(z-origin[1])*travel
    if (u>0) s.air=bedHeight*(chain ? 1 : 1-u)+4*peak*u*(1-u)
    const aim=grade===3 ? bearing(landing,origin) : bearing(origin,landing)
    s.yaw=turn(s.yaw,aim,b.age/24)
    if (grade!==3) s.yaw=turn(s.yaw,bearing(landing,finish),(u-.64)/.36)
  }
  s.distance+=Math.hypot(s.x-oldX,s.z-oldZ)
  if (u>=1) {
    if (b.target.chain) {
      startBounce(s,index+1,0)
      return MOUNT | CONTACT
    }
    s.bounce=null
    return TOUCHDOWN | (b.target.grade===3 ? FALL : 0)
  }
  if (b.target && b.age===b.release) return SPRING
  return t>=0 && t%period===0 && !u ? CONTACT : 0
}
