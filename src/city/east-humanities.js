import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { wall } from './east-stone.js'
import { humanities, humanitiesColumns } from './east-access.js'

const cornice = 0xd2c1a6,
  sand = 0xc2ab8c,
  soot = 0x645748
const bronze = 0x3f3932,
  iron = 0x2c3133,
  pane = 0x31414a

// Individual recessed sashes for the former Medical Arts Building.
// In the distance only the aperture and the projecting string courses
// remain visible, with the stone reveal and the meeting rail nearby.
function sash(b, f, x, y, w, h, vent = false) {
  const X = x - w * 0.5,
    U = x + w * 0.5,
    Y = y - h * 0.5,
    V = y + h * 0.5
  panel(f, x, y, 0.092, w + 0.125, h + 0.122, 0x4e4337)
  panel(f, x, y, 0.136, w, h, pane, 1)
  b.level = 1
  for (const s of [-1, 1]) {
    const a = x + s * w * 0.5
    f.quad(
      [a, Y, 0.139],
      [a, V, 0.139],
      [a + 0.071 * s, V + 0.043, 0.239],
      [a + 0.071 * s, Y, 0.239],
      s < 0 ? cornice : soot,
      5,
    )
  }
  f.quad(
    [X, Y, 0.134],
    [U, Y, 0.134],
    [U + 0.139, Y - 0.069, 0.312],
    [X - 0.139, Y - 0.069, 0.312],
    cornice,
    5,
  )
  panel(f, x, Y - 0.114, 0.302, w + 0.281, 0.114, sand, 5)
  panel(f, x, y + 0.284, 0.154, w, 0.05, bronze)
  if (vent) {
    panel(f, x, Y - 0.287, 0.154, w * 0.829, 0.314, soot)
    b.level = 2
    for (let i = -3; i <= 3; i++) panel(f, x + i * w * 0.114, Y - 0.287, 0.189, 0.042, 0.297, cornice)
  }
  b.level = 0
}
function trim(f, len, y, width, height = 0.154) {
  f.box(len * 0.5, y, width * 0.346, len + width, height, width, cornice, 5)
  f.box(len * 0.5, y - height * 0.616, width * 0.244, len + width * 0.779, 0.056, width * 0.859, soot)
}

function street(b, f, len, bays, centre = false, east = false) {
  const pitch = (len - 1.727) / bays
  const start = 0.863 + pitch * 0.5
  f.box(len * 0.5, 0.427, 0.052, len + 0.036, 0.857, 0.149, 0xa5957f, 5)
  for (const [y, w] of [
    [4.295, 0.249],
    [7.463, 0.349],
    [7.992, 0.191],
    [21.269, 0.169],
    [24.841, 0.364],
    [25.188, 0.514],
  ])
    trim(f, len, y, w)
  for (let j = 0; j < bays; j++) {
    const x = start + j * pitch
    if (!centre || !east || j === 0 || j === bays - 1) sash(b, f, x, 2.429, 1.524, 2.391)
    if (!centre || !east || j <= 1 || j >= bays - 2) sash(b, f, x, 5.913, 1.225, 1.844)
    for (let i = 0; i < 5; i++) {
      const y = 9.666 + i * 3.309
      sash(b, f, x, y, 1.205, 1.913, i === 0 || i === 2)
      if (i === 4) {
        f.box(x, y + 1.126, 0.207, 1.677, 0.174, 0.296, cornice, 5)
        f.box(x, y + 1.27, 0.174, 0.283, 0.483, 0.231, sand, 2)
      }
    }
    if (centre && j) {
      const X = x - pitch * 0.5
      f.box(X, 16.422, 0.123, 0.372, 16.829, 0.223, 0xd1b694, 5)
      f.box(X, 24.604, 0.155, 0.554, 0.317, 0.358, cornice, 5)
    }
  }
}
function upper(b, f, len, count, attic = false) {
  const pitch = (len - 1.131) / count
  for (let j = 0; j < count; j++) {
    const x = 0.566 + (j + 0.5) * pitch
    for (const y of [26.991, 30.524]) sash(b, f, x, y, 1.241, 2.139)
    if (j) {
      const a = x - pitch * 0.5
      f.box(a, 28.803, 0.159, 0.511, 6.971, 0.297, cornice, 5)
      f.box(a, 32.104, 0.212, 0.702, 0.316, 0.385, sand, 5)
    }
    if (!attic) continue
    sash(b, f, x, 34.628, 1.159, 1.415)
    f.box(x, 35.498, 0.118, 1.618, 0.181, 0.337, cornice, 5)
    for (const s of [-1, 1]) f.box(x + s * 0.752, 34.699, 0.113, 0.221, 1.806, 0.237, sand, 5)
  }
  trim(f, len, 32.653, 0.459, 0.262)
  trim(f, len, 33.175, 0.622, 0.241)
  if (attic) trim(f, len, 36.694, 0.611, 0.277)
}

function humanitiesPortico(b, f, labels) {
  f.box(0, 0.014, 3.784, 6.686, 0.114, 7.889, 0xc3b8a5, 5)
  // Four fluted columns in two pairs support the inscribed entablature.
  for (const x of humanitiesColumns) {
    f.box(x, 0.193, 1.472, 0.776, 0.287, 0.746, 0xb5ac9b, 5)
    f.post(x, 0.318, 1.472, 0.411, 0.142, cornice, 0.364, 10, 5)
    f.post(x, 0.445, 1.472, 0.331, 3.724, 0xe0d4bc, 0.264, 12, 5)
    for (let i = 0; i < 12; i++) {
      const u = Math.cos((i * Math.PI) / 6),
        v = Math.sin((i * Math.PI) / 6)
      f.line(
        [x + 0.304 * u, 0.506, 1.472 + 0.304 * v],
        [x + 0.242 * u, 4.127, 1.472 + 0.242 * v],
        0.036,
        0xd2c6ae,
        0.031,
        4,
        5,
      )
    }
    f.post(x, 4.139, 1.472, 0.292, 0.237, cornice, 0.404, 10, 5)
    f.box(x, 4.427, 1.472, 0.773, 0.137, 0.749, cornice, 5)
  }
  f.box(0, 4.837, 1.069, 6.536, 0.757, 2.129, 0xeadfc9, 5)
  f.box(0, 5.261, 1.064, 6.771, 0.197, 2.344, cornice, 5)
  f.box(0, 5.441, 1.093, 7.076, 0.191, 2.541, 0xb5ac9b, 5)
  for (const s of [-1, 1]) {
    f.box(s * 2.434, 4.257, 0.713, 1.783, 0.179, 1.487, cornice, 5)
    f.box(s * 2.491, 4.153, 0.877, 0.428, 0.057, 0.134, 0xffefd3, 6)
  }
  labels.add(f, 0, 4.855, 2.151, 5.543, 0.639, 'Jackman Humanities Building', 'stone')
  curtain(f, 0, 1.983, 0.149, 3.296, 3.809, 3, 1, { frame: iron, bar: 0.109 })
  glassEntry(f, 0, 0.072, 0.297, 2.308, 2, { frame: iron, mat: bronze, h: 2.428 })
  labels.add(f, 0, 4.133, 0.217, 0.813, 0.352, '170', 'stone')
  for (const s of [-1, 1]) {
    const x = s * 5.908
    f.box(x, 0.184, 0.935, 4.949, 0.375, 1.593, sand, 5)
    f.box(x, 0.691, 0.894, 4.745, 0.715, 1.262, 0x36502d)
    for (let i = -3; i <= 3; i++)
      f.post(x + i * 0.628, 0.888, 0.993, 0.486, 0.251 + 0.135 * Math.cos(i * 5.67), 0x455e28, 0.346, 6)
    for (const y of [0.486, 1.088, 1.244]) f.box(x, y, 1.685, 4.949, 0.037, 0.039, iron)
    for (let i = -14; i <= 14; i++) f.box(x + i * 0.173, 0.812, 1.678, 0.024, 0.953, 0.028, iron)
  }
}

export function jackmanHumanities(b, labels) {
  const centre = frame(b, humanities.x, humanities.z, humanities.a)
  const sides = [
    [-231.55, -734.85, -219.15, -734.7, 4],
    [-204.35, -734.55, -190.45, -734.4, 5],
    [-190.45, -734.4, -190.5, -746.5, 4],
    [-189.9, -763.15, -189.95, -775.7, 4],
  ]
  for (const [x, z, X, Z, count] of sides) street(b, wall(b, x, z, X, Z), Math.hypot(X - x, Z - z), count)
  street(b, centre.local(-8.283, 0, 0), 16.592, 6, true, true)
  humanitiesPortico(b, centre, labels)
  const shops = wall(b, -219.15, -734.7, -204.35, -734.55)
  curtain(shops, 7.428, 2.234, 0.138, 14.041, 4.187, 9, 1, { frame: bronze })
  glassEntry(shops, 7.429, 0.063, 0.239, 2.335, 2, { frame: bronze })
  shops.box(7.422, 4.144, 0.632, 14.561, 0.237, 1.396, 0x50433b)
  shops.box(7.421, 0.015, 2.789, 15.631, 0.093, 5.771, 0xb1ab9c, 5)
  trim(shops, 14.824, 5.187, 0.422, 0.177)
  const inner = wall(b, -219.15, -737.4, -204.35, -737.3)
  street(b, inner, 14.811, 6, true)
  for (const [x, z, X, Z, count, attic] of [
    [-228.95, -737.5, -219.15, -737.4, 3],
    [-219.15, -737.4, -203.25, -737.3, 6, true],
    [-203.25, -737.3, -193.4, -737.05, 3],
    [-193.4, -737.05, -193.2, -747.1, 3],
    [-193.2, -747.1, -193.1, -762.9, 6, true],
    [-193.1, -762.9, -192.9, -772.8, 3],
  ])
    upper(b, wall(b, x, z, X, Z), Math.hypot(X - x, Z - z), count, attic)
  for (const [x, z, X, Z, n] of [
    [-231, -753.75, -231.55, -734.85, 6],
    [-189.95, -775.7, -208.5, -775.8, 6],
    [-208.55, -768.2, -208.6, -752.8, 5],
    [-208.6, -752.8, -224.15, -753.45, 5],
  ]) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < 7; i++)
        panel(f, (len * (j + 0.5)) / n, 2.626 + i * 3.361, 0.106, 1.226, 1.963, pane, 1)
    trim(f, len, 25.11, 0.282)
  }
  for (const [x, z, X, Z] of [
    [-206.6, -748.3, -197.7, -748.1],
    [-197.7, -748.1, -197.55, -757.7],
  ]) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z)
    for (let i = 0; i < 3; i++) sash(b, f, ((i + 0.5) * len) / 3, 40.107, 0.922, 1.31)
    trim(f, len, 41.361, 0.251)
    trim(f, len, 42.434, 0.474, 0.266)
  }
}
