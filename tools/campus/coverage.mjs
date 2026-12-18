// A triage tool for the second side of a building. A dense handmade
// entrance alone does not indicate that the rear elevations are modelled.
// Run on original metre coordinates. Neither the table nor this script is
// included in the game. The six original buildings use separate meshes.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { Batch } from '../../src/city/geometry.js'
import { landmarkBuilders } from '../../src/city/monuments.js'
import { campusCode, findPlace, directory } from '../../src/city/places.js'

export const entries = readFileSync(new URL('./buildings.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\n/)
  .map((s) => s.trim().split(/\s+/))
const procedures = new Map(landmarkBuilders.map((b) => [b.name, b]))
const cache = new Map()
function inspect(name) {
  if (cache.has(name)) return cache.get(name)
  const model = procedures.get(name)
  if (!model) throw Error('Missing construction procedure ' + name)
  const b = new Batch(true)
  const panes = []
  // Only actual, site-specific glazed panels. No shader windows or
  // automatically repeated frames from the base city model.
  const draw = b.quad
  b.quad = function (a, p, c, d, col, tag, rows) {
    draw.call(this, a, p, c, d, col, tag, rows)
    if (tag !== 1 && tag !== 12 && tag !== 14) return
    if (Math.abs(p[1] - a[1]) > 0.03 || Math.abs(c[1] - d[1]) > 0.03) return
    const dx = p[0] - a[0],
      dz = p[2] - a[2],
      w = Math.hypot(dx, dz),
      h = c[1] - p[1]
    if (w < 0.27 || Math.abs(h) < 0.4) return
    const bearing = Math.atan2(-dz * h, dx * h)
    const x = (a[0] + p[0] + c[0] + d[0]) / 4
    const z = (a[2] + p[2] + c[2] + d[2]) / 4
    panes.push({ x, z, bearing, w, area: w * Math.abs(h) })
  }
  model(b, { add() {} })
  const count = b.levels.reduce((acc, list) => acc + list.length / 3, 0)
  if (!count || !b.p.every(Number.isFinite)) throw Error('Empty geometry in ' + name)
  const result = { count, panes }
  cache.set(name, result)
  return result
}

function directions(panes) {
  const sides = []
  // Test 12 directions at 30 degree intervals; slide the test in
  // 10-degree increments so a slightly angled bay is not split in two.
  for (let k = 0; k < 36; k++) {
    const a = (k * Math.PI) / 18
    const c = Math.cos(a),
      s = Math.sin(a)
    let min = Infinity,
      max = -Infinity,
      x = 0,
      z = 0,
      area = 0
    for (const p of panes) {
      if (Math.cos(p.bearing - a) < 0.966) continue
      const u = p.x * c - p.z * s
      min = Math.min(min, u - p.w * 0.5)
      max = Math.max(max, u + p.w * 0.5)
      x += p.x * p.area
      z += p.z * p.area
      area += p.area
    }
    if (area >= 6 && max - min >= 3.2) sides.push({ a, x: x / area, z: z / area, area })
  }
  // Ignore the reverse side of thin window boxes and the two jambs
  // of one small entrance. Keep parallel front/back faces on deep plans.
  const pair = sides.some((p) =>
    sides.some((q) => {
      const delta = Math.cos(p.a - q.a),
        dx = p.x - q.x,
        dz = p.z - q.z
      if (delta > 0.501 || Math.hypot(dx, dz) < 3) return false
      return delta > -0.866 || dx * Math.sin(p.a) + dz * Math.cos(p.a) > 3
    }),
  )
  return pair ? 2 : sides.length ? 1 : 0
}
export function coverage() {
  const rows = []
  if (entries.length !== 148 || new Set(entries.map((r) => r[0])).size !== 148)
    throw Error('Check the map index')
  for (const [code, ...names] of entries) {
    const place = findPlace(code)
    if (!place || campusCode(place) !== code || directory(code)[0] !== place) throw Error('Check ' + code)
    const core = names[0].startsWith('@')
    const details = core ? [] : names.map(inspect)
    const panes = details.flatMap((g) => g.panes)
    const sides = core || code === 'BI' ? null : directions(panes)
    rows.push({ code, id: place.id, en: place.en, zh: place.zh, names, sides })
  }
  if (new Set(rows.map((row) => row.id)).size !== entries.length) throw Error('Duplicate map site')
  return rows
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = coverage()
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows))
  else
    for (const n of [null, 0, 1, 2]) {
      const codes = rows.filter((row) => row.sides === n).map((row) => row.code)
      console.log(n ?? 'excluded', codes.length, codes.join(' '))
    }
}
