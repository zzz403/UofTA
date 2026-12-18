// Arcade steering follows the surveyed road tangent. Players choose their lane,
// braking point and turns. All longitudinal and lateral motion is replayed.
import { roadX, clearance } from './traffic.js'
import { examPoint, parkDistance, directions } from './exam-road.js'
import { seed } from '../data.js'

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const approach = (a, b, s) => a + clamp(b - a, -s, s)
const q = (v) => Math.round(v * 1e6) / 1e6

function pose(c, x, z, yaw, v, brake, travel) {
  c.x = x
  c.z = z
  c.yaw = Math.PI - yaw
  c.sin = Math.sin(c.yaw)
  c.cos = Math.cos(c.yaw)
  c.speed = Math.abs(v)
  c.roll = (c.roll + travel / 0.337) % (2 * Math.PI)
  c.brake = brake
}
export function examTraffic() {
  // Reuse the existing motor-pool geometry, paints, brake lights and contact
  // shadows. Opposing traffic keeps to its own lane on all four corners.
  const rng = seed(87128),
    cars = []
  let time = 0,
    parked = null
  for (let j = 0; j < 36; j++) {
    const type = j % 3,
      dir = j < 14 ? 1 : -1
    const at = (j < 14 ? 66 + (j % 14) * 147 : 31 + (j - 14) * 98) + rng() * 9
    const c = {
      type,
      dir,
      half: [2.26, 2.34, 2.08][type],
      paint: Math.floor(rng() * 10),
      roll: 0,
      at,
      cruise: dir > 0 ? 9 + rng() * 3.7 : 7.56 + rng() * 2.4,
      speed: 7.5,
      offset: dir > 0 ? 1.17 : -2.43,
    }
    move(c, 0, false)
    cars.push(c)
  }
  function move(c, travel, braking) {
    c.at += travel * c.dir
    if (c.at > parkDistance + 80) c.at -= parkDistance + 143
    else if (c.at < -63) c.at += parkDistance + 143
    const p = examPoint(c.at, c.offset)
    pose(c, p.x, p.z, p.yaw + (c.dir > 0 ? 0 : Math.PI), c.speed, braking, travel)
  }
  const sorted = [...cars]
  function step(dt, x, z, _ring, _bike, motor) {
    time += dt
    sorted.sort((a, b) => a.at - b.at)
    for (let j = 0; j < sorted.length; j++) {
      const c = sorted[j],
        d = motor ? (motor.at - c.at) * c.dir : Infinity
      let gap = Infinity
      for (let n = 1; n < sorted.length; n++) {
        const b = sorted[(j + n * c.dir + sorted.length) % sorted.length]
        if (b.dir === c.dir) {
          const length = (b.at - c.at) * c.dir
          gap = (length < 0 ? length + parkDistance + 143 : length) - b.half - c.half - 1.31
          break
        }
      }
      // Leave room on the far side of the road when a player passes.
      // The driver ahead must keep moving if we catch their rear bumper.
      if (c.dir < 0) {
        const distant = !motor || Math.abs(d) > 38
        const lane = distant ? -2.43 : clamp(motor.side - 2.61, -3.46, -2.43)
        c.offset = approach(c.offset, lane, dt * 1.46)
      }
      if (motor && d > 0 && Math.abs(motor.side - c.offset) < 2.13) gap = Math.min(gap, d - 5.39)
      if (parked && Math.abs(c.offset - parked.offset) < 2.13) {
        const q = (parked.at - c.at) * c.dir
        if (q > 0) gap = Math.min(gap, q - 5.39)
      }
      if (!motor) {
        const dx = x - c.x,
          dz = z - c.z
        if (Math.abs(dx * c.cos - dz * c.sin) < 1.7 && dx * c.sin + dz * c.cos > -3)
          gap = Math.min(gap, dx * c.sin + dz * c.cos - c.half - 1.36)
      }
      let speed = c.cruise
      if (directions.some((t) => c.at > t.start - 11 && c.at < t.end + 11)) speed = 6.89
      speed = Math.min(speed, Math.sqrt(7 * Math.max(0, gap)))
      c.speed = Math.min(Math.max(0, gap) / dt, approach(c.speed, speed, dt * (c.speed > speed ? 5.9 : 2.8)))
      move(c, c.speed * dt, c.speed < 0.32 || speed < c.speed - 0.1)
    }
  }
  return {
    cars,
    step,
    arrive() {},
    get time() {
      return time
    },
    park(d, x, z, yaw) {
      if (parked) return
      parked = { at: d.at, offset: d.side, type: 0, paint: 4, roll: 0, half: 2.26, parked: true }
      pose(parked, x, z, yaw, 0, true, 0)
      cars.push(parked)
    },
    free(x, z, u, v) {
      for (const c of cars) {
        if (Math.abs(c.x - x) > 3.4 || Math.abs(c.z - z) > 3.4) continue
        const a = clearance(c, x, z)
        if (a < 0 && a <= clearance(c, u, v)) return false
      }
      return true
    },
  }
}

function streetPose(z, offset, dir) {
  const slope = (roadX(z + 0.77) - roadX(z - 0.77)) / 1.54
  return { x: roadX(z) + offset, z, yaw: (dir < 0 ? 0 : Math.PI) - Math.atan(slope), w: 5.31 }
}
// Catch an intentional turn a little earlier at speed. Both the HUD and
// the replay use this distance so a key press on the first cue always counts.
export const turnWindow = (speed) => 20 + clamp((speed - 12.5) * 0.66, 0, 9)
function ease(value) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

// A player can brake with S or Space while choosing the turn. A missed
// turn still stops short of the junction. The speed envelope is continuous
// all the way to the stop line, even on boost.
function junction(d, next, left, r, dt, oldSpeed, reversing) {
  if (left > 30) {
    d.committed = d.entered = false
    d.drift = d.assisted = 0
  }
  if (!d.committed && !reversing && d.v >= 0 && left <= turnWindow(oldSpeed) && r * next.sign > 0.15) {
    d.committed = true
    d.entrySide = clamp(d.side, -1.18, 2.56)
  }
  d.waiting = !d.committed && left <= 1.05
  if (d.v <= 0) return
  let limit
  if (d.entered || (d.committed && left <= 0)) {
    if (!d.entered) {
      d.entered = true
      if (oldSpeed > 12.5) {
        // Only penalise once per bend. Heavy overspeed gives a longer,
        // wider slide; a small miss should only scrub a little speed.
        const severity = clamp((oldSpeed - 12.5 + d.assisted * 0.77) / 8, 0, 1)
        d.skid = 0.61 + 0.89 * severity
        d.spoiled = true
        d.drift = -next.sign * (0.24 + 1.43 * severity)
      }
    }
    const cornerSpeed = 11.75 - Math.abs(d.drift) * 2.65 * ease(d.skid / 0.54)
    limit = Math.max(cornerSpeed, oldSpeed - 9.75 * dt)
  } else {
    const decel = d.committed ? 11.8 : 15.62
    const step = decel * dt
    const distance = d.committed ? left : Math.max(0, left - 0.91)
    // v*dt + (v^2 - vEnd^2)/(2*a) must fit before the junction.
    const end = d.committed ? 13.69 : 0
    limit = Math.sqrt(end * end + 2 * decel * distance + step * step) - step
    if (d.waiting) limit = Math.max(0, oldSpeed - step)
    if (left < 25) d.assisted += Math.max(0, Math.min(oldSpeed, d.v) - limit)
    else d.assisted = 0
  }
  if (limit < d.v) {
    d.v = limit
    if (limit < oldSpeed - 0.001 || d.waiting) d.braking = true
  }
}

// Steering is a lateral velocity on a measured road, capped by actual
// travel speed. Releasing or changing direction should settle faster
// than turning in. A stopped car can turn its wheel without strafing.
function steerCar(d, next, left, r, dt, reversing, accelerate) {
  const speed = Math.abs(d.v)
  const pressure = clamp((Math.abs(r) - 0.045) / 0.665, 0, 1)
  let input = Math.sign(r) * pressure * (0.66 + 0.34 * pressure)
  if (d.unwind * input <= 0) d.unwind = 0
  if (d.unwind) {
    input *= ease(1 - Math.abs(d.unwind) / 0.34)
    d.unwind = approach(d.unwind, 0, dt)
  }
  // At bumper contact the forward sweep can reject every centimetre.
  // Permit a powered steering correction, never a drift with the brake on.
  const escape = accelerate && d.pinned && input !== 0
  const rate = Math.min(Math.max(speed * 0.86, escape ? 1.54 : 0), 3.34 + 2.07 * Math.min(1, speed / 17))
  let lateral = input * rate,
    wheel = input * 0.461
  if (d.committed && !reversing) {
    const span = next.end - next.start
    const progress = clamp(-left / span, 0, 1)
    const curve = ease((7 - left) / 11) * ease((span + left) / 7.6)
    const home = d.entrySide + (0.94 - d.entrySide) * ease((9 - left) / (span + 9))
    // The road supplies the main arc. Holding the key tightens the line,
    // releasing lets the wheel unwind, counter-steering opens the line.
    const correction = input * next.sign < 0 ? 3.38 : 0.12 + 1.64 * curve
    const sway = d.drift * ease(d.skid / 0.9)
    lateral = clamp((home - d.side) * 1.96 + input * correction + sway, -rate, rate)
    wheel = next.sign * curve * 0.363 + input * (0.071 + 0.067 * curve) + lateral * 0.036
  }
  const settle = d.slide * lateral < 0 ? 39 : Math.abs(lateral) < Math.abs(d.slide) ? 32 : 21.5
  d.slide = approach(d.slide, lateral, settle * dt)
  if (speed < 0.1 && !escape) d.slide = 0
  d.steer = approach(d.steer, clamp(wheel, -0.55, 0.55), dt * (d.steer * wheel <= 0 ? 2.55 : 1.98))
  d.lean = approach(d.lean, d.steer * d.v * 0.0061, dt * 0.29)
}

export function automobile(free, car = null, street = false, oldSteering = null) {
  const exam = !car
  const dir = exam ? 1 : car.dir
  const driver = {
    on: true,
    motor: true,
    exam,
    car,
    at: exam ? 0 : car.z,
    side: exam ? 3.22 : car.x - roadX(car.z),
    dir,
    v: 0,
    steer: 0,
    lean: 0,
    ring: 0,
    braking: false,
    impact: 0,
    spin: 0,
    crank: 0,
    turn: 0,
    slide: 0,
    reverse: 0,
    waiting: false,
    committed: false,
    entered: false,
    entrySide: 0,
    assisted: 0,
    unwind: 0,
    heading: 0,
    preview: 0,
    bearing: null,
    pinned: false,
    spoiled: false,
    turning: 0,
    blocked: 0,
    clean: 0,
    drift: 0,
    skid: 0,
    bumps: 0,
    step,
    stop,
    reset,
    ringBell,
  }
  function stop() {
    driver.v = driver.lean = driver.steer = driver.slide = driver.impact = driver.ring = 0
    driver.heading = driver.preview = driver.unwind = driver.assisted = driver.drift = 0
    driver.entered = false
    driver.pinned = false
    driver.bearing = null
    driver.reverse = 0
    driver.braking = driver.waiting = false
  }
  function reset() {
    stop()
    driver.side = driver.turn ? 1.51 : 3.22
    driver.at = driver.turn ? Math.min(driver.at, directions[driver.turn - 1].end + 2.8) : 0
    driver.skid = 0
    driver.spoiled = false
    driver.committed = false
    return examPoint(driver.at, driver.side)
  }
  function ringBell() {
    if (driver.ring > 0.13 || driver.turning) return false
    // On the bidirectional street the closest car can be facing either way.
    // A stopped driver can turn in a clear space without gaining distance.
    if (!exam && Math.abs(driver.v) <= 3.1) {
      const { x, z } = car
      for (const radius of [1.08, 1.68, 2.15])
        for (let i = 0; i < 28; i++) {
          const a = (i * Math.PI) / 14
          const u = x + Math.cos(a) * radius,
            v = z + Math.sin(a) * radius
          if (Math.abs(roadX(v) - u) > 5.05 || !free(u, v, x, z)) {
            driver.blocked = 0.33
            return false
          }
        }
      driver.turning = 1
      driver.v = driver.slide = 0
      driver.braking = true
      return true
    }
    driver.ring = 0.67
    return true
  }
  function bump() {
    if (Math.abs(driver.v) > 2.54 && driver.impact < 0.01) {
      driver.bumps++
      if (driver.committed) driver.spoiled = true
      driver.impact = 0.41
    }
    driver.v = 0
  }
  // At a glancing contact the next curved road sample can nudge a door
  // into a parallel car. Test a small slide along it with the same full
  // footprint. A head-on collision still has to stop.
  function glance(k, forward, cap, allowed) {
    for (const scale of oldSteering ? [0.18] : [0.18, 0.46, 0.86]) {
      const delta = Math.min(oldSteering ? 0.019 : 0.083, forward * scale)
      for (const side of [driver.side - delta, driver.side + delta]) {
        if (Math.abs(side) > cap) continue
        const p = examPoint(k, side)
        if (allowed(p)) {
          // A near-parallel scrape sheds speed but never shrinks the
          // footprint or lets a tyre through the obstruction.
          if (scale > 0.18) driver.v *= 1 - 0.048 * scale
          return { ...p, side }
        }
      }
    }
    return null
  }
  function step(dt, x, z, yaw, r, f, sprint, brake, boost = false) {
    const d = driver
    d.ring = Math.max(0, d.ring - dt)
    d.impact = Math.max(0, d.impact - dt)
    d.skid = Math.max(0, d.skid - dt)
    d.blocked = Math.max(0, d.blocked - dt)
    if (d.turning) {
      d.turning = Math.max(0, d.turning - dt / 1.08)
      const t = 1 - d.turning
      const theta = streetPose(d.at, d.side, d.dir).yaw + d.dir * Math.PI * t * t * (3 - 2 * t)
      d.steer = d.dir * Math.sin(t * Math.PI) * 0.62
      if (!d.turning) car.dir = d.dir = -d.dir
      pose(car, x, z, theta, 0, true, 0)
      return { x, z, yaw: theta, moved: 0 }
    }
    const next = exam ? directions[d.turn] : null
    const turnIn = next ? next.start - d.at : Infinity
    const oldSpeed = d.v
    d.braking = brake || f < -0.09
    const top = boost ? 27.2 : sprint ? 22.6 : 16.4
    // Hold back to reverse out of trouble. A separate handbrake never
    // engages reverse, so it is safe to hold in the drop-off zone.
    d.reverse = f < -0.4 && d.v <= 0.1 ? d.reverse + dt : 0
    const reversing = d.reverse > 0.43 && (!exam || d.at < parkDistance - 12.8)
    const rebound = d.impact > 0.175
    const target = rebound
      ? -1.48
      : reversing
        ? -3.05
        : d.braking
          ? 0
          : f > 0.06
            ? Math.min(1, 1.42 * f) * top
            : 0
    const accel = d.braking || rebound ? 16.9 : target > d.v ? (boost ? 11.96 : sprint ? 7.43 : 5.48) : 3.17
    d.v = approach(d.v, target, accel * dt)
    if (oldSteering) oldSteering(d, next, turnIn, r, f, reversing, dt)
    else {
      if (next) junction(d, next, turnIn, r, dt, oldSpeed, reversing)
      steerCar(d, next, turnIn, r, dt, reversing, target > 0 && !d.braking)
    }
    const startSide = d.side
    d.pinned = false
    const n = Math.max(1, Math.ceil((Math.abs(d.v) * dt) / 0.118), Math.ceil((Math.abs(d.slide) * dt) / 0.08))
    let moved = 0
    for (let i = 0; i < n; i++) {
      const forward = (d.v * dt) / n
      const back = d.turn ? directions[d.turn - 1].end : 0
      const k = exam
        ? clamp(d.at + forward, back, parkDistance + 4)
        : clamp(d.at + d.dir * forward, street ? -390 : -878, street ? 179 : 251.8)
      const poseAt = (u, v) => (exam ? examPoint(u, v) : streetPose(u, v, d.dir))
      const cap = poseAt(k, 0).w - 1.16
      const side = clamp(d.side + (d.slide * (exam ? 1 : -d.dir) * dt) / n, -cap, cap)
      // If the nose is pressed against an obstacle, try the lateral
      // component independently while the wheels are moving.
      const allowed = (p) => {
        const u = Math.sin(p.yaw),
          v = -Math.cos(p.yaw)
        for (const along of [1.97, 1.15, 0.25, -0.64, -1.48, -1.95]) {
          for (const lateral of [-0.713, 0, 0.713]) {
            const a = u * along - v * lateral,
              b = v * along + u * lateral
            if (!free(p.x + a, p.z + b, x + a, z + b)) return false
          }
        }
        return true
      }
      let p = poseAt(k, side)
      if (allowed(p)) {
        d.at = k
        d.side = side
      } else if (allowed((p = poseAt(k, d.side)))) {
        d.at = k
        d.slide = 0
      } else if (exam && forward > 0 && (p = glance(k, forward, cap, allowed))) {
        d.side = p.side
        d.at = k
        d.slide = 0
      } else {
        d.pinned = true
        bump()
        if (Math.abs(d.side - side) < 1e-5 || !allowed((p = poseAt(d.at, side)))) break
        d.side = side
      }
      moved += Math.hypot(x - p.x, z - p.z)
      x = p.x
      z = p.z
    }
    if (exam) {
      const limit = d.turn ? directions[d.turn - 1].end : 0
      if (d.at >= parkDistance + 3.99 || (d.at === limit && d.v < 0)) d.v = 0
      if (oldSteering && turnIn > 20) d.committed = false
    }
    if (
      !exam &&
      ((d.at === (street ? -390 : -878) && d.v * d.dir < 0) ||
        (d.at === (street ? 179 : 251.8) && d.v * d.dir > 0))
    )
      d.v = 0
    if (next && d.at >= next.end) {
      if (!d.spoiled) d.clean++
      d.unwind = next.sign * 0.34
      d.assisted = d.drift = 0
      d.entered = false
      d.spoiled = false
      d.turn++
      d.committed = false
    }
    const p = exam ? examPoint(d.at, d.side) : streetPose(d.at, d.side, d.dir)
    const laneRate = ((d.side - startSide) / dt) * (exam ? 1 : -d.dir)
    const aim = Math.atan2(clamp(laneRate, -5.5, 5.5), Math.max(10, d.v)) * (d.committed ? 0.24 : 0.36)
    d.heading += (aim - d.heading) * (1 - Math.exp(-dt * 13))
    // Smooth the changes in tangent at survey knots, including crossings
    // of ±π on southbound roads. This is visual, never a collision input.
    if (d.bearing === null || !exam) d.bearing = p.yaw
    const delta = p.yaw - d.bearing
    d.bearing += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 16))
    yaw = oldSteering ? p.yaw + Math.atan2(d.slide, Math.max(10, d.v)) * 0.36 : d.bearing + d.heading
    let preview = 0
    if (d.committed && d.v > 0) {
      const ahead = examPoint(d.at + Math.min(4.5, d.v * 0.35)).yaw - p.yaw
      preview = clamp(Math.atan2(Math.sin(ahead), Math.cos(ahead)) * 0.47, -0.151, 0.151)
    }
    d.preview += (preview - d.preview) * (1 - Math.exp(-dt * 10))
    if (car) pose(car, x, z, yaw, d.v, d.braking || d.v < 0.36, moved)
    d.v = q(d.v)
    return { x, z, yaw, moved }
  }
  return driver
}
