import {
  T,
  pi,
  tau,
  inscription,
  rand,
  pick,
  box,
  cyl,
  line,
  block,
  shadow,
  solid,
  local,
  flush,
  batch,
  backdrop,
  rect,
  ground,
  border,
} from './kit.js'
import site from './site.json'
import { metal, grey, white, pale } from './architecture.js'
export { site }
const shrubs = [0xb9bb8c, 0x98a86e, 0xf4df96, 0x81a694, 0xaeb68c, 0xc2ccaa, 0x96b1a0]
function tree(x, z, h, r = h * 0.39, tone) {
  // Keep the centre of the approach to Simcoe clear. A sapling chosen by
  // interpolating two points on the concave bed can otherwise land in the walk.
  if (x < -70.8 && x > -71.6 && z > 54.6 && z < 55.4) {
    x = -68.41
    z = 58.52
  }
  const signature = Math.sin(x * 254.84 + z * 26.95)
  const aspect = 0.96 + signature * 0.19
  const nearby = Math.hypot(x, z) < 127
  let noise = (Math.floor(x * 345) + Math.floor(z * 38414)) >>> 0
  const roll = () => (noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0) / 4294967296

  batch('trees' + Math.floor((x + 14) / 42) + '-' + Math.floor((z + 12) / 42))
  let tint = tone || pick([0xa7b097, 0xb9cfa8, 0xa2b7ab, 0xcecf9d, 0xb4c086, 0xf1e8bb, 0xa8c2a4])
  let rad = h * (nearby ? 0.0179 : 0.02),
    color = pick([0xcebbad, 0xb4ac99, 0x9c9486, 0xd0c9bf])
  let p = [x + rand(-1, 1) * rad * 2.1, h * rand(0.187, 0.33), z + rand(-1, 1) * rad * 2.3]
  const foot = [x, 0.29, z]
  line([x, -0.07, z], foot, rad * 1.54, 'bark', color, rad, 10)
  line(foot, p, rad, 'bark', color, rad * 0.76, 10)
  block(x, z, rad * 1.94, rad * 1.94)
  shadow(x, z, rad * 10, rad * 10)
  shadow(x, z, r * 2.78, r * 2.56)
  if (h > 9)
    for (let i = 0; i < 6; i++)
      line(
        [x, 0.63, z],
        [x + rad * 2.38 * Math.cos(i * 1.047), 0.04, z + rad * 2.38 * Math.sin(i * 1.047)],
        rad * 0.59,
        'bark',
        color,
        rad * 0.12,
      )
  let count = h < 7 ? 7 : 12,
    a = rand(0, 6.28)
  for (let i = 0; i < count; i++) {
    a += 2.4
    const u = i / count,
      reach = (1 - u * 0.75) * r * rand(0.68, 1.03),
      Y = h * (0.51 + 0.41 * u + rand(-0.047, 0.047))
    const end = [
      x + Math.sin(a) * reach * aspect,
      Y + signature * r * 0.088 * Math.cos(a),
      z + Math.cos(a) * reach * (1.95 - aspect),
    ]
    let joint = [
      (end[0] + p[0]) / 2 + rand(-0.09, 0.09) * r,
      p[1] + (Y - p[1]) * 0.58,
      (end[2] + p[2]) / 2 + rand(-0.07, 0.07) * r,
    ]
    let thick = rad * rand(0.24, 0.45)
    let fork = [p[0], p[1] * (1 + 0.83 * u), p[2]]
    if (i === count - 1) line(p, fork, rad * 0.84, 'bark', color, rad * 0.39)
    line(fork, joint, thick, 'bark', color, thick * 0.58)
    line(joint, end, thick * 0.66, 'bark', color, thick * 0.21)
    for (let j = -1; j <= 1; j++) {
      let s = rand(0.2, 0.44) * r,
        xx = end[0] + j * Math.sin(a + 1.57) * s,
        yy = Y + (j === 0 ? 0.13 : rand(-0.12, 0.12)) * r,
        zz = end[2] + j * Math.cos(a + 1.57) * s
      if (j !== 0 && h > 6) line(joint, [xx, yy, zz], thick * 0.41, 'bark', color, thick * 0.044, 5)
      let w = rand(0.39, 0.78) * r
      if (nearby) {
        const clusters = h > 11 ? 6 : 4
        for (let k = 0; k < clusters; k++) {
          const az = 2.39996 * k + roll() * 0.71 + a
          const length = w * (0.23 + roll() * 0.35),
            width = Math.min(2.37, w * (0.36 + 0.342 * roll()))
          const px = xx + Math.cos(az) * length,
            pz = zz + Math.sin(az) * length,
            py = yy + w * (roll() - 0.45) * 0.94
          let turn = roll() * tau
          rect(
            px,
            py,
            pz,
            width,
            width * (0.87 + roll() * 0.36),
            'twig',
            tint,
            roll() * 1.26 - 0.68,
            turn,
            roll() * 3.61 - 1.81,
          )
          if (k === 0 && h > 8) line([xx, yy, zz], [px, py, pz], 0.022, 'bark', color, 0.006, 4)
        }
      }
      for (let k = 0; k < 3; k++) {
        rect(
          xx + rand(-0.23, 0.23) * r,
          yy + rand(-0.1, 0.1) * r,
          zz + rand(-0.22, 0.22) * r,
          w,
          w * rand(0.82, 1.16),
          'leaf',
          tint,
          rand(-1.02, 0.82),
          a + 2.12 * k,
          rand(-1.3, 1.3),
        )
      }
    }
  }
}
function bush(x, z, h, c) {
  let spin = Math.sin(x * 31.8 + z * 79.71)
  if (h > 0.36)
    for (let j = 0; j < 4; j++) {
      let a = spin + j * 1.57
      rect(
        x + Math.cos(a) * 0.57 * h,
        h * 0.764,
        z + Math.sin(a) * 0.58 * h,
        h * 0.952,
        h * 0.971,
        'twig',
        c,
        spin * 0.35,
        a + 0.46,
        spin * 0.97,
      )
    }
  for (let i = 0; i < 3; i++)
    rect(
      x,
      h * 0.46,
      z,
      h * 1.63,
      h * 1.19,
      'leaf',
      c,
      rand(-0.6, 0.7),
      (i * pi) / 3 + rand(0, 0.4),
      rand(-0.2, 0.2),
    )
}
function garden(p) {
  ground(p, 0.018, 'bed', 0xd0b89a)
  border(p, 0.106, 0.05, 'trim', 0xc3b9a4)
  let X = p.map((t) => t[0]),
    Z = p.map((t) => t[1])
  let x = Math.min(...X),
    z = Math.min(...Z),
    w = Math.max(...X) - x,
    d = Math.max(...Z) - z
  let col = pick(shrubs)
  for (let i = 0; i < w * d * 0.96; i++) {
    let xx = x + rand(0, w),
      zz = z + rand(0, d),
      inside = false
    for (let j = 0, k = p.length - 1; j < p.length; k = j++) {
      let [a, b] = p[k],
        [c, e] = p[j]
      if (b > zz != e > zz && xx < ((c - a) * (zz - b)) / (e - b) + a) inside = !inside
    }
    if (!inside) continue
    let h = rand(0.28, 0.86)
    bush(xx, zz, h, rand(0, 1) > 0.6 ? col : pick(shrubs))
    if (i % 4 === 0) {
      shadow(xx, zz, 2.25, 2.25, 0.066)
      let tint = pick([0xe3c9f3, 0xffd456, 0xfeefbf, 0xc193bf])
      for (let j = 0; j < 5; j++) {
        const tx = xx + rand(-0.25, 0.25),
          ty = h * rand(0.76, 1.15),
          tz = zz + rand(-0.2, 0.2)
        line([tx, 0.04, tz], [tx, ty, tz], 0.007, 'solid', 0x637938, 0.005, 4)
        cyl(tx, ty, tz, 0.023, 0.05, 'solid', tint, 0.043, 6)
      }
    }
  }
}
function bench(x, z) {
  let a = Math.atan2(-x, -z)
  if (x < -69 && x > -78 && z > 48 && z < 61) {
    // Face the benches across the paved walk, with the seats parallel to it.
    a = 2.375 - pi / 2 + (z > 57 ? pi : 0)
  }
  if (z < -67 && x < -43) a = 2.16
  if (Math.abs(x) > 86 && Math.abs(z) < 5) {
    a = z > 0 ? pi : 0
    z = Math.sign(z) * 3.55
  }
  local(x, z, a, () => {
    for (let i = -2; i <= 2; i++) box(0, 0.461, i * 0.103, 2.01, 0.056, 0.092, 'wood', 0xb5987b)
    for (let i = 0; i < 4; i++)
      box(0, 0.594 + 0.095 * i, -0.234 - i * 0.02, 2, 0.087, 0.054, 'wood', 0xb9a189, -0.21)
    for (let j of [-0.88, 0.88]) {
      for (let k of [-0.2, 0.2]) {
        box(j, 0.23, k, 0.056, 0.44, 0.053, 'solid', grey)
        box(j, 0.041, k, 0.107, 0.026, 0.108, 'solid', 0x828583)
        shadow(j, k, 0.68, 0.54, 0.045)
        shadow(j, k, 0.3, 0.31, 0.043)
      }
      for (let t = 0; t < 4; t++)
        line(
          [j, 0.594 + 0.095 * t, -0.263 - t * 0.02],
          [j, 0.594 + 0.095 * t, -0.273 - t * 0.02],
          0.009,
          'solid',
          0x594937,
        )
      box(j, 0.41, 0, 0.06, 0.052, 0.54, 'solid', grey)
      box(j, 0.642, -0.233, 0.058, 0.55, 0.058, 'solid', grey, -0.21)
      box(j, 0.67, 0, 0.051, 0.046, 0.42, 'solid', grey)
      box(j, 0.549, 0.193, 0.05, 0.25, 0.056, 'solid', grey)
    }
    shadow(0, 0, 3.31, 1.55, 0.069)
    block(0, 0, 2, 0.57)
  })
}
import { campusLamp } from './night.js'
function lamp(x, z) {
  campusLamp(x,4.22,z)
  const black = 0x303438
  cyl(x, 1.97, z, 0.112, 3.92, 'solid', black, 0.082, 10)
  cyl(x, 4.22, z, 0.084, 0.61, 'pane', 0xcbdbe1)
  cyl(x, 4.68, z, 0.106, 0.34, 'solid', black)
  cyl(x, 0.19, z, 0.137, 0.32, 'solid', black)
  shadow(x, z, 0.92, 0.92)
  block(x, z, 0.27, 0.27)
}
function marker(x, z, a, txt1, txt2) {
  local(x, z, a, () => {
    solid(0, 0, 0.68, 2.53, 0.139, 'solid', 0x1f314e)
    for (let j of [-1, 1]) box(j * 0.34, 1.25, 0, 0.025, 2.51, 0.157, 'solid', grey)
    box(0, 0.45, 0, 0.69, 0.92, 0.16, 'trim', grey)
    inscription(txt1, 0, 1.754, 0.072, 0.65, 1.516, (c, w, h) => {
      c.fillStyle = '#142945'
      c.fillRect(0, 0, w, h)
      c.fillStyle = 'white'
      c.font = '32px Georgia'
      c.fillText('University of Toronto', 34, 70)
      c.fillRect(34, 100, 444, 2)
      c.font = 'bold 58px Arial'
      c.fillText(txt1, 34, 208, 441)
      c.fillText(txt2, 34, 275, 441)
      c.font = '29px Arial'
      c.fillText('King’s College Circle', 34, 343)
      c.save()
      c.translate(256, 692)
      c.scale(1.94, 1.94)
      c.fillStyle = '#e6e6df'
      c.fillRect(-115, -146, 230, 281)
      c.beginPath()
      c.rect(-115, -146, 230, 281)
      c.clip()
      const path = (p, col) => {
        c.fillStyle = col
        c.beginPath()
        p.forEach(([a, b]) => c.lineTo(a, b))
        c.closePath()
        c.fill()
      }
      path(site.grass, '#93b693')
      for (let p of site.beds) path(p, '#abc3aa')
      for (let p of site.walls) path(p, '#7b8490')
      c.fillStyle = '#c84430'
      c.beginPath()
      c.arc(x, z, 6, 0, tau)
      c.fill()
      c.restore()
      c.fillStyle = '#fff'
      c.font = '27px Arial'
      c.fillText('Front Campus', 34, 1041)
      c.fillText('St. George', 34, 1095)
      c.font = '19px Arial'
      c.fillText('© OpenStreetMap contributors', 34, 1163)
    })
  })
}
// The light baker consumes every stage in one pass. At startup the same
// construction order can give time back to the browser between stages.
export function grounds() {
  for (const _ of groundStages()) { /* synchronous build */ }
}
export function* groundStages() {
  batch('terrain')
  ground(
    [
      [-460, -460],
      [460, -460],
      [460, 460],
      [-460, 460],
    ],
    0,
    'grass',
  )
  for (let [p, ...holes] of site.walks) ground(p, 0.032, 'pave', 0xe6eaf4, holes)
  // Join small gaps between the mapped pavement and the bottom stair.
  ground(
    [
      [24, 79],
      [32, 75],
      [46, 80],
      [58, 82],
      [62, 86.32],
      [38, 86.32],
      [33, 88],
      [24, 87],
    ],
    0.031,
    'pave',
    0xe6eaf4,
  )
  border(site.grass, 0.108, 0.021, 'trim', 0xb6b3ad)
  backdrop(true)
  // The south axial view continues down King’s College Road.
  ground(
    [
      [-6.1, 104],
      [5.6, 104],
      [6.3, 325],
      [-6.2, 325],
    ],
    0.038,
    'pave',
    0x808795,
  )
  for (let s of [-1, 1]) {
    box(8 * s, 0.021, 204, 3.9, 0.048, 200, 'trim', 0xc4c3be)
    box(6 * s, 0.055, 204, 0.18, 0.122, 200, 'trim', grey)
  }
  backdrop(false)
  for (let p of site.beds) garden(p)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 77; j++) {
      let u = s * rand(3.22, 30.5)
      bush(u, rand(-92.25, -90.46), rand(0.46, 1.99), pick(shrubs))
    }
    for (let j = 0; j < 48; j++)
      bush(s * rand(5.43, 22), rand(-85.31, -82.93), rand(0.26, 0.91), pick(shrubs))
  }
  for (let x of [-6.42, 6.42]) {
    bush(x, -88.18, 3.59, x < 0 ? 0xe5ba6c : 0xa25249)
    shadow(x, -88.28, 6, 4)
  }
  flush()
  yield
  batch('street')
  site.bench.forEach(([x, z]) => bench(x, z))
  const route = site.ring
  let len = 0
  for (let i = 1; i < route.length; i++) {
    let [x, z] = route[i]
    len += Math.hypot(x - route[i - 1][0], z - route[i - 1][1])
    if (len > 17 && !(x < -40 && z < -46) && Math.abs(x) > 10 && !(x < -21 && x > -56 && z > 51)) {
      let s = 1 + 4 / Math.hypot(x, z)
      // These two course lamps fall inside the pavilion and ramp parapet.
      backdrop(Math.hypot(x*s-56.33,z*s-58.64)<.1||Math.hypot(x*s-61.52,z*s+57.67)<.1)
      lamp(x * s, z * s + (x * s > 83 && z * s > -14 && z * s < -12 ? 2.42 : 0))
      backdrop(false)
      len = 0
    }
  }
  for (let [x, z] of [
    [-13, -80],
    [17, -79],
    [70, 17],
    [-67, 6],
    [-64, -19],
    [45, -53],
    [31, 70],
    [71.64, -19.84],
    [-51, -45],
    [-84, 45],
    [-86, -68],
    [87, 31],
  ])
    lamp(x, z)
  marker(-7.9, -81, 0.26, 'University', 'College')
  marker(61, 67, -2.66, 'Medical', 'Sciences')
  marker(-86, 4, 1.44, 'Knox', 'College')
  marker(89, -26, -1.4, 'Gerstein', 'Library')
  flush()
  // Low loop racks and bicycles at the edges of the forecourt.
  for (let lane of [-1, 1])
    local(89.66, lane === 1 ? -12.95 : -20.72, 0, () => {
      for (let i = -1; i <= 1; i++) {
        let x = i * 1.34
        cyl(x, 0.43, 0, 0.031, 0.86, 'solid', metal)
        cyl(x, 0.089, 0, 0.089, 0.14, 'solid', grey)
        block(x, 0, 0.44, 0.35)
        for (let j = 0; j < 22; j++) {
          const p = (a) => [x + 0.273 * Math.cos(a), 0.574 + 0.273 * Math.sin(a), 0]
          line(p((j * tau) / 22), p(((j + 1) * tau) / 22), 0.022, 'solid', grey)
        }
      }
      for (let i of [-1, 1]) {
        local(i * 1.34, -0.183 * lane, i * 0.14, () => {
          for (let x of [-0.54, 0.54]) {
            const at = (a) => [x + 0.335 * Math.cos(a), 0.39 + 0.335 * Math.sin(a), 0]
            for (let k = 0; k < 32; k++) {
              line(at((k * tau) / 32), at(((k + 1) * tau) / 32), 0.021, 'solid', 0x19191d)
              if (k % 2 === 0) line([x, 0.39, 0], at((k * tau) / 32), 0.003, 'solid', grey, 0.002, 4)
            }
          }
          let tint = i === lane ? 0xe5a631 : 0x8c453b
          const front = [0.54, 0.39, 0],
            rear = [-0.54, 0.39, 0],
            seat = [-0.26, 0.85, 0],
            fork = [0.33, 0.86, 0],
            axle = [-0.036, 0.35, 0]
          for (let [a, b] of [
            [front, fork],
            [rear, seat],
            [seat, axle],
            [axle, rear],
            [axle, fork],
            [seat, fork],
          ])
            line(a, b, 0.024, 'solid', tint)
          line(seat, [-0.31, 0.986, 0], 0.02, 'solid', metal)
          box(-0.32, 1, 0, 0.228, 0.052, 0.12, 'solid', 0x261e1a)
          line(fork, [0.28, 1.07, 0], 0.019, 'solid', grey)
          line([0.28, 1.07, -0.22], [0.28, 1.07, 0.22], 0.019, 'solid', metal)
          shadow(0, 0, 1.91, 0.61)
        })
      }
    })
  flush()
  yield
  const trees = [
    [18.7, -82.1, 18.69, 9.4],
    [19.3, -67.27, 10.64, 4.23],
    [43, -83, 14, 6.8],
    [-33.9, -65.38, 7, 3.1],
    [-47, -59, 8.6, 3.1],
    [-37, -86, 13],
    [-50, -74, 9.6],
    [-72, -67, 17],
    [-80, -83, 18.9],
    [-82, -60, 16],
    [-92, -52, 21],
    [-88, -38, 15],
    [-88, -20, 17, 7.8],
    [-92, -9, 11],
    [-78, 36, 11],
    [-86, 46, 14.3],
    [-61, 60, 12],
    [-35.4, 62.4, 12.3, 5.27, 0x874841],
    [-68.7, 68.1, 7.9],
    [-89, 21, 12],
    [-89, 32, 14],
    [-67, -31, 9],
    [-70, 21, 10],
    [-72, 4, 6.7],
    [-73, -17, 9.6],
    [57, 29, 12.9],
    [71, 16, 13.5],
    [71, -2, 11.7],
    [61, -30, 10.5],
    [64, -39, 7.8],
    [40, -61, 6.8],
    [87, -39, 14],
    [88, -8, 13],
    [93, 34, 18],
    [86, 47, 14.2],
    [94, 62, 16.7],
    [78, 63, 13.8],
    [50, -97, 16.5],
    [76, -82, 21],
    [80, -87, 16],
    [63, -82, 14.6],
    [68, -103, 15.4],
    [87, -99, 18.1],
    [-59, -118, 19],
    [-83, -105, 14],
    [104, -67, 16],
    [88, -121, 16],
    [16, 98, 8.1],
    [-20, 107, 7.1],
    [-20, 122, 14],
    [-64, 132, 16],
    [-76, 130, 17],
    [-127, 46, 16],
    [-128, -49, 18],
    [-115, -57, 21],
  ]
  for (let [i,args] of trees.entries()){
    tree(...args)
    if(i%18===17)yield
  }
  tree(86.3, -9.194, 10.8, 3.23, 0xe6cd8a)
  tree(86.7, -24.9, 12.8, 5.3, 0xbed4aa)
  for (let j = 0; j < 8; j++) tree(-92 - j * 3.85, -87 - rand(0, 4), rand(9, 16))
  for (let p of site.beds) {
    for (let i = 0; i < 2; i++) {
      let u = pick(p),
        v = pick(p),
        x = 0.73 * u[0] + 0.27 * v[0],
        z = 0.73 * u[1] + 0.27 * v[1]
      if ((Math.abs(x) > 82 && Math.abs(z - 14) < 6) || Math.hypot(x + 54, z + 69) < 4) continue
      if (z < -56 && z > -86 && x > -72 && x < -57) continue
      if (!trees.some(([a, b]) => Math.hypot(x - a, z - b) < 5.6)) tree(x, z, rand(3.45, 6.12))
    }
  }
  backdrop(true)
  yield
  for (let i = 0; i < 38; i++) {
    let a = i * 2.399
    let xx = Math.sin(a) * rand(131, 173),
      zz = Math.cos(a) * rand(132, 174)
    if (zz > 0 && Math.abs(xx) < 7) xx = -10
    tree(xx, zz, rand(13, 22))
  }
  for (let i = 0; i < 9; i++)
    for (let s of [-1, 1]) {
      let zz = 129 + 14 * i
      tree(s * rand(10, 14), zz, rand(8.5, 13.9))
      lamp(s * 8.9, zz + 2)
    }
  backdrop(false)
  // Graduated planting along the renewed perimeter. Keep sight lines
  // open between the two entrances and along King's College Road.
  for (let p of [
    [9, 106, 7.2, 2.63],
    [19.5, 92.73, 5.52, 2.12],
    [-14.31, 99.54, 7.19, 2.61],
    [-22, 97, 6.07, 2.216],
    [-57, 64, 7.75, 3.39],
    [-48, 65, 5.11, 1.941],
    [-68, 60, 5.32, 2.12],
    [-71.25, 55, 4.62, 1.83],
    [-57, 54, 5.63, 2.31],
    [-65, 39, 7.11, 2.45],
    [-66, -42, 7.461, 2.73],
    [-48, -73, 4.86, 1.98],
    [27, -85, 6.17, 2.184],
    [58, -39, 6.21, 2.35],
    [79, 28, 5.83, 2.428],
    [61, 36, 4.96, 1.791],
    [70, 37, 7.164, 2.62],
    [57, 56, 5.937, 2.4],
    [45, 73, 4.781, 1.728],
    [33.17, 87.7, 6.97, 2.747],
    [66, 83, 7.447, 2.56],
  ]) {
    // The free-roam canopy occupies these two former planter positions.
    backdrop((p[0]===57&&p[1]===56)||(p[0]===45&&p[1]===73))
    tree(...p)
    backdrop(false)
  }
  backdrop(true)
  for (let j = 0; j < 14; j++) {
    let x = rand(-94, 92)
    if (Math.abs(x) > 10) tree(x, rand(287, 328), rand(9.7, 20))
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 6; i++) tree(s * (9.86 + rand(0, 3.51)), 245 + i * 9.63, rand(9, 15))
  for (let i = 0; i < 15; i++) tree(rand(98, 127), rand(-89, -52), rand(9, 19))
  backdrop(false)
  yield
  batch('garden-depth')
  for (let [a, b, l, angle] of [
    [-64, 68.3, 13.78, 0.039],
    [-73, 67.84, 8.94, -0.061],
    [-58, 64.97, 9.35, -0.518],
    [-79.34, 46.1, 13.45, 1.5],
    [18, 101.4, 14.71, 1.53],
    [27, 92.1, 7.36, 0.031],
    [-18, 111, 17.98, 1.47],
    [12.85, 111, 15.44, 1.67],
    [34.1, 89, 6.36, -0.31],
    [-39, -87.13, 8.29, 0.022],
    [42, -86.34, 11.28, 0.047],
    [69, 27, 7.84, 1.51],
    [94, 2.41, 15.43, 1.54],
    [93, -35.58, 14.46, 1.46],
  ])
    local(a, b, angle, () => {
      box(0, 0.046, 0, l, 0.066, 1.895, 'bed', 0x9a987e)
      for (let i = 0; i < l * 3.3; i++) {
        let x = rand(-l * 0.48, l * 0.48),
          z = rand(-0.61, 0.61),
          h = rand(0.357, 1.244)
        bush(x, z, h, pick(shrubs))
        shadow(x, z, h * 2.53, h * 2.411, 0.089)
        for (let j = 0; j < 4; j++) {
          let u = x + rand(-0.19, 0.19),
            v = z + rand(-0.193, 0.193)
          line([x, 0.082, z], [u, h * 0.93, v], 0.011, 'solid', 0x729245, 0.006, 4)
          cyl(u, h * 0.96, v, 0.029, 0.131, 'solid', pick([0xf3eadb, 0xe1b675, 0xb693c8, 0xe7cca1]), 0.009, 5)
        }
      }
    })
  flush()
}
