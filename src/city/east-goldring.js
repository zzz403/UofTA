import { frame } from './geometry.js'
import { glassEntry, curtain, panel } from './curtain.js'
import { both, strip, wall } from './east-stone.js'
import { goldringCourt } from './east-access.js'

const rim = 0x23262b,
  slat = 0x4b4d51,
  edge = 0x626666,
  alloy = 0x767f80
const shade = 0x171c20,
  light = 0xc5c4bf,
  fascia = 0x2d3236
const glass = 0x304550,
  brace = 0x96a4a2
const roof = 19.924
// Surveyed vertices of the raised glass cantilever, from the south
// lobby to the north entrance on Devonshire Place.
const profile = [
  [0, 11.445],
  [11.747, 0.188],
  [26.102, 0.188],
  [45.457, 3.017],
  [57.769, 3.017],
  [63.342, 11.445],
]
const W = 63.342,
  top = profile[0][1]
const interpolate = (a, c, x) => a[1] + ((x - a[0]) * (c[1] - a[1])) / (c[0] - a[0])
function lowAt(x) {
  const i = profile.findIndex((p) => p[0] >= x)
  return i <= 0 ? top : interpolate(profile[i - 1], profile[i], x)
}

function louvres(b, f, u, y, v, w, h, n = 0, dense = false) {
  const dx = w / Math.max(1, n),
    x0 = u - w * 0.5,
    y0 = y - h * 0.5
  panel(f, u, y, v, w, h, rim)
  const rows = Math.ceil(h / (dense ? 0.132 : 0.187))
  b.level = 1
  for (let j = 0; j < rows; j++) {
    const a = y0 + ((j + 0.5) * h) / rows
    panel(f, u, a, v + 0.029, w, dense ? 0.039 : 0.046, j % 4 === 2 ? 0x4c5153 : slat)
    if (j % 4 === 1)
      f.quad(
        [x0, a + 0.029, v + 0.031],
        [x0 + w, a + 0.029, v + 0.031],
        [x0 + w, a + 0.078, v + 0.076],
        [x0, a + 0.078, v + 0.076],
        0x353a3c,
        5,
      )
  }
  b.level = 0
  if (n) for (let j = 0; j <= n; j++) f.box(x0 + j * dx, y, v + 0.087, 0.07, h + 0.044, 0.155, shade)
}

// Each diagonal is a steel tube visible through the outer skin. The
// face and shaded edge sample the same environment as the adjacent glass.
function truss(f, x, y, u, h) {
  strip(f, x - 0.187, y, u - 0.187, h, 0.173, 0.334, 0x485657, 1)
  strip(f, x, y, u, h, 0.18, 0.456, brace, 1)
  strip(f, x + 0.089, y, u + 0.089, h, 0.186, 0.156, 0xabb6b0, 1)
}

function glassBelly(b, f) {
  for (let j = 1; j < profile.length; j++) {
    const [x, a] = profile[j - 1],
      [u, c] = profile[j]
    const p = (X, Y) => [X, Y, 0.061]
    // Use a single triangle at each point of the hanging facade.
    if (j === 1) f.tri(p(x, a), p(u, c), p(u, top), 0x36545e, 14)
    else if (j === profile.length - 1) f.tri(p(x, a), p(u, c), p(x, top), 0x36545e, 14)
    else f.quad(p(x, a), p(u, c), p(u, top), p(x, top), 0x37535e, 14)
    strip(f, x, a, u, c, 0.349, 0.313, shade)
    strip(f, x, a + 0.188, u, c + 0.188, 0.352, 0.122, alloy)
    // Dark folded metal edges turn back 2.75 m to the ground-level glass.
    f.quad([x, a, 0.336], [u, c, 0.336], [u, c, -2.782], [x, a, -2.782], fascia, 5)
    f.quad([x, a - 0.173, 0.344], [u, c - 0.173, 0.344], [u, c, 0.344], [x, a, 0.344], shade)
  }
  const dx = W / 18
  for (let i = 1; i < 17; i++) {
    const a = dx * i,
      c = dx * (i + 1)
    const y = i % 2 ? top : lowAt(a) + 0.243
    const z = i % 2 ? lowAt(c) + 0.243 : top
    truss(f, a, y, c, z)
  }
  for (let i = 0; i < 52; i++) {
    const x = (W * i) / 52 + 0.58,
      y = lowAt(x),
      h = top - y - 0.232
    if (h < 0.15) continue
    panel(f, x, y + h * 0.5 + 0.208, 0.222, 0.041, h + 0.061, 0x3b4548)
    if (i % 4 === 0) f.box(x, y + h * 0.5 + 0.142, 0.272, 0.067, h + 0.031, 0.107, 0x384344)
  }
  // A strip is terminated at the actual sloped perimeter, keeping the
  // trim above the doorways and off the exposed soffits.
  for (let j = 0; j < 9; j++) {
    const y = 1.284 + j * 1.252
    let left = W,
      right = 0
    for (let i = 1; i < profile.length; i++) {
      const a = profile[i - 1],
        c = profile[i]
      if (y < Math.min(a[1], c[1])) continue
      if (y >= a[1]) left = Math.min(left, a[0])
      if (y >= c[1]) right = Math.max(right, c[0])
      if ((y - a[1]) * (y - c[1]) < 0) {
        const x = a[0] + ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1])
        left = Math.min(left, x)
        right = Math.max(right, x)
      }
    }
    if (right > left) panel(f, (right + left) * 0.5, y, 0.241, right - left, 0.049, 0x3f4545)
  }
  for (const [a, c, y, z] of [
    [11.697, 25.876, 1.301, 1.301],
    [25.876, 45.473, 1.301, 4.117],
    [45.473, 58.117, 4.117, 4.117],
  ]) {
    strip(f, a, y, c, z, 0.278, 0.146, 0x5f7975, 1)
    strip(f, a, y - 0.406, c, z - 0.406, 0.27, 0.637, 0x617872, 1)
  }
}

function elevation(b) {
  const g = wall(b, -65.797, -587.95, -65.552, -651.303)
  glassBelly(b, g)
  // Ribbed dark bands wrap one narrow strip of horizontal glazing.
  louvres(b, g, 31.714, 12.953, 0.149, W + 0.086, 3.047, 33, true)
  const cap = g.local(-0.621, 0, 0.697)
  louvres(b, cap, 34.025, 18.072, 0.034, 68.231, 3.851, 35, true)
  louvres(b, cap, 5.271, 15.32, 0.037, 10.621, 1.686, 6)
  curtain(cap, 39.421, 15.309, 0.093, 57.818, 1.523, 28, 1, {
    frame: rim,
    glass: 0x414953,
    bar: 0.085,
    low: true,
  })
  cap.box(34.099, 19.945, 0.014, 68.539, 0.139, 0.351, shade)
  cap.box(34.043, 14.472, -0.279, 68.423, 0.111, 0.888, shade)
  cap.box(34.067, 16.103, 0.154, 68.299, 0.105, 0.346, edge)
  const recess = g.local(0, 0, -2.752)
  // These portals connect directly to the forecourt. Fill the short
  // strip between the base-map paving and the measured door line.
  for (const [x, w] of [
    [5.732, 11.218],
    [54.332, 17.446],
  ]) {
    recess.box(x, 0.016, 1.796, w, 0.094, 3.714, 0xb6b2ab, 5)
    const panels = Math.round(w / 1.836)
    for (let i = 0; i < panels; i++)
      recess.box(x + w * (i / panels - 0.5), 0.065, 1.799, 0.029, 0.006, 3.667, 0x88847f)
  }
  curtain(recess, 31.63, 5.672, 0.092, 63.041, 11.119, 31, 3, {
    frame: rim,
    glass: 0x263338,
    bar: 0.079,
    low: true,
  })
  // Both lobby doors are centred on openings in the sloping facade.
  for (const x of [2.812, 60.532]) {
    glassEntry(recess, x, 0.071, 0.274, 3.948, 4, { frame: alloy, mat: alloy, h: 2.561 })
    recess.box(x, 3.011, 0.334, 4.758, 0.432, 0.261, slat, 5)
    recess.box(x, 2.745, 0.281, 4.874, 0.204, 0.352, edge)
    for (const k of both) recess.box(x + 2.384 * k, 1.379, 0.218, 0.19, 2.791, 0.314, rim)
    for (let i = 0; i < 3; i++) {
      const U = x - 1.382 + 1.382 * i
      const low = lowAt(U)
      if (low < 3.271) continue
      recess.box(U, low - 0.134, 1.358, 0.151, 0.046, 0.381, 0xffdda4, 6)
    }
  }
  // The northern service wing is a separate volume on the survey.
  const end = wall(b, -64.937, -651.553, -64.857, -669.398)
  louvres(b, end, 8.899, 6.997, 0.078, 17.865, 13.916, 10)
  curtain(end, 8.94, 8.9, 0.182, 17.572, 1.695, 9, 1, { frame: fascia, glass, bar: 0.076 })
  glassEntry(end, 8.978, 0.049, 0.243, 2.135, 2, { frame: alloy, h: 2.401 })
  const south = wall(b, -98.851, -587.476, -65.2, -587.35)
  louvres(b, south, 16.83, 17.317, 0.112, 33.729, 5.299, 17)
  curtain(south, 16.794, 12.429, 0.134, 33.473, 4.106, 17, 1, { frame: rim, glass, bar: 0.112 })
  louvres(b, south, 14.823, 6.144, 0.117, 22.948, 7.731, 12)
  curtain(south, 29.247, 4.876, 0.169, 3.728, 9.391, 2, 2, { frame: alloy, glass })
  glassEntry(south, 29.276, 0.053, 0.324, 2.254, 2, { frame: alloy })
  south.box(16.759, 14.576, 0.097, 33.707, 0.131, 0.512, shade)
  south.box(16.759, 19.961, 0.067, 33.707, 0.139, 0.433, rim)
  const west = wall(b, -98.51, -670.235, -98.865, -587.507)
  louvres(b, west, 41.077, 10.906, 0.152, 81.391, 5.456, 30)
  curtain(west, 38.701, 6.371, 0.116, 74.207, 2.553, 32, 1, {
    frame: rim,
    glass: 0x263338,
    bar: 0.119,
    low: true,
  })
  louvres(b, west, 48.93, 17.173, 0.186, 66.844, 5.144, 26)
}

function court(b) {
  const { x, z, a, w, d } = goldringCourt,
    f = frame(b, x, z, a)
  // A glass balustrade along the lowered court. The walking surface is
  // continuous here, so the dark floor represents the shadowed lightwell.
  f.box(0, 0.133, 0, w, 0.209, d, rim)
  f.box(0, 0.235, 0, w - 0.203, 0.027, d - 0.214, 0x1c2328)
  for (const s of both) {
    const h = f.local(0, 0, s * (d * 0.5 - 0.087), s > 0 ? 0 : Math.PI)
    h.box(0, 0.177, 0, w + 0.224, 0.261, 0.246, 0x979995, 5)
    const n = 13
    for (let i = 0; i < n; i++)
      panel(h, ((i - (n - 1) * 0.5) * w) / n, 0.695, 0.009, w / n - 0.029, 0.894, 0x415f68, 1)
    h.box(0, 1.158, 0, w + 0.093, 0.059, 0.088, alloy)
    for (let i = 0; i <= n; i++) h.box(((i - n * 0.5) * w) / n, 0.731, 0.048, 0.061, 0.943, 0.061, alloy)
    f.box(s * w * 0.5, 0.596, 0, 0.152, 1.058, d, 0x515a5b, 5)
  }
}

export function highPerformanceSport(b, labels) {
  elevation(b)
  const front = wall(b, -68.54, -587.95, -68.25, -651.302)
  for (const x of [2.812, 60.532])
    labels.add(front, x, 3.008, 0.483, 4.441, 0.376, 'GOLDRING CENTRE', 'stone')
  court(b)
}
