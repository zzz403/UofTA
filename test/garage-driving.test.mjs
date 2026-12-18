import assert from 'node:assert/strict'
import { test } from 'node:test'
import { garageAccess } from '../src/city/landmark/access.js'
import { fleet } from '../src/city/landmark/fleet.js'
import { aisles, columns, deck, parked, ramp, se, chargers } from '../src/city/landmark/plan.js'
import { wayfinding, clearDeck } from '../src/city/landmark/route.js'
import { mobility } from '../src/city/life/mobility.js'
import { findPlace } from '../src/city/places.js'

function session(){
  const nav={free:()=>true,groundY:()=>0}
  const access=garageAccess(nav)
  const cars=fleet(nav,access)
  const traffic={cars:[],claim(){assert.fail('P1 vehicle was assigned to street traffic')}}
  const ride=mobility(traffic,nav,access.free,null,null,cars)
  access.reset(true)
  return {nav,access,cars,ride}
}

test('all 62 cars can leave their bays, stop, disembark and be found at the new position',()=>{
  assert.equal(parked.length,62)
  const original=structuredClone(parked)
  for(let i=0;i<parked.length;i++){
    const {cars,access}=session()
    const p=cars.cars[i],s={}
    const axis=aisles.find(x=>Math.abs(x-p.x)<7)
    const dir=Math.sign(axis-p.x)*Math.sign(p.angle)
    assert.ok(cars.clear(p,p.x,p.z,Math.PI-p.angle),'starting overlap '+i)
    assert.equal(cars.target(p.x+Math.sign(axis-p.x)*3,p.z),p,'unreachable '+i)
    const d=cars.mount(s,p)
    assert.ok(access.inGarage(p.x,p.z))
    for(let t=0;t<210&&Math.abs(axis-s.x)>.1;t++)
      Object.assign(s,d.step(1/60,s.x,s.z,s.yaw,0,dir,false,false))
    assert.ok(Math.abs(s.x-axis)<.11,'blocked car '+i)
    d.stop()
    assert.ok(cars.leave(s,d,access.free),'no door '+i)
    assert.ok(access.free(s.x,s.z))
    assert.ok(!access.free(p.x,p.z))
    assert.equal(cars.target(s.x,s.z),p)
  }
  assert.deepEqual(parked,original)
})

function roundTrip(hz,exitTurn=96){
  const {access,cars,ride}=session()
  const s={...findPlace('P1'),air:0}
  const car=cars.target(s.x,s.z)
  assert.ok(car)
  access.reset(false)
  assert.ok(!cars.target(s.x,s.z),'car selected through lawn')
  access.reset(true)
  assert.equal(ride.action(s.x,s.z),'car')
  assert.ok(ride.use(s)&&ride.motor&&ride.current.p1)
  let height=deck,transitions=0
  // Replay the same sequence of key presses rounded to the nearest
  // frame, including the time subdivision in the free-roam update loop.
  const steps=Math.ceil(1/hz/.032),dt=1/hz/steps
  function drive(ticks,r=0,f=1,brake=false){
    const n=Math.round(ticks*hz/60)*steps
    for(let i=0;i<n;i++){
      ride.step(dt)
      const prev=access.below,x=s.x,z=s.z
      Object.assign(s,ride.current.step(dt,x,z,s.yaw,r,f,false,brake))
      const y=access.step(s.x,s.z)
      assert.ok(Math.abs(height-y)<1.2*dt,'height discontinuity')
      assert.ok(Math.hypot(s.x-x,s.z-z)<7.2*dt,'jump in position')
      if(prev!==access.below)transitions++
      height=y
    }
  }
  drive(83)
  assert.ok(!ride.use(s),'exited at speed')
  drive(96,1)
  drive(373)
  drive(exitTurn,1)
  drive(1629)
  drive(55,0,0,true)
  assert.ok(!access.below&&s.x>104&&height===0)
  assert.ok(ride.use(s)&&!ride.on&&access.free(s.x,s.z))
  assert.ok(!access.free(car.x,car.z))
  ride.step(.4)
  assert.ok(ride.use(s)&&ride.current.car===car)
  assert.ok(ride.current.ringBell())
  drive(70,0,0)
  drive(1430)
  drive(60,0,0,true)
  assert.ok(access.below&&height===deck&&s.x<51,'did not return to the hall')
  assert.equal(transitions,2)
  assert.ok(ride.use(s)&&access.free(s.x,s.z))
  assert.equal(cars.current,null)
}

for(const hz of [24,30,45,60,90,120,144]){
  test('drive out of P1, reboard, turn and return without teleporting at '+hz+' Hz',()=>roundTrip(hz))
}

test('the exit lane catches a right turn released a quarter second early or late',()=>{
  roundTrip(60,81)
  roundTrip(60,111)
})

test('body corners stop at concrete, other cars, posts, the ramp walls and pedestrian doors',()=>{
  const {cars}=session()
  const p=cars.cars[1],other=cars.cars[4]
  const pillar=columns[8]
  for(const point of [[pillar.x,pillar.z],chargers[2],[other.x,other.z],[50.5,15],se.at(0,2),
    [46.44,47],[110,-47]]){
    const [x,z]=point
    assert.ok(!cars.clear(p,x,z,.78),'body accepted at '+point)
  }
  assert.ok(!cars.clear(p,...ramp.at(2.55,13),ramp.angle))
  assert.ok(cars.clear(p,...ramp.at(1.3,13),Math.PI-ramp.angle))
  assert.ok(!cars.clear(p,...ramp.at(1.8,13),Math.PI/2-ramp.angle))
})

test('both doors and reboarding work on the slope across the floor transition',()=>{
  const {access,cars}=session(),car=cars.cars[0],s={}
  for(const u of [-2.12,1.25,2.12])for(const v of [2,5.5,5.8,7,18,30]){
    const [x,z]=ramp.at(u,v)
    for(const yaw of [-ramp.angle,Math.PI-ramp.angle]){
      assert.ok(cars.clear(car,x,z,yaw))
      const driver=cars.mount(s,car)
      Object.assign(s,driver.step(1/60,x,z,yaw,0,0,false,true))
      access.step(x,z)
      assert.equal(access.below,car.below)
      assert.ok(Math.abs(car.height-ramp.height(v))<1e-6)
      assert.ok(cars.leave(s,driver,access.free))
      assert.ok(access.free(s.x,s.z)&&!access.free(x,z))
      assert.equal(cars.target(s.x,s.z),car)
    }
  }
})

test('parking over a map arrival redirects visitors and invalidates the walking route',()=>{
  const {access,cars,nav,ride}=session()
  const guide=wayfinding(nav,access)
  const goal=findPlace('P1'),s={...goal},from={x:22,z:-20,below:true}
  const before=guide(from,goal)
  assert.ok(before)
  assert.ok(ride.use(s))
  const car=ride.current.car
  for(let i=0;i<82;i++)Object.assign(s,ride.current.step(1/60,s.x,s.z,s.yaw,0,1,false,false))
  ride.reset(s.x,s.z,s.yaw)
  assert.ok(!car.occupied&&!ride.on)
  assert.ok(!access.inGarage(goal.x,goal.z))
  const to=access.destination(goal)
  assert.ok(access.inGarage(to.x,to.z)&&to.below)
  const after=guide(from,goal)
  assert.ok(after)
  assert.deepEqual(after.at(-1),[to.x,to.z,1])
  for(let i=1;i<after.length;i++){
    const [x,z]=after[i-1],[u,v]=after[i]
    assert.ok(clearDeck(x,z,u,v,false,access.inGarage))
  }
  assert.equal(cars.cars.length,parked.length)
  assert.ok(session().access.inGarage(goal.x,goal.z))
})
