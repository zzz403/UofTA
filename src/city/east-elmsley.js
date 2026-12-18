import { frame, TAU } from './geometry.js'
import { glassEntry, panel } from './curtain.js'
import { wall, strip, both } from './east-stone.js'
import { elmsley, clockTower, arcadeFront } from './east-access.js'

const stone = 0xc5bca8,
  ashlar = 0xd3c9b4,
  edge = 0xe2dbc8
const sill = 0xe1dfd3,
  bronze = 0x343334,
  iron = 0x28282a
const panes = [0x313d43, 0x2c3743, 0x434c51, 0x384547, 0x47515b]

// The floor lines disappear on the long faces. A broad mullion,
// a smaller ventilator and a single cut stone sill define each room.
// Keep glass at range, reveals at middle distance and frame lips close.
export function casement(b, f, x, y, w, h, seed, split = true, v = 0) {
  const X = w * 0.5,
    l = x - X,
    r = x + X,
    lo = y - h * 0.5,
    hi = y + h * 0.5
  const z = v + 0.031,
    Z = v + 0.119,
    t = 0.073
  panel(f, x, y, z, w, h, panes[seed % panes.length], 1)
  b.level = 1
  for (const s of both) {
    const u = x + s * X
    f.quad([u, lo, z], [u, hi, z], [u + s * t, hi + t, Z], [u + s * t, lo, Z], s < 0 ? 0x847e72 : 0xb5ac98, 5)
    f.quad([u + s * t, lo, Z], [u + s * t, hi + t, Z], [u + s * t, hi + t, v], [u + s * t, lo, v], ashlar, 5)
  }
  f.quad([l, hi, z], [r, hi, z], [r + t, hi + t, Z], [l - t, hi + t, Z], 0x615949)
  f.quad([l - t, hi + t, Z], [r + t, hi + t, Z], [r + t, hi + t, v], [l - t, hi + t, v], edge, 5)
  f.quad(
    [l - 0.112, lo, Z + 0.053],
    [r + 0.112, lo, Z + 0.053],
    [r + 0.112, lo, v],
    [l - 0.112, lo, v],
    sill,
    5,
  )
  panel(f, x, lo - 0.046, Z + 0.054, w + 0.226, 0.098, ashlar, 5)
  if (split) panel(f, x + w * 0.184, y, z + 0.019, 0.066, h, bronze)
  b.level = 2
  for (const s of both) panel(f, x + s * (X - 0.031), y, z + 0.014, 0.064, h, bronze)
  for (const l of [lo + 0.031, hi - 0.031]) panel(f, x, l, z + 0.014, w, 0.064, bronze)
  if (split) panel(f, x + w * 0.343, lo + h * 0.288, z + 0.022, w * 0.314, 0.054, iron)
  if (seed % 13 < 4) {
    const drape = h * (0.208 + 0.062 * (seed % 4))
    panel(
      f,
      x - (split ? 0.158 * w : 0),
      hi - drape * 0.5 - 0.057,
      z + 0.009,
      w * (split ? 0.619 : 0.921),
      drape,
      seed % 2 ? 0x867d6f : 0x868889,
      5,
    )
  }
  panel(f, x, lo - 0.121, z, w + 0.164, 0.056, 0x736b60)
  b.level = 0
}

function wing(b, x, z, u, v, n, options = {}) {
  const { h = 13, skip = -1, offset = 0, room = 1.619, levels = 4 } = options
  const f = wall(b, x, z, u, v),
    w = Math.hypot(x - u, z - v),
    d = w / n
  f.box(w * 0.5, h, 0.021, w + 0.117, 0.154, 0.265, edge, 5)
  f.box(w * 0.5, h - 0.164, 0.032, w + 0.071, 0.125, 0.146, 0xb7ae9d, 5)
  f.box(w * 0.5, 0.229, 0.019, w, 0.433, 0.136, 0x9c9488, 5)
  for (let j = 0; j < n; j++) {
    const a = d * (j + 0.5) + offset
    for (let k = 0; k < levels; k++) {
      if (!k && j === skip) continue
      casement(b, f, a, 1.66 + 3.101 * k, Math.min(d * 0.648, room), 1.686, (k + 5) * (j + 13) + n + levels)
    }
  }
  return f
}
function shield(f, x, y, z, reverse) {
  const white = 0xe9e8db,
    colour = reverse ? 0x395570 : 0x075391
  function field(q, w, h, c) {
    panel(f, x, y + 0.085, q, w, h - 0.171, c)
    f.tri([x - w * 0.5, y + 0.17 - h * 0.5, q], [x, y - h * 0.5, q], [x + w * 0.5, y + 0.17 - h * 0.5, q], c)
  }
  field(z, 0.529, 0.737, iron)
  field(z + 0.012, 0.495, 0.698, white)
  for (const s of both) panel(f, x + s * 0.122, y + 0.085 * s, z + 0.024, 0.239, 0.312, colour)
  for (const s of both) {
    panel(f, x + s * 0.122, y + 0.095 * s, z + 0.038, 0.171, 0.042, white)
    panel(f, x + s * 0.122, y + 0.095 * s, z + 0.039, 0.041, 0.217, white)
  }
}
function portersDesk(b, labels) {
  const e = elmsley,
    f = frame(b, e.x, e.z, e.a)
  const h = e.h
  // The star on the college's own campus map is centred between
  // the four-storey dormitory and the low north wing on St Mary.
  const north = wall(b, 555.45, -441.95, 531.75, -442.2)
  north.box(11.876, 5.992, 0.022, 23.811, 0.174, 0.229, edge, 5)
  for (let i = 0; i < 5; i++) {
    const x = 1.642 + 3.364 * i
    for (const k of [0, 1]) casement(b, north, x, 1.547 + 2.693 * k, 1.704, 1.646, i + 12 + k * 4)
  }
  for (const x of [-1.089, 1.089]) casement(b, f, x, 4.895, 1.142, 1.671, 15, false, 0.055)
  f.box(0, 3.916, 1.199, 6.293, 0.571, 2.524, ashlar, 5)
  f.box(0, 4.206, 1.221, 6.508, 0.137, 2.693, edge, 5)
  f.box(0, 3.692, 2.474, 5.108, 0.243, 0.146, stone, 5)
  f.box(0, 3.764, 1.256, 4.682, 0.322, 2.497, 0x8e8473, 5)
  f.box(0, 3.583, 1.654, 0.814, 0.064, 0.193, 0xfff2cc, 6)
  for (const s of both) {
    f.box(s * 2.659, 1.856, 1.204, 0.918, 3.744, 2.514, stone, 5)
    f.box(s * 2.583, 1.872, 2.452, 0.621, 3.828, 0.192, edge, 5)
    f.box(s * 2.239, 1.89, 2.385, 0.129, 3.503, 0.218, ashlar, 5)
    shield(f, s * 2.612, 2.215, 2.574, s === 1)
    panel(f, s * 1.592, 1.989, 0.049, 0.921, 3.219, 0x27343f, 1)
    f.box(s * 1.581, 0.431, 0.12, 1.011, 0.263, 0.237, bronze)
  }
  panel(f, 0, 3.146, 0.068, 2.153, 0.796, 0x283d46, 1)
  glassEntry(f, 0, h, 0.096, 2.041, 2, { frame: bronze, h: 2.319 })
  labels.add(f, 0, 3.118, 0.146, 1.861, 0.409, 'Elmsley Hall', 'stone')
  labels.add(f, 3.757, 1.846, 0.183, 0.99, 0.606, '81 St Mary St', 'campus')
  // Flush, accessible entrance from Brennan Courtyard.
  const g = wall(b, 531.8, -433, 538, -432.8)
  g.box(3.112, 3.104, 0.492, 5.92, 0.155, 1.303, ashlar, 5)
  panel(g, 3.088, 1.506, 0.048, 5.498, 2.897, iron)
  for (const s of both) panel(g, 3.088 + s * 1.87, 1.562, 0.067, 1.464, 2.721, 0x33434c, 1)
  glassEntry(g, 3.088, 0.062, 0.091, 2.059, 2, { frame: bronze })
  labels.add(g, 3.088, 2.622, 0.126, 1.664, 0.367, 'Elmsley Hall', 'stone')
  casement(b, g, 3.099, 4.432, 2.259, 1.646, 4)
}
export function elmsleyHall(b, labels) {
  const east = wing(b, 531.1, -378.3, 531.8, -433, 16, { skip: 1 })
  glassEntry(east, 5.121, 0.067, 0.096, 2.103, 2, { frame: bronze })
  wing(b, 516.75, -411.77, 516.35, -378.15, 10)
  wing(b, 517.15, -438.2, 516.95, -421.02, 5)
  const west = wing(b, 514.8, -421.05, 514.7, -411.8, 3, { h: 15, skip: 1 })
  glassEntry(west, 4.628, 0.059, 0.069, 2.303, 2, { frame: bronze, hood: 0.941 })
  for (const x of [1.551, 4.627, 7.737]) casement(b, west, x, 13.834, 1.64, 1.046, 3)
  wing(b, 531.75, -441.3, 527.15, -441.35, 1)
  wing(b, 527.15, -442.4, 523.2, -442.45, 2, { room: 1.037 })
  wing(b, 520.5, -438.15, 517.15, -438.2, 1)
  wing(b, 523, -441.3, 520.55, -441.25, 1, { room: 1.072 })
  wing(b, 518.55, -374.5, 522, -374.5, 1)
  wing(b, 526.35, -374.6, 529.15, -374.6, 1)
  wing(b, 529.2, -378.25, 531.1, -378.3, 1, { room: 0.985 })
  const g = wing(b, 522, -373.45, 526.35, -373.4, 2, { room: 1.429 })
  for (let k = 0; k < 3; k++) g.box(2.176, 3.184 + k * 3.111, 0.127, 4.375, 0.151, 0.299, ashlar, 5)
  // Charbonnel Lounge is the much lower volume extending east.
  wing(b, 537.95, -424.05, 560.6, -423.75, 6, { h: 6, levels: 2 })
  wing(b, 560.6, -423.75, 560.7, -435.2, 3, { h: 6, levels: 2 })
  wing(b, 538, -432.8, 537.95, -424.05, 2, { h: 6, levels: 2 })
  portersDesk(b, labels)
}

// The tower is missing from the low, three-metre doorway mesh.
// Its slim rectangular footprint and the bend in the canopy are
// separate in the plan. The clock faces the open space to the south.
function clock(b) {
  const { x, z, a, w, d } = clockTower
  const g = frame(b, x, z, a),
    height = 22.764
  g.box(0, height * 0.5, 0, w, height, d, stone, 5)
  g.box(0, height - 0.097, 0, w + 0.166, 0.197, d + 0.165, edge, 5)
  g.box(0, height - 0.234, 0, w + 0.082, 0.083, d + 0.087, 0x877b6c)
  const h = height - 2.999,
    q = d * 0.5
  g.box(0, h, q + 0.119, 2.131, 3.818, 0.188, 0x615952)
  g.box(0, h, q + 0.181, 2.037, 3.732, 0.16, 0xe2e0d9, 5)
  for (const s of both) panel(g, 0.546 * s, h, q + 0.267, 0.966, 3.669, 0xf1ede7)
  panel(g, 0, h, q + 0.284, 0.061, 3.711, bronze)
  panel(g, 0, h, q + 0.285, 2.037, 0.056, bronze)
  for (let i = 0; i < 12; i++) {
    const t = (i * TAU) / 12,
      u = Math.sin(t),
      v = Math.cos(t)
    strip(g, 0.729 * u, h + 0.729 * v, 0.9 * u, h + 0.9 * v, q + 0.301, i % 3 ? 0.041 : 0.062, bronze)
  }
  // Enamelled metal hour and minute hands with a dark central boss.
  for (const [t, len, width] of [
    [(TAU * 10.17) / 12, 0.575, 0.084],
    [(TAU * 10) / 60, 0.849, 0.049],
  ]) {
    const u = Math.sin(t),
      v = Math.cos(t)
    strip(g, -0.14 * u, h - 0.14 * v, len * u, h + len * v, q + 0.324, width, iron)
  }
  g.line([0, h, q + 0.302], [0, h, q + 0.373], 0.11, 0x885c31, 0.089, 10)
  // Individual courses break up the colour of the very tall blank
  // shaft. The light scored lines follow around the east and west faces.
  for (let j = 0; j < 4; j++) {
    const t = j * Math.PI * 0.5,
      L = j % 2 ? d : w,
      N = j % 2 ? w : d
    const f = g.local(Math.sin(t) * N * 0.5, 0, Math.cos(t) * N * 0.5, t)
    b.level = 1
    for (let i = 0; i < 56; i++) {
      const H = i * 0.393 + 0.466
      panel(f, 0, H, 0.015, L, 0.016, 0xa99f8c, 5)
      b.level = 2
      for (let k = -1; k <= 1; k++) {
        const u = (k + 0.19 * ((i % 3) - 1)) * L * 0.357
        panel(f, u, H + 0.197, 0.016, 0.022, 0.395, 0xb8ae99, 5)
      }
      b.level = 1
    }
    b.level = 0
  }
  // Horizontal striations interrupt the limestone. The regular score
  // joints come from the stone shader, so these stay sparse and shallow.
  b.level = 1
  for (const [x, y, t] of [
    [-0.88, 5.99, 1.49],
    [0.817, 6.318, 1.292],
    [1.31, 9.46, 0.668],
    [-0.459, 12.562, 1.221],
    [0.447, 15.068, 1.415],
    [-1.294, 15.402, 0.966],
    [0.518, 17.723, 1.043],
    [-0.298, 22.211, 1.541],
  ])
    panel(g, x, y, q + 0.026, t, 0.186, 0xb3a994, 5)
  b.level = 0
  const planter = frame(b, 524.127, -360.696, -0.012)
  planter.box(0, 0.267, 0, 4.431, 0.512, 1.427, 0x9c8e73, 2)
  planter.box(0, 0.528, 0, 4.479, 0.071, 1.49, ashlar, 5)
  planter.box(0, 0.576, 0, 4.266, 0.059, 1.295, 0x514638, 10)
}
function galleryHall(b) {
  // Tall narrow lights on the wing directly beside the tower.
  const h = 9.338
  const f = frame(b, 516.139, -356.818, -0.0118)
  f.box(0, (h + 2.81) * 0.5, 0, 11.417, h - 2.81, 18.342, stone, 5)
  f.box(0, h - 0.093, 0, 11.648, 0.218, 18.526, edge, 5)
  f.box(0, h - 0.332, 0, 11.556, 0.113, 18.451, 0xa9a08d, 5)
  for (const [x, z, u, v, n] of [
    [521.75, -347.6, 521.95, -365.9, 8],
    [510.55, -366.05, 510.3, -347.7, 10],
    [510.3, -347.7, 521.75, -347.6, 6],
    [521.95, -365.9, 510.55, -366.05, 6],
  ]) {
    const g = wall(b, x, z, u, v),
      pitch = 1.741
    for (let i = 0; i < n; i++) {
      const a = 1.518 + pitch * i
      panel(g, a, 5.567, 0.09, 1.223, 5.791, iron)
      panel(g, a, 5.557, 0.127, 1.027, 5.588, 0x253137, 1)
      g.box(a - 0.729, 5.534, 0.172, 0.287, 6.268, 0.433, ashlar, 5)
      if (i === n - 1) g.box(a + 0.766, 5.534, 0.172, 0.289, 6.269, 0.43, ashlar, 5)
      b.level = 1
      panel(g, a, 5.607, 0.146, 0.068, 5.589, 0x898478)
      for (const y of [3.884, 6.921]) panel(g, a, y, 0.146, 1.086, 0.067, bronze)
      b.level = 0
    }
    g.box((n - 1) * pitch * 0.5 + 1.519, 2.561, 0.129, n * pitch + 0.174, 0.254, 0.378, ashlar, 5)
  }
}
export function elmsleyClock(b, labels) {
  clock(b)
  galleryHall(b)
  // The roof keeps its measured outline. The passage opens from the
  // south plaza to Brennan Courtyard, with an open service lane west.
  const g = frame(b, 525.243, -370.044, -0.0064)
  g.box(0, 1.464, 0, 6.571, 3.049, 6.879, stone, 5)
  const access = frame(b, 528.507, -370.054, 1.5644)
  glassEntry(access, 0.132, 0.058, 0.073, 2.18, 2, { frame: bronze })
  labels.add(access, 0.125, 2.613, 0.146, 1.482, 0.309, 'Elmsley Hall', 'stone')
  const f = frame(b, 0, 0)
  for (let i = 1; i < arcadeFront.length; i++) {
    const a = arcadeFront[i - 1],
      c = arcadeFront[i],
      h = wall(b, ...a, ...c)
    const w = Math.hypot(a[0] - c[0], a[1] - c[1]),
      m = w * 0.5
    h.box(m, 2.975, -0.068, w + 0.066, 0.512, 0.353, stone, 5)
    h.box(m, 3.246, -0.068, w + 0.09, 0.092, 0.417, edge, 5)
    if (i % 3 === 0) h.box(m, 2.777, -0.763, 0.413, 0.045, 0.166, 0xffe8bd, 6)
  }
  for (const [x, z] of [
    [530.33, -365.402],
    [536.266, -365.398],
    [541.73, -362.937],
  ]) {
    f.post(x, -0.042, z, 0.184, 3.084, ashlar, 0.179, 8, 5)
    f.post(x, 2.707, z, 0.184, 0.266, edge, 0.333, 8, 5)
    f.post(x, 0.031, z, 0.244, 0.229, 0x8c8476, 0.203, 8, 5)
  }
  f.box(536.984, 2.974, -381.147, 11.762, 0.451, 0.361, ashlar, 5)
  f.box(536.984, 3.218, -381.147, 11.884, 0.088, 0.439, edge, 5)
  for (const z of [-369.07, -374.21, -379.093])
    for (const x of [532.174, 539.31]) {
      f.box(x, 2.95, z, 0.644, 0.126, 0.394, 0x776f5f, 5)
      f.box(x, 2.869, z, 0.548, 0.063, 0.323, 0xffe5ba, 6)
    }
  // A pale pedestrian route up to the courtyard avoids patches of
  // turf which older building data classed as a closed interior.
  f.box(536.22, 0.032, -369.214, 14.354, 0.073, 23.978, 0xaca69a, 11)
  f.box(531.861, 0.03, -353.03, 10.762, 0.071, 8.442, 0xc9c3b6, 11)
  const back = frame(b, 543.798, -380.801, -Math.PI * 0.5)
  for (let j = 0; j < 6; j++) casement(b, back, 1.654 + j * 3.346, 1.656, 1.988, 1.989, 10 + j)
  glassEntry(back, 22.156, 0.067, 0.081, 2.124, 2, { frame: bronze })
  labels.add(back, 22.156, 2.609, 0.111, 1.621, 0.418, 'Brennan Hall', 'stone')
}
