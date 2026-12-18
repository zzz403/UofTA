import * as T from 'three'
import { frame, TAU } from '../geometry.js'
import { bicycle, rack } from '../streetlife.js'
import { pool, contact, geometry, commit } from './shape.js'
import { nightUniforms } from '../../night.js'
import { tex } from '../../kit.js'
import { shore } from '../../pools.js'
import { entrance } from './exam-road.js'

const rubber = 0x292b32,
  cream = 0xfff7db,
  silver = 0xc4cbca,
  orange = 0xe85a12,
  black = 0x101822
const top = [0.016, 0.012, 0.013, 0.105, 0.058, 0.043, 0.022, 0.022, 0.024, 0.021, 0.026]
export function grade(nav, x, z) {
  return Math.max(nav.groundY(x, z), top[nav.surface(x, z)] ?? 0.026)
}
function reflector() {
  const mat = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    shininess: 15,
    specular: 0x222222,
  })
  mat.onBeforeCompile = (s) => {
    nightUniforms(s, true)
    s.vertexShader =
      'varying vec3 objectWorld;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n objectWorld=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 objectWorld;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 V=normalize(cameraPosition-objectWorld);
      float glow=smoothstep(.72,.9,diffuseColor.r);
      float headlight=1.-smoothstep(6.,28.,distance(cameraPosition,objectWorld));
      outgoingLight+=night*diffuseColor.rgb*(localLight(objectWorld,vec3(0.,1.,0.))+
        headlight*(.29+1.26*glow)+.22*glow);
      #include <opaque_fragment>`,
      )
  }
  return mat
}
function cone(f) {
  f.box(0, 0.024, 0, 0.442, 0.066, 0.442, rubber, 0, 0.11)
  f.post(0, 0.054, 0, 0.164, 0.615, orange, 0.044, 12)
  for (let i = 0; i < 2; i++)
    f.post(0, 0.267 + 0.163 * i, 0, 0.128 - 0.032 * i, 0.088, cream, 0.111 - 0.032 * i, 12)
  f.post(0, 0.67, 0, 0.034, 0.004, rubber, 0.034)
}
function drum(f) {
  f.post(0, 0, 0, 0.38, 0.113, rubber, 0.35, 12)
  f.post(0, 0.11, 0, 0.308, 0.836, orange, 0.24, 12)
  for (let i = 0; i < 3; i++)
    f.post(0, 0.194 + 0.248 * i, 0, 0.307 - i * 0.021, 0.123, cream, 0.297 - i * 0.021, 12)
  f.post(0, 0.93, 0, 0.249, 0.044, orange, 0.249, 12)
  f.box(0, 0.989, 0, 0.17, 0.047, 0.089, rubber)
  f.post(0, 1.006, 0, 0.068, 0.076, 0xffbc28, 0.055, 10)
}
function works(f) {
  for (const u of [-0.913, 0.913]) {
    f.box(u, 0.049, 0, 0.323, 0.092, 0.729, rubber)
    f.box(u, 0.555, 0, 0.081, 1.034, 0.083, silver)
    f.box(u, 1.062, 0, 0.146, 0.08, 0.143, black)
    f.post(u, 1.101, 0, 0.06, 0.108, 0xffad03, 0.048, 8)
  }
  for (const y of [0.413, 0.889]) {
    f.box(0, y, 0, 2.36, 0.254, 0.083, cream)
    for (let n = -5; n <= 5; n++) {
      const u = n * 0.21
      for (const side of [-1, 1]) {
        const z = side * 0.043
        f.quad(
          [u - 0.099, y - 0.125, z],
          [u + 0.013, y - 0.125, z],
          [u + 0.099, y + 0.125, z],
          [u - 0.013, y + 0.125, z],
          orange,
        )
      }
    }
  }
}
function bicycleAt(f) {
  const g = f.local(0, -0.005, -0.17)
  bicycle(g, 0x058a7c)
  g.box(-0.119, 0.776, 0.175, 0.113, 0.105, 0.064, 0x146160)
  g.box(-0.185, 0.915, 0.147, 0.048, 0.046, 0.075, 0xfc4227)
  g.box(0.324, 1.02, 0.174, 0.082, 0.061, 0.084, cream)
  for (const side of [-1, 1]) {
    g.line([0.01, 0.34, 0.171 + side * 0.086], [0.01, 0.34 + side * 0.161, 0.171 + side * 0.086], 0.012, rubber)
    g.box(0.01, 0.34 + side * 0.16, 0.171 + side * 0.123, 0.112, 0.021, 0.085, rubber)
    g.box(0.01, 0.34 + side * 0.16, 0.171 + side * 0.171, 0.066, 0.014, 0.011, 0xe6ac29)
    g.line([0.306, 0.985, 0.175 + side * 0.21], [0.239, 0.979, 0.175 + side * 0.297], 0.009, silver)
    g.line([0.304, 1.021, 0.175 + side * 0.21], [0.304, 1.021, 0.175 + side * 0.31], 0.019, rubber)
  }
  g.line([0.07, 0.36, 0.184], [-0.037, 0.017, 0.343], 0.013, rubber)
  g.box(-0.45, 0.577, 0.165, 0.267, 0.102, 0.036, 0xf6de42)
}
function objects(parent, nav, shadows) {
  const mat = reflector(),
    matrix = new T.Matrix4()
  const all = [],
    shade = contact(parent, 156, 0.91)
  function model(name, make, count = 52) {
    const g = geometry((b) => make(frame(b, 0, 0)))
    const view = pool(parent, g, mat, count, name)
    const cast = shadows.add(g, count)
    all.push(view, cast)
    return (p, sx, sz, angle = 0, stretch = 1) => {
      if (view.count >= count) return
      const y = grade(nav, p.x, p.z)
      matrix.makeRotationY(angle).setPosition(p.x, y, p.z)
      if (stretch !== 1) matrix.scale(new T.Vector3(stretch, 1, 1))
      view.setMatrixAt(view.count++, matrix)
      cast.setMatrixAt(cast.count++, matrix)
      shade.add(p.x, y + 0.012, p.z, sx, sz, angle)
    }
  }
  return {
    model,
    reset() {
      shade.reset()
      for (const m of all) m.count = 0
    },
    draw() {
      shade.draw()
      for (const m of all) commit(m)
    },
  }
}
export function parkingView(parent, nav, shadows) {
  const o = objects(parent, nav, shadows)
  const bike = o.model('Parked bicycles', bicycleAt, 130)
  const port = o.model('Curb rings', rack, 32)
  return (garage, x, z) => {
    o.reset()
    for (const p of garage.rings)
      if (Math.abs(x - p.x) < 57 && Math.abs(z - p.z) < 57) port(p, 0.35, 0.38, Math.PI / 2 - p.yaw)
    for (const p of garage.bikes) {
      if (p === garage.carried || Math.abs(p.x - x) > 48 || Math.abs(p.z - z) > 48) continue
      bike(p, 1.16, 0.347, Math.PI / 2 - p.yaw)
    }
    o.draw()
  }
}
function puddles(parent, nav) {
  // Each ring uses the exact analytic shoreline used by the score server.
  const mat = new T.MeshBasicMaterial({
    color: 0xffffff,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const seconds = { value: 0 }
  mat.onBeforeCompile = (s) => {
    nightUniforms(s, true)
    s.uniforms.rainSeconds = seconds
    s.uniforms.roadSky = { value: tex.skyURL }
    s.vertexShader =
      'varying vec3 ground; varying float edge;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n ground=position;edge=uv.x;')
    s.fragmentShader =
      'varying vec3 ground; varying float edge;uniform sampler2D roadSky;uniform float rainSeconds;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 V=normalize(cameraPosition-ground);
      vec2 p=ground.xz;
      float wave=sin(p.x*11.+.61*rainSeconds)*cos(p.y*8.-rainSeconds)+.52*sin(p.y*26.+p.x*32.+rainSeconds);
      vec3 ray=reflect(-V,normalize(vec3(.009*wave,1.,.019*wave)));
      vec2 uv=vec2(.591+(atan(ray.z,ray.x)-2.813)/6.2831853,.501+asin(clamp(ray.y,-1.,1.))/3.14159265);
      vec3 sky=textureLod(roadSky,vec2(uv.x,clamp(uv.y,.524,.88)),1.68).rgb;
      float grazing=pow(1.-max(V.y,0.),2.);
      float rim=1.-smoothstep(.0,.069,1.-edge);
      outgoingLight=mix(vec3(.034,.064,.069),sky,.11+.493*grazing+.016*wave)*mix(vec3(1.),vec3(.045,.083,.163),night);
      outgoingLight+=night*afterRain(ground,V,.47+.14*wave,.92);
      outgoingLight+=vec3(.23,.352,.374)*rim*rim*(.42+.27*wave);
      diffuseColor.a=.783+.14*grazing-.26*rim;
      #include <opaque_fragment>`,
      )
  }
  let water
  return (run, time) => {
    if (!water) {
      const pos = [],
        uv = [],
        indices = []
      for (const p of run.pools) {
        const k = pos.length / 3
        const h = grade(nav, p.x, p.z)
        pos.push(p.x, h + 0.014, p.z)
        uv.push(0, 0)
        for (let i = 0; i < 64; i++) {
          const a = (TAU * i) / 64,
            r = shore(1, p.phase, a),
            u = r * p.w * Math.cos(a),
            v = r * p.d * Math.sin(a)
          const x = p.x - u * p.v - v * p.u,
            z = p.z + u * p.u - v * p.v
          pos.push(x, Math.max(h, grade(nav, x, z)) + 0.014, z)
          uv.push(1, 0)
          indices.push(k, k + 1 + i, k + 1 + ((i + 1) % 64))
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(indices)
      water = new T.Mesh(g, mat)
      water.layers.set(1)
      water.name = 'Road water'
      water.renderOrder = 1
      parent.add(water)
    }
    seconds.value = time
  }
}
function arrows(f) {
  f.box(0, 0.003, 0, 2.47, 0.009, 2.74, black)
  for (const s of [-1, 1]) {
    f.box(1.17 * s, 0.013, 0, 0.069, 0.007, 2.62, 0x67ffd1)
    for (const j of [-1, 0, 1]) {
      const z = j * 0.757
      f.quad(
        [0, 0.017, z - 0.422],
        [1 * s, 0.017, z + 0.033],
        [1 * s, 0.017, z + 0.333],
        [0, 0.017, z - 0.106],
        j ? 0x3cffa2 : 0xfffeed,
      )
    }
  }
}
function marker(parent, draw, name) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false })
  const mesh = new T.Mesh(
    geometry((b) => draw(frame(b, 0, 0))),
    mat,
  )
  mesh.layers.set(1)
  mesh.name = name
  parent.add(mesh)
  return mesh
}
export function trackArt(parent, nav, track, shadows) {
  const o = objects(parent, nav, shadows)
  const models = {
    cone: o.model('Cones', cone),
    drum: o.model('Construction drums', drum),
    works: o.model('Street works', works),
  }
  const water = puddles(parent, nav)
  const finish = marker(
    parent,
    (f) => {
      const w = track.open ? 13.2 : 1.18,
        n = track.open ? 74 : 9
      for (const s of [-1, 1]) {
        f.box(s * w, 1.72, 0, 0.124, 3.42, 0.114, black)
        f.box(s * w, 1.72, 0.061, 0.067, 3.42, 0.019, track.open ? 0x59f8bc : 0xffad51)
      }
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * 2 * w) / n - w
        for (let j = 0; j < 2; j++) {
          const c = (i + j) % 2 ? black : cream
          f.box(x, 0.009, 0.27 * j, (2 * w) / n, 0.01, 0.268, c)
          f.box(x, 3.315 - j * 0.175, 0, (2 * w) / n, 0.174, 0.072, c)
        }
      }
    },
    'Finish',
  )
  if (track.open) finish.position.set(track.path.at(-1)[0], 0.084, track.path.at(-1)[1])
  else {
    finish.position.set(entrance[0], 0.085, entrance[1])
    finish.rotation.y = -Math.PI / 2
  }
  const markers = track.open
    ? track.boosts.map((k) => {
        const [x, z] = track.path[k]
        const band = marker(
          parent,
          (f) => {
            for (const d of [-1, 1]) arrows(f.local(d * 1.89, 0, 0))
          },
          'Speed strips',
        )
        band.position.set(x, 0.043, z)
        return band
      })
    : []
  const bay = track.exam
    ? marker(
        parent,
        (f) => {
          for (const s of [-1, 1]) {
            f.box(s * 4.73, 0.018, 0, 0.18, 0.024, 17.4, 0xffb348)
            for (let i = 0; i < 16; i++)
              f.box(s * 4.42, 0.012, i - 7.5, 0.44, 0.012, 0.26, 0xffd774, 0, s * 0.65)
            f.box(s * 4.73, 0.56, -8.32, 0.184, 1.09, 0.19, 0xffb348)
          }
          for (let i = 0; i < 8; i++) f.box(0, 0.016, i * 2 - 7, 0.127, 0.016, 1.06, 0xf4dfb2)
          f.box(0, 0.024, 8.7, 9.7, 0.024, 0.2, 0xffb348)
        },
        'Exam drop-off',
      )
    : null
  if (bay) bay.position.set(47.6, 0.033, 385.2)
  return (run, hint, yaw, time) => {
    o.reset()
    for (const b of run.blocks) {
      if (Math.abs(run.x - b.x) > 115 || Math.abs(run.z - b.z) > 115) continue
      models[b.kind](b, b.w + 0.21, b.d + 0.18, b.angle)
    }
    o.draw()
    water(run, time)
    if (bay) bay.visible = !!run.vehicle && run.driver.at > 1850
    finish.visible = track.open ? run.z < -218 : !run.vehicle
    for (const [i, m] of markers.entries()) m.visible = i >= run.pickup && Math.abs(run.z - m.position.z) < 125
  }
}
