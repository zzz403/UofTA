// The east face of Bahen is 13 metres back from the west kerb. Keep both
// the crossing on the south and the marked cycle lane on the east clear.
export const van = { x: -185.89, z: 174.1, width: 2.16, length: 6.48 }
export const counter = { x: van.x - 1.34, z: van.z - .71 }
export function parkTruck(nav) {
  nav.box(van.x,van.z,van.width,van.length)
  nav.box(counter.x+.11,counter.z,.47,3.09)
  // Keep the interior out of foot-traffic samples and dismount searches too.
  for (let x=-.84;x<=.9;x+=.4) nav.line(van.x+x,van.z-3.1,van.x+x,van.z+3.1,.24)
}
export function atCounter({x,z,yaw,pitch=0}) {
  const dx=counter.x-x, dz=counter.z-z
  if(dx<0||dx>3.12||Math.abs(dz)>2.16||Math.abs(pitch)>1.12)return false
  // Let a player standing flush with the sill look along the serving window.
  const sight=dz-Math.max(-1.23,Math.min(1.23,dz))
  return dx*Math.sin(yaw)-sight*Math.cos(yaw)>.25*Math.hypot(dx,sight)
}
export const price=6
export const refill=90
export const biteTime=.84
export const boostTime=18
export function lunchBreak() {
 const meal={
  credit:18,accrued:0,spicy:false,order:null,bites:0,action:0,energy:0,age:0,eating:false,
  swap(){
   if(this.order!==null||this.action>0)return false
   this.spicy=!this.spicy
   return true
  },
  use(near){
    if(this.action>0)return ''
    if(this.order!==null) {
      this.action=biteTime
      this.eating=true
      return 'bite'
    }
    if(!near)return ''
    if(this.credit<price)return 'empty'
    this.credit-=price
    this.order=this.spicy?'chilli':'garlic'
    this.bites=0
    this.age=0
    // A distinct pickup animation prevents the purchase tap also taking a bite.
    this.action=.68
    return 'sale'
  },
  step(dt,handFree=true){
   this.energy=Math.max(0,this.energy-dt)
   if(this.credit<18){
     this.accrued+=dt
     if(this.accrued>=refill){
       const n=Math.floor(this.accrued/refill)
       this.credit=Math.min(18,this.credit+n*price)
       this.accrued=this.credit>=18?0:this.accrued-n*refill
     }
   }
   if(!handFree||this.order===null)return false
   const eating=this.eating
   this.age+=dt
   this.action=Math.max(0,this.action-dt)
   if(eating&&this.action===0){
     this.eating=false
     if(++this.bites===3){
       this.energy=boostTime
       this.order=null
       return true
     }
   }
   return false
  }
 }
 return meal
}
