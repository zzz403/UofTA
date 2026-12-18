import { frame } from './geometry.js'
import { panel, glassEntry, curtain } from './curtain.js'
import { limestone, arch, sash } from './masonry.js'
import { sides, light, paving, lip, wall } from './west-common.js'
import { casement, fan } from './west-forms.js'
import { commonsStair } from './west-north-access.js'

const cream=0xe0d6c2, concrete=0xc8bead, brass=0x88755c, wood=0x694634
const iron=0x455056,steel=0x999d9f,edge=0xc6c6c2,green=0x436164
const X=-317.713,Z=285.093
export function commonsStyle(x,z){
  if(z<=242.867||z>=282.383||x<= -330.247)return 24
  return 0
}

// The street entrance faces south, two bays west of the glazed oriel.
// The modern landing turns onto a west-facing flight, with the name cast
// into the outer cheek and the seat cantilevered from that same surface.
function commonsSteps(b,f,labels){
  const {x,z,a,h,pad,d,n,w}=commonsStair
  const stair=frame(b,x,z,a),r=w*.5-.074,run=pad+n*d
  for(const side of sides){
    const u=side*r,l=side<0?pad+.091:0
    const A=[u,h+.968,l],B=[u,h+.968,pad+d*.611],C=[u,1.027,run+.166]
    if(side>0){
      stair.line(A,B,.04,steel,.04,6)
      stair.line([u,h+.105,0],[u,h+.105,pad+d*.611],.034,steel,.034,5)
      for(let j=0;j<4;j++){
        stair.post(u,h+.041,pad*j/4,.023,.926,edge,.023,5)
        stair.box(u,h+.157,pad*(j+.5)/4,.039,.169,pad/4-.071,0x63858a,14)
      }
    }
    stair.line(B,C,.041,steel,.041,6)
    for(const [x,y,z] of [B,C])stair.post(x,y-1.081,z,.037,1.098,steel,.037,7)
    stair.line([u,h+.083,B[2]],[u,.136,C[2]],.044,steel,.044,5)
    stair.post(u,h*.5+.077,(B[2]+C[2])*.5,.028,.936,edge,.028,5)
    stair.tri([u,h+.068,B[2]],[u,.07,C[2]],[u,.07,B[2]],concrete,5)
  }
  stair.box(0,h+.131,.034,w,.287,.163,concrete,5)
  for(const side of sides)stair.post(side*r,h,.067,.038,.982,steel,.038,6)
  stair.box(0,h+.971,.067,w,.056,.073,steel)
  stair.box(r,h*.5,pad*.5,.189,h+.054,pad+.081,cream,5)
  const v=z-Z+r+.118
  f.box(-.098,.489,v+.234,4.671,.202,.607,cream,5)
  f.box(.007,h*.5,v-.141,4.287,h+.111,.242,concrete,5)
  labels.add(f,-.087,1.216,v,.182*9,.146,'UNIVERSITY OF TORONTO','stone')
  labels.add(f,.03,.944,v,3.737,.32,'STUDENT COMMONS','stone')
  paving(f,-3.352,3.743,8.819,6.541,0xb6ac99)
}

function portal(b,f,labels){
  commonsSteps(b,f,labels)
  const h=commonsStair.h
  glassEntry(f,0,h,.074,1.905,2,{frame:wood,h:2.262,glass:0x39434a,mat:brass})
  sash(f,0,h+2.416,.014,1.881,.211,{trim:cream,vertical:1,horizontal:1,sill:false})
  fan(f,0,4.092,.025,.934,.966,.205,limestone,5,17,wood)
  for(const [r,t,z,d,col] of [[1.115,.289,.361,.371,limestone],[1.388,.132,.417,.264,cream],[1.507,.532,.399,.419,limestone],[2.025,.189,.422,.434,cream]]){
    arch(f,0,4.091,z,r,r,t,d,col,19)
  }
  for(let j=0;j<15;j++){
    const a=Math.PI*(j+.5)/15
    const p=(da,r)=>[r*Math.cos(a+da),4.092+r*Math.sin(a+da),.443]
    f.quad(p(-.068,1.626),p(.068,1.626),p(.068,1.953),p(-.068,1.953),cream,5)
  }
  for(const side of sides){
    const u=side*1.674
    f.box(u,2.735,.181,.948,2.693,.492,limestone,5)
    f.box(u,2.632,.447,.547,1.884,.119,cream,5)
    f.box(u,3.024,.502,.234,1.193,.13,limestone,5)
    for(const y of [1.547,3.977,4.142])f.box(u,y,.267,1.162,.176,.652,cream,5)
    f.box(u,3.81,.244,1.025,.198,.518,0xb7a387,5)
    for(const y of [2.535,3.481])f.box(u,y,.506,.402,.146,.162,cream,5)
    f.box(side*2.155,6.707,.121,.673,.254,.463,limestone,5)
    f.box(side*2.179,6.412,.133,.357,.433,.258,cream,5)
    const x=side*3.596
    f.box(x,3.701,.341,.089,.094,.638,iron)
    f.post(x,3.706,.583,.072,.236,iron,.112,8)
    f.post(x,3.942,.583,.142,.09,cream,.229,10,6)
    f.post(x,4.032,.583,.229,.23,cream,.212,10,6)
    f.post(x,4.262,.583,.212,.096,cream,.083,10,6)
  }
  f.box(0,6.589,.216,3.494,.197,.443,cream,5)
  f.box(0,7.038,.132,3.257,.688,.381,limestone,5)
  f.box(0,7.424,.156,3.558,.126,.467,cream,5)
  labels.add(f,0,7.042,.332,2.708,.36,'230 COLLEGE STREET','stone')
}

function upperBay(b,f,u,v,w,top=18.487){
  const low=10.469
  curtain(f,u,12.129,v,w,3.25,3,1,{frame:iron,glass:0x354853,bar:.083,low:true})
  panel(f,u,12.848,v+.128,w,.098,iron)
  for(const s of sides){
    const x=u+s*w*.288
    casement(b,f,x,(top+15.791)*.5,v,w*.398,top-15.791,1,iron,0,.247)
  }
  f.box(u,18.326,v+.128,.39,.307,.413,limestone,5)
  for(const y of [low-.09,13.985,15.708,top+.103])lip(f,u,y,v-.102,w+.155,.139,.321,limestone)
}

function lowerBay(b,f,u,main=false){
  if(main){
    for(let j=-1;j<=1;j++)casement(b,f,u+j*1.054,8.033,.068,.648,.861,1,iron,concrete)
    return
  }
  casement(b,f,u,1.458,.082,1.782,2.262,1,iron)
  for(const s of sides){
    casement(b,f,u+s*.772,5.243,.087,1.015,1.716,1,iron)
    casement(b,f,u+s*.772,8.051,.087,.986,1.364,1,iron,limestone)
  }
}

function edges(f,w){
  panel(f,w*.5,14.553,.033,w,9.864,0xc68169,3)
  for(const [y,h,d,col] of [[.682,.784,.082,concrete],[3.847,.497,.204,limestone],[9.619,.266,.161,limestone],[18.991,.244,.195,cream],[19.961,.227,.341,limestone],[20.213,.326,.891,concrete],[20.43,.117,.958,cream]]){
    lip(f,w*.5,y,-.028,w+d*1.52,h,d,col)
  }
  for(let j=0;j<5;j++)panel(f,w*.5,1.303+j*.461,.021,w,.067,0x703e34)
}

function skyBox(f,u,y,v,w,h,d,n,rows){
  const opt={frame:0x78a49a,glass:green,bar:.092}
  curtain(f,u,y,v+d,w,h,n,rows,opt)
  for(const s of sides){
    const side=f.local(u+s*w*.5,0,v+d*.5,s*Math.PI/2)
    curtain(side,0,y,0,d,h,2,rows,opt)
    f.box(u,y+s*h*.5,v+d*.5,w+.331,.214,d+.139,edge,5)
    side.box(0,y,0,d,.213,.093,0x719489)
  }
  f.box(u,y,v+d+.071,w,.216,.115,0x719489)
}

export function commonsCollege(b,labels){
  const f=frame(b,X,Z,-.003262)
  edges(f.local(-13.185,0,0),30.65)
  for(let i=0;i<6;i++){
    const u=(i-2)*4.673
    lowerBay(b,f,u,i===2)
    upperBay(b,f,u,.072,3.387)
  }
  for(let i=0;i<7;i++){
    const u=(i-2.5)*4.673
    f.box(u,14.224,.097,1.082,9.023,.281,0xc6836c,3)
    f.box(u,9.949,.118,1.154,.222,.384,limestone,5)
    f.box(u,18.652,.087,1.236,.182,.413,limestone,5)
  }
  skyBox(f,12.521,6.107,.122,9.799,5.959,2.061,12,2)
  portal(b,f,labels)
}

// The Huron entrance sits beneath a shorter bay. The concrete side walls
// continue the plinth, leaving the main sidewalk unobstructed.
export function commonsHuron(b,labels){
  const {f,w}=wall(b,-330.75,242.6,-330.9,285.05)
  edges(f,w)
  const entry=13.917
  for(let i=0;i<8;i++){
    const u=3.226+i*5.174
    if(i!==2)lowerBay(b,f,u)
    upperBay(b,f,u,.086,3.598)
  }
  for(let i=0;i<=8;i++){
    const u=.984+i*5.084
    f.box(u,14.206,.048,.849,9.032,.206,0xbd7158,3)
  }
  const door=f.local(entry,0,0)
  skyBox(door,0,6.014,0,6.404,5.897,2.242,7,2)
  door.box(0,1.535,.113,6.387,3.05,.272,0x564d45,5)
  for(const s of sides){
    door.box(s*3.214,1.511,1.157,.37,3.047,2.317,concrete,5)
    curtain(door,s*1.72,1.436,.295,2.056,2.576,2,1,{frame:iron})
    light(door,s*1.571,2.971,1.114,.757)
  }
  door.box(0,1.502,1.219,.217,3.03,1.917,concrete,5)
  for(const s of sides)glassEntry(door,s*1.333,.083,.336,1.971,2,{frame:iron})
  door.box(0,2.827,2.26,2.837,.461,.235,iron)
  labels.add(door,0,2.827,2.391,2.708,.341,'Student Commons')
  paving(door,0,1.871,6.556,3.769)
}

// North service court. The 2013 existing plans show a three-bay
// auditorium at Huron, and a shallower stair and service bay to its east.
export function commonsNorth(b){
  const {f,w}=wall(b,-297.1,242.8,-330.75,242.6)
  edges(f,w)
  for(let i=0;i<3;i++){
    const u=22.537+i*3.931
    lowerBay(b,f,u)
    upperBay(b,f,u,.094,2.893)
    f.box(u-1.974,14.121,.051,.737,9.016,.279,0xc58164,3)
  }
  for(const y of [4.973,8.078,12.152,17.139]){
    const tall=y>10
    for(const u of [5.317,12.89,16.731]){
      casement(b,f,u,y,.102,tall?2.192:1.453,tall?2.766:1.792,tall?3:2,iron,concrete,.633)
    }
  }
  f.box(8.453,10.239,.199,1.427,20.554,.602,0xb5785f,3)
  for(let j=0;j<5;j++)panel(f,8.45,2.859+3.834*j,.526,.638,1.277,iron,16)
  for(const u of [2.072,5.457,12.894]){
    panel(f,u,1.579,.147,2.025,2.838,iron,16)
    lip(f,u,3.045,.071,2.366,.142,.392,concrete)
  }
  glassEntry(f,16.738,.061,.207,1.693,2,{frame:iron})
  f.box(16.739,2.687,.576,2.557,.192,1.272,steel)
  light(f,16.735,2.548,.769,.682)
  for(const u of [3.017,10.636,19.687])f.post(u,.034,.242,.074,19.982,iron,.074,6)
  for(let j=0;j<5;j++)panel(f,2.258+4.035*j,21.684,.144,1.603,1.133,iron,16)
  lip(f,10.669,24.087,.062,21.581,.186,.383,steel)
  lip(f,27.337,22.184,.078,12.343,.171,.342,steel)
}
