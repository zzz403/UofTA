import { bicycle } from './cycling.js'
import { automobile } from './driving.js'
import { roadX } from './traffic.js'

// Shared stations are game placements, supplemented by the surveyed racks
// in free roam. Racing clients and the score verifier use the same list.
const streetStops = [
  [162, -6.11],
  [153, 6.82],
  [136, -8.8],
  [96, 6.59],
  [77, -7.32],
  [45, 7.28],
  [1, -6.71],
  [-25, 6.62],
  [-60, -8.2],
  [-110, 7.92],
  [-146, -6.36],
  [-170, 7.34],
  [-206, -6.93],
  [-220, 6.63],
  [-260, -6.14],
  [-285, 7.17],
  [-314, -7.7],
  [-359, 6.74],
  [-379, -8.2],
]
const circleStops = [
  [-14.5, -69, Math.PI / 2],
  [77.1, -22.2, 0],
  [36, 68, Math.PI / 2],
  [-26, 70, -0.87],
  [-73.55, 17.9, 0],
  [-73.88, -19, 0],
  [70.8, 30.24, 0.14],
]
export function cycleStands(data = null) {
  const list = streetStops.map(([z, d]) => ({
    x: roadX(z) + d,
    z,
    yaw: 0,
    rack: true,
    holder: -Math.sign(d) * 0.257,
  }))
  if (data) {
    for (const [x, z, yaw] of circleStops) list.push({ x, z, yaw, rack: true })
    const used = new Set()
    for (const [a, b, angle] of data.racks) {
      const x = a * 0.1,
        z = b * 0.1,
        cell = Math.floor(x / 6) + Math.floor(z / 6) * 4096
      if (used.has(cell) || list.some((v) => Math.hypot(v.x - x, v.z - z) < 2.8)) continue
      used.add(cell)
      list.push({ x, z, yaw: Math.PI / 2 - (angle * Math.PI) / 180, mapped: true })
    }
  }
  return list
}
function hits(p, x, z) {
  const dx = x - p.x,
    dz = z - p.z
  const along = dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)
  const side = dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)
  return Math.max(0, Math.abs(along) - 0.597) ** 2 + side * side
}
export function mobility(road, nav, free, data = null, oldSteering = null, fleet = null) {
  fleet?.connect(road)
  const stands = cycleStands(data)
  const bikes = stands.map((p, n) => ({ ...p, n }))
  const pedal = bicycle(nav, free)
  let active = null,
    carried = null
  const near = [],
    posts = []
  const rings = stands
    .filter((p) => p.rack)
    .map((p) => ({
      x: p.x + (p.holder ?? -0.218) * Math.cos(p.yaw),
      z: p.z + (p.holder ?? -0.218) * Math.sin(p.yaw),
      yaw: p.yaw,
    }))
  let lastX = Infinity,
    lastZ = Infinity,
    lock = 0
  function nearby(x, z) {
    if (Math.abs(x - lastX) < 5 && Math.abs(z - lastZ) < 5) return
    lastX = x
    lastZ = z
    near.length = posts.length = 0
    for (const p of rings) if (Math.abs(p.x - x) < 8 && Math.abs(p.z - z) < 8) posts.push(p)
    for (const p of bikes) if (Math.abs(p.x - x) < 12 && Math.abs(p.z - z) < 12) near.push(p)
  }
  function clear(x, z, u, v) {
    nearby(x, z)
    for (const p of posts) {
      const h = (x - p.x) ** 2 + (z - p.z) ** 2
      if (h < 0.362 ** 2 && h <= (u - p.x) ** 2 + (v - p.z) ** 2) return false
    }
    for (const p of near) {
      if (p === carried || p.mapped || Math.abs(p.x - x) > 1.3 || Math.abs(p.z - z) > 1.3) continue
      const h = hits(p, x, z)
      if (h < 0.43 ** 2 && h <= hits(p, u, v)) return false
    }
    return true
  }
  function target(x, z) {
    if (active) return active.motor ? 'exit' : 'off'
    if (fleet) {
      const car = fleet.target(x, z)
      if (car || fleet.below) return car
    }
    nearby(x, z)
    let best = null,
      range = 2.34
    for (const p of near) {
      const d = Math.hypot(p.x - x, p.z - z)
      if (d > range) continue
      let ok = true
      for (let u = 0.22; u < d - (p.mapped ? 1.42 : 0.91); u += 0.23) {
        if (!nav.free(x + ((p.x - x) * u) / d, z + ((p.z - z) * u) / d, x, z)) {
          ok = false
          break
        }
      }
      if (ok) {
        best = p
        range = d
      }
    }
    for (const c of road.cars) {
      if (c.occupied || Math.abs(c.z - z) > 3.46) continue
      if (!fleet && (c.z < -875 || c.z > 247)) continue
      const d = Math.hypot(x - c.x, z - c.z)
      if (d > Math.min(3.36, range + 0.99)) continue
      if (!nav.free((c.x + x) * 0.5, (c.z + z) * 0.5, x, z)) continue
      if (fleet && !fleet.clear(c,c.x,c.z,Math.PI-c.yaw)) continue
      best = c
      range = d - 0.99
    }
    return best
  }
  function action(x, z) {
    const p = target(x, z)
    if (!p) return ''
    return typeof p === 'string' ? p : p.dir || p.p1 ? 'car' : 'bike'
  }
  function leaveBike(x, z, yaw, force = false) {
    if (!carried) return
    // Put the same bicycle down by the rider; cancel a dismount if there
    // is no walkable spot at all. Never invent a replacement at the rack.
    let spot
    for (const len of [0.95, 1.32, 1.72, 2.05]) {
      for (const s of [1, -1]) {
        const u = x + Math.cos(yaw) * len * s,
          v = z + Math.sin(yaw) * len * s
        if (len < 2 && Math.abs(u - roadX(v)) < 3.12 && v > -886 && v < 252) continue
        if (!free(u, v, x, z)) continue
        const dx = 0.69 * Math.sin(yaw),
          dz = -0.69 * Math.cos(yaw)
        if (!free(u + dx, v + dz, u, v) || !free(u - dx, v - dz, u, v)) continue
        if (Math.abs(nav.groundY(u + dx, v + dz) - nav.groundY(u - dx, v - dz)) > 0.17) continue
        spot = { x: u, z: v, yaw }
        break
      }
      if (spot) break
    }
    if (!spot && !force) return false
    Object.assign(carried, spot || { x, z, yaw }, { mapped: false, rack: false })
    carried = null
    pedal.reset()
    lastX = Infinity
    active = null
    return true
  }
  function use(s) {
    if (lock > 0 || s.air > 0) return false
    const { x, z, yaw } = s
    const p = target(x, z)
    if (!p) return false
    if (p === 'exit' && active.freeDrive) {
      if (Math.abs(active.v) > 1.1 || active.turning || !fleet.leave(s, active, free)) return false
      active = null
    } else if (p === 'exit') {
      if (Math.abs(active.v) > 3.1 || active.turning) return false
      // A driver must have space to stand beside the door.
      let spot
      for (const shift of [1.62, -1.62, 2.11, -2.11]) {
        const a = x + Math.cos(yaw) * shift,
          b = z + Math.sin(yaw) * shift
        if (free(a, b, x, z)) {
          spot = [a, b]
          break
        }
      }
      if (!spot) return false
      ;[s.x, s.z] = spot
      road.claim(null)
      active = null
    } else if (p === 'off') {
      if (!leaveBike(x, z, yaw)) return false
    } else if (fleet && (p.p1 || p.dir)) {
      active = fleet.mount(s, p)
    } else if (p.dir) {
      road.claim(p)
      active = automobile(free, p, !data, oldSteering)
      s.x = p.x
      s.z = p.z
      s.yaw = Math.PI - p.yaw
    } else {
      carried = p
      active = pedal
      pedal.mount(yaw)
    }
    lock = 0.37
    return true
  }
  function reset(x, z, yaw) {
    if (active?.freeDrive) fleet.release(active.car)
    else if (active?.motor) road.claim(null)
    if (carried) leaveBike(x, z, yaw, true)
    active = null
    lock = 0
  }
  return {
    get current() {
      return active
    },
    get carried() {
      return carried
    },
    get on() {
      return !!active
    },
    get motor() {
      return !!active?.motor
    },
    get ring() {
      return active?.ring || 0
    },
    stands,
    rings,
    bikes,
    target,
    action,
    use,
    clear,
    reset,
    step(dt) {
      lock = Math.max(0, lock - dt)
    },
  }
}
