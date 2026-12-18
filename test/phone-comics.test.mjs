import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { phoneHand } from '../src/hands.js'
import { comicLayer, comicSVG } from '../src/comic.js'

test('the phone grip has one closed hand, supports the sides and leaves the map and bottom edge free', () => {
  const group = new Group()
  phoneHand(group)
  const [skin, ...nails] = group.children
  const points = skin.geometry.getAttribute('position')
  const triangles = skin.geometry.index.array
  const edges = new Map()
  const parents = Array.from({ length: points.count }, (_, n) => n)
  function root(n) {
    while (parents[n] !== n) {
      parents[n] = parents[parents[n]]
      n = parents[n]
    }
    return n
  }
  for (let i = 0; i < triangles.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = triangles[i + j],
        b = triangles[i + ((j + 1) % 3)]
      const key = Math.min(a, b) * points.count + Math.max(a, b)
      edges.set(key, (edges.get(key) || 0) + 1)
      parents[root(b)] = root(a)
    }
  }
  assert.equal(new Set(parents.map(root)).size, 1, 'all fingers join the palm')
  for (const count of edges.values()) assert.equal(count, 2, 'skin should be watertight')
  const fingerBands = new Set()
  let thumb = false
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    assert.ok(Number.isFinite(x + y + z))
    assert.ok(x > 0.5 || y > -1.07, 'no isolated finger below the phone')
    assert.ok(z < 0.087 || Math.abs(x) > 0.33, 'centre of the glass is clear')
    if (x < -0.565 && z > 0.09) fingerBands.add(y > 0.07 ? 'index' : y > -0.174 ? 'middle' : 'ring')
    if (x > 0.34 && x < 0.49 && z > 0.11 && y > 0.02) thumb = true
  }
  assert.equal(fingerBands.size, 3)
  assert.ok(thumb)
  // Each visible nail should meet the curved fingertip all the way to the corners.
  assert.equal(nails.length, 4)
  const origin = new Vector3(),
    direction = new Vector3(),
    ray = new Raycaster()
  ray.far = 0.03
  for (const mesh of nails) {
    const { position, normal } = mesh.geometry.attributes
    for (const i of [0, 12, 71, position.count - 13, position.count - 1]) {
      origin.fromBufferAttribute(position, i)
      direction.fromBufferAttribute(normal, i)
      if (direction.z > 0) direction.negate()
      ray.set(origin, direction)
      const hit = ray.intersectObject(skin, false)[0]
      assert.ok(hit && hit.distance < 0.009, 'nail follows the skin')
    }
  }
})

test('comic lettering has localized art, separate halftone patterns and a delayed jump reward', () => {
  const labels = { call: '借过一下！', jump: '干净落地！', wet: '鞋湿了！', think: '抄近路？' }
  for (const locale of ['en', 'zh']) {
    const ids = new Set()
    for (const [kind, label] of Object.entries(labels)) {
      const art = comicSVG(kind, locale)
      assert.ok(art.includes(label) === (locale === 'zh'))
      assert.match(art, /<svg .*viewBox=/)
      assert.doesNotMatch(art, /undefined|NaN|Infinity/)
      assert.equal(art.includes('class="ink-bonus"'), kind === 'jump')
      for (const [, id] of art.matchAll(/<pattern id="([^"]+)"/g)) {
        assert.ok(!ids.has(id))
        ids.add(id)
      }
    }
    assert.equal(ids.size, 8)
  }
})

test('calling and landing can overlap, repeat, expire and clear on a menu change', () => {
  const cards = new Set()
  const layer = {
    ownerDocument: {
      createElement: () => ({
        dataset: {},
        classList: new Set(),
        remove() {
          cards.delete(this)
        },
      }),
    },
    append: (card) => cards.add(card),
    replaceChildren: () => cards.clear(),
  }
  const comic = comicLayer(layer)
  const keys = () => [...cards].map((card) => card.dataset.event)
  comic.play('jump', 1.05, 'en')
  comic.step(0.17)
  comic.play('call', 1.16, 'en')
  comic.play('call', 1.16, 'zh')
  assert.deepEqual(keys(), ['jump', 'call'])
  comic.step(0.79)
  assert.ok([...cards][0].classList.has('leaving'))
  comic.step(0.1)
  assert.deepEqual(keys(), ['call'])
  comic.step(0.3)
  assert.deepEqual(keys(), [])
  comic.play('think', 1.86, 'zh')
  comic.clear()
  comic.step(0.3)
  assert.deepEqual(keys(), [])
})
