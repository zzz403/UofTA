import * as T from 'three'
import { carBody,colours } from './cars.js'
import { geometry,oval } from './shape.js'
import { frame } from '../geometry.js'
import { part,sub,enamel,graphite,black,steel,glow,pane } from './street-art.js'
const paint=8
function doorPaint(tint,roof) {
 const mat=enamel()
 const base=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
   base(s)
   s.uniforms.lacquer={value:tint}
   s.vertexShader='uniform vec3 lacquer; varying vec3 carPart;\n'+s.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     carPart=position;
     if(surface==8.) vColor.xyz*=lacquer;
   `)
   // Use the same exterior as the passing car. Cut just its front door,
   // including the original mirror and glass, for this shot only.
   if(roof){
     s.fragmentShader='varying vec3 carPart;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(carPart.x>.537 && carPart.z>-.166 && carPart.z<.917 && carPart.y>.364 && carPart.y<${(roof-.083).toFixed(3)})discard;
     `)
   }
 }
 mat.customProgramCacheKey=()=> 'board-car-'+roof
 return mat
}
function exterior(type) {
 const g=geometry(b=>carBody(b,type,true))
 const tags=g.attributes.surface
 for(let i=0;i<tags.count;i++){
   const v=tags.getX(i)
   tags.setX(i,v===1?paint:v===2?pane:v===4?glow:0)
 }
 return g
}
export function vehicleShell(parent,type,shadows){
 const suv=type===1
 const top=[1.439,1.694,1.5][type],belt=[.924,1.068,.987][type],w=[.907,.94,.867][type]
 const colour=new T.Color()
 const root=sub(parent,'Stationary car • door rig')
 const body=part(root,doorPaint(colour,top),'Car body',exterior(type))
 const shadow=shadows.add(body.geometry,1)
 const shade=new T.Matrix4()
 const cabin=part(root,enamel(),'Seat bolsters and interior',b=>{
    const f=frame(b,0,0)
    f.box(0,.317,.099,1.664,.096,2.29,graphite)
    f.box(0,.784,1,1.41,.333,.231,graphite)
    f.box(0,.879,-.686,1.498,.431,.57,black)
    f.box(-.786,.865,.256,.086,.808,1.489,graphite)
    f.box(0,.541,.44,.217,.333,1.074,graphite)
    for(const s of [-1,1]){
      const x=s*.371
      oval(b,[x,.489,.131],[.318,.105,.318],0x35404a,.04,18,8)
      oval(b,[x,.818,-.131],[.309,.359,.13],0x27333e,.088,17,10)
      f.post(x,1.022,-.145,.033,.178,steel)
      oval(b,[x,1.132,-.147],[.136,.107,.082],black,0,13,8)
    }
    f.line([.36,.68,.868],[.36,.787,.623],.063,black)
    for(let j=0;j<22;j++) {
       const point=i=>[.36+.17*Math.cos(i*Math.PI/11),.803+.159*Math.sin(i*Math.PI/11),.632+.049*Math.sin(i*Math.PI/11)]
       f.line(point(j),point(j+1),.019,black)
    }
 })
 const hinge=sub(root,'Door hinge',w-.032,0,.904)
 const door=part(hinge,doorPaint(colour,null),'Opening door',b=>{
    const f=frame(b,0,0)
    const u=belt-.037,v=top-.102
    f.box(-.016,(u+.368)*.5,-.526,.128,u-.368,1.069,0xf4f4f4,paint)
    f.box(-.09,(u+.448)*.5,-.529,.061,u-.431,1.037,graphite)
    f.box(-.137,u-.15,-.588,.051,.053,.603,black)
    f.box(-.155,u-.103,-.608,.033,.024,.221,steel)
    f.box(.061,.417,-.533,.036,.047,1.027,0xbababa,paint)
    f.box(.062,u-.12,-.92,.035,.027,.155,steel)
    f.box(-.03,u,-.512,.167,.037,1.067,graphite)
    f.box(.048,u-.026,-.512,.018,.015,1.068,steel)
    const A=[-.055,u,-1.044],B=[-.055,u,-.018],C=[-.186,v,-.449],D=[-.186,v,-1.044]
    f.quad(A,B,C,D,0x344355,pane)
    for(const [a,d] of [[A,D],[C,D],[C,B]])f.line(a,d,.026,black)
    f.line([0,u,-.183],[.129,u+.105,-.17],.028,graphite)
    oval(b,[.146,u+.129,-.177],[.124,.072,.098],graphite,.04,12,6)
    f.box(.151,u+.129,-.267,.158,.083,.011,0x8aa1ae,pane)
 })
 return {
  root,hinge,
  paint(i){colour.copy(colours[i])},
  cast(on){
    shadow.count=+on
    if(!on)return
    root.updateWorldMatrix(true,false)
    shade.copy(root.matrixWorld)
    shadow.setMatrixAt(0,shade)
    shadow.instanceMatrix.needsUpdate=true
  }
 }
}
