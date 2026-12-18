import {frame} from './geometry.js'
import {lancet,pointed} from './gothic.js'
import {band,gable} from './college-craft.js'
const rock=0x8f8d83,limestone=0xd1c4ac,steel=0x454c54,copper=0x8c8063
// St John Henry Newman Catholic Church, formerly St Thomas Aquinas.
// The 6.5 m city block ends at the eaves of the low side aisle. The main
// gable is offset towards the east, leaving the aisle to the west.
export function newmanChapel(b,labels){
 const f=frame(b,-112.086,-338.273,-.0152)
 const width=9.52,depth=34.68,ridge=13.178,eave=8.64
 const east=width/2,west= -8.034
 const cross=(q,x,y,z,h)=>{
   q.post(x,y,z,.041,h,copper)
   q.box(x,y+h*.666,z,h*.663,.069,.072,copper)
   for(let i of [-1,1])q.line([x+i*.165,y+h*.666-.165,z],[x+i*.165,y+h*.666+.165,z],.029,copper)
 }
 f.box(0,7.521,-17.326,width,2.272,34.67,rock,2)
 gable(f,0,eave,.064,width,ridge-eave,depth+.2,rock,steel,limestone,2)
 f.tri([-east,eave,-depth],[east,eave,-depth],[0,ridge,-depth],rock,2)
 // Long raised seams of the grey metal roof.
 for(const s of [-1,1]){
   for(let j=0;j<=43;j++)f.line([0,ridge+.046,-j*.801],[(east+.12)*s,eave-.053,-j*.801],.027,0x797f80,.025,4)
   f.box(s*east,8.441,-17.3,.306,.194,35.1,limestone,5)
 }
 cross(f,0,ridge,.066,1.192)
 cross(f,0,ridge,-26,1.211)
 f.box(-6.4,3.249,-13.207,3.31,6.491,26.424,rock,2)
 f.tri([west,6.461,.025],[-east,6.461,.025],[-east,eave,.025],rock,2)
 f.quad([west-.194,6.39,.175],[west-.194,6.39,-26.61],[-east,8.626,-26.61],[-east,8.626,.175],steel,4)
 band(f,west-.16,6.386,-east,8.619,.269,.18,.432,limestone)
 for(let i=0;i<33;i++)f.line([west-.15,6.418,-i*.807],[-east,8.67,-i*.807],.024,0x7e8081,.026,4)
 f.box(-1.575,.553,.037,12.806,1.056,.129,0x78766f,2)
 f.box(-1.575,1.019,.096,12.867,.185,.279,limestone,5)
 lancet(f,0,4.834,.105,3.716,5.128,{lights:4,deep:true,rise:1.886,trim:limestone,stone:rock,cross:0})
 f.box(0,4.615,.254,4.386,.205,.486,limestone,5)
 for(const s of [-1,1])pointed(f,s*.921,8.007,.402,.922,1.343,.061,.19,limestone,14)
 for(let j=-1;j<=1;j++)lancet(f,j*.752,2.147,.1,.601,1.832,{lights:1,rise:.367,thick:.085,trim:limestone,cross:0})
 f.box(0,1.996,.167,2.565,.142,.263,limestone,5)
 const face=f.local(0,11.121,.25)
 face.line([0,0,-.186],[0,0,0],.625,limestone,.625,22,5)
 face.line([0,0,-.08],[0,0,.041],.467,0x343b41,.467,20)
 for(let k=0;k<3;k++)face.line([0,0,.06],[.41*Math.sin(k*Math.PI*2/3),.41*Math.cos(k*Math.PI*2/3),.06],.046,limestone,.061,6)
 for(const s of [-1,1]){
   for(const [x,h,w] of [[2.71,5.964,.663],[4.61,5.698,.619]]){
     f.box(x*s,h/2,.361,w,h,.81,rock,2)
     f.box(x*s,.433,.386,w+.113,.841,.974,rock,2)
     for(const y of [.926,1.547,h])f.box(x*s,y,.391,w+.134,.137,.945,limestone,5)
     f.quad([x*s-w*.62,h,.836],[x*s+w*.62,h,.836],[x*s+w*.62,h+.739,.017],[x*s-w*.62,h+.739,.017],limestone,5)
   }
   lancet(f,2.769*s,6.736,.05,.505,1.704,{lights:1,thick:.112,rise:.437,trim:limestone,cross:0})
   lancet(f,3.729*s,2.644,.042,.488,1.414,{lights:1,thick:.087,rise:.396,trim:limestone,cross:0})
   f.box(s*4.493,8.536,.125,.373,.395,.253,limestone,5)
 }
 lancet(f,-6.597,2.407,.025,1.613,3.267,{lights:2,trim:limestone,rise:.763,thick:.123,cross:0})
 for(const s of [-1,1]){
  const wall=f.local(s>0?east:west,0,-.076,s*Math.PI*.5)
  for(let j=0;j<(s>0?7:6);j++){
    const a=s*(2.432+j*4.285)
    if(s<0&&j<2)continue
    lancet(wall,a,2.154,.047,1.44,3.309,{lights:2,rise:.721,trim:limestone,cross:0})
    wall.box(a-s*1.919,2.44,.163,.571,4.922,.597,rock,2)
    wall.box(a-s*1.919,4.981,.168,.634,.175,.651,limestone,5)
  }
 }
 // Recessed entry on the side of the building.
 const porch=f.local(-9.76,0,-4.807)
 porch.box(0,2.218,-2.025,3.438,4.476,4.349,rock,2)
 gable(porch,0,4.445,.186,3.423,2.073,4.476,rock,steel,limestone,2)
 lancet(porch,0,.083,.199,1.994,3.79,{lights:2,rise:1.161,door:true,trim:limestone,thick:.221,deep:true})
 labels.add(porch,0,4.271,.396,2.446,.263,'St John Henry Newman','stone')
 const belfry=f.local(-8.739,0,-8.81)
 belfry.box(0,4.111,0,1.623,8.298,1.972,rock,2)
 belfry.box(0,8.342,0,1.853,.189,2.15,limestone,5)
 lancet(belfry,0,6.044,1.007,.813,1.766,{lights:1,rise:.431,vent:true,trim:limestone,cross:0})
}
