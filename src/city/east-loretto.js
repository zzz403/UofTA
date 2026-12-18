import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { wall, both, railings } from './east-stone.js'
import { loretto } from './east-access.js'

const pale = 0xd8cdba,
  dark = 0x37332d,
  capping = 0x4e4740
const paint = [0x273338, 0x374147, 0x314151, 0x374046]

function room(b, f, x, y, w, h, tall, j) {
  const r = w * 0.5,
    top = y + h * 0.5,
    bottom = y - h * 0.5
  panel(f, x, y, 0.085, w + 0.17, h + 0.145, dark)
  panel(f, x, y, 0.121, w, h, paint[Math.abs(j) % 4], 1)
  b.level = 1
  panel(f, x, y - h * 0.265, 0.151, w, 0.046, dark)
  panel(f, x, bottom - 0.072, 0.252, w + 0.174, 0.102, capping, 5)
  for (const s of both) {
    const u = x + s * r
    f.quad(
      [u, bottom, 0.113],
      [u, top, 0.113],
      [u + s * 0.087, top + 0.064, 0.267],
      [u + s * 0.087, bottom, 0.267],
      s > 0 ? 0x764c36 : 0xb47552,
      3,
    )
  }
  if (!tall) panel(f, x, y, 0.159, 0.058, h, dark)
  b.level = 0
}

function residentialBlock(b, f, length, front) {
  const lower = 34,
    upper = 21
  f.box(0, 1.033, 0.067, length + 0.028, 2.124, 0.169, 0xc8b99f, 5)
  f.box(0, 2.139, 0.136, length + 0.269, 0.137, 0.359, pale, 5)
  f.box(0, 20.478, 0.142, length + 0.227, 0.217, 0.338, capping)
  f.box(0, 20.661, 0.106, length + 0.271, 0.121, 0.418, dark)
  for (let i = 0; i < lower; i++) {
    const x = ((i - (lower - 1) * 0.5) * (length - 1.514)) / lower
    if (!front || Math.abs(x) > 3) {
      room(b, f, x, 3.921, 0.862, 2.412, true, i)
      panel(f, x, 1.116, 0.172, 0.965, 1.359, dark)
      panel(f, x, 1.14, 0.195, 0.779, 1.212, paint[i % 4], 1)
      b.level = 1
      panel(f, x, 1.12, 0.211, 0.061, 1.249, capping)
      b.level = 0
    }
    room(b, f, x, 7.878, 0.866, 2.343, true, i + 12)
  }
  for (let j = 0; j < upper; j++) {
    const x = ((j - (upper - 1) * 0.5) * (length - 1.144)) / upper
    for (let i = 0; i < 3; i++) room(b, f, x, 11.646 + i * 3.272, 1.489, 1.851, false, 7 * i + j)
  }
}

function portico(b, f, labels) {
  const h = loretto.h
  railings(f, loretto)
  for (const [x, w] of [
    [-2.241, 0.907],
    [2.244, 0.905],
  ])
    curtain(f, x, h + 1.66, 0.228, w, 3.184, 1, 1, { frame: dark })
  curtain(f, 0, h + 1.69, 0.176, 3.341, 3.303, 3, 1, { frame: dark })
  glassEntry(f, 0, h, 0.317, 3.181, 3, { frame: 0xa79975, mat: 0x9f957c, h: 2.492 })
  f.box(0, h + 2.911, 0.312, 3.396, 0.633, 0.202, dark)
  labels.add(f, 0, h + 2.909, 0.425, 3.308, 0.54, 'Loretto College', 'stone')
  // The white surround projects beyond the glass and frames the crest.
  f.box(0, h + 3.379, 0.586, 5.536, 0.207, 1.303, pale, 5)
  f.box(0, h + 3.548, 0.603, 5.727, 0.169, 1.436, 0x98876c, 5)
  for (const s of both) {
    f.box(s * 2.678, h + 1.632, 0.575, 0.237, 3.318, 1.346, pale, 5)
    f.box(s * 2.684, h + 1.637, 1.271, 0.147, 3.357, 0.07, 0xf5ecce, 5)
    f.box(s * 3.469, h + 1.732, 0.218, 0.293, 1.736, 0.286, dark)
    f.box(s * 3.469, h + 1.732, 0.383, 0.148, 1.563, 0.086, 0xf5d690, 6)
    for (const y of [h + 0.947, h + 2.492]) f.box(s * 3.469, y, 0.374, 0.247, 0.085, 0.141, capping)
    f.box(s * 2.473, h * 0.5, 0.944, 0.638, h, 1.944, pale, 5)
    const x = s * 2.326
    for (let i = 0; i < 10; i++) {
      const v = loretto.pad + (i + 0.5) * loretto.d,
        y = h - i * loretto.rise
      f.box(x, y * 0.5, v, 0.326, y + 0.155, 0.333, pale, 5)
    }
    for (const z of [0.652, 1.278]) f.box(s * 1.683, h + 3.253, z, 0.312, 0.049, 0.128, 0xffe8c2, 6)
  }
  f.box(0, 5.831, 0.201, 0.786, 0.853, 0.241, pale, 5)
  panel(f, 0, 5.844, 0.339, 0.578, 0.691, 0x384e64)
  panel(f, 0, 5.857, 0.355, 0.095, 0.494, 0xf2dfb4)
  panel(f, 0, 5.901, 0.356, 0.422, 0.085, 0xe4ddc8)
  f.box(-4.712, 3.973, 0.386, 0.893, 2.482, 0.119, 0x27304a)
  panel(f, -4.712, 4.637, 0.454, 0.337, 0.291, pale, 5)
  labels.add(f, -4.713, 3.979, 0.457, 0.789, 0.287, 'Loretto', 'stone')
}

export function lorettoCollege(b, labels) {
  const f = frame(b, loretto.x, loretto.z, loretto.a)
  residentialBlock(b, f, 64.689, true)
  portico(b, f, labels)
  // St Mary Street has a narrow drive at the foot of the stairs.
  f.box(0, 0.023, 7.178, 64.846, 0.084, 4.827, 0x9b968f, 5)
  f.box(0, 0.014, 3.883, 5.907, 0.089, 7.839, 0xadaba2, 5)
  for (const x of [-18.439, 16.969]) f.box(x, 0.019, 2.421, 27.922, 0.078, 4.892, 0xa19e9a, 5)
  const N = wall(b, 609.55, -486.5, 545.15, -487.45)
  residentialBlock(b, N.local(32.221, 0, 0.024), 64.381, false)
  for (const [x, z, X, Z] of [
    [545.15, -487.45, 544.7, -468.45],
    [609.45, -467.6, 609.55, -486.5],
  ]) {
    const end = wall(b, x, z, X, Z),
      w = Math.hypot(X - x, Z - z)
    end.box(w * 0.5, 20.514, 0.161, w + 0.211, 0.298, 0.327, capping)
    end.box(w * 0.5, 1.062, 0.094, w, 2.173, 0.226, pale, 5)
    end.box(w * 0.5, 2.174, 0.126, w + 0.169, 0.118, 0.395, pale, 5)
    for (const a of [1.113, w - 1.113]) end.box(a, 11.277, 0.174, 0.177, 18.34, 0.269, 0x936b55, 3)
  }
  const top = wall(b, 549.1, -474.4, 605.4, -473.65)
  for (let j = 0; j < 23; j++) panel(top, 1.808 + 2.382 * j, 21.981, 0.062, 1.124, 1.365, paint[j % 4], 1)
  const T = wall(b, 612.3, -473.25, 612.35, -478.65)
  for (let j = 0; j < 6; j++) room(b, T, 2.696, 6.822 + j * 3.126, 1.853, 2.293, false, j)
  const front = wall(b, 587.95, -496.5, 578.4, -496.65)
  curtain(front, 4.718, 6.768, 0.127, 8.966, 12.911, 6, 4, { frame: dark, glass: 0x3a5058, slab: 0.356 })
  glassEntry(front, 4.755, 0.068, 0.342, 2.416, 2, { frame: dark })
}
