import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { decodeBlocks, inside } from '../src/city/data.js'
import { walking } from '../src/city/walking.js'

const unpack = name => inflateSync(readFileSync(new URL('../assets/' + name + '.bin', import.meta.url)))
const data = JSON.parse(unpack('streets'))
const bytes = unpack('blocks')
const nav = walking(data, decodeBlocks(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)))

function checkSegment(label, a, b) {
  assert.ok(nav.clear(...a, ...b) && nav.clear(...b, ...a), label + ' blocked at ' + a + ' / ' + b)
}

test('All mapped pedestrian crossings inside the playable area remain open in both directions', () => {
  const counts = [0, 0, 0, 0, 0, 0]
  for (const [x, z, u, v, style, width] of data.cross) {
    const a = [x / 10, z / 10], b = [u / 10, v / 10]
    if (!inside(...a, nav.outline) || !inside(...b, nav.outline)) continue
    assert.ok(Number.isInteger(style) && style >= 0 && style < counts.length)
    assert.ok(width > 0 && width <= 150)
    counts[style]++
    checkSegment('Crossing', a, b)
  }
  assert.ok(counts.every(n => n > 0) && counts.reduce((a, b) => a + b) >= 380)
})

test('Campus shortcuts remain continuous across arcade, walkway and curb seams', () => {
  const paths = [
    ['Earth Sciences arcade', [-352.23,-82.8],[-352.28,-64],[-352.28,-1],[-352.4,10],[-352.4,78.1]],
    ['ES1050 approach', [-353.4,5.38],[-353.4,16.82],[-355.35,16.82],[-355.64,15.698]],
    ['Bancroft north', [-435,2.38],[-354,2.77]],
    ['Bancroft south', [-435,7.6],[-354,8]],
    ['Huron west', [-328,-82],[-328,82]],
    ['Willcocks', [-315,-92.5],[-190,-91.25]],
    ['St George west', [-185,-100.3],[-187,-305.5]],
    ['St George east', [-170,-99],[-170,-308]],
    ['Wilson gate to opposite sidewalk', [-115,-135.11],[-205.8,-135.11]],
    ['UC north court', [-31.06,-153.79],[20.31,-153.68]],
    ['Trinity', [18.54,-404.8],[18.45,-384.67]],
    ['Galbraith', [-170.5,207.28],[-103,207.3]],
    ['Discovery Lane', [92.7,181.09],[92.7,189.61]],
    ['St Hilda’s south', [-108.93,-429.97],[-92.96,-430.16],[-88.29,-427.19],[-67.91,-427.05],[-55.31,-428.41]],
    ['Engineering Annex south', [-67.64,228.13],[-70.41,234.29],[-110.91,234.29],[-116.13,231.89],[-116.3,244.42]],
    ['Athletic Centre west', [-476.55,-261.98],[-470.68,-266.44],[-469.79,-278.38],
      [-465.21,-279.32],[-459.69,-284.77],[-449.97,-284.53],[-443.93,-284.43]],
    ['Athletic Centre north', [-443.99,-289.57],[-443.93,-284.43],[-443.93,-283.42]],
    ['Renaissance Plaza', [384.32,-725.91],[385.82,-811.74]],
    ['Larkin south', [-44.18,-442.77],[-38,-441.97],[-32,-441.86],[7.26,-441.55],[8.98,-442.12]],
    ['Koffler House', [-441.63,4.73],[-446.53,5.07],[-449.38,5.9]],
  ]
  for (const [label, ...p] of paths) {
    for (let i = 1; i < p.length; i++) {
      const [x,z] = p[i-1], [u,v] = p[i]
      checkSegment(label, p[i-1], p[i])
      const n = Math.ceil(2 * Math.hypot(u-x, v-z))
      for (let j = 0; j <= n; j++) {
        const a = x + j * (u-x)/n, b = z + j * (v-z)/n
        const surface = nav.surface(a, b)
        assert.ok([1,2,4,5,9,10].includes(surface), label + ' missing pavement at ' + [a,b])
      }
    }
  }
})

test('Walking guidance uses the narrow paths without detours around the whole block', () => {
  for (const [label,a,b,limit] of [
    ['St Hilda’s south', [-108.93,-429.97],[-55.31,-428.41],57],
    ['Engineering Annex south', [-110.91,234.29],[-70.41,234.29],42],
    ['Athletic Centre west to north', [-476.55,-261.98],[-443.93,-284.43],54],
    ['Renaissance Plaza', [384.32,-725.91],[385.84,-812.10],90],
  ]) {
    for (const [start,end] of [[a,b],[b,a]]) {
      const path = nav.route(...start,...end)
      assert.ok(path && path.length > 1, label + ' unreachable')
      let distance = 0
      for (let i=1; i<path.length; i++) {
        checkSegment(label,path[i-1],path[i])
        distance += Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
      }
      assert.ok(distance <= limit, label + ' detour of ' + distance.toFixed(1) + ' m')
    }
  }
})
