import { frame } from './geometry.js'
import { glassEntry, curtain, panel } from './curtain.js'
import { wall } from './east-stone.js'

const buff = 0xc19964,
  limestone = 0xe0d4bc,
  cream = 0xe9dcbf
const frameMetal = 0x44382f,
  bronze = 0x6e5b4e,
  glass = 0x405160

// Dark continuous recesses run through two floors. Infill spandrels
// sit behind the two limestone bands, as on the Charles Street facade.
function pair(b, f, x, y, w, h, accent = false) {
  const c = y + h * 0.5
  panel(f, x, c, 0.073, w + 0.13, h + 0.088, frameMetal)
  panel(f, x, c, 0.116, w - 0.049, h - 0.128, glass, 1)
  if (h > 3.8) {
    panel(f, x, c, 0.164, w, 1.462, bronze)
    panel(f, x, c + 0.144, 0.181, w, 0.064, frameMetal)
    panel(f, x, c - 0.727, 0.18, w, 0.093, frameMetal)
  }
  b.level = 1
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.5
    f.quad(
      [u, y, 0.137],
      [u, y + h, 0.137],
      [u + 0.087 * s, y + h, 0.277],
      [u + 0.087 * s, y, 0.277],
      s < 0 ? limestone : bronze,
      5,
    )
    panel(f, x, c + s * (h * 0.5 - 0.411), 0.186, w, 0.076, frameMetal)
  }
  panel(f, x, c, 0.188, 0.055, h, frameMetal)
  panel(f, x, y - 0.074, 0.243, w + 0.211, 0.134, bronze)
  if (accent) for (let i = -4; i <= 4; i++) panel(f, x + 0.109 * i, y + 0.315, 0.21, 0.023, 0.712, frameMetal)
  b.level = 0
}
function lower(b, f, len, n, front = false, level = 0) {
  const unit = len / n
  for (const y of [6.104, 8.064]) {
    panel(f, len * 0.5, y, 0.058, len, 0.216, limestone, 5)
  }
  f.box(len * 0.5, 0.207, 0.073, len, 0.473, 0.168, bronze, 5)
  f.box(len * 0.5, 11.832, 0.119, len + 0.205, 0.241, 0.337, limestone, 5)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * unit
    if (level !== 1 || i !== 3) pair(b, f, x, 0.599, Math.min(1.179, unit * 0.434), 4.814, front)
    pair(b, f, x, 6.186, Math.min(1.186, unit * 0.436), 4.931, front)
    if (level === 2) pair(b, f, x, 12.657, 1.256, 4.373)
  }
}
function tier(b, x, z, X, Z, base, top, n) {
  const f = wall(b, x, z, X, Z),
    len = Math.hypot(X - x, Z - z),
    step = len / n
  f.box(len * 0.5, top - 0.167, 0.117, len + 0.147, 0.177, 0.282, limestone, 5)
  if (base >= 17.5) {
    panel(f, len * 0.5, (base + top) * 0.5, 0.072, len, top - base - 0.286, 0xc3ad91, 5)
    b.level = 1
    for (let k = 1; k < n; k++)
      panel(f, step * k, (base + top) * 0.5, 0.091, 0.031, top - base - 0.25, 0x83725c)
    b.level = 0
  }
  for (let i = 0; i < n; i++)
    pair(b, f, (i + 0.5) * step, base + 0.641, 1.135, Math.min(3.696, top - base - 1.321))
}
export function rowellJackman(b, labels) {
  // Rowell Jackman's entry and rear escape are on the common longitudinal
  // corridor in the university floor plan, slightly east of the courtyard.
  const f = wall(b, 526.45, -530.85, 518.05, -530.8)
  const lobby = f.local(4.204, 0, 0.031)
  for (const s of [-1, 1]) {
    lobby.box(s * 1.958, 3.187, 0.26, 1.113, 6.372, 0.593, cream, 5)
    lobby.box(s * 2.538, 3.192, 0.26, 0.166, 6.378, 0.703, limestone, 5)
    for (let i = 1; i < 6; i++) panel(lobby, s * 1.959, i * 1.124, 0.572, 1.12, 0.028, 0x9b8d74)
    for (const y of [6.106, 8.044]) panel(lobby, s * 3.359, y, 0.103, 1.723, 0.223, cream, 5)
    pair(b, lobby, s * 3.364, 0.645, 1.141, 4.728, true)
    pair(b, lobby, s * 3.364, 6.207, 1.177, 5.094, true)
  }
  curtain(lobby, 0, 3.268, 0.121, 2.783, 6.194, 3, 2, { frame: bronze, glass })
  glassEntry(lobby, 0, 0.077, 0.274, 2.242, 2, { frame: frameMetal })
  lobby.box(0, 2.993, 0.749, 3.996, 0.213, 1.64, bronze)
  lobby.box(0, 3.347, 1.515, 3.929, 0.577, 0.132, frameMetal)
  labels.add(lobby, 0, 3.36, 1.601, 3.824, 0.538, 'Rowell Jackman Hall')
  lobby.box(0, 6.332, 0.282, 5.253, 0.357, 0.699, limestone, 5)
  pair(b, lobby, 0, 6.593, 2.177, 4.63, true)
  lobby.box(0, 11.825, 0.111, 8.579, 0.236, 0.323, cream, 5)
  lobby.box(0, 0.016, 2.964, 8.832, 0.098, 6.046, 0xb4ae9f, 5)
  // The bands of orange masonry continue around the low court wing.
  for (const [x, z, X, Z, n] of [
    [518.05, -529.9, 501.2, -529.9, 6],
    [531.2, -529.95, 526.45, -529.95, 2],
    [501.2, -529.9, 501.2, -524.1, 2],
    [500.75, -524.1, 500.75, -519.5, 2],
    [501.2, -519.5, 501.2, -513.7, 2],
    [501.2, -513.7, 513.3, -513.7, 4],
  ])
    lower(b, wall(b, x, z, X, Z), Math.hypot(X - x, Z - z), n, true)
  lower(b, wall(b, 531.3, -469.35, 531.2, -529.95), 60.603, 19, false, 1)
  lower(b, wall(b, 513.3, -513.7, 513.35, -469.3), 44.402, 13)
  for (const [x, z, X, Z] of [
    [513.35, -469.3, 520.2, -469.3],
    [524.5, -469.3, 531.3, -469.35],
  ])
    lower(b, wall(b, x, z, X, Z), 6.786, 2)
  const rear = frame(b, 522.364, -468.4)
  curtain(rear, 0, 6.023, 0.11, 3.252, 11.777, 3, 4, { frame: bronze, glass })
  glassEntry(rear, 0, 0.088, 0.269, 2.226, 2, { frame: frameMetal, hood: 1.271 })
  rear.box(0, 0.027, 2.119, 4.421, 0.094, 4.371, 0xafab9e, 5)
  const east = wall(b, 531.3, -469.35, 531.2, -529.95)
  glassEntry(east, 11.167, 0.066, 0.137, 2.193, 2, { frame: bronze })
  for (const [x, z, X, Z, n] of [
    [531.2, -522.35, 513.25, -522.35, 6],
    [531.3, -469.35, 531.2, -522.35, 16],
    [513.25, -522.35, 513.35, -469.3, 16],
    [513.35, -469.3, 531.3, -469.35, 6],
  ])
    tier(b, x, z, X, Z, 12, 17.5, n)
  for (const [x, z, X, Z, n] of [
    [527.35, -522.35, 517.15, -522.35, 3],
    [530.1, -470.55, 530, -521.15, 16],
    [514.45, -521.15, 514.55, -470.5, 16],
    [514.55, -470.5, 530.1, -470.55, 5],
  ])
    tier(b, x, z, X, Z, 17.5, 22.7, n)
  for (const [x, z, X, Z, n] of [
    [526.1, -519.95, 518.35, -519.95, 2],
    [528.85, -508.75, 528.85, -518.75, 3],
    [515.65, -518.75, 515.7, -508.75, 3],
    [515.7, -508.75, 528.85, -508.75, 4],
  ])
    tier(b, x, z, X, Z, 22.7, 25.8, n)
  const crown = frame(b, 522.271, -519.956, Math.PI)
  for (const x of [-2.544, 2.544]) {
    crown.box(x, 26.136, 0.141, 0.213, 2.946, 0.261, bronze)
    crown.box(x, 26.158, 0.253, 0.079, 2.891, 0.141, buff)
  }
}
