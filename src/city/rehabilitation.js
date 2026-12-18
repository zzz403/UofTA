// 500 University Avenue. The neighbouring 522 tower belongs to a different
// property; the dark curtain wall and brushed canopy here identify the lobby.
import {frame} from './geometry.js'
import {panel,glassEntry,curtain} from './curtain.js'
import {rehabStair,rehabRamp,rampHeight} from './rehab-access.js'
const pi=Math.PI,side=[-1,1]
const frameGrey=0x7b8383,steel=0xafaead,metal=0x4e5255,ink=0x2b3133,shadow=0x393e41
const glass=0x536573,concrete=0xc8c1b6,cap=0x999692,sand=0xbeb4a6
const assembly={frame:metal,glass,depth:.138,bar:.074}
function grid(f,w,n,front,full){
 const step=3.197
 const bottom=4.101
 panel(f,0,18.497,.031,w,28.795,glass,14)
 for(let k=0;k<9;k++){
   const y=bottom+step*k
   panel(f,0,y+.437,.066,w,.851,front?0x6c7378:0x737577,15)
   f.box(0,y+.027,.089,w,.112,.169,metal)
   f.box(0,y+.897,.11,w,.085,.204,frameGrey)
   if(full)for(let j=0;j<n;j++){
     const rand=(j*373+k*263+91*k*j)%479
     const x=w*((j+.5)/n-.5)
     // Occasional partly lowered blinds just behind the metal stiles.
     if(rand%3===0){
       const size=.239+(rand%131)*.008
       panel(f,x,y+step-size*.5-.063,.066,w/n-.113,size,rand%5===0?0x60615a:0x787773,5)
     }
     if(rand%7===1)panel(f,x,y+1.041,.091,w/n-.176,.049,steel)
   }
 }
 for(let j=0;j<=n;j++){
   const x=w*(j/n-.5)
   const wide=j%4===0
   f.box(x,18.663,.161,wide?.108:.073,29.577,wide?.384:.298,frameGrey)
   if(wide)f.box(x,18.672,.354,.045,29.526,.032,steel)
 }
 f.box(0,33.123,.088,w+.351,.432,.516,steel)
 f.box(0,33.378,.086,w+.404,.133,.519,shadow)
 f.box(0,4.033,.119,w,.383,.357,frameGrey)
}
function rails(f){
 const {w,h,pad,n,rise,d}=rehabStair
 for(const s of side){
   const x=s*(w*.5-.104)
   const points=[[.162,h],[pad+.14,h],[pad+n*d-.07,h-rise*(n-1)]]
   for(let i=0;i<3;i++){
     const [v,y]=points[i]
     f.post(x,y,v,.027,.938,metal,.027,6)
     if(!i)continue
     const [a,b]=points[i-1]
     for(const H of [.586,.926])f.line([x,b+H,a],[x,y+H,v],.032,metal)
   }
 }
}
function lobby(f,labels){
 const {h}=rehabStair
 f.box(0,2.092,.113,6.526,3.983,.329,ink)
 glassEntry(f,0,h,.318,4.907,4,{h:2.446,frame:frameGrey,mat:steel,glass:0x373b42})
 f.box(0,3.651,.233,5.951,1.025,.394,metal,5)
 // Offset soffit and three faces of the metal canopy. The original crest
 // is represented by a circular metal medallion rather than a copied logo.
 f.box(0,3.575,1.162,6.93,.973,2.561,steel,5)
 f.box(0,3.073,1.114,6.888,.064,2.55,shadow)
 f.box(0,3.049,2.221,6.273,.022,.091,0xe7d7a7,6)
 labels.add(f,2.662,3.556,2.463,1.143,.579,'500','stone')
 labels.add(f,-.603,3.699,2.463,4.928,.321,'REHABILITATION SCIENCES','stone')
 labels.add(f,-.603,3.374,2.463,2.711,.265,'BUILDING','stone')
 for(const s of side){
   const g=f.local(s*3.467,0,1.144,s*pi/2)
   labels.add(g,.321,3.576,.023,1.129,.561,'500','stone')
   g.line([-.613,3.569,.011],[-.613,3.569,.066],.334,concrete,.334,20,5)
   f.post(s*3.092,.113,1.937,.128,3.031,frameGrey,.128,12)
   f.post(s*3.092,.053,1.937,.178,.177,cap,.178,12)
   f.box(s*3.083,.287,.706,.53,.612,1.563,cap,5)
 }
 rails(f)
}
export function rehabUniversity(b,labels){
 const {x,z,a}=rehabStair
 const f=frame(b,x,z,a)
 grid(f,30.611,20,true,true)
 curtain(f,0,2.111,.044,30.597,3.703,20,1,assembly)
 for(const s of side){
   f.box(s*9.103,.357,.079,12.191,.694,.324,cap,5)
   for(let i=0;i<3;i++)f.box(s*(6.111+i*4.492),2.101,.157,.134,3.988,.432,steel)
 }
 lobby(f,labels)
 const north=frame(b,262.55,795.249,pi+.013)
 const south=frame(b,263.029,825.918,.01558)
 for(const g of [south,north]){
   grid(g,38.524,24,false,false)
   g.box(0,2.035,.06,38.486,4.063,.171,concrete,15)
   for(const u of [-11.477,11.54])curtain(g,u,2.263,.182,8.213,2.531,5,1,assembly)
 }
 b.box(256.183,34.067,811.855,10.73,1.641,13.832,cap,.016,15)
 b.box(256.205,34.92,811.852,10.993,.14,14.017,shadow,.016,4)
}
export function rehabSimcoe(b,labels){
 const {x,z,a,edge,pad,end}=rehabRamp
 const f=frame(b,x,z,a),h=rampHeight(0)
 grid(f,30.535,20,false,true)
 curtain(f,0,2.036,.035,30.834,3.792,20,1,assembly)
 f.box(0,.34,.132,30.743,.613,.444,sand,5)
 glassEntry(f,0,h,.334,2.769,2,{frame:metal,h:2.343,mat:steel})
 f.box(0,3.234,.929,3.811,.369,2.131,cap,5)
 labels.add(f,0,3.239,2.019,2.844,.262,'500 UNIVERSITY','stone')
 f.box(0,h*.5,edge*.5,pad*2,h,edge,concrete,5)
 const bottom=rampHeight(end)
 f.quad([pad,h,0],[pad,h,edge],[end,bottom,edge],[end,bottom,0],sand,11)
 f.quad([pad,.01,edge],[end,.01,edge],[end,bottom,edge],[pad,h,edge],cap,5)
 const v=edge-.081,points=[-pad,pad,pad+1.81,pad+3.64,pad+5.61,end]
 for(let i=0;i<points.length;i++){
   const u=points[i],level=rampHeight(u)
   f.post(u,level,v,.029,.996,metal,.029,6)
   if(i)for(const y of [.211,.632,.987]){
     const j=points[i-1]
     f.line([j,rampHeight(j)+y,v],[u,level+y,v],.028,metal)
   }
 }
 for(const y of [.223,.646,.981])f.line([-pad,h+y,.107],[-pad,h+y,v],.031,metal)
 f.post(-pad,h,.107,.03,1.001,metal)
 for(const u of [-11.851,-7.542])f.box(u,1.931,.213,3.771,3.446,.249,cap,16)
}

// The former National Life Building to the north. Closely spaced precast
// panels are particularly visible between the two street-facing entrances.
function precast(f,w,n){
 panel(f,0,28.624,.036,w,41.377,0x384650,14)
 for(let i=0;i<=n;i++){
   const u=(i/n-.5)*w
   f.box(u,28.612,.376,.647,41.581,.814,concrete,15)
 }
 for(let j=0;j<=13;j++){
   const y=8.817+j*3.079
   f.box(0,y,.388,w+.593,.773,.885,concrete,15)
   f.box(0,y-.401,.277,w+.496,.153,.682,cap,5)
 }
 f.box(0,49.374,.167,w+.816,1.364,1.013,concrete,15)
 f.box(0,7.866,.154,w+.69,1.595,1.118,concrete,15)
 curtain(f,0,3.574,.076,w,6.94,n,2,{...assembly,low:true})
}
export function nationalLife(b,labels){
 const f=frame(b,281.637,755.497,pi/2-.0042)
 precast(f,47.277,15)
 precast(frame(b,263.779,731.689,pi-.0028),35.796,11)
 precast(frame(b,245.761,755.414,-pi/2+.00208),47.268,15)
 precast(frame(b,263.623,779.157,.001),35.719,11)
 glassEntry(f,0,.107,.247,5.732,5,{frame:metal,h:2.787})
 f.box(0,3.651,1.065,12.206,.327,2.34,concrete,5)
 labels.add(f,0,3.651,2.264,3.428,.238,'522 UNIVERSITY','stone')
 for(let j=0;j<5;j++){
   const u=(j-2)*10.283
   if(!u)continue
   f.box(u,3.66,.641,.987,7.185,1.282,concrete,15)
 }
}
