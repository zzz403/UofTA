// An original pair of campus running shoes. Construct the right shoe in
// millimetres, with +X on the outside and -Z towards the toe. The other
// foot shares its buffers and material. All trim is part of this one draw.
import * as T from 'three'

export const ankleHeight = 0.108
const tau = Math.PI * 2
const navy = 0x192f50,
  cobalt = 0x285285,
  ink = 0x101c2b,
  chalk = 0xe2e4d9,
  lime = 0xc5df43
const mix = (a, b, t) => a + (b - a) * t

// Length, half width, top, welt, lateral offset. The toe curves towards
// the big toe, with a narrower waist on the medial side of the shoe.
const last = [
  [-81, 2, 81, 53, 1],
  [-78, 20, 95, 52, 1],
  [-69, 34, 111, 50, 1],
  [-53, 42, 117, 47, 0],
  [-32, 45, 111, 44, 0],
  [-12, 45, 107, 42, 1],
  [8, 45, 114, 41, 2],
  [26, 45, 124, 41, 4],
  [45, 46, 120, 40, 5],
  [67, 47, 112, 38, 5],
  [89, 50, 99, 36, 4],
  [109, 55, 87, 33, 1],
  [129, 59, 79, 31, -1],
  [148, 60, 74, 30, -3],
  [164, 59, 71, 30, -5],
  [180, 54, 68, 31, -7],
  [194, 45, 64, 34, -9],
  [205, 34, 59, 37, -10],
  [212, 23, 55, 40, -11],
  [216, 12, 50, 42, -12],
  [217.5, 1, 45, 44, -12],
]
function at(f) {
  let i = 1
  while (i < last.length - 1 && f > last[i][0]) i++
  const a = last[i - 1],
    b = last[i],
    t = (f - a[0]) / (b[0] - a[0])
  return [mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t), mix(a[4], b[4], t)]
}
// u runs from the instep (-1) over the tongue (0) to the outside (+1).
function upper(f, u, r = 0) {
  const [w, h, l, x] = at(f)
  const k = Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.32), 0.535)
  return [x + u * (w + r), l + (h - l + r) * k, -f]
}

export function trainerGeometry() {
  const pos = [],
    color = [],
    tri = [],
    colors = new Map()
  function vertex([x, y, z], tint, shade = 1) {
    let c = colors.get(tint)
    if (!c) {
      c = new T.Color(tint)
      colors.set(tint, c)
    }
    pos.push(x * 0.001, y * 0.001 - ankleHeight, z * 0.001)
    color.push(c.r * shade, c.g * shade, c.b * shade)
  }
  function grid(n, m, tint, point, shade) {
    const from = pos.length / 3
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m
        vertex(point(u, v, i, j), tint, shade ? shade(u, v) : 1)
        if (!i || !j) continue
        const d = from + j * (n + 1) + i,
          a = d - n - 2
        tri.push(a, a + 1, d, a, d, d - 1)
      }
  }
  function path(points, r, tint, flat = 1, count = 6) {
    const p = points.map((a) => new T.Vector3(...a))
    const t = new T.Vector3(),
      n = new T.Vector3(),
      b = new T.Vector3()
    grid(
      count,
      p.length - 1,
      tint,
      (u, v, i, j) => {
        if (!i) {
          t.subVectors(p[Math.min(p.length - 1, j + 1)], p[Math.max(0, j - 1)]).normalize()
          n.set(t.z, 0, -t.x).normalize()
          b.crossVectors(n, t)
        }
        const a = r * Math.cos(u * tau),
          c = r * flat * Math.sin(u * tau)
        return [p[j].x + a * n.x + c * b.x, p[j].y + c * b.y, p[j].z + a * n.z + c * b.z]
      },
      (u) => 0.84 + 0.16 * Math.sin(tau * u),
    )
  }

  // Rockered, layered rubber outsole. The front lip rolls over the toe.
  const edge = []
  for (const sign of [1, -1]) {
    for (let k = 0; k < last.length; k++) {
      const [f, w, , h, x] = last[sign === 1 ? k : last.length - 1 - k]
      const rise = Math.max(0, (f - 147) / 70) ** 2 * 16 + Math.max(0, (-f - 46) / 35) ** 2 * 10
      edge.push([x, sign * (w + 3.7), f, h, rise])
    }
  }
  edge.push(edge[0])
  const sole = [
    [0, -2.2, ink],
    [0.115, 1.5, ink],
    [0.22, 1.5, 0xa5ada9],
    [0.28, 1.9, chalk],
    [0.38, 3.8, 0xd5d5c4],
    [0.81, 1.8, 0xece9d9],
    [0.94, 0.55, 0x94a1a3],
    [1.035, -1.8],
  ]
  for (let k = 0; k < sole.length - 1; k++) {
    grid(
      edge.length - 1,
      1,
      sole[k][2],
      (u, v, i, j) => {
        const [x, w, f, h, rise] = edge[i],
          [a, b] = sole[k + j]
        return [x + w + b * Math.sign(w), mix(rise, h, a), -f - (f - 61) * (0.027 + b * 0.008)]
      },
      (u, v) => 0.74 + 0.25 * v,
    )
  }
  grid(1, last.length - 1, ink, (u, v, i, j) => {
    const [x, w, f, , rise] = edge[j]
    return [x + (i * 2 - 1) * (w - 2), rise, -f - (f - 61) * 0.01]
  })
  // Toe mesh and quarter panels, with occlusion along the foxing.
  grid(
    22,
    last.length - 1,
    0xc2cbd1,
    (u, v, i, j) => upper(last[j][0], Math.sin((u - 0.5) * Math.PI)),
    (u, v) => (0.5 + 0.5 * Math.sin(u * Math.PI)) * (v > 0.37 && v < 0.65 ? 0.73 : 0.97),
  )
  for (const s of [-1, 1]) {
    const skin = (a, b, u0, u1, raise, tint, n = 8, m = 3) => {
      grid(
        m,
        n,
        tint,
        (u, v) => upper(mix(a, b, v), s * mix(u0(v), u1(v), u), raise),
        (u) => 1 - 0.25 * u,
      )
    }
    // Heel counter, layered suede wings and the reflective quarter.
    skin(
      -80,
      79,
      (v) => 0.42 + 0.29 * v,
      (v) => 0.995,
      1.9,
      navy,
      11,
    )
    skin(
      -60,
      65,
      (v) => 0.76 - 0.15 * Math.sin(Math.PI * v),
      (v) => 0.98,
      3.1,
      cobalt,
    )
    skin(
      15,
      162,
      (v) => 0.64 - 0.13 * Math.sin(v * Math.PI),
      (v) => 0.95 + 0.04 * v,
      1.8,
      0x80909d,
      10,
    )
    for (const [f, tint] of [
      [39, chalk],
      [58, navy],
      [77, cobalt],
    ]) {
      grid(2, 5, tint, (u, v) => upper(f + v * 31 + u * 12, s * (0.966 - 0.433 * v), 3.56))
    }
    // Reinforced eyestay follows the instep; two exposed edges catch light.
    skin(
      16,
      151,
      (v) => 0.344 + 0.13 * v,
      (v) => 0.587 + 0.19 * v,
      4.48,
      navy,
      13,
    )
    skin(
      18,
      147,
      (v) => 0.534 + 0.139 * v,
      (v) => 0.574 + 0.14 * v,
      4.96,
      0x6380a1,
      12,
      1,
    )
    skin(
      16,
      149,
      (v) => 0.34 + 0.13 * v,
      (v) => 0.373 + 0.13 * v,
      5.02,
      0x91a7b0,
      12,
      1,
    )
    skin(
      40,
      48,
      () => 0.599,
      () => 0.938,
      5.2,
      lime,
      2,
    )
  }
  // A curved cap leaves the centre of the vamp exposed.
  const curve = (u) => 188 - 47 * u * u
  grid(22, 6, navy, (u, v) => upper(mix(curve(u * 2 - 1), 217.4, v), Math.sin((u - 0.5) * Math.PI), 2.92))
  grid(24, 2, 0x59718b, (u, v) => upper(curve(u * 2 - 1) + v * 4, Math.sin((u - 0.5) * Math.PI), 3.82))
  grid(24, 1, 0x2e4f7f, (u, v) => upper(curve(u * 2 - 1) + 4 + v * 9, Math.sin((u - 0.5) * Math.PI), 3.43))
  for (let j = 0; j < 22; j++) {
    grid(1, 1, 0xa4b0c2, (u, v) => {
      const s = 0.06 + (0.88 * (j + u * 0.59)) / 22
      return upper(curve(s * 2 - 1) + 6 + v * 1.4, Math.sin((s - 0.5) * Math.PI), 4.36)
    })
  }
  // Perforations follow the surface, so the holes stay put from all views.
  for (let j = 0; j < 5; j++)
    for (let i = -5; i <= 5; i++) {
      const f = 146 + j * 8.3 - (8 * Math.abs(i)) / 5,
        u = i * 0.137 + (j % 2) * 0.056
      if (Math.abs(i) === 5 && j === 4) continue
      grid(5, 1, 0x687787, (a, v) =>
        upper(f + v * 1.4 * Math.sin(tau * a), u + 0.025 * v * Math.cos(tau * a), 0.71),
      )
    }

  // Padded tongue and collar; the sock extends into the recessed opening.
  grid(
    10,
    14,
    0x1e3451,
    (u, v) => upper(7 + 137 * v, (2 * u - 1) * (0.36 + 0.128 * v), 5.83),
    (u) => 0.8 + 0.14 * Math.sin(Math.PI * u),
  )
  grid(16, 6, ink, (u, v) => upper(-76 + 91 * v, (u * 2 - 1) * 0.76, 4.5))
  for (let k = 0; k < 3; k++) {
    grid(28, 3, [0x203857, 0x718496, ink][k], (u, v) => {
      const a = u * tau,
        f = (k + v) / 3
      const d = -14 + (61 - 18 * f) * Math.sin(a)
      return [
        (45 - 12 * f) * Math.cos(a),
        113 + 13 * Math.sin(f * Math.PI) + Math.max(0, d) * 0.23 - 14 * f,
        -d,
      ]
    })
  }
  // Wrap the rear counter up under the collar and sew a small doubled loop
  // over the seam. The back of the shoe is visible as the knee folds up.
  grid(
    18,
    5,
    navy,
    (u, v) => {
      const a = (u - 0.5) * Math.PI
      return [(45 + 2 * v) * Math.sin(a), 52 + 62 * v, 10 + (71 - 3 * v) * Math.cos(a)]
    },
    (u, v) => 0.65 + 0.35 * v,
  )
  grid(12, 2, 0x647a8b, (u, v) => {
    const a = (u - 0.5) * 2
    return [46 * Math.sin(a), 80 + 3 * v, 11 + 71 * Math.cos(a)]
  })
  const pull = [
    [74, 81],
    [108, 80],
    [129, 84],
    [135, 81],
    [136, 75],
    [133, 71],
    [121, 69],
    [111, 70],
  ]
  for (const [width, tint, offset] of [
    [8, cobalt, 0],
    [3, lime, 1],
  ]) {
    grid(
      3,
      pull.length - 1,
      tint,
      (u, v, i, j) => {
        const [y, z] = pull[j]
        return [width * (2 * u - 1), y + offset * Math.sin(Math.PI * v), z + offset * Math.cos(Math.PI * v)]
      },
      (u, v) => 0.67 + 0.33 * Math.sin(Math.PI * v),
    )
  }
  // Six pairs of eyelets and raised, alternating crosses in flat braid.
  const eye = (j, s) => [47 + j * 16.4, s * (0.46 + 0.018 * j)]
  for (let j = 0; j < 6; j++)
    for (const s of [-1, 1]) {
      const [f, u] = eye(j, s)
      grid(8, 2, 0x88959b, (t, v) =>
        upper(f + Math.cos(t * tau) * (2 + 3 * v), u + Math.sin(t * tau) * (0.041 + 0.056 * v), 6.71 - v),
      )
      grid(7, 1, ink, (t, v) =>
        upper(f + Math.cos(t * tau) * v * 2.7, u + Math.sin(t * tau) * 0.054 * v, 6.72),
      )
      if (j === 5) continue
      const [g, w] = eye(j + 1, -s)
      const cord = []
      for (let i = 0; i <= 8; i++) {
        const t = i / 8
        cord.push(upper(mix(f, g, t), mix(u, w, t), 7.11 + Math.sin(Math.PI * t) * (s > 0 ? 7.6 : 3.18)))
      }
      path(cord, 3.14, s > 0 ? 0xf0efe5 : 0xc9d1d1, 0.63)
    }
  path(
    Array.from({ length: 11 }, (_, i) => upper(129.3, (i - 5) * 0.108, 8.37)),
    3.04,
    chalk,
    0.67,
  )
  // The little race-tape flashes match the clock and the wristwatch.
  grid(8, 3, cobalt, (u, v) => upper(20 + 22 * v, (u - 0.5) * 0.638, 8.11))
  for (const dx of [-0.095, 0.076]) {
    grid(2, 3, lime, (u, v) => upper(25 + 12 * v, dx + (u - 0.5) * 0.1 + (0.5 - v) * 0.117, 9.12))
  }
  // Laces tied against the sides of the tongue. Keep the instep readable.
  path(
    Array.from({ length: 13 }, (_, i) =>
      upper(
        48 - 4.6 * Math.sin((i * Math.PI) / 12),
        (i - 6) * 0.077,
        10.4 + Math.sin((i * Math.PI) / 12) * 4.6,
      ),
    ),
    3.02,
    chalk,
    0.68,
  )
  path(
    [
      [38, -0.04],
      [41, -0.01],
      [45, 0.014],
      [48, 0.061],
      [52, 0.043],
    ].map(([f, u], i) => upper(f, u, 13.5 + 5.1 * Math.sin((i * Math.PI) / 4))),
    2.66,
    0xd9d3c3,
    0.75,
  )
  for (const s of [-1, 1]) {
    const points = [
      [48, 0.45],
      [45, 0.61],
      [36, 0.805],
      [26, 0.86],
      [27, 0.71],
      [37, 0.5],
      [46, 0.39],
      [55, 0.53],
      [58, 0.74],
    ]
    path(
      points.map(([f, u], i) => upper(f, s * u, 8.4 + Math.sin((i * Math.PI) / 8) * 7.5)),
      2.93,
      chalk,
      0.82,
    )
    path(
      [
        [58, 0.74],
        [63, 0.83],
        [69, 0.887],
      ].map(([f, u]) => upper(f, s * u, 8.24)),
      2.35,
      0xd3e33e,
      0.76,
    )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return g
}
