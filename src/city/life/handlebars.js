import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { sculpt } from '../../hands.js'
import { geometry, oval } from './shape.js'
import { TAU } from '../geometry.js'

const dark = 0x181e24,
  rubber = 0x26282a,
  silver = 0xbac3c9,
  steel = 0x606975,
  brass = 0xe3aa55
const paint = 0x08847b,
  sleeve = 0x142641,
  cream = 0xf3e4c1,
  lemon = 0xe0fa57
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const V = (...p) => new T.Vector3(...p)
function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  const result = new T.Mesh(g, m)
  result.position.set(x, y, z)
  parent.add(result)
  return result
}
function axleRing(b, x, y, z, r, thickness, colour, steps = 36) {
  const at = (t) => [x, y + Math.cos(t) * r, z + Math.sin(t) * r]
  for (let i = 0; i < steps; i++)
    b.rod(at((i * TAU) / steps), at(((i + 1) * TAU) / steps), thickness, colour, thickness, 7)
}
function wheel(b) {
  axleRing(b, 0, 0, 0, 0.323, 0.021, rubber, 48)
  axleRing(b, 0.014, 0, 0, 0.313, 0.0046, 0xb8a888, 40)
  axleRing(b, -0.014, 0, 0, 0.313, 0.0046, 0xb8a888, 40)
  axleRing(b, 0, 0, 0, 0.296, 0.012, 0x45494e)
  b.rod([-0.058, 0, 0], [0.058, 0, 0], 0.023, steel, 0.023, 12)
  for (let i = 0; i < 24; i++) {
    const t = (i * TAU) / 24,
      s = i % 2 ? 1 : -1
    b.rod([0.041 * s, 0, 0], [0, Math.cos(t) * 0.296, Math.sin(t) * 0.296], 0.0016, silver, 0.0016, 3)
  }
  for (const s of [-1, 1]) b.rod([0, 0.172 * s, 0.113 * s], [0, 0.228 * s, 0.15 * s], 0.011, 0xf69b35, 0.011)
}
function frame(b) {
  // Sloping double diamond frame, bottle cage, crown and seat post.
  const rear = [0, 0.344, 0.408],
    seat = [0, 0.798, 0.106],
    bottom = [0, 0.298, 0]
  const low = [0, 0.766, -0.543],
    upper = [0, 0.98, -0.5]
  b.rod(bottom, low, 0.031, paint, 0.042, 12)
  b.rod(low, upper, 0.045, paint, 0.039, 14)
  b.rod(seat, [0, 0.897, -0.512], 0.023, paint, 0.027, 11)
  b.rod(bottom, seat, 0.025, paint, 0.022, 10)
  b.rod(seat, [0, 0.966, 0.143], 0.017, steel, 0.017, 10)
  b.rod([0, 0.966, 0.143], [0, 0.985, 0.143], 0.022, dark)
  oval(b, [0, 0.995, 0.176], [0.091, 0.032, 0.092], 0, 0, 15, 7)
  oval(b, [0, 0.995, 0.066], [0.038, 0.026, 0.103], dark, 0, 14, 6)
  for (const s of [-1, 1]) {
    const end = [s * 0.064, rear[1], rear[2]]
    b.rod(bottom, end, 0.018, paint, 0.014)
    b.rod(seat, end, 0.014, paint, 0.01)
    b.rod([s * 0.059, 0.344, -0.645], [s * 0.043, 0.69, -0.553], 0.013, paint, 0.021, 8)
    b.rod([s * 0.043, 0.688, -0.553], low, 0.021, dark, 0.028, 8)
    b.rod([0.056, 0.298 + 0.094 * s, 0], [0.056, 0.344 + 0.039 * s, 0.408], 0.0054, steel)
  }
  b.rod([0, 0.986, -0.5], [0, 1.146, -0.491], 0.023, dark, 0.023, 16)
  b.rod([0, 1.132, -0.491], [0, 1.154, -0.592], 0.023, rubber, 0.028, 16)
  b.rod([0, 1.139, -0.49], [0, 1.153, -0.49], 0.019, silver, 0.019, 16)
  b.rod([0, 0.987, -0.5], [0, 1.005, -0.5], 0.031, steel, 0.026, 16)
  b.rod([0, 0.938, -0.509], [0, 0.968, -0.503], 0.042, lemon, 0.041, 16)
  axleRing(b, 0.057, bottom[1], 0, 0.093, 0.009, dark, 26)
  b.rod([-0.076, 0.298, 0], [0.076, 0.298, 0], 0.037, steel)
  b.rod([0.035, 0.46, -0.125], [0.035, 0.658, -0.339], 0.037, 0xc0c8c0)
  b.rod([0.035, 0.654, -0.333], [0.035, 0.685, -0.37], 0.032, dark, 0.018)
  b.rod([0.03, 0.578, -0.258], [0.03, 0.607, -0.286], 0.038, lemon)
}
function grips(b) {
  b.rod([-0.102, 0, 0], [0.102, 0, 0], 0.0165, dark, 0.0165, 18)
  for (const side of [-1, 1]) {
    const at = (u, v = 0, w = 0) => [side * u, v, w]
    // A low-rise swept bar with locking collars, cable ferrules and
    // shallow ribs where the glove meets the grips.
    b.rod(at(0.088), at(0.192, 0.05, 0.014), 0.015, dark, 0.0136, 16)
    b.rod(at(0.187, 0.048, 0.014), at(0.359, 0.05, 0.014), 0.014, dark, 0.014, 16)
    b.rod(at(0.23, 0.05, 0.014), at(0.365, 0.05, 0.014), 0.019, rubber, 0.022, 18)
    for (let k = 0; k <= 21; k++)
      b.rod(
        at(0.235 + k * 0.006, 0.05, 0.014),
        at(0.2365 + k * 0.006, 0.05, 0.014),
        0.0211 + k * 0.00011,
        0x343b40,
        0.0211 + k * 0.00011,
        16,
      )
    for (const mark of [0.224, 0.359])
      b.rod(at(mark, 0.05, 0.014), at(mark + 0.009, 0.05, 0.014), 0.024, paint, 0.024, 18)
    b.rod(at(0.368, 0.05, 0.014), at(0.369, 0.05, 0.014), 0.019, 0x464b4f, 0.019, 16)
    b.rod(at(0.187, 0.049, 0.014), at(0.201, 0.049, 0.014), 0.02, silver, 0.02, 16)
    b.rod(at(0.193, 0.048, 0.013), at(0.203, 0.031, -0.046), 0.016, dark, 0.012, 12)
    b.rod(at(0.204, 0.031, -0.045), at(0.16, 0.025, -0.074), 0.008, steel, 0.007, 10)
    b.pillar(side * 0.204, -0.045, 0.016, 0.029, 0.006, silver, 0.006, 10)
    const curve = new T.CubicBezierCurve3(
      V(...at(0.166, 0.03, -0.067)),
      V(...at(0.031, 0.015, -0.141)),
      V(...at(-0.203, -0.055, -0.212)),
      V(...at(-0.011, -0.367, 0.049)),
    )
    const points = curve.getPoints(22)
    for (let i = 0; i < 22; i++) b.rod(points[i].toArray(), points[i + 1].toArray(), 0.0032, dark, 0.0032, 6)
    // Faceplate of the stem and the four socket-head screws.
    b.rod(at(0.017), at(0.038), 0.025, steel, 0.025, 16)
    b.box(side * 0.029, 0, 0.012, 0.016, 0.047, 0.026, 0x374450)
    for (const y of [-0.015, 0.015]) b.rod(at(0.028, y, 0.021), at(0.028, y, 0.027), 0.0046, silver, 0.0041, 8)
  }
  // Brass bell with black thumb trigger.
  b.pillar(-0.146, -0.016, 0.019, 0.039, 0.009, dark)
  b.pillar(-0.146, -0.016, 0.051, 0.009, 0.031, 0x8c5e28, 0.031, 18)
  oval(b, [-0.146, 0.061, -0.016], [0.031, 0.019, 0.031], brass, 0, 26, 10)
  b.pillar(-0.146, -0.016, 0.079, 0.005, 0.005, steel, 0.005, 12)
  b.rod([-0.144, 0.041, 0.006], [-0.183, 0.052, 0.043], 0.004, steel, 0.006, 10)
  b.box(-0.185, 0.051, 0.045, 0.025, 0.009, 0.021, rubber)
  b.rod([0.124, 0.017, 0], [0.136, 0.035, 0], 0.017, 0x50565b, 0.018, 14)
  b.box(0.134, 0.036, 0.011, 0.029, 0.018, 0.028, dark)
  b.box(0.14, 0.048, 0.021, 0.013, 0.006, 0.011, lemon)
}
function lever(b) {
  b.rod([0, 0, 0], [0.038, -0.004, -0.017], 0.009, dark, 0.008, 10)
  b.rod([0.038, -0.004, -0.017], [0.121, 0.002, -0.003], 0.008, rubber, 0.0069, 11)
  b.rod([0.121, 0.002, -0.003], [0.136, 0.004, -0.012], 0.007, dark, 0.007, 10)
  oval(b, [0.136, 0.004, -0.012], [0.0075, 0.0075, 0.0075], dark)
}
// Sculpt one closed hand around a 4 cm grip, in decimetres. The thumb
// crosses under the bar on the inboard side. Mirror the whole wrist,
// including the knitted cuff, to keep both thumbs on the stem side.
export function riderHand() {
  const g = new T.Group()
  const { chain, surface } = sculpt(g, [-0.893, -0.68, -0.644], [0.86, 0.798, 1.942], 0.034)
  chain(
    [
      [0.023, 0.114, 1.427, 0.317],
      [0.005, 0.213, 0.719, 0.314],
      [0, 0.247, 0.276, 0.369],
      [-0.022, 0.258, -0.041, 0.394],
    ],
    0.139,
    [1.115, 0.635, 1],
  )
  chain(
    [
      [-0.224, 0.163, 0.811, 0.203],
      [-0.382, 0.086, 0.459, 0.193],
      [-0.472, -0.121, 0.191, 0.141],
      [-0.463, -0.226, -0.071, 0.127],
      [-0.303, -0.279, -0.184, 0.11],
    ],
    0.082,
  )
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.211,
      r = 0.122 - j * 0.006,
      drop = Math.abs(j - 1.2) * 0.049
    chain(
      [
        [x, 0.252, 0.145, r * 1.47],
        [x, 0.245 - drop, -0.157, r * 1.27],
        [x, 0.17 - drop, -0.279, r],
        [x - 0.016, -0.091, -0.29 + drop * 0.33, r * 0.95],
        [x - 0.022, -0.217, -0.155, r * 0.85],
      ],
      0.034,
    )
  }
  surface()
  g.scale.setScalar(0.1)
  return g
}
export function jacket(b) {
  const at = (z) => [z * 0.09, 0.011 - z * 0.195, z]
  const profile = [
    [0.081, 0.037, sleeve],
    [0.09, 0.042, sleeve],
    [0.095, 0.043, cream],
    [0.102, 0.044, sleeve],
    [0.11, 0.045, cream],
    [0.118, 0.046, sleeve],
    [0.131, 0.047, sleeve],
    [0.144, 0.058, 0x1c3655],
    [0.16, 0.066, sleeve],
    [0.176, 0.059, 0x172a48],
    [0.214, 0.068, 0x1c3452],
    [0.258, 0.073, sleeve],
    [0.294, 0.068, 0x1b3049],
    [0.339, 0.078, sleeve],
    [0.441, 0.086, sleeve],
    [0.638, 0.108, sleeve],
  ]
  for (let i = 1; i < profile.length; i++)
    b.rod(at(profile[i - 1][0]), at(profile[i][0]), profile[i - 1][1], profile[i][2], profile[i][1], 22)
}
// The readout is a physical object attached to the stem. Redraw the
// small LCD only when the rounded reading changes.
function speedometer(parent) {
  const display = new T.Group()
  display.position.set(0, 0.042, 0.013)
  display.rotation.x = -0.771
  parent.add(display)
  mesh(display, new RoundedBoxGeometry(0.091, 0.103, 0.032, 3, 0.012), new T.MeshPhongMaterial({ color: dark }))
  const board = document.createElement('canvas')
  board.width = 144
  board.height = 162
  const c = board.getContext('2d'),
    texture = new T.CanvasTexture(board)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  mesh(display, new T.PlaneGeometry(0.077, 0.087), new T.MeshBasicMaterial({ map: texture }), 0, 0, 0.0165)
  let last = -1
  return (speed) => {
    const v = Math.round(speed * 3.6)
    if (v === last) return
    last = v
    c.fillStyle = '#0d181e'
    c.fillRect(0, 0, 144, 162)
    c.fillStyle = '#def446'
    c.fillRect(6, 6, 132, 23)
    c.fillStyle = '#102129'
    c.font = '900 17px Arial'
    c.textAlign = 'center'
    c.fillText('ST. GEORGE', 72, 24)
    c.fillStyle = '#faf9eb'
    c.font = 'bold 86px Arial'
    c.fillText(String(v).padStart(2, '0'), 72, 107)
    c.font = 'bold 21px Arial'
    c.fillText('KM/H', 72, 134)
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i * 4 < v ? '#dffd4a' : '#3d5058'
      c.fillRect(8 + 10 * i, 143, 7, 12)
    }
    texture.needsUpdate = true
  }
}
function pedal(b) {
  b.rod([0.067, 0, 0], [0.088, -0.168, 0], 0.014, steel, 0.014)
  b.rod([-0.067, 0, 0], [-0.088, 0.168, 0], 0.014, steel, 0.014)
  for (const s of [-1, 1]) {
    b.box(s * 0.13, -s * 0.168, 0, 0.101, 0.022, 0.088, dark)
    b.box(s * 0.13, -s * 0.168, 0.046, 0.09, 0.012, 0.008, 0xf0ae4a)
  }
}
function legs(b) {
  oval(b, [0, 0.064, 0.015], [0.058, 0.055, 0.145], 0xebe6d1, 0, 12, 7)
  oval(b, [0, 0.044, 0.028], [0.061, 0.027, 0.148], 0xcba783)
  b.rod([0, 0.095, 0.061], [0, 0.432, -0.114], 0.059, 0x283546, 0.088, 12)
  oval(b, [0, 0.438, -0.11], [0.088, 0.097, 0.096], 0x223043)
  b.rod([0, 0.428, -0.109], [0, 0.533, 0.386], 0.09, 0x243447, 0.121, 13)
}

import { night } from '../../night.js'
export function cycleModel(parent, renderer) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(71, 1, 0.025, 6)
  const key = new T.DirectionalLight(0xffe5be, 2.46)
  const fill = new T.HemisphereLight(0xd1e5ff, 0xf4cfaa, 2.14)
  scene.add(fill, key)
  const mat = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x202228,
    shininess: 32,
  })
  const bike = new T.Group(),
    wheelGeo = geometry(wheel)
  scene.add(bike)
  const wheels = [-0.645, 0.408].map((z) => mesh(bike, wheelGeo, mat, 0, 0.344, z))
  mesh(bike, geometry(frame), mat)
  const drive = mesh(bike, geometry(pedal), mat, 0, 0.298, 0)
  const stem = mesh(bike, geometry(grips), mat, 0, 1.154, -0.592)
  const levers = geometry(lever),
    brakes = []
  for (const s of [-1, 1]) {
    const bar = mesh(stem, levers, mat, s * 0.204, 0.032, -0.045)
    bar.scale.x = s
    brakes.push(bar)
  }
  const hand = riderHand(),
    cloth = geometry(jacket),
    jeans = geometry(legs),
    feet = []
  for (const s of [-1, 1]) {
    const arm = new T.Group()
    arm.scale.x = s
    arm.position.set(s * 0.289, 0.05, 0.014)
    arm.add(hand.clone())
    mesh(arm, cloth, mat)
    stem.add(arm)
    feet.push(mesh(bike, jeans, mat, s * 0.13, 0.29, 0))
  }
  const display = speedometer(stem)
  const up = V(0, 1, 0)
  function view(state, aspect, yaw, pitch, time) {
    const { v, steer, lean, spin, crank, braking, impact } = state
    key.intensity = night.value ? 0.727 : 2.46
    fill.intensity = night.value ? 0.87 : 2.14
    fill.color.set(night.value ? 0x93bcff : 0xd1e5ff)
    const force = Math.min(1, Math.abs(v) * 0.3)
    const thin = clamp((1.31 - aspect) / 0.87, 0, 1)
    const bump = Math.cos(crank * 2) * 0.004 * force + Math.sin(time * 39) * 0.0012 * force
    cam.aspect = aspect
    cam.fov = 70 + thin * 19 + force * 2.1
    cam.position.set(Math.sin(crank) * 0.008 * force, 1.525 + bump, 0.009 + thin * 0.186)
    cam.rotation.set(clamp(pitch * 0.81 - 0.029, -1.466, 1.4), 0, lean * 0.17)
    cam.updateProjectionMatrix()
    key.position.set(-243, 94, 83).normalize().applyAxisAngle(up, yaw)
    stem.rotation.y = -steer * 0.84
    stem.rotation.z = -lean * 0.15
    for (const [i, bar] of brakes.entries()) bar.rotation.y = (braking ? 0.227 : 0) * (i ? -1 : 1)
    drive.rotation.x = crank
    for (const [i, foot] of feet.entries()) {
      const s = i ? 1 : -1
      foot.position.y = 0.298 - 0.168 * s * Math.cos(crank)
      foot.position.z = -0.168 * s * Math.sin(crank)
    }
    bike.rotation.z = -lean * 0.064 + Math.sin(crank) * 0.005 * force
    bike.position.y = impact > 0 ? Math.sin(impact * 21) * 0.022 : 0
    for (const w of wheels) w.rotation.x = -spin
    wheels[0].rotation.y = -steer
    display(Math.abs(v))
    const clear = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, cam)
    renderer.autoClear = clear
  }
  function dispose() {
    const objects = new Set()
    scene.traverse((m) => {
      if (!m.isMesh) return
      objects.add(m.geometry)
      objects.add(m.material)
      if (m.material.map) objects.add(m.material.map)
    })
    for (const item of objects) item.dispose()
  }
  return { view, dispose }
}
