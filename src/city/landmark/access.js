import { inside } from '../data.js'
import { bodyBox, contains } from './bounds.js'
import { deck, se, entrances, lowerFloors, lowerWalls, parked, columns,
  chargers, bays, payStations, bikeRoom, machines, lift } from './plan.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const cell=(x,z)=>Math.floor(x/6)+Math.floor(z/6)*256

// Ground and garage share (x,z) coordinates, but never a collision grid.
// The only shared surfaces are the stairs and the Wellesley ramp.
function barriers(pad=0,cars=parked){
  const grid=new Map()
  function add(x,z,w,d,test){
    for(let i=Math.floor((x-w)/6);i<=Math.floor((x+w)/6);i++)
      for(let j=Math.floor((z-d)/6);j<=Math.floor((z+d)/6);j++){
        const k=i+j*256
        if(!grid.has(k))grid.set(k,[])
        grid.get(k).push(test)
      }
  }
  function box(x,z,w,d){
    const a=w/2+.226+pad,b=d/2+.226+pad
    add(x,z,a,b,(u,v)=>Math.abs(u-x)<a&&Math.abs(v-z)<b)
  }
  function post(x,z,r){
    r+=pad
    add(x,z,r,r,(u,v)=>(u-x)**2+(v-z)**2<r*r)
  }
  for(const [[x,z],[u,v]] of lowerWalls){
    const dx=u-x,dz=v-z,d2=dx*dx+dz*dz
    add((x+u)/2,(z+v)/2,Math.abs(dx)/2+.3+pad,Math.abs(dz)/2+.3+pad,(a,b)=>{
      const t=clamp(((a-x)*dx+(b-z)*dz)/d2,0,1)
      return (x+dx*t-a)**2+(z+dz*t-b)**2<(.27+pad)**2
    })
  }
  for(const car of cars){
    if(car.occupied||car.below===false)continue
    const bounds=bodyBox(car)
    add(car.x,car.z,3.22,3.22,(x,z)=>contains(bounds,x,z,.226+pad))
  }
  for(const p of columns)post(p.x,p.z,.527)
  for(const [x,z] of chargers){
    post(x,z,.59)
    for(const side of [-1,1])post(x,z+1.4*side,.31)
  }
  for(const {x,z,s,accessible} of bays)if(accessible)post(x+s*2.44,z-s*.462,.315)
  for(const [x,z] of payStations)box(x,z,.76,.73)
  for(const area of [bikeRoom,...machines])box(...area)
  return (x,z)=>!!grid.get(cell(x,z))?.some(test=>test(x,z))
}
const blocked=barriers(),tight=barriers(.224)

export function onFlight(x,z,below=false) {
  for(const p of entrances){
    if(Math.abs(p.x-x)>p.length+4||Math.abs(p.z-z)>p.length+4)continue
    const [u,v]=p.local(x,z)
    if(v>=0&&v<(below?p.length:p.cut)&&Math.abs(u)<=p.half)return {p,u,v}
  }
  return null
}
function walkable(x,z,test){
  if(x< -65||x>100||z< -70||z>80||test(x,z))return false
  // Shared edges of adjacent polygons have zero width. Sample both sides
  // of the edge at sub-millimetre precision to cover exact landings.
  if(lowerFloors.some(p=>inside(x,z,p)))return true
  return lowerFloors.some(p=>inside(x+.0001,z+.0001,p)||inside(x-.0001,z-.0001,p))
}
export function inGarage(x,z,room=false){
  return walkable(x,z,room?tight:blocked)
}

export function garageAccess(outside){
  let below=false,revision=0,feet=blocked,route=tight,outdoor=[],onRamp=[]
  function park(cars){
    // Rebuild only when getting into or out of a car. The static plan
    // remains shared by the route checker and by new free-roam sessions.
    feet=barriers(0,cars)
    route=barriers(.224,cars)
    outdoor=cars.filter(p=>!p.occupied&&!p.below).map(p=>bodyBox(p))
    onRamp=cars.filter(p=>!p.occupied&&p.onRamp).map(p=>bodyBox(p))
    revision++
  }
  function open(x,z,room=false){
    return walkable(x,z,room?route:feet)
  }
  function reset(value=false){below=!!value}
  function height(x,z){
    const hit=onFlight(x,z,below)
    if(hit)return hit.p.height(hit.v)
    return below?deck:outside.groundY(x,z)
  }
  function step(x,z){
    const hit=onFlight(x,z,below)
    if(hit)below=hit.p.height(hit.v)<-.68
    return hit?hit.p.height(hit.v):below?deck:outside.groundY(x,z)
  }
  function free(x,z,fromX=x,fromZ=z,vehicle=false){
    if(!below){
      for(const car of outdoor)if(contains(car,x,z,.226))return false
      if(x< -65||x>101||z< -70||z>81)return outside.free(x,z,fromX,fromZ)
    }
    const hit=onFlight(x,z,below)
    if(hit){
      const {p,u,v}=hit
      if(vehicle||Math.abs(u)>p.half-.29)return false
      const [a,b]=p.local(fromX,fromZ)
      if(below&&b>=p.length&&v<p.length-1.2)return false
      if(!below&&(b>p.cut||Math.abs(a)>p.half&&v>.06))return false
      for(const car of onRamp)if(contains(car,x,z,.226))return false
      return !below||!feet(x,z)
    }
    const source=onFlight(fromX,fromZ,below)
    if(source){
      const {p}=source
      const [,v]=p.local(x,z)
      if(below?v<p.length:v>0)return false
    }
    return below?open(x,z):outside.free(x,z,fromX,fromZ)
  }
  function byLift(x,z){
    const [u,v]=se.local(x,z)
    return Math.abs(u-lift.u)<1.22&&v>lift.front&&v<lift.front+2.17
  }
  function destination(p){
    // A car can have stopped right across a map arrival point. Move the
    // visitor to clear ground beside it, preserving the selected floor.
    if(!revision||!p.below&&!outdoor.length)return p
    const clear=p.below?open:(x,z)=>outside.free(x,z)&&!outdoor.some(b=>contains(b,x,z,.226))
    if(clear(p.x,p.z))return p
    for(let k=1;k<=20;k++)for(let j=0;j<16;j++){
      const x=p.x+.34*k*Math.sin(j*Math.PI/8),z=p.z+.34*k*Math.cos(j*Math.PI/8)
      if(clear(x,z,true)&&!onFlight(x,z,p.below))return {...p,x,z}
    }
    return p
  }
  return {get below(){return below},get revision(){return revision},
    inGarage:open,park,reset,height,step,free,byLift,destination}
}
