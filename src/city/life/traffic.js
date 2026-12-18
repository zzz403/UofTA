import { seed } from '../data.js'

// Centre of St. George, continuing south across College onto Beverley.
// North is -Z. Between Bloor and the Bahen Centre use the midpoints
// between surveyed kerbs rather than the offset OSM routing line.
// Ignore parking recesses when fitting the riding and driving axes.
// The extra length beyond the walk boundary hides the fleet's turnaround.
const centre = [
  [-1230, -174.5],
  [-985, -174.58],
  [-895, -174.27],
  [-856, -174.7],
  [-780, -174.92],
  [-731.53, -175.37],
  [-708.78, -175.78],
  [-662.71, -176.37],
  [-590.67, -176.59],
  [-494.59, -176.94],
  [-446.73, -177.01],
  [-412.24, -177.19],
  [-368, -177.37],
  [-345, -178.06],
  [-322.4, -178.66],
  [-300, -178.81],
  [-272, -177.97],
  [-256, -177.74],
  [-202.99, -177.87],
  [-155, -178.08],
  [-100.32, -178.28],
  [-61.08, -178.47],
  [-26, -178.58],
  [39.08, -178.73],
  [53.04, -178.86],
  [87.54, -179.03],
  [98, -179.09],
  [111.16, -179.04],
  [144, -179.13],
  [180.44, -179.32],
  [208.94, -179.36],
  [230, -179.31],
  [250.24, -178.68],
  [262, -177.9],
  [280.6, -172.79],
  [292.61, -169.29],
  [295.97, -168.45],
  [301.18, -165.56],
  [305.39, -161.99],
  [307.04, -160.83],
  [314.76, -155.38],
  [321.29, -152.39],
  [323.96, -152.21],
  [339.98, -151.82],
  [348.44, -151.92],
  [379.39, -149.51],
  [440.2, -149],
  [510.4, -149.36],
  [650, -150.2],
  [858, -152.55],
]
const slopes = centre.map(([z, x], i) => {
  const [a, b] = centre[Math.max(0, i - 1)],
    [c, d] = centre[Math.min(centre.length - 1, i + 1)]
  return (d - b) / (c - a)
})
// Cubic interpolation avoids a visible snap in steering at the bend.
export function roadX(z) {
  let i = 0,
    j = centre.length - 1
  while (j - i > 1) {
    const k = (i + j) >> 1
    if (centre[k][0] < z) i = k
    else j = k
  }
  const [a, b] = centre[i],
    [c, d] = centre[j],
    t = (z - a) / (c - a)
  return b + (d - b) * t * t * (3 - 2 * t) + (c - a) * t * (1 - t) * ((1 - t) * slopes[i] - t * slopes[j])
}
// Mapping the older tree inventory to the new curb eliminates pinched
// bike lanes. The same adjusted points feed the map, mesh and collisions.
export function clearCycleLanes(data) {
  for (const category of ['trees', 'lamps', 'signals', 'racks'])
    for (const row of data[category]) {
      const z = row[1] / 10
      if (z < -704 || z > 288) continue
      const dx = row[0] / 10 - roadX(z)
      const curb = category === 'racks' ? 6.41 : 5.85
      if (Math.abs(dx) < curb - 0.05) row[0] = Math.round(10 * (roadX(z) + Math.sign(dx || 1) * (curb + 0.015)))
    }
}
export const separation = 3.19
export function cycleX(z, dir = -1) {
  return roadX(z) - dir * 3.974
}
export function laneX(z, dir) {
  const slope = (roadX(z + 0.7) - roadX(z - 0.7)) / 1.4
  return roadX(z) - dir * 1.626 * Math.sqrt(1 + slope * slope)
}
export function laneYaw(z, dir) {
  const slope = (laneX(z + 1.38, dir) - laneX(z - 1.38, dir)) / 2.76
  return Math.atan(slope) + (dir < 0 ? Math.PI : 0)
}

// Each approach has its own stop bar. Bike boxes are kept clear. Times
// are game timings, independent of wall time, and freeze on pause.
export const junctions = [
  { z: -862, south: -872, north: -852 },
  { z: -721.7, south: -735.1, north: -705.2, offset: 13 },
  { z: -479, south: -498.3, north: -459.2 },
  { z: -322.4, south: -340.4, north: -303.3, offset: 21 },
  { z: -90.9, south: -103.5, north: -83.4, offset: 4 },
  { z: 180.4, south: 176.8, north: 185.8, offset: 16 },
  { z: 307, south: 292.4, north: 325.6, offset: 30 },
]
export function junctionAt([X, Z]) {
  return junctions.find(
    (j) => j.offset !== undefined && Math.abs(Z * 0.1 - j.z) < 21 && Math.abs(X * 0.1 - roadX(j.z)) < 24,
  )
}
export function light(j, time, cross = false) {
  const t = (time + j.offset) % 42
  // 0 green, 1 amber, 2 red. All-red clearance between opposing greens.
  return cross ? (t < 27 ? 2 : t < 36 ? 0 : t < 38 ? 1 : 2) : t < 21 ? 0 : t < 23.5 ? 1 : 2
}

const north = -1215,
  south = 845,
  period = south - north
const maxBrake = 3.35
const count = 25
export const streetCount = count*2
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
function place(c) {
  c.x = laneX(c.z, c.dir)
  c.yaw = laneYaw(c.z, c.dir)
  c.sin = Math.sin(c.yaw)
  c.cos = Math.cos(c.yaw)
}
// Distance outside the projected body, negative inside. Reuse this for
// feet and both wheels. Never trap an arrival inside the collision box.
export function clearance(c, x, z) {
  const dx = x - c.x,
    dz = z - c.z
  return Math.max(Math.abs(dx * c.cos - dz * c.sin) - 1.235, Math.abs(dx * c.sin + dz * c.cos) - c.half - 0.28)
}
export function traffic(fleet = null) {
  const random = seed(331733)
  const lanes = [1, -1].map((dir) => {
    const stream = []
    for (let i = 0; i < count; i++) {
      const type = Math.floor(random() * 3),
        z = north + ((i + 0.24 + random() * 0.54) * period) / count
      const c = {
        dir,
        z,
        type,
        half: [2.26, 2.34, 2.08][type],
        paint: Math.floor(random() * 10),
        speed: 5 + random() * 2,
        cruise: 6.28 + random() * 1.88,
        roll: 0,
        brake: false,
        stop: null,
        wait: 0,
        pass: null,
        whoosh: 0,
      }
      place(c)
      stream.push(c)
    }
    if (dir < 0) stream.reverse()
    for (let i = 0; i < count; i++) stream[i].leader = stream[(i + 1) % count]
    return stream
  })
  const cars = lanes.flat()
  let time = 0
  const borrowed = new Set()
  let driven
  // Called only at a map cut. Let the visitor arrive at the chosen
  // spot, including older viewing points out in the roadway.
  function arrive(x, z) {
    if (x < -200 || x > -130) return
    for (const stream of lanes)
      for (let i = 0; i < count; i++) {
        let c = stream[i]
        if (c.manual || Math.abs(c.z - z) > 7 || clearance(c, x, z) > 0.85) continue
        const shift = (c.z - z) * c.dir + c.half + 2.15
        c.z -= c.dir * shift
        for (let n = 0; n < count; n++) {
          place(c)
          c.speed = 0
          c.brake = true
          const next = stream[(i + count - 1 - n) % count]
          if (next.manual || (c.z - next.z) * c.dir > 7 || Math.abs(c.z - next.z) > period * 0.5) break
          next.z = c.z - c.dir * 7
          c = next
        }
      }
  }
  function free(x, z, fromX, fromZ) {
    if (x < -191 || x > -139 || Math.abs(roadX(z) - x) > 5.2) return true
    for (const c of cars) {
      if (c === driven || Math.abs(c.z - z) > 3.6 || Math.abs(c.x - x) > 3.6) continue
      const d = clearance(c, x, z)
      if (d < 0 && d <= clearance(c, fromX, fromZ)) return false
    }
    return true
  }
  function step(dt, x, z, bell = false, riding = false) {
    time += dt
    for (const c of cars) {
      if (c.manual) continue
      const { dir, speed } = c
      let leader = c.leader
      while (leader.manual && leader !== c) leader = leader.leader
      const absCos = Math.abs(c.cos)
      const gap =
        leader === c ? period : (((leader.z - c.z) * dir + period) % period) / absCos - c.half - leader.half
      let limit = Math.max(0, gap - 1.42)
      let target = Math.min(c.cruise, c.z > 256 && c.z < 338 ? 5.93 : 9)
      // Match a moving queue's pace before coming right up to its bumper.
      target = Math.min(target, Math.max(0, leader.speed + (gap - 2.1 - speed * 1.06) * 0.73))
      for (const j of junctions) {
        const bar = dir > 0 ? j.south : j.north
        const d = ((bar - c.z) * dir) / absCos - c.half
        if (d < -0.08 || d > 38) continue
        if (j.offset === undefined) {
          if (c.stop !== j) {
            c.stop = j
            c.wait = 0
          }
          if (d < 0.98 && speed < 0.27) c.wait += dt
          if (c.wait > 1.1) continue
        } else {
          const phase = light(j, time)
          if (c.pass === j && phase !== 2) continue
          if (phase === 0) continue
          if (
            phase === 1 &&
            ((time + j.offset) % 42) - 21 <= dt + 1e-5 &&
            d < (speed * speed) / (2 * maxBrake) + 1.1 &&
            speed > 1.2
          ) {
            c.pass = j
            continue
          }
        }
        limit = Math.min(limit, Math.max(0, d - 0.27))
      }
      if (c.pass && (c.z - c.pass.z) * dir > 26) c.pass = null
      const dx = x - c.x,
        dz = z - c.z
      const beside = Math.abs(dx * c.cos - dz * c.sin)
      const ahead = dx * c.sin + dz * c.cos
      for (const other of borrowed) {
        const aheadCar = (other.z - c.z) * dir
        if (aheadCar < -5 || aheadCar > 49 || Math.abs(other.x - c.x) > 2.08 + Math.abs(other.sin) * 1.69)
          continue
        limit = Math.min(limit, Math.max(0, aheadCar - c.half - other.half - 0.62))
      }
      // A free-roaming car may approach a crossing sideways, or have
      // been left diagonally across the lane. Project both body axes.
      if(fleet)for(const other of fleet.cars){
        if(other.below||Math.abs(other.z-c.z)>50||Math.abs(other.x-c.x)>6)continue
        const box=other.box, u=other.x-c.x, v=other.z-c.z
        const front=u*c.sin+v*c.cos
        if(front<0||front>48)continue
        const a=Math.abs(box.c*c.cos-box.s*c.sin), b=Math.abs(box.s*c.cos+box.c*c.sin)
        const width=box.w*a+box.d*b, length=box.d*a+box.w*b
        if(Math.abs(u*c.cos-v*c.sin)>width+1.09)continue
        limit=Math.min(limit,Math.max(0,front-c.half-length-.58))
      }
      if (!driven && !fleet?.current && ahead > -c.half - 0.36 && ahead < 34 && beside < (bell ? 2.9 : riding ? 1.72 : 1.47)) {
        limit = Math.min(limit, Math.max(0, ahead - c.half - (riding ? 1.45 : 1.18)))
      }
      target = Math.min(target, Math.sqrt(2 * maxBrake * limit), limit * 2.9)
      c.brake = target < speed - 0.26 || (speed < 0.54 && target < 0.54)
      c.next = Math.min(limit / dt, clamp(target, speed - 4.7 * dt, speed + 1.94 * dt))
    }
    for (const c of cars) {
      if (c.manual) continue
      c.speed = c.next
      const d = c.speed * dt
      c.z += c.dir * d * Math.abs(c.cos)
      if (c.z > south) c.z -= period
      if (c.z < north) c.z += period
      c.roll = (c.roll + d / 0.337) % (2 * Math.PI)
      if (d > 0) place(c)
    }
  }
  return {
    take(c) {
      // Leave the linked lane intact. Its followers skip manual cars,
      // and the shared fleet owns rendering and collision from here on.
      const i=cars.indexOf(c)
      if(i<0)throw new Error('Vehicle has already left traffic')
      cars.splice(i,1)
      c.manual=true
      c.speed=0
      c.brake=true
    },
    claim(c) {
      if (driven) {
        driven.occupied = false
        driven.speed = 0
        driven.brake = true
      }
      if (c) {
        c.manual = c.occupied = true
        c.speed = 0
        borrowed.add(c)
      }
      driven = c
    },
    cars,
    step,
    free,
    arrive,
    get time() {
      return time
    },
  }
}
