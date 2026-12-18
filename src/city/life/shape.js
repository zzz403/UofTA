import * as T from 'three'
import { Batch, TAU } from '../geometry.js'

// The moving objects use the same packed vertex colours as the buildings.
// Smooth ellipsoids for organic outlines, with a local fore/aft tilt.
export function oval(b, [x, y, z], [w, h, d], colour, turn = 0, steps = 12, rings = 7, tag = 0) {
  const cs = Math.cos(turn),
    sn = Math.sin(turn),
    first = b.p.length / 3
  const tint = new T.Color(colour).toArray().map((c) => Math.round(c * 255))
  for (let j = 0; j <= rings; j++) {
    const a = (j / rings - 0.5) * Math.PI,
      v = Math.sin(a),
      r = Math.cos(a)
    for (let i = 0; i < steps; i++) {
      const u = r * Math.sin((i * TAU) / steps),
        q = r * Math.cos((i * TAU) / steps)
      const nx = u / w,
        ny = v / h,
        nz = q / d,
        n = Math.hypot(nx, ny, nz)
      b.point(
        [x + w * u, y + h * v * cs + d * q * sn, z + d * q * cs - h * v * sn],
        [nx / n, (ny * cs + nz * sn) / n, (nz * cs - ny * sn) / n],
        tint,
        [tag, 0, 0, 0],
      )
      if (j) {
        const k = first + j * steps + i,
          l = first + j * steps + ((i + 1) % steps)
        if (j > 1) b.i.push(k - steps, l - steps, l)
        if (j < rings) b.i.push(k - steps, l, k)
      }
    }
  }
}
export function geometry(make) {
  const b = new Batch()
  make(b)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
  g.setAttribute('normal', new T.Int8BufferAttribute(b.n, 3, true))
  g.setAttribute('color', new T.Uint8BufferAttribute(b.c, 3, true))
  g.setAttribute(
    'surface',
    new T.Uint8BufferAttribute(
      b.a.filter((_, i) => i % 4 === 0),
      1,
    ),
  )
  g.setIndex(b.i)
  g.computeBoundingSphere()
  return g
}
export function pool(parent, geo, material, capacity, name, shadow = true) {
  const mesh = new T.InstancedMesh(geo, material, capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.name = name
  mesh.frustumCulled = false
  mesh.receiveShadow = shadow
  mesh.count = 0
  mesh.visible = false
  parent.add(mesh)
  return mesh
}
export function commit(mesh, ...attributes) {
  mesh.visible = mesh.count > 0
  if (!mesh.visible) return
  for (const a of [mesh.instanceMatrix, ...attributes]) {
    if (!a) continue
    a.clearUpdateRanges()
    a.addUpdateRange(0, a.itemSize * mesh.count)
    a.needsUpdate = true
  }
}
// Small pooled ground contacts keep tyres and feet grounded in shade, where
// a directional silhouette would otherwise have very little contrast.
export function contact(parent, capacity, diffuse=0) {
  const g = new T.PlaneGeometry(2, 2)
  g.rotateX(-Math.PI / 2)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {},
    vertexShader: `varying vec2 q;
    void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;
    void main(){
      vec2 d=q*q;
      float a=${diffuse ? 'pow(max(0.,1.-dot(q,q)),2.)*'+diffuse.toFixed(3) : '1.-smoothstep(.02,.98,dot(d,d))'};
      gl_FragColor=vec4(.014,.009,.017,.63*a);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = pool(parent, g, mat, capacity, 'Contact shade', false)
  mesh.layers.set(1)
  const m = new T.Matrix4(),
    scale = new T.Vector3()
  return {
    reset() {
      mesh.count = 0
    },
    add(x, y, z, w, d, turn = 0, basis = null) {
      if(mesh.count>=capacity)return
      if(basis)m.copy(basis)
      else m.makeRotationY(turn)
      m.scale(scale.set(w, 1, d)).setPosition(x, y, z)
      mesh.setMatrixAt(mesh.count++, m)
    },
    draw() {
      commit(mesh)
    },
  }
}

export function shadowPool() {
  let pass
  const silhouettes = []
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { centre: { value: new T.Vector2() } },
    vertexShader: `uniform vec2 centre;
    void main(){
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      gl_Position=vec4((p.xz+p.y*vec2(243.,-83.)/94.-centre)/27.,0.,1.);
    }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  })
  return {
    add(geo, capacity) {
      const m = pool(new T.Group(), geo, material, capacity, 'Live sunlight', false)
      silhouettes.push(m)
      return m
    },
    dispose(){
      for(const m of silhouettes){
        m.removeFromParent()
        m.dispose()
      }
      material.dispose()
    },
    project(scene, x, z, enabled) {
      if (!pass) {
        pass = scene
        for (const m of silhouettes) pass.add(m)
      }
      material.uniforms.centre.value.set(x, z)
      for (const m of silhouettes) m.visible=enabled && m.count>0
      return silhouettes.some((m) => m.visible)
    },
  }
}
