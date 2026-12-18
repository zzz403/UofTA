// The server replays exactly what the player can see. Distances are metres.
// Positive offsets are to the right of the local street axis.
import { examPoint, directions, parkDistance } from './city/life/exam-road.js'
import { shore } from './pools.js'
import { course } from './race.js'
import { roadX } from './city/life/traffic.js'
import { seed } from './city/data.js'

function spot(z, side) {
  return { x: roadX(z) + side, z, u: 0, v: -1, angle: 0, side }
}
function sample(point, side, depth) {
  return [point.x - point.v * side + point.u * depth, point.z + point.u * side + point.v * depth]
}
const dims = { works: [1.18, 0.34], cone: [0.231, 0.231], drum: [0.34, 0.34] }

export function overlaps(p, x, z, extra = 0) {
  const a = x - p.x,
    b = z - p.z
  if (Math.abs(a) > 3.5 || Math.abs(b) > 3.5) return false
  const dx = Math.max(0, Math.abs(b * p.u - a * p.v) - p.w)
  const dz = Math.max(0, Math.abs(a * p.u + b * p.v) - p.d)
  return dx * dx + dz * dz < extra * extra || (!extra && !dx && !dz)
}
export function wetPatch(pools, x, z) {
  for (const p of pools) {
    const a = x - p.x,
      b = z - p.z
    if (Math.abs(a) > 4.6 || Math.abs(b) > 4.6) continue
    const u = (b * p.u - a * p.v) / p.w,
      v = -(a * p.u + b * p.v) / p.d
    if (Math.hypot(u, v) < shore(1, p.phase, Math.atan2(v, u))) return true
  }
  return false
}

export function challenges(track, clear) {
  const pools = [],
    blocks = [],
    people = [],
    groups = []
  const random = seed(7971 + track.id.charCodeAt(1))
  function block(p, kind) {
    const [w, d] = dims[kind]
    blocks.push({ ...p, w, d, kind })
  }
  function water(p, w, d = 1.09) {
    pools.push({ ...p, w, d, phase: random() * 6.28 })
  }
  if (track.open) {
    // Leave both moving traffic lanes clear. Road work narrows a shoulder
    // at a time, while there is always a choice of a pavement or the road.
    for (const [z, side] of [
      [144, 1],
      [114, -1],
      [58, 1],
      [17, -1],
      [-44, 1],
      [-78, -1],
      [-122, 1],
      [-185, -1],
      [-245, 1],
      [-282, -1],
      [-338, 1],
      [-363, -1],
    ]) {
      block(spot(z + 3.3, side * 4.83), 'cone')
      block(spot(z + 1.65, side * 4.39), 'cone')
      block(spot(z, side * 3.91), 'drum')
      block(spot(z - 2.1, side * 3.98), 'drum')
      block(spot(z - 4.4, side * 4.76), 'cone')
      block(spot(z - 7.35, side * 8.31), 'works')
    }
    for (let j = 0; j < 17; j++) {
      const z = 153 - j * 31.1
      const side = j % 2 ? 1 : -1
      water(spot(z, side * (j % 3 === 0 ? 1.95 : 3.45)), 1.68 + (j % 3) * 0.25, 1.52)
      water(spot(z - 12, -side * 7.76), 1.91, 1.13)
      groups.push([spot(z - 4.04, -side * 7.6), 3, 1], [spot(z - 17.6, side * 7.81), 2, 1])
      if (j % 2 === 0) groups.push([spot(z - 19.5, -side * 5.3), 2, 0.61])
    }
  } else {
    function at(d, offset) {
      const p = examPoint(d, offset)
      return { ...p, u: Math.sin(p.yaw), v: -Math.cos(p.yaw), angle: -p.yaw, station: d, side: offset }
    }
    for (let j = 0; j < 33; j++) {
      const d = 42 + 58 * j
      const sign = j % 2 ? 1 : -1
      if (directions.some((t) => d >= t.start - 22 && d <= t.end + 30)) continue
      water(at(d, sign * (j % 3 ? 1.86 : 3.34)), 1.57 + random() * 0.77, 1.65 + random() * 0.92)
      for (const s of [-1, 1]) groups.push([at(d + 12, s * (examPoint(d).w + 2.88)), j % 3 ? 2 : 3, 0.49])
    }
    // Work sites leave the centre lane open. Corner approaches and the
    // unloading zone have no obstructions across the intended turn.
    for (const d of [84, 216, 310, 434, 547, 779, 904, 1047, 1148, 1303, 1438, 1559, 1654, 1801, 1881]) {
      const w = examPoint(d).w
      for (let k = 0; k < 4; k++) block(at(d - 10 + 2.5 * k, w - 0.6 - k * 0.53), 'cone')
      for (let k = 0; k < 3; k++) block(at(d + k * 2.4, w - 2.27), 'drum')
      block(at(d + 7.53, w - 1.18), 'works')
    }
    for (const [d, n] of [
      [-22, 3],
      [-12, 3],
      [-4, 2],
      [3, 3],
      [12, 2],
    ])
      groups.push([at(parkDistance + d, -7.56), n, 0.45])
    water(at(parkDistance - 2, -6.39), 1.06, 1.22)
    water(at(parkDistance + 2.9, -5.9), 0.87, 0.84)
  }
  // Closed paths keep classmates in motion in both directions. Test the whole
  // ellipse against the same wall extract as the player's collision sweep.
  const walkable = (x, z) =>
    clear(x, z) &&
    !blocks.some((p) => overlaps(p, x, z, 0.39)) &&
    (!track.open || Math.abs(x - roadX(z)) > 3.59)
  let id = 0
  for (const [base, count, walk] of groups)
    for (let j = 0; j < count; j++) {
      const side = (j - (count - 1) / 2) * 0.833
      const depth = (j % 2 ? -0.61 : 0.41) + random() * 0.27
      const [x, z] = sample(base, side, depth)
      if (!walkable(x, z) || (track.exam && Math.hypot(x - 55.9, z - 389.62) < 1.46)) continue
      const person = {
        x,
        z,
        baseX: x,
        baseZ: z,
        offX: 0,
        offZ: 0,
        phase: random() * 6.28,
        dir: Math.atan2(base.u, -base.v) + Math.PI + (random() - 0.5) * 2.9,
        speed: 0,
        side: 0,
        pts: null,
        type: (id++ * 11 + 7) % course.types,
        scale: 0.93 + random() * 0.114,
        timer: 0,
        pose: -1,
        lawn: false,
      }
      if (walk !== 0 && (j === 0 || j === count - 1 || random() < 0.45)) {
        const across = (walk ?? 1) * (1.29 + 0.69 * random())
        const length = 0.7 + 1.01 * random()
        const points = []
        let len = 0
        for (let n = 0; n <= 16; n++) {
          const k = (n * Math.PI) / 8,
            a = side * 0.56 + Math.sin(k) * across,
            b = depth + Math.cos(k) * length
          const [u, v] = sample(base, a, b)
          if (!walkable(u, v)) {
            points.length = 0
            break
          }
          if (n) len += Math.hypot(u - points.at(-2) / 1000, v - points.at(-1) / 1000)
          points.push(Math.round(u * 1000), Math.round(v * 1000))
        }
        if (points.length)
          Object.assign(person, {
            pts: points,
            len,
            ratio: 16 / len,
            d: random() * len,
            speed: (random() < 0.5 ? -1 : 1) * (0.82 + random() * 0.55),
            pose: 1,
          })
      }
      people.push(person)
    }
  return { pools, blocks, people }
}
