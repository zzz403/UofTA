// Morrison Hall. The municipal survey includes the stepped crown, projecting
// study bays and the covered approach to the dining hall. All coordinates
// here follow those faces, keeping the recessed doorway behind the tower.
import {frame} from './geometry.js'
import {curtain,panel,glassEntry} from './curtain.js'

const pi=Math.PI,signs=[-1,1]
const buff=0xc9ad84,limestone=0xd2c19d, sill=0x9e957f
const silver=0xb9bdbf,alu=0x838b92, white=0xcacbcc, graphite=0x37434c
const glass=0x334758,transom=0x283342,copper=0x709185
const alloy={frame:graphite,glass,bar:.073,depth:.161}
function rainscreen(f,x,y,z,w,h){
 panel(f,x,y,z,w,h,silver,5)
 const lines=Math.floor(h/.45)
 for(let i=1;i<lines;i++)panel(f,x,y+h*(i/lines-.5),z+.014,w,.026,alu)
 for(const s of signs)f.box(x+s*w*.5,y,z+.041,.086,h,.155,white)
}
function stack(f,x,z,bottom,top,w,n,m,off=1){
 const dh=(top-bottom)/n
 curtain(f,x,(top+bottom)*.5,z,w,top-bottom,m,n,{...alloy,slab:dh*.271})
 for(let i=0;i<n;i++){
   const y=bottom+i*dh
   const seed=(i*137+off*127)%173
   const u=x+w*(((seed%7)%m+.5)/m-.5)
   panel(f,u,y+.134+dh*.283,z+.051,w/m-.087,.44,transom)
   if((seed%7)!==3)panel(f,u,y+dh*.81,z+.046,w/m-.111,dh*.335,seed%3?0x72746f:0x948879)
   if(m>2)panel(f,x,y+dh*.427,z+.079,w,.051,graphite)
 }
}
function smallWindow(f,u,bot,v,w,h,n=1){
 f.box(u,bot+.5*h,v,w+.198,h+.206,.127,sill,5)
 curtain(f,u,bot+h*.5,v+.051,w,h,n,1,alloy)
 f.box(u,bot-.086,v+.098,w+.247,.139,.371,limestone,2)
}
export function morrisonTower(b){
 const west=frame(b,-162.039,-198.629,-pi*.5-.0029)
 stack(west,0,.029,3.632,36.313,5.27,11,4)
 const east=frame(b,-133.707,-198.579,pi*.5-.00325)
 stack(east,0,.06,11.023,36.325,5.28,9,3,3)
 for(const s of signs){
    for(const [g,orient] of [[west,1],[east,-1]]){
      rainscreen(g,s*4.818,21.669,-2.218,3.815,29.547)
      stack(g,s*7.401,-2.061,7.47,36.309,1.104,10,1,5+s)
      g.box(s*2.791,20.63,-1.091,.184,32.044,2.271,alu,5)
      for(let j=1;j<11;j++)g.box(s*2.795,5.295+2.815*j,-1.043,.218,.067,2.291,graphite)
      g.box(s*5.102,36.493,-2.377,4.836,.165,.635,white)
      stack(g,s*3.744,-5.626,36.568,39.364,1.731,1,2,orient+6)
      rainscreen(g,s*2.139,37.964,-2.419,.964,2.866)
    }
 }
 for(const [g,r] of [[west,-2.42],[east,-2.386]]){
    stack(g,0,r,36.594,39.367,3.155,1,3)
    stack(g,0,r-3.171,39.59,42.381,4.765,1,4)
    rainscreen(g,0,43.525,r-3.217,4.898,2.129)
 }
 for(const s of signs){
   const north=s<0
   const g=frame(b,-147.95,north?-208.219:-188.921,north?pi-.003:-.003)
   for(let j=-2;j<=2;j++){
      const u=j*2.915*s
      stack(g,u,.06,13.048,36.341,2.648,8,2,j+6)
      g.box(u+1.379,24.639,.19,.232,23.486,.779,silver,5)
      g.box(u+1.379,12.907,-.563,.227,.374,2.072,alu)
   }
   stack(g,0,-1.425,36.61,39.32,15.509,1,12)
   for(const t of signs){
      const x=t*9.61
      stack(g,x,-1.406,7.535,36.364,3.938,10,3,7+t)
      g.box(t*7.437,24.71,.14,.291,23.622,.643,white)
      g.box(t*11.46,21.666,-1.327,.211,29.042,.383,alu)
   }
   g.box(0,36.527,.073,15.842,.162,.361,white)
   rainscreen(g,0,42.088,-4.52,11.178,5.173)
 }
}
function portico(b){
 const f=frame(b,-160.497,-185.62,-pi/2-.003)
 for(const s of signs){
    f.box(s*2.302,1.963,.048,.362,3.948,.285,buff,7)
    f.box(s*2.226,1.868,-7.65,.209,3.713,15.473,buff,7)
    f.box(s*2.113,.271,-7.698,.243,.448,15.413,sill,5)
    for(let i=0;i<4;i++){
      const g=f.local(s*2.095,0,-2.098-i*3.671,-s*pi/2)
      smallWindow(g,0,.948,.024,2.034,1.842,2)
    }
 }
 f.box(0,3.823,-7.713,4.671,.246,15.661,limestone,5)
 f.box(0,4.111,.057,4.634,.375,.192,buff,7)
 f.box(0,3.743,.056,4.726,.119,.35,limestone,2)
 for(let j=0;j<5;j++){
    f.box(0,3.683,-1.321-j*3.263,.615,.055,.288,0xf6dfa9,6)
    f.box(0,3.64,-2.147-j*3.02,4.319,.181,.154,sill)
 }
 const gate=f.local(0,0,-15.561)
 curtain(gate,0,1.864,.043,4.469,3.619,4,1,alloy)
 glassEntry(gate,0,.079,.216,2.374,2,{frame:graphite,h:2.375})
}
export function morrisonStreet(b,labels){
 const f=frame(b,-160.439,-198.642,-pi/2-.0031)
 glassEntry(f,0,.066,-.467,2.411,2,{h:2.633,frame:alu})
 for(const s of signs){
    curtain(f,s*1.861,1.454,-.468,1.257,2.774,1,1,alloy)
    f.box(2.635*s,1.59,.376,.217,3.155,1.878,limestone,7)
    for(let j=0;j<2;j++)f.box(s*1.686,2.988,.118+.864*j,.177,.039,.178,0xf7db97,6)
    f.box(s*2.679,3.68,1.495,.124,.477,.298,graphite)
 }
 f.box(0,3.289,.377,5.551,.617,1.983,buff,7)
 f.box(0,3.02,.454,5.447,.067,1.927,sill)
 f.box(0,3.601,1.593,5.467,.167,.384,graphite)
 labels.add(f,0,3.331,1.385,3.682,.316,'M O R R I S O N   H A L L','stone')
 labels.add(f,-1.815,1.795,-.279,.817,.367,'75','stone')
 labels.add(f,-1.815,1.264,-.277,.951,.198,'ST GEORGE ST','stone')
 smallWindow(f,-8.497,.606,.518,4.501,2.306,3)
 f.box(-8.473,3.174,.708,4.945,.189,.887,sill,5)
 for(let i=0;i<2;i++)smallWindow(f,-9.535+i*1.944,4.925,.059,1.35,1.325)
 const g=f.local(6.742,0,-.424)
 curtain(g,0,2.725,.01,2.089,5.063,2,2,alloy)
 for(const s of signs)g.box(s*1.116,2.622,.131,.141,5.314,.411,limestone,7)
 f.box(0,7.327,-.025,22.134,.151,.377,alu)
 f.box(13.76,7.273,-.011,6.527,.158,.354,alu)
 for(const x of [-8.732,-4.157,4.453,9.139,15.193])f.box(x,.284,.026,2.961,.489,.217,sill,5)
 portico(b)
}
export function morrisonDining(b,labels){
 const lawn=frame(b,-96.121,-202.688,pi/2-.003)
 curtain(lawn,0,5.001,0,6.846,9.775,5,2,{...alloy,bar:.132,depth:.238,slab:.573})
 for(const s of signs){
   lawn.box(3.528*s,4.947,.046,.163,9.955,.366,alu)
   lawn.box(3.489*s,4.721,-2.307,.202,9.266,4.516,graphite)
 }
 lawn.box(0,9.977,-.427,7.191,.263,1.58,alu)
 const section=frame(b,-97.924,-186.112,pi/2-.003)
 for(const s of signs)section.box(s*2.867,2.632,.15,.529,5.317,.621,buff,7)
 section.box(0,6.002,.104,6.131,1.854,.593,buff,7)
 glassEntry(section,0,.116,.078,3.639,3,{h:2.786,frame:graphite})
 curtain(section,0,3.963,.087,5.119,2.142,4,1,alloy)
 labels.add(section,0,5.823,.421,4.578,.361,'UNIVERSITY COLLEGE','stone')
 const east=frame(b,-98.435,-194.588,pi/2-.003)
 curtain(east,0,3.486,.167,8.424,6.416,5,2,{...alloy,slab:.221})
 const south=frame(b,-118.497,-182.832,-.003)
 for(let i=0;i<6;i++){
    const x=-12.171+4.841*i
    smallWindow(south,x,.778,.051,4.121,5.344,3)
    south.box(x+2.274,3.514,.091,.461,6.862,.512,buff,7)
 }
 south.box(0,7.004,.069,29.617,.207,.526,copper,8)
 const north=frame(b,-120.194,-209.186,pi-.003)
 for(let i=0;i<7;i++){
   const u=-16.143+i*5.227
   smallWindow(north,u,.838,.205,4.337,5.856,3)
   curtain(north,u,8.662,.11,4.39,2.741,3,1,alloy)
   north.box(u+2.497,5.194,.228,.421,10.216,.434,buff,7)
 }
 north.box(0,10.36,.11,37.748,.244,.431,alu)
 const west=north.local(29.371,0,.176)
 for(let i=0;i<4;i++)smallWindow(west,-6.757+4.172*i,.901,.126,3.225,4.912,2)
}

