import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { arch } from './masonry.js'
import { wall, strip, both, iron } from './east-stone.js'
import { jackman, flavelle, lawColumns } from './east-access.js'

const fin = 0xd8d2c6,
  mullion = 0x403f3c,
  soffit = 0x645746
const rough = 0xc6b99f,
  trim = 0xe3d9c6,
  shade = 0x998a71,
  base = 0x948773
const sandstone = 0xbc9d73,
  buff = 0xd0bd9e,
  brick = 0x8a503d,
  wood = 0x513421
const grayGlass = 0x3e4b54,
  blueGlass = 0x2c3a44
const pi = Math.PI

// The vertical blades follow the survey's segmented curve. Each short
// length shares its end mullion with the following run. The deeper side
// face and the exposed limestone nose are separate materials.
function blades(b, f, w, n, low, high = 16.074, deep = 0.694, reverse = false) {
  const pitch = w / n,
    h = high - low,
    mid = (high + low) * 0.5
  const faces = [0x293740, 0x374a57, 0x344451, 0x303f49]
  panel(f, w * 0.5, mid, 0.035, w + 0.039, h, mullion)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch,
      v = i * pitch,
      tone = i % 4
    panel(f, u, mid, 0.054, pitch - 0.046, h - 0.105, faces[tone], 14)
    f.box(v, mid, 0.127, 0.209, h, 0.214, 0x343839)
    const s = reverse ? -1 : 1
    const offset = s * 0.114
    f.box(v + offset, mid, deep * 0.5 + 0.169, 0.178, h, deep, tone % 2 ? 0xada796 : 0xb7b1a0, 5)
    panel(f, v + offset, mid, deep + 0.181, 0.179, h - 0.047, fin, 5)
    b.level = 1
    for (const y of [8.015, 11.761])
      if (y > low + 0.31 && y < high) {
        panel(f, u, y, 0.097, pitch, 0.048, mullion)
        const front = deep + 0.188
        panel(f, v + offset, y, front, 0.185, 0.032, 0x554e46)
        for (const side of both) {
          const x = v + offset + side * 0.092
          f.quad(
            [x, y - 0.016, 0.113],
            [x, y - 0.016, front],
            [x, y + 0.016, front],
            [x, y + 0.016, 0.113],
            mullion,
          )
        }
      }
    panel(f, u + 0.203, mid, 0.061, 0.025, h - 0.083, 0x475057)
    b.level = 0
  }
  f.box(w * 0.5, low - 0.021, 0.161, w + 0.164, 0.167, 0.427, mullion)
  f.box(w * 0.5, high + 0.029, 0.119, w + 0.156, 0.123, 0.35, mullion)
}

const curve = [
  [202, -360.25],
  [208.45, -367.8],
  [221.65, -382.25],
  [228.15, -388],
  [233.1, -391.95],
  [237.75, -395.25],
  [244.1, -399.1],
  [254.3, -404.85],
  [259.15, -407.5],
]

function shaft(b, pts, n, detail = false) {
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [u, v] = pts[i],
      w = Math.hypot(u - x, v - z)
    const f = wall(b, x, z, u, v)
    const count = n?.[i - 1] ?? Math.max(1, Math.round(w / 1.49))
    const low = detail && i === 1 ? 3.021 : 4.717
    blades(b, f, w, count, low)
    if (!detail) continue
    if (i > 1 && i < 7) {
      f.box(w * 0.5, 0.37, 0.043, w + 0.039, 0.766, 0.261, shade, 5)
      if (i === 3 || i === 4 || i === 6) {
        const width = w * (i === 3 ? 0.954 : 0.903)
        curtain(f, w * 0.5, 3.401, 0.057, width, 2.51, count, 1, {
          frame: mullion,
          glass: 0x27333a,
          bar: 0.075,
          depth: 0.164,
        })
        f.box(w * 0.5, 2.023, 0.113, width + 0.143, 0.205, 0.285, buff, 5)
      }
      f.box(w * 0.5, 4.601, 0.127, w + 0.092, 0.227, 0.302, base, 5)
    }
  }
}

function lattice(b, f, x, y, v, w, h, n, m, rail = trim, thick = 0.037) {
  panel(f, x, y, v, w, h, blueGlass, 1)
  b.level = 1
  for (let i = 0; i <= n; i++) panel(f, x + (i / n - 0.5) * w, y, v + 0.017, thick, h + 0.037, rail)
  for (let j = 0; j <= m; j++) panel(f, x, y + (j / m - 0.5) * h, v + 0.019, w + 0.044, thick, rail)
  b.level = 0
}

function fanlight(b, f, x, bottom, v, w, h, glazing = trim, stone = buff, arched = true) {
  const radius = w * 0.5,
    rise = w * 0.368,
    sy = bottom + h - rise
  const point = (a) => [x + radius * Math.cos(a), sy + rise * Math.sin(a), v + 0.089]
  for (let k = 0; k < 12; k++) {
    const p = point((k * pi) / 12),
      q = point(((k + 1) * pi) / 12)
    f.tri([x, sy, v + 0.089], p, q, blueGlass, 1)
    b.level = 1
    if (k % 2 === 0) strip(f, x, sy, p[0], p[1], v + 0.107, 0.033, glazing)
    b.level = 0
  }
  arch(f, x, sy, v + 0.18, radius, rise, 0.071, 0.135, glazing, 12)
  if (arched) arch(f, x, sy, v + 0.201, radius + 0.106, rise + 0.099, 0.185, 0.25, stone, 13)
  for (const s of both) {
    const u = x + s * w * 0.25
    lattice(b, f, u, (bottom + sy) * 0.5, v + 0.084, w * 0.5 - 0.054, sy - bottom, 2, 4, glazing)
    f.box(x + s * (radius + 0.051), (sy + bottom) * 0.5, v + 0.116, 0.109, sy - bottom, 0.199, stone, 5)
  }
  f.box(x, (sy + bottom) * 0.5, v + 0.132, 0.102, sy - bottom, 0.162, glazing)
  f.box(x, sy, v + 0.149, w + 0.106, 0.122, 0.164, glazing)
  f.box(x, bottom - 0.097, v + 0.127, w + 0.341, 0.173, 0.353, stone, 5)
}

function libraryWest(b) {
  const segments = [
    [169.276, -382.421, 193.294, -382.257],
    [193.297, -382.262, 193.412, -398.885],
    [193.441, -398.898, 209.231, -398.851],
    [169.498, -426.101, 169.246, -382.438],
  ]
  for (const [x, z, u, v] of segments) {
    const f = wall(b, x, z, u, v),
      w = Math.hypot(u - x, v - z)
    const n = Math.round(w / 1.721)
    f.box(w * 0.5, 1.009, 0.049, w + 0.061, 2.081, 0.239, base, 5)
    curtain(f, w * 0.5, 3.291, 0.074, w - 1.019, 2.557, n, 1, {
      frame: mullion,
      glass: blueGlass,
      bar: 0.118,
    })
    blades(b, f, w, n, 4.714, 12.492, 0.57, true)
    f.box(w * 0.5, 12.516, 0.203, w + 0.176, 0.128, 0.65, fin, 5)
  }
  const north = wall(b, 218.782, -425.839, 169.5, -426.105)
  north.box(24.633, 1.918, 0.079, 49.329, 3.956, 0.259, rough, 2)
  curtain(north, 24.589, 5.982, 0.154, 48.679, 4.041, 26, 1, { frame: mullion, glass: grayGlass })
  const setback = north.local(2.987, 0, -2.001)
  curtain(setback, 17.985, 10.167, 0.178, 35.798, 4.106, 19, 1, { frame: mullion, glass: blueGlass })
  north.box(24.643, 7.943, 0.162, 49.312, 0.263, 0.472, fin, 5)
}

function lawDoor(b, labels) {
  const s = jackman,
    f = frame(b, s.x, s.z, s.a)
  const g = wall(b, 247.943, -402.693, 252.463, -410.511)
  g.box(4.493, 0.695, 0.071, 9.041, 1.422, 0.178, rough, 2)
  g.box(4.489, 1.419, 0.102, 9.044, 0.169, 0.391, trim, 5)
  curtain(g, 4.512, 3.091, 0.094, 8.912, 3.222, 6, 1, { frame: mullion, glass: 0x202a30 })
  const ret = wall(b, 252.453, -410.502, 248.895, -412.704)
  ret.box(2.088, 0.829, 0.057, 4.191, 1.698, 0.182, rough, 2)
  curtain(ret, 2.078, 3.087, 0.059, 4.111, 3.166, 3, 1, { frame: mullion, glass: blueGlass })
  // The concrete parapets fall in line with the actual stair slope.
  for (const sign of both) {
    const x = (s.w * 0.5 - 0.075) * sign
    f.box(x, s.h * 0.5 + 0.473, s.pad * 0.5, 0.293, s.h + 0.995, s.pad + 0.147, fin, 5)
    f.box(x, s.h + 0.953, s.pad * 0.5, 0.333, 0.127, s.pad + 0.063, trim, 5)
    const A = s.pad,
      Z = s.length + 0.077
    const a = 0.142
    for (const k of both) {
      const X = x + a * k
      f.quad([X, 0.015, A], [X, 0.015, Z], [X, 0.982, Z], [X, s.h + 0.986, A], fin, 5)
    }
    f.quad([x - a, s.h + 0.985, A], [x + a, s.h + 0.985, A], [x + a, 0.98, Z], [x - a, 0.98, Z], trim, 5)
    f.box(x, 0.497, Z, 0.297, 1.021, 0.15, fin, 5)
  }
  panel(f, 0, 2.792, 0.075, 2.541, 3.455, 0x1b1f20)
  glassEntry(f, 0, s.h, 0.097, 2.119, 2, { frame: metalGrey, mat: fin, glass: 0x1f292e })
  curtain(f, 0, 3.812, 0.134, 2.146, 0.713, 2, 1, { frame: mullion, glass: grayGlass })
  f.box(0, 4.249, 0.748, 2.92, 0.276, 1.731, metalGrey)
  labels.add(f, 0, 3.837, 1.603, 2.971, 0.484, 'Jackman Law Building', 'stone')
  f.box(0, 3.83, 1.527, 3.028, 0.533, 0.106, soffit)
  f.box(-6.427, 0.662, 10.189, 7.331, 1.404, 0.524, rough, 2)
  f.box(-6.427, 1.407, 10.187, 7.475, 0.155, 0.622, fin, 5)
  labels.add(f, -6.431, 1.048, 10.464, 6.951, 0.481, 'JACKMAN LAW BUILDING', 'stone')
  // The underside of the cantilever connects the curved glass wall to
  // the masonry in the change of angle over the east entrance.
  const A = [259.15, 4.661, -407.5],
    C = [244.1, 4.661, -399.1],
    D = [242.471, 4.661, -416.92]
  const E = [249.337, 4.661, -413.247]
  b.quad(A, C, D, E, soffit, 10)
  const side = wall(b, 259.15, -407.5, 246.281, -415.04)
  blades(b, side, 14.902, 10, 4.694, 16.069, 0.407, true)
  side.box(7.445, 4.487, -0.053, 15.052, 0.313, 0.487, metalGrey)
  for (let i = 0; i < 5; i++)
    for (const x of [-6.981, -3.187]) {
      f.box(x, 4.628, 6.148 + i * 0.692, 0.124, 0.041, 0.123, 0xf8e5b6, 6)
    }
}
const metalGrey = 0x66594b

export function jackmanLaw(b, labels) {
  shaft(b, curve, [6, 12, 5, 4, 4, 5, 7, 3], true)
  const cap = [
    [215.2, -380.35],
    [220.6, -385.9],
    [226.3, -390.95],
    [233.35, -396.25],
    [239.5, -400.25],
  ]
  for (let i = 1; i < cap.length; i++) {
    const [x, z] = cap[i - 1],
      [u, v] = cap[i],
      w = Math.hypot(u - x, v - z)
    const f = wall(b, x, z, u, v)
    curtain(f, w * 0.5, 18.031, 0.096, w, 3.844, Math.ceil(w / 1.473), 1, {
      frame: metalGrey,
      glass: grayGlass,
      bar: 0.096,
    })
  }
  // South tip and the west return beside the pedestrian path.
  const tip = wall(b, 190.15, -369.7, 202, -360.25)
  blades(b, tip, 15.141, 9, 3.16, 16.062, 0.679, true)
  const lobby = wall(b, 196.25, -377.35, 208.45, -367.8)
  curtain(lobby, 7.749, 1.551, 0.071, 15.252, 3.058, 9, 1, { frame: mullion, glass: blueGlass })
  glassEntry(lobby, 7.743, 0.061, 0.261, 3.884, 4, { frame: mullion, mat: fin })
  const inner = wall(b, 209.711, -394.349, 190.153, -369.713)
  blades(b, inner, 31.393, 19, 3.047, 16.091, 0.453)
  curtain(inner, 10.745, 1.494, 0.115, 21.445, 2.994, 13, 1, { frame: mullion, glass: blueGlass })
  libraryWest(b)
  lawDoor(b, labels)
}

function sash(b, f, x, y, v, w, h, head = true) {
  lattice(b, f, x, y, v + 0.068, w, h, 3, 6)
  f.box(x, y, v + 0.117, w + 0.061, 0.106, 0.118, trim, 5)
  f.box(x, y - h * 0.5 - 0.078, v + 0.098, w + 0.291, 0.133, 0.283, buff, 5)
  for (const d of both) f.box(x + d * (w * 0.5 + 0.039), y, v + 0.106, 0.081, h + 0.093, 0.125, trim, 5)
  if (head) {
    const low = y + h * 0.5 + 0.059
    f.quad(
      [x - w * 0.5 - 0.085, low, v + 0.132],
      [x + w * 0.5 + 0.085, low, v + 0.132],
      [x + w * 0.5 + 0.325, low + 0.417, v + 0.132],
      [x - w * 0.5 - 0.325, low + 0.417, v + 0.132],
      buff,
      5,
    )
    b.level = 1
    for (const a of both) strip(f, x + a * 0.274, low, x + a * 0.352, low + 0.415, v + 0.142, 0.021, shade)
    b.level = 0
    f.box(x, low + 0.194, v + 0.147, 0.293, 0.476, 0.134, sandstone, 5)
  }
}

function porticoCapital(b, f, x, d) {
  // Dark bronze-coloured foliage and a pale abacus over each of the
  // four smooth shafts. The old survey cylinders start 4.6 m too high.
  f.box(x, 0.178, d, 1.134, 0.308, 1.134, base, 5)
  f.post(x, 0.339, d, 0.554, 0.129, trim, 0.509, 12, 5)
  f.post(x, 0.461, d, 0.496, 10.645, trim, 0.414, 14, 5)
  f.post(x, 11.106, d, 0.47, 0.734, 0x665a48, 0.667, 10, 5)
  f.post(x, 11.058, d, 0.493, 0.114, buff, 0.493, 10, 5)
  f.box(x, 11.96, d, 1.363, 0.247, 1.35, trim, 5)
  b.level = 1
  for (let j = 0; j < 8; j++) {
    const g = f.local(x, 0, d, (j * pi) / 4)
    g.quad(
      [-0.127, 11.189, 0.463],
      [0.127, 11.189, 0.463],
      [0.197, 11.679, 0.624],
      [0, 11.848, 0.708],
      j % 2 ? shade : base,
      5,
    )
    g.tri([-0.127, 11.189, 0.463], [0, 11.848, 0.708], [-0.198, 11.679, 0.626], base, 5)
    g.tri([-0.122, 11.395, 0.638], [0, 11.224, 0.553], [0.148, 11.402, 0.651], sandstone, 5)
  }
  b.level = 0
}

function crest(b, f, u, y, z, w, rise) {
  const r = w * 0.5
  f.tri([u - r, y, z + 0.049], [u + r, y, z + 0.049], [u, y + rise, z + 0.049], brick, 3)
  for (const s of both) {
    strip(f, u, y + rise + 0.062, u + s * r, y + 0.064, z + 0.265, 0.325, trim, 5)
    strip(f, u, y + rise - 0.214, u + s * r, y - 0.207, z + 0.168, 0.113, shade, 5)
    const n = Math.round(w * 1.762)
    b.level = 1
    for (let i = 0; i < n; i++) {
      const d = (i + 0.5) / n
      panel(f, u + s * d * r, y + rise * (1 - d) - 0.211, z + 0.198, 0.105, 0.141, trim, 5)
    }
    b.level = 0
  }
  f.box(u, y, z + 0.106, w + 0.193, 0.176, 0.411, trim, 5)
}

function entablature(b, f, u, y, w, v) {
  f.box(u, y - 0.926, v + 0.044, w, 1.692, 0.322, trim, 5)
  f.box(u, y - 1.556, v + 0.123, w + 0.144, 0.128, 0.447, shade, 5)
  f.box(u, y - 1.393, v + 0.164, w + 0.224, 0.124, 0.572, trim, 5)
  f.box(u, y - 0.556, v + 0.09, w + 0.091, 0.123, 0.357, buff, 5)
  f.box(u, y - 0.145, v + 0.15, w + 0.432, 0.314, 0.634, trim, 5)
  const count = Math.round(w / 0.317)
  b.level = 1
  for (let i = 0; i < count; i++)
    panel(f, u + (i / (count - 1) - 0.5) * w, y - 0.411, v + 0.334, 0.126, 0.128, shade, 5)
  b.level = 0
}

function flue(f, u, z, y, w, h) {
  f.box(u, y + h * 0.5, z, w, h, w * 0.853, brick, 3)
  f.box(u, y + h - 0.591, z, w + 0.079, 0.138, w * 0.924, shade, 5)
  f.box(u, y + h - 0.221, z, w + 0.241, 0.309, w * 0.943, brick, 3)
  f.box(u, y + h, z, w + 0.361, 0.167, w + 0.139, buff, 5)
  f.post(u, y + h + 0.079, z, 0.287, 0.352, 0x865038, 0.278, 8, 3)
}

function northPortico(b, labels) {
  const g = frame(b, flavelle.x, flavelle.z, flavelle.a)
  // The doorway is at grade. Replace the bottom wall exposed by the
  // clipped porch with a closed brick back and a solid return.
  g.box(0, 2.347, -0.157, 11.212, 4.747, 0.446, brick, 3)
  g.box(-5.451, 2.284, -0.768, 0.228, 4.691, 1.664, brick, 3)
  g.box(0, 0.048, 1.931, 11.881, 0.103, 4.438, 0xbab1a2, 11)
  for (const x of lawColumns) porticoCapital(b, g, x, 2.997)
  entablature(b, g, 0, 13.779, 11.316, 3.574)
  crest(b, g, 0, 13.832, 3.602, 11.353, 3.633)
  for (const s of both) {
    const end = g.local(s * 5.555, 0, 1.772, s * pi * 0.5)
    entablature(b, end, 0, 13.783, 3.679, 0.034)
    g.box(s * 5.424, 11.964, 0.363, 0.616, 0.387, 0.648, trim, 5)
  }
  const rad = 1.26,
    half = (y) => [rad * Math.cos(y), 14.622 + 0.946 * Math.sin(y), 3.722]
  for (let i = 0; i < 12; i++)
    g.tri([0, 14.621, 3.721], half((i * pi) / 12), half(((i + 1) * pi) / 12), blueGlass, 1)
  g.box(0, 14.621, 3.759, 2.739, 0.137, 0.138, buff, 5)
  arch(g, 0, 14.599, 3.821, rad, 0.953, 0.121, 0.146, buff, 12)
  for (const x of [-3.516, 0, 3.516]) {
    sash(b, g, x, 9.233, 0.093, 1.411, 3.348, false)
    if (x) sash(b, g, x, 2.687, 0.105, 1.516, 3.964)
  }
  for (const x of [8.203, 17.929]) {
    sash(b, g, x, 9.398, 0.047, 1.346, 3.224, false)
    sash(b, g, x, 2.733, 0.028, 1.411, 3.957)
  }
  const bay = wall(b, 237.842, -442.192, 232.641, -445.104)
  bay.box(2.979, 2.451, 0.068, 5.993, 4.932, 0.311, brick, 3)
  bay.box(2.979, 9.091, -0.757, 5.995, 8.912, 1.839, brick, 3)
  for (const s of both) bay.box(2.98 + s * 2.012, 9.172, 0.196, 0.726, 7.748, 0.395, sandstone, 5)
  fanlight(b, bay, 2.981, 5.317, 0.234, 2.897, 7.437, trim, sandstone)
  bay.box(2.98, 5.021, 0.178, 6.202, 0.353, 0.621, shade, 5)
  crest(b, bay, 2.984, 13.439, 0.281, 6.347, 2.056)
  for (const side of both) {
    bay.quad(
      [2.984 + side * 3.158, 13.551, 0.398],
      [2.984, 15.625, 0.398],
      [2.984, 15.625, -4.004],
      [2.984 + side * 3.158, 13.551, -4.004],
      grayGlass,
      4,
    )
  }
  bay.box(2.972, 13.249, -0.041, 6.394, 0.266, 0.811, trim, 5)
  // Deep red timber leaves, glazed sidelights and carved door surround.
  panel(g, 0, 1.82, 0.171, 3.105, 3.602, wood, 10)
  for (const s of both) {
    g.box(0.486 * s, 1.423, 0.227, 0.943, 2.743, 0.165, wood, 10)
    for (const y of [0.693, 1.964])
      panel(g, 0.486 * s, y, 0.322, 0.727, y === 0.693 ? 0.941 : 1.167, 0x40281c, 10)
    lattice(b, g, 1.236 * s, 1.407, 0.221, 0.426, 2.581, 1, 5)
    g.box(1.568 * s, 1.675, 0.207, 0.21, 3.446, 0.33, sandstone, 5)
    g.box(0.099 * s, 1.188, 0.392, 0.047, 0.39, 0.11, shade)
    g.box(1.867 * s, 3.243, 0.311, 0.295, 0.719, 0.271, soffit)
    g.box(1.868 * s, 3.242, 0.469, 0.191, 0.521, 0.149, 0xffe6ac, 6)
  }
  lattice(b, g, 0, 3.071, 0.239, 2.852, 0.454, 7, 1)
  g.box(0, 3.628, 0.211, 3.657, 0.412, 0.547, shade, 5)
  g.box(0, 3.874, 0.234, 3.71, 0.121, 0.601, buff, 5)
  arch(g, 0, 3.894, 0.479, 1.541, 0.674, 0.212, 0.269, sandstone, 14)
  g.line([0, 4.077, 0.174], [0, 4.077, 0.515], 0.427, shade, 0.387, 8, 5)
  labels.add(g, 0, 3.609, 0.502, 2.466, 0.284, 'Flavelle House', 'stone')
  // Four compact containers beside the portico, keeping the walking
  // line to the door and all gaps between columns clear.
  for (const x of lawColumns) {
    g.post(x, 0.049, 3.816, 0.291, 0.496, base, 0.368, 7, 5)
    g.post(x, 0.509, 3.822, 0.384, 0.242, 0x4b592e, 0.185, 9)
  }
  for (const [x, d, y, h] of [
    [-2.58, -1.694, 15.743, 2.332],
    [3.026, -2.221, 15.416, 3.116],
    [10.731, -2.056, 15.688, 2.042],
    [17.832, -2.811, 14.37, 3.871],
  ])
    flue(g, x, d, 13.216, 1.077, h + y - 13.216)
}

function flank(b, f, w, n) {
  const step = w / n
  f.box(w * 0.5, 1.003, 0.065, w + 0.101, 2.023, 0.244, base, 5)
  f.box(w * 0.5, 2.022, 0.109, w + 0.138, 0.211, 0.441, sandstone, 5)
  for (let j = 0; j < n; j++) fanlight(b, f, (j + 0.5) * step, 2.088, 0.086, step * 0.691, 4.342)
  f.box(w * 0.5, 6.899, 0.084, w + 0.083, 0.252, 0.477, sandstone, 5)
  f.box(w * 0.5, 7.319, 0.107, w + 0.157, 0.623, 0.575, brick, 3)
  f.box(w * 0.5, 7.734, 0.106, w + 0.305, 0.247, 0.614, shade, 5)
  f.box(w * 0.5, 9.803, 0.108, w + 0.198, 0.181, 0.486, sandstone, 5)
}

function manor(b, f, w, n) {
  const pitch = w / n
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5)
    sash(b, f, x, 2.918, 0.043, 1.497, 3.663)
    sash(b, f, x, 9.121, 0.058, 1.407, 3.417, false)
  }
  f.box(w * 0.5, 0.373, 0.101, w + 0.104, 0.783, 0.304, base, 5)
  f.box(w * 0.5, 5.994, 0.105, w + 0.046, 0.168, 0.355, buff, 5)
  f.box(w * 0.5, 12.977, 0.102, w + 0.071, 0.156, 0.287, trim, 5)
  f.box(w * 0.5, 13.563, 0.106, w + 0.178, 0.471, 0.564, trim, 5)
}

export function flavelleHouse(b, labels) {
  northPortico(b, labels)
  // Arched windows of the low brick reading room beside the new glass link.
  flank(b, wall(b, 254.3, -414.65, 259.25, -423.5), 10.128, 4)
  flank(b, wall(b, 259.25, -423.5, 252.1, -427.5), 8.192, 3)
  flank(b, wall(b, 245.259, -419.603, 254.304, -414.675), 10.293, 4)
  const cheek = wall(b, 253.451, -429.898, 250.795, -431.334)
  sash(b, cheek, 1.472, 4.021, 0.174, 1.761, 4.217)
  const g = wall(b, 250.801, -431.347, 253.45, -429.9)
  fanlight(b, g, 1.511, 1.338, 0.087, 1.53, 4.31)
  const north = wall(b, 229.626, -454.801, 217.614, -454.909)
  manor(b, north, 4.376, 1)
  const end = north.local(7.763, 0, 2.844)
  manor(b, end.local(-3.49, 0, 0), 6.836, 2)
  crest(b, north, 6.046, 13.791, 0.033, 12.101, 3.618)
  manor(b, wall(b, 229.486, -444.892, 229.616, -454.785), 9.886, 3)
  manor(b, wall(b, 217.61, -454.894, 217.431, -440.542), 14.362, 4)
  manor(b, wall(b, 217.453, -440.482, 211.015, -440.517), 6.43, 2)
  manor(b, wall(b, 210.982, -440.564, 210.922, -428.554), 11.982, 3)
  manor(b, wall(b, 210.921, -428.544, 228.415, -428.588), 17.45, 5)
}
