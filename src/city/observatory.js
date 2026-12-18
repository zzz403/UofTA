// Louis B. Stewart Observatory / Bicentennial House. A small, off-axis
// limestone observatory on Hart House Circle, not the larger building on
// College Street which shares the Stewart name.
import {frame} from './geometry.js'
import {arch} from './masonry.js'
import {band,gable,linedDoor,throat} from './college-craft.js'
import {panel} from './curtain.js'
import {patio,foot,soStair} from './observatory-access.js'

const pi=Math.PI,both=[-1,1]
const stone=0xc9c5bb,base=0xb1aaa1,key=0x716f68,sill=0xd3cfc2,course=0x9e9c94
const chalk=0xe0dcca,coal=0x4d4844,blue=0x204268,iron=0x35393c
const roof=0x72504e,hip=0x503e39,lens=0x263745,rim=0x777577,oak=0x694336
function arcLight(f,u,b,v,w,h,contrast=false){
 const spring=b+h-w*.5,trim=contrast?key:base,t=w*.175
 panel(f,u,(b+spring)*.5,v+.021,w+.143,spring-b+.109,coal)
 panel(f,u,(b+spring)*.5,v+.049,w,spring-b,lens,1)
 throat(f,u,spring,v+.042,w*.5,w*.5,lens,1)
 arch(f,u,spring,v+.135,w*.5,w*.5,t,.134,trim,11,5)
 arch(f,u,spring,v+.101,w*.416,w*.424,w*.062,.062,chalk,7,5)
 for(const s of both){
   f.box(u+s*(w*.5+t*.49),(b+spring)*.5,v+.042,t,spring-b,.152,trim,5)
   panel(f,u+s*w*.447,(b+spring)*.5,v+.085,w*.075,spring-b,chalk)
 }
 f.box(u,b-.089,v+.119,w+2*t+.118,.159,.359,contrast?key:sill,5)
 panel(f,u,b+h*.491,v+.094,.034,h*.975,chalk)
 const rows=h<2?2:4
 for(let i=1;i<=rows;i++)panel(f,u,b+(spring-b)*i/rows,v+.091,w-.038,i===rows?.061:.036,chalk)
}
function quoins(f,u,h,n){
 for(let i=0;i<n;i++){
   const top=h*(i+.5)/n
   f.box(u+(i%2?-.132:.087)*Math.sign(u),top,.062,i%2?.62:.387,h/n-.021,.165,i%3?key:0x8f8b83,5)
 }
}
function tower(f,width,face){
 for(const s of both)quoins(f,s*(width*.5-.166),12.598,26)
 for(const [y,d,h,col] of [[.619,.251,1.248,base],[1.342,.45,.197,sill],[7.144,.399,.343,key],[7.376,.542,.18,course],[12.349,.288,.122,key],[12.791,.624,.231,sill],[12.984,.912,.151,chalk],[13.241,.337,.36,hip]]){
    f.box(0,y,.09,width+d*.588,h,d,col,5)
 }
 for(let i=0;i<15;i++)f.box((i-7)*width/15,12.588,.221,.232,.293,.422,base,5)
 if(face===1)arcLight(f,0,7.942,.063,2.111,3.896,true)
 else for(const i of [-1,0,1])arcLight(f,i*1.667,7.571,.065,1.117,i===0?4.65:4.122,true)
 if(face<3){
    f.box(0,5.996,.082,2.445,1.981,.212,course,5)
    for(const s of both)arcLight(f,.484*s,5.343,.214,.605,1.371,true)
    if(face===0)for(const s of both)arcLight(f,.474*s,1.762,.046,.602,2.591,true)
    if(face===1){
       linedDoor(f,0,.182,.085,1.283,2.516,blue,oak,1)
       f.box(0,2.924,.084,1.512,.217,.361,key,5)
       f.box(0,.099,.279,1.763,.211,.629,base,2)
       f.box(0,3.764,.128,.39,.661,.251,iron)
       f.box(0,3.766,.246,.233,.414,.094,0xffde9d,6)
    }
 }
}
function dome(b){
 const q=frame(b,80.584,-133.037,-.102)
 q.box(0,13.404,0,6.897,.14,7.243,hip)
 q.post(0,13.428,0,2.465,.421,coal,2.41,28)
 q.post(0,13.787,0,2.527,.189,rim,2.482,28)
 // A ribbed white shutter housing on a round drum. It is separate from
 // the roof and casts its own shadow across the cornice.
 const count=28
 const point=(i,j,d=0)=>{
   const a=i*2*pi/count,polar=j*pi/14
   const r=(2.425+d)*Math.cos(polar)
   return [Math.sin(a)*r,13.932+(1.969+d)*Math.sin(polar),Math.cos(a)*r]
 }
 for(let i=0;i<count;i++){
   for(let j=0;j<7;j++){
     const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1)
     const hex=i%3===0?0xc4c6c4:0xd5d4cc
     if(j===6)q.tri(A,B,D,hex)
     else q.quad(A,B,C,D,hex)
     if(i%2===0)q.quad(point(i-.058,j,.034),point(i+.058,j,.034),point(i+.058,j+1,.034),point(i-.058,j+1,.034),sill)
   }
 }
 for(let i=0;i<14;i++){
    const point=j=>[2.434*Math.cos(j*pi/14),13.988+2.087*Math.sin(j*pi/14)]
    const [x,y]=point(i),[u,h]=point(i+1)
    q.quad([x,y,-.309],[x,y,.309],[u,h,.309],[u,h,-.309],0xe0dfd4)
    for(const s of both)band(q,x,y,u,h,s*.327,.164,.071,rim)
 }
}
function pitchedRoof(b){
 const A=[79.09,6.293,-148.063],B=[93.22,6.293,-146.812],C=[91.532,6.293,-128.897],D=[77.596,6.293,-129.956]
 const P=[85.822,8.664,-142.283],Q=[85.328,8.664,-136.299]
 b.triangle(A,P,B,roof,4)
 b.quad(B,P,Q,C,roof,4)
 b.triangle(C,Q,D,roof,4)
 b.quad(D,Q,P,A,roof,4)
 for(const [x,y] of [[A,P],[B,P],[C,Q],[D,Q],[P,Q]])b.rod(x,y,.073,hip,.073,7)
 const g=frame(b,97.264,-132.104,pi/2-.3387)
 gable(g,0,4.721,.142,5.906,1.096,7.161,base,roof,chalk,5)
 for(const u of [-1.803,-.593,.593,1.803])arcLight(g,u,1.122,.229,.746,2.715)
 g.box(0,.449,.112,5.907,.929,.438,key,2)
}
function eave(f,w){
 f.box(0,6.099,.038,w,.294,.447,chalk,5)
 f.box(0,6.268,.106,w+.372,.127,.693,hip)
 f.box(0,1.243,.036,w,.192,.273,sill,5)
 f.box(0,.616,.026,w,1.216,.121,base,5)
 for(let i=.229;i<w;i+=.427)f.box(i-w/2,5.949,.186,.138,.235,.284,key)
}
function westPortal(f,labels){
 const {h}=soStair
 for(const s of both){
    const x=1.893*s
    f.box(x,3.583,.617,.422,4.854,1.29,stone,5)
    f.box(x,2.031,.673,.538,1.734,1.346,base,2)
    f.box(x,3.782,.659,.692,.2,1.442,key,2)
    f.box(x,5.911,.656,.649,.194,1.52,chalk,5)
    f.box(x,6.181,.993,.166,.546,.176,oak,10)
    for(let j=0;j<3;j++)arcLight(f,s*(2.741+j*1.043),1.907,.089,.699,3.519)
 }
 f.box(0,5.846,.651,4.087,.459,1.215,stone,5)
 gable(f,0,6.031,1.289,4.295,1.218,4.624,stone,roof,chalk,5)
 f.box(0,6.842,1.567,.167,.661,.124,oak,10)
 f.box(0,6.712,1.57,.089,.291,.162,base,2)
 f.box(0,5.119,.191,3.788,1.517,.187,stone,5)
 linedDoor(f,0,h,.183,2.031,2.651,blue,0xb7a375)
 const spring=h+2.679
 throat(f,0,spring,.223,1.094,1.02,lens,1)
 arch(f,0,spring,.409,1.086,1.047,.236,.319,key,19,2)
 for(const s of both){
   f.box(s*1.196,h+1.354,.194,.228,2.699,.314,key,2)
   f.box(s*1.446,2.91,.394,.228,.508,.194,iron)
   f.box(s*1.446,2.919,.512,.149,.294,.062,0xe4d2a2,6)
 }
 for(let j=1;j<=7;j++){
    const a=pi*j/8
    f.line([0,spring,.261],[1.052*Math.cos(a),spring+.994*Math.sin(a),.261],.021,key)
 }
 labels.add(f,0,5.406,.299,2.991,.273,'BICENTENNIAL HOUSE','stone')
 labels.add(f,-1.882,2.611,1.371,.47,.313,'12','stone')
}
export function stewartObservatory(b,labels){
 const west=frame(b,79.011,-142.144,-pi*.5-.0891)
 eave(west,11.213)
 westPortal(west,labels)
 for(const [x,z,a,w,n] of [[86.181,-147.051,pi-.086,13.438,6],[92.372,-141.526,pi/2-.093,9.657,4],[87.278,-129.61,-.065,7.722,3]]){
    const g=frame(b,x,z,a)
    eave(g,w)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*w
      arcLight(g,u,1.883,.073,.992,3.482)
      panel(g,u,.779,.139,.807,.464,lens,1)
      g.box(u,1.061,.148,1.015,.118,.237,course,5)
    }
    for(const s of both)quoins(g,s*(w*.5-.213),5.912,13)
 }
 for(const [x,z,a,w,d] of [[77.459,-133.332,-pi/2-.1115,6.758,0],[80.246,-129.673,-.095,6.388,1],[83.744,-132.651,pi/2-.106,6.491,2],[80.983,-136.287,pi-.133,6.308,3]]){
    tower(frame(b,x,z,a),w,d)
 }
 pitchedRoof(b)
 dome(b)
}
export function observatoryCourt(b){
 const {x,z,a,h,pad,w,n,d}=soStair
 const f=frame(b,x,z,a)
 const at=([x,z],y=h)=>[x,y,z]
 for(let i=2;i<patio.length;i++)b.triangle(at(patio[0]),at(patio[i-1]),at(patio[i]),0xb2aa9e,11)
 b.quad(at(patio[2]),at(foot[0],.064),at(foot[1],.064),at(patio[3]),0xb7b3ab,11)
 const curtain=(p,q,top=h,low=h)=>b.quad(at(p,.01),at(q,.01),at(q,low),at(p,top),base,2)

 curtain(patio[2],foot[0],h,.068)
 curtain(patio[3],foot[1],h,.068)
 for(const [p,q] of [[patio[4],patio[0]],[patio[1],patio[2]]]){
   curtain(p,q)
   b.rod(at(p,h+.12),at(q,h+.12),.154,course,.154,6)
 }
 for(const s of both){
   const u=s*(w*.5-.039)
   const v=pad+n*d
   for(const dx of [-.176,.176]){
     const x=u+dx
     f.quad([x,.031,0],[x,.031,v],[x,.941,v],[x,h+.941,pad],base,2)
     f.tri([x,.031,0],[x,h+.941,pad],[x,h+.941,0],base,2)
   }
   f.box(u,1.064,pad*.5,.358,2.167,pad,stone,2)
   f.box(u,.474,v,.361,.913,.142,stone,2)
   f.box(u,h+.927,pad*.5,.442,.138,pad+.048,sill,5)
   f.quad([u-.226,h+.997,pad],[u+.226,h+.997,pad],[u+.226,1.013,v],[u-.226,1.013,v],sill,5)
   f.line([u-.205*s,h+.828,0],[u-.205*s,h+.828,pad],.032,iron)
   f.line([u-.205*s,h+.828,pad],[u-.205*s,.901,v],.034,iron)
 }
 const mid=[(patio[2][0]+foot[0][0])*.5,(patio[2][1]+foot[0][1])*.5]
 b.rod(at(patio[2],h+.77),at(foot[0],.838),.034,iron,.034,6)
 for(const [p,y] of [[patio[2],h],[mid,h*.5+.046],[foot[0],.04]])b.rod(at(p,y),at(p,y+.802),.034,iron,.034,6)
}

