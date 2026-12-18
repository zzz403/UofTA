import { frame, TAU } from './geometry.js'
import { panel } from './curtain.js'
import { both, railings, strip, wall } from './east-stone.js'
import { historic } from './east-access.js'
const roof = 0x3f4348,
  brown = 0x563a32,
  wood = 0x694236
const red = 0x9f5642,
  terra = 0xb46442,
  stone = 0xb9a78f,
  glass = 0x33454d
function light(b, f, u, y, z, w, h, n = 1) {
  panel(f, u, y, z + 0.032, w + 0.171, h + 0.166, 0x362421)
  panel(f, u, y, z + 0.053, w, h, glass, 1)
  for (let j = 0; j <= n; j++) panel(f, u + w * (j / n - 0.5), y, z + 0.091, 0.086, h + 0.095, brown, 10)
  panel(f, u, y + 0.221 * h, z + 0.091, w, 0.086, wood, 10)
  f.box(u, y - h * 0.5 - 0.067, z + 0.119, w + 0.374, 0.141, 0.298, stone, 5)
  b.level = 1
  for (const s of both) {
    const x = u + s * 0.5 * w
    f.quad(
      [x, y - 0.5 * h, z + 0.071],
      [x, y + 0.5 * h, z + 0.071],
      [x + s * 0.078, y + 0.5 * h, z + 0.154],
      [x + s * 0.078, y - 0.5 * h, z + 0.154],
      s > 0 ? brown : wood,
      10,
    )
  }
  panel(f, u, y + 0.5 * h + 0.069, z + 0.122, w + 0.297, 0.141, red, 3)
  b.level = 2
  for (let i = 0; i < n; i++) {
    const x = u + w * ((i + 0.5) / n - 0.5)
    panel(f, x, y + h * 0.344, z + 0.089, 0.022, h * 0.253, stone, 5)
  }
  b.level = 0
}
function curvingBay(b, x, z, r, a, arc, windows, y, w, h) {
  for (let i = 0; i < windows; i++) {
    const t = a + arc * (i / (windows - 1) - 0.5)
    const f = frame(b, x + r * Math.sin(t), z + r * Math.cos(t), t)
    light(b, f, 0, y, 0.041, w, h)
  }
}
function bargeboard(f, w, eave, H, z) {
  const R = w * 0.5
  for (const s of both) {
    strip(f, s * R, eave, 0, H, z, 0.189, roof)
    strip(f, s * (R - 0.173), eave, 0, H - 0.233, z + 0.022, 0.073, wood, 10)
    f.box(s * (R - 0.196), eave + 0.239, z - 0.041, 0.153, 0.577, 0.129, brown, 10)
    f.line(
      [s * (R - 0.321), eave - 0.384, z - 0.211],
      [s * (R - 0.412), eave + 0.405, z],
      0.07,
      brown,
      0.058,
      5,
      10,
    )
  }
  f.box(0, eave - 0.049, z, w - 0.181, 0.191, 0.225, brown, 10)
}
// McCorkell and Sullivan occupy the south pair. The survey has
// excellent roof geometry and the actual porch posts. Keep them
// and use the measured pockets for glass, trim and woodwork.
export function historicHouses(b, labels) {
  const s = historic,
    porch = frame(b, s.x, s.z, s.a)
  railings(porch, s)
  const x = 532.15,
    z = -258.4
  const g = frame(b, x, z)
  // Stepped brick corbels tie the overhanging turret into both walls.
  for (let i = 0; i < 6; i++) {
    const r = 0.421 + 0.165 * i
    g.post(0, 3.754 + i * 0.099, 0, r, 0.106, i % 2 ? red : 0x8a4536, r + 0.089, 12, 3)
  }
  curvingBay(b, x, z, 1.326, Math.PI * 0.202, 2.511, 4, 6.364, 0.651, 1.754)
  for (const [y, r, t, c] of [
    [4.359, 1.462, 0.126, brown],
    [4.524, 1.433, 0.202, red],
    [8.182, 1.55, 0.204, brown],
    [8.323, 1.576, 0.097, wood],
  ])
    g.post(0, y, 0, r, t, c, r, 16, 5)
  // Clay tile turret and small metal finial at the St Joseph corner.
  for (let i = 0; i < 12; i++) {
    const a = i / 12,
      u = (i + 1) / 12
    const part = (t, r) => [Math.sin(t * TAU) * r, Math.cos(t * TAU) * r]
    const [X, Z] = part(a, 1.629),
      [U, V] = part(u, 1.629)
    g.tri([X, 8.381, Z], [U, 8.381, V], [0, 12.753, 0], i % 2 ? terra : 0xb05d43, 4)
    b.level = 1
    for (let j = 1; j < 22; j++) {
      const e = j / 23,
        T = 1 - e,
        h = 8.381 + 4.372 * e
      g.quad(
        [X * T, h, Z * T],
        [U * T, h, V * T],
        [U * T, h + 0.021, V * T],
        [X * T, h + 0.021, Z * T],
        0x98513b,
        3,
      )
    }
    b.level = 0
  }
  g.post(0, 12.62, 0, 0.121, 0.704, brown, 0.012, 6)
  light(b, wall(b, 532.15, -258.35, 532.15, -263.55), 1.881, 2.722, 0.022, 0.833, 1.777)
  light(b, wall(b, 532.15, -258.35, 532.15, -263.55), 3.719, 2.722, 0.022, 0.833, 1.777)
  const entry = frame(b, 533.567, -264.837, 1.607)
  entry.box(0, 2.492, 0.049, 1.317, 2.576, 0.159, 0x302521, 10)
  entry.box(0, 2.419, 0.152, 1.067, 2.321, 0.126, wood, 10)
  panel(entry, 0, 2.896, 0.229, 0.844, 1.103, 0x493930, 12)
  panel(entry, 0, 1.831, 0.231, 0.801, 0.793, 0x4a3025, 10)
  entry.box(0.38, 2.293, 0.287, 0.056, 0.433, 0.097, 0xaf8c4a)
  labels.add(entry, 0, 3.741, 0.179, 0.731, 0.224, '2', 'stone')
  const col = frame(b, 535.263, -264.255, Math.PI * 0.5)
  for (const [u, v] of [
    [-3.369, -1.019],
    [1.032, 3.345],
  ]) {
    col.box(0.5 * (u + v), 0.588, -0.123, v - u, 1.238, 0.316, 0x876d5d, 2)
    col.box(0.5 * (u + v), 2.066, -0.019, v - u, 0.092, 0.124, brown, 10)
    for (let j = 1; j < 14; j++) col.box(u + ((v - u) * j) / 14, 1.63, -0.032, 0.057, 0.866, 0.045, wood, 10)
  }
  for (const u of [-3.37, -1.279, 1.297, 3.374]) {
    col.box(u, 1.613, -0.098, 0.531, 0.849, 0.616, stone, 5)
    col.box(u, 2.031, -0.098, 0.576, 0.131, 0.62, brown, 10)
    // Fluted portico piers, aligned to the original structural piers.
    col.post(u, 2.093, -0.111, 0.287, 1.934, 0x343536, 0.266, 8, 5)
    col.post(u, 3.939, -0.107, 0.33, 0.196, 0x43413d, 0.382, 8, 5)
  }
  for (const y of [4.125, 4.303, 4.467]) col.box(0, y, -0.104, 7.409, 0.122, 0.726, roof)
  const main = frame(b, 533.5, -266.8, Math.PI * 0.5)
  light(b, main, -1.931, 6.719, 0.148, 1.12, 1.647, 2)
  light(b, main, 0.183, 6.719, 0.072, 0.873, 1.582)
  bargeboard(main, 6.987, 8.401, 12.483, 0.405)
  light(b, main, 0, 9.461, 0.33, 1.971, 1.474, 3)
  main.box(0, 8.593, 0.427, 2.422, 0.429, 0.261, wood, 10)
  for (let i = -4; i <= 4; i++) panel(main, 0.231 * i, 8.628, 0.566, 0.177, 0.191, 0x99795a, 10)
  for (const side of both) main.box(1.229 * side, 9.369, 0.395, 0.153, 1.855, 0.205, brown, 10)
  // Northern dormer and bay adjacent to the two-storey angled
  // recess. Both faces can be approached along the east pavement.
  const northern = frame(b, 536.283, -275.5, 1.58)
  bargeboard(northern, 4.414, 8.284, 10.921, 0.932)
  light(b, northern, 0, 9.037, 0.832, 1.405, 1.089, 2)
  light(b, northern, 0.244, 6.724, 0.706, 0.926, 1.514)
  light(b, northern, 0.751, 2.781, 0.039, 0.861, 1.878)
  const second = frame(b, 532.757, -272.086, Math.PI * 0.5)
  for (const y of [2.687, 6.718]) light(b, second, 0, y, 0.081, 1.261, 1.529, 2)
  const center = frame(b, 533.501, -268.701, 1.566)
  for (const y of [2.723, 6.686]) light(b, center, 0, y, 0.059, 1.465, 1.514, 2)
  const south = wall(b, 516.85, -258.45, 532.15, -258.35)
  for (const u of [2.75, 5.526, 9.68, 13.162])
    for (const y of [2.714, 6.694]) light(b, south, u, y, 0.031, 1.159, 1.718, 2)
  south.box(7.734, 1.055, 0.073, 15.242, 0.144, 0.233, stone, 5)
  for (const [x, z, u, v, n] of [
    [516.85, -266.65, 516.85, -258.45, 2],
    [518.75, -277.95, 518.8, -271.25, 2],
    [529.35, -277.9, 518.8, -277.95, 3],
    [535.85, -280.9, 530.8, -280.95, 2],
    [535.85, -277.8, 535.85, -280.9, 1],
  ]) {
    const f = wall(b, x, z, u, v),
      w = Math.hypot(x - u, v - z)
    for (let j = 0; j < n; j++)
      for (const y of [2.764, 6.717]) light(b, f, (w * (j + 0.5)) / n, y, 0.055, 1.177, 1.72)
  }
}
