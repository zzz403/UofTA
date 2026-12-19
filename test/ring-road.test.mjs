import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRace, advanceRace, record, verifyRun, rate, maxTicks, bytesPerFrame,
  free, DASH, CALL, traction } from '../src/race.js'
import { nearHelper, COIN, HUG, LAND, THROW, helper, loonies } from '../src/ring-road.js'
import { start, finish, paved, across } from '../src/routes.js'
import { follow } from './course.mjs'

// Use only player controls, including on the approach to the helper.
function run(fare) {
  const tape = new Uint8Array(maxTicks * bytesPerFrame)
  const s = createRace()
  const route = paved.slice(0, 7).concat([helper])
  if (fare < 2) route[5] = [65.5, 35]
  if (!fare) route[3] = [76, 5]
  let next = 1, taken = 0, launch = 0, landed = null
  while (s.state === 'run') {
    const [x,z] = landed ? finish : route[next]
    const yaw = Math.atan2(x-s.x, s.z-z)
    const use = nearHelper(s) || (!s.cool && traction(s,Math.sin(yaw),-Math.cos(yaw)) < .64)
    record(tape, s.tick, yaw, 0, 1, DASH | (use ? CALL : 0))
    if (!landed && next+1 < route.length && Math.hypot(s.x-x,s.z-z) < .215) next++
    advanceRace(s,tape)
    if (s.events & COIN) taken++
    if (s.events & HUG) {
      assert.equal(s.toss.fare,fare)
      assert.equal(s.coins,0)
    }
    if (s.toss?.age === 36) {
      // At the embrace the camera must point at the helper, not into the lawn.
      const dx = helper[0] - s.x, dz = helper[1] - s.z
      assert.ok(dx*Math.sin(s.yaw) - dz*Math.cos(s.yaw) > .68)
    }
    if (s.events & THROW) launch++
    if (s.events & LAND) {
      landed = [s.x,s.z]
      assert.ok(free(...landed,...landed))
      assert.equal(s.air,0)
      assert.equal(s.timer,50-s.tick/rate)
      if (!fare) break
    }
  }
  assert.equal(taken,fare)
  assert.equal(launch,1)
  assert.ok(landed)
  const bytes = tape.slice(0,s.tick*bytesPerFrame)
  if (fare) {
    assert.equal(s.state,'win')
    assert.deepEqual(verifyRun(bytes), { ticks:s.tick, metres:Math.round(s.distance) })
  } else assert.equal(verifyRun(bytes),null)
  return { s, landed }
}

test('two loonies beat the lawn, one gives a shorter throw and both replay', t => {
  const full = run(2), short = run(1), lawn = follow(across)
  t.diagnostic([full,short,lawn].map(r => r.s.elapsed.toFixed(2)).join(' / '))
  assert.ok(full.s.tick < lawn.s.tick)
  // The ordinary paved approach should still require a run after landing.
  assert.ok(full.s.elapsed > 30 && full.s.elapsed < 35)
  assert.ok(full.s.tick < short.s.tick)
  const left = ([x,z]) => Math.hypot(x-finish[0],z-finish[1])
  assert.ok(left(full.landed) < left(short.landed))
})

test('an empty hand goes back to Gerstein with the clock still running', () => {
  const {s,landed} = run(0)
  assert.deepEqual(landed,start)
  assert.ok(s.timer > 0 && s.timer < 30)
  assert.equal(s.paid,0)
})

test('a sprint stops outside the helper from every side and E still brings the camera in', () => {
  for (let i=0;i<8;i++) {
    const angle=i*Math.PI/4
    const s=createRace(), tape=new Uint8Array(120*bytesPerFrame)
    s.x=helper[0]-1.6*Math.sin(angle)
    s.z=helper[1]+1.6*Math.cos(angle)
    const distance=()=>Math.hypot(s.x-helper[0],s.z-helper[1])
    for (let t=0;t<60;t++) {
      record(tape,s.tick,angle,0,1,DASH)
      advanceRace(s,tape)
      assert.ok(distance()>=.9)
    }
    assert.ok(nearHelper(s))
    for (let t=0;t<36;t++) {
      record(tape,s.tick,angle,0,1,t===0 ? CALL : 0)
      advanceRace(s,tape)
      assert.ok(distance()>.68)
    }
    assert.ok(distance()<.7)
  }
})

test('each coin is unique, talking is explicit and ignores the crowd cooldown', () => {
  const s = createRace(), tape = new Uint8Array(maxTicks*bytesPerFrame)
  const tick = flags => {
    record(tape,s.tick,0,0,0,flags)
    advanceRace(s,tape)
  }
  ;[s.x,s.z] = loonies[1]
  tick(0)
  tick(0)
  assert.equal(s.coins,1)
  ;[s.x,s.z] = helper
  tick(0)
  assert.equal(s.toss,null)
  s.cool = 5
  tick(CALL)
  assert.equal(s.toss.fare,1)
  while (s.toss) tick(CALL)
  ;[s.x,s.z] = helper
  tick(CALL)
  assert.equal(s.toss,null)
  assert.equal(createRace().picked,0)
})

test('a throw cannot extend the 50 second deadline', () => {
  const s = createRace(), tape = new Uint8Array(maxTicks*bytesPerFrame)
  ;[s.x,s.z] = helper
  s.tick = maxTicks-1
  record(tape,s.tick,0,0,0,CALL)
  advanceRace(s,tape)
  assert.equal(s.state,'late')
  assert.equal(s.timer,0)
})

test('each throw adds one full camera turn and settles before landing', async () => {
  const { turnInAir } = await import('../src/ring-effects.js')
  const { windup, beginToss } = await import('../src/ring-road.js')
  for (const coins of [0, 1, 2]) {
    const s = createRace()
    s.coins = coins
    beginToss(s)
    const f = s.toss
    let last = 0
    for (f.age = 0; f.age <= windup + f.ticks; f.age++) {
      const angle = Math.abs(turnInAir(f, false))
      assert.equal(Math.abs(turnInAir(f, true)), 0)
      if (f.age <= windup) assert.equal(angle, 0)
      assert.ok(angle >= last && angle-last < .12)
      if (f.age >= windup + f.ticks*.9) assert.equal(angle, 2*Math.PI)
      last = angle
    }
  }
})

test('the helper has three distinct voice and facial reactions', async () => {
  const { helperVoice, expression, voiceRate } = await import('../src/ring-effects.js')
  const { windup } = await import('../src/ring-road.js')
  const levels = []
  for (const fare of [0,1,2]) {
    const sound = helperVoice(fare)
    const step = voiceRate / rate
    assert.equal(sound.length, windup*step)
    assert.ok(sound.every(v => Number.isFinite(v) && Math.abs(v) < 1))
    let peaks = 0, last = 0
    for (let age = 0; age < windup; age++) {
      const jaw = expression({fare,age})
      if (jaw > .3 && last <= .3) peaks++
      if (jaw > .3) assert.ok(sound.subarray(age*step,(age+1)*step).some(v => Math.abs(v) > .01))
      last = jaw
    }
    assert.equal(peaks, fare === 2 ? 3 : 2)
    levels.push(sound.reduce((n,v) => n+v*v,0))
  }
  assert.ok(levels[2] > 2*levels[1])
})
