import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { wall } from './east-stone.js'

const sill = 0xe5dbc5,
  stone = 0xb8ae9c,
  metal = 0x514f49,
  glass = 0x37434d
const shades = [0x3a3f46, 0x354048, 0x445460, 0x394143]
const frontArc = [
  [406.4, -627.95],
  [407.95, -627.8],
  [409.5, -627.45],
  [410.8, -626.95],
  [412.2, -626.3],
  [413.25, -625.65],
  [414.3, -624.8],
  [415.15, -624],
  [416, -623.05],
  [416.7, -622],
  [417.25, -621.05],
  [417.75, -619.95],
  [418.1, -619.05],
]
const rearArc = [
  [429.85, -623.55],
  [428.15, -627.35],
  [426, -630.6],
  [423.45, -633.5],
  [420.55, -635.85],
  [417.2, -637.85],
  [415.2, -638.75],
  [413.35, -639.4],
  [411.1, -640],
  [409.6, -640.25],
  [406.5, -640.5],
]

// Divide a run of cladding by distance along its surface. Each pane
// stops at the next surveyed corner, even in the tight inside curve.
function skin(b, path, bays, width, phase = 0.5) {
  const parts = []
  let total = 0
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      length = Math.hypot(x - u, z - v)
    const f = wall(b, x, z, u, v)
    parts.push([f, total, total + length])
    total += length
    for (let k = 0; k <= 5; k++) {
      const y = 3.827 + 2.798 * k
      if (!k || k === 5) f.box(length * 0.5, y, 0.048, length + 0.127, k ? 0.264 : 0.395, 0.244, sill, 5)
      else {
        panel(f, length * 0.5, y, 0.111, length + 0.046, 0.174, sill, 5)
        b.level = 1
        panel(f, length * 0.5, y - 0.108, 0.103, length + 0.042, 0.044, metal)
        b.level = 0
      }
    }
  }
  function ribbon(position, y, w, h, z, color, tag = 0) {
    for (const [f, start, end] of parts) {
      const u = Math.max(position - w * 0.5, start),
        v = Math.min(position + w * 0.5, end)
      if (v > u + 0.002) panel(f, (u + v) * 0.5 - start, y, z, v - u, h, color, tag)
    }
  }
  const pitch = total / bays
  for (let j = 0; j < bays; j++) {
    const x = (j + phase) * pitch
    for (let k = 0; k < 5; k++) {
      const y = 3.827 + k * 2.798
      ribbon(x, y + 1.406, width, 2.649, 0.081, metal)
      ribbon(x, y + 1.664, width - 0.106, 1.752, 0.126, shades[(k + j * 7) % 4], 1)
      ribbon(x, y + 0.428, width - 0.087, 0.67, 0.128, stone, 5)
      b.level = 1
      for (const i of [-1.5, -0.5, 0.5, 1.5])
        ribbon(x + (i * width) / 3, y + 1.394, 0.077, 2.713, 0.164, sill)
      ribbon(x, y + 0.731, width, 0.086, 0.169, metal)
      b.level = 2
      ribbon(x, y + 2.188, width, 0.044, 0.151, metal)
      b.level = 0
    }
  }
}

function groundWindow(b, x, z, u, v, n) {
  const f = wall(b, x, z, u, v),
    length = Math.hypot(u - x, v - z)
  f.box(length * 0.5, 0.389, 0.081, length, 0.794, 0.161, stone, 5)
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.5) * length) / n,
      w = (length / n) * 0.631
    panel(f, a, 1.899, 0.109, w, 2.156, glass, 1)
    b.level = 1
    for (const s of [-1, 0, 1]) panel(f, a + s * w * 0.243, 1.899, 0.143, 0.057, 2.184, metal)
    panel(f, a, 2.443, 0.146, w, 0.05, metal)
    b.level = 0
    f.box(a, 0.754, 0.14, w + 0.183, 0.159, 0.309, sill, 5)
  }
}
export function margaretAddison(b, labels) {
  skin(b, [[386.3, -628.1], frontArc[0]], 4, 2.537)
  skin(b, frontArc, 3, 2.391)
  skin(b, [frontArc.at(-1), [426.05, -588.3]], 5, 2.547)
  skin(
    b,
    [
      [426.05, -588.3],
      [438.25, -591.45],
    ],
    1,
    4.989,
  )
  skin(b, [[438.25, -591.45], rearArc[0]], 5, 2.542)
  skin(b, rearArc, 5, 2.478)
  skin(b, [rearArc.at(-1), [386.4, -640.65]], 4, 2.475)
  skin(
    b,
    [
      [386.4, -640.65],
      [386.3, -628.1],
    ],
    1,
    3.791,
  )
  groundWindow(b, 386.3, -628.1, 406.4, -627.95, 4)
  groundWindow(b, 419.7, -620.05, 427.05, -591.7, 5)
  groundWindow(b, 437.45, -594.4, 429.85, -623.55, 5)
  groundWindow(b, 406.5, -640.5, 386.4, -640.65, 4)
  // The university's ground floor plan has one door between the end
  // columns and one in the curved, recessed link beside the court.
  const entry = wall(b, 427.05, -591.7, 437.45, -594.4)
  curtain(entry, 5.417, 1.89, 0.168, 8.751, 3.536, 8, 1, { frame: metal, glass })
  glassEntry(entry, 5.414, 0.069, 0.367, 2.226, 2, { frame: metal })
  entry.box(5.411, 2.918, 0.802, 4.893, 0.134, 1.661, 0x53483d)
  labels.add(entry, 5.417, 3.153, 1.627, 4.079, 0.507, 'Margaret Addison Hall')
  for (const x of [1.237, 5.382, 9.433]) entry.box(x, 3.661, 1.962, 0.589, 0.068, 0.304, 0xffecbb, 6)
  entry.box(5.406, 0.014, 4.204, 10.814, 0.093, 8.496, 0xa8a59c, 5)
  for (const [x, z, X, Z] of [
    [406.4, -627.95, 409.5, -627.45],
    [409.5, -627.45, 413.1, -625.7],
    [413.1, -625.7, 414.1, -627.25],
    [416.2, -625.55, 418.1, -623.25],
    [418.1, -623.25, 419.7, -620.05],
  ]) {
    const f = wall(b, x, z, X, Z),
      len = Math.hypot(X - x, Z - z)
    curtain(f, len * 0.5, 1.955, 0.087, len, 3.226, Math.ceil(len / 1.297), 1, { frame: metal })
  }
  const court = wall(b, 414.1, -627.25, 416.2, -625.55)
  glassEntry(court, 1.351, 0.077, 0.152, 2.201, 2, { frame: metal })
  curtain(court, 1.351, 2.973, 0.138, 2.609, 0.914, 2, 1, { frame: metal })
  court.box(1.341, 3.366, 1.724, 4.379, 0.226, 4.861, 0x444948)
  court.box(1.341, 3.474, 1.747, 4.478, 0.131, 4.989, stone)
  labels.add(court, 1.353, 3.295, 4.241, 3.642, 0.48, 'Margaret Addison Hall')
  court.box(1.341, 0.014, 3.673, 5.722, 0.088, 7.639, 0xb1a89f, 5)
  const g = frame(b, 412.911, -619.219)
  g.box(-10.179, 0.017, -6.373, 17.521, 0.094, 5.456, 0xaba498, 5)
  // Footpaths trace the sequence of inset right angles in the quadrangle.
  const garden = frame(b, 394.84, -603.02, -0.017)
  for (const d of [0, 3.117, 6.298, 9.45]) {
    const w = 23.102 - d,
      h = 17.762 - d
    garden.box(w * 0.5, 0.008, d, w, 0.092, 1.165, 0xb3aca0, 5)
    garden.box(w, 0.008, d + h * 0.5, 1.167, 0.093, h + 1.177, 0xb3aca0, 5)
  }
  g.box(-8.53, 0.006, -0.067, 23.391, 0.091, 16.166, 0x918f87, 5)
  g.box(5.917, 0.012, 9.148, 5.937, 0.082, 27.116, 0xa4a195, 5, 0.257)
  // Highlights on the original masonry piers, within their survey boxes.
  for (let i = 0; i < 5; i++) {
    const x = 419.402 + i * 1.526,
      z = -615.198 + i * 5.911
    g.box(x - 412.911, 1.933, z + 619.219, 0.659, 3.673, 0.659, sill, 5, 0.253)
  }
  for (const [x, z] of [
    [429.25, -589.414],
    [434.903, -590.884],
  ])
    g.box(x - 412.911, 1.919, z + 619.219, 0.653, 3.781, 0.653, sill, 5, 0.253)
}
