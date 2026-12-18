import * as T from 'three'
import { night, nightUniforms } from '../../night.js'
import { tex } from '../../kit.js'
import { TAU, frame } from '../geometry.js'
import { pool, geometry, oval, commit, contact } from './shape.js'
import { junctionAt, light } from './traffic.js'

const dark = 0x181c22,
  trim = 0x33393e,
  chrome = 0xb9c1c5,
  white = 0xffffff
const paint = 1,
  glass = 2,
  tail = 3,
  head = 4
export const colours = [
  0x152d46, 0xced1d3, 0x983338, 0xd6c8b4, 0x3d6c7d, 0x2d313b, 0xebe9df, 0x2d4b3e, 0x969ca2, 0x524846,
].map((v) => new T.Color(v))

// Bevelled horizontal sections. Local +Z is the hood. The short rear
// overhangs, rising belt lines and rear windows differ for each body.
export function carBody(b, type, close) {
  const suv = type === 1,
    hatch = type === 2
  const w = suv ? 0.94 : hatch ? 0.867 : 0.907
  const d = [2.26, 2.34, 2.08][type]
  const belt = suv ? 1.068 : hatch ? 0.987 : 0.924
  const top = suv ? 1.694 : hatch ? 1.5 : 1.439
  const back = suv ? -2.156 : hatch ? -1.935 : -1.738
  const roofEnd = suv ? -1.885 : hatch ? -1.567 : -0.972
  const a = suv ? 1.174 : hatch ? 1.071 : 1.134
  const front = suv ? 0.543 : 0.391
  let previous
  function shell(y, x, rear, nose, r, tag = paint, colour = white, slope = 0) {
    const ring = [
      [-x, rear + r],
      [-x, nose - r],
      [-x + r * 0.27, nose - r * 0.34],
      [-x + r, nose],
      [x - r, nose],
      [x - r * 0.27, nose - r * 0.34],
      [x, nose - r],
      [x, rear + r],
      [x - r * 0.35, rear + r * 0.22],
      [x - r, rear],
      [-x + r, rear],
      [-x + r * 0.35, rear + r * 0.22],
    ].map(([u, v]) => [u, y - v * slope, v])
    if (previous)
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length
        b.quad(previous[i], previous[j], ring[j], ring[i], colour, tag)
      }
    previous = ring
  }
  shell(0.162, w - 0.105, -d + 0.179, d - 0.16, 0.236)
  shell(0.267, w - 0.026, -d + 0.038, d - 0.042, 0.228, 0, dark)
  shell(0.322, w - 0.026, -d + 0.023, d - 0.022, 0.225, 0, suv ? trim : dark)
  shell(0.462, w - 0.016, -d, d, 0.227, paint, 0xb1b1b1)
  shell(0.719, w, -d + 0.047, d - 0.044, 0.22, paint, 0xe1e1e1, 0.021)
  shell(belt - 0.105, w - 0.031, -d + 0.093, d - 0.116, 0.24, paint, white, 0.034)
  shell(belt - 0.026, w - 0.087, back - 0.057, a + 0.042, 0.133, paint, white, 0.034)
  shell(belt, w - 0.1, back, a, 0.102, 0, dark, 0.034)
  shell(top - 0.096, w - 0.235, roofEnd, front, 0.092, glass, 0x273441)
  shell(top - 0.034, w - 0.273, roofEnd + 0.075, front - 0.04, 0.103, paint)
  shell(top, w - 0.365, roofEnd + 0.154, front - 0.105, 0.124, paint)
  for (let i = 0; i < previous.length; i++)
    b.triangle(previous[i], previous[(i + 1) % previous.length], [0, top + 0.026, -0.32], white, paint)
  // Paired lights, radiator, rocker panels and rubber window surrounds.
  const rear = frame(b, 0, -d, Math.PI),
    nose = frame(b, 0, d)
  nose.box(0, 0.575, -0.038, 1.027, 0.286, 0.127, dark)
  nose.box(0, 0.363, -0.022, 1.216, 0.093, 0.077, trim)
  rear.box(0, 0.559, 0.007, 0.44, 0.237, 0.038, dark)
  for (const f of [nose, rear]) {
    f.box(0, 0.542, 0.033, 0.342, 0.166, 0.021, 0xd9dedb)
    if (close) {
      f.box(0, 0.595, 0.046, 0.319, 0.021, 0.013, 0x34547c)
      for (let i = 0; i < 7; i++)
        f.box((i - 3) * 0.039, 0.527, 0.046, i === 3 ? 0.014 : 0.025, i === 3 ? 0.023 : 0.071, 0.014, 0x3d526a)
      f.box(0, 0.303, -0.034, 1.278, 0.024, 0.121, 0x87909a)
    }
  }
  if (close) {
    for (let i = 0; i < 4; i++) nose.box(0, 0.641 + 0.026 * i, 0.031, 0.974, 0.009, 0.015, 0x656d74)
    rear.box(0, 0.78, -0.021, 0.711, 0.026, 0.066, chrome)
    rear.box(0, 0.339, -0.021, 1.391, 0.063, 0.094, trim)
    rear.box(0, belt + 0.082, -d - back + 0.002, 0.534, 0.045, 0.078, 0x961a1a, tail)
    if (hatch || suv) rear.box(0, top - 0.046, -d - roofEnd + 0.04, 1.319, 0.049, 0.221, 0x929ba0, paint)
    for (const f of [nose, rear]) {
      f.box(0, 0.711, 0.021, 0.115, 0.067, 0.019, chrome)
      f.box(0, 0.713, 0.033, 0.056, 0.033, 0.012, dark)
    }
  }
  for (const s of [-1, 1]) {
    const x = w * s
    nose.box(s * 0.637, 0.687, -0.076, 0.431, 0.146, 0.14, dark, 0, 0.35 * s)
    nose.box(s * 0.637, 0.699, -0.046, 0.407, 0.085, 0.138, 0xf5e5bc, head, 0.35 * s)
    rear.box(s * 0.618, 0.739, -0.073, 0.462, 0.137, 0.177, 0xa11717, tail, 0.267 * s)
    rear.box(s * 0.606, 0.665, -0.042, 0.394, 0.038, 0.126, 0x772128, 0, 0.289 * s)
    const pillar = (start, end, r, tint, tag) =>
      b.rod(
        [s * (w - 0.1), belt - start * 0.034, start],
        [s * (w - 0.232), top - 0.086, end],
        r,
        tint,
        r * 0.92,
        close ? 7 : 4,
        tag,
      )
    pillar(a - 0.072, front - 0.052, 0.049, white, paint)
    pillar(back + 0.061, roofEnd + 0.069, suv ? 0.088 : 0.101, white, paint)
    pillar(-0.228, -0.297, 0.052, dark, 0)
    for (const sign of [-1, 1]) {
      const z = sign * 1.34
      // Tyres, arch lip, a recessed alloy rim and spinning split spokes.
      const disc = (at, r, colour, tag = 0, width = 0.015) =>
        b.rod([x + s * (at - width), 0.337, z], [x + s * at, 0.337, z], r, colour, r, close ? 24 : 11, tag)
      disc(0.011, 0.382, 0x111419, 0, 0.18)
      disc(0.024, 0.337, dark, 0, 0.193)
      disc(0.033, 0.23, 0x94999c)
      if (close) {
        disc(0.038, 0.207, trim)
        disc(0.041, 0.157, 0x545656)
        disc(0.044, 0.092, 0x363739)
        disc(0.067, 0.062, chrome, 0, 0.026)
        for (let i = 0; i < 6; i++)
          for (let j of [-1, 1]) {
            const angle = (i * TAU) / 6
            function spoke(r, a) {
              return [x + 0.053 * s, 0.337 + r * Math.sin(a), z + r * Math.cos(a)]
            }
            b.rod(spoke(0.049, angle), spoke(0.214, angle + j * 0.197), 0.023, chrome, 0.011, 4, 5)
          }
        const r = (angle) => [x + s * 0.006, 0.337 + 0.394 * Math.sin(angle), z + 0.394 * Math.cos(angle)]
        for (let k = 0; k < 13; k++)
          b.rod(
            r((k * Math.PI) / 13),
            r(((k + 1) * Math.PI) / 13),
            0.014,
            suv ? trim : 0xababab,
            0.014,
            4,
            suv ? 0 : paint,
          )
      }
    }
    if (!close) continue
    b.rod(
      [s * (w - 0.093), belt + 0.02, back + 0.056],
      [s * (w - 0.093), belt - 0.035, a - 0.076],
      0.016,
      chrome,
    )
    b.rod([x, belt - 0.064, 0.725], [x + s * 0.076, belt + 0.059, 0.742], 0.029, trim)
    oval(b, [x + s * 0.108, belt + 0.061, 0.726], [0.124, 0.068, 0.095], dark, 0.06, 10, 5)
    oval(b, [x + s * 0.108, belt + 0.083, 0.734], [0.117, 0.051, 0.094], white, 0.06, 10, 5, paint)
    b.box(x + s * 0.107, belt + 0.057, 0.642, 0.167, 0.078, 0.008, 0x9daeb7)
    for (let k of [-1.086, -0.174, 0.895]) {
      b.rod([x - 0.018 * s, 0.32, k], [x + 0.003 * s, 0.692, k], 0.007, trim)
      b.rod([x + 0.003 * s, 0.692, k], [x - 0.046 * s, belt - 0.052, k - 0.013], 0.007, trim)
    }
    for (let k of [-0.887, -0.046]) {
      b.box(x + s * 0.006, belt - 0.164, k, 0.044, 0.039, 0.163, 0x727477)
      b.box(x + s * 0.022, belt - 0.159, k, 0.026, 0.022, 0.153, chrome)
    }
    if (suv) b.rod([x * 0.626, top + 0.016, -1.633], [x * 0.626, top + 0.016, 0.393], 0.028, 0x545b5f)
    b.box(x, 0.335, 0, 0.034, 0.051, 1.937, trim)
    nose.box(s * 0.654, 0.693, 0.014, 0.243, 0.025, 0.012, white, head, 0.35 * s)
    nose.box(s * 0.649, 0.391, -0.019, 0.232, 0.078, 0.048, dark)
    nose.box(s * 0.66, 0.401, 0.009, 0.156, 0.023, 0.024, 0xe3d8b4, head)
    rear.box(s * 0.573, 0.742, 0.019, 0.219, 0.032, 0.024, 0xffb67b, 0, 0.26 * s)
    b.box(s * 0.512, 0.267, -d + 0.026, 0.211, 0.062, 0.051, dark)
  }
}
function finish() {
  const mat = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 48,
    specular: 0x333537,
    side: T.DoubleSide,
  })
  mat.onBeforeCompile = (s) => {
    nightUniforms(s)
    s.uniforms.roadSky = { value: tex.skyURL }
    s.vertexShader =
      `attribute float surface; attribute vec4 paintRoll;
      varying vec2 coat;
    ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      coat=vec2(surface,step(7.,paintRoll.w));
      if(surface==1.)vColor.xyz*=paintRoll.rgb;
      if(surface==5.){
        vec2 pivot=vec2(.337,1.34*sign(position.z));
        float r=paintRoll.w-coat.y*8.;
        float a=sin(r),b=cos(r);
        transformed.yz=mat2(b,a,-a,b)*(position.yz-pivot)+pivot;
      }
    `,
      )
    s.fragmentShader =
      `uniform sampler2D roadSky; varying vec2 coat;
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if(coat.x==1.||coat.x==2.){
        vec3 eyeDir=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float u=.591+(atan(ray.z,ray.x)-2.813)/6.2831853;
        float v=.501+asin(clamp(ray.y,-1.,1.))/3.14159265;
        vec3 sky=textureLod(roadSky,vec2(u,clamp(v,.51,.95)),2.75).rgb;
        sky*=mix(vec3(1.),vec3(.084,.129,.217),night);
        float fres=pow(1.-max(0.,dot(normal,eyeDir)),3.);
        vec3 colour=mix(vec3(.04,.056,.052),sky,smoothstep(-.065,.37,ray.y));
        if(coat.x==2.)outgoingLight=outgoingLight*.55+colour*(.105+.32*fres);
        else outgoingLight+=colour*(.025+.21*fres);
      }else if(coat.x==3.)outgoingLight+=vec3(.27,.008,.004)*(.18+1.138*night+2.63*coat.y);
      else if(coat.x==4.)outgoingLight+=vec3(.63,.61,.52)*(1.+1.61*night);
      #include <opaque_fragment>
    `,
      )
  }
  return mat
}

function trafficHeads(parent, data) {
  const heads = []
  for (const p of data.signals) {
    const j = junctionAt(p)
    if (!j) continue
    const [X, Z, A] = p
    const angle = (A * Math.PI) / 180
    for (const side of [-1, 1]) {
      const f = frame(null, X * 0.1, Z * 0.1, angle, 0.034).local(
        0,
        0,
        side > 0 ? 3.378 : 0.569,
        side * Math.PI * 0.5,
      )
      const [x, y, z] = f.at(0, 5.067, 0.242)
      heads.push({ j, x, y, z, turn: angle + side * Math.PI * 0.5, cross: A % 180 === 0 })
    }
  }
  const lamp = pool(
    parent,
    new T.CircleGeometry(0.139, 13),
    new T.MeshBasicMaterial({ toneMapped: false }),
    heads.length,
    'Traffic lights',
    false,
  )
  const tint = [0x3bff9f, 0xffc12c, 0xff351b].map((h) => new T.Color(h).multiplyScalar(1.55))
  const m = new T.Matrix4()
  return (x, z, time) => {
    lamp.count = 0
    if (Math.abs(x + 175) < 157) {
      for (const h of heads) {
        if ((x - h.x) ** 2 + (z - h.z) ** 2 > 131 ** 2) continue
        const phase = light(h.j, time, h.cross)
        m.makeRotationY(h.turn).setPosition(h.x, h.y + (phase - 1) * 0.374, h.z)
        lamp.setColorAt(lamp.count, tint[phase])
        lamp.setMatrixAt(lamp.count++, m)
      }
    }
    commit(lamp, lamp.instanceColor)
  }
}
// Two overlapping dipped beams follow each car. A single instanced pass
// illuminates the road without a shadow-casting spotlight per vehicle.
function dippedBeams(parent, count) {
  const g = new T.PlaneGeometry(5.26, 10.6).rotateX(-Math.PI / 2)
  g.translate(0, 0.054, 7.17)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 q;
    void main(){
      q=vec2(position.x,position.z-1.87);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec2 q;
    void main(){
      float t=q.y/10.6;
      float front=abs(q.x)-(.636+.21*t);
      float radius=.237+1.051*t;
      float lateral=front/radius;
      float width=exp(-lateral*lateral*1.619);
      float beam=smoothstep(.026,.179,t)*(1.-smoothstep(.29,1.,t));
      float wet=.71+.29*sin(72.*q.y+11.*q.x)*sin(51.*q.x-6.*q.y);
      float bloom=smoothstep(.0,.035,t)*exp(-13.*t-31.*abs(front))*wet;
      gl_FragColor=vec4(vec3(.973,.862,.646)*(.138*beam*width+.197*bloom),1.);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = pool(parent, g, mat, count, 'Dipped headlights', false)
  mesh.renderOrder = 2
  return mesh
}

export function motorPool(parent, data, traffic, shadows, mobile) {
  const fleet = [],
    mat = finish(),
    shade = contact(parent, traffic.cars.length + 1),
    m = new T.Matrix4()
  const signals = trafficHeads(parent, data)
  const beams = dippedBeams(parent, traffic.cars.length + 1)
  const headlightScale = new T.Vector3(1.37, 1, 1.63)
  for (let i = 0; i < 3; i++) {
    const variants = []
    const capacity = traffic.cars.filter((c) => c.type === i).length + 1
    for (const close of [false, true]) {
      const g = geometry((b) => carBody(b, i, close))
      const attr = new T.InstancedBufferAttribute(new Float32Array(4 * capacity), 4)
      g.setAttribute('paintRoll', attr.setUsage(T.DynamicDrawUsage))
      variants.push(pool(parent, g, mat, capacity, 'St. George • ' + ['Saloon', 'Crossover', 'Hatchback'][i]))
    }
    fleet.push({ variants, shadow: shadows.add(variants[0].geometry, capacity) })
  }
  return (x, z, yaw, economy, source = traffic, driver = null, filming = false) => {
    signals(x, z, source.time)
    for (const { variants, shadow } of fleet) variants[0].count = variants[1].count = shadow.count = 0
    beams.count = 0
    if (night.value && driver?.motor && !(driver.freeDrive && (driver.car.below || driver.car.onRamp))) {
      // Anchor the driving lights to the blended camera between input ticks.
      m.makeRotationY(Math.PI - yaw)
        .scale(headlightScale)
        .setPosition(x, 0.019, z)
      beams.setMatrixAt(beams.count++, m)
    }
    shade.reset()
    if (x > -750 && x < 115) {
      const reach = mobile || economy ? 158 : 247
      const near = mobile || economy ? 32 : 49
      for (const c of source.cars) {
        if (c.occupied) continue
        const dx = c.x - x,
          dz = c.z - z,
          r2 = dx * dx + dz * dz
        if (r2 > reach * reach) continue
        // Keep the lens clear if an oncoming car passes directly through
        // the short third-person camera move. Traffic simulation continues.
        if (filming && r2 < 9.55) continue
        m.makeRotationY(c.yaw).setPosition(c.x, 0.031, c.z)
        const { variants, shadow } = fleet[c.type]
        if (night.value && !c.parked && r2 < 97 ** 2) beams.setMatrixAt(beams.count++, m)
        if (r2 < 39 ** 2) shadow.setMatrixAt(shadow.count++, m)
        if (r2 > 81 && dx * Math.sin(yaw) - dz * Math.cos(yaw) < -4) continue
        const mesh = variants[+(r2 < near * near)],
          colour = colours[c.paint]
        mesh.geometry.attributes.paintRoll.setXYZW(
          mesh.count,
          colour.r,
          colour.g,
          colour.b,
          c.roll + (c.brake ? 8 : 0),
        )
        mesh.setMatrixAt(mesh.count++, m)
        shade.add(c.x, 0.059, c.z, 1.29, c.half + 0.28, c.yaw)
      }
    }
    for (const { variants, shadow } of fleet) {
      commit(shadow)
      for (const mesh of variants) commit(mesh, mesh.geometry.attributes.paintRoll)
    }
    commit(beams)
    shade.draw()
  }
}
