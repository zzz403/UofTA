import { Float32BufferAttribute } from 'three'
import { Batch, frame, TAU } from './geometry.js'
import { southVines } from './south-vines.js'
import { ivyWalls } from './burwash-hall.js'
import { seed } from './data.js'
import {
  pergolaPosts,
  prattHedges,
  flavelle,
  lawColumns,
  annesley,
  oise,
  oiseBeds,
  humanities,
  loretto,
  arcadeFront,
  elmsley,
  alumni,
} from './east-access.js'

// Use the same cutout leaves as Burwash. Cluster several sprays around
// one centre to make hanging runners and asymmetric borders. Each patch
// shares a single building-sized bounding sphere and near-distance cull.
export function eastVines(parent, material, mobile) {
  const random = seed(481917)
  function patch(draw) {
    const b = new Batch(),
      uv = []
    function spray(f, u, y, v, r, theta = 0) {
      const k = b.p.length / 3
      const a = random() * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        size = mobile ? r * 1.13 : r
      const tone = 0.67 + 0.599 * random()
      const col = [103, 148, 63].map((q) => q * tone)
      const normal = [Math.sin(theta) * 0.789, 0.614, Math.cos(theta) * 0.789]
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const x = u + (c * i - s * j) * size * 0.5,
          h = y + (s * i + c * j) * size * 0.5
        b.point(f.at(x, h, v + size * (j * 0.084 + i * 0.039)), normal, col)
        uv.push((i + 1) * 0.5, (j + 1) * 0.5)
      }
      b.i.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    draw(spray)
    const mesh = b.finish(material, parent, 'shrubs', false)
    mesh.geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  }
  const density = mobile ? 0.61 : 1
  patch((spray) => {
    const h = frame(null, 535.263, -264.255, Math.PI * 0.5)
    for (let i = 0; i < 487 * density; i++) {
      const u = random() * 15.492 - 6.706
      if (Math.abs(u) < 1.636 || (u > 5.1 && u < 6.872)) continue
      const d = 0.233 + 1.844 * random()
      spray(h, u, 0.414 + (1.385 - 0.371 * d) * random(), d, 0.312 + random() * 0.751, Math.PI * 0.5)
    }
    const f = frame(null, 566.4, -266.774, -Math.PI * 0.5)
    for (let i = 0; i < 451 * density; i++) {
      const u = random() * 15.896 - 6.779
      if (Math.abs(u) < 1.671) continue
      const d = random() * 1.676
      spray(
        f,
        u,
        0.278 + random() * (1.286 - 0.336 * d + 0.161 * Math.sin(u * 2.144)),
        d,
        0.447 + 0.661 * random(),
        -Math.PI * 0.5,
      )
    }
  })
  // Keep the centre of the Toronto School of Theology entry and
  // both stairs to the veranda at 39 clear of planting.
  patch((spray) => {
    const f = frame(null, 429.879, -215.246, -Math.PI * 0.5)
    for (let i = 0; i < 526 * density; i++) {
      const x = random() * 19.922 - 6.766
      if (Math.abs(x) < 1.749 || Math.abs(x - 8.942) < 0.816) continue
      const h = 0.256 + random() * (0.419 + 0.191 * Math.sin(x * 2.489))
      spray(f, x, h, 0.339 + random() * 1.327, 0.343 + random() * 0.649, -Math.PI * 0.5)
    }
    const g = frame(null, 439.302, -156.291, -Math.PI * 0.5)
    for (let i = 0; i < 288 * density; i++) {
      const x = random() * 11.247 - 5.913
      if (Math.abs(x) < 1.782) continue
      spray(g, x, 0.238 + random() * 0.493, random() * 0.856, 0.379 + 0.668 * random(), -Math.PI * 0.5)
    }
    const q = frame(null, 442.435, -148.338, -Math.PI * 0.5)
    for (let i = 0; i < 159 * density; i++) {
      const u = random() * 4.065 - 2.017
      spray(
        q,
        u,
        0.442 + random() * (1.098 + 0.52 * Math.cos(u * 2.386)),
        random() * 1.436,
        0.683 + 0.737 * random(),
        -Math.PI * 0.5,
      )
    }
  })
  patch((spray) => {
    const f = frame(null, 445.372, -316.01, 0.009836)
    for (let i = 0; i < 334 * density; i++) {
      const u = random() * 10.096 - 5.469
      if (Math.abs(u) < 1.678) continue
      spray(f, u, 0.233 + random() * 0.246, 0.218 + random() * 0.529, 0.214 + 0.488 * random())
    }
    // Long woody runners pass over the pointed door, leaving the
    // fanlight and the address on the right jamb uncovered.
    for (let j = 0; j < 802 * density; j++) {
      const u = random() * 11.352 - 5.971
      const y = 5.139 + 0.182 * Math.sin(u * 3.209) + 0.073 * Math.cos(u * 5.328)
      const reach = 0.528 + 0.251 * Math.sin(u * 2.14) + 0.164 * Math.sin(u * 5.118)
      const v = 0.198 + random() * 0.298
      spray(f, u, y + 0.154 - random() * reach, v, 0.317 + 0.467 * random())
    }
    for (let i = 0; i < 263 * density; i++) {
      const h = random() * 6.635,
        u = -5.807 + 0.279 * Math.sin(h * 2.512) + random() * 1.513
      if (h < 1.322 || h > 3.375 + 0.668 * Math.cos((u + h) * 2.268)) continue
      spray(f, u, h, 0.207 + random() * 0.131, 0.183 + random() * 0.474)
    }
  })
  // The Elmsley passage is open underneath a crescent of ivy.
  // Put the runners on each short face of the measured curve.
  patch((spray) => {
    for (let j = 1; j < arcadeFront.length; j++) {
      const [x, z] = arcadeFront[j - 1],
        [u, v] = arcadeFront[j],
        w = Math.hypot(u - x, v - z)
      const a = Math.atan2(z - v, u - x)
      const f = frame(null, x, z, a)
      for (let i = 0; i < w * 42 * density; i++) {
        const p = random() * w
        const h = 3.335 - random() * (0.628 + 0.272 * Math.cos((j + p / w) * 1.65))
        spray(f, p, h, 0.161 + 0.23 * random(), 0.299 + 0.375 * random(), a)
      }
    }
    const f = frame(null, 524.127, -360.696, -0.012)
    for (let i = 0; i < 260 * density; i++) {
      const x = (random() - 0.5) * 4.102
      spray(
        f,
        x,
        0.706 + random() * (1.487 - 0.343 * Math.abs(x)),
        random() * 1.192 - 0.573,
        0.351 + 0.697 * random(),
      )
    }
  })
  patch((spray) => {
    const n = frame(null, elmsley.x, elmsley.z, elmsley.a)
    for (const s of [-1, 1])
      for (let i = 0; i < 72 * density; i++) {
        const x = 2.775 + random() * 2.223
        spray(
          n,
          s * x,
          0.329 + random() * 0.401,
          2.737 + random() * 0.739,
          0.276 + 0.439 * random(),
          elmsley.a,
        )
      }
  })
  patch((spray) => {
    const f = frame(null, 497.35, -222.4, -3.107)
    for (let i = 0; i < 203 * density; i++) {
      const x = 0.019 + random() * 19.736
      if (x > 7.663 && x < 13.386) continue
      spray(
        f,
        x,
        0.325 + random() * (0.622 + 0.123 * Math.cos(x * 2.832)),
        0.214 + random() * 1.048,
        0.369 + 0.561 * random(),
        -3.107,
      )
    }
    const s = frame(null, alumni.x, alumni.z, alumni.a)
    for (let i = 0; i < 132 * density; i++)
      spray(
        s,
        2.318 + random() * 5.532,
        0.334 + random() * 0.568,
        0.396 + random() * 1.359,
        0.348 + random() * 0.608,
        alumni.a,
      )
  })
  // Irregular ground masses and the short runs of ivy clustered at
  // the southwest corner of Annesley. Keep the carriageway open.
  patch((spray) => {
    const f = frame(null, annesley.x, annesley.z, annesley.a)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 94 * density; j++) {
        const x = 2.424 + random() * 4.93
        spray(
          f,
          s * x,
          0.247 + random() * (0.493 + 0.201 * Math.cos(x * 2.711)),
          0.309 + 0.799 * random(),
          0.453 + random() * 0.493,
          annesley.a,
        )
      }
    }
    const g = frame(null, 351.15, -572.6, -0.018)
    for (let i = 0; i < 693 * density; i++) {
      const u = 2.587 + random() * 8.301,
        y = 0.062 + random() * 9.069
      if (y > 5.414 + Math.sin(u * 1.777) * 2.638 + Math.cos(u * 4.431) * 0.992) continue
      if (((y > 1.241 && y < 3.434) || (y > 4.432 && y < 6.873)) && Math.abs(u - 5.575) < 0.967) continue
      if (((y > 1.341 && y < 3.721) || (y > 4.518 && y < 6.72)) && Math.abs(u - 9.291) < 0.966) continue
      spray(g, u, y, 0.17 + random() * 0.341, 0.368 + random() * 0.619)
    }
  })
  patch((spray) => {
    const f = frame(null, oise.x, oise.z, oise.a)
    for (const [x, w] of oiseBeds)
      for (let i = 0; i < 67 * density; i++) {
        const u = (random() - 0.5) * w * 0.787
        spray(
          f,
          x + u,
          1.156 + random() * 0.417,
          7.883 + (random() - 0.5) * 1.23,
          0.176 + 0.317 * random(),
          oise.a,
        )
      }
  })
  patch((spray) => {
    const f = frame(null, humanities.x, humanities.z, humanities.a)
    for (const s of [-1, 1])
      for (let i = 0; i < 136 * density; i++) {
        const u = 3.76 + random() * 4.239,
          v = 0.449 + random() * 1.037
        spray(f, s * u, 0.657 + random() * 0.643, v, 0.341 + 0.516 * random(), humanities.a)
      }
  })
  patch((spray) => {
    const f = frame(null, loretto.x, loretto.z, loretto.a)
    for (const s of [-1, 1])
      for (let i = 0; i < 182 * density; i++) {
        const u = 2.873 + random() * 8.338,
          v = 0.388 + random() * 1.086
        spray(
          f,
          s * u,
          0.337 + random() * (0.424 + 0.222 * Math.cos(u * 2.186)),
          v,
          0.297 + 0.476 * random(),
          loretto.a,
        )
      }
  })
  patch((spray) => {
    // Emmanuel's Queen's Park front. Keep the traceried window and
    // the roof sculpture in the middle of the stone tower exposed.
    for (const side of [-1, 1]) {
      const w = side > 0 ? 24.901 : 19.254,
        n = side > 0 ? 4 : 3
      const f = frame(null, 338.3, side > 0 ? -471.25 : -477.95, -1.5786)
      for (let i = 0; i < 1640 * density; i++) {
        const d = random() * w
        const y = random() * 14.692 + 0.281
        const centre = (Math.abs((((d * n) / w) % 1) - 0.5) * w) / n
        const nearWindow = centre < 1.746
        if (nearWindow && ((y > 1.193 && y < 2.498) || (y > 3.509 && y < 7.479) || (y > 9.617 && y < 13.35)))
          continue
        if (
          y < 1.132 + Math.sin(0.84 * d) + Math.cos(1.56 * d) ||
          d > 11.4 + 3.48 * Math.cos(y * 0.712) + 2.173 * Math.sin(y * 0.491)
        )
          continue
        spray(f, side * d, y, 0.139 + random() * 0.244, 0.504 + 0.563 * random(), -1.579)
      }
    }
  })
  patch((spray) => {
    const f = frame(null, 374.8, -519.5, -1.581)
    // Ivy grows up the limestone return of the theatre, stopping
    // well short of the glazed entrance on Charles Street.
    for (let i = 0; i < 987 * density; i++) {
      const u = random() * 19.919 - 9.93,
        y = 0.297 + random() * 9.283
      if (y < 0.837 + 0.392 * Math.sin(u * 3.278) || u < -0.018 + 3.671 * Math.cos(0.651 * y)) continue
      spray(f, u, y, 0.149 + 0.212 * random(), 0.313 + 0.646 * random(), -1.58)
    }
  })
  patch((spray) => {
    const porch = frame(null, flavelle.x, flavelle.z, flavelle.a)
    for (const u of lawColumns)
      for (let j = 0; j < 24 * density; j++) {
        const a = random() * TAU,
          r = 0.133 + 0.261 * random()
        spray(
          porch,
          u + Math.sin(a) * r,
          0.516 + random() * 0.372,
          3.82 + Math.cos(a) * r,
          0.262 + random() * 0.311,
          a,
        )
      }
    // The low terrace below the tall arched light is ivy covered.
    const bay = frame(null, 235.26, -443.619, 2.628)
    for (let i = 0; i < 342 * density; i++) {
      const u = random() * 5.769 - 2.879
      const y = random() * 4.282 + 0.217
      if (y > 3.951 + Math.sin(u * 2.52) * 0.489) continue
      spray(bay, u, y, 0.413 + random() * 0.223, 0.281 + random() * 0.42, 2.628)
    }
  })
  patch((spray) => {
    const g = frame(null, 269.153, -489.32, 1.555)
    const mids = frame(null, 267.832, -496.974, 1.562)
    for (let i = 0; i < 1199 * density; i++) {
      const u = random() * 7.348,
        y = random() * 11.644 + 0.44
      if (u > 1.469 && u < 6.879) {
        if ((y > 2.332 && y < 5.31) || (y > 6.865 && y < 9.224) || y > 10.116) continue
      }
      if (random() > 0.454 + 0.393 * Math.sin(u * 0.883 + y * 0.23)) continue
      const d = u < 1.963 || u > 6.531 ? 0.22 : 0.473 + 1.386 * Math.max(0, Math.sin((u - 1.894) * 0.656))
      spray(g, u, y, d + 0.218 * random(), 0.254 + 0.477 * random(), 1.552)
    }
    for (let j = 0; j < 337 * density; j++) {
      const u = 0.216 + random() * 7.77,
        y = 0.529 + random() * 8.875
      if (
        (u > 0.482 && u < 4.333 && y > 1.044 && y < 4.872) ||
        (u > 4.546 && y < 5.635) ||
        (y > 6.818 && u > 0.611)
      )
        continue
      spray(mids, u, y, 0.204 + 0.195 * random(), 0.361 + random() * 0.389, 1.52)
    }
  })
  patch((spray) => {
    for (const [u, v, w] of prattHedges) {
      const f = frame(null, u, v, Math.PI)
      for (let i = 0; i < 18 * w * density; i++) {
        const x = (random() - 0.5) * w,
          d = (random() - 0.5) * 1.288
        const height = 1.246 + Math.sin(x * 2.362) * 0.174 + Math.cos(x * 4.429) * 0.298
        const y = 0.737 + random() * (height - 0.073 - Math.abs(d) * 0.663)
        spray(f, x, y, d, 0.341 + 0.626 * random(), Math.PI)
      }
    }
    const f = frame(null, 441.557, 0)
    for (const z of pergolaPosts) {
      for (let i = 0; i < 78 * density; i++) {
        const a = random() * TAU,
          d = 0.051 + random() * 0.21
        spray(f, d * Math.sin(a), 0.153 + random() * 2.812, z + d * Math.cos(a), 0.27 + 0.4 * random(), a)
      }
    }
    for (let i = 0; i < 703 * density; i++) {
      const u = random() * 3.651 - 0.912,
        z = pergolaPosts[0] - random() * 19.639
      const overhang = Math.sin(z * 1.584) * 0.084 + 0.291
      const y = 3.262 - overhang * random() * (Math.abs(u - 0.826) > 1.416 ? 2.318 : 1.146)
      if (random() < 0.314 + 0.315 * Math.sin(z * 0.612 + u * 0.538)) continue
      spray(f, u, y, z, 0.284 + 0.501 * random(), u > 0 ? 1.46 : -1.41)
    }
  })
  // Hedera wraps the west doorway of the former Zion chapel.
  // Keep the green door, west fanlight and alley walk unobstructed.
  patch((spray) => {
    const west = frame(null, 530.113, 289.216, -1.5782)
    const aisle = frame(null, 531.1, 272.8, -1.56696)
    for (let j = 0; j < 944 * density; j++) {
      const u = random() * 6.577 - 3.241
      const y = 0.49 + random() * (9.804 - Math.abs(u) * 0.972)
      const edge = Math.sin(y * 2.018) * 0.236
      if (u > 2.922 - edge || (u > 1.093 + edge && y > 4.514)) continue
      if (y > 2.683 && y < 7.966 && ((u > 0.35 && u < 1.268) || (u < -0.414 && u > -0.886))) continue
      spray(west, u, y, 0.297 + random() * 0.278, 0.276 + random() * 0.629, -1.578)
    }
    for (let j = 0; j < 389 * density; j++) {
      const u = 8.187 + random() * 4.821,
        y = 0.499 + random() * 6.214
      if (y < 6.883 - (u - 8.187) * 1.289 + 0.799 * Math.cos(2.266 * u)) continue
      spray(aisle, u, y, 0.181 + 0.208 * random(), 0.288 + random() * 0.534, -1.567)
    }
  })
  // Upper Burwash cloister. Layer cutout leaves over the dark vine mat.
  // Keep the seed independent so new runners do not move existing gardens.
  const ivy = seed(1859212)
  patch((spray) => {
    for (const [x,z,w,h,a] of ivyWalls) {
      const f=frame(null,x,z,a)
      const strands=Math.ceil(w*2.51*density)
      for(let k=0; k<strands; k++){
        const length=1.58+ivy()*(h-1.81)
        for(let p=0;p<length;p+=.286+ivy()*.151){
          const u=(k+.5)*w/strands+.169*Math.sin(p*2.41+k)+.226*(ivy()-.5)
          spray(f,u,h-.216-p,.261+.23*ivy(),.46+.523*ivy(),a)
        }
      }
    }
  })
  southVines(patch, density)
}
