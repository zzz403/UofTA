import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { wall } from './east-stone.js'

const shell = 0xe3d9c9,
  joint = 0x897f73,
  rim = 0x353438
const steel = 0x6c7980,
  pane = 0x436170

// Use the actual four corners of each sloping wall. Horizontal mortar
// lines and the shorter vertical joints follow the surface all the way
// around the tilted east end and into the setback over the entrance.
function limestone(b, f, A, B, C, D, n, m) {
  const mix = (a, c, t) => a.map((p, i) => p + (c[i] - p) * t)
  const p = (u, v, d = 0) => {
    const q = mix(mix(A, B, u), mix(D, C, u), v)
    q[2] -= d
    return q
  }
  f.quad(A, B, C, D, shell, 5)
  b.level = 1
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      t = 0.013 / Math.hypot(...B.map((x, j) => x - A[j]))
    f.quad(p(u - t, 0, 0.016), p(u + t, 0, 0.016), p(u + t, 1, 0.016), p(u - t, 1, 0.016), joint)
  }
  for (let i = 0; i <= m; i++) {
    const v = i / m,
      t = 0.013 / (D[1] - A[1])
    f.quad(p(0, v - t, 0.019), p(1, v - t, 0.019), p(1, v + t, 0.019), p(0, v + t, 0.019), joint)
  }
  b.level = 0
}

// A new graphic for the rotating exhibition panels. The tilted red shoe,
// blue ground and coloured paper shapes are all built from flat triangles.
function shoe(f, x, y, z, k, col) {
  const bands = [
    [-1.54, -0.116, -0.306],
    [-1.269, 0.099, -0.391],
    [-0.768, 0.176, -0.39],
    [-0.176, 0.193, -0.287],
    [0.407, 0.809, 0.06],
    [0.777, 0.686, 0.166],
    [1.188, 0.905, 0.143],
    [1.333, 0.523, 0.183],
  ]
  for (let j = 1; j < bands.length; j++) {
    const [a, l, m] = bands[j - 1],
      [c, h, g] = bands[j]
    f.quad(
      [x + a * k, y + m * k, z],
      [x + c * k, y + g * k, z],
      [x + c * k, y + h * k, z],
      [x + a * k, y + l * k, z],
      col,
    )
  }
  f.quad(
    [x + 1.025 * k, y + 0.193 * k, z],
    [x + 1.294 * k, y + 0.193 * k, z],
    [x + 1.241 * k, y - 0.391 * k, z],
    [x + 1.134 * k, y - 0.391 * k, z],
    col,
  )
}
function banner(f, w, h) {
  const k = w / 5.714
  const paper = 0xe3d69b,
    red = 0xd9553c
  f.box(0, 0, 0, w + 0.121, h + 0.128, 0.144, 0xd4d4c9)
  panel(f, 0, 0, 0.089, w, h, 0x24436b)
  f.tri([-w * 0.5, -h * 0.5, 0.098], [0.26 * w, -h * 0.5, 0.098], [-w * 0.5, -0.161 * h, 0.098], 0x39777b)
  f.quad(
    [w * 0.124, -h * 0.5, 0.112],
    [w * 0.326, -h * 0.5, 0.112],
    [-w * 0.115, h * 0.5, 0.112],
    [-w * 0.187, h * 0.5, 0.112],
    0x4976a1,
  )
  f.tri([-w * 0.42, h * 0.5, 0.126], [w * 0.34, h * 0.5, 0.126], [w * 0.454, -0.099 * h, 0.126], 0x0b6180)
  const foot = f.local(-0.052 * w, 0.026 * h, 0.148)
  shoe(foot, 0, -0.159 * k, 0.015, 1.538 * k, 0x63252f)
  shoe(foot, -0.041, 0.042, 0.02, 1.538 * k, red)
  shoe(foot, -0.251 * w, -0.289 * h, 0.043, 0.543 * k, paper)
  shoe(foot, 0.197 * w, 0.33 * h, 0.062, 0.537 * k, paper)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      f.box((w * 0.5 + 0.012) * s, (h * 0.5 + 0.02) * t, -0.239, 0.087, 0.084, 0.678, steel)
      f.box((w * 0.5 + 0.012) * s, (h * 0.5 + 0.02) * t, 0.068, 0.144, 0.144, 0.051, steel)
    }
}

function displays(b, f, w, n, door, labels) {
  curtain(f, w * 0.5, 1.107, 0.098, w, 2.178, n, 1, { frame: rim, glass: 0x2b383d, bar: 0.036 })
  const k = w / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * k
    if (door && j > n - 4) continue
    const c = [0x6e4632, 0x644340, 0x32555b, 0x3e5160][j % 4]
    panel(f, x, 1.126, 0.203, k - 0.092, 1.83, c, 14)
    f.box(x, 0.431, 0.249, k * 0.632, 0.121, 0.076, 0x504d4a)
    f.box(x, 0.501, 0.272, k * 0.577, 0.034, 0.051, 0xe1cba7, 6)
    b.level = 2
    shoe(f, x, 0.78, 0.298, 0.355 + 0.054 * (j % 3), j % 2 ? 0xd49a61 : 0xdbcaab)
    b.level = 0
  }
  if (!door) return
  glassEntry(f, w - 1.477, 0.072, 0.231, 2.124, 2, { h: 2.101, frame: steel, glass: 0x233c45 })
  f.box(w - 2.057, 2.987, 0.839, 2.779, 0.632, 0.131, rim)
  labels.add(f, w - 2.057, 2.988, 0.931, 2.624, 0.563, 'Bata Shoe Museum', 'stone')
}

export function bataMuseum(b, labels) {
  const f = frame(b, 0, 0)
  // Survey 645 also includes the separate high-rise west of the museum.
  // Keep that mesh intact. Only dress the gallery east of its party wall.
  limestone(
    b,
    f,
    [-186.378, 2.203, -706.403],
    [-227.429, 2.203, -703.092],
    [-227.429, 13.363, -703.092],
    [-185.087, 13.363, -706.525],
    33,
    16,
  )
  limestone(
    b,
    f,
    [-186.433, 2.203, -691.792],
    [-186.328, 2.203, -706.403],
    [-185.067, 13.363, -706.525],
    [-185.101, 13.363, -691.825],
    12,
    16,
  )
  // Wing folded above the triangular glass. Clip the stone joints at
  // the diagonal edge instead of running them over the panes.
  const wing = wall(b, -210.426, -704.472, -230.413, -706.94)
  const length = 20.103
  wing.quad([0, 7.66, 0.026], [7.947, 1.939, 0.061], [length, 2.22, 0.03], [length, 9.941, 0.031], shell, 5)
  wing.tri([0, 7.66, 0.026], [length, 9.941, 0.031], [0, 9.941, 0.031], shell, 5)
  b.level = 1
  for (let i = 0; i <= 16; i++) {
    const x = (i * length) / 16
    const bottom = Math.max(7.661 - 0.719 * x, 1.939 + 0.022 * Math.max(x - 7.947, 0))
    panel(wing, x, (9.941 + bottom) * 0.5, 0.09, 0.027, 9.941 - bottom, joint)
  }
  for (let i = 0; i < 12; i++) {
    const y = 9.91 - i * 0.697
    const start = Math.max((7.66 - y) / 0.719, 0)
    panel(wing, (length + start) * 0.5, y, 0.094, length - start, 0.028, joint)
  }
  b.level = 0
  // Corrugated bronze soffit on the oversailing lid. Its corners are
  // unequal because the Bloor frontage angles back past the building line.
  const westRoof = [-231.32, 13.409, -705.598],
    eastRoof = [-185.078, 13.409, -707.38]
  const lid = wall(b, eastRoof[0], eastRoof[2], westRoof[0], westRoof[2])
  lid.box(23.177, 13.357, -0.354, 46.471, 0.275, 0.881, rim)
  lid.box(23.164, 13.523, -0.287, 46.52, 0.072, 0.8, steel)
  f.box(-185.108, 13.356, -699.131, 0.563, 0.278, 16.592, rim)
  f.box(-185.11, 13.528, -699.131, 0.649, 0.063, 16.633, steel)
  lid.box(23.154, 13.272, -1.468, 46.463, 0.071, 2.802, 0x494342)
  for (let i = 0; i < 94; i++) lid.box(0.192 + i * 0.492, 13.217, -1.279, 0.065, 0.102, 2.496, rim)
  for (let j = 0; j < 32; j++) f.box(-185.498, 13.232, -706.937 + j * 0.501, 0.887, 0.091, 0.056, rim)
  curtain(wing, 10.131, 10.879, -2.357, 17.815, 1.861, 16, 1, { frame: rim, low: true })
  // Three survey vertices define the tilted glass lobby and its spines.
  const R = [-212.172, 0.029, -706.971],
    L = [-221.084, 0.029, -705.104],
    A = [-210.421, 7.697, -704.681]
  const along = (a, c, t) => a.map((x, i) => x + (c[i] - x) * t)
  f.tri(R, L, A, pane, 14)
  for (let j = 0; j < 7; j++) {
    const a = along(R, L, j / 7),
      c = along(A, L, j / 7)
    f.line(a, c, 0.069, j === 0 ? rim : steel, 0.061, 5)
  }
  f.line(A, L, 0.154, rim, 0.126, 5)
  f.line(A, R, 0.093, rim, 0.124, 5)
  for (let k = 1; k <= 3; k++) f.line(along(R, A, k / 4), along(L, A, k / 4), 0.038, steel, 0.034, 4)
  f.tri(R, A, [-211.487, 0.029, -703.765], 0x273840, 14)
  const side = wall(b, -211.501, -703.73, -212.187, -706.909)
  side.box(1.494, 1.13, 0.069, 2.442, 2.275, 0.158, 0x3a3739)
  curtain(side, 1.336, 0.971, 0.155, 2.246, 1.856, 3, 1, { frame: rim })
  const front = wall(b, -187.056, -705.574, -211.556, -703.591)
  displays(b, front, 24.479, 14, true, labels)
  displays(b, wall(b, -187.063, -691.796, -187.031, -705.583), 13.696, 8, false)
  front.box(11.977, 2.195, 0.533, 24.839, 0.118, 1.172, 0x8d816d)
  front.box(10.174, 2.137, 0.693, 19.884, 0.014, 0.061, 0xe4cb9b, 6)
  const B = wall(b, -186.391, -706.409, -227.434, -703.07)
  banner(B.local(18.181, 7.286, 0.399), 5.382, 7.21)
  const E = wall(b, -186.357, -691.802, -186.367, -706.389)
  banner(E.local(7.335, 6.797, 1.409), 5.684, 7.556)
  wing.box(18.704, 1.102, -1.378, 0.142, 2.191, 1.627, steel)
  curtain(wing, 15.855, 1.096, -0.764, 5.728, 2.138, 5, 1, { frame: rim })
  f.box(-208.589, 0.019, -706.808, 45.015, 0.089, 8.033, 0xa9a598, 5)
  f.box(-185.342, 0.019, -699.013, 3.686, 0.083, 14.669, 0xa9a598, 5)
}
