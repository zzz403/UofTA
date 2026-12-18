import * as T from 'three'
import { seed } from '../data.js'
import { TAU } from '../geometry.js'
import { geometry,oval } from './shape.js'
import { sculpt } from '../../hands.js'
import { night } from '../../night.js'
import { jacket } from './handlebars.js'
import { biteTime } from './lunch.js'
import { warm,sub,part } from './street-art.js'

export function roastingSpit(b){
 const rnd=seed(39203),crust=[0x8d3919,0xb85f22,0xcc7227,0xc9601c,0x9a451f]
 for(let j=0;j<49;j++){
   const y=.014*j,k=j/49,r=.093+.073*Math.sin(.41+k*1.57)+rnd()*.016
   const x=.012*Math.sin(22*k),z=.008*Math.sin(42*k)
   b.rod([x,y,z],[x,y+.022,z],r,crust[Math.floor(rnd()*5)],r-.008,17,warm)
   for(let i=0;i<4;i++){
     const a=TAU*rnd()
     oval(b,[x+r*.977*Math.cos(a),y+.012,z+r*.977*Math.sin(a)],[.016,.012,.013],rnd()>.6?0xe59943:0x6e2d10,0,5,3,warm)
   }
 }
}

function bread(b){
  const rnd=seed(28934)
  const ring=(i,j)=>{
    const a=(i%40)*TAU/40
    const r=.039+.00086*Math.sin(a*6+j*.67)+.00049*Math.cos(a*11+j*1.6)
    return [r*Math.sin(a),j*.009+.0011*Math.cos(a*5.12+j*.97)-.006*Math.cos(a),r*Math.cos(a)]
  }
  for(let i=0;i<40;i++){
    for(let j=0;j<14;j++){
      const p=ring(i,j),q=ring(i+1,j)
      const grill=Math.sin(j*1.23+i*.41)
      let color=grill>.91?(rnd()>.33?0x9c5428:0xb66f36):rnd()>.81?0xe4ad6e:0xf4c88b
      if(rnd()<.036)color=0x994c20
      b.quad(p,q,ring(i+1,j+1),ring(i,j+1),color)
    }
    const a=ring(i,14),c=ring(i+1,14)
    b.quad(a,c,[c[0]*.91,c[1]-.001,c[2]*.91],[a[0]*.91,a[1]-.001,a[2]*.91],0xffde9a)
    b.triangle([0,.114,0],c,a,0x8c4824)
  }
}
function filling(b){
 const random=seed(41235)
 for(let j=0;j<59;j++){
   const a=TAU*random(),r=Math.sqrt(random())*.033
   const p=[r*Math.sin(a),.127+.009*random()-.005*Math.cos(a),r*Math.cos(a)]
   const col=[0xa85d21,0xd38338,0x792e0b,0xef4530,0xe75580,0x9abb38,0x6c902a,0xffd876][j%8]
   oval(b,p,[.004+random()*.005,.006+random()*.009,.004+random()*.003],col,random()*1.98,7,4)
 }
 for(let i=0;i<20;i++){
    const a=TAU*i/20,x=.034*Math.cos(a),z=.034*Math.sin(a)
    const h=.14+.01*random()
    b.triangle([x*.84,.122,z*.84],[x*1.31,h,z*1.07],[x+.01,h-.005,z+.006],i%3?0x729821:0x9fbb31)
 }
}
function foil(b){
 const rnd=seed(60813)
 function point(i,j){
    const a=(i%32)*TAU/32
    const r=.041-.004*(j===0)+.0013*Math.cos(11*a+8.12*j)+.0012*Math.sin(j*5.11+a*12.4)
    return [Math.sin(a)*r,-.079+j*.009+.0028*Math.sin(a*11+j*3.7),Math.cos(a)*r]
 }
 for(let i=0;i<32;i++){
   for(let j=0;j<15;j++){
    b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
    [0xacb4b9,0xe6e6dc,0x778594,0xd4dfdf,0xc5c8c9][Math.floor(rnd()*5)])
   }
   b.triangle([0,-.079,0],point(i,0),point(i+1,0),0xcac4be)
 }
 // The folded paper sleeve has the same livery as the counter.
 for(const [y,h,r,c] of [[-.064,.109,.044,0x03644b],[.032,.005,.0442,0xffc55a],[.042,.008,.0442,0xfffcda],[-.064,.009,.0442,0xf86b30]]){
   b.rod([0,y,0],[0,y+h,0],r,c,r,36)
 }
}
// A right-handed cylindrical grip. Fingertips curl behind the sandwich
// and the thumb runs diagonally across the near side of its sleeve.
function grip(root){
 const g=sub(root,'Wrap grip')
 const {chain,surface}=sculpt(g,[-.83,-.92,-.85],[1.17,.84,1.73],.042)
 chain([[.46,-.25,1.41,.321],[.53,-.191,.86,.316],[.581,-.11,.436,.298],[.59,-.04,.181,.286],[.56,0,-.06,.233]],.148,[.75,1.32,1])
 for(let i=0;i<4;i++){
   const y=.287-i*.203,r=.116-i*.005
   chain([[.536,y,0,r*1.28],[.459,y-.02,-.273,r*1.13],[.223,y-.027,-.47,r],[.011,y-.015,-.521,r*.98],[-.19+.03*i,y+.016,-.479,r*.94],[-.319+.049*i,y+.044,-.37,r*.825]],.06,[1,.91,1])
 }
 chain([[.494,.004,.439,.237],[.362,.136,.431,.194],[.176,.195,.494,.143],[-.039,.25,.521,.118],[-.192,.269,.482,.102]],.089)
 surface()
 g.scale.setScalar(.1)
}
const ease=T.MathUtils.smoothstep
export function lunchView(renderer){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.02,3)
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:11,specular:0x151616})
 const paper=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:42,specular:0x525359})
 const root=sub(world,'Right hand'),meal=sub(root,'Grilled flatbread')
 part(meal,mat,'Toasted pita',bread)
 part(root,paper,'Foil',foil)
 const top=part(meal,mat,'Chicken, tomato, pickled turnip',filling)
 const sauce=part(meal,new T.MeshStandardMaterial(), 'Toum', b=>{
   const p=i=>[.025*Math.sin(i*.479),.145+.0018*Math.cos(i*.91),-.022+i*.0021]
   for(let i=1;i<=20;i++)b.rod(p(i-1),p(i),.0028,0xffffff,.0028,6)
 })
 const arm=part(root,mat,'Jacket',jacket)
 arm.position.set(.05,-.003,0)
 arm.rotation.set(.24,.152,-.37)
 grip(root)
 const sun=new T.DirectionalLight(0xffe3bb,2.17)
 const fill=new T.HemisphereLight(0xe9f2ff,0xe5a771,1.867)
 world.add(sun,fill)
 const up=new T.Vector3(0,1,0)
 let last=null
 function view(lunch,aspect,yaw,phase,speed,time){
   if(last!==lunch.order){
     sauce.material.color.set(lunch.spicy?0xdb3516:0xfff5d8)
     last=lunch.order
   }
   const p=lunch.eating?1-lunch.action/biteTime:0
   const bite=ease(p,0,.448)*(1-ease(p,.57,1))
   const n=lunch.bites+(p>.465?1:0)
   const reveal=ease(lunch.age,0,.45)
   const gone=n===3?ease(p,.54,.998):0
   const sway=Math.sin(phase)*Math.min(1,speed*.28)
   const thin=aspect<1
   cam.aspect=aspect;cam.fov=thin?64:50
   cam.updateProjectionMatrix()
   root.position.set((thin?Math.min(aspect*.172,.158):Math.min(aspect*.143,.258))*(1-bite)+.011*sway,
     (thin?-.201:-.183)+.045*bite+.009*sway+.004*Math.sin(time*3.23)-.282*(1-reveal+gone),
     -.493+(.313*bite)+.021*Math.sin(2*phase)*Math.min(1,speed*.29))
   root.rotation.set(.393+.126*Math.cos(time*2.04)-.298*bite,-.24-.19*bite,.235+.038*sway+.074*bite,'YXZ')
   meshHeight(n)
   fill.intensity=night.value?.81:1.87
   sun.intensity=night.value?.976:2.3
   sun.position.set(-243,94,83).normalize().applyAxisAngle(up,yaw)
   const clear=renderer.autoClear
   renderer.autoClear=false
   renderer.clearDepth()
   renderer.render(world,cam)
   renderer.autoClear=clear
 }
 function meshHeight(n){
   meal.position.y=.022-.035*n
   top.rotation.y=n*1.72
   meal.visible=n<3
 }
 return {view,dispose(){
   const objects=new Set()
   world.traverse(o=>{if(o.geometry){objects.add(o.geometry);objects.add(o.material)}})
   for(const o of objects)o.dispose()
 }}
}
