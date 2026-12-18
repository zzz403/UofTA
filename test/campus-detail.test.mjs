import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { Batch, frame } from '../src/city/geometry.js'
import { signs } from '../src/city/signs.js'
import { compactStatic } from '../src/static-buffers.js'
import { coverage } from '../tools/campus/coverage.mjs'
import { findPlace, directory, places } from '../src/city/places.js'

test('every map abbreviation has its own first result, including the three Burwash destinations', () => {
  const rows = coverage()
  assert.equal(rows.length, 148)
  assert.equal(new Set(rows.map((r) => r.id)).size, 148)
  assert.ok(rows.filter((r) => r.sides === 2).length >= 128)
  assert.ok(places.length >= 192)
  for (const [code, id] of [
    ['UB', 'UB'],
    ['BW', 'BW'],
    ['LB', 'BWW'],
    ['BA 1130', 'BA'],
    ['go-101', 'GOLD'],
    ['ES1050', 'ES1050'],
  ]) {
    assert.equal(findPlace(code)?.id, id)
    assert.equal(directory(code)[0]?.id, id)
  }
  assert.ok(findPlace('BW').tz < -515)
  assert.ok(findPlace('UB').tx > 480)
  assert.equal(findPlace('not on any campus map'), undefined)
})
test('store glass corners and floor counts without increasing the attribute size or changing arch geometry', () => {
  const batch = new Batch(true),
    f = frame(batch, 510, -162, 0.625)
  for (const [tag, h, w, rows, expected] of [
    [1, 3, 1.8, 0, 32],
    [14, 18, 3.6, 5, 160],
    // The last four byte values mark transparent entrance glass. Large
    // office towers must never be decoded as a single glass door.
    [14, 140, 3, 73, 248],
    [14, 2.31, 1.94, -1, 252],
    [1, 0.2, 1, 0, 1],
    [1, 4, 0.13, 1, 1],
    [12, 3.2, 4, 1, 12],
  ]) {
    const start = batch.a.length
    f.quad([0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0], 0x283835, tag, rows)
    const vals = batch.a.slice(start).filter((_, i) => !(i % 4))
    assert.deepEqual(
      vals,
      [0, 1, 2, 3].map((i) => expected + (expected > 31 ? i : 0)),
    )
  }
  assert.equal(batch.fixtures.length, 1)
  assert.equal(batch.fixtures[0].type, 4)
  f.tri([0, 0, 0], [2, 0, 0], [1, 2, 0], 0x343536, 1)
  assert.equal(batch.a.at(-4), 1)
  f.quad([0, 0, 0], [3, 0, 0], [3, 2.1, 0], [0, 3, 0], 0x445566, 14)
  assert.equal(batch.a.at(-4), 14)
  const mesh = batch.finish(new T.MeshLambertMaterial(), new T.Group(), 'heritage')
  const surface = mesh.geometry.getAttribute('surface')
  assert.ok(surface.array instanceof Uint8Array)
  assert.equal(surface.array.byteLength, mesh.geometry.attributes.position.count)
})

test('fixed point static surfaces preserve world-space bounds and texture periods', () => {
  const g = new T.BufferGeometry()
  const material = new T.MeshStandardMaterial({ map: new T.Texture() })
  material.map.wrapS = material.map.wrapT = T.RepeatWrapping
  const mesh = new T.Mesh(g, material),
    p = [],
    uv = []
  for (let i = 0; i < 3012; i++) {
    p.push(529.594 + i * 0.0123, 3 * Math.sin(i * 0.001), -412.505 + i * 0.034)
    uv.push(209.326 + i * 0.004, -403.716 + i * 0.002)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeBoundingBox()
  g.computeBoundingSphere()
  const raw = g.attributes.position,
    rawUV = g.attributes.uv
  mesh.name = 'rock'
  mesh.position.x = 7
  compactStatic(mesh, 'zone')
  assert.equal(g.attributes.position, raw)
  mesh.position.x = 0
  const carving = mesh.clone()
  carving.geometry = g.clone()
  carving.name = 'trim'
  compactStatic(carving, 'uc')
  assert.ok(carving.geometry.attributes.position.array instanceof Float32Array)
  compactStatic(mesh, 'zone')
  assert.ok(g.attributes.position.array instanceof Int16Array)
  assert.ok(g.attributes.uv.array instanceof Int16Array)
  const box = g.boundingBox.clone().applyMatrix4(mesh.matrix)
  const sphere = g.boundingSphere.clone().applyMatrix4(mesh.matrix)
  const a = new T.Vector3(),
    b = new T.Vector3()
  for (let i = 0; i < raw.count; i++) {
    a.fromBufferAttribute(raw, i)
    b.fromBufferAttribute(g.attributes.position, i).applyMatrix4(mesh.matrix)
    assert.ok(a.distanceTo(b) < 0.00172)
    assert.ok(box.containsPoint(b) && sphere.containsPoint(b))
  }
  const shader = { vertexShader: '#include <uv_vertex>', uniforms: {} }
  mesh.material.onBeforeCompile(shader)
  const scale = shader.uniforms.tileUvScale.value
  for (let k = 0; k < rawUV.array.length; k++) {
    const delta = rawUV.array[k] - g.attributes.uv.array[k] * scale
    assert.ok(Math.abs(delta - Math.round(delta)) <= scale * 0.501)
  }
  assert.equal(mesh.material.map, material.map)
})
test('wayfinding signs allocate one channel and reuse complete rows across sheets', (t) => {
  const previous = globalThis.document
  t.after(() => {
    if (previous) globalThis.document = previous
    else delete globalThis.document
  })
  const pen = {
    save() {},
    restore() {},
    translate() {},
    fillRect() {},
    strokeRect() {},
    fillText() {},
    measureText(s) {
      return { width: s.length * 19 }
    },
    getImageData(x, y, w, h) {
      return { data: new Uint8ClampedArray(w * h * 4).fill(173) }
    },
  }
  globalThis.document = {
    createElement() {
      return { getContext: () => pen }
    },
  }
  const root = new T.Group(),
    f = frame(null, 92, 123, 0.23)
  const board = signs()
  for (let k = 0; k < 106; k++)
    board.add(f, 1, 2, 0.5, 1.6, 0.31, 'College ' + k, k % 2 ? 'letters' : 'stone')
  board.add(f, 1, 2, 0.5, 1.6, 0.31, 'College 1', 'letters', true)
  board.finish(root)
  assert.equal(root.children.length, 2)
  for (const [idx, mesh] of root.children.entries()) {
    const map = mesh.material.map,
      geo = mesh.geometry
    assert.equal(map.format, T.RedFormat)
    assert.equal(map.image.data.length, 2048 * 97 * (idx === 0 ? 21 : 1))
    assert.ok(geo.attributes.uv.array.every((v) => v >= 0 && v <= 1))
    assert.equal(geo.attributes.palette.count, geo.attributes.position.count)
    assert.equal(map.image.data[0], 173)
    geo.dispose()
    map.dispose()
    mesh.material.dispose()
  }
})
