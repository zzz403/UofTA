// No renderer, browser globals or wall clock. A run is exactly a stream of
// movement commands. The server computes its own time and distance by replay.
import course from './course.json' with { type: 'json' }
import { beginToss, collect, helper, nearHelper, stepToss } from './ring-road.js'
import { mountPad, stepBounce, MOUNT, showPad, rimRadius } from './trampoline.js'
import { start } from './routes.js'
import { inWater } from './pools.js'
export { course }
export const limit = 50,
  rate = 60,
  dt = 1 / rate,
  bytesPerFrame = 5,
  maxTicks = limit * rate
export const raceVersion = 'rain-3-' + course.id
export const DASH = 1,
  PHONE = 2,
  JUMP = 4,
  CALL = 8
export const CLEAR = 16,
  WATER = 32,
  TIRED = 64,
  STUCK = 128,
  STRIDE = 256,
  TICK = 512
const circle = Math.PI * 2
const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
const round = (v) => Math.round(v * 1e7) / 1e7
const key = (x, z) => Math.floor(x / 5) + Math.floor(z / 5) * 256
function grid(items, extents) {
  const cells = new Map()
  for (const item of items) {
    const [x, z, w, d] = extents(item)
    for (let i = Math.floor((x - w) / 5); i <= Math.floor((x + w) / 5); i++)
      for (let j = Math.floor((z - d) / 5); j <= Math.floor((z + d) / 5); j++) {
        const k = i + j * 256
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(item)
      }
  }
  const empty = []
  return (x, z) => cells.get(key(x, z)) || empty
}
const boxes = ([x, z, w, d, cos, sin]) => [
  x,
  z,
  Math.abs(w * cos) + Math.abs(d * sin) + 0.28,
  Math.abs(w * sin) + Math.abs(d * cos) + 0.28,
]
const buildings = grid(course.barriers, boxes)
const stairs = grid(course.floors, boxes)
const water = grid(course.pools, (p) => [p.x, p.z, p.r * 1.28, p.r * p.s * 1.28])
export const flooded = (x, z) => inWater(water(x, z), x, z)
export function height(x, z) {
  let y = 0
  for (const k of stairs(x, z)) {
    const a = x - k[0],
      b = z - k[1]
    if (Math.abs(a * k[4] - b * k[5]) <= k[2] + 0.011 && Math.abs(b * k[4] + a * k[5]) <= k[3] + 0.011)
      y = Math.max(y, k[6])
  }
  return y
}
export function free(x, z, fromX, fromZ) {
  // Leave room for the cardboard and the runner's hands. Only the scripted
  // embrace moves the camera closer than this.
  if ((x-helper[0])**2 + (z-helper[1])**2 < .9**2) return false
  if ((x-showPad[0])**2 + (z-showPad[1])**2 < (rimRadius+.4)**2) return false
  if (x * x + z * z > 116.5 ** 2 || x > 107 || x < -106 || z > 111 || z < -110) return false
  if (Math.abs(height(x, z) - height(fromX, fromZ)) > 0.235) return false
  for (const k of buildings(x, z)) {
    const a = x - k[0],
      b = z - k[1]
    if (Math.abs(a * k[4] - b * k[5]) < k[2] + 0.257 && Math.abs(b * k[4] + a * k[5]) < k[3] + 0.257)
      return false
  }
  return true
}
export function createCrowd() {
  return course.walkers.map(([type, index, d, speed, side, phase, scale, pose, x, z, dir, lawn]) => {
    const path = course.paths[index]
    const len = path?.[0] || 0,
      pts = path?.[1] || null
    return {
      type,
      pts,
      len,
      d,
      speed,
      side,
      phase,
      scale,
      pose,
      baseX: x,
      baseZ: z,
      x,
      z,
      dir,
      lawn,
      offX: 0,
      offZ: 0,
      timer: 0,
      ratio: pts ? (pts.length / 2 - 1) / len : 0,
    }
  })
}
// Compute heading and position from the same arc-length table on all devices.
// Only neighbours inside the separation radius can change the runner's speed.
export function advancePeople(people, secs, x, z, yaw, call, show = true, state = null) {
  const cs = Math.cos(yaw),
    sn = Math.sin(yaw)
  const approach = 1 - Math.exp(-secs * 10),
    retreat = 1 - Math.exp(-secs * 3.1)
  if (state) state.nearby.length = 0
  for (const p of people) {
    if (!show && !p.lawn) continue
    let xx = p.baseX,
      zz = p.baseZ
    if (p.pts) {
      p.d += secs * p.speed
      if (p.d < 0) p.d += p.len
      if (p.d >= p.len) p.d -= p.len
      p.phase += secs * 4.12 * Math.abs(p.speed)
      const k = p.d * p.ratio,
        j = Math.min((k | 0) * 2, p.pts.length - 4),
        v = k - j / 2
      const dx = p.pts[j + 2] - p.pts[j],
        dz = p.pts[j + 3] - p.pts[j + 1]
      const s = p.side / Math.sqrt(dx * dx + dz * dz + 0.001)
      xx = (p.pts[j] + v * dx) * 0.001 + dz * s
      zz = (p.pts[j + 1] + v * dz) * 0.001 - dx * s
      p.dir = Math.atan2(dx * p.speed, dz * p.speed)
    } else p.phase += secs * 1.27
    const u = xx - x,
      w = zz - z
    const r = u * u + w * w
    if (r > 81) {
      p.offX = p.offZ = p.timer = 0
      p.x = xx
      p.z = zz
      continue
    }
    const lateral = cs * u + sn * w,
      front = sn * u - cs * w
    if (p.pose !== -2 && call > 0 && front > -0.4 && front < 6.8 && Math.abs(lateral) < 2.3) p.timer = 0.84
    p.timer = Math.max(0, p.timer - secs)
    let offset = 0
    if (p.timer && r < 64) offset = Math.sign(lateral || 1) * Math.max(0, 1.49 - Math.abs(lateral))
    else if (p.pose !== -2 && r < 1.34 ** 2 && front > -0.51)
      offset = Math.sign(lateral || 1) * Math.max(0, 0.56 - Math.abs(lateral))
    p.offX += (cs * offset - p.offX) * (offset ? approach : retreat)
    p.offZ += (sn * offset - p.offZ) * (offset ? approach : retreat)
    p.x = xx + p.offX
    p.z = zz + p.offZ
    // Keep passing shoulders and umbrella rims out of the embrace.
    if (state?.coins != null && p.pts) {
      const dx = p.x - helper[0], dz = p.z - helper[1]
      const d2 = dx*dx + dz*dz
      if (d2 < 1.24**2) {
        const k = 1.24 / Math.sqrt(d2 || 1)
        p.x = helper[0] + (d2 ? dx*k : 1.24)
        p.z = helper[1] + dz*k
      }
    }
    if (r > 16) continue
    let dist = Math.sqrt((p.x - x) ** 2 + (p.z - z) ** 2)
    if (dist < 0.445 && p.pose !== -2) {
      let l = 0.445 / Math.max(0.001, dist)
      p.x = x + (p.x - x) * l
      p.z = z + (p.z - z) * l
    }
    if (state && dist < 3.2) state.nearby.push(p)
  }
}
export function traction(s, vx, vz) {
  let pressure = 0
  for (const p of s.nearby) {
    const a = p.x - s.x,
      b = p.z - s.z,
      d = Math.sqrt(a * a + b * b)
    if (p.lawn && d > 1.04) continue
    if (d < 2.1 && a * vx + b * vz > -0.18) pressure += Math.pow(1 - d / 2.1, 1.36) * (p.timer ? 0.18 : 1)
  }
  return Math.max(s.call > 0 ? 0.71 : 0.252, 1 / (1 + pressure * 1.46))
}
export function createRace({practice=false}={}) {
  const s = runnerState(...start.slice(0, 2), -1.697, practice ? 0 : limit, createCrowd())
  Object.assign(s, { practice, turbo:false, picked: 0, coins: 0, paid: 0, toss: null, bounce: null })
  advancePeople(s.people, 0, s.x, s.z, s.yaw, 0, true, s)
  return s
}

// Both event types share the exact stride, stamina, jump and crowd model.
// A trial supplies its own street collisions, actors and clock.
export function runnerState(x, z, yaw, seconds, people) {
  return {
    x, z, yaw,
    tick: 0,
    people,
    nearby: [],
    timer: seconds,
    elapsed: 0,
    distance: 0,
    state: 'run',
    stamina: 1,
    soak: 0,
    cool: 0,
    call: 0,
    air: 0,
    up: 0,
    lockJump: 0,
    cleanJump: false,
    cleared: false,
    perfects: 0,
    calls: 0,
    splashes: 0,
    winded: false,
    isDash: false,
    wasWet: false,
    phase: 0,
    speed: 0,
    slow: 0,
    grip: 1,
    events: 0,
  }
}
export function record(tape, frame, yaw, right, forward, flags) {
  const i = frame * bytesPerFrame
  const bearing = Math.round((yaw * 65536) / circle)
  tape[i] = bearing & 255
  tape[i + 1] = (bearing >> 8) & 255
  const n = 127 / Math.max(1, Math.hypot(right, forward))
  tape[i + 2] = 127 + Math.round(n * right)
  tape[i + 3] = 127 + Math.round(n * forward)
  tape[i + 4] = flags
}
export function atHall(x, z) {
  const along = (x + 53.38 - (z - 97.9)) / Math.SQRT2
  const across = (x + 53.38 + (z - 97.9)) / Math.SQRT2
  return along < 25.46 && along > 20.4 && Math.abs(across) < 8.94
}
export function advanceRace(s, tape) {
  if (s.state !== 'run') return
  // Untimed practice reuses one input frame and never creates a replay.
  const i = s.practice ? 0 : s.tick * bytesPerFrame
  if ((tape[i+4] & CALL) && nearHelper(s)) beginToss(s)
  if (s.toss || s.bounce) {
    s.events = advanceClock(s) | (s.toss ? stepToss(s) : stepBounce(s, tape[i+4] & JUMP))
    s.cool = Math.max(0, s.cool - dt)
    s.stamina = Math.min(1, s.stamina + .214 * dt)
    if (s.stamina > .31) s.winded = false
    advancePeople(s.people, dt, s.x, s.z, s.yaw, 0, true, s)
  } else {
    s.events = advanceRunner(s, tape, i) | collect(s)
    if (mountPad(s)) s.events = (s.events & TICK) | MOUNT
  }
  if (!s.toss && !s.bounce && atHall(s.x, s.z)) s.state = 'win'
  else if (!s.practice && s.tick >= maxTicks) s.state = 'late'
}
function advanceClock(s) {
  s.tick++
  s.elapsed = s.tick / rate
  if (s.practice) {
    s.timer = s.elapsed
    return 0
  }
  s.timer = limit - s.elapsed
  return s.timer <= 5 && s.timer > 0 && s.tick % rate === 0 ? TICK : 0
}
// Always 60 Hz, including during a lower-frequency network input frame.
export function advanceRunner(s, tape, i, street = null) {
  const canMove = street ? street.free : free
  const isWet = street ? street.wet : flooded
  const yaw = (s.yaw = (tape[i] + 256 * tape[i + 1]) * (circle / 65536))
  const r = tape[i + 2] - 127,
    f = tape[i + 3] - 127,
    flags = tape[i + 4] & (street ? DASH | CALL | JUMP : 15)
  const len = Math.sqrt(f * f + r * r)
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const vx = round((sin * f + cos * r) / Math.max(127, len)),
    vz = round((sin * r - cos * f) / Math.max(127, len))
  let events = 0
  if (flags & JUMP && !s.air && s.lockJump <= 0) {
    if (s.stamina < 0.105) events |= TIRED
    else {
      s.cleanJump = !isWet(s.x, s.z)
      s.cleared = false
      s.up = 3.86
      s.stamina = Math.max(0, s.stamina - 0.103)
      s.lockJump = 0.91
      events |= JUMP
    }
  }
  if (flags & CALL && s.cool <= 0) {
    s.call = 1.41
    s.cool = 6
    s.calls++
    events |= CALL
  }
  if (!street) events |= advanceClock(s)
  s.lockJump = Math.max(0, s.lockJump - dt)
  s.soak = Math.max(0, s.soak - dt)
  s.cool = Math.max(0, s.cool - dt - 1e-12)
  s.call = Math.max(0, s.call - dt)
  if (s.up || s.air) {
    s.air = Math.max(0, s.air + s.up * dt - 4.905 * dt * dt)
    s.up = s.air ? s.up - 9.81 * dt : 0
  }
  const pool = isWet(s.x, s.z)
  if (s.air > 0.022 && pool && s.cleanJump) s.cleared = true
  if (!s.air && s.cleanJump && s.cleared && !pool) {
    s.cleared = false
    s.perfects++
    s.stamina = Math.min(1, s.stamina + 0.225)
    s.winded = false
    events |= CLEAR
  }
  const wet = s.air < 0.022 && pool
  if (!s.air || wet) s.cleanJump = false
  if (wet && !s.wasWet) {
    s.splashes++
    events |= WATER
  }
  s.wasWet = wet
  if (wet) s.soak = 1.57
  if (s.stamina < 0.003) s.winded = true
  if (s.stamina > 0.31) s.winded = false
  s.isDash = !!(flags & DASH && len && !s.winded)
  s.stamina = s.practice ? 1 : clamp(s.stamina + dt * (s.isDash ? -0.104 : len ? 0.117 : 0.214), 0, 1)
  advancePeople(s.people, dt, s.x, s.z, yaw, s.call, true, s)
  s.grip = traction(s, vx, vz)
  s.slow = clamp(s.slow + (s.grip < 0.57 && len ? dt : -dt * 2), 0, 1.9)
  if (s.slow > 1.21 && s.cool <= 0) {
    events |= STUCK
    s.slow = 0
  }
  const turbo = s.practice && s.turbo
  const ms = (turbo ? 3 : 1) *
    ((s.isDash ? 5.98 : 3.49) + (street ? street.bonus : 0)) * s.grip * (wet ? 0.33 : s.soak > 0 ? 0.66 : 1) * (flags & PHONE ? 0.75 : 1)
  const beforeX = s.x,
    beforeZ = s.z
  if (len) {
    const steps = street || turbo ? Math.max(2,Math.ceil(ms*dt/.06)) : 2
    const mx = (dt / steps) * ms * vx,
      mz = (dt / steps) * ms * vz
    for (let n = 0; n < steps; n++) {
      const x = round(s.x + mx)
      if (canMove(x, s.z, s.x, s.z)) s.x = x
      const z = round(s.z + mz)
      if (canMove(s.x, z, s.x, s.z)) s.z = z
    }
  }
  const moved = Math.hypot(s.x - beforeX, s.z - beforeZ)
  s.distance += moved
  s.speed += (moved / dt - s.speed) * (1 - Math.exp(-dt * 13))
  const stride = Math.floor(s.phase / Math.PI)
  s.phase += moved * (s.isDash ? 2.24 : 2.96)
  if (Math.floor(s.phase / Math.PI) !== stride && !s.air) events |= STRIDE
  return events
}
export function verifyRun(tape) {
  if (
    !(tape instanceof Uint8Array) ||
    tape.length % bytesPerFrame ||
    tape.length < 25 * rate * bytesPerFrame ||
    tape.length > maxTicks * bytesPerFrame
  )
    return null
  const s = createRace()
  const total = tape.length / bytesPerFrame
  for (let i = 0; i < total; i++) {
    const k = i * bytesPerFrame
    if (s.state !== 'run' || tape[k + 4] > 15 || tape[k + 2] === 255 || tape[k + 3] === 255) return null
    advanceRace(s, tape)
  }
  if (s.state !== 'win') return null
  return { ticks: s.tick, metres: Math.round(s.distance) }
}
