// Detail models shared by the limestone loggias, façades and copper drum.
// Axes are local to a bay, with +Z pointing out to the lawn.
import { backdrop, pi, tau, box, cyl, line, local, panel, shadow } from './kit.js'
import { pale, grey, metal, white, sand, arch, archPath } from './architecture.js'
const stone = 0xefe6d6,
  umber = 0xa18c72,
  paleStone = 0xded1be,
  joint = 0x857969
function disk(x, y, z, r, c, depth = 0.062, k = 'trim') {
  let p = Array.from({ length: 24 }, (_, i) => [
    x + r * Math.cos((i * tau) / 24),
    y + r * Math.sin((i * tau) / 24),
  ])
  panel(p, z, depth, k, c)
}
function volute(x, y, z, r, side) {
  disk(x, y, z, r, stone, 0.095)
  disk(x, y, z + 0.096, r * 0.82, umber, 0.015)
  let a = [x + r * 0.97 * side, y, z + 0.125]
  for (let j = 1; j <= 26; j++) {
    let t = j * 0.375,
      rr = r * (1 - 0.032 * j)
    let b = [x + Math.cos(t) * rr * side, y + Math.sin(t) * rr, z + 0.125]
    line(a, b, r * 0.093, 'trim', white, r * 0.089, 5)
    a = b
  }
  disk(x, y, z + 0.11, r * 0.165, white, 0.054)
}
// The shaft sections alternate warmer and cooler stone, with a narrow
// undercut below the astragal and a spiral on both sides of the capital.
export function ionicColumn(z) {
  const rings = [0.93, 1.31, 2.45, 3.71, 4.99, 6.45, 7.82, 9.26, 10.65, 11.16]
  const shades = [0xddd2bd, 0xdec5a2, 0xeee3ca, 0xe1cfad, 0xf1dfc2, 0xebddc8, 0xf0dcb9, 0xd9c5a6, 0xede1c7]
  const rad = (y) => 0.688 - 0.009 * y + 0.023 * Math.sin(y * 0.31)
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i],
      b = rings[i + 1]
    cyl(0, (a + b) / 2, z, rad(a), b - a, 'trim', shades[i], rad(b), 36)
    cyl(0, a, z, rad(a) + 0.003, 0.018, 'trim', 0x9b907d, rad(a) + 0.006, 36)
  }
  for (let [y, r, h, c] of [
    [0.989, 0.915, 0.117, grey],
    [1.103, 0.846, 0.102, paleStone],
    [1.185, 0.774, 0.063, umber],
    [1.254, 0.76, 0.087, stone],
    [10.92, 0.663, 0.094, umber],
    [11.014, 0.711, 0.077, white],
    [11.16, 0.728, 0.204, stone],
    [11.46, 0.829, 0.149, paleStone],
    [11.618, 0.91, 0.166, white],
  ])
    cyl(0, y, z, r, h, 'trim', c, r + 0.012, 32)
  box(0, 11.658, z, 1.881, 0.166, 1.89, 'trim', paleStone)
  box(0, 11.767, z, 1.928, 0.085, 1.943, 'trim', white)
  for (let i = 0; i < 4; i++)
    local(0, z, (i * pi) / 2, () => {
      volute(-0.689, 11.336, 0.751, 0.258, -1)
      volute(0.689, 11.336, 0.751, 0.258, 1)
      box(0, 11.51, 0.802, 1.32, 0.082, 0.168, 'trim', stone)
      for (let j = -3; j <= 3; j++) {
        let x = j * 0.137
        box(x, 11.335, 0.781, 0.101, 0.134, 0.108, 'trim', pale, 0, 0, pi / 4)
        box(x, 11.183, 0.746, 0.064, 0.123, 0.085, 'trim', stone, -0.3, 0, pi / 4)
      }
    })
  shadow(0, z, 3.4, 3.42, 0.316)
}
export function rotunda() {
  for (let [y, r, h, c] of [
    [3.57, 21.83, 0.134, stone],
    [10.86, 21.76, 0.13, umber],
    [11.03, 21.97, 0.18, sand],
    [11.26, 22.19, 0.227, paleStone],
    [11.65, 25.61, 0.098, stone],
    [11.79, 25.65, 0.07, umber],
    [12.004, 25.86, 0.106, white],
    [12.125, 25.96, 0.066, pale],
    [12.43, 25.9, 0.103, joint],
    [12.555, 25.83, 0.143, stone],
    [12.7, 25.73, 0.07, white],
    [13.226, 25.88, 0.135, paleStone],
    [13.316, 26.02, 0.084, joint],
    [13.426, 26.19, 0.124, pale],
    [13.79, 26.06, 0.161, stone],
    [13.9, 25.94, 0.065, metal],
    [14.04, 22.08, 0.189, pale],
    [16.371, 22.05, 0.176, paleStone],
    [17.52, 21.79, 0.386, 0x557969],
    [17.902, 21.6, 0.426, 0x7b9587],
    [18.638, 20.97, 0.94, 0x82a393],
  ])
    cyl(0, y, 0, r, h, 'trim', c, r + 0.04, 96)
  // Leave full-height openings in the rusticated base for the five doors.
  // A continuous ring would cut across the entrance hardware.
  for (let i = 0; i < 4; i++)
    local(0, 0, pi / 4 + (i * pi) / 2, () => {
      for (let side of [-1, 1]) {
        for (let [j, l, r] of [
          [0, 0.052, 0.106],
          [1, 0.21, 0.449],
          [2, 0.556, 0.784],
        ]) {
          let pieces = j === 0 ? 1 : 3
          for (let v = 0; v < pieces; v++) {
            let angle = (l + ((v + 0.5) * (r - l)) / pieces) * side
            local(0, 0, angle, () => {
              let width = ((r - l) * 21.67) / pieces
              box(0, 0.515, 21.624, width + 0.022, 0.44, 0.213, 'trim', 0x948b80)
              for (let k = 0; k < 6; k++) {
                box(
                  0,
                  0.965 + k * 0.441,
                  21.576,
                  width + 0.021,
                  0.419,
                  0.155,
                  'trim',
                  k % 2 ? 0xbaa994 : 0xb9ac9a,
                )
                box(0, 0.742 + k * 0.441, 21.605, width + 0.022, 0.022, 0.037, 'trim', 0x71685a)
              }
            })
          }
        }
      }
    })
  for (let i = 0; i < 36; i++)
    local(0, 0, (i * tau) / 36, () => {
      // Roundels with a stepped surround, radial muntins, stone scrolls.
      let y = 15.17
      box(0, y, 21.521, 2.058, 1.915, 0.211, 'trim', 0xc5ae8a)
      for (let [r, c, d] of [
        [0.891, sand, 21.628],
        [0.753, umber, 21.698],
        [0.689, white, 21.771],
        [0.543, joint, 21.843],
      ])
        disk(0, y, d, r, c, 0.076)
      disk(0, y, 21.927, 0.477, 0x243341, 0.035, 'glass')
      for (let a of [0, pi / 4, -pi / 4, pi / 2])
        box(0, y, 21.987, 0.926, 0.032, 0.03, 'solid', 0xc2ae86, 0, 0, a)
      for (let side of [-1, 1]) {
        volute(side * 0.799, y - 0.43, 21.74, 0.195, side)
        box(side * 1.318, 15.12, 21.63, 0.177, 2.077, 0.225, 'trim', sand)
      }
      box(0, 16.144, 21.72, 2.281, 0.109, 0.382, 'trim', white)
      box(0, 14.176, 21.72, 2.311, 0.111, 0.483, 'trim', white)
      box(0, 18.022, 21.547, 0.084, 0.775, 0.132, 'solid', 0x59796a)
    })
  // The raised lantern has a radial glazed cap and a fine balustrade.
  for (let [y, r, h, c] of [
    [24.54, 5.59, 0.14, 0x5c736a],
    [24.98, 5.11, 0.09, 0xa3b0a3],
    [26.23, 0.81, 0.13, 0x41585e],
  ])
    cyl(0, y, 0, r, h, 'solid', c, r, 48)
  for (let i = 0; i < 36; i++)
    local(0, 0, (tau * i) / 36, () => {
      box(0, 24.803, 5.13, 0.071, 0.399, 0.063, 'solid', 0x435459)
      line([0, 25.05, 4.89], [0, 26.217, 0.711], 0.05, 'solid', 0x547567)
    })
}
export function sash(x, y, z, w, h, rows = 4, cols = 2) {
  let frame = 0xe3ded0
  for (let i = 0; i <= cols; i++) box(x + w * (i / cols - 0.5), y + h / 2, z, 0.041, h, 0.057, 'solid', frame)
  for (let i = 0; i <= rows; i++)
    box(x, y + (i * h) / rows, z + 0.017, w, i === rows / 2 ? 0.08 : 0.037, 0.057, 'solid', frame)
  box(x, y + h + 0.155, z - 0.02, w + 0.47, 0.088, 0.27, 'trim', paleStone)
  box(x, y - 0.155, z - 0.01, w + 0.49, 0.095, 0.33, 'trim', paleStone)
}
export function apse() {
  for (let y = 1; y < 11.68; y += 0.437) {
    if (y < 3.15) cyl(0, y, 24.38, 4.884, 0.035, 'brick', joint, 4.88, 36)
    for (let s of [-1, 1]) box(s * 4.48, y, 25.702, 1.091, 0.041, 0.165, 'trim', 0xa59278)
  }
  for (let [h, r] of [
    [0.94, 5.02],
    [3.34, 5.08],
    [8.32, 5],
    [11.68, 5.03],
    [12.184, 5.14],
    [13.597, 5.29],
  ])
    cyl(0, h, 24.38, r, 0.115, 'trim', stone, r + 0.065, 42)
  sash(0, 4.29, 29.365, 2.53, 3.49, 6, 6)
  sash(0, 9.06, 29.365, 2.53, 1.84, 4, 6)
  box(0, 7.97, 29.347, 3.046, 0.132, 0.597, 'trim', paleStone)
  for (let s of [-1, 1]) {
    box(s * 1.54, 7.51, 29.14, 0.277, 1.015, 0.368, 'trim', sand)
    box(s * 1.54, 7.985, 29.214, 0.391, 0.197, 0.437, 'trim', white)
  }
}
export function doorHood(x, y, z) {
  panel(archPath(x, y, 1.427, 0.746), z + 0.14, 0.1, 'trim', 0xe5d1b0)
  for (let j = 0; j < 3; j++)
    arch(
      x,
      y,
      z + 0.23 + j * 0.132,
      1.28 + j * 0.105,
      0.118,
      0.173,
      j === 1 ? umber : stone,
      0.696 + j * 0.092,
      'trim',
      28,
    )
  for (let s of [-1, 1]) {
    box(x + s * 1.296, y - 0.181, z + 0.336, 0.235, 0.372, 0.295, 'trim', paleStone)
    box(x + s * 1.296, y - 0.071, z + 0.403, 0.371, 0.14, 0.512, 'trim', white)
  }
  box(x, y - 0.044, z + 0.284, 2.418, 0.092, 0.256, 'trim', pale)
}
// Dormers, roof finials and the inset upper tower openings read at long range.
export function collegeCrown() {
  for (let s of [-1, 1]) {
    let cx = s * 28.35
    for (let j of [-1, 0, 1]) {
      let x = cx + j * 2.1,
        y = j ? 17.02 : 20,
        z = j ? -96.42 : -98.998
      box(x, y - 0.334, z, 1.28, 0.805, 0.176, 'trim', 0xb4a388)
      box(x, y - 0.334, z + 0.096, 1.052, 0.688, 0.111, 'glass', 0x26353b)
      for (let l of [-1, 0, 1]) box(x + 0.254 * l, y - 0.333, z + 0.186, 0.056, 0.746, 0.071, 'solid', metal)
    }
    for (let j = 0; j < 3; j++) {
      let x = s * (15.11 + j * 5.49)
      box(x, 20.486, -102.7, 0.771, 3.44, 0.946, 'rock', grey)
      for (let y of [21.432, 22.25]) box(x, y, -102.7, 1.042, 0.164, 1.15, 'trim', sand)
      for (let f of [-1, 1]) cyl(x + f * 0.198, 22.509, -102.68, 0.163, 0.418, 'solid', metal, 0.149, 8)
    }
  }
}
export function towerCarving() {
  for (let k = 0; k < 4; k++)
    local(0, -5, (k * pi) / 2, () =>
      local(0, 5, 0, () => {
        for (let s of [-1, 1]) {
          for (let i = 0; i < 46; i++) {
            let y = 1.06 + i * 0.661
            if ([9.32, 18.86, 20.58, 28.12, 30.6].some((a) => Math.abs(y - a) < 0.23)) continue
            box(
              s * (i % 2 ? 4.69 : 4.82),
              y,
              0.444,
              i % 2 ? 0.623 : 0.394,
              0.55,
              0.096,
              'rock',
              i % 3 ? 0xe1ddd1 : 0xcfc8bb,
            )
          }
          for (let j = 0; j < 4; j++)
            box(4.4 * s, 31.63 + j * 0.277, 0.711, 1.292, 0.098, 0.093, 'trim', pale)
        }
        for (let j = -1; j <= 1; j++) {
          for (let i = 0; i < 10; i++)
            box(1.96 * j, 23.212 + i * 0.264, 0.183, 1.11, 0.116, 0.134, 'solid', 0x453c2e, 0.47)
          for (let s of [-1, 1]) cyl(1.96 * j + s * 0.777, 24.31, 0.253, 0.085, 2.49, 'trim', sand, 0.079, 10)
        }
        for (let i = -12; i <= 12; i++) {
          let x = i * 0.374
          box(x, 30.836, 0.237, 0.25, 0.427, 0.351, 'trim', i % 3 ? sand : pale)
          box(x, 32.718, 0.291, 0.197, 0.345, 0.242, 'trim', pale, 0, 0, pi / 4)
        }
        for (let i = 0; i < 9; i++) box(-3.281 + i * 0.817, 31.7, 0.094, 0.254, 1.012, 0.246, 'trim', grey)
        for (let y of [19.779, 21.997, 28.323, 30.745, 33.05])
          box(0, y, 0.11, 10.35, 0.087, 0.69, 'trim', pale)
      }),
    )
  // Two fine rows of carved arch stones and a weathered drip mould.
  for (let j = 0; j < 37; j++) {
    let a = (pi * (j + 0.5)) / 37,
      r = 2.912
    box(
      r * Math.cos(a),
      3.6 + r * Math.sin(a),
      1.963,
      0.099,
      0.207,
      0.105,
      'trim',
      j % 2 ? pale : white,
      0,
      0,
      a,
    )
    let delta = (0.45 * pi) / 37
    line(
      [3.075 * Math.cos(a - delta), 3.6 + 3.075 * Math.sin(a - delta), 1.992],
      [3.075 * Math.cos(a + delta), 3.6 + 3.075 * Math.sin(a + delta), 1.992],
      0.048,
      'trim',
      pale,
    )
  }
  for (let j = -5; j <= 5; j++)
    for (let k = 0; k < 5 - Math.abs(j); k++)
      disk((j + 0.49) * 0.313, 6.981 + k * 0.315, 1.873, 0.049, k % 2 ? umber : sand, 0.052)
}

// The street end of the quad. Preserve the long view down King's College Road
// between two strongly framed rows of trees and the engineering buildings.
export function perimeter() {
  backdrop(true)
  // The clock face and louvred openings read through the gap in the northeast.
  local(53, -191, 0, () => {
    for (let j = 0; j < 4; j++)
      local(0, 0, (j * pi) / 2, () => {
        for (let y of [6, 15, 19, 25.72, 36.18, 38.77]) box(0, y, 5.68, 11.67, 0.26, 0.54, 'trim', grey)
        for (let s of [-1, 1])
          for (let j = 0; j < 7; j++) box(s * 4.93, 6.32 + j * 5.27, 5.81, 1.74, 0.295, 0.624, 'trim', pale)
        for (let i = -4; i <= 4; i++) box(i * 1.08, 40.064, 5.31, 0.666, 0.87, 0.61, 'rock', grey)
        for (let i = -1; i <= 1; i++)
          for (let h = 0; h < 15; h++)
            box(i * 2.48, 28.79 + 0.31 * h, 5.963, 1.475, 0.144, 0.153, 'solid', 0x49423b, 0.42)
        for (let [r, c, z] of [
          [2.893, pale, 5.677],
          [2.689, metal, 5.768],
          [2.443, white, 5.881],
        ])
          disk(0, 22.439, z, r, c, 0.111)
        for (let i = 0; i < 12; i++) {
          let a = (i * pi) / 6
          box(
            2.095 * Math.sin(a),
            22.439 + 2.095 * Math.cos(a),
            6.076,
            0.157,
            0.55,
            0.102,
            'solid',
            metal,
            0,
            0,
            -a,
          )
        }
        box(0.416, 22.995, 6.16, 0.144, 1.55, 0.098, 'solid', metal, 0, 0, -0.612)
        box(-0.142, 23.37, 6.16, 0.118, 1.897, 0.081, 'solid', metal, 0, 0, 0.153)
      })
  })
  // Precast panels, dark recessed glazing and vertical sunshades of Myhal Centre.
  local(-115.46, 73, pi / 2, () => {
    for (let i = 0; i <= 24; i++) {
      let x = i * 1.784 - 21.4
      for (let k = 0; k < 8; k++) {
        let y = 5.14 + 4.39 * k
        box(x, y, 0.247, 1.62, 3.77, 0.107, 'glass', 0x4c555b)
        box(x - 0.833, y, 0.366, 0.201, 4.34, 0.625, 'trim', i % 3 ? 0xf0ebd9 : 0xb4b9be)
        box(x, y - 1.056, 0.365, 1.66, 0.093, 0.08, 'solid', 0x728087)
        if (i % 9 === 0 || i % 11 === 0) box(x, y, 0.379, 1.65, 4.377, 0.141, 'trim', 0xc2bdb3)
      }
      box(x, 39.62, 0.16, 0.088, 2.44, 0.083, 'solid', grey)
    }
    for (let j = 0; j < 8; j++) box(0, 3.18 + j * 4.39, 0.374, 44.26, 0.46, 0.51, 'solid', 0x75818a)
    for (let h of [39.32, 39.79, 40.22, 40.65]) box(0, h, 0.17, 43.42, 0.064, 0.082, 'solid', grey)
    for (let j = 0; j < 13; j++) box(-21.4 + j * 3.568, 19.79, 0.735, 0.517, 39.411, 0.672, 'trim', 0xc5c6c3)
  })
  local(-134, 50.86, pi, () => {
    for (let i = -9; i <= 9; i++) {
      let x = i * 1.874
      box(x, 19.7, 0.12, 0.283, 39.82, 0.48, 'trim', paleStone)
      for (let j = 0; j < 8; j++) {
        let y = 5.34 + 4.371 * j
        box(x + 0.935, y, 0.105, 1.645, 3.812, 0.151, 'glass', 0x4f5c63)
        box(x + 0.935, y + 1.334, 0.211, 1.671, 0.069, 0.123, 'solid', grey)
      }
    }
  })
  for (let i = 0; i < 3; i++) {
    box(-139 + i * 5.13, 41.106, 68, 4.78, 3.303, 12.87, 'solid', 0x8b979f)
    for (let j = 0; j < 6; j++)
      box(-139 + i * 5.13, 40.22 + j * 0.342, 61.43, 4.721, 0.135, 0.35, 'solid', 0x5b6970)
  }
  backdrop(false)
  // West face of the Medical Sciences block, including continuous bands and
  // vertical end returns which used to stop abruptly at the north corner.
  local(19.39, 128.49, -pi / 2, () => {
    for (let i = 0; i < 36; i++) {
      let x = -27.945 + 1.58 * i
      for (let h of [4, 8, 12]) {
        box(x, h, 0.065, 0.079, 1.624, 0.201, 'solid', grey)
        if ((i + 3 * Math.trunc(h / 4)) % 7 === 0)
          box(x + 0.722, h + 0.317, 0.086, 1.406, 0.881, 0.103, 'trim', 0xacc0bb)
      }
      if (i % 5 === 0) box(x, 7.796, 0.184, 0.529, 15.686, 0.778, 'trim', 0xdeddd7)
    }
    for (let h of [3.12, 4.91, 7.12, 8.91, 11.12, 12.91, 15.49])
      box(0, h, 0.154, 57.812, 0.19, 0.58, 'trim', grey)
  })
  box(21.42, 8.578, 98.944, 3.971, 17.129, 7.204, 'trim', 0xbebcb4)
  for (let x of [19.418, 20.522, 22.129, 23.326]) box(x, 8.68, 95.262, 0.183, 17.31, 0.28, 'solid', 0x858782)
  for (let y of [4.91, 8.91, 12.91, 15.49]) box(21.433, y, 95.19, 4.221, 0.216, 0.48, 'trim', grey)
  // Lanterns in front of Simcoe Hall.
  for (let s of [-1, 1])
    local(-85.18, 66.9, 2.375, () => {
      let x = s * 4.58
      cyl(x, 2.64, 3.21, 0.106, 5.28, 'solid', metal, 0.067, 12)
      cyl(x, 0.435, 3.21, 0.281, 0.843, 'solid', metal, 0.141, 10)
      cyl(x, 5.36, 3.21, 0.243, 0.642, 'glass', 0xb6ab78, 0.281, 6)
      cyl(x, 5.789, 3.21, 0.393, 0.22, 'solid', metal, 0.049, 6)
      for (let i = 0; i < 6; i++)
        line(
          [x + 0.24 * Math.sin((i * pi) / 3), 5.016, 3.21 + 0.24 * Math.cos((i * pi) / 3)],
          [x + 0.28 * Math.sin((i * pi) / 3), 5.667, 3.21 + 0.28 * Math.cos((i * pi) / 3)],
          0.021,
          'solid',
          metal,
        )
      box(x, 3.31, 3.334, 0.809, 1.42, 0.061, 'solid', 0x14325a)
      for (let y of [2.71, 3.88]) box(x, y, 3.373, 0.646, 0.026, 0.023, 'solid', 0xd3b88c)
      box(x, 3.598, 3.381, 0.331, 0.069, 0.035, 'solid', white)
      box(x, 3.41, 3.381, 0.073, 0.342, 0.035, 'solid', white)
    })
  backdrop(true)
  // Detailed balcony edges and sashes down the long façade south of the rotunda.
  local(-21.422, 164, pi / 2, () => {
    for (let j = -5; j <= 5; j++) {
      let x = j * 4.14
      for (let y of [2, 7.28, 12.56]) {
        box(x, y + 1.79, 0, 2.301, 3.58, 0.142, 'glass', 0x344246)
        sash(x, y, 0.144, 2.313, 3.58, 6, 3)
      }
      box(x - 1.485, 8.928, 0.112, 0.492, 17.846, 0.522, 'brick', 0xc49d79)
    }
    for (let h of [1.09, 6.36, 11.644, 17.411, 18.65])
      box(0, h, 0.218, 49.26, 0.272, 0.733, 'trim', paleStone)
  })
  backdrop(false)
  for (let s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      let z = 110 + 18 * i,
        x = s * 7.347
      cyl(x, 2.41, z, 0.089, 4.824, 'solid', metal, 0.048, 9)
      cyl(x, 4.967, z, 0.187, 0.455, 'glass', 0x9ba3ac, 0.222, 8)
      cyl(x, 5.347, z, 0.299, 0.32, 'solid', metal, 0.022, 8)
      if (i % 2 === 1) box(x - s * 0.48, 3.215, z, 0.817, 1.72, 0.08, 'solid', 0x224987)
    }
  for (let y of [0.09, 0.821])
    for (let s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        box(s * (6.52 + i * 0.92), y, 113.448, 0.129, y > 0.2 ? 0.198 : 0.09, 0.121, 'solid', paleStone)
        if (y < 0.2) cyl(s * (6.52 + i * 0.92), 0.412, 113.448, 0.076, 0.789, 'solid', metal)
      }
  for (let i = 0; i < 3; i++) {
    let z = 282 + i * 4.74
    line([-14, 6.24, z], [14, 6.24, z], 0.022, 'solid', metal)
  }
  // Only the original lawn needs this row to close the view past College.
  // McCaul runs through its east end in the surveyed map. Exclude the wall,
  // panes and coping together, including their reflection and shadow passes.
  backdrop(true)
  for (let i = -5; i <= 5; i++) {
    let z = 338 + Math.abs(i % 3) * 6.52,
      h = 12 + Math.sin(81 * i) * 4.68
    box(i * 8.75, h / 2, z, 8.764, h, 13, 'brick', i % 2 ? 0xc4a385 : 0xa6a39b)
    for (let y = 2; y < h - 1.8; y += 3.574)
      for (let s of [-1, 0, 1]) box(i * 8.75 + 2.53 * s, y, z - 6.58, 1.825, 2.1, 0.24, 'glass', 0x333b47)
    box(i * 8.75, h, z - 6.58, 8.77, 0.412, 0.86, 'trim', grey)
  }
  backdrop(false)
}

// The northeast block of Simcoe Hall, seen between the infill wing and
// the chapel-like tall windows. Dimensions are relative to the front step.
export function simcoeDetails() {
  const door = 0x26312c
  box(0, 2.644, 0.276, 2.698, 3.41, 0.31, 'solid', 0x191e1b)
  for (let s of [-1, 1]) {
    let u = 0.637 * s
    box(u, 2.648, 0.422, 1.252, 3.26, 0.107, 'solid', door)
    for (const [y, h] of [
      [1.43, 0.38],
      [2.283, 1.028],
      [3.57, 1.207],
    ]) {
      box(u, y, 0.496, 0.909, h, 0.077, 'solid', 0x141d19)
      box(u, y, 0.558, 0.748, h - 0.116, 0.073, 'solid', 0x222d29)
      for (let side of [-1, 1]) {
        box(u + 0.455 * side, y, 0.548, 0.054, h + 0.05, 0.082, 'solid', 0x40493c)
        box(u, y + (side * h) / 2, 0.548, 0.95, 0.054, 0.082, 'solid', 0x40493c)
      }
    }
    box(s * 0.12, 2.092, 0.546, 0.108, 0.49, 0.058, 'solid', 0x856a3f)
    cyl(s * 0.12, 2.09, 0.658, 0.023, 0.321, 'solid', 0xc59e65)
    for (let y of [1.935, 2.245]) line([s * 0.12, y, 0.562], [s * 0.12, y, 0.658], 0.021, 'solid', 0x9b7745)
    box(s * 1.337, 2.65, 0.361, 0.115, 3.29, 0.48, 'trim', white)
    for (let x of [3.68, 5.16]) {
      // Stacked stone pilasters and the paired scrolls below the architrave.
      for (let y of [1, 1.32, 1.44, 11.44, 11.56, 12.04, 12.185, 12.451])
        box(s * x, y, 0.547, 1.303, 0.071, 0.598, 'trim', y > 11 ? stone : paleStone)
      for (let j = 0; j < 16; j++) box(s * x, 1.617 + j * 0.611, 0.654, 1.17, 0.012, 0.035, 'trim', 0xbda887)
      for (let k of [-1, 1]) volute(s * x + k * 0.503, 11.798, 1.06, 0.154, k)
      disk(s * x, 13.031, 0.69, 0.236, 0xbeb5a4)
      disk(s * x, 13.031, 0.776, 0.215, paleStone)
    }
    for (let i = 0; i <= 24; i++) {
      const a = i * 0.223
      box(s * a, 15.627 - a * 0.38, 0.818, 0.105, 0.154, 0.29, 'trim', stone, 0, 0, -s * 0.366)
    }
    box(s * 2.878, 14.792, 0.784, 6.153, 0.094, 0.348, 'trim', stone, 0, 0, -s * 0.366)
    // Narrow ornamental rolls flank the central coat of arms.
    volute(s * 0.738, 14.517, 0.826, 0.183, s)
    volute(s * 0.543, 15.038, 0.784, 0.126, -s)
    line([s * 0.691, 14.644, 0.924], [s * 0.521, 15.012, 0.924], 0.066, 'trim', paleStone)
    box(s * 0.613, 14.304, 0.872, 1.014, 0.136, 0.212, 'trim', paleStone)
    cyl(0, 16.42, -0.77, 0.21, 0.113, 'solid', metal)
    // Clusters of small panes are light-coloured against the deep glazing.
    for (let j of [-1, 1]) box(s * 2.02 + j * 0.531, 9.266, 0.369, 0.044, 3.969, 0.064, 'solid', white)
    box(s * 0.354, 9.218, 0.378, 0.053, 3.881, 0.056, 'solid', white)
    for (let k = 1; k < 5; k++) box(s * 2.02, 7.26 + k * 0.792, 0.372, 1.159, 0.053, 0.061, 'solid', white)
  }
  for (let k = 0; k < 6; k++) box(0, 7.296 + k * 0.778, 0.385, 2.114, 0.055, 0.063, 'solid', white)
  for (let k of [0, 1]) arch(0, 11.165, 0.382, 0.975 + k * 0.19, 0.059, 0.061, k ? pale : white)
  box(0, 11.626, 0.392, 0.068, 1.074, 0.077, 'solid', white)
  for (let y of [12.293, 12.642, 13.556, 13.964]) box(0, y, 0.791, 12.17, 0.085, 0.614, 'trim', stone)
  box(0, 4.323, 0.489, 2.637, 0.083, 0.14, 'trim', paleStone)
  arch(0, 4.351, 0.394, 0.715, 0.048, 0.074, paleStone)
  arch(0, 4.355, 0.401, 1.233, 0.069, 0.093, stone)
  // Low-relief heraldic shield. The carved crest is suggested at this scale.
  for (let i = 0; i < 2; i++) {
    const r = 0.443 - i * 0.077
    panel(
      [
        [-r, 15.242],
        [r, 15.242],
        [r, 14.736],
        [0, 14.37],
        [-r, 14.736],
      ],
      0.826 + i * 0.096,
      0.105,
      'trim',
      i ? stone : umber,
    )
  }
  for (let y of [14.89, 15.124]) box(0, y, 1.047, 0.699, 0.072, 0.077, 'trim', 0xb69e81)
  for (let i = -2; i <= 2; i++) disk(i * 0.171, 15.32, 0.871, 0.076, stone)
}
export function loggiaDetails(northEast) {
  // Joints of the timber soffit and the drip line inside the outer moulding.
  for (let k = -24; k <= 24; k++) {
    local(0, 0, k * 0.0212, () => {
      box(0, 11.586, 23.551, 0.026, 0.032, 3.882, 'solid', 0x7b6d5c)
      for (const r of [21.992, 25.021, 25.424])
        box(0, 11.561, r, r * 0.0215, 0.072, 0.062, 'trim', r === 25.021 ? umber : paleStone)
    })
  }
  if (!northEast) return
  // Light, stackable metal chairs set against the flanking walls.
  for (const s of [-1, 1]) {
    local(0, 0, 0.582 * s, () => {
      for (let k of [0, 1]) {
        local(s * 0.278, 23.62 + k * 0.677, s * (1.764 + k * 0.072), () => {
          for (let i of [-1, 1]) {
            for (let j of [-1, 1])
              line([0.236 * i, 0.311, 0.245 * j], [i * 0.199, 0.744, j * 0.197], 0.018, 'solid', 0xacb5b1)
            line([0.199 * i, 0.746, -0.197], [0.194 * i, 1.169, -0.27], 0.019, 'solid', 0xb4b9b9)
          }
          for (let i = -2; i <= 2; i++) box(0, 0.767, i * 0.086, 0.449, 0.031, 0.061, 'solid', 0x89a29c)
          for (let i = 0; i < 3; i++)
            box(0, 1.021 + i * 0.068, -0.25 - i * 0.014, 0.428, 0.049, 0.042, 'solid', 0x92a8a4)
          shadow(0, 0, 0.862, 0.711, 0.319)
        })
      }
    })
  }
}
