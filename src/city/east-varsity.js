import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { wall, strip, both } from './east-stone.js'
import { varsityScreen } from './east-access.js'

const blue = 0x184376,
  navy = 0x142c50,
  rim = 0x242e38,
  alum = 0xafb6b8
const concrete = 0xbcb8ab,
  steel = 0x798184,
  blueGlass = 0x3c5363
const red = 0x975848,
  cap = 0xcbbea9,
  shade = 0x6c635b
const paint = 0xf2efea
const pi = Math.PI

function service(f, u, h = 2.676) {
  f.box(u, h * 0.5, 0.067, 2.37, h, 0.239, rim)
  for (const s of both) {
    f.box(u + s * 0.558, h * 0.5, 0.164, 1.078, h - 0.172, 0.089, 0x385273)
    panel(f, u + s * 0.568, h * 0.696, 0.224, 0.685, 0.727, blueGlass, 1)
    f.box(u + s * 0.566, h * 0.37, 0.271, 0.926, 0.095, 0.134, alum)
    f.box(u + s * 0.556, 0.149, 0.229, 0.971, 0.136, 0.035, steel)
  }
  f.box(u, h + 0.107, 0.184, 2.799, 0.206, 0.462, concrete, 5)
}

function arenaBrick(b, f, w, n) {
  const dx = w / n
  f.box(w * 0.5, 0.418, 0.052, w + 0.038, 0.893, 0.187, shade, 5)
  f.box(w * 0.5, 0.914, 0.104, w + 0.146, 0.127, 0.276, cap, 5)
  f.box(w * 0.5, 5.012, 0.103, w + 0.061, 0.118, 0.247, cap, 5)
  f.box(w * 0.5, 8.574, 0.094, w + 0.195, 0.347, 0.398, concrete, 5)
  f.box(w * 0.5, 8.821, 0.117, w + 0.188, 0.151, 0.593, steel)
  for (let i = 0; i <= n; i++) {
    const x = i * dx
    f.box(x, 4.346, 0.115, 0.525, 8.317, 0.356, red, 3)
    f.box(x, 1.046, 0.171, 0.629, 2.127, 0.424, red, 3)
    f.box(x, 2.157, 0.179, 0.677, 0.147, 0.482, cap, 5)
    if (i === n) continue
    const u = x + dx * 0.5,
      W = dx * 0.691
    curtain(f, u, 6.774, 0.075, W, 1.639, 4, 2, {
      frame: rim,
      glass: blueGlass,
      bar: 0.065,
      depth: 0.137,
      low: true,
    })
    f.box(u, 5.902, 0.127, W + 0.267, 0.166, 0.338, cap, 5)
    f.box(u, 7.666, 0.112, W + 0.221, 0.155, 0.283, cap, 5)
    if (i % 4 !== 1) {
      const width = W * 0.55
      panel(f, u, 2.135, 0.089, width, 0.708, rim)
      b.level = 1
      for (let j = 0; j < 5; j++) panel(f, u, 1.841 + 0.15 * j, 0.107, width, 0.035, steel)
      b.level = 0
    }
  }
}

// Follow the four actual roof planes. Metal seams terminate at the
// corresponding hip or ridge instead of extending across the corner.
function arenaRoof(b) {
  const A = [73.5, 8.849, -545.7],
    B = [118.2, 8.849, -545.3]
  const C = [118.95, 8.849, -625.25],
    D = [74.25, 8.849, -625.65]
  const R = [96.05, 19.65, -567.9],
    S = [96.4, 19.65, -603.1]
  const mix = (a, c, t) => a.map((v, i) => v * (1 - t) + c[i] * t)
  const raised = (p, h) => [p[0], p[1] + h, p[2]]
  for (const [a, c, p, q, n] of [
    [A, D, R, S, 57],
    [C, B, S, R, 57],
    [B, A, R, R, 32],
    [D, C, S, S, 32],
  ]) {
    if (p === q) b.triangle(a, c, p, alum, 5)
    else b.quad(a, c, q, p, alum, 5)
    for (let j = 1; j < n; j++) {
      const k = j / n,
        end = p === q ? p : mix(p, q, k)
      const x = mix(a, c, k + 0.00064)
      b.level = 1
      b.quad(
        raised(mix(a, c, k), 0.057),
        raised(x, 0.057),
        raised(end, 0.057),
        raised(mix(p, q, Math.max(0.0001, k - 0.0012)), 0.057),
        steel,
        5,
      )
      b.level = 0
    }
  }
  const f = wall(b, 73.5, -545.7, 118.2, -545.3)
  // South-facing bands of dark photovoltaic modules visible on the
  // aerial image. The panel edges lie on the slope in local coordinates.
  const m = (x, d, h = 0.117) => [x, 8.852 + d * 0.484 + h, -d]
  for (let row = 0; row < 4; row++) {
    const d = 1.058 + 1.662 * row
    for (let i = row; i < 19 - row; i++) {
      if (i === 9) continue
      const x = 3.052 + i * 1.979
      f.quad(
        m(x, d),
        m(x + 1.852, d),
        m(x + 1.852, d + 1.487),
        m(x, d + 1.487),
        i % 2 ? 0x36475a : 0x2a3749,
        1,
      )
      b.level = 1
      f.quad(
        m(x + 0.902, d, 0.131),
        m(x + 0.939, d, 0.131),
        m(x + 0.939, d + 1.487, 0.131),
        m(x + 0.902, d + 1.487, 0.131),
        alum,
      )
      b.level = 0
    }
  }
  for (const [a, c] of [
    [A, R],
    [B, R],
    [C, S],
    [D, S],
    [R, S],
  ])
    b.rod(a, c, 0.147, steel, 0.147, 6)
  // Long central roof monitor and the line of service plant at the north.
  const g = wall(b, 96.035, -567.87, 96.411, -603.124)
  g.box(17.462, 19.961, 0, 35.907, 0.867, 3.19, steel, 5)
  g.box(17.462, 20.451, 0, 36.188, 0.189, 3.407, 0xd6dad9, 5)
  for (const side of both) {
    const a = g.local(17.462, 0, side * 1.597, side === 1 ? 0 : pi)
    for (let i = 0; i < 8; i++) panel(a, (i - 3.5) * 4.266, 19.917, 0.019, 3.977, 0.47, 0x434e54)
  }
  const north = wall(b, 117.75, -630.639, 75.76, -630.985)
  for (let i = 0; i < 6; i++) {
    const x = 3.812 + 5.734 * i
    north.box(x, 9.431, -2.417, 3.731, 1.299, 2.248, concrete, 5)
    north.box(x, 9.637, -1.267, 3.211, 0.633, 0.059, steel)
  }
}

export function varsityArena(b, labels) {
  const east = wall(b, 118.214, -545.285, 118.963, -625.232)
  arenaBrick(b, east, 79.942, 14)
  for (const u of [8.521, 54.251, 77.089]) service(east, u)
  // A service bay at the centre of the park-facing side.
  east.box(37.1, 2.316, 0.121, 4.417, 4.551, 0.239, rim)
  for (let i = 0; i < 18; i++) east.box(37.1, 0.198 + 0.234 * i, 0.253, 4.209, 0.216, 0.082, 0x697075, 5)
  east.box(37.092, 4.577, 0.194, 4.844, 0.262, 0.531, cap, 5)
  for (const i of [2, 6, 10, 13]) east.box(5.711 * i, 4.221, 0.327, 0.268, 0.584, 0.214, 0xbeb7a0, 6)
  const south = wall(b, 73.441, -535.946, 99.259, -535.702)
  arenaBrick(b, south, 25.786, 5)
  const side = wall(b, 102.607, -545.459, 118.199, -545.288)
  arenaBrick(b, side, 15.571, 3)
  service(side, 7.767)
  const north = wall(b, 117.744, -630.637, 75.75, -631.004)
  arenaBrick(b, north, 41.977, 7)
  service(north, 8.962)
  service(north, 33.018)
  curtain(south, 12.861, 2.124, 0.347, 13.196, 3.988, 8, 1, { frame: alum, glass: blueGlass })
  glassEntry(south, 12.873, 0.076, 0.493, 5.747, 6, { frame: blue, mat: alum })
  south.box(12.898, 3.981, 1.092, 14.735, 0.303, 2.429, navy)
  south.box(12.898, 4.199, 2.264, 14.742, 0.229, 0.112, alum)
  labels.add(south, 12.891, 3.946, 2.338, 5.613, 0.532, 'Varsity Arena')
  for (const x of [-5.747, 0, 5.747]) south.box(12.878 + x, 3.808, 1.775, 0.765, 0.05, 0.204, 0xf3e8ce, 6)
  // Paved apron and link to the service road on the Trinity side.
  south.box(13.472, 0.019, 4.009, 22.041, 0.096, 8.114, 0xa09d90, 5)
  south.box(12.873, 0.014, 11.416, 5.537, 0.095, 7.044, 0xa5a299, 5)
  for (let i = 0; i < 11; i++) south.box(2.619 + i * 2.176, 0.068, 4.092, 0.023, 0.006, 7.989, 0x656358)
  for (let i = 1; i < 6; i++) south.box(13.461, 0.068, i * 1.316, 21.943, 0.006, 0.025, 0x727069)
  arenaRoof(b)
}

// Cantilevered covers over the stepped seats in paving.js. A service
// concourse behind the top row replaces the previous solid box that
// passed through six rows of seats.
function truss(f, u) {
  f.box(u, 9.872, -2.956, 0.21, 4.137, 0.559, steel)
  f.box(u, 10.856, 1.631, 0.129, 0.236, 12.838, alum)
  f.box(u, 12.081, 1.631, 0.122, 0.143, 12.838, steel)
  for (let j = 0; j < 7; j++) {
    const v = -4.386 + j * 1.746
    f.line([u, j % 2 ? 10.956 : 11.966, v], [u, j % 2 ? 11.966 : 10.956, v + 1.746], 0.064, alum)
  }
  f.line([u, 8.045, -2.965], [u, 10.909, 0.185], 0.139, concrete)
}

export function varsityStand(b, labels) {
  // +u follows the rows south from Bloor, +v looks onto the field.
  const stand = frame(b, 63.214, -692, -pi * 0.5)
  stand.box(76.187, 3.846, -5.049, 152.25, 7.869, 10.654, 0xaaa9a6, 5)
  stand.box(76.17, 7.786, -4.959, 152.593, 0.33, 10.967, concrete, 5)
  const west = stand.local(0, 0, 0.429)
  for (let i = 0; i <= 9; i++) {
    const x = 3.172 + i * 16.264
    truss(stand, x)
    if (i === 9) continue
    const u = x + 8.132
    // An open service rail, light fascia and photovoltaic panel banks.
    stand.box(u, 12.237, 1.447, 16.192, 0.137, 12.703, concrete, 5)
    stand.box(u, 12.376, 7.812, 16.237, 0.194, 0.229, alum)
    stand.box(u, 12.41, -4.842, 16.246, 0.248, 0.378, alum)
    const rows = 5
    for (let k = 0; k < rows; k++) {
      const v = -3.769 + k * 2.336
      for (let j = 0; j < 6; j++) {
        const x = u + (j - 2.5) * 2.398
        stand.quad(
          [x - 1.154, 12.361, v - 1.087],
          [x + 1.154, 12.361, v - 1.087],
          [x + 1.154, 12.541, v + 1.083],
          [x - 1.154, 12.541, v + 1.083],
          j % 2 ? 0x2b3b50 : 0x354960,
          1,
        )
      }
    }
    curtain(west, u, 6.873, 0.127, 14.968, 1.274, 8, 1, { frame: rim, glass: blueGlass, low: true })
    if (i > 0 && i < 8) west.box(u, 8.451, -0.188, 16.137, 1.004, 0.184, blue)
  }
  stand.box(76.231, 12.044, 7.657, 146.583, 0.42, 0.24, paint)
  stand.box(76.187, 8.123, -1.162, 152.341, 0.338, 2.983, steel)
  for (const k of [0, 1]) {
    const f = k ? stand.local(152.419, 0, -5.034, pi * 0.5) : stand.local(-0.007, 0, -5.034, -pi * 0.5)
    curtain(f, 0, 3.807, 0.139, 10.547, 7.414, 5, 2, { frame: steel, glass: blueGlass })
    glassEntry(f, 0, 0.058, 0.347, 4.172, 4, { frame: navy, mat: alum })
    f.box(0, 3.077, 0.771, 6.511, 0.214, 1.748, blue)
    labels.add(f, 0, 3.373, 1.721, 5.761, 0.81, k ? 'Varsity Pavilion' : 'Varsity Centre')
    f.box(0, 3.451, 1.558, 6.263, 0.962, 0.198, navy)
  }
  stand.box(-3.082, 0.019, -4.992, 6.461, 0.101, 11.633, 0xa8a69f, 5)
  stand.box(3.839, 0.021, 1.231, 7.942, 0.09, 3.294, 0xa8a69f, 5)
  const front = stand.local(4.814, 0, 0.283)
  curtain(front, 0, 3.732, 0.099, 8.949, 7.285, 5, 2, { frame: steel, glass: blueGlass })
  glassEntry(front, 0, 0.066, 0.302, 3.911, 4, { frame: navy, mat: alum })
  labels.add(front, 0, 3.351, 0.397, 4.662, 0.653, 'Varsity Centre')
}

function leaf(f, x, y, v, r) {
  const pts = [
    [-0.036, -0.461],
    [-0.053, -0.211],
    [-0.394, -0.261],
    [-0.344, -0.153],
    [-0.559, 0.046],
    [-0.433, 0.072],
    [-0.458, 0.292],
    [-0.266, 0.227],
    [-0.243, 0.348],
    [-0.158, 0.176],
    [-0.214, 0.491],
    [-0.109, 0.423],
    [0, 0.64],
    [0.109, 0.423],
    [0.214, 0.491],
    [0.158, 0.176],
    [0.243, 0.348],
    [0.266, 0.227],
    [0.458, 0.292],
    [0.433, 0.072],
    [0.559, 0.046],
    [0.344, -0.153],
    [0.394, -0.261],
    [0.053, -0.211],
    [0.036, -0.461],
  ]
  const point = (p) => [x + r * p[0], y + r * p[1], v]
  for (let j = 0; j < pts.length; j++)
    f.tri([x, y, v], point(pts[j]), point(pts[(j + 1) % pts.length]), 0xb42c3c)
}

export function varsityBoard(b, labels) {
  const s = varsityScreen,
    f = frame(b, s.x, s.z, s.a)
  f.box(0, 1.478, 0, s.w, 3.017, 0.466, 0x964b3a, 3)
  f.box(0, 0.292, 0, s.w + 0.137, 0.671, 0.587, shade, 5)
  f.box(0, 3.046, 0, s.w + 0.174, 0.175, 0.621, cap, 5)
  for (let i = 0; i < 12; i++) f.box(((i - 5.5) * s.w) / 11, 1.588, 0, 0.588, 3.081, 0.581, red, 3)
  f.box(0, 6.828, -0.69, 17.976, 7.694, 1.109, rim)
  for (const sign of both) {
    f.box(sign * 7.936, 1.764, -0.685, 0.506, 3.592, 0.538, steel)
    f.box(sign * 9.021, 6.869, -0.692, 0.173, 7.882, 1.212, alum)
  }
  f.box(0, 10.732, -0.684, 18.215, 0.187, 1.272, alum)
  panel(f, 0, 6.845, -0.121, 17.857, 7.555, navy)
  labels.add(f, 0.057, 8.621, -0.088, 14.542, 2.421, 'VARSITY BLUES')
  for (let j = 0; j < 11; j++)
    leaf(f, (j - 5) * 1.366, 4.65 + 0.391 * Math.sin(j * 1.287), -0.052, 1.073 + 0.351 * Math.cos(j * 4.135))
  const inner = f.local(0, 0, -1.298, pi)
  panel(inner, 0, 6.811, 0.052, 17.689, 7.486, 0x151f2b)
  labels.add(inner, 0, 8.619, 0.085, 15.132, 1.981, 'Varsity Stadium')
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 5.003
    inner.box(x, 5.333, 0.073, 4.508, 2.039, 0.119, 0x0e151f)
    b.level = 1
    for (let j = 0; j < 11; j++) panel(inner, x, 4.47 + j * 0.167, 0.151, 4.311, 0.027, 0x203143)
    b.level = 0
  }
}
