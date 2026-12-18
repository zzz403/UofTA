// 4 Bancroft Avenue, distinct from the covered lane through 5 Bancroft.
// The old Robert Brown House remains the eastern end of the laboratory.
// Frame locations and the common roof edge are from survey building 758.
import {frame} from './geometry.js'
import {band,light,linedDoor,throat} from './college-craft.js'
import {arch} from './masonry.js'
import {curtain,panel,glassEntry} from './curtain.js'
import {brownSteps} from './central-access.js'
const clay=0xb65d43,red=0x984735,oak=0x613527,raw=0xbd7451,stone=0xb59a73
const ledge=0xc7b084,cream=0xeadbb2,base=0x937557,slate=0x514d49,iron=0x464136
const glass=0x354149,copper=0x6b7869,sides=[-1,1],pi=Math.PI
const trim={cols:1,rows:1,t:.075,stone:ledge,trim:cream,ink:iron,glass,cap:0}
const simple={...trim,stone:0}
function fanlight(f,x,h,z,w){
 light(f,x,h,z,w,1.138,simple)
 light(f,x,h+.915,z+.001,w,.682,{...simple,t:.052,cols:5,rows:3})
 f.box(x,h-.597,z+.053,w+.211,.115,.317,ledge,5)
 f.box(x,h+.567,z+.067,w+.057,.076,.132,cream)
}
function archedSash(f,x,v){
 const r=.659,y=3.328
 light(f,x,2.474,v,1.347,1.736,{...trim,cols:2})
 throat(f,x,y,v+.054,r,r,0x40535b,1)
 arch(f,x,y,v+.291,r+.047,r+.032,.263,.438,stone,11,2)
 arch(f,x,y,v+.162,r-.044,r-.056,.092,.109,cream,14,5)
 for(let j=1;j<5;j++){
    const a=pi*j/5
    f.line([x,y,v+.073],[x+.62*Math.cos(a),y+.62*Math.sin(a),v+.073],.017,cream)
 }
 for(const s of sides)f.box(x+s*.851,2.445,v+.087,.226,1.871,.319,stone,2)
 f.box(x,3.292,v+.131,1.427,.114,.13,cream)
 light(f,x,.439,v+.07,.957,.559,{...simple,ink:base,trim:oak,cols:2})
}
function column(f,x,z){
 const h=2.246
 for(const [y,d,r,R,c] of [[h,.133,.265,.265,base],[2.365,.11,.237,.191,ledge],
    [2.471,.984,.175,.14,0x935a42],[3.448,.102,.178,.217,ledge],[3.536,.197,.224,.28,stone]]){
   f.post(x,y,z,r,d,c,R,11,5)
 }
 f.box(x,3.762,z,.596,.117,.566,base,2)
}
function loggiaArch(f,x,z,spring,r,rise,thick,cap){
 arch(f,x,spring,z,r,rise,thick,.439,stone,15,2)
 arch(f,x,spring,z+.02,r+thick,rise+thick,.061,.476,ledge,17,5)
 // The front stone spandrels stop at the real arch, leaving a walkable void.
 for(let i=0;i<17;i++){
    const pt=k=>[x+(r+thick*.641)*Math.cos(k*pi/17),spring+(rise+thick*.613)*Math.sin(k*pi/17),z-.071]
    const a=pt(i),b=pt(i+1)
    f.quad(a,b,[b[0],cap,b[2]],[a[0],cap,a[2]],base,2)
 }
}
function gallery(b,f,labels){
 const {x,z,a,h}=brownSteps
 const door=frame(b,x,z,a)
 const east=frame(b,-359.636,-4.908,a)
 linedDoor(door,0,h,.063,1.649,2.421,0x543226,0x987543)
 light(door,0,h+2.737,.076,1.66,.525,{...simple,trim:oak,cols:4})
 for(const s of sides)door.box(s*.949,h+1.505,.127,.165,2.951,.225,oak,10)
 door.box(0,4.516,1.299,2.996,.316,2.877,stone,2)
 door.box(0,4.319,1.278,.475,.117,.332,0xefd8a1,6)
 // The low south balustrade and the entrance at right angles to it.
 f.box(3.083,1.071,.113,2.624,2.267,.583,base,2)
 f.box(3.082,2.238,.164,2.689,.133,.663,ledge,5)
 f.box(3.123,1.061,.422,2.595,.116,.092,ledge,5)
 for(const x of [1.989,4.264])column(f,x,.086)
 loggiaArch(f,3.128,.374,3.794,.944,.586,.222,4.811)
 loggiaArch(east,0,.314,3.117,1.013,1.098,.277,4.851)
 east.box(-1.217,2.433,.019,.331,2.866,.58,stone,2)
 east.box(1.423,2.686,.019,.565,3.462,.581,base,2)
 east.box(-1.206,3.081,.041,.543,.152,.649,ledge,5)
 east.box(1.295,3.081,.041,.609,.152,.709,ledge,5)
 // Street number just beside the low stone wall, out of the staircase.
 const plate=f.local(3.083,0,1.027,.227)
 for(const s of sides)plate.post(.487*s,0,0,.038,1.782,iron,.038,7)
 labels.add(plate,0,1.363,.031,1.024,.615,'4  Bancroft','campus',true)
}
function capRoof(f,x,z,h){
 const n=21
 for(let i=0;i<15;i++){
   const r=1.789*(15-i)/15
   f.post(x,h+i*.114,z,r,.132,i%3===1?0x994637:0xb76443,Math.max(.018,r-.129),n,3)
 }
 for(const [y,r,H,R,c] of [[1.635,.27,.323,.081,leadTone],[1.936,.06,.338,.046,iron],[2.255,.129,.197,.04,copper],[2.439,.057,.263,.013,iron]]){
   f.post(x,h+y,z,r,H,c,R,9)
 }
}
const leadTone=0x66655d
export function brownTurret(b){
 const f=frame(b,-361.087,-4.877)
 const n=16
 f.post(0,4.776,0,1.622,4.246,clay,1.622,n,3)
 // Stepped brackets at the arch springing and the limestone belt.
 for(let i=0;i<=11;i++){
   const a=(i-.5)*pi/20
   const g=f.local(Math.sin(a)*1.627,0,Math.cos(a)*1.627,a)
   g.box(0,4.852,.017,.183,.225,.239,base,2)
   g.box(0,5.421,.083,.118,.108,.122,ledge,5)
 }
 for(const [y,h,r,t,c,tag] of [[4.596,.218,1.439,1.616,base,2],[4.806,.138,1.629,1.774,ledge,5],
    [4.936,.522,1.745,1.751,stone,2],[5.461,.174,1.819,1.699,ledge,5],[6.019,.102,1.702,1.692,stone,5],
    [8.533,.152,1.693,1.762,ledge,5],[8.676,.178,1.817,1.845,cream,5],[8.847,.718,1.748,1.612,raw,3],
    [9.528,.164,1.779,1.826,cream,5],[9.677,1.306,1.654,1.662,iron,5],
    [10.913,.176,1.792,1.797,ledge,5],[11.089,.137,1.899,1.919,cream,5]]){
    f.post(0,y,0,r,h,c,t,n,tag)
 }
 for(let j=-1;j<=3;j++){
   const a=j*pi/4,win=f.local(1.624*Math.sin(a),0,1.624*Math.cos(a),a)
   if(j!==1&&j!==-1&&j!==3)fanlight(win,0,6.916,.053,.97)
   light(win,0,10.287,.076,1.267,1.218,{...simple,t:.068,cols:4,rows:4})
   for(const s of sides)win.box(.658*s,10.258,.147,.092,1.308,.134,cream,5)
 }
 for(let i=0;i<24;i++){
   const a=i*pi/12
   f.box(1.761*Math.sin(a),10.927,1.761*Math.cos(a),.169,.187,.287,stone,5,a)
 }
 capRoof(f,0,0,11.211)
}


function gableRoof(f,front){
 const w=4.42
 // Keep a separate back face at the other end of the same ridge.
 const rise=5.383,bottom=8.682,top=bottom+rise
 // The front gable dies into the side of the lantern. Its low rake,
 // corner of the roof and eaves are cut back around the turret.
 const cut=front?2.634:w,ys=top-rise*cut/w
 f.tri([-w,bottom,.066],[cut,bottom,.066],[0,top,.066],front?raw:clay,3)
 if(front)f.tri([cut,bottom,.066],[cut,ys,.066],[0,top,.066],raw,3)
 for(let s of sides){
    const x=s*4.639
    const notch=s>0&&front
    const end=notch?2.226:x
    band(f,0,top,end,top+(8.454-top)*end/x,.269,.204,.334,cream)
    if(front){
      const eave=notch?-2.359:.263
      f.quad([x,8.463,eave],[x,8.463,-9.619],[0,top,-9.619],[0,top,eave],slate,4)
      if(notch){
        const uz=2.526,yz=top+(8.463-top)*uz/x
        f.quad([uz,yz,.263],[uz,yz,eave],[0,top,eave],[0,top,.263],slate,4)
      }
      for(let j=0;j<15;j++){
         const u=x*(1-j/15),h=8.509+j*(top-8.51)/15
         const back=notch&&u>2.51?-2.351:.16
         f.box(u,h,(back-9.548)*.5,.068,.055,9.548+back,iron)
      }
    }
 }
 f.box(front?-1.157:0,8.737,.124,front?6.744:9.054,.184,.439,cream,5)
 if(front){
   for(let j=0;j<11;j++){
      const y=9.056+j*.394
      const hw=.796*(top-y),last=Math.min(hw,2.474)
      f.box((last-hw)/2,y,.074,last+hw,.056,.062,0x925138,3)
   }
   for(let i=-1;i<=1;i++)light(f,i*.827-.367,10.149,.144,.786,1.113,{...simple,rows:2})
   f.box(-.359,10.798,.173,2.772,.129,.233,cream,5)
   for(let j=-2;j<=2;j++)f.box(.264*j,11.584,.141,.194,.122,.077,cream,5,.081*j)
   for(let j=0;j<3;j++)f.box(0,12.467+.19*j,.126,.884-j*.182,.084,.079,cream,5)
 }else light(f,0,10.318,.089,1.246,1.759,{...trim,cols:2,rows:3})
}
function dormer(g){
 g.box(0,9.793,-1.624,2.167,2.217,3.461,raw,3)
 g.tri([-1.096,10.844,.118],[1.096,10.844,.118],[0,12.046,.118],clay,3)
 for(const s of sides){
   band(g,0,12.087,s*1.267,10.666,.33,.147,.586,cream)
   g.quad([s*1.266,10.652,.368],[s*1.266,10.652,-3.951],[0,12.087,-3.951],[0,12.087,.368],slate,4)
 }
 light(g,0,9.825,.141,1.312,1.837,{...trim,cols:2,rows:2})
}
export function brownHouse(b,labels){
 const south=frame(b,-364.077,-3.472,-.0066)
 const east=frame(b,-359.619,-8.151,pi/2-.0057)
 const rear=frame(b,-363.999,-12.895,pi-.0113)
 for(const [f,x,w] of [[south,-1.31,6.265],[east,1.486,6.521],[rear,0,8.907]]){
    f.box(x,2.363,.024,w,4.841,.197,stone,2)
    f.box(x,.632,.086,w,1.295,.294,base,2)
    f.box(x,1.263,.109,w+.157,.172,.346,ledge,5)
    f.box(x,4.666,.087,w+.123,.373,.439,base,2)
    f.box(x,4.904,.106,w+.194,.168,.503,ledge,5)
    f.box(x,8.477,.145,w+.147,.277,.529,stone,5)
    f.box(x,8.597,.131,w+.343,.139,.692,cream,5)
    for(let i=0;i<Math.round(w/.326);i++)f.box(x-w/2+.144+i*.326,8.265,.208,.14,.21,.379,stone,5)
 }
 // The red upper wall bridges the recessed space below the turret.
 south.box(2.18,6.694,-1.473,1.163,3.914,2.917,clay,3)
 south.box(3.412,6.694,-2.373,2.039,3.914,1.263,clay,3)
 // The offsets above tuck into the two flat walls. A rectangular infill
 // all the way to the corner cuts through the face of the round oriel.
 south.box(2.065,7.086,-.093,.612,3.141,.215,clay,3)
 gallery(b,south,labels)
 for(const [u,w] of [[-2.674,1.549],[.137,1.856]]){
   light(south,u,2.86,.179,w,2.376,{...trim,rows:2})
   light(south,u,.629,.266,w*.815,.72,{...simple,cols:2,trim:oak})
   light(south,u,6.666,.067,w,2.489,{...trim,cols:2,rows:2})
 }
 for(const u of [-.322,2.263]){
    archedSash(east,u,.258)
    fanlight(east,u,6.537,.081,1.302)
 }
 for(const x of [-2.837,.121,2.774]){
    light(rear,x,2.994,.188,1.482,2.176,{...trim,cols:2,rows:2})
    light(rear,x,6.662,.039,1.384,2.036,{...trim,cols:2,rows:2})
 }
 gableRoof(south,true)
 gableRoof(rear,false)
 dormer(east.local(1.694,0,-.166))
}
function schoolLight(f,x,y,v,w,h,n=3){
 light(f,x,y,v,w,h,{t:.067,trim:iron,ink:0x422d27,cols:n,rows:1,stone:0,glass:0x33454f})
 f.box(x,y+h*.245,v+.086,w,.083,.119,iron)
 f.box(x,y-h/2-.046,v+.139,w+.246,.114,.277,stone,5)
}
function stairTower(f,height){
 for(const s of sides){
   f.box(s*2.373,height*.5,.129,.173,height,.21,red,3)
   for(const y of [4.287,height-2.431])f.box(s*1.854,y,.166,1.082,.446,.283,ledge,5)
   for(let i=0;i<3;i++)panel(f,s*1.333,6.391+i*3.422,.095,.463,.489,oak)
 }
 f.box(0,height+.031,.031,5.169,.131,.389,ledge,5)
 curtain(f,0,10.142,.081,.761,10.831,1,6,{bar:.051,frame:iron})
 light(f,0,height-1.757,.103,.698,1.277,{...simple,cols:3,rows:4})
 f.box(0,height-2.399,.165,.918,.18,.334,stone,5)
}
export function bancroftLabs(b,labels){
 const f=frame(b,-381.507,-3.624,-.0093)
 for(const s of sides){
    const u=s*3.867
    for(const y of [6.415,10.169,13.956]){
       schoolLight(f,u,y,.059,6.399,2.382,5)
       for(const q of sides)panel(f,u+q*2.198,y-1.735,.102,.963,.426,0x50423e)
    }
    schoolLight(f,u,2.581,.097,3.777,2.725,3)
    for(const q of sides)f.box(u+q*2.056,2.587,.135,.316,3.513,.445,ledge,5)
 }
 for(const u of [-7.597,0,7.601]){
   f.box(u,8.106,.123,.791,15.637,.554,clay,3)
   f.box(u,4.549,.133,.849,.514,.583,cream,5)
 }
 for(const y of [.562,4.154,15.77])f.box(0,y,.102,16.197,.384,.372,y<2?stone:ledge,5)
 f.box(0,15.96,.11,16.353,.077,.459,iron)
 f.box(0,16.404,.026,16.124,.852,.209,red,3)
 f.box(0,16.853,.051,16.291,.126,.376,iron)
 const east=frame(b,-370.971,-3.518,-.0093)
 stairTower(east,19.113)
 const west=frame(b,-392.1,-3.713,-.008)
 stairTower(west,17.617)
 glassEntry(west,0,.076,.102,2.348,2,{frame:iron,h:2.392})
 curtain(west,0,3.058,.131,2.465,.963,3,1,{frame:iron})
 west.box(0,3.827,.482,3.506,.214,1.325,ledge,5)
 labels.add(west,0,3.07,.298,2.163,.314,'Bancroft Building','campus')
}


// West return. Follow the survey widths and the two-storey projection.
// Window spacing on this later addition is inferred from the neighbouring
// laboratory. Its plant screen steps back behind a separate roof.
export function bancroftWest(b){
 const f=frame(b,-406.61,-3.796,-.00835)
 const front=frame(b,-406.65,-.525,-.0066)
 for(const s of sides){
   const u=s*7.905
   for(let floor=0;floor<4;floor++){
     const y=[2.736,7.009,11.462,15.239][floor]
     const w=floor?6.758:5.686
     schoolLight(f,u,y,.085,w,floor===0?2.93:2.34,floor===0?4:5)
     if(floor===0){
       for(const side of sides)f.box(u+side*3.026,y,.118,.357,3.158,.427,ledge,5)
       f.box(u,4.343,.126,6.443,.319,.473,ledge,5)
     }else{
       for(const side of sides){
         const x=u+2.392*side
         panel(f,x,y-1.624,.089,1.228,.41,0x554441)
         for(let i=0;i<3;i++)panel(f,x,y-1.718+i*.09,.103,1.144,.051,0x352d2c)
       }
     }
   }
   for(const x of [3.814,11.741]){
      f.box(s*x,8.716,.094,.438,17.13,.386,red,3)
      for(const y of [1.046,4.692,16.984])f.box(s*x,y,.143,.493,.246,.407,stone,5)
   }
   const side=front.local(s*3.803,0,-1.635,s*pi/2)
   for(const g of [front,side]){
      if(s===1&&g===front)continue
      const w=g===front?7.659:3.279
      for(const y of [.469,4.677,9.486]){
         g.box(0,y,.088,w+.213,.337,.382,y<1?base:stone,5)
         g.box(0,y+.193,.091,w+.254,.071,.449,iron)
      }
      for(const y of [2.643,6.987])schoolLight(g,0,y,.119,w-1.236,2.661,g===front?5:2)
      for(const edge of sides)g.box(edge*(w/2-.241),4.827,.099,.403,9.511,.357,red,3)
   }
 }
 for(const y of [11.462,15.239])schoolLight(f,0,y,.085,6.496,2.374,5)
 for(const y of [.895,4.689,16.997])f.box(0,y,.092,23.947,.254,.368,ledge,5)
 f.box(0,17.406,.033,24.084,.173,.447,iron)
 // Ducts behind the roof parapet, visible from Bancroft and the greenhouse.
 const screen=f.local(0,0,-6.28)
 screen.box(0,19.378,-.385,23.879,3.815,.807,0x63625c,5)
 for(let i=-11;i<=11;i++)screen.box(i*1.018,19.463,.082,.086,3.536,.18,0x343a39)
 for(const y of [17.579,21.371])screen.box(0,y,-.117,24.174,.176,.815,0xa8a293,5)
 for(let i=-4;i<=4;i++)panel(screen,0,19.472+i*.36,.053,23.827,.074,iron)
}
