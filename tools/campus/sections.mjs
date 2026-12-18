// Extract the parts of the handmade facades that project into the walk.
// The base building survey already supplies almost all of the collision.
// At positions such as projecting bay windows, doorway reveals and arcades,
// intersect only where the camera can actually pass, relative to each
// stair/terrace, so upper storeys never close a covered walk.
//
// Offline only. "npm run build:sections" refreshes the centimetre line
// segments in streets.bin, without importing mesh code on the walking path.
import { readFileSync, writeFileSync } from 'node:fs'
import { inflateSync, deflateSync } from 'node:zlib'
import { MeshLambertMaterial } from 'three'
import { world } from '../world.mjs'
import { monuments } from '../../src/city/monuments.js'
import { walking, facadeClearance } from '../../src/city/walking.js'
import { decodeBlocks } from '../../src/city/data.js'

const streets = new URL('../../assets/streets.bin', import.meta.url)
const city = JSON.parse(inflateSync(readFileSync(streets)))
const bytes = inflateSync(readFileSync(new URL('../../assets/blocks.bin', import.meta.url)))
const survey = decodeBlocks(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
const barriers = (await world()).distantBarriers
const source = { ...city, sections: [] }
// Keep the original reachability grid intact. Inserting a section on
// the fly can otherwise erase a walkable cell that the final street
// build restores after testing real clearance at its centre.
const access = walking(source, survey, barriers)
access.connected()
const nav = walking(source, survey, barriers)
const candidates = []
const unique = new Set()
const point = (x, z) => [Math.round(x * 100), Math.round(z * 100)]
const eye = (x, z) => nav.groundY(x, z) + 1.65

// Each source batch is discarded immediately. Read the final, quantised
// draw positions including the very last LOD, in exactly the rendered frame.
function add(mesh) {
  const geom = mesh.geometry,
    positions = geom.attributes.position.array
  const tris = geom.index.array,
    scale = mesh.scale.x
  const { x, y, z } = mesh.position
  const p = new Float64Array(positions.length)
  for (let i = 0; i < p.length; i += 3) {
    p[i] = x + positions[i] * scale
    p[i + 1] = y + positions[i + 1] * scale
    p[i + 2] = z + positions[i + 2] * scale
  }
  for (let j = 0; j < tris.length; j += 3) {
    const a = tris[j] * 3,
      b = tris[j + 1] * 3,
      c = tris[j + 2] * 3
    const lo = Math.min(p[a + 1], p[b + 1], p[c + 1]),
      hi = Math.max(p[a + 1], p[b + 1], p[c + 1])
    if (hi < 1.52 || hi - lo < 0.254 || lo > 13.1) continue
    const h = eye((p[a] + p[b] + p[c]) / 3, (p[a + 2] + p[b + 2] + p[c + 2]) / 3)
    if (h < lo || h >= hi) continue
    const span = []
    for (let i = 0; i < 3; i++) {
      const l = tris[j + i] * 3,
        r = tris[j + ((i + 1) % 3)] * 3
      if (p[l + 1] > h === p[r + 1] > h) continue
      const t = (h - p[l + 1]) / (p[r + 1] - p[l + 1])
      span.push(p[l] + (p[r] - p[l]) * t, p[l + 2] + (p[r + 2] - p[l + 2]) * t)
    }
    if (span.length !== 4) continue
    const [X, Z, U, V] = span
    const length = Math.hypot(U - X, V - Z)
    if (length < 0.004) continue
    // Split at changes of walk level. A triangle may span a stair tread
    // and a footpath several metres below the tread.
    const pieces = Math.ceil(length / 0.089)
    let start = -1
    for (let i = 0; i <= pieces; i++) {
      if (i < pieces) {
        const t = (i + 0.5) / pieces,
          u = X + (U - X) * t,
          v = Z + (V - Z) * t
        const level = eye(u, v)
        if (level >= lo - 0.014 && level <= hi + 0.014 && nav.free(u, v)) {
          if (start < 0) start = i
          continue
        }
      }
      if (start < 0) continue
      const from = point(X + ((U - X) * start) / pieces, Z + ((V - Z) * start) / pieces)
      const to = point(X + ((U - X) * i) / pieces, Z + ((V - Z) * i) / pieces)
      start = -1
      const key = from + ':' + to
      if (unique.has(key) || unique.has(to + ':' + from)) continue
      unique.add(key)
      candidates.push([...from, ...to, Math.hypot(to[0] - from[0], to[1] - from[1])])
    }
  }
  geom.dispose()
}
const material = new MeshLambertMaterial()
await monuments({ add }, { trim: material, pool: material }, { add() {} }, () => {})
// Take the long profiles first. Once a face has been guarded, do not
// store its back, a second window frame, or another slice of the same wall.
const segments = []
for (const [x, z, u, v, len] of candidates.sort((a, b) => b[4] - a[4])) {
  const count = Math.max(1, Math.ceil(len / 9))
  for (let i = 0; i <= count; i++) {
    const t = count ? i / count : 0
    const X = (x + t * (u - x)) * 0.01,
      Z = (z + t * (v - z)) * 0.01
    if (!nav.free(X, Z) || !access.cellFor(X, Z)) continue
    segments.push(x, z, u, v)
    // Preserve a half-sample margin in this scratch index. The live walk
    // expands all exported segments by the full camera clearance.
    nav.line(x * 0.01, z * 0.01, u * 0.01, v * 0.01, facadeClearance - 0.054)
    break
  }
}
console.log(segments.length / 4, 'supplemental facade sections from', candidates.length, 'exposed edges')
if (process.argv.includes('--write')) {
  city.sections = segments
  writeFileSync(streets, deflateSync(JSON.stringify(city), { level: 9 }))
} else if (JSON.stringify(segments) !== JSON.stringify(city.sections)) {
  throw Error('Exterior detail changed. Run npm run build:sections to refresh collision.')
}
