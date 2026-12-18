import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { wall, lip, paving, sides, light } from './west-common.js'
import { casement, gable } from './west-forms.js'

const mint=0xc3ceb5, cream=0xd6ceb2, buff=0xb5a384, amber=0x8b7447
const tile=0x3f4349, alloy=0x83847a, red=0xa5322b, dark=0x44433b
const wood=0x896c46, hedge=0x445f34, trim=0xa5a58e, iron=0x393a36

function schoolWindow(b,f,u,y,v,w,h){
  casement(b,f,u,y,v,w,h,1,trim,buff,.533)
  const H=y+h*.5+.025
  for(let i=0;i<5;i++){
    const a=(i-2)*(w+.186)/5
    panel(f,u+a,H+.113-a*a*.176,v+.102,w*.201+.027,.211,buff,5)
  }
}

function siding(f,u,v,w,h){
  f.box(u,h*.5,v,w,h,.108,cream,10)
  f.box(u,h,v,w+.128,.126,.232,wood,10)
  for(let j=0;j<7;j++)panel(f,u,h*(j+.437)/7,v+.064,w,.026,trim)
  for(const s of sides)f.box(u+s*(w*.5-.071),h*.5,v,.126,h+.137,.167,wood,10)
}

function mansard(b,f,w,col){
  const Y=6.849,H=9.951
  f.quad([-.178,Y,.801],[w+.174,Y,.801],[w+.176,H,.179],[-.178,H,.179],tile,4)
  for(const s of sides){
    const u=s<0?0:w
    f.tri([u,Y,.79],[u,H,.157],[u,Y,.017],tile,4)
  }
  f.box(w*.5,Y,.327,w+.434,.219,1.025,buff,5)
  f.box(w*.5,H,.164,w+.371,.316,.451,dark)
  for(const u of [1.852,w-1.852]){
    f.box(u,8.462,.506,1.138,1.732,.882,col,7)
    casement(b,f,u,8.415,.983,.889,1.279,1,cream,ash,.666)
    gable(f,u,9.127,1.018,1.169,.589,.997,col,cream,7,tile)
  }
  f.line([w*.5,H,.23],[w*.5,Y,.841],.051,alloy,.051,6)
}
const ash=0xbaa98c

function sideEntrance(b,labels){
  const f=wall(b,-353.95,-424.8,-333.25,-424.7).f
  panel(f,10.353,3.408,.077,20.689,6.811,mint,7)
  lip(f,10.339,6.888,.067,20.832,.182,.241,ash)
  const u=16.89
  glassEntry(f,u,.068,.196,1.238,1,{frame:red,h:2.395,glass:dark})
  panel(f,u,2.828,.234,1.276,.628,dark,1)
  f.box(u,3.181,.537,2.167,.151,1.364,iron)
  light(f,u,3.066,.749,.343)
  for(const j of [5.247,9.818,12.762]){
    for(const y of [1.973,5.156])schoolWindow(b,f,j,y,.109,1.115,1.694)
  }
  for(let i=0;i<5;i++)casement(b,f,2.289+3.929*i,8.514,.136,1.338,1.546,2,cream,buff)
  const gate=frame(b,-328.336,-423.022,Math.PI*.5)
  siding(gate,-2.286,0,2.366,1.419)
  siding(gate,2.493,0,2.649,1.242)
  gate.box(0,.542,0,2.271,.896,.077,iron,16)
  for(const s of sides)gate.box(s*1.109,.664,.043,.127,1.329,.16,red)
  for(const y of [.161,.962])gate.box(0,y,.026,2.179,.089,.166,red)
  const sign=gate.local(-1.853,0,.395)
  sign.box(0,1.242,.003,1.131,1.336,.092,cream)
  labels.add(sign,0,1.354,.073,1.102,.29,'Campus Co-op')
  labels.add(sign,0,.739,.071,1.075,.219,'370 Huron','stone')
  for(const s of sides)sign.post(s*.57,.027,0,.051,1.931,iron,.047,6)
  paving(gate,0,.997,2.323,2.151)
}

function neighbour(b){
  const {f,w}=wall(b,-331.3,-432.25,-331.25,-439.1)
  panel(f,w*.5,3.543,.071,w,7.058,amber,7)
  mansard(b,f,w,buff)
  for(const u of [1.168,3.405,5.614])schoolWindow(b,f,u,5.042,.101,1.137,2.134)
  glassEntry(f,4.977,.09,.191,1.235,1,{frame:wood,h:2.413})
  casement(b,f,2.042,1.957,.162,1.697,1.977,2,cream,buff,.633)
  f.box(2.787,3.369,.956,5.579,.34,2.206,wood,10)
  f.box(2.788,3.572,1.028,5.921,.134,2.338,tile,4)
  for(const x of [.243,2.994,5.395])f.box(x,1.584,1.79,.214,3.222,.24,cream,10)
  siding(f,1.589,1.871,2.713,1.112)
  for(const p of [[-331.25,-439.1,-352.4,-439.15],[-352.4,-439.15,-352.45,-432.3],[-352.45,-432.3,-331.3,-432.25]]){
    const side=wall(b,...p)
    const n=side.w<8?2:4
    for(let i=0;i<n;i++)for(const Y of [1.827,5.156,8.444])casement(b,side.f,(i+.5)*side.w/n,Y,.137,1.192,1.621,2,dark,ash)
  }
}

// On Huron the small nursery faces east. The red doorway is around
// the south corner, inside a fenced entry yard.
export function coOp(b,labels){
  const {f,w}=wall(b,-333.25,-424.7,-333.2,-431.95)
  panel(f,w*.5,3.431,.084,w,6.867,mint,7)
  mansard(b,f,w,mint)
  for(const u of [1.395,3.614,5.831])schoolWindow(b,f,u,5.081,.126,1.017,2.04)
  schoolWindow(b,f,1.416,1.992,.124,1.062,2.783)
  f.box(4.938,1.842,.471,3.609,3.731,1.078,mint,7)
  for(const u of [3.984,5.755])schoolWindow(b,f,u,1.941,1.091,1.075,2.174)
  f.box(4.934,3.707,.517,3.909,.183,1.398,wood,10)
  f.box(4.926,3.843,.544,4.011,.129,1.484,iron)
  siding(f,4.779,1.845,5.008,1.291)
  for(let j=0;j<10;j++)f.box(2.515+j*.481,.478,2.274,.557,.891+(j%4)*.05,.63,hedge,9)
  sideEntrance(b,labels)
  const rear=wall(b,-353.95,-429.2,-353.95,-424.8)
  for(const u of [1.174,3.306])for(const y of [2.516,5.263,8.338])casement(b,rear.f,u,y,.112,1.242,1.604,1,cream,ash,.519)
  neighbour(b)
}
