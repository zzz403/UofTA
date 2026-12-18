import { t as label, language } from './language.js'
import { runningHand, phoneHand } from './hands.js'
import { runnerLegs } from './footwork.js'
import { T, V, pi, tau } from './kit.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { site } from './grounds.js'
import { pools } from './weather.js'
import { start, finish, across, paved } from './routes.js'
export { start, finish, across, paved }
function display() {
  const canvas = document.createElement('canvas')
  canvas.width = 576
  canvas.height = 1180
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  const c = canvas.getContext('2d'),
    ink = '#142b24'
  const fill = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const text = (str, x, y, size, color = ink, align = 'left', font = 'Arial') => {
    c.fillStyle = color
    c.textAlign = align
    c.font = 'bold ' + size + 'px ' + font
    c.fillText(str, x, y)
  }
  function dot(x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fillStyle = color
    c.fill()
  }
  const point = ([x, z]) => [
    352 - ((x - 29.645) * 0.596 + (z - 31.81) * 0.803) * 4.34,
    602 + ((x - 29.645) * 0.803 - (z - 31.81) * 0.596) * 4.34,
  ]
  function path(ps, end = true) {
    ps.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...point(p)))
    if (end) c.closePath()
  }
  function patch(ps, color) {
    c.beginPath()
    path(ps)
    c.fillStyle = color
    c.fill()
  }
  function route(ps, col, w, dash = []) {
    c.beginPath()
    path(ps, false)
    c.strokeStyle = col
    c.lineWidth = w
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.setLineDash(dash)
    c.stroke()
    c.setLineDash([])
  }
  // Static cartography is cached separately from the live time and GPS marker.
  fill('#d1dba8', 0, 0, 576, 1180)
  patch(site.grass, '#a6ce80')
  for (const ps of site.walks) {
    c.fillStyle = '#faf5e5'
    c.beginPath()
    ps.forEach((ps) => path(ps))
    c.fill('evenodd')
  }
  for (let p of site.beds) patch(p, '#80aa65')
  for (let p of site.walls) patch(p, '#c5b9a8')
  for (let p of pools) patch(p.outline, '#56adc2')
  for (let [pt, r] of [[[-53.38, 97.9], 108]]) {
    let [a, b] = point(pt)
    for (let [scale, col] of [
      [1, '#b9ab97'],
      [0.964, '#ebded1'],
      [0.89, '#a29785'],
      [0.835, '#478375'],
      [0.75, '#659c81'],
      [0.18, '#397060'],
    ])
      dot(a, b, r * scale, col)
  }
  patch(
    [
      [23, 94],
      [23, 118],
      [63, 118],
      [63, 94],
    ],
    '#b7aca0',
  )
  patch(
    [
      [97, -53],
      [97, 1],
      [124, 1],
      [124, -53],
    ],
    '#b7aca0',
  )
  patch(
    [
      [97, -20],
      [94, -20],
      [94, -14],
      [97, -14],
    ],
    '#93836d',
  )
  for (let [x, z] of [
    [70, 17],
    [71, -2],
    [87, -11.7],
    [86, -25],
    [79, 40],
    [61, -30],
    [57, 29],
    [60, 49],
    [64, 39],
    [30, 85],
    [-20, 107],
    [-35, 62],
    [65, -33],
    [89, 33],
    [41, 86],
    [14, 95],
  ]) {
    const [u, v] = point([x, z])
    dot(u + 4, v + 6, 16, '#728855')
    dot(u, v, 16, '#82a364')
  }
  route(paved, '#fff', 21)
  route(paved, '#535d58', 11, [19, 20])
  route(across, '#fffef8', 28)
  route(across, '#195934', 21)
  route(across, '#c3fa26', 12)
  text('FRONT', 475, 595, 24, '#477345', 'center')
  text('CAMPUS', 475, 623, 24, '#477345', 'center')
  text('Gerstein', 218, 995, 31, '#3e4539', 'center')
  let [a, b] = point(finish)
  dot(a, b, 12, '#325334')
  c.fillStyle = '#ec4c37'
  c.beginPath()
  c.moveTo(a - 27, b - 32)
  c.lineTo(a, b)
  c.lineTo(a + 27, b - 32)
  c.fill()
  dot(a, b - 49, 33, '#eb4126')
  dot(a, b - 49, 13, '#fff')
  fill('#112e25', 0, 0, 576, 170)
  text('Convocation Hall', 76, 135, 53, '#faf9eb')
  dot(43, 114, 17, 'white')
  dot(43, 114, 7, ink)
  c.beginPath()
  c.moveTo(30, 125)
  c.lineTo(43, 142)
  c.lineTo(56, 125)
  c.fillStyle = 'white'
  c.fill()
  for (let i = 0; i < 4; i++) fill('white', 432 + i * 9, 46 - i * 5, 6, 8 + i * 5)
  fill('white', 482, 34, 43, 20)
  fill('#112e25', 485, 37, 37, 14)
  fill('#e8ffc1', 487, 39, 31, 10)
  c.save()
  c.translate(516, 238)
  c.rotate(2.5)
  c.beginPath()
  c.moveTo(0, -21)
  c.lineTo(10, 12)
  c.lineTo(0, 6)
  c.lineTo(-10, 12)
  c.fillStyle = ink
  c.fill()
  c.restore()
  text('N', 515, 213, 21, ink, 'center')
  fill('#fffbed', 0, 1040, 576, 140)
  fill('#1f662d', 34, 1071, 47, 13)
  fill('#bbf71b', 37, 1074, 41, 7)

  fill('#475349', 216, 1071, 19, 11)
  fill('#475349', 241, 1071, 19, 11)

  dot(420, 1077, 11, '#56adc2')

  text('© OpenStreetMap contributors  ·  City of Toronto', 288, 1134, 16, '#607167', 'center')
  fill('#21352b', 212, 1155, 152, 6)
  // Contact shadow from the resting thumb, baked once into the map background.
  c.save()
  c.translate(573, 529)
  c.rotate(0.81)
  c.scale(1.48, 1)
  const contact = c.createRadialGradient(0, 0, 13, 0, 0, 76)
  contact.addColorStop(0, 'rgba(43, 22, 12, .42)')
  contact.addColorStop(0.55, 'rgba(43, 22, 12, .19)')
  contact.addColorStop(1, 'rgba(43, 22, 12, 0)')
  fill(contact, -76, -76, 152, 152)
  c.restore()
  const base = document.createElement('canvas')
  base.width = 576
  base.height = 1180
  base.getContext('2d').drawImage(canvas, 0, 0)
  let last = ''
  function update(x, z, yaw, t) {
    let id = [language, x.toFixed(1), z.toFixed(1), yaw.toFixed(2), Math.floor(t)].join()
    if (id === last) return
    last = id
    c.drawImage(base, 0, 0)
    text(label('穿草坪', 'Lawn'), 93, 1090, 30)
    text(label('走大路', 'Path'), 273, 1090, 30)
    text(label('积水', 'Water'), 444, 1090, 30)
    text('12:59', 47, 56, 31, '#fff')
    let [a, b] = point([x, z])
    a = Math.max(35, Math.min(a, 540))
    b = Math.max(201, Math.min(b, 999))
    c.save()
    c.translate(a, b)
    c.rotate(yaw + 2.209)
    dot(0, 0, 48, '#2d703738')
    dot(0, 0, 37, 'white')
    dot(0, 0, 31, '#1e7138')
    c.beginPath()
    c.moveTo(0, -26)
    c.lineTo(19, 20)
    c.lineTo(0, 12)
    c.lineTo(-19, 20)
    c.fillStyle = '#dfff24'
    c.fill()
    c.restore()
    tex.needsUpdate = true
  }
  return { tex, update }
}

function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const materials = new Map()
function material(color, metal = 0, rough = 0.68) {
  const key = color + '-' + metal
  if (!materials.has(key))
    materials.set(
      key,
      new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: T.DoubleSide }),
    )
  return materials.get(key)
}
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(geo, typeof mat === 'number' ? material(mat) : mat)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
const globe = new T.SphereGeometry(1, 24, 16)
function ellipse(g, color, x, y, z, w, h, d, rot = 0) {
  let m = mesh(g, globe, color, x, y, z)
  m.scale.set(w, h, d)
  m.rotation.z = rot
  return m
}
function block(g, c, x, y, z, w, h, d, r = 0.02) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z)
}
const white = 0xf6ebcf
// A single knitted cuff with rounded lip, contrasting stripes and raised ribs.
function sleeve(g, x, y, z, axis) {
  const root = group(g, x, y, z)
  root.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(...axis).normalize())
  const profile = [
    [0.105, 0.207, 0],
    [0.114, 0.235, 0],
    [0.096, 0.264, 0],
    [0.056, 0.27, 0],
    [0.056, 0.27, 1],
    [0.012, 0.274, 1],
    [0.012, 0.274, 0],
    [-0.034, 0.279, 0],
    [-0.034, 0.279, 1],
    [-0.078, 0.286, 1],
    [-0.078, 0.286, 0],
    [-0.14, 0.29, 0],
    [-0.155, 0.298, 0],
    [-0.182, 0.334, 2],
    [-0.229, 0.371, 2],
    [-0.308, 0.39, 2],
    [-0.39, 0.351, 2],
    [-0.44, 0.36, 2],
    [-0.516, 0.406, 2],
    [-0.597, 0.408, 2],
    [-0.704, 0.381, 2],
    [-0.896, 0.427, 2],
    [-1.162, 0.446, 2],
    [-1.73, 0.51, 2],
  ]
  const vertices = [],
    colors = [],
    idx = [],
    nn = 224
  for (let [k, [y, r, j]] of profile.entries()) {
    let c = new T.Color([0x15223a, 0xede0ba, 0x182946][j])
    for (let i = 0; i < nn; i++) {
      let a = (tau * i) / nn,
        rib = i % 2
      let rr =
        j === 2
          ? r +
            0.022 * Math.sin(a * 8 + y * 5) +
            0.014 * Math.cos(a * 5 - y * 7) +
            0.009 * Math.sin(a * 13 - y * 4)
          : r - 0.0022 * rib
      vertices.push(rr * Math.cos(a), y + (j === 2 ? 0.027 * Math.cos(a * 3 + 2 * y) : 0), rr * Math.sin(a))
      let shade = j === 2 ? 0.92 + 0.06 * Math.cos(a * 33 + y * 16) : rib ? 0.69 : 1
      colors.push(c.r * shade, c.g * shade, c.b * shade)
      let b = k * nn + i,
        e = k * nn + ((i + 1) % nn)
      if (k) idx.push(b - nn, e - nn, b, e - nn, e, b)
    }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  mesh(root, geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 }))
  return root
}
function phone(g, d) {
  const metal = material(0x57575a, 0.62, 0.31)
  block(g, metal, 0, 0, 0, 1.078, 2.139, 0.125, 0.096)
  block(g, 0x080b0d, 0, 0, 0.035, 1.053, 2.112, 0.098, 0.084)
  for (let [u, y, l] of [
    [-0.54, 0.46, 0.1],
    [-0.54, 0.222, 0.185],
    [-0.54, -0.013, 0.185],
    [0.54, 0.262, 0.276],
  ])
    block(g, metal, u, y, 0, 0.015, l, 0.042, 0.008)
  // Rounded screen, including UVs for the live navigation canvas.
  let shape = new T.Shape()
  const w = 0.497,
    h = 1.017,
    r = 0.109
  shape.moveTo(-w + r, -h)
  shape.lineTo(w - r, -h)
  shape.quadraticCurveTo(w, -h, w, -h + r)
  shape.lineTo(w, h - r)
  shape.quadraticCurveTo(w, h, w - r, h)
  shape.lineTo(-w + r, h)
  shape.quadraticCurveTo(-w, h, -w, h - r)
  shape.lineTo(-w, -h + r)
  shape.quadraticCurveTo(-w, -h, -w + r, -h)
  const geometry = new T.ShapeGeometry(shape),
    { position, uv } = geometry.attributes
  for (let j = 0; j < position.count; j++)
    uv.setXY(j, 0.5 + position.getX(j) / 2 / w, 0.5 + position.getY(j) / 2 / h)
  mesh(g, geometry, new T.MeshBasicMaterial({ map: d.tex }), 0, 0, 0.086)
  block(g, 0x080a0b, 0, 0.937, 0.088, 0.294, 0.075, 0.009, 0.036)
  ellipse(g, 0x1c2436, 0.093, 0.937, 0.096, 0.022, 0.02, 0.003)
}
function hold(g) {
  phoneHand(g)
  sleeve(g, 0.807, -1.016, 0.013, [-0.523, 0.809, -0.207])
}
let clockHand
function watch(root) {
  // The left wrist carries a recessed analogue sports watch, facing the wearer.
  const band = group(root, 0, 0.213, 0)
  const strap = mesh(band, new T.CylinderGeometry(0.239, 0.245, 0.138, 48, 1, true), 0x172023)
  strap.scale.x = 0.792
  const face = group(band)
  face.rotation.y = 0.323
  const dial = group(face, 0, 0, 0.239)
  const steel = material(0x9da6a8, 0.56, 0.34)
  function disc(r, h, z, c) {
    let o = mesh(dial, new T.CylinderGeometry(r, r, h, 48), c, 0, 0, z)
    o.rotation.x = pi / 2
  }
  disc(0.146, 0.041, 0, steel)
  disc(0.134, 0.019, 0.027, 0x11171e)
  disc(0.12, 0.009, 0.041, 0x263437)
  for (let j = 0; j < 12; j++) {
    let theta = (j * tau) / 12
    let a = block(
      dial,
      j % 3 === 0 ? white : 0xb4bfb8,
      0.101 * Math.sin(theta),
      0.101 * Math.cos(theta),
      0.047,
      0.007,
      j % 3 === 0 ? 0.024 : 0.013,
      0.006,
      0.002,
    )
    a.rotation.z = -theta
  }
  for (let [theta, length, color] of [
    [0.535, 0.061, white],
    [-0.113, 0.087, white],
    [2.64, 0.105, 0xff8c44],
  ]) {
    let a = block(
      dial,
      color,
      0.5 * length * Math.sin(theta),
      0.5 * length * Math.cos(theta),
      0.052,
      0.008,
      length,
      0.006,
      0.002,
    )
    a.rotation.z = -theta
    if (color === 0xff8c44) {
      clockHand = a
    }
  }
  disc(0.013, 0.01, 0.057, steel)
}
function fist(g, side) {
  const hand = group(g)
  hand.scale.x = side
  runningHand(hand)
  const cuff = sleeve(hand, 0.095, -0.122, 0.558, [-0.266, 0.377, -0.894])
  if (side === -1) watch(cuff)
}
import { night } from './night.js'
export function avatar(renderer) {
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 1, 0.02, 40)
  const held = group(world),
    right = group(world),
    left = group(world)
  const screen = display()
  phone(held, screen)
  hold(held)
  fist(left, -1)
  fist(right, 1)
  const key = new T.DirectionalLight(0xffe7d5, 1.91),
    rim = new T.DirectionalLight(0xffd291, 3.57)
  key.position.set(-2, 4, 3)
  rim.position.set(-3, 3, -4)
  const fill=new T.HemisphereLight(0xd5e2ff, 0xf8d6c3, 1.53)
  world.add(key,rim,fill)
  const legs = runnerLegs(world)
  // Prepare the skinned trousers with the other view models. Avoid a shader
  // compile in the middle of the first jump on a timed course.
  renderer.compile(world, cam)
  let raised = 1
  return ({ title, phone: up, phase, speed, dt, x, z, yaw, t, pitch, jump, wet, travel, bob, time, game, call }) => {
    let a = innerWidth / innerHeight
    raised += ((up || title ? 1 : 0) - raised) * (title ? 1 : 1 - Math.exp(-dt * 14))
    if (!game && !title) raised = 0
    const small = a < 1,
      breath = Math.sin(time * 1.84) * 0.011
    if (clockHand) {
      const angle = (t * tau) / 60
      clockHand.rotation.z = -angle
      clockHand.position.set(Math.sin(angle) * 0.0525, Math.cos(angle) * 0.0525, 0.052)
    }
    // Keep the warm rim on the same world side as the late-afternoon sun.
    rim.position
      .set(-243, 94, 83)
      .normalize()
      .applyAxisAngle(new V(0, 1, 0), yaw)
      .applyAxisAngle(new V(1, 0, 0), -pitch)
    fill.intensity=night.value?.66:1.53
    fill.color.set(night.value?0x99bbfa:0xd5e2ff)
    key.intensity=night.value?.638:1.91
    rim.intensity=night.value?.86:3.57
    cam.aspect = a
    cam.updateProjectionMatrix()
    const motion = Math.min(speed / 3.5, 1),
      lift = jump?.rise || 0,
      brace = jump ? -jump.lead * (0.71 + 0.20 * jump.drive - 0.26 * jump.reach - 0.44 * jump.recover) : 0,
      swing = travel.forward + 0.31 * Math.abs(travel.right),
      s = T.MathUtils.lerp(Math.cos(phase) * motion * swing, brace, lift),
      r = Math.cos(phase * 2) * motion * (1 - lift)
    held.visible = raised > 0.018
    if (held.visible) {
      screen.update(x, z, yaw, t)
      let extent = title ? (small ? Math.min(0.423, a * 0.76) : 0.525) : small ? 0.52 : 0.69
      let hh = 1.068 / extent
      held.position.set(
        hh * a * (title ? (small ? 0.553 : 0.65) : small ? 0 : 0.28),
        hh * ((title ? (small ? -0.289 : -0.204) : 0.013) - (1 - raised) * 2) + breath + 0.022 * r,
        -hh / Math.tan(pi / 9),
      )
      held.rotation.set(
        -0.095 + breath,
        -0.293,
        -(title ? -0.161 : -0.081) + breath * 0.32 + 0.02 * s + (1 - raised) * 0.48,
        'YXZ',
      )
    }
    for (let [hand, side] of [
      [left, -1],
      [right, 1],
    ]) {
      hand.visible = !title && (game || lift > 0) && (side < 0 || raised < 0.97)
      const wave = side * s,
        reach = side < 0 && call > 0.79 ? Math.sin(((call - 0.79) * pi) / 0.62) : 0
      // Arms swing opposite the legs. The elbow opens as the wrist reaches
      // forward, keeping the palm toward the runner's centreline.
      const boost = Math.max(0, Math.min(1, (speed - 2) / 3.8))
      const pull = 1 - wave
      hand.position.set(
        side * (Math.min(a, 1.79) * 0.703 + 0.114 - 0.178 * wave - reach * 0.32 + 0.067 * lift),
        -1.543 - (game ? 0 : 0.74 * (1 - lift)) +
          0.363 * motion +
          0.094 * boost +
          0.087 * lift - 0.115 * (jump?.absorb || 0) +
          wave * 0.303 +
          0.026 * r +
          breath -
          (side > 0 ? 1.35 * raised : 0) +
          reach * 0.462 -
          Math.max(0, -pitch - 0.42) * 0.3,
        -3.12 - 0.178 * wave - 0.484 * reach,
      )
      hand.rotation.set(
        0.077 + 0.193 * wave + 0.123 * boost - 0.168 * reach,
        side * (0.372 + 0.043 * pull),
        side * (-0.032 - 0.047 * wave),
        'YXZ',
      )
      hand.scale.setScalar(small ? 0.54 : 0.724)
    }
    legs(!title && !up, pitch, a, phase, speed, bob, jump, wet, travel)
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(world, cam)
    renderer.autoClear = true
  }
}
