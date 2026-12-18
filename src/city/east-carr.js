import { frame, TAU } from './geometry.js'
import { glassEntry, panel } from './curtain.js'
import { both, bronze, cap, copper, coping, cross, iron, light, stone, wall } from './east-stone.js'
import { carr } from './east-access.js'

// The survey captures both irregular polygons of the stair tower but
// ends at the flat parapet below the louvred lantern. The opening faces
// east, towards the walk perpendicular to St Joseph Street.
const lower = [
  [464.45, -253.8],
  [464.45, -251.2],
  [464.7, -249.3],
  [466.5, -247.65],
  [470.5, -247.75],
  [472.6, -250.15],
  [472.55, -253.15],
  [470.2, -255.55],
  [466.05, -255.3],
  [465.85, -255.1],
]
const upper = [
  [466.15, -252.45],
  [466.25, -250.6],
  [467.3, -249.35],
  [469.1, -249.45],
  [470.35, -250.85],
  [470.2, -252.5],
  [468.15, -254],
]
function faces(b, points, height, visit) {
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i],
      [u, v] = points[(i + 1) % points.length]
    const f = wall(b, x, z, u, v)
    const w = Math.hypot(u - x, v - z)
    coping(f, w, height)
    visit(f, i, w)
  }
}
function tower(b) {
  faces(b, lower, 16.191, (f, i, w) => {
    if (i === 7 || i === 8 || i === 9) return
    f.box(w * 0.5, 0.288, 0.038, w + 0.014, 0.582, 0.111, 0xb8ac9b, 5)
    // On the two broad faces the narrow stair lights alternate with
    // blank stone facets. The flights behind them are half a floor apart.
    if (i !== 0 && i !== 3 && i !== 5) return
    for (let j = 0; j < 4; j++) {
      if ((i === 5 && j === 0) || (i === 0 && j < 3)) continue
      light(b, f, w * 0.5, 2.114 + j * 3.584, 0.002, 0.548, 1.688, 0.395, {
        t: 0.096,
        d: 0.192,
        split: 1,
        vent: j === 3 && i === 3,
      })
    }
  })
  faces(b, upper, 19.604, (f, i, w) => {
    if (i % 2 === 0 && i !== 6)
      light(b, f, w * 0.5, 16.183, 0.012, 0.499, 1.132, 0.282, { vent: true, t: 0.082 })
  })
  const lantern = frame(b, 468.212, -251.562)
  lantern.post(0, 19.59, 0, 1.282, 0.196, stone, 1.187, 8, 2)
  lantern.post(0, 19.778, 0, 1.208, 1.682, 0xceb99b, 1.204, 8, 2)
  lantern.post(0, 21.427, 0, 1.294, 0.125, bronze, 1.265, 8)
  lantern.post(0, 21.522, 0, 1.369, 1.207, 0x83bdac, 0.207, 8, 8)
  for (let k = 0; k < 8; k++) {
    const face = lantern.local(0, 0, 0, ((k + 0.5) * TAU) / 8)
    light(b, face, 0, 19.884, 1.118, 0.487, 1.178, 0.294, { vent: true, d: 0.096, t: 0.044 })
    const edge = lantern.local(0, 0, 0, (k * TAU) / 8)
    edge.line([0, 21.522, 1.369], [0, 22.729, 0.207], 0.027, 0x406854, 0.019, 5, 8)
  }
  lantern.post(0, 22.691, 0, 0.228, 0.239, copper, 0.092, 8, 8)
  cross(lantern, 0, 22.881, 0, 1.108, 0.081, iron)
}

function portal(b, labels) {
  const { x, z, a, h } = carr,
    f = frame(b, x, z, a, h)
  const jamb = 0xb7a37f
  panel(f, 0, 1.904, 0.047, 1.902, 3.844, 0x282c2f)
  glassEntry(f, 0, 0, 0.065, 1.73, 2, { frame: 0x9c7842, mat: 0xb38b51, h: 2.291, glass: 0x252b28 })
  panel(f, 0, 2.694, 0.125, 1.751, 0.74, 0x212a2c, 1)
  f.box(0, 2.694, 0.173, 0.051, 0.761, 0.098, bronze)
  for (const s of both) {
    f.box(s * 0.932, 1.913, 0.112, 0.218, 3.814, 0.321, jamb, 5)
    f.box(s * 1.127, 2.061, 0.188, 0.226, 4.122, 0.41, cap, 5)
    f.box(s * 1.253, 2.069, 0.039, 0.122, 4.138, 0.247, stone, 2)
    f.box(s * 1.111, 0.101, 0.212, 0.343, 0.196, 0.428, 0x8d8677, 5)
    f.box(s * 1.12, 4.13, 0.174, 0.368, 0.096, 0.467, stone, 5)
  }
  f.box(0, 3.546, 0.173, 1.891, 1.003, 0.219, jamb, 5)
  f.box(0, 4.203, 0.14, 2.788, 0.137, 0.523, cap, 5)
  f.box(0, 4.304, 0.14, 2.872, 0.062, 0.569, bronze)
  // Small sculpted escutcheon over the transom. No imported emblems.
  f.box(0, 3.614, 0.292, 0.521, 0.499, 0.074, 0x8c806d, 5)
  for (const u of [-0.117, 0, 0.117]) f.post(u, 3.874, 0.318, 0.035, 0.089, 0xd6ac56, 0.014, 5)
  f.tri([-0.261, 3.379, 0.33], [0, 3.217, 0.33], [0.261, 3.379, 0.33], 0x82735e, 5)
  f.box(0, 3.594, 0.344, 0.059, 0.447, 0.038, cap)
  f.box(0, 3.642, 0.345, 0.446, 0.053, 0.039, cap)
  labels.add(f, 0, 3.066, 0.305, 1.598, 0.178, 'Carr Hall', 'stone')
  labels.add(f, 1.133, 1.386, 0.425, 0.2, 0.154, '100', 'stone')
}

function wing(b, x, z, u, v, count, stories) {
  const f = wall(b, x, z, u, v)
  const w = Math.hypot(u - x, v - z),
    height = stories === 2 ? 11.2 : 14.7
  const pitch = (w - 0.892) / count
  coping(f, w, height + 0.012)
  f.box(w * 0.5, 0.489, 0.036, w, 0.997, 0.143, 0xb9af9b, 5)
  f.box(w * 0.5, 1.013, 0.056, w, 0.075, 0.191, 0xcabb9f, 5)
  for (let i = 0; i < count; i++) {
    const p = pitch * (i + 0.5) + 0.446
    const color = [0x29353a, 0x293034, 0x344147, 0x3e4a48]
    const width = Math.min(pitch * 0.473, 1.094)
    for (let j = 0; j < stories; j++) {
      if (x === 453.45 && j === 0) continue
      const y = 1.783 + j * 4.191
      const glass = color[(i * 41 + j * 73 + count) % 4]
      light(b, f, p, y, 0.016, width, 2.601, j === stories - 1 ? 0.351 : 0, {
        trim: stone,
        frame: bronze,
        d: 0.182,
        t: 0.081,
        glass,
        split: 1,
      })
      b.level = 1
      panel(f, p, y + 1.297, 0.074, 0.053, 2.564, 0x574e42)
      panel(f, p, y + 0.37, 0.075, width, 0.038, bronze)
      if ((i * 31 + j * 41) % 11 === 0) panel(f, p, y + 1.919, 0.061, width - 0.044, 0.466, 0x615f54)
      b.level = 0
    }
    if (i % 2 === 1) panel(f, p, 0.421, 0.115, width * 0.851, 0.378, 0x363d40, 1)
  }
}
export function carrHall(b, labels) {
  tower(b)
  portal(b, labels)
  // Return walls follow the setbacks at the western block. The fourth
  // (upper) elevation behind the low return starts above its flat roof.
  wing(b, 472.5, -255.2, 504.75, -255.75, 14, 3)
  wing(b, 504.75, -255.75, 504.55, -266.75, 4, 3)
  wing(b, 504.55, -266.75, 472.1, -266.2, 14, 3)
  wing(b, 472.05, -269.7, 453.15, -269.4, 8, 2)
  wing(b, 453.15, -269.4, 453.45, -251.05, 7, 2)
  wing(b, 453.45, -251.05, 464.45, -251.2, 4, 2)
  for (const [x, z, u, v, count] of [
    [456.95, -254.7, 465.85, -255.1, 4],
    [456.75, -266.15, 456.95, -254.7, 5],
    [472.1, -266.2, 456.75, -266.15, 6],
  ]) {
    const f = wall(b, x, z, u, v)
    const w = Math.hypot(u - x, v - z)
    coping(f, w, 14.701)
    for (let i = 0; i < count; i++)
      light(b, f, (w * (i + 0.5)) / count, 11.527, 0.012, 1.022, 2.113, 0.329, { split: 1 })
  }
}
