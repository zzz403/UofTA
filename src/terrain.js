import { nightUniforms } from './night.js'
import { receiveStudents } from './shadows.js'
// The red mask is standing water and green is the playing field. Sampling
// adjacent mip levels gives a damp border of constant physical width, even
// where a pair of overlapping pools makes a single shoreline.
import * as T from 'three'
import { terrainLight } from './daylight.js'
export const wetAreas = { value: null }
const noiseData = new Uint8Array(256 * 256)
let seed = 17315
for (let i = 0; i < noiseData.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  noiseData[i] = seed >>> 24
}
const noise = new T.DataTexture(noiseData, 256, 256, T.RedFormat)
noise.wrapS = noise.wrapT = T.RepeatWrapping
noise.magFilter = T.LinearFilter
noise.generateMipmaps = true
noise.minFilter = T.LinearMipmapLinearFilter
noise.needsUpdate = true

export function hydrology(boundary, pools) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1536
  const c = canvas.getContext('2d')
  c.setTransform(8, 0, 0, -8, 768, 768)
  const fill = (p, color) => {
    c.beginPath()
    p.forEach(([x, z]) => c.lineTo(x, z))
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  c.fillStyle = 'black'
  c.fillRect(-96, -96, 192, 192)
  fill(boundary, '#00ff00')
  for (const { outline } of pools) fill(outline, '#ffff00')
  const t = new T.CanvasTexture(canvas)
  t.minFilter = T.LinearMipmapLinearFilter
  wetAreas.value = t
}
export function fieldUniforms(s) {
  Object.assign(s.uniforms, { wetAreas, terrainLight, fieldNoise: { value: noise } })
  s.fragmentShader =
    `
    uniform sampler2D wetAreas,terrainLight,fieldNoise;
    float turfNoise(vec2 p){return texture2D(fieldNoise,p/256.).r;}
    float ambientField(vec2 pos){
      vec2 uv=pos/256.+.5;
      float l=texture2D(terrainLight,uv).r;
      float edge=max(abs(uv.x-.5),abs(uv.y-.5));
      return mix(l,.97,smoothstep(.435,.489,edge));
    }
    ` + s.fragmentShader
}
export function grassShader(s) {
  nightUniforms(s,true)
  fieldUniforms(s)
  s.vertexShader =
    'varying vec2 plot;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n plot=(modelMatrix*vec4(position,1.)).xz;')
  s.fragmentShader =
    'varying vec2 plot;\n' +
    s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
    vec2 turfUV=plot*.431;
    if(max(abs(plot.x),abs(plot.y))>136.){
      float broad=turfNoise(plot*.135);
      vec3 blades=texture2D(map,turfUV).rgb;
      vec3 twist=texture2D(map,mat2(.803,.596,-.596,.803)*turfUV*.785).rgb;
      float value=dot(mix(blades,twist,.32),vec3(.267,.667,.066));
      vec3 turf=mix(vec3(.294,.61,.132),vec3(.53,.731,.163),smoothstep(.19,.83,broad));
      diffuseColor.rgb*=turf*(.013+value*.96)*(.91+.247*broad);
    }else{
    vec2 waterUV=plot/192.+.5;
    float n1=turfNoise(plot*.135);
    float n2=turfNoise(plot*.341+vec2(4.,17.));
    float n3=turfNoise(plot*1.42+vec2(38.,-21.));
    float n4=turfNoise(plot*5.93);
    float n5=turfNoise(plot*29.34+vec2(48.,14.));
    float damp=textureLod(wetAreas,waterUV,2.73).r;
    float fringe=textureLod(wetAreas,waterUV,1.14).r;
    float lawnEdge=textureLod(wetAreas,waterUV,3.67).g;
    float nearEdge=1.-smoothstep(.047,.46,abs(lawnEdge-.48));
    float stripes=sin(.864*plot.x-.32*plot.y+.38*n2);
    float stripe=clamp(stripes*3.,-1.,1.);
    vec3 root=texture2D(map,turfUV).rgb;
    vec3 twist=texture2D(map,mat2(.803,.596,-.596,.803)*turfUV*.785).rgb;
    float value=dot(mix(root,twist,.32),vec3(.267,.667,.066));
    float wear=smoothstep(.57,.82,.33*n1+.31*n2+.19*n3+.17*n4+.058*nearEdge);
    float height=.73+.20*n1+.17*n2+.12*n3+.104*n4+.105*n5;
    float scatter=1.+.035*stripe+.026*n2;
    vec3 grass=mix(vec3(.294,.61,.132),vec3(.53,.731,.163),smoothstep(.19,.83,n1));
    grass=mix(grass,vec3(.691,.642,.224),wear*.71);
    grass=mix(grass,vec3(.297,.247,.127),min(.88,damp*1.24+fringe*.74));
    diffuseColor.rgb*=grass*(.013+value*.96)*scatter*height*(.91-.19*damp-.12*nearEdge);
    diffuseColor.rgb*=.78+.4*n5;
    }
  `,
      )
      .replace(
        '#include <lights_fragment_end>',
        `
    #include <lights_fragment_end>
    float shade=ambientField(plot);
    reflectedLight.indirectDiffuse*=.33+.74*shade;
    if(night>.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*localLight(vec3(plot.x,0.,plot.y),vec3(0.,1.,0.))*.73;
  `,
      )
  receiveStudents(s, 'plot')
}
