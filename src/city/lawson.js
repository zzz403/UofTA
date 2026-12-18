// Lawson Centre for Sustainability (Mecanoo / RDHA, 2026).
// Built from the new outline, the architects' elevations and the garden
// photographs. West pavilion, dining hall, residences and roof walk.
import {frame} from './geometry.js'
import {panel,curtain,glassEntry} from './curtain.js'
import {lawsonStair,lawsonPiers} from './central-access.js'

const pi=Math.PI,side=[-1,1]
const shell=0xbcaa94,sand=0xc4b198,wash=0xd1bea5,stone=0xa59b8c
const bronze=0x635046,cedar=0x97613a,silver=0x8c8578,floor=0x7a756c,glass=0x475355
const opt={frame:bronze,bar:.064,glass,depth:.108}

function opening(f,x,y,z,w,h,deep=false){
 // A dark perimeter, slender timber lining, different widths and setbacks
 // for each light. Avoid duplicating opaque wall behind each side reveal.
 const l=x-w/2,r=x+w/2,b=y-h*.5,t=y+h*.5
 const d=deep?.333:.196
 panel(f,x,y,z+.016,w+.084,h+.114,0x3b332e)
 panel(f,x,y,z+.034,w-.076,h-.067,cedar,10)
 panel(f,x-.024,y+.014,z+.062,w-.205,h-.211,glass,14)
 for(const s of side){
   const u=s>0?r:l
   f.quad([u,b,z+.011],[u,t,z+.011],[u,t,z+d],[u,b,z+d],s>0?bronze:shell,5)
 }
 f.quad([l,t,z],[r,t,z],[r,t,z+d],[l,t,z+d],bronze)
 f.box(x,b-.031,z+d*.5,w+.126,.082,d+.082,stone,5)
 if(w>1.52)panel(f,x-.11*w,y,z+.095,.082,h-.098,bronze)
 if(deep){
   for(const s of side)f.box(x+s*(w+.228)*.5,y,z+d*.5,.202,h+.22,d,shell,7)
   f.box(x,t+.068,z+d*.5,w+.633,.129,d,sand,7)
   if(w>1.067)panel(f,x+w*.309,y,z+.089,.095,h-.117,cedar,10)
 }
}
function westPattern(f){
 // Transcribe the irregular three-storey west facade as widths between
 // masonry piers. The middle row is shifted towards the theatre.
 const rows=[
   [-7.357, .699,.492,.792,.535,1.814,.674,.987,.663,1.646,.762,2.552,.877,.968],
   [-4.571, 1.911,.623,.651,.538,.751,.443,1.246,.539,1.021,.602,1.866,.548,.685,.558,1.065],
   [-7.351, 1.855,.559,.623,.566,1.183,.524,.674,.574,2.086,.497,1.291,.582,.65,.557,.568]
 ]
 for(let i=0;i<rows.length;i++){
   const [offset,...p]=rows[i]
   // Hold both outside piers even where the right-hand lights are wider.
   const scale=Math.min(1,(7.103-offset)/p.reduce((a,v)=>a+v,0))
   let x=offset
   for(let j=0;j<p.length;j++){
     const width=p[j]*scale
     if(j%2===0)opening(f,x+width*.5,6.596+i*3.873,.114,width,2.489,true)
     x+=width
   }
   f.box(0,5.076+i*3.873,.053,16.569,.083,.245,stone,7)
 }
}
export function lawsonPavilion(b,labels){
 const {x,z,a,h,pad,d,rise,n}=lawsonStair
 const f=frame(b,x,z,a)
 f.box(0,10.999,.015,16.582,13.231,.169,shell,7)
 f.box(0,18.679,.018,16.772,.153,.27,silver,5)
 westPattern(f)
 f.box(0,4.276,1.363,16.786,.898,3.096,sand,7)
 f.box(0,3.831,1.349,16.857,.149,3.131,cedar,10)
 for(let j=0;j<13;j++)f.box((j-6)*1.161,3.731,1.323,.087,.173,2.841,0x866445,10)
 curtain(f,0,h+1.636,.247,9.185,3.117,8,1,opt)
 glassEntry(f,0,h,.411,4.221,4,{frame:bronze,mat:cedar,h:2.592})
 f.box(0,3.523,.311,4.623,.161,.449,cedar,10)
 for(const s of side){
   f.box(s*5.94,1.861,.173,4.625,3.742,.682,sand,7)
   f.box(s*6.27,2.135,2.604,.433,3.378,.459,pierColor,5)
   f.box(s*5.43,h*.5,1.544,5.685,h,3.258,stone,5)
   f.box(s*5.631,h+.44,4.01,5.291,.88,.557,shell,5)
   f.box(s*5.631,h+.921,4.01,5.31,.103,.577,wash,5)
   f.box(s*3.052,h*.5,pad+.703,.454,h,1.67,stone,5)
   const u=s*2.68
   for(const k of [0,n-1])f.post(u,h-k*rise,pad+(k+.301)*d,.026,.923,bronze)
   f.line([u,h+.91,pad+d*.301],[u,h+.91-(n-1)*rise,pad+(n-.699)*d],.034,bronze)
 }
 labels.add(f,-5.755,h+.532,4.308,4.671,.398,'LAWSON CENTRE FOR SUSTAINABILITY','stone')
 // The covered link reaches the theatre. Its outer edge is open.
 const g=frame(b,-36.298,-482.473,-pi*.5)
 g.box(0,4.124,1.18,18.785,1.13,2.881,shell,7)
 g.box(8.243,4.126,-2.905,2.293,1.117,5.972,sand,7)
 g.box(0,3.57,1.21,18.611,.121,2.937,cedar,10)
 for(const [x,z] of lawsonPiers)b.box(x,1.816,z,.611,3.618,.567,cream,0,5)
 const face=frame(b,-10.012,-491.619,-.002)
 for(let j=0;j<17;j++){
    for(const y of [6.329,10.213,14.102])opening(face,(j-8)*3.036,y,.153,1.634,2.167)
 }
 curtain(face,1,2.036,.18,46.734,3.34,31,1,opt)
}
const cream=0xd9c7ac,pierColor=0xcdbba5
function residence(f,w,units,ground=true){
 f.box(0,18.717,.03,w+.273,.223,.42,stone,5)
 f.box(0,16.281,.057,w,.124,.216,sand,7)
 const span=w/units
 for(let i=0;i<units;i++){
   const x=(i+.5-units*.5)*span
   for(let j=0;j<4;j++){
     if(!ground&&j===0)continue
     const alt=(i+j)%4===0
     const wid=alt?1.834:1.347
     opening(f,x+(alt?-.103:.127),2.326+j*3.721,.138,wid,2.136)
     if(alt)panel(f,x+.613,2.326+j*3.721,.248,.245,2.049,silver)
   }
 }
}
export function lawsonResidences(b,labels){
 const east=frame(b,95.186,-485.348,-.01493)
 const west=frame(b,55.378,-483.337,-.01786)
 residence(east,40.318,13,false)
 residence(west,39.13,13,false)
 for(const [f,w] of [[east,40.311],[west,39.112]]){
   curtain(f,0,2.048,.135,w,3.954,Math.round(w/1.527),1,opt)
   f.box(0,.245,.161,w,.43,.449,stone,5)
   f.box(0,4.116,.198,w,.353,.579,wash,7)
 }
 const g=frame(b,77.512,-485.666,-.014)
 glassEntry(g,0,.12,.371,3.612,3,{frame:cedar,h:2.563})
 g.box(0,3.522,.748,5.007,.34,1.745,cream,5)
 labels.add(g,0,3.499,1.647,3.708,.243,'LAWSON CENTRE','stone')
 // The edge facing Varsity Stadium and the green roof.
 const north=frame(b,-4.494,-507.812,pi-.0126)
 residence(north,63.36,21,false)
 curtain(north,0,2.115,.159,63.24,3.377,42,1,opt)
 const q=frame(b,68.872,-500.267,pi-.01035)
 residence(q,68.61,22)
 const end=frame(b,115.432,-494.098,pi*.5)
 residence(end,17.823,5)
 for(const [x,z,w,d] of [[-5.46,-499.293,56.15,11.332],[72.382,-492.242,71.473,9.15]]){
   b.box(x,18.783,z,w,.176,d,0x7a8145,0,9)
   for(const s of side)b.box(x,18.941,z+s*d*.5,w,.29,.237,floor,0,5)
   for(let u=-w*.41;u<w*.43;u+=12.107){
     b.box(x+u,19.087,z,4.128,.616,1.831,silver,0,15)
     b.box(x+u,19.494,z,4.187,.23,1.901,0x5a717a,0,14)
   }
 }
}
export function lawsonHall(b){
 // Central dining hall and learning commons inside the quadrangle.
 const f=frame(b,25.883,-456.893,-.015)
 const east=frame(b,35.721,-470.289,pi/2-.007)
 const west=frame(b,16.302,-474.24,-pi/2-.012)
 for(const [g,w] of [[f,19.426],[east,26.893],[west,34.226]]){
   const n=Math.round(w/3.327)
   curtain(g,0,2.199,.117,w,3.875,n*2,1,opt)
   for(let i=0;i<=n;i++){
     g.box((i/n-.5)*w,2.047,.458,.516,4.256,.983,sand,7)
     g.box((i/n-.5)*w,.223,.477,.568,.429,1.036,stone,5)
   }
   g.box(0,4.453,.514,w+.514,.694,1.302,tone,7)
   for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*w/n
     opening(g,x,6.575,.163,2.079,1.784,true)
     opening(g,x,10.719,.163,i%3===1?1.18:1.931,2.267,true)
   }
   g.box(0,16.077,.048,w,5.267,.226,stone,15)
   curtain(g,0,15.811,.213,w*.79,2.78,n*3,1,opt)
   g.box(0,18.707,.079,w+.229,.288,.473,cream,5)
 }
 b.box(26.257,19.627,-474.421,14.12,2.021,19.469,stone,15)
 b.box(26.247,20.631,-474.441,14.337,.183,19.758,floor,0,5)
}
const tone=0xc5b395
