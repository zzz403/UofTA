import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { both, wall, strip } from './east-stone.js'
import { woodSash } from './east-annesley.js'
import { coach } from './east-access.js'
import { hips } from './east-theology.js'

const brick = 0x904c3d,
  pale = 0xe1e1d7,
  slate = 0x323945,
  iron = 0x212223
const glass = 0x29363a
function stableLight(b, f, x, y, width = 0.568) {
  const r = width * 0.5
  panel(f, x, y, 0.06, width + 0.123, 0.817, iron)
  panel(f, x, y, 0.091, width - 0.055, 0.637, glass, 1)
  for (let i = 0; i < 6; i++) {
    const A = (i * Math.PI) / 6,
      B = ((i + 1) * Math.PI) / 6
    const p = (a, R, v) => [x + R * Math.cos(a), y + 0.4 + R * 0.37 * Math.sin(a), v]
    f.quad(
      p(A, r, 0.152),
      p(A, r + 0.178, 0.155),
      p(B, r + 0.178, 0.155),
      p(B, r, 0.152),
      i % 2 ? 0x995946 : 0x853b2d,
      3,
    )
  }
  b.level = 1
  for (const s of both) panel(f, x + s * r, y, 0.132, 0.062, 0.824, iron)
  panel(f, x, y + 0.247, 0.118, width, 0.032, iron)
  panel(f, x, y + 0.171, 0.11, width - 0.074, 0.092, 0x4b4d44)
  b.level = 2
  for (let i = -1; i <= 1; i++) panel(f, x + i * r * 0.566, y + 0.286, 0.122, 0.018, 0.132, iron)
  b.level = 0
}
function dormer(b, f, u, y, d, w, wide) {
  const g = f.local(u, y, d)
  const r = w * 0.5
  g.box(0, 0.627, -0.992, w, 1.273, 1.997, pale, 5)
  const windows = wide ? [-1.768, 0.536, 1.651] : [0]
  for (const x of windows) {
    panel(g, x, 0.638, 0.027, 0.892, 1.291, iron)
    woodSash(b, g, x, 0.627, 0.055, 0.607, 1.091, 1, false)
    for (const s of both) panel(g, x + 0.11 * s, 0.902, 0.176, 0.022, 0.354, iron)
    panel(g, x, 0.316, 0.187, 0.608, 0.046, iron)
    g.box(x, 1.277, 0.121, 0.856, 0.104, 0.177, iron)
  }
  if (wide) {
    for (const s of both) {
      g.quad(
        [s * r, 1.198, 0.018],
        [s * (r - 0.51), 1.988, 0.018],
        [0, 2.04, 0.018],
        [0, 1.183, 0.018],
        pale,
        5,
      )
      g.quad(
        [s * (r + 0.343), 1.134, 0.166],
        [s * (r - 0.546), 2.074, 0.166],
        [s * (r - 0.546), 2.074, -1.647],
        [s * (r + 0.343), 1.134, -1.647],
        slate,
        4,
      )
      strip(g, s * (r + 0.343), 1.134, s * (r - 0.546), 2.074, 0.166, 0.128, iron)
    }
    g.box(0, 2.021, -0.814, w - 1.019, 0.171, 2.053, slate, 4)
    panel(g, 0, 1.832, 0.026, w - 0.978, 0.367, pale, 5)
  } else {
    g.tri([-r, 1.322, 0.031], [r, 1.322, 0.031], [0.02, 2.251, 0.031], pale, 5)
    for (const s of both) {
      g.quad(
        [s * (r + 0.32), 1.069, 0.161],
        [0, 2.433, 0.161],
        [0, 2.433, -1.758],
        [s * (r + 0.32), 1.069, -1.758],
        slate,
        4,
      )
      strip(g, s * (r + 0.32), 1.069, 0, 2.433, 0.163, 0.148, iron)
    }
  }
  b.level = 1
  for (let i = 1; i < 15; i++) {
    const h = i * 0.119
    const width = Math.max(0.05, w - (wide ? 1.889 : 2.109) * Math.max(0, h - 1.21))
    panel(g, 0, h, 0.042, width, 0.019, 0xa1a09b)
  }
  b.level = 0
}

export function coachHouse(b, labels) {
  // The small coach house does not occur in survey 1704. The plan
  // and both collision and street mesh use the same eight by 12.4 m
  // rectangle, aligned with the service lane behind Alumni Hall.
  const { x, z, w, d } = coach,
    g = frame(b, x, z)
  const h = 4.611
  g.box(0, h * 0.5, 0, w, h, d, brick, 3)
  g.box(0, 0.133, 0, w + 0.035, 0.269, d + 0.044, 0x746759, 5)
  hips(g, -4.189, 4.189, -6.371, 6.371, 4.714, 8.171, 4.189, 0.076, slate)
  for (const side of both) {
    const f = side < 0 ? wall(b, x - 4, z - 6.2, x - 4, z + 6.2) : wall(b, x + 4, z + 6.2, x + 4, z - 6.2)
    f.box(6.2, 4.582, 0.171, 12.814, 0.212, 0.224, iron)
    f.box(6.2, 4.424, 0.12, 12.612, 0.088, 0.178, iron)
    for (const X of [1.748, 5.893, 9.545]) {
      const count = side < 0 && X > 9 ? 2 : 3
      for (let i = 0; i < count; i++) stableLight(b, f, X + 0.983 * (i - (count - 1) * 0.5), 2.691)
      f.box(X, 2.237, 0.13, count * 0.956 + 0.139, 0.099, 0.294, 0xb7a582, 5)
    }
    for (const a of [3.566, 7.946]) panel(f, a, 3.278, 0.049, 0.715, 0.32, 0xc4b293, 5)
    f.post(4.023, -0.03, 0.133, 0.056, 4.529, iron, 0.058, 6)
    for (const y of [0.778, 2.938]) f.box(4.028, y, 0.103, 0.171, 0.069, 0.171, 0x453f35)
    dormer(b, f, side < 0 ? 3.656 : 8.744, 4.979, -0.261, 5.092, true)
    dormer(b, f, side < 0 ? 9.491 : 2.391, 4.992, -0.395, 1.731, false)
    if (side < 0) {
      f.box(11.337, 1.311, 0.05, 0.862, 2.549, 0.103, iron, 10)
      panel(f, 11.337, 1.849, 0.126, 0.632, 0.83, glass, 1)
      panel(f, 11.337, 0.611, 0.117, 0.714, 0.866, 0x2e2a27, 10)
      f.box(11.337, 1.111, 0.136, 0.733, 0.041, 0.239, 0xd5d5cb)
      f.box(11.337, 2.771, 0.089, 0.98, 0.166, 0.201, 0x6e3629, 3)
      labels.add(f, 11.337, 1.718, 0.136, 0.442, 0.287, '39A', 'stone')
      f.box(2.277, 4.116, 0.082, 1.317, 0.309, 0.091, pale)
      b.level = 1
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 5; i++)
          panel(f, 1.776 + i * 0.254, 4.013 + 0.101 * j, 0.137, 0.228, 0.081, 0x373738)
      }
      b.level = 0
      labels.add(f, 5.987, 1.842, 0.178, 1.307, 0.33, 'Coach House', 'stone')
      const sign = f.local(0.118, 0, 0.477, -Math.PI * 0.5)
      sign.box(0, 3.027, 0, 0.927, 1.919, 0.041, 0x203951)
      for (const y of [2.037, 4.022]) sign.box(0, y, 0, 1.068, 0.057, 0.092, iron)
      labels.add(sign, 0, 3.65, 0.027, 0.787, 0.263, 'CCT', 'campus')
    } else {
      stableLight(b, f, 11.661, 2.693)
    }
  }
  for (const s of both) {
    const f = g.local(0, 0, 6.2 * s, s > 0 ? 0 : Math.PI)
    f.tri([-4, 4.512, 0], [4, 4.512, 0], [0, 8.13, 0], brick, 3)
    for (const t of both) {
      strip(f, t * 4.192, 4.739, 0, 8.214, 0.205, 0.181, iron)
      woodSash(b, f, t * 1.151, 5.852, 0.07, 0.847, 1.101, 1, false)
      if (s === 1) stableLight(b, f, t * 2.448, 2.412)
    }
  }
}
