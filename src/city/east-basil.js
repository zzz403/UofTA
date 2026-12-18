import { frame, TAU } from './geometry.js'
import { panel } from './curtain.js'
import { pointed } from './gothic.js'
import { basilEast, basilWest, odette, nave, sidePiers, southPiers } from './east-access.js'
import {
  both,
  brick,
  bronze,
  buttress,
  cap,
  copper,
  cross,
  dormer,
  iron,
  lancetPane,
  light,
  railings,
  slate,
  stone,
  strip,
} from './east-stone.js'

const rightAngle = Math.PI * 0.5
const tracery = 0x524a42
const sandstone = 0xbba383
const oak = 0x4d3526
const brass = 0xb59259

// Stone oculi and the circles within the tracery all share the same
// construction. Diameters and radii are in the local wall plane.
function ring(f, x, y, z, r, t, colour = tracery, n = 25, fill = 0) {
  const at = (j, r) => [x + r * Math.sin((j * TAU) / n), y + r * Math.cos((j * TAU) / n), z]
  for (let i = 0; i < n; i++) {
    f.quad(at(i, r), at(i + 1, r), at(i + 1, r + t), at(i, r + t), colour)
    if (fill) f.tri([x, y, z], at(i, r), at(i + 1, r), fill, 12)
  }
}

function glassWheel(b, f, u, y, z, r, n, centre, metal = tracery) {
  ring(f, u, y, z, r, r * 0.062, metal, 32)
  ring(f, u, y, z + 0.002, r * centre, 0.048 * r, metal, 20, 0x5e6663)
  b.level = 1
  for (let j = 0; j < n; j++) {
    const a = (TAU * j) / n
    const x = Math.sin(a) * r,
      Y = Math.cos(a) * r
    strip(f, u + x * centre, y + Y * centre, u + x, y + Y, z + 0.003, 0.049 * r, metal)
  }
  b.level = 0
}

// A wooden door with a glazed pointed tympanum. Different compositions
// survive at the two church doors and at the Odette Hall vestibule.
export function parishDoor(b, labels, stair) {
  const { x, z, a, h } = stair
  const f = frame(b, x, z, a)
  const west = stair === basilWest,
    house = stair === odette
  const width = house ? 1.812 : west ? 2.492 : 2.813
  const r = width * 0.5
  const spring = h + (house ? 2.247 : 2.764)
  const rise = house ? 1.259 : 1.61 * r
  const depth = house ? 0.083 : 0.263
  const col = house ? 0x756455 : stone
  // Splayed archivolts. The outer moulding extends to a brick hood.
  lancetPane(b, f, 0, h, depth, width, rise + spring - h, {
    rise,
    t: 0.121,
    depth: 0.218,
    trim: col,
    glass: 0x242631,
  })
  if (!house) {
    pointed(f, 0, spring, depth + 0.291, r + 0.124, rise + 0.124, 0.113, 0.377, sandstone, 18)
    pointed(f, 0, spring, depth + 0.32, r + 0.243, rise + 0.243, 0.066, 0.411, cap, 18)
  }
  for (const s of both) {
    if (!house) {
      f.box(s * (r + 0.225), (h + spring) * 0.5, depth + 0.092, 0.269, spring - h, 0.434, sandstone, 5)
      for (const w of [0.109, 0.236]) {
        f.post(s * (r + w), h, depth + 0.276, 0.059, spring - h, w > 0.174 ? stone : cap, 0.052, 7, 5)
      }
      f.box(s * (r + 0.183), spring - 0.058, depth + 0.233, 0.392, 0.125, 0.264, col, 5)
    }
    const w = r - 0.044,
      u = s * r * 0.5
    f.box(u, (h + spring) * 0.5 - 0.013, depth + 0.067, w, spring - h - 0.063, 0.074, oak, 10)
    for (let i = 1; i <= 6; i++) {
      panel(f, u + (i / 7 - 0.5) * w, (h + spring) * 0.5, depth + 0.113, 0.014, spring - h - 0.104, 0x2b201c)
    }
    for (const y of [h + 0.413, spring - 0.462]) {
      f.box(u, y, depth + 0.137, w * 0.955, 0.061, 0.058, bronze)
      for (let i = 0; i < 5; i++) panel(f, u + (i - 2) * w * 0.195, y, depth + 0.17, 0.024, 0.024, brass)
    }
    for (const j of both) {
      f.box(u + j * w * 0.459, (h + spring) * 0.5, depth + 0.142, 0.076, spring - h, 0.076, 0x3d281f, 10)
      if (!house)
        strip(
          f,
          u + s * w * 0.392,
          (h + spring) * 0.5,
          u - s * w * 0.402,
          (h + spring) * 0.5 + j * w * 0.593,
          depth + 0.139,
          0.051,
          0x724e36,
        )
    }
    f.box(s * 0.153, h + 1.101, depth + 0.148, 0.098, 0.273, 0.034, bronze)
    f.post(s * 0.148, h + 0.969, depth + 0.205, 0.023, 0.273, brass)
    for (const y of [0.969, 1.238]) f.box(s * 0.148, h + y, depth + 0.182, 0.043, 0.052, 0.086, brass)
    if (!house) {
      glassWheel(b, f, s * r * 0.557, spring + r * 0.397, depth + 0.137, r * 0.347, 6, 0.186, 0x5c5752)
      b.level = 1
      ring(f, s * r * 0.282, spring + r * 0.911, depth + 0.141, r * 0.238, 0.036, 0x4d5055, 15)
      b.level = 0
    }
  }
  if (!house) glassWheel(b, f, 0, spring + r * 0.969, depth + 0.146, r * 0.363, 8, 0.27, 0x635852)
  if (house) glassWheel(b, f, 0, spring + 0.489, depth + 0.128, 0.396, 6, 0.247, 0x765f4c)
  f.box(0, spring - 0.03, depth + 0.161, width, 0.121, 0.15, bronze)
  f.box(0, (h + spring) * 0.5, depth + 0.148, 0.059, spring - h, 0.051, 0x301d14, 10)
  // Pendant lantern anchored at the apex, with a warm inner diffuser.
  const Y = spring + rise + 0.251
  f.box(0, Y + 0.17, depth + 0.281, 0.062, 0.063, 0.786, iron)
  f.post(0, Y - 0.042, depth + 0.67, 0.029, 0.241, iron)
  f.post(0, Y - 0.493, depth + 0.67, 0.161, 0.461, 0xe6d1ab, 0.137, 6, 6)
  for (let j = 0; j < 6; j++) {
    const angle = (TAU * j) / 6
    f.post(
      Math.sin(angle) * 0.144,
      Y - 0.514,
      depth + 0.67 + Math.cos(angle) * 0.144,
      0.018,
      0.488,
      iron,
      0.017,
      4,
    )
  }
  for (const y of [Y - 0.52, Y - 0.045]) f.post(0, y, depth + 0.67, 0.174, 0.059, iron, 0.164, 6)
  if (house) {
    labels.add(f, 1.619, 2.092, 0.168, 1.024, 0.228, 'Odette Hall', 'stone')
  } else if (!west) {
    // Paired fabric banners hang against the piers, clear of the door.
    for (const s of both) {
      const X = s * 2.216
      f.box(X, 4.612, 0.81, 0.972, 0.044, 0.042, bronze)
      panel(f, X, 3.102, 0.817, 0.778, 2.985, s > 0 ? 0x263953 : 0x722933)
      for (const y of [1.673, 4.473]) panel(f, X, y, 0.821, 0.786, 0.095, 0xebc278)
      panel(f, X, 3.367, 0.826, 0.446, 0.073, 0xe1c696)
      panel(f, X, 3.23, 0.83, 0.068, 0.775, 0xf6dfaf)
      labels.add(f, X, 2.358, 0.838, 0.748, 0.209, s < 0 ? 'St. Basil’s' : '1856', 'stone')
    }
  }
  railings(f, stair)
}

function portalGable(b, labels, flight) {
  const west = flight === basilWest
  const { x, z, a } = flight
  const f = frame(b, x, z, a)
  const r = west ? 3.002 : 2.181,
    base = west ? 11.646 : 6.576,
    top = west ? 15.473 : 9.568
  f.box(0, 0.5 * base, 0.081, r * 2, base, 0.339, brick, 7)
  f.tri([-r, base, 0.25], [r, base, 0.25], [0, top, 0.25], brick, 7)
  for (const s of both) {
    const x = s * r
    f.quad([x, base, 0.25], [0, top, 0.25], [0, top, -0.17], [x, base, -0.17], slate, 4)
    f.line([x, base, 0.273], [0, top, 0.273], 0.096, west ? stone : iron, 0.096, 5)
    buttress(b, f, x, 0.014, base + 0.043, west ? 0.743 : 0.902, 0.693)
    if (!west) {
      f.tri(
        [x - 0.5, base - 0.008, 0.811],
        [x + 0.5, base - 0.008, 0.811],
        [x, base + 0.736, 0.811],
        sandstone,
        5,
      )
      for (const k of both)
        f.quad(
          [x + k * 0.5, base, 0.825],
          [x, base + 0.774, 0.825],
          [x, base + 0.774, -0.125],
          [x + k * 0.5, base, -0.125],
          copper,
          8,
        )
    }
  }
  if (west) {
    lancetPane(b, f, 0, 7.316, 0.256, 0.882, 3.708, { rise: 0.632 })
    f.box(0, 6.667, 0.306, 5.291, 0.168, 0.247, sandstone, 5)
  }
  ring(f, 0, top - 1.538, 0.268, 0.304, 0.078, stone, 19, 0xa99376)
  cross(f, 0, top, 0.23, west ? 1.051 : 0.693, 0.069)
  parishDoor(b, labels, flight)
}

function southFront(b, f) {
  // Infilled lancets and the large circular motif on the gable.
  for (const s of both) {
    for (const u of [1.863, 3.382]) {
      lancetPane(b, f, u * s, 3.057, 0.058, 0.936, 2.686, { blind: true, trim: sandstone })
      light(b, f, u * s, 0.283, 0.084, 0.733, 1.18, 0, { vent: true, t: 0.068, d: 0.131 })
    }
    for (const u of [0.829, 2.468])
      lancetPane(b, f, u * s, 7.073, 0.062, 0.969, 4.804, { blind: true, trim: sandstone })
    f.line([s * 6.284, 17.091, 0.092], [0, 23.131, 0.092], 0.111, stone, 0.111, 5)
    f.box(s * 3.212, 1.036, 0.043, 6.417, 2.016, 0.122, 0xa39a88, 2)
  }
  for (const y of [2.042, 5.871, 6.749, 12.246])
    f.box(0, y, 0.118, 10.475, 0.155, 0.316, y === 5.871 ? sandstone : stone, 5)
  for (let i = 0; i < 4; i++) {
    const u = southPiers[i]
    buttress(b, f, u, 0.008, i === 2 ? 6.132 : i === 0 ? 14.837 : 16.238, i === 2 ? 0.703 : 0.882, 0.716)
  }
  const R = 3.532
  lancetPane(b, f, 0, 12.492, 0.094, 2 * R, 6.164, {
    rise: 5.273,
    trim: sandstone,
    t: 0.246,
    depth: 0.387,
    glass: 0x41525b,
  })
  pointed(f, 0, 13.383, 0.632, R + 0.303, 5.576, 0.151, 0.554, stone, 24)
  glassWheel(b, f, 0, 15.167, 0.201, 2.461, 4, 0.231)
  for (const s of both) {
    f.box(s * (R + 0.377), 12.963, 0.231, 0.148, 0.921, 0.841, stone, 5)
    f.box(s * (R + 0.377), 13.381, 0.263, 0.361, 0.144, 0.841, cap, 5)
  }
  for (const x of [-0.892, 0, 0.892]) {
    const h = x === 0 ? 1.423 : 1.052
    lancetPane(b, f, x, 19.866, 0.068, 0.324, h, { trim: stone, t: 0.079, vent: true })
  }
  cross(f, 0, 23.065, 0.041, 1.002, 0.087, bronze)
}

// The city roof mesh gives one apex and four eaves. Build the broach
// transition, the vents, and the seams of the eight copper planes.
function spire(b, t) {
  const shape = [
    [23.944, 3.096, 2.978],
    [24.654, 2.84, 2.236],
    [26.361, 2.346, 1.374],
    [28.793, 1.984, 0.822],
    [35.276, 1.082, 0.448],
    [44.846, 0.109, 0.045],
  ]
  const flank = (s, j, k) => {
    const [y, d, w] = shape[j]
    return k === 0 ? [w * s, y, d] : [d * s, y, w]
  }
  for (let i = 0; i < 4; i++) {
    const f = t.local(0, 0, 0, i * rightAngle)
    for (let j = 1; j < shape.length; j++) {
      const A = flank(-1, j - 1, 0),
        B = flank(1, j - 1, 0),
        C = flank(1, j, 0),
        D = flank(-1, j, 0)
      f.quad(A, B, C, D, i % 2 ? 0x6e9c8d : copper, 8)
      f.quad(B, flank(1, j - 1, 1), flank(1, j, 1), C, i % 2 ? 0x527d6f : 0x578578, 8)
      for (const s of both) f.line(flank(s, j - 1, 0), flank(s, j, 0), 0.049, 0x426859, 0.035, 3, 8)
      const n = Math.ceil((C[1] - B[1]) / 1.144)
      b.level = 1
      const mix = (P, Q, k) => P.map((q, index) => q + (Q[index] - q) * k)
      for (let k = 0; k < n; k++) {
        const l = mix(A, D, k / n),
          r = mix(B, C, k / n)
        const e = mix(flank(1, j - 1, 1), flank(1, j, 1), k / n)
        const lift = (P) => [P[0], P[1] + 0.044, P[2]]
        f.quad(l, r, lift(r), lift(l), 0x425f5a, 8)
        f.quad(r, e, lift(e), lift(r), 0x384a48, 8)
      }
      b.level = 0
    }
    // Four dormer-like openings set into the spreading foot of the spire.
    f.box(0, 25.247, 2.436, 1.366, 2.814, 1.089, 0xbfae94, 7)
    f.tri([-0.683, 26.654, 2.979], [0.683, 26.654, 2.979], [0, 28.573, 1.957], copper, 8)
    for (const s of both) {
      const X = s * 0.747
      f.quad([X, 26.654, 3.041], [0, 28.659, 2.034], [0, 28.659, 1.794], [X, 26.654, 1.794], copper, 8)
      f.line([X, 26.654, 3.041], [0, 28.659, 2.034], 0.046, 0x41625a, 0.046, 4)
    }
    lancetPane(b, f, 0, 24.065, 2.98, 0.667, 2.379, { vent: true, t: 0.081, trim: stone })
    f.box(0, 35.363, 1.067, 0.713, 0.726, 0.158, iron)
    b.level = 1
    for (let j = 0; j < 4; j++) panel(f, 0, 35.057 + j * 0.19, 1.192, 0.763, 0.041, 0x688f85, 8)
    b.level = 0
  }
  t.post(0, 44.761, 0, 0.217, 0.266, bronze, 0.208, 8)
  cross(t, 0, 44.988, 0, 1.256, 0.094, bronze)
}

function campanile(b, f) {
  const tower = f.local(8.744, 0, -2.838)
  for (const [i, d] of [2.888, 2.862, 2.923, 2.857].entries()) {
    const g = tower.local(0, 0, 0, i * rightAngle).local(0, 0, d)
    const partial = i === 2 || i === 3
    for (const y of [12.063, 15.543, 21.687, 23.542, 23.852]) {
      if (partial && y < 16) continue
      g.box(0, y, 0.034, 5.822, y > 23 ? 0.174 : 0.123, 0.33, stone, 5)
    }
    if (!partial) {
      for (const u of [-1.378, -0.462, 0.462, 1.378])
        lancetPane(b, g, u, 12.39, 0.008, 0.607, 2.956, { trim: sandstone, blind: Math.abs(u) > 1, t: 0.083 })
    }
    for (const s of both) {
      const u = s * 0.947
      // Paired belfry lights with louvres and small openings in the head.
      lancetPane(b, g, u, 15.942, 0.006, 1.447, 5.253, { trim: sandstone, vent: true, rise: 1.283, t: 0.144 })
      const y = 19.994
      b.level = 1
      for (const k of both) ring(g, u + k * 0.25, y, 0.138, 0.178, 0.054, stone, 9)
      ring(g, u, y + 0.367, 0.139, 0.204, 0.063, stone, 10)
      b.level = 0
      if (i === 0 || i === 2) {
        const X = s * 2.423
        const base = i === 0 ? 0 : 15.943
        g.box(X, (base + 20.054) * 0.5, 0.079, 0.777, 20.054 - base, 0.511, brick, 7)
        g.box(X, 20.054, 0.121, 0.852, 0.181, 0.622, sandstone, 5)
        if (!i) {
          g.box(X, 6.227, 0.239, 0.878, 12.426, 0.768, brick, 7)
          g.box(X, 12.488, 0.245, 0.994, 0.179, 0.884, sandstone, 5)
          g.box(X, 0.446, 0.284, 0.907, 0.898, 0.876, 0xa19179, 2)
        }
      }
    }
    if (i === 0) {
      for (const y of [2.123, 7.927])
        lancetPane(b, g, 0, y, 0.026, 1.165, 3.665, { trim: sandstone, blind: true, t: 0.154 })
      g.box(0, 6.563, 0.093, 4.905, 0.193, 0.314, sandstone, 5)
    }
  }
  spire(b, tower)
}

function naveWalls(b, f) {
  // The two long walls are not symmetrical. The east aisle gives way
  // to the attached Odette Hall range after three pairs of windows.
  const west = f.local(-8.663, 0, 0, -rightAngle)
  const east = f.local(5.959, 0, 0, rightAngle)
  for (const d of sidePiers) buttress(b, west, -d, 0.01, 12.744, 0.762, 0.572)
  for (const [side, L, H] of [
    [west, -51.157, 16],
    [east, 18.768, 17],
  ]) {
    side.box(L * 0.5, 0.327, 0.032, Math.abs(L), 0.68, 0.168, 0x938978, 2)
    side.box(L * 0.5, H - 0.121, 0.044, Math.abs(L) + 0.144, 0.261, 0.362, iron)
    side.box(L * 0.5, H + 0.026, 0.048, Math.abs(L) + 0.199, 0.063, 0.47, 0x6f6a67)
  }
  const bays = (side, at) => {
    for (const d of at) {
      for (const s of both) {
        const X = d + s * 0.766
        lancetPane(b, side, X, 5.159, 0.036, 1.039, 5.602, { rise: 1.004, t: 0.135, trim: sandstone })
        light(b, side, X, 0.553, 0.064, 0.861, 1.283, 0, { split: 1, frame: iron, trim: 0x918675 })
      }
    }
  }
  bays(west, [-10.077, -15.397, -20.773, -26.247, -31.594, -37.117, -42.505])
  bays(east, [8.398, 12.919, 16.684])
  for (const d of [6.184, 10.63, 15.208, 18.131]) buttress(b, east, d, 0.014, 13.118, 0.631, 0.553)
  for (const d of [12.491, 21.752, 30.432, 39.831]) dormer(b, west, -d, 16.653, -2.581, 1.737, 2.511, 3.381)
  for (const d of [11.731, 37.336]) dormer(b, east, d, 17.249, -0.203, 1.935, 2.561)
  f.box(0, 23.006, -25.556, 0.151, 0.134, 51.164, iron)
  // The far end of the chancel occupies the east garden behind the hall.
  const apse = f.local(8.771, 0, 0, rightAngle)
  for (const d of [41.378, 46.088, 50.628]) buttress(b, apse, d, 0.026, 12.694, 0.63, 0.484)
  bays(apse, [43.658, 48.352])
  const end = f.local(0, 0, -51.283, Math.PI)
  end.box(0, 0.419, 0, 17.363, 0.839, 0.191, stone, 2)
  for (const s of both) {
    end.line([s * 6.345, 17.056, 0.086], [0, 23.069, 0.086], 0.094, stone, 0.094, 5)
    buttress(b, end, s * 6.831, 0.025, 14.652, 0.837, 0.78)
  }
  for (let i = -2; i <= 2; i++)
    lancetPane(b, end, 1.933 * i, 5.761, 0.054, 1.344, 9.985 - Math.abs(i) * 1.011, { t: 0.15 })
  for (const [u, h] of [
    [-0.794, 16.664],
    [0.794, 16.664],
    [0, 18.016],
  ]) {
    b.level = 1
    ring(end, u, h, 0.164, 0.638, 0.119, stone, 21, 0x283745)
    glassWheel(b, end, u, h, 0.169, 0.527, 6, 0.208)
  }
  cross(end, 0, 23.047, 0, 0.933, 0.075)
}

export function stBasil(b, labels) {
  const f = frame(b, nave.x, nave.z, nave.a)
  southFront(b, f)
  campanile(b, f)
  portalGable(b, labels, basilEast)
  portalGable(b, labels, basilWest)
  naveWalls(b, f)
}

// Low stone outbuilding beside the west stair, surveyed as one small
// rectangle. The shell already supplies the pitched roof.
export function westLodge(b) {
  const f = frame(b, 597.9, -334.45, -0.26837)
  panel(f, 0, 1.283, 0.04, 2.687, 2.571, 0x383b3b)
  for (let k = 0; k < 6; k++) {
    f.box(0, 0.222 + k * 0.416, 0.071, 2.611, 0.392, 0.038, 0xa2a2a1)
  }
  for (const side of both) {
    f.box(side * 1.406, 1.307, 0.058, 0.197, 2.646, 0.215, 0x978a76, 2)
    f.box(side * 1.673, 1.444, 0.021, 0.361, 2.876, 0.185, 0x958a78, 2)
    f.line([side * 2.236, 3.153, 0.149], [0, 4.821, 0.149], 0.106, 0x8d826c, 0.106, 5)
  }
  const point = (i, t, v) => [
    (1.313 + t) * Math.cos((Math.PI * i) / 17),
    2.561 + (0.491 + t) * Math.sin((Math.PI * i) / 17),
    v,
  ]
  for (let i = 0; i < 17; i++) {
    f.tri([0, 2.561, 0.037], point(i, 0, 0.037), point(i + 1, 0, 0.037), 0x36424c, 1)
    f.quad(
      point(i, 0, 0.194),
      point(i, 0.225, 0.194),
      point(i + 1, 0.225, 0.194),
      point(i + 1, 0, 0.194),
      i % 2 ? 0x80756b : 0x8e8478,
      2,
    )
    f.quad(point(i, 0, 0.194), point(i, 0, 0), point(i + 1, 0, 0), point(i + 1, 0, 0.194), 0x665e54, 2)
  }
  f.box(0, 2.57, 0.083, 2.683, 0.075, 0.107, iron)
  f.box(0, 2.818, 0.082, 0.038, 0.512, 0.064, iron)
  f.box(0, 3.584, 0.098, 0.723, 0.178, 0.207, 0x555b5c)
}
