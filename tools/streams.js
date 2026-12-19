// Compile pedestrian circuits and dry picnic sites once, independent of display frame rate.
import { T, V, pi, tau, rand } from '../src/kit.js'
import { pools, flooded } from '../src/weather.js'
import { pads, showPad, rimRadius } from '../src/trampoline.js'
const beds = [...pads, showPad]
// Include the vinyl rim, a walking stride, the two-abreast lane offset,
// a full "excuse me" sidestep and separation from the runner.
const clearance = rimRadius + .14 + .7 + .535 + 1.49 + .445 + .1
const clearOfBeds = (x,z) => beds.every(([a,b]) => (x-a)**2 + (z-b)**2 >= clearance**2)
function dry(x, z, r) {
  return !pools.some((p) => Math.hypot(x - p.x, z - p.z) < Math.max(p.r, p.r * p.s) * 1.24 + r)
}
function clearing(x, z, r) {
  for (let j = 0; j < 280; j++) {
    const angle = j * 2.39996,
      a = x + Math.sqrt(j) * 0.59 * Math.cos(angle),
      b = z + Math.sqrt(j) * 0.59 * Math.sin(angle)
    if (clearOfBeds(a,b) && dry(a, b, r) && Math.abs(0.865 * a + b - 45) > 5.2 && Math.hypot(a, b) < 62 && Math.hypot(a, b) > 8.5)
      return [a, b]
  }
}
// Find dry curved circuits rather than teleporting walkers across the field.
// A path is accepted only if its full width clears water at half-metre intervals.
function circuit(x, z, angle) {
  for (let i = 0; i < 160; i++) {
    let a = angle + i * 0.49,
      A = x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.72,
      B = z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.72
    let c = Math.cos(a),
      s = Math.sin(a),
      r = 16 - i * 0.063
    const at = (t) =>
      new V(
        A + r * c * Math.cos(t) - 3.45 * s * Math.sin(t),
        0,
        B + r * s * Math.cos(t) + 3.45 * c * Math.sin(t),
      )
    let path = new T.CatmullRomCurve3(
      Array.from({ length: 16 }, (_, n) => at((tau * n) / 16)),
      true,
    )
    const pts = path.getPoints(190)
    if (pts.every((p) => clearOfBeds(p.x,p.z) && Math.hypot(p.x, p.z) < 61 && Math.hypot(p.x, p.z) > 6 && dry(p.x, p.z, 0.68)))
      return path
  }
}
// Build a narrow walking circuit around the water. A small grid search is
// made once at load, never during a frame. Closed paths avoid pop-in.
function crossing(start, end) {
  const cols = 129,
    idx = (x, z) => (z + 64) * cols + x + 64
  let costs = new Float32Array(cols * cols).fill(Infinity)
  for (let x = -61; x <= 61; x++)
    for (let z = -61; z <= 61; z++) {
      if (Math.hypot(x, z) >= 61 || Math.hypot(x, z) < 7 || !clearOfBeds(x,z)) continue
      let d = Infinity
      for (const p of pools) {
        if (Math.abs(x - p.x) > 10 || Math.abs(z - p.z) > 10) continue
        d = Math.min(d, Math.hypot(x - p.x, (z - p.z) / p.s) - 1.18 * p.r)
      }
      if (d > 0.82) costs[idx(x, z)] = 1 + Math.max(0, 3.1 - d) * 0.71
    }
  function nearest([x, z]) {
    let result = null,
      best = Infinity
    for (let i = x - 7; i <= x + 7; i++)
      for (let j = z - 7; j <= z + 7; j++) {
        let d = Math.hypot(x - i, z - j)
        if (d < best && costs[idx(i, j)] < 1.1) {
          best = d
          result = [i, j]
        }
      }
    return result
  }
  function path(a, b, penalty) {
    if (!a || !b) return null
    let parent = new Int32Array(costs.length).fill(-1),
      score = new Float32Array(costs.length).fill(Infinity)
    let open = [[...a, 0]],
      target = idx(...b),
      root = idx(...a)
    score[root] = 0
    while (open.length) {
      let j = 0
      for (let k = 1; k < open.length; k++) if (open[k][2] < open[j][2]) j = k
      let [x, z] = open[j]
      open[j] = open[open.length - 1]
      open.pop()
      let pos = idx(x, z)
      if (pos === target) {
        let line = []
        while (pos !== -1) {
          line.push(new V((pos % cols) - 64, 0, Math.floor(pos / cols) - 64))
          if (penalty)
            for (let i = -3; i <= 3; i++)
              for (let j = -3; j <= 3; j++)
                costs[pos + i + j * cols] += Math.max(0, 3.1 - Math.hypot(i, j)) * 0.48
          pos = parent[pos]
        }
        return line
      }
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          if (!u && !v) continue
          let next = idx(x + u, z + v),
            val = score[pos] + costs[next] * (u && v ? 1.4142 : 1)
          if (val >= score[next] - 0.001) continue
          score[next] = val
          parent[next] = pos
          open.push([x + u, z + v, val + Math.hypot(x + u - b[0], z + v - b[1])])
        }
    }
  }
  const a = nearest(start),
    b = nearest(end),
    forward = path(a, b, true),
    back = path(b, a, false)
  if (!forward || !back) return null
  let pts = forward.concat(back.slice(1, -1))
  for (let n = 0; n < 3; n++)
    pts = pts.map((p, i) =>
      p
        .clone()
        .multiplyScalar(0.36)
        .addScaledVector(pts[(i + 1) % pts.length], 0.32)
        .addScaledVector(pts[(i + pts.length - 1) % pts.length], 0.32),
    )
  const curve = new T.CatmullRomCurve3(
    pts.filter((_, i) => i % 2 === 0),
    true,
  )
  return curve.getPoints(240).every((p) => !flooded(p.x, p.z)) ? curve : null
}

function lawnLife(people, rugs) {
  let idx = 0
  function person(x, z, dir, type, pose, opts = {}) {
    people.push({
      type,
      x,
      z,
      dir,
      baseX: x,
      baseZ: z,
      scale: 0.932 + 0.11 * Math.abs(Math.sin(++idx * 72.36)),
      phase: idx * 2.31,
      timer: 0,
      offX: 0,
      offZ: 0,
      side: 0,
      lawn: true,
      pose,
      ...opts,
    })
  }
  const chats = [
    [-17, -23, 2, 1.51],
    [28, -34, 3, 2.31],
    [-36, 19, 2, 1.33],
    [34, 7, 2, -0.46],
    [12, 41, 2, 0.44],
    [-24, 48, 2, 2.31],
  ]
  const models = [3, 10, 7, 4, 15, 18, 13, 6, 11, 21, 22, 9, 16, 5, 12, 17, 0, 23]
  for (let [cx, cz, n, rot] of chats) {
    let spot = clearing(cx, cz, 1.43)
    if (!spot) continue
    let [x, z] = spot
    for (let j = 0; j < n; j++) {
      let t = rot + (j * tau) / n
      person(
        x + 0.784 * Math.sin(t),
        z + 0.784 * Math.cos(t),
        t + pi + 0.16 * Math.cos(idx),
        models[idx % models.length],
        -1,
      )
    }
  }
  for (let [cx, cz, theta, i] of [
    [18, -12, 0.51, 0],
    [-24, 6, -1.13, 1],
    [-3, 28, 2.47, 2],
  ]) {
    let spot = clearing(cx, cz, 1.82)
    if (!spot) continue
    let [x, z] = spot
    rugs.push([x, z, theta, i])
    for (let s of [-1, 1])
      person(
        x + s * 0.869 * Math.cos(theta) + s * 0.165 * Math.sin(theta),
        z - s * 0.869 * Math.sin(theta) + s * 0.165 * Math.cos(theta),
        theta - s * 1.285,
        models[idx % models.length],
        -2,
      )
  }
  for (let [cx, cz, rot, n] of [
    [4, -38, 0.13, 2],
    [-21, -17, -0.91, 1],
    [19, 12, 0.25, 2],
    [-24, 29, 1.21, 1],
    [39, -12, -0.28, 1],
    [-2, 9, 0.8, 1],
  ]) {
    let path = circuit(cx, cz, rot)
    if (!path) continue
    let length = path.getLength(),
      d = length * 0.27,
      speed = cx > 1 ? 1.13 : -1.29
    for (let j = 0; j < n; j++)
      person(0, 0, 0, models[idx % models.length], 1, {
        path,
        d: d + j * 0.24,
        length,
        speed,
        side: (j - (n - 1) / 2) * 1.07,
      })
  }
  for (let [a, b, progress, model] of [
    [[28, -19], [43, 28], 0.71, 4],
    [[8, 6], [48, 17], 0.61, 7],
    [[-12, 10], [20, 54], 0.56, 1],
    [[-40, 19], [-3, 49], 0.24, 19],
  ]) {
    const path = crossing(a, b)
    if (!path) continue
    let length = path.getLength()
    person(0, 0, 0, model, 1, { path, length, d: length * progress, speed: 1.21 })
  }
}

export const types = 26
export function lanes() {
  const people = [],
    rugs = []
  // A stream is parameterized by distance, keeping the different walking speeds
  // independent of how tightly the path bends.
  function lane(vertices, n, side, spread, reverse = false) {
    let path = new T.CatmullRomCurve3(vertices.map(([x, z]) => new V(x, 0, z))),
      length = path.getLength()
    for (let i = 0; i < n; i++) {
      people.push({
        path,
        length,
        d: ((i + rand(0.1, 0.9)) / n) * length,
        side: side + rand(-spread, spread),
        speed: rand(1.04, 1.68) * (reverse ? -1 : 1),
        phase: rand(0, tau),
        scale: rand(0.91, 1.07),
        type: Math.floor(rand(0, types)),
        offX: 0,
        offZ: 0,
        x: 0,
        z: 0,
        dir: 0,
        timer: 0,
      })
    }
  }
  const ring = [
    [63, -49],
    [74, -35],
    [79, -19],
    [80.6, -6],
    [80, 7],
    [76.1, 23],
    [70, 36],
    [61, 48],
    [52, 57],
    [39, 67],
    [20, 77],
    [1, 82],
    [-17, 79],
    [-34, 71],
    [-53, 58],
    [-73, 27],
  ]
  // Stagger the crowds into class-change groups. The shortcut crosses two streams.
  for (let i = 0; i < 4; i++) lane(ring, 30, i * 1.6 - 2.4, 0.46, i % 2 === 0)
  const south = [
    [62, 79],
    [42, 80],
    [30, 77],
    [17, 82],
    [2, 85],
    [-14, 84],
    [-30, 77],
    [-46, 65],
    [-58, 57],
  ]
  for (let i = 0; i < 3; i++) lane(south, 16, i * 1.24 - 1.44, 0.39, i < 2)
  for (let i = 0; i < 3; i++)
    lane(
      [
        [88, -31],
        [86, -24],
        [87, -18],
        [85, -17],
        [80, -15.7],
        [78, -12],
        [79, 1],
        [80, 10],
        [77, 20],
        [70, 35],
        [60, 48],
        [45, 62],
      ],
      15,
      i * 1.27 - 1.32,
      0.3,
      i === 1,
    )
  for (let i = 0; i < 2; i++)
    lane(
      [
        [92, -22.5],
        [85, -22.7],
        [78, -22.3],
        [73, -17],
        [63, -16],
        [52, -18],
        [40, -24],
      ],
      9,
      i * 1.4 - 0.76,
      0.24,
      i === 1,
    )
  for (let i = 0; i < 2; i++)
    lane(
      [
        [1, 118],
        [-2, 94],
        [-7, 87],
        [-17, 84],
        [-24, 81],
        [-30, 77],
        [-43, 68],
      ],
      11,
      i * 1.14 - 0.7,
      0.31,
      i === 1,
    )
  lawnLife(people, rugs)

  return { people, rugs, types }
}
