import {frame,TAU} from './geometry.js'
import {panel} from './curtain.js'
import {arch} from './masonry.js'
import {gable,flue,linedDoor,light,throat} from './college-craft.js'
import {wycliffe} from './central-access.js'

const pi=Math.PI,slate=0x344841,trim=0xdad1b9,brick=0x994b38,cap=0x753a2c,red=0xad6250,rough=0x716864
const black=0x302b27,side=[-1,1],steel=0x383e3e
const opt={glass:0x37454e,t:.068,trim,stone:red,cols:1,rows:2,cap:0}
function curved(f,x,y,z,w,h,half=false){
 const r=w*.5,Y=y+h-r
 light(f,x,(Y+y)*.5,z,w,Y-y,{...opt,cols:half?2:1})
 throat(f,x,Y,z+.061,r,r,0x3c4650,1)
 arch(f,x,Y,z+.077,r-.041,r-.041,.047,.056,trim,11)
 arch(f,x,Y,z+.121,r+.037,r+.037,.185,.127,cap,13,3)
 if(half)f.box(x,Y+r*.39,z+.073,.044,r*.814,.029,trim)
 for(let j of side)f.box(x+j*(r+.134),.5*(Y+y),z+.046,.178,Y-y,.133,brick,3)
 f.box(x,y-.137,z+.073,w+.421,.218,.219,red,5)
}
function wing(f,w,count,arched=0,basement=false){
 const span=w/count
 f.box(0,1.011,.018,w,2.098,.112,rough,2)
 for(const [y,h,d] of [[2.058,.156,.237],[5.691,.143,.193],[9.312,.114,.142],[12.623,.211,.302],[12.812,.169,.448]]){
   f.box(0,y,.037,w,h,d,y>12?slate:cap,3)
 }
 for(let i=0;i<count;i++){
   const x=(i+.5)*span-w*.5
   if(!basement||i!==1)light(f,x,1.077,.095,1.105,1.198,{...opt,cols:2,rows:3,stone:0x9e978b})
   if(arched>=1)curved(f,x,2.756,.044,1.376,2.561)
   else light(f,x,4.017,.019,1.187,2.282,opt)
   light(f,x,7.388,.032,1.246,2.207,opt)
   if(arched>=2)curved(f,x,9.946,.048,1.208,2.109)
   else light(f,x,10.841,.042,1.124,2.065,opt)
 }
 for(let j=0;j<count*5;j++)f.box((j+.5)*span/5-w*.5,12.44,.125,.193,.226,.227,red,3)
}
function spire(f,x,y,z){
 const q=f.local(x,0,z)
 q.box(0,y+.511,0,2.454,2.641,2.431,brick,3)
 for(let i=0;i<4;i++){
   const face=q.local(0,0,0,i*TAU/4)
   panel(face,0,y+.451,1.233,1.24,.95,black)
   throat(face,0,y+.914,1.236,.617,.617,black)
   arch(face,0,y+.909,1.356,.614,.627,.14,.142,red,12,3)
   face.box(0,y+1.778,1.264,2.84,.154,.367,slate)
   face.tri([-1.484,y+1.821,1.484],[1.484,y+1.821,1.484],[0,y+3.463,0],slate,4)
 }
 q.post(0,y+3.262,0,.083,1.005,0x74614b,.031)
}
function portal(f,labels) {
 const {h,pad,n,d,rise}=wycliffe
 const z=1.929,y=h+2.82
 for(const s of side){
   f.box(s*1.813,h*.5,1.271,.951,h,2.612,rough,2)
   f.box(s*1.849,h+.063,1.131,.93,.177,2.336,0x8e8674,2)
   f.box(s*1.822,(y+h)*.5,.981,.973,y-h,1.989,brick,3)
   for(let k=0;k<4;k++){
     f.post(s*(1.384+k*.171),h+.148,z,.09,2.589,red,.098,8,3)
     f.box(s*1.693,y-.214+k*.092,z,.978,.095,.281,k%2===0?red:cap,5)
   }
   f.box(s*2.203,7.639,1.078,.303,11.543,.501,red,3)
   f.post(s*2.199,13.421,1.163,.176,.421,red,.102)
   f.post(s*2.199,13.809,1.163,.155,.391,slate,.014)
   f.box(s*1.722,5.479,z+.148,.104,.391,.253,black)
   f.box(s*1.628,h+.011,pad-.131,.337,.256,.337,rough,2)
   for(const i of [0,4,9]){
     f.post(s*1.584,h-i*rise,pad+d*(i+.51),.031,.951,steel,.031,6)
   }
   for(const hh of [.58,.941])f.line([s*1.584,h+hh,pad+d*.51],[s*1.584,h+hh-9*rise,pad+d*9.51],.038,steel)
 }
 f.box(0,9.708,.569,4.371,7.961,1.264,brick,3)
 // Recess the front door behind the arched sandstone vault.
 f.box(0,5.652,.111,4.514,2.287,.194,brick,3)
 throat(f,0,y,.224,1.349,1.338,0x271e1b,10)
 const P=(i,z)=>[1.338*Math.cos(i*TAU/36),y+1.338*Math.sin(i*TAU/36),z]
 for(let i=0;i<18;i++)f.quad(P(i,.026),P(i,z+.013),P(i+1,z+.013),P(i+1,.026),0x5b332d,3)
 // Brick above the arch is separate from the deep opening.
 for(let i=0;i<18;i++)f.quad(P(i,z+.008),P(i+1,z+.008),[P(i+1,0)[0],6.802,z+.01],[P(i,0)[0],6.802,z+.01],brick,3)
 for(const s of side)f.box(s*1.815,5.669,1.242,.962,2.249,1.364,brick,3)
 for(let i=0;i<3;i++)arch(f,0,y,z+i*.148,1.337+i*.162,1.322+i*.162,.154,1.119, i===1?cap:red,21,5)
 panel(f,0,h+1.523,.057,2.744,3.079,0x271d18)
 linedDoor(f,0,h,.103,1.622,2.343,0x3e2517,0xb0875c)
 panel(f,0,h+2.618,.129,1.679,.359,0x291e18)
 f.post(0,h+3.282,1.271,.022,.927,black,.022,5)
 f.post(0,h+2.968,1.271,.151,.346,0xe5b363,.121,7,6)
 f.box(0,6.911,1.692,4.868,.282,1.085,red,5)
 f.box(0,6.489,2.038,3.295,.579,.373,brick,3)
 for(let j=0;j<=14;j++){
   f.post((j-7)*.289,7.059,1.858,.078,.667,red,.059,6,5)
   f.post((j-7)*.289,7.131,1.858,.099,.246,red,.068,6,5)
 }
 f.box(0,7.748,1.857,4.722,.182,.383,red,5)
 for(const yy of [8.271,11.038])light(f,0,yy,1.214,1.963,1.989,{...opt,cols:2})
 arch(f,0,11.761,1.415,1.159,1.116,.131,.213,cap,19,3)
 f.box(0,13.689,1.037,4.638,.132,.646,slate)
 labels.add(f,0,6.564,2.235,2.937,.346,'WYCLIFFE COLLEGE','stone')
}
export function wycliffeHall(b,labels) {
 const front=frame(b,wycliffe.x,wycliffe.z,wycliffe.a)
 const hall=front.local(-13.627,0,.005)
 wing(hall,10.276,3,2)
 for(const s of side)hall.box(s*5.116,6.479,.044,.319,13.221,.302,brick,3)
 gable(hall,0,12.971,.135,10.362,4.758,5.724,brick,slate,red)
 hall.box(0,14.86,.228,.102,2.769,.192,trim,5)
 wing(front.local(-5.316,0,.008),5.927,2,1)
 wing(front.local(-25.593,0,.008),13.425,5,1)
 wing(front.local(4.066,0,.014),3.588,1,2)
 const central=frame(b,75.834,-298.795,pi-.003)
 wing(central,10.52,4)
 gable(central,0,12.906,.089,10.643,4.941,5.763,brick,slate,red)
 curved(central,0,13.381,.153,1.352,2.093,true)
 for(let x of [-5.005,-2.632,0,2.632,5.005])central.box(x,11.199,.068,.339,4.102,.321,red,3)
 for(const [x,z] of [[62.708,-300.983],[124.719,-300.987]]){
   const end=frame(b,x,z,pi-.002)
   wing(end,10.473,4)
   gable(end,0,12.856,.121,10.493,4.124,1.207,brick,slate,cap)
   for(let s of side)curved(end,s*.921,13.372,.136,1.367,1.947)
   end.box(0,13.048,.236,4.038,.151,.442,red,3)
   for(let u of [-4.784,4.784])flue(end,u,11.476,-3.057,.807,3.876,1.485,brick,red)
 }
 spire(front,6.248,15.555,-7.862)
 portal(front,labels)
 for(const x of [103.732,112.918,93.716]){
   const dorm=frame(b,x,-296.651,pi)
   dorm.box(0,13.687,-.681,2.168,2.436,1.506,brick,3)
   gable(dorm,0,14.859,.077,2.289,1.194,2.123,brick,slate,cap)
   light(dorm,0,14.082,.114,1.367,1.306,{...opt,cols:2})
 }
 const right=frame(b,57.425,-289.805,-pi*.5+.004)
 wing(right,22.264,7,1)
 const left=frame(b,130.242,-290.583,pi*.5-.002)
 wing(left,20.779,6,1)
 const west=frame(b,59.125,-262.419,-pi/2)
 // Chapel facing the playing field.
 west.box(.836,5.261,1.598,16.907,10.604,2.391,brick,3)
 west.box(.836,10.662,1.749,17.026,.266,2.553,slate)
 for(const x of [-6.58,-3.779,-.986,1.838,4.609,7.349]){
    const face=west.local(x,0,2.82)
    curved(face,0,4.72,.016,1.106,3.805)
    face.box(1.3,4.419,.11,.328,8.953,.391,brick,3)
    face.box(1.3,8.992,.105,.442,.179,.426,red,5)
 }
}

