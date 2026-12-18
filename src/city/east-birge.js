import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { lancet, pointed, pier } from './gothic.js'
import { both, lancetPane, railings, wall, strip } from './east-stone.js'
import { paired } from './east-emmanuel.js'
import { birge, birgeWalls } from './east-access.js'

const wallStone = 0xb3a691,
  trim = 0xd5c8ad,
  iron = 0x343234,
  cap = 0xd3c5a8

function rose(b, f, x, y, r) {
  const P = (a, t, v) => [x + t * Math.cos(a), y + t * Math.sin(a), v]
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9,
      c = ((i + 1) * Math.PI) / 9
    f.tri([x, y, 0.392], P(a, r, 0.392), P(c, r, 0.392), 0x343e49, 12)
    f.quad(P(a, r, 0.433), P(a, r + 0.083, 0.433), P(c, r + 0.083, 0.433), P(c, r, 0.433), trim, 5)
  }
  b.level = 1
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * 0.5 * k
    for (let i = 0; i < 8; i++) {
      const q = (t) => {
        const ang = a + t * Math.PI * 0.25
        return [
          x + 0.428 * r * Math.cos(a) + r * 0.425 * Math.cos(ang),
          y + 0.428 * r * Math.sin(a) + r * 0.425 * Math.sin(ang),
        ]
      }
      const A = q(i),
        C = q(i + 1)
      strip(f, ...A, ...C, 0.468, 0.065, cap, 5)
    }
  }
  b.level = 0
}

function northPortal(b, labels) {
  const s = birge
  const f = frame(b, s.x, s.z, s.a)
  railings(f, s)
  f.box(0, 0.011, 4.731, 4.873, 0.085, 4.611, 0xaba298, 5)
  // Broad stone arch over the entrance and the three stone lights in the
  // middle of the north wall. The highest light is visible from Charles.
  lancet(f, 0, s.h, 0.106, 3.165, 4.474, {
    door: true,
    deep: true,
    lights: 2,
    rise: 1.513,
    thick: 0.224,
    trim,
    stone: wallStone,
  })
  pointed(f, 0, s.h + 2.961, 0.675, 1.941, 1.891, 0.115, 0.267, trim, 16)
  for (const t of both) {
    f.box(t * 1.981, 1.785, 0.46, 0.161, 3.551, 0.469, trim, 5)
    f.box(t * 1.994, 3.411, 0.396, 0.431, 0.21, 0.619, wallStone, 5)
    f.box(t * 2.054, 3.597, 0.506, 0.556, 0.135, 0.628, trim, 5)
    f.post(t * 2.339, 2.697, 0.484, 0.147, 0.499, 0xffefd2, 0.133, 7, 6)
    f.post(t * 2.339, 3.17, 0.479, 0.202, 0.214, iron, 0.033, 7)
  }
  labels.add(f, 0, 5.638, 0.271, 3.637, 0.394, 'Birge-Carnegie', 'stone')
  lancetPane(b, f, 0, 6.269, 0.074, 4.399, 6.781, { trim, rise: 2.789, t: 0.168, depth: 0.317 })
  pointed(f, 0, 10.262, 0.444, 2.391, 2.976, 0.156, 0.352, trim)
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.392
    const top = i ? 9.894 : 10.113
    pointed(f, x, top, 0.341, 0.625, 0.813, 0.088, 0.186, trim, 10)
    if (i !== 1) f.post(x + 0.696, 6.216, 0.283, 0.086, 3.914, trim, 0.071, 6, 5)
    for (const y of [7.349, 8.604]) panel(f, x, y, 0.204, 1.287, 0.054, iron)
    rose(b, f, x * 0.94, i ? 10.894 : 11.798, i ? 0.331 : 0.527)
  }
  f.box(0, 6.116, 0.281, 4.963, 0.211, 0.614, trim, 5)
  for (const t of both) {
    const x = t * 3.56
    pier(
      f,
      x,
      0.103,
      [
        [1.057, 1.01],
        [5.105, 0.889],
        [12.697, 0.773],
        [14.1, 0.61],
      ],
      1.421,
      0.831,
      wallStone,
      trim,
    )
    f.box(x, 8.997, 0.841, 1.191, 6.677, 0.285, trim, 5)
    lancetPane(b, f, x, 6.349, 0.997, 0.525, 5.263, {
      trim: wallStone,
      t: 0.117,
      depth: 0.129,
      blind: true,
      rise: 0.637,
    })
    f.box(x, 12.394, 0.819, 1.464, 0.232, 0.687, trim, 5)
  }
  f.box(0, 14.148, 0.376, 8.534, 1.753, 0.802, 0xcfbfa6, 5)
  f.box(0, 13.329, 0.452, 8.742, 0.158, 0.927, trim, 5)
  f.box(0, 15.085, 0.349, 8.769, 0.174, 1.069, cap, 5)
  for (let i = -2; i <= 2; i++) {
    f.box(i * 1.553, 14.644, 0.831, 0.183, 0.811, 0.217, trim, 5)
    f.box(i * 1.553, 14.202, 0.851, 0.093, 0.253, 0.13, wallStone, 5)
  }
}

function hallWindows(b, f, len, n, bottom, high) {
  const unit = len / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * unit,
      w = unit * 0.642
    paired(f, x, 0.846, 0.031, w, 2.559, 2, 2)
    if (high) {
      lancetPane(b, f, x, bottom, 0.042, w, 6.402, { trim, t: 0.162, depth: 0.245, rise: 1.797 })
      panel(f, x, bottom + 2.763, 0.164, 0.105, 5.547, trim, 5)
      for (const t of both)
        pointed(f, x + t * w * 0.245, bottom + 4.668, 0.231, w * 0.222, 0.669, 0.089, 0.121, trim, 8)
    }
  }
}
export function birgeCarnegie(b, labels) {
  northPortal(b, labels)
  // Tall stone main hall with the lower cross-gabled western extension.
  for (const [x, z, X, Z, n] of birgeWalls) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z)
    hallWindows(b, f, len, n, 6.367, true)
    f.box(len * 0.5, 5.947, 0.137, len + 0.086, 0.215, 0.338, trim, 5)
    f.box(len * 0.5, 14.786, 0.129, len + 0.18, 0.227, 0.463, cap, 5)
    for (let i = 1; i < n; i++)
      pier(
        f,
        (len * i) / n,
        0.09,
        [
          [1.308, 1],
          [5.782, 0.817],
          [13.639, 0.714],
        ],
        0.893,
        0.572,
        wallStone,
        trim,
      )
  }
  for (const [x, z, X, Z] of [
    [338.95, -526.25, 323.45, -526.35],
    [323.35, -515.95, 338.75, -515.85],
  ]) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z)
    for (let i = 0; i < 4; i++) paired(f, (len * (i + 0.5)) / 4, 0.804, 0.029, 2.267, 4.049, 3, 2)
    f.box(len * 0.5, 5.903, 0.129, len + 0.136, 0.219, 0.373, 0x86755f, 5)
  }
  const west = wall(b, 323.45, -526.35, 323.35, -515.95)
  for (let i = -1; i <= 1; i++) paired(west, 5.237 + 2.668 * i, 1.048, 0.021, 1.827, 3.826, 2, 2)
  lancet(west, 5.193, 5.998, 0.078, 3.166, 3.399, { lights: 3, trim })
  for (const t of both) {
    const x = 5.182 + t * 5.196
    strip(west, x, 5.901, 5.179, 12.106, 0.226, 0.191, cap, 5)
    west.box(x, 6.052, 0.102, 0.371, 0.198, 0.523, cap, 5)
  }
  const north = wall(b, 354.4, -526, 338.95, -526.25)
  for (const t of both) strip(north, t < 0 ? 0 : 15.459, 14.924, 7.637, 20.149, 0.233, 0.232, cap, 5)
  lancetPane(b, north, 7.652, 15.754, 0.043, 1.164, 1.793, { vent: true })
  for (const [x, z, X, Z] of [
    [356.7, -530.1, 350.7, -530.1],
    [342.1, -533.45, 342.05, -526.2],
  ]) {
    const f = wall(b, x, z, X, Z)
    for (const u of [1.696, 4.457]) {
      paired(f, u, 1.149, 0.067, 1.461, 2.307, 2, 2)
      paired(f, u, 6.25, 0.067, 1.438, 5.424, 2, 3)
    }
  }
}
