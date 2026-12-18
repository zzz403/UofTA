import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { wall } from './east-stone.js'
import { oise, oiseEast, oiseBeds, oiseRails } from './east-access.js'

const cement = 0xb5a891,
  frameTone = 0x373637,
  iron = 0x777879
const pane = 0x324152,
  high = 0xcdcabe

// The corners of the projecting top floors are already in the survey.
// Each opening is a double V in plan. The folds run back into alternating
// triangular spandrels above and below the four narrow panes.
function foldedWindows(b, f, centres, w, fold = true) {
  const top = 46.689,
    start = 19.492,
    H = (top - start) / 8
  for (const x of centres) {
    const W = w * 0.5
    f.box(x, 47.069, 0.319, w + 0.014, 0.974, 0.924, high, 15)
    f.box(x, 46.599, 0.44, w + 0.026, 0.129, 0.803, 0x625f57)
    f.box(x, 47.673, 0.26, w + 0.139, 0.114, 1.212, high, 15)
    if (!fold) {
      for (let j = 0; j < 8; j++) {
        const y = start + (j + 0.5) * H
        panel(f, x, y, 0.054, w * 0.932, 1.789, pane, 1)
        b.level = 1
        for (const i of [-1, 0, 1]) panel(f, x + i * w * 0.235, y, 0.093, 0.155, 1.861, high, 15)
        b.level = 0
      }
      continue
    }
    for (let j = 0; j < 8; j++) {
      const y = start + (j + 0.5) * H
      const lo = y - 0.923,
        hi = y + 0.923
      for (let i = 0; i < 4; i++) {
        const a = x - W + i * w * 0.25,
          c = a + w * 0.25
        const d = i % 2 === 0 ? 0.069 : 0.635,
          e = i % 2 === 0 ? 0.635 : 0.069
        const L = [a, lo, d],
          R = [c, lo, e],
          A = [a, hi, d],
          C = [c, hi, e]
        f.quad(L, R, C, A, pane, 1)
        const p = [a, y - H * 0.5, 0.056],
          q = [c, y - H * 0.5, 0.056]
        const u = [a, y + H * 0.5, 0.056],
          v = [c, y + H * 0.5, 0.056]
        b.level = 1
        if (i % 2 === 0) {
          f.tri(p, q, R, 0xa39885, 15)
          f.tri(p, R, L, high, 15)
          f.tri(A, C, u, 0xa79f93, 15)
          f.tri(C, v, u, high, 15)
        } else {
          f.tri(p, q, L, 0xa39885, 15)
          f.tri(q, R, L, high, 15)
          f.tri(A, C, v, 0x9c9588, 15)
          f.tri(A, v, u, high, 15)
        }
        b.level = 1
        const t = 0.044
        f.quad(
          [a - t, lo, d + 0.045],
          [a + t, lo, d + 0.045],
          [a + t, hi, d + 0.045],
          [a - t, hi, d + 0.045],
          high,
        )
        if (i === 3) panel(f, c, y, e + 0.045, 2 * t, hi - lo, high)
        b.level = 0
      }
    }
  }
}

// The two signs are raised metal letters, visible below the west bay
// and again from the side of the first column. One set of outlines
// serves both sizes without an extra font, texture or draw call.
function letters(f, color, depth) {
  const strokes = [
    [
      [0, 0.148],
      [0, 0.847],
      [0.128, 1],
      [0.44, 1],
      [0.568, 0.847],
      [0.568, 0.148],
      [0.44, 0],
      [0.128, 0],
      [0, 0.148],
    ],
    [
      [0.809, 0],
      [0.809, 1],
    ],
    [
      [1.625, 0.813],
      [1.486, 1],
      [1.176, 1],
      [1.064, 0.831],
      [1.064, 0.676],
      [1.204, 0.572],
      [1.506, 0.451],
      [1.618, 0.329],
      [1.618, 0.14],
      [1.489, 0],
      [1.191, 0],
      [1.054, 0.137],
    ],
    [
      [2.476, 1],
      [1.899, 1],
      [1.899, 0],
      [2.476, 0],
    ],
    [
      [1.899, 0.511],
      [2.385, 0.511],
    ],
  ]
  // The pillar sign is read bottom to top from the sidewalk.
  const project = depth < 0.1 ? ([x, y]) => [0.91 - 0.75 * y, 0.82 * x] : ([x, y]) => [1.382 * x, 1.386 * y]
  for (const stroke of strokes)
    for (let i = 1; i < stroke.length; i++) {
      const [x, y] = stroke[i - 1],
        [u, v] = stroke[i]
      const k = 0.081 / Math.hypot(u - x, v - y)
      const a = k * (v - y),
        c = k * (x - u)
      const A = project([x + a + c * 0.589, y + c - a * 0.589]),
        B = project([u + a - c * 0.589, v + c + a * 0.589])
      const C = project([u - a - c * 0.589, v - c + a * 0.589]),
        D = project([x - a + c * 0.589, y - c - a * 0.589])
      f.quad([...A, depth], [...B, depth], [...C, depth], [...D, depth], color, depth < 0.1 ? 6 : 0)
      if (depth > 0.1)
        for (const [P, Q] of [
          [A, B],
          [B, C],
          [C, D],
          [D, A],
        ])
          f.quad([...P, 0], [...Q, 0], [...Q, depth], [...P, depth], 0x914938)
    }
}

function podium(b, f, panels, depth) {
  for (const [x, w] of panels) {
    panel(f, x, 12.692, depth, w, 13.557, cement, 16)
    b.level = 1
    for (const y of [5.936, 10.406, 14.954, 19.444]) panel(f, x, y, depth + 0.022, w, 0.051, 0x5e564a)
    b.level = 0
    f.box(x, 5.907, depth - 0.063, w + 0.033, 0.132, 0.191, 0x827569)
  }
}
export function oiseBuilding(b, labels) {
  const f = frame(b, oise.x, oise.z, oise.a)
  const front = [
    [-13.822, 4.436],
    [-7.375, 6.571],
    [0, 6.316],
    [7.418, 6.548],
    [13.938, 4.458],
  ]
  podium(b, f, front, 6.685)
  for (const [x, w] of front) {
    f.box(x, 5.879, 3.067, w, 0.056, 7.163, 0xc6bbab, 5)
    f.box(x, 5.822, 3.976, 1.371, 0.067, 0.279, 0x4b4438)
    f.box(x, 5.783, 3.976, 1.222, 0.021, 0.211, 0xffeed8, 6)
  }
  for (const x of [-11.16, -3.595, 3.594, 11.191]) {
    panel(f, x, 12.681, 5.708, 0.814, 13.464, 0x38342b)
    panel(f, x, 10.343, 5.757, 0.693, 6.437, 0x9d8863)
  }
  for (const x of [-14.827, -11.168, -3.59, 3.618, 11.272, 14.873]) {
    panel(f, x, 3.287, 5.541, 0.597, 5.129, cement, 16)
    f.box(x, 5.455, 5.618, 0.45, 0.127, 0.158, iron)
    panel(f, x, 5.451, 5.704, 0.369, 0.089, 0xf8edda, 6)
  }
  letters(f.local(-15.97, 6.721, 6.741), 0xd27962, 0.286)
  f.box(-15.762, 3.239, 4.305, 1.093, 3.165, 1.927, 0x372f2c)
  letters(f.local(-16.303, 2.21, 5.29), 0xfaf3da, 0.068)
  const entry = f.local(-14.703, 0, 0, -Math.PI * 0.5)
  curtain(entry, -3.663, 3.259, -2.736, 7.46, 5.112, 5, 2, { frame: frameTone })
  for (let j = -1; j <= 1; j++) {
    const x = j * 7.356
    curtain(f, x, 3.275, 0.067, 7.233, 5.15, 6, 2, { frame: frameTone, bar: 0.101 })
    f.box(x, 3.384, 0.214, 7.242, 0.446, 0.144, frameTone)
    if (j !== 1) glassEntry(f, x, oise.h, 0.231, 2.533, 2, { frame: frameTone, h: 2.442, mat: iron })
    if (j === -1) labels.add(f, x, 3.395, 0.293, 4.603, 0.394, '252 Bloor Street West', 'stone')
  }
  for (const [u, w] of oiseBeds) {
    f.box(u, 0.553, 7.858, w, 1.126, 1.614, 0xbdb8ad, 15)
    f.box(u, 1.129, 7.858, w - 0.146, 0.038, 1.48, 0x3d3328)
    for (let j = 0; j < 4; j++)
      f.post(
        u + 0.414 * Math.sin(j * 1.74),
        1.116,
        7.864 + 0.46 * Math.cos(j * 1.74),
        0.139,
        0.19 + 0.063 * j,
        0x62713c,
        0.222,
        5,
      )
  }
  for (const x of oiseRails) {
    f.line([x, 1.614, 6.217], [x, 1.614, 7.283], 0.026, iron)
    f.line([x, 1.614, 7.283], [x, 1.004, 8.617], 0.026, iron)
    for (const v of [6.217, 8.617]) f.post(x, v > 7 ? 0.055 : oise.h, v, 0.024, 0.953, iron, 0.024, 5)
  }
  f.box(0, 0.026, 10.248, 33.057, 0.093, 3.881, 0xb1ada5, 5)
  const side = Array.from({ length: 10 }, (_, i) => [2.845 + i * 6.09, 5.137])
  const east = wall(b, -34.399, -734.425, -34.817, -795.423)
  const west = wall(b, -67.55, -795.129, -67.11, -734.363)
  podium(b, east, side, 0.086)
  podium(b, west, side, 0.086)
  for (const wing of [east, west]) {
    const left = wing === east ? 6.555 : 0
    curtain(wing, left + 23.868, 3.026, wing === east ? -4.589 : -4.554, 47.743, 5.596, 24, 2, {
      frame: frameTone,
      low: true,
    })
  }
  const e = frame(b, oiseEast.x, oiseEast.z, oiseEast.a)
  glassEntry(e, 0, oiseEast.h, 0.317, 2.432, 2, { frame: frameTone, mat: iron })
  for (const x of [-2.047, 2.047]) {
    e.line([x, 1.582, 0.413], [x, 1.582, 3.014], 0.028, iron)
    e.line([x, 1.582, 3.014], [x, 1.012, 4.373], 0.028, iron)
    for (const v of [0.413, 2.932, 4.373])
      e.post(x, v > 3 ? 0.063 : oiseEast.h, v, 0.023, 0.961, iron, 0.023, 6)
  }
  e.box(0, 0.021, 5.473, 14.728, 0.084, 7.253, 0xa29e92, 5)
  f.box(-14.5, 0.017, -23.181, 6.736, 0.087, 47.632, 0xa8a294, 5)
  f.box(14.34, 0.018, -23.181, 6.517, 0.081, 47.635, 0xa8a294, 5)
  const E = wall(b, -39.1, -740.9, -39.45, -790.2),
    W = wall(b, -62.9, -801.2, -62.5, -740.7)
  foldedWindows(b, f, [-7.167, 0, 7.167], 5.335)
  foldedWindows(
    b,
    E,
    Array.from({ length: 8 }, (_, j) => 3.94 + j * 6.067),
    4.253,
  )
  foldedWindows(
    b,
    W,
    Array.from({ length: 10 }, (_, j) => 3.859 + j * 5.995),
    4.161,
  )
  foldedWindows(
    b,
    wall(b, -46.85, -802.1, -47.2, -844.35),
    Array.from({ length: 7 }, (_, j) => 3.201 + j * 5.978),
    4.212,
    false,
  )
  foldedWindows(
    b,
    wall(b, -70.5, -844.3, -70.2, -801.15),
    Array.from({ length: 7 }, (_, j) => 3.247 + j * 6.111),
    4.234,
    false,
  )
  foldedWindows(b, wall(b, -47.3, -844.45, -70.5, -844.3), [4.181, 11.443, 18.653], 5.234, false)
}
