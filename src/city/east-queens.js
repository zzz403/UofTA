import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { both, strip, wall } from './east-stone.js'
import { woodSash } from './east-annesley.js'
import { hips, chimney, pointedAttic } from './east-theology.js'
import { queens, queensBody, queensColumns } from './east-access.js'
import { arch } from './masonry.js'

const brick = 0x834c3a,
  red = 0x975844,
  cream = 0xddd4bb,
  wood = 0x513f34
const stone = 0xb6a797,
  shade = 0x827a6c,
  iron = 0x2a3035,
  roof = 0x414953
const lead = 0x5c6563,
  slate = 0x464b4c,
  glass = 0x344049

function casing(f, a, h, z, width, height) {
  f.box(a, h - height * 0.5 - 0.081, z + 0.118, width + 0.323, 0.172, 0.353, cream, 5)
  f.box(a, h - height * 0.5 - 0.201, z + 0.116, width + 0.091, 0.067, 0.222, shade, 5)
  f.box(a, h + height * 0.5 + 0.138, z + 0.117, width + 0.262, 0.128, 0.261, brick, 3)
}
function fascia(f, x, y, w, z, d) {
  for (const [h, v, t, colour] of [
    [-0.178, 0.045, 0.117, shade],
    [0, 0.092, 0.327, lead],
    [0.201, 0.18, 0.111, cream],
    [0.301, 0.139, 0.113, 0x76716b],
  ]) {
    f.box(x, y + h, z, w + v * 2, t, d + v * 2, colour, 5)
  }
}
// Paired sash, the leaded fanlight and the central double wooden
// doors of the 39 Queen’s Park porch.
function hallWindow(b, f) {
  panel(f, 1.128, 5.938, 0.053, 2.112, 2.043, 0x242728)
  panel(f, 1.128, 5.938, 0.064, 1.988, 1.912, 0x5a4d38, 12)
  for (let i = -3; i <= 3; i++) {
    b.level = 2
    panel(f, 1.128 + 0.281 * i, 5.943, 0.075, 0.021, 1.854, 0x7b6d54)
  }
  b.level = 0
  for (const x of [0.107, 0.711, 1.539, 2.132]) f.box(x, 5.923, 0.094, 0.083, 1.927, 0.098, cream, 5)
  f.box(1.126, 6.89, 0.086, 2.114, 0.097, 0.126, cream)
  f.box(1.126, 5.973, 0.095, 2.108, 0.068, 0.133, cream)
  arch(f, 1.127, 5.982, 0.153, 0.411, 0.508, 0.048, 0.057, cream, 11, 5)
  for (const s of both) {
    const x = 1.127 + s * 0.761
    panel(f, x, 5.516, 0.119, 0.039, 1.031, cream, 5)
    f.box(x, 5.964, 0.117, 0.537, 0.071, 0.088, cream, 5)
  }
}
function veranda(b, labels) {
  const s = queens,
    g = frame(b, s.x, s.z, s.a),
    h = s.h
  const box = frame(b, 0, 0)
  // The north stair and front stair share one continuous high landing.
  for (const [x, z] of queensColumns) {
    box.box(x, 1.454, z, 0.372, 0.941, 0.381, stone, 5)
    box.box(x, 1.929, z, 0.442, 0.132, 0.438, cream, 5)
    box.post(x, 1.938, z, 0.147, 2.321, cream, 0.118, 8, 5)
    box.box(x, 4.269, z, 0.327, 0.234, 0.323, cream, 5)
    box.box(x, 4.383, z, 0.461, 0.101, 0.427, stone, 5)
  }
  for (const [x, z, u, v] of [
    [439.655, -162.21, 439.655, -158.132],
    [439.863, -154.353, 439.862, -150.75],
    [439.862, -150.75, 443.064, -150.75],
  ]) {
    const f = wall(b, x, z, u, v),
      w = Math.hypot(u - x, v - z)
    for (const y of [1.171, 1.898]) f.box(w * 0.5, y, 0.055, w, 0.117, 0.17, cream, 5)
    const n = Math.floor(w / 0.182)
    for (let j = 1; j < n; j++) {
      const u = (w * j) / n
      f.box(u, 1.553, 0.047, 0.069, 0.753, 0.066, cream, 5)
      b.level = 2
      panel(f, u, 1.523, 0.091, 0.104, 0.309, stone, 5)
      b.level = 0
    }
  }
  g.box(-0.202, 4.429, 1.846, 12.212, 0.221, 3.838, 0x997f63, 10)
  fascia(g, -0.202, 4.461, 12.188, 1.809, 3.67)
  // Low triangular pediment over the middle of the porch.
  for (const sign of both) {
    const u = sign * 1.968
    g.quad([u, 4.693, 4.181], [0, 5.909, 4.181], [0, 5.909, 0.033], [u, 4.693, 0.033], roof, 4)
    strip(g, u, 4.68, 0, 5.864, 4.187, 0.197, cream, 5)
    strip(g, u, 4.598, 0, 5.746, 4.207, 0.091, lead, 5)
    g.box(sign * 1.63, 4.476, 3.881, 0.278, 0.214, 0.51, stone, 5)
  }
  g.tri([-1.907, 4.609, 3.976], [1.907, 4.609, 3.976], [0, 5.803, 3.976], 0x827358, 10)
  for (let i = -6; i <= 6; i++) {
    const H = 1.059 - 0.148 * Math.abs(i)
    b.level = 1
    panel(g, 0.239 * i, 4.608 + H * 0.5, 3.995, 0.061, H, 0x645640, 10)
  }
  b.level = 0
  panel(g, 0, 2.625, 0.051, 2.763, 3.244, 0x30261e)
  for (const sign of both) {
    const x = 0.461 * sign
    g.box(x, h + 1.291, 0.115, 0.884, 2.587, 0.116, wood, 10)
    panel(g, x, h + 1.79, 0.194, 0.674, 1.193, 0x342b1f, 12)
    panel(g, x, h + 0.603, 0.192, 0.715, 0.871, 0x67482e, 10)
    panel(g, x, h + 0.611, 0.196, 0.586, 0.759, wood, 10)
    g.post(0.121 * sign, 2.085, 0.257, 0.032, 0.376, 0xbe9c63, 0.032, 7)
    panel(g, 1.17 * sign, 2.614, 0.071, 0.346, 2.956, 0x5d4b36, 12)
    g.box(0.984 * sign, 2.594, 0.106, 0.086, 3.131, 0.136, cream, 5)
  }
  panel(g, 0, 3.872, 0.095, 1.898, 0.392, 0x4d4138, 12)
  labels.add(g, 0, 3.858, 0.147, 1.941, 0.29, '39 Queen’s Park', 'stone')
  hallWindow(b, g)
  woodSash(b, g, -2.497, 2.57, 0.067, 1.192, 2.067, 2, false)
  woodSash(b, g, 3.402, 2.648, 0.067, 1.117, 2.293, 1, false)
  for (const sign of both) g.box(sign * 1.618, 1.126, 3.239, 0.16, 0.267, 1.123, stone, 5)
}
function northOriel(b) {
  const g = frame(b, 443.103, -160.489, -Math.PI * 0.5)
  const path = [
    [-2.314, -0.026],
    [-1.367, 1.372],
    [0.893, 1.372],
    [2.067, -0.013],
  ]
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      w = Math.hypot(u - x, v - z)
    const t = g.local(x, 0, z, Math.atan2(z - v, u - x))
    panel(t, w * 0.5, 6.368, 0.023, w, 3.891, brick, 3)
    t.box(w * 0.5, 4.378, 0.079, w + 0.055, 0.158, 0.296, red, 3)
    t.box(w * 0.5, 8.263, 0.097, w + 0.164, 0.203, 0.31, stone, 5)
    woodSash(b, t, w * 0.5, 6.271, 0.086, w * 0.668, 1.989, i === 2 ? 2 : 1, false)
    g.tri([x, 4.411, z], [u, 4.411, v], [-0.135, 4.411, -0.097], shade, 5)
    g.tri([x, 8.361, z], [u, 8.361, v], [-0.135, 11.218, -2.907], roof, 4)
  }
  woodSash(b, g, -0.314, 2.737, 0.074, 1.465, 1.843, 2, false)
  const f = g.local(-0.191, 0, 1.384)
  const shape = [
    [0, 11.419],
    [0.399, 11.044],
    [0.83, 10.716],
    [1.135, 10.293],
    [1.323, 9.867],
    [1.515, 9.079],
    [1.696, 9.009],
    [1.696, 8.318],
  ]
  for (const s of both) {
    for (let i = 1; i < shape.length; i++) {
      const [u, y] = shape[i - 1],
        [x, h] = shape[i]
      f.tri([0, 8.24, 0.009], [s * u, y, 0.009], [s * x, h, 0.009], brick, 3)
      f.quad([s * u, y, 0.009], [s * x, h, 0.009], [s * x, h, -0.439], [s * u, y, -0.439], cream, 5)
      strip(f, s * u, y, s * x, h, 0.059, 0.142, red, 3)
    }
  }
  f.post(0, 11.186, -0.144, 0.154, 0.631, cream, 0.011, 7, 5)
  woodSash(b, f, 0, 9.318, 0.067, 1.085, 1.142, 2, false)
}
function southGable(b) {
  const g = frame(b, 443.045, -148.534, -1.57)
  g.box(0, 4.317, 0.01, 3.941, 8.193, 0.147, brick, 3)
  for (const y of [2.718, 6.106]) {
    woodSash(b, g, 0, y, 0.111, 2.617, 1.953, 3, false)
    casing(g, 0, y, 0.163, 2.617, 1.951)
  }
  fascia(g, 0, 8.181, 3.797, 0.019, 0.343)
  pointedAttic(b, g, 0, 8.416, -0.316, 3.448, 2.228, 4.973, false, false, brick)
  woodSash(b, g, 0, 9.078, -0.247, 0.759, 0.901, 1, false)
  g.post(0, 10.697, -0.176, 0.102, 0.424, cream, 0.012, 6)
  for (const s of both) g.box(s * 1.73, 7.174, 0.136, 0.232, 2.129, 0.174, brick, 3)
}
function dormer(b) {
  const f = frame(b, 445.229, -155.36, -Math.PI * 0.5)
  f.box(0, 9.444, -1.119, 2.468, 1.619, 2.228, 0x8c8175, 5)
  arch(f, 0, 10.104, 0.069, 0.851, 0.597, 0.136, 0.236, lead, 11, 5)
  for (let i = 0; i < 11; i++) {
    const p = (a) => [Math.sin(a) * 0.919, 10.103 + 0.649 * Math.cos(a), 0.012]
    const a = Math.PI * (i / 11 - 0.5),
      c = a + Math.PI / 11
    f.tri([0, 10.101, 0], p(a), p(c), lead, 5)
    const r = p(a),
      t = p(c)
    f.quad(r, t, [t[0], t[1], -1.691], [r[0], r[1], -1.691], slate, 4)
  }
  woodSash(b, f, 0, 9.561, 0.048, 1.391, 1.037, 2, false)
}
function serviceWing(b) {
  const g = wall(b, 444.22, -146.401, 449.75, -146.45)
  // South bay dormer and painted, single-storey projecting light.
  pointedAttic(b, g, 2.696, 8.196, 0.027, 5.772, 3.784, 5.494, false, false, brick)
  woodSash(b, g, 2.654, 9.286, 0.097, 1.529, 1.266, 2, false)
  g.box(2.403, 1.966, 0.409, 3.412, 3.016, 0.983, 0xc5c3b5, 5)
  hips(g, 0.501, 4.29, -0.269, 1.138, 3.467, 4.083, 0.71, 0.679, slate)
  woodSash(b, g, 2.397, 2.437, 0.927, 2.937, 1.664, 3, false)
  const door = wall(b, 449.8, -143.95, 457.9, -144.05)
  for (let i = 0; i < 3; i++) woodSash(b, door, 1.516 + 2.223 * i, 2.617, 0.201, 1.164, 1.906, 1, false)
  const fire = frame(b, 451.853, -145.797)
  fire.box(0.437, 6.412, 0, 5.31, 5.926, 3.913, brick, 3)
  for (let i = 0; i < 2; i++) {
    const y = 4.059 + 3.304 * i
    panel(fire, 0, y + 1.083, 2, 1.035, 2.196, wood, 10)
    panel(fire, 0, y + 1.584, 2.037, 0.751, 0.951, glass, 1)
    fire.box(0, y, 2.561, 2.339, 0.113, 1.461, iron)
    for (const h of [0.201, 1.046]) fire.box(0, y + h, 3.236, 2.34, 0.041, 0.041, iron)
    for (let j = -4; j <= 4; j++) fire.box(0.287 * j, y + 0.547, 3.235, 0.032, 1.064, 0.031, iron)
  }
  for (let i = 0; i < 16; i++) {
    const d = i / 15
    fire.box(1.286 + 3.381 * d, 7.339 - 3.324 * d, 2.727, 0.228, 0.053, 0.893, iron)
  }
  for (const z of [2.306, 3.166]) {
    fire.line([1.099, 7.295, z], [4.789, 3.92, z], 0.046, iron)
    fire.line([1.099, 8.391, z], [4.789, 5.005, z], 0.028, iron)
    for (let i = 0; i <= 8; i++)
      fire.post(1.099 + (3.69 * i) / 8, 7.295 - (3.375 * i) / 8, z, 0.016, 1.084, iron, 0.016, 4)
  }
  fire.box(4.481, 4.001, 2.636, 1.022, 0.148, 1.721, iron)
}
export function queensParkHouse(b, labels) {
  const g = frame(b, 0, 0)
  const eave = 8.129
  for (let i = 0; i < queensBody.length; i++) {
    const [x, z] = queensBody[i],
      [u, v] = queensBody[(i + 1) % queensBody.length]
    const f = wall(b, u, v, x, z),
      w = Math.hypot(u - x, v - z)
    const h = z > -150.6 && x > 449.77 && u > 449.77 ? 3.646 : eave
    panel(f, w * 0.5, h * 0.5, 0, w, h, brick, 3)
    f.box(w * 0.5, 0.439, 0.034, w, 0.913, 0.106, 0x7c5c49, 3)
    f.box(w * 0.5, 0.947, 0.05, w + 0.033, 0.122, 0.172, stone, 5)
    if (h > 7 && w > 4 && u > 445) {
      const n = Math.floor(w / 2.751)
      for (let j = 0; j < n; j++) {
        const X = (w * (j + 0.5)) / n
        if (i === 0 && X > 11.536) continue
        for (const y of [2.58, 6.161]) woodSash(b, f, X, y, 0.058, 1.518, 1.938, 2, false)
      }
    }
  }
  hips(g, 442.814, 457.693, -163.341, -146.152, eave, 13.174, 7.4395, 0.017, roof)
  hips(g, 449.481, 459.163, -150.016, -143.6, 3.699, 4.082, 1.594, 2.827, slate)
  hips(g, 451.519, 459.722, -163.407, -156.804, 8.143, 10.674, 3.014, 3.3015, slate)
  // The high ridge runs parallel to Queen’s Park. Close each gable
  // before adding the asymmetric parapets, chimneys and porch.
  for (const [x, z, a] of [
    [450.252, -163.112, Math.PI],
    [450.252, -146.432, 0],
  ]) {
    const f = frame(b, x, z, a)
    f.tri([-7.396, 8.039, 0], [7.396, 8.039, 0], [0, 13.223, 0], brick, 3)
    for (const s of both) strip(f, 0, 13.151, s * 7.449, 8.144, 0.321, 0.169, lead, 5)
  }
  chimney(g, 447.62, -162.808, 7.116, 13.442, 1.072, 0.938, brick)
  chimney(g, 445.719, -146.589, 6.712, 13.27, 0.971, 0.747, brick)
  chimney(g, 451.62, -150.26, 10.589, 13.527, 0.821, 0.972, brick)
  const upperSouth = frame(b, 453.616, -146.429)
  panel(upperSouth, 0, 6.071, 0, 7.998, 4.312, brick, 3)
  woodSash(b, upperSouth, 2.238, 6.071, 0.049, 1.111, 1.773, 1, false)
  veranda(b, labels)
  northOriel(b)
  southGable(b)
  dormer(b)
  serviceWing(b)
}
