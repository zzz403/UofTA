import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { lip, wall, sides, light, paving } from './west-common.js'
import { learningEntry, learningRamp, learningHeight } from './west-north-access.js'

const sheet=0xd4d6d0, white=0xe0e0d9, alloy=0xb8bebc, edge=0xa7afa9
const zinc=0x9aa4a3, grey=0x484849, iron=0x46473e, dark=0x303336
const glass=0x61716b, wood=0x9a5339, stem=0x587345, bronze=0x504135

function glazing(f,u,y,v,w,h,n,m=1){
  curtain(f,u,y,v,w,h,n,m,{frame:alloy,glass,bar:.087,low:true,depth:.119})
}

// Narrow standing seams on the zinc pieces and thin strips of glazing
// run across the breaks in storey height.
function fins(b,f,u,y,v,w,h,col=sheet){
  f.box(u,y,v+.059,w,h,.212,col,5)
  b.level=1
  const n=Math.ceil(w/.534)
  for(let i=0;i<=n;i++){
    const x=u+w*(i/n-.5)
    panel(f,x,y,v+.174,.027,h,edge)
    f.quad([x,y-h*.5,v+.164],[x,y-h*.5,v+.216],[x,y+h*.5,v+.216],[x,y+h*.5,v+.164],white)
  }
  b.level=0
  for(const s of sides)f.box(u,y+s*h*.5,v+.135,w+.112,.113,.236,alloy)
}

function ramp(b,labels){
  const {start,end,outer,inner}=learningRamp
  const y0=learningHeight(start,outer), y1=learningHeight(end,inner)
  b.quad([start,y0,outer],[start,y0,inner],[end,y1,inner],[end,y1,outer],alloy,5)
  for(const z of [outer,inner]){
    b.quad([start,y0,z],[start,.037,z],[end,.037,z],[end,y1,z],edge,5)
    for(const h of [.114,.508,.977])b.rod([start,y0+h,z],[end,y1+h,z],.031,alloy,.031,5)
    for(let i=0;i<11;i++){
      const x=start+(end-start)*i*.1
      b.pillar(x,z,learningHeight(x,z)-.047,1.038,.039,alloy,.039,6)
    }
  }
  const sign=frame(b,-392.512,-381.952,Math.PI)
  sign.box(0,1.387,.001,1.116,1.326,.122,white,5)
  labels.add(sign,0,1.57,.073,1.093,.302,'Early Learning Centre')
  for(const s of sides)sign.post(s*.566,.061,.039,.039,2.062,iron,.041,6)
  b.box(-386.716,.137,-381.908,9.509,.273,.772,grey)
  for(let i=0;i<22;i++){
    const x=-391.289+.431*i
    b.pillar(x,-381.846,.191,.417+(i%3)*.067,.449,i%3?stem:0x456242,.317,6,9)
  }
}

function porch(b,labels){
  const {x,z,a,h,w,d,pad}=learningEntry
  const f=frame(b,x,z,a)
  ramp(b,labels)
  for(const u of [-2.079,0,2.079]){
    const v=pad+.144
    const A=[u,h+.941,v],B=[u,.987,v+6*d]
    f.line(A,B,.039,alloy,.039,6)
    for(const [X,Y,Z] of [A,B])f.post(X,Y-1.066,Z,.039,1.09,alloy,.039,6)
    f.line(B,[u,.987,v+6*d+.314],.039,alloy,.039,6)
    if(u>0){
      f.line(A,[u,h+.941,.097],.04,alloy,.04,6)
      f.post(u,h-.036,.106,.039,.983,alloy,.039,6)
    }
  }
  paving(f,0,4.391,w+.528,1.376)
  glazing(f,0,2.49,.117,w,3.819,5,2)
  glassEntry(f,0,h,.257,2.125,2,{frame:alloy,h:2.461,glass})
  lip(f,0,4.285,.126,w+.167,.143,.287,zinc)
  light(f,0,4.156,.345,.496)
  fins(b,f,0,6.491,.127,4.361,4.059,white)
  glazing(f,0,6.592,.402,.796,3.557,1)
}

function whiteWing(b){
  const north=wall(b,-398.3,-377.595,-410.65,-377.65)
  const {f,w}=north
  glazing(f,w*.5,4.066,.078,w,7.831,8,3)
  fins(b,f,4.287,2.389,.227,2.989,3.176)
  fins(b,f,6.399,4.148,.242,2.443,1.926)
  fins(b,f,4.722,6.106,.231,2.117,2.924)
  fins(b,f,9.84,2.902,.211,3.158,4.393)
  fins(b,f,11.941,6.671,.211,.815,2.543)
  for(const u of [2.131,7.209,10.823])f.box(u,4.121,.247,.115,7.76,.142,white)
  const tower=wall(b,-398,-377.55,-402.45,-377.6)
  const g=tower.f
  glazing(g,2.193,9.687,.079,4.425,3.546,3,1)
  g.box(4.052,9.652,.157,.827,3.693,.228,bronze)
  g.box(.107,9.608,.116,.291,3.776,.356,white)
  g.box(3.163,9.612,.139,.292,3.763,.366,white)
  const top=wall(b,-404.75,-377.85,-409.6,-377.9)
  glazing(top.f,2.417,8.827,.147,4.822,1.821,4)
  for(const [group,y] of [[tower,12.072],[top,9.744]]){
    const F=group.f
    F.box(group.w*.5,y-.115,.018,group.w+.423,.274,.779,dark)
    lip(F,group.w*.5,y+.091,.041,group.w+.572,.146,.469,sheet)
  }
  const west=wall(b,-410.65,-377.65,-410.75,-363.45)
  const k=west.f
  glazing(k,west.w*.5,4.05,.091,west.w,7.874,8,2)
  for(const [x,y,W,H] of [[1.171,2.523,2.241,4.861],[10.566,2.041,6.917,3.494],[5.628,5.522,2.175,4.797],[10.597,5.844,5.671,2.637]])fins(b,k,x,y,.244,W,H)
  k.box(11.685,7.875,.164,5.054,.267,.572,iron)
  const vent=wall(b,-402.45,-377.6,-402.55,-365.05)
  glazing(vent.f,6.257,9.707,.238,12.487,12.487*.287,6)
  fins(b,vent.f,9.863,9.796,.321,5.416,3.495)
  lip(vent.f,6.241,12.123,.029,12.466,.249,.577,zinc)
}

export function earlyLearning(b,labels){
  porch(b,labels)
  whiteWing(b)
  // The east screen and play terrace cantilever over a setback brick base.
  const east=wall(b,-380.25,-377.45,-393.9,-377.55)
  const F=east.f
  F.box(east.w*.5,1.844,.036,east.w,3.681,.166,grey,7)
  for(const [u,w,h] of [[2.217,3.761,.656],[9.228,3.223,1.007]]){
    glazing(F,u,2.346,.161,w,h,3)
    lip(F,u,2.324-h*.5,.119,w+.159,.148,.244,white)
  }
  const upper=wall(b,-377.25,-379.2,-393.9,-379.35)
  const G=upper.f
  glazing(G,11.687,5.846,.123,9.844,3.135,8,2)
  G.box(3.391,5.897,.091,6.842,3.176,.241,wood,10)
  for(let j=0;j<14;j++)panel(G,3.41,4.415+j*.216,.224,6.824,.034,bronze)
  lip(G,upper.w*.5,4.078,.077,upper.w+.146,.328,.248,alloy)
  G.box(8.217,3.901,-.77,16.783,.233,2.023,dark)
  const end=wall(b,-377.309,-373.221,-377.25,-379.2)
  end.f.box(end.w*.5,5.931,.094,end.w,3.088,.257,wood,10)
  for(const u of [5.156,11.094])light(G,u,3.754,-.831,.363)
  const back=wall(b,-410.75,-363.45,-393.45,-363.35)
  glazing(back.f,back.w*.5,4.034,.146,back.w,7.811,9,2)
  for(const [u,y,w,h] of [[2.953,2.206,5.864,3.803],[5.096,6.371,4.774,2.822],[11.833,6.661,6.309,2.512]])fins(b,back.f,u,y,.299,w,h)
  const yard=wall(b,-393.5,-358.6,-380.45,-358.5)
  glazing(yard.f,6.557,4.129,.187,12.911,7.912,7,2)
  fins(b,yard.f,2.043,6.795,.349,4.091,3.127)
  fins(b,yard.f,9.164,2.411,.357,5.512,4.21)
  const endGlass=wall(b,-380.4,-358.5,-380.25,-377.45)
  glazing(endGlass.f,7.273,4.078,.104,14.527,7.981,7,2)
  fins(b,endGlass.f,3.872,6.525,.242,6.785,2.853)
}
