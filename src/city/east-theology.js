import { frame, TAU } from './geometry.js'
import { arch } from './masonry.js'
import { panel } from './curtain.js'
import { both, strip, wall } from './east-stone.js'
import { woodSash } from './east-annesley.js'
import { theology } from './east-access.js'

const brick = 0x9b5340,
  red = 0xad6446,
  russet = 0x8a4032
const cream = 0xe0d8c3,
  stone = 0xc4b396,
  copper = 0x606860
const slate = 0x454953,
  iron = 0x2b3031
const wood = 0x523329,
  glass = 0x2d3c45

// A truncated hip roof aligned to a local building frame. The top
// may be flat or collapse to a ridge, as at the east classroom wing.
export function hips(f, left, right, back, front, eave, height, insetX, insetZ, roof = slate) {
  const x = left + insetX,
    u = right - insetX,
    z = back + insetZ,
    v = front - insetZ
  const corners = [
    [left, eave, front],
    [right, eave, front],
    [right, eave, back],
    [left, eave, back],
  ]
  const high = [
    [x, height, v],
    [u, height, v],
    [u, height, z],
    [x, height, z],
  ]
  for (let i = 0; i < 4; i++) {
    const A = corners[i],
      B = corners[(i + 1) % 4],
      C = high[(i + 1) % 4],
      D = high[i]
    f.quad(A, B, C, D, roof, 4)
    f.line(A, D, 0.037, 0x5a5852, 0.043, 5)
    const dx = Math.abs(A[0] - B[0]),
      dz = Math.abs(A[2] - B[2])
    f.box((A[0] + B[0]) * 0.5, eave - 0.071, (A[2] + B[2]) * 0.5, dx + 0.138, 0.169, dz + 0.138, cream, 5)
  }
  if (u - x > 0.01 && v - z > 0.01) f.quad(...high, 0x595859, 4)
  else f.line(high[0], high[2], 0.073, copper, 0.073, 6)
}
export function chimney(f, x, z, y, top, w, d, color = brick) {
  f.box(x, (y + top) * 0.5, z, w, top - y, d, color, 3)
  f.box(x, top - 0.227, z, w + 0.197, 0.189, d + 0.184, red, 3)
  f.box(x, top, z, w + 0.106, 0.174, d + 0.099, stone, 5)
  for (const s of both) {
    const u = x + s * w * 0.219
    f.post(u, top + 0.082, z, 0.147, 0.462, 0x865443, 0.136, 6, 3)
    f.post(u, top + 0.534, z, 0.179, 0.072, 0x744334, 0.147, 6, 3)
  }
}

// Victorian timber bargeboards, painted lower finials and deep eaves.
// Slope and attic depth differ for each bay and smaller dormer.
export function pointedAttic(b, f, x, y, z, w, h, depth, sash = true, decoration = false, colour = brick) {
  const r = w * 0.5,
    over = 0.216,
    Y = y + h
  f.tri([x - r, y, z], [x + r, y, z], [x, Y, z], colour, 3)
  for (const s of both) {
    const u = x + s * r,
      U = x + s * (r + 0.22)
    f.quad([u, y, z - depth], [u, y, z], [x, Y, z], [x, Y, z - depth], colour, 3)
    f.quad(
      [U, y - 0.108, z + over],
      [x, Y + 0.217, z + over],
      [x, Y + 0.217, z - depth],
      [U, y - 0.108, z - depth],
      slate,
      4,
    )
    f.quad(
      [U, y - 0.108, z + over],
      [x, Y + 0.217, z + over],
      [x, Y + 0.078, z + over],
      [u, y - 0.073, z + over],
      cream,
      5,
    )
    strip(f, u, y - 0.019, x, Y, z + over + 0.018, 0.137, cream, 5)
    strip(f, u, y - 0.104, x, Y - 0.104, z + over + 0.013, 0.061, stone, 5)
    f.box(u, y - 0.074, z + 0.016, 0.273, 0.18, 0.526, cream, 5)
    if (decoration) {
      f.line([u, y - 0.193, z + 0.125], [u, y + 0.383, z + 0.125], 0.049, cream, 0.064, 6)
      f.post(u, y - 0.411, z + 0.127, 0.013, 0.293, cream, 0.129, 6)
      for (let j = 0; j < 6; j++) {
        const q = 0.081 + j * 0.055
        strip(
          f,
          u - s * q * w * 0.5,
          y + 0.019,
          u - s * q * w * 0.5,
          y + q * h - 0.087,
          z + 0.137,
          0.051,
          cream,
        )
      }
    }
  }
  if (sash) {
    const H = h * 0.452
    woodSash(b, f, x, y + H * 0.5 + 0.087, z + 0.024, w * 0.393, H, w < 2 ? 1 : 2, false)
  }
}
function roundLight(b, f, x, lo, z, w, h, n = 1) {
  const spring = lo + h - w * 0.5,
    r = w * 0.5
  panel(f, x, (lo + spring) * 0.5, z + 0.052, w, spring - lo, glass, 1)
  const p = (a) => [x + r * Math.cos(a), spring + r * Math.sin(a), z + 0.053]
  for (let i = 0; i < 13; i++)
    f.tri([x, spring, z + 0.053], p((i * Math.PI) / 13), p(((i + 1) * Math.PI) / 13), glass, 1)
  arch(f, x, spring, z + 0.244, r, r, 0.154, 0.193, stone, 13, 5)
  b.level = 1
  for (const s of both) {
    const u = x + s * r
    f.quad(
      [u, lo, z + 0.048],
      [u, spring, z + 0.048],
      [u, spring, z + 0.244],
      [u, lo, z + 0.244],
      s < 0 ? cream : 0x998672,
      5,
    )
    panel(f, u + s * 0.072, (lo + spring) * 0.5, z + 0.244, 0.144, spring - lo, stone, 5)
  }
  b.level = 0
  f.box(x, lo - 0.086, z + 0.127, w + 0.52, 0.146, 0.389, stone, 5)
  for (const s of both) {
    f.box(x + s * r, (lo + spring) * 0.5, z + 0.117, 0.089, spring - lo, 0.107, cream, 5)
    f.box(x + s * (r + 0.036), spring, z + 0.161, 0.254, 0.161, 0.263, cream, 5)
  }
  f.box(x, spring - 0.073, z + 0.121, w, 0.103, 0.127, cream, 5)
  b.level = 1
  for (let i = 1; i < n; i++)
    panel(f, x - r + (w * i) / n, (lo + spring) * 0.5, z + 0.079, 0.069, spring - lo, cream)
  for (const y of [lo + 0.072, spring - 0.23]) panel(f, x, y, z + 0.089, w, 0.056, cream)
  b.level = 2
  for (let i = 0; i < 13; i++) {
    const a = (i * Math.PI) / 13,
      c = ((i + 1) * Math.PI) / 13
    strip(
      f,
      x + r * 0.932 * Math.cos(a),
      spring + r * 0.932 * Math.sin(a),
      x + r * 0.932 * Math.cos(c),
      spring + r * 0.932 * Math.sin(c),
      z + 0.102,
      0.047,
      cream,
      5,
    )
  }
  panel(f, x, spring - 0.339, z + 0.094, w, 0.047, iron)
  b.level = 0
}

// Arched opening through the brick porch. These triangles are under
// the roof, so the player can walk through the shadow up to the door.
function porchArch(f, r, spring, rise, z, d, n) {
  const A = (a) => [r * Math.cos(a), spring + rise * Math.sin(a)]
  const lid = spring + rise + 0.497
  for (let i = 0; i < n; i++) {
    const [x, y] = A((Math.PI * i) / n),
      [u, h] = A((Math.PI * (i + 1)) / n)
    for (const t of [z, z - d]) f.quad([x, y, t], [x, lid, t], [u, lid, t], [u, h, t], brick, 3)
    f.quad([x, y, z], [u, h, z], [u, h, z - d], [x, y, z - d], russet, 3)
  }
  arch(f, 0, spring, z + 0.073, r, rise, 0.204, 0.153, red, n, 3)
  for (const s of both) {
    f.box(s * (r + 0.132), spring - 0.031, z + 0.029, 0.269, 0.24, 0.213, stone, 5)
    f.box(s * (r + 0.123), spring - 0.132, z - 0.057, 0.196, 0.311, 0.139, cream, 5)
  }
  f.box(0, lid - 0.121, z - d * 0.5, 2 * r + 0.313, 0.221, d + 0.086, stone, 5)
  f.box(0, lid - 0.344, z + 0.065, 0.163, 0.461, 0.193, cream, 5)
}
function frontPorch(b, labels) {
  const s = theology,
    f = frame(b, s.x, s.z, s.a)
  const h = s.h,
    top = 3.812
  panel(f, 0, 1.652, 0.036, 2.401, 3.142, 0x342922)
  for (const a of both) {
    const x = a * 0.483
    f.box(x, h + 1.192, 0.089, 0.939, 2.374, 0.092, wood, 10)
    panel(f, x, h + 0.553, 0.154, 0.711, 0.742, 0x3b2821, 10)
    panel(f, x, h + 1.628, 0.158, 0.741, 1.121, glass, 1)
    f.box(a * 0.139, h + 1.048, 0.206, 0.073, 0.44, 0.117, 0xb6924c)
    const u = a * 1.443
    f.box(u, 1.916, 1.679, 0.527, 3.815, 0.582, brick, 3)
    f.box(u, 0.364, 1.679, 0.579, 0.671, 0.61, russet, 3)
    for (const y of [0.723, 0.88, 2.236]) f.box(u, y, 1.679, 0.613, 0.112, 0.66, y > 1 ? stone : red, 5)
    f.box(u, 3.749, 1.679, 0.561, 0.543, 0.614, stone, 5)
    const side = f.local(a * 1.438, 0, 0.829, a * Math.PI * 0.5)
    porchArch(side, 0.631, 2.279, 0.731, 0.267, 0.269, 11)
    side.box(0, 3.432, 0.101, 1.477, 0.382, 0.274, brick, 3)
    side.box(0, 3.842, 0.113, 1.487, 0.271, 0.344, stone, 5)
  }
  porchArch(f, 1.193, 2.236, 1.072, 1.968, 0.578, 17)
  f.box(0, top + 0.435, 0.986, 3.391, 0.836, 2.015, brick, 3)
  f.box(0, 4.679, 0.986, 3.469, 0.116, 2.107, stone, 5)
  for (const t of [0, -1, 1]) {
    const row = t ? f.local(t * 1.597, 0, 1.021, t * Math.PI * 0.5) : f.local(0, 0, 1.943)
    const w = t ? 1.986 : 3.283,
      n = t ? 11 : 18
    row.box(0, 5.24, 0, w, 0.071, 0.085, iron)
    row.box(0, 4.824, 0, w, 0.068, 0.078, iron)
    for (let i = 0; i <= n; i++) row.box(w * (i / n - 0.5), 5.034, 0, 0.024, 0.424, 0.026, iron)
    for (let i = 0; i < n; i++) {
      b.level = 1
      panel(row, w * ((i + 0.5) / n - 0.5), 4.394, 0.069, 0.103, 0.177, red, 3)
      b.level = 0
    }
  }
  arch(f, 0, 6.195, 0.213, 1.192, 1.054, 0.146, 0.214, red, 13, 3)
  panel(f, 0, 5.383, 0.021, 2.416, 1.613, russet, 3)
  woodSash(b, f, 0, 5.831, 0.047, 1.134, 2.369, 1, false)
  labels.add(f, 0.012, 2.975, 0.219, 1.492, 0.294, '47 Queen’s Park', 'stone')
  labels.add(f, -1.44, 1.663, 2.022, 0.329, 0.317, '47', 'stone')
  f.box(0, 0.021, 4.414, 1.787, 0.083, 3.125, 0xbab1a3, 11)
}

function oriel(b) {
  // A corbelled oriel starts above the ground floor. Only the carved
  // bracket projects below it, so it doesn't close the path to the lawn.
  const f = frame(b, 431.044, -221.788, -Math.PI * 0.5),
    r = 1.429
  for (let i = 0; i < 5; i++) {
    const u = 0.311 + 0.222 * i
    f.post(0, 3.367 + i * 0.212, 0, u, 0.245, stone, u + 0.214, 8, 5)
  }
  f.post(0, 4.391, 0, r + 0.123, 0.227, cream, r + 0.175, 8, 5)
  f.post(0, 4.502, 0, r + 0.109, 0.191, stone, r - 0.007, 8, 5)
  f.post(0, 4.656, 0, r, 3.235, brick, r, 8, 3)
  f.post(0, 7.855, 0, r + 0.087, 0.216, stone, r + 0.198, 8, 5)
  f.post(0, 8.045, 0, r + 0.219, 0.149, cream, r + 0.231, 8, 5)
  // Front and St Joseph Street returns have narrow sash windows.
  for (let i = -4; i < 2; i++) {
    const angle = ((i + 0.5) * TAU) / 8
    const g = f.local(Math.sin(angle) * r * 0.925, 0, Math.cos(angle) * r * 0.925, angle)
    woodSash(b, g, 0, 6.21, 0.017, 0.723, 2.31, 1, false)
  }
  f.post(0, 8.156, 0, 1.598, 0.885, slate, 1.012, 8, 4)
  f.post(0, 8.968, 0, 1.019, 1.917, 0xc6bda9, 0.974, 8, 5)
  f.post(0, 10.783, 0, 1.14, 0.147, cream, 1.2, 8, 5)
  f.post(0, 10.903, 0, 1.196, 3.379, slate, 0.04, 8, 4)
  f.post(0, 14.181, 0, 0.099, 0.583, iron, 0.014, 6)
  const g = f.local(0, 0, 0.993)
  pointedAttic(b, g, 0, 10.634, 0.041, 1.714, 0.914, 0.571, false, true)
  roundLight(b, g, 0, 9.053, 0.057, 0.758, 1.292)
  b.level = 1
  for (const s of both) {
    panel(g, s * 0.766, 9.921, -0.153, 0.152, 1.776, cream)
  }
  b.level = 0
}
function floralBand(b, f, x, y, z, r) {
  const p = (a, t, v) => [x + Math.sin(a) * t, y + Math.cos(a) * t, v]
  const t = Math.PI / 13
  b.level = 1
  for (let i = 0; i < 13; i++) {
    const a = t * 2 * i
    f.tri(p(a, r * 0.156, z), p(a, r, z), p(a + t, r * 0.739, z + 0.056), red, 3)
    f.tri(p(a, r * 0.156, z), p(a + t, r * 0.739, z + 0.056), p(a + 2 * t, r, z), russet, 3)
  }
  b.level = 0
}
function westBay(b) {
  const f = frame(b, 431.272, -211.829, -1.58395)
  const v = 1.069,
    w = 2.196,
    offset = 0.738
  f.box(0, 4.281, 0.493, w, 8.467, 1.152, brick, 3)
  for (const s of both) {
    const x = s * w * 0.5
    f.quad(
      [x, 0.029, v],
      [x + s * offset, 0.029, -0.012],
      [x + s * offset, 8.469, -0.012],
      [x, 8.469, v],
      brick,
      3,
    )
    const k = Math.atan2(v, offset) * s,
      g = f.local(x + s * offset * 0.5, 0, v * 0.5, k)
    const width = Math.hypot(offset, v)
    g.box(0, 0.486, 0.013, width, 0.864, 0.137, russet, 3)
    for (const [y, h] of [
      [0.918, 0.164],
      [4.046, 0.183],
      [5.428, 0.174],
      [8.106, 0.166],
    ])
      g.box(0, y, 0.062, width + 0.04, h, 0.247, stone, 5)
    for (const [y, h] of [
      [2.483, 2.624],
      [6.751, 2.156],
    ])
      woodSash(b, g, 0, y, 0.061, 0.784, h, 1, false)
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        const x = (j - 2) * 0.18 + ((i % 2) - 0.5) * 0.075
        b.level = 2
        g.quad(
          [x, 4.27 + i * 0.2, 0.027],
          [x + 0.087, 4.362 + i * 0.2, 0.059],
          [x, 4.451 + i * 0.2, 0.091],
          [x - 0.087, 4.362 + i * 0.2, 0.059],
          red,
          3,
        )
        b.level = 0
      }
  }
  f.box(0, 0.437, v, w, 0.872, 0.119, russet, 3)
  for (const y of [0.949, 4.045, 5.427, 8.116]) f.box(0, y, v, w + 0.157, 0.178, 0.358, stone, 5)
  woodSash(b, f, 0, 2.48, v + 0.019, 1.68, 2.612, 2, false)
  woodSash(b, f, 0, 6.727, v + 0.027, 1.691, 2.203, 2, false)
  b.level = 1
  // Shallow terracotta fan below the upper sash.
  panel(f, 0, 4.715, v + 0.096, 1.847, 1.063, russet, 3)
  panel(f, 0, 4.715, v + 0.104, 1.641, 0.929, brick, 3)
  b.level = 0
  floralBand(b, f, 0, 4.706, v + 0.113, 0.518)
  pointedAttic(b, f, 0, 8.292, 1.141, 3.793, 3.647, 4.279, false, true)
  const attic = f.local(0, 0, 1.19)
  woodSash(b, attic, 0, 9.166, 0.021, 1.492, 1.444, 2, false)
  attic.box(0, 8.393, 0.269, 1.862, 0.109, 0.724, cream, 5)
  attic.box(0, 8.994, 0.551, 1.811, 0.094, 0.171, cream, 5)
  for (const s of both) {
    attic.post(s * 0.862, 8.367, 0.562, 0.074, 1.892, cream, 0.069, 6)
    attic.post(s * 0.867, 9.33, 0.562, 0.131, 0.326, cream, 0.042, 6)
    attic.line([s * 0.842, 8.402, 0.521], [s * 0.842, 7.882, 0.122], 0.098, cream, 0.077, 5)
  }
  for (let i = -5; i <= 5; i++) attic.box(i * 0.144, 8.692, 0.549, 0.06, 0.558, 0.067, stone, 5)
}

export function torontoTheology(b, labels) {
  const f = frame(b, 0, 0)
  hips(f, 430.633, 446.328, -222.411, -209.638, 8.492, 11.972, 3.442, 3.425)
  hips(f, 432.919, 443.216, -213.611, -201.275, 8.496, 11.762, 3.457, 3.074)
  hips(f, 445.791, 463.413, -221.754, -208.258, 8.492, 10.104, 0.017, 6.748)
  chimney(f, 435.204, -222.032, 8.421, 12.189, 0.917, 0.852)
  chimney(f, 440.638, -216.392, 11.893, 13.024, 1.249, 0.932)
  chimney(f, 437.47, -207.202, 11.37, 12.84, 0.971, 0.818)
  oriel(b)
  frontPorch(b, labels)
  westBay(b)
  const left = wall(b, 430.95, -221.95, 431, -216.75)
  roundLight(b, left, 3.264, 1.122, 0.033, 1.847, 2.773, 1)
  left.box(2.611, 0.396, 0.069, 5.212, 0.81, 0.126, russet, 3)
  left.box(2.614, 0.855, 0.108, 5.214, 0.152, 0.278, stone, 5)
  panel(left, 3.478, 6.093, 0.031, 1.596, 2.785, red, 3)
  panel(left, 3.478, 6.093, 0.057, 1.451, 2.575, brick, 3)
  floralBand(b, left, 3.512, 6.219, 0.081, 0.76)
  const wing = wall(b, 433.2, -209.85, 433.3, -201.55)
  wing.box(4.142, 0.466, 0.056, 8.236, 0.943, 0.124, russet, 3)
  for (const y of [0.924, 4.684, 8.102]) wing.box(4.106, y, 0.111, 8.263, 0.166, 0.246, stone, 5)
  for (let i = 0; i < 3; i++) {
    const u = 1.47 + 2.591 * i
    roundLight(b, wing, u, 1.186, 0.073, 1.864, 2.671)
    woodSash(b, wing, u, 6.253, 0.034, 1.527, 2.342, 1, false)
  }
  pointedAttic(b, wing, 6.731, 8.403, 0.157, 2.338, 2.184, 3.535)
  // St Joseph Street. A second set of steep dormers and a lower,
  // long east classroom wing line up with the ridges on the aerial.
  const n = wall(b, 446.05, -222.15, 430.95, -221.95)
  for (const y of [0.939, 4.606, 8.221]) n.box(7.511, y, 0.086, 15.063, 0.147, 0.253, stone, 5)
  for (let j = 0; j < 5; j++) {
    const x = 1.452 + 2.643 * j
    if (j < 2) roundLight(b, n, x, 1.169, 0.049, 1.692, 2.727)
    else woodSash(b, n, x, 2.538, 0.043, j === 2 ? 1.703 : 1.337, 2.471, j === 2 ? 2 : 1, false)
    woodSash(b, n, x, 6.376, 0.018, 1.318, 2.132, 1, false)
  }
  for (const x of [2.286, 6.172, 10.125]) pointedAttic(b, n, x, 8.448, 0.24, 2.442, 2.319, 3.273)
  const a = wall(b, 463.25, -221.7, 446.05, -221.45)
  for (let j = 0; j < 6; j++) {
    const x = 1.551 + 2.778 * j
    for (const k of [0, 1]) woodSash(b, a, x, 2.391 + 3.874 * k, 0.021, 1.366, 2.106, 2, false)
  }
  a.box(8.644, 0.66, 0.034, 17.273, 1.313, 0.079, 0x948075, 5)
  for (const [x, z, u, v, count] of [
    [433.3, -201.55, 443, -201.65, 3],
    [447.5, -208.35, 463.15, -208.55, 5],
    [463.15, -208.55, 463.25, -221.7, 4],
    [443, -201.65, 442.9, -208.15, 2],
  ]) {
    const g = wall(b, x, z, u, v)
    const w = Math.hypot(z - v, x - u)
    g.box(w * 0.5, 4.586, 0.051, w, 0.174, 0.197, stone, 5)
    g.box(w * 0.5, 0.917, 0.044, w, 0.158, 0.171, stone, 5)
    for (let j = 0; j < count; j++)
      for (const y of [2.538, 6.365]) woodSash(b, g, ((j + 0.5) * w) / count, y, 0.017, 1.47, 2.159, 2, false)
  }
  // The nameplate is beside the walk, leaving the portal unobstructed.
  const sign = frame(b, 430.269, -206.329, -1.572)
  for (const x of [-0.741, 0.741]) sign.post(x, -0.019, 0, 0.042, 1.632, iron, 0.039, 5)
  sign.box(0, 1.075, 0, 1.711, 0.847, 0.078, 0x183750)
  labels.add(sign, 0, 1.076, 0.054, 1.773, 0.846, 'Toronto School of Theology', 'campus')
}
