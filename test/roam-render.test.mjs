import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { quality, roamActive } from '../src/quality.js'
import { boundsOf, masonryScreens } from '../src/city/screens.js'
import { revealDetails } from '../src/visibility.js'

const rest = { x: 0, z: 0 }
test('a stopped player can turn, start moving, or push against a door without entering the idle frame cap', () => {
  const now = 1500
  const active = (key, lastLook = 0, stick = rest) =>
    roamActive(new Set(key ? [key] : []), stick, 0, now, lastLook)
  for (const code of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD'])
    assert.ok(active(code), code)
  assert.ok(active('', now - 35))
  assert.ok(active('', 0, { x: 0, z: 0.35 }))
  assert.ok(!active('', now - 500))
  assert.ok(!active('ShiftLeft'))
})
test('the auto setting tolerates isolated hitches and adapts to sustained GPU stalls even below 6 fps', () => {
  const q = quality()
  const sample = (dt, n) => {
    for (let i = 0; i < n; i++) q.sample(dt, true)
  }
  sample(1 / 60, 90)
  sample(0.24, 1)
  sample(1 / 60, 96)
  assert.equal(q.scale(1200, 750, 1, false), 1)
  sample(0.24, 33)
  assert.ok(q.economy && q.reduced)
  q.select('high')
  sample(0.24, 55)
  assert.ok(!q.economy && !q.reduced)
})
const block = { x: 0, z: -95.06, w: 5, d: 5, cos: 1, sin: 0, height: 32.76 }
const box = (x, z, w = 2, d = 2, h = 12) =>
  boundsOf({
    min: { x: x - w, z: z - d, y: 0 },
    max: { x: x + w, z: z + d, y: h },
  })
test('only a fully screened block is omitted, never the tower itself, an edge or a tall visible roof', () => {
  const masks = masonryScreens([block])
  masks.prepare(0, -80, 1.65)
  const hidden = (...args) => masks.obscured(0, -80, box(...args))
  assert.ok(hidden(0, -145))
  assert.ok(!hidden(0, -95.06, 5, 5, 32.76))
  assert.ok(!hidden(0, -81))
  assert.ok(!hidden(0, -113, 2, 2, 120))
  assert.ok(!hidden(13, -111, 3, 4))
  assert.ok(!hidden(55, -119))
  assert.ok(!hidden(0, -60))
  masks.prepare(24, -78, 1.65)
  assert.ok(!masks.obscured(24, -78, box(0, -145)))
  const turned = masonryScreens([{ ...block, x: 0, z: 0, cos: Math.SQRT1_2, sin: Math.SQRT1_2 }])
  turned.prepare(10, 10, 2)
  assert.ok(turned.obscured(10, 10, box(-22, -22)))
  assert.ok(!turned.obscured(10, 10, box(24, -22)))
})
test('the close doorway view exits when a corner shows paving, sky, another wing or the lawn', () => {
  const { sheltered } = masonryScreens([])
  const at = (z, yaw, pitch, aspect = 1.7) => sheltered(0, z, 2.1, yaw, pitch, aspect, 50)
  assert.ok(at(-89, 0, 0.09))
  assert.ok(!at(-89, Math.PI, 0))
  assert.ok(!at(-86, 0, 0))
  assert.ok(!at(-88, 0, 0, 3.8))
  assert.ok(!at(-89, 0, -0.78))
  assert.ok(!at(-89, 0, 1.44))
  assert.ok(!at(-85, 0.42, 0.44))
  assert.ok(!at(-71, 0, 0.23))
})
test('a tower-only draw restores all wings, material layers, and full shadow indices on exit', () => {
  const world = new T.Scene()
  const lights = new T.DirectionalLight()
  const tower = new T.Mesh(new T.BoxGeometry())
  const grass = new T.Mesh(new T.PlaneGeometry())
  tower.userData.porch = true
  tower.userData.towerEnd = 18
  world.add(lights, tower, grass)
  const { porch } = revealDetails(world, false)
  assert.ok(lights.layers.isEnabled(2) && tower.layers.isEnabled(2))
  assert.ok(!grass.layers.isEnabled(2))
  const original = tower.geometry.index
  porch(true)
  assert.equal(tower.geometry.drawRange.count, 18)
  porch(false)
  assert.equal(tower.geometry.drawRange.count, Infinity)
  assert.equal(tower.geometry.index, original)
  assert.ok(tower.layers.isEnabled(0))
})
