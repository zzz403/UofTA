// Compact, renderer-independent course for the browser and score verifier.
import { world } from './world.mjs'
import { validateLight } from './light-layout.mjs'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const {
  scene,
  barriers,
  floors,
  pools,
  run: { people, rugs, types },
} = await world()
console.log('Verified baked daylight on', validateLight(scene), 'vertices')
const found = new Map(),
  paths = []
const walkers = people.map(
  ({ type, path, d = 0, speed = 0, side = 0, phase, scale, pose = 1, x, z, dir = 0, lawn }) => {
    if (path && !found.has(path)) {
      const length = path.getLength()
      const line = path
        .getSpacedPoints(Math.ceil(length / 0.32))
        .flatMap((p) => [Math.round(p.x * 1000), Math.round(p.z * 1000)])
      // Identical paths are shared by students travelling in opposite directions.
      const id = paths.findIndex(([len, coords]) => len === length && coords.join() === line.join())
      found.set(path, id < 0 ? paths.push([length, line]) - 1 : id)
    }
    return [type, found.get(path) ?? -1, d, speed, side, phase, scale, pose, x, z, dir, +!!lawn]
  },
)
const obstacles = (boxes) => boxes.map(({ x, z, w, d, cos, sin, h }) => [x, z, w, d, cos, sin, h])
const data = {
  barriers: obstacles(barriers),
  floors: obstacles(floors),
  paths,
  walkers,
  rugs,
  types,
  pools: pools.map(({ x, z, r, s, phase }) => ({ x, z, r, s, phase })),
}
const json = JSON.stringify(data, (k, v) => (typeof v === 'number' ? Math.round(v * 1e7) / 1e7 : v))
const hash = createHash('sha256').update(json).digest('hex').slice(0, 12)
writeFileSync('src/course.json', '{"id":"' + hash + '",' + json.slice(1) + '\n')
console.log(
  'Course',
  hash,
  walkers.length,
  'students,',
  rugs.length,
  'picnics,',
  pools.length,
  'puddles,',
  paths.length,
  'paths',
)
