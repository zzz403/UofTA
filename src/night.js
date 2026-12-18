import * as T from 'three'

// Share a single compact lighting grid between stone, paths, grass, foliage
// and passers-by. RGBA stores local irradiance, X/Z to the dominant light
// and its height. There is no per-window light, depth map or room mesh.
export const night = { value: 0 }
const centre={value:new T.Vector2()}
const span=192, gridSize=256
const lights={value:null}
const base=[]
export function campusLamp(x,y,z,type=0) {
  base.push({x,y,z,type})
}
export function nightUniforms(shader,field=false) {
  shader.uniforms.night=night
  if(field){
    shader.uniforms.lampOrigin=centre
    shader.uniforms.lampGrid=lights
  }
  shader.fragmentShader='uniform float night;\n'+(field?lamps:'')+shader.fragmentShader
}

const lamps=`
  uniform vec2 lampOrigin;
  uniform sampler2D lampGrid;
  vec4 illumination(vec3 p) {
    vec2 uv=(p.xz-lampOrigin)/192.;
    float reach=max(abs(uv.x),abs(uv.y));
    vec4 field=texture2D(lampGrid,uv+.5);
    field.r*=1.-smoothstep(.36,.495,reach);
    return vec4(field.r,(field.gb-.5)*48.,field.a*16.);
  }
  vec3 localLight(vec3 p,vec3 N) {
    vec4 l=illumination(p);
    vec3 ray=vec3(l.y,l.w-p.y,l.z);
    float side=dot(N,ray)*inversesqrt(.02+dot(ray,ray));
    float over=1.-smoothstep(-.7,5.5,p.y-l.w);
    float vertical=.43+.71*smoothstep(.0,.95,side);
    return l.r*over*vertical*vec3(1.41,.765,.327);
  }
  vec3 afterRain(vec3 p,vec3 V,float stone,float damp) {
    vec4 l=illumination(p);
    vec2 along=normalize(V.xz+vec2(.0001));
    float side=dot(l.yz,vec2(along.y,-along.x));
    float dist=dot(l.yz,-along);
    float front=smoothstep(-.36,.1,dist)*(1.-smoothstep(10.,16.,dist));
    // A broken reflection recedes along the viewing ray on damp paving.
    float spoke=max(0.,1.-abs(side+(.5-stone)*.42)/(.495+.088*max(dist,.0)));
    float glimmer=front*spoke*spoke*mix(.035,.66,damp)*(.3+1.27*stone);
    return vec3(1.,.613,.285)*glimmer*sqrt(l.x)*smoothstep(.13,.83,1.-V.y);
  }
`

function streetLights(city) {
  if(!city)return base
  const lamps=base.filter(p=>p.z<126)
  for(const [X,Z,high,a] of city.data.lamps) {
    const arm=high?2.06:0
    lamps.push({x:.1*X+arm*Math.sin(a*Math.PI/180),z:.1*Z+arm*Math.cos(a*Math.PI/180),
      y:high?8.875:3.88,type:high?2:1})
  }
  for(const mesh of city.root.children){
    const fixtures=mesh.userData.fixtures
    if(fixtures)for(const lamp of fixtures)lamps.push(lamp)
  }
  return lamps
}

function pool(x,z,source,pixels) {
  const u=gridSize/span
  centre.value.set(x,z)
  pixels.fill(0)
  for(const light of source) {
    const {type,y}=light
    const r=type===4?5.12:type===2?20:type===3?(y>7?9:6.7):type===0?13.66:12.3
    if(Math.abs(light.x-x)>span/2+r||Math.abs(light.z-z)>span/2+r)continue
    const a=(light.x-x)*u+gridSize/2-.5,b=(light.z-z)*u+gridSize/2-.5
    const column=Math.max(0,Math.ceil(a-u*r)), end=Math.min(gridSize-1,Math.floor(a+u*r))
    const row=Math.max(0,Math.ceil(b-u*r)), bottom=Math.min(gridSize-1,Math.floor(b+u*r))
    const k=1/(r*r)
    const power=type===4?109:type===2?184:type===3?(y>7?72:145):type===0?232:185
    for(let j=row;j<=bottom;j++) for(let i=column;i<=end;i++) {
      const dx=(a-i)/u,dz=(b-j)/u,d=(dx*dx+dz*dz)*k
      if(d>=1)continue
      const luminance=power*(1-d)*(1-d)/(1+d*6.9)
      const off=(i+j*gridSize)*4
      if(luminance>pixels[off]){
        pixels[off+1]=Math.round(127.5+dx*255/48)
        pixels[off+2]=Math.round(127.5+dz*255/48)
        pixels[off+3]=Math.round(y*255/16)
      }
      pixels[off]=Math.min(255,Math.round(Math.max(pixels[off],luminance)+.32*Math.min(pixels[off],luminance)))
    }
  }
  lights.value.needsUpdate=true
}

function halos(scene,mobile) {
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    varying vec2 q;
    varying float energy,kind;
    void main() {
      kind=instanceMatrix[0].x;
      vec3 centre=(modelViewMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
      float d=max(.001,length(centre));
      float span=(kind>2.5?1.18:kind>1.5?3.74:2.683)+d*.016;
      centre-=centre/d*(kind>2.5?.117:kind>1.5?.273:.264);
      energy=(1.-smoothstep(115.,154.,d))*(kind>2.5?.794:1.);
      q=position.xy*2.;
      centre.xy+=q*span*.5;
      gl_Position=projectionMatrix*vec4(centre,1.);
    }`,
    fragmentShader:`
      varying vec2 q;
      varying float energy,kind;
      void main(){
        float r=length(q);
        vec2 dims=kind<.5?vec2(.071,.211):kind<1.5?vec2(.126,.134):kind<2.5?vec2(.133,.047):vec2(.16,.11);
        float lamp=length(q/dims);
        float core=1.-smoothstep(.81,1.18,lamp);
        float glow=.256*exp(-r*6.75)+.048*exp(-r*2.22);
        float streak=exp(-abs(q.y)*74.)*exp(-abs(q.x)*6.)*.111;
        vec3 hue=kind>1.5&&kind<2.5?vec3(1.,.806,.547):vec3(1.,.5,.141);
        vec3 color=core*mix(hue,vec3(1.),.48)*1.48+hue*(glow+streak)*(1.-smoothstep(.58,1.,r));
        gl_FragColor=vec4(color*energy,1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,448)
  mesh.name='Night lanterns'
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=4
  scene.add(mesh)
  const transform=new T.Matrix4()
  return (arr,x,z)=>{
    mesh.visible=!!arr
    if(!arr)return
    mesh.count=0
    for(const p of arr){
      // Light spilling from an entrance illuminates the pavement only.
      if(p.type===4)continue
      const r=(p.type===1?125:p.type===2?146:160)*(mobile?.792:1)
      if((p.x-x)**2+(p.z-z)**2>r*r||mesh.count>=mesh.instanceMatrix.count)continue
      transform.makeScale(p.type,1,1).setPosition(p.x,p.y,p.z)
      mesh.setMatrixAt(mesh.count++,transform)
    }
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceMatrix.addUpdateRange(0,mesh.count*16)
    mesh.instanceMatrix.needsUpdate=true
  }
}

export function nightScene(scene,mats,mobile) {
  const sun=scene.children.find(o=>o.isDirectionalLight),hemi=scene.children.find(o=>o.isHemisphereLight)
  const bulbs=halos(scene,mobile)
  const pixels=new Uint8Array(gridSize*gridSize*4)
  const grid=lights.value=new T.DataTexture(pixels,gridSize,gridSize,T.RGBAFormat)
  grid.minFilter=grid.magFilter=T.LinearFilter
  grid.needsUpdate=true
  let prev,source=base,stale=true
  function switchTo(dark) {
    night.value=dark?1:0
    scene.fog.color.set(dark?0x24354e:0xc0cfdb)
    scene.fog.density=dark?.00257:.00106
    hemi.color.set(dark?0x82abef:0xc5dcff)
    hemi.groundColor.set(dark?0x767398:0xdacac2)
    hemi.intensity=dark?.561:1.89
    sun.color.set(dark?0x9cbefe:0xffe9ce)
    sun.intensity=dark?.71:5.05
    sun.shadow.intensity=dark?.64:.938
    mats.pane.mat.reflectivity=dark?.04:.53
    mats.cn.mat.emissive.set(dark?0x152138:0x647587)
    mats.bulb.mat.emissive.set(dark?0xffb558:0xffd998)
    if(!dark)bulbs(null)
    stale=true
  }
  function refresh(x,z,city) {
    if(prev!==city){
      prev=city
      source=streetLights(city)
      stale=true
    }
    if(!night.value)return
    if(stale||Math.abs(centre.value.x-x)>12||Math.abs(centre.value.y-z)>12) {
      pool(Math.round(x/9)*9,Math.round(z/9)*9,source,pixels)
      bulbs(source,x,z)
      stale=false
    }
  }
  return {switchTo,refresh}
}
