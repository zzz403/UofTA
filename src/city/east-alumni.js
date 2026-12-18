import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { wall, both, railings } from './east-stone.js'
import { alumni } from './east-access.js'

const stone = 0xd3cfc3,
  edge = 0xe5e0d4,
  shade = 0xaca796,
  steel = 0x242422
const ashlar = 0xc4bdae
const tints = [0x38414b, 0x434e54, 0x354147, 0x384852, 0x394147]

function reveal(b, f, x, y, w, h, k, n) {
  const lo = y - h * 0.5,
    hi = y + h * 0.5,
    d = 0.209
  const j = Math.abs(n + 3 * k) % 5
  panel(f, x, y, 0.036, w + 0.083, h + 0.081, steel)
  panel(f, x, y, 0.059, w - 0.076, h - 0.096, tints[j], 1)
  const L = x - w * 0.5,
    R = x + w * 0.5
  b.level = 1
  for (const side of both) {
    const u = x + side * w * 0.5
    f.quad([u, lo, 0.042], [u, hi, 0.042], [u, hi, d], [u, lo, d], side > 0 ? shade : edge, 5)
    f.quad([u, hi, d], [u, lo, d], [u + side * 0.106, lo, d], [u + side * 0.106, hi + 0.083, d], stone, 5)
    f.quad(
      [u + side * 0.106, lo, d],
      [u + side * 0.106, hi + 0.083, d],
      [u + side * 0.106, hi + 0.083, 0],
      [u + side * 0.106, lo, 0],
      ashlar,
      5,
    )
  }
  f.quad([L, hi, 0.036], [R, hi, 0.036], [R, hi, d], [L, hi, d], 0x797569)
  f.quad([L, hi, d], [R, hi, d], [R + 0.106, hi + 0.083, d], [L - 0.106, hi + 0.083, d], edge, 5)
  f.quad(
    [L - 0.106, hi + 0.083, d],
    [R + 0.106, hi + 0.083, d],
    [R + 0.106, hi + 0.083, 0],
    [L - 0.106, hi + 0.083, 0],
    stone,
    5,
  )
  f.quad(
    [L - 0.152, lo, d + 0.041],
    [R + 0.152, lo, d + 0.041],
    [R + 0.152, lo, 0],
    [L - 0.152, lo, 0],
    edge,
    5,
  )
  panel(f, x, lo - 0.044, d + 0.042, w + 0.304, 0.094, ashlar, 5)
  if (k > 1) {
    panel(f, x, lo + 0.597, 0.079, w, 0.096, steel)
    panel(f, x, lo + 0.297, 0.08, 0.084, 0.588, steel)
  }
  b.level = 2
  if (k === 0) {
    for (const i of [-2, -1, 0, 1, 2]) panel(f, x + (i * w) / 6, y, 0.147, 0.029, h, steel)
  } else if (k === 1) panel(f, x, hi - 0.176, 0.067, w - 0.076, 0.248, 0x454243)
  if (j === 4 && k > 1) panel(f, x, hi - 0.416, 0.073, w - 0.104, 0.738, 0x88867e, 5)
  panel(f, x, lo - 0.111, 0.059, w + 0.298, 0.062, 0x746f65)
  b.level = 0
}

function wallRun(b, x, z, u, v, n, { door = -1, lower = false, front = false, basement = true } = {}) {
  const f = wall(b, x, z, u, v),
    w = Math.hypot(z - v, u - x),
    m = w * 0.5,
    pitch = w / n
  // A single limestone face with a rusticated base, incised belt
  // courses and narrow projecting piers. Only the parapet apertures
  // use a dark backing, since the roof behind them is solid.
  for (const [h, H, d, c] of [
    [7.144, 0.195, 0.275, edge],
    [7.306, 0.099, 0.178, ashlar],
    [17.168, 0.124, 0.182, shade],
    [17.318, 0.194, 0.263, edge],
    [18.684, 0.171, 0.271, stone],
  ]) {
    f.box(m, h, 0.052, w + 0.077, H, d, c, 5)
  }
  const lowerCourses = (a, c) => {
    if (c - a < 0.2) return
    for (const [y, h, d] of [
      [2.039, 0.243, 0.229],
      [2.232, 0.089, 0.329],
      [0.186, 0.259, 0.122],
    ]) {
      f.box((a + c) * 0.5, y, 0.064, c - a + 0.026, h, d, y < 1 ? ashlar : stone, 5)
    }
  }
  if (door >= 0) {
    lowerCourses(0, pitch * door)
    lowerCourses((door + 1) * pitch, w)
  } else if (!lower) lowerCourses(0, w)
  b.level = 1
  for (let j = 0; j < 10; j++) {
    const y = 2.704 + j * 0.465
    if (lower && y < 4.13) continue
    panel(f, m, y, 0.011, w, 0.019, shade)
    b.level = 2
    for (let i = 0; i < n * 3; i++) {
      const a = ((i + (j % 2 ? 0.25 : 0.75)) * pitch) / 3
      panel(f, a, y + 0.23, 0.013, 0.018, 0.454, shade)
    }
    b.level = 1
  }
  b.level = 0
  for (let j = 0; j < n; j++) {
    const a = pitch * (j + 0.5),
      W = Math.min(1.797, pitch * 0.488)
    if (j !== door && !lower) {
      if (basement) reveal(b, f, a, 1.051, W - 0.079, 1.145, 0, j)
      reveal(b, f, a, 4.701, W, 3.516, 1, j)
    }
    reveal(b, f, a, 9.916, W, 3.083, 2, j)
    reveal(b, f, a, 14.464, W, 3.447, 3, j)
    panel(f, a, 12.105, 0.048, W - 0.032, 1.103, ashlar, 5)
    panel(f, a, 12.103, 0.056, W - 0.342, 0.881, stone, 5)
    // Repeating six narrow gaps below the cap.
    const slot = Math.min(0.322, pitch * 0.078)
    panel(f, a, 18.08, 0.039, slot * 6.36, 0.621, 0x887f70)
    b.level = 1
    for (let i = -3; i <= 3; i++) panel(f, a + slot * i, 18.062, 0.051, slot * 0.561, 0.689, edge, 5)
    for (const s of both) panel(f, a, 18.072 + s * 0.363, 0.071, slot * 7.045, 0.105, edge, 5)
    if (front) {
      b.level = 2
      for (const s of both) panel(f, a + (0.5 * W + 0.332) * s, 12.092, 0.057, 0.038, 9.247, shade)
    }
    b.level = 0
  }
  if (front && n > 2) {
    for (const x of [pitch, w - pitch]) {
      f.box(x, 9.293, 0.127, 0.411, 18.592, 0.287, stone, 5)
      f.box(x, 17.181, 0.163, 0.529, 0.251, 0.413, edge, 5)
      f.box(x, 7.183, 0.163, 0.527, 0.293, 0.406, edge, 5)
      f.box(x, 2.154, 0.173, 0.536, 0.228, 0.422, edge, 5)
      b.level = 1
      for (let i = -2; i <= 2; i++) panel(f, x + 0.086 * i, 12.147, 0.276, 0.025, 9.598, shade)
      b.level = 0
    }
  }
  return f
}
function aluminiumLantern(f, x, h) {
  const y = h + 0.363
  f.box(x, h + 0.257, 0.202, 0.147, 0.72, 0.193, steel)
  f.line([x, h + 0.044, 0.261], [x, h + 0.021, 0.433], 0.043, steel)
  f.post(x, y - 0.201, 0.439, 0.158, 0.422, 0xf1dda9, 0.189, 6, 6)
  f.post(x, y - 0.323, 0.439, 0.073, 0.141, steel, 0.176, 6)
  f.post(x, y + 0.208, 0.439, 0.234, 0.126, steel, 0.058, 6)
  for (const s of both) {
    f.post(x + 0.163 * s, y - 0.272, 0.509, 0.018, 0.816, steel, 0.011, 5)
    f.post(x + 0.101 * s, y - 0.183, 0.571, 0.013, 0.518, steel, 0.013, 4)
  }
  f.post(x, y + 0.316, 0.439, 0.039, 0.277, steel, 0.012, 6)
}
function alumniDoor(f, x, h) {
  f.box(x, h + 1.302, 0.054, 1.914, 2.626, 0.146, 0x41332b, 10)
  for (const s of both) {
    const X = x + s * 0.432
    f.box(X, h + 1.253, 0.152, 0.836, 2.477, 0.108, 0x5b3927, 10)
    for (const y of [0.579, 1.717]) {
      const W = 0.616
      if (y < 1) {
        panel(f, X, h + y, 0.221, W, 0.718, 0x815230, 10)
        panel(f, X, h + y, 0.227, W - 0.09, 0.611, 0x522f22, 10)
      } else {
        panel(f, X, h + y, 0.221, W, 0.896, 0x1f282a, 1)
        for (const a of [-0.106, 0.106]) panel(f, X + a, h + y, 0.241, 0.027, 0.899, 0x5e4333)
        for (const a of [-0.156, 0.156]) panel(f, X, h + y + a, 0.241, W, 0.027, 0x5e4333)
      }
    }
    f.box(x + 0.947 * s, h + 1.358, 0.124, 0.229, 2.707, 0.348, stone, 5)
    f.box(x + 0.154 * s, h + 1.157, 0.239, 0.074, 0.422, 0.071, 0xae8953)
    f.post(x + 0.154 * s, h + 1.022, 0.314, 0.028, 0.318, 0xb09464, 0.028, 6)
  }
  f.box(x, h + 2.721, 0.154, 2.163, 0.179, 0.388, edge, 5)
}
function frontEntrance(b, labels) {
  const s = alumni,
    f = frame(b, s.x, s.z, s.a)
  alumniDoor(f, 0, s.h)
  railings(f, s)
  for (const side of both) {
    aluminiumLantern(f, side * 1.507, s.h + 1.359)
    const x = side * 1.489
    f.box(x, s.h * 0.5, 0.5 * s.pad, 0.238, s.h, s.pad + 0.098, ashlar, 5)
    f.box(x, s.h + 0.061, 0.5 * s.pad, 0.29, 0.151, s.pad + 0.167, edge, 5)
    const a = s.pad,
      d = s.length,
      h = s.h + 0.151
    for (const u of [-0.114, 0.114])
      f.quad([x + u, 0.016, a], [x + u, 0.016, d], [x + u, 0.266, d], [x + u, h, a], ashlar, 5)
    f.quad([x - 0.147, h, a], [x + 0.147, h, a], [x + 0.147, 0.263, d], [x - 0.147, 0.263, d], edge, 5)
    f.box(x, 0.138, d, 0.224, 0.271, 0.129, stone, 5)
  }
  f.box(0, 0.026, 7.863, 2.574, 0.063, 5.44, 0xb4ad9c, 11)
  labels.add(f, 0, 5.986, 0.223, 3.14, 0.431, 'Alumni Hall', 'stone')
  labels.add(f, 0, s.h + 3.002, 0.222, 0.628, 0.283, '121', 'stone')
}
export function muzzoHall(b, labels) {
  // Five tall bays on St Joseph Street, followed by the two-bay
  // return and the low door in the setback at the northwest corner.
  wallRun(b, 497.35, -222.4, 477.15, -221.7, 5, { front: true })
  wallRun(b, 477.151, -221.7, 477, -216.1, 1)
  wallRun(b, 477, -216.1, 477.1, -212.8, 1, { basement: false })
  wallRun(b, 477.1, -212.8, 473.15, -212.65, 1, { door: 0 })
  wallRun(b, 473.15, -212.65, 473.45, -202.95, 2, { lower: true })
  wallRun(b, 473.45, -202.55, 476.9, -202.6, 1, { door: 0 })
  wallRun(b, 476.95, -201.15, 477.65, -181.4, 5)
  const south = wallRun(b, 477.65, -181.4, 498.8, -182.15, 5, { door: 3, front: true })
  wallRun(b, 498.8, -182.15, 497.35, -222.4, 10)
  frontEntrance(b, labels)
  const service = wall(b, 473.45, -202.55, 476.9, -202.6)
  alumniDoor(service, 1.758, 0.067)
  const x = 14.814
  // The accessible door is on the parking-court side of the block.
  glassEntry(south, x, 0.057, 0.085, 2.271, 2, { frame: steel, hood: 1.364 })
  labels.add(south, x, 3.406, 0.161, 2.956, 0.707, 'Muzzo Family Alumni Hall', 'campus')
  for (const [x, z, u, v] of [
    [466.65, -212.5, 467.1, -196.55],
    [473.15, -212.65, 466.65, -212.5],
  ]) {
    const g = wall(b, x, z, u, v),
      w = Math.hypot(u - x, v - z)
    g.box(w * 0.5, 4.07, 0.051, w + 0.159, 0.172, 0.264, edge, 5)
    g.box(w * 0.5, 2.112, 0.013, w + 0.038, 0.236, 0.194, ashlar, 5)
    for (let i = 1; i < w - 1; i += 2.22) {
      panel(g, i, 1.177, 0.061, 1.251, 1.346, steel)
      b.level = 2
      for (let j = 0; j < 10; j++) panel(g, i, 0.667 + 0.118 * j, 0.089, 1.263, 0.042, shade)
      b.level = 0
    }
  }
  const stack = frame(b, 472.272, -201.871, 0.0371)
  for (const y of [22.966, 23.588, 23.797]) stack.box(0, y, 0, 2.581, 0.166, 2.28, edge, 5)
}
