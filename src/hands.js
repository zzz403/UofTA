// Coordinates for the right hand are in the first-person camera frame.
// Thumb up (+Y), curled fingers toward the palm (-X), forearm toward the eye (+Z).
// The two poses have distinct joint positions. Blend skin over the joints once
// on load so neither hand has seams between separate cylinders and spheres.
import * as T from 'three'
const V = T.Vector3

const bright = new T.Color(0xca8865),
  flush = new T.Color(0xbd6e58)
export function sculpt(group, low, high, step = 0.013) {
  const [X, Y, Z] = low
  const [w, h, d] = high.map((t, i) => Math.ceil((t - low[i]) / step))
  const layer = w * h,
    size = layer * d
  const field = new Float32Array(size).fill(0.45)
  function segment(p, q, scale = [1, 1, 1], blend = 0.035) {
    const [ax, ay, az, r] = p,
      [bx, by, bz, s] = q
    const [sx, sy, sz] = scale
    const u = (bx - ax) / sx,
      v = (by - ay) / sy,
      f = (bz - az) / sz
    const inv = 1 / (0.0000001 + u * u + v * v + f * f),
      reach = Math.max(r, s) + blend + 0.069
    const from = [0, 1, 2].map((i) =>
      Math.max(0, Math.floor((Math.min(p[i], q[i]) - reach * scale[i] - low[i]) / step)),
    )
    const to = [0, 1, 2].map((i) =>
      Math.min([w, h, d][i], Math.ceil((Math.max(p[i], q[i]) + reach * scale[i] - low[i]) / step)),
    )
    for (let k = from[2]; k < to[2]; k++) {
      let z = (Z + k * step - az) / sz
      for (let j = from[1]; j < to[1]; j++) {
        let y = (Y + j * step - ay) / sy
        for (let i = from[0], n = k * layer + j * w + i; i < to[0]; i++, n++) {
          let x = (X + i * step - ax) / sx
          let t = Math.max(0, Math.min(1, (x * u + y * v + z * f) * inv))
          let delta = Math.sqrt((x - u * t) ** 2 + (y - v * t) ** 2 + (z - f * t) ** 2) - (r + (s - r) * t)
          let g = field[n],
            a = Math.max(blend - Math.abs(delta - g), 0)
          field[n] = Math.min(delta, g) - (a * a) / (4 * blend)
        }
      }
    }
  }
  function chain(points, blend = 0.021, scale) {
    for (let i = 1; i < points.length; i++) segment(points[i - 1], points[i], scale, blend)
  }
  // One vertex per intersected lattice cell, positioned at the mean of
  // signed-distance edge crossings. Adjacent cells share their normals.
  function surface(caseCut = false) {
    if (caseCut) {
      // Contact patch where the fingers press against the rounded phone edges.
      for (let k = 0; k < d; k++)
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let n = k * layer + j * w + i
            if (field[n] > 0.037) continue
            let x = Math.abs(X + step * i) - 0.493,
              y = Math.abs(Y + step * j) - 1.028,
              z = Math.abs(Z + step * k - 0.019) - 0.029
            let box =
              Math.sqrt(Math.max(x, 0) ** 2 + Math.max(y, 0) ** 2 + Math.max(z, 0) ** 2) +
              Math.min(0, Math.max(x, y, z)) -
              0.044
            const a = Math.max(0.027 - Math.abs(-box - field[n]), 0)
            field[n] = Math.max(field[n], -box) + (a * a) / 0.108
          }
    }
    const pos = [],
      idx = [],
      rgb = [],
      cells = new Int32Array(size).fill(-1)
    const off = [0, 1, w, w + 1, layer, layer + 1, layer + w, layer + w + 1],
      axes = [1, w, layer]
    const edges = []
    for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) if (!(a & (1 << b))) edges.push([a, b])
    for (let k = 1; k < d - 1; k++)
      for (let j = 1; j < h - 1; j++)
        for (let i = 1; i < w - 1; i++) {
          let n = k * layer + j * w + i
          if (Math.abs(field[n]) > step * 2.78) continue
          let count = 0,
            x = 0,
            y = 0,
            z = 0
          for (let [start, axis] of edges) {
            let p = n + off[start],
              a = field[p],
              b = field[p + axes[axis]]
            if (a < 0 === b < 0) continue
            let t = a / (a - b)
            x += (start & 1) + (axis === 0 ? t : 0)
            y += ((start >> 1) & 1) + (axis === 1 ? t : 0)
            z += ((start >> 2) & 1) + (axis === 2 ? t : 0)
            count++
          }
          if (!count) continue
          let a = (cells[n] = pos.length / 3)
          pos.push(X + (i + x / count) * step, Y + (j + y / count) * step, Z + (k + z / count) * step)
          for (let m = 0; m < 3; m++) {
            if (field[n] < 0 === field[n + axes[m]] < 0) continue
            let u = axes[(m + 1) % 3],
              v = axes[(m + 2) % 3]
            let b = cells[n - u],
              c = cells[n - u - v],
              e = cells[n - v]
            if (b < 0 || c < 0 || e < 0) continue
            if (field[n] < 0) idx.push(a, b, c, a, c, e)
            else idx.push(a, e, c, a, c, b)
          }
        }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const normal = geo.attributes.normal,
      tint = new T.Color()
    const sample = (x, y, z) => {
      let i = Math.round((x - X) / step),
        j = Math.round((y - Y) / step),
        k = Math.round((z - Z) / step)
      if (i < 0 || i >= w || j < 0 || j >= h || k < 0 || k >= d) return 0.16
      return field[i + j * w + k * layer]
    }
    for (let i = 0; i < normal.count; i++) {
      let x = pos[i * 3],
        y = pos[i * 3 + 1],
        z = pos[i * 3 + 2]
      let nx = normal.getX(i),
        ny = normal.getY(i),
        nz = normal.getZ(i)
      let near = sample(x + 0.052 * nx, y + 0.052 * ny, z + 0.052 * nz)
      let far = sample(x + 0.118 * nx, y + 0.118 * ny, z + 0.118 * nz)
      let occlusion = Math.max(0.39, Math.min(1, 0.48 + near * 5.4 + far * 2.47))
      let r =
        0.32 + 0.113 * Math.sin(21 * x + 11 * y) + 0.14 * Math.cos(z * 18) + 0.11 * Math.sin(z * 33 - y * 26)
      let crease = 1
      if (!caseCut) {
        if (x < -0.08 && y > 0.155) {
          let joint = z + 0.278 + 0.24 * (y - 0.24) + 0.102 * (x + 0.17)
          crease -=
            0.22 * Math.exp(-Math.pow(joint / 0.006, 2)) +
            0.145 * Math.exp(-Math.pow((joint + 0.017) / 0.004, 2))
        }
        if (z < -0.244 && x < -0.039) crease -= 0.17 * Math.exp(-Math.pow((x + 0.101 + 0.158 * y) / 0.008, 2))
        if (z > 0.14 && x < 0.055) crease -= 0.134 * Math.exp(-Math.pow((z - 0.326 - 0.06 * y) / 0.007, 2))
      } else {
        // The flexion lines run across the thumb, following the bend at its IP joint.
        if (x > 0.45 && y > -0.18 && z > 0.12) {
          const joint = y - 0.036 - 0.77 * (x - 0.598) - 0.74 * (z - 0.23)
          crease -=
            0.158 * Math.exp(-((joint / 0.012) ** 2)) + 0.093 * Math.exp(-(((joint + 0.027) / 0.009) ** 2))
        }
        if (x < -0.5) crease *= 0.96
      }
      occlusion *= crease
      tint.copy(bright).lerp(flush, Math.max(0, r)).multiplyScalar(occlusion)
      rgb.push(tint.r, tint.g, tint.b)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    let skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61 })
    skin.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 dermis;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ndermis=position;')
      s.fragmentShader =
        'varying vec3 dermis;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    float grain=fract(sin(dot(floor(dermis*496.),vec3(13.15,37.23,68.983)))*714.936);
    outgoingLight*=.969+.062*grain;
    outgoingLight+=vec3(.062,.017,.006)*edge;
    #include <opaque_fragment>`,
        )
    }
    const result = new T.Mesh(geo, skin)
    group.add(result)
    return geo
  }
  // Project the nail bed onto the *blended* fingertip. Sampling the same
  // field as the skin keeps the corners attached as the knuckles turn.
  function fitNail(point, up) {
    function at(t) {
      const x = (point.x + up.x * t - X) / step,
        y = (point.y + up.y * t - Y) / step,
        z = (point.z + up.z * t - Z) / step
      const i = Math.floor(x),
        j = Math.floor(y),
        k = Math.floor(z)
      const row = (n) => field[n] * (1 - (x - i)) + field[n + 1] * (x - i)
      const slice = (n) => row(n) * (1 - (y - j)) + row(n + w) * (y - j)
      const start = i + j * w + k * layer
      return slice(start) * (1 - (z - k)) + slice(start + layer) * (z - k)
    }
    let a = -0.045,
      b = 0.072
    for (let i = 0; i < 9; i++) {
      const mid = (a + b) * 0.5
      if (at(mid) < 0) a = mid
      else b = mid
    }
    return b
  }
  return { segment, chain, surface, fitNail }
}
// Slightly convex nails with a curved free edge, following each distal phalanx.
function nail(group, p, axis, norm, w, h, fit) {
  const long = new V(...axis).normalize(),
    side = long
      .clone()
      .cross(new V(...norm))
      .normalize()
  const up = side.clone().cross(long),
    center = new V(...p)
  const v = [],
    idx = [],
    color = []
  for (let i = 0; i <= 10; i++)
    for (let j = 0; j <= 12; j++) {
      let a = i / 5 - 1,
        b = j / 6 - 1
      let l = a * (1 - 0.13 * b * b),
        width = b * (1 - 0.24 * a * a)
      let q = center
        .clone()
        .addScaledVector(long, l * h)
        .addScaledVector(side, width * w)
      const dome = fit
        ? fit(q, up) + 0.002 + 0.003 * (1 - b * b) * (1 - a * a)
        : 0.009 - 0.018 * b * b - 0.008 * a * a
      q.addScaledVector(up, dome)
      v.push(q.x, q.y, q.z)
      let c = new T.Color(i === 10 ? 0xf2cab0 : i === 0 ? 0xbc765f : 0xd99680)
      color.push(c.r, c.g, c.b)
      let m = i * 13 + j
      if (i && j) idx.push(m - 14, m - 13, m, m - 14, m, m - 1)
    }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  group.add(
    new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.38 })),
  )
}
let running
export function runningHand(g) {
  if (running) {
    g.add(running.clone())
    return
  }
  const root = (running = new T.Group())
  g.add(root)
  const { chain, surface } = sculpt(root, [-0.53, -0.6, -0.8], [0.56, 0.62, 1.09], 0.0118)
  // Carpus, palm, dorsal plane and the muscles along the little finger.
  chain(
    [
      [0.143, -0.195, 0.742, 0.182],
      [0.107, -0.143, 0.608, 0.185],
      [0.055, -0.069, 0.434, 0.184],
      [0.031, -0.016, 0.253, 0.167],
      [0.051, 0.006, 0.069, 0.232],
      [0.061, 0.009, -0.177, 0.254],
    ],
    0.061,
    [0.701, 1.12, 1],
  )
  chain(
    [
      [0.092, 0.122, 0.18, 0.128],
      [0.099, 0.17, -0.064, 0.136],
      [0.085, 0.196, -0.24, 0.102],
    ],
    0.063,
    [0.91, 1.09, 1],
  )
  chain(
    [
      [0.03, -0.148, 0.189, 0.137],
      [0.038, -0.214, 0.016, 0.119],
      [0.036, -0.227, -0.143, 0.093],
    ],
    0.054,
  )
  for (let i = 0; i < 4; i++) {
    let y = [0.215, 0.064, -0.084, -0.222][i],
      len = [0.472, 0.492, 0.449, 0.366][i],
      r = [0.087, 0.086, 0.081, 0.071][i]
    // Knuckles present a mildly curved row along Y, with the index on top.
    let points = [
      [0.146, y * 0.92, -0.048, r * 0.74],
      [0.141, y, -0.223 + i * 0.024, r * 0.99],
      [0.117, y, -0.304 + i * 0.033, r * 1.08],
      [0.073, y, -len + 0.069, r * 0.963],
      [0.022, y - 0.005, -len, r * 1.014],
      [-0.062, y - 0.009, -len - 0.047, r * 0.921],
      [-0.131, y - 0.009, -len + 0.019, r * 0.952],
      [-0.154, y - 0.004, -len + 0.109, r * 0.932],
      [-0.129, y + 0.004, -len + 0.217, r * 0.873],
      [-0.071, y + 0.006, -len + 0.244, r * 0.731],
    ]
    chain(points, 0.016, [1, 0.94, 1])
    chain(
      [
        [0.166, y * 0.41, 0.11, 0.021],
        [0.198, y * 0.82, -0.106, 0.023],
        [0.186, y, -0.247 + i * 0.025, 0.028],
      ],
      0.024,
    )
  }
  // Thenar pad to the thumb's interphalangeal joint, resting over the index finger.
  chain(
    [
      [-0.038, 0.053, 0.186, 0.137],
      [-0.106, 0.123, 0.084, 0.126],
      [-0.14, 0.21, -0.032, 0.111],
      [-0.137, 0.26, -0.127, 0.098],
    ],
    0.042,
  )
  chain(
    [
      [-0.137, 0.26, -0.126, 0.098],
      [-0.15, 0.274, -0.21, 0.085],
      [-0.164, 0.254, -0.291, 0.094],
      [-0.195, 0.219, -0.378, 0.079],
      [-0.194, 0.184, -0.445, 0.069],
    ],
    0.024,
  )
  surface()
  nail(root, [-0.251, 0.273, -0.392], [-0.039, -0.461, -0.897], [-0.647, 0.72, -0.281], 0.057, 0.074)
}
export function phoneHand(g) {
  const { chain, surface, fitNail } = sculpt(g, [-0.79, -1.35, -0.58], [1.14, 0.44, 0.414], 0.0135)
  // Wrist and palm settle behind the case. Keep the wrist centred in the cuff.
  chain(
    [
      [0.849, -1.054, -0.016, 0.211],
      [0.722, -0.85, -0.085, 0.2],
      [0.606, -0.679, -0.13, 0.227],
      [0.395, -0.485, -0.22, 0.263],
      [0.19, -0.351, -0.272, 0.26],
    ],
    0.075,
    [1.11, 1, 0.766],
  )
  // The index and middle fingertips just clear the bezel. The shorter
  // ring finger turns in sooner and the little finger braces the back.
  const fingers = [
    [0.154, -0.554, 0.093, 0.013, 0.87],
    [-0.067, -0.585, 0.098, 0.054, 0.71],
    [-0.279, -0.56, 0.09, 0.031, 0.01],
  ]
  for (let j = 0; j < fingers.length; j++) {
    const [y, x, r, reach, slope] = fingers[j]
    chain(
      [
        [0.339, -0.322 - j * 0.125, -0.219, 0.132],
        [0.026, y - 0.204, -0.215, 0.121],
        [-0.245, y - 0.125, -0.177, 0.115],
        [x + 0.098, y - 0.041 * slope, -0.15, r + 0.005],
        [x + 0.002, y - 0.013 * slope, -0.091, r],
        [x - 0.016, y, -0.018, r * 0.969],
        [x - 0.003, y + 0.023 * slope, 0.053, r * 0.921],
        [x + reach, y + 0.039 * slope, 0.103, r * 0.78],
      ],
      0.03,
    )
  }
  chain(
    [
      [0.376, -0.612, -0.21, 0.123],
      [0.082, -0.696, -0.197, 0.103],
      [-0.242, -0.653, -0.166, 0.087],
      [-0.424, -0.582, -0.129, 0.071],
    ],
    0.037,
  )
  // The fleshy base of the thumb is wide, below and behind the display.
  chain(
    [
      [0.68, -0.732, -0.082, 0.142],
      [0.648, -0.54, -0.054, 0.171],
      [0.676, -0.389, -0.008, 0.146],
      [0.684, -0.241, 0.047, 0.126],
      [0.646, -0.094, 0.107, 0.094],
    ],
    0.064,
    [1.039, 1, 0.931],
  )
  // Relax the tip diagonally onto the edge, clear of the route.
  chain(
    [
      [0.68, -0.212, 0.072, 0.107],
      [0.666, -0.095, 0.107, 0.096],
      [0.609, 0.016, 0.149, 0.101],
      [0.551, 0.081, 0.167, 0.09],
      [0.486, 0.141, 0.169, 0.092],
      [0.451, 0.168, 0.16, 0.073],
    ],
    0.022,
    [1, 1, 0.943],
  )
  surface(true)
  for (const [y, x, r, reach, slope] of fingers) {
    const center = [x - 0.038 + reach * 0.64, y + 0.043 * slope, 0.137]
    nail(g, center, [0.817, 0.17 * slope, 0.566], [-0.65, 0.12, 0.76], r * 0.565, r * 0.553, fitNail)
  }
  nail(g, [0.516, 0.146, 0.25], [-0.729, 0.68, -0.038], [0.28, 0.303, 0.91], 0.057, 0.065, fitNail)
}
