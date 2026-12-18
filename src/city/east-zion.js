import { frame, TAU } from './geometry.js'
import { panel } from './curtain.js'
import { strip, wall, both, lancetPane, light } from './east-stone.js'
import {
  zionEast,
  zionWest,
  zionTransept,
  zionEastPiers,
  zionWestPiers,
  zionSouthPiers,
} from './east-access.js'

// The 18 corners retain survey 3996’s footprint and collision. Its
// extrusion was flat, so split the roofs at the valleys in the 2024
// orthoimage rather than placing the nave on the top of that block.
const brick = 0x765044,
  brickShade = 0x6d4538,
  stone = 0x847568,
  trim = 0xc6bca5
const slate = 0x555862,
  bronze = 0x483e36,
  iron = 0x292b29,
  lead = 0x394040
const glass = 0x2b3538,
  eave = 7.403
const outline = [
  [527.75, 253],
  [528.65, 253],
  [528.65, 251.85],
  [549.65, 252],
  [549.8, 275.75],
  [547, 275.8],
  [547.1, 286.6],
  [548, 286.6],
  [548, 292.2],
  [543.35, 292.25],
  [543.4, 293.3],
  [534.85, 293.35],
  [534.85, 292.55],
  [530.15, 292.6],
  [530.1, 285.85],
  [531.15, 285.85],
  [531.1, 272.8],
  [527.9, 272.8],
]

function peak(f, x, y, z, r, h, depth, trimmed = true) {
  for (const s of both) {
    const u = x + r * s
    f.quad([u, y, z], [x, h, z], [x, h, z - depth], [u, y, z - depth], slate, 4)
    f.box(u, y - 0.064, z - depth * 0.5, 0.132, 0.177, depth + 0.117, bronze)
    if (trimmed) strip(f, u, y, x, h, z + 0.038, 0.144, stone, 5)
  }
  f.tri([x - r, y - 0.033, z], [x + r, y - 0.033, z], [x, h, z], brick, 3)
  f.tri([x - r, y - 0.035, z - depth], [x + r, y - 0.035, z - depth], [x, h, z - depth], brick, 3)
  f.box(x, y - 0.047, z - 0.257, r * 2 + 0.053, 0.101, 0.537, bronze)
  f.box(x, h + 0.016, z - depth * 0.5, 0.131, 0.159, depth + 0.12, iron)
}
function naveRoof(f) {
  const top = (x) => 16.727 - (Math.abs(x) * 9.324) / 8.167
  // The centre bays step forward from the side doors.
  for (const s of both) {
    const z = s > 0 ? -1.061 : -0.761
    const x = 4.26 * s,
      u = 8.167 * s,
      h = top(x)
    for (const [p, q, v] of [
      [0, x, 0.026],
      [x, u, z],
    ]) {
      f.quad([p, eave - 0.038, v], [q, eave - 0.038, v], [q, top(q), v], [p, top(p), v], brick, 3)
      f.quad([p, top(p), v], [q, top(q), v], [q, top(q), -25.115], [p, top(p), -25.115], slate, 4)
      strip(f, p, top(p), q, top(q), v + 0.048, 0.207, brickShade, 3)
      strip(f, p, top(p) + 0.079, q, top(q) + 0.079, v + 0.063, 0.091, stone, 5)
    }
    f.quad([x, eave - 0.06, z], [x, eave - 0.06, 0.026], [x, h, 0.026], [x, h, z], brick, 3)
    f.box(x, h - 0.041, (z + 0.026) * 0.5, 0.146, 0.177, 0.14 - z, stone, 5)
    f.box(u, eave - 0.084, (-25.115 + z) * 0.5, 0.163, 0.207, 25.115 + z, bronze)
  }
  f.box(0, 16.788, -12.512, 0.168, 0.126, 25.176, iron)
}
// Cross to the tall east gable. The east transept stair
// faces south beneath its own small hipped return.
function crossing(g) {
  const ridge = 268.395,
    H = 16.677,
    a = 7.414
  for (const s of both) {
    const z = ridge + s * a,
      q = ridge + s * 3.908,
      h = H - ((H - eave) * 3.908) / a
    const p = 527.73,
      r = 549.93
    const A = [p, H, ridge],
      B = [r, H, ridge],
      C = [r, h, q],
      D = [p, h, q]
    g.quad(A, B, C, D, slate, 4)
    g.quad(D, C, [546.891, eave, z], [531.22, eave, z], slate, 4)
    for (const x of [p, r]) {
      const U = x === p ? 531.22 : 546.891
      if (x === p && s > 0) {
        // The west aisle narrows 3 metres earlier. Stop the valley
        // above its corner, never over the open service lane.
        const Q = [p, eave, 272.94],
          V = [U, eave, 272.94]
        g.tri([x, h, q], V, Q, 0x525763, 4)
        g.tri([x, h, q], [U, eave, z], V, slate, 4)
        g.box(0.5 * (x + U), eave - 0.064, 272.94, U - x, 0.161, 0.163, bronze)
      } else g.tri([x, h, q], [U, eave, z], [x, eave, z], 0x525763, 4)
      g.tri([x, h, q], [x, eave - 0.026, q], [x, eave - 0.026, ridge], brick, 3)
      g.tri([x, h, q], [x, H, ridge], [x, eave - 0.026, ridge], brick, 3)
      g.line([x, h, q], [x, H, ridge], 0.096, stone, 0.091, 5)
      g.line([x, h, q], [U, eave, z], 0.059, lead, 0.054, 5)
    }
    const low = s > 0 ? 531.136 : 527.724
    g.box((low + 549.93) * 0.5, eave - 0.064, z, 549.93 - low, 0.171, 0.177, bronze)
  }
  g.box(538.81, H + 0.012, ridge, 22.41, 0.134, 0.184, iron)
  for (const x of [527.73, 549.93]) {
    for (const z of [264.487, 272.303]) g.box(x, 11.805, z, 0.34, 0.259, 0.287, stone, 5)
  }
}
function northernRoof(b, g) {
  // Flat service court behind the side gables, wrapped in slate.
  const corners = [
    [527.59, eave, 264.19],
    [549.91, eave, 264.19],
    [549.91, eave, 251.66],
    [527.59, eave, 251.66],
  ]
  const high = [
    [530.78, 11.169, 263.05],
    [546.51, 11.169, 263.05],
    [546.51, 11.169, 255.23],
    [530.78, 11.169, 255.23],
  ]
  g.quad(...high, 0x696662, 4)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.quad(corners[i], corners[j], high[j], high[i], slate, 4)
    g.line(corners[i], high[i], 0.054, lead, 0.053, 5)
  }
  g.box(538.74, eave - 0.054, 251.66, 22.463, 0.161, 0.213, bronze)
  const east = wall(b, 549.676, 256.268, 549.65, 252)
  peak(east, 0, eave, 0.393, 4.502, 12.532, 4.667)
  const west = wall(b, 527.817, 261.72, 527.836, 264.71)
  for (const x of [-5.314, -1.685]) peak(west, x, eave, 0.211, 1.923, 10.124, 3.537)
  const north = wall(b, 549.65, 252, 528.65, 251.85)
  for (const x of [5.293, 11.525, 17.426]) peak(north, x, eave, 0.153, 2.079, 10.211, 3.545)
  g.box(543.31, 11.61, 259.663, 1.712, 0.882, 3.107, lead, 16)
  g.box(532.862, 11.56, 260.818, 2.141, 0.823, 1.885, 0x8a8071, 5)
}
function shell(b) {
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % outline.length]
    const f = wall(b, u, v, x, z),
      d = Math.hypot(u - x, z - v)
    panel(f, d * 0.5, eave * 0.5 - 0.018, 0, d, eave + 0.072, brick, 3)
    // The tall central windows extend above the side eaves.
    if (i !== 10 && i !== 7 && i !== 13)
      f.box(d * 0.5, eave - 0.057, 0.038, d + 0.224, 0.144, 0.475, brickShade, 3)
    f.box(d * 0.5, 0.287, 0.039, d + 0.018, 0.637, 0.168, stone, 2)
    f.box(d * 0.5, 0.596, 0.087, d + 0.034, 0.127, 0.208, 0x817568, 5)
  }
  const g = frame(b, 0, 0)
  naveRoof(frame(b, 539.11, 293.333, 0.00574))
  crossing(g)
  northernRoof(b, g)
  const side = frame(b, 548.02, 289.422, Math.PI * 0.5)
  const opposite = frame(b, 530.113, 289.216, -1.5782)
  peak(side, 0, eave, 0.111, 2.962, 11.74, 4.523)
  peak(opposite, 0, eave, 0.122, 3.531, 11.78, 5.121)
  // Chimney behind the College Street gable and the eastern door.
  g.box(545.824, 12.219, 291.372, 1.115, 10.506, 0.994, brick, 3)
  g.box(545.824, 17.452, 291.372, 1.275, 0.217, 1.154, brickShade, 3)
  g.box(545.824, 17.584, 291.372, 1.364, 0.103, 1.215, iron)
}

// Profile of a cut brick arch. The intermediate control is biased up
// the jamb so the very top comes to a point. Recessed glass, voussoirs
// and the splayed inner arris share their division into six segments.
function archCourse(b, f, x, spring, z, w, rise, t, d, hue, base = 0, fill = 0, segments = 6) {
  const r = w * 0.5
  for (const s of both) {
    const span = (i, offset, depth) => {
      const v = i / segments,
        q = 1 - v
      return [
        x + s * (r + offset) * (1 - v * v),
        spring + (rise + offset) * (1 - q * q - 0.486 * v * q),
        z + depth,
      ]
    }
    for (let i = 0; i < segments; i++) {
      const a = span(i, 0, 0),
        u = span(i + 1, 0, 0),
        c = span(i + 1, t, d),
        k = span(i, t, d)
      if (fill) f.tri([x, spring, z], a, u, fill, fill === glass ? 12 : 3)
      b.level = 1
      f.quad(a, u, c, k, i % 3 ? hue : hue === trim ? 0xae9a81 : brickShade, hue === trim ? 5 : 3)
      b.level = 2
      f.quad(c, k, [k[0], k[1], z - 0.027], [c[0], c[1], z - 0.027], brickShade, 3)
      b.level = 0
    }
    if (base < spring) {
      const u = x + s * r,
        v = x + s * (r + t)
      b.level = 1
      f.quad([u, base, z], [u, spring, z], [v, spring, z + d], [v, base, z + d], hue, 3)
      f.quad(
        [v, base, z + d],
        [v, spring, z + d],
        [v, spring, z - 0.031],
        [v, base, z - 0.031],
        brickShade,
        3,
      )
      b.level = 0
    }
  }
  if (fill) panel(f, x, (base + spring) * 0.5, z, w, spring - base, fill, fill === glass ? 12 : 3)
}

function circle(f, x, y, z, r, t, color, fill = false, n = 16) {
  const at = (i, d) => [x + Math.sin((i * TAU) / n) * d, y + Math.cos((i * TAU) / n) * d, z]
  for (let i = 0; i < n; i++) {
    const u = at(i, r),
      v = at(i + 1, r)
    f.quad(u, v, at(i + 1, r + t), at(i, r + t), color, 5)
    if (fill) f.tri([x, y, z], u, v, glass, 12)
  }
}
function rose(b, f, x, y, z, r) {
  circle(f, x, y, z, r, r * 0.178, brickShade, true)
  b.level = 1
  circle(f, x, y, z + 0.036, r * 0.833, r * 0.105, trim)
  b.level = 2
  for (let j = 0; j < 3; j++) {
    const t = (j * TAU) / 3,
      u = x + Math.sin(t) * r * 0.464,
      v = y + Math.cos(t) * r * 0.464
    circle(f, u, v, z + 0.045, r * 0.316, r * 0.101, trim, false, 10)
  }
  b.level = 0
}
function traceried(b, f, u, h, z, w, height, mullion = false) {
  const rise = 0.61 * w,
    t = w * 0.074
  lancetPane(b, f, u, h, z, w, height, { glass, trim, rise, t, depth: 0.141 })
  const y = h + height - rise - 0.196 * w
  b.level = 1
  circle(f, u, y, z + 0.083, w * 0.341, t, trim)
  if (mullion) {
    panel(f, u, (h + y) * 0.5 - w * 0.159, z + 0.079, w * 0.083, y - h - 0.33 * w, trim, 5)
    panel(f, u, h + 0.959, z + 0.08, w, 0.068, trim, 5)
  }
  for (const s of both) {
    strip(f, u, y - 0.343 * w, u + s * 0.5 * w, y - 0.812 * w, z + 0.073, t, trim, 5)
    strip(
      f,
      u + s * 0.323 * w,
      y - 0.153 * w,
      u + s * 0.482 * w,
      y + 0.041 * w,
      z + 0.068,
      t * 0.717,
      trim,
      5,
    )
  }
  b.level = 0
}
function cap(f, x, z, y, w, d, h) {
  // Wedge-shaped granite weatherings on the brick buttresses.
  const r = w * 0.5
  f.quad([x - r, y + h, z - d], [x + r, y + h, z - d], [x + r, y, z], [x - r, y, z], stone, 5)
  for (const s of both) f.tri([x + s * r, y, z], [x + s * r, y, z - d], [x + s * r, y + h, z - d], stone, 5)
  f.box(x, y - 0.059, z - d * 0.5, w, 0.125, d, 0x847667, 5)
}
function pier(f, x, z, h, w, d) {
  f.box(x, 0.293, z + d * 0.5, w + 0.065, 0.601, d + 0.126, stone, 2)
  const split = 0.397 * h
  f.box(x, 0.5 * split + 0.247, z + d * 0.5, w, split - 0.457, d + 0.064, brick, 3)
  f.box(x, (split + h) * 0.5, z + 0.317 * d, w, h - split, 0.711 * d, brick, 3)
  cap(f, x, z + d + 0.094, split, w + 0.074, d * 0.519, 0.277)
  cap(f, x, z + d * 0.723, h, w + 0.066, d * 0.709, 0.422)
}

function doorway(b, f, x, y, z, w, large = false) {
  const h = w * 0.994 + 0.704,
    t = w * 0.069
  const top = y + h,
    r = w * 0.5
  const shadow = 0x42332a,
    green = 0x1e4d3e,
    bead = 0x2d6052
  const rise = 0.638 * w
  // Pointed opening and double ring over the green doors. The upper
  // little circle is an actual glazed fanlight with four short cusps.
  archCourse(b, f, x, top, z + 0.034, w, rise, t, 0.121, trim, y, glass)
  archCourse(b, f, x, top, z + 0.079, w + t * 2, rise + t, 0.165, 0.122, brickShade, y, 0)
  if (large)
    archCourse(b, f, x, top, z + 0.112, w + t * 2 + 0.33, rise + t + 0.171, 0.143, 0.158, brick, y, 0)
  const edge = z + 0.146
  panel(f, x, top - 0.026, edge, w, 0.137, trim, 5)
  for (const s of both) {
    const u = x + s * w * 0.25
    f.box(u, y + h * 0.5, z + 0.083, w * 0.49, h, 0.132, green, 10)
    b.level = 1
    for (const a of [1, 3]) {
      const Y = y + a * h * 0.25
      panel(f, u, Y, z + 0.159, w * 0.327, h * 0.381, bead, 10)
      panel(f, u, Y, z + 0.168, w * 0.299, h * 0.361, green, 10)
    }
    f.quad(
      [x + s * r, y, z + 0.085],
      [x + s * r, top, z + 0.085],
      [x + s * (r + t), top, z + 0.166],
      [x + s * (r + t), y, z + 0.166],
      trim,
      5,
    )
    strip(f, x + s * r, top, x + s * r * 0.458, top + w * 0.227, edge, 0.101, trim, 5)
    b.level = 0
    const k = x + s * 0.097
    f.box(k, y + 1.037, z + 0.181, 0.114, 0.276, 0.056, shadow, 10)
    f.box(k, y + 1.114, z + 0.241, 0.041, 0.231, 0.049, 0xb29d62)
  }
  b.level = 1
  circle(f, x, top + 0.263 * w, edge + 0.009, 0.212 * w, 0.057 * w, trim, true)
  b.level = 0
  f.box(x, y + 0.029, z + 0.191, w + 0.149, 0.074, 0.495, stone, 5)
}
function landing(b, stair) {
  const s = stair,
    f = frame(b, s.x, s.z, s.a),
    base = s.h
  const big = s !== zionTransept
  doorway(b, f, 0, base, 0, big ? 1.869 : 1.329, big)
  for (const sign of both) {
    const u = sign * (s.w * 0.5 - 0.092),
      l = s.pad + 0.182
    for (const [z, h] of [
      [0.369, base],
      [l, base],
      [s.length, 0.188],
    ]) {
      f.post(u, h - 0.051, z, 0.024, 0.999, iron, 0.025, 5)
      f.post(u, h - 0.056, z, 0.052, 0.126, lead, 0.035, 5)
    }
    for (const h of [0.471, 0.939]) {
      f.line([u, base + h, 0.232], [u, base + h, l], 0.024, iron, 0.023, 5)
      f.line([u, base + h, l], [u, h + 0.188, s.length + 0.051], 0.024, iron, 0.023, 5)
    }
  }
}

// Pairs on the east elevation and single lancets to the west.
// The shallow dentils have no rear faces or separate draw calls.
function corbelTable(b, f, start, end, height = eave - 0.191) {
  const mid = (start + end) * 0.5,
    L = end - start
  f.box(mid, height, 0.084, L, 0.146, 0.237, brickShade, 3)
  b.level = 2
  const n = Math.floor(L / 0.303)
  for (let j = 0; j < n; j++) {
    const u = start + (L * (j + 0.5)) / n
    panel(f, u, height - 0.161, 0.163, 0.161, 0.261, brick, 3)
    f.quad(
      [u - 0.081, height - 0.293, 0.163],
      [u + 0.081, height - 0.293, 0.163],
      [u + 0.081, height - 0.314, 0],
      [u - 0.081, height - 0.314, 0],
      brickShade,
      3,
    )
  }
  b.level = 0
}
function aisles(b) {
  const east = wall(b, 547.1, 286.6, 547, 275.8)
  const west = wall(b, 531.1, 272.8, 531.15, 285.85)
  corbelTable(b, east, 0.017, 10.791)
  corbelTable(b, west, 0.021, 13.071)
  for (const z of zionEastPiers) pier(east, 286.6 - z, 0, 6.39, 0.67, 0.724)
  for (const z of zionWestPiers) pier(west, z - 272.8, 0, 6.39, 0.664, 0.723)
  for (const x of [1.604, 5.472, 9.144]) {
    for (const s of both)
      lancetPane(b, east, x + s * 0.652, 2.078, 0.014, 0.795, 3.183, {
        trim,
        glass,
        rise: 0.584,
        t: 0.071,
        depth: 0.123,
      })
    east.box(x, 1.944, 0.111, 2.471, 0.179, 0.321, stone, 5)
    east.box(x, 0.362, 0.155, 1.263, 0.264, 0.086, iron, 16)
  }
  for (const x of [1.318, 4.165, 6.087, 8.347, 10.353, 12.235]) {
    lancetPane(b, west, x, 1.959, 0.013, 0.821, 3.352, { trim, glass, rise: 0.61, t: 0.066, depth: 0.093 })
  }
  for (const [f, u] of [
    [east, 10.537],
    [west, 0.321],
    [west, 12.824],
  ]) {
    f.post(u, 0.292, 0.219, 0.067, 6.958, lead, 0.065, 6)
    f.line([u, 0.37, 0.219], [u, 0.164, 0.487], 0.069, lead, 0.069, 5)
    for (const h of [0.572, 3.91, 6.694]) f.box(u, h, 0.152, 0.174, 0.073, 0.277, bronze)
  }
  for (const [f, z] of [
    [frame(b, 548.02, 289.422, Math.PI * 0.5), 0.112],
    [frame(b, 530.113, 289.216, -1.5782), 0.123],
  ]) {
    // A single brick hood shelters the two lights at each porch end.
    archCourse(b, f, 0, 6.916, z + 0.008, 3.119, 1.739, 0.148, 0.153, brickShade, 3.09, 0x794c3f)
    for (const s of both) traceried(b, f, s * 0.761, 3.126, z + 0.032, 1.061, 4.581)
    f.box(0, 3.021, z + 0.066, 3.594, 0.167, 0.324, stone, 5)
    for (const s of both) {
      const u = s * (z > 0.12 ? 3.511 : 2.942)
      strip(f, 0, 11.726, u, eave, z + 0.141, 0.105, trim, 5)
      for (let j = 1; j <= 3; j++)
        f.box(u * j * 0.308, 11.676 - j * 1.333, z + 0.052, 0.198, 0.282, 0.212, stone, 5)
    }
  }
}

function southFacade(b) {
  const f = frame(b, 539.11, 293.333, 0.00574)
  for (const [X, Z] of zionSouthPiers) {
    const q = frame(b, X, Z - 0.404, 0.00574)
    pier(q, 0, 0, 10.941, 0.697, 0.771)
    q.box(0, 8.762, 0.361, 0.732, 4.343, 0.337, brick, 3)
    q.box(0, 10.818, 0.368, 0.851, 0.174, 0.442, stone, 5)
  }
  for (const s of both) {
    const x = 1.607 * s
    archCourse(b, f, x, 10.219, 0.061, 2.435, 1.556, 0.184, 0.205, brickShade, 4.231)
    traceried(b, f, x, 4.307, 0.072, 2.075, 7.259, true)
    for (const j of both)
      lancetPane(b, f, x + j * 0.53, 1.015, 0.014, 0.591, 1.751, {
        glass,
        rise: 0.429,
        t: 0.068,
        trim: stone,
      })
  }
  f.box(0, 4.164, 0.139, 7.709, 0.185, 0.373, stone, 5)
  f.box(0, 4.005, 0.082, 7.338, 0.182, 0.236, brickShade, 3)
  rose(b, f, 0, 13.438, 0.068, 0.927)
  for (const s of both) {
    const x = s * 4.193
    f.box(x, 11.467, 0.081, 0.361, 0.876, 0.364, brick, 3)
    f.box(x, 11.907, 0.076, 0.457, 0.18, 0.421, stone, 5)
  }
  f.box(0, 16.643, 0.05, 0.321, 0.351, 0.305, stone, 5)
  landing(b, zionEast)
  landing(b, zionWest)
}

function transept(b) {
  const outside = frame(b, 549.93, 268.395, Math.PI * 0.5)
  const rear = frame(b, 527.73, 268.395, -Math.PI * 0.5)
  for (const f of [outside, rear]) {
    panel(f, 0, 3.726, 0.012, 7.821, 7.412, brick, 3)
    f.box(0, 5.832, 0.113, 6.841, 0.208, 0.293, stone, 5)
    for (const s of both) {
      f.box(s * 3.623, 5.248, 0.005, 0.628, 10.576, 0.551, brick, 3)
      f.box(s * 3.666, 5.184, 0.092, 0.724, 0.201, 0.538, stone, 5)
      f.box(s * 3.642, 10.546, -0.004, 0.624, 0.164, 0.633, stone, 5)
      const x = 1.668 * s
      archCourse(b, f, x, 10.267, 0.048, 1.682, 1.051, 0.154, 0.103, brickShade, 5.981)
      traceried(b, f, x, 6.027, 0.071, 1.262, 4.977, true)
    }
    for (const x of [-1.796, 0, 1.796])
      lancetPane(b, f, x, 1.641, 0.033, 0.508, 2.276, {
        glass,
        rise: 0.364,
        t: 0.088,
        trim: stone,
        depth: 0.081,
      })
    rose(b, f, 0, 13.459, 0.079, 0.774)
    f.box(0, 0.399, 0.088, 7.537, 0.798, 0.297, stone, 2)
    f.box(0, 0.776, 0.119, 7.751, 0.117, 0.316, brickShade, 3)
  }
  const side = wall(b, 549.8, 275.75, 549.65, 252)
  lancetPane(b, side, 1.702, 1.944, 0.009, 0.873, 3.238, { trim, glass, t: 0.068 })
  const qp = wall(b, 547, 275.8, 549.8, 275.75)
  pier(qp, 2.563, 0, 5.945, 0.489, 0.668)
  landing(b, zionTransept)
  const pocket = wall(b, 527.9, 272.8, 531.1, 272.8)
  pier(pocket, 0.068, 0, 6.712, 0.582, 0.596)
  // The other spur is on the end of the nave wall.
  pier(pocket, 3.57, 0, 6.424, 0.619, 0.612)
  archCourse(b, pocket, 1.577, 3.213, 0.039, 2.062, 1.102, 0.091, 0.079, brickShade, 1.153, 0x764f3d)
  for (const x of [1.118, 2.041])
    lancetPane(b, pocket, x, 1.225, 0.063, 0.583, 2.094, { trim, glass, t: 0.063 })
}
function house(b, labels) {
  const east = wall(b, 549.8, 275.75, 549.65, 252)
  for (const x of [12.367, 16.341]) doorway(b, east, x, 0.115, 0, 1.295)
  east.box(13.191, 4.741, 0.141, 3.941, 0.181, 0.323, stone, 5)
  for (const x of [11.967, 12.943, 13.917, 14.892])
    lancetPane(b, east, x, 4.903, 0, 0.546, 1.727, { glass, t: 0.06, depth: 0.096, trim })
  const x = 19.819
  for (const s of both) {
    const u = x + s * 0.754
    for (const y of [1.381, 5.154]) {
      light(b, east, u, y, 0.013, 0.946, 2.018, 0, { trim, t: 0.095, d: 0.136, glass, split: 1 })
    }
  }
  archCourse(b, east, x, 7.679, 0.448, 2.741, 1.322, 0.154, 0.164, brickShade, 7.279, glass)
  for (const s of [-1, 0, 1])
    panel(east, x + 0.79 * s, 7.842 - s * s * 0.114, 0.506, 0.124, 1.092 - s * s * 0.198, trim, 5)
  east.box(x, 7.254, 0.278, 2.99, 0.161, 0.71, stone, 5)
  east.box(x, 5.121, 0.096, 2.913, 0.137, 0.316, stone, 5)
  labels.add(east, 13.691, 2.626, 0.214, 0.681, 0.317, '88', 'stone')
  // North elevation and service-yard returns. The pairs correspond
  // to the small cross-gables, with the loading door in the west bay.
  const north = wall(b, 549.65, 252, 528.65, 251.85)
  const west = wall(b, 527.75, 253, 527.9, 272.8)
  for (const [f, columns] of [
    [north, [2.152, 4.564, 6.073, 9.089, 12.167, 15.26, 17.938]],
    [west, [1.746, 3.428, 5.107, 7.913, 9.439]],
  ]) {
    for (const u of columns) {
      for (const y of [1.078, 4.477]) {
        light(b, f, u, y, 0, 0.814, 1.902, 0, { trim: stone, t: 0.074, d: 0.104, glass, split: 1 })
      }
    }
  }
  for (const u of [5.293, 11.525, 17.426])
    lancetPane(b, north, u, 7.507, 0.187, 0.674, 1.519, { glass, t: 0.066, trim, vent: true })
  for (const x of [3.398, 7.026])
    lancetPane(b, west, x, 7.628, 0.235, 0.653, 1.313, { glass, t: 0.06, trim, vent: true })
  north.box(19.496, 1.457, 0.157, 1.981, 2.899, 0.321, brickShade, 3)
  panel(north, 19.496, 1.383, 0.338, 1.717, 2.565, lead, 16)
}
export function zionChapel(b, labels) {
  shell(b)
  aisles(b)
  transept(b)
  southFacade(b)
  house(b, labels)
}
