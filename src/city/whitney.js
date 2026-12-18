import {frame} from './geometry.js'
import {panel} from './curtain.js'
import {light,band,roundDoor,flue,throat} from './college-craft.js'
import {arch} from './masonry.js'

const pi=Math.PI,st=[-1,1]
const brick=0x896451,sand=0xd4c6a8,limestone=0xc5b99f,sash=0xede6d6
const tiles=0x49515b,roofLine=0x465a5c
const style={trim:sash,t:.058,cols:3,rows:5,glass:0x36474d,stone:limestone,nose:.211,cap:0}
const attic={...style,cols:2,rows:3,glass:0x34434b,stone:null}
function sashPair(f,x,d=0,basement=true){
 if(basement)light(f,x,.754,d+.055,.933,.944,attic)
 light(f,x,3.121,d,1.151,2.119,style)
 light(f,x,6.411,d,1.136,1.859,style)
 for(let h of [4.286,7.446]){
   f.quad([x-.611,h-.121,d+.051],[x+.611,h-.121,d+.051],[x+.715,h+.137,d+.051],[x-.715,h+.137,d+.051],0x855a47,3)
   f.quad([x-.08,h-.185,d+.061],[x+.08,h-.185,d+.061],[x+.126,h+.163,d+.061],[x-.126,h+.163,d+.061],sand,5)
 }
}
// Dormers have solid cheeks returning into the incline of the slate roof.
// The shallow pyramidal cap sits on a lead frame rather than on the glass.
function dormer(f,u,z,feature=false){
 const w=feature?2.102:1.381
 const base=8.727,top=feature?10.924:10.556
 const v=z-.129
 const glass=feature?1.414:1.006
 f.box(u,(base+top)/2,v-.494,w,top-base,.987,roofLine,5)
 light(f,u,(base+top)/2,v+.014,glass,top-base-.191,{...attic,cols:3,rows:4})
 if(!feature){
   const W=w*.5+.118,Y=top+.51
   for(const s of st)f.tri([u+s*W,top,v+.112],[u+s*W,top,v-1.219],[u,Y,v-.759],tiles,4)
   f.tri([u-W,top,v+.119],[u+W,top,v+.119],[u,Y,v-.759],tiles,4)
   f.box(u,top,v-.449,w+.152,.089,1.122,limestone,5)
 }else{
   f.box(u,top,v-.398,w+.243,.142,1.28,sand,5)
   throat(f,u,top,v+.079,w/2,.648,brick,3)
   arch(f,u,top,v+.217,w/2,.648,.138,1.17,sand,11)
   balcony(f,u,base-.105,v,w*.889)
 }
}
function balcony(f,x,y,z,w){
 f.box(x,y,z+.191,w,.141,.566,sand,5)
 f.box(x,y+.861,z+.411,w,.133,.143,limestone,5)
 for(let i=0;i<=8;i++)f.box(x+w*(i/8-.5),y+.41,z+.387,i%8?.081:.158,.856,.135,sand,5)
 for(const s of st)f.box(x+s*w*.36,y-.219,z+.152,.174,.372,.278,limestone,5)
}
function cornice(f,L,a=0,b=L,offset=0){
 const w=b-a,x=(a+b)*.5
 f.box(x,1.425,offset+.032,w,.154,.166,sand,5)
 panel(f,x,.686,offset+.014,w,1.371,0x967d67,2)
 f.box(x,4.674,offset+.031,w,.135,.167,sand,5)
 f.box(x,7.988,offset+.137,w,.227,.493,sand,5)
 f.box(x,8.148,offset+.219,w,.127,.493,roofLine)
 const n=Math.max(2,Math.floor(w/.565))
 for(let i=0;i<n;i++)f.box(a+(i+.5)*w/n,7.812,offset+.168,.153,.195,.301,limestone,5)
}
function range(f,L,n,feature=-1,entry=-1){
 cornice(f,L)
 for(let k=0;k<n;k++){
   const u=L*(k+.5)/n
   if(k===entry){
     f.box(u,4.035,.086,2.994,8.064,.239,brick,7)
     roundDoor(f,u,.085,.211,.931,.206,limestone,0x443327)
     light(f,u,6.334,.229,1.229,2.153,style)
     balcony(f,u,5.324,.24,1.816)
   }else if(k===feature){
     f.box(u,4.089,.093,3.143,8.228,.299,brick,7)
     sashPair(f,u,.252)
     balcony(f,u,5.341,.249,1.958)
     for(let s of st){
       band(f,u+s*1.7,7.955,u+s*1.012,8.656,.464,.19,.582,sand)
       f.box(u+s*1.583,8.021,.259,.273,.301,.382,sand,5)
     }
   }else sashPair(f,u)
   dormer(f,u,k===feature?.392:0,k===feature)
 }
}
// Dutch end walls are visible from Hoskin and across Back Campus.
function dutch(f,w,depth,full=true){
 const t=w*.5
 const q=f.local(-t,0,0)
 cornice(q,w,0,w,0)
 for(const j of [-2,-1,0,1,2])sashPair(f,2.394*j,.047)
 const sill=8.175,y=13.613,d=w*.5-2
 const outline=[[-t,sill],[-t,8.558],[-t+.444,8.594],[-d-.16,11.74],[-d-.16,13.865],[-d+.469,13.865],[-d+.469,13.491],[-1.364,13.491],[-1.197,13.917],[1.197,13.917],[1.364,13.491],[d-.469,13.491],[d-.469,13.865],[d+.16,13.865],[d+.16,11.74],[t-.444,8.594],[t,8.558],[t,sill]]
 for(let i=0;i<outline.length-1;i++){
   const [x,h]=outline[i],[u,H]=outline[i+1]
   if(Math.abs(x-u)>.003)f.quad([x,sill,.109],[u,sill,.109],[u,H,.109],[x,h,.109],brick,7)
   band(f,x,h,u,H,.194,.134,.451,limestone)
   f.quad([x,h,.092],[x,h,-.358],[u,H,-.358],[u,H,.092],sand,5)
 }
 for(const x of [-3.484,0,3.484])light(f,x,9.821,.135,1.081,1.699,style)
 if(full){
  light(f,0,12.147,.137,1.124,1.132,attic)
  for(const s of st)flue(f,s*(d-.101),11.48,-.367,.762,3.388,.852,brick,brick)
 }
 f.box(0,y-.003,-depth*.49,2*d,.087,depth,0x88817b,5)
}
function westLink(b,labels){
 const p=frame(b,-158.982,-276.616,-pi*.5)
 const r=1.39
 for(const s of st){
   p.box(s*(r+.119),2.33,.164,.217,4.662,.391,limestone,5)
   p.box(s*1.557,5.872,.262,.309,2.844,.128,brick,7)
 }
 p.box(0,4.228,.119,3.265,.627,.317,brick,7)
 p.box(0,4.628,.182,3.48,.142,.469,limestone,5)
 light(p,0,5.931,.062,1.47,2.248,style)
 balcony(p,0,4.869,.143,1.814)
 labels.add(p,0,4.169,.334,2.185,.283,'WHITNEY HALL','stone')
 for(let j=1;j<=2;j++)sashPair(p,.183+j*2.324,.059)
 for(let j=0;j<3;j++)dormer(p,.034+2.414*j,1.444,j===0)
 p.box(2.01,8.062,.809,7.94,.219,1.847,limestone,5)
 p.box(2.01,8.232,1.637,7.966,.113,.246,roofLine)
 const q=frame(b,-148.638,-276.616,pi*.5)
 q.box(0,4.234,.08,3.304,.668,.246,brick,7)
 light(q,0,6.159,.062,1.42,2.17,style)
 balcony(q,0,4.976,.153,1.941)
 for(let j=1;j<=2;j++)sashPair(q,-.11-j*2.291,.049)
 q.box(-2.097,8.091,.854,8.308,.273,1.889,limestone,5)
 for(let j=0;j<3;j++)dormer(q,-.143-2.373*j,1.539,j===0)
 for(let s of st){
   const xx=s===1?6.375:-1.958
   for(const x of [-156.991,-150.939]){
     flue(frame(b,x,-276.616+xx),0,10.82,0,1.338,4.184,2.133,brick,brick)
   }
   for(const [x,z] of [[-159.279,-307.768],[-159.21,-242.839],[-109.979,-306.983],[-109.96,-244.383]]){
     if(s===1)flue(frame(b,x,z),0,9.459,0,1.021,4.892,1.418,brick,brick)
   }
 }
}
export function whitneyWest(b,labels){
 const face=(x,z)=>frame(b,x,z,-pi/2)
 range(face(-160.506,-311.8),33.213,11,6)
 range(face(-160.456,-270.822),31.394,10,3)
 range(frame(b,-147.075,-278.523,pi/2),18.306,6,-1,4)
 range(frame(b,-146.978,-257.982,pi/2),12.376,4)
 dutch(frame(b,-153.824,-311.86,pi),13.367,33.616)
 dutch(frame(b,-153.782,-239.36),13.341,30.737,false)
 westLink(b,labels)
}
export function whitneyEast(b){
 const east=(x,z)=>frame(b,x,z,pi/2)
 range(east(-108.836,-283.694),27.957,9,3,6)
 range(east(-108.986,-238.394),31.923,10,7,3)
 for(const [x,z] of [[-115.657,-283.625],[-115.735,-238.297]])dutch(frame(b,x,z),13.488,24.219,false)
 for(const [x,z] of [[-115.676,-311.867],[-115.682,-270.383]])dutch(frame(b,x,z,pi),13.379,26.564)
 range(frame(b,-122.479,-296.85,-pi/2),13.136,4,-1,2)
 range(frame(b,-122.42,-270.328,-pi/2),12.214,4,-1,1)
}
export function whitneyNorth(b){
 // The recessed return wings keep their own gutters and ridge heights.
 range(frame(b,-122.481,-309.912,pi-.002),24.605,8,-1,1)
 range(frame(b,-147.109,-296.831,0),24.577,8,1,6)
 range(frame(b,-122.443,-258.073,pi-.002),24.57,8,1,4)
 range(frame(b,-147.073,-243.614,.002),24.581,8)
 for(let z of [-303.422,-250.823]){
   const f=frame(b,-134.796,z)
   f.box(0,12.658,0,28.277,.18,9.298,0x97877e)
   f.box(-3.106,12.901,.683,1.092,.427,5.482,roofLine)
   for(let i=-2;i<=2;i++)f.box(-3.106,13.136,i*1.028+.663,.965,.074,.949,0x4f6465,1)
   for(let s of st)flue(f,s*9.19,12.425,2.77,1.098,1.692,1.436,brick,brick)
 }
}

