import { frame } from './geometry.js'
import { arch } from './masonry.js'
import { panel } from './curtain.js'
import { both, bronze, iron, railings, slate, strip, wall } from './east-stone.js'
import { falconer } from './east-access.js'

const brick = 0x6b4037,
  coping = 0xb2a18a,
  trim = 0xd3c6ab,
  metal = 0x43443d,
  oak = 0x503325
const limestone = 0xb6a689,
  glass = 0x344047

// Grouped transomed stone windows. Only the principal lights and their
// surrounds carry volume. Narrow glazing bars are near-view geometry.
function casement(b, f, u, y, z, w, h, n = 3, transom = 0.72) {
  const dx = w / n,
    r = w * 0.5
  panel(f, u, y, z + 0.029, w + 0.165, h + 0.183, 0x32291d)
  panel(f, u, y, z + 0.047, w, h, glass, 1)
  f.box(u, y - h * 0.5 - 0.057, z + 0.078, w + 0.271, 0.141, 0.286, coping, 5)
  f.box(u, y + h * 0.5 + 0.038, z + 0.101, w + 0.199, 0.103, 0.188, trim, 5)
  const lintel = y + (transom - 0.5) * h
  if (transom) f.box(u, lintel, z + 0.103, w, 0.087, 0.161, trim, 5)
  for (let i = 0; i <= n; i++) f.box(u - r + i * dx, y, z + 0.114, 0.091, h, 0.134, trim, 5)
  b.level = 2
  for (let i = 0; i < n; i++) {
    const x = u - r + (i + 0.5) * dx
    panel(f, x, y, z + 0.059, 0.023, h, metal)
    if (transom) {
      for (let s of both)
        panel(f, x + s * dx * 0.241, (lintel + y + h * 0.5) * 0.5, z + 0.085, 0.021, h * (1 - transom), trim)
    }
  }
  panel(f, u, y - 0.091 * h, z + 0.074, w, 0.028, metal)
  b.level = 0
}

function wallBand(b, f, w, n, windows = true) {
  f.box(w * 0.5, 0.246, 0.057, w + 0.016, 0.512, 0.201, 0x9a8770, 5)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * w) / n,
      width = Math.min(2.714, (w / n) * 0.609)
    if (windows) {
      casement(b, f, u, 3.368, 0.024, width, 2.316)
      casement(b, f, u, 7.793, 0.029, width, 1.784, 3, 0.583)
    }
    if (w / n > 3.6) casement(b, f, u, 0.754, 0.025, 1.437, 0.621, 2, 0)
  }
  f.box(w * 0.5, 10.194, 0.088, w + 0.054, 0.201, 0.378, metal)
}

function chimney(f, x, y, v, w, h, n = 2) {
  f.box(x, y + h * 0.5, v, w, h, 0.774, brick, 3)
  for (const s of both) f.box(x + s * w * 0.415, y + h * 0.5, v, 0.133, h + 0.106, 0.931, 0x79483a, 3)
  f.box(x, y + h - 0.641, v, w + 0.219, 0.189, 1.043, 0x744536, 3)
  f.box(x, y + h - 0.179, v, w + 0.207, 0.239, 1.047, brick, 3)
  f.box(x, y + h, v, w + 0.353, 0.15, 1.122, coping, 5)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * w
    f.post(u, y + h + 0.064, v, 0.117, 0.561, 0x985938, 0.117, 6, 3)
    f.post(u, y + h + 0.629, v, 0.134, 0.118, 0xb9855f, 0.136, 6, 3)
  }
}

// Parallel hips are defined in the original roof plan. A hip can taper
// independently at either end to meet a projecting cross gable.
function hipped(f, x, v, w, d, y, h, clipL, clipR) {
  const r = w * 0.5,
    t = d * 0.5
  const A = [x - r, y, v + t],
    B = [x + r, y, v + t],
    C = [x + r, y, v - t],
    D = [x - r, y, v - t]
  const P = [x - r + clipL, y + h, v],
    Q = [x + r - clipR, y + h, v]
  f.quad(A, B, Q, P, slate, 4)
  f.quad(C, D, P, Q, slate, 4)
  f.tri(A, P, D, slate, 4)
  f.tri(B, C, Q, slate, 4)
  f.line(P, Q, 0.112, metal)
  for (const [a, p] of [
    [A, P],
    [B, Q],
    [C, Q],
    [D, P],
  ])
    f.line(a, p, 0.061, metal)
}

function gable(b, f, u, v, w, y, peak, d, lights) {
  const r = w * 0.5
  f.box(u, (10.153 + y) * 0.5, v - d * 0.5, w, y - 10.133, d, brick, 3)
  f.tri([u - r, y, v], [u + r, y, v], [u, peak, v], brick, 3)
  for (const s of both) {
    const x = u + r * s
    f.quad([x, y, v + 0.081], [u, peak + 0.081, v + 0.081], [u, peak + 0.081, v - d], [x, y, v - d], slate, 4)
    strip(f, x, y, u, peak + 0.081, v + 0.118, 0.122, 0x805344, 3)
    f.box(x - s * 0.118, y + 0.067, v, 0.308, 0.323, 0.381, brick, 3)
    f.box(x - s * 0.117, y + 0.283, v, 0.359, 0.139, 0.438, coping, 5)
  }
  if (lights) casement(b, f, u, y - 0.763, v + 0.061, Math.min(2.616, w * 0.44), 1.348, lights, 0.633)
}

function door(b, labels) {
  const s = falconer,
    f = frame(b, s.x, s.z, s.a)
  railings(f, s)
  const h = s.h,
    Y = h + 2.842
  panel(f, 0, (h + Y) * 0.5, 0.097, 1.954, Y - h, 0x231d19)
  // Recessed pair under the round arch and its segmental copper hood.
  for (const sign of both) {
    const u = sign * 1.037
    f.box(u, (Y + h) * 0.5, 0.241, 0.587, Y - h, 0.659, limestone, 5)
    f.box(u, h + 0.381, 0.241, 0.677, 0.752, 0.829, coping, 5)
    f.box(u, Y - 0.069, 0.258, 0.709, 0.229, 0.863, trim, 5)
    f.post(sign * 0.865, h + 0.721, 0.569, 0.137, 1.973, trim, 0.136, 8, 5)
    f.box(sign * 0.379, h + 1.291, 0.163, 0.742, 2.543, 0.135, oak, 10)
    panel(f, sign * 0.379, h + 1.628, 0.244, 0.598, 1.498, 0x252022, 1)
    panel(f, sign * 0.379, h + 0.502, 0.245, 0.61, 0.581, 0x352520, 10)
    f.box(sign * 0.102, h + 1.165, 0.294, 0.044, 0.423, 0.103, bronze)
  }
  f.box(0, Y - 0.171, 0.154, 1.603, 0.289, 0.252, oak, 10)
  const r = 0.824,
    point = (a) => [r * Math.cos(a), Y + r * Math.sin(a), 0.102]
  for (let i = 0; i < 14; i++)
    f.tri([0, Y, 0.102], point((i * Math.PI) / 14), point(((i + 1) * Math.PI) / 14), 0x312621, 10)
  arch(f, 0, Y, 0.637, 0.821, 0.828, 0.317, 0.636, limestone, 15)
  arch(f, 0, Y, 0.677, 1.095, 1.103, 0.117, 0.179, trim, 13)
  f.box(0, Y + 1.168, 0.36, 2.727, 0.306, 0.949, coping, 5)
  f.box(0, Y + 1.397, 0.436, 3.061, 0.192, 1.173, metal)
  arch(f, 0, Y + 1.439, 1.033, 0.848, 0.622, 0.084, 1.231, 0x60897e, 13, 8)
  f.box(0, Y + 1.563, 0.423, 0.741, 0.438, 0.429, coping, 5)
  f.post(0, Y - 0.248, 0.477, 0.031, 0.576, iron, 0.031, 5)
  f.post(0, Y - 0.56, 0.475, 0.147, 0.323, 0xffdc98, 0.139, 6, 6)
  f.post(0, Y - 0.601, 0.475, 0.153, 0.059, iron, 0.153, 6)
  labels.add(f, 0, Y + 1.115, 0.871, 1.991, 0.227, 'Falconer Hall', 'stone')
}

function east(b, labels) {
  // Ground-plan side lengths determine the entrance and projecting bay.
  const south = wall(b, 269.056, -489.241, 269.171, -496.851)
  gable(b, south, 3.831, 0.096, 7.687, 12.256, 15.548, 9.562, 3)
  const bay = [
    [268.973, -491.356],
    [270.081, -491.932],
    [270.604, -492.751],
    [270.75, -493.692],
    [270.2, -495.053],
    [269.054, -495.816],
  ]
  for (let i = 1; i < bay.length; i++) {
    const [x, z] = bay[i - 1],
      [u, v] = bay[i],
      w = Math.hypot(u - x, v - z)
    const f = wall(b, x, z, u, v)
    casement(b, f, w * 0.5, 3.706, 0.093, w - 0.169, 2.575, 1)
    casement(b, f, w * 0.5, 8.015, 0.093, w - 0.189, 2.248, 1, 0.666)
    f.box(w * 0.5, 5.313, 0.123, w + 0.19, 0.207, 0.433, limestone, 5)
    f.box(w * 0.5, 9.443, 0.108, w + 0.174, 0.211, 0.446, coping, 5)
    f.box(w * 0.5, 10.251, 0.169, w + 0.197, 0.139, 0.449, metal)
  }
  // The survey models the upper side of the bay as a level cap.
  // Close the narrow roof between it and the gable.
  for (let i = 1; i < bay.length; i++) {
    const [x, z] = bay[i - 1],
      [u, v] = bay[i]
    b.triangle([x, 10.36, z], [u, 10.36, v], [269.159, 10.949, -493.583], slate, 4)
  }
  const mid = wall(b, 267.767, -496.9, 267.798, -501.438)
  casement(b, mid, 2.24, 3.676, 0.042, 3.051, 2.211, 4, 0.642)
  casement(b, mid, 2.26, 8.037, 0.046, 2.837, 1.792, 4, 0.501)
  casement(b, mid, 2.239, 0.787, 0.029, 2.419, 0.779, 4, 0)
  mid.box(2.269, 10.125, 0.071, 4.738, 0.171, 0.573, metal)
  const front = frame(b, falconer.x, falconer.z, falconer.a)
  gable(b, front, 0, 0.114, 3.263, 11.951, 13.659, 5.789, 2)
  casement(b, front, 0, 7.916, 0.051, 1.687, 1.765, 2)
  const right = wall(b, 266.411, -504.644, 266.562, -511.436)
  casement(b, right, 3.157, 3.779, 0.113, 3.894, 2.436, 4)
  for (const i of [1.759, 4.443]) casement(b, right, i, 8.168, 0.076, 1.402, 2.248, 2, 0.607)
  right.box(3.239, 5.412, 0.118, 6.996, 0.198, 0.476, coping, 5)
  right.box(3.214, 10.141, 0.201, 7.123, 0.271, 0.916, metal)
  right.box(2.918, 11.286, -0.974, 3.569, 1.966, 2.881, brick, 3)
  right.box(2.915, 12.336, -0.887, 3.923, 0.23, 3.31, metal)
  casement(b, right, 2.919, 11.336, 0.495, 2.873, 1.526, 4)
  door(b, labels)
}

function serviceWing(b) {
  const south = [
    [238.66, -484.996],
    [239.71, -484.846],
    [240.594, -483.347],
    [241.51, -482.892],
    [242.889, -483.007],
    [243.76, -483.489],
    [244.444, -484.791],
    [248.41, -484.618],
  ]
  const second = [
    [253.15, -480.941],
    [256.2, -481.054],
    [258.03, -480.349],
    [259.204, -480.509],
    [260.232, -480.981],
    [263.518, -480.963],
  ]
  for (const p of [south, second]) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        w = Math.hypot(u - x, v - z)
      const f = wall(b, x, z, u, v)
      const n = Math.max(1, Math.round(w * 0.713))
      const width = Math.min(2.494, w - 0.427)
      for (const y of [3.15, 7.607]) casement(b, f, w * 0.5, y, 0.178, width, y > 5 ? 1.933 : 2.45, n)
      f.box(w * 0.5, 10.237, 0.141, w + 0.217, 0.209, 0.498, metal)
    }
  }
  const side = wall(b, 248.402, -485.628, 252.458, -485.471)
  casement(b, side, 2.007, 7.811, 0.058, 2.124, 2.317, 3)
  panel(side, 2.007, 1.613, 0.061, 1.926, 3.155, oak, 10)
  casement(b, side, 2.012, 2.344, 0.167, 1.37, 1.371, 3, 0)
  side.box(2.017, 3.394, 0.162, 2.541, 0.451, 0.774, coping, 5)
  wallBand(b, wall(b, 263.42, -489.036, 269.018, -489.23), 5.561, 2)
  wallBand(b, wall(b, 238.821, -497.081, 238.681, -484.997), 12.048, 3)
  wallBand(b, wall(b, 236.81, -507.603, 236.672, -497.234), 10.366, 3)
  wallBand(b, wall(b, 266.534, -511.446, 243.767, -511.239), 22.742, 6)
  wallBand(b, wall(b, 243.621, -507.483, 236.821, -507.612), 6.754, 2)
}

export function falconerHall(b, labels) {
  east(b, labels)
  serviceWing(b)
  const f = frame(b, 0, 0)
  hipped(f, 254.233, -493.066, 30.178, 9.277, 10.268, 3.381, 4.624, 3.552)
  hipped(f, 261.814, -506.474, 9.711, 10.266, 10.268, 2.822, 3.811, 3.132)
  const long = frame(b, 0, 0, Math.PI * 0.5)
  hipped(long, 500.228, 263.772, 21.997, 8.484, 10.268, 3.252, 3.562, 4.066)
  hipped(long, 495.449, 243.907, 21.898, 10.772, 10.268, 3.441, 4.313, 4.213)
  hipped(long, 486.742, 258.266, 11.586, 10.38, 10.268, 3.212, 4.186, 4.469)
  hipped(long, 502.164, 240.718, 10.731, 8.15, 10.268, 2.073, 3.418, 3.624)
  chimney(f, 267.732, 10.192, -489.927, 1.019, 4.693, 3)
  chimney(f, 262.297, 11.821, -497.597, 1.628, 2.719, 5)
  chimney(f, 266.836, 10.078, -504.106, 0.949, 3.833, 3)
  chimney(f, 265.841, 10.202, -510.138, 1.116, 3.526, 3)
  chimney(f, 242.552, 11.527, -491.913, 1.267, 3.019, 4)
  chimney(f, 251.924, 10.162, -493.262, 1.229, 4.297, 4)
}
