import * as T from 'three'

// The offline lighting and race checks always consume the original floating-
// point vertex streams. Repack only the finished static browser geometry.
// Meshes at the edge of the original world can span hundreds of metres.
// Keep those in floats instead of exceeding the error limits below.
const maps = new WeakMap()
const surfaces = new Set(['trim', 'rock', 'wood', 'slate', 'copper', 'brick', 'bark'])

function scaledMaterial(source, units) {
  let variants = maps.get(source)
  if (!variants) maps.set(source, (variants = new Map()))
  if (variants.has(units)) return variants.get(units)
  // Only the material changes. All colour, normal, AO and roughness
  // textures continue to share their existing GPU allocations.
  const mat = source.clone()
  mat.customProgramCacheKey = () => source.customProgramCacheKey() + '-localUV'
  mat.onBeforeCompile = (shader, renderer) => {
    source.onBeforeCompile(shader, renderer)
    shader.uniforms.tileUvScale = { value: 1 / units }
    shader.vertexShader =
      'uniform float tileUvScale;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
      #include <uv_vertex>
      vMapUv *= tileUvScale;
      #ifdef USE_NORMALMAP
        vNormalMapUv *= tileUvScale;
      #endif
      #ifdef USE_BUMPMAP
        vBumpMapUv *= tileUvScale;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv *= tileUvScale;
      #endif
      #ifdef USE_AOMAP
        vAoMapUv *= tileUvScale;
      #endif
    `,
      )
  }
  variants.set(units, mat)
  return mat
}

function tileUVs(mesh) {
  const g = mesh.geometry,
    uv = g.attributes.uv
  if (!uv || uv.count < 3000 || !(uv.array instanceof Float32Array) || uv.itemSize !== 2) return
  const { map, normalMap, bumpMap, aoMap, roughnessMap } = mesh.material
  if (!map) return
  for (const t of [map, normalMap, bumpMap, aoMap, roughnessMap]) {
    if (
      t &&
      (t.wrapS !== T.RepeatWrapping ||
        t.wrapT !== T.RepeatWrapping ||
        t.offset.x ||
        t.offset.y ||
        t.repeat.x !== 1 ||
        t.repeat.y !== 1 ||
        t.rotation ||
        t.channel)
    )
      return
  }
  const t = uv.array
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (let i = 0; i < t.length; i += 2) {
    x0 = Math.min(t[i], x0)
    x1 = Math.max(t[i], x1)
    y0 = Math.min(t[i + 1], y0)
    y1 = Math.max(t[i + 1], y1)
  }
  // Use a single whole number of texture repeats per batch. Reducing
  // each vertex modulo one independently would introduce diagonal seams.
  const x = Math.round((x0 + x1) * 0.5),
    y = Math.round((y0 + y1) * 0.5)
  const half = Math.max(x - x0, x1 - x, y - y0, y1 - y)
  let units = 8192
  while (units * half > 32766) units /= 2
  if (units < 512) return
  const packed = new Int16Array(t.length)
  for (let i = 0; i < t.length; i += 2) {
    packed[i] = Math.round((t[i] - x) * units)
    packed[i + 1] = Math.round((t[i + 1] - y) * units)
  }
  g.setAttribute('uv', new T.BufferAttribute(packed, 2))
  mesh.material = scaledMaterial(mesh.material, units)
}

// Quantise around a common grid, using one uniform scale so that normal
// transforms and the shared shadow material remain unchanged. The local
// origin is itself a grid point. One coordinate moves at most 0.977 mm.
export function compactStatic(mesh, zone) {
  const { geometry: g, name } = mesh
  if (!surfaces.has(name) && name !== 'solid') return
  if (
    mesh.position.lengthSq() ||
    mesh.scale.x !== 1 ||
    mesh.scale.y !== 1 ||
    mesh.scale.z !== 1 ||
    mesh.quaternion.w !== 1
  )
    return
  const p = g.attributes.position
  if (!p || p.itemSize !== 3 || p.count < 3000 || !(p.array instanceof Float32Array)) return
  if (surfaces.has(name)) tileUVs(mesh)
  // A handful of mouldings in the two landmark entrances are thinner
  // than a grid cell. Preserve their original cross sections.
  if (
    (name === 'trim' || name === 'solid') &&
    (zone === 'convocation' || zone === 'uc' || zone === 'carving')
  )
    return
  if (!g.boundingBox) g.computeBoundingBox()
  const size = g.boundingBox.getSize(new T.Vector3())
  const width = Math.max(size.x, size.y, size.z)
  let units = 4096
  while (width * units > 65530) units /= 2
  if (units < 512) return
  const origin = g.boundingBox.getCenter(new T.Vector3()).multiplyScalar(units).round()
  const a = p.array,
    packed = new Int16Array(a.length)
  for (let i = 0; i < a.length; i += 3) {
    packed[i] = Math.round(a[i] * units) - origin.x
    packed[i + 1] = Math.round(a[i + 1] * units) - origin.y
    packed[i + 2] = Math.round(a[i + 2] * units) - origin.z
  }
  mesh.position.copy(origin).multiplyScalar(1 / units)
  mesh.scale.setScalar(1 / units)
  mesh.updateMatrix()
  g.setAttribute('position', new T.BufferAttribute(packed, 3))
  g.boundingBox.min.sub(mesh.position).multiplyScalar(units).floor()
  g.boundingBox.max.sub(mesh.position).multiplyScalar(units).ceil()
  if (g.boundingSphere) {
    g.boundingSphere.center.sub(mesh.position).multiplyScalar(units)
    g.boundingSphere.radius = g.boundingSphere.radius * units + 1
  }
}
