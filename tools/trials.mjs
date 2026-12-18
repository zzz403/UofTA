import { inflateSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { world } from './world.mjs'
import { tracks } from '../src/tracks.js'
import { walking } from '../src/city/walking.js'
import { decodeBlocks } from '../src/city/data.js'
import { createHash } from 'node:crypto'

// ODbL course extracts. Preserve the measured obstacle radius, including
// small gate jambs, without putting the full survey on the API server.
export function traceTrack(nav, track) {
  const selected = new Set()
  const points = track.path
  const output = new Set()
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [a, b] = points[i]
    if (!nav.clear(x, z, a, b)) throw Error(track.id + ' path blocked at section ' + i)
    const n = Math.ceil(Math.hypot(a - x, b - z) / 3)
    for (let k = 0; k <= n; k++)
      nav.nearbyWalls(x + ((a - x) * k) / n, z + ((b - z) * k) / n, track.width + 2, selected)
  }
  function dist(x, z) {
    let result = Infinity
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        dx = points[i][0] - a,
        dz = points[i][1] - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      result = Math.min(result, (a + t * dx - x) ** 2 + (b + t * dz - z) ** 2)
    }
    return result
  }
  for (const { a, b, c, d, r, d2 } of selected) {
    const n = Math.max(1, Math.ceil(Math.sqrt(d2)))
    for (let k = 0; k <= n; k++) {
      if (dist(a + ((c - a) * k) / n, b + ((d - b) * k) / n) > (track.width + r + 0.55) ** 2) continue
      const points = [a, b, c, d, r].map((x) => Math.round(x * 1000))
      output.add(points.join(','))
      break
    }
  }
  return [...output].sort().flatMap((s) => s.split(',').map(Number))
}
export function compile(nav) {
  return Object.fromEntries(tracks.slice(1).map((t) => [t.id, traceTrack(nav, t)]))
}
if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const data = JSON.parse(inflateSync(readFileSync('assets/streets.bin')))
  const buf = inflateSync(readFileSync('assets/blocks.bin'))
  const models = decodeBlocks(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
  const { distantBarriers } = await world()
  const result = compile(walking(data, models, distantBarriers))
  const json = JSON.stringify(result)
  const bytes = createHash('sha256').update(json).digest('hex').slice(0, 12)
  writeFileSync('src/course-fences.json', json + '\n')
  console.log(
    'Time trials:',
    json.length,
    'bytes',
    bytes,
    Object.entries(result)
      .map(([k, v]) => k + ' ' + v.length / 5)
      .join(', '),
  )
}
