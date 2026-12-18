import {
  perimeter,
  ionicColumn,
  rotunda,
  apse,
  sash,
  doorHood,
  collegeCrown,
  towerCarving,
  simcoeDetails,
  loggiaDetails,
} from './stonework.js'
import {
  pi,
  tau,
  rand,
  pick,
  box,
  panel,
  inscription,
  cyl,
  line,
  block,
  shadow,
  solid,
  local,
  flush,
  batch,
  backdrop,
} from './kit.js'
import {
  pale,
  sand,
  grey,
  dark,
  metal,
  white,
  stone,
  archPath,
  arch,
  windowBay,
  gable,
  roof,
  spire,
  steps,
  door,
  shaft,
} from './architecture.js'
import { district } from './district.js'
const brown = 0xbb9971,
  limestone = 0xe9d7ba
function lancet(x, b, z, w, h, n) {
  let r = w / 2,
    head = b + h - r * 1.31
  let arc = (a, t) => [x + a * r * Math.cos((t * pi) / 2), head + r * 1.31 * (1 - t * t) * a]
  function crest(a) {
    let p = []
    for (let i = -10; i <= 10; i++) {
      let t = i / 10
      p.push([x + a * r * t, head + a * 1.31 * r * (1 - Math.abs(t)) ** 0.65])
    }
    return p
  }
  panel([[x - r, b], ...crest(1), [x + r, b]], z + 0.02, 0.05, 'glass', 0x29353f)
  panel([...crest(1), ...crest(1 + 0.26 / r).reverse()], z, 0.25, 'trim', 0xd1c0a3)
  for (let j = 0; j <= n; j++) {
    let t = (2 * j) / n - 1,
      u = x + t * r,
      H = head + 1.22 * r * (1 - Math.abs(t)) ** 0.65 - b
    box(u, b + H * 0.5, z + 0.154, j == 0 || j == n ? 0.31 : 0.094, H, 0.22, 'trim', limestone)
    if (j < n) {
      let rr = r / n - 0.034
      arch(u + r / n, head - 0.26, z + 0.093, rr, 0.07, 0.08, limestone, rr * 1.39, 'trim', 8)
    }
  }
  for (let i = 1; i < 6; i++)
    box(
      x,
      b + ((head - b) * i) / 6,
      z + 0.097,
      w,
      i == 3 ? 0.132 : 0.039,
      0.089,
      'solid',
      i == 3 ? 0xb9a688 : metal,
    )
  box(x, b - 0.14, z + 0.17, w + 0.66, 0.26, 0.42, 'trim', pale)
}
function buttress(x, z, h, w = 0.92) {
  box(x, h / 2, z, w, h, 1.43, 'rock', 0xbababb)
  block(x, z, w, 1.43)
  for (let y of [1.17, h * 0.621, h]) box(x, y, z, w + 0.15, 0.19, 1.59, 'trim', grey, 0.13)
}
function knox() {
  // East elevation facing King's College Circle. Positive local X goes north.
  batch('knox')
  local(-98.13, -0.1, pi / 2, () => {
    const stoneK = 0xb2b5bc
    for (let s of [-1, 1]) {
      let ctr = 26 * s,
        w = 32
      solid(ctr, -8, w, 13.3, 16, 'rock', stoneK)
      roof(ctr, -8, w, 16, 13.37, 5.67, grey)
      for (let i of [1.37, 4.88, 12.93]) box(ctr, i, 0.05, w + 0.27, 0.25, 0.39, 'trim', grey)
      for (let j = 0; j < 5; j++) {
        let x = (j * 6.15 + 13.52) * s
        buttress(x - s * 3.06, 0.13, 13.6)
        if (s > 0) {
          windowBay(x, 1.71, 0, 3.97, 2.44, false, 4, grey)
          windowBay(x, 5.55, 0, 4.19, 6.34, false, 5, limestone, 0.21, 4)
          for (let u = -2; u <= 2; u++)
            arch(x + 0.84 * u, 10.96, 0.21, 0.35, 0.11, 0.081, pale, 0.91, 'trim', 8)
        } else lancet(x, 3.24, 0.02, 3.7, 8.77, 3)
      }
      solid(6.65 * s, -6.97, 6.7, 9.43, 11.3, 'rock', stoneK)
      lancet(6.65 * s, 1.9, -1.29, 3.35, 6.59, 3)
      box(6.65 * s, 9.38, -1.2, 7, 0.3, 0.51, 'trim', grey)
      buttress(3.28 * s, 1.57, 11.04, 1.21)
      buttress(10.53 * s, 0, 15.54, 1.33)
      for (let j of [3.38, 10.53, 40.85])
        box(j * s, j == 3.38 ? 11.64 : 14.05, j == 3.38 ? 1.45 : 0, 1.05, 1.52, 1.01, 'rock', stoneK)
    }
    gable(-16, 0.13, 11.7, 15, 13.12, 5.64, 'rock', stoneK)
    lancet(-16, 10.78, 0.19, 5.16, 5.68, 5)
    box(-31, 11.55, -5.7, 9.7, 23.09, 11, 'rock', stoneK)
    for (let j of [-1, 0, 1]) lancet(-31 + 2 * j, 17.05, -0.18, 1.36, 4.5, 2)
    for (let s of [-1, 1]) {
      buttress(-31 + 4.34 * s, -0.38, 24.01, 1.31)
      buttress(-31 + 4.34 * s, -10, 24.01, 1.31)
    }
    for (let j = -2; j <= 2; j++) box(-31 + 1.91 * j, 23.53, -0.45, 1.19, 1.12, 1, 'rock', stoneK)
    solid(0, -4.1, 6.99, 10.35, 11.3, 'rock', stoneK)
    box(0, 10.32, 1.64, 7.56, 0.39, 0.63, 'trim', grey)
    box(0, 10.53, 1.77, 2.37, 1.36, 0.51, 'trim', grey)
    lancet(0, 1.24, 1.58, 4.39, 7.38, 4)
    door(0, 1.21, 1.96, 2.69, 3.47, 0x4f341f)
    for (let s of [-1, 1]) shaft(1.63 * s, 2.13, 1.19, 3.87, 0.19)
    for (let i = 0; i < 3; i++)
      arch(0, 4.75, 2.04 + i * 0.09, 1.35 + 0.17 * i, 0.18, 0.138, pale, 0.75 + i * 0.21)
    steps(0, 1.67, 5.43, 8, 0.4, 0.15, 3.16, true)
    block(0, 2.21, 3.95, 0.1)
    for (let i = 0; i < 2; i++) box(0, 5.36 + i * 0.35, 2.06, 4.09, 0.22, 0.62, 'trim', grey)
    for (let s of [-1, 1])
      local(s * 42, -8, (s * pi) / 2, () => {
        for (let j of [-1, 0, 1]) {
          const sill = s === -1 && j === 0 ? 4.147 : 3.18
          lancet(j * 4.23, sill, 0.01, 3.07, 12 - sill, 3)
        }
        gable(0, 0, 16, 2, 13.38, 5.6, 'rock', stoneK)
        if (s === -1) {
          for (const x of [-5.25, 5.25]) box(x, 1.37, 0.09, 5.5, 0.29, 0.53, 'trim', grey)
        } else box(0, 1.37, 0.09, 16, 0.29, 0.53, 'trim', grey)
        box(0, 12.98, 0.09, 16, 0.29, 0.53, 'trim', grey)
      })
    backdrop(true)
    solid(0, -32, 4.8, 7, 41, 'rock', stoneK)
    backdrop(false)
  })
  flush()
}
function gerstein() {
  batch('gerstein')
  local(97, 0, -pi / 2, () => {
    solid(-26, -18, 54, 10.82, 36, 'brick', 0xcca888)
    local(-53, -18, -pi / 2, () => {
      for (let i = -5; i <= 5; i++) windowBay(i * 3.08, 2.28, 0.025, 2.49, 6.79, false, 3, grey, 0.14, 3)
      for (let y of [1.78, 10.44]) box(0, y, 0.07, 36, 0.32, 0.48, 'trim', grey)
    })
    box(-26, 10.69, 0, 54.33, 0.53, 0.67, 'trim', grey)
    for (let i = 0; i < 20; i++) {
      let x = -51.79 + 2.71 * i
      if (Math.abs(x + 17) < 4) continue
      box(x, 6.1, 0.035, 2.36, 6.87, 0.16, 'glass', 0x45595a)
      for (let j = -1; j <= 1; j++) box(x + j * 0.78, 6.1, 0.18, 0.063, 6.85, 0.145, 'solid', 0xa4a59e)
      box(x, 6.28, 0.21, 2.37, 0.127, 0.14, 'solid', grey)
      windowBay(x, 0.45, 0.03, 1.94, 1.06, false, 1, grey, 0.09, 1)
      box(x + 1.31, 5.06, 0.2, 0.34, 10.15, 0.56, 'brick', 0xbda180)
    }
    box(-17, 5.58, 0.14, 7.41, 11.16, 1.08, 'trim', 0xc49e7d)
    windowBay(-17, 1.02, 0.71, 5.25, 8.71, false, 3, grey, 0.18, 4)
    block(-17, 0.65, 6, 1)
    // Gerstein's front entrance faces west. The older stone tower is farther south.
    const green = 0x364140
    box(-17, 2.14, 1.03, 5.34, 3.6, 0.22, 'glass', 0x384952)
    for (const j of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        let u = -17 + j * (0.556 + 1.12 * i)
        box(u, 1.695, 1.17, 1.086, 2.52, 0.071, 'glass', 0x48545b)
        for (let m of [-1, 1]) box(u + 0.522 * m, 1.69, 1.25, 0.076, 2.54, 0.154, 'solid', green)
        for (let y of [0.557, 1.48, 2.94]) box(u, y, 1.25, 1.08, y < 1 ? 0.24 : 0.103, 0.154, 'solid', green)
        cyl(u - j * 0.35, 1.56, 1.377, 0.029, 0.66, 'solid', 0xc1b7a0)
        for (let dy of [-0.27, 0.27])
          line([u - j * 0.35, 1.56 + dy, 1.26], [u - j * 0.35, 1.56 + dy, 1.384], 0.023, 'solid', grey)
      }
      let u = -17 + j * 2.704
      box(u, 2.28, 1, 0.47, 4.56, 1.36, 'trim', pale)
      block(u, 1, 0.47, 1.36)
      box(u, 2.83, 1.72, 0.22, 0.77, 0.18, 'solid', metal)
      box(u, 2.83, 1.82, 0.14, 0.62, 0.04, 'bulb', white)
      let a = -17 + j * 3.17
      block(a, 1.35, 0.1, 2.48)
    }
    box(-17, 3.8, 1.75, 6.2, 0.27, 2.72, 'solid', green)
    for (let i = -2; i <= 2; i++) box(-17 + i * 1.12, 3.649, 1.81, 0.84, 0.057, 0.115, 'bulb', white)
    inscription('gerstein-front', -17, 3.81, 3.12, 5.9, 0.304, (c, w, h) => {
      c.fillStyle = '#21303a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#fff6dd'
      c.textAlign = 'center'
      c.font = 'bold 19px Arial'
      c.fillText('GERSTEIN  SCIENCE  INFORMATION  CENTRE', w / 2, h * 0.76)
    })
    const libraryRail = steps(-17, 0.02, 6.34, 3, 0.39, 0.14, 1.84)
    for (const side of [-1, 1])
      libraryRail(-17 + side * 3.065, { height: 0.96, radius: 0.026, lower: 0.51, spacing: 0.43 })
    for (let x of [-21.53, -12.47]) {
      box(x, 6.33, 0.62, 1.28, 4, 0.1, 'solid', 0x216289)
      inscription('gerstein-sign' + x, x, 6.33, 0.682, 1.24, 3.96, (c, w, h) => {
        c.fillStyle = '#133960'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#fff'
        c.textAlign = 'center'
        c.font = 'bold 330px Times'
        c.fillText('T', w / 2, 575)
        c.font = 'bold 92px Times'
        c.fillText('Gerstein', w / 2, 820)
        c.fillText('Library', w / 2, 951)
      })
    }
    solid(8.5, -15, 16, 7.84, 19, 'brick', brown)
    for (let i = 0; i < 8; i++) windowBay(1 + i * 2, 1.51, -5.47, 1.54, 4.82, false, 1)
    solid(22.44, -11.94, 16.27, 11.62, 23.9, 'rock', 0xc7bbb2)
    roof(22.44, -11.94, 16.6, 24, 11.65, 4.12)
    gable(25, 0.23, 11.17, 17.51, 11.55, 4.51)
    for (let j of [-1, 0, 1]) {
      windowBay(25 + j * 2.85, 7.26, 0.35, j ? 1.23 : 1.87, j ? 3.14 : 5.84, true)
      if (j) windowBay(25 + 2.61 * j, 2.14, 0.35, 1.72, 3.46, true)
    }
    solid(14.27, -1.65, 6.59, 16.4, 7.2, 'rock', 0xcabdb1)
    for (let y of [1.45, 8.18, 11.31, 15.83]) box(14.27, y, -1.65, 6.93, 0.29, 7.66, 'trim', grey)
    cyl(14.27, 18.37, -1.65, 5.09, 4.19, 'slate', 0xa8a29f, 0.16, 4, pi * 0.25)
    for (let i = 0; i < 4; i++)
      local(14.27, -1.65, (pi * i) / 2, () => {
        for (let j of [-1, 0, 1]) windowBay(j * 1.62, 12, 3.6, 1.12, 2.83, true, 1, sand, 0.18, 1)
      })
    gable(14.27, 2.45, 6.57, 2, 7.3, 3.22)
    steps(14.27, 2, 5.64, 7, 0.37, 0.15, 1.55, true)
    door(14.27, 1.05, 2.53, 2.62, 3.29, 0x34251c)
    block(14.27, 2.75, 3.67, 0.36)
    for (let i = 0; i < 4; i++)
      arch(14.27, 4.32, 2.42 + i * 0.083, 1.35 + i * 0.241, 0.247, 0.176, i % 2 ? pale : sand)
    for (let x of [-1, 1])
      for (let i = 0; i < 3; i++) shaft(14.27 + x * (1.59 + 0.268 * i), 2.64, 1.03, 3.37, 0.118)
    solid(43, -18.63, 32, 10.51, 16.47, 'rock', stone)
    roof(43, -18.63, 32, 16.49, 10.62, 5.35)
    for (let i = 0; i < 8; i++) for (let j of [1, 6]) windowBay(29 + i * 3.77, j, -10.35, 2.11, 3.51, true, 2)
    solid(53.56, -12.67, 11.23, 11.54, 14, 'rock', stone)
    gable(53.56, -5.63, 11.23, 14, 11.54, 4.15)
    for (let i of [-1, 0, 1])
      for (let j of [2.01, 7.17]) windowBay(53.56 + i * 2.92, j, -5.62, 1.71, 3.56, true, 1)
  })
  flush()
}
function hallDoor(x, z, b = 0.32) {
  const c = 0xd09255
  box(x, b - 0.01, z + 0.21, 2.27, 0.065, 0.53, 'trim', grey)
  box(x, b + 3.047, z + 0.063, 2.22, 0.78, 0.113, 'wood', 0x925127)
  for (let j of [-1, 1]) {
    let u = x + 0.48 * j
    box(u, b + 0.13, z + 0.235, 0.9, 0.21, 0.034, 'solid', 0xaf8642)
    for (let l of [-1, 1]) {
      box(u + 0.265 * l, b + 2.03, z + 0.236, 0.036, 0.57, 0.042, 'solid', 0xb88a52)
      box(u, b + 2.03 + 0.268 * l, z + 0.236, 0.55, 0.036, 0.042, 'solid', 0xb88a52)
      cyl(x + j * 0.128, b + 1.09 + l * 0.16, z + 0.35, 0.039, 0.043, 'solid', 0xc09865)
      line(
        [x + j * 0.128, b + 1.09 + l * 0.16, z + 0.246],
        [x + j * 0.128, b + 1.09 + l * 0.16, z + 0.35],
        0.021,
        'solid',
        0xbe9b56,
      )
    }
    cyl(x + j * 0.128, b + 1.09, z + 0.352, 0.022, 0.33, 'solid', 0xddb469)
    for (let h of [1.78, 2.42]) box(u, b + h, z + 0.201, 0.86, 0.075, 0.08, 'wood', 0xc68951)
  }
  box(x, b + 2.96, z + 0.142, 2.086, 0.608, 0.091, 'wood', 0x9a5d2d)
  for (let i = -4; i <= 4; i++) box(x + i * 0.227, b + 2.96, z + 0.195, 0.024, 0.506, 0.034, 'wood', 0xc88347)
  for (let h of [2.699, 3.235]) box(x, b + h, z + 0.19, 2.159, 0.091, 0.13, 'wood', 0xb26f36)
  for (let h of [0.39, 1.32, 2.238])
    for (let k of [-1, 1]) {
      box(x + k * 0.956, b + h, z + 0.192, 0.032, 0.193, 0.049, 'solid', 0x725538)
      for (let v of [-0.063, 0.063]) cyl(x + k * 0.956, b + h + v, z + 0.22, 0.014, 0.041, 'solid', 0xd0a868)
    }

  box(x, b + 1.31, z, 2.17, 2.62, 0.17, 'solid', 0x302319)
  for (let j of [-1, 1]) {
    let u = x + 0.48 * j
    box(u, b + 1.26, z + 0.11, 0.94, 2.51, 0.13, 'wood', c)
    for (let k of [-1, 0, 1]) box(u + k * 0.243, b + 0.95, z + 0.203, 0.203, 1.56, 0.044, 'wood', 0xb6743f)
    box(u, b + 2.03, z + 0.19, 0.48, 0.46, 0.055, 'glass', 0x141c21)
    for (let k of [-1, 1]) box(u + k * 0.376, b + 1.285, z + 0.238, 0.041, 2.439, 0.041, 'wood', 0xdc9351)
    for (let k of [-1, 0, 1])
      for (let q of [-1, 1])
        box(u + k * 0.243 + 0.096 * q, b + 0.949, z + 0.227, 0.014, 1.51, 0.016, 'wood', 0xde9f64)
    for (let k of [-1, 1]) box(u, b + 2.03 + k * 0.316, z + 0.238, 0.773, 0.063, 0.064, 'wood', 0xd38a43)
    box(x + 0.099 * j, b + 1.15, z + 0.238, 0.068, 0.41, 0.107, 'solid', 0x463223)
    box(x + j * 1.13, b + 1.64, z, 0.21, 3.35, 0.43, 'trim', grey)
    box(x + j * 1.13, b + 3.16, z + 0.082, 0.32, 0.24, 0.55, 'trim', pale)
  }
  box(x, b + 3.36, z, 2.78, 0.21, 0.65, 'trim', limestone)
  block(x, z + 0.11, 2.55, 0.38)
}
function conHall() {
  batch('carving')
  collegeCrown()
  local(0, -90.06, 0, towerCarving)
  flush()
  batch('convocation')
  local(-53.38, 97.9, 0, () => {
    const stone = 0xe8d6b2
    rotunda()
    cyl(0, 8.48, 0, 21.57, 16.98, 'brick', stone, 21.57, 72)
    for (let [y, r, h, c] of [
      [0.15, 24.81, 0.3, limestone],
      [3.41, 21.8, 0.24, sand],

      [11.73, 25.53, 0.26, grey],
      [12.27, 25.81, 0.51, sand],
      [12.99, 25.6, 0.9, limestone],
      [13.54, 26.25, 0.35, white],
      [16.71, 22.25, 0.64, pale],
      [17.15, 22.47, 0.33, grey],
      [18.23, 20.4, 1.91, 0x799689],
    ]) {
      cyl(0, y, 0, r, h, 'trim', c, r, 80)
    }
    for (let i = 0; i < 48; i++)
      local(0, 0, ((i + 0.5) * tau) / 48, () => {
        block(0, 19.96, 2.93, 3.33)
      })
    for (let i = 0; i < 4; i++)
      local(0, 0, (pi / 2) * i, () => {
        apse()
        solid(0, 22.81, 9.74, 16.72, 4.55, 'brick', stone)
        cyl(0, 6.34, 24.38, 4.83, 12.68, 'brick', stone, 4.83, 24)
        cyl(0, 12.73, 24.38, 5.04, 0.84, 'trim', pale, 5.04, 24)
        cyl(0, 13.34, 24.38, 5.26, 0.32, 'trim', white, 5.26, 24)
        for (let j = -3; j <= 3; j++) local(0, 24.38, j * 0.38, () => block(0, 4.4, 1.84, 0.81))
        for (let j of [-1, 1]) shaft(j * 3.48, 27.96, 1.2, 10.97, 0.56, sand)
        for (let y of [0.7, 3.2, 8.2, 11.93]) cyl(0, y, 24.38, 4.98, 0.24, 'trim', pale, 4.98, 24)
        for (let y of [4.29, 9.06]) windowBay(0, y, 29.17, 2.52, y < 6 ? 3.52 : 1.84, false, 3, pale, 0.17, 4)
        for (let s of [-1, 1]) box(4.45 * s, 7.9, 24.75, 1.07, 15.8, 1.83, 'brick', stone)
        box(0, 16.74, 22.68, 10.21, 0.71, 5.84, 'trim', white)
        local(0, 0, pi / 4, () => {
          for (let j = -2; j <= 2; j++) {
            local(0, 0, j * 0.158, () => {
              if (Math.abs(j) < 2) {
                hallDoor(0, 21.682)
                doorHood(0, 3.87, 21.55)
              }
              windowBay(0, 6.43, 21.587, 0.911, 1.93, false, 1, pale, 0.109, 2)
              sash(0, 6.43, 21.767, 0.911, 1.93, 4, 2)
            })
          }
          for (let s of [-1, 1])
            local(0, 0, 0.503 * s, () => {
              hallDoor(0, 21.682)
              windowBay(0, 6.42, 21.65, 2.43, 2.17, false, 3, pale, 0.15, 2)
              sash(0, 6.42, 21.839, 2.43, 2.17, 4, 6)
            })
          for (let j = -2.5; j <= 2.5; j++)
            local(0, 0, j * 0.188, () => {
              let z = 24.32
              ionicColumn(z)
              block(0, z, 1.79, 1.66)
              // A square base projects beyond the curved deck at the outer
              // bays. Carry the plinth down to the paving, including corners.
              box(0, 0.139, z, 1.884, 0.313, 1.876, 'trim', 0x878482)
              box(0, 0.302, z, 1.904, 0.04, 1.895, 'trim', 0xa5a09a)
              box(0, 0.63, z, 1.87, 0.69, 1.86, 'trim', grey)
              shadow(0, z, 3.66, 3.56, 0.041)
            })
          for (let i = -28; i <= 28; i++)
            local(0, 0, i * 0.019, () => box(0, 11.91, 25.66, 0.238, 0.216, 0.29, 'trim', pale))
          for (let j = -2; j <= 2; j++)
            local(0, 0, j * 0.191, () => {
              cyl(0, 11.545, 22.98, 0.188, 0.085, 'solid', metal, 0.211, 14)
              cyl(0, 11.488, 22.98, 0.139, 0.041, 'bulb', white, 0.151, 14)
            })
          loggiaDetails(i === 1)
          // Fill the two spandrels between the circular portico and
          // the wide straight landing. The walkable deck is unchanged.
          box(0, 0.145, 23.056, 20.098, 0.302, 3.276, 'steps', 0xc8c2bb)
          steps(0, 24.69, 20.11, 2, 0.374, 0.15, 0.62)
          block(0, 23, 20, 4, 0.3)
        })
      })
    for (let i = 0; i < 48; i++) local(0, 0, (i * tau) / 48, () => block(0, 23.04, 3.29, 3.57, 0.3))
    for (let [b, r, t, h] of [
      [19, 20.69, 19.12, 1.35],
      [20.35, 19.12, 15.18, 1.89],
      [22.24, 15.18, 10.53, 1.4],
      [23.64, 10.53, 5.13, 0.84],
      [24.48, 5.44, 4.92, 0.53],
      [25.01, 4.92, 0.72, 1.18],
    ])
      cyl(0, b + h / 2, 0, r, h, b > 24.6 ? 'glass' : 'copper', b > 24.6 ? 0x51606a : 0x95c5b1, t, 136)
    for (let i = 0; i < 68; i++)
      local(0, 0, (i * tau) / 68, () => {
        let p = [
          [19, 20.69],
          [20.35, 19.12],
          [22.24, 15.18],
          [23.64, 10.53],
          [24.48, 5.13],
        ]
        for (let j = 1; j < p.length; j++)
          line([0, ...p[j - 1]], [0, ...p[j]], 0.066, 'solid', 0x507970, 0.058, 5)
      })
    shadow(0, 0, 67, 68)
  })
  local(-99.4, 87.7, pi / 2, () => {
    solid(0, 0, 74.2, 14.52, 16.92, 'brick', 0xc8aa89)
    for (let y of [1.5, 5.41, 13.49, 14.47]) box(0, y, 0, 74.59, 0.36, 17.53, 'trim', limestone)
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 3; j++) windowBay(-33 + 4.23 * i, 1.94 + j * 4.02, 8.47, 1.86, 2.74, false, 2, pale)
    solid(-4, 17.3, 21, 14.25, 19.28, 'brick', 0xe5c9a7)
    for (let i = 0; i < 4; i++) {
      windowBay(23 + i * 3.81, 6.31, 8.49, 2.28, 5.67, true, 3, pale, 0.18, 5)
      windowBay(23 + i * 3.81, 1.7, 8.49, 1.71, 2.9, false, 2, pale, 0.15, 3)
    }
  })
  local(-97, 50.29, pi, () => {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) windowBay(-2 + 3.52 * i, 1.94 + j * 4, 0.02, 1.83, 2.72, false, 2, pale)
    for (let y of [1.51, 5.41, 13.49, 14.47]) box(2, y, 0.2, 17.2, 0.26, 0.58, 'trim', limestone)
  })
  local(-71, 73.09, pi, () => {
    solid(0, -8, 26, 14.31, 16, 'brick', 0xead6a8)
    for (let y of [1, 12.02, 12.92, 13.94]) box(0, y, 0, 26, 0.36, 0.68, 'trim', grey)
    for (let y of [12.33, 13.12, 13.62, 14.24]) box(0, y, 0.25, 26, 0.12, 0.7, 'trim', limestone)
    box(0, 14.38, 0.2, 26, 0.082, 0.81, 'solid', metal)
    for (let i = -3; i <= 3; i++) {
      const x = i * 3.19
      windowBay(x, 8.36, 0, 1.51, 2.24, false, 2, pale, 0.17, 3)
      sash(x, 8.36, 0.183, 1.51, 2.24, 4, 3)
      if (i === 0) {
        door(0, 0.09, 0.17, 1.92, 3.51, 0x263429)
        windowBay(0, 4.2, 0.05, 1.35, 1.77, false, 2, pale, 0.16, 2)
        for (let s of [-1, 1]) box(1.24 * s, 2, 0.19, 0.278, 4, 0.44, 'trim', pale)
        box(0, 3.993, 0.324, 3.67, 0.24, 0.91, 'trim', white)
      } else {
        windowBay(x, 2.03, 0, 1.62, 3.76, false, 2, pale, 0.17, 4)
        sash(x, 2.03, 0.176, 1.62, 3.76, 6, 3)
        box(x, 6.05, 0.27, 2.32, 0.165, 0.531, 'trim', sand)
        box(x, 6.19, 0.33, 2.43, 0.126, 0.69, 'trim', limestone)
      }
    }
  })
  local(-85.18, 66.9, 2.375, () => {
    solid(0, -4.52, 11.8, 13.78, 9.18, 'brick', 0xe4c79e)
    gable(0, 0.58, 12.1, 9, 13.78, 2.31, 'trim', pale)
    for (let y of [12.63, 13.78]) box(0, y, 0.38, 12, 0.42, 1.35, 'trim', limestone)
    simcoeDetails()
    const centreRail = steps(0, 0.1, 6.17, 7, 0.35, 0.14, 1.36)
    centreRail(0, { height: 0.922, radius: 0.029, deck: 0.64, overhang: 0.221 })
    panel(archPath(0, 4.36, 1.28), 0.23, 0.12, 'glass', 0x2a3736)
    for (let j = 1; j < 8; j++)
      line(
        [0, 4.36, 0.369],
        [1.28 * Math.cos((j * pi) / 8), 4.36 + 1.28 * Math.sin((j * pi) / 8), 0.369],
        0.031,
        'solid',
        white,
      )
    for (let j of [-1, 1]) {
      shaft(1.81 * j, 0.59, 1, 4.97, 0.24)
      for (let x of [3.68, 5.16]) {
        box(x * j, 6.31, 0.25, 1.16, 12.51, 0.79, 'trim', sand)
        box(x * j, 11.81, 0.46, 1.44, 0.59, 1.08, 'trim', pale)
      }
    }
    block(0, 0.56, 4, 0.06)
    box(0, 5.99, 0.5, 4.56, 0.32, 1.46, 'trim', pale)
    arch(0, 6.05, 0.18, 2.16, 0.27, 0.94, sand, 0.87)
    for (let j of [-1, 0, 1])
      windowBay(j * 2.02, 7.26, 0.19, j ? 1.15 : 2.1, j ? 3.99 : 4.96, !j, 2, pale, 0.166, 5)
    for (let i = -18; i <= 18; i++) box(0.31 * i, 13.43, 0.83, 0.166, 0.28, 0.3, 'trim', pale)
    cyl(0, 17.97, -0.78, 0.044, 4.68, 'solid', grey)
  })
  flush()
}
function medical() {
  batch('med')
  local(51.92, 94, pi, () => {
    let c = 0xcfc9bf
    block(0, 0.59, 56, 0.42)
    solid(0, -32, 57.1, 17.19, 64, 'trim', c)
    solid(0, -31.57, 32, 25.1, 40, 'trim', 0xc7c2b8)
    solid(0, -36.1, 20.3, 30.42, 23, 'trim', grey)
    for (let y of [6, 10.22, 14.42, 18.41, 22.58]) {
      let upper = y > 16,
        w = upper ? 32 : 57,
        z = upper ? -11.48 : 0.03
      box(0, y, z, w, 2.07, 0.1, 'glass', 0x394953)
      box(0, y + 0.96, z + 0.167, w, 0.081, 0.192, 'solid', metal)
      box(0, y + 0.315, z + 0.128, w, 0.065, 0.179, 'solid', 0xb8b9b4)
      box(0, y - 1.275, z + 1.014, w + 0.76, 0.086, 0.104, 'solid', 0x797c7d)
      for (let l = 0; l < Math.floor(w / 1.58); l++) {
        let u = -w / 2 + 0.79 + 1.58 * l
        box(u, y - 1.66, z + 0.767, 0.018, 0.886, 0.041, 'solid', 0x6b6d6a)
        let shade = (l * 13 + Math.round(y * 10)) % 9
        if (shade < 4)
          box(
            u,
            y + 0.984 - (0.21 + shade * 0.1),
            z + 0.074,
            1.497,
            0.42 + shade * 0.2,
            0.015,
            'trim',
            shade === 1 ? 0x888783 : 0xcac5af,
          )
      }
      for (let j = -w / 2; j <= w / 2; j += 1.58) box(j, y, z + 0.067, 0.082, 2.11, 0.16, 'solid', grey)
      for (let j = 0; j < 7; j++) box((j / 6 - 0.5) * w, y, z + 0.2, 0.41, 3.34, 0.63, 'trim', c)
      box(0, y - 1.65, z + 0.32, w + 0.84, 1.27, 0.89, 'trim', c)
      box(0, y - 1, z + 0.43, w + 0.99, 0.22, 1.18, 'trim', grey)
    }
    box(0, 3.39, 0.071, 56, 3.05, 0.26, 'glass', 0x384246)
    for (let i = -6; i < 6; i++) box(4.46 * i + 2.23, 2.55, 0.45, 0.79, 5.06, 1.27, 'trim', grey)
    box(0, 4.89, 1.71, 26, 0.58, 3.58, 'trim', c)
    for (let i = -2; i <= 2; i++) {
      let u = 4.46 * i
      box(u, 4.594, 2.52, 2.25, 0.036, 0.41, 'bulb', 0xffefdd)
      box(u, 1.527, 1.64, 3.57, 0.036, 1.83, 'solid', 0x253139)
      for (let j = -6; j <= 6; j++) box(u + j * 0.27, 1.551, 1.64, 0.017, 0.008, 1.78, 'solid', grey)
    }
    inscription('medical-name', 0, 4.9, 3.514, 8.9, 0.5, (c, w, h) => {
      c.fillStyle = '#aaa69e'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#222b32'
      c.textAlign = 'center'
      c.font = 'bold 20px Arial'
      c.fillText('M E D I C A L   S C I E N C E S   B U I L D I N G', w / 2, h * 0.775)
    })
    for (let j = 0; j <= 9; j++) {
      let y = 1.5 - j * 0.15
      for (let i = -6; i <= 6; i++)
        box(i * 2.23, y + 0.002, 3.68 + j * 0.42, 0.016, 0.005, 0.395, 'solid', 0x494d53)
      for (let l = 0; l < 3; l++)
        box(0, y + 0.002, 3.75 + j * 0.42 - l * 0.042, 28.22, 0.005, 0.016, 'solid', 0x7a756b)
    }
    const divider = steps(0, 0.24, 28.29, 10, 0.42, 0.15, 3.68, true)
    for (let i = -2; i <= 2; i++) {
      windowBay(i * 4.46, 1.51, 0.46, 3.63, 2.98, false, 4, 0xbabfbe, 0.15, 2)
      box(i * 4.46, 2.55, 0.69, 2.44, 0.083, 0.09, 'solid', grey)
      for (let j of [-1, 1]) box(i * 4.46 + j * 0.19, 2.75, 0.702, 0.052, 0.69, 0.095, 'solid', white)
      let x = (i + 0.5) * 4.46
      block(x, 5.66, 0.087, 3.96)
      divider(x, {
        height: 1.01,
        radius: 0.041,
        finish: grey,
        apron: 0x988a76,
        lower: 0.62,
        spacing: 2,
        deck: 0.366,
        overhang: 0.286,
      })
    }
    for (let i = -2; i <= 2; i++) {
      let x = i * 5.39
      box(x, 25.716, -12.93, 4.172, 1.23, 2.161, 'solid', 0x8d979f)
      for (let j = 0; j < 5; j++) box(x, 25.262 + j * 0.194, -11.824, 4.01, 0.072, 0.16, 'solid', metal)
    }
    solid(28, -34.49, 9, 15.67, 58, 'trim', c)
    for (let y of [4, 8, 12]) box(32.6, y, -34, 0.1, 1.53, 57.52, 'glass', 0x475762)
    // In the extended campus the raised entrance spans a public walk.
    // Retire the lawn-only block and its collision rectangle together.
    backdrop(true)
    solid(-47, -16.67, 38, 11.4, 25.11, 'trim', c)
    for (let i = 0; i < 24; i++) windowBay(-64 + i * 1.51, 3, -4.06, 1, 6.47, false, 1, grey, 0.15, 2)
    backdrop(false)
  })
  // Keep the original sealed pavilion in the timed course. The optional
  // walk has a separate glazed shell and working stair in city/landmark.
  backdrop(true)
  local(51.63, 67.82, 0, () => {
    let p = [
      [3.33, -8.61],
      [7.65, -7.12],
      [7.68, -4.21],
      [2.94, 6.83],
      [-7.18, 6.88],
      [-9.11, 2.81],
    ]

    for (let i = 0; i < p.length; i++) {
      let [x, z] = p[i],
        [u, v] = p[(i + 1) % p.length],
        d = Math.hypot(u - x, v - z),
        n = Math.ceil(d / 1.48)
      for (let j = 0; j < n; j++) {
        let xx = x + ((u - x) * j) / n,
          zz = z + ((v - z) * j) / n
        cyl(xx, 2.03, zz, 0.048, 4.06, 'solid', grey)
        box(
          xx + ((u - x) / n) * 0.5,
          2,
          zz + ((v - z) / n) * 0.5,
          d / n,
          4,
          0.035,
          'pane',
          0x6d9fa7,
          0,
          Math.atan2(z - v, u - x),
        )
      }
    }
    solid(2, 1.12, 6.56, 4, 6.55, 'trim', grey)
    for (let i = 0; i < p.length; i++) {
      let [x, z] = p[i],
        [u, v] = p[(i + 1) % p.length]
      local((x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x), () =>
        block(0, 0, Math.hypot(x - u, z - v), 0.07),
      )
    }
    for (let i = 0; i < 9; i++)
      local(-1.2, 0.06, (i * tau) / 9, () => {
        cyl(0, 2.05, 10.24, 0.076, 4.12, 'solid', grey)
        block(0, 10.24, 0.14, 0.14)
      })
    cyl(-1.2, 4.25, 0.06, 11.84, 0.5, 'trim', white, 11.84, 64)
    cyl(-1.2, 3.98, 0.06, 11.76, 0.065, 'solid', 0x999581, 11.76, 64)
  })
  backdrop(false)
  flush()
}
function context() {
  batch('district')
  district()
  // CN Tower, 43.64257 N, 79.38706 W. Toronto ground falls toward the lake.
  local(14, 2230, 0, () => {
    // Tapered central core, three buttresses, observation decks and segmented mast.
    cyl(0, 143, 0, 13, 365, 'cn', 0x99a3a4, 5.6, 24)
    for (let i = 0; i < 3; i++)
      local(0, 0, (i * tau) / 3, () => {
        line([0, -35, 15], [0, 282, 4.6], 8.3, 'cn', 0xb7b7ae, 2.3, 5)
        line([0, 4, 15.5], [0, 299, 6], 2.7, 'cn', 0x424f57, 1.23, 5)
      })
    for (let [y, h, r, tint] of [
      [315, 2, 24, 0x888d8e],
      [324, 1.7, 28, 0xdfdac8],
      [330, 1.4, 28, 0xced0cd],
      [338, 5, 21, 0x5a6068],
      [346, 3.5, 16, 0xb3bbbc],
      [413, 2.3, 7.5, 0x252d36],
    ])
      cyl(0, y, 0, r, h, 'cn', tint, r, 36)
    for (let i = 0; i < 7; i++) cyl(0, 430 + i * 13, 0, 3.2 - i * 0.32, 6.5, 'cn', 0xca513b, 3 - i * 0.32, 12)

    for (let [y, r, t, h, c] of [
      [314, 10, 23, 14, grey],
      [326, 23, 28, 12, 0x323d45],
      [335, 27, 16, 6, grey],
      [387, 6.7, 4.1, 105, grey],
      [413, 9, 7, 9, 0x636974],
      [482, 2.7, 0.75, 103, 0xac9993],
    ])
      cyl(0, y, 0, r, h, 'cn', c, t, 32)
  })
  flush()
  batch('near-district')
  perimeter()
  flush()
  batch('edge')
  backdrop(true)
  solid(-124, -98, 53, 10.67, 17, 'brick', 0xc69d82)
  roof(-124, -98, 53, 17, 10.67, 4.6)
  for (let i = 0; i < 13; i++)
    for (let j of [1.4, 4.73, 8]) windowBay(-148 + 4 * i, j, -89.48, 1.66, 2, false, 2)
  solid(-112, -70.1, 28, 9.76, 21, 'rock', 0xe1dfd7)
  roof(-112, -70, 28, 21, 9.72, 5)
  local(-98, -70, pi / 2, () => {
    for (let i = -2; i < 3; i++) for (let y of [1.76, 5.99]) windowBay(3.49 * i, y, 0, 1.62, 2.7, false, 2)
  })
  solid(-134, 73, 37, 39.46, 44, 'trim', 0xbbbdbe)
  for (let i = 0; i < 8; i++) box(-134, 5.3 + i * 4.39, 73, 37.39, 3.26, 44.32, 'glass', 0x4a5863)
  for (let i = 0; i < 13; i++) box(-115, 19.9, 52 + i * 3.41, 0.9, 40.7, 0.59, 'trim', grey)
  solid(-49, 164, 55, 19, 49, 'brick', 0xa4896e)
  local(-49, 139.49, pi, () => {
    for (let i = -6; i <= 6; i++) for (let y of [2, 7, 12]) windowBay(i * 4, y, 0.05, 1.85, 3.5, false, 2)
  })
  for (let i = 0; i < 4; i++)
    local(-110 - i * 9, -93, 0.17, () => {
      for (let j = 0; j < 2; j++) windowBay(0, 2 + 4 * j, 3.72, 1.85, 3, true, 2)
    })
  solid(113, 83, 25, 14, 21, 'trim', grey)
  for (let i = 0; i < 4; i++) box(113, 2.5 + 3.12 * i, 83, 25.35, 1.74, 21.36, 'glass', 0x455867)
  // Soldiers' Tower and Hart House
  solid(53, -191, 11.1, 39.8, 11.2, 'rock', stone)
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      box(53 + s * 5, 22, -191 + t * 5, 1.73, 44, 1.73, 'trim', grey)
      spire(53 + s * 5, -191 + t * 5, 44, 1.44, 4.7, grey, 4)
    }
  for (let i = -1; i < 2; i++) lancet(53 + 2.48 * i, 28, -185.36, 1.91, 10, 2)
  cyl(53, 22.43, -185.25, 2.62, 0.42, 'trim', pale, 2.62, 32)
  solid(101, -185, 86, 15, 30, 'rock', stone)
  roof(101, -185, 86, 30, 15, 6)
  for (let j = 0; j < 12; j++) lancet(64 + 6.51 * j, 4, -169.99, 4, 9, 3)
  solid(87, -138, 20, 5.99, 18, 'trim', limestone)
  cyl(82, 7, -133, 3.8, 4.87, 'brick', brown)
  for (let i = 0; i < 6; i++)
    cyl(
      82,
      9.48 + 0.5 * i,
      -133,
      4 * Math.sqrt(1 - (i / 6) ** 2),
      0.55,
      'solid',
      0xb9baca,
      4 * Math.sqrt(1 - ((i + 1) / 6) ** 2),
    )
  backdrop(false)
  flush()
}
export const buildingStages = [knox,gerstein,conHall,medical,context]
export function surroundings() {
  for(const build of buildingStages)build()
}
