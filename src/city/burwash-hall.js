// Burwash Dining Hall and the Upper Houses belong to one survey mesh, but
// have different elevations and separate destinations on the Vic campus map.
import { frame } from './geometry.js'
import { lancet, pier, pointedCap } from './gothic.js'
import { light, prow } from './college-craft.js'
import { panel } from './curtain.js'

const rock = 0x9e998d,
  trim = 0xd7cab2,
  cap = 0xbeb198,
  slate = 0x56504f
const side = Math.PI / 2,
  skew = -0.0091
const signs = [-1, 1]
const sash = { t: 0.065, trim: 0xbaa989, stone: trim, ink: 0x342d25, tag: 12, rows: 2, nose: 0.264 }
const pierHeights = [
  [3.35, 1],
  [9.303, 0.776],
  [12.314, 0.58],
  [13.605, 0.48],
]

function casement(f, x, y, z, w = 1.38, h = 1.625) {
  light(f, x, y, z + 0.025, w, h, sash)
  for (const s of signs) f.box(x + s * (w * 0.5 + 0.062), y, z + 0.049, 0.117, h + 0.099, 0.151, cap, 5)
  f.box(x, y, z + 0.101, 0.078, h, 0.128, trim, 5)
}

// Three outward faces of a canted bay, including the stone waist and sill.
function bay(f, x, z, y, w, h, d, rows, bar) {
  const cut = d * 0.84
  const angle = Math.atan2(d, cut)
  const ledge = (k, t, widen, colour) => {
    prow(f, x, k, z - 0.062, w + widen, t, d + 0.062 + widen * 0.35, cut, cut, colour, 5)
  }
  prow(f, x, y + h * 0.5, z - 0.045, w, h, d + 0.045, cut, cut, rock, 2)
  ledge(y + 0.134, 0.268, 0.136, cap)
  ledge(y + h - 0.063, 0.194, 0.235, trim)
  for (const [u, a, off, width, cols] of [
    [x, 0, d, w - cut * 2, 3],
    [x - w * 0.5 + cut * 0.5, -angle, d * 0.5, Math.hypot(d, cut), 1],
    [x + w * 0.5 - cut * 0.5, angle, d * 0.5, Math.hypot(d, cut), 1],
  ]) {
    const p = f.local(u, 0, z + off, a)
    for (const [base, height] of rows) {
      light(p, 0, base + height * 0.5, 0.027, width - 0.22, height, {
        ...sash,
        stone: null,
        cols,
        rows: height > 4 ? 4 : 2,
      })
      for (let i = 0; i <= cols; i++) {
        p.box(
          (i / cols - 0.5) * (width - 0.13),
          base + height * 0.5,
          0.082,
          0.108,
          height + 0.138,
          0.164,
          trim,
          5,
        )
      }
    }
  }
  for (const [base, height] of rows) {
    ledge(base - 0.117, 0.194, 0.161, trim)
    ledge(base + height + 0.087, 0.153, 0.121, cap)
  }
  if (bar) ledge(bar, 0.172, 0.135, trim)
}

function hallLights(f, north) {
  const u0 = north ? 0.48 : 5.016
  const count = north ? 7 : 6
  const depth = north ? 0.031 : 0.048
  for (let i = 0; i <= count; i++) {
    const u = u0 + i * 4.562
    pier(f, u, depth, pierHeights, 0.583, 0.706, rock, cap)
    // The survey resolves the top of each finial but not the drip mould.
    f.box(u, 13.627, 0.012, 0.62, 0.127, 0.991, trim, 5)
    if (i === count) continue
    const x = u + 2.281
    if (north && i === 5) {
      bay(f, x, 0.061, 0, 3.975, 11.658, 1.174, [[3.313, 6.833]], 6.613)
      for (let a = -2; a <= 2; a++) f.box(x + a * 0.47, 10.915, 1.251, 0.377, 0.769, 0.063, cap, 5)
      continue
    }
    const bottom = north ? 3.305 : 5.766
    lancet(f, x, bottom, depth, 3.362, 11.734 - bottom, {
      lights: 3,
      rise: 1.852,
      thick: 0.149,
      stone: rock,
      trim,
      deep: true,
      cross: 1,
    })
    if (north) casement(f, x, 1.19, depth, 1.965, 1.126)
    for (const s of signs) {
      f.box(x + s * 0.559, north ? 6.598 : 7.834, 0.216, 0.115, north ? 6.58 : 4.195, 0.115, cap, 5)
      f.line([x + s * 1.013, 10.266, 0.215], [x, 11.607, 0.214], 0.046, cap, 0.037, 5, 5)
    }
  }
  const w = count * 4.562,
    u = u0 + w * 0.5
  for (const [y, h] of [
    [12.256, 0.115],
    [12.859, 0.214],
    [13.134, 0.174],
  ])
    f.box(u, y, 0.07, w + 0.501, h, 0.397, cap, 5)
  if (north) for (const y of [0.472, 2.355, 3.023]) f.box(u, y, 0.052, w + 0.468, 0.161, 0.35, trim, 5)
}

export const ivyWalls = [
  [436.554, -515.936, 5.49, 8.725, skew],
  [442.124, -516.372, 10.66, 6.035, skew],
  [452.791, -513.074, 5.813, 6.108, skew],
  [458.64, -516.218, 10.786, 6.028, skew],
  [452.848, -516.302, 3.234, 6.084, -side + skew],
  [458.61, -513.045, 3.229, 6.086, side + skew],
  [469.472, -516.161, 3.952, 5.968, side + skew],
]
export function burwashHall(b) {
  const f = frame(b, 436.6, -520.45, skew)
  hallLights(f, false)
  // A low cloister masks the bottoms of the great south windows. Its
  // central projection is three metres closer to the quad than the wings.
  for (const [x, z, w, h, theta] of ivyWalls) {
    const wall = frame(b, x, z, theta)
    wall.box(w * 0.5, h - 0.082, 0.004, w + 0.113, 0.218, 0.391, trim, 5)
    wall.box(w * 0.5, h - 0.353, -0.01, w + 0.085, 0.134, 0.328, cap, 5)
    wall.box(w * 0.5, 0.256, 0, w, 0.513, 0.227, rock, 2)
    for (let i = 0; i < Math.ceil(w / 0.618); i++) {
      const m = Math.ceil(w / 0.618),
        width = w / m,
        k = (i + 0.5) * width
      const low = 0.16 + 0.24 * (1 + Math.sin(k * 2 + x)),
        top = h - 0.35 + 0.25 * Math.cos(k * 3.04)
      panel(
        wall,
        k,
        (top + low) * 0.5,
        0.129,
        width + 0.004,
        top - low,
        [0x47532d, 0x455932, 0x5c6033, 0x536639][i % 4],
        2,
      )
    }
  }
  f.box(2.72, 11.501, 3.973, 5.137, 0.221, 0.582, trim, 5)
  f.box(2.72, 10.908, 3.968, 4.917, 0.126, 0.435, trim, 5)
  for (const s of signs) {
    f.box(2.725 + s * 2.172, 10.041, 4.036, 0.338, 3.115, 0.413, rock, 2)
    pointedCap(f, 2.725 + s * 2.172, 11.556, 3.993, 0.213, 0.459, cap)
    lancet(f, 2.725 + s * 0.662, 9.155, 3.994, 0.831, 1.519, { lights: 1, trim, vent: true })
  }
  const annex = frame(b, 419.896, -521.164, skew)
  courses(annex, 16.711)
  for (let i = 0; i < 5; i++)
    for (const y of [1.626, 4.859, 7.988]) casement(annex, 1.616 + 3.334 * i, y, 0.04, 1.466, 1.74)
  edgeCourt(frame(b, 469.483, -521.072, skew), 3.966)
}

export function burwashCharles(b, labels) {
  hallLights(frame(b, 469.591, -532.151, Math.PI + skew), true)
  const entry = frame(b, 436.59, -531.796, Math.PI + skew)
  courses(entry, 16.62)
  for (let i = 0; i < 6; i++) {
    const x = 1.343 + i * 2.781
    for (const y of [1.606, 4.908, 7.837]) {
      if (y < 2 && Math.abs(x - 12.576) < 2.5) continue
      casement(entry, x, y, 0.01, 1.414, 1.752)
    }
  }
  portal(entry, 12.576, labels, 'BURWASH HALL')
  const end = frame(b, 419.87, -531.859, -side + skew)
  edgeCourt(end, 10.644)
  edgeCourt(frame(b, 473.588, -534.907, Math.PI + skew), 4.971)
  edgeCourt(frame(b, 473.491, -521.098, side + skew), 13.687)
  for (const [x, z, angle] of [
    [473.48, -523.82, skew],
    [477.03, -531.201, Math.PI + skew],
  ]) {
    edgeCourt(frame(b, x, z, angle), 3.487)
  }
}

function courses(f, w) {
  for (const [y, h, d] of [
    [0.119, 0.231, 0.321],
    [0.498, 0.124, 0.294],
    [6.121, 0.142, 0.339],
    [8.793, 0.11, 0.218],
    [9.037, 0.185, 0.351],
  ]) {
    f.box(w * 0.5, y, 0.031, w + 0.043, h, d, trim, 5)
  }
  f.box(w * 0.5, 9.171, 0.064, w + 0.067, 0.108, 0.39, slate, 5)
  for (let x = 0.33; x < w - 0.1; x += 0.412) f.box(x, 8.673, 0.103, 0.137, 0.179, 0.211, cap, 5)
}

function edgeCourt(f, w) {
  courses(f, w)
  const count = Math.max(1, Math.round(w / 3.424))
  for (let i = 0; i < count; i++)
    for (const y of [1.72, 4.684, 7.507]) casement(f, ((i + 0.5) * w) / count, y, 0.053)
}

function portal(f, u, labels, name) {
  f.box(u, 1.716, 0.198, 2.778, 3.433, 0.47, rock, 2)
  lancet(f, u, 0.046, 0.454, 1.641, 2.672, {
    lights: 2,
    door: true,
    trim,
    rise: 0.566,
    deep: true,
    thick: 0.134,
  })
  for (const s of signs) {
    f.box(u + s * 1.166, 1.646, 0.422, 0.299, 3.302, 0.46, trim, 5)
    f.box(u + s * 1.155, 0.336, 0.529, 0.391, 0.658, 0.5, cap, 5)
  }
  f.box(u, 3.357, 0.464, 2.892, 0.194, 0.588, trim, 5)
  f.box(u, 3.198, 0.516, 2.471, 0.171, 0.365, cap, 5)
  labels.add(f, u, 3.012, 0.671, 1.887, 0.203, name, 'stone')
}

// A shallow polygonal oriel sits directly over each house threshold.
// The relief is an approximation; it does not reproduce the college arms.
function arms(f, x, z) {
  f.box(x, 3.656, z, 1.307, 0.882, 0.231, cap, 5)
  const a = f.local(x, 3.65, z + 0.125)
  for (const s of signs) {
    a.line([0, -0.312, 0.012], [s * 0.253, -0.139, 0.018], 0.029, trim, 0.034, 5)
    a.line([s * 0.253, -0.139, 0.018], [s * 0.253, 0.263, 0.018], 0.036, trim, 0.029, 5)
    for (let k = 0; k < 4; k++) {
      const u = s * (0.193 + 0.063 * k),
        y = -0.292 + 0.157 * k
      a.line([u, y, 0.06], [u + s * 0.152, y + 0.136, 0.042], 0.048, trim, 0.019, 4)
    }
    a.box(s * 0.153, 0.044, 0.029, 0.083, 0.274, 0.078, trim, 5)
  }
  a.box(0, 0.245, 0.024, 0.546, 0.061, 0.072, trim, 5)
  a.box(0, 0.055, 0.029, 0.258, 0.084, 0.088, trim, 5)
}

export function burwashUpper(b, labels) {
  const houses = [
    [483.28, -524.01, 19.306, 7, 'NORTH HOUSE'],
    [481.901, -504.697, 27.762, 9, 'MIDDLE HOUSE'],
    [482.801, -476.893, 19.892, 7, 'SOUTH HOUSE'],
  ]
  for (const [x, z, w, n, name] of houses) {
    const f = frame(b, x, z, -side - 0.0102)
    courses(f, w)
    const pitch = w / n
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * pitch
      if (i === (n - 1) * 0.5) {
        portal(f, u, labels, name)
        bay(
          f,
          u,
          0.092,
          3.2,
          2.159,
          6.683,
          0.635,
          [
            [4.291, 1.219],
            [6.831, 1.485],
          ],
          6.111,
        )
        arms(f, u, 0.816)
        for (let j = -1; j <= 1; j++) f.box(u + j * 0.448, 9.461, 0.783, 0.336, 0.383, 0.185, trim, 5)
        continue
      }
      const projecting = (i === 1 && x > 482) || (i === n - 2 && x < 483)
      if (projecting)
        bay(
          f,
          u,
          0.047,
          0.023,
          2.663,
          6.416,
          0.707,
          [
            [0.92, 1.696],
            [3.802, 1.716],
          ],
          6.04,
        )
      for (const y of [1.759, 4.638, 7.503]) {
        if (projecting && y < 6) continue
        casement(f, u, y, 0.039, 1.18, y > 6 ? 1.426 : 1.607)
      }
    }
    for (const s of signs) {
      const u = w * 0.5 + s * (w * 0.5 - 0.112)
      f.post(u, 0.066, 0.192, 0.052, 8.914, 0x49443a)
      for (const h of [1.193, 3.619, 6.5]) f.box(u, h, 0.145, 0.178, 0.055, 0.182, 0x776d61)
      f.box(u, 11.274, -2.137, 1.434, 4.821, 1.212, rock, 2)
      f.box(u, 13.678, -2.137, 1.642, 0.207, 1.427, cap, 5)
    }
  }
}

export function burwashRoad(b) {
  const outward = side - 0.0096
  // The backs opposite the quad step out twice on the lane. Avoid
  // running a single continuous course through the two projecting wings.
  for (const [x, z, w] of [
    [494.654, -458.096, 18.534],
    [495.195, -476.672, 3.473],
    [496.464, -480.126, 5.561],
    [494.917, -485.711, 11.169],
    [496.607, -496.914, 5.269],
    [495.615, -502.211, 2.318],
    [494.953, -504.561, 19.166],
    [493.965, -523.782, 7.254],
  ]) {
    const f = frame(b, x, z, outward)
    edgeCourt(f, w)
    if (w < 5 || w > 6) continue
    for (const u of [0.257, w - 0.257])
      pier(
        f,
        u,
        0.028,
        [
          [3.211, 0.968],
          [6.089, 0.742],
          [8.752, 0.605],
        ],
        0.396,
        0.428,
        rock,
        cap,
      )
  }
  edgeCourt(frame(b, 494.012, -531.156, Math.PI + skew), 10.411)
}
