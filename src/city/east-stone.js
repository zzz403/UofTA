import { frame } from './geometry.js'
import { panel } from './curtain.js'

export const both = [-1, 1]
export const stone = 0xc7bba5
export const cap = 0xddcfb3
export const bronze = 0x4b4033
export const iron = 0x242831
export const slate = 0x424b57
export const copper = 0x649788
export const brick = 0xc4ab83

// The church is square to geographic north. Other buildings on the
// same block follow the street grid, even the Carr tower's east door.
export function wall(batch, x, z, u, v) {
  return frame(batch, x, z, Math.atan2(z - v, u - x))
}

// A strip on a window or metal roof. It has no hidden faces and uses
// the existing near / middle / distant index ranges on the building.
export function strip(f, x, y, u, h, z, t, color, tag = 0) {
  const k = (t * 0.5) / Math.hypot(u - x, h - y)
  const a = (h - y) * k,
    c = (x - u) * k
  f.quad([x + a, y + c, z], [u + a, h + c, z], [u - a, h - c, z], [x - a, y - c, z], color, tag)
}

// A clear, rectangular pane with a single piece of stone cut to a
// triangular head above it. Side and head splays cast real shadows.
export function light(b, f, u, y, z, w, h, rise = 0, options = {}) {
  const {
    trim = stone,
    frame = bronze,
    glass = 0x2a343c,
    t = 0.08,
    d = 0.154,
    split = 0,
    vent = false,
    pane = 1,
  } = options
  const r = w * 0.5,
    top = y + h - rise,
    mid = y + 0.5 * (h - rise)
  const P = z + 0.035
  panel(f, u, mid, P, w, h - rise, vent ? iron : glass, vent ? 0 : pane)
  if (rise) f.tri([u - r, top, P], [u + r, top, P], [u, top + rise, P], vent ? iron : glass, vent ? 0 : pane)
  // Recessed jamb, narrow outside arris, and a bevel from the sill.
  b.level = 1
  for (const s of both) {
    const x = u + s * r,
      X = x + s * t
    f.quad([x, y, P], [x, top, P], [X, top, z + d], [X, y, z + d], s < 0 ? trim : 0x8f866f, 5)
    if (rise) {
      f.quad([x, top, P], [u, top + rise, P], [u, y + h + t, z + d], [X, top, z + d], 0x847765, 5)
      strip(f, X, top, u, y + h + t, z + d + 0.003, t * 0.67, trim, 5)
    }
    strip(f, x, y, x, top, P + 0.013, 0.044, frame)
    f.quad([X, y, z], [X, y, z + d], [X, top, z + d], [X, top, z], trim, 5)
    if (rise) f.quad([X, top, z + d], [u, y + h + t, z + d], [u, y + h + t, z], [X, top, z], trim, 5)
  }
  if (!rise) {
    f.quad(
      [u - r, y + h, P],
      [u + r, y + h, P],
      [u + r + t, y + h + t, z + d],
      [u - r - t, y + h + t, z + d],
      0x655748,
    )
    f.quad(
      [u - r - t, y + h + t, z + d],
      [u + r + t, y + h + t, z + d],
      [u + r + t, y + h + t, z],
      [u - r - t, y + h + t, z],
      trim,
      5,
    )
  }
  f.quad(
    [u - r - t, y, z + d + 0.068],
    [u + r + t, y, z + d + 0.068],
    [u + r + t, y, z],
    [u - r - t, y, z],
    trim,
    5,
  )
  panel(f, u, y - 0.043, z + d + 0.068, w + t * 2.48, 0.089, trim, 5)
  if (vent) {
    for (let l = y + 0.084; l < top; l += 0.108) panel(f, u, l, P + 0.019, w, 0.038, 0x464442)
  } else {
    for (let i = 1; i <= split; i++)
      panel(f, u, top - (i * (h - rise)) / (split + 1), P + 0.015, w, 0.052, frame)
  }
  b.level = 0
}

export function cross(f, x, y, z, h, t, metal = iron) {
  f.box(x, y + 0.5 * h, z, t, h, t, metal)
  f.box(x, y + 0.678 * h, z, h * 0.669, t, t, metal)
  f.post(x, y - 0.068 * h, z, t * 1.235, h * 0.149, metal, t * 0.872, 8)
}

// The dressed coping turns the corner at every edge of the tower.
export function coping(f, w, y, z = 0) {
  f.box(w * 0.5, y, z, w + 0.054, 0.127, 0.227, cap, 5)
  f.box(w * 0.5, y - 0.097, z, w + 0.016, 0.058, 0.159, 0xa18f7f)
}

export function railings(g, s) {
  const { pad, length, h, w } = s
  const edge = w * 0.5 - 0.092
  for (const sign of both) {
    const x = sign * edge
    const mid = pad + s.d * 0.54
    for (const [u, v, a, c] of [
      [0.41, mid, h, h],
      [mid, length, h, s.rise + 0.057],
    ]) {
      g.line([x, a + 1.011, u], [x, c + 1.011, v], 0.034, iron)
      g.line([x, a + 0.181, u], [x, c + 0.181, v], 0.021, iron, 0.021, 5)
      const n = Math.ceil((v - u) / 0.139)
      for (let j = 0; j < n; j++) {
        const y = a + ((c - a) * j) / n
        g.post(x, y + 0.142, u + ((v - u) * j) / n, 0.013, 0.873, iron, 0.013, 3)
      }
    }
    for (const [v, a] of [
      [0.41, h],
      [mid, h],
      [length, s.rise + 0.057],
    ]) {
      g.post(x, a - 0.041, v, 0.037, 1.141, iron, 0.031, 7)
      g.post(x, a + 1.061, v, 0.06, 0.079, iron, 0.009, 8)
    }
  }
}

// Repeated stonework embedded in a wall has three visible sides.
// End caps are only needed on the projecting seat and sill.
function attached(f, x, y, z, w, h, d, hue, tag, cap = false) {
  const a = x - w * 0.5,
    c = x + w * 0.5,
    l = y - h * 0.5,
    u = y + h * 0.5,
    F = z + d * 0.5,
    T = z - d * 0.5
  const A = [a, l, F],
    B = [c, l, F],
    C = [c, u, F],
    D = [a, u, F]
  const E = [a, l, T],
    G = [c, l, T],
    K = [c, u, T],
    L = [a, u, T]
  f.quad(A, B, C, D, hue, tag)
  f.quad(B, G, K, C, hue, tag)
  f.quad(E, A, D, L, hue, tag)
  if (cap) {
    f.quad(D, C, K, L, hue, tag)
    if (l > 0.06) f.quad(E, G, B, A, hue, tag)
  }
}

// Shallow pointed recess, including the plugged openings of the south
// elevation. Keep only the silhouette at distances beyond the courtyard.
export function lancetPane(
  b,
  f,
  x,
  y,
  z,
  w,
  h,
  {
    glass = 0x27343d,
    trim = stone,
    blind = false,
    rise = w * 0.67,
    t = 0.117,
    depth = 0.184,
    vent = false,
  } = {},
) {
  const r = w * 0.5,
    spring = y + h - rise
  const hue = vent ? 0x151817 : blind ? 0x938063 : glass
  const material = vent ? 0 : blind ? 7 : 12
  const count = w > 2 ? 10 : 4
  const centre = [x, spring, z + 0.031]
  const edge = (s, k, T, v) => {
    const a = (k / count) * Math.PI * 0.5
    return [
      x + s * (r + T) * Math.cos(a),
      spring + (rise + T) * (0.649 * Math.sin(a) + 0.351 * (1 - Math.cos(a))),
      z + v,
    ]
  }
  if (spring > y) panel(f, x, (spring + y) * 0.5, z + 0.031, w, spring - y, hue, material)
  for (const s of both) {
    const u = x + s * r
    for (let j = 0; j < count; j++) {
      const p = edge(s, j, 0, 0.031),
        q = edge(s, j + 1, 0, 0.031)
      f.tri(centre, p, q, hue, material)
      b.level = 1
      const m = edge(s, j, 0, depth),
        n = edge(s, j + 1, 0, depth)
      f.quad(p, q, n, m, 0x77654d, 5)
      const l = edge(s, j, t, depth),
        k = edge(s, j + 1, t, depth)
      f.quad(m, n, k, l, j % 3 ? trim : stone, 5)
      b.level = 2
      f.quad(l, k, edge(s, j + 1, t, 0), edge(s, j, t, 0), trim, 5)
      b.level = 0
    }
    b.level = t < 0.186 ? 1 : 0
    attached(f, u + s * t * 0.5, (spring + y) * 0.5, z + depth * 0.5, t, spring - y, depth, trim, 5)
    b.level = 0
  }
  b.level = 1
  attached(f, x, y - 0.065, z + depth * 0.541, w + 2 * t + 0.104, 0.118, depth + 0.175, trim, 5, true)
  if (vent) {
    const count = Math.max(3, Math.round((spring - y) / 0.313))
    for (let k = 0; k < count; k++)
      panel(f, x, y + ((spring - y) * (k + 0.5)) / count, z + depth * 0.65, w, 0.073, 0x505353)
  } else if (!blind && h > 2.9) {
    for (const i of [1, 2]) panel(f, x, y + ((spring - y) * i) / 3, z + 0.054, w, 0.061, iron)
  }
  b.level = 0
}

export function buttress(b, f, u, z, H, w = 0.762, d = 0.627) {
  const depth = d
  let base = 0
  for (const scale of [1, 0.77, 0.53]) {
    const top = H * (scale === 1 ? 0.334 : scale > 0.55 ? 0.681 : 0.979)
    const edge = z + d * scale
    attached(
      f,
      u,
      (base + top) * 0.5,
      z + d * scale * 0.5 - 0.039,
      w,
      top - base,
      d * scale + 0.108,
      brick,
      7,
    )
    b.level = 1
    attached(f, u, top - 0.057, (z + edge) * 0.5, w + 0.092, 0.139, d * scale + 0.118, 0xad9b83, 5, true)
    b.level = 0
    const r = w * 0.5 + 0.038
    const a = edge + 0.059,
      c = a - 0.244 * depth - 0.087
    f.quad([u - r, top, a], [u + r, top, a], [u + r, top + 0.211, c], [u - r, top + 0.211, c], stone, 5)
    for (const s of both)
      f.tri([u + s * r, top, a], [u + s * r, top, c], [u + s * r, top + 0.211, c], stone, 5)
    base = top
  }
  attached(f, u, 0.291, z + d * 0.5, w + 0.102, 0.587, d + 0.113, 0xa19683, 2, true)
}

export function dormer(b, f, u, y, z, w = 1.733, h = 2.421, depth = 3.515) {
  const r = w * 0.5
  f.box(u, y + h * 0.316, z - depth * 0.5, w, h * 0.632, depth, stone, 5)
  f.tri([u - r, y + h * 0.631, z], [u + r, y + h * 0.631, z], [u, y + h, z], stone, 5)
  for (const s of both) {
    f.quad(
      [u + s * r, y + h * 0.633, z + 0.131],
      [u, y + h + 0.11, z + 0.131],
      [u, y + h + 0.11, z - depth],
      [u + s * r, y + h * 0.633, z - depth],
      slate,
      4,
    )
    f.line(
      [u + s * r * 1.084, y + h * 0.606, z + 0.142],
      [u, y + h + 0.117, z + 0.142],
      0.078,
      iron,
      0.078,
      5,
    )
  }
  light(b, f, u, y + 0.114, z + 0.013, w * 0.666, h * 0.514, 0, {
    split: 1,
    d: 0.117,
    trim: stone,
    frame: bronze,
  })
  b.level = 1
  for (let j = 1; j < 5; j++)
    panel(f, u, y + h * (0.641 + 0.052 * j), z + 0.018, w * (0.702 - 0.112 * j), 0.039, 0x726652)
  b.level = 0
}
