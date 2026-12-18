import { walking } from '../src/city/walking.js'
import { directions, examPoint, parkDistance, entrance } from '../src/city/life/exam-road.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { inflateSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { tracks, trackById } from '../src/tracks.js'
import { DASH, PHONE, CALL, JUMP, record, bytesPerFrame, runnerState, advanceRunner } from '../src/race.js'
import {
  advanceTrial,
  createTrial,
  verifyTrial,
  PASS,
  PICKUP,
  USE,
  BELL,
  BOARD,
  PARK,
  CLEAN,
  DENIED,
} from '../src/trials.js'
import { bicycle } from '../src/city/life/cycling.js'
import { traffic, cycleX, roadX, laneX, junctions, light } from '../src/city/life/traffic.js'
import { startPen, papers, flock } from '../src/city/life/flock.js'
import { places } from '../src/city/places.js'
import { guidebook } from '../src/city/notes.js'
import { sites, anchor, visible } from '../src/city/life/sightline.js'
import { decodeBlocks, inside, pairs } from '../src/city/data.js'
import { drive } from './trial-driver.mjs'

const asset = (id) => readFileSync(new URL('../assets/' + id + '.bin', import.meta.url))
const bytes = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const trials = tracks.slice(1)
const data = JSON.parse(inflateSync(asset('streets')))

test('the picker, race settings and score IDs agree on the three events', () => {
  assert.deepEqual(
    tracks.map((t) => t.id),
    ['classic', 'george', 'exam'],
  )
  for (const id of ['goose', 'leaves', 'arch', 'vic']) assert.equal(trackById(id), undefined)
  assert.equal(tracks[0].version, 'rain-1-2f189389ea55')
  assert.deepEqual(tracks.map((t) => t.version), [tracks[0].version, 'sg2-george', 'sg3-exam'])
  assert.equal(new Set(tracks.map((t) => t.version)).size, tracks.length)
  assert.equal(trackById('george').gates.length, 1)
  assert.doesNotMatch(trackById('george').article.join(' '), /bike|car|骑|车/i)
  for (const t of trials) assert.ok(t.rate * t.seconds <= 3000)
})

function button(s, tape, f = 0, flags = 0, yaw = s.yaw, r = 0) {
  record(tape, s.tick, yaw, r, f, flags)
  advanceTrial(s, tape)
}
const tapeFor = (t) => new Uint8Array(t.rate * t.seconds * bytesPerFrame)

test('finish on foot, on a roadside bike, in a passing car, and through the exam doors', () => {
  for (const kind of ['foot', 'bike', 'car', 'exam']) {
    const t = trackById(kind === 'exam' ? 'exam' : 'george')
    let gates = 0,
      boosts = 0,
      boarded = 0,
      clean = 0
    const { s, tape } = drive(
      t,
      (f) => {
        if (f.events & PASS) gates++
        if (f.events & PICKUP) boosts++
        if (f.events & BOARD) boarded++
        if (f.events & CLEAN) clean++
        if (f.events & PARK) {
          assert.equal(f.vehicle, null)
          assert.ok(f.road.cars.some((c) => c.parked))
          assert.ok(f.driver.at >= parkDistance - 12.8)
        }
      },
      kind,
    )
    assert.equal(s.state, 'win', kind)
    assert.ok(s.elapsed > 0 && s.timer > 0)
    assert.equal(s.gate, t.gates.length)
    assert.equal(s.foot, !!t.exam || kind === 'foot')
    assert.equal(boarded, kind === 'foot' ? 0 : 1)
    if (t.exam) {
      assert.equal(gates, 4)
      assert.ok(clean > 0 && clean <= 4)
      assert.equal(clean, s.driver.clean)
      assert.ok(s.footMetres > 1 && s.carMetres > 1990 && s.parkedAt < s.elapsed)
      assert.ok(Math.hypot(s.x - entrance[0], s.z - entrance[1]) <= 1.38)
    } else {
      assert.equal(gates, 0)
      assert.equal(s.boosts, boosts)
      assert.ok(boosts && boosts <= t.boosts.length)
      assert.ok(s.z <= t.path.at(-1)[1])
      assert.ok(s[kind === 'bike' ? 'cycleMetres' : kind + 'Metres'] > 500)
    }
    assert.deepEqual(verifyTrial(t, tape), { ticks: s.tick, metres: Math.round(s.distance) })
    assert.equal(verifyTrial(t, tape.slice(0, -bytesPerFrame)), null)
    assert.equal(verifyTrial(t, new Uint8Array([...tape, ...tape.subarray(0, bytesPerFrame)])), null)
    for (const [offset, value] of [
      [4, t.open ? 32 : USE],
      [2, 255],
      [3, 255],
      [2, 254],
    ]) {
      const bad = tape.slice()
      bad[offset] = value
      if (value === 254) bad[3] = 254
      assert.equal(verifyTrial(t, bad), null)
    }
  }
})

test('held turn keys work with discrete lane changes, with or without Shift', () => {
  const t = trackById('exam')
  // Keep each digital input for 200–400 ms, including through the whole
  // corner. The driver sees no steering correction from a synthetic yaw.
  for (const [interval, dash] of [
    [4, DASH],
    [6, 0],
    [8, DASH],
  ]) {
    const s = createTrial(t),
      tape = tapeFor(t)
    let steer = 0,
      brake = false
    while (s.state === 'run') {
      const d = s.driver
      if (!s.vehicle) {
        steer = 0
        brake = false
      } else if (s.tick % interval === 0) {
        const bend = directions[d.turn]
        const left = bend ? bend.start - d.at : Infinity
        const ahead = s.road.cars.some((c) => c.dir === 1 && c.at - d.at > -5.6 && c.at - d.at < 23)
        const delta = (ahead ? -1.04 : 0.66) - d.side - d.slide * 0.155
        steer = left < 13 ? bend.sign : Math.abs(delta) > 0.32 ? Math.sign(delta) : 0
        brake = (left < 21 && d.v > 11.18) || parkDistance - d.at < 17
      }
      const keys = dash | (brake ? JUMP : 0) | (!s.vehicle && s.cool <= 0 ? CALL : 0)
      button(s, tape, 1, keys, s.yaw, steer)
    }
    assert.equal(s.state, 'win', 'held key interval ' + interval)
    assert.equal(s.driver.turn, 4)
    assert.equal(s.returns, 0)
    assert.ok(s.parkedAt > 0 && s.footMetres > 1)
    const submitted = tape.slice(0, s.tick * bytesPerFrame)
    assert.equal(verifyTrial(t, submitted)?.ticks, s.tick)
  }
})

test('approaching a slower car does not make it brake for the driver behind it', () => {
  const s = createTrial(trackById('exam'))
  const leading = s.road.cars.find((c) => c.dir === 1)
  const trailing = s.road.cars.find((c) => c.dir === -1)
  const at = leading.at
  const player = { at: at - 4.65, side: leading.offset }
  s.road.step(1 / 60, s.x, s.z, false, true, player)
  assert.ok(leading.at > at && leading.speed > 7)
  const start = trailing.offset
  for (let i = 0; i < 20; i++) {
    player.at = trailing.at - 18
    player.side = -1.35
    s.road.step(1 / 60, s.x, s.z, false, true, player)
  }
  assert.ok(trailing.offset < start && trailing.offset >= -3.46)
})

test('the street includes both pavements, two boost strips per location and no intermediate gates', () => {
  const t = trackById('george')
  for (const sign of [-1, 1]) {
    const s = createTrial(t)
    const tape = tapeFor(t)
    let clear = 0
    for (let z = -381; z <= 171; z++) {
      if (s.free(roadX(z) + 9 * sign, z, 0, 0)) clear++
      assert.ok(!s.free(roadX(z) + 21 * sign, z, 0, 0))
    }
    assert.ok(clear > 510)
    const [x, z] = t.path[t.boosts[0]]
    s.x = x + sign * 1.89
    s.z = z
    button(s, tape)
    assert.ok(s.events & PICKUP)
    button(s, tape)
    assert.equal(s.boosts, 1)
    assert.ok(s.boost > 0)
    s.z = t.path.at(-1)[1] + 0.07
    s.x = roadX(s.z) + sign * 8.3
    button(s, tape, 1, DASH, 0)
    assert.equal(s.state, 'win')
  }
})

test('resets never gain distance, cost two seconds, and cannot bypass a turn or the clock', () => {
  for (const t of trials) {
    const s = createTrial(t),
      tape = tapeFor(t)
    assert.ok(!s.free(12000, 12000, s.x, s.z))
    for (let i = 0; i < 4 * t.rate; i++) button(s, tape, 1, DASH)
    const before = t.exam ? s.driver.at : -s.z
    button(s, tape, 0, PHONE)
    assert.ok((t.exam ? s.driver.at : -s.z) <= before)
    const pos = [s.x, s.z]
    assert.equal(s.freeze, 2 * t.rate - 1)
    while (s.freeze) button(s, tape, 1, DASH)
    assert.deepEqual([s.x, s.z], pos)
    assert.equal(s.elapsed, 6)
    assert.equal(s.returns, 1)
    assert.equal(s.boost, 0)
    while (s.state === 'run') button(s, tape, t.exam ? 1 : 0, DASH)
    assert.equal(s.state, 'late')
    assert.equal(s.gate, 0)
    assert.equal(verifyTrial(t, tape), null)
  }
})

test('shared 60 Hz foot motion, jumps, moving classmates, puddles, barriers and excuse-me', () => {
  const t = trackById('george'),
    s = createTrial(t),
    tape = tapeFor(t)
  const classic = runnerState(s.x, s.z, 0, t.seconds, [])
  const course = { free: () => true, wet: () => false, bonus: 0 }
  for (let n = 0; n < 11; n++) {
    button(s, tape, 1, DASH | JUMP | CALL)
    for (let j = 0; j < 3; j++) advanceRunner(classic, tape, n * bytesPerFrame, course)
    for (const k of ['air', 'stamina', 'speed', 'phase', 'calls', 'cool', 'z'])
      assert.equal(s[k], classic[k], k)
  }
  assert.ok(s.air > 0.5 && s.calls === 1)
  for (const event of trials) {
    const state = createTrial(event)
    assert.ok(state.people.filter((p) => p.pts).length > 60)
    assert.ok(state.pools.length >= 25 && state.blocks.length >= 65)
    const block = state.blocks.find((b) => b.kind === 'drum')
    assert.equal(state.free(block.x, block.z, block.x + 2, block.z), false)
    const pool = state.pools[0]
    assert.ok(state.wet(pool.x, pool.z))
  }
  const test = createTrial(t),
    p = test.pools[0]
  test.x = p.x
  test.z = p.z
  button(test, tape)
  assert.ok(test.soak > 1 && test.splashes === 1)
  const person = test.people.find((p) => !p.pts)
  test.x = person.x
  test.z = person.z + 0.96
  button(test, tape, 0, 0, 0)
  assert.ok(!test.free(person.x, person.z, test.x, test.z))
  button(test, tape, 0, CALL, 0)
  assert.ok(person.timer > 0)
})

test('B only takes a nearby vehicle. The same bicycle stays where it is left', () => {
  const t = trackById('george'),
    s = createTrial(t),
    tape = tapeFor(t)
  const g = s.garage,
    n = g.bikes.length,
    stand = g.stands[0]
  assert.equal(g.action(s.x, s.z), '')
  button(s, tape, 0, USE)
  assert.equal(s.vehicle, null)
  for (let i = 0; i < 26; i++) button(s, tape, 1, DASH)
  assert.equal(g.action(s.x, s.z), 'bike')
  button(s, tape, 0, USE)
  assert.equal(g.carried, g.bikes[0])
  assert.equal(g.current, s.vehicle)
  assert.ok(!s.free(g.rings[0].x, g.rings[0].z, stand.x - 1, stand.z))
  for (let i = 0; i < 2 * t.rate; i++) button(s, tape, 1, DASH)
  const v = s.speed
  button(s, tape, 1, CALL | DASH)
  assert.ok(s.events & BELL)
  button(s, tape, 1, CALL)
  assert.equal(s.events & BELL, 0)
  for (let i = 0; i < t.rate; i++) button(s, tape, 1, JUMP | DASH)
  assert.ok(s.vehicle.braking && s.speed < 0.5 && v > 6)
  const bike = g.carried
  button(s, tape, 0, USE)
  assert.ok(s.foot && !s.vehicle && !g.carried)
  assert.ok(Math.hypot(bike.x - s.x, bike.z - s.z) < 2.31)
  assert.equal(g.bikes.length, n)
  assert.ok(Math.hypot(bike.x - stand.x, bike.z - stand.z) > 4)
  assert.ok(!s.free(bike.x, bike.z, s.x, s.z))
  for (let i = 0; i < t.rate; i++) button(s, tape)
  button(s, tape, 0, USE)
  assert.equal(g.carried, bike)
})

test('ringing and both wheels respect obstruction even at full speed', () => {
  const nav = { surface: () => 4, groundY: () => 0 }
  const bike = bicycle(nav, (_x, z) => z > -7)
  assert.equal(bike.ringBell(), false)
  bike.mount(0)
  assert.ok(bike.ringBell())
  assert.equal(bike.ringBell(), false)
  let z = 0
  for (let i = 0; i < 115; i++) {
    z = bike.step(1 / 30, 0, z, 0, 0, 1, true, false).z
    assert.ok(z > -7)
  }
  assert.ok(z < -5.9 && bike.v < 1)
  bike.reset()
  assert.equal(bike.on, false)
})

test('a southbound driver can turn, accelerate, brake to a stop, exit and see the parked car', () => {
  const t = trackById('george'),
    s = createTrial(t),
    tape = tapeFor(t)
  // Approach a southbound car at the beginning of St. George Street.
  for (let i = 0; i < 75 && s.garage.action(s.x, s.z) !== 'car'; i++) {
    const p = s.road.cars.find((c) => c.dir === 1 && Math.abs(c.z - 163) < 24)
    button(s, tape, 1, DASH, Math.atan2(p.x - s.x, s.z - p.z))
  }
  button(s, tape, 0, USE)
  const v = s.vehicle
  assert.ok(v?.motor && v.car.occupied && v.dir === 1)
  const start = s.z
  button(s, tape, 0, CALL)
  assert.ok(v.turning)
  for (let i = 0; i < 22; i++) button(s, tape)
  assert.ok(Math.abs(s.z - start) < 1e-6)
  assert.equal(v.dir, -1)
  for (let i = 0; i < 15; i++) button(s, tape, 1, DASH)
  button(s, tape, 0, USE)
  assert.ok(s.events & DENIED)
  assert.ok(s.z < start && s.vehicle === v)
  for (let i = 0; i < 19; i++) button(s, tape, 0, JUMP)
  button(s, tape, 0, USE)
  assert.ok(!v.car.occupied && v.car.manual && s.foot && !s.vehicle)
  assert.ok(!s.free(v.car.x, v.car.z, s.x, s.z))
})

test('the Finals Drive centreline and both lanes stay on surveyed road surfaces', () => {
  const nav = walking(data, decodeBlocks(bytes(inflateSync(asset('blocks')))))
  for (let at = 0; at < parkDistance; at += 0.68) {
    for (const lateral of [-3.5, 0, 3.5]) {
      const { x, z } = examPoint(at, lateral)
      assert.ok([1, 2, 10].includes(nav.surface(x, z)) && nav.free(x, z), 'street at ' + at + ', ' + lateral)
    }
  }
  assert.equal(directions.length, 4)
  assert.deepEqual(
    directions.map((x) => x.sign),
    [-1, 1, -1, 1],
  )
})

test('all car and bike lanes stay on surveyed asphalt up to the Bloor junction', () => {
  const polygons = data.ground
    .filter(([x, z, kind]) => kind === 1 && x === -2 && z > -6 && z < 2)
    .flatMap(([, , , areas]) => areas.map((rings) => rings.map(pairs)))
  function paved(x, z) {
    return polygons.some(([h, ...cuts]) => inside(x, z, h) && !cuts.some((p) => inside(x, z, p)))
  }
  for (let z = -699; z < 247; z += 0.25)
    for (const dir of [-1, 1]) {
      assert.ok(paved(cycleX(z, dir) - dir * 0.38, z), 'Bike lane at ' + z)
      assert.ok(paved(laneX(z, dir) - dir * 1.12, z), 'Tyres at ' + z)
    }
})

test('cars stop for walkers and red lights and keep a gap at 30 and 60 Hz', () => {
  for (const hz of [30, 60]) {
    const road = traffic(),
      { cars } = road
    let passed = 0,
      stopped = 0
    const previous = new Float64Array(cars.length)
    for (let frame = 0; frame < 120 * hz; frame++) {
      const x = frame > 25 * hz && frame < 48 * hz ? laneX(-160, -1) : 0
      if (frame === 25 * hz + 1) road.arrive(x, -160)
      for (let i = 0; i < cars.length; i++) previous[i] = cars[i].z
      road.step(1 / hz, x, -160)
      for (let i = 0; i < cars.length; i++) {
        const c = cars[i],
          { dir, leader } = c
        const gap = (leader.z - c.z) * dir
        if (gap > -15 && gap < 80) assert.ok(gap - c.half - leader.half > 1.22)
        if (Math.abs(c.x - x) < 1.22) assert.ok(Math.abs(c.z + 160) > c.half + 0.22)
        for (const j of junctions) {
          const bar = (dir > 0 ? j.south : j.north) - dir * c.half
          if (Math.abs(previous[i] - bar) > 2 || (previous[i] - bar) * dir >= 0 || (c.z - bar) * dir < 0)
            continue
          if (j.offset === undefined) {
            assert.ok(c.speed < 2.1)
            stopped++
          } else {
            assert.notEqual(light(j, road.time), 2)
            passed++
          }
        }
      }
    }
    assert.ok(stopped > 12 && passed > 36)
    const c = cars[0]
    assert.equal(road.free(c.x, c.z, c.x + 2, c.z), false)
  }
})

test('Goose Attack is opt-in, has ordered targets and a whistle cooldown', () => {
  const events = [],
    g = flock((id) => events.push(id))
  const frame = (position = startPen, cycles = 1) => {
    for (let i = 0; i < cycles; i++) g.step(1 / 60, ...position)
  }
  frame(startPen, 120)
  assert.equal(g.state, 'idle')
  g.begin()
  assert.equal(g.repel(), false)
  frame(startPen, 98)
  assert.equal(g.state, 'hunt')
  assert.equal(g.repel(), true)
  assert.equal(g.repel(), false)
  frame(papers[1])
  assert.equal(g.target, 0)
  for (const point of papers) frame(point)
  assert.equal(g.state, 'won')
  assert.deepEqual(
    events.filter((x) => ['paper', 'won'].includes(x)),
    ['paper', 'paper', 'won'],
  )
  g.begin(true)
  frame(startPen, 98)
  frame([64, 0])
  assert.equal(g.reason, 'boundary')
  g.begin()
  frame(startPen, 60 * 33)
  assert.equal(g.state, 'lost')
  assert.equal(g.reason, 'time')
  assert.ok(g.hits > 0)
  g.cancel()
  assert.equal(g.target, 0)
  assert.equal(g.state, 'idle')
})

test('every atlas entry has bilingual notes, only near-facing sites have pins, walls obscure them', () => {
  assert.equal(guidebook.size, places.length)
  for (const p of places) {
    const n = guidebook.get(p.id)
    assert.ok(n.zh.length > 11 && n.en.length > 25, p.id)
  }
  assert.ok(sites.length >= 180 && sites.every((p) => p.id !== 'LAWN'))
  const wall = { wallID: 1, a: -12, b: -6, dx: 24, dz: 0 }
  const nav = { groundY: () => 0, nearbyWalls: () => new Set([wall]) }
  const point = anchor(nav, { x: 0, z: 0, tx: 0, tz: -19, pitch: 0 })
  assert.ok(point.z > -6 && point.z < -4.2)
  assert.ok(visible(nav, point, 0, 0))
  assert.ok(!visible(nav, point, 0, -11))
})

test('a course pack contains only its own local geometry, height map and facade list', () => {
  const total = ['streets', 'skyline', 'blocks'].reduce((n, k) => n + asset(k).length, 0)
  for (const t of trials) {
    const file = asset('track_' + t.id)
    assert.ok(file.length < total * (t.exam ? 0.51 : 0.35) && file.length < 900000)
    const raw = inflateSync(file)
    const terrainEnd = 8 + raw.readUInt32LE(0),
      modelsEnd = terrainEnd + raw.readUInt32LE(4)
    const cut = JSON.parse(raw.subarray(8, terrainEnd))
    assert.equal(cut.track, t.id)
    assert.equal(cut.version, data.version)
    const [dx, dz, w, h] = cut.cover
    assert.equal(raw.length - modelsEnd, w * h * 2)
    for (const [x, z] of t.path) {
      assert.ok(x + dx > 0 && x + dx < w && z + dz > 0 && z + dz < h, t.id + ' leaves its texture')
    }
    assert.ok(cut.trees.length > 10 && cut.trees.length < data.trees.length)
    assert.ok(cut.details.length > 0)
    assert.ok(decodeBlocks(bytes(raw.subarray(terrainEnd, modelsEnd))).length > 10)
  }
})
