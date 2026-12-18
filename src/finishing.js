import { night } from './night.js'
import { terrainLight } from './daylight.js'
import { wetAreas } from './terrain.js'
import { T, scene, rand, tau } from './kit.js'

// A repeating field of individual shoots, fixed in world coordinates. Fade them
// into the lawn texture beyond the immediate walking area.
export function grassDetail(mobile) {
  const p = [],
    colors = [],
    uv = []
  for (let i = 0; i < (mobile ? 15300 : 58500); i++) {
    const span = i < (mobile ? 8300 : 25100) ? 5 : 15,
      x = rand(-span, span),
      z = rand(-span, span),
      a = rand(0, tau),
      dx = (span > 6 ? 0.017 : 0.008) * Math.cos(a),
      dz = (span > 6 ? 0.017 : 0.008) * Math.sin(a)
    const y = rand(0.023, 0.083),
      l = rand(0.64, 1.31)
    p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + rand(-0.03, 0.03), y, z + rand(-0.03, 0.03))
    const c = new T.Color(0x82983f).multiplyScalar(l)
    colors.push(0.037, 0.067, 0.013, 0.052, 0.094, 0.019, c.r, c.g, c.b)
    uv.push(x, z, span, x, z, span, x, z, span)
  }
  const geo = new T.BufferGeometry()
  for (let [k, data, n] of [
    ['position', p, 3],
    ['color', colors, 3],
    ['tile', uv, 3],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(data, n))
  const mat = new T.ShaderMaterial({
    uniforms: { night,wetAreas, terrainLight },
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `uniform sampler2D wetAreas,terrainLight; attribute vec3 tile;
   varying vec3 vColor;
   void main(){
    vec2 offset=2.*tile.z*floor((cameraPosition.xz-tile.xy+tile.z)/(2.*tile.z));
    vec2 root=tile.xy+offset;
    vec3 v=position;v.xz+=offset;
    vec2 area=textureLod(wetAreas,root/192.+.5,1.6).rg;
    float fade=(1.-smoothstep(tile.z*.54,tile.z,distance(root,cameraPosition.xz)))*area.y*(1.-smoothstep(.41,.84,area.x));
    float shade=textureLod(terrainLight,root/256.+.5,0.).r;
    v.y=v.y*fade-.003;
    vColor=color*(.56+.39*shade)*(.97-.54*area.x);
    // Even flattened blades have a footprint when seen from underneath.
    gl_Position=fade>.001?projectionMatrix*viewMatrix*vec4(v,1.):vec4(2.,2.,2.,1.);
   }`,
    fragmentShader: `uniform float night;varying vec3 vColor;void main(){
   gl_FragColor=vec4(vColor*mix(vec3(1.),vec3(.082,.169,.23),night),1.);
   #include <colorspace_fragment>
  }`,
  })
  const blades = new T.Mesh(geo, mat)
  blades.name = 'blades'
  blades.frustumCulled = false
  scene.add(blades)
}

// Neighbouring depth samples darken recesses, joints and contact areas.
// Antialias before the pass. Use the direct render path on touch devices.
export function makePass(renderer, camera, mobile) {
  if (mobile || !renderer.capabilities.maxSamples) return () => renderer.render(scene, camera)
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
  })
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const mat = new T.ShaderMaterial({
    uniforms: {
      rgb: { value: target.texture },
      depthMap: { value: target.depthTexture },
      res: { value: size },
      night, solar: { value: new T.Vector3() },
      nf: { value: new T.Vector2(camera.near, camera.far) },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 coord;
  uniform sampler2D rgb,depthMap;
  uniform vec2 res,nf;
  uniform vec3 solar;
  uniform float night;
  float dist(vec2 uv){
   float q=texture2D(depthMap,uv).r;
   return nf.x*nf.y/(nf.y-q*(nf.y-nf.x));
  }
  void main(){
   vec3 c=texture2D(rgb,coord).rgb;
   float z=dist(coord),ao=0.;
   if(z<205.){
    float width=clamp(res.y*.56/z,3.,24.);
    float t=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*3.14;
    // Rotate one direction through equal 2.4 radian increments.
    vec2 angle=vec2(cos(t),sin(t));
    const mat2 turn=mat2(-.737393716,.675463181,-.675463181,-.737393716);
    for(int i=0;i<7;i++){
     float r=1.+width*(float(i)+.4)/7.;
     vec2 duv=angle*r/res;
     angle=turn*angle;
     float d1=z-dist(coord+duv),d2=z-dist(coord-duv);
     float f=r*z/res.y;
     float v1=d1*inversesqrt(d1*d1+f*f);
     float v2=d2*inversesqrt(d2*d2+f*f);
     float occ=max(0.,v1+v2-.12);
     ao+=occ*(1.-smoothstep(.18,1.65+f*2.,max(abs(d1),abs(d2))));
    }
   }
   c*=1.-min(ao*.104,.54);
   vec2 delta=solar.xy-coord;
   float radius=length(delta*vec2(res.x/res.y,1.));
   if(solar.z>0.&&radius<1.1&&night<.5){
     float occlusion=0.;
     float jitter=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)));
     for (int i=0;i<14;i++){
       vec2 p=coord+delta*(float(i)+jitter)/14.;
       float d=texture2D(depthMap,p).r;
       occlusion+=smoothstep(.99938,.99995,d);
     }
     c+=vec3(1.,.726,.425)*exp(-radius*5.2)*occlusion*.036;
   }
   vec3 glow=vec3(0.);
   for(int i=0;i<8;i++){
    float a=float(i)*2.4;
    vec3 b=texture2D(rgb,coord+vec2(cos(a),sin(a))*(float(i)+1.5)*1.8/res).rgb;
    glow+=b*smoothstep(.52,.98,dot(b,vec3(.3,.59,.11)));
   }
   c+=glow*mix(.016,.046,night);
   c=c*1.087/(1.+.231*c);
   c=pow(max(c,vec3(.0)),vec3(1.047,1.033,1.019));
   c=c*vec3(1.034,1.,.98)+vec3(.004,.007,.013)*(1.-smoothstep(.0,.2,c.r));
   c*=mix(1.07,1.03,night)-.55*dot(coord-.5,coord-.5);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  post.add(quad)
  return (reduced=false) => {
    if(reduced)return renderer.render(scene,camera)
    const sun = mat.uniforms.solar.value
    sun.set(-243, 94, 83).transformDirection(camera.matrixWorldInverse)
    if (sun.z < -0.5) {
      sun.applyMatrix4(camera.projectionMatrix)
      sun.x = 0.5 + 0.5 * sun.x
      sun.y = 0.5 + 0.5 * sun.y
      sun.z = 1
    } else sun.z = -1
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(post, ortho)
  }
}
