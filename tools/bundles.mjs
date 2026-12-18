// Offline spatial cut for a time trial. Road surfaces remain whole tiles
// and the collision extract in trials.mjs is independent of rendering.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync, inflateSync } from 'node:zlib'
import { tracks } from '../src/tracks.js'
import { decodeBlocks } from '../src/city/data.js'
import { landmarkBuilders } from '../src/city/monuments.js'
import { Batch } from '../src/city/geometry.js'

function extent(list, step = 2, scale = 1) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity
  for (let i = 0; i < list.length; i += step) {
    const x = list[i] * scale,
      z = list[i + step - 1] * scale
    left = Math.min(x, left)
    right = Math.max(x, right)
    top = Math.min(z, top)
    bottom = Math.max(z, bottom)
  }
  return [left, top, right, bottom]
}
function distance(a, b) {
  return Math.hypot(Math.max(a[0] - b[2], b[0] - a[2], 0), Math.max(a[1] - b[3], b[1] - a[3], 0))
}
function envelope(point) {
  const [x, z] = point
  return [x, z, x, z]
}
const unpack = (name) => inflateSync(readFileSync('assets/' + name + '.bin'))
const original = JSON.parse(unpack('streets'))
const sky = unpack('skyline')
const blocks = unpack('blocks')
const n = blocks.readUInt32LE()
const headers = JSON.parse(blocks.subarray(4, n + 4))
const models = decodeBlocks(blocks.buffer.slice(blocks.byteOffset, blocks.byteOffset + blocks.byteLength))
let position = n + 4
const chunks = headers.map((row, i) => {
  const [, , h, nv, nf] = row
  const start = position
  position += (nv + nf) * 6
  return { row, h: h * 0.1, bytes: blocks.subarray(start, position), box: extent(models[i].points.flat(), 3) }
})
const builders = landmarkBuilders.map((build) => {
  const b = new Batch(true)
  build(b, { add() {} })
  return extent(b.p, 3)
})
if (position !== blocks.length) throw Error('Survey misaligned')

for (const t of tracks.slice(1)) {
  const bounds = extent(t.path.flat())
  const strip = t.path.map(envelope)
  const near = (box, reach) =>
    distance(bounds, box) < reach + 18 && strip.some((b) => distance(b, box) < reach + 18)
  const bits = chunks.filter(({ h, box }) => near(box, h > 47 ? 585 : 304))
  let header = JSON.stringify(bits.map((b) => b.row))
  if (header.length % 2) header += ' '
  const pre = Buffer.alloc(4)
  pre.writeUInt32LE(Buffer.byteLength(header))
  const survey = Buffer.concat([pre, Buffer.from(header), ...bits.map((b) => b.bytes)])
  const data = {
    version: original.version,
    outline: original.outline,
    track: t.id,
    details: builders.flatMap((b, i) => (near(b, 163) ? [i] : [])),
    blocks: original.blocks.filter(([, , h, rings]) => near(extent(rings[0], 2, 0.1), h > 442 ? 584 : 279)),
    ground: original.ground.filter(([x, z]) => near([x * 152, z * 152, x * 152 + 152, z * 152 + 152], 215)),
    lanes: original.lanes.filter(([, line]) => near(extent(line, 2, 0.1), 219)),
    tram: original.tram.filter((row) => near(extent(row, 2, 0.1), 215)),
    walkers: original.walkers.filter((row) => near(extent(row, 2, 0.1), 102)),
    sections: [],
  }
  const originalWalls = original.sections
  for (let k = 0; k < originalWalls.length; k += 4) {
    const wall = originalWalls.slice(k, k + 4)
    if (near(extent(wall, 2, 0.01), 112)) data.sections.push(...wall)
  }
  for (const key of [
    'trees',
    'cross',
    'lamps',
    'signals',
    'benches',
    'racks',
    'transit',
    'doors',
    'bins',
    'guides',
    'shelters',
  ]) {
    const reach = key === 'trees' ? 260 : ['signals', 'cross', 'lamps', 'transit'].includes(key) ? 173 : 106
    data[key] = original[key].filter(([x, z]) => near(envelope([x * 0.1, z * 0.1]), reach))
  }
  // Keep the same metres per texel, including the original mip alignment.
  const left = Math.max(0, Math.floor((bounds[0] + 784 - 209) / 32) * 32)
  const top = Math.max(0, Math.floor((bounds[1] + 1232 - 209) / 32) * 32)
  const w = Math.min(1792, Math.ceil((bounds[2] + 784 + 209) / 32) * 32) - left
  const h = Math.min(2432, Math.ceil((bounds[3] + 1232 + 209) / 32) * 32) - top
  data.cover = [784.5 - left, 1232.5 - top, w, h]
  const texture = Buffer.alloc(2 * w * h)
  for (let k = 0; k < h; k++) {
    const from = ((k + top) * 1792 + left) * 2
    sky.copy(texture, 2 * w * k, from, from + 2 * w)
  }
  const json = Buffer.from(JSON.stringify(data))
  const size = Buffer.alloc(8)
  size.writeUInt32LE(json.length)
  size.writeUInt32LE(survey.length, 4)
  const result = deflateSync(Buffer.concat([size, json, survey, texture]), { level: 9 })
  writeFileSync('assets/track_' + t.id + '.bin', result)
  console.log(
    t.id,
    result.length + ' bytes',
    bits.length + ' models',
    data.trees.length + ' trees',
    data.details.length + '/' + builders.length + ' landmarks',
    w + ' × ' + h,
  )
}
