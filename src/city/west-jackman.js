import { frame } from './geometry.js'
import { curtain, glassEntry, panel, parapet } from './curtain.js'
import { arch, sash, limestone } from './masonry.js'
import { wall, sides, lip, light, paving } from './west-common.js'
import { casement, fan, stairRails } from './west-forms.js'
import { mccain,mccarthy } from './west-north-access.js'

const pearl=0xd5d3cc, steel=0x979da0, bronze=0x615348, smoke=0x37474f
const brick=0xa95744, edge=0xe8dfc9, zinc=0x65605b, slate=0x6b6258
const ivy=0x516d42, patina=0x4f7a68, gold=0xb1b84e, charcoal=0x373b3d
const wood=0x613b2e, stone=0xc1b4a5
const turn=Math.PI/2

export function jackmanStyle(x,y,z,nx,nz){
  if(x> -534.93&&z> -1082.007)return 24
  if(x> -535.117&&z< -1082)return Math.abs(nx)>.8?21:24
  if(x> -569.734)return y>10||Math.abs(nx)>.926?14:24
  if(x<= -605||z> -1087.47||z< -1103.38)return 24
  return 0
}

// Two retained houses address different streets. The short stair on
// Spadina rises to the new pavilion and the adjoining art studio.
function planters(b,x,z,w,d){
  b.box(x,.564,z,w,1.128,d,stone,0,15)
  b.box(x,1.133,z,w+.081,.113,d+.082,pearl,0,5)
  b.box(x,1.14,z,w-.227,.13,d-.214,0x4a3a31)
  const n=Math.ceil(d/1.171),cols=Math.ceil(w/1.038)
  for(let j=0;j<n;j++)for(let i=0;i<cols;i++){
    const t=(j*13+i*31)%17
    const X=x+w*((i+.5)/cols-.5),Z=z+d*((j+.5)/n-.5)
    const r=.456+.006*t
    b.pillar(X,Z,1.144,.271+t*.014,r, t<5?ivy:t<10?0x657341:0x4e6432,r*.613,6,9)
    b.level=1
    for(let k=0;k<10;k++){
      const a=k*2.41+t,dx=r*.831*Math.sin(a),dz=r*.831*Math.cos(a)
      const h=1.407+.018*t+.161*((k*5+t)%7)/7
      b.triangle([X+dx,1.196,Z+dz],[X+dx*.604,h,Z+dz*.915],[X+dx*.518-.427*dz,1.248,Z+dz*.613+.542*dx],k%3===1?0x798447:ivy,9)
    }
    b.level=0
  }
}

function terrace(b,labels){
  const {x,z,w,a,h,pad,d,n}=mccain
  const f=frame(b,x,z,a)
  for(const u of [-w*.5+.182,.753,w*.5-.182]){
    const A=[u,h+.897,pad-.116],B=[u,h+.897,pad+d*.46],C=[u,.986,pad+(n+.46)*d],D=[u,.986,pad+(n+.46)*d+.29]
    for(const p of [A,B,C])f.post(p[0],p[1]-1.169,p[2],.03,1.167,steel,.03,6)
    for(const [p,q] of [[A,B],[B,C],[C,D]])f.line(p,q,.039,steel,.039,7)
  }
  f.box(w*.5+.107,h*.5,pad*.5,.213,h+.107,pad,stone,5)
  f.box(w*.5+.097,h+.892,pad*.5,.081,.071,pad+.053,steel)
  for(let j=0;j<=5;j++)f.post(w*.5+.084,h,pad*j/5,.027,.913,steel,.027,6)
  f.box(-5.932,h*.5,pad*.5,5.364,h,pad+.036,stone,11)
  f.box(-10.795,h*.5,6.314,4.388,h,2.673,stone,11)
  f.box(-7.99,h+.113,pad+.006,9.685,.253,.219,pearl,5)
  f.box(-7.946,h+.974,pad-.057,9.682,.067,.059,steel)
  for(let j=0;j<=6;j++)f.post(-3.192-j*1.601,h+.222,pad-.057,.026,.784,steel,.026,6)
  planters(b,-521.963,-1081.915,2.931,9.665)
  planters(b,-524.736,-1074.438,2.589,5.443)
  paving(f,-.996,pad+n*d+1.405,8.864,3.239,0xb7ae9e)
  f.box(-3.925,h+.472,pad+1.181,.732,1.197,.221,steel,5)
  labels.add(f,-3.925,h+.696,pad+1.305,.71,.344,'JICS')
}

// A green return on a two-storey box window gives the studio its deep
// horizontal slot. Thin pale fins continue above and below the opening.
export function mccainPavilion(b,labels){
  terrace(b,labels)
  const east=wall(b,-531.1,-1083.6,-531,-1093.95)
  const {f,w}=east
  const v=1.162
  curtain(f,w*.5,2.473,.039,w,2.677,9,1,{frame:steel,glass:0x4d5b5e,bar:.083})
  const door=5.77
  glassEntry(f,door,mccain.h,.206,2.163,2,{frame:pearl,h:2.353,glass:0x33464d})
  f.box(3.116,2.842,.147,2.496,.53,.154,charcoal)
  labels.add(f,3.116,2.842,.235,2.413,.467,'Jackman Institute')
  labels.add(f,door,3.68,.179,1.231,.228,'58','stone')
  f.box(w*.5,3.918,v*.5,w+.192,.243,v+.791,pearl,5)
  for(const u of [.533,2.058,7.726,9.014]){
    f.post(u,mccain.h,.747,.081,2.711,pearl,.081,8)
    light(f,u+.164,3.793,v+.113,.223)
  }
  curtain(f,w*.5,6.713,v,w,5.396,15,2,{frame:pearl,glass:0x64787b,bar:.069,depth:.293})
  for(const y of [4.914,7.271,8.546])panel(f,w*.5,y,v+.058,w,.073,steel)
  for(const s of sides){
    const g=f.local(w*.5*(1+s),0,v*.5,s*turn)
    curtain(g,0,6.725,0,v,5.447,2,2,{frame:pearl,glass:0x526469,bar:.069})
  }
  f.box(w*.5,9.509,v*.5,w+.267,.231,v+.786,pearl,5)
  const X=6.367,W=8.092,Y=6.391,H=2.313
  curtain(f,X,Y,v+.363,W,H,8,1,{frame:charcoal,glass:0x32464c,bar:.067})
  for(const sign of sides){
    f.box(X,Y+sign*H*.5,v+.267,W+.128,.171,1.057,pearl,5)
    f.box(X,Y+sign*(H*.5-.101),v+.525,W+.086,.053,.427,gold)
    f.box(X+sign*W*.5,Y,v+.264,.152,H,1.082,pearl,5)
    f.box(X+sign*(W*.5-.097),Y,v+.521,.051,H-.119,.444,gold)
  }
  const flank=wall(b,-531,-1093.95,-545.15,-1094.1)
  lip(flank.f,flank.w*.5,9.471,.023,flank.w,.193,.342,zinc)
  for(let i=0;i<4;i++){
    const u=1.783+i*3.431
    casement(b,flank.f,u,2.461,.059,1.829,1.808,2,bronze)
  }
  // Two dark steps of mechanical enclosure are visible behind the old gable.
  const tower=wall(b,-534.81,-1081.607,-534.705,-1090)
  tower.f.box(tower.w*.5,11.169,-3.87,tower.w,3.378,7.793,zinc,16)
  tower.f.box(1.934,13.238,-4.018,3.878,.983,6.814,zinc,16)
  for(const y of [12.842,13.718])lip(tower.f,y<13?4.206:1.938,y,y<13?0:-.584,y<13?8.521:3.917,.126,.166,steel)
}

function bay(f,u,bottom,h,glassY){
  const w=3.261,v=.911
  f.box(u,bottom+h*.5,.291,w,h,.667,brick,3)
  const mid=1.844
  f.box(u,bottom+h*.5,v*.5,mid,h,v,brick,3)
  sash(f,u,glassY,v+.015,mid-.114,1.811,{trim:edge,vertical:2,horizontal:2,frame:edge})
  for(const s of sides){
    const x=u+s*(w*.25+mid*.25),z=.495
    const g=f.local(x,0,z,s*.851)
    g.box(0,bottom+h*.5,-.109,1.125,h,.294,brick,3)
    sash(g,0,glassY,.048,.82,1.778,{trim:edge,vertical:1,horizontal:2,frame:edge})
    g.box(0,bottom+h,.021,1.224,.144,.306,patina,8)
  }
  f.box(u,bottom+h,v-.026,mid+.238,.156,.361,patina,8)
}

function pitchedRoof(f,w){
  const y=7.556,z=-3.409,high=10.824
  const a=-.169,c=w+.17
  for(const v of [.459,-7.813]){
    f.quad([a,y,v],[c,y,v],[c,high,z],[a,high,z],slate,4)
    f.box(w*.5,y-.056,v,w+.529,.193,.241,patina,8)
    for(const u of [0,w])f.line([u,y,v],[u,high,z],.094,brick,.094,4,3)
  }
  for(const u of [0,w]){
    f.tri([u,y,.447],[u,y,-7.811],[u,high,z],brick,3)
    f.box(u,9.628,-2.354,.492,3.495,1.652,brick,3)
    f.box(u,11.414,-2.354,.584,.139,1.784,limestone,5)
  }
  f.box(w*.5,high,z,w+.328,.143,.186,slate,4)
  const M=w*.5
  f.box(M,8.411,-1.216,3.776,1.633,2.116,brick,3)
  sash(f,M,8.406,-.137,3.673,1.202,{trim:edge,vertical:4,horizontal:2,frame:edge})
  for(let j=-2;j<=2;j++)f.box(M+j*.888,8.42,-.058,.14,1.316,.145,edge,5)
  for(let j=0;j<12;j++){
    const p=(i,h,v)=>[M+2.576*(i/6-1),9.177+Math.sin(i*Math.PI/12)*.519+h,v]
    f.quad(p(j,0,.41),p(j+1,0,.41),p(j+1,0,-2.657),p(j,0,-2.657),patina,8)
    f.quad(p(j,-.16,.412),p(j+1,-.16,.412),p(j+1,.017,.412),p(j,.017,.412),patina,8)
    f.tri([M,8.9,-.029],p(j,-.109,-.029),p(j+1,-.109,-.029),stone,5)
  }
}

export function jackmanStudio(b,labels){
  const {f,w}=wall(b,-526.1,-1072.05,-526,-1081.6)
  const h=mccain.h
  bay(f,1.873,.638,6.782,5.934)
  bay(f,7.34,4.611,2.812,5.934)
  sash(f,1.873,2.471,.942,1.643,1.794,{trim:edge,vertical:2,horizontal:2,frame:edge})
  const u=7.93
  f.box(7.023,4.397,.572,5.357,.36,1.386,stone,5)
  lip(f,7.018,4.581,.048,5.483,.107,1.314,edge)
  panel(f,u,2.157,.116,1.672,2.193,shadeBrown)
  fan(f,u,3.214,.088,.867,.854,.257,0x94432e,3,15,wood)
  arch(f,u,3.219,.327,1.116,1.115,.081,.253,brick,13,3)
  glassEntry(f,u,h,.212,1.305,1,{frame:wood,h:2.069,glass:0x312928,mat:bronze})
  for(const s of sides){
    f.box(u+s*.983,2.162,.184,.191,2.164,.343,brick,3)
    f.box(u+s*.998,3.189,.213,.277,.122,.404,0x803727,3)
  }
  labels.add(f,u,3.559,.223,.862,.189,'56','stone')
  sash(f,5.389,2.311,.086,1.202,1.513,{trim:edge,frame:edge,vertical:1,horizontal:2})
  fan(f,5.389,3.067,.062,.601,.579,.191,0x9b4733,3,13,edge)
  lip(f,w*.5,.45,.003,w,.862,.116,stone)
  f.post(4.601,.097,.879,.049,4.035,bronze,.049,6)
  f.post(.293,7.448,.132,.271,.39,patina,.356,4,8)
  f.post(9.182,7.448,.132,.271,.39,patina,.356,4,8)
  pitchedRoof(f,w)
  const south=wall(b,-535.7,-1069.85,-527.3,-1070.9)
  const side=wall(b,-526,-1081.6,-534.8,-1081.7)
  for(const {f,w} of [south,side]){
    for(let i=0;i<3;i++){
      const x=w*(i+.5)/3
      for(let j=0;j<2;j++)casement(b,f,x,2.433+j*3.42,.109,1.091,1.923,2,edge,stone,.5)
    }
    lip(f,w*.5,7.507,.023,w,.17,.277,patina,8)
  }
}

const shadeBrown=0x35241d

function header(f,w,top=9.251){
  lip(f,w*.5,1.587,.033,w,.145,.156,stone)
  lip(f,w*.5,top-.831,.02,w,.183,.193,edge)
  lip(f,w*.5,top-.601,.021,w+.464,.178,.516,limestone)
  lip(f,w*.5,top,.023,w+.131,.143,.193,edge)
  const n=Math.ceil(w/.478)
  for(let i=0;i<n;i++)f.box((i+.5)*w/n,top-.769,.191,.187,.186,.317,pearl,5)
}

function shutters(b,f,u,y,v,w,h,trim=true){
  sash(f,u,y,v,w,h,{trim:edge,frame:edge,vertical:2,horizontal:2})
  if(!trim)return
  for(const s of sides){
    const x=u+s*(w*.5+.321)
    f.box(x,y,v+.085,.421,h+.157,.107,charcoal)
    b.level=1
    panel(f,x,y,v+.151,.31,h-.082,0x4b544d,16)
    for(let j=0;j<9;j++)panel(f,x,y+(j-4)*h/10,v+.172,.311,.037,0x373e39)
    b.level=0
  }
}

function walmerPorch(f,labels){
  const {n,pad,w,h,d}=mccarthy
  stairRails(f,h,n,pad,d,w,bronze)
  glassEntry(f,0,h,.092,1.752,2,{frame:wood,h:2.417,glass:0x3d332c})
  sash(f,0,h+2.676,.114,1.813,.302,{trim:bronze,vertical:5,horizontal:1,sill:false})
  f.box(0,h+3.033,.985,3.784,.372,2.328,charcoal)
  f.box(0,h+3.249,1.019,3.935,.127,2.417,patina,8)
  labels.add(f,0,h+3.021,2.171,1.562,.337,'45 Walmer','stone')
  for(const s of sides){
    const x=1.539*s
    f.box(x,1.964,.366,.667,3.865,.821,0x914b39,3)
    f.box(x,1.953,1.636,.703,3.842,.709,0x974d38,3)
    f.box(x,3.659,1.619,.845,.283,.937,charcoal)
    f.post(x*.723,h,1.72,.112,2.943,bronze,.101,9)
    f.post(x*.723,h,1.72,.178,.174,charcoal,.171,9)
    const side=f.local(x,0,.982,s*turn)
    arch(side,0,2.97,.361,.421,.391,.244,.617,brick,11,3)
    side.box(0,3.665,.058,1.048,.424,.545,0xa45139,3)
  }
  light(f,0,h+2.866,1.132,.313)
  const a=[-1.916,h+3.309,1.454],c=[1.916,h+3.309,1.454]
  const p=[-1.841,h+4.605,-.111],q=[1.841,h+4.605,-.111]
  f.quad(a,c,q,p,patina,8)
  f.tri(a,p,[-1.864,h+3.237,-.111],charcoal)
  f.tri(c,q,[1.864,h+3.237,-.111],charcoal)
  paving(f,0,5.514,2.575,6.117)
}

// The street-facing 45 Walmer house has an inset portico between the
// projecting side wing and a shallow, copper-capped five-light bay.
export function mccarthyHouse(b,labels){
  const near=wall(b,-607.5,-1106.75,-607.6,-1094.45)
  const far=wall(b,-608.45,-1094.45,-608.5,-1087.1)
  header(near.f,near.w)
  header(far.f,far.w)
  const {f}=near
  const {x,z,a}=mccarthy
  walmerPorch(frame(b,x,z,a),labels)
  const u=3.041
  f.box(u,1.033,.463,4.601,2.141,1.147,0x9a5846,3)
  f.box(u,3.197,.421,4.574,2.278,1.065,brick,3)
  for(const s of sides){
    f.box(u+s*2.161,3.107,.531,.279,2.636,.941,charcoal)
    const side=f.local(u+s*2.287,0,.443,s*turn)
    sash(side,0,3.187,.045,.773,2.112,{trim:edge,vertical:1,horizontal:2})
  }
  for(let i=0;i<5;i++)shutters(b,f,u+(i-2)*.812,3.178,.996,.767,2.051,false)
  f.box(u,4.397,.596,4.899,.222,1.325,edge,5)
  const a1=[u-2.439,4.48,1.309],a2=[u+2.439,4.48,1.309],r=[u-1.485,5.591,-.214],s=[u+1.485,5.591,-.214]
  f.quad(a1,a2,s,r,slate,4)
  f.tri(a1,r,[u-2.439,4.48,-.215],slate,4)
  f.tri(a2,s,[u+2.439,4.48,-.215],slate,4)
  f.box(u,4.487,1.292,4.939,.109,.155,patina,8)
  for(const x of [1.726,4.184,6.849,9.817])shutters(b,f,x,6.769,.047,1.072,1.988)
  for(const dx of [-.621,.621])shutters(b,f,6.821+dx,3.167,.047,.91,1.962,false)
  for(const j of [1.429,3.718,5.943])for(const y of [3.134,6.733])shutters(b,far.f,j,y,.044,1.063,2.073)
  for(const {f,w} of [near,far]){
    for(const x of [.061,w-.037])f.post(x,0,.226,.061,8.713,patina,.061,6,8)
    f.box(w*.5,.442,.029,w,.867,.161,0x8f6855,17)
    f.box(w*.5,8.896,.015,w,.435,.124,edge,5)
  }
  f.box(1.366,5.707,-3.107,.921,11.484,1.247,brick,3)
  f.box(1.366,11.474,-3.107,1.071,.213,1.388,limestone,5)
  const north=wall(b,-600.25,-1106.7,-607.5,-1106.75)
  header(north.f,north.w)
  for(const x of [1.942,5.371])for(const y of [3.121,6.742])shutters(b,north.f,x,y,.066,1.172,2.078,false)
  for(const g of [wall(b,-608.5,-1087.1,-597.55,-1087),wall(b,-597.55,-1085.65,-590.3,-1085.6),wall(b,-590.25,-1087.3,-580,-1087.2)]){
    const {f,w}=g
    const n=Math.floor(w/2.283)
    for(let i=0;i<n;i++)for(const y of [2.811,6.548]){
      shutters(b,f,(i+.5)*w/n,y,.041,1.344,1.931,false)
    }
    lip(f,w*.5,8.686,.018,w,.231,.291,edge)
    lip(f,w*.5,9.248,.017,w,.164,.228,stone)
  }
  for(const [x,z,X,Z] of [[-614.183,-1093.037,-614.201,-1080.041],[-614.201,-1080.041,-608.752,-1080.039]]){
    const {f,w}=wall(b,x,z,X,Z)
    parapet(f,w*.5,.023,.017,w,1.142,charcoal)
  }
  const planter=frame(b,-606.811,-1080.507,-.012)
  planter.box(0,.304,0,3.521,.591,1.257,stone,5)
  for(let j=-2;j<=2;j++)planter.post(.628*j,.522,0,.567,.689,j%2?ivy:0x5c7547,.376,6,9)
}

export function jackmanCourt(b){
  const south=wall(b,-569.8,-1070.6,-540.15,-1070.3)
  const low=wall(b,-580.1,-1067,-569.5,-1066.9)
  const west=wall(b,-580,-1087.2,-580.1,-1067)
  const north=wall(b,-545.2,-1092.55,-569.35,-1092.8)
  const high=wall(b,-545.2,-1090.1,-569.6,-1090.35)
  for(const {f,w} of [west,low]){
    const n=Math.round(w/2.711)
    lip(f,w*.5,9.244,0,w,.191,.309,edge)
    for(let j=0;j<n;j++)for(const y of [2.674,6.806]){
      const u=(j+.5)*w/n
      if(j===1&&y<4)glassEntry(f,u,.078,.089,1.978,2,{frame:charcoal})
      else casement(b,f,u,y,.084,1.267,1.82,2,edge,limestone,.6)
    }
  }
  const {f,w}=south
  for(const y of [2.529,6.941,10.851]){
    curtain(f,w*.5,y,.084,w-1.126,2.746,20,1,{frame:charcoal,bar:.084,low:true})
    lip(f,w*.5,y-1.403,.029,w-.617,.213,.421,metalGrey)
    for(let i=0;i<10;i++)panel(f,.83+(i+.492)*(w-1.541)/10,y+.468,.159,(w-1.836)/10,.091,pearl)
  }
  for(let j=0;j<=10;j++)f.box(.394+j*(w-.797)/10,6.678,.145,.243,12.954,.402,masonryGrey,15)
  lip(f,w*.5,13.223,.038,w,.182,.367,zinc)
  const g=north.f
  for(let j=0;j<6;j++){
    const x=(j+.5)*north.w/6
    casement(b,g,x,2.838,.112,2.49,1.734,3,bronze,stone)
    for(const y of [7.017,10.818])casement(b,high.f,x,y,.157,1.494,2.133,2,metalGrey)
  }
  lip(high.f,high.w*.5,13.263,.027,high.w,.193,.386,steel)
  f.box(12.308,13.832,-8.759,10.765,1.319,5.989,zinc,16)
  f.box(12.308,14.531,-8.759,10.933,.151,6.187,steel)
}
const metalGrey=0x989892,masonryGrey=0xb79587
