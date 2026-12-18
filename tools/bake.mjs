// Optional rebuild of the included daylight data after a change to the campus.
// Use the same POIs and procedural seeds as the browser. All scratch files stay
// outside the project. Requires Node 22+ and a C++17 compiler.
import { world } from './world.mjs'
import { materials, lightMeshes, layoutOf } from './light-layout.mjs'
import { closeSync, mkdtempSync, openSync, readFileSync, writeFileSync, writeSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { deflateSync } from 'node:zlib'
const dir = mkdtempSync(join(tmpdir(), 'campus-light-'))
const { scene } = await world()
const meshes = lightMeshes(scene)
const header = layoutOf(meshes)
try {
  const input = join(dir, 'scene.bin'),
    output = join(dir, 'light.bin'),
    exe = join(dir, 'light')
  const file = openSync(input, 'w')
  const store = (arr) => writeSync(file, Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength))
  store(Uint32Array.of(meshes.length))
  for (const m of meshes) {
    const {
      attributes: { position, normal },
      index,
    } = m.geometry
    store(Uint32Array.of(materials.indexOf(m.name), position.count, index.count / 3))
    store(position.array)
    store(normal.array)
    store(Uint32Array.from(index.array))
  }
  closeSync(file)
  execFileSync(process.env.CXX || 'c++', ['-std=c++17', '-O3', '-pthread', 'tools/daylight.cpp', '-o', exe], {
    stdio: 'inherit',
  })
  execFileSync(exe, [input, output, process.argv[2] || '56'], { stdio: 'inherit' })
  const buffer = readFileSync(output)
  const data = deflateSync(buffer, { level: 9 })
  console.log('Daylight', buffer.length, 'to', data.length, 'bytes')
  writeFileSync('assets/daylight.bin', data)
  writeFileSync('src/lighting.json', JSON.stringify(header) + '\n')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
