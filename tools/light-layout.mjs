// Baking and publishing must agree on the exact order of the static meshes.
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { createHash } from 'node:crypto'
export const materials = [
  'rock',
  'trim',
  'brick',
  'slate',
  'wood',
  'steps',
  'copper',
  'glass',
  'solid',
  'bark',
  'leaf',
]
export const lightMeshes = (scene) => scene.children.filter((o) => materials.includes(o.name))
export function layoutOf(meshes) {
  const hash = createHash('sha256')
  const layout = meshes.map((m) => {
    const {
      attributes: { position, normal },
      index,
    } = m.geometry
    for (const a of [position, normal, index]) {
      const { buffer, byteOffset, byteLength } = a.array
      hash.update(new Uint8Array(buffer, byteOffset, byteLength))
    }
    return [m.name, position.count]
  })
  return { fingerprint: hash.digest('hex').slice(0, 24), layout }
}
export function validateLight(scene) {
  const data = JSON.parse(readFileSync('src/lighting.json', 'utf-8'))
  const check = layoutOf(lightMeshes(scene))
  const samples = check.layout.reduce((n, a) => n + a[1], 0)
  if (
    data.fingerprint !== check.fingerprint ||
    JSON.stringify(data.layout) !== JSON.stringify(check.layout)
  ) {
    throw Error('The geometry differs from the light field. Rebuild it with npm run bake before publishing.')
  }
  if (inflateSync(readFileSync('assets/daylight.bin')).byteLength !== samples + 768 * 768)
    throw Error('Incorrect light field size')
  return samples
}
