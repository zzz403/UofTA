// Front Campus, 21 King's College Circle. Stone house with a recessed
// oak entrance under a suspended glass canopy. Three roof dormers face east.
import {frame} from './geometry.js'
import {light,linedDoor} from './college-craft.js'
import {panel} from './curtain.js'
import {prichardStair} from './central-access.js'
const pi=Math.PI
const rail=0x464440,ochre=0xb27439,oak=0xa57740,brass=0xd3a264,glaze=0x486476
const block=0xc1b19b,stone=0xd4c6ae,cap=0xe0d1b7,smoke=0x40433d,joint=0x938775
const copper=0x708e86,rib=0x466d65
const side=[-1,1],trim={trim:rail,ink:joint,stone:stone,cap:.057,t:.083,rows:3,cols:2}
function dormer(f,u,y,v){
 // The window stands proud of the sloped copper. The cheeks return
 // to the slope on both sides of the reveal.
 for(const s of side){
    const x=u+s*.967
    f.tri([x,y,v],[x,y+2.497,v],[x,y+2.497,v-1.731],copper,8)
    f.box(x,y+1.217,v,.171,2.49,.189,stone,5)
 }
 f.box(u,y+1.208,v-.034,1.872,2.481,.172,stone,5)
 light(f,u,y+1.218,v+.079,1.54,2.074,trim)
 f.box(u,y+2.542,v-.767,2.242,.157,2.032,rib,8)
 f.box(u,y+2.648,v-.735,2.352,.097,2.125,copper,8)
 f.box(u,y+.064,v+.011,2.294,.167,.459,cap)
}
function elevation(g,w,n,primary=false){
 for(const [y,h,d] of [[.411,.783,.119],[.86,.133,.242],[4.664,.133,.205],[8.932,.118,.139],[9.139,.286,.321]]){
   g.box(0,y,d*.157,w+.092,h,d,stone,2)
 }
 for(let j=0;j<n;j++){
   const u=w*((j+.5)/n-.5)
   light(g,u,6.799,.039,1.479,2.543,trim)
   if(!primary||Math.abs(u)>4.147)light(g,u,2.677,.047,primary?2.666:1.697,2.874,{...trim,cols:primary?4:2,rows:4})
   if(Math.abs(u)<w*.348&&(n<6||j%2===0))dormer(g,u,9.549,-.219)
 }
 const bound=w*.5
 for(let i=-Math.floor(bound/1.033)+1;i<=Math.floor(bound/1.033)-1;i++){
    const x=i*1.033
    if(Math.abs(x)>w*.397)continue
    g.line([x,9.201,.047],[x,12.316,-2.054],.026,rib,.034,5)
 }
 for(let k=0;k<w-.23;k+=.483)g.box(-bound+.188+k,8.955,.127,.191,.258,.169,cap,2)
}
function canopy(f){
 const h=prichardStair.h
 f.box(0,2.619,.129,6.831,4.016,.294,smoke)
 for(const s of side){
   light(f,s*2.444,h+1.866,.308,1.425,3.422,{...trim,rows:4,cols:2})
   for(const u of [1.483,3.48]){
      f.box(s*u,2.69,.364,.39,3.954,.718,stone,2)
      f.box(s*u,.999,.369,.473,.289,.786,cap)
   }
   f.box(s*1.271,h+1.205,.438,.163,2.533,.163,ochre,10)
   f.box(s*1.317,3.623,1.779,.065,.082,3.279,rail)
   const a=[s*1.323,4.473,.483],c=[s*1.323,3.656,2.941]
   f.line(a,c,.021,rail,.021,6)
   for(const p of [a,c])f.box(...p,.091,.123,.124,rail)
 }
 linedDoor(f,0,h,.335,2.433,2.397,oak,brass)
 f.box(0,h+2.436,.375,2.672,.184,.253,ochre,10)
 light(f,0,h+3.103,.311,2.363,.96,{...trim,cap:0,rows:1,cols:2,stone:0})
 f.box(0,3.684,1.857,3.731,.036,3.054,glaze,14)
 f.box(0,3.689,3.393,3.785,.056,.082,0x6b9f9b)
 f.box(0,4.566,.281,7.558,.209,1.017,cap,2)
 f.box(0,4.802,.25,7.785,.237,1.18,stone,2)
}
export function prichardHouse(b,labels){
 const {x,z,a}=prichardStair
 const f=frame(b,x,z,a)
 elevation(f,18.357,5,true)
 elevation(frame(b,-111.408,-80.941,pi-.00745),28.904,7)
 elevation(frame(b,-113.049,-60.193,-.00745),25.841,6)
 elevation(frame(b,-125.95,-70.679,-pi/2-.00745),20.717,5)
 canopy(f)
 labels.add(f,0,4.57,.819,5.312,.195,'J. ROBERT S. PRICHARD ALUMNI HOUSE','stone')
 labels.add(f,1.484,2.484,.737,.334,.266,'21','stone')
 for(const s of side){
   const u=s*5.622
   f.box(u,.591,2.144,3.524,1.194,4.454,block,2)
   f.box(u,1.213,2.144,3.724,.126,4.582,cap,2)
   f.box(u,1.286,2.157,3.282,.036,4.182,0x443629)
   // The low planters sit either side of the broad four-step terrace.
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      const seed=(j*5+k*17+2*s+23)%21
      const X=u+(k-1)*.951,Y=1.329+seed*.0069,Z=.51+j*1.041
      f.post(X,Y-.102,Z,.478,.318+.017*seed,seed%2?0x5b7039:0x485c36,.603,7,9)
   }

 }
}
