import * as T from 'three'
import { geometry, oval, pool, commit, contact } from './shape.js'
import { TAU } from '../geometry.js'

const black = 0x191b1d,
  neck = 0x232328,
  light = 0xefe7d4,
  warm = 0xb69a78,
  brown = 0x655447

// Forward is local +Z. A bent neck, short wedge of a bill, white chin
// strap and lighter tips on each row of coverts mark a Canada goose.
function goose(b, near = true) {
  const o = (p, d, c, tilt = 0, tag = 0, n = 12, r = 7) =>
    oval(b, p, d, c, tilt, near ? n : 7, near ? r : 4, tag)
  o([0, 0.309, -0.012], [0.164, 0.163, 0.313], 0xd0bea0, -0.075)
  o([0, 0.365, 0.017], [0.169, 0.153, 0.304], warm, 0.08)
  o([0, 0.373, 0.217], [0.138, 0.155, 0.142], 0xb2987b, 0.5)
  o([0, 0.399, -0.068], [0.161, 0.139, 0.284], brown, -0.092)
  o([0, 0.339, -0.268], [0.115, 0.084, 0.168], light, -0.28)
  o([0, 0.393, -0.33], [0.1, 0.04, 0.151], black, -0.29)
  o([0, 0.47, 0.216], [0.087, 0.113, 0.103], neck, 0.11, 1)
  const curve = [
    [0.458, 0.235, 0.073],
    [0.551, 0.239, 0.057],
    [0.644, 0.218, 0.046],
    [0.733, 0.209, 0.041],
    [0.805, 0.228, 0.043],
    [0.847, 0.257, 0.049],
  ]
  for (let i = 1; i < curve.length; i++) {
    const [y, z, r] = curve[i - 1],
      [Y, Z, R] = curve[i]
    b.rod([0, y, z], [0, Y, Z], r, neck, R, near ? 14 : 8, 1)
  }
  o([0, 0.86, 0.263], [0.068, 0.067, 0.095], black, 0.045, 1, 15, 9)
  o([0, 0.853, 0.378], [0.037, 0.026, 0.087], 0x232322, -0.08, 1)
  o([0, 0.839, 0.378], [0.035, 0.013, 0.075], black, -0.07, 6)
  o([0, 0.812, 0.293], [0.054, 0.024, 0.055], light, -0.113, 1)
  for (const s of [-1, 1]) {
    o([s * 0.055, 0.838, 0.272], [0.014, 0.033, 0.044], light, -0.28, 1)
    o([s * 0.059, 0.844, 0.25], [0.012, 0.025, 0.038], light, 0.39, 1)
    if (near) {
      o([s * 0.06, 0.879, 0.302], [0.008, 0.012, 0.013], 0x846340, 0, 1, 9, 6)
      o([s * 0.065, 0.88, 0.305], [0.006, 0.01, 0.009], 0x060607, 0, 1, 9, 5)
      o([s * 0.069, 0.884, 0.307], [0.0025, 0.003, 0.0029], 0xf4eee1, 0, 1, 7, 4)
      o([s * 0.031, 0.865, 0.38], [0.003, 0.004, 0.01], 0x09090c, 0, 1, 7, 4)
    }
    const wing = s < 0 ? 2 : 3,
      foot = s < 0 ? 4 : 5
    o([s * 0.133, 0.414, -0.097], [0.062, 0.12, 0.263], 0x68594b, 0.069, wing)
    o([s * 0.121, 0.435, -0.254], [0.041, 0.077, 0.214], 0x403934, -0.021, wing)
    if (near) {
      for (let i = 0; i < 6; i++) {
        const z = -0.092 - i * 0.044
        o(
          [s * (0.178 - 0.006 * i), 0.383 + 0.017 * i, z - 0.063],
          [0.018, 0.036, 0.132],
          i % 2 ? 0x493e36 : 0x53453a,
          0.25,
          wing,
          9,
          4,
        )
      }
      for (let row = 0; row < 2; row++)
        for (let k = 0; k < 6; k++) {
          const y = 0.391 + 0.056 * row + k * 0.008,
            z = 0.09 - k * 0.052 - 0.03 * row
          const x = 0.199 - 0.0044 * row - 0.003 * (k - 3) ** 2
          o([x * s, y, z], [0.009, 0.034, 0.054], 0xa1896e, 0.335, wing, 9, 4)
          o(
            [(x + 0.002) * s, y + 0.006, z + 0.007],
            [0.01, 0.033, 0.052],
            (k + row) % 2 ? 0x76614c : 0x665443,
            0.335,
            wing,
            9,
            4,
          )
        }
    }
    b.rod([s * 0.063, 0.237, -0.04], [s * 0.065, 0.122, -0.079], 0.023, 0x39332e, 0.016, 7, foot)
    b.rod([s * 0.065, 0.124, -0.077], [s * 0.065, 0.018, -0.019], 0.014, black, 0.012, 6, foot)
    o([s * 0.065, 0.016, 0.034], [0.044, 0.013, 0.073], black, 0, foot, 8, 4)
    if (near)
      for (const k of [-1, 0, 1])
        b.rod(
          [s * 0.065, 0.016, -0.011],
          [s * 0.066 + k * 0.046, 0.013, 0.115 - 0.017 * Math.abs(k)],
          0.01,
          black,
          0.004,
          5,
          foot,
        )
  }
}
function plumage() {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `
    attribute vec4 motion;
    attribute float surface;
    mat3 circleX(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
    mat3 circleZ(float a){float s=sin(a),c=cos(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
    ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
    #include <beginnormal_vertex>
    float phase=motion.x;
    vec3 pivot=vec3(0.);
    mat3 joint=mat3(1.);
    if(surface==1.||surface==6.){
      pivot=vec3(0.,.436,.221);
      joint=circleX(motion.y);
    }else if(surface==2.||surface==3.){
      float side=surface==2.?-1.:1.;
      pivot=vec3(side*.113,.472,.056);
      joint=circleZ(side*motion.z*1.85)*circleX(motion.z*.74);
    }else if(surface==4.||surface==5.){
      pivot=vec3(0.,.221,-.04);
      joint=circleX((surface==4.?1.:-1.)*sin(phase)*motion.w*.64);
    }
    objectNormal=joint*objectNormal;
    `,
        )
        .replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    if(surface==6.)transformed.y-=motion.z*.32*(transformed.z-.318);
    transformed=pivot+joint*(transformed-pivot);
    `,
        )
  }
  return material
}
export function birdsView(parent, shadows, mobile) {
  const material = plumage(),
    count = 10
  const models = [false, true].map((near) => {
    const g = geometry((b) => goose(b, near))
    g.setAttribute(
      'motion',
      new T.InstancedBufferAttribute(new Float32Array(4 * count), 4).setUsage(T.DynamicDrawUsage),
    )
    return pool(parent, g, material, count, 'Canada geese')
  })
  const cast = shadows.add(models[0].geometry, count),
    shade = contact(parent, count)
  const m = new T.Matrix4(),
    euler = new T.Euler(),
    size = new T.Vector3()
  return function draw(flock, x, z, economy) {
    const { birds, clock } = flock
    cast.count = models[0].count = models[1].count = 0
    shade.reset()
    if (x * x + z * z < 161 ** 2)
      for (let i = 0; i < birds.length; i++) {
        const p = birds[i],
          d2 = (x - p.x) ** 2 + (z - p.z) ** 2
        if (d2 > 99 ** 2 || d2 < 0.24) continue
        const moving = Math.min(p.pace * 1.48, 1)
        const t = clock * 0.98 + i * 1.53
        const flap = p.fold * (0.75 + Math.sin(t * 15) * 0.33)
        const feeding = p.mood === 'feed' && d2 > 11.5 && p.pace < 0.92
        const neckAngle = feeding
          ? 0.095 + 1.636 * Math.max(0, Math.sin(t * 0.74)) ** 4
          : (p.mood === 'dash' ? 0.81 : 0.088) + 0.124 * Math.sin(p.phase)
        m.makeRotationFromEuler(
          euler.set(0.04 * Math.cos(p.phase * 2) * moving, p.angle, 0.097 * moving * Math.sin(p.phase), 'YXZ'),
        )
        m.scale(size.setScalar(p.scale))
        m.setPosition(p.x, 0.023 + Math.abs(Math.cos(p.phase)) * 0.014 * moving + 0.04 * flap, p.z)
        const model = models[+(d2 < (mobile || economy ? 14 ** 2 : 23 ** 2))]
        model.geometry.attributes.motion.setXYZW(model.count, p.phase % TAU, neckAngle, flap, moving)
        model.setMatrixAt(model.count++, m)
        if (d2 < 37 ** 2) cast.setMatrixAt(cast.count++, m)
        shade.add(p.x, 0.043, p.z, 0.269 * p.scale, 0.423 * p.scale, p.angle)
      }
    for (const model of models) commit(model, model.geometry.attributes.motion)
    commit(cast)
    shade.draw()
  }
}
