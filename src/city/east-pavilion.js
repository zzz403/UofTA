import { ShapeUtils, Vector2 } from 'three'
import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { both, wall, strip } from './east-stone.js'
import { pavilionEast, pavilionWest } from './east-access.js'

const aluminium = 0xbec1c5,
  rim = 0x343840,
  slate = 0x66686d,
  fascia = 0x555c64
const blue = 0x244b86,
  nickel = 0x93999b,
  glass = 0x3a4852,
  brick = 0x8e493a

function solid(b, poly, h, colour) {
  const p = poly.map(([x, z]) => new Vector2(x, z))
  for (const [a, c, d] of ShapeUtils.triangulateShape(p, [])) {
    const at = (i) => [p[i].x, h, p[i].y]
    b.triangle(at(a), at(d), at(c), 0x8a8681, 5)
  }
  const edges = []
  // The boundary stored in the municipal footprint is clockwise on a
  // conventional plan. Reverse each segment to face its exterior.
  for (let i = 0; i < poly.length; i++) {
    const [x, z] = poly[(i + 1) % poly.length],
      [u, v] = poly[i]
    const g = wall(b, x, z, u, v)
    const w = Math.hypot(u - x, v - z)
    panel(g, w * 0.5, h * 0.5, 0, w + 0.011, h + 0.19, colour, 5)
    g.box(w * 0.5, h + 0.059, 0, w + 0.184, 0.163, 0.251, fascia)
    edges.push([g, w])
  }
  return edges
}

function entry(b, labels, f, w) {
  const p = w * 0.5
  curtain(f, p, 2.027, 0.064, w - 0.213, 3.951, 16, 1, { frame: rim, glass, bar: 0.092, depth: 0.181 })
  f.box(p, 3.947, 0.17, w + 0.351, 0.219, 0.569, nickel)
  for (let j = 0; j <= 6; j++) {
    if (j === 3) continue
    const x = (w * j) / 6
    f.box(x, 2.029, 0.189, 0.253, 4.034, 0.457, aluminium, 5)
  }
  glassEntry(f, p, 0.065, 0.281, 4.311, 4, { frame: nickel, mat: aluminium })
  labels.add(f, p, 3.263, 0.381, 5.317, 0.652, 'Varsity Pavilion')
  f.box(p, 3.264, 0.311, 5.411, 0.744, 0.121, blue)
  // The asymmetric panel is folded over an inset blue ribbon window.
  // Bevelled ends leave room for the canopy and outer glass mullions.
  const edge = 12.914,
    front = 0.827
  curtain(f, 6.775, 7.352, 0.103, 12.219, 5.996, 7, 3, { frame: fascia, glass: 0x354963, bar: 0.117 })
  const q = (x, y) => [x, y, front]
  f.quad(q(0.279, 4.012), q(edge + 0.566, 4.012), q(edge, 4.933), q(0.296, 4.887), blue)
  f.quad(q(0.282, 9.275), q(edge, 9.275), q(edge, 11.39), q(0.941, 10.029), blue)
  f.quad(q(0.025, 4.005), q(0.618, 4.84), q(1.106, 10.039), q(0.318, 10.087), slate)
  f.quad(q(edge + 0.711, 4.038), q(w - 0.024, 4.038), q(w - 1.124, 11.261), q(edge, 11.288), aluminium, 5)
  f.quad(q(edge + 0.721, 4.039), q(edge, 11.326), q(edge, 4.943), q(edge + 0.039, 4.875), aluminium, 5)
  f.quad([0.021, 4.032, 0.062], q(0.021, 4.032), q(w - 0.028, 4.032), [w - 0.028, 4.032, 0.062], nickel)
  f.quad(
    [w - 0.02, 4.027, 0.009],
    q(w - 0.021, 4.027),
    q(w - 1.124, 11.254),
    [w - 0.028, 11.254, 0.011],
    aluminium,
    5,
  )
  for (let i = 1; i <= 5; i++) {
    const start = edge + 0.719 - i * 0.104,
      end = w - i * 0.174
    panel(f, (start + end) * 0.5, 4.011 + i * 1.193, front + 0.019, end - start, 0.036, nickel)
  }
  for (let i = 1; i < 5; i++) panel(f, edge + 0.711 + i * 2.721, 7.612, front + 0.018, 0.024, 7.109, nickel)
  f.box(p, 4.079, 0.463, w + 0.112, 0.133, 0.973, rim)
  f.box(6.696, 7.178, 0.591, 11.971, 0.283, 0.274, aluminium)
  strip(f, 0.333, 10.097, edge, 11.361, 0.859, 0.21, fascia)
}

function link(b) {
  // Narrow covered walk along the south of the oval. Keep the inner
  // fence and the outer line of posts separate for walking collisions.
  const f = wall(b, -26.076, -519.221, 15.819, -518.663)
  f.box(20.938, 0.021, -2.527, 41.884, 0.094, 5.352, 0x989690, 5)
  for (let i = 0; i < 17; i++) f.box(i * 2.462 + 0.12, 0.069, -2.515, 0.019, 0.006, 5.234, 0x666362)
  f.box(20.968, 4.015, -2.536, 42.124, 0.193, 5.272, aluminium, 5)
  for (const d of [0, -5.196]) f.box(20.931, 3.842, d, 42.174, 0.549, 0.194, nickel, 5)
  for (let j = 0; j <= 7; j++) {
    const x = 0.157 + 5.896 * j
    f.post(x, 0.01, -0.321, 0.124, 3.95, aluminium, 0.119, 8, 5)
    f.box(x, 3.688, -2.502, 0.212, 0.271, 5.098, rim)
    f.box(x, 3.641, -2.421, 0.285, 0.134, 1.412, 0xf8ecce, 6)
  }
  for (let j = 0; j <= 17; j++) {
    const x = (j * 41.882) / 17
    f.box(x, 1.454, -5.14, 0.094, 2.966, 0.089, rim)
    if (j === 17) break
    b.level = 1
    for (let i = 1; i < 14; i++) panel(f, x + (i * 41.882) / 238, 1.392, -5.097, 0.031, 2.738, rim)
    b.level = 0
  }
  for (const y of [0.241, 2.533]) f.box(20.943, y, -5.133, 41.935, 0.071, 0.117, rim)
}

function longWing(b, f, w) {
  f.box(w * 0.5, 0.261, 0.071, w, 0.548, 0.209, slate, 5)
  curtain(f, w * 0.5, 2.357, 0.086, w - 1.521, 3.548, 28, 1, { frame: rim, glass, low: true })
  f.box(w * 0.5, 4.338, 0.141, w + 0.062, 0.387, 0.451, nickel, 5)
  f.box(w * 0.5, 7.873, 0.081, w + 0.052, 6.781, 0.211, 0x975749, 3)
  for (let i = 0; i < 6; i++) {
    const x = ((i + 0.5) * w) / 6
    curtain(f, x, 8.417, 0.248, 5.986, 2.232, 4, 1, { frame: fascia, glass })
    f.box(x, 7.246, 0.246, 6.112, 0.109, 0.479, aluminium)
  }
  for (const x of [10.157, 37.096]) glassEntry(f, x, 0.074, 0.312, 2.137, 2, { frame: rim, hood: 1.661 })
  f.box(w * 0.5, 11.354, 0.171, w + 0.157, 0.113, 0.521, rim)
}

export function varsityPavilion(b, labels) {
  const east = solid(b, pavilionEast, 11.225, aluminium)
  entry(b, labels, ...east[0])
  longWing(b, ...east[8])
  for (const i of [1, 2, 3, 6, 7]) {
    const [f, w] = east[i]
    f.box(w * 0.5, 7.841, 0.046, w, 6.659, 0.183, brick, 3)
    curtain(f, w * 0.5, 2.129, 0.088, w - 0.244, 4.152, Math.max(2, Math.round(w / 1.463)), 1, {
      frame: rim,
      glass,
      bar: 0.113,
    })
    if (i === 1 || i === 2) curtain(f, w * 0.5, 7.48, 0.179, w - 0.186, 6.68, 3, 2, { frame: nickel, glass })
    if (i === 7) glassEntry(f, w * 0.5, 0.073, 0.304, 3.992, 4, { frame: blue })
  }
  const roof = frame(b, 51.731, -525.684)
  roof.box(0, 11.946, 0, 15.344, 1.441, 4.006, slate, 5)
  roof.box(0, 12.705, 0, 15.621, 0.137, 4.264, aluminium, 5)
  for (const x of [-5.75, -2.876, 0, 2.876, 5.75]) roof.post(x, 12.78, 0, 0.752, 0.112, rim, 0.752, 8)
  const west = solid(b, pavilionWest, 4.125, slate)
  for (const i of [0, 3, 4, 5, 6]) {
    const [f, w] = west[i]
    curtain(f, w * 0.5, 2.357, 0.028, w - 0.358, 2.716, Math.ceil(w / 1.322), 1, { frame: rim, glass })
  }
  const [door, w] = west[7]
  glassEntry(door, w * 0.5, 0.054, 0.154, 2.164, 2, { frame: nickel })
  link(b)
}
