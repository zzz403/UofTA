// Medical Sciences, facing King's College Circle. Components are grouped by
// sight line so the tower can stay on the skyline without the courtyard props.
import { frame } from './geometry.js'
import { seed } from './data.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { wall } from './south-trim.js'
import { rack, bench } from './streetlife.js'
import {
  deckY as deck,
  terrace,
  welcomeStairs,
  stairTower,
  canopyPosts,
  terraceBeds,
  plazaSculpture,
} from './welcome-path.js'

const stone = 0xc7bfb0,
  ash = 0xb6b4ab,
  light = 0xded9cf,
  seam = 0x777872,
  black = 0x282c30,
  steel = 0x8e9497
const floor = 0x8e9193

function paving(b) {
  // The same vertices define the map, reachability mask and visible risers.
  b.horizontal([terrace.flat().map((x) => x * 10)], deck, floor, [11, 0, 0, 0])
  for (let i = 0; i < terrace.length; i++) {
    const p = terrace[i],
      q = terrace[(i + 1) % terrace.length]
    if (p === welcomeStairs[0].outline[1] || p === welcomeStairs[1].outline[1]) continue
    const f = wall(b, ...q, ...p)
    f.box(0, deck * 0.5, 0, f.w + 0.015, deck, 0.115, ash, 5)
    f.box(0, deck - 0.028, 0.01, f.w + 0.016, 0.079, 0.285, light, 5)
  }
  for (const stair of welcomeStairs) {
    const { x, z, width, a, steps, rails } = stair
    const f = frame(b, x, z, a)
    for (const { v, to, y } of steps) {
      const run = to - v
      f.box(0, y * 0.5, (to + v) * 0.5, width, y, run + 0.005, ash, 5)
      f.quad(
        [-width / 2, y + 0.004, to],
        [width / 2, y + 0.004, to],
        [width / 2, y + 0.004, v],
        [-width / 2, y + 0.004, v],
        floor,
        11,
      )
      f.box(0, y - 0.008, to - 0.044, width + 0.026, 0.031, 0.099, light, 5)
      for (const s of [-1, 1])
        f.box(s * width * 0.5, y * 0.5 + 0.057, (to + v) * 0.5, 0.177, y + 0.114, run + 0.006, stone, 5)
      if (run < 1) f.box(0, y + 0.01, to - 0.1, width, 0.008, 0.026, black)
    }
    const hand =
      stair === welcomeStairs[0]
        ? [
            [-0.36, deck],
            [0.32, deck],
            [3.45, 0.192],
            [3.94, 0.125],
          ]
        : [
            [-0.27, deck],
            [1.89, deck],
            [3.56, 0.511],
            [8.54, 0.511],
            [9.89, 0.076],
            [10.31, 0.076],
          ]
    for (const u of rails) {
      for (let j = 0; j < hand.length; j++) {
        const [v, y] = hand[j]
        if (j) {
          const [t, h] = hand[j - 1]
          for (const k of [0.94, 0.59]) f.line([u, y + k, v], [u, h + k, t], k > 0.8 ? 0.033 : 0.021, steel)
        }
        if (j === 1 || j === hand.length - 1) continue
        f.post(u, y - 0.225, v, 0.031, 1.18, steel)
      }
      if (stair === welcomeStairs[1]) f.post(u, 0.38, 6, 0.031, 1.064, steel)
    }
  }
}

function relief(f, u, y, w, h, n) {
  f.box(u, y, 0, w, h, 0.421, ash, 5)
  for (let j = 0; j < n; j++) {
    const pitch = w / n,
      x = u - w / 2 + pitch * (j + 0.5)
    f.box(x, y, 0.236, pitch - 0.032, h - 0.034, 0.084, stone, 5)
    for (const dir of [-1, 1]) {
      const k = (j * 19 + (dir + 1) * 5) % 7
      const H = (0.32 + k * 0.037) * h
      const X = x + dir * pitch * 0.21
      f.box(X, y + dir * (h - H) * 0.5, 0.304, 0.29 * pitch, H, 0.136 + k * 0.014, k % 3 ? ash : light, 5)
      panel(f, X + 0.06, y - dir * H * 0.5, 0.28, 0.095 * pitch, h - H - 0.16, seam, 16)
    }
  }
}

function auditorium(b, labels) {
  // Macleod Auditorium has three blind precast returns to the west.
  // Its narrow two-storey windows, set behind deep fins, face the terrace.
  const roof = 15.24
  for (const [x, z, X, Z] of [
    [100.95, 72.85, 131.75, 87.1],
    [103.5, 87.1, 131.75, 93.45],
    [105.53, 93.45, 131.75, 99.51],
    [131.75, 75.78, 136.86, 99.51],
    [136.86, 94.86, 139.2, 99.51],
  ]) {
    b.box((x + X) / 2, roof * 0.5, (z + Z) / 2, X - x, roof, Z - z, stone, 0, 5)
    b.box((x + X) / 2, roof + 0.057, (z + Z) / 2, X - x + 0.157, 0.149, Z - z + 0.155, steel)
  }
  for (const [x, z, Z, n] of [
    [100.95, 72.85, 87.1, 7],
    [103.5, 87.1, 93.45, 3],
    [105.53, 93.45, 99.51, 3],
  ]) {
    const f = wall(b, x, z, x, Z)
    for (let i = 0; i < n; i++) {
      const w = f.w / n,
        u = (i + 0.5 - n / 2) * w
      f.box(u, roof * 0.5, 0.053, w - 0.022, roof - 0.03, 0.182, i % 3 ? 0xc9c1b1 : 0xc2b9ac, 5)
      for (const y of [2.4, 6.42, 10.53, 13.92]) panel(f, u, y, 0.15, w, 0.019, seam)
    }
    for (const y of [3.35, 10.42]) f.box(0, y, 0.179, 0.254, 0.192, 0.186, black)
    f.box(0, 3.303, 0.256, 0.21, 0.067, 0.104, 0xffdfa0, 6)
    if (n === 3) f.box(-f.w * 0.5 + 0.34, 8.1, 0.16, 0.482, 12.41, 0.132, black)
  }
  const f = wall(b, 105.53, 99.51, 139.2, 99.51)
  // A return behind the connector and the narrow entry from the walk.
  curtain(f, -12.224, deck + 1.61, 0.003, 7.147, 3.22, 5, 1, { frame: black })
  glassEntry(f, -12.28, deck, 0.06, 2.566, 2, { frame: steel })
  f.box(-14.69, deck + 2.038, 0.179, 1.84, 0.46, 0.086, 0x203953)
  labels.add(f, -14.69, deck + 2.038, 0.226, 1.77, 0.421, 'Macleod Auditorium')
  for (let j = 0; j < 16; j++) {
    const x = -7.418 + j * 1.246
    for (const y of [3.44, 7.642]) {
      panel(f, x, y, 0.038, 0.654, 2.89, black)
      panel(f, x, y, 0.048, 0.469, 2.83, 0x25373d, 14)
      f.box(x - 0.44, y, 0.34, 0.319, 3.046, 0.69, ash, 5)
      f.box(x + 0.428, y, 0.28, 0.186, 3.046, 0.564, light, 5)
      f.box(x, y - 1.45, 0.271, 0.743, 0.078, 0.592, stone, 5)
    }
  }
  for (let j = 0; j < 17; j++) panel(f, j * 1.96 - 15.92, 12.53, 0.031, 0.022, 5.37, seam)
  f.box(0, 10.032, 0.036, f.w, 0.093, 0.12, ash, 16)
  b.box(136.41, 3.014, 104.25, 7.12, 6.082, 9.67, ash, 0, 5)
  b.box(136.41, 6.081, 104.25, 7.33, 0.164, 9.83, steel)
  // The projection beside the sunken service court.
  b.box(140.09, 3.006, 104.25, 0.36, 6.037, 9.73, ash, 0, 5)
  const north = wall(b, 131.75, 72.84, 100.95, 72.84)
  for (let i = 0; i < 15; i++) {
    const u = ((i - 7) * north.w) / 15
    north.box(u, 7.615, 0.011, north.w / 15 - 0.027, 15.209, 0.165, i % 3 ? stone : 0xc3bbad, 5)
  }
  for (const y of [3.83, 7.66, 11.49]) panel(north, 0, y, 0.102, north.w, 0.026, seam)
  north.box(0, 1.14, 0.116, north.w, 2.28, 0.167, ash, 5)
}

// A visitor coming up either stair sees the through route before reaching
// the closed lobby doors. Clamp the suspension rods into the soffit.
function wayfinding(b, labels, f, ceiling, w, front, back) {
  const y = ceiling - 0.62
  for (const u of [-w * 0.37, w * 0.37]) {
    f.box(u, ceiling - 0.19, 0, 0.034, 0.39, 0.034, black)
    f.box(u, ceiling - 0.012, 0, 0.107, 0.033, 0.096, steel)
  }
  f.box(0, y, 0, w, 0.526, 0.106, 0x16365b)
  f.box(0, y - 0.264, 0, w + 0.009, 0.01, 0.11, steel)
  labels.add(f, 0, y, 0.058, w - 0.108, 0.482, front, 'foil')
  labels.add(f.local(0, 0, 0, Math.PI), 0, y, 0.058, w - 0.108, 0.482, back, 'foil')
}

function lobby(b, labels) {
  const threshold = 4.694
  // One continuous soffit over the public route, recessed walls behind it.
  b.box(96.81, threshold + 0.198, 105.09, 32.81, 0.396, 15.49, ash, 0, 5)
  b.box(96.81, 8.045, 105.79, 32.81, 6.221, 13.97, stone, 0, 5)
  b.box(96.81, 11.171, 105.79, 33.01, 0.172, 14.17, steel)
  for (const [x, z] of canopyPosts) {
    b.box(x, (threshold + deck) * 0.5, z, 0.539, threshold - deck + 0.02, 0.539, ash, 0, 5)
    b.box(x, deck + 0.108, z, 0.561, 0.216, 0.561, seam, 0, 5)
    b.box(x, threshold - 0.072, z, 0.671, 0.146, 0.671, stone, 0, 5)
  }
  for (let j = 0; j < 10; j++) {
    const x = 81.39 + 3.36 * j
    b.box(x, threshold - 0.01, 103.19, 0.019, 0.02, 11.36, seam)
    for (const z of [99.29, 104.96]) {
      b.box(x + 0.81, threshold - 0.064, z, 0.464, 0.131, 0.464, black)
      b.box(x + 0.81, threshold - 0.142, z, 0.368, 0.034, 0.368, 0xffe3ae, 0, 6)
    }
  }
  for (let j = 0; j < 4; j++) b.box(96.81, threshold - 0.014, 97.93 + 3.273 * j, 32.782, 0.022, 0.025, seam)
  wayfinding(b, labels, frame(b, 88.84, 103.54, Math.PI), threshold, 2.64, '←  Queen’s Park', '↖  Front Campus')
  wayfinding(
    b, labels, frame(b, 96.38, 103.46, Math.PI / 2), threshold, 3.16,
    'King’s College Circle  →', 'UTSU Welcome Path',
  )
  const f = wall(b, 105.55, 97.41, 80.43, 97.41)
  const g = f.local(0, 0, -1.377)
  g.box(0, 10.51, 0.121, f.w, 1.373, 0.389, stone, 5)
  labels.add(g, 0, 10.448, 0.327, 12.54, 0.742, 'Temerty Faculty of Medicine', 'letters')
  curtain(g, 0, 8.61, 0.031, f.w - 0.226, 2.11, 16, 1, { frame: black, bar: 0.089 })
  for (let i = 0; i < 6; i++) g.box((i - 2.5) * 4.168, 8.611, 0.178, 0.38, 2.307, 0.414, ash, 5)
  relief(f, 0, 6.043, f.w, 2.413, 24)
  f.box(0, 7.315, 0.072, f.w + 0.07, 0.163, 0.882, steel)
  const rear = wall(b, 108.56, 108.46, 80.43, 108.46)
  b.box(94.483, 2.881, 110.666, 28.161, 5.762, 4.41, 0x827e74, 0, 5)
  curtain(rear, 1.44, deck + 1.689, 0.073, 24.974, 3.371, 18, 1, { frame: steel, bar: 0.05 })
  glassEntry(rear, 0.488, deck, 0.201, 5.689, 4, { frame: steel, glass: 0x283943, h: 2.547 })
  rear.box(0.488, deck + 2.967, 0.257, 5.848, 0.414, 0.14, 0x173456)
  labels.add(rear, 0.488, deck + 2.967, 0.338, 4.35, 0.348, 'Medical Sciences Building', 'foil')
  // An abstract relief of cast blocks beside the doors.
  const random = seed(7021)
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 8; j++) {
      const h = 0.414,
        d = 0.126 + random() * 0.31
      rear.box(
        -12.65 + 0.422 * i,
        deck + 0.24 + j * 0.427,
        0.136 + d / 2,
        0.417,
        h,
        d,
        random() > 0.5 ? stone : ash,
        5,
      )
    }
  const end = wall(b, 80.48, 108.51, 80.48, 93.92)
  end.box(0, 6.997, 0.082, end.w, 14.041, 0.226, ash, 5)
  for (let i = 0; i < 8; i++) panel(end, -6.844 + i * 1.849, 7.02, 0.209, 0.024, 13.722, seam)
  glassEntry(end, 0.18, deck, 0.213, 1.993, 2, { frame: black })
  // The blind stair tower frames the west end of the entrance. It
  // projects far enough to conceal the old laboratory window returns.
  const [tx, tz, tw, td] = stairTower
  b.box(tx, 8.87, tz, tw, 17.74, td, ash, 0, 5)
  b.box(tx, 17.811, tz, tw + 0.133, 0.177, td + 0.154, steel)
  const stair = wall(b, tx + tw / 2, tz - td / 2, tx - tw / 2, tz - td / 2)
  const cheek = frame(b, tx + tw / 2, tz, Math.PI / 2)
  for (const u of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      cheek.box(u * td / 4, 2.213 + 4.43 * j, -0.037, td / 2 - 0.021, 4.402, 0.136, ash, 5)
  }
  for (let i = 0; i < 5; i++) {
    const u = ((i - 2) * stair.w) / 5
    for (let j = 0; j < 4; j++)
      stair.box(u, 2.213 + 4.43 * j, 0.024, stair.w / 5 - 0.022, 4.402, 0.171, i % 2 ? ash : 0xb9b7af, 5)
  }
  stair.box(-3.45, 3.16, 0.184, 0.719, 0.449, 0.102, 0x9d3832)
  labels.add(stair, -3.45, 3.16, 0.244, 0.57, 0.32, 'MS', 'foil')
  const side = wall(b, 113.215, 112.78, 113.215, 99.47)
  relief(side, 0, 6.04, side.w, 2.41, 14)
  curtain(side, 0, 8.611, 0.06, side.w - 0.341, 2.083, 8, 1, { frame: black })
  for (const v of [-5.895, -2.9, 0, 2.9, 5.895]) side.box(v, 8.678, 0.147, 0.29, 2.643, 0.359, ash, 5)
}

function court(b, labels) {
  const f = wall(b, 123.55, 112.722, 80.47, 112.722)
  // Close the two planes where the original survey was cropped behind
  // the lawn model. Their inside corner forms the café on the terrace.
  b.box(97.69, 8.462, 134.902, 34.461, 17.013, 44.29, ash, 0, 5)
  b.box(119.217, 8.462, 126.918, 8.66, 17.014, 28.356, stone, 0, 5)
  curtain(f, -14.118, 2.982, 0.053, 13.964, 3.75, 9, 1, { frame: steel, bar: 0.078 })
  glassEntry(f, -12, deck, 0.147, 2.68, 2)
  f.box(-14.221, 5.51, 0.438, 14.541, 1.462, 1.092, stone, 5)
  for (let j = 0; j < 9; j++) f.box(-20.48 + j * 1.585, 5.474, 1.012, 0.024, 1.39, 0.022, seam)
  for (const u of [-20.544, -14.52, -7.47]) f.box(u, 2.964, 0.465, 0.556, 3.756, 0.817, ash, 5)
  labels.add(f, -12, 5.47, 1.008, 3.475, 0.393, 'Medical Sciences', 'letters')
  for (const y of [8.524, 12.531]) {
    curtain(f, -16.37, y, 0.067, 8.464, 1.858, 6, 1, { frame: steel, bar: 0.076 })
    f.box(-16.37, y - 1.37, 0.213, 9.141, 0.858, 0.476, ash, 5)
  }
  const east = wall(b, 123.61, 141.15, 123.61, 112.75)
  east.box(0, 8.49, 0.051, east.w, 17.041, 0.297, ash, 5)
  for (let j = 0; j < 13; j++) panel(east, -13.12 + j * 2.168, 11.381, 0.205, 0.027, 11.045, seam)
  curtain(east, 0, 2.913, 0.224, 26.72, 3.57, 20, 1, { frame: steel })
  for (let i = -3; i <= 3; i++) east.box(i * 4.335, 2.985, 0.343, 0.392, 3.756, 0.691, ash, 5)
  east.box(0, 5.063, 0.348, east.w, 0.723, 0.796, light, 5)
  for (const z of [122.3, 135.2]) b.box(124.261, 4.58, z, 0.491, 0.269, 0.466, 0xffe2b2, 0, 6)
  const link = wall(b, 161.53, 146.46, 150.21, 146.46)
  link.box(0, 3.064, 0.043, 11.392, 6.13, 0.234, stone, 5)
  curtain(link, -1.5, 2.871, 0.183, 6.681, 3.45, 5, 1, { frame: black })
  glassEntry(link, -0.63, deck, 0.232, 2.374)
  link.box(0, 5.274, 5.168, 11.581, 0.273, 10.476, ash, 5)
  link.box(8.256, 5.274, 7.594, 4.956, 0.273, 5.71, ash, 5)
  // Finish the severed survey windows with the raised link's own
  // spandrel and sill, on both sides of the bridge.
  for (const face of [wall(b, 161.71, 146.56, 161.71, 136.13), wall(b, 145.3, 136.13, 145.3, 141.12)]) {
    face.box(0, 7.433, 0, face.w, 4.46, 0.42, 0xb39b7f, 7)
    face.box(0, 5.425, 0.132, face.w + 0.086, 0.571, 0.492, ash, 5)
    face.box(0, 9.663, 0.16, face.w + 0.073, 0.19, 0.511, stone, 5)
    const bays = Math.round(face.w / 2.63)
    for (let i = 0; i < bays; i++) {
      const u = ((i + 0.5) / bays - 0.5) * face.w
      curtain(face, u, 7.459, 0.226, 1.553, 2.229, 2, 3, { frame: black, bar: 0.059 })
      face.box(u, 6.284, 0.299, 1.781, 0.139, 0.392, light, 5)
      face.box(u, 8.715, 0.216, 1.758, 0.17, 0.242, stone, 5)
    }
  }
  for (const x of [-4, 0, 4])
    for (const z of [1.85, 7.65]) {
      link.box(x, 5.076, z, 0.532, 0.097, 0.327, black)
      link.box(x, 5.018, z, 0.493, 0.021, 0.279, 0xffe3b8, 6)
    }
  link.box(8.1, 5.055, 7.671, 0.532, 0.143, 0.327, black)
  link.box(8.1, 4.98, 7.671, 0.493, 0.021, 0.279, 0xffe3b8, 6)
  wayfinding(b, labels, frame(b, 158.32, 141.19, Math.PI / 2), 5.138, 3.18, 'UTSU Welcome Path', '↑  Queen’s Park')
  const back = wall(b, 145.4, 136.177, 161.48, 136.177)
  back.box(0, 2.69, 0.042, back.w, 5.38, 0.171, 0xb09a7e, 7)
  for (const x of [-6.14, -3.01, 0, 3.01, 6.14]) {
    curtain(back, x, 3.28, 0.16, 1.51, 2.077, 2, 3, { frame: black })
    back.box(x, 2.161, 0.226, 1.8, 0.174, 0.294, stone, 5)
  }
  back.box(-4.83, 3.177, 0.384, 2.231, 0.532, 0.087, 0x18365a)
  labels.add(back, -4.83, 3.177, 0.436, 2.133, 0.49, 'Queen’s Park  →', 'foil')
}

export function medicalTerrace(b, labels) {
  paving(b)
  lobby(b, labels)
  auditorium(b, labels)
  court(b, labels)
}

export function medicalTower(b) {
  // The exposed north ends have deep, ribbed precast panels with
  // paired recessed lights. Leave the surveyed rooftop equipment above.
  const face = wall(b, 150.372, 141.017, 123.524, 141.017)
  b.box(95.872, 27.383, 146.648, 30.921, 26.599, 11.173, ash, 0, 5)
  for (const f of [face, wall(b, 123.524, 141.006, 80.4, 141.006)]) {
    const court = f === face
    const n = court ? 8 : 13
    f.box(0, court ? 22.871 : 28.7, 0, f.w, court ? 35.041 : 22.921, 0.416, ash, 5)
    if (court) {
      curtain(f, 0, 3.014, 0.201, f.w - 0.177, 3.705, 19, 1, { frame: steel })
      glassEntry(f, 9.976, deck, 0.278, 2.528)
      for (let i = -2; i <= 2; i++) f.box(i * 5.277, 3.288, 0.376, 0.649, 4.39, 0.684, stone, 5)
      f.box(0, 5.603, 0.451, f.w, 1.295, 1.077, light, 5)
    }
    for (let i = 0; i < n; i++) {
      const pitch = f.w / n,
        x = (i + 0.5 - 0.5 * n) * pitch
      for (let j = court ? 0 : 3; j < 7; j++) {
        const y = 7.72 + 4.001 * j
        f.box(x, y, 0.196, pitch - 0.024, 3.97, 0.165, stone, 16)
        // Above the ground floor the projecting fins already frame each
        // opening. Omit the backs and ends of the recessed metal strips.
        panel(f, x, y, 0.288, 2.172, 1.934, steel)
        panel(f, x, y, 0.301, 2.07, 1.83, 0x3e5360, 14, 1)
        b.level = 1
        panel(f, x, y, 0.326, 0.048, 1.882, steel)
        b.level = 0
        for (const d of [-1, 1]) {
          f.box(x + 1.182 * d, y, 0.367, 0.193, 2.456, 0.34, light, 5)
          f.box(x + d * 0.843, y + 1.441, 0.389, 0.301, 0.789, 0.341, ash, 5)
          f.box(x + d * 0.398, y - 1.465, 0.411, 0.262, 0.814, 0.429, ash, 5)
        }
      }
    }
    curtain(f, 0, 34.923, 0.226, f.w - 0.241, 1.39, n * 2, 1, { frame: black })
    relief(f, 0, 38.096, f.w, 4.091, n * 2)
    f.box(0, 40.286, 0.103, f.w + 0.23, 0.301, 0.733, light, 5)
  }
}

function bed(b, x, z, w, d, y) {
  const f = frame(b, x, z, 0, y)
  f.box(0, 0.148, 0, w, 0.296, d, ash, 5)
  f.box(0, 0.309, 0, w - 0.17, 0.055, d - 0.17, 0x4f6343, 9)
  const random = seed(Math.round(x * 1207))
  for (let i = 0; i < Math.round(w * d * 1.14); i++) {
    const u = (random() - 0.5) * (w - 0.76),
      v = (random() - 0.5) * (d - 0.76)
    const r = 0.341 + random() * 0.212,
      h = 0.214 + random() * 0.328
    f.post(u, 0.297, v, r, h, random() > 0.38 ? 0x476733 : 0x394f35, r * 0.793, 6, 9)
  }
}

// A low-poly interpretation of the twisted concrete marker in Temerty Plaza.
// Join tapered fins to a common centre, with thickness at both exposed edges.
function plaza(b) {
  const f = frame(b, ...plazaSculpture, 0.48)
  f.post(0, 0.029, 0, 0.773, 0.123, seam, 0.764, 16, 5)
  for (let j = 0; j < 3; j++) {
    const section = (i) => {
      const t = i / 14,
        a = (j * 2 * Math.PI) / 3 + t * 2.79
      const c = Math.cos(a),
        s = Math.sin(a)
      const v = (r, h, w) => [r * c - s * w, 0.14 + t * (5.031 + h), r * s + c * w]
      const r = 0.633 + 0.142 * Math.sin(t * 4.8) + 0.176 * t
      return [v(0.084, 0, -0.089), v(0.084, 0, 0.089), v(r, 0.831, 0.077), v(r, 0.831, -0.077)]
    }
    let old = section(0)
    for (let i = 1; i <= 14; i++) {
      const fresh = section(i)
      for (let k = 1; k < 4; k++) {
        const l = (k + 1) % 4
        f.quad(old[k], old[l], fresh[l], fresh[k], k === 2 ? stone : ash, 5)
      }
      old = fresh
    }
    f.quad(...old, light, 5)
  }
  f.post(0, 0.112, 0, 0.139, 5.084, ash, 0.135, 8, 5)
}

export function terraceGarden(b) {
  plaza(b)
  for (const garden of terraceBeds) bed(b, ...garden, deck)
  for (const z of [114.183, 117.219, 120.255, 123.291]) bench(frame(b, 132.282, z, -Math.PI / 2, deck))
  for (const x of [120.63, 123.78]) bench(frame(b, x, 104.393, 0, deck))
  const grate = frame(b, 126.043, 105.385, 0, deck)
  grate.post(0, 0.004, 0, 0.673, 0.015, black, 0.673, 24)
  for (let j = 0; j < 16; j++) {
    const g = grate.local(0, 0.026, 0, (j * Math.PI) / 8)
    g.box(0, 0, 0.422, 0.042, 0.009, 0.423, seam)
  }
  for (let j = 0; j < 5; j++) rack(frame(b, 93.62, 76.43 + j * 1.664, Math.PI / 2, 0.055))
}
