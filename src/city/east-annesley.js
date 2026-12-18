import { frame } from './geometry.js'
import { arch } from './masonry.js'
import { panel } from './curtain.js'
import { both, strip, wall } from './east-stone.js'
import { annesley, annesleyBays } from './east-access.js'

const red = 0x934638,
  grenadine = 0x874636,
  cream = 0xe9dfcd,
  stone = 0xc3afa0
const brown = 0x64483d,
  bronze = 0x353532,
  iron = 0x393b35,
  slate = 0x4e4c4e
const skylight = [0x2a3641, 0x39434d, 0x344445, 0x32404b, 0x292d37]

// Limestone lintel and sill, painted wood, a small opening light above
// each tall pane and very fine glazing bars visible from the forecourt.
export function woodSash(b, f, x, y, z, w, h, n = 2, main = true) {
  const bottom = y - h * 0.5,
    top = y + h * 0.5,
    r = w * 0.5,
    dx = w / n
  const v = z + 0.092,
    bar = y + 0.191 * h
  const glass = skylight[Math.abs(Math.round(x * 417 + y * 32)) % 5]
  panel(f, x, y, z + 0.038, w + 0.187, h + 0.206, 0x423832)
  panel(f, x, y, z + 0.078, w, h, glass, 1)
  for (let i = 0; i <= n; i++)
    panel(f, x - r + i * dx, y, z + 0.103, i && i < n ? 0.102 : 0.081, h + 0.085, cream)
  panel(f, x, bar, z + 0.109, w, 0.091, cream)
  b.level = 1
  for (const s of both) {
    const u = x + s * r
    f.quad(
      [u, bottom, v],
      [u, top, v],
      [u + s * 0.076, top + 0.061, v + 0.13],
      [u + s * 0.076, bottom, v + 0.13],
      s < 0 ? cream : stone,
      5,
    )
  }
  f.quad(
    [x - r, bottom, v],
    [x + r, bottom, v],
    [x + r + 0.161, bottom - 0.042, v + 0.191],
    [x - r - 0.161, bottom - 0.042, v + 0.191],
    cream,
    5,
  )
  panel(f, x, bottom - 0.079, v + 0.187, w + 0.305, 0.102, stone, 5)
  panel(f, x, top + 0.094, v + 0.053, w + 0.263, 0.177, cream, 5)
  f.quad(
    [x - r, top, v],
    [x + r, top, v],
    [x + r + 0.119, top + 0.013, v + 0.059],
    [x - r - 0.119, top + 0.013, v + 0.059],
    brown,
  )
  if (main) {
    panel(f, x, bar - 0.34 * h, v + 0.014, w, 0.046, cream)
    b.level = 2
    for (let k = 0; k < n; k++) {
      const a = x - r + (k + 0.5) * dx
      for (let j = 1; j < 4; j++) panel(f, a + (j * 0.25 - 0.5) * dx, y, v + 0.017, 0.018, h, 0xb6bdba)
      for (const t of [-0.293, 0.326]) panel(f, a, y + h * t, v + 0.022, dx - 0.074, 0.024, 0xc5cabe)
    }
  }
  b.level = 0
}

// Flemish gables over the two bays and the smaller dormers have the
// same curve. Shoulders and crown form a stepped parapet over the roof.
function crown(b, f, x, y, z, width, H, d, small = false) {
  const path = [
    [1, 0],
    [1, 0.178],
    [0.924, 0.179],
    [0.912, 0.284],
    [0.823, 0.288],
    [0.694, 0.356],
    [0.559, 0.441],
    [0.453, 0.552],
    [0.391, 0.684],
    [0.304, 0.684],
    [0.284, 0.791],
    [0.243, 0.882],
    [0.172, 0.948],
    [0.095, 0.987],
    [0, 1],
  ]
  const point = ([u, p], s, v) => [x + width * 0.5 * u * s, y + p * H, v]
  for (const s of both) {
    for (let i = 1; i < path.length; i++) {
      const A = point(path[i - 1], s, z),
        B = point(path[i], s, z),
        C = point(path[i], s, z - d),
        D = point(path[i - 1], s, z - d)
      f.tri([x, y, z], A, B, red, 3)
      f.tri([x, y, z - d], D, C, grenadine, 3)
      f.quad(A, B, C, D, brown, 5)
      b.level = 1
      strip(f, A[0], A[1], B[0], B[1], z + 0.024, small ? 0.095 : 0.124, 0xba7d56, 3)
      b.level = 0
    }
    f.box(x + s * width * 0.473, y + 0.191 * H, z - d * 0.5, width * 0.099, 0.12, d + 0.133, stone, 5)
    f.box(x + s * width * 0.171, y + 0.694 * H, z - d * 0.5, width * 0.061, 0.089, d + 0.131, stone, 5)
  }
  const u = small ? 0.135 : 0.331,
    h = small ? 0.291 : 0.922
  panel(f, x, y + 0.503 * H, z + 0.057, u, h, 0x392825)
  for (const s of both)
    panel(f, x, y + 0.503 * H + s * h * 0.53, z + 0.079, u + 0.213, small ? 0.05 : 0.107, cream, 5)
}

function lowDormer(b, f, x) {
  f.box(x, 9.085, -0.366, 2.196, 2.136, 1.168, red, 3)
  f.box(x, 10.114, -0.864, 2.164, 0.157, 2.156, slate, 4)
  for (const sign of both) {
    const u = x + sign * 1.081
    f.tri([u, 8.875, 0.171], [u, 10.151, 0.171], [u, 10.16, -2.161], slate, 4)
  }
  woodSash(b, f, x, 9.107, 0.246, 1.658, 1.667, 2)
  crown(b, f, x, 10.137, 0.268, 2.261, 1.581, 0.238, true)
}

function basement(f, w) {
  f.box(w * 0.5, 0.479, 0.059, w, 0.947, 0.166, 0xb5a596, 2)
  f.box(w * 0.5, 0.981, 0.119, w + 0.203, 0.164, 0.321, stone, 5)
  f.box(w * 0.5, 1.086, 0.107, w + 0.064, 0.072, 0.289, 0x704734)
}

// Front and diagonal window faces share one sill line. The north bay
// extends through two floors. Its southern counterpart is one storey.
function bay(b, f, s) {
  const w = s.w * 0.562,
    d = s.d
  const left = [-w * 0.5 - 0.793, -0.031],
    A = [-w * 0.5, d],
    B = [w * 0.5, d],
    right = [w * 0.5 + 0.793, -0.031]
  const points = [left, A, B, right],
    cap = s.n === 1 ? 4.434 : 7.642
  for (let j = 1; j < 4; j++) {
    const [x, z] = points[j - 1],
      [u, v] = points[j]
    const length = Math.hypot(u - x, v - z),
      p = f.local(x, 0, z, Math.atan2(z - v, u - x))
    p.quad([0, 0.006, 0], [length, 0.006, 0], [length, cap, 0], [0, cap, 0], red, 3)
    basement(p, length)
    p.box(length * 0.5, cap - 0.419, 0.052, length + 0.133, 0.769, 0.191, red, 3)
    p.box(length * 0.5, cap + 0.016, 0.127, length + 0.27, 0.163, 0.345, brown, 5)
    p.box(length * 0.5, cap + 0.131, 0.118, length + 0.313, 0.082, 0.387, bronze)
    if (s.n === 2) p.box(length * 0.5, 4.002, 0.061, length + 0.136, 0.846, 0.161, red, 3)
    const n = j === 2 ? 4 : 1
    woodSash(b, p, length * 0.5, 2.439, 0.139, length - 0.165, 2.213, n)
    if (s.n === 2) woodSash(b, p, length * 0.5, 5.692, 0.127, length - 0.164, 2.123, n)
    if (j === 2)
      for (const sign of both)
        panel(p, length * (0.5 + sign * 0.262), 0.437, 0.158, 1.482, 0.528, 0x424448, 1)
  }
  f.quad(
    [left[0], cap + 0.121, -0.153],
    [A[0], cap + 0.121, d + 0.181],
    [B[0], cap + 0.121, d + 0.181],
    [right[0], cap + 0.121, -0.153],
    bronze,
  )
}

function gableEnd(b, s) {
  const f = frame(b, s.x, s.z, s.a)
  basement(f.local(-s.w * 0.5, 0, 0), s.w)
  crown(b, f, 0, 8.872, 0.224, s.w, 4.896, 0.432)
  bay(b, f, s)
  if (s.n === 1) {
    woodSash(b, f, 0, 5.758, 0.066, 1.932, 2.076)
    for (const t of both) woodSash(b, f, t * 2.049, 5.754, 0.056, 0.912, 2.072, 1)
  }
  woodSash(b, f, 0, 8.927, 0.307, 4.537, 1.892, 4)
  for (const sign of both) f.box(sign * (s.w * 0.5 - 0.19), 9.039, 0.023, 0.366, 0.188, 0.416, stone, 5)
}

function canopy(b, f, labels) {
  const s = annesley,
    h = s.h
  const wood = 0x7b4831
  f.box(0, h + 1.629, 0.152, 2.059, 3.338, 0.276, stone, 5)
  panel(f, 0, h + 1.512, 0.307, 1.847, 3.019, 0x31251b)
  const x = 0.413
  for (const sign of both) {
    const centre = sign * x
    f.box(centre, h + 1.194, 0.347, 0.814, 2.379, 0.136, wood, 10)
    for (const y of [0.498, 1.933]) f.box(centre, h + y, 0.426, 0.627, 0.556, 0.047, 0x673e2f, 10)
    // Round, dark-glazed eye inside each square of the wooden doors.
    const p = (a, r, v) => [centre + r * Math.cos(a), h + 1.284 + r * Math.sin(a), v]
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6,
        d = ((k + 1) * Math.PI) / 6
      f.tri([centre, h + 1.284, 0.438], p(a, 0.254, 0.438), p(d, 0.254, 0.438), 0x26313b, 1)
      f.quad(p(a, 0.254, 0.448), p(a, 0.292, 0.448), p(d, 0.292, 0.448), p(d, 0.254, 0.448), brown, 10)
    }
    for (const n of [-1, 0, 1])
      panel(f, centre + 0.114 * n, h + 1.284, 0.464, 0.038, 0.483 - 0.069 * Math.abs(n), wood, 10)
    panel(f, centre, h + 1.284, 0.469, 0.514, 0.042, wood)
    f.box(sign * 0.098, h + 0.959, 0.468, 0.047, 0.305, 0.085, 0x967446)
    panel(f, sign * 1.198, h + 1.71, 0.218, 0.471, 2.859, cream, 5)
    panel(f, sign * 1.198, h + 1.71, 0.25, 0.344, 2.696, 0x25313b, 12)
    const u = sign * 1.394
    f.box(u, 0.982, 1.491, 0.422, 1.922, 2.781, stone, 5)
    f.box(u, 1.966, 1.496, 0.478, 0.179, 2.844, cream, 5)
    f.post(u, 2.021, 2.571, 0.092, 2.111, iron, 0.065, 7)
    f.post(u, 2.021, 0.449, 0.08, 2.103, iron, 0.068, 7)
    f.post(u, 2.036, 2.571, 0.137, 0.187, bronze, 0.083, 7)
    f.post(u, 3.876, 2.571, 0.064, 0.273, iron, 0.147, 7)
    f.box(u, 4.237, 1.39, 0.461, 0.153, 2.838, iron)
    const X = sign * 1.238
    f.line([u, 3.701, 2.569], [X, 4.284, 2.073], 0.032, iron)
    f.line([u, 3.701, 2.569], [u, 4.197, 1.984], 0.026, iron)
    // Stone cheek and handrail descend together into the drive.
    f.line([u, 1.997, 2.771], [u, 1.043, s.length], 0.058, cream)
    for (let i = 0; i < 4; i++)
      f.box(u, 0.835 - i * 0.114, 3.029 + 0.261 * i, 0.41, 1.623 - i * 0.223, 0.267, stone, 5)
    f.box(u, 0.813, 3.931, 0.612, 1.58, 0.629, 0xc7b29c, 5)
    f.post(u, 1.598, 3.93, 0.296, 0.181, stone, 0.212, 7, 5)
  }
  labels.add(f, 0, h + 2.759, 0.326, 1.783, 0.463, 'Annesley Hall', 'stone')
  arch(f, 0, 4.214, 2.786, 1.328, 0.582, 0.097, 2.796, 0x40554a, 16)
  arch(f, 0, 4.196, 2.825, 1.347, 0.634, 0.055, 0.191, iron, 16)
  arch(f, 0, 4.19, 0.361, 1.291, 0.516, 0.071, 0.179, brown, 14)
  f.post(0, 4.401, 1.768, 0.022, 0.343, iron, 0.022, 6)
  f.post(0, 4.216, 1.768, 0.083, 0.223, 0xffe1ad, 0.129, 7, 6)
  f.post(0, 4.445, 1.768, 0.161, 0.11, iron, 0.047, 7)
  f.box(0, 0.009, 4.575, 4.631, 0.091, 1.396, 0xab9d8d, 5)
}

function turret(b) {
  const f = frame(b, 352.654, -572.49)
  f.post(0, 0.009, 0, 1.433, 10.38, red, 1.433, 8, 3)
  f.post(0, 4.203, 0, 1.535, 2.495, cream, 1.559, 8, 5)
  for (let i = -2; i <= 1; i++) {
    const theta = (i + 0.5) * Math.PI * 0.25
    const t = f.local(0, 0, 0, theta)
    woodSash(b, t, 0, 1.973, 1.367, 0.561, 0.72, 1, false)
    woodSash(b, t, 0, 5.342, 1.452, 0.854, 1.972, 1)
    woodSash(b, t, 0, 8.446, 1.366, 0.841, 1.872, 1)
    panel(t, 0, 11.263, 1.058, 0.314, 0.338, cream, 5)
    panel(t, 0, 11.273, 1.081, 0.224, 0.226, 0x313234)
  }
  for (const y of [3.891, 4.214, 6.686, 9.908]) f.post(0, y, 0, 1.533, 0.196, stone, 1.611, 8, 5)
  f.post(0, 10.032, 0, 1.572, 0.377, brown, 1.147, 8, 3)
  f.post(0, 10.357, 0, 1.117, 1.619, red, 1.111, 8, 3)
  for (const [y, r, d, r2] of [
    [11.948, 1.153, 0.18, 1.298],
    [12.106, 1.317, 0.292, 1.196],
    [12.386, 1.198, 0.593, 0.681],
    [12.968, 0.688, 0.249, 0.249],
    [13.212, 0.182, 0.802, 0.021],
  ])
    f.post(0, y, 0, r, d, 0x454a43, r2, 8, 8)
}

function ancillary(b) {
  for (const [x, z, X, Z, n] of [
    [345.8, -598.4, 353.05, -598.3, 2],
    [351.3, -581.75, 352.75, -581.75, 1],
    [351.15, -572.6, 362.3, -572.4, 3],
    [362.25, -570.05, 366.35, -569.95, 1],
    [366.35, -569.95, 366.25, -564.85, 1],
    [366.25, -564.85, 373.95, -564.75, 2],
    [373.95, -564.75, 374.15, -576.6, 3],
    [370.65, -576.65, 370.85, -587.55, 3],
    [370.6, -593.55, 370.75, -601.2, 2],
    [386.15, -601, 386.35, -614.15, 4],
    [355.8, -614.8, 346.2, -614.95, 3],
    [368.8, -607.6, 355.7, -607.8, 3],
  ]) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z),
      pitch = len / n
    basement(f, len)
    f.box(len * 0.5, 8.846, 0.131, len + 0.147, 0.281, 0.367, brown, 5)
    for (let j = 0; j < n; j++) {
      if (x === 351.15 && j === 0) continue
      for (const y of [2.507, 5.726, 8.043])
        woodSash(
          b,
          f,
          (j + 0.5) * pitch,
          y,
          0.045,
          Math.min(pitch * 0.629, 1.542),
          y > 7 ? 1.198 : 1.936,
          2,
          false,
        )
    }
  }
  // South gable and the twin chimney stacks over Charles Street.
  const south = wall(b, 351.15, -572.6, 362.3, -572.4)
  crown(b, south, 6.906, 8.847, 0.167, 7.611, 4.183, 0.408)
  for (const u of [4.928, 8.741]) woodSash(b, south, u, 9.751, 0.183, 1.566, 1.056, 2, false)
  for (const [x, z, y] of [
    [356.618, -573.412, 14.038],
    [349.537, -604.596, 13.754],
    [366.946, -578.409, 13.934],
  ]) {
    const f = frame(b, x, z, 0.02)
    f.box(0, (y + 9) * 0.5, 0, 1.191, y - 9, 0.594, red, 3)
    for (const h of [y - 0.233, y]) f.box(0, h, 0, 1.334, 0.127, 0.74, stone, 5)
  }
}

export function annesleyHall(b, labels) {
  const f = frame(b, annesley.x, annesley.z, annesley.a)
  for (const s of annesleyBays) gableEnd(b, s)
  const length = 16.49
  basement(f.local(-8.133, 0, 0), length)
  f.box(0, 8.914, 0.106, length, 0.218, 0.412, brown)
  for (const u of [-6.03, -2.032, 1.994, 5.978]) {
    lowDormer(b, f, u)
    woodSash(b, f, u, 5.687, 0.065, 1.753, 2.039)
  }
  for (const u of [-6.347, -3.806, 3.861, 6.341]) woodSash(b, f, u, 2.497, 0.046, 1.529, 2.023)
  canopy(b, f, labels)
  turret(b)
  ancillary(b)
}
