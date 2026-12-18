// Larkin and the Ignatieff Theatre, independent survey heights and entrances.
// A long limestone brise-soleil wraps the corner above a glazed arcade.
import {frame} from './geometry.js'
import {panel,curtain,glassEntry} from './curtain.js'
import {larkinPiers,gitPost} from './central-access.js'

const pi=Math.PI,side=[-1,1]
const sill=0xb6a78c,cream=0xd6c6ad,pier=0xc0b29a,stone=0xb0a087
const bronze=0x483f34,steel=0x626560,glass=0x3f505f
const opt={glass,frame:bronze,bar:.076,depth:.141}
function fins(f,w,n){
 // Keep the upper strip behind the fins. Each dark horizontal shadow
 // sits under a storey sill, on the glass side of the reveal.
 curtain(f,0,8.137,.115,w,8.273,n,2,{...opt,bar:.091,slab:.508})
 for(const h of [4.016,8.104,12.312]){
    f.box(0,h,.207,w,.182,.381,bronze)
    f.box(0,h+.042,.426,w,.097,.109,sill,5)
 }
 for(let j=0;j<=n;j++){
   const u=(j/n-.5)*w
   f.box(u,8.143,.523,j%5===0?.279:.197,8.577,.863,cream,5)
   f.box(u,8.126,.991,j%5===0?.239:.163,8.392,.081,pier,5)
 }
 f.box(0,3.998,.594,w+.234,.44,1.467,stone,5)
 f.box(0,12.514,.473,w+.391,.439,1.153,cream,5)
 f.box(0,12.798,.413,w+.342,.122,1.311,steel)
}
function doors(f,u,v,name,labels,count=3){
 const w=count*1.131
 f.box(u,1.938,v+.071,w+1.077,3.753,.191,bronze)
 glassEntry(f,u,.106,v+.199,w,count,{frame:0x4d443a,h:2.477,mat:0x9f8f74})
 curtain(f,u,3.126,v+.179,w,.879,count,1,opt)
 f.box(u,3.74,v+.187,w+1.126,.303,.473,cream,5)
 if(name)labels.add(f,u,3.732,v+.473,w+.498,.271,name,'stone')
}
export function larkinHall(b,labels){
 const f=frame(b,-33.663,-456.22,-pi/2-.0075)
 fins(f,25.735,18)
 curtain(f,0,1.986,.07,25.689,3.62,18,1,opt)
 doors(f,9.476,.191,'GERALD LARKIN BUILDING',labels)
 doors(f,-9.436,.142,'',labels,2)
 for(const x of [-11,-5.302,-.4,4.37,10.542]){
   f.box(x,1.893,.154,.261,3.816,.343,pier,5)
 }
 // Covered walk replacing the former blank west wall.
 f.box(0,3.897,1.612,25.891,.407,3.822,pier,5)
 f.box(0,4.102,3.479,26.154,.127,.226,cream,5)
 for(let i=0;i<5;i++){
    const u=(i-2)*5.099
    f.box(u,3.67,1.615,.47,.084,.47,bronze)
    f.box(u,3.619,1.608,.31,.053,.31,0xe5c98d,6)
 }
 for(const [X,Z] of larkinPiers){
   const g=frame(b,X,Z)
   g.box(0,1.941,0,.449,3.931,.611,cream,5)
   g.box(0,.143,0,.504,.291,.679,sill,5)
 }
 const south=frame(b,-11.139,-443.183,-.00553)
 fins(south,45.151,32)
 curtain(south,0,2.053,.07,45.233,3.378,32,1,opt)
 south.box(0,.357,.191,45.317,.659,.499,sill,5)
 for(let i=-4;i<=4;i++)south.box(5.317*i,2.038,.183,.277,3.785,.474,pier,5)
 const east=frame(b,11.56,-455.866,pi/2-.0066)
 east.box(0,6.278,.035,25.51,12.694,.139,stone,7)
 for(const h of [2.551,6.743,10.71]){
   curtain(east,0,h,.131,23.775,1.875,18,1,opt)
   east.box(0,h-.994,.258,23.833,.193,.338,cream,5)
 }
 const north=frame(b,-10.943,-468.98,pi-.0071)
 for(const h of [7.619,10.854])curtain(north,0,h,.247,44.661,1.694,31,1,opt)
 for(let i=0;i<4;i++){
   for(let j=0;j<(i>1?11:14);j++){
     const u=-19.838+j*2.939
     const z=-445.054-5.57*i
     b.box(u,12.997,z,2.891,.214,2.286,0x48555e,0,14)
     b.box(u,12.895,z,2.942,.201,2.314,steel)
   }
 }
}
export function ignatieffTheatre(b,labels){
 const f=frame(b,-29.913,-477.448,-pi/2-.0089)
 f.box(0,4.965,.029,11.535,2.109,.226,pier,7)
 f.box(0,3.872,.121,11.62,.242,.391,stone,5)
 f.box(0,6.012,.051,11.639,.171,.35,cream,5)
 curtain(f,0,1.945,.071,11.601,3.644,8,1,opt)
 doors(f,1.552,.128,'GEORGE IGNATIEFF THEATRE',labels,2)
 for(const s of side)f.box(s*5.509,1.925,.195,.421,3.89,.539,pier,5)
 f.box(-3.887,.18,.128,3.226,.323,.321,stone,5)
 // Bent auditorium with the bevel at the northwest corner.
 const g=frame(b,-27.075,-486.094,-pi*.755)
 for(const y of [.398,3.784,5.959])g.box(0,y,.09,8.061,.191,.303,stone,5)
 g.box(0,2.937,.045,7.998,5.919,.146,pier,7)
 for(const u of [-3.696,-1.24,1.24,3.696])g.box(u,3.078,.141,.083,5.754,.112,stone,5)
 const sign=frame(b,...gitPost,-pi/2-.014)
 for(const s of side)sign.post(s*1.441,.022,0,.053,1.122,bronze)
 sign.box(0,.711,0,2.948,.579,.134,bronze)
 labels.add(sign,0,.721,.089,2.735,.391,'GEORGE IGNATIEFF THEATRE','stone')
}
