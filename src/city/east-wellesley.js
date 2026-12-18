import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { both, wall } from './east-stone.js'

const cast = 0xb8b1a8,
  stone = 0xd3ccc2,
  steel = 0x414343,
  cream = 0xe0e0d7
const iron = 0x232629,
  silver = 0xb6bfba,
  dark = 0x252f37,
  metal = 0x545c60
const glass = [0x3d4546, 0x4b5259, 0x33444d, 0x3b4852, 0x454a4f]

// The City mesh actually records the narrow window pockets on
// Wellesley. They have two distinct grids, 3.4 m left of the cross
// and 2.8 m to its right. The same sash construction repeats at back.
const frontBays = [
  476.15, 479.55, 482.95, 486.3, 489.7, 493.1, 496.5, 499.9, 503.3, 506.7, 509.75, 512.55, 515.35, 518.15,
  520.95, 523.75, 526.55, 529.35,
]
function lowSash(b, f, u, y, w, h, k, ground = false, z = 0.019) {
  const d = z + 0.137,
    r = w * 0.5,
    base = y - 0.5 * h,
    top = base + h
  panel(f, u, y, z + 0.031, w + 0.116, h + 0.122, steel)
  panel(f, u, y, z + 0.069, w, h, glass[(k + 2) % 5], 1)
  b.level = 1
  for (const s of both) {
    const x = u + s * r
    f.quad(
      [x, base, z + 0.067],
      [x, top, z + 0.067],
      [x, top, d],
      [x, base, d],
      s > 0 ? 0x837f79 : 0xbbaea3,
      5,
    )
    panel(f, x, y, d, 0.063, h + 0.077, silver)
  }
  panel(f, u, top, d, w + 0.054, 0.061, silver)
  panel(f, u, base, d + 0.023, w + 0.159, 0.079, cream, 5)
  f.quad(
    [u - r - 0.082, base, d + 0.031],
    [u + r + 0.082, base, d + 0.031],
    [u + r + 0.082, base, z],
    [u - r - 0.082, base, z],
    stone,
    5,
  )
  if (ground) {
    for (const s of both) panel(f, u + s * w * 0.101, y, d, 0.054, h, cream)
    panel(f, u, top - 0.559, d, w, 0.068, cream)
    panel(f, u, y - 0.144, d, w * 0.216, 0.055, cream)
  } else {
    const x = u + w * 0.214
    panel(f, x, y, d, 0.064, h, cream)
    if (k % 3 === 1) panel(f, u + w * 0.356, y + 0.156, d, w * 0.28, 0.047, cream)
  }
  b.level = 2
  if (k % 7 < 3) {
    const hblind = h * (0.149 + 0.117 * (k % 4))
    panel(f, u - 0.121 * w, top - 0.034 - 0.5 * hblind, z + 0.083, w * 0.678, hblind, 0x87837c, 5)
  }
  if (ground)
    for (let i = 1; i < 11; i++) {
      const x = u - r + (i * w) / 11
      if (Math.abs(x - u) < w * 0.12) continue
      panel(f, x, base + 0.303 * h, z + 0.099, 0.018, 0.584 * h, 0x989b96, 5)
    }
  b.level = 0
}
function grid(b, x, z, u, v, n, last = 4) {
  const f = wall(b, x, z, u, v),
    w = Math.hypot(u - x, v - z),
    pitch = w / n
  const H = last === 4 ? 13.6 : 6
  f.box(0.5 * w, H - 0.031, 0.01, w + 0.086, 0.113, 0.223, metal)
  f.box(0.5 * w, 0.26, 0.02, w, 0.513, 0.124, cast, 5)
  if (last === 4) f.box(0.5 * w, 3.376, 0.06, w, 0.145, 0.183, steel)
  for (let j = 0; j < n; j++) {
    for (let k = 0; k < last; k++) {
      const h = k === 0 ? 1.763 : 1.303
      lowSash(
        b,
        f,
        (j + 0.5) * pitch,
        1.842 + 3.3 * k,
        Math.min(2.411, pitch * 0.601),
        h,
        j * 13 + k + 1,
        k === 0,
      )
    }
  }
  return f
}

function crossWall(b, labels) {
  const f = wall(b, 509, -106.9, 508.95, -115.45)
  // The courtyard door faces east under the low thin concrete roof.
  // The cross is centred on its limestone return, visible obliquely
  // from the Wellesley Street sidewalk. The four steel posts and
  // flat slab are already part of the survey and its collision mesh.
  f.box(4.319, 5.116, 0.046, 8.327, 4.104, 0.178, cast, 5)
  f.box(4.296, 7.054, 0.147, 8.521, 0.156, 0.213, stone, 5)
  f.box(4.281, 7.267, 0.028, 8.603, 0.163, 0.353, metal)
  b.level = 1
  for (let j = 0; j < 10; j++) panel(f, j * 0.831 + 0.389, 5.076, 0.142, 0.012, 3.941, 0x958c7e)
  for (let j = 0; j < 7; j++) panel(f, 4.32, 3.499 + j * 0.505, 0.143, 8.321, 0.015, 0x938f87)
  b.level = 0
  f.box(3.074, 5.059, 0.182, 0.078, 2.627, 0.145, metal)
  f.box(3.074, 5.69, 0.182, 1.359, 0.074, 0.142, metal)
  labels.add(f, 0.446, 3.584, 0.188, 0.418, 0.301, '90', 'stone')
  // High transom and the second set of doors behind the north fin.
  panel(f, 3.318, 1.407, 0.052, 5.272, 2.668, steel)
  for (const x of [1.123, 4.117, 5.004, 5.835]) {
    panel(f, x, 1.417, 0.084, 0.803, 2.51, dark, 1)
    f.box(x + 0.399, 1.434, 0.104, 0.061, 2.611, 0.11, silver)
  }
  f.box(3.26, 2.306, 0.121, 5.187, 0.069, 0.129, silver)
  glassEntry(f, 2.631, 0.083, 0.122, 2.041, 2, { frame: steel, mat: silver, h: 2.253 })
  for (let j = 0; j < 5; j++) f.box(5.274 + 0.399 * j, 1.373, 0.367, 0.176, 2.726, 0.849, cast, 5)
  const g = frame(b, 512.041, -107.402)
  g.box(0, 2.871, 0.029, 6.296, 0.241, 0.132, stone, 5)
  g.box(0, 3.031, 0.041, 6.391, 0.103, 0.179, metal)
  g.box(3.179, 2.875, -2.468, 0.121, 0.249, 5.137, cast, 5)
  g.box(3.194, 3.037, -2.491, 0.164, 0.107, 5.189, metal)
  g.box(0.063, 0.002, -2.562, 6.404, 0.143, 5.357, 0xaca9a0, 11)
  for (const x of [-1.768, 0.411, 2.536]) {
    g.box(x, 2.694, -2.674, 0.431, 0.061, 0.379, steel)
    g.box(x, 2.652, -2.674, 0.314, 0.041, 0.306, 0xffe7bd, 6)
  }
  labels.add(g, -0.257, 2.891, 0.129, 0.484, 0.214, '90', 'stone')
  labels.add(f, 6.667, 3.797, 0.178, 2.076, 0.638, 'Faculty of Music', 'campus')
}

function southElevation(b) {
  const f = wall(b, 474.05, -115.35, 531.75, -115.5)
  f.box(28.85, 13.581, 0.055, 57.866, 0.159, 0.217, metal)
  f.box(45.711, 3.381, 0.031, 22.827, 0.204, 0.132, metal)
  f.box(45.697, 1.638, 0.064, 22.796, 3.281, 0.173, cast, 5)
  for (let j = 0; j < frontBays.length; j++) {
    const narrow = j >= 10,
      u = frontBays[j] - 474.05
    for (let k = 0; k < 4; k++) {
      if (j >= 1 && j < 10 && k < 2) continue
      if (k === 0 && narrow) {
        lowSash(b, f, u, 1.867, 2.483, 2.427, j + 1, true, 0.168)
        continue
      }
      lowSash(b, f, u, 1.849 + 3.3 * k, narrow ? 1.711 : 2.407, 1.306, 7 * j + 5 * k + 3, false, 0.073)
    }
  }
  // Narrow stained glazing on the tall lower volume, in the slots
  // between the solid piers along Wellesley Street.
  const q = wall(b, 479.55, -106.8, 509, -106.9)
  q.box(14.721, 7.274, 0.027, 29.543, 0.148, 0.288, steel)
  q.box(14.721, 6.721, 0.042, 29.446, 0.139, 0.148, 0xb28472, 3)
  q.box(14.722, 0.499, 0.071, 29.411, 0.977, 0.151, 0xa57864, 3)
  for (const x of [4.35, 11.197, 18.044, 24.895]) {
    panel(q, x, 3.811, 0.123, 1.497, 5.611, iron)
    panel(q, x, 3.812, 0.142, 1.332, 5.472, 0x354048, 1)
    for (const side of both) q.box(x + 0.751 * side, 3.811, 0.16, 0.124, 5.703, 0.269, cast, 5)
    q.box(x, 0.999, 0.152, 1.741, 0.134, 0.282, stone, 5)
    b.level = 1
    for (let i = 0; i < 6; i++) panel(q, x, 1.365 + i * 0.971, 0.17, 1.398, 0.048, metal)
    panel(q, x, 3.832, 0.176, 0.056, 5.501, metal)
    b.level = 0
  }
}

export function musicSouth(b, labels) {
  southElevation(b)
  crossWall(b, labels)
  grid(b, 531.75, -115.5, 531.75, -127.8, 4)
  grid(b, 531.75, -127.8, 474, -127.5, 17)
  grid(b, 532.35, -131.6, 532.3, -155.1, 8)
  grid(b, 533.7, -159.35, 504.55, -159.3, 10)
  grid(b, 504.55, -159.3, 504.55, -148.65, 3)
  grid(b, 520.15, -148.7, 520.2, -127.75, 7)
  grid(b, 504.55, -148.65, 520.15, -148.7, 5, 2)
  const g = wall(b, 504.55, -144.35, 504.6, -127.65)
  g.box(8.353, 3.99, 0.018, 16.725, 0.137, 0.244, metal)
  for (const u of [2.01, 4.599, 7.188, 9.777, 12.366, 14.955])
    lowSash(b, g, u, 2.613, 1.826, 1.135, Math.round(u))
  const west = wall(b, 479.5, -115.35, 479.55, -106.8)
  west.box(4.269, 7.239, 0.037, 8.653, 0.171, 0.314, metal)
  curtain(west, 4.023, 1.714, 0.062, 4.931, 3.272, 5, 1, { frame: steel, low: true })
  glassEntry(west, 4.03, 0.069, 0.197, 1.869, 2, { frame: steel })
}
