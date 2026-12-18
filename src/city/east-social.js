import { curtain, glassEntry, panel } from './curtain.js'
import { wall } from './east-stone.js'

const trim = 0xd8c7a6,
  shade = 0x826a54,
  bronze = 0x453e33
const brick = 0xb06f55,
  metal = 0x525755,
  glass = 0x385050

function masonry(b, f, length, cols, top, front = false) {
  const dx = (length - 1.721) / cols,
    x0 = 0.857 + dx * 0.5
  const n = top > 27 ? 6 : 5
  const y0 = 5.481
  const h = 3.448
  // Long vertical runs of recessed punched windows, with buff tile
  // spandrels. The shorter attic windows sit within the top brick band.
  panel(f, length * 0.5, top * 0.5, 0.057, length, top, brick, 3)
  f.box(length * 0.5, top - 0.151, 0.117, length + 0.172, 0.296, 0.317, trim, 5)
  const end = top > 27 ? 24.347 : 21.112
  f.box(length * 0.5, end + 0.243, 0.102, length + 0.193, 0.177, 0.368, trim, 5)
  for (let j = 0; j < cols; j++) {
    const x = x0 + j * dx,
      w = dx * 0.603
    panel(f, x, 14.201 - (n === 6 ? 0 : 1.528), 0.079, w + 0.087, n * h - 0.114, trim, 15)
    for (const s of [-1, 1]) {
      const X = x + s * (w * 0.5 + 0.069)
      f.box(X, 14.228 - (n === 6 ? 0 : 1.686), 0.12, 0.133, n * h - 0.212, 0.305, s < 0 ? trim : 0xc3b292, 5)
    }
    for (let k = 0; k < n; k++) {
      const y = y0 + k * h
      panel(f, x, y, 0.111, w, 1.959, bronze)
      panel(f, x, y - 0.052, 0.132, w - 0.104, 1.725, glass, 1)
      b.level = 1
      panel(f, x, y - 0.556, 0.154, w, 0.071, metal)
      f.quad(
        [x - w * 0.5, y + 1, 0.243],
        [x + w * 0.5, y + 1, 0.243],
        [x + w * 0.5, y + 0.837, 0.127],
        [x - w * 0.5, y + 0.837, 0.127],
        shade,
      )
      f.quad(
        [x - w * 0.5, y - 0.973, 0.137],
        [x + w * 0.5, y - 0.973, 0.137],
        [x + w * 0.5, y - 1.018, 0.323],
        [x - w * 0.5, y - 1.018, 0.323],
        trim,
        5,
      )
      panel(f, x, y - 1.064, 0.319, w + 0.128, 0.098, shade)
      if (k < n - 1) {
        const y1 = y + h * 0.5
        for (const t of [-1, 0, 1]) panel(f, x, y1 + t * 0.366, 0.11, w, 0.027, 0x978166)
        for (const t of [-1, 1]) panel(f, x + t * 0.173, y1 + t * 0.198, 0.119, 0.025, 0.434, 0x978166)
      }
      b.level = 0
    }
    panel(f, x, end + 1.48, 0.134, w * 0.816, 0.814, glass, 1)
    panel(f, x, end + 1.071, 0.148, w * 0.942, 0.114, shade)
    if (!front) {
      panel(f, x, 2.018, 0.117, w, 2.153, glass, 1)
      b.level = 1
      panel(f, x, 1.568, 0.155, w, 0.076, metal)
      f.box(x, 0.94, 0.186, w + 0.112, 0.154, 0.296, trim, 5)
    }
  }
  f.box(length * 0.5, 0.413, 0.092, length, 0.816, 0.184, shade, 5)
  f.box(length * 0.5, 3.814, 0.117, length + 0.207, 0.224, 0.329, trim, 5)
}
export function socialWork(b, labels) {
  const front = wall(b, 0.55, -734.8, 17, -734.55)
  masonry(b, front, 16.452, 6, 29, true)
  masonry(b, wall(b, 17, -734.55, 17.2, -775.55), 41.002, 16, 29)
  masonry(b, wall(b, -1.2, -775.8, -1.7, -735.75), 40.054, 15, 24.25)
  const back = wall(b, 17.2, -775.55, 1.05, -775.75)
  masonry(b, back, 16.158, 6, 29)
  glassEntry(back, 7.975, 0.107, 0.263, 2.314, 2, { frame: metal })
  const pent = wall(b, 3.5, -744.15, 14.45, -744.1)
  for (let i = 0; i < 8; i++) panel(pent, 1.003 + i * 1.25, 30.916, 0.137, 0.825, 1.926, 0x58534a)
  for (const x of [2.845, 7.284, 12.576]) {
    const wide = x > 10 ? 5.624 : 4.071
    curtain(front, x, 1.912, 0.237, wide, 3.556, x > 10 ? 4 : 3, 1, { frame: bronze, glass })
    for (const s of [-1, 1])
      front.box(x + s * (wide * 0.5 + 0.082), 1.892, 0.267, 0.226, 3.656, 0.295, trim, 5)
    front.box(x, 3.569, 0.25, wide + 0.186, 0.291, 0.357, trim, 5)
  }
  glassEntry(front, 12.566, 0.073, 0.431, 2.459, 2, { frame: metal, mat: bronze, h: 2.358 })
  front.box(12.563, 2.891, 0.591, 5.773, 0.144, 1.346, bronze)
  front.box(12.564, 3.144, 0.947, 5.714, 0.443, 0.162, 0x49443b)
  labels.add(front, 12.561, 3.122, 1.042, 3.094, 0.417, '246 Bloor Street West', 'stone')
  // Small sign and trees on the west half of the Bloor frontage.
  front.box(3.607, 0.146, 1.813, 6.991, 0.289, 2.258, 0xab9f8d, 5)
  front.box(3.607, 0.296, 1.813, 6.672, 0.054, 1.953, 0x826745)
  for (const s of [-1, 1]) {
    front.box(3.591 + s * 0.937, 1.261, 2.543, 0.07, 2.091, 0.058, metal)
  }
  front.box(3.591, 1.526, 2.546, 1.825, 1.729, 0.085, 0xd3d3cf, 5)
  for (const y of [0.839, 1.963, 2.33]) front.box(3.592, y, 2.616, 1.861, 0.041, 0.059, metal)
  labels.add(front, 3.592, 2.15, 2.614, 1.766, 0.321, 'University of Toronto', 'stone')
  labels.add(front, 3.592, 1.615, 2.612, 1.723, 0.301, 'Factor-Inwentash', 'stone')
  labels.add(front, 3.592, 1.277, 2.614, 1.762, 0.278, 'Faculty of Social Work', 'stone')
  front.box(8.043, 0.024, 2.809, 19.351, 0.089, 5.764, 0xb4aea4, 5)
}
