import { inside } from '../data.js'
import { bodyBox, contains, overlaps, hitsPost } from './bounds.js'
import { axle, fence, incline, roadBed, surfaceSpace } from './chassis.js'
import { deck, hall, lowerWalls, connections, tunnel, ramp, columns, chargers, bays,
  parked, payStations, bikeRoom, machines, stops } from './plan.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const approach=(v,target,rate)=>v+clamp(target-v,-rate,rate)

// At the S bend a keyboard driver can hold the accelerator and release
// steering to follow the right lane. The two paths use the actual pairs
// of wall endpoints and join the curve of the paved approach at grade.
const lane=t=>tunnel.sections.map(([[x,z],[a,b]])=>[x+(a-x)*t,z+(b-z)*t])
const outbound=[[29,-63.3],...lane(.68).reverse(),ramp.at(1.35,6),ramp.at(1.25,0),
  [99,-61.79],[117,-61.4],[121,-61.4],[132,-63.3],[142,-67.6]]
const inbound=[[142,-69.5],[132,-65.67],[121,-63],[108,-63.25],[103,-63.47],[98.5,-63.95],
  ramp.at(-1.21,0),ramp.at(-1.21,6),...lane(.32),[36,-66.1]]
function onExitLane(x,z,east,below,onRamp){
  // Start aligning an eastbound car before its nose reaches the corner
  // at (42, -60). Keep free steering for the last north–south aisle.
  if(onRamp)return true
  if(!below)return x>=94&&x<=119&&Math.abs(z+62.2)<3.1&&Math.abs(east)>.83
  return z>= -69&&z<= -51&&(x>=42||x>=31&&z<= -59&&east>=.82)
}
function followBend(x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const path=s>=0?outbound:inbound
  x-=axle*s
  z+=axle*c
  let best=Infinity,index=0,fraction=0
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
    const d=(x-a-t*dx)**2+(z-b-t*dz)**2
    if(d<best){best=d;index=i;fraction=t}
  }
  let ahead=3.86
  for(let j=index;j<path.length;j++){
    const [a,b]=path[j-1],[u,v]=path[j],dx=u-a,dz=v-b
    const length=Math.hypot(dx,dz)
    const t=fraction+ahead/length
    if(t<=1){
      const right=(a+dx*t-x)*c+(b+dz*t-z)*s
      const front=(a+dx*t-x)*s-(b+dz*t-z)*c
      if(front<1.16)return 0
      return clamp(Math.atan(5.36*right/(front*front+right*right))/.685,-1,1)
    }
    ahead-=(1-fraction)*length
    fraction=0
  }
  return 0
}

function limits(nav){
  const walls=lowerWalls.map(([a,b])=>fence(a,b))
  for(const k of connections)if(k!==tunnel)walls.push(fence(...k.sections.at(-1)))
  for(const [x,z,w,d] of [bikeRoom,...machines])walls.push({x,z,w:w/2+.12,d:d/2+.12,c:1,s:0})
  const poles=columns.map(({x,z})=>[x,z,.322])
  for(const [x,z] of chargers){
    poles.push([x,z,.24],[x,z+1.4,.098],[x,z-1.4,.098])
  }
  for(const {x,z,s,accessible} of bays)if(accessible)poles.push([x+s*2.44,z-s*.462,.083])
  for(const [x,z] of payStations)poles.push([x,z,.439])
  for(const s of [-1,1])poles.push([...ramp.at(s*(ramp.half+.184),-.56),.16])

  const surface=surfaceSpace(nav)
  return (box,below,v)=>{
    const {x,z}=box
    if(v===null){
      if(!below)return surface(box)
      if(!inside(x,z,hall)&&!inside(x,z,tunnel.outline))return false
    }else if(v<2.56&&!surface(box))return false
    for(const p of walls)if(overlaps(box,p))return false
    for(const [x,z,r] of poles)if(hitsPost(box,x,z,r))return false
    // Rubber wheel stops are low enough for bumper overhang.
    if(x<49&&z> -51&&z<34){
      const wheels={...box,d:1.53}
      for(const [a,b] of stops){
        if(Math.abs(a-x)>2.3||Math.abs(b-z)>3)continue
        if(overlaps(wheels,{x:a,z:b,w:.077,d:.91,c:1,s:0}))return false
      }
    }
    return true
  }
}

function position(nav,car,x,z,yaw){
  const v=incline(x,z)
  car.x=x
  car.z=z
  car.angle=Math.PI-yaw
  car.box=bodyBox(car,x,z,yaw)
  car.onRamp=v!==null
  if(car.onRamp){
    car.height=ramp.height(v)
    car.below=car.height<-.68
    const grade=(ramp.height(v+axle)-ramp.height(v-axle))/(2*axle)
    car.slopeX=ramp.s*grade
    car.slopeZ=ramp.c*grade
  }else if(car.below){
    car.height=deck
    car.slopeX=car.slopeZ=0
  }else{
    Object.assign(car,roadBed(nav,car.box))
  }
  car.onExitLane=onExitLane(x,z,car.box.s,car.below,car.onRamp)
  car.grade=car.slopeX*car.box.s-car.slopeZ*car.box.c
  car.bank=car.slopeX*car.box.c+car.slopeZ*car.box.s
  car.surface=car.below||car.onRamp?null:nav.surface?.(x,z)
  if(car.dir){
    car.yaw=car.angle
    car.cos=-car.box.c
    car.sin=car.box.s
  }
  return car
}

export function fleet(nav,access){
  const cars=parked.map(p=>position(nav,{...p,p1:true,below:true},p.x,p.z,Math.PI-p.angle))
  const fits=limits(nav)
  let current=null,traffic=null
  function clear(car,x,z,yaw){
    const box=bodyBox(car,x,z,yaw),v=incline(x,z)
    if(!fits(box,car.below,v))return false
    const y=v!==null?ramp.height(v):car.below?deck:0
    for(const other of cars){
      if(other===car||Math.abs(other.x-x)>5.2||Math.abs(other.z-z)>5.2)continue
      if(Math.abs(other.height-y)>1.8)continue
      if(overlaps(box,other.box))return false
    }
    if(traffic&&y> -1.8)for(const other of traffic.cars){
      if(other===car||Math.abs(other.x-x)>5.2||Math.abs(other.z-z)>5.2)continue
      if(overlaps(box,bodyBox(other,other.x,other.z,Math.PI-other.yaw)))return false
    }
    return true
  }
  function target(x,z){
    const y=access.height(x,z)
    let best=null,range=3.48
    for(const p of cars){
      if(Math.abs(p.x-x)>range||Math.abs(p.z-z)>range)continue
      if(p.occupied||Math.abs(y-p.height)>.68)continue
      const d=Math.hypot(p.x-x,p.z-z)
      if(d>range)continue
      let reachable=true
      for(let k=.13;k<d;k+=.13){
        const a=x+(p.x-x)*k/d,b=z+(p.z-z)*k/d
        if(contains(p.box,a,b,.23))break
        if(!access.free(a,b,x,z)){reachable=false;break}
      }
      if(reachable){best=p;range=d}
    }
    return best
  }
  function release(p){
    p.occupied=false
    current=null
    access.park(cars)
  }
  function leave(s,vehicle,free){
    const {car}=vehicle
    const {x,z,c,s:sin,w,d}=car.box
    // Try either door, then a point in front or behind if both sides
    // are boxed in. Check the whole path from the edge of the body.
    for(const shift of [0,-.57,.68,-1.34,1.34])for(const side of [-1,1]){
      const a=x+c*side*(w+.46)+shift*sin,b=z+sin*side*(w+.46)-shift*c
      if(!free(a,b,x,z)||!free(a-c*side*.27,b-sin*side*.27,x,z))continue
      s.x=a;s.z=b
      release(car)
      access.step(a,b)
      return true
    }
    for(const end of [-1,1]){
      const a=x+sin*end*(d+.49),b=z-c*end*(d+.49)
      if(!free(a,b,x,z)||!free(a-sin*end*.28,b+c*end*.28,x,z))continue
      s.x=a;s.z=b
      release(car)
      access.step(a,b)
      return true
    }
    return false
  }
  function mount(s,car){
    // Transfer a moving car exactly once. A parked street car then lives
    // in the same collision grid, map and instance list as a P1 car.
    if(!cars.includes(car)){
      traffic.take(car)
      car.below=false
      position(nav,car,car.x,car.z,Math.PI-car.yaw)
      cars.push(car)
    }
    car.occupied=true
    current=car
    access.park(cars)
    access.reset(car.below)
    s.x=car.x;s.z=car.z;s.yaw=Math.PI-car.angle
    return driver(nav,car,clear)
  }
  return {cars,clear,target,mount,leave,release,connect(road){traffic=road},
    get below(){return access.below},get current(){return current}}
}

// Both sources use the same bicycle model in free roam. Timed runs still
// use their original centreline and replay rules in life/driving.js.
function driver(nav,car,clear){
  let reverse=0,pivot=0
  const d={car,motor:true,freeDrive:true,p1:!!car.p1,v:0,lean:0,steer:0,impact:0,braking:false,
    grade:Math.atan(car.grade),bank:Math.atan(car.bank),
    ring:0,turning:0,blocked:0,stop,ringBell,step,get rear(){return reverse>.23||d.v<-.03}}
  function stop(){
    d.v=d.steer=d.lean=d.ring=d.impact=d.blocked=reverse=0
    d.braking=false
  }
  function ringBell(){
    if(d.turning||d.ring>.12)return false
    if(Math.abs(d.v)>1.1){d.ring=.67;return true}
    pivot=Math.PI-car.angle
    for(let i=1;i<=60;i++)if(!clear(car,car.x,car.z,pivot+Math.PI*i/60)){
      d.blocked=.39
      return false
    }
    stop()
    d.turning=1
    return true
  }
  function step(dt,x,z,yaw,r,f,sprint,brake){
    d.ring=Math.max(0,d.ring-dt)
    d.impact=Math.max(0,d.impact-dt)
    d.blocked=Math.max(0,d.blocked-dt)
    if(d.turning){
      d.turning=Math.max(0,d.turning-dt/1.04)
      const t=1-d.turning
      yaw=pivot+Math.PI*t*t*(3-2*t)
    }else{
      if(car.onExitLane&&Math.abs(r)<.07&&f>.05&&!brake&&d.v>=0)r=followBend(x,z,yaw)
      d.steer=approach(d.steer,clamp(r,-1,1),dt*(Math.abs(r)<.1?5.7:3.9))
      const turn=d.steer,request=clamp(f,-1,1)
      d.braking=brake||d.v*request<-.01
      if(request<-.16&&d.v<=.001&&!brake)reverse+=dt
      else reverse=0
      const onGrade=car.onRamp||car.x>49&&car.x<64&&car.below
      const grass=car.surface===0||car.surface===6||car.surface===7
      const road=car.surface===1||car.surface===2||car.surface===10
      const top=onGrade?2.78:car.below?sprint?6.5:4.7:car.onExitLane?sprint?8.33:5.7:
        road?sprint?20:14.5:grass?sprint?10.4:7.6:sprint?12:8.4
      const goal=d.braking?0:request>.05?top*request*(1-.31*Math.abs(turn)):reverse>.23?2.76*request:0
      const rate=brake?9.8:d.braking?7.4:goal===0?grass?3.8:2.32:goal<0?2.41:road?5.42:3.41
      d.v=approach(d.v,goal,rate*dt)
      const distance=d.v*dt
      // Limit yaw rate on faster stretches while preserving full lock
      // in a bay. A key press still steers through an arbitrary angle.
      const angle=Math.min(.685,Math.atan(3.48/Math.max(1,Math.abs(d.v))))
      const n=Math.ceil(Math.abs(distance)/.075)
      for(let i=0;i<n;i++){
        const ds=distance/n
        const next=yaw+ds*Math.tan(turn*angle)/(2*axle)
        const mid=(next+yaw)/2
        const a=x+ds*Math.sin(mid)+axle*(Math.sin(next)-Math.sin(yaw))
        const b=z-ds*Math.cos(mid)-axle*(Math.cos(next)-Math.cos(yaw))
        if(!clear(car,a,b,next)){
          if(Math.abs(d.v)>1.42)d.impact=.34
          d.v=0
          d.braking=true
          break
        }
        x=a;z=b;yaw=next
      }
    }
    position(nav,car,x,z,yaw)
    d.lean+=(d.steer*Math.min(.061,d.v*d.v*.0037)-d.lean)*(1-Math.exp(-dt*6.9))
    const spring=1-Math.exp(-dt*14)
    d.grade+=(Math.atan(car.grade)-d.grade)*spring
    d.bank+=(Math.atan(car.bank)-d.bank)*spring
    return {x,z,yaw}
  }
  return d
}
