import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { arch } from './masonry.js'
import { both, strip, wall } from './east-stone.js'
import { woodSash } from './east-annesley.js'
import { chimney } from './east-theology.js'
import { founders } from './east-access.js'

const brick = 0x874638,
  detail = 0x99533e,
  brown = 0x523527
const cream = 0xe3d1ac,
  lead = 0x566066,
  slate = 0x414555
const metal = 0x353a39
function archedWindow(b, f, x, lo, w, h) {
  const r = w * 0.5,
    spring = lo + h - r
  panel(f, x, (spring + lo) * 0.5, 0.056, w, spring - lo, 0x263541, 1)
  const p = (a) => [x + r * Math.cos(a), spring + r * Math.sin(a), 0.056]
  for (let j = 0; j < 15; j++)
    f.tri([x, spring, 0.056], p((Math.PI * j) / 15), p((Math.PI * (j + 1)) / 15), 0x2e414c, 1)
  arch(f, x, spring, 0.137, r, r, 0.106, 0.106, cream, 15, 5)
  arch(f, x, spring, 0.243, r + 0.11, r + 0.11, 0.201, 0.259, detail, 15, 3)
  for (const side of both) {
    const u = side * r
    f.box(x + u, (lo + spring) * 0.5, 0.087, 0.125, spring - lo, 0.173, cream, 5)
    f.box(x + u * 1.142, (lo + spring) * 0.5, 0.124, 0.178, spring - lo, 0.196, brick, 3)
    f.box(
      x + u * 0.546,
      (lo + spring + r * 0.826) * 0.5,
      0.113,
      0.151,
      spring - lo + r * 0.826,
      0.193,
      cream,
      5,
    )
    f.box(x + 0.78 * u, spring - 0.221, 0.091, w * 0.212, 0.087, 0.157, cream, 5)
  }
  f.box(x, lo - 0.071, 0.137, w + 0.736, 0.152, 0.369, 0x8f7562, 5)
  f.box(x, spring + 0.291, 0.119, w * 0.586, 0.159, 0.239, cream, 5)
  b.level = 2
  for (let j = -1; j <= 1; j++) panel(f, x + j * 0.249, spring + 0.646, 0.09, 0.022, 0.565, 0x6c7676)
  b.level = 0
}
function frontDoor(b, labels) {
  const s = founders,
    g = frame(b, s.x, s.z, s.a),
    h = s.h
  g.box(0, h + 1.378, 0.04, 2.214, 2.791, 0.089, 0x432716, 10)
  for (const side of both) {
    const u = side * 0.442
    panel(g, u, h + 0.647, 0.109, 0.629, 1.022, brown, 10)
    panel(g, u, h + 1.762, 0.117, 0.556, 0.913, 0x302623, 12)
    g.box(u, h + 1.255, 0.158, 0.763, 0.071, 0.093, 0x714938, 10)
    g.post(side * 0.123, h + 1.043, 0.219, 0.026, 0.376, 0xbb9559, 0.034, 6)
    const x = 1.262 * side
    g.box(x, 0.842, 0.676, 0.448, 1.737, 1.278, brick, 3)
    g.box(x, 1.749, 0.771, 0.526, 0.097, 1.216, detail, 3)
    g.post(x, 1.812, 1.05, 0.133, 2.271, 0x502f26, 0.116, 8, 10)
    g.box(x, 3.992, 0.789, 0.286, 0.194, 1.237, brown, 10)
    g.line([x, 3.532, 1.089], [x, 4.149, 1.621], 0.071, brown, 0.095, 6, 10)
    g.line([x, 1.581, 1.049], [x, 1.928, 1.479], 0.033, metal, 0.031, 5)
    g.line([x, 1.928, 1.479], [x, 1.026, s.length], 0.031, metal, 0.03, 5)
    for (let j = 0; j < 4; j++) {
      const p = j / 3
      g.post(x, 1.006 - 0.817 * p, 1.463 + 1.77 * p, 0.023, 0.913, metal, 0.023, 5)
    }
    for (const y of [2.027, 3.721]) g.post(x, y, 1.05, 0.174, 0.085, 0x714637, 0.173, 7, 10)
  }
  const A = [-1.94, 4.148, 1.921],
    B = [1.94, 4.148, 1.921],
    C = [1.94, 5.061, 0.041],
    D = [-1.94, 5.061, 0.041]
  g.quad(A, B, C, D, slate, 4)
  g.box(0, 4.09, 1.917, 3.992, 0.139, 0.178, cream, 5)
  g.box(0, 4.062, 0.963, 3.845, 0.186, 1.946, 0x67493b, 10)
  for (const t of both) {
    g.tri([t * 1.936, 4.073, 1.891], [t * 1.936, 5.053, 0.031], [t * 1.936, 4.073, 0.031], cream, 5)
    g.line([t * 1.923, 5.066, 0.04], [t * 1.923, 4.134, 1.949], 0.068, lead, 0.076, 6)
  }
  labels.add(g, -1.586, 2.651, 0.21, 0.233, 0.286, '1', 'stone')
  g.box(0, 0.026, 5.711, 1.917, 0.077, 5.116, 0xb3a798, 11)
  const board = frame(b, 562.473, -260.756, -Math.PI * 0.5)
  for (const t of both) board.post(t * 0.458, 0.039, 0, 0.024, 1.435, metal, 0.025, 5)
  board.box(0, 1.13, 0, 1.02, 0.668, 0.089, 0x353c39)
  labels.add(board, 0, 1.128, 0.062, 1.131, 0.678, 'Founders House', 'campus')
}
export function foundersHouse(b, labels) {
  // Two arches and an off-centre porch face Elmsley Place. The
  // roof and eave height come from the City's survey, but it is
  // missing the broad street gable and the window over the door.
  const f = frame(b, 566.4, -266.774, -Math.PI * 0.5)
  const left = -7.126,
    right = 4.624,
    m = (left + right) * 0.5,
    w = right - left
  f.box(m, 0.536, 0.077, w, 1.071, 0.134, 0x7c5342, 3)
  for (const y of [1.166, 1.537, 5.183]) f.box(m, y, 0.092, w + 0.046, 0.135, 0.267, detail, 3)
  archedWindow(b, f, -3.685, 1.781, 3.018, 2.862)
  archedWindow(b, f, 2.924, 1.781, 2.247, 2.484)
  frontDoor(b, labels)
  const c = -0.855
  woodSash(b, f, c, 6.426, 0.069, 0.982, 1.866, 1, false)
  for (const q of [-5.386, 3.811]) woodSash(b, f, q, 6.634, 0.074, 0.952, 1.779, 1, false)
  for (const s of both) {
    const x = c + 2.641 * s
    woodSash(b, f, x, 6.554, 0.073, 0.611, 0.706, 1, false)
    f.box(c + s * 3.493, 6.839, 0.119, 0.291, 3.228, 0.212, brick, 3)
    for (let j = 0; j < 3; j++) {
      const u = c + s * (3.203 + 0.136 * j)
      f.box(u, 7.653, 0.206, 0.079, 0.706, 0.073, detail, 3)
    }
  }
  f.box(c - 1.377, 8.482, 0.131, 0.702, 6.056, 0.424, brick, 3)
  f.box(c - 1.377, 5.497, 0.171, 0.861, 0.314, 0.481, detail, 3)
  const r = 4.571,
    base = 8.253,
    H = 13.631
  f.tri([c - r, base, 0.053], [c + r, base, 0.053], [c, H, 0.053], brick, 3)
  for (const s of both) {
    const a = [c + s * (r + 0.353), base, 0.464],
      q = [c, H + 0.237, 0.464]
    f.quad(a, q, [c, H + 0.237, -6.135], [a[0], base, -5.772], slate, 4)
    strip(f, a[0], base, c, H + 0.223, 0.471, 0.157, lead, 5)
    strip(f, a[0] + s * -0.15, base - 0.063, c, H + 0.036, 0.489, 0.171, cream, 5)
    const edge = c + s * r,
      span = s < 0 ? edge - left : right - edge
    if (span > 0.04) f.box(edge + s * span * 0.5, 8.353, 0.109, span + 0.267, 0.31, 0.596, cream, 5)
  }
  f.tri([c - 2.325, 10.561, 0.141], [c + 2.325, 10.561, 0.141], [c, 13.439, 0.141], 0xb3b2a9, 5)
  f.box(c, 9.799, 0.236, 1.699, 1.686, 0.463, brick, 3)
  f.box(c, 8.882, 0.226, 1.841, 0.211, 0.521, cream, 5)
  f.box(c, 8.708, 0.119, 1.551, 0.151, 0.431, 0xb9a589, 5)
  woodSash(b, f, c, 9.799, 0.472, 1.286, 1.371, 2, true)
  const g = wall(b, 567.35, -262.15, 567.35, -253.15)
  for (let i = 0; i < 4; i++) {
    woodSash(b, g, 1.091 + 2.193 * i, 3.074, 0.137, 1.46, 2.466, 2, true)
    woodSash(b, g, 1.091 + 2.193 * i, 6.473, 0.054, 1.336, 1.887, 2, false)
  }
  for (const y of [1.499, 4.601, 8.451]) g.box(4.5, y, 0.126, 9.173, 0.192, 0.429, cream, 5)
  for (const [x, z, u, v, n] of [
    [567.35, -253.15, 578.2, -253.15, 4],
    [578.2, -276.1, 568.9, -276.05, 3],
    [578.2, -253.15, 578.2, -276.1, 8],
  ]) {
    const g = wall(b, x, z, u, v),
      W = Math.hypot(x - u, z - v)
    g.box(W * 0.5, 8.509, 0.045, W + 0.109, 0.166, 0.292, lead)
    g.box(W * 0.5, 1.127, 0.051, W, 0.141, 0.221, detail, 3)
    for (let i = 0; i < n; i++)
      for (const y of [2.997, 6.688]) woodSash(b, g, (W * (i + 0.5)) / n, y, 0.027, 1.419, 2.041, 2, false)
  }
  chimney(frame(b, 0, 0), 572.832, -262.361, 12.109, 14.11, 0.937, 0.729, brick)
}
