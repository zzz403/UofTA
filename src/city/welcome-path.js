// Centreline from the two ends of the UTSU Welcome Path. These are local
// metres, west to east. The high terrace rejoins the level map at both ends.
import { inside } from './data.js'

export const welcomeWalk = [
  [75.25, 74.6],
  [78.88, 82.96],
  [80.5, 86.15],
  [85.39, 94.44],
  [91.14, 104.17],
  [114.71, 105.14],
  [127.5, 109.92],
  [131.04, 130.67],
  [131.25, 137.31],
  [155.61, 140.82],
  [172.14, 142.7],
  [183.61, 143.37],
  [196.36, 143.84],
]
export const deckY = 1.103
function flight(start, end, width, runs, rails) {
  const [x, z] = start,
    dx = end[0] - x,
    dz = end[1] - z
  const length = Math.hypot(dx, dz),
    s = dx / length,
    c = dz / length
  const at = (u, v) => [x + u * c + v * s, z - u * s + v * c]
  const half = width / 2
  const steps = runs.map((v, i) => ({ v, to: runs[i + 1] ?? length, y: deckY - i * 0.148 }))
  return {
    x,
    z,
    s,
    c,
    width,
    length,
    at,
    steps,
    rails,
    a: Math.atan2(s, c),
    outline: [at(-half, 0), at(half, 0), at(half, length), at(-half, length)],
  }
}
const west = flight(
  welcomeWalk[2],
  welcomeWalk[1],
  10.72,
  [0, 0.55, 1.05, 1.55, 2.05, 2.55, 3.05],
  [-5.19, -1.79, 1.79, 5.19],
)
const east = flight(
  welcomeWalk[9],
  welcomeWalk[10],
  8.16,
  [0, 2.1, 2.56, 3.02, 3.48, 8.8, 9.26, 9.72],
  [-3.92, -1.37, 1.37, 3.92],
)
export const welcomeStairs = [west, east]
// The old laboratory's full-width sill returns as far as x = 80.915.
// This casing must wrap that return on all three storeys.
export const stairTower = [76.51, 94.532, 9.23, 4.602]
export const terrace = [
  west.outline[0],
  [91, 88.24],
  [94.92, 92.39],
  [105.73, 92.39],
  [105.73, 98.12],
  [139.21, 98.12],
  [139.21, 108.96],
  [146.27, 108.96],
  [146.27, 136.15],
  east.outline[1],
  east.outline[0],
  [150.27, 146.46],
  [150.27, 141.12],
  [123.46, 141.12],
  [123.46, 112.8],
  [80.41, 112.8],
  [80.41, 94.05],
  [76.15, 93.67],
  west.outline[1],
]
export const canopyPosts = [
  [82.12, 98.75],
  [94.48, 98.75],
  [103.38, 98.75],
  [111.98, 100.32],
  [110.64, 109.88],
]
export const plazaSculpture = [73.8, 79.6]
// The seated bronze stands on the paved fork beyond the east stair.
export const bethuneSite = { x: 192.84, z: 138.2, angle: 0.54 }
export const terraceBeds = [
  [137.88, 117.357, 9.42, 14.967],
  [138.073, 128.283, 6.329, 6.181],
  [124.72, 102.17, 11.72, 3.398],
]
export const welcomeSurfaces = [terrace, west.outline, east.outline]
export function welcomeHeight(x, z) {
  for (const f of welcomeStairs) {
    const dx = x - f.x,
      dz = z - f.z,
      t = dx * f.s + dz * f.c
    if (t < 0 || t > f.length || Math.abs(dx * f.c - dz * f.s) > f.width * 0.5) continue
    for (const step of f.steps) if (t < step.to) return step.y
  }
  return inside(x, z, terrace) ? deckY : 0
}

// Physical edges only. The ground beneath the upper lecture hall and
// the eastern link is outdoors. The three entrance doors stay closed.
export function welcomeBarriers({ line, box, post }) {
  post(...plazaSculpture, 0.691)
  box(bethuneSite.x, bethuneSite.z, .83, .94, bethuneSite.angle)
  post(bethuneSite.x, bethuneSite.z, .28)
  // The stairwell projects just beyond the original west laboratory.
  box(...stairTower)
  for (const f of welcomeStairs)
    for (const u of f.rails) line(...f.at(u, -0.32), ...f.at(u, f === west ? f.length + 0.33 : 10.16), 0.238)
  for (let i = 0; i < terrace.length; i++) {
    const p = terrace[i],
      q = terrace[(i + 1) % terrace.length]
    if (p === west.outline[1] || p === east.outline[1]) continue
    line(...p, ...q, 0.19)
  }
  for (const [x, z] of canopyPosts) box(x, z, 0.54, 0.54)
  for (const bed of terraceBeds) box(...bed)
  for (const z of [114.183, 117.219, 120.255, 123.291]) box(132.282, z, 0.5, 1.674)
  for (const x of [120.63, 123.78]) box(x, 104.393, 1.674, 0.5)
  for (let j = 0; j < 5; j++) box(93.62, 76.43 + j * 1.664, 0.18, 0.65)
  for (const [x, z, X, Z] of [
    [80.44, 108.46, 108.56, 108.46],
    [108.56, 108.46, 108.56, 112.92],
    [108.56, 112.8, 123.56, 112.8],
    [123.56, 112.8, 123.49, 141.15],
    [80.44, 157, 114.92, 157],
    [114.92, 157, 114.92, 141.12],
    [105.53, 99.51, 139.2, 99.51],
    [139.2, 99.51, 139.2, 94.86],
    [139.2, 94.86, 136.86, 94.86],
    [136.86, 94.86, 136.86, 75.78],
    [136.86, 75.78, 131.75, 75.78],
    [131.75, 75.78, 131.75, 72.85],
    [131.75, 72.85, 100.95, 72.85],
    [100.95, 72.85, 100.95, 87.1],
    [100.95, 87.1, 103.5, 87.1],
    [103.5, 87.1, 103.5, 93.45],
    [103.5, 93.45, 105.53, 93.45],
    [105.53, 93.45, 105.53, 99.51],
    [132.86, 99.5, 132.86, 109.12],
    [132.86, 109.12, 146.25, 109.12],
    [145.43, 136.1, 161.51, 136.1],
    [150.27, 146.45, 161.54, 146.45],
  ])
    line(x, z, X, Z, 0.256, true)
}
