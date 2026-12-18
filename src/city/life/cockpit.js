import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { night } from '../../night.js'
import { riderHand, jacket } from './handlebars.js'
import { geometry, oval } from './shape.js'
import { frame } from '../geometry.js'
import { receiver } from './stereo.js'

const ink = 0x12191e,
  steel = 0x8e9b9c,
  trim = 0x293039,
  black = 0x080e13
function dash(f) {
  f.box(0, -0.502, -0.931, 3.36, 0.361, 0.48, ink)
  f.box(0, -0.335, -0.954, 3.24, 0.052, 0.47, trim)
  f.box(0, -0.366, -0.711, 3.17, 0.013, 0.047, steel)
  f.box(0, -0.374, -0.713, 3.17, 0.006, 0.047, 0xc2843d)
  f.box(0, -0.41, -0.701, 3.1, 0.051, 0.029, black)
  for (let n = 0; n < 5; n++) f.box(0.03, -0.433 + n * 0.011, -0.682, 2.85, 0.004, 0.02, trim)
  for (const s of [-1, 1]) {
    f.line([s * 1.27, -0.45, -0.976], [s * 0.577, 0.617, -0.657], 0.042, ink, 0.091, 7)
    f.line([s * 1.199, -0.369, -0.97], [s * 0.578, 0.63, -0.69], 0.029, trim, 0.054, 7)
    f.box(s * 0.286, -0.452, -0.669, 0.07, 0.131, 0.049, ink)
    f.box(s * 0.286, -0.445, -0.643, 0.012, 0.094, 0.01, steel)
    f.box(s * 0.286, -0.441, -0.632, 0.023, 0.022, 0.015, trim)
    f.line([s * 0.059, -0.36, -0.594], [s * 0.179, -0.344, -0.631], 0.0085, black, 0.011, 8)
    f.line([s * 0.15, -0.351, -0.623], [s * 0.194, -0.346, -0.633], 0.016, trim, 0.017, 8)
    f.line([s * 0.03, -0.3, -1.135], [s * 0.64, -0.295, -1.103], 0.007, black, 0.008)
  }
  for (let j = 0; j < 3; j++) f.box(0.01, -0.305, -1.042 + 0.033 * j, 1.98, 0.008, 0.017, ink)
  // Stitching along the rolled edge of the dash, two inset vents and a
  // full window frame so the countdown can start looking at the Institute.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 45; j++) f.box(s * (0.231 + j * 0.018), -0.321, -0.718, 0.011, 0.0017, 0.003, 0x8b8578)
    f.box(s * 0.558, -0.338, -0.713, 0.316, 0.047, 0.035, ink)
    for (let j = 0; j < 4; j++) f.box(s * 0.558, -0.353 + j * 0.01, -0.694, 0.294, 0.0025, 0.009, 0x45525c)
    f.box(s * 0.566, -0.338, -0.683, 0.036, 0.008, 0.028, steel)
    f.box(s * 1.285, -0.623, 0.325, 0.19, 0.582, 2.587, ink)
    f.box(s * 1.261, -0.371, 0.325, 0.15, 0.075, 2.588, trim)
    f.box(s * 1.179, -0.413, -0.083, 0.023, 0.019, 1.755, steel)
    f.box(s * 1.175, -0.427, -0.084, 0.025, 0.005, 1.753, 0xd88536)
    f.line([s * 1.27, -0.36, 0.736], [s * 0.722, 0.59, 0.614], 0.085, ink, 0.059)
    f.line([s * 0.62, 0.55, -0.713], [s * 0.706, 0.55, 0.641], 0.09, trim, 0.076)
    f.box(s * 1.13, -0.517, -0.038, 0.116, 0.074, 0.883, trim)
    f.box(s * 1.065, -0.507, -0.096, 0.023, 0.019, 0.565, steel)
    f.line([s * 1.277, -0.375, -0.711], [s * 1.445, -0.277, -0.682], 0.04, ink, 0.027)
    f.line([s * 1.44, -0.281, -0.682], [s * 1.476, -0.244, -0.678], 0.028, ink, 0.021)
  }
  f.box(0, 0.589, 0.061, 1.67, 0.175, 1.868, ink)
  f.box(0, 0.51, -0.732, 1.445, 0.066, 0.169, trim)
}
function dials(parent) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 176
  const c = canvas.getContext('2d'),
    map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const face = new T.Mesh(
    new T.PlaneGeometry(0.382, 0.105),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  )
  parent.add(face)
  face.position.set(0, -0.261, -0.751)
  face.rotation.x = -0.176
  let key = ''
  return (d) => {
    const v = Math.round(Math.abs(d.v) * 3.6)
    const hash = v + '-' + d.braking + '-' + d.exam + '-' + (d.v < 0)
    if (hash === key) return
    key = hash
    c.fillStyle = '#06131c'
    c.fillRect(0, 0, 640, 176)
    c.textAlign = 'center'
    for (const [x, value, heading] of [
      [125, v / 100, 'KM/H'],
      [515, d.braking ? 0 : Math.min(0.97, 0.11 + v * 0.008), 'DRIVE'],
    ]) {
      c.lineWidth = 6
      c.lineCap = 'round'
      for (const [p, col] of [
        [1, '#263847'],
        [value, d.braking ? '#f98a59' : d.exam ? '#ffb348' : '#5BF4CD'],
      ]) {
        c.strokeStyle = col
        c.beginPath()
        c.arc(x, 96, 74, 0.79 * Math.PI, (0.79 + 1.42 * p) * Math.PI)
        c.stroke()
      }
      for (let j = 0; j <= 18; j++) {
        const a = (0.79 + (1.42 * j) / 18) * Math.PI
        c.beginPath()
        for (const r of [j % 3 ? 61 : 52, 65]) c.lineTo(x + r * Math.cos(a), 96 + r * Math.sin(a))
        c.lineWidth = 2.8
        c.strokeStyle = j > 15 ? '#ff6659' : '#a2b5bd'
        c.stroke()
      }
      c.fillStyle = '#a5bdc8'
      c.font = 'bold 17px Arial'
      c.fillText(heading, x, 138)
    }
    c.fillStyle = d.v < -0.1 || d.braking ? '#ffa365' : '#f6fbff'
    c.font = 'bold 70px Arial'
    c.fillText(String(v), 320, 119)
    c.fillStyle = '#b5cacf'
    c.font = 'bold 21px Arial'
    c.fillText('km/h', 320, 149)
    c.fillStyle = d.exam ? '#ffc15f' : '#61efbf'
    c.font = 'bold 32px Arial'
    c.fillText(d.v < -0.1 ? 'R' : d.braking && v < 1 ? 'P' : 'D', 411, 114)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i < v / 18 ? '#f5bc6f' : '#405469'
      c.fillRect(204 + i * 10, 120 - i * 4, 6, 8 + i * 4)
    }
    map.needsUpdate = true
  }
}
function spokes(b) {
  const f = frame(b, 0, 0)
  f.box(0, -0.124, 0, 0.051, 0.113, 0.023, trim)
  f.box(0, -0.132, 0.015, 0.023, 0.088, 0.008, steel)
  for (const s of [-1, 1]) {
    f.line([0.04 * s, -0.029, 0], [0.163 * s, -0.009, 0], 0.038, ink, 0.022, 10)
    f.line([0.049 * s, -0.059, 0.02], [0.16 * s, -0.026, 0.008], 0.005, steel, 0.003)
    for (let i = 0; i < 3; i++)
      f.box(0.098 * s, -0.032 + 0.012 * i, 0.036, 0.038, 0.007, 0.005, i == 1 ? steel : trim)
  }
  oval(b, [0, -0.003, 0.014], [0.088, 0.073, 0.036], ink, 0, 26, 12)
  for (const s of [-1, 1]) f.line([0, -0.016, 0.05], [s * 0.022, 0.008, 0.05], 0.0036, steel)
}
export function cockpit(renderer,radio) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(66, 1, 0.023, 4)
  const wheel = new T.Group(),
    cabin = new T.Group()
  scene.add(cabin)
  const sun = new T.DirectionalLight(0xffe8c3, 1.78)
  const fill = new T.HemisphereLight(0xe1f1ff, 0xbfac99, 1.31)
  scene.add(fill, sun)
  const metallic = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    shininess: 24,
    specular: 0x282726,
  })
  const dark = new T.MeshPhongMaterial({ color: ink, shininess: 14, specular: 0x252931 })
  const add = (o, g, m, x = 0, y = 0, z = 0) => {
    const p = new T.Mesh(g, m)
    o.add(p)
    p.position.set(x, y, z)
    return p
  }
  add(
    cabin,
    geometry((b) => dash(frame(b, 0, 0))),
    metallic,
  )
  add(cabin, new RoundedBoxGeometry(0.447, 0.149, 0.165, 3, 0.032), dark, 0, -0.273, -0.85)
  // The small mirror uses a horizon tint. Rendering the campus a second
  // time for a surface this small would dominate the mobile frame budget.
  const glass = new T.MeshPhongMaterial({ color: 0x81a6ba, specular: 0xbcd7da, shininess: 32 })
  const glassG = new RoundedBoxGeometry(0.254, 0.125, 0.021, 4, 0.01)
  const shellG = new RoundedBoxGeometry(0.282, 0.156, 0.098, 4, 0.038)
  const pocket = new RoundedBoxGeometry(0.62, 0.246, 0.33, 3, 0.057)
  for (const side of [-1, 1]) {
    const root = new T.Group()
    root.position.set(side * 1.521, -0.198, -0.681)
    root.rotation.y = -side * 0.727
    root.rotation.x = 0.026
    cabin.add(root)
    add(root, shellG, dark)
    add(root, glassG, glass, 0, 0.003, 0.046)
    add(cabin, pocket, dark, side * 0.973, -0.468, -0.655)
  }
  const show = dials(cabin)
  const mount = new T.Group()
  cabin.add(mount)
  mount.position.set(0, -0.348, -0.556)
  mount.rotation.x = -0.235
  mount.add(wheel)
  add(wheel, new T.TorusGeometry(0.181, 0.0175, 12, 72), dark)
  add(
    wheel,
    new T.TorusGeometry(0.182, 0.0018, 5, 68),
    new T.MeshBasicMaterial({ color: 0x605346 }),
    0,
    0,
    0.017,
  )
  add(
    wheel,
    new T.TorusGeometry(0.181, 0.0184, 9, 6, 0.083),
    new T.MeshStandardMaterial({ color: 0xe7ac47 }),
    0,
  ).rotation.z = Math.PI / 2 - 0.0415
  add(wheel, geometry(spokes), metallic)
  const hand = riderHand(),
    cloth = geometry(jacket)
  let tune
  for (const s of [-1, 1]) {
    const grip = new T.Group()
    wheel.add(grip)
    grip.scale.x = s
    grip.position.set(s * 0.177, 0.036, 0.003)
    grip.rotation.z = -s * 1.29
    grip.add(hand.clone())
    const sleeve = add(grip, cloth, metallic)
    sleeve.position.set(-0.003, 0, 0)
    sleeve.rotation.y = 0.213
    if(s===1)tune=receiver(cabin,mount,wheel,grip,metallic,dark)
  }
  const up = new T.Vector3(0, 1, 0)
  function view(state, aspect, yaw, pitch, time, look = 0, pose = state) {
    show(state)
    const thin = T.MathUtils.clamp((1.01 - aspect) / 0.55, 0, 1)
    cam.aspect = aspect
    cam.fov = 65 + thin * 18 + Math.min(4, pose.v * 0.155)
    cam.position.set(0, thin * 0.047, -0.004 + thin * 0.173)
    cam.rotation.set(pitch, -look, 0, 'YXZ')
    cam.updateProjectionMatrix()
    const hit = state.impact
    cabin.position.y = Math.sin(time * 32) * 0.000082 * pose.v + hit * 0.042 * Math.sin(28 * hit)
    cabin.position.z = hit * 0.079 + (state.braking ? 0.004 : 0)
    cabin.rotation.z = -pose.lean * 0.22
    wheel.rotation.z = -pose.steer * 1.14
    tune(radio,thin)
    sun.intensity = night.value ? 0.74 : 1.95
    fill.intensity = night.value ? 0.95 : 1.83
    fill.color.set(night.value ? 0x95c5f6 : 0xd8e6f0)
    sun.position.set(-243, 94, 83).normalize().applyAxisAngle(up, yaw)
    const clear = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, cam)
    renderer.autoClear = clear
  }
  function dispose() {
    const objects = new Set()
    scene.traverse((p) => {
      if (p.isMesh) {
        objects.add(p.geometry)
        objects.add(p.material)
        if (p.material.map) objects.add(p.material.map)
      }
    })
    for (const item of objects) item.dispose()
  }
  return { view, dispose, prepare: () => renderer.compile(scene, cam) }
}
