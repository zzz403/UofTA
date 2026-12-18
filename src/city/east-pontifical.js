import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { pointed } from './gothic.js'
import { both, strip, wall } from './east-stone.js'
import { pontifical } from './east-access.js'

const ashlar = 0xc3b7a2,
  trim = 0xdcd1b9,
  stone = 0x968978
const iron = 0x32302c,
  glass = 0x313940,
  oak = 0x905326,
  copper = 0x647878

function leads(b, f, x, y, n, h, w = 0.696, v = 0) {
  const width = w * n
  panel(f, x, y, v + 0.035, width + 0.173, h + 0.148, 0x302824)
  panel(f, x, y, v + 0.057, width, h, glass, 12)
  for (let i = 0; i <= n; i++) {
    const u = x + (i - n * 0.5) * w
    if (i > 0 && i < n) panel(f, u, y, v + 0.122, 0.106, h + 0.097, trim, 5)
    else f.box(u, y, v + 0.102, 0.139, h + 0.214, 0.217, ashlar, 5)
  }
  f.box(x, y - h * 0.5 - 0.048, v + 0.125, width + 0.326, 0.134, 0.331, trim, 5)
  f.box(x, y + h * 0.5 + 0.064, v + 0.088, width + 0.242, 0.116, 0.217, ashlar, 5)
  b.level = 1
  panel(f, x, y + 0.121 * h, v + 0.086, width, 0.062, trim, 5)
  b.level = 2
  for (let i = 0; i < n; i++) panel(f, x + (i + 0.5 - n * 0.5) * w, y, v + 0.096, 0.025, h, 0x908b7e)
  panel(f, x, y - h * 0.5 - 0.149, v + 0.051, width + 0.371, 0.072, stone, 5)
  b.level = 0
}
function dormer(b, f, x, y, z) {
  const g = f.local(x, y, z)
  g.box(0, 0.761, -0.987, 1.925, 1.539, 2.142, ashlar, 2)
  const h = 2.545
  g.tri([-1, 1.451, 0.096], [1, 1.451, 0.096], [0, h, 0.096], ashlar, 2)
  for (const s of both) {
    g.quad(
      [s * 1.202, 1.459, 0.276],
      [0, h + 0.125, 0.276],
      [0, h + 0.125, -3.184],
      [s * 1.202, 1.459, -3.184],
      0x535e68,
      4,
    )
    strip(g, s * 1.188, 1.458, 0, h + 0.053, 0.29, 0.108, trim, 5)
  }
  leads(b, g, 0, 0.796, 2, 1.091, 0.606, 0.164)
}
function instituteDoor(b, labels) {
  const s = pontifical,
    f = frame(b, s.x, s.z, s.a)
  const spring = s.h + 2.103,
    r = 0.941,
    rise = 1.126
  const head = (u) =>
    spring + rise * (0.628 * Math.sqrt(Math.max(0, 1 - (u * u) / (r * r))) + 0.372 * (1 - Math.abs(u) / r))
  panel(f, 0, (spring + s.h) * 0.5, 0.047, r * 2, spring - s.h, oak, 10)
  const n = 16
  for (let j = 0; j < n; j++) {
    const a = r * Math.cos((Math.PI * j) / n),
      u = r * Math.cos((Math.PI * (j + 1)) / n)
    f.tri([0, spring, 0.047], [a, head(a), 0.047], [u, head(u), 0.047], oak, 10)
  }
  for (const [h, t, d, color] of [
    [0.293, 0.106, 0.501, stone],
    [0.1, 0.214, 0.443, trim],
    [0.04, 0.076, 0.391, ashlar],
    [0, 0.062, 0.34, stone],
  ]) {
    pointed(f, 0, spring, d, r + h, rise + h, t, 0.19, color, 18)
    for (const sign of both)
      f.box(sign * (r + h + t * 0.5), (s.h + spring) * 0.5, d * 0.473, t, spring - s.h, d, color, 5)
  }
  panel(f, 0, s.h + 1.601, 0.084, 0.04, 3.197, 0x492d1a)
  // Each leaf has a nine-light curved upper panel and a tall
  // handle, with the 59 on the right-hand return.
  for (const sign of both) {
    f.box(sign * 1.235, spring + 0.043, 0.355, 0.523, 0.169, 0.462, trim, 5)
    const x = 0.11 * sign,
      c = 0.734 * sign
    for (let j = 0; j < 6; j++) {
      const a = x + ((c - x) * j) / 6,
        u = x + ((c - x) * (j + 1)) / 6
      f.quad(
        [a, spring - 0.124, 0.106],
        [u, spring - 0.124, 0.106],
        [u, head(u) - 0.162, 0.106],
        [a, head(a) - 0.162, 0.106],
        0x242730,
        1,
      )
    }
    const center = 0.5 * (x + c)
    panel(f, center, spring - 0.119, 0.157, 0.707, 0.059, trim, 5)
    for (const X of [0.174, 0.388, 0.594, 0.74]) {
      const top = head(X) - 0.113
      panel(f, sign * X, (top + spring - 0.09) * 0.5, 0.151, 0.026, top - spring + 0.09, oak, 10)
    }
    for (const v of [0.195, 0.521])
      panel(f, center, spring + v, 0.144, v > 0.4 ? 0.514 : 0.625, 0.027, oak, 10)
    f.post(sign * 0.101, s.h + 0.909, 0.173, 0.023, 0.461, iron, 0.021, 6)
    f.box(sign * 0.126, s.h + 1.121, 0.123, 0.073, 0.537, 0.081, 0x83623a)
    panel(f, sign * 0.456, s.h + 0.131, 0.116, 0.896, 0.199, 0x965e38, 10)
    const u = sign * 1.719
    f.box(u, 1.972, 0.221, 0.137, 0.671, 0.282, iron)
    f.post(u, 1.811, 0.388, 0.102, 0.393, 0xdcca9f, 0.139, 6, 6)
    f.post(u, 2.207, 0.389, 0.161, 0.171, iron, 0.026, 6)
  }
  const bin = f.local(1.518, 0, 0.607)
  bin.post(0, 0.039, 0, 0.179, 0.729, 0x3c3932, 0.218, 9)
  bin.post(0, 0.732, 0, 0.233, 0.069, iron, 0.254, 9)
  labels.add(f, 1.138, 2.127, 0.538, 0.381, 0.298, '59', 'stone')
  labels.add(f, -2.138, 1.406, 0.143, 0.681, 0.424, 'PIMS', 'campus')
}
export function pontificalInstitute(b, labels) {
  // Keep the shared ridge and the east windows of Teefy in michaels.js.
  // The oak entrance is on the south face of the north wing, visible
  // from the private lawn and approached by the curved footpath.
  const north = wall(b, 464.35, -327.2, 434.4, -326.95)
  const south = wall(b, 439.25, -315.95, 454.5, -316.1)
  const left = wall(b, 434.5, -317.95, 439.25, -318)
  const back = wall(b, 454.5, -316.1, 454.6, -302.85)
  for (const [f, w] of [
    [north, 29.951],
    [south, 15.251],
    [left, 4.752],
    [back, 13.251],
  ]) {
    f.box(0.5 * w, 0.182, 0.083, w, 0.379, 0.164, 0xa49a88, 5)
    f.box(0.5 * w, 10.517, 0.081, w + 0.073, 0.191, 0.236, stone, 5)
  }
  for (let i = 0; i < 8; i++) {
    const x = 1.887 + 3.74 * i
    for (const [y, h, n] of [
      [0.913, 0.941, 2],
      [3.179, 1.916, 2],
      [6.412, 1.811, 2],
      [9.102, 1.347, 2],
    ])
      leads(b, north, x, y, n, h, 0.696)
  }
  for (const [x, n] of [
    [2.177, 2],
    [9.256, 1],
    [12.929, 3],
  ]) {
    leads(b, south, x, 6.891, n, 1.866, 0.753)
    leads(b, south, x, 3.887, n, 2.179, 0.764)
    leads(b, south, x, 0.91, n === 1 ? 1 : 3, 1.084, 0.739)
  }
  leads(b, south, 6.138, 6.893, 1, 1.873, 0.794)
  for (const x of [4.251, 8.161]) dormer(b, south, x, 9.009, 1.125)
  for (const x of [19.338, 22.661, 25.986]) dormer(b, north, x, 10.707, -0.657)
  // Broad slate apron below the dormers. The stair tower to the
  // right continues up to the roof and has a third bank of windows.
  const roof = 0x515961
  for (const [f, w] of [
    [south, 10.693],
    [left, 4.735],
  ]) {
    f.quad([0, 8.467, 1.432], [w, 8.467, 1.432], [w, 10.681, 0.147], [0, 10.681, 0.147], roof, 4)
    f.box(w * 0.5, 8.425, 0.696, w + 0.073, 0.153, 1.486, 0x746759, 5)
    for (const x of [0, w]) f.tri([x, 8.402, 1.396], [x, 8.402, 0], [x, 10.681, 0.153], roof, 4)
    f.box(w * 0.5, 8.421, 1.417, w + 0.04, 0.129, 0.22, copper, 5)
    f.box(w * 0.5, 10.701, 0.131, w + 0.057, 0.113, 0.228, roof, 4)
  }
  leads(b, south, 12.929, 9.258, 3, 1.209, 0.836)
  for (const [y, h] of [
    [0.904, 0.841],
    [3.829, 2.084],
    [6.972, 1.751],
  ])
    leads(b, left, 2.388, y, 2, h, 0.792)
  for (const x of [1.813, 5.436, 9.058, 11.934]) {
    for (const [y, h] of [
      [0.921, 0.94],
      [3.347, 2.08],
      [6.461, 1.854],
      [9.176, 1.363],
    ])
      leads(b, back, x, y, 2, h, 0.698)
  }
  // The old west casements are inside the offset survey end wall.
  const west = wall(b, 434.4, -326.95, 434.5, -317.95)
  for (const u of [1.491, 4.5, 7.512])
    for (const [y, h] of [
      [1.021, 1.043],
      [3.712, 2.261],
      [7.429, 2.349],
    ])
      leads(b, west, u, y, 2, h, 0.687, 0.011)
  leads(b, west, 4.5, 11.768, 2, 1.567, 0.636, -0.419)
  const path = frame(b, 445.372, -316.01, 0.009836)
  path.box(0, 0.025, 3.134, 2.514, 0.072, 2.419, 0xb8b2a6, 11)
  const board = path.local(-7.188, 0, 3.531, 0.089)
  for (const u of both) board.post(0.911 * u, 0.021, 0, 0.042, 1.679, iron, 0.042, 5)
  board.box(0, 1.256, 0, 2.067, 0.929, 0.071, 0x1c3550)
  labels.add(board, 0, 1.271, 0.05, 2.022, 0.922, 'Mediaeval Studies', 'campus')
  instituteDoor(b, labels)
}
