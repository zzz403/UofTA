// This module has no scene graph or network. Browser and server execute the
// same quantized commands in the same order. Centimetre-scale swept motion
// and a small collision extract avoid loading a 3D campus for every score.
import {
  bytesPerFrame,
  DASH,
  PHONE,
  JUMP,
  CALL,
  WATER,
  runnerState,
  advanceRunner,
  advancePeople,
} from './race.js'
import { mobility } from './city/life/mobility.js'
import { automobile, examTraffic } from './city/life/driving.js'
import { examPoint, parkDistance, entrance, directions } from './city/life/exam-road.js'
import { challenges, overlaps, wetPatch } from './challenges.js'
import { traffic, roadX } from './city/life/traffic.js'
import fences from './course-fences.json' with { type: 'json' }

// Input bit 4 is only legal on the open event. Movement feedback keeps
// the classic bitmask in s.feedback, separate from course announcements.
export const USE = 16
export const PASS = 1,
  PICKUP = 2,
  BELL = 4,
  RETURN = 8,
  BOARD = 16,
  PARK = 32,
  IMPACT = 64,
  SKID = 128,
  CLEAN = 256,
  DENIED = 512,
  PIVOT = 1024,
  TIGHT = 2048
const TAU = Math.PI * 2
const scalar = (v) => Math.round(v * 1e7) / 1e7
const lineKey = (x, z) => Math.floor(x / 6) + 1024 * Math.floor(z / 6)
const compiled = new Map()
function wall(a, b, c, d, r) {
  const dx = c - a,
    dz = d - b
  return { a, b, dx, dz, length: dx * dx + dz * dz, r: r * r }
}
function contacts(x, z, { a, b, dx, dz, length, r }) {
  const t = length ? Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / length)) : 0
  return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 <= r
}
const empty = []
function corridor(track) {
  if (compiled.has(track)) return compiled.get(track)
  const data = fences[track.id]
  const obstacles = new Map()
  for (let i = 0; i < data.length; i += 5) {
    const [a, b, c, d, r] = data.slice(i, i + 5).map((q) => q * 0.001)
    const segment = wall(a, b, c, d, r + 0.001)
    for (
      let u = Math.floor((Math.min(a, c) - r - 0.002) / 6);
      u <= Math.floor((Math.max(a, c) + r + 0.002) / 6);
      u++
    )
      for (
        let v = Math.floor((Math.min(b, d) - r - 0.002) / 6);
        v <= Math.floor((Math.max(b, d) + r + 0.002) / 6);
        v++
      ) {
        const k = u + v * 1024
        if (!obstacles.has(k)) obstacles.set(k, [])
        obstacles.get(k).push(segment)
      }
  }
  // Most queries are swept tyre contacts. Index every section by the
  // same 6 m cell as buildings, including the round ends of each section.
  const lanes = new Map()
  const radius = track.width
  for (let i = 1; i < track.path.length; i++) {
    const [x, z] = track.path[i],
      [a, b] = track.path[i - 1]
    const section = wall(a, b, x, z, radius)
    for (let u = Math.floor((Math.min(a, x) - radius) / 6); u <= Math.floor((Math.max(a, x) + radius) / 6); u++)
      for (
        let v = Math.floor((Math.min(b, z) - radius) / 6);
        v <= Math.floor((Math.max(b, z) + radius) / 6);
        v++
      ) {
        const k = u + v * 1024
        if (!lanes.has(k)) lanes.set(k, [])
        lanes.get(k).push(section)
      }
  }
  const test = (x, z) => {
    const key = lineKey(x, z)
    for (const s of obstacles.get(key) || empty) if (contacts(x, z, s)) return false
    for (const s of lanes.get(key) || empty) if (contacts(x, z, s)) return true
    return false
  }
  compiled.set(track, test)
  return test
}

export function createTrial(track, oldSteering = null) {
  const drivable = corridor(track)
  const road = track.exam ? examTraffic() : traffic()
  const { pools, blocks, people } = challenges(track, drivable)
  const driver = track.exam ? automobile(free, null, false, oldSteering) : null
  const spawn = driver ? examPoint(0, driver.side) : { x: track.start[0], z: track.start[1], yaw: 0 }
  const s = Object.assign(runnerState(spawn.x, spawn.z, spawn.yaw, track.seconds, people), {
    track,
    driver,
    road,
    pools,
    blocks,
    free,
    wet: (x, z) => wetPatch(pools, x, z),
    vehicle: driver,
    garage: null,
    foot: !driver,
    bonus: 0,
    feedback: 0,
    gate: 0,
    turn: 0,
    boost: 0,
    boosts: 0,
    pickup: 0,
    freeze: 0,
    returns: 0,
    bumps: 0,
    swaps: 0,
    footMetres: 0,
    cycleMetres: 0,
    carMetres: 0,
    peak: 0,
    parkedAt: 0,
    turnTime: 0,
    slowTraffic: 0,
  })
  // Keep the inner swept collision loop small even on the 2 km course.
  let tileX = Infinity,
    tileZ = Infinity,
    fixtures = []
  function free(x, z, u, v) {
    if (!drivable(x, z) || !road.free(x, z, u, v)) return false
    if (s.garage && !s.garage.clear(x, z, u, v)) return false
    if (Math.abs(x - tileX) > 6 || Math.abs(z - tileZ) > 6) {
      tileX = x
      tileZ = z
      fixtures = blocks.filter((b) => Math.abs(b.x - x) < 10 && Math.abs(b.z - z) < 10)
    }
    for (const p of fixtures) {
      if (!s.vehicle && p.kind === 'cone' && s.air > 0.6) continue
      if (overlaps(p, x, z, 0.264) && !overlaps(p, u, v, 0.262)) return false
    }
    for (const p of s.nearby) {
      const r = (p.x - x) ** 2 + (p.z - z) ** 2
      if (r < 0.441 ** 2 && r < (p.x - u) ** 2 + (p.z - v) ** 2) return false
    }
    return true
  }
  if (track.open) {
    s.garage = mobility(road, { free: drivable, surface: () => 1, groundY: () => 0 }, free, null, oldSteering)
    road.arrive(s.x, s.z)
  }
  advancePeople(s.people, 0, s.x, s.z, s.yaw, 0, true, s)
  return s
}

function transition(s) {
  s.air = s.up = s.soak = s.call = s.lockJump = s.speed = s.bonus = 0
  s.isDash = s.wasWet = s.cleanJump = s.cleared = false
  s.foot = !s.vehicle
  s.events |= BOARD
}

function recover(s) {
  const { track } = s
  if (track.exam) {
    if (!s.vehicle) return
    const back = s.driver.reset()
    s.x = back.x
    s.z = back.z
    s.yaw = back.yaw
  } else {
    s.garage.reset(s.x, s.z, s.yaw)
    s.vehicle = null
    // Move backwards to a clear shoulder, never gain race distance.
    let found = false
    for (let z = Math.min(171, s.z + 2); !found && z <= 171; z += 0.5) {
      for (const side of [7.41, -7.41, 8.91, -8.91, 4.21, -4.21]) {
        const x = roadX(z) + side
        if (
          !s.free(x, z, x + 5, z) ||
          s.blocks.some((b) => overlaps(b, x, z, 0.5)) ||
          s.people.some((p) => Math.hypot(x - p.x, z - p.z) < 1)
        )
          continue
        s.x = x
        s.z = z
        found = true
        break
      }
    }
    if (!found) [s.x, s.z] = track.start
    s.yaw = 0
    s.road.arrive(s.x, s.z)
  }
  transition(s)
  s.freeze = 2 * track.rate
  s.boost = 0
  s.returns++
  s.events |= RETURN
}
function street(s) {
  const { track } = s
  const z = s.z
  while (s.pickup < track.boosts.length) {
    const [a, b] = track.path[track.boosts[s.pickup]]
    if (z > b + 1.37) break
    if (Math.abs(Math.abs(s.x - a) - 1.89) <= 1.32 && z >= b - 1.37) {
      s.boosts++
      s.events |= PICKUP
      s.stamina = Math.min(1, s.stamina + 0.21)
      s.boost = s.vehicle ? 1.94 : 3.44
      s.pickup++
      break
    }
    if (z >= b - 1.37) break
    s.pickup++
  }
  if (z <= track.path.at(-1)[1]) {
    s.gate = 1
    s.state = 'win'
  }
}
function finals(s, brake) {
  const d = s.driver
  if (!s.vehicle) {
    if (Math.hypot(s.x - entrance[0], s.z - entrance[1]) <= 1.38) {
      s.gate++
      s.state = 'win'
    }
    return
  }
  if (s.gate < d.turn) {
    s.gate = d.turn
    s.events |= PASS
    s.turnTime = s.elapsed
  }
  if (d.at >= parkDistance - 12.8 && d.v < 1.84 && brake) {
    const exitX = Math.max(43.08, Math.min(51.67, s.x))
    let landing
    for (const dx of [1.55, -1.55, 0, 2.55, -2.55]) {
      if (s.free(exitX + dx, s.z, s.x, s.z)) {
        landing = exitX + dx
        break
      }
    }
    if (landing === undefined) return
    s.road.park(d, s.x, s.z, s.yaw)
    d.stop()
    s.x = landing
    s.yaw = Math.atan2(entrance[0] - s.x, s.z - entrance[1])
    s.vehicle = null
    s.gate = directions.length + 1
    s.parkedAt = s.elapsed
    transition(s)
    s.events |= PARK
  }
}
function drive(s, dt, yaw, r, f, flags) {
  const v = s.vehicle
  s.call = Math.max(0, s.call - dt)
  if (flags & CALL && v.ringBell()) {
    if (v.turning) s.events |= PIVOT
    else {
      s.events |= BELL
      s.call = 0.79
    }
  } else if (flags & CALL && v.blocked) {
    s.events |= TIGHT
  }
  advancePeople(s.people, dt, s.x, s.z, yaw, s.call, true, s)
  const impact = v.impact,
    skid = v.skid,
    clean = v.clean
  const wet = s.wet(s.x, s.z)
  if (wet && !s.wasWet) {
    s.feedback |= WATER
    s.splashes++
    s.soak = v.motor ? 0.48 : 0.84
    v.v *= v.motor ? 0.79 : 0.56
  }
  s.wasWet = wet
  s.soak = Math.max(0, s.soak - dt)
  const p = v.step(dt, s.x, s.z, yaw, r, f, !!(flags & DASH), !!(flags & JUMP), s.boost > 0)
  s.turn += p.yaw - yaw
  s.yaw = p.yaw
  s.x = p.x
  s.z = p.z
  s.speed = Math.abs(v.v)
  if (v.impact > impact) {
    s.boost = 0
    s.bumps++
    s.events |= IMPACT
  }
  if (v.skid > skid) s.events |= SKID
  if (v.clean > clean) {
    s.events |= CLEAN
    s.boost = 1.75
  }
  s.distance += p.moved
  s[v.motor ? 'carMetres' : 'cycleMetres'] += p.moved
}
export function advanceTrial(s, tape) {
  if (s.state !== 'run') return
  const { track } = s
  const i = s.tick * bytesPerFrame
  const yaw = (tape[i] + tape[i + 1] * 256) * (TAU / 65536)
  const r = (tape[i + 2] - 127) / 127,
    f = (tape[i + 3] - 127) / 127,
    flags = tape[i + 4]
  s.feedback = s.events = s.turn = 0
  s.elapsed = ++s.tick / track.rate
  s.timer = Math.max(0, track.seconds - s.elapsed)
  if (!s.vehicle?.motor) s.yaw = yaw
  s.garage?.step(1 / track.rate)
  if (!s.freeze) {
    if (flags & PHONE) recover(s)
    else if (flags & USE && s.garage?.use(s)) {
      s.vehicle = s.garage.current
      s.swaps++
      transition(s)
    } else if (flags & USE && s.vehicle) s.events |= DENIED
  }
  for (let n = 0; n < 60 / track.rate && s.state === 'run'; n++) {
    const dt = 1 / 60
    s.boost = Math.max(0, s.boost - dt)
    s.road.step(dt, s.x, s.z, s.vehicle?.ring > 0.15, !!s.vehicle, s.vehicle)
    if (s.freeze || s.events & BOARD) {
      advancePeople(s.people, dt, s.x, s.z, s.yaw, 0, true, s)
      continue
    }
    if (s.vehicle) drive(s, dt, s.yaw, r, f, n ? flags & ~CALL : flags)
    else {
      const prev = s.distance
      s.bonus = s.boost > 0 ? 4.59 : 0
      s.feedback |= advanceRunner(s, tape, i, s)
      s.footMetres += s.distance - prev
    }
    s.peak = Math.max(s.peak, s.speed)
    s.x = scalar(s.x)
    s.z = scalar(s.z)
    if (track.open) street(s)
    else finals(s, !!(flags & JUMP) || f < -0.09)
  }
  if (s.freeze) s.freeze--
  if (s.state !== 'win' && s.tick >= track.seconds * track.rate) s.state = 'late'
}

export function verifyTrial(track, tape, oldSteering = null) {
  if (
    !(tape instanceof Uint8Array) ||
    tape.length % bytesPerFrame ||
    tape.length < track.rate * bytesPerFrame * (track.open ? 18 : 85) ||
    tape.length > track.rate * track.seconds * bytesPerFrame
  )
    return null
  const s = createTrial(track, oldSteering)
  for (let i = 0; i < tape.length; i += bytesPerFrame) {
    const x = tape[i + 2] - 127,
      y = tape[i + 3] - 127
    if (
      s.state !== 'run' ||
      tape[i + 4] > (track.open ? 31 : 15) ||
      x * x + y * y > 128 * 128 ||
      tape[i + 2] === 255 ||
      tape[i + 3] === 255
    )
      return null
    advanceTrial(s, tape)
  }
  return s.state === 'win' ? { ticks: s.tick, metres: Math.round(s.distance) } : null
}
