// The pre-redevelopment Stewart Building at College and Murray. Elevation
// rhythm and masonry follow the City of Toronto's 2025 heritage review.
// Public frontage on College has two opposing stairs and a recessed arcade.
import {frame} from './geometry.js'
import {panel} from './curtain.js'
import {arch} from './masonry.js'
import {flue,gable,light,linedDoor,throat} from './college-craft.js'
import {stewartFlights} from './central-access.js'
const pi=Math.PI,signs=[-1,1]
const brick=0xc18e68,clay=0xb57d5d,terra=0xc49476,russet=0x995c45,red=0x875440
const block=0xb38465,cream=0xd2a37f,buff=0xcfaa87,base=0x987155
const pane=0x303d43,oil=0x354041,coal=0x483b36,copper=0x567c76,green=0x648981
const slate=0x48434a,hip=0x3d3d3e,shingle=0x5e4a4b
const trim={cols:1,rows:2,t:.067,glass:pane,tag:1,trim:coal,stone:buff,ink:0x4e362a,cap:.087}
function roman(f,u,y,v,w,h,opt={}){
 const {ring=block,glass=pane,depth=.149,carved=false,blind=false,bar=.047,fill=brick}=opt
 const r=w*.5,spring=y+h-r,t=carved?.139:.177
 if(!blind){
   panel(f,u,(spring+y)/2,v+.013,w+.088,spring-y+.061,coal)
   panel(f,u,(spring+y)/2,v+.039,w-.104,spring-y-.014,glass,1)
   panel(f,u,spring,v+.065,w,.073,coal)
   panel(f,u,(spring+y)/2,v+.065,w,.084,coal)
   if(h>2.318)panel(f,u,spring-r*.781,v+.068,w,bar,coal)
   throat(f,u,spring,v+.062,r,r,glass,1)
 }else{
   panel(f,u,(spring+y)/2,v+.029,w,spring-y,fill,7)
   throat(f,u,spring,v+.031,r,r,fill,7)
 }
 arch(f,u,spring,v+depth,r,r,t,depth+.014,ring,13,5)
 for(const s of signs){
    f.box(u+s*(r+t*.485),(y+spring)/2,v+depth*.5,t,spring-y,depth,ring,5)
    f.box(u+s*(r+t*.467),spring-.083,v+depth*.647,t+.077,.146,depth*1.481,buff,5)
 }
 if(carved)arch(f,u,spring,v+depth+.074,r+t,r+t,.119,depth+.116,cream,17,5)
 f.box(u,y-.069,v+.096,w+.41,.125,.306,cream,5)
}
function belt(f,u,y,v,w,h,d,c=cream){
 f.box(u,y,v+.026,w,h,d,c,5)
}
function dentils(f,u,y,v,w,n,col){
 const pitch=w/n
 for(let j=0;j<n;j++){
   const x=u+pitch*(j-(n-1)*.5)
   f.box(x,y,v,pitch*.518,.238,.246,col,5)
   f.box(x,y+.082,v+.058,pitch*.606,.105,.251,buff,5)
 }
}
function sideWall(f,s){
 const stair=stewartFlights[0]
 const {d,pad,n,h}=stair
 const len=n*d,top=h+.892
 const t=s*pad,v=2.619
 const p=(x,y,z)=>[t+s*x,y,v+z]
 for(const e of [-.173,.173])f.quad(p(0,.032,e),p(len,.032,e),p(len,.949,e),p(0,top,e),block,2)
 f.quad(p(0,top,-.224),p(0,top,.224),p(len,.949,.224),p(len,.949,-.224),cream,5)
 f.box(t+s*len,.475,v,.221,.964,.384,block,2)
 f.box(t+s*len,.961,v,.345,.168,.49,buff,5)
 const rail=v-.264
 f.line([t,h+.776,rail],[t+len*s,.831,rail],.035,oil)
 for(let i=0;i<6;i++){
   const x=(.061+i*.18)*len
   f.box(t+s*x,h+.755-x/len*h,v-.207,.068,.065,.227,oil)
 }
 f.box(t,top*.5,v,.473,top,.506,block,2)
 f.box(t,top-.033,v,.558,.199,.598,buff,5)
}
function porches(f,labels){
 const {h}=stewartFlights[0]
 // A real void extends more than two metres through the two arches.
 f.box(0,h*.5,-1.123,6.589,h,2.356,base,5)
 f.box(0,1.543,2.62,6.584,3.161,.387,block,2)
 f.box(0,h-.079,2.66,6.491,.245,.503,buff,5)
 f.box(0,h-.287,2.64,6.451,.079,.377,base,2)
 f.box(0,h+.926,2.653,6.671,.081,.108,oil)
 f.box(0,h+.102,2.653,6.57,.069,.103,oil)
 for(let i=-21;i<=21;i++)f.box(i*.151,h+.487,2.653,i%7===0?.066:.033,.934,.054,oil)
 f.box(0,h+4.684,-.981,7.623,.536,2.205,base,5)
 for(const s of signs){
   const u=1.772*s
   sideWall(f,s)
   f.box(s*3.574,h+2.16,-.922,.656,4.421,2.427,terra,2)
   f.box(s*3.653,5.493,.187,.782,4.49,.513,block,2)
   f.box(s*3.587,5.518,.419,.886,.254,.49,cream,5)
   f.box(s*3.566,h+.261,.157,.961,.516,.586,cream,5)
   f.box(u,5.363,-1.994,3.071,4.117,.103,0x352e28)
   linedDoor(f,u,h,-1.847,1.829,2.524,0x53372c,0xb48950)
   roman(f,u,5.937,-1.826,1.644,1.523,{ring:base})
   f.box(u,7.342,-.984,.599,.117,.492,0xf3c680,6)
   for(const [r,rise,t,z,col] of [[1.37,1.462,.181,.493,block],[1.549,1.658,.154,.591,cream],[1.712,1.828,.119,.661,base],[1.833,1.96,.14,.697,cream]]){
      arch(f,u,5.507,z,r,rise,t,z+.511,col,21,5)
   }
   // Fill the spandrels above the laminated sandstone voussoirs.
   for(let j=0;j<18;j++){
      const pt=i=>[u+1.686*Math.cos(pi*i/18),5.506+1.841*Math.sin(pi*i/18),.198]
      const a=pt(j),b=pt(j+1)
      f.quad(a,b,[b[0],7.826,b[2]],[a[0],7.826,a[2]],terra,2)
   }
 }
 for(const s of signs){
   const x=s*.179
   f.post(x,h,.323,.166,2.159,base,.15,12,5)
   for(const [y,r,d] of [[h+.126,.229,.226],[h+.32,.203,.103],[5.17,.194,.103],[5.25,.228,.198]])f.post(x,y,.323,r,d,buff,r,12,5)
 }
 f.box(0,5.447,.131,.961,.227,.897,base,5)
 for(let j=-1;j<=1;j++)f.box(j*.274,5.372,.563,.166,.203,.123,cream,5)
 f.box(0,7.971,.048,8.723,.517,.771,block,2)
 f.box(0,8.309,.093,8.951,.175,.813,cream,5)
 f.box(0,8.53,.042,8.785,.251,.694,clay,2)
 for(let j=-14;j<=14;j++)f.box(j*.289,8.162,.47,.113,.286,.131,j%3?base:buff,5)
 for(let j=-1;j<=1;j++){
   const x=j*2.036
   light(f,x,9.927,-1.864,1.569,2.449,trim)
 }
 f.box(0,10.119,-1.983,6.518,3.392,.117,0x774739,3)
 for(const s of signs){
    f.box(3.438*s,10.12,-.917,1.079,3.266,2.597,terra,2)
    for(const [y,r,d] of [[8.697,.286,.169],[8.872,.201,2.218],[11.068,.237,.227]]){
       f.post(s*1.019,y,.135,r,d,cream,r,9,5)
    }
    f.box(s*1.016,11.338,.129,.615,.226,.543,block,2)
 }
 f.box(0,11.776,-.846,7.614,.706,2.603,buff,5)
 f.box(0,15.831,-1.023,7.734,7.872,2.238,brick,7)
 labels.add(f,0,11.837,.497,6.112,.515,'STEWART   BUILDING','stone')
 labels.add(f,0,2.124,2.833,1.164,.516,'149','stone')
 for(const s of signs){
   const x=5.597*s,z=s>0?.055:-.495
   for(const j of [-1,1]){
     light(f,x+j*.713,9.911,z+.083,.985,1.731,trim)
     light(f,x+j*.713,14.036,z+.087,1.186,2.408,trim)
   }
   if(s>0){
      for(const q of signs){
        light(f,x+q*.713,7.922,z+.073,.984,1.416,trim)
        light(f,x+q*.713,4.606,z+.072,.422,1.851,{...trim,rows:1})
      }
   }else{
      f.box(x,5.618,z+.11,2.596,1.956,.23,terra,2)
      f.box(x,5.623,z+.191,1.694,1.278,.106,cream,5)
   }
   arch(f,x,11.061,z+.281,1.218,.373,.22,.347,block,17,5)
 }
}
function frontUpper(f){
 for(const [y,v,w,h,d,c] of [[12.306,.094,17.381,.153,.341,block],[15.519,.131,17.69,.183,.412,base],[15.991,.123,17.793,.327,.697,buff],[16.195,.142,17.952,.155,.846,cream],[19.339,.094,16.849,.189,.343,cream],[19.61,.093,17.135,.22,.515,copper]])belt(f,0,y,v,w,h,d,c)
 dentils(f,0,15.747,.318,17.809,44,block)
 for(let j=0;j<4;j++)roman(f,(j-1.5)*1.412,12.637,.155,.956,2.527,{carved:true,ring:terra})
 for(const s of signs){
   const count=s<0?2:3
   for(let j=0;j<count;j++)roman(f,5.457*s+(j-(count-1)/2)*1.014,16.483,s>0?.035:-.473,.68,1.973,{ring:clay})
 }
 for(let i=-1;i<=1;i++){
    const u=2.517*i
    f.box(u,18.93,.069,2.516,5.416,.477,terra,7)
    for(const y of [17.57,20.519])for(const s of signs){
       light(f,u+.567*s,y,.322,.839,2.119,trim)
    }
    f.box(u,19.041,.351,2.217,.314,.259,cream,5)
    if(i===0){
       f.box(u,21.785,.166,2.417,.282,.478,block,2)
       continue
    }
    f.box(u,21.706,-1.138,2.815,1.207,2.837,brick,7)
    gable(f,u,21.964,.309,2.824,1.697,4.738,terra,shingle,cream,7)
    throat(f,u,21.826,.361,.941,.749,pane,1)
    arch(f,u,21.814,.54,.955,.762,.173,.205,block,17,5)
 }
 for(const x of [-3.734,-1.339,1.337,3.736]){
   f.box(x,19.251,.231,.316,6.421,.561,brick,7)
   f.box(x,21.683,.265,.418,.163,.631,buff,5)
 }
}
export function stewartFront(b,labels){
 const f=frame(b,165.033,325.631,pi-.0059)
 porches(f,labels)
 frontUpper(f)
}


// Projected corner bays with a sequence of flat window faces. The north
// turret has an extra arcade and a much steeper copper cap than the rear.
function polygonalBay(b,x,z,r,h,angles,kind){
 const q=frame(b,x,z)
 const sides=kind==='east'?12:8
 const radius=r/Math.cos(pi/sides),outer=kind==='east'
 const at=(j,y,R=radius)=>[R*Math.sin(pi*(j*2-1)/sides),y,R*Math.cos(pi*(j*2-1)/sides)]
 function frustum(bottom,top,R,S,col,tag=5){
    for(let j=0;j<sides;j++){
       q.quad(at(j,bottom,R),at(j+1,bottom,R),at(j+1,top,S),at(j,top,S),col,tag)
       if(top-bottom>.396)q.tri(at(j,top,S),at(j+1,top,S),[0,top,0],col,tag)
    }
 }
 frustum(-.05,h,radius,radius,brick,7)
 for(const [y,height,d,col] of [[1.015,2.064,.061,block],[2.138,.349,.129,cream],[2.463,.175,.264,base],[9.881,.273,.143,block],[10.127,.162,.289,buff],[15.813,.215,.224,base],[h-.746,.241,.222,clay],[h-.36,.193,.318,buff],[h-.14,.129,.463,cream]]){
   if(y>=h)continue
   frustum(y-height*.5,y+height*.5,radius+d,radius+d,col)
   frustum(y+height*.5,y+height*.5+.075,radius+d,radius,col)
   frustum(y-height*.5-.046,y-height*.5,radius,radius+d,col)
 }
 const bayW=r*Math.tan(pi/sides)*2
 for(const n of angles){
   const a=2*pi*n/sides
   const g=frame(b,x+Math.sin(a)*r,z+Math.cos(a)*r,a)
   const w=bayW*.682
   for(const [y,H] of [[5.533,4.056],[8.627,1.233],[12.937,3.316]]){
     if(H>w*3.722&&kind==='west')continue
     light(g,0,y,.093,w,H,{...trim,rows:y===5.533?3:2})
   }
   if(outer){
     roman(g,0,16.531,.077,bayW*.667,3.736,{ring:clay})
     for(const s of signs)g.post(s*(bayW/2-.169),16.252,.131,.149,3.089,cream,.127,9,5)
   }else{
     light(g,0,17.461,.073,w,1.816,trim)
     fanned(g,0,18.815,.067,w,1.07)
   }
   if(outer){
     fanned(g,0,20.729,.093,w,.811)
     g.box(0,16.023,.158,bayW,.223,.455,buff,5)
   }
   g.box(0,h-.524,.225,bayW*.573,.254,.401,cream,5)
 }
 const material=outer?green:slate,e=h+.217,rise=outer?4.567:2.683
 frustum(h-.081,e,radius+.483,radius+.392,outer?copper:hip,outer?8:4)
 frustum(e,e+rise,radius+.392,.212,material,outer?8:4)
 for(let k=0;k<sides;k++){
   q.line(at(k,e+.029,radius+.419),at(k,e+rise,.223),.045,outer?copper:hip,.03,6)
 }
 q.post(0,e+rise-.102,0,.227,.445,copper,.063,10,8)
 q.post(0,e+rise+.267,0,.048,.577,copper,.027,6)
}
function fanned(g,x,y,z,w,h){
 const r=Math.min(h*.576,w*.511)
 panel(g,x,y,z+.019,w,h,coal)
 panel(g,x,y,z+.061,w-.143,h-.117,pane,1)
 throat(g,x,y+h*.5,z+.043,r,r*.75,pane,1)
 arch(g,x,y+h*.5,z+.143,r,r*.75,.124,.134,block,9,5)
}
export function stewartTurrets(b){
 polygonalBay(b,175.062,327.283,2.267,21.632,[2,3,4,5,6,7,8],'east')
 polygonalBay(b,154.753,325.963,1.626,19.827,[3,4,5,6],'west')
 polygonalBay(b,175.46,356.179,2.555,19.886,[-1,0,1,2,3],'rear')
}
function eastDormer(f,u){
 f.box(u,18.516,-.197,4.147,6.226,.919,brick,7)
 f.box(u,20.919,-2.025,4.056,2.886,4.376,clay,7)
 gable(f,u,21.463,.253,4.227,2.911,6.936,brick,slate,cream,7)
 throat(f,u,21.137,.453,1.624,1.523,pane,1)
 arch(f,u,21.116,.547,1.559,1.484,.271,.371,block,17,5)
 arch(f,u,21.116,.603,1.837,1.763,.169,.421,cream,17,5)
 for(const s of signs){
   light(f,u+s*.779,19.727,.421,1.252,2.791,trim)
   light(f,u+s*.779,16.783,.429,1.223,2.129,trim)
   f.box(u+s*1.694,18.348,.461,.379,5.889,.422,terra,2)
 }
 f.box(u,19.451,.501,.282,6.293,.269,buff,5)
 f.box(u,18.09,.461,3.381,.423,.341,block,5)
}
export function stewartMurray(b){
 const f=frame(b,176.658,344.929,pi/2+.0144)
 for(const [y,h,d] of [[1.15,2.439,.231],[2.63,.301,.412],[8.732,.252,.341],[12.938,.155,.376],[15.343,.255,.28],[18.754,.214,.426],[19.26,.203,.568]]){
    belt(f,0,y,0,18.739,h,d,y<2?block:buff)
 }
 f.box(0,19.498,.13,18.552,.484,.542,copper,8)
 for(let j=-1;j<=1;j++){
    const u=5.626*j
    roman(f,u,4.034,.143,3.361,3.257,{carved:true,ring:terra})
    for(const s of signs){
      light(f,u+s*.681,10.644,.087,.986,2.102,trim)
      light(f,u+1.006*s,1.286,.228,.818,1.264,trim)
    }
    eastDormer(f,u)
 }
 for(let i=-5;i<=5;i++){
    const u=i*1.57
    const open=i===-4||i===0||i===4
    roman(f,u,13.297,.042,1.207,2.339,{blind:!open,ring:block,fill:0xb78562})
 }
 const g=frame(b,177.041,331.903,pi/2+.064)
 g.box(0,19.538,-.341,8.804,.762,.837,brick,7)
 for(const y of [1.291,2.716,10.133,15.881])belt(g,0,y,.079,8.811,y===1.291?2.35:.353,.431,block)
 for(let i=-1;i<=1;i++){
   roman(g,i*1.236,15.988,.067,.93,2.732,{ring:clay,blind:i===0})
   for(const y of [4.872,11.815])panel(g,1.824*i,y,.046,1.123,y<5?2.637:1.978,clay,7)
 }
 gable(g,0,19.584,.079,8.602,5.085,5.428,brick,shingle,block,7)
 flue(g,2.516,19.794,-.171,1.762,5.394,1.449,clay,red)
 for(const s of signs){
   for(const y of [19.833,21.374])light(g,s*.574,y,.329,.676,1.089,trim)
   g.box(4.112*s,16.624,.04,.45,6.842,.429,brick,7)
 }
 for(const i of [-1,0,1])g.box(2.527+i*.44,22.431,.581,.226,3.623,.123,red,3)
}
function ironStair(g,x,width,z,floors){
 for(let k=1;k<floors.length;k++){
    const a=floors[k-1],h=floors[k]
    const s=k%2?-1:1
    const count=21
    for(let i=0;i<count;i++){
       const u=x+s*((i+.51)/count-.5)*width,Y=a+(h-a)*(i+1)/count
       g.box(u,Y-.044,z,width/count+.027,.082,1.218,base)
       if(i%3===0)g.post(u,Y,z+.561,.023,.981,base)
    }
    for(const j of [-.523,.528])g.line([x-s*width*.5,a,z+j],[x+s*width*.5,h,z+j],.077,base)
    g.line([x-s*width*.5,a+1.052,z+.568],[x+s*width*.5,h+1.057,z+.561],.041,base)
    const u=x+s*(width/2+.308)
    g.box(u,h-.138,z-.206,1.783,.218,1.796,base)
    g.line([u-.878,h+1.028,z+.683],[u+.878,h+1.028,z+.683],.049,base)
    for(let j=-2;j<=2;j++)g.post(u+j*.396,h,z+.681,.026,1.061,base)
 }
}
export function stewartWest(b){
 const f=frame(b,155.578,346.823,-pi*.5-.0067)
 for(const y of [2.705,8.217,12.652,17.028,19.158])belt(f,0,y,.069,22.459,.226,.282,block)
 for(let i=-3;i<=3;i++){
   const u=i*3.145
   for(const y of [5.266,10.204,14.808,18.141]){
     if(i===3&&y<11)continue
     light(f,u,y,.078,1.206,y>17?1.475:2.547,trim)
   }
   panel(f,u,1.226,.136,.847,.974,coal)
 }
 ironStair(f,-6.871,4.341,1.153,[3.855,8.912,13.704,17.204])
 const north=frame(b,153.284,331.627,-pi/2-.007)
 for(const y of [5.817,10.771,15.462]){
   north.box(1.533,y,.007,1.536,2.367,.208,base,5)
   panel(north,1.533,y,.131,1.36,2.183,clay,7)
 }
 for(const y of [2.46,19.294])belt(north,0,y,.102,8.207,.216,.526)
 linedDoor(north,-.445,.164,.114,1.267,2.373,0x365446,0xb39c6a,1)
 gable(north,0,19.315,.103,8.293,4.737,5.639,brick,slate,block,7)
 flue(north,-1.926,19.03,-.514,1.386,5.004,1.153,clay,red)
 const south=frame(b,165.082,357.973,.011)
 for(const u of [-7.459,-4.424,-1.01,4.406,6.759]){
   for(const y of [7.935,12.057,16.521])light(south,u,y,.142,1.206,2.347,trim)
 }
 gable(south,-.139,19.347,.142,8.912,4.134,7.773,brick,slate,base,7)
 light(south,-.139,20.556,.212,1.245,2.241,trim)
 ironStair(south,5.24,4.395,1.266,[4.148,10.462,15.219])
 flue(south,2.142,8.113,.225,1.245,16.447,1.512,brick,block)
 const rear=frame(b,156.832,367.269,-.0045)
 belt(rear,0,5.192,0,22.153,.257,.383,base)
 for(let j=-2;j<=2;j++)rear.box(j*3.941,5.713,-4.061,1.636,.962,2.788,0x656869,16)
 for(const s of signs){
    rear.box(s*10.779,5.451,-3.946,.315,.504,7.827,red,3)
    rear.box(s*10.929,2.584,-3.931,.116,5.096,7.806,clay,7)
 }
}
function coreRoof(f){
 const L=-10.834,R=10.756,U=16.057,V=-16.241
 const y=19.469,t=23.715
 const a=[L,y,U],b=[R,y,U],c=[R,y,V],d=[L,y,V],p=[-.176,t,8.537],q=[-.174,t,-7.581]
 f.quad(a,p,q,d,slate,4)
 f.tri(a,b,p,slate,4)
 f.quad(b,c,q,p,slate,4)
 f.tri(c,d,q,slate,4)
 for(const [m,n] of [[a,p],[b,p],[c,q],[d,q],[p,q]])f.line(m,n,.084,hip)
 for(const x of [-7.512,-2.932,1.652]){
    const g=f.local(L,0,-x,-pi/2)
    g.box(0,19.781,-.779,2.207,.647,1.607,clay,7)
    gable(g,0,19.949,.114,2.287,1.936,5.256,terra,slate,block,7)
    light(g,0,20.503,.149,1.113,.955,trim)
 }
 f.post(0,23.536,0,1.057,.673,copper,1.078,10,8)
 f.post(0,24.166,0,1.194,1.156,slate,.045,10,4)
 f.post(0,25.242,0,.047,.408,hip,.018,6)
 const g=f.local(-7.116,0,V,pi)
 g.box(0,19.531,-1.113,3.863,.6,2.394,clay,3)
 gable(g,0,19.755,.126,3.88,1.669,3.806,copper,slate,hip,8)
 for(let i=-1;i<=1;i++)light(g,i*.832,20.193,.241,.693,.893,{...trim,cap:0,stone:0})
}
export function stewartRoof(b){
 coreRoof(frame(b,166.143,341.667,.003))
}

