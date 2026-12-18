import { frame, TAU } from './geometry.js'
import { bronzeLoop, emmanuel } from './east-access.js'
import { both, cap, coping, lancetPane, railings, stone, wall } from './east-stone.js'
import { lancet, pointed } from './gothic.js'
import { panel } from './curtain.js'

const wallStone = 0xb2a48e,
  ashlar = 0xccc0a8,
  limestone = 0xd0c4ad
const half = Math.PI * 0.5

// Windows set out as a group under a continuous lintel at each bay,
// with stepped stone reveals and dark lead at the glass line.
export function paired(f, u, y, z, w, h, lights = 3, courses = 2) {
  const t = 0.097,
    r = w * 0.5
  panel(f, u, y + 0.5 * h, z + 0.033, w + 0.227, h + 0.143, 0x4a4034)
  panel(f, u, y + 0.5 * h, z + 0.055, w, h, 0x29323b, 12)
  for (let i = 0; i <= lights; i++) {
    const x = u + (i / lights - 0.5) * w
    f.box(x, y + h * 0.5, z + 0.117, t, h, 0.18, ashlar, 5)
    panel(f, x + 0.081, y + h * 0.5, z + 0.074, 0.033, h, 0x554b3d)
  }
  f.box(u, y + h + 0.062, z + 0.091, w + 0.36, 0.134, 0.262, stone, 5)
  f.box(u, y - 0.076, z + 0.118, w + 0.377, 0.172, 0.345, limestone, 5)
  for (let i = 1; i < courses; i++) f.box(u, y + (h * i) / courses, z + 0.122, w, 0.121, 0.171, ashlar, 5)
  if (h > 2.231) panel(f, u, y + h * 0.226, z + 0.069, w, 0.045, 0x4f524b)
}

// Bell-shaped carved canopies over the two niches beside the entrance.
function stop(f, u, y, z) {
  f.box(u, y + 0.32, z, 0.397, 0.694, 0.302, wallStone, 2)
  f.box(u, y + 0.694, z, 0.524, 0.093, 0.356, ashlar, 5)
  f.post(u, y + 0.741, z, 0.321, 0.663, limestone, 0.112, 5, 5)
  f.post(u, y + 1.395, z, 0.098, 0.279, stone, 0.027, 6, 5)
}

// The south bay stands proud of the plain city survey. Light reaches
// the leaves through a series of pointed mouldings, under a glazed oriel.
function south(b, labels) {
  const { x, z, a, h } = emmanuel,
    f = frame(b, x, z, a)
  const wing = f.local(-8.58, 0, 0)
  coping(wing, 30.501, 15.017)
  wing.box(15.256, 0.302, 0.066, 30.45, 0.614, 0.182, 0x978b7c, 2)
  {
    const p = -6.609
    paired(f, p, 0.914, 0.028, 1.628, 2.837, 2, 1)
    paired(f, p, 5.856, 0.031, 1.704, 2.67, 2, 1)
    paired(f, p, 10.219, 0.035, 1.57, 3.084, 2, 2)
    f.box(p, 5.657, 0.217, 2.052, 0.227, 0.594, ashlar, 5)
  }
  for (let i = 0; i < 4; i++) {
    const u = 5.392 + i * 4.432
    paired(f, u, 2.846, 0.021, 2.344, 5.096, 3, 3)
    paired(f, u, 0.397, 0.018, 1.96, 1.103, 3, 1)
    lancetPane(b, f, u, 9.419, 0.024, 2.382, 3.944, { trim: limestone, t: 0.127, rise: 1.196 })
    for (const s of both) f.box(u + s * 0.397, 11.174, 0.148, 0.106, 3.489, 0.145, ashlar, 5)
    b.level = 1
    for (const n of [-1, 0, 1]) {
      const x = u + n * 0.794,
        tip = 12.936 - Math.abs(n) * 0.484
      for (const s of both)
        f.quad(
          [x + s * 0.382, tip - 0.381, 0.17],
          [x, tip, 0.17],
          [x, tip + 0.099, 0.17],
          [x + s * 0.382, tip - 0.282, 0.17],
          ashlar,
          5,
        )
    }
    b.level = 0
  }
  // Three changes in the parapet height above the chapel light.
  f.box(0, 10.853, 0.204, 5.912, 10.133, 0.576, wallStone, 2)
  f.box(0, 15.218, 0.183, 5.969, 1.716, 0.715, wallStone, 2)
  f.box(0, 16.314, 0.172, 3.721, 0.501, 0.695, wallStone, 2)
  f.box(0, 16.585, 0.151, 3.904, 0.111, 0.826, ashlar, 5)
  f.box(0, 16.077, 0.154, 6.123, 0.125, 0.835, ashlar, 5)
  for (const s of both) {
    f.box(s * 3.059, 7.26, 0.226, 0.663, 14.507, 0.59, wallStone, 2)
    f.box(s * 3.007, 14.604, 0.183, 0.789, 0.19, 0.767, ashlar, 5)
    f.box(s * 2.811, 10.872, 0.417, 0.308, 10.299, 0.346, ashlar, 5)
    f.box(s * 2.488, 3.085, 0.583, 0.857, 6.159, 1.261, wallStone, 2)
    f.box(s * 2.489, 0.442, 0.733, 1.065, 0.904, 1.542, stone, 2)
    stop(f, s * 2.501, 5.271, 1.144)
  }
  f.box(0, 6.046, 0.594, 5.578, 0.547, 1.281, wallStone, 2)
  // Follow the actual outer voussoirs to the lintel. A rectangular
  // backing at this depth would cut across the inner arch.
  const spring = h + 2.476
  const edge = (k) => {
    const a = (Math.PI * k) / 14,
      c = Math.cos(a)
    return [2.071 * c, spring + 1.223 * Math.sin(a) + 0.648 * (1 - Math.abs(c)), 1.235]
  }
  for (let k = 0; k < 14; k++) {
    const p = edge(k),
      q = edge(k + 1)
    f.quad(q, p, [p[0], 6.104, 1.235], [q[0], 6.104, 1.235], wallStone, 2)
  }
  f.box(0, 6.278, 0.646, 5.609, 0.214, 1.382, limestone, 5)
  // A split vertical composition with three leaded panes below and
  // five above the transom, behind a band of blind tracery.
  lancet(f, 0, 8.36, 0.538, 3.099, 5.776, {
    lights: 5,
    deep: true,
    trim: limestone,
    rise: 1.97,
    thick: 0.134,
    cross: 0,
  })
  paired(f, 0, 6.513, 0.594, 3.243, 1.949, 5, 1)
  f.box(0, 8.909, 0.647, 3.204, 1.506, 0.211, stone, 2)
  for (let j = -2; j <= 2; j++) {
    const u = j * 0.623
    f.box(u - 0.289, 8.918, 0.762, 0.068, 1.499, 0.194, ashlar, 5)
    pointed(f, u, 9.281, 0.823, 0.235, 0.293, 0.043, 0.067, limestone, 5)
  }
  // The door recess has a solid backing. The exposed jambs taper
  // back from the arch to the dark timber doors.
  f.box(0, 2.997, 0.077, 4.087, 4.396, 0.346, 0x211f1c)
  lancet(f, 0, h, 0.259, 2.644, 3.673, { door: true, trim: stone, rise: 1.222, deep: true, thick: 0.194 })
  const sy = spring
  for (let i = 0; i < 4; i++) {
    const r = 1.516 + 0.142 * i,
      Z = 0.829 + i * 0.179
    pointed(f, 0, sy, Z, r, r * 0.897, 0.141, 0.692, i % 2 ? ashlar : stone, 14)
    for (const s of both)
      f.box(s * (r + 0.061), (sy + h) * 0.5, Z - 0.293, 0.131, sy - h, 0.592, i % 2 ? ashlar : stone, 5)
  }
  labels.add(f, -2.449, 2.414, 1.222, 0.83, 0.246, 'Emmanuel College', 'stone')
  railings(f, emmanuel)
}

function niche(f) {
  // The canopy and figure on the Queen's Park elevation. The short
  // folded planes suggest the robe at normal street viewing distance.
  f.post(0, 11.442, 0.46, 0.184, 0.51, ashlar, 0.572, 8, 5)
  f.post(0, 11.938, 0.462, 0.621, 0.179, stone, 0.668, 8, 5)
  f.box(0, 13.314, 0.272, 1.16, 2.436, 0.664, 0x7d6b53, 2)
  f.post(0, 12.081, 0.782, 0.367, 1.883, limestone, 0.239, 8, 5)
  f.post(0, 13.938, 0.807, 0.233, 0.362, ashlar, 0.181, 8, 5)
  for (const s of both)
    f.line([0.208 * s, 13.728, 0.803], [0.091 * s, 13.361, 1.015], 0.124, ashlar, 0.089, 6, 5)
  for (const s of both) f.post(0.532 * s, 12.062, 0.648, 0.067, 2.198, cap, 0.072, 7, 5)
  f.post(0, 14.261, 0.651, 0.764, 0.229, limestone, 0.842, 8, 5)
  for (let k = 0; k < 8; k++) {
    const g = f.local(0, 0, 0.651, (TAU * k) / 8)
    g.post(0, 14.47, 0.717, 0.073, 0.759, ashlar, 0.09, 6)
    g.post(0, 15.172, 0.717, 0.151, 0.68, stone, 0.021, 6, 5)
  }
}

function tower(f, labels, west) {
  const w = west ? 6.659 : 6.547
  for (const s of both) {
    f.box(s * 2.918, 8.461, 0.056, 0.618, 13.247, 0.379, wallStone, 2)
    f.box(s * 2.918, 1.076, 0.096, 0.713, 2.191, 0.462, stone, 5)
    f.box(s * 2.918, 12.124, 0.082, 0.703, 0.134, 0.482, limestone, 5)
  }
  f.box(0, 14.512, 0.066, w + 0.11, 2.357, 0.413, wallStone, 2)
  f.box(0, 15.69, 0.082, w + 0.157, 0.172, 0.524, ashlar, 5)
  lancet(f, 0, 5.629, 0.024, 2.875, 5.439, {
    lights: 3,
    trim: limestone,
    rise: 1.606,
    deep: true,
    thick: 0.152,
  })
  if (west) {
    niche(f)
    for (const x of [-2.674, 0, 2.674])
      f.box(x, 15.983, 0.077, x === 0 ? 2.209 : 1.238, 0.611, 0.447, ashlar, 5)
    lancet(f, 0, 0.046, 0.047, 2.923, 4.734, {
      door: true,
      rise: 1.836,
      thick: 0.158,
      deep: true,
      trim: ashlar,
    })
    labels.add(f, 2.163, 1.476, 0.124, 0.778, 0.21, 'Emmanuel', 'stone')
  } else {
    paired(f, 0, 0.755, 0.026, 2.618, 3.213, 4, 2)
    f.box(0, 12.738, 0.063, w, 0.121, 0.217, ashlar, 5)
  }
}
function elevation(b, x, z, u, v, n, door = false) {
  const f = wall(b, x, z, u, v)
  const w = Math.hypot(u - x, v - z)
  coping(f, w, 15.009)
  f.box(w * 0.5, 0.342, 0.061, w, 0.697, 0.172, 0xa29279, 2)
  for (let i = 0; i < n; i++) {
    const a = (w * (i + 0.5)) / n
    const count = w / n > 5 ? 4 : 3
    const width = Math.min(3.462, (w / n) * 0.621)
    if (door && i === n - 1) {
      lancet(f, a, 0.035, 0.031, 1.808, 3.431, { door: true, trim: limestone, thick: 0.167, rise: 0.891 })
      paired(f, a, 5.629, 0.025, 1.548, 2.299, 2, 2)
    } else {
      paired(f, a, 1.161, 0.016, width, 1.52, count, 1)
      paired(f, a, 3.459, 0.024, width, 4.224, count, 3)
    }
    paired(f, a, 9.583, 0.024, width, 3.859, count, 2)
  }
}

function loop(b) {
  const f = frame(b, ...bronzeLoop, 0.46)
  // Cast bronze loop in a circular planter on the paved forecourt.
  f.post(0, 0.013, 0, 1.636, 0.472, 0xbdb3a2, 1.671, 20, 5)
  f.post(0, 0.479, 0, 1.408, 0.022, 0x4c5031, 1.409, 20)
  const point = (a, S, Y) => [
    Math.sin(a) * (0.855 + S * 0.156),
    1.346 - Math.cos(a) * (0.897 + S * 0.166),
    Y * 0.237 + Math.sin(a * 2) * 0.094,
  ]
  const ends = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  for (let i = 0; i < 31; i++) {
    const a = (TAU * (i + 0.281)) / 32,
      c = (TAU * (i + 1.281)) / 32
    for (let j = 0; j < 4; j++) {
      const p = ends[j],
        q = ends[(j + 1) % 4]
      f.quad(point(a, ...p), point(c, ...p), point(c, ...q), point(a, ...q), j === 0 ? 0x423323 : 0x62493a, 8)
    }
  }
}
export function emmanuelCollege(b, labels) {
  south(b, labels)
  tower(frame(b, 335.825, -474.625, -1.5783), labels, true)
  tower(frame(b, 356.225, -474.575, 1.5632), labels, false)
  elevation(b, 338.3, -471.25, 338.1, -446.35, 4)
  elevation(b, 338.45, -497.2, 338.3, -477.95, 3)
  elevation(b, 353.6, -456.65, 353.7, -471.35, 3, true)
  elevation(b, 353.8, -477.9, 354, -503, 4)
  elevation(b, 368.6, -446.1, 368.7, -456.5, 2)
  elevation(b, 368.7, -456.5, 353.6, -456.65, 3)
  loop(b)
}
