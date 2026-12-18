import assert from 'node:assert/strict'
import { test } from 'node:test'
import { garageAccess } from '../src/city/landmark/access.js'
import { bodyBox } from '../src/city/landmark/bounds.js'
import { roadBed, surfaceSpace } from '../src/city/landmark/chassis.js'
import { fleet } from '../src/city/landmark/fleet.js'
import { mobility } from '../src/city/life/mobility.js'
import { traffic } from '../src/city/life/traffic.js'

test('a street car can turn off St. George, cross grass, park over P1 and be reboarded',()=>{
  const nav={free:()=>true,groundY:()=>0,surface:(x)=>x< -173?2:0}
  const access=garageAccess(nav), cars=fleet(nav,access), road=traffic(cars)
  const ride=mobility(road,nav,access.free,null,null,cars)
  const car=road.cars.find(c=>c.dir<0&&Math.abs(c.z+20)<3)
  const s={x:car.x+1.47,z:car.z,yaw:0,air:0}
  assert.equal(ride.target(s.x,s.z),car)
  assert.ok(ride.use(s))
  assert.equal(ride.current.freeDrive,true)
  assert.equal(road.cars.includes(car),false)
  assert.equal(cars.cars.filter(c=>c===car).length,1)
  function drive(steer,gas,brake=false){
    const dt=1/30
    ride.step(dt)
    Object.assign(s,ride.current.step(dt,s.x,s.z,s.yaw,steer,gas,false,brake))
    access.step(s.x,s.z)
    assert.equal(access.below,false)
  }
  for(let i=0;i<1000&&s.x<5;i++){
    const angle=Math.atan2(Math.cos(s.yaw),Math.sin(s.yaw))
    drive(Math.max(-1,Math.min(1,angle*3)),1)
  }
  assert.ok(s.x>=5&&Math.abs(s.z)<40,'still constrained to a street lane')
  assert.equal(car.surface,0)
  assert.equal(car.height,0)
  for(let i=0;i<40;i++)drive(0,0,true)
  assert.ok(ride.use(s)&&!ride.on)
  assert.equal(access.free(car.x,car.z),false)
  ride.step(.5)
  assert.ok(ride.use(s))
  assert.equal(ride.current.car,car)
  assert.equal(cars.cars.filter(c=>c===car).length,1)
})

test('physical width determines which car fits between the same two walls',()=>{
  const nav={groundY:()=>0,surface:()=>0,nearbyWalls:()=>[-.935,.935].map(x=>({
    a:x,b:-3,c:x,d:3,d2:36,r:.25
  }))}
  const fits=surfaceSpace(nav)
  assert.equal(fits(bodyBox({type:2},0,0,0)),true)
  assert.equal(fits(bodyBox({type:1},0,0,0)),false)
  assert.equal(fits(bodyBox({type:2},0,0,.15)),false)
})

test('wheel contacts clear a low kerb and a smooth slope but stop at a high centre ridge',()=>{
  const car=bodyBox({type:0},0,0,0)
  const ground=groundY=>roadBed({groundY},car,true)
  assert.equal(ground((x,z)=>z<0?.1:0),true)
  assert.equal(ground((x,z)=>.72+.16*z+.08*x),true)
  assert.equal(ground((x,z)=>Math.abs(z)<.21?.22:0),false)
  assert.equal(ground((x,z)=>z< -1.85?.34:0),false)
})
