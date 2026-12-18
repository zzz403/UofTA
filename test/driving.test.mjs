import { test } from 'node:test'
import assert from 'node:assert/strict'
import { automobile, turnWindow } from '../src/city/life/driving.js'
import { examPoint, directions } from '../src/city/life/exam-road.js'

// Individual manoeuvres use the same 60 Hz physics as the three substeps
// per score command. Integration with traffic, parking and server replay is
// exercised by the full laps in activities.test.mjs.
const dt = 1 / 60
function approach(index, left, speed, free = () => true) {
  const driver = automobile(free)
  const bend = directions[index]
  Object.assign(driver, { at: bend.start - left, side: 0.76, turn: index, v: speed })
  let p = examPoint(driver.at, driver.side)
  const step = (r = 0, f = 1, brake = false, sprint = true) => {
    const norm = Math.max(1, Math.hypot(r, f))
    p = driver.step(dt, p.x, p.z, p.yaw, r / norm, f / norm, sprint, brake)
    return p
  }
  return { driver, bend, step }
}

test('at rest the wheel moves but the tyres stay planted, including while braking', () => {
  const { driver: d, step } = approach(0, 120, 0)
  const start = d.at
  for (let n = 0; n < 90; n++) step(1, 0, n > 30)
  assert.equal(d.side, 0.76)
  assert.equal(d.at, start)
  assert.equal(d.v, 0)
  assert.ok(d.steer > 0.35)
  for (let n = 0; n < 15; n++) step(0, 0)
  assert.equal(d.steer, 0)
})

test('an early tap while braking is held, and steering is still live at the apex', () => {
  for (const [i, corner] of directions.entries()) {
    function apex(command) {
      const { driver: d, step } = approach(i, turnWindow(22.6) - 0.2, 22.6)
      for (let j = 0; j < 3; j++) step(corner.sign, -1, true)
      assert.equal(d.committed, true)
      assert.ok(Math.abs(d.steer) < 0.19, 'Wheel at lock before road begins to curve')
      const middle = (corner.start + corner.end) / 2
      for (let j = 0; j < 320 && d.at < middle; j++) {
        step(d.at < corner.start ? 0 : command * corner.sign, 1, d.v > 11.52)
      }
      assert.ok(d.at >= middle)
      assert.ok(d.preview * corner.sign > 0.04)
      const lane = d.side
      for (let j = 0; j < 200 && d.turn === i; j++) step(0, 1)
      assert.equal(d.turn, i + 1)
      assert.equal(d.clean, 1)
      for (let j = 0; j < 35; j++) step()
      assert.ok(Math.abs(d.preview) < 0.004)
      return lane * corner.sign
    }
    const centre = apex(0)
    assert.ok(apex(1) > centre + 0.25, 'Cannot tighten ' + corner.name)
    assert.ok(apex(-1) < centre - 0.61, 'Cannot open ' + corner.name)
  }
})

test('late braking loses speed over several frames, with only one skid per corner', () => {
  for (const [i, bend] of directions.entries()) {
    const { driver: d, step } = approach(i, 39, 22.6)
    let skids = 0,
      previous = examPoint(d.at).yaw
    for (let j = 0; j < 360 && d.turn === i; j++) {
      const v = d.v,
        skid = d.skid
      const p = step(d.at > bend.start - 15 ? bend.sign : 0)
      if (d.skid > skid) skids++
      assert.ok(v - d.v < 0.29, 'Speed discontinuity at ' + d.at)
      const yaw = p.yaw + d.preview
      assert.ok(Math.abs(Math.atan2(Math.sin(yaw - previous), Math.cos(yaw - previous))) < 0.035)
      previous = yaw
    }
    assert.equal(d.turn, i + 1)
    assert.equal(skids, 1)
    assert.equal(d.clean, 0)
    const atExit = d.side
    for (let j = 0; j < 9; j++) step(bend.sign)
    assert.ok(Math.abs(d.side - atExit) < 0.29, 'Held turn pulled vehicle across the exit lane')
    d.reset()
    assert.equal(d.preview, 0)
    assert.equal(d.unwind, 0)
    assert.equal(d.entered, false)
    assert.equal(d.committed, false)
  }
})

test('a wrong direction still stops short of the road and the player can pull away', () => {
  const { driver: d, step, bend } = approach(0, 45, 22.6)
  for (let j = 0; j < 260; j++) {
    const prior = d.v
    step(j > 81 ? -bend.sign : 0)
    assert.ok(prior - d.v < 0.29)
  }
  assert.equal(d.turn, 0)
  assert.ok(d.waiting && d.at < bend.start && d.at > bend.start - 1.1)
  assert.equal(d.v, 0)
  step(bend.sign)
  assert.ok(d.committed && !d.waiting)
  for (let j = 0; j < 250 && d.turn === 0; j++) step()
  assert.equal(d.turn, 1)
})

test('a head-on obstacle still blocks travel; powered steering can creep clear', () => {
  const wall = examPoint(directions[0].start - 103)
  const free = (x, z) => z < wall.z || Math.abs(x - wall.x) > 1.65
  const { driver: d, step } = approach(0, 121, 13, free)
  for (let j = 0; j < 240; j++) step(0, 1, false, false)
  assert.ok(d.bumps > 0 && d.pinned)
  const before = d.at
  assert.ok(before < directions[0].start - 104)
  for (let j = 0; j < 40; j++) step(-1, 0, true)
  assert.ok(Math.abs(d.side - 0.76) < 0.02)
  for (let j = 0; j < 300; j++) step(d.side > 3.24 ? 0 : 1, 1, false, false)
  assert.ok(d.at > before + 8, 'Stopped car could not steer away')
})
