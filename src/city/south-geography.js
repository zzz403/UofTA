import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { geography, geographyRear } from './south-access.js'
import { wall, light, apron, iron } from './south-trim.js'

const stone=0xbdb29b, shadow=0x89765e, coping=0xdacfbb, patina=0x669787
const brick=0x8b5d46, dark=0x58362d, sash=0xb1a791
const floors=[3.568,8.039,12.472]

function cooling(f,u,y) {
  // Through-window units are interspersed among otherwise matching
  // sashes in the view from the corner of St George and Galbraith.
  f.box(u,y,.429,.723,.581,.66,0xb4b2aa)
  f.box(u,y,.767,.598,.426,.041,0x646b6a)
  for(let i=-2;i<=2;i++)panel(f,u,y+.078*i,.794,.534,.031,0x9e9f99)
  for(const side of [-1,1]){
    const v=u+.228*side
    f.line([v,y-.314,.693],[v,y-.68,.114],.029,iron)
  }
}

function unit(b,f,u,j,vent=false) {
  const y=floors[j]
  panel(f,u,y,.083,1.627,3.217,shadow,5)
  light(b,f,u,y,.114,1.317,2.831,3,6,sash,(Math.round(u*18+j))%8===5?1:0)
  panel(f,u,y-.161,.189,1.307,.081,0xc6bca9)
  for(const d of [-1,1]){
    f.box(u+d*.759,y,.069,.143,3.133,.197,stone,5)
    panel(f,u+d*.669,y,.164,.057,2.874,0x302217,10)
  }
  f.box(u,y+1.531,.065,1.748,.174,.219,stone,5)
  f.box(u,y-1.557,.113,1.774,.193,.329,coping,5)
  if(vent)cooling(f,u,y-.974)
}

function course(b,f,count) {
  panel(f,0,8.953,.043,f.w,17.979,brick,3)
  f.box(0,.627,.041,f.w,1.291,.261,0xaa957a,5)
  f.box(0,1.362,.133,f.w+.215,.181,.386,stone,5)
  f.box(0,10.246,.062,f.w+.172,.208,.301,stone,5)
  f.box(0,14.922,.102,f.w+.173,.146,.39,shadow,5)
  f.box(0,15.786,.219,f.w+.741,.312,.787,stone,5)
  f.box(0,15.999,.269,f.w+.962,.147,.967,patina,8)
  f.box(0,17.853,.103,f.w+.41,.231,.504,patina,8)
  const n=Math.floor(f.w/.567)
  for(let k=0;k<n;k++){
    const x=(k+.5-n*.5)*f.w/n
    f.box(x,15.394,.207,.218,.531,.54,dark,3)
    f.box(x,15.584,.313,.189,.205,.581,stone,5)
  }
  for(let i=0;i<count;i++){
    const x=(i+.5-count*.5)*f.w/count
    if(i%2&&i<count-1)continue
    panel(f,x,16.964,.084,1.829,1.182,0x52453d)
    b.level=1
    for(let j=-2;j<=2;j++){
      const u=x+j*.353
      panel(f,u,16.938,.118,.151,1.128,coping,5)
      panel(f,u,16.832,.127,.226,.348,coping,5)
      panel(f,u,16.498,.135,.278,.169,stone,5)
    }
    b.level=0
  }
}

function front(b,labels) {
  const f=wall(b,-160.9,109.05,-161.1,124.65)
  course(b,f,5)
  for(let i=-2;i<=2;i++)for(let j=i===0?1:0;j<3;j++)unit(b,f,i*2.916,j,(i+j+2)%4===1)
  const door=frame(b,geography.x,geography.z,geography.a)
  apron(door,0,0,2.864,10.285)
  door.box(0,1.846,.173,2.941,3.674,.196,shadow,5)
  glassEntry(door,0,.067,.312,2.067,2,{frame:0x54382a,h:2.442})
  for(let d of [-1,1]){
    door.box(d*1.182,1.771,.288,.266,3.341,.419,stone,5)
    door.box(d*1.182,.416,.301,.357,.803,.502,coping,5)
  }
  door.box(0,3.361,.327,3.011,.161,.581,stone,5)
  door.box(0,3.586,.425,3.202,.211,.989,coping,5)
  door.box(0,3.737,.461,3.339,.101,1.112,patina,8)
  labels.add(door,0,2.946,.321,2.171,.429,'Physical Geography')
}

export function physicalGeography(b,labels){
  front(b,labels)
  for(const [x,z,X,Z,n,side] of [
    [-159.8,126.35,-134.3,126.7,8,'south'],[-133.5,107.4,-159.65,107.05,8,'north'],
    [-134.1,125,-133.4,108.6,5,'east'],
  ]){
    const f=wall(b,x,z,X,Z)
    course(b,f,n)
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*f.w/n
      const j0=side==='south'&&Math.abs(u-5.76)<1.492?1:0
      for(let j=j0;j<3;j++)unit(b,f,u,j,side==='south'&&(i*7+j*3)%4===1)
    }
    if(side==='south'){
      const door=frame(b,geographyRear.x,geographyRear.z,geographyRear.a)
      apron(door,0,0,2.69,4.314)
      door.box(0,1.508,.186,2.921,3.019,.113,stone,5)
      glassEntry(door,0,.066,.252,2.259,2,{frame:iron,h:2.432,hood:1.261})
      labels.add(door,0,2.692,.352,1.986,.287,'45 St. George','stone')
    }
  }
  // Return the metal cornice over the shallow corner offsets.
  for(let [x,z,X,Z] of [[-159.8,124.65,-159.8,126.35],[-159.65,107.05,-159.7,109.05]]){
    const f=wall(b,x,z,X,Z)
    f.box(0,15.996,.228,3.258,.128,1.991,patina,8)
    f.box(0,17.853,.228,2.261,.237,1.601,patina,8)
  }
}
