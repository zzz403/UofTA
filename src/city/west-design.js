import { frame } from './geometry.js'
import { glassEntry, panel } from './curtain.js'
import { arch, sash } from './masonry.js'
import { lip, wall, sides, paving } from './west-common.js'
import { casement, fan, gable, stairRails } from './west-forms.js'
import { commons665, ramp667, height667 } from './west-north-access.js'

const cream=0xeadfca, white=0xe2dfd4, iron=0x373533, cedar=0x9c805e
const sand=0xb89d7d, stone=0x98765c, ash=0xb4a086, slate=0x494749
const walnut=0x6f482e, grey=0x6e726d, dark=0x413934, copper=0x7b8267
const red=0xa95e49, brick=0x9d5543, paint=0x843c32

function ramp(b,labels){
  const {outer,inner,start,end,south}=ramp667,h=commons665.h
  const y=height667(outer,start)
  b.quad([outer,y,start],[outer,h,end],[inner,h,end],[inner,y,start],cedar,10)
  b.box((outer-471.534)*.5,h*.5,(south+end)*.5,-471.534-outer,h,south-end,cedar,0,10)
  for(const x of [outer,inner]){
    b.quad([x,y,start],[x,.012,start],[x,.012,end],[x,h,end],sand,10)
    const top=x===outer?south:end,wallEnd=-471.754
    for(const t of [.125,.552,.977]){
      b.rod([x,y+t,start],[x,h+t,end],.051,cedar,.051,4,10)
      b.box((x+wallEnd)*.5,h+t,top,wallEnd-x,.086,.085,cedar,0,10)
      if(x===outer)b.box(x,h+t,(end+south)*.5,.089,.087,south-end,cedar,0,10)
    }
    for(let i=0;i<=6;i++){
      const z=start+(end-start)*i/6
      b.box(x,height667(x,z)+.489,z,.096,1.149,.111,cedar,0,10)
    }
    for(let i=1;i<4;i++)b.box(x+(wallEnd-x)*i/3,h+.451,top,.11,1.227,.104,cedar,0,10)
  }
  b.box(outer,h+.443,south,.109,1.287,.089,cedar,0,10)
  b.level=1
  for(let j=1;j<40;j++){
    const z=start+(end-start)*j/40,t=height667(outer,z)
    b.quad([outer,t+.006,z],[inner,t+.006,z],[inner,t+.008,z+.014],[outer,t+.008,z+.014],walnut)
  }
  b.level=0
  const f=frame(b,-473.751,-450.251,-Math.PI*.5)
  f.box(0,1.667,.001,1.122,1.489,.119,white,5)
  for(const s of sides)f.post(s*.58,.058,.024,.038,2.432,grey,.042,6)
  labels.add(f,0,2.123,.074,1.073,.295,'665–669 Spadina')
}

function twinDoors(b,f,labels){
  const {h,w,pad,d,n}=commons665
  const g=f.local(1.329,0,0)
  stairRails(g,h,n,pad,d,w,iron)
  paving(g,0,4.179,2.587,2.136)
  for(const s of sides){
    const x=s*1.375,t=x-s*.449
    panel(f,x,2.712,.061,2.525,3.798,cream,5)
    f.box(t,h+1.193,.119,1.143,2.418,.145,walnut,10)
    for(const j of sides){
      const u=t+j*.242
      panel(f,u,h+1.278,.214,.272,1.334,0x37322a,1)
      f.post(u-s*.156,h+.897,.262,.022,.346,sand,.023,6)
    }
    sash(f,t,h+2.608,.104,1.01,.375,{trim:white,vertical:4,horizontal:2,sill:false})
    casement(b,f,x+s*.716,2.162,.099,.549,1.239,2,white,sand,.629)
    for(const q of sides){
      const a=x+q*1.339
      f.box(a,1.872,.527,.361,2.318,1.129,stone,2)
      lip(f,a,2.781,.616,.484,.184,.645,sand,2)
    }
    arch(f,x,2.844,1.146,1.179,1.214,.21,1.114,stone,13,2)
    for(let i=0;i<13;i++){
      const p=j=>[x+1.317*Math.cos(j*Math.PI/13),2.844+1.326*Math.sin(j*Math.PI/13),1.081]
      const A=p(i),B=p(i+1)
      f.quad(A,B,[B[0],4.655,1.081],[A[0],4.655,1.081],stone,2)
    }
    f.box(x,4.588,.543,2.767,.58,1.136,white,5)
  }
  labels.add(f,0,4.605,1.131,5.34,.478,'Daniels Architecture Commons','stone')
}

function bay(b,f,u){
  f.box(u,2.089,.438,2.933,4.275,1.043,stone,2)
  sash(f,u,2.347,1.021,1.61,1.482,{trim:white,frame:cream,vertical:5,horizontal:3})
  fan(f,u,3.094,1.084,.836,.688,.148,ash,2,11,white)
  for(const [x,z,a,w] of [[0,1.37,0,1.431],[1.123,.992,.731,1.111],[-1.123,.992,-.731,1.111]]){
    const g=f.local(u+x,0,z,a)
    g.box(0,6.937,-.379,w+.049,5.422,.793,white,5)
    sash(g,0,6.115,.038,w-.123,1.772,{trim:white,frame:white,vertical:3,horizontal:3,sill:false})
    casement(b,g,0,8.642,.092,w-.139,.864,3,white,0,.49)
    for(const y of [4.311,5.103,7.113,8.114,9.227])lip(g,0,y,.016,w+.127,.127,.235,cream)
    b.level=1
    for(let j=1;j<6;j++)panel(g,(j/6-.5)*w,7.641,.094,.035,.968,ash)
    b.level=0
  }
  gable(f,u,9.437,1.874,3.536,2.734,6.952,white,white,10,slate)
  f.box(u,9.341,1.094,3.239,.247,1.373,white)
  for(let i=0;i<8;i++)panel(f,u,9.589+i*.31,1.909,3.204-i*.356,.032,ash)
}

export function designCommons(b,labels){
  const f=frame(b,-471.554,-446.721,commons665.a)
  f.box(0,5.071,.014,11.661,10.162,.067,cream,5)
  for(const s of sides)f.box(s*4.264,2.284,.099,3.139,4.531,.188,stone,2)
  f.box(0,6.371,.279,11.681,3.13,.536,cream,5)
  // The centre dormer sits between the two wider white timber bays.
  f.quad([-5.828,7.815,.631],[5.828,7.815,.631],[5.828,11.74,-3.753],[-5.828,11.74,-3.753],slate,4)
  lip(f,0,7.875,.274,11.821,.252,.589,white)
  for(const s of sides){
    bay(b,f,s*4.287)
    sash(f,s*1.437,6.164,.571,.936,1.842,{trim:cream,frame:white,vertical:3,horizontal:4})
  }
  f.box(0,8.528,.023,2.737,1.927,1.106,white,10)
  gable(f,0,9.346,.996,3.115,1.968,4.887,white,white,10,slate)
  casement(b,f,0,8.693,.621,1.591,.948,4,white,cream,.453)
  twinDoors(b,f,labels)
  ramp(b,labels)
}

function oval(f,u,y,r,h){
  const pt=(j,k)=>[u+r*k*Math.cos(j*Math.PI/10),y+h*k*Math.sin(j*Math.PI/10),.302]
  for(let j=0;j<20;j++){
    const A=pt(j,1),B=pt(j+1,1)
    f.tri(A,B,[u,y,.244],dark,12)
    f.quad(A,pt(j,1.177),pt(j+1,1.177),B,sand,5)
  }
}

function birdcage(b,labels){
  const f=frame(b,-471.489,-462.276,commons665.a),w=5.521
  f.box(0,5.052,.05,w,10.157,.126,brick,3)
  f.box(0,2.32,.174,3.854,4.686,.429,red,3)
  f.box(0,1.892,.293,1.617,3.742,.202,walnut,10)
  casement(b,f,0,1.899,.421,1.238,1.926,2,iron,sand,.53)
  for(const s of sides){
    f.post(s*1.577,.055,.992,.165,4.119,red,.167,6,3)
    f.box(s*1.587,.458,.984,.493,.91,.561,stone,2)
    oval(f,s*1.381,8.706,.414,.587)
  }
  f.box(0,4.132,.633,4.592,.293,1.577,ash)
  lip(f,0,4.369,.173,4.749,.197,1.396,stone,2)
  casement(b,f,0,5.759,.201,2.271,1.219,2,iron,sand,.612)
  arch(f,0,6.254,.456,1.314,1.346,.235,.378,stone,13,2)
  for(let j=-1;j<=1;j++)fan(f,j*.714,6.329,.18,.363,j?.44:.924,.057,sand,5,7,dark)
  lip(f,0,9.621,.081,w+.349,.281,.616,ash)
  for(const s of sides){
    f.line([s*2.568,9.823,.536],[s*.652,10.886,.536],.193,stone,.184,5,2)
    f.line([s*2.567,9.996,.554],[s*.657,11.062,.554],.077,copper,.079,5,8)
  }
  f.box(0,10.205,.197,1.119,.691,1.055,stone,2)
  f.post(0,10.542,.235,.374,.56,ash,.571,9,5)
  f.post(0,11.072,.235,.59,.393,sand,.209,9,5)
  f.post(0,11.416,.235,.209,.289,ash,.127,8,5)
  labels.add(f,.022,3.237,.417,.643,.277,'671','stone')
}

function cornerShop(b){
  // Preserve the turn of the red shopfront onto Sussex.
  for(const e of [[-471.451,-471.45,-471.478,-465.004],[-461.871,-471.36,-471.451,-471.45]]){
    const {f,w}=wall(b,...e)
    f.box(w*.5,5.071,.02,w,10.17,.123,red,3)
    f.box(w*.5,1.891,.064,w,3.766,.259,paint,10)
    for(const Y of [3.793,9.77])lip(f,w*.5,Y,.08,w+.209,.318,.482,dark,0)
    const n=w<8?3:4
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n
      casement(b,f,u,6.398,.162,1.197,2.481,1,cream,sand,.617)
      lip(f,u,7.733,.017,1.572,.314,.271,clay,3)
      f.box(u,7.81,.27,.215,.413,.161,cream,5)
      if(w<8&&i===0)glassEntry(f,u,.067,.248,1.238,1,{frame:paint})
      else casement(b,f,u,1.916,.239,w/n-.378,2.062,1,paint,0,.691)
      f.box(u-w*.5/n,1.94,.374,.096,3.484,.146,0xc89454)
    }
    f.box(w*.5,3.415,.378,w-.137,.683,.417,paint,10)
    f.box(w*.5,3.418,.601,w-.428,.089,.071,0xdfaa5a)
  }
}
const clay=0xa95f48

export function designNeighbours(b,labels){
  birdcage(b,labels)
  cornerShop(b)
  const f=frame(b,-471.517,-455.973,commons665.a)
  f.box(0,3.132,.054,7.064,6.244,.139,stone,2)
  f.box(0,7.987,.056,7.073,3.591,.123,cream,5)
  lip(f,0,6.174,.003,7.183,.166,.277,dark,0)
  glassEntry(f,0,.061,.165,1.728,2,{frame:iron})
  for(const s of sides){
    f.box(s*1.118,1.337,.239,.276,2.614,.548,stone,2)
    casement(b,f,s*2.219,2.476,.166,.418,1.403,1,cream,ash,.674)
  }
  fan(f,0,2.618,.184,1.016,1.321,.313,stone,2,15,iron)
  f.box(0,8.337,.192,7.052,2.665,.288,cream,5)
  lip(f,0,10.067,.013,7.154,.193,.311,dark,0)
  for(const seg of [[-455.65,-471.3,-461.871,-471.36],[-455.95,-458.7,-455.65,-471.3],[-436.2,-458.5,-455.95,-458.7],[-449.3,-439.05,-449.2,-446.1],[-448.3,-419,-448.2,-425.25],[-451.4,-425.3,-451.25,-439.05],[-446.45,-402.65,-446.4,-410.25]]){
    const {f,w}=wall(b,...seg),n=Math.ceil(w/3.318)
    for(const y of [2.343,6.253])for(let i=0;i<n;i++)casement(b,f,(i+.5)*w/n,y,.136,1.122,1.812,1,cream,ash,.526)
    lip(f,w*.5,9.995,.018,w+.225,.161,.289,iron,0)
  }
}

// The survey joins all four intervening houses to 655 and 665. Keep a
// shared cornice within each pair, and split the porch and bay rhythms
// where the parcel and 2024 roof imagery place the party walls.
export function spadinaPairs(b){
  for(const [z,w,col,trim,depth] of [[-433.941,13.259,0xa7654f,cream,.802],[-420.296,13.764,0xb17b57,ash,.347]]){
    const f=frame(b,-471.55-.00421*(z+446.72),z,commons665.a)
    const first=z< -430
    f.box(0,5.071,.016,w,10.155,.123,col,3)
    f.box(0,.667,.071,w,1.386,.209,stone,2)
    lip(f,0,1.356,.061,w+.069,.194,.299,ash)
    lip(f,0,8.672,.058,w+.072,.188,.373,trim)
    f.quad([-w*.5,8.662,.501],[w*.5,8.662,.501],[w*.5,12.124,-4.511],[-w*.5,12.124,-4.511],slate,4)
    for(const s of sides){
      const u=(w*.5-2.207)*s,g=f.local(u,0,depth)
      for(const [x,v,a,W] of [[0,0,0,1.943],[1.254,-depth*.5,.982,.976],[-1.254,-depth*.5,-.982,.976]]){
        const p=g.local(x,0,v,a)
        p.box(0,4.452,-.32,W+.105,8.983,.706,col,3)
        casement(b,p,0,.704,.09,W*.676,.622,1,iron,stone)
        for(const y of [3.213,6.781]){
          casement(b,p,0,y,.109,W*.661,2.126,x?1:2,trim,stone,.61)
          lip(p,0,y+1.172,.012,W*.778,.152,.281,first?trim:red,first?5:3)
        }
        for(const y of [4.947,8.477])lip(p,0,y,.018,W+.13,.179,.262,trim)
      }
      gable(g,0,8.852,.326,3.705,2.947,6.076,col,trim,3,slate)
      casement(b,g,0,9.867,.384,1.196,1.209,2,trim,sand,.518)
      const X=s*1.297
      f.box(X,1.448,.103,1.566,2.949,.132,walnut,10)
      casement(b,f,X,1.766,.216,1.041,1.625,2,iron,0,.65)
      fan(f,X,2.932,.192,.795,.668,.191,stone,5,9)
      casement(b,f,X,6.644,.141,1.161,2.317,1,trim,ash,.606)
      f.box(X,4.116,.594,2.439,.214,1.358,first?iron:trim)
      f.post(X+s*1.054,.063,1.127,.069,3.968,trim,.073,6)
      f.post(s*(w*.5-.149),.088,.177,.068,8.499,iron,.068,6)
    }
  }
}
