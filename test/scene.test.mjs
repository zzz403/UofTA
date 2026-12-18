import { checkCampus } from './campus-checks.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { world } from '../tools/world.mjs'
import { validateLight } from '../tools/light-layout.mjs'
import { course, free } from '../src/race.js'

const geometry = world()

test('College Street scenery stays in the lawn view and off the McCaul approach', async () => {
  const { scene } = await geometry
  const walls = scene.children.filter((o) => ['brick', 'trim', 'glass'].includes(o.name))
  // The original lawn scene closes the horizon with eleven short façades.
  // Their east end crosses the southbound lane before the Exam Centre.
  const ray = new Raycaster(new Vector3(), new Vector3(0, 0, 1), 0, 27)
  for (const x of [-43.75, -17.5, 0, 26.25, 43.75, 44.9, 46.5, 47.35]) {
    ray.ray.origin.set(x, 2.05, 324)
    const hits = ray.intersectObjects(walls, false)
    assert.ok(hits.some((h) => h.object.name === 'brick'), 'classic skyline at ' + x)
    for (const { object, faceIndex } of hits) {
      const index = faceIndex * 3
      assert.ok(object.userData.backdrop?.some(([a, b]) => a <= index && index < b),
        'unexpected ' + object.name + ' in expanded map at x=' + x)
    }
  }
})

test('baked lighting is in sync and all 66 uprights sit on the college ridge', async () => {
  const { scene, barriers, pools } = await geometry
  assert.ok(validateLight(scene) > 3000000)
  assert.equal(barriers.length, course.barriers.length)
  assert.equal(pools.length, course.pools.length)
  const solid = scene.children.find((o) => o.name === 'solid')
  const slate = scene.children.find((o) => o.name === 'slate')
  // Test a strip just alongside the ironwork. Check the cap, plus both slopes
  // underneath it, through the projection of the lower gables near the tower.
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.9)
  for (let side of [-1, 1])
    for (let i = 0; i <= 32; i++) {
      const x = side * (5.16 + ((25.68 - 5.16) * i) / 32)
      for (const dz of [-0.23, 0.088, 0.23]) {
        ray.ray.origin.set(x, 21.48, -103.08 + dz)
        const obj = dz === 0.088 ? solid : slate
        const hits = ray.intersectObject(obj, false)
        assert.ok(hits.length, 'Missing support at x=' + x + ' dz=' + dz)
      }
    }
})
test('walk through the centre of the Simcoe approach and up to the last step', () => {
  let x = -68.06,
    z = 51.63
  const a = -2.291
  for (let i = 0; i < 430; i++) {
    let nx = x + 0.05 * Math.sin(a),
      nz = z - 0.05 * Math.cos(a)
    assert.ok(free(nx, nz, x, z), 'Obstruction at ' + nx + ', ' + nz)
    x = nx
    z = nz
  }
})

test('every stair railing meets the actual step surface, including the end posts', async () => {
  const { scene } = await geometry
  const steps = scene.children.filter((m) => m.name === 'steps')
  const metal = scene.children.filter((m) => m.name === 'solid')
  const cast = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.11)
  const side = (x, w) => [x - w, x + w]
  let count = 0
  // Local reference points are independent of the railing mesh generator.
  // Each pair gives the station and elevation of a post on the stair it sits on.
  function flight([x, z, angle], across, stations, grip) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const u of across)
      for (const [at, y] of stations) {
        const a = x + c * u + s * at,
          b = z + c * at - s * u
        const probe = (meshes, offset) => {
          cast.ray.origin.set(a, y + offset + 0.072, b)
          return cast.intersectObjects(meshes, false).map((hit) => hit.point.y - y)
        }
        const where = 'x=' + a + ' z=' + b + ' y=' + y
        assert.ok(
          probe(steps, 0).some((h) => Math.abs(h) < 0.001),
          'No stone under post ' + where,
        )
        assert.ok(
          probe(metal, grip).some((h) => Math.abs(h - grip) < 0.057),
          'No grip ' + where,
        )
        count++
      }
  }
  flight(
    [-98.13, -0.1, Math.PI / 2],
    side(0, 2.61),
    [
      [1.86, 1.2],
      [3.27, 1.2],
      [4.68, 1.2],
      [6.28, 0.6],
      [7.48, 0.15],
    ],
    0.945,
  )
  const library = [97, 0, -Math.PI / 2]
  flight(
    library,
    side(-17, 3.065),
    [
      [0.21, 0.42],
      [0.585, 0.42],
      [0.96, 0.42],
      [1.335, 0.42],
      [1.71, 0.42],
      [2.1, 0.28],
      [2.49, 0.14],
    ],
    0.96,
  )
  flight(
    library,
    side(14.27, 2.715),
    [
      [2.19, 1.05],
      [3.4, 1.05],
      [4.51, 0.6],
      [5.62, 0.15],
    ],
    0.945,
  )
  flight(
    [-85.18, 66.9, 2.375],
    [0],
    [
      [0.673, 0.98],
      [1.313, 0.98],
      [2.363, 0.56],
      [3.413, 0.14],
    ],
    0.922,
  )
  const medical = [51.92, 94, Math.PI]
  flight(
    medical,
    side(0, 14.04),
    [
      [0.43, 1.5],
      [0.43 + 3.34 / 3, 1.5],
      [0.43 + 6.68 / 3, 1.5],
      [3.77, 1.5],
      [5.03, 1.05],
      [6.29, 0.6],
      [7.55, 0.15],
    ],
    0.945,
  )
  flight(
    medical,
    [-1.5, -0.5, 0.5, 1.5, 2.5].map((i) => i * 4.46),
    [
      [3.77, 1.5],
      [5.87, 0.75],
      [7.55, 0.15],
    ],
    1.01,
  )
  assert.equal(count, 65)
})

test('St. George map routes and walkable passages use the same wall collisions', async () => {
  checkCampus((await geometry).distantBarriers)
})
