import { places } from '../places.js'

// The map also includes long street views, intersections, and duplicate
// angles. Keep their notes in the atlas, without pinning them in the air.
const vistas = new Set('LAWN DJ WRAP SOUTH BANC KCR BACK HHC BLOOR PARK COLLEGE RLT CHEST'.split(' '))
export const sites = places.filter((p) => !p.below && !vistas.has(p.id))

// The bookmarks look towards the inside of a building or into an arch.
// Use its street-facing edge for the pin. Ignore bollards, railings and trees.
function front(nav, x, z, u, v, reach) {
  const seen = new Set()
  let best = Infinity
  for (let i = 0; i <= reach + 3; i += 6) {
    const walls = nav.nearbyWalls(x + u * i, z + v * i, 3.05)
    for (const w of walls) {
      if (seen.has(w)) continue
      seen.add(w)
      if (
        !w.wallID &&
        !w.facade &&
        (w.r !== 0.27 || w.d2 < 2.56 || Math.abs(w.a) > 149 || w.b < -160 || w.b > 151)
      )
        continue
      const det = u * w.dz - v * w.dx
      if (Math.abs(det) < 1e-7) continue
      const a = w.a - x,
        b = w.b - z
      const t = (a * w.dz - b * w.dx) / det,
        s = (a * v - b * u) / det
      if (t > 0.12 && t < best && s >= 0 && s <= 1) best = t
    }
    if (best <= i + 3) break
  }
  return best
}
export function anchor(nav, p) {
  const dx = p.tx - p.x,
    dz = p.tz - p.z
  const d = Math.hypot(dx, dz),
    u = dx / d,
    v = dz / d
  const near = front(nav, p.x, p.z, u, v, d + 6)
  if (p.id === 'BETH') return { p, x:p.tx, z:p.tz, u, v, offset:d, d, near, y:1.61 }
  const offset = Math.max(0.8, Math.min(p.id === 'VARSITY' ? 26 : d, near) - 0.76)
  const x = p.x + offset * u,
    z = p.z + offset * v
  // A few bookmarks frame a tall tower from very close to the entrance.
  const y =
    nav.groundY(x, z) + Math.max(Math.min(5.4, 2.62 + 0.067 * offset), 1.65 + offset * Math.tan(p.pitch - 0.19))
  return { p, x, z, u, v, offset, d, near, y }
}
export function visible(nav, point, x, z, d = Math.hypot(point.x - x, point.z - z)) {
  return d < 1 || front(nav, x, z, (point.x - x) / d, (point.z - z) / d, d) > d - 0.38
}
