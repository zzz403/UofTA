import * as T from 'three'
import { Batch, frame } from '../geometry.js'
import { night, nightUniforms } from '../../night.js'
import { viewProbe } from '../../daylight.js'
import { columns, stops, machines, bikeRoom, aisles, se } from './plan.js'

export const stone=1,metal=2,luminaire=3,floor=4,ceiling=5,plaster=6,paint=7
export const white=0xe5e0d8, steel=0x939690, graphite=0x393e48, ink=0x132e53
export const brass=0xc3b599, cool=0xe4f3ff, warm=0xffefcb
export const sides=[-1,1]

// The city batch omits buried bottom faces. In P1 the undersides of the
// beam drops, conduits and light fixtures are in the field of view.
export class Fabric extends Batch {
  box(x,y,z,w,h,d,hex,angle=0,tag=0){
    super.box(x,y,z,w,h,d,hex,angle,tag)
    if(y>h*.5+.06)return
    const f=frame(this,x,z,angle,y-h/2),u=w/2,v=d/2
    f.quad([-u,0,-v],[u,0,-v],[u,0,v],[-u,0,v],hex,tag)
  }
}
export function axis(b,p){
  return frame(b,p.x,p.z,p.angle)
}
export function span(b,a,c){
  const x=c[0]-a[0],z=c[1]-a[1]
  return Object.assign(frame(b,(a[0]+c[0])/2,(a[1]+c[1])/2,Math.atan2(-z,x)),{w:Math.hypot(x,z)})
}
export function slab(b,ring,y,col,tag=0,down=false,holes=[]){
  const vectors=r=>r.map(([x,z])=>new T.Vector2(x,z))
  const verts=[ring,...holes].flat()
  const point=i=>[verts[i][0],y,verts[i][1]]
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(vectors(ring),holes.map(vectors)))
    b.triangle(point(i),point(down?j:k),point(down?k:j),col,tag)
}

function groundShade(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.fillStyle='#fff'
  c.fillRect(0,0,1024,1024)
  c.setTransform(8,0,0,-8,8*60,8*54)
  const shade=(x,z,w,d,power)=>{
    c.save()
    c.translate(x,z);c.scale(w,d)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(0,0,0,'+power+')')
    g.addColorStop(.53,'rgba(0,0,0,'+power*.67+')')
    g.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=g
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  // Long, irregular marks on the sealed concrete follow the actual wheel
  // paths. Bake these once into the existing contact shadow map.
  for(const a of aisles)for(const s of sides){
    for(let k=0;k<20;k++){
      const z=-50.2+k*4.37
      for(const j of sides)shade(a+1.59*s+.775*j+.165*Math.sin(k+3*a),z,
        .412+.089*Math.cos(k*3),4.41,.049+.022*Math.cos(k+a))
    }
  }
  for(const {x,z} of columns)shade(x,z,1.1,1.1,.58)
  for(const [x,z] of stops)shade(x,z,.42,1.32,.35)
  for(const [x,z,w,d] of [...machines,bikeRoom])shade(x,z,w*.76,d*.79,.41)
  const t=new T.CanvasTexture(canvas)
  t.wrapS=t.wrapT=T.ClampToEdgeWrapping
  return t
}

// The electric lights stay on at noon and at night. Use the real pendant
// grid to evaluate a pool of light, bounced fill, and a broad, broken
// reflection on the sealed concrete instead of hundreds of point lights.
// Project the headlights onto the concrete itself. A flat street-light
// decal would float above the road on the descent into the S bend.
const beam=`
  uniform vec4 carDirection;
  uniform vec2 carLevel;
  vec3 headlights(vec3 point){
    vec2 delta=point.xz-carDirection.xy;
    float f=dot(delta,carDirection.zw);
    if(f<1.7||f>18.)return vec3(0.);
    float side=abs(dot(delta,vec2(-carDirection.w,carDirection.z)));
    float across=(side-.78)/(.29+.158*f);
    float height=point.y-carLevel.x-.51-carLevel.y*f;
    float focus=exp(-across*across-height*height*.98);
    float falloff=smoothstep(1.7,3.9,f)*(1.-smoothstep(4.,18.,f));
    return vec3(.174,.148,.107)*falloff*focus;
  }`
function interior(tex,lamps){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    uniforms:{grain:{value:tex.rough},shadeMap:{value:groundShade()},campus:{value:viewProbe.value},night,...lamps},
    vertexShader:`
      attribute float surface;
      varying vec3 P,N,C;
      varying float finishType;
      void main(){
        vec4 pos=vec4(position,1.);
        vec3 dir=normal;
        #ifdef USE_INSTANCING
          pos=instanceMatrix*pos;
          dir=mat3(instanceMatrix)*dir;
        #endif
        vec4 world=modelMatrix*pos;
        P=world.xyz;
        N=normalize(mat3(modelMatrix)*dir);
        C=color;
        finishType=surface;
        #ifdef USE_INSTANCING_COLOR
          if(surface==1.)C*=instanceColor;
          finishType=8.+surface;
        #endif
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 P,N,C;
      varying float finishType;
      uniform sampler2D grain,shadeMap;
      uniform samplerCube campus;
      uniform float night;
      ${beam}
      vec2 lamp(vec2 p){
        return mod(p+vec2(32.,44.8)+vec2(4.5,2.8),vec2(9.,5.6))-vec2(4.5,2.8);
      }
      void main(){
        float kind=floor(finishType+.5);
        vec3 n=normalize(gl_FrontFacing?N:-N);
        vec3 V=normalize(cameraPosition-P);
        float h=P.y+4.8;
        vec2 uv=abs(n.y)>.72?P.xz:vec2(abs(n.x)>.7?P.z:P.x,P.y);
        float rough=texture2D(grain,uv*.35).g;
        vec2 l=lamp(P.xz);
        vec3 L=vec3(-l.x,3.22-h,-l.y);
        float d2=dot(l,l);
        float local=1./(1.+.125*d2);
        float direct=max(0.,dot(n,normalize(L+vec3(.001))));
        float shine=pow(max(0.,dot(n,normalize(V+normalize(L+vec3(.001))))),23.);
        float occl=texture2D(shadeMap,(P.xz+vec2(60.,74.))/128.).r;
        float base=mix(occl,1.,smoothstep(.02,1.38,h));
        vec3 light=vec3(.57,.566,.55)+vec3(.18,.17,.149)*n.y+.09*n.x;
        light+=vec3(.34,.359,.38)*direct*local;
        light*=.77+.23*smoothstep(0.,.55,h);
        vec3 col=C*light;
        if(kind==1.||kind==4.||kind==5.||kind==6.){
          col*=.865+rough*.43;
        }
        if(kind==2.)col+=vec3(.17,.166,.155)*shine+.046*abs(n.x);
        if(kind==3.)col=C*1.83;
        if(kind==4.||kind==7.){
          col=C*(vec3(.65,.623,.59)+local*.29);
          if(kind==4.){
            vec2 seam=abs(fract((P.xz+vec2(41.,47.6))/vec2(9.,5.6)+.5)-.5);
            float cut=min(seam.x*9.,seam.y*5.6);
            float aa=max(.002,fwidth(cut));
            float fine=texture2D(grain,P.zx*2.3).r;
            float mottling=texture2D(grain,P.zx*.056).b;
            col*=.67+.76*rough+.285*fine+.298*mottling+.04*sin(P.z*.8+P.x*.61);
            col*=1.-.26*(1.-smoothstep(.004,.009+aa,cut))*.012/(aa+.012);
          }
          vec2 r=lamp(P.xz-V.xz*(3.18/max(.18,V.y))+(rough-.215)*.91);
          float glint=exp(-1.87*dot(r,r));
          col+=vec3(.198,.21,.23)*glint*(.51+rough)*smoothstep(.065,.19,V.y);
          col+=vec3(.043)*(1.-max(0.,V.y))*(.74+rough);
        }
        if(kind==5.)col=C*(.487+.47*exp(-d2*.42)+.31*rough);
        if(kind==6.)col+=C*.109;
        col=col*base+.56*headlights(P);
        if(kind>=8.){
          float sky=smoothstep(-2.7,.08,P.y);
          col*=mix(vec3(1.),mix(vec3(1.26,1.21,1.13),vec3(.24,.31,.48),night),sky);
          if(kind==9.||kind==10.){
            vec3 R=reflect(-V,n);
            vec2 q=P.xz+R.xz*(3.18-h)/max(.065,R.y);
            vec2 u=lamp(q);
            float row=1.-smoothstep(.12,.21,abs(u.y));
            float panel=exp(-dot(u,u)*8.)+.092*row;
            vec3 room=vec3(.05,.065,.084)+vec3(.078,.079,.08)*max(R.y,0.);
            room+=vec3(.86,.884,.913)*panel*smoothstep(.09,.4,R.y);
            vec3 env=room;
            if(sky>.01)env=mix(room,textureCube(campus,R).rgb*mix(vec3(.88),vec3(.084,.139,.225),night),sky);
            float fres=pow(1.-max(0.,dot(V,n)),3.);
            if(kind==10.)col=col*.48+env*(.28+.46*fres);
            else col+=env*(.076+.19*fres)+vec3(.127*shine);
          }
        }
        float depth=length(cameraPosition-P);
        gl_FragColor=vec4(mix(col,vec3(.58,.616,.66),min(.22,depth*depth*.000019)),1.);
        #include <colorspace_fragment>
      }`
  })
  mat.addEventListener('dispose',()=>mat.uniforms.shadeMap.value.dispose())
  return mat
}

function outside(tex,lamps){
  const mat=new T.MeshPhongMaterial({side:T.DoubleSide,shadowSide:T.BackSide,
    vertexColors:true,shininess:34,specular:0x242729})
  mat.onBeforeCompile=s=>{
    nightUniforms(s,true)
    Object.assign(s.uniforms,lamps)
    s.uniforms.castGrain={value:tex.rough}
    s.uniforms.pavilion={value:new T.Vector2(...se.at(-1.36,2.86))}
    s.vertexShader='attribute float surface;varying float kind; varying vec3 worldP;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nkind=surface;worldP=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader=beam+'\nvarying float kind; varying vec3 worldP; uniform sampler2D castGrain; uniform vec2 pavilion;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 N=inverseTransformDirection(normal,viewMatrix);
        vec3 V=normalize(cameraPosition-worldP);
        vec2 uv=abs(N.y)>.78?worldP.xz:vec2(abs(N.z)>.62?worldP.x:worldP.z,worldP.y);
        float texel=texture2D(castGrain,uv*.526).r;
        vec3 c=diffuseColor.rgb;
        if(kind==1.)outgoingLight*=.76+texel*.93;
        if(kind==2.)outgoingLight+=vec3(.32,.365,.39)*pow(abs(reflect(-V,N).y),5.)*(1.-.78*night);
        if(kind==3.)outgoingLight=c*(1.1+night);
        if(night>.5){
          outgoingLight+=localLight(worldP,N)*c*.74;
          // Warm reflected light from the recessed canopy fixtures.
          float pool=1.-smoothstep(3.,13.6,distance(pavilion,worldP.xz));
          float bounce=1.-smoothstep(4.12,4.67,worldP.y);
          float power=.44+.155*max(0.,N.y)+.08*max(0.,-N.y);
          outgoingLight+=c*vec3(1.,.755,.464)*power*pool*bounce;
        }
        float inside=1.-smoothstep(-3.9,-.19,worldP.y);
        vec3 bounce=c*(.54+.27*N.y+.12*N.x)*(.83+.52*texel);
        if(kind!=3.)outgoingLight=mix(outgoingLight+c*.046,bounce,inside);
        outgoingLight+=headlights(worldP)*max(night,inside*.64);
        #include <opaque_fragment>
      `)
  }
  return mat
}
function glass(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{campus:{value:viewProbe.value},night},
    vertexShader:`
      varying vec3 P,N;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        N=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      uniform samplerCube campus;
      uniform float night;
      varying vec3 P,N;
      void main(){
        vec3 V=normalize(cameraPosition-P);
        vec3 n=normalize(N);
        float edge=pow(1.-abs(dot(n,V)),2.);
        vec3 R=reflect(-V,n);
        if(P.y<-.6){
          // Interior observation windows face an illuminated gallery.
          vec3 q=P+R*(.1-P.y)/max(.035,R.y);
          float bar=abs(fract(dot(q.xz,vec2(.7071,-.7071))*.334)-.5);
          float strip=(1.-smoothstep(.01,.054,bar))*smoothstep(.2,.6,R.y);
          gl_FragColor=vec4(vec3(.089,.176,.253)+vec3(.52)*strip,.109+.37*edge+.104*strip);
          #include <colorspace_fragment>
          return;
        }
        vec3 reflection=textureCube(campus,R).rgb;
        vec2 p=vec2(dot(P.xz,vec2(-n.z,n.x)),P.y);
        float dotMask=(1.-smoothstep(.032,.064,length(fract(p*16.)-.5)))*(1.-smoothstep(1.,5.,distance(cameraPosition,P)));
        vec3 c=mix(vec3(.061,.179,.182),reflection,.52+.36*edge)*(1.-.82*night);
        gl_FragColor=vec4(c+vec3(dotMask*.564),.19+.42*edge+dotMask*.32);
        #include <colorspace_fragment>
      }`
  })
}
export function materials(tex){
  const direction=new T.Vector4(0,0,0,0),level=new T.Vector2()
  const lamps={carDirection:{value:direction},carLevel:{value:level}}
  function light(car){
    if(!car){direction.set(0,0,0,0);return}
    const {s,c}=car.box
    direction.set(car.x,car.z,s,-c)
    level.set(car.height,car.grade)
  }
  return {exterior:outside(tex,lamps),interior:interior(tex,lamps),glass:glass(),light}
}
