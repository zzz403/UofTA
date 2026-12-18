// The two School of Graduate Studies houses share the garden approach,
// but not an entry axis. The original 63 St George steps turn right onto
// the south porch. No entrance is cut into the bay facing the street.
import {frame} from './geometry.js'
import {arch} from './masonry.js'
import {light,linedDoor,gable,flue,band,prow} from './college-craft.js'
import {panel} from './curtain.js'
import {gradStair,mowatStair} from './central-access.js'

const pi=Math.PI,signs=[-1,1]
const sand=0xccbaa6,cream=0xe8dac1,sill=0xbaac9b,shade=0x766d61,stucco=0xcbbba2
const brick=0x905443,rock=0x918173,stone=0xbf9b86,red=0x98503b,slate=0x414753,iron=0x393b3d
const frame65={trim:cream,stone:sand,cols:1,rows:2,t:.089,cap:.119,glass:0x39454c}
function masonry(f,w){
 f.box(0,2.131,.019,w,4.377,.106,rock,2)
 for(let j=0;j<3;j++)f.box(0,.207+j*.375,.082,w,.055,.203,shade,5)
 for(const [y,d,h] of [[1.051,.244,.172],[4.247,.302,.225],[4.487,.212,.229],[7.179,.177,.123],[7.656,.598,.284]]){
   f.box(0,y,.052,w+.106,h,d,sand,5)
 }
 for(let j=0;j<w-.1;j+=.399)f.box(j-w*.5+.089,7.393,.111,.103,.197,.286,sill,5)
}
function paired(f,x,w=1.182){
 light(f,x,2.694,.102,w,2.281,frame65)
 light(f,x,5.895,.071,w,2.207,frame65)
 f.box(x,4.025,.094,w+.263,.218,.166,stone,17)
 for(const s of signs){
   const u=x+s*(w*.5+.224)
   f.box(u,5.891,.051,.126,2.961,.162,cream,5)
   for(const y of [4.967,6.864])f.box(u-s*.138,y,.088,.303,.125,.091,sand)
 }
}
function enclosedPorch(b,labels){
 const {x,z,h}=gradStair
 const f=frame(b,x,z)
 linedDoor(f,0,h,.074,2.102,2.403,0x534032,0xcc9557)
 light(f,0,3.701,.083,2.077,.481,{...frame65,cols:4,rows:1})
 for(const s of signs){
   const u=s*1.9
   f.box(u,1.706,2.691,1.045,3.386,.984,rock,2)
   f.box(u,1.101,2.701,1.162,.187,1.11,stone,17)
   f.box(u,3.248,2.682,1.202,.191,1.168,stone,17)
   const g=f.local(s*2.367,0,1.148,s*pi*.5)
   arch(g,0,3.227,.077,1.125,.509,.331,.661,stone,13,17)
   f.box(u,3.78,2.695,.897,1.082,.988,stone,17)
   f.box(s*2.374,5.147,1.469,.302,1.673,3.201,cream)
   panel(g,0,5.668,.164,2.32,1.492,0x3d4243,12)
   f.post(s*1.242,1.104,3.167,.044,.865,iron)
   f.post(s*1.242,.167,4.868,.044,.872,iron)
   f.line([s*1.242,1.96,3.167],[s*1.242,1.032,4.868],.044,iron)
 }
 arch(f,0,3.223,3.241,1.402,.593,.375,1.073,stone,19,17)
 f.box(0,4.221,1.524,5.076,.401,3.458,stone,17)
 f.box(0,4.425,1.516,5.247,.129,3.643,cream)
 f.box(0,5.368,1.516,5.071,1.828,3.272,sand,5)
 panel(f,0,5.637,3.167,4.782,1.218,0x333a42,12)
 for(let i=-9;i<=9;i++)f.box(i*.241,5.655,3.186,.032,1.259,.033,shade)
 for(let i=0;i<4;i++)f.box(0,5.173+.26*i,3.19,4.783,.031,.034,shade)
 for(let i=0;i<15;i++)f.box((i-7)*.31,4.155,3.25,.141,.284,.212,cream)
 f.box(0,6.339,1.759,5.412,.237,3.782,cream)
 gable(f,0,6.412,3.538,4.811,1.563,4.591,rock,slate,sand,5)
 labels.add(f,0,4.721,3.178,3.843,.301,'SCHOOL OF GRADUATE STUDIES','stone')
 labels.add(f,-1.868,2.442,3.221,.495,.331,'65','stone')
 f.box(0,3.945,1.323,.423,.161,.457,0xf1ce87,6)
}
export function deanHouse(b,labels){
 const west=frame(b,-161.212,-70.247,-pi/2)
 masonry(west,8.118)
 for(const u of [-2.982,-.883,1.176,3.078])paired(west,u,1.144)
 gable(west,0,7.762,.082,8.196,4.276,17.98,rock,slate,cream,17)
 light(west,0,9.427,.108,1.049,1.788,{...frame65,cols:2})
 for(const s of signs){
    band(west,4.012*s,7.799,0,11.935,.388,.183,.379,cream)
    for(let j=0;j<5;j++)west.box(s*(.449+j*.781),11.141-.791*j,.181,.147,.332,.428,cream)
 }
 const front=frame(b,-159.815,-66.179)
 masonry(front,2.767);paired(front,0)
 const south=frame(b,-144.995,-66.044)
 masonry(south,10.445)
 for(let i=0;i<3;i++)paired(south,-4.141+i*1.562,.987)
 const bay=frame(b,-142.418,-64.43)
 masonry(bay,6.071)
 for(const u of [-1.873,0,1.873])paired(bay,u)
 gable(bay,0,7.763,.032,6.213,3.012,6.902,brick,slate,cream)
 light(bay,0,8.863,.053,1.087,1.272,frame65)
 const north=frame(b,-153.035,-80.411,pi)
 masonry(north,11.219)
 for(const u of [-3.894,-1.254,1.256,3.732])paired(north,u,1.424)
 const back=frame(b,-141.872,-78.412,pi)
 masonry(back,11.228)
 for(const u of [-4.371,-1.367,1.357,4.294])paired(back,u,1.215)
 const east=frame(b,-131.978,-69.453,pi/2)
 masonry(east,4.652)
 for(const x of [-1.004,1.004])paired(east,x,1.088)
 const rear=frame(b,-136.67,-65.461,.0178)
 masonry(rear,5.552);paired(rear,-1.346);paired(rear,1.344)
 const main=frame(b,-146.916,-64.688)
 // Close the two hips on the same four eave coordinates as the
 // long slopes. The west gable projects through the lower roof.
 const NW=[-12.014,7.756,-15.983],NE=[10.884,7.756,-15.983],SW=[-12.014,7.756,-1.007],SE=[10.884,7.756,-1.007]
 const A=[-6.733,12.651,-8.594],B=[2.931,12.651,-8.594]
 main.quad(NW,NE,B,A,slate,4)
 main.quad(SE,SW,A,B,slate,4)
 main.tri(SW,NW,A,slate,4)
 main.tri(NE,SE,B,slate,4)
 main.line(A,B,.092,shade)
 for(const [p,q] of [[NW,A],[SW,A],[NE,B],[SE,B]])main.line(p,q,.067,slate)
 const turn=frame(b,-158.833,-77.343,-pi/2+.049)
 masonry(turn,6.093)
 for(const u of [-1.434,1.434])paired(turn,u,1.229)
 const returnWall=frame(b,-160.058,-74.312,pi)
 masonry(returnWall,2.216)
 paired(returnWall,0,.963)
 const right=frame(b,-135.074,-75.94,pi/2)
 for(const y of [2.214,5.757])light(right,0,y,-1.112,1.213,1.947,frame65)
 gable(east,.211,7.75,.034,6.422,2.869,10.622,red,slate,sand)
 gable(main,-5.017,9.39,-3.189,2.725,1.525,6.32,brick,slate,sand)
 for(const [u,h,v] of [[-6.975,9.557,-8.764],[4.565,9.23,-9.091],[-1.111,9.582,-7.023]]){
   flue(main,u,h,v,.918,4.251,.776,brick,red)
 }
 enclosedPorch(b,labels)
}

const white=0xe6dcc6,shutter=0x675942
const frame63={trim:white,stone:white,cols:1,rows:2,t:.092,cap:0,glass:0x465154}
function window63(f,u,y,z,w=1.282,h=2.13){
 light(f,u,y,z,w,h,frame63)
 const spring=y+h*.5
 arch(f,u,spring,z+.169,w*.5,.264,.116,.169,cream,11,5)
 f.box(u,spring+.26,z+.174,.224,.266,.097,sand)
 for(const s of signs)f.box(u+s*(w*.5+.079),y,z+.08,.13,h+.075,.174,sand,5)
}
function wall63(f,w,n,offset=0,base=.089){
 for(const [y,h,d,col] of [[.539,.919,.187,sill],[1.039,.159,.276,sand],[4.942,.127,.213,sand],[9.391,.153,.348,shade],[9.772,.316,.552,white],[10.029,.177,.899,shutter]]){
   f.box(offset,y,base-.016,w+.164,h,d,col,5)
 }
 for(let j=.196;j<w;j+=.426)f.box(offset+j-w/2,9.553,base+.14,.157,.374,.343,cream,5)
 for(let j=0;j<n;j++){
    const x=offset+((j+.5)/n-.5)*w
    for(const y of [2.889,6.784])window63(f,x,y,base+.046)
    light(f,x,8.907,base+.045,1.029,.474,{...frame63,rows:1,cols:2,stone:0})
 }
}
function threeSides(f,width,depth,h=4.591){
 prow(f,0,h/2,0,width,h,depth,1.068,1.068,stucco,5)
 for(const [y,H,col] of [[.547,.926,sill],[1.114,.128,cream],[h-.229,.316,sand],[h,.204,shutter]]){
   prow(f,0,y,.059,width+.128,H,depth+.102,1.091,1.091,col,5)
 }
 const span=width-2.136
 for(let j=-1;j<=1;j++){
   const g=j ? f.local(j*(span*.5+.525),0,depth*.5,j*Math.atan2(depth,1.068)) : f.local(0,0,depth)
   window63(g,0,2.757,.048,j?.84:1.598,2.149)
 }
}
function approach(f,labels){
 const {h}=mowatStair
 linedDoor(f,0,h,.098,1.942,2.658,0x67412c,0xaa8b56)
 light(f,0,h+2.998,.096,1.982,.524,{...frame63,cols:4,rows:1,stone:0})
 for(const s of signs){
    f.box(s*1.251,2.64,.189,.322,3.435,.411,sand,5)
    f.box(s*1.245,1.329,.116,.416,.513,.576,sill)
    f.box(s*1.244,4.184,.196,.43,.407,.519,cream,5)
    f.box(s*1.373,3.602,.507,.191,.479,.164,iron)
    f.box(s*1.37,3.602,.572,.126,.353,.093,0xf5cf82,6)
 }
 f.box(0,4.537,.371,3.347,.323,1.092,sand,5)
 f.box(0,4.727,.427,3.52,.094,1.243,shutter)
 labels.add(f,0,4.541,.931,2.976,.248,'MACDONALD-MOWAT HOUSE','stone')
 labels.add(f,1.243,2.542,.407,.317,.228,'63','stone')
 const v=2.447
 for(let i=0;i<13;i++)f.post(1.436-i*.25,h,v,.022,.902,iron)
 f.line([1.45,h+.916,v],[-1.601,h+.916,v],.039,iron)
 f.line([-1.601,h+.916,v],[-3.54,.948,v],.039,iron)
 for(let i=0;i<6;i++)f.post(-1.617-.326*i,h-i*.163,v,.021,.919,iron)
}
function attic(f,x,y,z){
 f.box(x,y+.873,z-.47,1.699,1.798,1.124,stucco,5)
 f.box(x,y+1.777,z-.496,1.902,.128,1.495,iron)
 light(f,x,y+.841,z+.125,1.211,1.429,frame63)
}
export function mowatHouse(b,labels){
 const west=frame(b,-156.079,-42.654,-pi/2-.006)
 wall63(west,8.443,0)
 threeSides(west,4.558,1.269)
 for(const u of [-2.627,0,2.627]){
    window63(west,u,6.721,.068,1.345,2.123)
    light(west,u,8.921,.062,1.094,.52,{...frame63,rows:1,cols:2,stone:0})
 }
 const wing=frame(b,-155.223,-50.403,-pi/2-.006)
 wall63(wing,7.096,2)
 const south=frame(b,-150.851,-38.456,-.0063)
 wall63(south,6.854,0,-1.779)
 for(const y of [2.878,6.785])window63(south,-2.988,y,.074)
 window63(south,0,6.781,.085)
 approach(south,labels)
 const raised=frame(b,-142.519,-36.188,-.0052)
 wall63(raised,7.182,2)
 const north=frame(b,-147.107,-54.013,pi+.006)
 wall63(north,16.211,5)
 const east=frame(b,-126.337,-50.032,pi/2+.012)
 for(const y of [2.157,5.876,9.665])for(const x of [1.123,3.486])window63(east,x,y,.129,1.257,1.966)
 const end=frame(b,-132.461,-55.451,pi+.008)
 for(let i=0;i<4;i++)for(const y of [2.158,5.868,9.691]){
   window63(end,-4.347+i*2.821,y,.089,1.293,2.133)
 }
 const rear=frame(b,-134.798,-40.329,-.0221)
 for(const y of [6.376,8.59])for(const x of [-2.209,.751])light(rear,x,y,.041,1.237,1.617,frame63)
 linedDoor(rear,-.902,.263,.148,1.799,2.483)
 const roof=frame(b,-147.451,-45.162)
 for(const s of signs){
    const z=s>0?9.203:-9.141
    roof.quad([-8.92,10.043,z],[8.887,10.043,z],[7.229,12.213,s*7.521],[-7.337,12.213,s*7.521],slate,4)
    roof.quad([s*8.92,10.043,-9.141],[s*8.92,10.043,9.203],[s*7.253,12.213,7.528],[s*7.253,12.213,-7.53],slate,4)
    for(const u of [-4.602,0,4.602])attic(roof.local(0,0,0,s>0?0:pi),u,10.066,8.94)
 }
 roof.box(0,12.175,0,14.723,.151,15.102,iron)
 roof.box(-5.787,9.924,7.76,5.553,.3,2.761,sand,5)
 roof.box(-1.714,9.941,7.809,2.968,.28,2.642,shutter)
 roof.box(-8.063,10.034,-5.511,2.001,.269,7.475,shutter)
 for(let j=-2;j<=2;j++)attic(roof.local(0,0,0,-pi/2),j*3.057,10.04,8.664)
 flue(roof,-2.93,11.143,-4.436,.811,2.711,.969,brick,sill)
 flue(roof,4.213,11.16,4.218,.997,2.48,.882,brick,sill)
}

