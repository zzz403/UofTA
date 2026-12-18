// Former hotel at 89 Chestnut. Two accommodation wings share a two-storey
// podium. The concrete lattice, varied blinds, recessed street entrance,
// projecting roof and open-air stair distinguish it from the office blocks.
import {frame} from './geometry.js'
import {curtain,glassEntry,panel} from './curtain.js'
import {chestPiers,chestStair} from './central-access.js'

const pi=Math.PI
const shell=0xcac3b6,rim=0xdedbce,returnWall=0xb7b2a7,cast=0x9d978b,cap=0x88867e
const glass=0x33434b,metal=0x44443f,teal=0x195760,ink=0x303230,smoke=0x545c5b
const base=12.306,last=71.415,levels=21,step=(last-base)/levels
const side=[-1,1]
const blinds=[0x807d74,0xb2a998,0x777568,0x88847a,0x454744,0x373838]
function rooms(f,u,w,n,offset=0){
 const pitch=w/n
 panel(f,u,(last+base)/2,.084,w,last-base,glass,14)
 for(let i=0;i<=n;i++){
   const x=u+(i-n*.5)*pitch
   f.box(x,(last+base)/2,.239,i===0||i===n?.213:.144,last-base,.343,shell,5)
   if(i===n)break
   const left=x+.066,right=x+pitch-.066,sw=(pitch-.134)*.5
   for(let j=0;j<levels;j++){
     const y=base+(j+.495)*step
     const h=step-.886
     const seed=(j*1037+i*391+offset*631+j*i*57)%613
     const first=(seed%7)>2
     const w=Math.min(sw*1.26,.287+sw*(seed%19)*.055)
     panel(f,first?left+w*.5:right-w*.5,y,.117,w,h,blinds[Math.floor(seed/37)%blinds.length])
     if(seed%6===1)panel(f,x+pitch*.5,y+.571,.125,pitch-.121,.61,blinds[seed%3])
     panel(f,x+pitch*.5,y,.138,.092,h+.056,metal)
     // Only extend the short return into a room, not through the room below.
     if((i+j+offset)%4===0)panel(f,x+pitch*.702,y-.41,.177,sw*.861,.251,0x716755)
   }
 }
 for(let j=0;j<=levels;j++){
   const y=base+step*j
   f.box(u,y,.116,w+.163,j===0?.323:.876,.601,shell,5)
   f.box(u,y+(j===0?.163:.455),.372,w+.238,.082,.224,rim)
 }
 curtain(f,u,72.624,.118,w,2.304,n,1,{glass:0x374447,bar:.079,frame:metal,depth:.21})
 f.box(u,74.05,.143,w+.458,.794,.732,returnWall,5)
 for(let i=0;i<=n;i+=2)f.box(u+(i/n-.5)*w,72.606,.247,.215,2.37,.424,shell,5)
 for(const s of side){
    const x=u+s*(w*.5-.147)
    f.box(x,42.229,.128,.219,58.947,.581,rim,5)
 }
}
function capWing(f,u,w){
 f.box(u,74.19,.071,w,1.668,1.607,shell,5)
 f.box(u,75.092,.339,w+.179,.184,1.125,metal)
 f.box(u,73.283,.32,w+.111,.166,1.446,cap,5)
}
function flank(f,w){
 f.box(0,42.571,.02,w,61.477,.145,shell,5)
 for(let i=0;i<levels;i++)panel(f,0,base+step*i,.117,w,.034,cast)
 capWing(f,0,w+.301)
}
export function chestTower(b){
 const west=frame(b,510.562,1008.721,-pi/2+.01021)
 const south=frame(b,531.276,1036.756,.01166)
 const north=frame(b,520.281,989.265,pi+.0124)
 const east=frame(b,530.334,1001.129,pi/2+.01046)
 rooms(west,-1.343,35.857,11,2)
 rooms(south,.352,37.558,12,3)
 rooms(east,-.009,23.792,8,7)
 rooms(frame(b,540.376,1012.941,pi+.0102),0,19.688,6,4)
 // Narrow vertical strips of service windows on the back elevation.
 flank(north,19.865)
 for(const u of [-6.997,-5.226,5.605]){
   for(let i=0;i<levels;i++)panel(north,u,base+(i+.47)*step,.146,.667,1.867,glass,1)
 }
 flank(frame(b,551.69,1024.808,pi/2+.0118),11.892)
 for(const [x,z] of [[550.324,1015.91],[550.518,1033.607]]){
   const g=frame(b,x,z,pi/2+.00933)
   flank(g,5.887)
   for(let i=0;i<levels;i++)panel(g,1.501,base+(i+.47)*step,.197,1.153,1.814,glass,1)
 }
 const corner=frame(b,511.918,1032.527,-pi/2+.01067)
 flank(corner,8.921)
 flank(west.local(17.875,0,0),2.682)
 capWing(west,3.311,46.357)
 capWing(south,0,39.312)
 capWing(east,0,24.086)
 capWing(frame(b,540.378,1012.949,pi+.0102),0,20.112)
 for(let i=0;i<8;i++){
   const u=-16.044+i*4.277
   west.box(u,11.604,-.256,.883,1.468,1.822,returnWall,5)
   south.box(u,11.525,-.48,.812,1.487,1.567,returnWall,5)
 }
 for(const z of [1004.11,1010.25,1022.39]){
   b.box(520.643,76.724,z,1.652,2.12,4.777,smoke,0,16)
 }
}
function stairEdge(f,u,start,end,y,h){
 // Raked concrete balustrades on either side of the two flights.
 const a=[u,y-.317,start],b=[u,h-.317,end]
 const point=(v,z,s)=>[v[0]+s*.092,v[1]+z,v[2]]
 const build=(p,q,z)=>f.quad(point(p,z,-1),point(p,z,1),point(q,z,1),point(q,z,-1),rim,5)
 for(const s of side)f.quad(point(a,0,s),point(b,0,s),point(b,1.475,s),point(a,1.475,s),shell,5)
 for(const p of [a,b])f.quad(point(p,0,-1),point(p,0,1),point(p,1.475,1),point(p,1.475,-1),shell,5)
 build(a,b,1.475);build(b,a,0)
 const x=u-Math.sign(u)*.197
 f.line([x,y+.895,start],[x,h+.895,end],.034,metal,.034,6)
 for(let i=0;i<6;i++){
    const t=(i+.198)/5.398
    f.box((x+u)*.5,y+t*(h-y)+.858,start+t*(end-start),.247,.059,.067,metal)
 }
}
function stairs(b){
 const {x,z,a,h,n,d,pad,w,rise,rest}=chestStair
 const f=frame(b,x,z,a)
 const run=n*.5*d,mid=h-rise*n*.5
 // Both flights are open to the street. Match the walking surface at
 // every riser and support the half-landing on a single concrete pier.
 const half=w*.478
 const cross=(v,y,t,z,col)=>f.quad([-half,y,v],[-half,z,t],[half,z,t],[half,y,v],col,5)
 const bend=pad+run
 for(const [v,len,y] of [[0,pad,h],[bend,rest,mid]]){
   f.box(0,y-.158,v+len/2,half*2,.316,len,shell,5)
 }
 for(let i=0;i<n;i++){
   const y=h-i*rise, v=pad+i*d+(i>=n*.5?rest:0)
   cross(v,y,v+d,y,rim)
   cross(v+d,y,v+d,y-rise,returnWall)
   f.box(0,y-.021,v+d,.93*w,.043,.052,cap)
   // Cast-in-place stair slab under the treads, inside the parapets.
   for(const s of side){
     const x=s*half
     f.quad([x,y,v],[x,y,v+d],[x,y-rise-.314,v+d],[x,y-.314,v],shell,5)
   }
 }
 for(const [y,v] of [[h,pad],[mid,bend+rest]])cross(v+run,y-n*.5*rise-.314,v,y-.314,returnWall)
 f.box(0,mid*.5-.182,bend+rest*.5,.586,mid-.179,1.221,returnWall,5)
 f.box(-.697,mid-.472,bend+rest*.5,3.312,.404,1.687,shell,5)
 f.box(0,.286,bend+rest*.5,.677,.597,1.366,cast,5)
 f.box(-1.427,h-.43,pad*.5,5.027,.513,1.707,returnWall,5)
 f.box(-1.639,7.611,1.144,1.235,6.592,2.274,shell,5)
 for(const s of side){
   const u=w*.484*s
   stairEdge(f,u,0,pad,h,h)
   stairEdge(f,u,pad,pad+run,h,mid)
   stairEdge(f,u,pad+run,pad+run+rest,mid,mid)
   stairEdge(f,u,pad+run+rest,pad+2*run+rest,mid,.091)
 }
 f.box(0,11.328,.023,2.344,1.195,.224,rim,5)
 f.box(0,11.913,.049,2.405,.095,.249,cast,5)
 // The rooftop is outside the walking area. Give its short returns,
 // coping and screening real depth at the top of the open staircase.
 f.box(-2.91,10.742,1.19,3.706,.358,2.284,shell,5)
 f.box(-2.86,11.339,.045,3.602,1.133,.168,rim,5)
 f.box(-2.986,11.92,.066,3.817,.066,.251,cast)
 for(const z of [1042.5,1051.56,1058.3]){
   const g=frame(b,524.695,z,-pi*.5)
   g.box(0,11.965,0,4.836,2.302,1.952,smoke,16)
   g.box(0,13.128,0,5.067,.136,2.186,metal)
   for(let i=0;i<13;i++)g.box(0,11.058+i*.151,.988,4.579,.072,.126,cap)
 }
 const flank=frame(b,515.81,1055.126,-pi*.5+.01)
 flank.box(0,11.372,0,14.65,1.102,.226,returnWall,5)
 flank.box(0,11.956,0,14.707,.086,.353,cast)
 flank.box(7.22,11.325,-21.128,.163,1.14,42.4,shell,5)
 flank.box(7.22,11.943,-21.128,.28,.116,42.414,metal)
}
function numberPlate(f,labels){
 const door=f.local(0,0,.176)
 curtain(door,0,2.219,.082,8.639,4.221,8,1,{frame:metal,glass:0x313c42,bar:.084})
 glassEntry(door,0,.109,.219,4.708,4,{frame:metal,h:2.698,mat:0x938065})
 for(const u of [-3.193,3.193])door.box(u,2.087,.227,.388,4.416,.634,shell,5)
 door.box(0,3.254,2.184,8.795,.221,4.734,teal)
 door.box(0,3.729,4.371,8.986,.92,.47,teal)
 for(const s of side)door.box(4.407*s,3.697,2.268,.19,.907,4.457,teal)
 labels.add(door,0,3.729,4.647,5.291,.651,'89  CHESTNUT RESIDENCE','stone')
 for(const x of [-3.356,-1.672,0,1.672,3.356])door.box(x,3.129,3.161,.424,.069,.301,0xf6c370,6)
}
export function chestBase(b,labels){
 stairs(b)
 const street=frame(b,515.581,1026.108,-pi/2+.01025)
 for(const [x,z] of chestPiers){
    const g=frame(b,x,z)
    g.box(0,2.314,0,.823,4.701,.848,returnWall,5)
    g.box(0,.326,0,.874,.661,.933,cast,5)
 }
 curtain(street,-17.52,2.157,.14,37.674,4.077,24,1,{frame:metal,glass:0x353e3e})
 for(let j=0;j<4;j++){
   const x=-24.89+j*6.953
   street.box(x,1.922,.187,5.682,3.574,.339,cap,16)
   street.box(x,3.817,.232,5.706,.198,.432,shell,5)
 }
 street.box(-17.881,7.672,2.553,37.622,6.329,4.651,shell,5)
 street.box(-17.928,4.578,2.574,37.993,.386,4.733,returnWall,5)
 street.box(-17.901,4.333,2.772,37.78,.164,4.516,cap,5)
 for(let j=0;j<13;j++)panel(street,-34.816+j*2.821,7.741,4.904,.035,5.827,cast)
 for(let j=0;j<8;j++){
   const u=-34.04+j*4.712
   street.box(u,4.237,2.681,1.118,.111,.431,0xf5d997,6)
 }
 // A horizontal strip around the corner, set behind the stair.
 curtain(street,18.594,2.28,.081,17.31,4.341,13,1,{frame:metal,glass:0x464846})
 street.box(19.656,4.97,.925,33.866,.737,2.014,shell,5)
 street.box(19.627,9.952,.926,33.967,1.987,2.032,shell,5)
 curtain(street,18.027,7.119,.084,34.61,3.629,24,1,{frame:metal,glass:0x353b3c})
 numberPlate(frame(b,515.895,1058.239,-pi/2+.01025),labels)
 const end=frame(b,537.125,1062.509,.01021)
 curtain(end,0,2.476,.133,42.411,4.71,24,1,{frame:metal,glass})
 end.box(0,5.117,.219,42.567,1.455,.776,shell,5)
 curtain(end,0,7.329,.048,42.418,3.063,26,1,{frame:metal,glass})
 end.box(0,9.974,.191,42.555,2.103,.697,returnWall,5)
 for(let i=-3;i<=3;i++)end.box(i*6.678,4.671,.226,.471,9.462,.519,returnWall,5)
 const rear=frame(b,557.942,1025.595,pi/2+.01023)
 for(const h of [2.732,7.899]){
   curtain(rear,0,h,.119,68.483,2.421,39,1,{frame:metal,glass,low:true})
   rear.box(0,h+1.681,.065,71.115,.518,.297,returnWall,5)
 }
}
