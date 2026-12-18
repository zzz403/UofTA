// The Jackman building fronts both Walmer and Spadina. Begin beside the
// McCain Pavilion on Spadina Rd. Survey metres follow road centre, then the
// walking line to the Exam Centre doors. Junctions have explicit turn arcs.
import { roadX } from './traffic.js'
const path = [],
  widths = [],
  distances = [],
  turns = []
let metres = 0
function point(x, z, w) {
  const p = path.at(-1)
  if (p) metres += Math.hypot(x - p[0], z - p[1])
  path.push([x, z])
  widths.push(w)
  distances.push(metres)
}
function corner(x, z, ex, ez, w, sign, name) {
  const [a, b] = path.at(-1),
    width = widths.at(-1)
  const turn = { start: metres, sign, name, index: path.length - 1 }
  for (let j = 1; j <= 10; j++) {
    const t = j / 10,
      u = 1 - t
    point(a * u * u + 2 * x * t * u + ex * t * t, b * u * u + 2 * z * t * u + ez * t * t, width * u + w * t)
  }
  turns.push({ ...turn, end: metres })
}
point(-509.41, -1086.8, 7.13)
point(-510.71, -1008, 7.22)
point(-511.85, -908, 7.24)
point(-512.9, -813, 7.18)
point(-512.74, -735.8, 6.94)
corner(-512.43, -722.67, -499.7, -722.56, 6.2, -1, 'Bloor St W')
point(-459, -722.15, 6.61)
point(-349, -721.73, 6.53)
point(-250, -721.16, 6.22)
point(-187.67, -721.3, 6.27)
corner(-175.44, -721.35, roadX(-708), -708, 5.1, 1, 'St. George St')
for (let z = -687; z <= 244; z += 23) point(roadX(z), z, 4.87)
for (const z of [250, 259, 266, 272, 278, 284, 290, 296]) point(roadX(z), z, z < 263 ? 4.97 : 6.07)
corner(-162.6, 308.8, -149.21, 309.66, 7.1, -1, 'College St')
point(-96, 310.42, 7.15)
point(-3, 311.4, 7.21)
point(35, 311.39, 7.15)
corner(47.61, 311.52, 47.65, 324.48, 5.14, 1, 'McCaul St')
point(47.68, 355, 5.12)
point(47.57, 389.46, 5.12)
export const parkDistance = metres
export const entrance = [55.9, 389.62]
export const examPath = [...path, entrance]
export const directions = turns
export const distancesAt = distances
const unit = path.map(([x, z], i) => {
  const [a, b] = path[Math.max(i - 1, 0)],
    [c, d] = path[Math.min(i + 1, path.length - 1)]
  const u = c - a,
    v = d - b,
    n = Math.hypot(u, v)
  return [u / n, v / n]
})
// Binary search only at setup. Shared linear referencing means a wheel,
// a signal and a replay all agree on the same distance along the route.
const indices = new Uint16Array(Math.ceil(metres) + 2)
for (let j = 0, i = 0; j < indices.length; j++) {
  while (i + 2 < path.length && distances[i + 1] <= j) i++
  indices[j] = i
}
export function examPoint(distance, side = 0) {
  let i = indices[Math.max(0, Math.min(indices.length - 1, Math.floor(distance)))]
  if (distance >= distances[i + 1] && i + 2 < path.length) i++
  const f = (distance - distances[i]) / (distances[i + 1] - distances[i])
  const [a, b] = path[i],
    [x, z] = path[i + 1]
  const [u, v] = unit[i],
    [c, d] = unit[i + 1]
  const yaw = Math.atan2(u + (c - u) * f, -v - (d - v) * f)
  const w = widths[i] + f * (widths[i + 1] - widths[i])
  return { x: a + (x - a) * f + side * Math.cos(yaw), z: b + (z - b) * f + side * Math.sin(yaw), yaw, w }
}
export function nextTurn(distance) {
  return turns.find((t) => distance < t.end)
}
