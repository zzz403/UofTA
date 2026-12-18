import { night,nightUniforms } from './night.js'
import { pavingSurface, rainOnStone } from './rainstone.js'
import { shore, inWater } from './pools.js'
import { receiveStudents } from './shadows.js'
import { hydrology, fieldUniforms } from './terrain.js'
import { irradiance } from './daylight.js'
import { T, scene, mats, tau, rand, pick, ground, flush, batch } from './kit.js'
import { site } from './grounds.js'

// The map, the water surface and the player's shoes all use this shoreline.
export const pools = []
export const flooded = (x, z) => inWater(pools, x, z)
export function rainGarden() {
  batch('rain')
  const add = (x, z, r, s) => {
    let phase = rand(0, tau),
      outline = []
    for (let i = 0; i < 88; i++) {
      let a = (i * tau) / 88,
        l = shore(r, phase, a)
      outline.push([x + l * Math.cos(a), z + s * l * Math.sin(a)])
    }
    pools.push({ x, z, r, s, phase, outline })
    ground(outline, 0.026 + rand(0, 0.003), 'water')
  }
  mats.water = { mat: new T.MeshLambertMaterial({ color: 0x344845 }), size: 1 }
  // A staggered band across the lawn, with dry channels between the wider pools.
  const bands = [
    [62, -8],
    [56, -3.5],
    [50, 1.6],
    [44, 6.6],
    [38, 12],
    [32, 17.6],
    [26, 22],
    [20, 26.7],
    [14, 33.1],
    [8, 39],
    [2, 43],
    [-4, 47.7],
    [-10, 54.2],
    [-16, 59.6],
    [-22, 64.5],
  ]
  for (let [i, [x, z]] of bands.entries()) {
    for (let side of [-1, 1]) {
      let gap = rand(3.8, 6.4),
        size = rand(1.65, 3.57)
      let a = x + side * gap * 0.659,
        b = z + side * gap * 0.751
      if (a < 60 && b < 69) add(a, b, size, rand(0.55, 1.03))
      if (i % 2 === 0 && x < 51 && x > -12)
        add(x + side * 8.49, z + side * 9.64, rand(2.3, 4.3), rand(0.48, 1.22))
    }
    if ([1, 4, 7, 10, 13].includes(i)) add(x, z, rand(1.14, 1.52), rand(0.7, 1.09))
  }
  for (const p of [
    [59, -5.3, 1.44, 0.62],
    [63, -11.3, 0.96, 0.55],
    [60, -16, 2.5, 0.55],
    [52, 10, 3.2, 0.68],
    [-24, 68, 1.4, 0.69],
    [-28, 64, 2.6, 0.86],
    [-19, 69, 2.26, 0.68],
    [-7, 68, 3.22, 0.72],
    [8, 68, 3.89, 0.71],
    [28, 60, 2.44, 0.62],
  ])
    add(...p)
  for (let j = 0; j < 105; j++) {
    let x = rand(-59, 59),
      z = rand(-65, 66)
    if (Math.hypot(x, z) < 61 && Math.hypot(x, z) > 8 && Math.abs(x * 0.86 + z - 45) > 9)
      add(x, z, rand(0.56, 3.92), rand(0.44, 1.13))
  }
  hydrology(site.grass, pools)
  // A few hundred windblown maple leaves caught in the curb and the wet forecourt.
  const leaf = [
    [-0.15, -0.18],
    [-0.78, -0.28],
    [-0.62, -0.11],
    [-1, 0.31],
    [-0.78, 0.32],
    [-0.72, 0.59],
    [-0.36, 0.36],
    [-0.49, 0.93],
    [-0.2, 0.78],
    [0, 1.3],
    [0.2, 0.78],
    [0.49, 0.93],
    [0.36, 0.36],
    [0.72, 0.59],
    [0.78, 0.32],
    [1, 0.31],
    [0.62, -0.11],
    [0.78, -0.28],
    [0.15, -0.18],
    [0.03, -0.68],
    [-0.03, -0.68],
  ]
  for (let k = 0; k < 1800; k++) {
    let [x, z] = pick(site.ring)
    if (k < 350) {
      x = rand(72, 95)
      z = rand(-20, -13)
    } else {
      x += rand(-6, 6)
      z += rand(-6, 6)
    }
    let a = rand(0, tau),
      r = rand(0.028, 0.105),
      c = Math.cos(a) * r,
      s = Math.sin(a) * r
    ground(
      leaf.map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]),
      rand(0.036, 0.041),
      'solid',
      pick([0xb55818, 0xe89a22, 0xf5c14d, 0x96502c, 0x8d6628, 0xaba432]),
    )
  }
  flush()
}
export function rainLight(renderer, camera, mobile,secondary) {
  const mirror = new T.PerspectiveCamera(),
    vp = new T.Matrix4(),
    sz = new T.Vector2()
  const buffer = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const uniforms = {
    reflected: { value: buffer.texture },
    mirrorClip: { value: vp },
    seconds: { value: 0 },
    grain: { value: mats.pave.mat.map },
    impact: { value: new T.Vector3(0, 0, -50) },
  }
  // Oblique projections are unnecessary on a horizontal plane when all ground
  // meshes are culled. Steps use a separate, softer environment reflection.
  const hidden = scene.children.filter((o) =>
    ['pave', 'grass', 'water', 'shade', 'bed', 'steps', 'blades', 'cast'].includes(o.name),
  )
  for (const key of ['water', 'pave', 'steps']) {
    const mat = mats[key].mat
    mat.customProgramCacheKey = () => key
    mat.onBeforeCompile = (s) => {
      if (key === 'steps') irradiance(s)
      else nightUniforms(s,true)
      if(key!=='water')s.fragmentShader=s.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n'+pavingSurface(key==='steps'))
      fieldUniforms(s)
      s.uniforms.grassBlades = { value: mats.grass.mat.map }
      Object.assign(s.uniforms, uniforms)
      s.vertexShader =
        'varying vec3 wPos;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwPos=position;')
      s.fragmentShader =
        `
    varying vec3 wPos;
    uniform mat4 mirrorClip;
    uniform float seconds;
    uniform sampler2D reflected,grain,grassBlades;
    uniform vec3 impact;
    ` +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    vec2 at=wPos.xz;
    vec3 view=normalize(cameraPosition-wPos);
    vec3 sun=normalize(vec3(-243.,94.,83.));
    vec4 coord=mirrorClip*vec4(wPos,1.);
    vec2 uvR=coord.xy/coord.w*.5+.5;
    float fresnel=pow(clamp(1.-view.y,.0,1.),3.6);
    vec2 grainA=texture2D(grain,at*.64).rg;
    vec2 grainB=texture2D(grain,at*.376+vec2(.31,.6)).rg;
    vec2 dv=(grainA-grainB)*.088;
    float coverage,blur,sharp;
    ${
      key === 'water'
        ? `
     float patch1=turfNoise(at*.84);
     float patch2=turfNoise(at*2.66+vec2(5.439,2.72));
     float patch3=turfNoise(at*11.36+vec2(.27,8.2));
     float micro=turfNoise(at*65.2);
     float t=seconds;
     vec2 p=at+vec2(.33,.61);
     vec2 shift=vec2(patch3,micro)-.5;
     float shore=textureLod(wetAreas,at/192.+.5+shift*.00102,1.22).r;
     float margin=smoothstep(.446,.884,shore+.132*shift.x);
     float blades=texture2D(grassBlades,p*.625).g;
     if(margin+.16*micro<.23+blades*.63)discard;
     vec2 ripPos=p*.753+vec2(4.72,9.1);
     vec2 centre=.18+.64*vec2(turfNoise(floor(ripPos)+.5),turfNoise(floor(ripPos)+19.5));
     vec2 radial=fract(ripPos)-centre;
     float phase=fract(t*.49+turfNoise(floor(ripPos)+.5)*5.);
     float l=length(radial)-phase*.34;
     float ring=sin(l*146.)*exp(-abs(l)*31.)*pow(1.-phase,1.25);
     vec2 foot=at-impact.xy;
     float age=clamp(t-impact.z,0.,1.);
     float v=length(foot)-age*1.42;
     vec2 wind=vec2(sin(p.x*12.+sin(p.y*21.+t)+t),cos(p.y*11.+1.5*sin(p.x*16.-t)+t*.735));
     vec2 drift=vec2(turfNoise(at*4.2+t*.36),turfNoise(at*8.4-t*.8))-.5;
     dv=dv*.12+.00128*wind+.0048*drift+.041*radial*ring+foot*.057*sin(v*44.)*exp(-abs(v)*6.)*(1.-age);
     blur=.65+1.21*(1.-margin);
     coverage=(.25+.665*fresnel)*(.13+.87*margin)*(.93+.075*patch3);
     sharp=margin*.78;
     vec3 silt=vec3(.057,.049,.024)*(.74+.6*patch2);
     outgoingLight=mix(silt*(.88+micro*.68),outgoingLight*(.76+.61*patch1),smoothstep(.25,.94,margin));
     outgoingLight+=vec3(.58,.82,1.)*abs(ring)*.17;
    `
        : rainOnStone(key === 'steps')
    }
    vec2 border=min(uvR,1.-uvR);
    coverage*=smoothstep(.0,.042,min(border.x,border.y))*step(0.,coord.w);
    coverage*=1.-smoothstep(118.,157.,length(cameraPosition.xz));
    vec2 uvClamp=clamp(uvR+dv,.002,.998);
    vec3 mirroredWet=textureLod(reflected,uvClamp,blur).rgb;
    float glint=dot(normalize(vec3(-view.x,view.y,-view.z)+vec3(dv.x,0.,dv.y)*3.),sun);
    float mask=clamp(dot(outgoingLight,vec3(1.5,1.7,1.)),.05,1.);

    outgoingLight=mix(outgoingLight,mirroredWet*vec3(.88,.951,.985),coverage);
    outgoingLight+=mix(vec3(1.,.806,.602),vec3(.036,.064,.116),night)*mask*coverage*sharp*(pow(max(0.,glint),86.)*.74+pow(max(0.,glint),840.)*1.54);
    if(night>.5){
      ${key === 'water' ?
      'outgoingLight*=vec3(.46,.565,.731);outgoingLight+=afterRain(wPos,view,micro,margin);'
      : 'outgoingLight+=localLight(wPos,vec3(0.,1.,0.))*diffuseColor.rgb*(.86-.47*hollow);outgoingLight+=afterRain(wPos,view,pepper,.165*damp+.835*hollow);'}
    }
    // Keep highlights inside the display range even when a wet pavement
    // is viewed straight into the bright patch of sky.
    float rainPeak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    if(rainPeak>.42)outgoingLight*=(.42+.497*(1.-exp(-1.83*(rainPeak-.42))))/rainPeak;
    #include <opaque_fragment>`,
        )
      if (key !== 'steps') receiveStudents(s, 'wPos.xz')
    }
    mat.needsUpdate = true
  }
  // A world-space reflection stays anchored while the eye moves a few cm.
  // Keep the texture and its view-projection matrix as a single snapshot.
  // Ripples, rain and walking animation still run on every rendered frame.
  const from = new T.Vector3()
  const rotation = new T.Quaternion()
  let pastNight, since = Infinity, time = 0, lastAspect = 0, lastFov = 0
  return {
    splash(x, z) {
      uniforms.impact.value.set(x, z, time)
    },
    update(dt, outer = false, balanced=false, roaming=false, sheltered=false) {
      time += dt
      uniforms.seconds.value = time
      camera.updateMatrixWorld()
      since+=dt
      if (outer || sheltered || camera.rotation.x>camera.fov*.0092+.062) return
      const moved=camera.position.distanceToSquared(from)
      const rotated=1-Math.abs(camera.quaternion.dot(rotation))
      const far=camera.position.x**2+camera.position.z**2>13924
      // The roaming camera moves at up to 8.4 m/s. Reproject from a
      // common snapshot between updates, while every ripple keeps animating.
      const interval=far?.146:roaming?(mobile||balanced?.112:.087):mobile||balanced?.067:.047
      if(dt && pastNight===night.value && camera.aspect===lastAspect && Math.abs(camera.fov-lastFov)<1.26){
        // The light volume moves only every fifteen metres. Reproject the
        // last planar image for that single frame. Big turns and deliberate
        // teleports still require a fresh image immediately.
        if(renderer.shadowMap.needsUpdate&&since<.216&&moved<4&&rotated<.0023)return
        if (roaming && moved<.0025 && rotated<.00003 && since<.114) return
        if(since<interval&&moved<(far?1.82:roaming?.48:.027)&&rotated<(far?.0013:roaming?.00094:.000198))return
      }
      pastNight=night.value
      since=0
      from.copy(camera.position)
      rotation.copy(camera.quaternion)
      lastAspect=camera.aspect
      lastFov=camera.fov
      mirror.projectionMatrix.copy(camera.projectionMatrix)
      mirror.projectionMatrix.elements[0]*=roaming?.922:.952
      mirror.projectionMatrix.elements[5]*=.952
      mirror.position.copy(camera.position)
      mirror.position.y = 0.064 - camera.position.y
      mirror.rotation.set(-camera.rotation.x, camera.rotation.y, -camera.rotation.z, 'YXZ')
      mirror.updateMatrixWorld()
      vp.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      renderer.getDrawingBufferSize(sz)
      const cap=roaming?(mobile?480:balanced?608:816):mobile?570:1024
      const ratio = Math.min(roaming?.46:.54,cap / Math.max(sz.x,sz.y))
      const w=Math.ceil(sz.x*ratio),h=Math.ceil(sz.y*ratio)
      buffer.setSize(w,h)
      // The reflected eye is below the paving. None of the region below
      // its horizon can be sampled by the wet ground. Retain a guard band
      // for the strongest ripple, filtered mip levels and camera roll.
      const horizon=.5+.5*Math.tan(camera.rotation.x)*mirror.projectionMatrix.elements[5]
      const bottom=camera.position.y>.1?Math.max(0,Math.min(h-1,Math.floor((horizon-.09)*h))):0
      buffer.scissorTest=bottom>0
      buffer.scissor.set(0,bottom,w,h-bottom)
      const visible = hidden.filter(o => o.visible)
      for (const o of visible) o.visible = false
      // Only the eye camera has all the shadow casters enabled. A refresh
      // consumed by the mirror would erase the shadows of the fine layer.
      const pending=renderer.shadowMap.needsUpdate
      const target=renderer.getRenderTarget()
      renderer.shadowMap.needsUpdate=false
      try{
        secondary(true)
        renderer.setRenderTarget(buffer)
        renderer.render(scene, mirror)
      }finally{
        secondary(false)
        renderer.setRenderTarget(target)
        renderer.shadowMap.needsUpdate=pending
        for (const o of visible) o.visible = true
      }
    },
  }
}

// Ballistic droplets originate at the foot, then fall back through the water.
// Reuse one pool of instances even when running through several touching pools.
export function spray() {
  const drops = [],
    m = new T.InstancedMesh(
      new T.SphereGeometry(1, 6, 4),
      new T.MeshBasicMaterial({ color: 0xd1f0ff, transparent: true, opacity: 0.76, depthWrite: false }),
      144,
    )
  m.count = 0
  m.frustumCulled = false
  const dummy = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    vel = new T.Vector3()
  scene.add(m)
  function burst(x, z, yaw, force) {
    for (let i = 0; i < force * 31; i++) {
      let a = rand(0, tau),
        v = rand(0.45, 2.36)
      drops.push({
        x: x + 0.34 * Math.sin(yaw),
        z: z - 0.34 * Math.cos(yaw),
        dx: v * Math.sin(a) + 1.02 * Math.sin(yaw),
        dz: v * Math.cos(a) - 1.02 * Math.cos(yaw),
        dy: rand(1.32, 4.16) * force,
        r: rand(0.004, 0.017),
        t: 0,
      })
    }
  }
  function tick(dt) {
    m.count = 0
    for (let j = drops.length - 1; j >= 0; j--) {
      let d = drops[j],
        t = (d.t += dt),
        h = 0.028 + (d.dy - 4.905 * t) * t
      if (h <= 0.02) {
        drops.splice(j, 1)
        continue
      }
      if (m.count === 144) continue
      vel.set(d.dx, d.dy - 9.81 * t, d.dz)
      const r = d.r * (1 - 0.64 * t)
      dummy.position.set(d.x + d.dx * t, h, d.z + d.dz * t)
      dummy.scale.set(r, r * (1 + 0.67 * vel.length()), r)
      dummy.quaternion.setFromUnitVectors(up, vel.normalize())
      dummy.updateMatrix()
      m.setMatrixAt(m.count++, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }
  return {
    burst,
    tick,
    reset: () => {
      drops.length = 0
      m.count = 0
    },
  }
}
