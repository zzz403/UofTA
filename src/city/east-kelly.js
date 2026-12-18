import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { both, strip, wall } from './east-stone.js'
import { kelly, kellyColumns } from './east-access.js'

const precast = 0xc4b9a6,
  pale = 0xd8cebc,
  sand = 0xaba08d,
  left = 0x978f80
const bronze = 0x54453a,
  glass = 0x26313b,
  trim = 0x69665e,
  seam = 0x766f65

// The top of each concrete hood projects farther than its feet.
// Splayed cheek walls, a recessed pane and a dark return under the
// head give this modular facade its characteristic shadow in raking sun.
function hood(b, f, x, y, dx, h, simplify) {
  const a = dx * 0.263,
    t = 0.159 * dx,
    inside = dx * 0.208,
    low = y + h * 0.263,
    top = y + h * 0.824
  const lower = 0.267,
    upper = 0.849,
    spring = y + h * 0.168
  panel(f, x, (low + top) * 0.5, 0.105, inside * 2, top - low, glass, 1)
  if (simplify) {
    // The narrow service court is screened by adjacent buildings.
    // Preserve the negative space and head shape with fewer side faces.
    b.level = 1
    for (const s of both)
      f.quad(
        [x + s * a, spring, 0.131],
        [x + s * (a + t), spring, 0.131],
        [x + s * (a + t), top, 0.517],
        [x + s * a, top, 0.517],
        s < 0 ? sand : pale,
        5,
      )
    f.quad(
      [x - a - t, top, 0.508],
      [x + a + t, top, 0.508],
      [x + a + t, top + 0.232, 0.508],
      [x - a - t, top + 0.232, 0.508],
      pale,
      5,
    )
    f.quad([x - a, top, 0.101], [x + a, top, 0.101], [x + a, top, 0.516], [x - a, top, 0.516], left, 5)
    b.level = 0
    return
  }
  b.level = 1
  for (const s of both) {
    const x0 = x + s * a,
      x1 = x + s * (a + t),
      x2 = x + s * inside
    f.quad(
      [x0, spring, lower],
      [x1, spring, lower],
      [x1, top, upper],
      [x0, top, upper],
      s < 0 ? precast : pale,
      5,
    )
    f.quad([x1, spring, 0.042], [x1, top, 0.042], [x1, top, upper], [x1, spring, lower], sand, 5)
    f.quad([x2, low, 0.095], [x0, low, lower + 0.076], [x0, top, upper], [x2, top, 0.095], left, 5)
    b.level = 2
    f.quad([x2, low, 0.095], [x0, low, lower + 0.076], [x0, spring, lower], [x0, spring, 0.095], sand, 5)
    f.quad([x0, spring, 0.082], [x1, spring, 0.082], [x1, spring, lower], [x0, spring, lower], left, 5)
    b.level = 1
  }
  const r = a + t
  f.quad(
    [x - r, top, upper],
    [x + r, top, upper],
    [x + r, top + 0.23, upper],
    [x - r, top + 0.23, upper],
    pale,
    5,
  )
  f.quad([x - a, top, 0.088], [x + a, top, 0.088], [x + a, top, upper], [x - a, top, upper], left, 5)
  f.quad(
    [x - r, top + 0.23, 0.067],
    [x + r, top + 0.23, 0.067],
    [x + r, top + 0.23, upper],
    [x - r, top + 0.23, upper],
    precast,
    5,
  )
  b.level = 1
  f.quad(
    [x - a, low, 0.102],
    [x + a, low, 0.102],
    [x + a, low, lower + 0.085],
    [x - a, low, lower + 0.085],
    pale,
    5,
  )
  for (const x0 of [x - r, x + r])
    f.quad([x0, top, 0.041], [x0, top + 0.23, 0.041], [x0, top + 0.23, upper], [x0, top, upper], sand, 5)
  b.level = 0
}

function windows(b, f, w, n, y, h, rows, simplify = false) {
  const p = w * 0.5,
    dx = w / n
  panel(f, p, (y + h) * 0.5, 0.033, w + 0.043, h - y, precast, 5)
  f.box(p, y + 0.109, 0.022, w + 0.052, 0.273, 0.293, sand, 5)
  f.box(p, h + 0.021, 0.011, w + 0.116, 0.169, 0.341, 0x688478, 8)
  const dy = (h - y - 0.731) / rows
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * dx
    b.level = 1
    panel(f, x - dx * 0.5, (y + h) * 0.5, 0.057, 0.023, h - y - 0.037, seam)
    b.level = 0
    for (let j = 0; j < rows; j++) {
      const a = y + j * dy
      hood(b, f, x, a, dx, dy, simplify)
    }
  }
}

function ribs(b, f, w, y, h, n) {
  panel(f, w * 0.5, y + h * 0.5, 0.042, w, h, precast, 5)
  for (let i = 1; i < n; i++) {
    const x = (i * w) / n
    panel(f, x, y + h * 0.5, 0.061, 0.051, h, 0x796e5f)
    b.level = 1
    f.quad(
      [x + 0.018, y, 0.047],
      [x + 0.059, y, 0.104],
      [x + 0.059, y + h, 0.104],
      [x + 0.018, y + h, 0.047],
      left,
      5,
    )
    panel(f, x + 0.061, y + h * 0.5, 0.114, 0.044, h, pale, 5)
    b.level = 0
  }
  f.box(w * 0.5, y + h - 0.017, 0.022, w + 0.116, 0.142, 0.346, 0x729082, 8)
}

// A small, hand-lettered navy banner at the west corner.
function banner(b, f) {
  const navy = 0x143467,
    gold = 0xedd273
  f.box(0, 7.291, 0.079, 1.104, 4.557, 0.131, navy)
  const glyphs = [
    [
      [0, 0, 0, 1],
      [1, 1, 0, 0.432],
      [0.383, 0.649, 1, 0],
    ],
    [
      [0, 0, 0, 1],
      [0, 1, 1, 1],
      [0, 0.5, 0.869, 0.5],
      [0, 0, 1, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 1, 0.5, 0.513],
      [1, 1, 0.5, 0.513],
      [0.5, 0.513, 0.5, 0],
    ],
  ]
  b.level = 1
  for (let i = 0; i < glyphs.length; i++) {
    const y = 8.611 - i * 0.822
    for (const [x, a, u, c] of glyphs[i])
      strip(f, x * 0.434 - 0.217, y + a * 0.638, u * 0.434 - 0.217, y + c * 0.638, 0.166, 0.11, gold)
  }
  panel(f, 0, 5.089, 0.164, 0.84, 0.068, gold)
  b.level = 0
  for (const y of [5.049, 9.525]) {
    f.box(0, y, 0.084, 1.232, 0.092, 0.103, 0x948773, 5)
    f.box(0, y, -0.446, 0.094, 0.073, 1.032, trim)
  }
}

// A low, two-sided bronze group in front of the library. Simplified
// silhouettes stand in for the relief figures on the real sculpture.
function relief(b, f) {
  const tones = [0x4e4033, 0x40372e, 0x4a4036, 0x524334, 0x594635]
  f.box(0, 0.138, 0, 4.562, 0.281, 0.966, left, 5)
  f.box(0, 0.251, 0, 4.377, 0.118, 0.889, 0x302d24)
  f.box(0, 0.851, 0, 4.006, 1.154, 0.431, 0x403429)
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.314,
      y = 1.537 + 0.129 * Math.sin(i * 2.748) + 0.172 * Math.cos(i * 0.665)
    for (const s of both) {
      const c = tones[(3 * i + s + 9) % 5],
        z = s * (0.246 + 0.047 * Math.sin(i * 1.983))
      const a = f.local(x, 0.286, z, i * 0.92 + s * 0.431)
      const lean = 0.057 * Math.cos(i * 4.173)
      a.line([0, 0.013, 0], [lean, y - 0.562, 0], 0.198, c, 0.158, 6)
      a.line([lean, y - 0.584, 0], [lean, y - 0.311, 0.051], 0.189, c, 0.127, 6)
      a.line([lean, y - 0.321, 0.061], [lean * 0.27, y - 0.171, 0.088], 0.092, c, 0.117, 6)
      a.line([lean * 0.27, y - 0.184, 0.088], [lean * 0.183, y - 0.093, 0.094], 0.119, c, 0.057, 6)
      const d = i % 2 === 0 ? 1 : -1
      a.line([lean + d * 0.082, y - 0.398, 0.063], [d * 0.188, y - 0.776, 0.163], 0.085, c, 0.06, 5)
      a.line([d * 0.188, y - 0.776, 0.163], [d * 0.087, y - 0.85, 0.211], 0.063, c, 0.051, 5)
    }
  }
}

function readingRoom(b, f, w, y, h) {
  const n = Math.round(w / 1.47)
  for (const k of [y + 0.317, h - 0.053]) f.box(w * 0.5, k, 0.116, w + 0.116, 0.224, 0.297, precast, 5)
  curtain(f, w * 0.5, (h + y) * 0.5, 0.07, w - 0.611, h - y - 0.733, n, 2, {
    frame: trim,
    glass: 0x37404a,
    bar: 0.11,
    depth: 0.149,
    slab: 0.312,
    low: true,
  })
}

export function kellyLibrary(b, labels) {
  const front = frame(b, kelly.x, kelly.z, kelly.a)
  windows(b, front, 49.757, 36, 4.041, 15.501, 3)
  // The lower level is recessed. Clear space between the row of supports
  // and the bronze-framed doors lets pedestrians pass under the overhang.
  front.box(24.868, 3.929, -2.331, 49.805, 0.266, 4.826, sand, 5)
  front.box(24.867, 0.027, -0.088, 49.748, 0.061, 9.591, 0xbcbab1, 11)
  for (const x of kellyColumns) {
    front.box(x, 1.957, -0.431, 0.806, 3.943, 0.789, precast, 5)
    front.box(x, 0.131, -0.432, 0.853, 0.278, 0.837, left, 5)
    front.box(x, 3.767, -0.431, 0.897, 0.168, 0.887, precast, 5)
  }
  for (let i = 0; i < 13; i++) front.box(1.132 + 3.928 * i, 3.769, -2.417, 0.764, 0.053, 0.199, 0xf0dbb1, 6)
  const back = front.local(0, 0, -4.811)
  curtain(back, 24.874, 1.919, 0.087, 49.691, 3.758, 36, 1, {
    frame: bronze,
    glass: 0x232926,
    bar: 0.139,
    depth: 0.188,
  })
  back.box(24.864, 2.916, 0.265, 49.816, 0.216, 0.207, bronze)
  back.box(24.896, 0.191, 0.212, 49.794, 0.317, 0.181, trim, 5)
  glassEntry(back, 28.942, 0.063, 0.344, 5.956, 6, {
    frame: bronze,
    glass: 0x252524,
    mat: 0xb7a274,
    h: 2.396,
  })
  labels.add(back, 28.938, 3.388, 0.343, 5.335, 0.627, 'John M. Kelly Library')
  // Ribbed wall by the east end of the forecourt.
  front.box(8.215, 1.667, -1.109, 16.438, 3.351, 1.087, precast, 5)
  ribs(b, front.local(0, 0, -0.555), 16.439, 0.083, 3.226, 13)
  relief(b, front.local(23.174, 0, 3.046))
  banner(b, front.local(48.804, 0, 0.871))
  const west = wall(b, 510.591, -221.351, 510.816, -207.751)
  const east = wall(b, 560.441, -208.12, 560.359, -222.1)
  windows(b, west, 13.611, 10, 4.048, 15.478, 3)
  windows(b, east, 13.987, 10, 4.02, 15.489, 3)
  curtain(west, 6.991, 2.019, 0.103, 13.049, 3.853, 9, 1, { frame: bronze, glass })
  curtain(east, 7.036, 2.014, 0.091, 13.325, 3.858, 9, 1, { frame: bronze, glass })
  const tower = wall(b, 560.427, -208.118, 510.8, -207.743)
  ribs(b, tower, 49.635, 15.42, 6.174, 48)
  const westTower = wall(b, 510.788, -207.751, 511.139, -186.291)
  const eastTower = wall(b, 560.626, -186.656, 560.465, -208.106)
  for (const side of [westTower, eastTower]) {
    ribs(b, side, 21.458, 0.047, 21.512, 31)
    for (const x of [6.231, 15.236])
      curtain(side, x, 11.815, 0.119, 2.306, 15.311, 2, 4, { frame: trim, glass, slab: 0.341 })
  }
  const south = wall(b, 511.331, -172.196, 560.701, -173.005)
  windows(b, south, 49.366, 36, 0.204, 9.09, 2, true)
  const rear = wall(b, 511.139, -186.285, 560.604, -186.651)
  for (const x of [0, 28.159]) windows(b, rear.local(x, 0, 0.079), 21.338, 15, 9.099, 21.56, 3, true)
  ribs(b, rear.local(21.371, 0, -0.07), 6.711, 9.052, 7.242, 9)
  for (const side of [
    wall(b, 511.145, -186.307, 511.356, -172.19),
    wall(b, 560.71, -173.008, 560.607, -186.662),
  ]) {
    readingRoom(b, side, 13.677, 0.081, 9.091)
  }
}
