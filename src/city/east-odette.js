import { frame, TAU } from './geometry.js'
import { panel } from './curtain.js'
import { both, bronze, brick, copper, cross, dormer, iron, light, slate, stone, wall } from './east-stone.js'
import { nave, odette } from './east-access.js'
import { parishDoor } from './east-basil.js'

const grey = 0x9c998d
const glass = 0x303942

function oriel(b, f) {
  // The stone is corbelled out in six stages. The three glazed faces
  // turn back beneath a low, hipped copper roof.
  for (let i = 0; i < 6; i++) {
    const d = 0.261 + i * 0.145,
      w = 0.528 + i * 0.356
    f.box(0, 5.119 + i * 0.217, d * 0.5 - 0.045, w, 0.227, d + 0.062, i % 2 ? stone : grey, 5)
  }
  f.box(0, 6.407, 0.476, 2.474, 0.197, 1.283, stone, 5)
  f.box(0, 9.989, 0.476, 2.474, 0.192, 1.283, grey, 5)
  const points = [
    [-1.247, -0.047],
    [-0.711, 1.033],
    [0.711, 1.033],
    [1.247, -0.047],
  ]
  for (let j = 0; j < 3; j++) {
    const [x, z] = points[j],
      [u, v] = points[j + 1]
    const w = Math.hypot(u - x, v - z)
    const row = f.local(x, 0, z, Math.atan2(z - v, u - x))
    row.box(w * 0.5, 8.166, -0.051, w + 0.088, 3.372, 0.231, 0x68645d, 5)
    light(b, row, w * 0.5, 6.659, 0.075, w - 0.268, 3.118, 0, {
      split: 1,
      d: 0.136,
      t: 0.076,
      trim: stone,
      pane: j === 1 ? 12 : 1,
      glass,
    })
    row.box(0, 8.166, 0.059, 0.164, 3.389, 0.317, stone, 5)
    if (j === 2) row.box(w, 8.166, 0.059, 0.164, 3.389, 0.317, stone, 5)
    const p = (a, c, k) => [a * (1.082 - k * 0.706), 10.004 + k * 1.124, c * (1.138 - k * 0.817)]
    for (let k = 0; k < 4; k++) {
      const q = k * 0.25
      f.quad(p(x, z, q), p(u, v, q), p(u, v, q + 0.25), p(x, z, q + 0.25), k % 2 ? 0x567569 : copper, 8)
    }
  }
  f.box(0, 11.103, 0.14, 0.951, 0.086, 0.399, bronze)
}

function turret(t) {
  t.post(0, 22.053, 0, 0.808, 1.614, 0x777d80, 0.848, 8, 4)
  t.post(0, 23.627, 0, 0.93, 0.242, 0x83929a, 0.924, 8)
  for (let j = 0; j < 8; j++) {
    const f = t.local(0, 0, 0, (TAU * j) / 8)
    f.post(0, 23.842, 0.787, 0.064, 1.467, grey, 0.062, 5, 5)
    f.line([0, 24.997, 0.787], [0.299, 25.344, 0.708], 0.058, stone, 0.076, 5)
    f.line([0, 24.997, 0.787], [-0.299, 25.344, 0.708], 0.058, stone, 0.076, 5)
    f.line([0, 25.391, 1.027], [0, 28.421, 0.063], 0.041, 0x383f43, 0.026, 4)
  }
  t.post(0, 25.248, 0, 0.963, 0.189, 0x767a7d, 1.015, 8, 4)
  t.post(0, 25.399, 0, 1.04, 3.058, 0x637079, 0.066, 8, 4)
  cross(t, 0, 28.411, 0, 0.967, 0.059)
}

function gable(b, f, entry) {
  for (const s of both) {
    f.line([3.192 * s, 15.931, 0.121], [0, 21.284, 0.121], 0.129, stone, 0.111, 6, 5)
    f.box(2.799 * s, 3.729, 0.136, 0.584, 7.493, 0.451, brick, 7)
    f.box(2.799 * s, 7.492, 0.173, 0.694, 0.186, 0.478, grey, 5)
    f.box(1.563 * s, 17.208, 0.099, 0.379, 0.356, 0.145, bronze)
  }
  f.box(0, 19.711, 0.071, 0.379, 0.403, 0.143, bronze)
  oriel(b, f)
  f.box(0, 13.711, 0.031, 3.132, 2.964, 0.176, 0x6e665a, 5)
  for (let k = -1; k <= 1; k++)
    light(b, f, k * 0.967, 12.347, 0.126, 0.831, 2.626, 0, {
      split: 2,
      d: 0.148,
      t: 0.067,
      trim: stone,
      glass,
    })
  f.box(0, 15.291, 0.136, 3.342, 0.213, 0.371, stone, 5)
  light(b, f, 0, 16.928, 0.079, 0.531, 1.701, 0, { vent: true })
  if (!entry) {
    light(b, f, 0, 1.437, 0.072, 1.438, 2.948, 0, { split: 2, trim: grey, glass })
    f.box(0, 2.909, 0.206, 0.063, 2.956, 0.095, stone, 5)
  }
}

function range(b, x, z, u, v, n, dormers = true) {
  const f = wall(b, x, z, u, v),
    w = Math.hypot(u - x, v - z)
  f.box(w * 0.5, 0.681, 0.049, w, 1.378, 0.162, 0x928a75, 2)
  f.box(w * 0.5, 1.393, 0.088, w, 0.121, 0.225, stone, 5)
  f.box(w * 0.5, 15.907, 0.063, w + 0.061, 0.208, 0.354, iron)
  for (let j = 0; j < n; j++) {
    const a = (w * (j + 0.5)) / n
    const width = Math.min(1.51, (w / n) * 0.544)
    for (const y of [2.843, 10.271]) {
      light(b, f, a, y, 0.014, width, 3.834, 0, {
        split: 3,
        trim: grey,
        glass: (j + y) % 3 > 1 ? glass : 0x3e4449,
      })
      f.box(a, y + 1.908, 0.112, 0.089, 3.833, 0.175, stone, 5)
      f.box(a, y + 3.896, 0.092, width + 0.392, 0.198, 0.259, grey, 5)
    }
    panel(f, a, 0.664, 0.146, width * 0.877, 0.827, 0x242526, 1)
    if (dormers) dormer(b, f, a, 16.136, -0.022, 1.698, 2.683, 3.196)
  }
}

export function odetteHall(b, labels) {
  const f = frame(b, nave.x, nave.z, nave.a)
  for (const u of [21.068, 37.036]) turret(f.local(u, 0, -25.49))
  gable(b, frame(b, odette.x, odette.z, odette.a), true)
  gable(b, frame(b, 649.8, -329.149, -0.2761), false)
  parishDoor(b, labels, odette)
  range(b, 620.8, -340.9, 632.3, -337.5, 3)
  range(b, 638.3, -335.7, 647.6, -332.9, 3)
  range(b, 653.6, -331.1, 662.6, -328.5, 2)
  range(b, 662.6, -328.5, 666.4, -341.5, 4, false)
  range(b, 666.4, -341.5, 657.1, -344.3, 3)
  range(b, 658, -347.2, 652, -349, 2, false)
  range(b, 651.1, -346.1, 642.2, -348.7, 3)
  range(b, 643.1, -351.6, 637.1, -353.3, 2, false)
  range(b, 636.2, -350.5, 624.6, -353.9, 3)
  const end = frame(b, 664.5, -335, 1.2864)
  for (const s of both) {
    end.line([s * 6.882, 16.003, 0.024], [0, 23.121, 0.024], 0.081, stone, 0.081, 5)
    light(b, end, s * 0.704, 17.176, 0.034, 1.111, 2.237, 0, { trim: grey, glass })
  }
  for (const [x, z, u, v] of [
    [632.3, -337.5, 631.4, -334.6],
    [637.4, -332.8, 638.3, -335.7],
    [647.6, -332.9, 646.8, -330],
    [652.8, -328.3, 653.6, -331.1],
  ]) {
    const side = wall(b, x, z, u, v)
    for (const y of [3.017, 10.375])
      light(b, side, 1.541, y, 0.033, 0.836, 3.05, 0, { trim: stone, split: 2, glass })
  }
}
