// Props at the precomputed dry sites.
import { local, box, cyl, line, shadow, flush, batch } from './kit.js'

const blanket = [0x657e95, 0xa3644a, 0x5a6957]
function picnic(x, z, theta, i) {
  local(x, z, theta, () => {
    let color = blanket[i % 3]
    box(0, 0.045, 0, 2.45, 0.012, 1.73, 'solid', color)
    for (let j = -4; j <= 4; j++) box(0.267 * j, 0.052, 0, 0.021, 0.003, 1.72, 'solid', 0xd1c9b4)
    for (let j = -3; j <= 3; j++) box(0, 0.054, 0.242 * j, 2.45, 0.003, 0.019, 'solid', 0xc2b9a5)
    for (let s of [-1, 1])
      for (let k = 0; k < 39; k++)
        box(
          1.253 * s,
          0.042,
          -0.832 + k * 0.044,
          0.072,
          0.009,
          0.008,
          'solid',
          0xf0e3c7,
          0,
          Math.sin(k) * 0.17,
        )
    // An open notebook, pen, thermos and a folded book between the two students.
    local(0.03, -0.438, -0.47, () => {
      box(0, 0.074, 0, 0.417, 0.033, 0.272, 'solid', 0x252c35)
      for (let s of [-1, 1]) box(0.1 * s, 0.095, 0, 0.193, 0.023, 0.263, 'solid', 0xf6f0df, 0, 0, 0.044 * s)
      for (let k = 0; k < 10; k++) box(-0.1, 0.112, k * 0.019 - 0.097, 0.144, 0.003, 0.002, 'solid', 0x908f89)
      line([0.028, 0.12, -0.063], [0.151, 0.127, 0.063], 0.006, 'solid', 0x153b61)
    })
    cyl(0.24, 0.196, 0.61, 0.048, 0.283, 'solid', 0x9bb4ad, 0.042, 12)
    cyl(0.24, 0.345, 0.61, 0.045, 0.04, 'solid', 0x2a3036, 0.047, 12)
    cyl(-0.21, 0.119, 0.35, 0.041, 0.128, 'solid', 0xe8d4ac, 0.053, 16)
    cyl(-0.21, 0.186, 0.35, 0.057, 0.012, 'solid', 0x3c3834, 0.057, 16)
    box(0.18, 0.074, 0.137, 0.167, 0.036, 0.245, 'solid', 0xc38a4f, 0, -0.28)
    shadow(0, 0, 3.2, 2.36, 0.026)
  })
}

export function layBlankets(rugs) {
  batch('outdoors')
  for (const rug of rugs) picnic(...rug)
  flush()
}
