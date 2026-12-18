import * as T from 'three'
import {studentGeometry} from '../../people/wardrobe.js'
import {geometry,oval,commit} from './shape.js'
import {nightUniforms} from '../../night.js'

export const steel=0xaab4b5, graphite=0x20272e, black=0x11151a, ivory=0xfff7dd, amber=0xffb72b
export const glow=1, pane=2, warm=3, diode=4
export function enamel(){
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:26,specular:0x1d2327})
 m.userData.pulse={value:0}
 m.onBeforeCompile=s=>{
  nightUniforms(s,true)
  s.uniforms.musicPulse=m.userData.pulse
  s.vertexShader='attribute float surface;varying float lightType;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     lightType=surface;
     #include <begin_vertex>`)
  s.fragmentShader='varying float lightType;uniform float musicPulse;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 point=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    if(night>.0)outgoingLight+=diffuseColor.rgb*localLight(point,N)*.65;
    if(lightType==1.)outgoingLight+=diffuseColor.rgb*(.78+night*1.57);
    if(lightType==2.){
      vec3 look=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float f=1.-max(0.,dot(normalize(vViewPosition),normal));
      vec3 sky=mix(vec3(.033,.058,.064),vec3(.27,.418,.52),smoothstep(-.06,.32,look.y));
      sky+=vec3(.29,.24,.153)*pow(max(0.,1.-abs(look.y-.21)*1.8),8.);
      outgoingLight=outgoingLight*.48+sky*(.18+.68*f*f)*(1.-.83*night);
    }
    if(lightType==3.)outgoingLight+=diffuseColor.rgb*vec3(.87,.61,.35)*(.34+.62*night);
    if(lightType==4.)outgoingLight+=diffuseColor.rgb*(.48+1.74*musicPulse);
    #include <opaque_fragment>`)
 }
 return m
}
export function part(root,material,name,make){
 const g=typeof make==='function'?geometry(make):make
 const m=new T.Mesh(g,material)
 m.name=name
 m.receiveShadow=true
 root.add(m)
 return m
}
export function sub(parent,name,x=0,y=0,z=0){
 const p=new T.Group()
 p.name=name;p.position.set(x,y,z)
 parent.add(p)
 return p
}
// Reuse the campus students' portraits and clothing. Only the three speaking
// or gesturing characters need a rig; the crowd remains on its instanced pass.
export function actor(root,mat,i,style) {
 const geo=studentGeometry(i,false,{pants:0x283748,pack:0x1e2731,cut:0x241819,boot:0xefe9da,face:0xcd8e64,...style})
 const {position,color,joint}=geo.attributes
 const indices=new Uint16Array(joint.count*4),weights=new Uint8Array(joint.count*4)
 for(let k=0;k<joint.count;k++){
   // Values above 5 encode the hairline for the procedural crowd shader.
   indices[k*4]=Math.min(5,joint.getX(k))+4
   weights[k*4]=255
 }
 // Normalized SHORT positions and square-root colours in the crowd atlas.
 const scaled=Float32Array.from(position.array,v=>2.25*v/32767)
 geo.setAttribute('position',new T.BufferAttribute(scaled,3))
 for(let k=0;k<color.array.length;k++)color.array[k]=Math.round(color.array[k]**2/255)
 geo.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
 geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 geo.setAttribute('surface',new T.Uint8BufferAttribute(new Uint8Array(joint.count).fill(style.lit?warm:0),1))
 geo.deleteAttribute('joint');geo.deleteAttribute('tailoring')
 geo.computeBoundingSphere()
 const mesh=new T.SkinnedMesh(geo,mat),bones=[]
 mesh.name=style.name
 mesh.receiveShadow=true
 mesh.frustumCulled=false
 function bone(j,parent,x,y,z=0){
   const b=new T.Bone()
   b.position.set(x,y,z)
   parent.add(b);bones[j+4]=b
   return b
 }
 const chest=bone(0,mesh,0,.875)
 const head=bone(5,chest,0,.664,.011)
 const sides={}
 for(const s of [-1,1]){
    const arm=bone(3*s,chest,s*.201,.483)
    const elbow=bone(4*s,arm,s*.027,-.261)
    const leg=bone(s,mesh,s*.087,.875)
    const knee=bone(2*s,leg,s*-.01,-.411)
    sides[s]={arm,elbow,leg,knee}
 }
 mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(bones))
 root.add(mesh)
 return {mesh,head,chest,left:sides[1],right:sides[-1],
   lod(far){
     if(geo.userData.middle)geo.setIndex(far?geo.userData.middle:geo.userData.fine)
   }}
}
export function personShadow(shadows,owner){
 const proxy=geometry(b=>{
  oval(b,[0,1.226,0],[.263,.367,.186],0,0,7,4)
  oval(b,[0,1.644,0],[.115,.15,.128],0,0,7,4)
  for(const s of [-1,1])b.rod([s*.16,.06,0],[s*.087,1,0],.065,0,.1,6)
 })
 // Invisible proxy kept in the city graph only for its resource lifecycle.
 const keeper=part(owner,new T.MeshBasicMaterial(),'Shadow proxy',proxy)
 keeper.visible=false
 return silhouette(shadows,owner,proxy)
}
export function silhouette(shadows,object,g=object.geometry){
 const cast=shadows.add(g,1)
 return enabled=>{
   cast.count=+enabled
   if(enabled){
     object.updateWorldMatrix(true,false)
     cast.setMatrixAt(0,object.matrixWorld)
     commit(cast)
   }
 }
}
