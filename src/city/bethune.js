import * as T from 'three'
import { tailor, bell, TAU } from '../people/mesh.js'
import { portrait } from '../people/portrait.js'
import { nightUniforms } from '../night.js'
import { bethuneSite } from './welcome-path.js'
import { Batch, frame } from './geometry.js'

// Still bronze on the Queen's Park side of the Medical Sciences terrace.
// The book rests on the raised left knee. The other foot is one stone lower.
const bronze = 0x81614a, worn = 0xa78463, shade = 0x49342b
const body = -100
function head(g) {
  portrait(g, 2, {face:bronze, cut:shade}, {fem:false, wide:1, chin:0, sy:1, mode:'bald'})
  // Receding temples, bald crown and combed strands behind the ears.
  for(const s of [-1,1]){
    for(let j=0;j<13;j++){
      const dy=j*.0037
      g.tube([[s*.073,.098+dy,.035,.46],[s*.078,.123+dy,.012,.95],
        [s*.077,.129+dy,-.018,1.18],[s*.065,.114+dy,-.054,1.05],
        [s*.039,.098+dy,-.076,.89],[0,.086+dy,-.084,.4]],.0044,6,j%3?bronze:shade)
    }
    g.tube([[s*.08,.07,.012,.59],[s*.09,.083,.008],[s*.091,.107,.005],
      [s*.085,.119,.003,.89],[s*.076,.114,.013,.42]],.0042,6,bronze)
    g.tube([[s*.011,.117,.109,.42],[s*.022,.126,.108],[s*.036,.127,.101,1.14],
      [s*.051,.121,.09,.7],[s*.059,.114,.078,.2]],.006,7,shade)
    // Two arched, tapering halves of the moustache.
    for(let j=0;j<5;j++){
      const dy=.002*j
      g.tube([[0,.054-dy,.109,.65],[s*.011,.054-dy,.109,1.23],
        [s*.023,.051-dy,.103,1],[s*.031,.046-dy,.095,.96],
        [s*.036,.04-dy,.088,.21]],.004,7,shade)
    }
    g.tube([[s*.013,.09,.108,.35],[s*.03,.086,.103],
      [s*.043,.09,.095,.48]],.0018,6,shade)
    for(const j of [-1,1])g.tube([[s*.043,.099,.094,.38],
      [s*.049,.101+j*.002,.091,.94],[s*.058,.102+j*.006,.081,.2]],.0014,6,shade)
    g.tube([[s*.019,.064,.104,.6],[s*.028,.053,.095],
      [s*.034,.037,.087,.61],[s*.034,.026,.079,.1]],.0024,6,shade)
  }
}

function legs(g){
  for(const s of [-1,1]){
    const lift=s===1?.161:0
    const x=s*.173,z=s===1?.245:.365
    g.tube([[s*.108,.581,-.098,1.02],[s*.133,.604,.045,1.07],
      [s*.162,.598+lift*.75,.227],[x,.583+lift,.327,.86]],.117,18,shade)
    g.form([[.132,.054,.064,x,z],[.169,.068,.072,x,z],
      [.177,.077,.082,x,z,.63],[.192,.068,.075,x,z],
      [.223,.074,.081,x,z],[.248,.089,.084,x,z+.006],
      [.258,.072,.074,x,z,.67],[.305,.084,.087,x,z-.014],
      [.348,.094,.094,x,z-.014],[.392,.088,.094,x,z-.021],
      [.465,.091,.091,x,z-.009],[.565,.095,.102,x,.319],
      [.603,.091,.089,x,.314],[.643,.078,.071,x,.31],[.669,.017,.024,x,.31]]
        .map(([y,...a])=>[y+lift,...a]),24,bronze,0,{shape(p,a,v,j){
        p[1]+=.009*Math.sin(3*a+j*.4)+.028*Math.sin(a+j*.32)*Math.sin(Math.PI*v)
        p[2]+=.007*Math.sin(a*5+j*.84)+.006*Math.cos(4*a-j*1.91)
      }})
    // Sandals, woven straps, ankle ties and individual toes.
    const sole=.067+lift
    g.ellipsoid(x,sole+.015,z+.048,.072,.022,.15,shade,0,24,8)
    g.ellipsoid(x,sole+.057,z,.063,.076,.091,bronze,0,19,9,{tilt:-.032})
    g.ellipsoid(x,sole+.044,z+.083,.067,.04,.096,bronze,0,20,8)
    for(let i=0;i<5;i++)g.ellipsoid(x+s*(i*.023-.046),sole+.033,z+.165-.005*i,
      .014-i*.001,.014,.029,i?bronze:worn,0,9,6)
    // The leather turns over the toe at the centre and opens at the sides.
    g.grid(14,14,bronze,0,(u,v)=>{
      const a=Math.PI*u,width=.071-.036*v**4
      return [x-width*Math.cos(a),sole+.028+(.066-.029*v)*Math.sin(a),z+.048+.144*v]
    })
    for(let i=0;i<3;i++){
      const dz=i*.063-.012
      g.tube(Array.from({length:10},(_,j)=>{
        const a=j*Math.PI/9
        return [x+.071*Math.cos(a),sole+.033+(.094-i*.02)*Math.sin(a),z+dz]
      }),.013,7,shade)
    }
    g.tube([[x,sole+.135,z-.01],[x,sole+.119,z+.035],[x,sole+.097,z+.078]],.007,8,shade)
    for(let i=0;i<3;i++)g.tube([[x-.044,sole+.131+i*.014,z+.046],
      [x,sole+.146+i*.014,z+.071],[x+.044,sole+.15+i*.014,z+.047]],.0054,6,shade)
  }
}

// Separate upper bib and lower drape. The hem rolls over the two knees at
// different heights, with the lower, darker return visible from underneath.
function apronPoint(s,t){
  const height=.683+.154*Math.exp(-((s-.58)**2)*3.1)
  const y=height+.03*Math.sin(t*3.14)-.122*t**6+.012*Math.sin(6*s+1.9*t)-.081*s**6
  return [s*(.206+.133*t),y,.04+.437*t-.058*s*s+.009*Math.sin(4*s+t)]
}
function bib(s,t){
  return [s*(.154-.027*t),.681+.348*t-.005*s*s,.128-.047*s*s+.006*Math.sin(t*3+s*5)]
}
function tunic(g){
  g.form([[.484,.18,.136,0,-.042],[.589,.204,.151,0,-.034],
    [.65,.198,.156,0,-.028],[.74,.154,.126,0,-.029],
    [.807,.15,.122,0,-.019],[.93,.172,.121,0,-.012],
    [1.033,.182,.121,0,-.014],[1.105,.198,.102,0,-.018],
    [1.148,.157,.091,0,-.018],[1.176,.079,.072,0,-.009]],32,bronze,0,
    {shape(p,a,v){
      const fold=.006*Math.sin(11*a+v*2)+.004*Math.cos(a*7-v*5)
      p[0]+=fold*Math.sin(a);p[2]+=fold*Math.cos(a)
    }})
  g.form([[1.118,.084,.074,0,-.013],[1.16,.074,.07,0,-.006],[1.189,.061,.064],
    [1.222,.065,.068,-.003,0],[1.265,.068,.066,-.006,.005],[1.295,.066,.063,-.009,.005]],24,bronze)
  // The open collar folds outwards from the nape to two pointed lapels.
  const neck=[[0,1.195,-.067],[.052,1.198,-.053],[.073,1.188,-.018],[.079,1.18,.009],
    [.069,1.159,.046],[.049,1.129,.085],[.023,1.096,.099],[.007,1.064,.108]]
  const fold=[[0,1.138,-.107],[.074,1.138,-.095],[.101,1.139,-.051],[.106,1.122,.026],
    [.118,1.104,.066],[.102,1.115,.078],[.057,1.089,.099],[.011,1.055,.109]]
  for(const s of [-1,1]){
    g.grid(6,neck.length-1,bronze,0,(u,v,i,j)=>{
      const [x,y,z]=neck[j].map((a,k)=>a+(fold[j][k]-a)*u)
      return [s*(x+.004*Math.sin(u*Math.PI)),y,z+.006*Math.sin(u*Math.PI)]
    },{flip:s>0})
    for(const strip of [neck,fold])g.tube(strip.map(([x,y,z])=>[s*x,y,z]),.0045,7,bronze)
    g.tube([[s*.059,1.25,-.002,.21],[s*.052,1.21,.03],[s*.029,1.155,.062],
      [s*.011,1.12,.08,.33]],.0095,8,bronze)
    g.tube([[s*.092,1.13,.048],[s*.098,1.096,.077],[s*.106,1.029,.091]],.008,7,shade)
    g.tube(Array.from({length:14},(_,i)=>bib(s,i/13)),.0037,6,bronze)
  }
  g.grid(24,9,bronze,0,(u,v)=>bib(2*u-1,v))
  g.tube(Array.from({length:21},(_,i)=>bib(i*.1-1,1)),.0041,7,bronze)
  // Apron tie around the back of the waist.
  g.grid(28,4,shade,0,(u,v)=>{
    const a=.99+u*(TAU-1.98)
    return [.167*Math.sin(a),.773+v*.023+.009*Math.cos(a),-.026+.131*Math.cos(a)]
  })
  g.group(body+1)
  g.grid(44,25,bronze,0,(u,v)=>apronPoint(2*u-1,v),{flip:true})
  g.group(body)
  g.grid(44,2,shade,0,(u,v)=>{
    const [x,y,z]=apronPoint(2*u-1,1)
    return [x,y+.007*v,z-.019*v]
  })
  for(const s of [-1,1])g.tube(Array.from({length:22},(_,i)=>apronPoint(s,i/21)),.004,6,bronze)
  // The steel chestpiece hangs just above the writing hand.
  for(const s of [-1,1]){
    g.tube([[s*.061,1.159,.047],[s*.054,1.11,.107],[s*.039,1.035,.14],
      [s*.039,.972,.146],[s*.035,.943,.148],[s*.023,.925,.152],[0,.917,.153]],.0069,8,shade)
  }
  g.tube([[0,.919,.153],[0,.881,.155],[.007,.852,.163],[.014,.838,.174]],.0065,8,worn)
  g.ellipsoid(.015,.816,.18,.03,.03,.009,shade,0,18,8)
  g.ellipsoid(.015,.816,.19,.024,.024,.006,worn,0,18,8)
}

function sleeves(g,s){
  const rows=[[.842,.054,.183,.04],[.852,.063,.184,.04],[.855,.073,.184,.039],
    [.867,.069,.185,.038],[.873,.065,.186,.036,.71],[.878,.074,.186,.036],
    [.895,.076,.186,.035],[.899,.063,.186,.034,.62],[.909,.072,.188,.028],
    [.932,.068,.19,.02],[.957,.073,.189,.011],[.982,.073,.184,.005],
    [1.016,.071,.182,0],[1.048,.065,.176,-.009],[1.08,.059,.168,-.016],
    [1.105,.051,.156,-.016],[1.124,.036,.139,-.013],[1.132,.015,.125,-.014]]
  g.form(rows.map(([y,r,x,z,l])=>[y,r,.996*r,s*x,z,l]),28,bronze,0,{shape(p,a,v,j){
    const t=p[1]-.85
    const wave=Math.sin(5*a+s*t*29+.35*s)+.39*Math.sin(8*a+s*t*57)
    const wrinkle=(.0037+.006*bell((t-.097)/.069))*wave
    p[0]+=wrinkle*Math.sin(a)
    p[2]+=wrinkle*Math.cos(a)
    p[1]+=j<8?.012*Math.sin(a+s*.36)+.006*Math.cos(2*a):.008*Math.sin(a*3+t*31)
  }})
}

function notebook(g){
  // The spine, covers and curled page block use the same inclined plane.
  const at=(u,v,h=0)=>[.133+.844*u-.532*h,.842+.532*u+.844*h-.21*v,.302+v]
  for(const s of [-1,1]){
    g.grid(16,6,shade,0,(u,v)=>at(s*u*.139,(v-.5)*.207,-.009+.013*Math.sin(u*2.76)),{flip:s>0})
    g.grid(16,8,worn,0,(u,v)=>at(s*u*.133,(v-.5)*.196,.004+.013*Math.sin(u*2.76)),{flip:s>0})
    for(const sign of [-1,1])g.grid(16,3,bronze,0,(u,v)=>at(s*u*.135,sign*.099,
      -.009+v*.013+.013*Math.sin(u*2.76)),{flip:sign!==s})
    for(let i=0;i<2;i++)g.tube(Array.from({length:16},(_,j)=>{
      const u=j/15
      return at(s*u*.134,.1,-.006+i*.006+.013*Math.sin(u*2.76))
    }),.0013,6,shade)
    g.tube([at(s*.132,-.1),at(s*.132,.1)],.007,7,bronze)
    for(let i=0;i<9;i++){
      const v=i*.017-.071
      g.tube(Array.from({length:12},(_,k)=>{
        const u=.164+k*(.059+.008*Math.sin(i))
        return at(s*u*.133,v,.0045+.013*Math.sin(u*2.76))
      }),.00057,4,bronze)
    }
    sleeves(g,s)
  }
  g.tube([at(0,-.105),at(0,.105)],.006,7,shade)
  g.tube([[-.184,.872,.033,.99],[-.177,.801,.059],[-.17,.783,.114],
    [-.142,.788,.163],[-.081,.812,.221,.9],[.005,.837,.269,.67]],.057,16,bronze)
  g.tube([[.187,.875,.04],[.183,.81,.068],[.209,.799,.187,.94],[.243,.86,.26,.63]],.054,15,bronze)
  g.ellipsoid(.027,.842,.282,.054,.036,.044,bronze,0,16,9)
  g.ellipsoid(.253,.873,.296,.032,.043,.046,bronze,0,16,8)
  for(let i=0;i<4;i++){
    const dy=i*.014
    g.tube([[.022,.826+dy,.294],[.048,.821+dy,.323],[.086,.824+dy,.328],
      [.102,.818+dy,.318,.7]],.01,8,i===3?worn:bronze)
    g.tube([[.254,.872+.011*i,.274+i*.024],[.271,.913,.268+i*.024],
      [.25,.932,.268+i*.024],[.234,.931,.27+i*.024,.5]],.0095,8,bronze)
  }
  g.tube([[.001,.853,.266],[.047,.873,.28],[.084,.868,.3,.7]],.014,9,worn)
  g.tube([[-.011,.91,.243],[.077,.86,.306],[.123,.837,.34,.7],[.134,.831,.348,.1]],.0059,9,shade)
}

export function seatedBronze(){
  const g=tailor()
  head(g)
  g.group(body)
  legs(g)
  tunic(g)
  notebook(g)
  const geo=g.finish(),{position:p,joint,color}=geo.attributes
  const a=new T.Vector3(),tilt=new T.Euler(-.374,-.34,.212,'YXZ')
  const points=[],uv=[]
  const firstHem=joint.array.indexOf(body+1)
  for(let i=0;i<p.count;i++){
    a.fromBufferAttribute(p,i).multiplyScalar(2.25)
    const part=joint.getX(i)
    if(part===body+1){
      const k=i-firstHem
      uv.push((k%45/44-.095)/.81,1.-(Math.floor(k/45)/25-.709)/.285)
    }else uv.push(-1,-1)
    if(part!==body&&part!==body+1){
      // An older, leaner face. Rework the planes of the cheek, bridge
      // and temple before tilting the whole cast to look past the book.
      const u=Math.abs(a.x),y=a.y
      if(a.z>.044){
        a.z+=.006*bell(u/.014)*bell((y-.081)/.032)-.01*bell((u-.051)/.019)*bell((y-.058)/.018)
        a.z+=.004*bell((u-.034)/.021)*bell((y-.129)/.011)
        a.z+=.0038*bell((u-.041)/.024)*bell((y-.084)/.014)
        a.z+=.005*bell(u/.039)*bell((y-.015)/.014)
        if(y>.134)a.z+=.00086*Math.sin(y*517+u*34)*bell(u/.048)*bell((y-.149)/.012)
      }
      a.y-=.105
      a.applyEuler(tilt)
      a.x-=.018
      a.y+=1.313
      a.z+=.019
      const l=Math.min(.81,.065+1.05*color.getX(i))
      color.setXYZ(i,l,.788*l,.594*l)
    }
    points.push(a.x,a.y,a.z)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.deleteAttribute('joint')
  geo.deleteAttribute('tailoring')
  geo.deleteAttribute('normal')
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

function base(b) {
  const f=frame(b,0,0,0)
  f.box(0,-.051,.11,1.086,.101,1.18,0xc8ba9d)
  const polygon=[[-.39,-.14],[-.28,-.268],[.227,-.29],[.347,-.13],[.36,.398],
    [.237,.53],[.03,.57],[-.226,.63],[-.357,.58],[-.407,.45]]
  polygon.forEach(([x,z],i)=>{
    const [a,c]=polygon[(i+1)%polygon.length]
    f.tri([0,.063,.1],[a,.063,c],[x,.063,z],0x514738)
    f.quad([x,0,z],[a,0,c],[a,.063,c],[x,.063,z],0x42392e)
  })
  f.box(.119,.092,.279,.358,.062,.36,0x564636,0,.31)
  f.box(.171,.151,.244,.309,.062,.366,shade,0,-.18)
  f.box(.18,.204,.248,.285,.048,.374,0x584732,0,-.22)
  f.box(.017,.119,.114,.3,.115,.266,0x534639,0,.47)
  const corner=[[.01,.067,.351],[.159,.067,.47],[-.012,.067,.452]]
  const ridge=[.021,.11,.371]
  for(const [i,a] of corner.entries())f.tri(a,ridge,corner[(i+1)%3],0x625447)
  // Irregular block supporting the back of the apron.
  for(let i=0;i<9;i++){
    const a=TAU*i/9,c=TAU*(i+1)/9
    const p=(v,h,r)=>[r*Math.sin(v),h,r*.84*Math.cos(v)-.056]
    f.quad(p(a,.064,.254),p(c,.064,.254),p(c,.546,.225),p(a,.546,.225),0x655647)
    f.tri([0,.546,-.056],p(a,.546,.225),p(c,.546,.225),0x5b4836)
  }
}

function finish(){
  // A small recessed dedication follows the bend of the apron. The text is
  // an identification for the game, not a transcription of the inscription.
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=256
  const c=canvas.getContext('2d')
  c.fillStyle='white';c.fillRect(0,0,1024,256)
  c.textAlign='center'
  for(const [text,y,font] of [['DR.  NORMAN  BETHUNE',76,65],
    ['1890    —    1939',148,51],['University of Toronto    ·    Medicine  1916',221,43]]){
    c.font='bold '+font+'px Georgia'
    c.fillStyle='#ffffff';c.fillText(text,512,y+4)
    c.fillStyle='#242424';c.fillText(text,512,y)
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  const mat=new T.MeshPhongMaterial({vertexColors:true,map,side:T.DoubleSide,specular:0x645445,shininess:36})
  mat.onBeforeCompile=s=>{
    nightUniforms(s,true)
    s.vertexShader='varying vec3 bronzePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbronzePoint=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader='varying vec3 bronzePoint;\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vColor.rgb;')
    .replace('#include <opaque_fragment>',`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 V=normalize(cameraPosition-bronzePoint);
      vec3 R=reflect(-V,N);
      float edge=pow(max(0.,1.-abs(dot(N,V))),2.);
      float age=fract(sin(dot(floor(bronzePoint*523.),vec3(4.91,3.89,15.72)))*1164.);
      float sky=smoothstep(.24,.99,R.y);
      float sun=pow(max(0.,dot(R,normalize(vec3(-.45,.8,.32)))),10.);
      float rim=pow(max(0.,dot(R,normalize(vec3(.82,.33,-.13)))),24.);
      vec3 sheen=vec3(.124,.149,.172)*sky*sky+vec3(.289,.233,.189)*(sun+rim*.81);
      float top=max(N.y,0.);
      outgoingLight=outgoingLight*(.37+.06*age)+sheen*(.71+.18*age-night*.61);
      outgoingLight+=vec3(.22,.2,.175)*(.25*edge)*(.38+.62*top);
      outgoingLight+=vec3(.006,.013,.012)*age*(.8-.4*N.y);
      float key=max(0.,dot(N,normalize(vec3(.16,.91,.79))));
      outgoingLight+=diffuseColor.rgb*(.29*key+.02);
      float wash=.5+.5*sin(bronzePoint.x*57.+sin(bronzePoint.z*55.))*cos(bronzePoint.y*67.);
      outgoingLight+=vec3(.008,.022,.024)*wash*(.38+.62*age);
      if(night>.5)outgoingLight+=diffuseColor.rgb*(vec3(.46,.31,.19)*key+localLight(bronzePoint,N));
      outgoingLight*=.28+.72*texture2D(map,vMapUv).r;
      #include <opaque_fragment>
    `)
  }
  return mat
}

export function bethune(parent){
  const {x,z,angle}=bethuneSite
  const b=new Batch()
  base(b)
  const pedestal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:17,specular:0x37332c})
  pedestal.onBeforeCompile=s=>{
    nightUniforms(s,true)
    s.vertexShader='varying vec3 block;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nblock=position;')
    s.fragmentShader='varying vec3 block;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec2 pt=block.xz;
      float p=fract(sin(dot(floor(block*463.),vec3(14.41,5.92,7.64)))*1273.);
      if(block.y>0.){
        float contact=1.-smoothstep(.19,.35,length(pt-vec2(0.,-.026)));
        float shoe=1.-smoothstep(.55,1.45,min(length((pt-vec2(-.173,.411))*vec2(10.,6.)),
                                                length((pt-vec2(.173,.303))*vec2(10.,6.))));
        float shadow=1.-.63*shoe-.33*contact;
        float key=max(0.,dot(N,normalize(vec3(.16,.91,.79))));
        outgoingLight+=vec3(.049,.052,.053)*key*(.65+.56*p);
        if(night>.5)outgoingLight+=vec3(.048,.027,.014)*key;
        outgoingLight*=max(.18,shadow)*(.862+.283*p);
      }else{
        outgoingLight*=.89+.156*p;
      }
      #include <opaque_fragment>
    `)
  }
  const plinth=b.finish(pedestal,parent,'Bethune base')
  const figure=new T.Mesh(seatedBronze(),finish())
  figure.name='Norman Bethune'
  figure.castShadow=figure.receiveShadow=true
  parent.add(figure)
  for(const o of [figure,plinth]){
    o.userData.monument=true
    o.position.set(x,.113,z)
    o.rotation.y=angle
    o.updateMatrix()
  }
}
