import { frame } from './geometry.js'
import { panel, glassEntry, curtain, parapet } from './curtain.js'
import { fitzWest, fitzNorth, fitzSouth } from './south-access.js'
import { wall, light, apron, placard, iron } from './south-trim.js'

const stone=0xcebfa8, warm=0xd7cbb8, concrete=0xb6ac9e
const brick=0x914e39, dark=0x804734, white=0xe3ddcd, brass=0xa29478
const steel=0x8b8d86, green=0x24423b
const sills=[4.651,9.649,14.196], heads=[7.628,12.174,16.278]

function sash(b,f,x,y,w,h,deep=false){
  const u=w*.5, t=y+h*.5, lo=y-h*.5
  panel(f,x,y,.091,w+.458,h+.467,stone,5)
  light(b,f,x,y,.12,w,h,w>1.273?4:2,h>2.227?6:4,white,(Math.round(x*41+y*71))%11===2?1:0)
  panel(f,x,y+h*.147,.181,w,.064,0xcac2b4)
  f.box(x,lo-.111,.081,w+.219,.147,.242,concrete,5)
  const m=w*.5+.188
  f.quad([x-m,t+.234,.109],[x+m,t+.234,.109],[x+m+.186,t+.592,.109],[x-m-.186,t+.592,.109],dark,3)
  f.quad([x-.116,t+.228,.123],[x+.116,t+.228,.123],[x+.184,t+.621,.123],[x-.184,t+.621,.123],warm,5)
  if(!deep)return
  for(const d of [-1,1]){
    f.box(x+d*(u+.165),y,.129,.181,h+.379,.286,stone,5)
    panel(f,x+d*(u+.212),y,.282,.042,h+.28,concrete,5)
  }
  f.box(x,t+.164,.114,w+.456,.178,.303,white,5)
}

function bay(b,f,x,impost=false,basement=true){
  if(basement)light(b,f,x,2.245,.177,1.518,1.416,4,3,steel)
  for(let j=0;j<3;j++){
    const y=(sills[j]+heads[j])*.5
    sash(b,f,x,y,1.483,heads[j]-sills[j],impost&&j<2)
    if(j===2)continue
    const t=sills[j]-.598
    panel(f,x,t,.084,2.013,.849,stone,5)
    panel(f,x,t,.095,1.682,.566,concrete,5)
    panel(f,x,t,.108,1.596,.468,0xc7bbab,5)
  }
  if(impost){
    f.box(x,8.176,.126,2.379,.111,.524,concrete,5)
    f.box(x,8.39,.141,2.515,.239,.544,warm,5)
    f.box(x,8.53,.168,2.663,.084,.644,stone,5)
  }
}

function cornice(f,over,tread=2.888) {
  const w=f.w
  f.box(0,1.79,.023,w,3.682,.237,concrete,5)
  f.box(0,3.527,.15,w+.259,.105,.363,warm,5)
  f.box(0,3.726,.118,w+.392,.214,.467,stone,5)
  f.box(0,8.538,.022,w+.122,.179,.247,stone,5)
  f.box(0,13.155,.054,w+.232,.457,.342,stone,5)
  f.box(0,13.764,.133,w+.361,.165,.565,warm,5)
  f.box(0,17.352,.026,w+.153,.324,.274,stone,5)
  f.box(0,17.642,.092,w+.237,.199,.421,warm,5)
  f.box(0,19.091,.094,w+.195,.121,.42,0xa7a297,5)
  if(!over)return
  const n=Math.round(w/.753)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*w/n
    f.box(x,13.547,.169,.383,.195,.314,stone,5)
  }
  const count=Math.floor(w/tread)
  for(let i=0;i<count;i++){
    const x=(i+.5-count*.5)*tread
    panel(f,x,18.535,.079,1.58,.594,0x675449)
    for(let j=-2;j<=2;j++){
      const u=x+j*.277
      panel(f,u,18.535,.092,.101,.622,stone,5)
      panel(f,u,18.467,.099,.181,.185,white,5)
    }
  }
}

function doorway(b,labels) {
  const f=frame(b,fitzSouth.x,fitzSouth.z,fitzSouth.a)
  f.box(0,.029,7.771,11.126,.09,15.572,0xb6b1a9,11)
  for(let i of [-2,-1]){
    const u=i*2.904
    light(b,f,u,1.562,.192,1.516,2.837,1,1,steel)
    panel(f,u,2.658,.241,1.405,.077,0xc2bfac)
  }
  for(const s of [-1,1]){
    // Both public entries on College are level with the new forecourt.
    const x=1.452+s*1.452
    f.box(x,1.467,.147,1.986,2.953,.17,0x635647,5)
    glassEntry(f,x-.132*s,.081,.246,1.213,1,{frame:iron,h:2.435})
    panel(f,x+s*.72,1.361,.246,.319,2.527,0x667469,14)
    f.box(x,2.793,.244,2.103,.128,.237,concrete,5)
    f.box(s*5.856,.263,3.764,.269,.591,7.519,concrete,5)
    f.box(s*5.856,.564,3.764,.291,.022,7.589,stone,5)
  }
  for(let k=0;k<3;k++){
    const x=(k-.5)*2.904
    f.box(x,2.888,.286,.106,.091,.194,steel)
    panel(f,x,2.861,.388,.089,.039,0xffde86,6)
  }
  for(let i=1;i<5;i++)f.box(-5.56+2.22*i,.079,7.771,.019,.012,15.492,0x817d74,5)
  for(let i=0;i<6;i++)f.box(0,.08,.496+2.527*i,11.062,.014,.023,0x8e8d87,5)
  placard(f,labels,7.691,5.846,'FitzGerald Building')
  labels.add(f,0,3.194,.161,2.83,.406,'150 College Street','stone')
}

function south(b,labels){
  const f=wall(b,147.35,277.5,183.75,277.4)
  cornice(f,true)
  for(let j=0;j<12;j++){
    const x=154.712+(j-2)*2.904-165.55
    bay(b,f,x,j>1&&j<7,j>3)
  }
  // Only the raised stair tower reaches above the parapet.
  const stair=wall(b,156.65,277.5,162,277.45)
  for(let x of [-1.187,1.187])light(b,stair,x,19.926,.092,1.096,1.174,3,3)
  doorway(b,labels)
}

function portal(b,labels){
  const f=frame(b,fitzWest.x,fitzWest.z,fitzWest.a),h=fitzWest.h
  const start=fitzWest.length-.023
  apron(f,0,start,fitzWest.w,2.503,0xb7ab9e)
  f.box(0,4.459,.191,3.759,5.346,.322,stone,5)
  f.box(0,6.754,.299,4.214,.252,.956,concrete,5)
  f.box(0,6.979,.391,4.436,.173,1.164,warm,5)
  f.box(0,7.169,.434,4.659,.194,1.263,stone,5)
  f.box(0,3.184,.361,1.977,2.549,.181,green,10)
  panel(f,0,3.223,.458,.074,2.433,0x172b22)
  for(let d of [-1,1]){
    for(let j=0;j<3;j++){
      const y=2.404+.824*j
      panel(f,d*.481,y,.465,.819,.697,0x315045,10)
      panel(f,d*.481,y,.477,.651,.563,green,10)
    }
    f.box(d*.116,3.082,.544,.047,.436,.081,brass)
    const u=d*1.246
    f.post(u,h+.026,.482,.247,4.354,stone,.208,10,5)
    f.box(u,h+.153,.476,.617,.387,.701,concrete,5)
    f.box(u,6.466,.447,.686,.337,.747,warm,5)
    f.box(u,6.274,.462,.57,.103,.657,stone,5)
    sash(b,f,2.913*d,4.585,.898,2.716)
    const x=d*1.956
    f.post(x,h-.054,.254,.039,1.017,iron)
    f.line([x,h+.931,.245],[x,h+.931,1.527],.037,iron)
    f.line([x,h+.931,1.501],[x,.973,5.018],.037,iron)
    for(let j of [0,4,8,11])f.post(x,h-j*.159-.052,1.614+j*.291,.039,1.001,iron)
  }
  panel(f,0,5.036,.357,1.861,.939,darkGreen,14)
  for(let i of [-2,-1,0,1,2])f.line([0,4.592,.383],[.389*i,5.498,.383],.031,brass)
  parapet(f,0,7.254,.926,3.136,.794,iron)
  sash(b,f,0,9.976,1.692,3.224,true)
  for(const d of [-1,1]){
    for(let j=1;j<3;j++)sash(b,f,d*2.816,(sills[j]+heads[j])*.5,1.362,heads[j]-sills[j])
    f.line([0,12.716,.282],[d*1.629,11.935,.282],.11,stone)
  }
  sash(b,f,0,15.248,1.414,2.124)
  f.box(0,11.901,.133,3.28,.218,.483,stone,5)
  labels.add(f,0,5.933,.368,1.896,.377,'FitzGerald','stone')
}
const darkGreen=0x26302c

function westernFront(b,labels) {
  const f=wall(b,147.25,238.05,147.35,277.5)
  cornice(f,true)
  for(let i of [-6,-5,-4,-3,-2,2,3,4,5,6])bay(b,f,i*2.835,false)
  for(let d of [-1,1]){
    const x=d*4.301
    f.box(x,10.763,.072,.662,13.82,.233,brick,3)
    for(let j=0;j<18;j++)f.box(x,4.146+j*.751,.094,.792,.342,.302,dark,3)
  }
  const wing=wall(b,145.7,208.65,145.8,238.05)
  cornice(wing,false)
  for(let i=-4;i<=4;i++)bay(b,wing,i*3.031)
  portal(b,labels)
}

function side(b,f,n,short=false){
  cornice(f,false)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*f.w/n
    for(let j=0;j<3;j++){
      const y=(sills[j]+heads[j])*.5
      light(b,f,x,y,.079,1.425,heads[j]-sills[j],4,5,white)
      f.box(x,sills[j]-.078,.071,1.589,.119,.236,stone,5)
    }
    if(short)continue
    light(b,f,x,2.316,.181,1.312,1.275,3,3,steel)
  }
}

function courtyard(b,labels){
  side(b,wall(b,153.85,208.65,145.7,208.65),3)
  side(b,wall(b,166.05,207.2,153.85,207.25),4,true)
  side(b,wall(b,178.2,208.6,166.1,208.6),4)
  side(b,wall(b,183.75,277.4,183.7,266.4),3)
  side(b,wall(b,173.6,249.95,173.9,237.55),3)
  const f=frame(b,fitzNorth.x,fitzNorth.z,fitzNorth.a)
  apron(f,0,0,2.843,9.833)
  glassEntry(f,0,.095,.263,2.104,2,{h:2.35,frame:iron,hood:1.286})
  f.box(0,2.987,1.552,2.334,.286,.062,iron)
  labels.add(f,0,2.987,1.588,2.261,.263,'FitzGerald Building')
  for(const face of [wall(b,162.35,266.45,162.3,250),wall(b,162.3,250,173.6,249.95),wall(b,173.729,266.4,162.35,266.45)]){
    const bays=Math.round(face.w/3.11)
    for(let j=0;j<bays;j++){
      const x=(j+.5-bays*.5)*face.w/bays
      light(b,face,x,1.849,.108,1.732,2.269,3,3,steel)
      for(let k=0;k<2;k++)sash(b,face,x,(heads[k]+sills[k])*.5,1.749,heads[k]-sills[k])
    }
    face.box(0,3.696,.119,face.w,.209,.414,stone,5)
    face.box(0,8.487,.135,face.w,.163,.373,white,5)
  }
  // South courtyard gained a glazed roof in the renovation.
  b.box(167.958,14.298,258.176,11.566,.134,16.683,0x567585,0,14)
  for(let i=0;i<6;i++)b.box(162.311+i*2.254,14.405,258.128,.137,.229,16.647,steel)
  for(let i=0;i<7;i++)b.box(167.969,14.429,250.058+2.669*i,11.407,.086,.081,steel)
  const q=wall(b,173.709,266.4,173.726,249.993)
  curtain(q,0,9.814,.056,q.w,8.954,8,4,{frame:steel,glass:0x607a82,low:true})
  q.box(0,5.294,-.238,q.w+.642,.407,.724,0x979b99,5)
  for(const d of [-1,1])q.box(d*8.051,9.779,-.137,.641,9.235,.635,steel)
}

export function fitzGerald(b,labels){
  south(b,labels)
  westernFront(b,labels)
  courtyard(b,labels)
}
