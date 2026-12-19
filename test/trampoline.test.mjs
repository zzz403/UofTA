import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRace, record, advanceRace, verifyRun, maxTicks, rate, bytesPerFrame,
  free, flooded, height, DASH, JUMP } from '../src/race.js'
import { pads, cursor, calibration, sweeps, MOUNT, SPRING, TOUCHDOWN, CONTACT, FALL,
  bedHeight, deflection, flight } from '../src/trampoline.js'
import { bounceSound } from '../src/ring-effects.js'
import { start, finish } from '../src/routes.js'
import { right, clean, cutLeft, probe } from '../tools/route-balance.mjs'

const distance=([x,z],[tx,tz])=>Math.hypot(x-tx,z-tz)
const [a,b]=sweeps.map(n=>n/2)
function replay(run) {
  const {s,bytes}=run
  assert.equal(s.state,'win')
  assert.deepEqual(verifyRun(bytes),{ticks:s.tick,metres:Math.round(s.distance)})
  return s.elapsed
}

test('safe landings, mirrored sweeps and tight perfect windows on both beds',()=>{
  for(const [index,sweep] of sweeps.entries()) {
    assert.equal(cursor(0,index),-1)
    assert.equal(cursor(sweep,index),1)
    let perfect=0
    for(let i=0;i<=2*sweep;i++) {
      const target=calibration(i,index), [x,z]=target.landing
      assert.deepEqual(target,calibration(2*sweep-i,index))
      assert.ok(free(x,z,x,z) && !flooded(x,z) && height(x,z)===0)
      assert.ok(distance(pads[index],[x,z])<53)
      if (target.grade===0 && i<sweep) perfect++
      assert.equal(target.chain,index===0 && target.grade===0)
      if (!target.chain) assert.ok(pads.every(p=>distance(p,[x,z])>3))
    }
    assert.equal(perfect,index ? 3 : 5)
  }
})

test('two perfect jumps earn a small lead over a clean lawn run, not a five-second shortcut',()=>{
  const best=probe(right,{presses:[a,b]})
  assert.deepEqual(best.mounts,[0,1])
  const lawn=replay(probe(clean,{crowd:.82,lookahead:.26}))
  const coins=replay(probe(cutLeft))
  const relay=replay(best)
  assert.ok(lawn-relay>0 && lawn-relay<1.6)
  assert.ok(Math.abs(coins-lawn)<1)
  for(const side of [-1,1]) {
    const miss=probe(right,{presses:[a+7*side]})
    assert.deepEqual(miss.mounts,[0])
    const good=probe(right,{presses:[a,b+4*side]})
    const short=probe(right,{presses:[a,b+15*side]})
    assert.ok(replay(miss)>lawn && replay(good)>lawn && replay(short)>good.s.elapsed)
    assert.equal(Math.sign(best.landings[0][0]-good.landings[0][0]),side)
    assert.ok(distance(best.landings[0],finish)<distance(good.landings[0],finish))
  }
})

function onPad(index=0,remaining=maxTicks) {
  const s=createRace(), tape=new Uint8Array(maxTicks*bytesPerFrame)
  ;[s.x,s.z]=pads[index]
  s.tick=maxTicks-remaining
  function step(flags=0,yaw=0) {
    record(tape,s.tick,yaw,0,flags&DASH ? 1 : 0,flags)
    advanceRace(s,tape)
  }
  step()
  assert.ok(s.events&MOUNT)
  return {s,step}
}

test('the player stays on the spring during contact, rises clear and keeps bouncing until launch',()=>{
  const {s,step}=onPad()
  let contacts=0, peaks=0, last=0
  while (s.bounce && s.state==='run') {
    const f=s.bounce
    if (!flight(f)) {
      const sag=deflection(f.tick+f.age-f.entry)
      if (f.tick>=f.entry) {
        // The fabric continues to oscillate under the airborne runner.
        assert.ok(s.air+sag>=bedHeight-1e-6)
        if (s.air<bedHeight) assert.ok(Math.abs(s.air+sag-bedHeight)<1e-6)
      }
      if (s.air>1 && last<=1) peaks++
      assert.ok(Math.abs(s.air-last)<.08)
      last=s.air
    }
    step(f.tick===117 ? JUMP : 0)
    if (s.events&CONTACT) contacts++
    if (s.events&SPRING) {
      assert.ok(Math.abs(s.air-bedHeight)<1e-6)
      break
    }
  }
  assert.ok(contacts>=3 && peaks>=2)
  assert.equal(s.bounce.target.grade,0)
})

test('red on either side or timeout rebounds backwards on both pads and permits another try',()=>{
  for(const [index,sweep] of sweeps.entries()) for(const press of [2,sweep,null]) {
    const {s,step}=onPad(index)
    while (s.bounce && s.state==='run') step(s.bounce.tick===press ? JUMP : 0)
    assert.ok(s.events&TOUCHDOWN)
    assert.ok(s.events&FALL)
    assert.equal(s.air,0)
    assert.equal(s.timer,50-s.tick/rate)
    assert.ok(distance([s.x,s.z],index ? pads[0] : start)<distance(pads[index],index ? pads[0] : start))
    assert.ok(distance([s.x,s.z],finish)>distance(pads[index],finish))
    while (!s.bounce && s.state==='run') step(DASH,Math.atan2(pads[index][0]-s.x,s.z-pads[index][1]))
    assert.equal(s.bounce?.index,index)
  }
})

test('calibration, flight and the transfer never extend the deadline',()=>{
  for(const remaining of [10,100,210]) {
    const {s,step}=onPad(0,remaining)
    while(s.state==='run') step(s.bounce?.tick===a ? JUMP : 0)
    assert.equal(s.state,'late')
    assert.equal(s.timer,0)
    assert.equal(s.bounce.index,remaining===210 ? 1 : 0)
    assert.equal(flight(s.bounce)>0,remaining===100)
  }
})

test('both result sounds are audible, finite and have headroom',()=>{
  for(const cheer of [true,false]) {
    const sound=bounceSound(cheer)
    assert.ok(sound.every(v=>Number.isFinite(v) && Math.abs(v)<.8))
    assert.ok(sound.some(v=>Math.abs(v)>.1))
  }
})
