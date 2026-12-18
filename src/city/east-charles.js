import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { both, iron, railings, wall } from './east-stone.js'
import { bader } from './east-access.js'

const metal = 0x4d4e49,
  slab = 0xccc8ba,
  soffit = 0x655544,
  glass = 0x2c3c45
const slate = [0x686868, 0x877665, 0x9f8e7a, 0x8e806b, 0x92826b, 0x937b5d, 0x786c57, 0x696361, 0x978069]

// Closely spaced narrow panes between pale structural fins contrast
// with the broad, nearly windowless masonry walls around the stage.
function lobby(f, w, n, y, h, d = 0.331) {
  const dx = w / n
  panel(f, w * 0.5, y + h * 0.5, 0.062, w, h, 0x23272a)
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) * dx
    panel(f, u, y + h * 0.5, 0.086, dx - 0.115, h - 0.052, j % 2 ? glass : 0x33434b, 14)
    f.box(u, y + h * 0.5, 0.127, 0.046, h, 0.087, metal)
  }
  for (let i = 0; i <= n; i++) {
    f.box(i * dx, y + h * 0.5, 0.172, 0.23, h, 0.281, metal)
    f.box(i * dx, y + h * 0.5, d * 0.5 + 0.138, 0.18, h + 0.033, d, slab, 5)
  }
  for (const v of [0.018, 0.344, 0.689, 0.989]) f.box(w * 0.5, y + h * v, 0.158, w, 0.046, 0.096, metal)
  f.box(w * 0.5, y + h - 0.033, 0.211, w + 0.286, 0.284, 0.627, slab, 5)
  f.box(w * 0.5, y + h + 0.097, 0.212, w + 0.334, 0.069, 0.643, metal)
}

function screen(b, f, w, h) {
  const n = Math.round(w / 0.614),
    m = Math.round(h / 0.501)
  panel(f, w * 0.5, h * 0.5, 0.062, w, h, 0x49433f)
  b.level = 1
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const stone = slate[Math.abs(Math.trunc(Math.sin(5 * i + 41 * j) * 5368)) % 9]
      panel(f, ((i + 0.5) * w) / n, ((j + 0.5) * h) / m, 0.075, w / n - 0.009, h / m - 0.009, stone, 4)
    }
  b.level = 0
  f.box(w * 0.5, h + 0.023, -0.118, w + 0.057, 0.061, 0.464, metal)
}

export function baderTheatre(b, labels) {
  const s = bader,
    n = frame(b, s.x, s.z, s.a)
  railings(n, s)
  // The shallow porch is already present in the aerial mesh. Its back wall
  // steps almost three metres in above it. Keep this reveal open.
  n.box(0, 3.592, 0.79, 4.17, 0.132, 1.794, soffit, 10)
  n.box(0, 3.735, 1.618, 4.521, 0.283, 0.117, metal)
  for (const i of [-1.371, 0, 1.371]) n.box(i, 3.512, 1.091, 0.151, 0.035, 0.151, 0xffebb5, 6)
  panel(n, 0, 2.076, 0.056, 3.987, 2.927, 0x212327)
  glassEntry(n, 0, s.h, 0.109, 3.776, 4, { frame: 0x68513a, mat: 0xae9774, glass: 0x272a2b })
  curtain(n, 0, 3.238, 0.129, 3.786, 0.521, 4, 1, { frame: metal, glass: 0x37352c })
  lobby(wall(b, 378.171, -529.294, 375.27, -529.342), 2.902, 2, 3.924, 5.927, 0.137)
  const wing = wall(b, 373.905, -536.244, 373.85, -529.26)
  wing.box(3.49, 1.586, -0.135, 6.993, 3.176, 0.314, 0x655c51, 4)
  screen(b, wing, 6.996, 3.193)
  screen(b, wall(b, 374.15, -529.255, 374.195, -536.244), 6.989, 3.193)
  const north = wall(b, 393.54, -531.05, 381.71, -531.15)
  lobby(north, 11.812, 5, 2.408, 7.429)
  curtain(north, 5.889, 1.413, 0.04, 11.69, 2.273, 10, 1, { frame: metal, glass: 0x343d41 })
  north.box(5.93, 2.447, 0.263, 11.83, 0.29, 0.801, slab, 5)
  north.box(5.96, 0.461, 0.31, 10.694, 0.96, 0.752, slab, 5)
  for (let i = 0; i < 9; i++) {
    north.box(1.198 + i * 1.184, 1.105, 0.312, 1.161, 0.39, 0.534, i % 2 ? 0x435132 : 0x58613b)
  }
  const corner = wall(b, 381.744, -533.05, 378.15, -533.1)
  corner.box(1.798, 11.431, -1.969, 3.71, 0.102, 4.13, metal)
  corner.box(1.797, 0.285, 0.099, 3.619, 0.6, 0.251, 0x979389, 5)
  const sign = wall(b, 405.54, -531.81, 393.54, -531.912)
  corner.box(1.819, 2.107, 0.111, 2.762, 0.412, 0.154, metal)
  labels.add(corner, 1.816, 2.106, 0.211, 2.606, 0.304, 'Isabel Bader Theatre', 'stone')
  sign.box(5.896, 5.331, 1.097, 4.635, 0.659, 0.161, slab, 5)
  sign.box(5.909, 4.535, 1.108, 4.804, 0.21, 0.198, metal)
  curtain(sign, 5.924, 2.232, 1.075, 4.57, 4.343, 4, 2, { frame: metal, glass })
  glassEntry(sign, 5.913, 0.067, 1.247, 3.811, 4, { frame: metal, mat: slab })
  labels.add(sign, 5.884, 5.331, 1.183, 4.382, 0.478, 'ISABEL BADER THEATRE', 'stone')
  // Two-storey glass turns both corners of the south foyer.
  lobby(wall(b, 376.173, -503.987, 383.85, -503.951), 7.689, 4, 0.171, 9.357)
  lobby(wall(b, 376.086, -509.781, 376.051, -504.095), 5.672, 3, 0.171, 9.357)
  const rear = wall(b, 387.371, -503.61, 389.351, -503.581)
  glassEntry(rear, 0.997, 0.051, 0.127, 1.828, 2, { frame: metal, mat: slab, hood: 1.472 })
  const side = wall(b, 411.582, -507.158, 411.836, -531.034)
  side.box(11.817, 0.25, 0.077, 23.779, 0.51, 0.207, 0x777570, 5)
  for (const u of [2.474, 19.264]) {
    side.box(u, 1.261, 0.156, 2.307, 2.497, 0.164, metal)
    for (const d of both) {
      side.box(u + d * 0.513, 1.231, 0.27, 0.999, 2.293, 0.11, 0x64645f, 5)
      side.box(u + d * 0.117, 1.04, 0.359, 0.057, 0.441, 0.093, slab)
    }
  }
}

const red = 0x774839,
  timber = 0x55382d,
  green = 0x586c69,
  seal = 0x8c8680
function brickWing(b, f, w, n) {
  const spacing = w / n
  panel(f, w * 0.5, 7.103, 0.051, w, 14.274, red, 3)
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) * spacing
    for (const [y, h] of [
      [2.294, 3.548],
      [7.131, 3.455],
      [11.794, 3.415],
    ]) {
      curtain(f, u, y, 0.067, spacing - 0.314, h, 2, 1, {
        frame: timber,
        glass: (j + Math.floor(y)) % 4 ? glass : 0x435656,
      })
      f.box(u - spacing * 0.25, y - h * 0.187, 0.166, spacing * 0.42, 0.066, 0.104, timber)
      f.box(u, y - h * 0.5, 0.197, spacing - 0.296, 0.125, 0.284, timber)
      if (y > 3) f.box(u, y - h * 0.5 - 0.557, 0.118, spacing - 0.151, 1.037, 0.218, 0xc8bda7, 5)
    }
  }
  for (let i = 0; i <= n; i++) {
    const u = i * spacing
    f.box(u, 6.957, 0.406, 0.443, 14.029, 0.907, red, 3)
    f.box(u, 13.727, 0.839, 0.235, 0.211, 1.794, slab, 5)
  }
  f.box(w * 0.5, 13.988, 0.712, w + 0.775, 0.296, 2.323, timber, 10)
  f.box(w * 0.5, 14.161, 0.711, w + 0.873, 0.144, 2.391, metal)
  f.box(w * 0.5, 4.192, 0.853, w + 0.56, 0.214, 1.785, green)
  f.box(w * 0.5, 4.272, 1.793, w + 0.459, 0.162, 0.106, 0x839693)
  for (let i = 0; i < n * 2; i++) {
    const u = (i + 0.5) * spacing * 0.5
    panel(f, u, 4.799, 1.713, spacing * 0.5 - 0.047, 0.971, 0x536d73, 1)
    f.box(i * spacing * 0.5, 4.806, 1.763, 0.063, 1.084, 0.081, green)
  }
  f.box(w * 0.5, 5.343, 1.757, w + 0.227, 0.075, 0.101, green)
  glassEntry(f, spacing * 1.5, 0.062, 0.272, 2.157, 2, { frame: timber, glass: 0x292724, mat: 0xa29278 })
}

function tiles(b, f, w, n) {
  // Narrow stone rails flank the panels. The vertical joints line up
  // with the dark reveals of the upper punched windows.
  const dx = w / (n * 2),
    h = 15.828
  panel(f, w * 0.5, h * 0.5, 0.034, w, h, seal)
  const tone = [0xd1caba, 0xc7c0b1, 0xcec7ba, 0xd2ccbd, 0xc3bbae]
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < n * 2; i++) {
      panel(
        f,
        (i + 0.5) * dx,
        ((j + 0.5) * h) / 8,
        0.05,
        dx - 0.029,
        h / 8 - 0.023,
        tone[(i * 3 + j * 11 + i * j) % 5],
        5,
      )
    }
  for (let i = 1; i < n; i++) f.box(i * dx * 2, 9.908, 0.072, 0.149, 11.871, 0.109, 0xb8b0a0, 5)
  f.box(w * 0.5, 15.857, -0.016, w + 0.247, 0.153, 0.429, metal)
  f.box(w * 0.5, 0.47, 0.069, w + 0.122, 0.975, 0.181, slab, 5)
}

function stoneFront(b, f, w, n, corner, entry = false) {
  tiles(b, f, w, n)
  const dx = w / n
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * dx
    for (const y of [7.556, 12.476]) {
      if (y < 10 && i < corner) continue
      const ww = dx * 0.54
      curtain(f, u, y, 0.106, ww, 2.937, 2, 1, { frame: metal, glass, bar: 0.051, depth: 0.116 })
      for (const s of both) f.box(u + s * (ww / 2 + 0.057), y, 0.161, 0.122, 3.003, 0.212, 0xb5ae9f, 5)
      f.box(u, y + 1.516, 0.158, ww + 0.212, 0.087, 0.245, seal, 5)
      f.box(u, y - 1.502, 0.167, ww + 0.24, 0.091, 0.306, slab, 5)
    }
  }
  curtain(f, w * 0.5, 2.555, 0.146, w, 3.101, n * 2, 1, { frame: metal, glass })
  f.box(w * 0.5, 4.382, 0.184, w + 0.538, 0.649, 0.685, 0xd2c8b9, 5)
  if (corner) {
    const width = corner * dx
    curtain(f, width * 0.5, 7.438, 0.147, width, 3.587, corner * 2, 1, { frame: metal, glass })
    f.box(width * 0.5, 9.338, 0.117, width + 0.307, 0.152, 0.586, 0xbdb4a5, 5)
    f.box(width * 0.5, 5.492, 0.218, width + 0.272, 0.355, 0.608, 0xbdb4a5, 5)
  }
  if (entry) glassEntry(f, w * 0.5, 0.044, 0.273, 2.277, 2, { frame: metal, hood: 1.461 })
}

export function goldringCentre(b, labels) {
  const old = wall(b, 386.858, -561.054, 411.524, -561.25)
  brickWing(b, old, 24.646, 7)
  const end = wall(b, 374.679, -555.775, 386.862, -559.75)
  end.box(6.418, 7.901, 0.085, 12.872, 15.864, 0.328, red, 3)
  end.box(6.418, 15.85, 0.193, 12.932, 0.158, 0.427, timber)
  for (const y of [2.221, 6.752, 11.286]) {
    curtain(end, 4.855, y, 0.303, 6.975, 2.828, 5, 1, { frame: timber, glass })
    end.box(4.855, y - 1.458, 0.381, 7.161, 0.184, 0.483, slab, 5)
  }
  const entrance = frame(b, 413.246, -561.846, 0)
  entrance.box(-0.792, 8.927, 0.171, 1.827, 17.983, 1.371, red, 3)
  entrance.box(-0.792, 17.981, 0.171, 1.863, 0.147, 1.45, 0x60423d)
  curtain(entrance, 4.528, 7.994, 0.048, 9.043, 15.749, 8, 4, {
    frame: 0x2c3437,
    glass: 0x35505a,
    bar: 0.077,
    depth: 0.216,
    slab: 0.267,
    cap: true,
  })
  glassEntry(entrance, 6.201, 0.068, 0.342, 3.737, 4, { frame: 0x77746a, mat: slab, glass: 0x232c30 })
  entrance.box(5.065, 3.747, 1.886, 8.221, 0.822, 3.924, metal)
  entrance.box(5.064, 3.761, 3.816, 8.236, 0.696, 0.224, slab, 5)
  entrance.box(5.061, 3.352, 1.878, 8.164, 0.152, 3.824, soffit, 10)
  for (let i = 0; i < 5; i++) entrance.box(1.856 + i * 1.601, 3.26, 2.686, 0.647, 0.039, 0.129, 0xffe5af, 6)
  entrance.post(2.612, 0.031, 3.316, 0.086, 3.377, 0x9c8b67)
  labels.add(entrance, 5.147, 3.767, 3.951, 4.905, 0.462, 'GOLDRING STUDENT CENTRE', 'stone')
  // The pale wing turns the corner with two bands of wraparound glass.
  stoneFront(b, frame(b, 422.276, -554.825, 0), 13.449, 5, 2)
  stoneFront(b, wall(b, 422.281, -561.817, 422.276, -554.825), 6.988, 3, 2)
  const east = wall(b, 435.72, -554.842, 435.67, -585.729)
  stoneFront(b, east, 15.842, 6, 2)
  const bay = east.local(15.874, 0, 0)
  tiles(b, bay, 14.985, 6)
  curtain(bay, 3.764, 8.549, 0.137, 6.412, 11.902, 4, 3, { frame: metal, glass: 0x465a5b })
  glassEntry(bay, 3.783, 0.064, 0.31, 2.418, 2, { frame: metal, hood: 1.687 })
  for (const y of [2.357, 7.526, 12.262])
    curtain(bay, 10.981, y, 0.149, 4.331, 2.898, 3, 1, { frame: metal, glass })
  stoneFront(b, wall(b, 435.664, -585.75, 422.274, -585.7), 13.382, 5, 0, true)
}
