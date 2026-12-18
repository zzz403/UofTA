// 79 St George. Rounded red-brick bay, painted timber veranda and
// hooded dormers on the house; the taller college wing is behind it.
import {frame} from './geometry.js'
import {band,flue,gable,light,linedDoor,throat} from './college-craft.js'
import {panel} from './curtain.js'
import {unionStair} from './central-access.js'
const pi=Math.PI,signs=[-1,1]
const red=0x984e40,blend=0x874335,grout=0xae9173,white=0xe2dac8
const ecru=0xc9bead,slate=0x505559,iron=0x373c3d,soil=0x786b58,smoke=0x303738
const sash={cols:1,rows:2,t:.082,trim:white,cap:.074,stone:ecru,glass:0x364042}
function bay(f){
 const x=4.515,r=2.224
 const arc=(radius,a,y)=>[x+radius*Math.sin(a),y,radius*Math.cos(a)-.382]
 for(let k=0;k<17;k++){
   const a=(k/17-.5)*2.809,t=((k+1)/17-.5)*2.809
   for(const [bot,top,R,col,tag] of [[.092,7.278,r,red,3],[.128,.697,r+.052,grout,2],[3.517,3.935,r+.102,ecru,5],[3.935,4.042,r+.169,white,5],[7.004,7.296,r+.101,ecru,5],[7.274,7.438,r+.213,white,5]]){
      f.quad(arc(R,a,bot),arc(R,t,bot),arc(R,t,top),arc(R,a,top),col,tag)
   }
   f.tri(arc(r+.179,a,7.364),arc(r+.179,t,7.364),[x,7.623,-1.053],slate,4)
 }
 for(const a of [-.857,-.299,.299,.857]){
   const [u,,z]=arc(r,a,0),g=f.local(u,0,z,a)
   for(const y of [2.234,5.632])light(g,0,y,.03,.997,2.009,sash)
 }
}
function dormer(f,x,y,z,w){
 f.box(x,y+.674,z-.902,w,1.374,1.963,ecru,5)
 light(f,x,y+.624,z+.09,w-.268,1.106,{...sash,cols:2,rows:2})
 throat(f,x,y+1.332,z+.126,w*.5+.047,.55,white,5)
 for(let k=0;k<12;k++){
   const ang=i=>pi*i/12,pt=(i,t)=>[x+(w*.5+.128)*Math.cos(ang(i)),y+1.328+.633*Math.sin(ang(i)),t]
   f.quad(pt(k,z+.182),pt(k+1,z+.182),pt(k+1,z-2.513),pt(k,z-2.513),slate,4)
   band(f,pt(k,z)[0],pt(k,z)[1],pt(k+1,z)[0],pt(k+1,z)[1],z+.213,.134,.235,white)
 }
}
function porch(f,labels){
 const {h,w,pad}=unionStair
 f.box(0,h+1.435,.027,4.157,2.942,.107,0x5a3c37,3)
 linedDoor(f,0,h,.098,1.945,2.346,0x623622,0xa48c68)
 light(f,0,h+2.596,.11,2.041,.397,{...sash,cols:5,rows:1})
 for(const s of signs){
   for(const q of [-1,1]){
     const x=s*(w*.5-.191)+.087*q
     f.box(x,2.178,pad-.189,.146,2.912,.211,white)
     f.box(x,1.056,pad-.189,.173,.628,.263,ecru)
     f.box(x,5.352,pad-.123,.154,3.053,.238,white)
   }
   f.box(s*1.839,4.568,1.364,.118,1.304,2.677,smoke)
   for(let k=0;k<12;k++)f.box(s*1.888,4.027+k*.091,1.356,.086,.051,2.641,white)
 }
 for(const y of [3.752,6.985]){
   f.box(0,y,1.412,4.293,.392,2.897,ecru,5)
   f.box(0,y+.182,1.381,4.465,.09,3.059,white,5)
   f.box(0,y-.156,2.804,4.394,.086,.263,white,5)
 }
 f.box(0,4.537,2.628,3.787,1.217,.055,smoke)
 for(let k=0;k<12;k++)f.box(0,4.025+.091*k,2.673,3.812,.044,.093,white)
 for(let k=-3;k<=3;k++)f.box(k*.571,6.654,1.495,.104,.297,3.185,white)
 f.box(0,5.133,2.657,3.904,.093,.181,ecru)
 f.box(0,3.514,1.289,.326,.125,.326,0xf5dbb1,6)
 labels.add(f,0,3.732,2.886,2.888,.249,'UNIVERSITY COLLEGE UNION','stone')
 labels.add(f,-1.495,2.19,.163,.539,.338,'79','stone')
}
export function unionHouse(b,labels){
 const {x,z,a}=unionStair
 const f=frame(b,x,z,a)
 porch(f,labels)
 bay(f)
 f.box(3.961,3.794,.072,14.784,.401,.254,white,5)
 f.box(3.961,.364,.064,14.795,.566,.227,grout,2)
 f.box(3.961,7.431,.071,14.961,.321,.457,white)
 for(const u of [-2.617,0,7.94,9.737]){
   const ys=u===0?[5.506]:[2.215,5.544]
   for(const y of ys)light(f,u,y,.079,u===0?1.847:1.087,1.989,u===0?{...sash,cols:2}:sash)
 }
 // The original roof has a pair of rounded half dormers on the street.
 for(const s of signs){
   const u=3.866+7.708*s
   f.quad([u,7.422,.563],[u,7.422,-23.715],[3.866,11.576,-17.953],[3.866,11.576,-4.18],slate,4)
 }
 f.tri([-3.843,7.428,.563],[11.581,7.428,.563],[3.866,11.576,-4.18],slate,4)
 f.tri([-3.843,7.428,-23.714],[11.581,7.428,-23.714],[3.866,11.576,-17.953],slate,4)
 dormer(f,-.027,7.434,-.086,2.398)
 dormer(f,4.371,7.424,-.11,2.349)
 flue(f,1.336,9.15,-12.135,.981,3.069,.783,red,blend)
 const south=frame(b,-151.868,-220.937)
 gable(south,0,7.435,0,11.959,4.011,5.74,red,slate,white)
 for(let i=-1;i<=1;i++){
   for(const y of [2.206,5.631])light(south,i*3.595,y,.028,1.548,1.965,{...sash,cols:2})
 }
 light(south,0,8.898,.047,1.413,1.756,{...sash,cols:2})
 for(const g of [south,frame(b,-145.885,-235.605,pi)]){
   for(const y of [.442,3.802,7.34])g.box(0,y,.061,11.937,.273,.276,ecru,5)
 }
 const side=frame(b,-145.937,-235.61,pi)
 for(let i=-3;i<=3;i++)for(const y of [2.102,5.56])light(side,i*3.291,y,.043,1.536,2.091,{...sash,cols:2})
 const link=frame(b,-140.021,-223.592)
 for(let i=-1;i<=1;i++)for(const y of [2.311,5.493])light(link,i*3.566,y,.037,1.412,1.987,{...sash,cols:2})
 for(const u of [-8.529,-5.673,-2.917])dormer(link,u+5.271,7.448,-1.123,1.747)
}
export function unionRooms(b){
 const main=frame(b,-121.152,-218.014)
 main.box(0,9.172,-10.399,26.11,3.53,20.919,0x815344,3)
 main.box(0,11.204,-10.41,26.538,.261,21.337,soil,5)
 main.box(0,11.109,-10.436,26.176,.449,20.953,ecru,5)
 main.box(.703,12.162,-12.555,15.391,1.884,9.243,grout,2)
 main.box(.713,13.199,-12.581,15.692,.187,9.559,iron)
 const parts=[[main,26.159,8],[frame(b,-108.095,-228.407,pi/2),20.876,6],[frame(b,-134.204,-228.439,-pi/2),20.84,6]]
 for(const [g,w,n] of parts){
    g.box(0,.346,.141,w,.54,.337,grout,2)
    for(const y of [3.877,7.381,10.808])g.box(0,y,.102,w,.198,.318,ecru,5)
    for(let i=0;i<n;i++){
       const u=w*((i+.5)/n-.5)
       if(n===6&&g===parts[2][0]&&i>0&&i<5)continue
       for(const y of [2.175,5.638,9.203]){
          if(i===4&&n===8&&y<3)linedDoor(g,u,.096,.09,1.75,2.562)
          else light(g,u,y,.074,1.379,2.161,{...sash,cols:2,rows:4})
       }
    }
 }
}

