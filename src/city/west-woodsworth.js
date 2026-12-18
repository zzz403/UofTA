import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { arch, sash, slate } from './masonry.js'
import { casement, fan, gable, stairRails } from './west-forms.js'
import { sides, wall, lip, light, paving, trim, iron } from './west-common.js'
import { macArthur, industrial, annex } from './west-north-access.js'

const rose=0x9e7867,brown=0x724e40,pale=0xc5b298,green=0x495a50
const red=0x994937, darkRed=0x74372e, cedar=0x5a352b,clay=0xb17454
const zinc=0x757c7b, metal=0x363738, charcoal=0x484a4b

export function woodsworthStyle(id,x,y,z,nx,nz){
  if(id===738){
    if(z< -599.79)return x< -115&&z> -638.21 ? 24:0
    if(x< -155.42&&z< -577.71 || x< -133.61&&z< -582.19)return 23
    if(x< -155.021)return z< -577.75?23:24
    if(z> -567.422&&x< -131.96)return 21
    if(z> -582.269&&z< -577.58&&x< -154.9)return 23
    return 0
  }
  if(id===22372217){
    if(x< -157.39 || z< -624.98 || z> -605.24)return 24
    return 0
  }
  if(id===34714){
    if(x< -156.76 || z> -635.21 || z< -648.095)return 24
    return 0
  }
}

function twinSash(b,f,u,y,v,w,h,m,col,sill=col,top=.57){
  for(let i=0;i<m;i++){
    const U=u+w*((i+.5)/m-.5)
    casement(b,f,U,y,v,w/m-.14,h,1,col,0,top)
  }
  for(let j=1;j<m;j++){
    const U=u+w*(j/m-.5)
    f.box(U,y,v+.08,.136,h+.143,.272,sill,5)
  }
  for(const s of sides){
    f.box(u+s*w*.5,y,v+.061,.126,h+.156,.22,sill,5)
    f.box(u,y+s*(h*.5+.102),v+.078,w+.279,.174,.347,sill,5)
  }
}

// The paneled doors are reached from the same landing used by collision.
function oakEntry(b,labels,f,flight,key,style=rose){
  const {h,w,n,d,pad}=flight
  const W=w-.443
  f.box(0,h+1.356,.034,W+.15,2.759,.181,0x352522,10)
  for(const s of sides){
    const u=s*W*.25
    f.box(u,h+1.209,.144,W*.5-.077,2.36,.118,cedar,10)
    for(const j of [-1,1]){
      const x=u+j*W*.102
      f.box(x,h+.554,.207,W*.171,.84,.044,0x482e24,10)
      panel(f,x,h+.559,.239,W*.149,.715,cedar,10)
    }
    casement(b,f,u,h+1.624,.206,W*.413,1.042,1,trim,0,.65)
    f.box(s*.144,h+1.056,.262,.071,.374,.079,0xb59656)
    f.box(s*(W*.5+.14),h+1.317,.178,.18,2.673,.39,style,2)
  }
  f.box(0,h+2.573,.187,W+.034,.34,.231,cedar,10)
  labels.add(f,0,h+2.581,.315,.557,.231,key,'stone')
  f.box(0,h+2.86,.227,W+.744,.306,.609,style,2)
  if(flight!==macArthur)stairRails(f,h,n,pad,d,w,metal)
}

// 119 St. George Street, Alexander MacArthur House. Two dissimilar
// gables frame the recessed arcade above the pink sandstone doorway.
export function macArthurHouse(b,labels){
  const {x,z,a,h}=macArthur
  const entrance=frame(b,x,z,a)
  const f=frame(b,-155.558,z,a-.0019)
  paving(entrance,0,7.014,2.719,8.305,0xb4a89a)
  oakEntry(b,labels,entrance,macArthur,'119')
  for(const s of sides){
    const u=s*1.363
    entrance.box(u,.664,1.437,.469,1.336,3.093,0x876457,17)
    entrance.box(u,1.333,1.421,.513,.189,3.212,rose,2)
    entrance.box(u,1.536,2.798,.523,.363,.568,rose,2)
    entrance.box(u,1.774,2.798,.641,.124,.674,brown,2)
    entrance.box(u,2.729,.302,.571,2.839,.477,rose,17)
    entrance.post(u,h,.533,.24,2.712,rose,.19,10,17)
    for(const [y,r,H] of [[1.394,.359,.462],[1.743,.293,.154],[3.661,.311,.17],[3.823,.36,.276],[4.084,.401,.172]])entrance.box(u,y,.499,r*2,H,r*1.429,rose,17)
    entrance.box(s*1.686,7.423,.28,.223,4.432,.539,green)
    for(let k=0;k<3;k++)entrance.box(s*(1.567+.099*k),7.412,.568,.038,4.357,.043,pale)
  }
  entrance.box(0,4.571,.247,3.647,.766,.829,rose,17)
  entrance.box(0,5.115,.353,3.921,.271,.866,brown,2)
  light(entrance,0,4.108,.467,.429)
  labels.add(entrance,1.398,.99,3.035,.448,.27,'Woodsworth')
  // Arched double window and perforated balcony. Dark recesses behind
  // two courses of stone balusters read at street and courtyard scales.
  casement(b,entrance,0,6.52,.066,2.802,2.485,4,cedar,0,.489)
  fan(entrance,0,7.724,.056,1.409,1.369,.153,brown,17,19,cedar)
  panel(entrance,0,5.776,.403,3.635,.996,0x392c27)
  for(let i=0;i<=11;i++)entrance.box((i-5.5)*.307,5.764,.604,.16,1.084,.363,rose,17)
  for(const y of [5.349,5.794,6.223])entrance.box(0,y,.573,3.713,.159,.483,rose,17)
  entrance.box(0,9.542,.134,3.967,.214,1.471,green)
  entrance.box(0,9.737,.123,4.161,.165,1.549,metal)
  for(const y of [2.994,7.486]){
    twinSash(b,f,-4.54,y,.074,2.994,2.513,2,green,rose)
    if(y>4)twinSash(b,f,4.542,y,.083,2.781,2.521,2,green,rose)
  }
  for(const y of [3.315,7.802]){
    for(const u of [-5.29,-3.79])f.box(u,y,.174,1.332,.096,.129,brown)
  }
  for(const [u,w] of [[-4.774,5.841],[5.748,6.797]]){
    f.box(u,.629,.055,w,1.257,.249,brown,17)
    for(const y of [1.341,5.051,5.294,9.757])lip(f,u,y,.041,w,.169,.315,rose,17)
  }
  // Angled projecting bay, with a taller and narrower chimney on this side.
  const bay=f.local(4.461,0,.701)
  bay.box(0,2.738,-.302,1.411,3.844,.692,pale,5)
  for(const s of sides){
    const g=bay.local(s*.961,0,-.274,s*.829)
    g.box(0,2.727,-.042,.805,3.803,.139,pale,5)
    casement(b,g,0,3.121,.039,.65,2.795,1,green,0,.719)
  }
  casement(b,bay,0,3.084,.056,1.331,2.84,1,green,0,.731)
  for(const y of [1.363,4.627])f.box(4.465,y,.395,2.8,.173,.976,rose,17)
  for(const u of [2.649,6.428]){
    f.box(u,6.516,.107,.392,7.109,.451,rose,17)
    f.box(u,10.648,.039,.486,1.214,.531,rose,17)
  }
  f.box(4.538,10.623,-.073,3.621,1.276,.483,rose,17)
  f.box(4.538,11.285,.016,4.271,.146,.796,brown,17)
  gable(f,4.54,11.354,.329,4.197,1.694,4.292,rose,metal,17)
  twinSash(b,f,4.538,10.604,.162,2.668,.589,3,green,rose)
  // The gable itself is surveyed. Set its brick face ahead of the stone.
  const roof=f.local(-4.273,0,.246)
  gable(roof,0,9.864,.338,7.281,4.184,5.824,red,green,7,slate)
  twinSash(b,roof,0,11.124,.399,2.939,1.435,3,green,pale)
  roof.tri([-.856,12.24,.572],[.856,12.24,.572],[0,12.807,.572],pale,5)
  for(const s of sides)roof.line([0,12.826,.634],[s*.943,12.176,.634],.091,green,.091,4)
  for(const [u,v,Y] of [[-6.037,-5.261,14.646],[6.404,-5.06,14.183],[2.651,-11.827,15.923]]){
    f.box(u,Y-2.847,v,.806,5.772,1.209,rose,17)
    f.box(u,Y,v,1.026,.245,1.423,brown,17)
  }
  const north=wall(b,-133.65,-599.65,-155.55,-599.7)
  const N=north.f
  for(const y of [2.98,7.427])for(const u of [1.844,4.531,8.286,12.69,15.489,19.046]){
    casement(b,N,u,y,.059,1.182,2.421,1,green,pale,.687)
    N.box(u,y+1.333,.108,1.581,.209,.263,rose,17)
  }
  lip(N,10.982,1.253,.026,21.938,.191,.201,brown,17)
  lip(N,10.945,9.991,.016,21.985,.252,.422,metal)
  gable(N,13.596,10.041,.186,5.05,3.168,4.782,red,metal)
  twinSash(b,N,13.596,11.009,.235,2.419,1.461,2,green,pale)
  // The path here and the one north of 121 continue into Bronfman Court.
  paving(N,7.093,1.974,35.689,1.723,0xb4aea2)
}

// A short brick bell tower marks the contemporary street entrance. The
// 1992 low wing has a different sill line from the house to the north.
export function kruger(b,labels){
  const f=frame(b,-156.75,-572.225,-Math.PI*.5)
  const g=frame(b,-155.05,-579.95,-Math.PI*.5)
  for(const u of [-1.162,1.124])twinSash(b,g,u,2.856,.071,1.351,2.109,1,green,pale,.74)
  lip(g,0,5.592,.037,4.565,.182,.307,pale)
  lip(g,0,6.137,.023,4.576,.123,.355,slate)
  for(const s of sides){
    const x=s*3.299
    f.box(x,4.195,.069,2.959,8.413,.21,rose,17)
    lip(f,x,1.001,.093,2.976,.17,.233,pale)
    lip(f,x,8.361,.081,3.121,.156,.279,metal)
    if(s<0){
      curtain(f,x,2.369,.209,2.693,4.561,2,2,{frame:metal})
      glassEntry(f,x,.057,.342,2.241,2,{frame:metal})
      for(let j=0;j<6;j++)f.box(x,4.588+.323*j,.442,2.873,.156,.461,zinc)
      labels.add(f,x,3.399,.492,2.593,.456,'Woodsworth College')
      lip(f,x,6.771,.117,2.893,.21,.653,rose,17)
    } else twinSash(b,f,x,5.713,.29,1.564,2.491,2,trim,brown)
  }
  const t=f.local(0,0,3.65)
  t.box(0,4.174,.022,3.65,8.354,.096,clay,3)
  t.box(0,.46,.155,3.818,.948,.297,pale,5)
  for(const s of sides)t.box(1.633*s,4.434,.091,.377,7.882,.271,red,3)
  for(let i=0;i<6;i++)t.box(0,4.339+.339*i,.256,2.941,.204,.546,metal)
  t.box(0,6.445,.193,3.158,.189,.324,metal)
  for(const s of sides){
    const side=t.local(1.831*s,0,-1.817,Math.PI*.5*s)
    side.box(0,4.372,.036,3.607,8.01,.07,clay,3)
    side.box(0,.447,.119,3.739,.912,.208,pale,5)
    for(const y of [1.917,7.617])side.box(0,y,.137,2.186,.094,.461,charcoal)
    side.box(0,4.781,.209,2.053,5.693,.078,s>0?0x466681:0x8c403b)
    side.box(0,6.614,.251,2.06,1.491,.041,s>0?pale:clay)
    labels.add(side,0,6.615,.311,1.703,.995,'Woodsworth')
    labels.add(side,0,3.342,.269,1.529,.612,'College','stone')
  }
  t.box(0,10.965,-1.824,2.998,5.483,2.996,0xc8c4b9,15)
  for(const y of [9.184,10.538,11.892,13.248])t.box(0,y,-1.824,3.006,.034,3.012,0x80786e)
  t.box(0,13.748,-1.824,3.117,.137,3.127,zinc)
  paving(f,-3.578,4.662,3.334,9.573)
  paving(f,-1.719,8.532,11.522,2.712)
  const south=wall(b,-156.75,-567.3,-131.9,-567.25)
  const S=south.f
  for(const u of [.37,22.22])S.box(u,4.263,.058,.788,8.509,.331,red,3)
  for(let j=0;j<5;j++){
    const x=2.709+j*4.327
    for(const y of [1.875,6.115])casement(b,S,x,y,.059,1.517,1.885,2,trim,pale,.737)
  }
  lip(S,12.439,8.441,.02,24.979,.133,.273,zinc)
}

export function bronfmanCourt(b){
  const sidesOfCourt=[
    [-116.05,-638.2,-116.15,-608.1,6],
    [-132.8,-638.25,-116.05,-638.2,3],
    [-137.55,-634.45,-132.8,-634.4,1]
  ]
  for(const [X,Z,x,z,n] of sidesOfCourt){
    const {f,w}=wall(b,X,Z,x,z)
    f.box(w*.5,4.443,.06,w,6.46,.19,clay,3)
    f.box(w*.5,.693,.112,w,1.431,.196,0xb2aa98,2)
    for(const y of [1.321,4.486,6.03,7.691])lip(f,w*.5,y,.062,w,.13,.203,pale)
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n
      if(n===1)continue
      casement(b,f,u,2.129,.22,2.497,3.953,2,cedar,pale,.769)
      f.box(u,2.057,.318,.114,3.961,.136,0x8a4e25,10)
      f.box(u,1.019,.416,2.643,.064,.075,metal)
      for(let k=-7;k<=7;k++)panel(f,u+.161*k,.564,.413,.023,.85,metal)
    }
  }
  const tower=frame(b,-137.547,-641.063,-Math.PI*.5-.003)
  tower.box(4.209,5.986,.045,4.731,11.979,.158,clay,3)
  tower.box(4.209,.253,.131,4.667,.479,.187,pale,2)
  for(const y of [2.228,6.207,10.031]){
    panel(tower,4.209,y,.164,2.792,2.94,0x262c2d)
    for(let i=0;i<9;i++)tower.box(4.209,y-1.261+i*.311,.26,2.777,.087,.119,metal)
  }
  lip(tower,4.209,11.997,.017,4.853,.17,.341,zinc)
  const head=frame(b,-135.19,-634.421,.0105)
  curtain(head,0,2.082,.216,2.923,3.955,3,2,{frame:cedar})
  glassEntry(head,0,.062,.378,2.264,2,{frame:cedar,hood:1.032})
  paving(head,-2.728,2.702,8.072,5.414)
}

// Use a segmented bay instead of a square wall for the two projecting
// Queen Anne fronts. The daylight opening follows each change of tangent.
function bow(b,f,u,v,r,angle,baseY,h,levels,wallTone,frameTone,roofHeight,roof=slate){
  const count=7
  const arc=(i,d=r)=>[u+d*Math.sin(angle*(2*i/count-1)),v+d*Math.cos(angle*(2*i/count-1))]
  for(let i=1;i<=count;i++){
    const [x,z]=arc(i-1),[X,Z]=arc(i),W=Math.hypot(X-x,Z-z)
    const g=f.local((x+X)*.5,0,(z+Z)*.5,Math.atan2(z-Z,X-x))
    g.box(0,h*.5,-.079,W+.079,h,.189,wallTone,3)
    g.box(0,baseY*.5,.019,W+.049,baseY,.263,0x725044,17)
    const pitch=(h-baseY)/levels
    for(let j=0;j<levels;j++){
      const Y=baseY+pitch*j
      lip(g,0,Y,.063,W+.16,.155,.173,brown,17)
      if(i>1&&i<count)casement(b,g,0,Y+.522*pitch,.111,W-.183,pitch*.736,1,frameTone,0,.676)
    }
    lip(g,0,h-.111,.01,W+.202,.293,.348,frameTone)
    const [x1,z1]=arc(i-1,r+.29),[x2,z2]=arc(i,r+.29)
    f.tri([x1,h,z1],[x2,h,z2],[u,h+roofHeight,v],roof,4)
  }
  f.post(u,h+roofHeight-.051,v,.07,.539,metal,.035)
}

export function industrialHouse(b,labels){
  const {x,z,a}=industrial
  const f=frame(b,x,z,a)
  oakEntry(b,labels,f,industrial,'121',brown)
  fan(f,0,3.748,.115,1.074,.845,.242,brown,17,19,cedar)
  for(const s of sides){
    f.post(s*1.178,.827,.36,.179,2.991,brown,.184,8,17)
    f.box(s*1.18,3.733,.32,.49,.229,.491,brown,17)
  }
  paving(f,0,5.23,2.434,9.79)
  f.box(7.728,.627,.055,16.122,1.285,.161,0x75513f,17)
  f.box(-2.917,.633,.053,1.966,1.285,.161,0x75513f,17)
  for(const y of [1.236,4.988,8.663])lip(f,6.015,y,.047,19.935,.167,.241,brown,17)
  for(const y of [3.214,7.304]){
    twinSash(b,f,-2.774,y,.081,1.674,1.307,1,cedar,brown)
    twinSash(b,f,7.89,y,.052,1.696,2.297,1,cedar,brown)
  }
  bow(b,f,5.36,-1.043,2.544,1.12,1.298,8.934,2,red,cedar,.863)
  bow(b,f,11.603,-1.174,2.884,1.207,1.385,9.336,2,red,cedar,5.431)
  f.box(4.623,9.971,.681,5.223,2.702,1.584,red,3)
  gable(f,4.623,11.132,1.512,7.832,4.474,9.532,red,darkRed,3,slate)
  twinSash(b,f,4.623,11.413,1.571,3.532,1.965,3,cedar,brown,.665)
  lip(f,4.623,10.117,1.441,5.311,.194,.24,cedar)
  for(const y of [6.897,9.573])twinSash(b,f,-.173,y,.051,2.592,1.751,2,cedar,brown)
  for(const {f:S,w} of [
    wall(b,-158,-605.1,-137.6,-605.1),wall(b,-147.3,-625.3,-157.5,-625),
    wall(b,-131.4,-625,-147.3,-625.3)
  ]){
    const count=Math.round(w/3.998)
    for(const y of [2.84,6.64,9.798])for(let j=0;j<count;j++){
      casement(b,S,w*(j+.5)/count,y,.047,1.221,1.826,1,cedar,brown,.696)
    }
    lip(S,w*.5,11.276,-.073,w,.206,.433,darkRed)
  }
  // Slopes on the long ridge turn into the smaller cross gable.
  gable(f.local(6,0,-10.611,Math.PI*.5),0,11.238,9.982,20.681,4.734,19.964,red,cedar)
  for(const u of [-3.47,8.483,14.768]){
    f.box(u,13.482,-8.178,.674,5.344,1.414,red,3)
    f.box(u,16.16,-8.178,.893,.186,1.638,brown,17)
  }
}

export function annexHouse(b,labels){
  const {x,z,a}=annex
  const f=frame(b,x,z,a)
  const cream=0xe0caa4
  oakEntry(b,labels,f,annex,'123',brown)
  const w=3.226
  for(const s of sides)f.box(s*1.51,2.465,.434,.327,4.847,1.067,red,3)
  for(const u of [-1.502,6.552,9.731])f.box(u,.791,.094,2.638,1.586,.316,brown,17)
  f.box(2.781,.817,.096,3.96,1.64,.346,brown,17)
  f.box(2.372,7.106,.569,7.329,4.152,1.361,red,3)
  lip(f,2.38,5.057,.083,7.499,.272,1.357,darkRed)
  for(let i=0;i<13;i++)f.box(-.985+i*.571,4.821,.992,.149,.327,.583,cedar)
  gable(f,2.372,8.807,1.323,7.915,5.137,11.72,red,cream,7,0x734137)
  twinSash(b,f,2.438,7.059,1.284,w,2.366,2,cream,pale)
  twinSash(b,f,2.438,10.439,1.342,1.845,1.819,2,cream,pale)
  twinSash(b,f,3.476,3.051,.059,2.926,2.543,2,cream,pale)
  for(const y of [3.079,7.142]){
    twinSash(b,f,7.605,y,.104,1.391,2.13,1,cream,pale)
    twinSash(b,f,9.416,y,.114,1.418,2.156,1,cream,pale)
  }
  // Segmented ground-floor sunroom and a tile roof at the south corner.
  bow(b,f.local(11.85,0,-2.567,.702),0,0,2.781,1.304,1.612,4.627,1,red,cream,1.936,0x834a3a)
  const south=frame(b,-148.611,-632.35,.014)
  for(const y of [3.007,6.942]){
    for(const u of [1.436,4.101])casement(b,south,u,y,.538,1.423,2.177,2,cream,pale,.739)
  }
  const north=frame(b,-149.482,-648.651,Math.PI-.024)
  for(const y of [3.123,7.007])for(const u of [-5.927,-2.808,.615,3.521,6.16])casement(b,north,u,y,.077,1.296,2.123,1,cream,pale,.653)
  gable(f.local(5.228,0,-8.313,Math.PI*.5),0,8.876,8.316,16.706,4.187,16.197,red,cream,3,0x895344)
  for(const s of sides){
    f.box(7.393+s*3.996,11.613,-9.247,.804,5.454,1.257,red,3)
    f.box(7.393+s*3.996,14.331,-9.247,1.041,.269,1.38,brown,17)
  }
}
