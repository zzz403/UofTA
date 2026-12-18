import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { both, iron, railings, wall } from './east-stone.js'
import { pratt, pergolaPosts, prattHedges, prattLights } from './east-access.js'

const brass = 0x9b8254,
  bronze = 0x5b513d,
  reveal = 0x57554e,
  rim = 0xd0cbbc,
  shade = 0x908a7d
const marble = [0xd3d0c5, 0xc5c1b6, 0xcecabe, 0xdad5ce, 0xc8c4b8, 0xbdb9af]
const metal = 0x49443d
const transparent = 0x344751

// Separate slabs of paving-grade marble with very narrow recessed joints.
// Vary the albedo across a long run but keep the real structural grid.
function slabs(b, f, x, y, z, w, h, n, m = 1) {
  const a = w / n,
    k = h / m
  panel(f, x, y, z, w, h, 0x8f8d82, 5)
  b.level = 1
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const colour = marble[(i * 5 + j * 13 + i * j * 37 + m) % marble.length]
      panel(
        f,
        x + w * ((i + 0.5) / n - 0.5),
        y + h * ((j + 0.5) / m - 0.5),
        z + 0.007,
        a - 0.021,
        k - 0.018,
        colour,
        5,
      )
    }
  b.level = 0
}

function ribbon(b, f, x, y, z, w, h, n, brassBands = false) {
  const spacing = w / n
  panel(f, x, y, z, w, h, 0x292c2d)
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) * 0.5) * spacing
    const glass = [0x324149, 0x283b46, 0x3e5059, 0x354550][(i * 3 + n) % 4]
    panel(f, u, y, z + 0.012, spacing - 0.043, h - 0.079, glass, 1)
    if (!brassBands) continue
    if (i % 3 === 1) {
      f.box(u + spacing * 0.5, y, z + 0.093, 0.373, h + 0.124, 0.183, brass)
      b.level = 1
      for (let j = -2; j <= 2; j++) panel(f, u + spacing * 0.5 + j * 0.066, y, z + 0.192, 0.024, h, bronze)
      b.level = 0
    } else f.box(u + spacing * 0.5, y, z + 0.064, 0.06, h, 0.132, metal)
  }
  for (const s of both) {
    f.box(x + s * (w * 0.5 + 0.044), y, z + 0.056, 0.119, h + 0.071, 0.207, reveal)
    f.box(x, y + s * (h * 0.5 + 0.039), z + 0.072, w + 0.173, 0.088, 0.213, s < 0 ? shade : metal)
  }
}

function nfWall(b, x, z, u, v, count, side = false) {
  const f = wall(b, x, z, u, v)
  const w = Math.hypot(u - x, v - z),
    p = w * 0.5
  slabs(b, f, p, 1.992, 0.019, w, 2.322, Math.max(4, count), 1)
  f.box(p, 0.412, 0.039, w, 0.864, 0.13, shade, 5)
  for (let i = 0; i < 3; i++) {
    const y = 4.169 + 4.222 * i
    const span = side && i === 0 ? w * 0.52 : w - 0.768
    const cx = side && i === 0 ? p * 0.69 : p
    if (side && i === 0) slabs(b, f, p, y, 0.017, w, 2.18, count)
    ribbon(b, f, cx, y, 0.048, span, 2.187, i === 0 && side ? Math.ceil(count * 0.501) : count, !side)
    slabs(b, f, p, y + 2.135, 0.019, w, 2.099, count, 1)
  }
  f.box(p, 15.192, 0.044, w, 0.113, 0.177, bronze)
  slabs(b, f, p, 15.678, 0.025, w, 0.909, count)
  f.box(p, 16.12, 0.046, w + 0.131, 0.109, 0.269, rim, 5)
}

export function fryeHall(b, labels) {
  // The blank projecting stair bay is a distinctive feature of this
  // entrance. The two runs of gold window fins stop at its side walls.
  nfWall(b, 402.5, -435.5, 393.25, -435.6, 6)
  nfWall(b, 386.6, -435.45, 365.4, -435.65, 14)
  nfWall(b, 365.25, -413.4, 402.15, -413.05, 23, true)
  nfWall(b, 402.15, -413.05, 402.5, -435.5, 14, true)
  nfWall(b, 365.4, -435.65, 365.25, -420.95, 9, true)
  const f = frame(b, 389.95, -438.5, Math.PI - 0.01515)
  slabs(b, f, 0, 9.652, 0.036, 6.602, 12.83, 7, 3)
  f.box(0, 15.038, 0.081, 6.672, 0.082, 0.166, metal)
  f.box(0, 16.127, 0.043, 6.724, 0.115, 0.187, rim, 5)
  for (const side of both) {
    const g = f.local(side * 3.305, 0, 0, side * Math.PI * 0.5)
    slabs(b, g, 1.522 * side, 9.652, 0.038, 3.136, 12.83, 4, 3)
    f.box(2.868 * side, 1.591, 0.134, 0.942, 3.213, 0.373, brass)
    for (let j = -4; j <= 4; j++) f.box((2.863 + j * 0.095) * side, 1.632, 0.346, 0.034, 3.199, 0.048, bronze)
  }
  curtain(f, 0, 1.635, 0.039, 4.974, 3.237, 6, 1, { frame: metal, glass: 0x172427, bar: 0.067, depth: 0.179 })
  glassEntry(f, 0, 0.018, 0.228, 3.776, 4, { frame: metal, h: 2.636, mat: brass })
  f.box(0, 3.239, 0.146, 6.723, 0.127, 0.474, metal)
  f.box(0, 0.054, 0.337, 4.742, 0.049, 0.255, 0xdab342)
  labels.add(f, 0, 3.824, 0.061, 2.221, 0.273, 'Northrop Frye Hall', 'stone')
  const returnBay = wall(b, 361.6, -415.25, 365.3, -415.2)
  slabs(b, returnBay, 1.879, 9.702, 0.039, 3.737, 12.797, 4, 5)
  glassEntry(returnBay, 1.809, 0.012, 0.039, 2.324, 2, { frame: bronze, h: 2.34, hood: 0.983 })
}

function pergola(f) {
  // Running along the west side of the approach. Existing surveyed
  // benches remain under the cantilever. Keep the cross-path clear.
  const y = 2.871,
    W = 3.426
  for (const z of pergolaPosts) {
    f.box(0, y * 0.5, z, 0.141, y, 0.161, metal)
    f.box(0.832, y - 0.067, z, W, 0.172, 0.138, 0x746553)
    f.line([0, y - 0.691, z], [0.831, y - 0.078, z], 0.037, bronze, 0.033, 5)
    f.post(0, 0.162, z, 0.184, 0.394, stoneGrey, 0.181, 7, 5)
  }
  const L = pergolaPosts[0] - pergolaPosts.at(-1),
    m = (pergolaPosts[0] + pergolaPosts.at(-1)) * 0.5
  for (const s of both) f.box(0.842 + s * 1.626, y + 0.066, m, 0.112, 0.148, L + 0.322, metal)
  const n = Math.ceil(L / 0.213)
  for (let i = 0; i <= n; i++)
    f.box(0.828, y + 0.174, pergolaPosts.at(-1) + (i * L) / n, W, 0.052, 0.112, 0x796951, 10)
}
const stoneGrey = 0xbcb4a9

function libraryElevation(b, x, z, u, v, front = false, side = false) {
  const f = wall(b, x, z, u, v)
  const w = Math.hypot(u - x, v - z),
    p = w * 0.5
  const count = Math.round(w / 1.402)
  const inner = f.local(0, 0, -2.038)
  ribbon(b, inner, p, 12.204, 0.049, w - 4.301, 2.478, count)
  f.box(p, 13.568, 0.063, w + 0.352, 0.14, 0.242, reveal)
  slabs(b, f, p, 14.133, 0.04, w + 0.052, 0.991, count)
  f.box(p, 14.637, 0.069, w + 0.182, 0.114, 0.219, metal)
  f.box(p, 10.887, 0.071, w + 0.145, 0.139, 0.273, shade, 5)
  // Horizontal band of shadow on the undersides of the projecting slabs.
  f.box(p, 13.444, -1.012, w + 0.127, 0.154, 2.137, rim, 5)
  for (let j = 2; j < count; j += 3) f.box((j * w) / count, 13.351, -0.924, 0.287, 0.039, 0.287, 0xe7ddb8, 6)
  slabs(b, f, p, 6.815, 0.018, w, 8.137, count, 3)
  if (side) {
    ribbon(b, f, p, 4.985, 0.063, w * 0.748, 1.088, count - 5)
    ribbon(b, f, p, 8.938, 0.063, w * 0.748, 1.074, count - 5)
  }
  if (!front) {
    ribbon(b, inner, p, 1.557, 0.058, w - 4.346, 2.186, count - 2)
    inner.box(p, 0.237, 0.067, w - 4.221, 0.507, 0.152, shade, 5)
    f.box(p, 2.703, -1.002, w, 0.102, 2.182, stoneGrey, 5)
  }
}

export function prattLibrary(b, labels) {
  libraryElevation(b, 461.3, -413.7, 429, -413.6, true)
  libraryElevation(b, 429, -413.6, 429.1, -377, false, true)
  libraryElevation(b, 429.1, -377, 461.45, -377.1, false, true)
  libraryElevation(b, 461.45, -377.1, 461.3, -413.7)
  const { x, z, a, h } = pratt
  const f = frame(b, x, z, a)
  for (const [s, w] of [
    [-1, 10.288],
    [1, 15.191],
  ]) {
    const c = s * (3.388 + w * 0.5)
    f.box(c, 1.357, 1.023, w, 2.755, 2.244, rim, 5)
    slabs(b, f, c, 1.351, 2.166, w, 2.671, Math.round(w / 1.42))
    f.box(c, 0.117, 2.167, w, 0.248, 0.115, shade, 5)
    f.box(s * 3.202, 1.36, 1.011, 0.403, 2.713, 2.265, shade, 5)
    f.box(s * 3.183, 2.622, 2.074, 0.279, 0.292, 0.204, metal)
  }
  f.box(0, 2.677, 1.055, 6.55, 0.105, 2.281, reveal)
  panel(f, 0, h + 1.017, 0.038, 6.089, 2.068, 0x1d282c, 1)
  glassEntry(f, 0, h, 0.081, 5.794, 6, { frame: metal, mat: bronze, h: 1.993, glass: 0x25343b })
  f.box(0, 2.778, 2.173, 6.673, 0.166, 0.21, bronze)
  labels.add(f, 0, 3.104, 2.211, 3.327, 0.336, 'E. J. Pratt Library', 'stone')
  railings(f, pratt)
  glassEntry(frame(b, 459.294, -381.498, Math.PI * 0.5), 0, 0.052, 0.208, 1.954, 2, {
    frame: bronze,
    h: 2.427,
  })
  const g = frame(b, 0, 0)
  for (const [u, v, w] of prattHedges) {
    g.box(u, 0.149, v, w, 0.341, 1.526, shade, 5)
    g.box(u, 0.361, v, w + 0.095, 0.095, 1.612, rim, 5)
    g.box(u, 0.419, v, w - 0.218, 0.043, 1.266, 0x3b3426)
    const n = Math.ceil(w / 1.043)
    for (let i = 0; i < n; i++) {
      const h = 0.451 + 0.401 * (Math.cos(i * 3.921) + 1) * 0.5
      g.post(u + w * ((i + 0.5) / n - 0.5), 0.407, v, 0.623, h, i % 2 ? 0x374321 : 0x424f32, 0.328, 7)
    }
  }
  for (const v of prattLights) {
    g.post(444.179, 0.017, v, 0.114, 0.619, iron, 0.112)
    g.post(444.179, 0.617, v, 0.128, 0.151, 0xf4deb9, 0.129, 9, 6)
    g.post(444.179, 0.76, v, 0.139, 0.068, iron, 0.139)
  }
  pergola(frame(b, 441.557, 0))
}
