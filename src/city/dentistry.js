// 124 Edward Street. The clinic range projects ahead of a taller
// laboratory wing. The real line of narrow vestibule piers is in the
// survey; the five glazed entrance bays are between them, not on them.
import {frame} from './geometry.js'
import {light} from './college-craft.js'
import {panel,glassEntry,curtain} from './curtain.js'
const brick=0xa78a61,cap=0xc3ad8b,dark=0x323c3d,stone=0xa59e8f,brass=0x887154
const glass=0x415762,metal=0x7f897f,alum=0xb3b0a1,black=0x272d30
const opt={frame:metal,bar:.063,glass:0x445963,depth:.112}
const pi=Math.PI
function institute(f,w,n,floors,keep=()=>true){
 const pitch=w/n
 for(let i=0;i<n;i++){
   const u=(i+.5)*pitch-w*.5
   for(let j=0;j<floors;j++){
     const y=[6.273,10.424,14.621,18.994][j]
     if(!keep(u,y))continue
     const width=pitch*.566
     light(f,u,y,.064,width,1.874,{trim:alum,ink:0x393124,glass,t:.063,cols:1,rows:1,stone:0})
     panel(f,u,y-.493,.142,width-.053,.079,alum)
     panel(f,u,y-.791,.149,width-.131,.174,(i+j)%4?0x687271:0x383b37,5)
     f.box(u,y-1.013,.068,width+.169,.106,.196,cap,5)
   }
   if(i%2===0&&keep(u,1))panel(f,u,.807,.069,.931,.526,black,16)
 }
 const y=floors===4?21.484:floors===1?9.566:13.794
 f.box(0,y,.011,w+.213,.243,.457,dark)
 f.box(0,y-.176,.061,w+.127,.129,.209,cap,5)
 f.box(0,.305,.046,w,.589,.124,stone,5)
}
export function dentalClinic(b,labels){
 const upper=frame(b,441.926,802.816,-.00196)
 institute(upper,51.711,28,4,(x,y)=>x<-1.642||y>13.9)
 // A tall band of lightly tinted glass behind extruded aluminium covers.
 const f=frame(b,464.307,806.66,-.002057)
 f.box(0,13.703,.017,48.09,.229,.431,black)
 f.box(0,4.63,.067,47.91,.251,.229,cap,5)
 f.box(0,8.964,.032,47.822,8.544,.132,brick,7)
 curtain(f,0,8.879,.129,42.84,6.911,32,2,{...opt,bar:.066,slab:.359})
 panel(f,0,8.809,.282,42.653,1.976,0x638084,14)
 for(const h of [5.317,7.836,9.828,12.436])f.box(0,h,.255,43.286,.158,.416,metal)
 for(let i=0;i<=32;i++)f.box((i-16)*1.337,8.836,.211,.071,6.978,.193,i%4?metal:alum)
 for(let i of [-1,1]){
   f.box(22.621*i,9.071,.154,1.914,8.228,.263,brick,7)
   for(const y of [5.276,12.67])f.box(i*22.262,y,.299,1.556,.222,.331,cap,5)
 }
 // Five recessed door sets: use the surveyed canopy and pier spacing.
 const lobby=frame(b,451.962,804.971,-.00241)
 for(let j=0;j<5;j++){
   const x=(j-2)*3.132
   curtain(lobby,x,2.022,.058,3.037,3.934,3,1,opt)
   glassEntry(lobby,x,.082,.197,2.163,2,{frame:dark,h:2.509,mat:alum})
   lobby.box(x,2.873,.293,3.009,.111,.113,metal)
   lobby.box(x,4.027,.768,.748,.054,.359,0xf6ddb1,6)
 }
 for(let j=0;j<6;j++){
   const x=(j-2.5)*3.132
   lobby.box(x,2.059,1.534,.331,4.176,.361,dark)
   lobby.box(x,.343,1.54,.395,.678,.391,stone,5)
   lobby.box(x,2.913,1.73,.18,.331,.096,brass)
 }
 lobby.box(0,4.421,1.582,15.986,.749,.539,brick,7)
 labels.add(lobby,1.576,4.449,1.879,10.331,.516,'UNIVERSITY OF TORONTO   •   FACULTY OF DENTISTRY','stone')
 labels.add(lobby,-6.234,4.439,1.876,1.15,.434,'124','stone')
 // The covered section continues eastwards as a row of tall storefront lights.
 const shops=frame(b,473.8,806.328,-.0034)
 curtain(shops,0,2.097,.013,28.177,3.662,18,1,{...opt,frame:dark})
 for(let j=0;j<=9;j++){
   const u=(j-4.5)*3.129
   shops.box(u,2.106,.298,.311,4.252,.313,metal,5)
   shops.box(u,1.032,.379,.33,.093,.194,alum)
 }
 shops.box(0,.194,.013,28.274,.355,.344,stone,5)
 for(const x of [423,430,437.01])upper.box(x-441.926,2.763,.133,.043,4.724,.074,brass)
}
export function dentalLabs(b){
 // Western laboratory ends on the service lane and the two clinic wings.
 const west=frame(b,416.131,768.646,-pi*.5-.00287)
 for(const u of [-22.983,-.353,23.83]){
   const g=west.local(u,0,.035)
   const middle=u> -5&&u<5
   institute(g,middle?25.053:20.553,middle?9:7,4)
   if(middle)glassEntry(g,2.206,.046,.116,2.503,2,{frame:dark,mat:metal,hood:.76})
 }
 const north=frame(b,431.264,734.563,pi-.003)
 institute(north,29.788,13,4)
 const back=frame(b,472.772,738.492,pi-.0023)
 institute(back,27.973,12,1)
 const clerestory=frame(b,471.412,742.165,pi-.003)
 curtain(clerestory,0,11.612,.079,31.61,2.677,18,1,opt)
 const east=frame(b,487.746,770.663,pi*.5-.0029)
 institute(east,56.925,23,2)
 for(const x of [-21.769,-17.475,-13.336,22.85]){
   east.box(x,1.77,.08,3.582,3.502,.21,0x716e60,16)
   east.box(x,3.636,.419,3.813,.169,.947,stone,5)
 }
 const yard=frame(b,467.925,782.735,pi*.5-.0033)
 for(let j=0;j<4;j++)curtain(yard,2.887+j*7.072,17.588,.129,6.466,5.21,6,2,opt)
}
