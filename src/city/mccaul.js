// McCaul Street opposite Health Sciences. The long elevations face east,
// including BOTH Communications House stair lobbies (2016 floor plans).
import {frame} from './geometry.js'
import {curtain,glassEntry,panel} from './curtain.js'
import {light} from './college-craft.js'
const edge=0x464845,lead=0x555652,cream=0xe0d1af,limestone=0xc3bca9,terra=0xa8533e
const iron=0x383736,buff=0xd8d0b8,aluminium=0xb4b5ae,clay=0x86483c,gasket=0x3a3734
const both=[-1,1]
function twoStoreys(f,u,z,w,cols,cellar=true){
 for(const y of [3.108,6.729]){
   light(f,u,y,z,w,1.787,{trim:cream,ink:gasket,t:.092,glass:0x394449,cols,rows:3,stone:limestone,cap:0})
   for(let j=0;j<=cols;j++)f.box(u+(j/cols-.5)*w,y,z+.083,j===cols||!j?.085:.061,1.955,.087,cream)
 }
 if(cellar)light(f,u,.559,z+.091,w,.864,{cols,rows:1,stone:0,trim:buff,ink:gasket,t:.082,glass:0x394142})
}
function duct(f,u,z,h,w){
 f.box(u,h+.387,z,w,.801,1.687,0x9fa29f,5)
 f.box(u,h+.813,z,w+.124,.116,1.795,aluminium)
 f.box(u,h+.062,z,w+.188,.143,1.846,edge)
 for(let j=0;j<Math.round(w/1.65);j++){
   const x=u-w*.5+.942+j*1.536
   f.post(x,h+.87,z,.657,.105,edge,.657,10)
   f.post(x,h+.974,z,.463,.02,0x252b2f,.463,10)
 }
}
function intercom(f,u,z){
 f.box(u,1.246,z+.054,.172,.303,.105,iron)
 panel(f,u,1.33,z+.114,.107,.045,0x9eb99c)
 f.box(u,1.219,z+.111,.051,.049,.023,aluminium)
}
export function communications(b,labels){
 const x=32.45,z=342.35
 const roof=frame(b,x,z)
 const faces=[frame(b,x,322.8,Math.PI),frame(b,x,361.9),frame(b,38.3,z,Math.PI/2),frame(b,26.6,z,-Math.PI/2)]
 faces.forEach((f,i)=>{
   const w=i<2?11.7:39.1
   f.box(0,9.084,0,w+.082,.213,.155,clay,3)
   f.box(0,9.239,0,w+.178,.118,.277,edge)
   f.box(0,8.872,.053,w,.143,.143,terra,3)
   f.box(0,.55,.006,w+.022,1.113,.169,limestone,5)
   f.box(0,1.131,.033,w+.028,.137,.219,0xb7ae9d,5)
   if(i===0){
     for(let j=-1.5;j<2;j++){
       twoStoreys(f,j*2.663,.048,1.734,2,false)
       light(f,j*2.663,.535,.13,2.566,.812,{trim:cream,t:.062,stone:0,cols:4,rows:1})
     }
   }else if(i===1){
     for(const u of [-4.611,-3.139,-.589,1.592,3.59])twoStoreys(f,u,.061,1.074,1)
     f.box(-4.471,4.582,.046,.095,9.169,.131,edge)
   }else if(i===2){
     for(const u of [-17.857,-15.24,-12.538,-5.406,-2.37,1.626,4.819,11.94,14.372,17.086])twoStoreys(f,u,.044,1.544,2)
     for(const s of both){
       const u=s*8.236
       // Glazing follows the intermediate landings, half a storey below
       // each of the office window rows. The six steps are inside.
       f.box(u,3.841,.09,2.709,7.615,.163,0x564036,3)
       for(const y of [4.097,6.471])light(f,u,y,.203,1.928,2.021,{stone:0,trim:buff,cols:3,rows:3,t:.071})
       glassEntry(f,u,.076,.205,1.912,2,{frame:edge,mat:aluminium})
       curtain(f,u,2.617,.194,1.959,.491,3,1,{frame:buff,bar:.047})
       f.box(u,2.969,.49,2.645,.164,1.185,edge)
       f.box(u,2.853,.877,.413,.062,.189,0xffdb9d,6)
       intercom(f,u+1.181,.192)
       labels.add(f,u-1.839,1.711,.127,.848,.464,s>0?'167  COLLEGE':'167','campus')
     }
   }else{
     for(const u of [-17.535,-14.246,-11.38])twoStoreys(f,u,.048,1.517,2)
     for(const u of [-4.95,5.357,15.037])twoStoreys(f,u,.048,8.757,8)
   }
 })
 // Long run of rooftop equipment and the two returns along the alley.
 roof.box(.775,9.29,1.591,1.166,.529,24.579,aluminium)
 for(const v of [-15.038,14.143,-1.521])duct(roof,0,v,9.02,5.96)
 for(let j=0;j<6;j++)roof.box(-1.727,9.347,-8.484+3.533*j,3.715,.526,.881,limestone,5)
}
function vent(f,x,y,z){
 f.box(x,y,z+.237,.796,.44,.449,0xb8b4a8,5)
 for(let j=0;j<4;j++)panel(f,x,y-.119+j*.076,z+.471,.668,.043,edge)
}
function strip(f,u,y,w,n,level,air,front=false){
 const pane=(w-.12)/n
 panel(f,u,y,.04,w+.226,2.028,iron)
 panel(f,u,y,.066,w,1.924,0x424e55,14)
 f.box(u,y-.982,.095,w+.182,.103,.279,limestone,5)
 f.box(u,y+.989,.084,w+.158,.113,.203,gasket)
 for(let j=0;j<n;j++){
   const x=u+pane*(j-(n-1)*.5)
   if((level*11+j*7+Math.round(Math.abs(u)*11))%9<3){
     const t=.442+((level*5+j*7)%7)*.17
     panel(f,x,y+.952-t*.5,.089,pane-.028,t,0x928b7e,5)
   }
   if(front&&j===air)vent(f,x,y-.606,.14)
 }
 for(let j=0;j<=n;j++)f.box(u+(j-n*.5)*pane,y,.104,.068,1.92,.095,aluminium)
 for(const off of [-.917,-.307,.917])f.box(u,y+off,.106,w,.076,.108,aluminium)
}
function streetLobby(f,u,labels,secondary=false){
 const w=secondary?2.513:3.681
 panel(f,u,1.764,.179,w,3.356,gasket)
 glassEntry(f,u,.071,.241,1.839,2,{frame:iron,mat:lead,h:2.396})
 curtain(f,u,2.93,.219,w-.29,.837,2,1,{frame:iron,bar:.078})
 for(const s of both){
    f.box(u+s*(w/2-.05),1.701,.201,.245,3.401,.362,secondary?limestone:terra,secondary?5:3)
    if(!secondary)light(f,u+s*1.273,1.27,.23,.528,2.327,{cols:1,rows:1,stone:0,trim:iron})
 }
 f.box(u,3.512,.429,w+.651,.305,1.027,iron)
 f.box(u,3.39,.817,.631,.085,.217,0xfde5a2,6)
 intercom(f,u+1.094,.311)
 if(secondary)labels.add(f,u,3.516,.964,1.184,.257,'256','stone')
 else labels.add(f,u,2.93,.387,2.086,.357,'254  McCAUL  ST','campus')
}
export function mccaulStreet(b,labels){
 const f=frame(b,38.55,378.7,Math.PI/2)
 f.box(0,.383,.019,24.301,.838,.194,clay,3)
 f.box(0,18.411,.028,24.441,.168,.389,iron)
 for(const s of both){
   f.box(11.86*s,9.331,.064,.557,18.394,.147,terra,3)
   f.box(10.806*s,9.225,.145,.139,18.072,.215,lead)
 }
 for(let i=0;i<4;i++){
   const y=5.271+i*3.579
   strip(f,-9.208,y,1.562,1,i,-1,true)
   strip(f,-2.377,y,6.48,3,i,[2,2,-1,0][i],true)
   strip(f,6.201,y,6.694,3,i,[-1,-1,-1,2][i],true)
 }
 for(const [u,w] of [[-4.027,3.025],[6.201,6.703]]){
   curtain(f,u,1.781,.129,w,3.146,Math.round(w/1.724),1,{frame:iron,bar:.094,slab:.372})
   f.box(u,3.538,.228,w+.375,.352,.526,iron)
   f.box(u,.192,.215,w+.11,.36,.442,lead,5)
 }
 streetLobby(f,-.248,labels)
 streetLobby(f,-8.986,labels,true)
 for(const z of [-11.464,11.455])f.post(z,0,.508,.088,1.114,0xe5b24d,.088,8)
 const roof=frame(b,19.371,375.917)
 duct(roof,-9.351,-1.94,18.51,5.967)
 duct(roof,5.174,-1.354,18.51,4.269)
 roof.box(-2.194,18.911,-1.564,9.526,.717,1.057,aluminium)
 for(let j=0;j<7;j++)roof.box(j*4.316-12.951,18.609,6.781,.264,.221,1.533,lead)
}
export function mccaulLaneway(b){
 for(const [x,z,angle,w,n] of [[20.87,366.575,Math.PI+.0014,35.35,5],[15.534,384.875,.0016,30.21,4],[34.575,390.85,0,7.95,1],[.404,378.819,-Math.PI/2,12.171,2]]){
    const f=frame(b,x,z,angle)
    const pitch=(w-1.083)/n
    f.box(0,18.427,0,w+.078,.201,.378,lead)
    for(let j=0;j<n;j++){
       const u=pitch*(j-(n-1)*.5)
       for(let i=0;i<4;i++)strip(f,u,5.271+3.579*i,pitch*.705,pitch>5?3:2,i,-1)
       if(j===1)glassEntry(f,u,.061,.081,1.947,2,{frame:iron})
       else if((j+n)%2===0)curtain(f,u,1.705,.059,pitch*.799,2.788,3,1,{frame:iron})
       f.box(u+pitch*.415,9.056,.025,.428,18.216,.137,terra,3)
    }
 }
}
