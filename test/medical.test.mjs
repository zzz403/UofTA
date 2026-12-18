import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { DoubleSide, Group, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Batch } from '../src/city/geometry.js'
import { decodeBlocks, segments } from '../src/city/data.js'
import { medicalTerrace, medicalTower, terraceGarden } from '../src/city/medical-sciences.js'
import { welcomeHeight, welcomeWalk, welcomeStairs } from '../src/city/welcome-path.js'

test('MS entrance, open court and eastern bridge have the right headroom and clear sight lines', () => {
  // Test the compact render meshes as well as the walker's collision slices.
  // A paper-thin wall suspended above a walk can defeat collision-only tests.
  const parent = new Group()
  const material = new MeshBasicMaterial({ side: DoubleSide })
  for (const make of [medicalTerrace, medicalTower, terraceGarden]) {
    const b = new Batch(true)
    make(b, { add() {} })
    b.finish(material, parent, 'heritage')
  }
  const buf = inflateSync(readFileSync(new URL('../assets/blocks.bin', import.meta.url)))
  const survey = decodeBlocks(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
  const shell = new Batch()
  for (const m of survey)
    if (m.id === 34598) {
      segments(m, (a, b, c) => shell.triangle(a, b, c, 0xffffff))
    }
  shell.finish(material, parent, 'blocks')
  parent.updateMatrixWorld(true)
  const ray = new Raycaster()
  function cast(x, y, z, dx, dy, dz) {
    ray.ray.origin.set(x, y, z)
    ray.far = ray.ray.direction.set(dx, dy, dz).length()
    ray.ray.direction.normalize()
    return ray.intersectObjects(parent.children, false)[0]?.point
  }

  for (let i = 1; i < welcomeWalk.length; i++) {
    const [x, z] = welcomeWalk[i - 1],
      [u, v] = welcomeWalk[i]
    const y = 1.65 + welcomeHeight(x, z)
    const hit = cast(x, y, z, u - x, welcomeHeight(u, v) + 1.65 - y, v - z)
    assert.ok(!hit, 'Hidden wall at ' + hit?.toArray())
  }
  for (const [x, z, y] of [
    [92, 104, 4.694],
    [154, 140.6, 5.138],
    // Suspended directions must stay well clear of both stair approaches.
    [88.84, 103.54, 3.805],
    [96.38, 103.46, 3.805],
    [158.32, 141.19, 4.249],
  ]) {
    const hit = cast(x, 2.75, z, 0, 50, 0)
    assert.ok(hit && Math.abs(hit.y - y) < 0.012, 'Unfinished soffit at ' + [x, z] + ': ' + hit?.y)
  }
  // The west laboratory sill stops at x=80.915, just behind the new
  // staircase shell. Sample each storey through the quantised mesh.
  for (const y of [4.35, 5, 8.57, 9.22, 12.77, 13.42]) {
    const side = cast(84.5, y, 93.62, -4, 0, 0)
    assert.ok(side && side.x > 81 && side.x < 81.21, 'Exposed laboratory return at ' + y)
  }
  for (const [x, z] of [
    [126, 106.6],
    [130, 122],
    [132, 134],
  ]) {
    assert.equal(cast(x, 2.75, z, 0, 50, 0), undefined, 'Garden roof at ' + [x, z])
  }
  for (const f of welcomeStairs)
    for (const { v, to, y } of f.steps) {
      const [x, z] = f.at(0, (v + to) / 2)
      const hit = cast(x, y + 1, z, 0, -1.5, 0)
      assert.ok(hit && Math.abs(hit.y - y) < 0.012, 'Gap in MS steps at ' + [x, z])
    }
})
