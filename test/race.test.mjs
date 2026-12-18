import { test } from 'node:test'
import assert from 'node:assert/strict'
import { follow } from './course.mjs'
import { across, paved, finish, start } from '../src/routes.js'
import { inWater, shore } from '../src/pools.js'
import {
  createRace,
  advanceRace,
  verifyRun,
  record,
  flooded,
  free,
  atHall,
  height,
  course,
  rate,
  limit,
  maxTicks,
  bytesPerFrame,
  DASH,
  JUMP,
  CALL,
  PHONE,
} from '../src/race.js'

test('both routes reach the portico, share timing and favour the shorter lawn route', () => {
  const lawn = follow(across),
    ring = follow(paved)
  for (const { s, bytes } of [lawn, ring]) {
    assert.equal(s.state, 'win')
    assert.equal(atHall(s.x, s.z), true)
    assert.ok(s.distance >= Math.hypot(s.x - start[0], s.z - start[1]))
    assert.ok(s.elapsed <= limit)
    assert.equal(s.timer, limit - s.tick / rate)
    assert.ok(s.calls > 0)
    assert.deepEqual(verifyRun(bytes), { ticks: s.tick, metres: Math.round(s.distance) })
  }
  assert.ok(lawn.s.elapsed < ring.s.elapsed)
  assert.ok(lawn.s.distance < ring.s.distance)
  assert.ok(lawn.s.splashes > 0 && lawn.s.perfects > 0)
  assert.equal(ring.s.splashes, 0)
  assert.ok(follow(across, { hop: false }).s.elapsed > lawn.s.elapsed)
  assert.ok(follow(paved, { excuse: false }).s.elapsed > ring.s.elapsed)
})
test('positions, steps, obstructions, origin and finish are consistent', () => {
  assert.equal(atHall(...start), false)
  assert.equal(atHall(...finish), true)
  assert.equal(atHall(0, 0), false)
  assert.ok(height(...start) > 0)
  assert.equal(height(0.78, 3.35), 0)
  assert.ok(free(0, 0, 0, 0))
  assert.ok(!free(119, 0, 119, 0))
  const [x, z] = course.barriers[0]
  assert.ok(!free(x, z, x, z))
  assert.ok(course.barriers.length > 100)
  assert.equal(course.walkers.filter((w) => w[11]).length, 26)
  assert.ok(course.walkers.length > 10 * 26)
  assert.equal(course.rugs.length, 3)
})
test('water trigger matches shore equation, including irregular edges and overlapping pools', () => {
  for (const p of course.pools) {
    for (let i = 0; i < 32; i++) {
      let a = (i * Math.PI) / 16
      let d = shore(p.r, p.phase, a)
      for (let k of [0.995, 1.005]) {
        const x = p.x + d * k * Math.cos(a),
          z = p.z + p.s * d * k * Math.sin(a)
        assert.equal(inWater([p], x, z), k < 1)
        assert.equal(flooded(x, z), inWater(course.pools, x, z))
      }
    }
  }
})
test('timeout cannot be posted, jump lands and calling has a six-second cooldown', () => {
  const s = createRace(),
    tape = new Uint8Array(maxTicks * bytesPerFrame)
  for (let i = 0; i < maxTicks; i++) {
    record(tape, i, 0, 0, 0, CALL | (i === 0 ? JUMP : 0))
    advanceRace(s, tape)
    if (!i) assert.ok(s.air > 0)
    if (i === rate) assert.equal(s.air, 0)
    if (i === 6 * rate - 1) assert.equal(s.calls, 1)
    if (i === 6 * rate) assert.equal(s.calls, 2)
  }
  assert.equal(s.timer, 0)
  assert.equal(s.elapsed, 50)
  assert.equal(s.state, 'late')
  assert.equal(s.distance, 0)
  assert.equal(verifyRun(tape), null)
})
test('diagonal input is normalized, phone costs speed and sprint uses stamina', () => {
  const first = (r, f, flags) => {
    const s = createRace(),
      tape = new Uint8Array(bytesPerFrame)
    record(tape, 0, -Math.PI * 0.5, r, f, flags)
    advanceRace(s, tape)
    return s
  }
  const normal = first(0, 1, 0)
  const sprint = first(0, 1, DASH)
  assert.ok(first(0, 1, PHONE).distance < normal.distance)
  assert.ok(sprint.distance > normal.distance)
  assert.ok(sprint.stamina < normal.stamina)
  assert.ok(first(1, 1, DASH).distance <= 5.98 / rate + 0.000001)
})
test('only a complete valid movement stream ending on the first winning tick is recognized', () => {
  const { bytes } = follow(across)
  for (const bad of [
    undefined,
    {},
    new Uint8Array(),
    bytes.slice(0, -1),
    bytes.slice(0, -5),
    new Uint8Array([...bytes, 1, 1, 1, 1, 1]),
    new Uint8Array(maxTicks * bytesPerFrame + 5),
  ])
    assert.equal(verifyRun(bad), null)
  for (const index of [2, 3, 4]) {
    const corrupt = bytes.slice()
    corrupt[index] = 255
    assert.equal(verifyRun(corrupt), null)
  }
})
