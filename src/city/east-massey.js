import { frame, TAU } from './geometry.js'
import { panel } from './curtain.js'
import { both, bronze, iron, railings, strip, wall } from './east-stone.js'
import { massey, masseyColumns } from './east-access.js'

const ashlar = 0xd9cbb3,
  trim = 0xeee0c6,
  shade = 0xa9997e,
  rub = 0xbbae96
const green = 0x629385,
  wood = 0x5d4234,
  grey = 0x65736d,
  glass = 0x324149

function windowBay(b, f, x, y, w, h, v, small = false) {
  panel(f, x, y, v + 0.039, w + 0.163, h + 0.163, 0x514837)
  panel(f, x, y, v + 0.06, w, h, glass, 1)
  const r = w * 0.5
  for (const s of both) {
    const u = x + s * (r + 0.042)
    panel(f, u, y, v + 0.087, 0.163, h + 0.159, rub, 5)
    if (!small) f.box(u + s * 0.063, y, v + 0.107, 0.153, h + 0.231, 0.163, ashlar, 5)
  }
  f.box(x, y - h * 0.5 - 0.068, v + 0.083, w + 0.407, 0.139, 0.18, trim, 5)
  f.box(x, y + h * 0.5 + 0.072, v + 0.091, w + 0.319, 0.121, 0.171, rub, 5)
  b.level = 1
  for (const p of [-0.484, 0, 0.484]) panel(f, x + w * p, y, v + 0.089, 0.049, h, grey)
  for (const a of [-0.412, 0.264, 0.471]) panel(f, x, y + h * a, v + 0.091, w, 0.061, grey)
  if (!small) {
    for (const a of [-0.442, 0.313]) panel(f, x, y + h * a, v + 0.095, w, 0.043, ashlar)
    if (w > 1.21) for (const p of [-0.38, 0.38]) panel(f, x + w * p, y, v + 0.094, 0.054, h, ashlar)
  }
  b.level = 0
}

function band(f, u, w, z) {
  for (const [y, h, d, col, tag = 5] of [
    [0.541, 1.178, 0.165, rub],
    [1.191, 0.18, 0.364, trim],
    [5.465, 0.143, 0.184, rub],
    [10.083, 0.291, 0.417, trim],
    [10.32, 0.184, 0.53, ashlar],
    [10.912, 1.044, 0.332, ashlar],
    [11.517, 0.212, 0.514, trim],
    [11.712, 0.237, 0.647, ashlar],
    [11.864, 0.084, 0.675, green, 8],
    [15.267, 0.191, 0.288, rub],
    [15.505, 0.214, 0.523, trim],
    [15.692, 0.138, 0.61, ashlar],
    [15.78, 0.069, 0.633, green, 8],
  ]) {
    f.box(u, y, z + (d - 0.115) * 0.5, w + (d - 0.123) * 0.57, h, d, col, tag)
  }
}

// The original survey contains the four round columns on Queen's Park
// and the half-columns on the north wing. Add caps and Ionic eyes to
// their outlines, with extra shafts only on the unsurveyed returns.
function ionic(b, f, x, v, big = false, shaft = false) {
  const r = big ? 0.539 : 0.472,
    y = big ? 10.72 : 10.017
  const base = big ? 1.289 : 1.121
  f.box(x, base - 0.177, v, 2.47 * r, 0.362, 2.46 * r, rub, 5)
  f.box(x, base + 0.035, v, 2.611 * r, 0.124, 2.613 * r, trim, 5)
  if (shaft) {
    f.box(x, 0.431, v, 2.483 * r, 0.931, 2.477 * r, rub, 5)
    f.post(x, base + 0.052, v, r, y - base - 0.282, ashlar, r * 0.918, 12, 5)
  }
  if (big) {
    f.post(x, base + 0.051, v, r * 1.191, 0.139, trim, r * 1.122, 14, 5)
    f.post(x, base + 0.19, v, r * 1.127, 0.176, rub, r, 14, 5)
  }
  f.box(x, y - 0.183, v, r * 2.213, 0.347, r * 2.219, ashlar, 5)
  f.box(x, y + 0.108, v, r * 2.913, 0.214, r * 2.786, trim, 5)
  for (const s of both) {
    const u = x + s * r * 1.023,
      Y = y - 0.163
    const R = r * 0.45,
      V = v + 1.322 * r
    f.line([u, Y, v - r * 1.116], [u, Y, V], R, rub, R, 10, 5)
    b.level = 1
    for (let i = 0; i < 16; i++) {
      const angle = (i * TAU) / 10,
        a = angle + 0.62832
      const t = R * (0.83 - i * 0.044)
      strip(
        f,
        u + s * t * Math.cos(angle),
        Y + t * Math.sin(angle),
        u + s * (t - R * 0.044) * Math.cos(a),
        Y + (t - R * 0.044) * Math.sin(a),
        V + 0.016,
        0.065,
        trim,
        5,
      )
    }
    b.level = 0
  }
}

// Double rake mouldings and a sloping green copper cap. The ridge sits
// exactly over the central doorway, not over the midpoint of the block.
function pediment(f, x, w, y, h, z, d, crest = false) {
  const r = w * 0.5
  f.tri([x - r, y, z], [x + r, y, z], [x, y + h, z], ashlar, 5)
  f.box(x, y - 0.054, z - 0.04, w + 0.251, 0.186, 0.387, trim, 5)
  for (const s of both) {
    const u = x + r * s
    for (const [off, t, c] of [
      [-0.136, 0.148, shade],
      [0.041, 0.199, trim],
      [0.206, 0.14, ashlar],
    ]) {
      strip(f, x, y + h + off, u, y + off, z + 0.145, t, c, 5)
    }
    f.quad(
      [u, y + 0.27, z + 0.185],
      [x, y + h + 0.27, z + 0.185],
      [x, y + h + 0.27, z - d],
      [u, y + 0.27, z - d],
      green,
      8,
    )
  }
  if (crest) {
    f.line([x, y + 1.124, z - 0.031], [x, y + 1.124, z + 0.289], 0.449, rub, 0.415, 8, 5)
    panel(f, x, y + 1.102, z + 0.308, 0.409, 0.438, 0x85775d, 5)
    panel(f, x, y + 1.135, z + 0.323, 0.038, 0.413, trim)
    panel(f, x, y + 1.21, z + 0.324, 0.375, 0.055, trim)
    for (const s of both)
      for (let i = 0; i < 5; i++) {
        const a = x + s * (0.313 + i * 0.226),
          b = y + 0.449 - i * 0.028
        strip(f, a, b, a + s * 0.124, b + 0.373 - i * 0.041, z + 0.176, 0.195, rub, 5)
        strip(f, a, b, a + s * 0.349, b - 0.024, z + 0.184, 0.103, trim, 5)
      }
  }
}

function grouped(b, f, u, y, h, z, central = 1.413) {
  for (const s of both) windowBay(b, f, u + s * 1.754, y, 0.888, h, z, true)
  windowBay(b, f, u, y, central, h, z)
  f.box(u, y - h * 0.5 - 0.111, z + 0.089, 4.77, 0.168, 0.267, ashlar, 5)
}

function portico(b, f, labels) {
  railings(f, massey)
  for (const x of masseyColumns) ionic(b, f, x, 1.875, true)
  f.box(0, 11.331, 1.246, 12.738, 0.847, 2.739, ashlar, 5)
  f.box(0, 11.151, 1.264, 12.829, 0.151, 2.769, rub, 5)
  f.box(0, 11.725, 1.301, 12.969, 0.227, 2.894, trim, 5)
  pediment(f, 0, 12.754, 11.771, 2.221, 2.627, 2.713, true)
  f.box(0, 10.669, 0.649, 12.381, 0.511, 1.607, rub, 5)
  for (const u of [-3.91, 0, 3.91]) {
    windowBay(b, f, u, 7.81, 2.096, 2.923, 0.052)
    f.box(u, 6.087, 0.142, 2.941, 0.278, 0.445, rub, 5)
    f.box(u, 5.916, 0.133, 3.175, 0.109, 0.553, trim, 5)
    if (u) windowBay(b, f, u, 3.473, 1.878, 2.669, 0.055)
  }
  const y0 = massey.h
  panel(f, 0, 2.831, 0.176, 2.67, 3.702, iron)
  for (const s of both) {
    f.box(1.377 * s, 2.862, 0.211, 0.294, 3.83, 0.527, ashlar, 5)
    f.box(1.376 * s, 4.739, 0.246, 0.412, 0.275, 0.597, trim, 5)
    const x = s * 0.523
    f.box(x, y0 + 1.323, 0.215, 1.027, 2.646, 0.113, wood, 10)
    panel(f, x, y0 + 1.394, 0.292, 0.778, 2.17, 0x39251e, 10)
    for (const y of [0.51, 1.71]) panel(f, x, y0 + y, 0.31, 0.691, y > 1 ? 1.544 : 0.505, wood, 10)
    f.box(s * 0.133, 2.093, 0.343, 0.071, 0.684, 0.132, bronze)
    f.box(s * 1.661, 3.372, 0.396, 0.236, 0.602, 0.197, bronze)
    f.box(s * 1.662, 3.357, 0.499, 0.156, 0.381, 0.117, 0xffedbc, 6)
  }
  f.box(0, 4.956, 0.226, 3.222, 0.359, 0.492, rub, 5)
  f.box(0, 5.184, 0.239, 3.622, 0.143, 0.631, trim, 5)
  panel(f, 0, 4.138, 0.208, 2.133, 0.707, glass, 1)
  for (const x of [-0.72, 0, 0.72]) f.box(x, 4.131, 0.267, 0.047, 0.713, 0.052, bronze)
  labels.add(f, 0, 4.927, 0.497, 2.934, 0.274, 'LILLIAN MASSEY BUILDING', 'stone')
}

function returnWing(b, f, w, n, shaft, depth = 0) {
  band(f, w * 0.5, w, 0.041)
  const pitch = w / (n + 1)
  for (let i = 0; i < n; i++) ionic(b, f, pitch * (i + 1), depth, false, shaft)
  for (let i = 0; i <= n; i++) {
    const u = pitch * (i + 0.5)
    for (const y of [3.53, 7.876, 13.46])
      windowBay(b, f, u, y, y > 10 ? 1.037 : 1.33, y > 10 ? 1.821 : 2.687, 0.086, y > 10)
  }
}

function temple(b, f, w, depth) {
  band(f, w * 0.5, w, 0.073)
  for (const y of [3.427, 7.792]) grouped(b, f, w * 0.5, y, 2.734, -depth + 0.026)
  f.box(w * 0.5, 5.308, 0.142, 5.088, 0.338, 0.327, rub, 5)
  f.box(w * 0.5, 5.504, 0.15, 5.293, 0.115, 0.395, trim, 5)
  pediment(f, w * 0.5, w, 11.867, 1.748, 0.587, 0.704)
}

function rear(b, f, w, n) {
  const pitch = w / n
  band(f, w * 0.5, w, 0.05)
  for (let i = 0; i < n; i++)
    for (const y of [3.53, 7.876, 13.46]) {
      const u = pitch * (i + 0.5)
      windowBay(b, f, u, y, y > 10 ? 1.086 : 1.421, y > 10 ? 1.811 : 2.767, 0.067, true)
    }
}

export function lillianMassey(b, labels) {
  const front = frame(b, massey.x, massey.z, massey.a)
  band(front, 0.635, 29.303, 0.025)
  for (const sign of both) {
    const u = sign * 10.618
    const v = sign < 0 ? -0.453 : 0.025
    for (const y of [3.431, 7.854, 13.453]) grouped(b, front, u, y, y > 10 ? 1.808 : 2.75, v)
    front.box(u, 5.372, 0.023, 5.538, 0.31, 0.438, ashlar, 5)
    front.box(u, 5.581, 0.053, 5.862, 0.121, 0.597, trim, 5)
    for (const p of [6.873, 13.914]) front.box(sign * p, 7.939, 0.072, 0.444, 15.802, 0.371, ashlar, 5)
  }
  portico(b, front, labels)
  // Bloor and Queen's Park. Keep the north wing's existing columns.
  returnWing(b, wall(b, 323.021, -694.531, 323.041, -682.23), 12.306, 3, false, 0.064)
  returnWing(b, wall(b, 321.912, -652.945, 322.006, -639.411), 13.484, 3, true, 0.313)
  const north = wall(b, 346.983, -694.832, 331.471, -694.765)
  returnWing(b, north, 15.49, 4, false, 0.048)
  temple(b, wall(b, 331.93, -696.06, 322.251, -696.005), 9.688, 0.305)
  temple(b, wall(b, 355.479, -696.155, 346.626, -696.098), 8.86, 0.301)
  const south = wall(b, 322.017, -639.343, 355.455, -639.547)
  temple(b, south, 8.948, 0)
  returnWing(b, south.local(8.965, 0, 0), 15.628, 4, true, 0.367)
  temple(b, south.local(24.61, 0, 0), 8.832, 0)
  rear(b, wall(b, 355.647, -674.895, 355.505, -696.15), 21.225, 6)
  rear(b, wall(b, 355.496, -639.56, 355.392, -659.184), 19.609, 6)
}
