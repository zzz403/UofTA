// Near pedestrians cast their actual animated silhouettes onto a small
// ground-space mask. Draw a silhouette once even where limbs overlap.
import * as T from 'three'
import { cloudShadows } from './penumbra.js'
const shadowTexture = { value: null },
  shadowCentre = { value: new T.Vector2() }
// Optional mobile objects share the existing 54 m sunlight mask. The
// callback uses cheap proxy geometry and is disabled outside Free roam.
let projectExtras
export function useMovingShadows(project) { projectExtras = project }
export function movingShadows(meshes, silhouettes, deform) {
  const size = matchMedia('(pointer:coarse)').matches ? 640 : 1152
  const target = new T.WebGLRenderTarget(size, size, {
    depthBuffer: false,
    format: T.RedFormat,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  })
  shadowTexture.value = target.texture
  const pass = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1)
  pass.background = new T.Color(0x000000)
  const mat = new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false })
  deform(mat)
  const pose = mat.onBeforeCompile
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      '#include <common>\nvoid main(){\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n}'
    pose(s)
    s.uniforms.shadowCentre = shadowCentre
    s.vertexShader =
      'uniform vec2 shadowCentre;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
    #include <project_vertex>
    vec3 q=(instanceMatrix*vec4(transformed,1.)).xyz;
    vec2 at=q.xz+q.y*vec2(243.,-83.)/94.;
    gl_Position=vec4((at-shadowCentre)/27.,0.,1.);
  `,
      )
    s.fragmentShader = 'void main(){gl_FragColor=vec4(1.);}'
  }
  // The ground mask is only 12–21 pixels per metre. Reuse each student's
  // lightweight body, including umbrella, pack and walking joints. Share
  // only the near group's live pose stream, never the far group's strides.
  const proxies = meshes.map((source,i) => {
    const low=silhouettes[i].geometry
    const g=new T.BufferGeometry()
    g.attributes={...low.attributes,strides:source.geometry.attributes.strides}
    g.setIndex(low.index)
    const mesh = new T.InstancedMesh(g, mat, 1)
    mesh.name='silhouette' 
    mesh.instanceMatrix = source.instanceMatrix
    mesh.frustumCulled = false
    pass.add(mesh)
    return mesh
  })
  let wasOccupied=true
  return (renderer, x, z) => {
    const extra=projectExtras?.(pass,x,z)
    const occupied=extra||meshes.some(m=>m.count>0)
    if(!occupied&&!wasOccupied)return
    wasOccupied=occupied
    // Snap the camera to sub-decimetre cells to keep stationary edges quiet.
    let d = 54 / size
    shadowCentre.value.set(Math.round(x / d) * d, Math.round(z / d) * d)
    proxies.forEach((mesh, i) => {
      mesh.count = meshes[i].count
      mesh.visible=mesh.count>0
    })
    renderer.setRenderTarget(target)
    renderer.render(pass, camera)
    renderer.setRenderTarget(null)
  }
}
export function receiveStudents(s, position) {
  cloudShadows(s)
  s.uniforms.shadowTexture = shadowTexture
  s.uniforms.shadowCentre = shadowCentre
  s.fragmentShader =
    'uniform sampler2D shadowTexture;uniform vec2 shadowCentre;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
   vec2 relative=${position}-shadowCentre;
   vec2 atShadow=relative/54.+.5;
   float a=texture2D(shadowTexture,atShadow).r;
   float b=texture2D(shadowTexture,atShadow+vec2(.00114,.00057)).r;
   float c=texture2D(shadowTexture,atShadow-vec2(.00114,.00057)).r;
   float d=texture2D(shadowTexture,atShadow+vec2(-.00057,.00114)).r;
   float sampleE=texture2D(shadowTexture,atShadow-vec2(-.00057,.00114)).r;
   float direct=length(reflectedLight.directDiffuse);
   float amount=(2.*a+b+c+d+sampleE)/6.*(1.-smoothstep(25.,27.,length(relative)));
   outgoingLight*=1.-amount*vec3(.98,.924,.845)*(.22+.401*smoothstep(.019,.157,direct));
   #include <opaque_fragment>`,
    )
}
