import { movingShadows } from './shadows.js'
import { nightUniforms } from './night.js'
import { contact } from './city/life/shape.js'
import { layBlankets } from './lawn.js'
import { course, createCrowd, advancePeople } from './race.js'
import { T, scene, pi, tau, pick } from './kit.js'
import { studentGeometry } from './people/wardrobe.js'

const skin = [0xf0b58e, 0xd49a73, 0x99593e, 0x754436, 0xf4c5a3, 0xc4865d]
const hair = [0x211815, 0x402c21, 0x18171b, 0xbb894d, 0x643825, 0x271d1d]
const bags = [0x1a212a, 0x384553, 0x624643, 0x344439, 0x884032, 0x49433e, 0x322734]
const denim = [0x263751, 0x22222c, 0x475f79, 0x344252, 0x354759, 0x2e2f33, 0x8f806f]
function gait(mat) {
  mat.onBeforeCompile = (s) => {
    nightUniforms(s,true)
    // Bind seams and drawstrings to the unwaved cloth coordinates. Use screen
    // derivatives for subpixel stitching so the trim disappears cleanly at distance.
    s.fragmentShader =
      'varying vec4 pattern;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 P=pattern.xyz;
      float px=max(.0006,fwidth(P.x)+fwidth(P.y)*.34);
      if(pattern.w>.5 && pattern.w<34.){
        float texel=sin(P.y*668.)*sin((P.x+P.z)*720.);
        float close=1.-smoothstep(.002,.009,px);
        diffuseColor.rgb*=1.+.037*texel*close;
        float folds=sin(P.y*118.+P.z*12.3+4.92*sin(P.x*11.61))*.046;
        diffuseColor.rgb*=1.+folds*(.3+.7*close);
      }
      if(pattern.w>1.5 && pattern.w<34. && P.z>.037){
        float type=pattern.w-2.;
        float u=abs(P.x),y=P.y;
        float center=1.-smoothstep(.003,.004+px,u);
        float jacket=float(mod(type,8.)!=7.);
        float cut=mod(type,8.);
        float hood=float(cut==1.||cut==3.||cut==6.);
        float pocket=abs(u-.114-(1.053-y)*.53);
        float pocketEdge=(1.-smoothstep(.004,.006+px,pocket))*smoothstep(.984,.998,y)*(1.-smoothstep(1.108,1.118,y));
        float nearby=1.-smoothstep(.005,.043,px);
        float seam=max(center*jacket*(1.-smoothstep(1.398,1.42,y)),pocketEdge);
        float lace=abs(u-.029-(1.425-y)*.071);
        float cord=(1.-smoothstep(.0026,.0038+.7*px,lace))*smoothstep(1.239,1.249,y)*(1.-smoothstep(1.422,1.435,y))*hood;
        vec3 base=diffuseColor.rgb;
        float teeth=sin(y*765.)*.075*(1.-smoothstep(.0007,.006,px));
        base=mix(base,vec3(.023+teeth),seam*nearby*.93);
        float slider=(1.-smoothstep(.008,.009+px,u))*(1.-smoothstep(.017,.019+px,abs(y-1.369)))*jacket;
        base=mix(base,vec3(.54,.5,.41),slider*nearby);
        base*=1.-hood*.51*(1.-smoothstep(.006,.021,lace))*step(1.237,y)*nearby;
        base=mix(base,mix(vec3(.77,.713,.591),vec3(.127),step(y,1.269)),cord*nearby);
        // Small stitched varsity T on the left breast of a few jackets.
        float x=abs(P.x-.082);
        float logo=max((1.-step(.035,x))*(1.-step(.009,abs(y-1.318))),(1.-step(.008,x))*(1.-step(.035,abs(y-1.284))));
        if(mod(type,4.)<1.)base=mix(base,vec3(.88,.845,.76),logo*nearby*.92);
        float occlusion=1.-.25*exp(-abs(u-.143)*85.)*smoothstep(1.,1.22,y);
        diffuseColor.rgb=base*occlusion;
      }
      if(pattern.w==40.){
        // A light warm shift under the cheek and brow, without a skin atlas.
        diffuseColor.rgb*=vec3(1.0,.986,.989);
      }else if(pattern.w==41. && px<.006){
        vec2 hairline=P.xz*vec2(651.,789.);
        float strand=sin(hairline.x+hairline.y+sin(P.y*11.8)*3.8);
        diffuseColor.rgb*=1.+strand*.12*(1.-smoothstep(.00075,.004,px));
      }
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
   vec3 source=mat3(viewMatrix)*normalize(vec3(-243.,94.,83.));
   float rim=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
   float inSun=pow(max(0.,-dot(source,normalize(vViewPosition))),3.);
   outgoingLight+=vec3(1.,.59,.17)*rim*(1.-.89*night)*(.03+inSun*.94)*max(.0,dot(source,normal)+.5);
   if(pattern.w>=40.){
     vec3 halfAngle=normalize(source+normalize(vViewPosition));
     float spec=max(.0,dot(halfAngle,normal));
     if(pattern.w==40.){
       outgoingLight+=diffuseColor.rgb*vec3(.158,.123,.114)*(.61+.39*rim);
       outgoingLight+=pow(spec,16.)*vec3(.017,.012,.009);
       // Roll off the bright sun together for all channels. Independent
       // channel clipping washed out the lips and the colour of the cheeks.
       float peak=max(.001,max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
       float target=.423+.475*(1.-exp(-max(0.,peak-.423)*1.97));
       outgoingLight*=mix(1.,min(1.,target/peak),.894);
     }else if(pattern.w==41.){
       outgoingLight+=pow(spec,9.)*vec3(.026,.022,.018)+rim*.005;
     }else if(pattern.w<44.){
       outgoingLight+=pow(spec,33.)*.086+diffuseColor.rgb*.071;
     }else if(pattern.w==44.){
       outgoingLight+=pow(spec,28.)*.108+rim*.063;
     }
   }
   if(night>.5){
     vec3 positionWS=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
     outgoingLight+=localLight(positionWS,inverseTransformDirection(normal,viewMatrix))*diffuseColor.rgb;
   }
   vec3 hot=max(vec3(0.),outgoingLight-.52);
   outgoingLight=min(vec3(.52),outgoingLight)+.49*(1.-exp(-hot/.49));
   #include <opaque_fragment>`,
        )
    s.vertexShader =
      `
   attribute float joint,tailoring;
   varying vec4 pattern;
   attribute vec2 strides;
   mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
   ` +
      s.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.xyz*=vColor.xyz;')
        .replace(
          '#include <beginnormal_vertex>',
          `
    #include <beginnormal_vertex>
    vec3 bindPoint=position*2.25;
    pattern=vec4(bindPoint,tailoring);
    float walking=step(.5,strides.y);
    bool sitting=strides.y< -1.5;
    float wave=sin(strides.x)*walking,side=sign(joint);
    bool head=joint>=5.;
    bool forearm=abs(joint)==4.;
    float k=head?0.:min(3.,abs(joint));
    float phase=strides.x+(joint<0.?3.14159:0.);
    float forward=sin(phase);
    float release=max(0.,cos(phase));
    float knee=k==2.?(.079+.646*release*release+.21*release*max(0.,-forward))*walking:0.;
    float turn=k==0.?-.071*wave:k==3.?-.049*wave:.037*wave;
    float a=k==0.?0.:k==3.?.284*side*wave+.074:
      ((-.366-.083*abs(cos(phase)))*forward-.068-.247*release*release)*walking;
    if(forearm)knee=-.113-.105*max(0.,-wave*side);
    if(walking>0. && k==3. && side>0. && strides.y>1.5){
       a=-.26+.021*wave;
       if(forearm)knee=-.923+.016*wave;
    }
    if(strides.y<0.){
      float gesture=sin(strides.x*.83+side);
      turn=k==0.?.058*gesture:0.;
      if(sitting){
        a=k==0.?0.:k==3.?-.688+.038*gesture:-1.966+side*.162;
        knee=k==2.?1.202-side*.359:forearm?-.302:0.;
      }else if(k==3.){
        a=side>.0?-.09-.117*gesture:.091+.042*gesture;
        float emphasis=smoothstep(-.61,.94,sin(strides.x*1.07));
        if(forearm)knee=side>0.?-.46-.68*emphasis:-.18-.081*gesture;
      }
    }
    // Keep shoes planted through stance. Flex the ankle during toe-off,
    // as the knee bends, then lift the toes approaching heel strike.
    float ankle=0.;
    if(k==2. && walking>0.){
      float roll=.292*release*release+.194*max(0.,-forward)-.127*max(0.,forward);
      ankle=(roll-a-knee)*(1.-smoothstep(.115,.169,bindPoint.y));
    }
    float look=head?sin(strides.x*.142)*.153+.066*wave:0.;
    float nod=head?(strides.y>1.5?.23:.013+.027*sin(strides.x*.68)):0.;
    objectNormal.yz=rot(a+knee+ankle+nod)*objectNormal.yz;
    objectNormal.xz=rot(turn+look)*objectNormal.xz;
   `,
        )
        .replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    transformed=bindPoint;
    float y0=k==3.?1.364:.875;
    vec2 hinge=vec2(forearm?1.099:.464,0.);
    if(ankle!=0.)transformed.yz=rot(ankle)*(bindPoint.yz-vec2(.093,0.))+vec2(.093,0.);
    transformed.yz=rot(knee)*(transformed.yz-hinge)+hinge;
    transformed.yz=rot(a)*(transformed.yz-vec2(y0,0.))+vec2(y0,0.);
    if(head){
      if(joint>=6.){
        // An asynchronous blink closes the eye surfaces into the lids.
        float cycle=fract(strides.x*(walking>.5?.042:.193)+joint*.18671);
        float blink=1.-smoothstep(.001,.022,abs(cycle-.5));
        transformed.y=mix(transformed.y,1.5735+.001*(joint-6.),blink);
      }
      transformed.z+=.015;
      transformed.yz=rot(nod)*(transformed.yz-vec2(1.501,.002))+vec2(1.501,.002);
      transformed.xz=rot(look)*transformed.xz;
    }
    transformed.xz=rot(turn)*transformed.xz;
    transformed.y-=.052*wave*wave;
    if(walking>0.){
      transformed.x-=.026*cos(strides.x)*smoothstep(.12,.93,bindPoint.y);
      if(k>0.&&k<3.)transformed.y=max(.001,transformed.y);
      if(k==0.||k==3.)transformed.z+=.066*max(.0,transformed.y-.951);
    }
    if(sitting){
      if(k==1.||k==2.) transformed.x+=side*.176*max(0.,transformed.z);
      if(k==0.&&transformed.y>1.)transformed.z+=.172*(transformed.y-1.);
      transformed.y-=.79;
    }else if(strides.y<0.){
      float settle=sin(strides.x*.49);
      transformed.x+=(.042*settle)*smoothstep(.061,.97,bindPoint.y);
      if(k==1.||k==2.)transformed.x+=side*max(0.,.86-bindPoint.y)*.079;
    }
    if(strides.y<0.)transformed.y+=.005*sin(strides.x*1.61)*smoothstep(1.1,1.48,bindPoint.y);
   `,
        )
  }
}
export async function students(breathe) {
  layBlankets(course.rugs)
  const people = createCrowd(),
    types = course.types,
    meshes = []
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  const lower = []
  gait(mat)
  // Create a fixed pool of animated, instanced meshes. No scene graph churn per frame.
  for (let i = 0; i < types; i++) {
    const style = {
      face: pick(skin),
      cut: pick(hair),
      pack: pick(bags),
      pants: pick(denim),
      boot: pick([0x403931, 0xede7db, 0x252328, 0x171b23]),
      canopy: pick([0x314055, 0x9f3d3a, 0x293642, 0x466e6b, 0xedb244]),
    }
    for (const far of [false, true]) {
      const geo = studentGeometry(i, far, style)
      let capacity = people.filter((p) => p.type === i).length + 12
      geo.setAttribute('strides', new T.InstancedBufferAttribute(new Float32Array(2 * capacity), 2))
      let m = new T.InstancedMesh(geo, mat, capacity)
      m.name=far?'distant-students':'students'
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      geo.attributes.strides.setUsage(T.DynamicDrawUsage)
      m.receiveShadow = true
      m.frustumCulled = false
      ;(far ? lower : meshes).push(m)
      m.layers.enable(2)
      scene.add(m)
    }
    if (breathe) await breathe()
  }
  const feet=contact(scene,3*(people.length+36),.824)
  const silhouettes = movingShadows(meshes, lower, gait)
  const all = [...meshes, ...lower]
  // Directional contact silhouettes are projected on the flat pedestrian paths.
  let c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  let ctx = c.getContext('2d')
  ctx.fillStyle = '#020308'
  ctx.filter = 'blur(4px)'
  for (let [x, y, w, h] of [
    [62, 44, 19, 21],
    [63, 97, 43, 52],
    [46, 171, 15, 62],
    [85, 169, 15, 64],
    [64, 227, 58, 13],
  ]) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, 0, 0, tau)
    ctx.fill()
  }
  let shadows = new T.InstancedMesh(
    new T.PlaneGeometry(1.16, 4.96).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
    people.length + 35,
  )
  shadows.frustumCulled = false
  shadows.name = 'cast'
  scene.add(shadows)
  const dummy = new T.Object3D()
  function shade(x, z, h = 0, scale = 1) {
    dummy.position.set(x + 1.78 * scale, h + 0.044, z - 0.608 * scale)
    dummy.rotation.y = -1.242
    dummy.scale.set(1, 1, scale)
    dummy.updateMatrix()
    shadows.setMatrixAt(shadows.count++, dummy.matrix)
  }
  function frame(dt, x, z, yaw, call, playing = true, h = 0, show = true, race = null, visitors = null) {
    for (const m of all) {m.count = 0; m.userData.nearest = Infinity}
    shadows.count = 0
    feet.reset()
    if (playing) shade(x, z, h)
    const cs = Math.cos(yaw),
      sn = Math.sin(yaw)
    if (!race) advancePeople(people, dt, x, z, yaw, call, show)
    const list=race?.people || people
    const n=list.length
    for(let k=0;k<n+(visitors?.length||0);k++){
      const p=k<n?list[k]:visitors[k-n]
      if (!show && k<n && !p.lawn) continue
      const a = p.x - x,
        b = p.z - z,
        dist = Math.hypot(a, b),
        r = dist,
        f = sn * a - cs * b
      if (dist > 134) continue
      if (f < -3 && dist > 7) continue
      const m=(r>22?lower:meshes)[p.type]
      if(m.count>=m.instanceMatrix.count)continue
      m.userData.nearest=Math.min(m.userData.nearest,r)
      const i=m.count++
      dummy.position.set(p.x, p.h ?? (p.pose === -2 ? 0.064 : p.lawn ? 0.003 : 0.03), p.z)
      dummy.rotation.y = p.dir
      dummy.scale.setScalar(p.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      m.geometry.attributes.strides.setXY(
        i,
        p.phase,
        p.pose < 0 ? p.pose : p.type % 5 === 4 && p.type % 6 !== 2 ? 2 : 1,
      )
      if(r<24){
        const bottom=dummy.position.y+.009
        const size=p.scale
        feet.add(p.x,bottom,p.z,.501*size,.608*size,p.dir)
        // Follow the two ankle swings. Lifted feet cast a wider, weaker
        // contact while the planted heel keeps a crisp dark core.
        if(p.pose!==-2&&r<13){
          const cs=Math.cos(p.dir),sn=Math.sin(p.dir)
          for(const side of [-1,1]){
            const lateral=(p.pose<0?.174:.103)*size*side
            const fwd=(.047+(p.pose<0?0:.308*Math.sin(p.phase)*side))*size
            const lifted=p.pose>=0&&Math.cos(p.phase)*side>.37
            if(!lifted)feet.add(p.x+cs*lateral+sn*fwd,bottom+.003,p.z-sn*lateral+cs*fwd,.142*size,.258*size,p.dir)
          }
        }
      }
      if (r > 22) shade(p.x, p.z, p.h ?? (p.pose === -2 ? 0.014 : 0), p.pose === -2 ? 0.597 : 1)
    }
    feet.draw()
    shadows.instanceMatrix.needsUpdate = true
    for (const m of all) {
      m.visible=m.count>0
      if(!m.count)continue
      // One draw per visible outfit, regardless of crowd size. Hold the
      // close range while a student is passing, avoiding LOD flicker.
      const g=m.geometry
      const {fine,middle}=g.userData
      if(middle){
        const close=m.userData.nearest<(g.index===fine?8.3:6.9)
        if(g.index!==(close?fine:middle))g.setIndex(close?fine:middle)
      }
      m.instanceMatrix.needsUpdate = true
      m.geometry.attributes.strides.needsUpdate = true
    }
  }
  return { frame, silhouettes }
}
