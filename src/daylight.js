// The ambient field is baked from the complete solid scene, including the
// porticoes, window dressing, trees and street furniture. See tools/bake.mjs.
import * as T from 'three'
import { studyRooms } from './interiors.js'
import { nightUniforms } from './night.js'
import packed from '../assets/daylight.bin'
import lighting from './lighting.json'
const { layout } = lighting

const scale = 768
const ground = new T.DataTexture(new Uint8Array([248]), 1, 1, T.RedFormat)
ground.magFilter = ground.minFilter = T.LinearFilter
ground.needsUpdate = true
export const terrainLight = { value: ground }
export const viewProbe = { value: null }

export async function readLight() {
  if (!globalThis.DecompressionStream) return
  let stream
  if (packed.endsWith('.bin')) {
    const file = await fetch(packed)
    if (!file.ok) throw Error('Light grid unavailable')
    stream = file.body
  } else {
    const zip = atob(packed)
    const input = new Uint8Array(zip.length)
    for (let i = 0; i < zip.length; i++) input[i] = zip.charCodeAt(i)
    stream = new Blob([input]).stream()
  }
  const buffer = new Uint8Array(
    await new Response(stream.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(),
  )
  return buffer
}
export function installLight(scene, buffer) {
  if (!buffer) return
  const targets = new Set(layout.map((pair) => pair[0]))
  const receivers = scene.children.filter((o) => targets.has(o.name))
  const samples=o=>o.userData.lightCount??o.geometry.attributes.position.count
  if (
    receivers.length !== layout.length ||
    layout.some(
      ([key, n], i) => receivers[i].name !== key || samples(receivers[i]) !== n,
    )
  ) {
    console.warn('Campus geometry has changed. Rebuild the light field with npm run bake.')
    return
  }
  let offset = 0
  for (const o of receivers) {
    const count = samples(o)
    const data = buffer.subarray(offset, offset + count)
    // Default scalar vertex attributes are zero for subsequently added meshes.
    for (let i = 0; i < count; i++) data[i] = 248 - data[i]
    if(o.userData.installLight)o.userData.installLight(data)
    else o.geometry.setAttribute('occlusion', new T.BufferAttribute(data, 1, true))
    offset += count
  }
  const floor = buffer.subarray(offset)
  if (floor.length !== scale * scale) throw new Error('Invalid light grid')
  ground.image = { data: floor, width: scale, height: scale }
  ground.needsUpdate = true
}

export function irradiance(shader) {
  nightUniforms(shader,true)
  shader.vertexShader =
    'attribute float occlusion; varying float aperture; varying vec3 place,wallNormal;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    aperture=clamp(1.-occlusion*1.0282,0.,1.);
    #ifdef USE_INSTANCING
      place=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 m=mat3(instanceMatrix);
      wallNormal=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    #else
      place=(modelMatrix*vec4(position,1.)).xyz;wallNormal=normal;
    #endif
    `,
    )
  shader.fragmentShader =
    'varying float aperture; varying vec3 place,wallNormal;\n' +
    shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
    #include <lights_fragment_end>
    vec3 facadeNormal=normalize(wallNormal);
    float skyExposure=smoothstep(.02,1.02,aperture);
    float front=clamp(dot(normalize(vec3(-place.x,26.,-place.z)),facadeNormal),0.,1.);
    vec3 indirectWeight=mix(vec3(.228,.242,.271),vec3(1.084,1.13,1.188),.86*aperture+.14*skyExposure);
    // A broad cool lobe comes from the direction of the unobstructed sky.
    indirectWeight+=front*vec3(.31,.38,.44)*aperture;
    // The deep, curved portico has very little visible sky even at
    // vertices on the perimeter of the large soffit triangles.
    float rHall=length(place.xz-vec2(-53.38,97.9));
    float underRoof=(1.-smoothstep(25.58,26.03,rHall))*(1.-smoothstep(11.62,11.87,place.y));
    float roofShadow=(1.-smoothstep(21.91,24.73,rHall))*(.27+.48*smoothstep(1.2,12.,place.y));
    float shade=max(roofShadow,smoothstep(10.31,11.66,place.y)*.66);
    float shaft=smoothstep(23.22,23.8,rHall)*smoothstep(.28,1.43,place.y)*(1.-smoothstep(10.,11.5,place.y));
    float bounce=shaft*(.11+.39*clamp(dot(facadeNormal,normalize(vec3(.78,.1,-.35))),-.94,1.));
    float openLight=mix(1.,1.-shade+bounce,underRoof);
    // Broad sky reflected off the damp apron and a warm western edge.
    float edgeSun=max(0.,dot(facadeNormal,normalize(vec3(-243.,94.,83.))));
    indirectWeight*=openLight*mix(vec3(1.),vec3(.84,.919,1.057),underRoof);
    indirectWeight+=vec3(.146,.089,.041)*edgeSun*aperture;
    indirectWeight*=.84+.16*smoothstep(.03,.49,place.y);
    float deckOcclusion=underRoof*(1.-smoothstep(.32,.557,place.y))*(1.-abs(facadeNormal.y));
    indirectWeight*=1.-.29*deckOcclusion;
    reflectedLight.indirectDiffuse*=indirectWeight;
    reflectedLight.directDiffuse*=.68+.32*aperture;
    if(night>.5){
      vec3 lamp=localLight(place,facadeNormal);
      // Lantern spill at the arcade and narrow warm uplights on the columns.
      float ring=1.-smoothstep(.89,1.24,abs(rHall-24.32));
      float wash=ring*(1.-smoothstep(1.,10.,place.y))*smoothstep(.19,1.19,place.y);
      float frontHall=max(0.,dot(facadeNormal.xz,normalize(place.xz-vec2(-53.38,97.9))));
      lamp+=vec3(.94,.452,.148)*wash*(.23+.77*frontHall);
      float uc=exp(-.033*(place.z+90.7)*(place.z+90.7));
      float portico=uc*exp(-abs(abs(place.x)-3.7)*.437)*(1.-smoothstep(2.,14.,place.y));
      lamp+=vec3(1.29,.633,.214)*portico;
      reflectedLight.indirectDiffuse+=lamp*diffuseColor.rgb*(.5+.5*aperture);
    }
  `,
    )
}

// Moisture and deposits collect where light and the wind cannot dry the surface.
// Fine grain is tileable, the long stains and weathering stay in world space.
export function masonrySurface(key, mat, aggregate, texture) {
  const rough = key === 'rock'
  const copper = key === 'copper'
  const wood = key === 'wood'
  const masonry = rough || key === 'trim' || key === 'brick'
  mat.customProgramCacheKey = () => 'campus-stone-' + key
  mat.onBeforeCompile = (shader) => {
    irradiance(shader)
    shader.uniforms.grainAtlas = { value: aggregate }
    shader.uniforms.wallNoise = { value: texture }
    shader.fragmentShader =
      `
      uniform sampler2D grainAtlas,wallNoise;
      vec2 wrapWall(vec3 p,vec3 n){
        vec2 plane=abs(n.z)>.69?p.xy:p.zy;
        return abs(n.y)>.78?p.xz:plane;
      }` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 n0=normalize(wallNormal);
      vec2 wallPos=wrapWall(place,n0);
      float fac=clamp(1.-abs(n0.y),0.,1.);
      float wetNoise=texture2D(wallNoise,wallPos*vec2(.121,.094)).g;
      float grain=texture2D(grainAtlas,wallPos*1.7).g;
      float broad=texture2D(grainAtlas,wallPos*.087+vec2(.511,.24)).g;
      float runoff=texture2D(wallNoise,wallPos*vec2(.71,.033)+vec2(.094,.23)).g;
      float stains=smoothstep(.178,.39,runoff)*smoothstep(.13,.27,wetNoise+.23*broad);
      float cavity=1.-smoothstep(.31,.94,aperture);
      float groundDamp=1.-smoothstep(.17,.81+.75*wetNoise+grain*.56,place.y);
      float dew=clamp((.25+wetNoise)*(.37+.63*cavity)+groundDamp*.52+n0.y*n0.y*.19,.0,1.);
      ${
        masonry
          ? `
        float weather=clamp(.98+(broad-.116)*.82+(grain-.112)*.5+(wetNoise-.16)*.64,.71,1.29);
        float grime=clamp((.34+cavity*.81)*stains*fac+groundDamp*.41,0.,1.);
        diffuseColor.rgb*=vec3(1.,.993,1.)*weather*(1.-.16*dew);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.64,.63),grime);
        diffuseColor.rgb*=mix(vec3(.92,.925,.94),vec3(1.),smoothstep(.24,.78,aperture));`
          : ''
      }
      ${
        rough
          ? `
        float recess=smoothstep(.043,.19,texture2D(map,vMapUv).g);
        vec3 darkStone=diffuseColor.rgb*vec3(.78,.81,.84);
        vec3 quartz=diffuseColor.rgb*vec3(1.11,1.10,1.09);
        diffuseColor.rgb=mix(darkStone,quartz,recess);
        diffuseColor.rgb+=vec3(.026,.025,.021)*smoothstep(.215,.28,broad);`
          : ''
      }
      ${
        copper
          ? `
        float angle=atan(place.z-97.9,place.x+53.38);
        float seam=fract(angle*10.8225+.25);
        float roofBand=fract(length(place.xz-vec2(-53.38,97.9))*.91);
        float panel=.75+.24*fract(sin(floor(angle*10.8225+.25)*31.41)*816.91)+grain*.34;
        diffuseColor.rgb*=panel*(.77+.23*smoothstep(.01,.064,seam))*(.88+.12*smoothstep(.014,.074,roofBand));
        diffuseColor.rgb*=mix(vec3(.56,.74,.65),vec3(1.14,1.05,1.16),smoothstep(.02,.28,wetNoise));`
          : ''
      }
      ${wood ? 'diffuseColor.rgb*=.9+grain*.46;' : ''}
     `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor*(1.-.33*dew)+.052-.052*grain,.29,.99);
     `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
       // Soft sky response on rough microfacets in shadow.
       float fres=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
       outgoingLight+=vec3(.15,.184,.218)*(.064+fres)*skyExposure*(1.-roughnessFactor*.82)*(.66+dew*.58)*(1.-.84*night);
       vec3 shoulder=max(outgoingLight-.63,vec3(0.));
       outgoingLight=min(outgoingLight,vec3(.63))+.4*(1.-exp(-shoulder/.4));
       #include <opaque_fragment>`,
        )
  }
}

export function windows(shader) {
  shader.fragmentShader=studyRooms+shader.fragmentShader
  irradiance(shader)
  shader.uniforms.campusProbe = viewProbe
  shader.vertexShader =
    'attribute vec4 bay; varying vec4 windowInfo;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n windowInfo=bay;')
  shader.fragmentShader =
    `uniform samplerCube campusProbe;
    varying vec4 windowInfo;
    float dice(float a){return fract(sin(a*26.516)*3621.157);}
  ` +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 V=normalize(cameraPosition-place),N=normalize(wallNormal);
    float facing=max(.035,dot(V,N));
    vec3 right=normalize(vec3(N.z,.0001,-N.x));
    // Ray/room intersections give the side walls, carpet and ceiling
    // real parallax as a player walks past a bay.
    vec2 origin=windowInfo.xy;
    float seed=windowInfo.z;
    float lobby=1.-smoothstep(3.1,4.03,place.y);
    float lit=.68*smoothstep(.83,.97,dice(seed+1.))*(1.-lobby);
    vec2 slope=vec2(dot(-V,right),-V.y)/facing*vec2(1.,abs(windowInfo.w));
    vec2 towardWall=(mix(vec2(-.17),vec2(1.17),step(vec2(0.),slope))-origin)/(slope+vec2(.000001));
    float t=max(.001,min(1.75,min(towardWall.x,towardWall.y)));
    vec2 hit=origin+slope*t;
    vec3 wall=mix(vec3(.031,.033,.034),vec3(.33,.21,.115),lit);
    float ceiling=smoothstep(1.164,1.171,hit.y);
    float floorSurf=1.-smoothstep(-.17,-.162,hit.y);
    float lampLine=smoothstep(.16,.21,hit.x)*(1.-smoothstep(.75,.8,hit.x));
    float lamp=ceiling*lampLine*(1.-smoothstep(.012,.031,abs(fract(t*1.21)-.54)));
    vec3 room=wall*(.56+.39*ceiling-.32*floorSurf)*(.81+.28*dice(seed+5.));
    room+=vec3(.98,.78,.48)*lit*lamp;
    room*=.57+.43*(1.-smoothstep(.96,1.81,t));
    float amount=dice(seed+2.1);
    float sampleWidth=clamp((fwidth(origin.x)+fwidth(origin.y))*.73,.006,.18);
    float close=1.-smoothstep(24.,67.,length(cameraPosition-place));
    float clearPane=step(.03,windowInfo.w);
    float seedRoom=dice(seed+19.);
    vec2 size=vec2(2.34,2.94);
    vec2 local=origin*size+vec2(.113,(1.-lobby)*.64);
    vec2 lookThrough=vec2(dot(-V,right),-V.y)/max(facing,.19);
    vec3 wallpaper=mix(vec3(.051,.059,.061),vec3(.136,.109,.073),seedRoom);
    wallpaper*=.58+.39*ceiling-.312*floorSurf;
    room=mix(room,wallpaper,.78);
    if(close>.01&&clearPane>.5){
      vec3 layer=studyView(room,local,lookThrough,t*2.81,seedRoom,sampleWidth,lobby);
      room=mix(room,layer,close);
    }
    room+=lamp*vec3(.677,.572,.384)*(.092+lit);
    vec2 inside=origin+.062*slope;
    float blind=(1.-lobby)*step(.483,amount)*smoothstep(1.24-amount,1.25-amount,inside.y);
    float line=sin(inside.y*243.)*(1.-smoothstep(.009,.016,fwidth(inside.y)));
    float wrinkled=.72+.056*line+.08*sin(inside.x*35.);
    room=mix(room,vec3(.242,.215,.172)*wrinkled*(.53+.47*aperture),blind);
    float rim=min(min(inside.x,inside.y),min(1.-inside.x,1.-inside.y));
    room*=.47+.53*smoothstep(-.025,.064,rim);
    vec3 R=reflect(-V,N);
    R.xz+=vec2(sin(place.x*8.+place.y*2.9),cos(place.y*4.+place.z*.71))*.0026;
    vec3 eye=place-vec3(.78,4.,3.35);
    float b=dot(eye,R);
    float travel=sqrt(max(0.,b*b+133.*133.-dot(eye,eye)))-b;
    vec3 ray=normalize(mix(R,normalize(eye+R*max(3.,travel)),.84));
    vec3 reflected=textureCube(campusProbe,ray).rgb;
    float gleam=pow(max(dot(R,normalize(vec3(-243.,94.,83.))),.0),210.);
    float reflection=.236+.33*pow(1.-facing,3.);
    // Glazed doors reveal a dark vestibule and recessed ceiling lights.
    vec3 vestibule=vec3(.015,.022,.024)+.023*diffuseColor.rgb;
    vestibule+=vec3(.36,.265,.126)*lamp;
    vestibule+=vec3(.031,.028,.025)*(1.-smoothstep(.012,.027,abs(fract(hit.x*2.5)-.5)));
    room=mix(room,vestibule,lobby*(1.-.76*close*clearPane));
    room*=roomLighting(seedRoom,lobby)*(.6+.4*smoothstep(.0,.347,facing));
    reflected*=mix(vec3(1.),vec3(.059,.097,.184),night);
    reflection=.042+.061*(1.-close)+.574*pow(1.-min(1.,facing),4.);
    outgoingLight=room*(1.-reflection*.77)+reflected*vec3(.88,.99,1.05)*reflection*(.38+.62*aperture)*openLight;
    outgoingLight+=.056*diffuseColor.rgb*(1.-.837*night)+vec3(.9,.67,.34)*gleam*aperture*(1.-.98*night);
    #include <opaque_fragment>`,
    )
}
