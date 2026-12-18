// St. Hilda’s, 44 Devonshire Place. The slate mansard is generated from
// the original L-shaped roof ring by tools/campus/models.py.
import {frame} from './geometry.js'
import {panel} from './curtain.js'
import {arch} from './masonry.js'
import {light,linedDoor,throat,band} from './college-craft.js'
import {hildaSteps} from './central-access.js'

const pi=Math.PI,side=[-1,1]
const brick=0x864934,stone=0xd2c4a8,pale=0xe3d9be,sill=0xb5ab99,trim=0xebdfc4
const cap=0x768080,green=0x50645e,iron=0x242621,flint=0x7d7465
const sash={trim,stone:sill,cap:0,t:.073,cols:3,rows:4,glass:0x38474e,nose:.153}

function sourceWindow(f,u,h){
 const top=h+1.112
 light(f,u,h,.048,1.062,2.016,sash)
 f.quad([u-.62,top-.148,.139],[u+.62,top-.148,.139],[u+.771,top+.249,.139],[u-.771,top+.249,.139],0x713f34,7)
 f.quad([u-.123,top-.137,.16],[u+.123,top-.137,.16],[u+.159,top+.417,.16],[u-.16,top+.417,.16],stone,5)
}
function dormer(f,x){
 const g=f.local(x,0,0)
 g.box(0,11.419,-.726,1.552,2.045,1.358,sill,5)
 g.box(0,11.391,-.134,1.401,2.013,.249,trim)
 g.box(0,12.482,-.55,1.668,.169,1.61,cap,8)
 g.box(0,12.375,.008,1.561,.162,.344,pale,5)
 light(g,0,11.368,.032,1.134,1.793,{...sash,stone:0})
}
function run(f,width,n,ornate=false){
 f.box(0,.673,.045,width,1.384,.136,flint,2)
 f.box(0,1.337,.064,width,.182,.274,sill,5)
 f.box(0,9.851,.076,width,.267,.289,stone,5)
 f.box(0,10.091,.078,width+.082,.187,.526,trim,5)
 for(let i=0;i<n;i++){
   const u=((i+.5)/n-.5)*width
   light(f,u,.798,.122,1.126,.549,{...sash,cols:3,rows:1,stone:0,glass:0x302f2c})
   if(ornate){
     for(const h of [3.752,7.949])sourceWindow(f,u,h)
     for(let j=0;j<7;j++)f.box(u+(j-3)*width/(n*7),9.704,.17,.152,.154,.171,pale,5)
   }else{
     for(const h of [3.765,7.948])light(f,u,h,.074,1.06,2.047,sash)
   }
   dormer(f,u)
 }
 for(const s of side)f.post(s*(width*.5-.071),.092,.123,.072,9.681,green,.072,6)
}
function elevation(b,a,bx,c,d,n,ornate=false){
 const w=Math.hypot(c-a,d-bx)
 const f=frame(b,(a+c)*.5,(bx+d)*.5,Math.atan2(bx-d,c-a))
 run(f,w,n,ornate)
}
function fan(f){
 // Round-headed centre sash and the two shorter side lights above the door.
 for(const s of side){
   light(f,s*1.298,7.41,.149,.813,1.819,{...sash,cols:2})
   f.box(s*1.288,8.472,.19,1.19,.182,.268,trim,5)
 }
 light(f,0,7.65,.162,1.024,2.276,sash)
 throat(f,0,8.797,.218,.52,.526,0x445256,1)
 arch(f,0,8.791,.317,.517,.534,.125,.219,trim,15,5)
 for(const i of [-1,0,1]){
   const t=i*pi*.246
   f.line([0,8.773,.244],[.514*Math.sin(t),8.775+.521*Math.cos(t),.244],.022,trim,.022,4)
 }
 for(const s of side)f.box(s*.623,7.696,.224,.148,2.253,.177,pale,5)
}
function scroll(f){
 // The Dutch gable is flanked by two swept stone copings.
 f.box(0,10.191,-.762,5.361,1.037,1.694,brick,7)
 f.box(0,11.818,-.782,3.049,2.55,1.74,brick,7)
 const points=[[0,13.733],[.449,13.695],[.838,13.534],[1.156,13.275],[1.498,12.919],[1.587,12.466],[1.796,11.872],[2.197,11.343],[2.715,11.052]]
 for(const s of side){
   for(let j=1;j<points.length;j++){
     const [a,y]=points[j-1],[u,h]=points[j]
     f.quad([a*s,10.489,.101],[s*u,10.489,.101],[u*s,h,.101],[s*a,y,.101],brick,7)
     f.quad([s*a,y,.101],[s*u,h,.101],[s*u,h,-1.614],[s*a,y,-1.614],cap,4)
     band(f,s*a,y,s*u,h,.28,j>4?.195:.291,.49,stone)
   }
   f.box(2.554*s,10.808,.089,.381,.559,.449,brick,7)
   f.box(2.554*s,11.104,.121,.474,.157,.546,stone,5)
 }
 light(f,0,11.825,.158,1.113,1.778,{...sash,stone:trim,cap:.219})
 f.box(0,10.011,.123,5.479,.229,.538,trim,5)
}
function porch(f,labels){
 const {h,pad,rise,n,d}=hildaSteps
 const top=h+3.577
 panel(f,0,h+1.604,.073,2.669,3.266,0x2e2119)
 linedDoor(f,0,h,.118,1.814,2.632,0x674536,0xd0ad76)
 for(const s of side){
   light(f,s*1.158,h+1.429,.184,.296,2.332,{...sash,cols:1,stone:0,trim:0x9a6840})
   f.box(s*2.053,2.287,1.091,.993,4.583,2.204,brick,7)
   for(let i=0;i<15;i++)f.box(2.53*s,.35+i*.668,.113,.33+(i%2)*.164,.391,.219,brick,7)
   f.box(s*2.064,.467,1.31,1.167,.895,2.417,sill,5)
   const col=1.561*s
   f.post(col,h+.217,2.288,.187,3.179,stone,.163,12,5)
   for(const [y,r,t] of [[.025,.304,.112],[.131,.247,.135],[.254,.216,.074],[3.267,.211,.129],[3.382,.264,.087]]){
     f.post(col,y+h,2.288,r,t,pale,r,12,5)
   }
   f.box(col,top-.063,2.293,.577,.155,.591,stone,5)
   f.box(s*2.219,2.988,2.221,.257,.739,.19,iron)
   f.box(s*2.219,2.978,2.326,.153,.438,.079,0xe2bc71,6)
   f.box(s*1.817,.283,pad+.539,.218,.598,1.257,stone,5)
   for(let k=0;k<2;k++){
     const a=pad+d*.22,t=(n-.451)*d
     if(k===0){
       f.post(s*1.498,h,a,.024,.868,iron,.024,6)
       f.post(s*1.498,h-(n-1)*rise,a+t,.024,.868,iron,.024,6)
     }
     const level=h+.862-.332*k
     f.line([s*1.498,level,a],[s*1.498,level-(n-1)*rise,a+t],.029,iron)
   }
 }
 for(const [y,w,d,h,c,tag] of [[4.337,5.184,2.601,.379,pale,5],[4.616,5.383,2.74,.169,stone,5],[5.159,5.05,2.304,1.022,brick,7],[5.719,5.287,2.471,.167,pale,5]]){
   f.box(0,y,d*.5,w,h,d,c,tag)
 }
 arch(f,0,4.657,2.924,1.47,.625,.205,.82,pale,21)
 throat(f,0,4.655,2.344,1.465,.63,stone,5)
 f.post(0,3.943,1.582,.104,.263,iron)
 f.post(0,3.673,1.582,.142,.281,0xf2c067,.106,6,6)
 labels.add(f,0,4.337,2.63,2.436,.266,'ST. HILDA’S COLLEGE','stone')
}
export function hildaMain(b,labels){
 const f=frame(b,hildaSteps.x,hildaSteps.z,hildaSteps.a)
 fan(f)
 scroll(f)
 porch(f,labels)
 elevation(b,-73.25,-469.35,-73.15,-481.15,4,true)
 elevation(b,-73,-486.55,-72.9,-498.25,4,true)
 elevation(b,-69.7,-456.1,-69.65,-469.3,4,true)
 elevation(b,-71,-498.2,-70.9,-512,4,true)
}
export function hildaWings(b){
 // Garden and field elevations have quieter regular sash runs.
 for(const p of [
    [-71.65,-427.75,-71.45,-452.55,8],[-86.5,-427.8,-71.65,-427.75,4],
    [-86.3,-453.1,-86.5,-427.8,8],[-100.4,-456.4,-84.6,-456.3,5],
    [-105.6,-469.45,-105.7,-454.2,5],[-86.5,-469.35,-105.6,-469.45,6],
    [-101.35,-541.95,-101.65,-499.3,13],[-88.3,-541.9,-101.35,-541.95,4],
    [-88.3,-512.1,-88.15,-534.75,7],[-70.9,-512,-88.3,-512.1,6],
    [-76.6,-456.15,-69.7,-456.1,2],[-103.6,-490.55,-103.65,-477.85,4],
 ])elevation(b,...p)
}
