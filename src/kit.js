import { flowerField } from './flowers.js'
import { compactStatic } from './static-buffers.js'
import { VertexStream,detailBuffer,coarseIndices } from './visibility.js'
const runtime=typeof window!=='undefined'
import { grassShader } from './terrain.js'
import elm from '../assets/elm.webp'
import trunk_arm from '../assets/bark_brown_02_arm.webp'
import trunk_normal from '../assets/bark_brown_02_normal.webp'
import shingles_arm from '../assets/roof_slates_02_arm.webp'
import shingles_normal from '../assets/roof_slates_02_normal.webp'
import grain_arm from '../assets/concrete_wall_004_arm.webp'
import grain_normal from '../assets/concrete_wall_004_normal.webp'
import slabs_arm from '../assets/concrete_pavement_03_arm.webp'
import slabs_normal from '../assets/concrete_pavement_03_normal.webp'
import mortar_arm from '../assets/brick_wall_003_arm.webp'
import mortar_normal from '../assets/brick_wall_003_normal.webp'
import { night, campusLamp } from './night.js'
import { irradiance, viewProbe, windows, masonrySurface, terrainLight } from './daylight.js'
// Local +Z faces the lawn for every façade. World +X is campus east, +Z campus south.
import * as T from 'three'
import oak from '../assets/oak.webp'
import masonry from '../assets/stone.webp'
import rough from '../assets/concrete_wall_004.webp'
import brick from '../assets/brick_wall_003.webp'
import bark from '../assets/bark_brown_02.webp'
import slate from '../assets/roof_slates_02.webp'
import pave from '../assets/concrete_pavement_03.webp'
import turf from '../assets/grass.webp'
import leaf from '../assets/leaves.webp'
import skyURL from '../assets/sky.webp'
export { T, tex }
export const scene = new T.Scene(),
  pi = Math.PI,
  tau = 2 * pi,
  V = T.Vector3
let seed = 120489
export function seedScene(s) {
  seed = s >>> 0
}
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const rand = (a, b) => a + (b - a) * random(),
  pick = (a) => a[Math.floor(random() * a.length)]
export const textures = new T.LoadingManager()
const loader = new T.TextureLoader(textures)
const assets = {
    elm,
    oak,
    masonry,
    rough,
    brick,
    bark,
    slate,
    pave,
    turf,
    leaf,
    skyURL,
    mortar_normal,
    mortar_arm,
    slabs_normal,
    slabs_arm,
    grain_normal,
    grain_arm,
    shingles_normal,
    shingles_arm,
    trunk_normal,
    trunk_arm,
  },
  tex = {}
export const ready = Promise.all(
  Object.entries(assets).map(async ([k, url]) => {
    let t = (tex[k] = await loader.loadAsync(url))
    t.colorSpace = k.includes('_') ? T.NoColorSpace : T.SRGBColorSpace
    t.anisotropy = k === 'leaf' || k === 'elm' ? 3 : 8
    t.wrapS = t.wrapT = T.RepeatWrapping
  }),
)
export const mats = {},
  groups = new Map(),
  unit = new T.BoxGeometry(),
  rods = new Map(),
  planes = new T.PlaneGeometry()
function material(key, file, size = 1, tint = [1, 1, 1], extra = {}) {
  const surface = stoneFaces.has(key) || key === 'bark' || key === 'pave'
  const Material = surface ? T.MeshStandardMaterial : T.MeshLambertMaterial
  const mat = new Material({ vertexColors: true, map: file ? tex[file] : null, ...extra })
  mat.color.setRGB(...tint)
  mats[key] = { mat, size }
  return mat
}
function measured(set, normalScale, roughness = 1) {
  return {
    normalMap: tex[set + '_normal'],
    normalScale: new T.Vector2(normalScale, normalScale),
    roughnessMap: tex[set + '_arm'],
    roughness,
    aoMap: tex[set + '_arm'],
    aoMapIntensity: 0.7,
  }
}
export function lights(renderer, mobile) {
  const hemi = new T.HemisphereLight(0xc5dcff, 0xdacac2, 1.89)
  const sun = new T.DirectionalLight(0xffe9ce, 5.05)
  sun.position.set(-243, 94, 83)
  scene.add(hemi, sun)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  let size = mobile ? 2048 : Math.min(renderer.capabilities.maxTextureSize, 4096)
  sun.shadow.mapSize.set(size, size)
  Object.assign(sun.shadow.camera, {
    left: -136,
    right: 136,
    top: 136,
    bottom: -136,
    near: 80,
    far: 530,
  })
  sun.shadow.bias = -0.000067
  sun.shadow.normalBias = 0.021
  sun.shadow.intensity = 0.938
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  scene.fog = new T.FogExp2(0xc0cfdb, 0.00106)
  // View rays sample a real sky. Align its sun with the key light, mask terrain below 4 degrees.
  const sky = new T.Mesh(
    new T.SphereGeometry(4800, 42, 26),
    new T.ShaderMaterial({
      uniforms: { night,pan: { value: tex.skyURL } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader: `uniform sampler2D pan;uniform float night;varying vec3 dir;
   void main(){ vec3 d=normalize(dir);
   vec3 sun=normalize(vec3(-243.,94.,83.));
   float u=.591+(atan(d.z,d.x)-2.813)/6.2831853;
   float v=.501+asin(clamp(d.y,-1.,1.))/3.14159265;
   vec3 c=textureLod(pan,vec2(u,clamp(v,.508,.999)),0.).rgb;
   float h=length(d-sun);
   float glow=exp(-4.8*h);
   float edge=smoothstep(-.044,.155,d.y);
   c=c*vec3(.838,.909,1.023);
   c=mix(c,c*.94+vec3(.07,.084,.116),1.-edge);
   c=mix(c,vec3(.63,.717,.81),.41*(1.-edge));
   c=mix(c,c*vec3(1.157,1.025,.918),smoothstep(.12,.6,c.r)*exp(-1.86*h));
   float cloud=smoothstep(.23,.77,c.r);
   c+=vec3(1.,.79,.55)*((.266+.324*cloud)*glow+.76*exp(-h*19.)+1.12*(1.-smoothstep(.006,.025,h)));
   float lumin=max(c.r,max(c.g,c.b));
   if(lumin>.548)c*=(.548+.475*(1.-exp(-2.13*(lumin-.548))))/lumin;
   if(night>.5){
     float vapour=dot(textureLod(pan,vec2(u,clamp(v,.51,.99)),1.).rgb,vec3(.34,.53,.13));
     float horizon=1.-smoothstep(-.032,.54,d.y);
     vec3 blue=mix(vec3(.004,.009,.031),vec3(.019,.044,.104),horizon);
     vec3 mist=mix(vec3(.03,.058,.14),vec3(.154,.09,.116),horizon*horizon);
     c=mix(blue,mist,.711*smoothstep(.14,.86,vapour));
     // Light pollution below the cloud deck. A small break in the clouds
     // lights the west-facing edge without a second solar disc.
     c+=vec3(.062,.093,.153)*exp(-h*3.71)*(.59+vapour*.68);
     c+=vec3(.053,.023,.013)*exp(-max(0.,d.y)*11.);
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
  )
  sky.frustumCulled = false
  // Draw the sky through the remaining depth holes, after opaque stone.
  sky.renderOrder = 10
  scene.add(sky)
  material('solid')
  material('bulb', null, 1, [1, 1, 1], { emissive: 0xffd998 })
  material('wood', 'oak', 1.84, [2.12, 3.22, 5.22])
  material('rock', 'masonry', 3.18, [1.04, 1.2, 1.41], {
    bumpMap: tex.masonry,
    bumpScale: 0.065,
    roughness: 0.85,
  })
  material('trim', 'rough', 3.35, [2.95, 3.05, 3.83], measured('grain', 0.85))
  material('brick', 'brick', 1.69, [1.24, 1.67, 1.96], measured('mortar', 0.86))
  material('slate', 'slate', 4.48, [0.96, 1.09, 1.41], measured('shingles', 0.92, 0.94))
  material('copper', 'rough', 5.3, [2.31, 3.28, 4.12], { ...measured('grain', 0.55, 0.84), metalness: 0.23 })
  material('bark', 'bark', 2.5, [0.81, 0.86, 0.89], measured('trunk', 1.08))
  material('bed', 'bark', 3, [0.95, 0.68, 0.52])
  material('steps', 'pave', 2.33, [3.21, 3.5, 4.25], measured('slabs', 0.8, 0.85))
  material('pave', 'pave', 2.85, [3.1, 3.74, 4.5], measured('slabs', 0.65, 0.78))
  const lawn = material('grass', 'turf', 2.08, [0.98, 1.04, 1.02])
  lawn.onBeforeCompile = grassShader
  for (const isTwig of [false, true]) {
    const leaves = material(
      isTwig ? 'twig' : 'leaf',
      isTwig ? 'elm' : 'leaf',
      1,
      isTwig ? [0.77, 0.86, 0.87] : [1.11, 1.04, 1.31],
      {
        side: T.DoubleSide,
        alphaTest: isTwig ? 0.39 : 0.54,
        shadowSide: T.DoubleSide,
      },
    )
    leaves.customProgramCacheKey = () => (isTwig ? 'elm' : 'maple')
    leaves.onBeforeCompile = (s) => {
      irradiance(s)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 sunDir=normalize(vec3(-243.,94.,83.));
     float back=clamp(dot(normalize(-vViewPosition), mat3(viewMatrix)*sunDir),0.,1.);
     vec3 sunlit=vec3(1.,.866,.592);
     outgoingLight*=.89;
     outgoingLight+=diffuseColor.rgb*sunlit*(.059+1.04*pow(back,7.))*(.42+.63*aperture)*(1.-.94*night);
     float high=dot(outgoingLight,vec3(.19,.71,.1));
     outgoingLight=mix(outgoingLight,vec3(high),.112);
     #include <opaque_fragment>`,
      )
    }
  }
  material('glass', null, 1, [0.61, 0.61, 0.63], { emissive: 0x0d151b })
  material('cn', null, 1, [1, 1, 1], { fog: false, emissive: 0x647587 })
  material('pane', null, 1, [1, 1, 1], {
    transparent: true,
    opacity: 0.47,
    side: T.DoubleSide,
    depthWrite: false,
  })
  mats.glass.mat.onBeforeCompile = windows
  mats.solid.mat.onBeforeCompile = irradiance
  for (const k of ['slate', 'rock', 'brick', 'trim', 'wood', 'copper', 'bark'])
    masonrySurface(k, mats[k].mat, tex.masonry, tex.rough)
  const shade = new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false })
  let c = document.createElement('canvas')
  c.width = c.height = 128
  let ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(10,13,21,.67)')
  g.addColorStop(0.46, 'rgba(18,18,26,.238)')
  g.addColorStop(1, 'rgba(18,18,26,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  shade.map = new T.CanvasTexture(c)
  mats.shade = { mat: shade, size: 1 }
}
// Bake static geometry into indexed batches, cull by neighbourhood.
const mat = new T.Matrix4(),
  nmat = new T.Matrix3(),
  raw = new T.Matrix4(),
  q = new T.Quaternion(),
  pos = new V(),
  scale = new V(),
  pt = new V(),
  normal = new V(),
  tint = new T.Color(),
  up = new V(0, 1, 0)
let base = new T.Matrix4(),
  zone = 'core'
export function batch(id) {
  zone = id
}
export function local(x, z, rot, fn, y = 0) {
  let prev = base
  base = prev.clone().multiply(new T.Matrix4().makeRotationY(rot).setPosition(x, y, z))
  fn()
  base = prev
}
let currentBay = null
export function bay(x, b, w, h, action) {
  const prev = currentBay
  currentBay = { x, b, w, h }
  action()
  currentBay = prev
}
// Preserve the exact original batch order for the light bake and the race.
// In the larger world a few distant stand-ins are replaced by surveyed blocks.
let scenic = false
export function backdrop(value) {
  scenic = value
}
export const distantBarriers = new Set()
function mesh(geo, key, col, matrix, uv = 0) {
  const id = zone + '-' + key
  let b = groups.get(id)
  if (!b) {
    b = runtime ? {
      p: new VertexStream(Float32Array,3), n:new VertexStream(Int8Array,3),
      c: new VertexStream(Uint16Array,3), u: mats[key].mat.map ? new VertexStream(Float32Array,2):null,
      idx:new VertexStream(Uint32Array,1), key, zone
    } : { p: [], n: [], c: [], u: mats[key].mat.map ? [] : null, idx: [], key }
    groups.set(id, b)
  }
  if(runtime&&(key==='solid'||key==='leaf'||key==='twig')&&(zone==='terrain'||zone==='garden-depth')){
    b.flowers??=flowerField(key,mats[key].mat)
    b.flowers.add(geo,mat.multiplyMatrices(base,matrix),col)
    return
  }
  const first = b.idx.length
  mat.multiplyMatrices(base, matrix)
  if(runtime && key==='bulb')campusLamp(mat.elements[12],mat.elements[13],mat.elements[14],3)
  nmat.getNormalMatrix(mat)
  let off = b.p.length / 3,
    { position, normal: n, uv: uvs } = geo.attributes
  tint.set(col)
  let s = mats[key].size
  if (key === 'glass') {
    b.bay ||= []
    // Stable room identity for the rectangular and arched panes of one bay.
    const a = currentBay
    const code =
      (a ? a.x + a.b * 3.04 : mat.elements[12] * 0.7 + mat.elements[13] * 3.7 + mat.elements[14] * 0.8) +
      base.elements[12] * 0.92 +
      base.elements[14] * 0.98
    const hash = Math.round((Math.sin(code * 83.431) * 0.5 + 0.5) * 127) + 1
    for (let i = 0; i < position.count; i++) {
      if (a) {
        pt.fromBufferAttribute(position, i).applyMatrix4(matrix)
        b.bay.push((pt.x - a.x) / a.w + 0.5, (pt.y - a.b) / a.h, hash, a.w / a.h)
      } else
        b.bay.push(
          uvs.getX(i),
          uvs.getY(i),
          hash,
          geo === unit ? -Math.max(0.17, Math.min(4, scale.x / scale.y)) : -1,
        )
    }
  }
  const foliage=key==='leaf'||key==='twig'
  const contact=!foliage&&key!=='grass'&&key!=='bed'&&key!=='shade'&&key!=='pave'
  const wrap=geo.type==='CylinderGeometry'&&['trim','rock','slate','brick','copper'].includes(key)
    ?Math.max(1,Math.round(tau*scale.x/s)):0
  const R=runtime?T.DataUtils.toHalfFloat(tint.r):0
  const G=runtime?T.DataUtils.toHalfFloat(tint.g):0
  const B=runtime?T.DataUtils.toHalfFloat(tint.b):0
  for (let i = 0; i < position.count; i++) {
    pt.fromBufferAttribute(position, i).applyMatrix4(mat)
    normal.fromBufferAttribute(n, i).applyMatrix3(nmat).normalize()
    b.p.push(pt.x, pt.y, pt.z)
    if(runtime)b.n.push(Math.round(normal.x*127),Math.round(normal.y*127),Math.round(normal.z*127))
    else b.n.push(normal.x, normal.y, normal.z)
    let ao = 1
    if (foliage) ao = 0.49 + 0.61 * uvs.getY(i)
    else if (contact && pt.y < 1.05)
      ao = 0.84 + 0.16 * Math.max(0, pt.y)
    if(runtime&&ao===1)b.c.push(R,G,B)
    else if(runtime)b.c.push(T.DataUtils.toHalfFloat(tint.r*ao),T.DataUtils.toHalfFloat(tint.g*ao),T.DataUtils.toHalfFloat(tint.b*ao))
    else b.c.push(tint.r * ao, tint.g * ao, tint.b * ao)
    if (!b.u) continue
    if (wrap && Math.abs(normal.y)<.995)
      b.u.push(uvs.getX(i)*wrap, pt.y/s)
    else if (key == 'bark') {
      b.u.push(uvs.getX(i) * 1.6, pt.y / 2.5)
    } else if (uv) b.u.push(uvs.getX(i) * uv, uvs.getY(i))
    else if (Math.abs(normal.y) > 0.74) b.u.push(pt.x / s, pt.z / s)
    else b.u.push((Math.abs(normal.x) > 0.72 ? pt.z : pt.x) / s, pt.y / s)
  }
  const indices=runtime&&!scenic ? detailBuffer(b,zone,key,geo,scale,mat):b.idx
  if(runtime && (indices===b.idx||indices.includeInShadow) && (stoneFaces.has(key)||key==='solid'||key==='bark') && !scenic)
    coarseIndices(b,geo,off,position.count)
  if(runtime) indices.appendIndices(geo.index?.array, off, position.count)
  else if (geo.index) {
    for (const i of geo.index.array) indices.push(off + i)
  } else for (let i = 0; i < position.count; i++) indices.push(off + i)
  if (scenic) {
    b.ranges ||= []
    const prev = b.ranges.at(-1)
    if (prev && prev[1] === first) prev[1] = b.idx.length
    else b.ranges.push([first, b.idx.length])
  }
}
// One static reflection probe shared by the glass surfaces.
export function reflections(renderer, mobile) {
  const probe = new T.WebGLCubeRenderTarget(mobile ? 192 : 512, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const cube = new T.CubeCamera(1, 5600, probe)
  cube.position.set(0.78, 4, 3.35)
  const sectors=scene.children.filter(o=>o.userData.split).map(o=>[o,o.geometry.index])
  for(const [o] of sectors)o.geometry.setIndex(o.userData.coarse)
  cube.update(renderer, scene)
  for(const [o,index] of sectors)o.geometry.setIndex(index)
  viewProbe.value = probe.texture
  for (let [key, power] of [['pane', 0.53]]) {
    const m = mats[key].mat
    m.envMap = probe.texture
    m.combine = T.MixOperation
    m.reflectivity = power
    m.needsUpdate = true
  }
}
// Bake unrounded vectors in Node. Compact only finished geometry for WebGL.
export function vertexData(name, values, size) {
  if (name === 'joint') return new T.Int8BufferAttribute(values, size)
  if (name === 'tailoring') return new T.Uint8BufferAttribute(values, size)
  if (typeof window !== 'undefined' && name === 'normal') {
    const array = new Int16Array(values.length)
    for (let i = 0; i < values.length; i++) array[i] = Math.round(values[i] * 32767)
    return new T.BufferAttribute(array, size, true)
  }
  if (name === 'color') {
    const color = new T.Float16BufferAttribute(values.length, size)
    for (let i = 0; i < values.length; i++) color.array[i] = T.DataUtils.toHalfFloat(values[i])
    return color
  }
  return new T.Float32BufferAttribute(values, size)
}
// The entrance tower is built first. Retain the exact end of its index
// stream so a camera enclosed by the porch can draw only these triangles.
// Positions, lighting, the public race and the full shadow pass stay intact.
export function finishTower() {
  if (runtime) for (const group of groups.values()) {
    if (group.zone==='uc') group.towerEnd = group.idx.length
  }
}
export function flush() {
  for (const { p, n, c, u, idx, key, zone: origin, bay, ranges, detail, coarse, flowers,split,towerEnd } of groups.values()) {
    if(flowers){flowers.finish(scene);continue}
    let geo = new T.BufferGeometry()
    for (const [name, data, k] of [
      ['position', p, 3],
      ['color', c, 3],
      ['normal', n, 3],
      ['uv', u, 2],
    ])
      if (data) geo.setAttribute(name, runtime?data.attribute(name):vertexData(name, data, k))
    if (bay) geo.setAttribute('bay', new T.Float32BufferAttribute(bay, 4))
    geo.setIndex(runtime ? idx.indices(p.length/3):idx)
    geo.computeBoundingSphere()
    let obj = new T.Mesh(geo, mats[key].mat)
    obj.name = key
    if(origin==='terrain'&&key==='trim'||origin==='rain'&&key==='solid')obj.userData.groundCover=true
    if (runtime && (origin==='uc'||origin==='carving')) {
      obj.userData.porch=true
      if(towerEnd>0)obj.userData.towerEnd=towerEnd
    }
    if (ranges) obj.userData.backdrop = ranges
    if(detail)obj.userData.detail=detail
    if(split)obj.userData.split=true
    if(coarse && (split||coarse.length+3600<geo.index.count)){
      // Coarse streams intentionally contain no scenic stand-ins. They may
      // replace mixed groups only after the atlas swaps in surveyed shells.
      obj.userData.coarse=coarse.indices(p.length/3)
      geo.computeBoundingBox()
    }
    obj.receiveShadow = !['shade', 'skyline', 'cn'].includes(key)
    obj.castShadow = !['shade', 'water', 'pane', 'grass', 'pave', 'bed', 'skyline', 'cn'].includes(key)
    if (runtime) compactStatic(obj, origin)
    if (key == 'shade') obj.renderOrder = 1
    scene.add(obj)
  }
  groups.clear()
}
// Extra samples on large walls for the offline irradiance field. Reuse the
// same topology for repeated bays, stone blocks and stair treads.
const tiled = new Map()
const stoneFaces = new Set(['rock', 'trim', 'brick', 'wood', 'slate', 'copper', 'steps'])
function boxSurface(w, h, d, key) {
  const span = Math.max(w, h, d)
  if (span < 1.6 || !stoneFaces.has(key)) return unit
  const grid = key === 'steps' ? 0.43 : span > 26 ? 0.89 : 0.64
  // Thin bars do not need a full grid along their length.
  const rate = (w * h + h * d + w * d) / span < 0.41 ? 1.4 : grid
  const cuts = [w, h, d].map((v) => Math.min(82, Math.max(1, Math.round(v / rate))))
  const id = cuts.join()
  if (!tiled.has(id)) tiled.set(id, new T.BoxGeometry(1, 1, 1, ...cuts))
  return tiled.get(id)
}
export function box(x, y, z, w, h, d, k = 'solid', c = 0xffffff, rx = 0, ry = 0, rz = 0) {
  q.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
  mesh(boxSurface(w, h, d, k), k, c, raw.compose(pos.set(x, y, z), q, scale.set(w, h, d)))
}
export function rect(x, y, z, w, h, k, c = 0xffffff, rx = 0, ry = 0, rz = 0) {
  q.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
  mesh(planes, k, c, raw.compose(pos.set(x, y, z), q, scale.set(w, h, 1)), 1)
}
export function inscription(id, x, y, z, w, h, paint) {
  let canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * h) / w)
  paint(canvas.getContext('2d'), canvas.width, canvas.height)
  let surface = new T.CanvasTexture(canvas)
  surface.colorSpace = T.SRGBColorSpace
  surface.anisotropy = 8
  material(id, null, 1, [1, 1, 1], { map: surface })
  rect(x, y, z, w, h, id)
}
export function shadow(x, z, w, d, y = 0.049) {
  rect(x, y, z, w, d, 'shade', 0xffffff, -pi / 2)
}
function rod(r1, r2, n, segments = 1) {
  let a = r2 / r1,
    id = n + '-' + a.toFixed(3) + '-' + segments
  if (!rods.has(id)) rods.set(id, new T.CylinderGeometry(a, 1, 1, n, segments))
  return rods.get(id)
}
export function cyl(x, y, z, r, h, k, c, r2 = r, n = 16, angle = 0) {
  q.setFromAxisAngle(up, angle)
  mesh(
    rod(r, r2, n, r > 0.18 && stoneFaces.has(k) ? Math.max(1, Math.min(48, Math.round(h / 0.53))) : 1),
    k,
    c,
    raw.compose(pos.set(x, y, z), q, scale.set(r, h, r)),
  )
}
const dir = new V()
export function line(a, b, r, k, c, r2 = r, n = 7) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  let h = dir.length()
  q.setFromUnitVectors(up, dir.normalize())
  mesh(rod(r, r2, n), k, c, raw.compose(pos.set(...a).addScaledVector(dir, h * 0.5), q, scale.set(r, h, r)))
}
export function shape(points, holes = []) {
  const path = (p) => p.map(([x, y]) => new T.Vector2(x, y))
  let s = new T.Shape(path(points))
  s.holes = holes.map((h) => new T.Path(path(h)))
  return s
}
export function panel(p, z, d, k, c, holes = []) {
  let geo = d
    ? new T.ExtrudeGeometry(shape(p, holes), { depth: d, bevelEnabled: false })
    : new T.ShapeGeometry(shape(p, holes))
  mesh(geo, k, c, raw.makeTranslation(0, 0, z))
}
export function ground(p, y, k, c = 0xffffff, holes = []) {
  const flip = (a) => a.map(([x, z]) => [x, -z])
  const g = new T.ShapeGeometry(shape(flip(p), holes.map(flip)))
  mesh(g, k, c, raw.makeRotationX(-pi / 2).setPosition(0, y, 0))
}
export const opaqueSolids = []
export const barriers = [],
  floors = []
export function block(x, z, w, d, h = 0) {
  const m = base.elements,
    pt = new V(x, 0, z).applyMatrix4(base)
  if (!h && scenic) distantBarriers.add(barriers.length)
  ;(h ? floors : barriers).push({ x: pt.x, z: pt.z, w: w / 2, d: d / 2, cos: m[0], sin: m[8], h })
}
export function solid(x, z, w, h, d, k, c, y = 0) {
  box(x, y + h / 2, z, w, h, d, k, c)
  block(x, z, w, d)
  if (runtime && !scenic && base.elements[13]+y===0 && h>=4 && w>=3 && d>=3 &&
      (k==='rock'||k==='brick'||k==='trim')) {
    opaqueSolids.push({...barriers.at(-1),height:h})
  }
  shadow(x, z, w * 1.5, d * 1.35)
}
export function border(p, r, y, k, c) {
  p.forEach(([x, z], i) => {
    let [u, v] = p[(i + 1) % p.length],
      l = Math.hypot(x - u, z - v)
    if (l > 0.02) box((x + u) / 2, y, (z + v) / 2, l + 0.03, r, r, k, c, 0, Math.atan2(z - v, u - x))
  })
}
