import {
  T,
  bay,
  pi,
  tau,
  inscription,
  rand,
  pick,
  box,
  panel,
  cyl,
  line,
  block,
  shadow,
  solid,
  local,
  flush,
  finishTower,
  batch,
  backdrop,
} from './kit.js'
export const pale = 0xf2dfba,
  sand = 0xe1c99d,
  grey = 0xb6b6b1,
  dark = 0x403b35,
  metal = 0x343434,
  white = 0xfff8ec
export const stone = 0xd8d8db
const tinted = () => pick([0x213344, 0x2b3536, 0x394848, 0x394044, 0x4a5557, 0x33404a])
export function archPath(x, y, r, rise = r, n = 18) {
  return Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos((i * pi) / n),
    y + rise * Math.sin((i * pi) / n),
  ])
}
export function arch(x, y, z, r, t, d, c = pale, rise = r, k = 'trim', n = 18) {
  panel([...archPath(x, y, r + t, rise + t, n), ...archPath(x, y, r, rise, n).reverse()], z, d, k, c)
}
export function windowBay(x, b, z, w, h, arched = true, bars = 1, trim = pale, frame = 0.125, rows = 2) {
  const r = w / 2,
    head = b + h - (arched ? r : 0),
    mid = (head + b) / 2
  bay(x, b, w, h, () => {
    box(x, mid, z + 0.028, w, head - b, 0.085, 'glass', tinted())
    if (arched) {
      panel(archPath(x, head, r, r, 12), z + 0.073, 0, 'glass', tinted())
      arch(x, head, z + 0.009, r, frame, 0.19, trim, r, 'trim', 12)
      arch(x, head, z + 0.074, r - 0.056, 0.059, 0.052, dark, r - 0.056, 'solid', 12)
      box(x, head, z + 0.11, w, 0.06, 0.08, 'solid', dark)
    } else box(x, head + 0.05, z + 0.11, w + frame * 2, frame, 0.23, 'trim', trim)
  })
  for (let side of [-1, 1]) {
    box(x + side * (r + frame / 2), mid, z + 0.074, frame, head - b, 0.19, 'trim', trim)
    box(x + side * (r - 0.032), mid, z + 0.1, 0.075, head - b, 0.08, 'solid', dark)
  }
  for (let i = 1; i < bars; i++)
    box(x - r + (i * w) / bars, mid, z + 0.13, bars > 1 ? 0.09 : 0.045, head - b, 0.09, 'trim', trim)
  for (let i = 1; i < rows; i++)
    box(x, b + ((head - b) * i) / rows, z + 0.091, w, 0.037, 0.048, 'solid', 0x948674)
  box(x, b - 0.077, z + 0.12, w + 0.22 + frame * 2, 0.165, 0.34, 'trim', trim)
}
export function gable(x, z, width, d, eave, rise, wall = 'rock', col = stone, roofColor = 0xaaa8ae) {
  let a = Math.atan2(2 * rise, width)
  panel(
    [
      [x - width / 2, eave - 0.02],
      [x + width / 2, eave - 0.02],
      [x, eave + rise],
    ],
    z - d,
    d,
    wall,
    col,
  )
  for (let s of [-1, 1]) {
    box(
      x + (s * width) / 4,
      eave + rise / 2,
      z - d / 2,
      Math.hypot(width / 2, rise) + 0.45,
      0.25,
      d + 0.55,
      'slate',
      roofColor,
      0,
      0,
      -a * s,
    )
    box(
      x + (s * width) / 4,
      eave + rise / 2,
      z + 0.22,
      Math.hypot(width / 2, rise) + 0.36,
      0.29,
      0.29,
      'trim',
      grey,
      0,
      0,
      -a * s,
    )
  }
}
export function roof(x, z, w, d, y, rise, c = 0xbab5b6) {
  let a = Math.atan2(2 * rise, d)
  for (let s of [-1, 1])
    box(
      x,
      y + rise * 0.5,
      z + s * d * 0.25,
      w + 0.35,
      0.24,
      Math.hypot(d * 0.5, rise) + 0.38,
      'slate',
      c,
      s * a,
    )
  box(x, y + rise, z, w + 0.6, 0.28, 0.3, 'solid', 0x665b52)
  box(x, y - 0.12, z, w + 0.44, 0.3, d + 0.5, 'trim', grey)
  return { x, z, top: y + rise + 0.14, halfWidth: (w + 0.6) / 2 }
}
export function spire(x, z, b, r, h, c = 0x9a9690, n = 8) {
  cyl(x, b + 0.08, z, r * 1.05, 0.25, 'solid', 0x453e38, r * 1.05, n)
  cyl(x, b + h / 2 + 0.2, z, r * 1.05, h, 'slate', c, 0.04, n)
  cyl(x, b + h + 0.89, z, 0.049, 1.64, 'solid', metal, 0.018, 8)
  cyl(x, b + h + 0.43, z, 0.16, 0.3, 'solid', dark, 0.11, 8)
}
export function steps(x, z, w, n, tread = 0.38, rise = 0.15, landing = 0.8, rail = false) {
  const top = n * rise,
    L = landing + tread * (n - 1)
  for (let i = 0; i < n; i++) {
    let d = i ? tread : landing,
      zz = z + (i ? landing + (i - 0.5) * tread : d / 2),
      height = (n - i) * rise
    box(x, height / 2, zz, w, height, d + 0.006, 'steps', 0xdbd6ce)
    box(x, height - 0.029, zz + d / 2, w + 0.02, 0.062, 0.065, 'trim', white)
    block(x, zz, w, d, height)
  }
  // All posts are embedded in a particular tread. The hand grip joins the
  // same points, avoiding an independent slope or end height for each building.
  function handrail(
    u,
    {
      height = 0.945,
      radius = 0.032,
      finish = metal,
      apron = grey,
      lower = 0,
      spacing = 1.42,
      deck = landing - 0.34,
      overhang = 0,
    } = {},
  ) {
    const inset = Math.min(tread * 0.42, 0.15)
    const head = z + landing - inset,
      foot = z + L - inset
    const back = Math.max(z + 0.11, head - deck)
    const post = (at, y) => {
      // A black weather seal, bolted flange and a raised socket.
      cyl(u, y + 0.004, at, 0.083, 0.019, 'solid', metal, 0.083, 12)
      cyl(u, y + 0.023, at, 0.077, 0.021, 'solid', apron, 0.071, 12)
      cyl(u, y + 0.044, at, radius * 1.44, 0.031, 'solid', finish, radius * 1.27, 12)
      cyl(u, y + (height - 0.009) / 2, at, radius * 0.89, height + 0.025, 'solid', finish, radius * 0.89, 12)
    }
    if (deck > 0.49) {
      const count = Math.max(1, Math.ceil((head - back) / spacing))
      for (let j = 0; j < count; j++) post(back + (j * (head - back)) / count, top)
    }
    const parts = Math.max(1, Math.min(n - 1, Math.ceil((foot - head) / spacing)))
    for (let j = 0; j <= parts; j++) {
      const i = Math.round(((n - 1) * j) / parts)
      post(head + tread * i, (n - i) * rise)
    }
    const tube = (h, r, c) => {
      const A = [u, top + h, head],
        B = [u, rise + h, foot]
      line([u, top + h, back], A, r, 'solid', c, r, 12)
      line(A, B, r, 'solid', c, r, 12)
      if (overhang) line(B, [u, rise + h, foot + overhang], r, 'solid', c, r, 12)
    }
    tube(height, radius, finish)
    if (lower) tube(lower, radius * 0.68, metal)
  }
  if (rail) for (const side of [-1, 1]) handrail(x + side * (w * 0.5 - 0.105))
  shadow(x, z + L, w * 1.6, 2)
  return handrail
}
export function door(x, b, z, w = 2.45, h = 3.22, wood = 0x6c361b) {
  box(x, b + h / 2, z, w + 0.24, h + 0.26, 0.16, 'solid', 0x251b14)
  for (let s of [-1, 1]) {
    const u = x + s * w * 0.25
    box(u, b + h / 2, z + 0.096, w * 0.493, h, 0.1, 'wood', wood)
    box(u, b + h * 0.736, z + 0.153, w * 0.392, h * 0.405, 0.027, 'glass', 0x263345)
    for (let i of [0.23, 0.38, 0.52, 0.66, 0.81, 0.95])
      box(u, b + h * i, z + 0.18, w * 0.41, 0.042, 0.046, 'solid', i < 0.53 ? wood : 0x35291e)
    for (let i of [-1, 0, 1]) {
      box(u + w * 0.19 * i, b + h * 0.74, z + 0.186, 0.04, h * 0.44, 0.058, 'wood', 0x493328)
      box(u + w * 0.185 * i, b + h * 0.264, z + 0.176, 0.061, h * 0.5, 0.062, 'wood', 0x532d1b)
    }
    for (let i of [-1, 1])
      box(u + w * 0.092 * i, b + h * 0.222, z + 0.156, w * 0.141, h * 0.31, 0.036, 'wood', 0x4c2919)
    box(x + s * 0.12, b + 1.19, z + 0.215, 0.105, 0.46, 0.047, 'solid', 0x9b7644)
    cyl(x + s * 0.12, b + 1.19, z + 0.291, 0.026, 0.35, 'solid', 0xe1b45d)
    for (let y of [1.02, 1.36]) box(x + s * 0.12, b + y, z + 0.255, 0.045, 0.045, 0.11, 'solid', 0xb59864)
  }
}
export function shaft(x, z, b, h, r, c = sand) {
  cyl(x, b + h * 0.49, z, r, h * 0.93, 'trim', c, r * 0.93, 16)
  for (let [t, v, w] of [
    [0, 1.48, 0.16],
    [0.18, 1.23, 0.21],
    [h - 0.29, 1.16, 0.12],
    [h - 0.18, 1.47, 0.24],
  ]) {
    cyl(x, b + t + w / 2, z, r * v, w, 'trim', c, t > h / 2 ? r * (v + 0.17) : r * v, 16)
  }
}
function portico() {
  // Three risers. Recessed oak doors behind five successive archivolts.
  steps(0, 0, 5.94, 3, 0.34, 0.15, 1.97)
  door(0, 0.45, 0.091, 2.42, 3.12)
  panel(archPath(0, 3.57, 1.26, 0.38), 0.22, 0.05, 'solid', 0x422413)
  for (let i = 0; i < 5; i++) {
    let r = 1.35 + i * 0.317,
      z = 0.23 + i * 0.33,
      c = [0xb39972, 0xdabc8b, 0xe2c697, 0xf3d5a6, 0xffe9be][i]
    arch(0, 3.6, z - 0.25, r, 0.36, 0.51, c)
    arch(0, 3.6, z + 0.245, r + 0.035, 0.078, 0.064, white)
    arch(0, 3.6, z + 0.248, r + 0.263, 0.043, 0.069, 0xb2936f)
    for (let s of [-1, 1]) {
      let x = s * (r + 0.146)
      box(x, 2.04, z - 0.09, 0.34, 3.2, 0.44, 'trim', c)
      shaft(x, z + 0.2, 0.46, 3.14, 0.144, c)
      box(x, 3.62, z + 0.17, 0.41, 0.15, 0.5, 'trim', c)
      if (i % 2 == 1)
        for (let j = 0; j < 14; j++)
          box(x, 0.92 + 0.169 * j, z + 0.34, 0.126, 0.126, 0.03, 'trim', white, 0, 0, pi * 0.25)
    }
    for (let j = 0; j < 7 + i * 3; j++) {
      let a = ((j + 0.5) * pi) / (7 + i * 3)
      box(
        Math.cos(a) * (r + 0.19),
        3.6 + Math.sin(a) * (r + 0.19),
        z + 0.269,
        0.167,
        0.021,
        0.032,
        'trim',
        0x9f8462,
        0,
        0,
        a,
      )
    }
    if (i % 2 === 0)
      for (let j = 0; j < 31 + 8 * i; j++) {
        let a = ((j + 0.5) * pi) / (31 + 8 * i),
          x = Math.cos(a) * (r + 0.174),
          y = 3.6 + Math.sin(a) * (r + 0.174)
        box(x, y, z + 0.316, 0.092, 0.092, 0.078, 'trim', pale, 0, 0, a + pi / 4)
      }
  }
  const face = [
    [-3.48, 0.38],
    [-3.48, 5.45],
    [0, 8.93],
    [3.48, 5.45],
    [3.48, 0.38],
    [2.94, 0.38],
    ...archPath(0, 3.6, 2.94),
    [-2.94, 0.38],
  ]
  panel(face, 0, 1.85, 'trim', pale)
  arch(0, 3.6, 1.84, 2.94, 0.19, 0.11, sand)
  for (let s of [-1, 1]) {
    box(s * 1.74, 7.24, 0.86, 5.16, 0.31, 2.53, 'slate', grey, 0, 0, (-s * pi) / 4)
    box(s * 1.74, 7.24, 2.07, 5.13, 0.17, 0.18, 'trim', white, 0, 0, (-s * pi) / 4)
    box(s * 3.54, 3.48, 0.76, 1.56, 6.96, 1.71, 'trim', 0xe8cca2)
    block(s * 3.64, 0.78, 1.53, 1.96)
    for (let j = 0; j < 3; j++) {
      let x = s * 3.54 + (j - 1) * 0.46
      arch(x, 5.9, 1.61, 0.181, 0.084, 0.117, sand)
      shaft(x - 0.21, 1.66, 4.36, 1.56, 0.059, pale)
    }
    for (let y of [1, 1.83, 3.58, 4.25, 6.65]) box(s * 3.54, y, 0.76, 1.69, 0.172, 1.92, 'trim', pale)
    box(s * 3.54, 0.52, 0.83, 1.66, 1, 1.95, 'rock', stone)
    cyl(s * 3.54, 7.45, 0.74, 1.36, 1.11, 'slate', grey, 0.066, 4, pi * 0.25)
    block(s * 2.55, 1.94, 0.94, 0.08)
    for (let i = 0; i < 8; i++) {
      let x = s * (2.15 + i * 0.115)
      cyl(x, 1.45, 1.95, 0.022, 1.99, 'solid', metal, 0.022, 6)
      cyl(x, 2.53, 1.95, 0.047, 0.18, 'solid', metal, 0.002, 6)
    }
    for (let y of [0.68, 1.82, 2.36]) box(s * 2.55, y, 1.95, 0.88, 0.042, 0.055, 'solid', metal)
  }
  box(-3.54, 2.71, 1.652, 0.83, 1.11, 0.062, 'solid', 0xab8f59)
  box(-3.54, 2.71, 1.69, 0.76, 1.04, 0.042, 'solid', 0x62342d)
  inscription('bronze', -3.54, 2.71, 1.717, 0.74, 1.02, (c, w, h) => {
    c.fillStyle = '#542c25'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = c.fillStyle = '#dab982'
    c.lineWidth = 3
    c.strokeRect(15, 15, w - 30, h - 30)
    c.lineWidth = 1
    c.strokeRect(22, 22, w - 44, h - 44)
    c.textAlign = 'center'
    c.font = '32px Georgia'
    c.fillText('UNIVERSITY COLLEGE', 256, 196)
    c.fillRect(154, 244, 204, 2)
    c.font = '27px Georgia'
    c.fillText('University of Toronto', 256, 319)
    c.fillText('1856 – 1859', 256, 386)
    c.font = '22px Georgia'
    c.fillText('15 KING’S COLLEGE CIRCLE', 256, 539)
  })
  for (let i = -6; i <= 6; i++)
    for (let j = 0; j < 6 - Math.abs(i); j++)
      box(0.315 * i, 6.84 + 0.315 * j, 1.86, 0.201, 0.201, 0.078, 'trim', white, 0, 0, pi / 4)
  panel(archPath(0, 3.58, 1.35, 1.38), 0.16, 0.087, 'trim', sand)
  for (let i = 0; i < 3; i++)
    arch(0, 3.58, 0.25 + i * 0.025, 1.24 + i * 0.026, 0.05, 0.06, pale, 0.379 + 0.055 * i)
  // Tympanum and central relief.
  for (let [x, y, r] of [
    [0, 4.46, 0.405],
    [-0.73, 4.17, 0.224],
    [0.73, 4.17, 0.224],
  ]) {
    panel([...archPath(x, y, r), ...archPath(x, y, -r, -r)], 0.254, 0.043, 'trim', 0x987953)
    for (let j = 0; j < 10; j++)
      box(
        x + r * Math.cos((j * tau) / 10) * 0.71,
        y + r * Math.sin((j * tau) / 10) * 0.71,
        0.38,
        r * 0.58,
        r * 0.31,
        0.09,
        'trim',
        pale,
        0,
        0,
        (j * tau) / 10,
      )
  }
  block(0, 0.61, 4.2, 0.1)
}
function arcade(x, b, z, w, num, r) {
  for (let i = 0; i < num; i++) {
    let u = x - w / 2 + ((i + 0.5) * w) / num
    arch(u, b, z, r, 0.105, 0.13, 0xddd0b5, r, 'trim', 8)
    box(u - r, b - 0.17, z + 0.08, 0.14, 0.38, 0.24, 'trim', grey)
  }
}
function tower() {
  solid(0, -5, 10, 32.76, 10, 'rock', stone)
  for (let a = 0; a < 4; a++)
    local(0, -5, (a * pi) / 2, () =>
      local(0, 5, 0, () => {
        for (let s of [-1, 1]) {
          box(s * 4.29, 15.61, 0.1, 1.39, 31.22, 0.64, 'rock', 0xd9d5d0)
          for (let y of [9.32, 18.86, 20.58, 28.12, 30.6])
            box(s * 4.29, y, 0.1, 1.58, 0.25, 0.83, 'trim', grey)
          box(s * 4.41, 32.17, 0.11, 1.49, 1.86, 1.18, 'rock', stone)
          box(s * 4.41, 33.04, 0.13, 1.62, 0.26, 1.38, 'trim', grey)
        }
        for (let [y, h, d] of [
          [9.66, 0.39, 0.54],
          [19.53, 0.28, 0.25],
          [21.81, 0.29, 0.32],
          [28.1, 0.34, 0.41],
          [30.38, 0.53, 0.6],
          [32.43, 0.24, 0.48],
        ])
          box(0, y, 0.02, 10.35, h, d, 'trim', 0xd1c1a5)
        for (let i = -2; i <= 2; i++) windowBay(i * 1.13, 20, 0.04, 0.52, 1.1, true, 1, grey, 0.13, 1)
        for (let i = -1; i <= 1; i++) {
          windowBay(i * 1.96, 23.05, 0.03, 1.32, 3.29, true, 1, sand, 0.21, 1)
          arch(i * 1.96, 25.68, 0.15, 0.89, 0.175, 0.18, pale)
        }
        arcade(0, 27.55, 0.06, 6.22, 8, 0.37)
        arcade(0, 29.73, 0.075, 9.7, 12, 0.39)
        if (a == 0 || a == 2) {
          panel([...archPath(0, 14.17, 2.81), [-2.81, 10.64], [2.81, 10.64]], 0.021, 0.055, 'trim', 0xcfb791)
          for (let s of [-1, 1]) {
            windowBay(s * 1.19, 11.03, 0.12, 1.86, 3.85, true, 1, pale, 0.22, 1)
            shaft(s * 2.49, 0.42, 10.66, 3.6, 0.18)
          }
          shaft(0, 0.39, 10.68, 3.41, 0.2)
          for (let i = 0; i < 3; i++)
            arch(0, 14.17, 0.063 + i * 0.08, 2.53 + 0.24 * i, 0.23, 0.15, [0xf5dbab, 0xe9cea6, 0xc6ab85][i])
          box(0, 10.39, 0.15, 5.7, 0.48, 0.82, 'trim', grey)
        }
      }),
    )
  for (let s of [-1, 1])
    for (let f of [0, -9]) {
      if (s == 1 && f === 0) continue
      cyl(s * 4.42, 33.48, f - 0.39, 1.21, 0.8, 'slate', grey, 0.74, 4, pi * 0.25)
    }
  cyl(4.34, 33.37, -0.85, 1.52, 2.45, 'rock', stone, 1.52, 8)
  spire(4.34, -0.85, 34.5, 1.91, 5.08, 0x6b615d)
  portico()
}
function attic(x) {
  // Flared slate mansards with inset dormers and iron cresting.
  for (let [y, r, rt, h] of [
    [15.91, 7.3, 5.39, 3.2],
    [19.11, 5.39, 3.12, 4.43],
  ]) {
    cyl(x, y + h / 2, -102.88, r, h, 'slate', 0xb4aaaa, rt, 4, pi * 0.25)
    cyl(x, y + 0.19, -102.88, r + 0.01, 0.37, 'slate', 0x756465, r - 0.15, 4, pi * 0.25)
  }
  for (let i of [-1, 1, 0]) {
    let y = i == 0 ? 20 : 17.04,
      z = i == 0 ? -99.1 : -96.47
    gable(x + i * 2.1, z, 1.68, 2, y, 0.84, 'solid', 0x26201f)
  }
  box(x, 23.53, -102.88, 4.8, 0.26, 4.8, 'solid', metal)
  ironwork({ x, z: -100.56, top: 23.66, halfWidth: 2.4 }, x - 2.25, x + 2.25, 8, 0.91)
}
// Seat the entire run on one coping, including the first and last uprights.
// The roof builder provides the finished height and horizontal limits.
function ironwork(ridge, start, end, count, height) {
  const { x, z, halfWidth, top } = ridge
  const clampX = (a) => Math.max(x - halfWidth + 0.052, Math.min(x + halfWidth - 0.052, a))
  const a = clampX(start),
    b = clampX(end)
  const length = Math.abs(b - a)
  if (length < 0.1) return
  for (let i = 0; i <= count; i++) {
    const u = a + (b - a) * (i / count)
    const major = i % 5 === 0 || i === count
    const h = height * (major ? 1.22 : 0.88)
    const r = major ? 0.038 : 0.023
    cyl(u, top + (h - 0.058) / 2, z, r, h + 0.058, 'solid', metal, r * 0.87, 8)
    if (major) {
      cyl(u, top + h + 0.042, z, 0.068, 0.146, 'solid', metal, 0.008, 8)
      cyl(u, top + 0.069, z, 0.064, 0.158, 'solid', metal, r, 8)
    }
  }
  for (let [y, thick] of [
    [0.018, 0.071],
    [height * 0.61, 0.047],
  ])
    box((a + b) * 0.5, top + y, z, length + 0.038, thick, 0.065, 'solid', metal)
}
const mansardX = 28.35
const wingWidth = (side) => (side === 1 ? 24.73 : 22.34)
const innerBay = 9.7
function collegeRoof() {
  // The slate pitch continues *behind* the lower gables flanking the tower.
  // A pair of disjoint roofs here left daylight beneath the ironwork.
  const left = -innerBay - wingWidth(-1),
    right = innerBay + wingWidth(1)
  const center = (left + right) / 2,
    width = right - left
  const depth = 14,
    z = -103.08,
    eave = 15.95,
    rise = 5.18
  box(0, 7.94, -105, 2 * innerBay, 15.88, 10.16, 'rock', stone)
  const ridge = roof(center, z, width, depth, eave, rise, 0xb5b2bd)
  const slope = Math.atan2(2 * rise, depth)
  for (const side of [-1, 1]) {
    for (let j of [1, 2]) {
      const inset = j * 2.3
      box(
        center,
        eave + 0.178 + (rise * inset) / (depth * 0.5),
        z + side * (depth * 0.5 - inset),
        width,
        0.127,
        0.95,
        'slate',
        0x928485,
        side * slope,
      )
    }
    // Close the triangular cut ends where the main range meets the outer wings.
    local(side > 0 ? right : left, z, (side * pi) / 2, () => {
      panel(
        [
          [-depth / 2, eave],
          [depth / 2, eave],
          [0, eave + rise],
        ],
        -0.164,
        0.162,
        'rock',
        stone,
      )
    })
    ironwork(ridge, side * 5.16, side * (mansardX - 2.67), 32, 0.74)
  }
}
function wing(side) {
  const east = side == 1,
    W = wingWidth(side),
    ctr = side * (innerBay + W * 0.5)
  solid(ctr, -103.08, W, 15.88, 14, 'rock', stone)
  attic(side * mansardX)
  local(ctr, -96.08, 0, () => {
    for (let y of [0.75, 2.11, 8.97, 10, 15.5]) box(0, y, 0.08, W, 0.211, 0.51, 'trim', grey)
    arcade(0, 9.32, 0, W, Math.round(W / 1.05), 0.47)
    arcade(0, 15.11, 0, W, Math.round(W / 0.73), 0.31)
    for (let i of [-1, 0, 1]) {
      let x = (i * W) / 3
      if (!east) {
        for (let s of [-1, 1]) {
          windowBay(x + s * 1.136, 2.86, 0.02, 1.77, 3.58, true, 1, 0xd9cba9, 0.2)
          arch(x + s * 1.136, 5.56, 0.16, 1.08, 0.13, 0.12, pale)
        }
        arch(x, 5.15, 0.003, 2.61, 0.29, 0.34, grey)
        arch(x, 5.15, 0.166, 2.41, 0.21, 0.201, pale)
        box(x, 3.3, 0.29, 0.28, 2.35, 0.33, 'trim', grey)
      } else for (let j of [-1, 0, 1]) windowBay(x + 2.1 * j, 2.44, 0.01, 1.51, 4.6, true, 1, sand, 0.178, 3)
      for (let j of i ? [-1, 0, 1] : [-0.5, 0.5]) {
        let u = x + j * 2.04
        windowBay(u, 10.28, 0.01, 1.37, 3.18, true, 1, pale, 0.191)
        arch(u, 12.77, 0.16, 0.91, 0.122, 0.11, grey)
      }
      if (i < 1) box(x + W / 6, 4.96, 0.1, 0.48, 9.56, 0.59, 'rock', grey)
    }
  })
  const x = side * 7.3
  solid(x, -98.98, 4.95, 16.1, 11.8, 'rock', stone)
  panel(
    [
      [x - side * 2.47, 15.96],
      [x + side * 2.47, 15.96],
      [x - side * 2.47, 18.92],
    ],
    -103,
    9.96,
    'rock',
    stone,
  )
  box(x, 17.54, -98.97, 6.01, 0.39, 12.42, 'trim', grey, 0, 0, -side * 0.528)
  for (let y of [6.47, 9.98, 16]) box(x, y, -93.12, 5.1, 0.24, 0.47, 'trim', grey)
  for (let j of [-1, 1]) windowBay(x + 0.56 * j, 7.33, -93.05, 0.74, 1.62, true, 1, pale)
  arch(x, 8.18, -92.96, 1.18, 0.213, 0.24, grey)
  windowBay(x, 11.76, -93.05, 1.17, 2.24, true, 1, pale, 0.18)
  for (let j of [-1, 1]) {
    let u = side * (21 + j * 8.4)
    box(u, 20.24, -102, 1.17, 4.61, 1.26, 'rock', grey)
    box(u, 22.52, -102, 1.44, 0.35, 1.44, 'trim', grey)
  }
  const outer = east ? 39.97 : -38.59
  solid(outer, -100.89, 12.95, 12.56, 17.22, 'rock', stone)
  gable(outer, -92.26, 12.95, 17.22, 12.54, 5.86)
  for (let i of [-1, 1, 0]) {
    windowBay(outer + i * 3.41, 2, -92.24, 2.03, 4.46, true, 2)
    windowBay(outer + i * 2.42, 8.18, -92.24, 1.3, i ? 3.17 : 5.28, true)
  }
  let tx = side * (east ? 45.38 : 45.06)
  cyl(tx, 8.94, -92.56, 2.46, 17.93, 'rock', stone, 2.46, 12)
  block(tx, -92.56, 4.59, 4.53)
  for (let i = 0; i < 8; i++)
    local(tx, -92.56, (i * pi) / 4, () => windowBay(0, 13.73, 2.41, 0.84, 2.97, true, 1, grey, 0.131))
  for (let y of [2, 8.34, 12.9, 17.31]) cyl(tx, y, -92.56, 2.55, 0.27, 'trim', grey, 2.58, 12)
  spire(tx, -92.56, 17.86, 2.72, 5.99, 0xd5cccc, 12)
}
export function university() {
  batch('uc')
  local(0, -90.06, 0, tower)
  finishTower()
  collegeRoof()
  for (let s of [-1, 1]) wing(s)
  solid(-50.7, -98.19, 12, 5.96, 15.83, 'rock', stone)
  roof(-50.7, -98.19, 12, 16, 6, 2.98)
  for (let j = -2; j <= 2; j++) windowBay(-50.7 + 1.73 * j, 1.15, -90.25, 1.21, 2.85, true)
  local(-63.2, -90.07, 0, () => {
    cyl(0, 4.42, 0, 8.49, 8.92, 'rock', stone, 8.49, 10, pi / 10)
    for (let i = 0; i < 10; i++)
      local(0, 0, (i * tau) / 10, () => {
        for (let j = -1; j < 2; j++) windowBay(1.29 * j, 5.18, 8.09, 0.78, 2.17, true)
        box(2.58, 4, 8, 0.59, 8, 0.64, 'rock', stone)
        block(0, 7.08, 5.3, 2)
      })
    cyl(0, 11.07, 0, 8.8, 4.5, 'slate', grey, 4.97, 10, pi / 10)
    cyl(0, 14.38, 0, 4.98, 2.66, 'trim', pale, 4.98, 10, pi / 10)
    for (let i = 0; i < 10; i++)
      local(0, 0, (i * tau) / 10, () => {
        for (let j = -1; j < 2; j++) windowBay(0.85 * j, 13.73, 4.76, 0.43, 1.52, true, 1, sand, 0.09)
      })
    spire(0, 0, 15.53, 5.21, 3.31, grey, 10)
  })
  // Low masonry courses, corbels and metal coping at the chapter house.
  for (let y of [1.03, 4.1, 8.66, 12.72])
    cyl(-63.2, y, -90.07, y > 10 ? 5.3 : 8.56, 0.213, 'trim', grey, y > 10 ? 5.38 : 8.59, 10, pi / 10)
  backdrop(true)
  solid(36, -137.5, 14, 14, 58, 'rock', stone)
  solid(-42, -137, 12.7, 14, 58, 'rock', stone)
  solid(3, -164, 81, 14.98, 19, 'rock', stone)
  roof(3, -164, 81, 19, 15, 5)
  backdrop(false)
  local(46.46, -102, pi / 2, () => {
    for (let u of [-4.25, 0, 4.25]) for (let y of [2.53, 8.29]) windowBay(u, y, 0.002, 1.92, 3.33, true, 2)
    for (let y of [1.16, 6.66, 12.41]) box(0, y, 0.05, 15, 0.22, 0.39, 'trim', grey)
  })
  flush()
}
