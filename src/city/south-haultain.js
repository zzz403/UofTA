import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { haultain } from './south-access.js'
import { wall, light, iron } from './south-trim.js'

const brick=0xaf6e59, brickDark=0x764638, sandstone=0xb9997c, copper=0x456259
const floors=[5.969,11.618,16.774]

function sash(b,f,x,h,lower=false,trim=true) {
  const w=1.336,t=lower?2.968:3.135
  light(b,f,x,h,.079,w,t,3,5,0xa99e84)
  f.box(x,h-t*.5-.062,.132,w+.216,.119,.311,sandstone,5)
  panel(f,x,h,.159,w,.088,iron)
  if(!trim)return
  for(let d of [-1,1]){
    f.box(x+d*.727,h,.066,.095,t,.128,brick,3)
    const a=x+.68*d,y=h+t*.5
    f.quad([a,y,.143],[a+d*.288,y+.61,.143],[a+d*.372,y+.609,.143],[a+d*.097,y,.143],brickDark,3)
  }
  panel(f,x,h+t*.5+.319,.126,.135,.657,brickDark,3)
}

function cornice(f){
  f.box(0,3.284,.048,f.w+.211,.249,.32,brickDark,3)
  f.box(0,3.463,.088,f.w+.276,.154,.384,sandstone,5)
  f.box(0,14.317,.029,f.w+.091,.167,.229,brick,3)
  f.box(0,19.136,.058,f.w+.279,.172,.326,brickDark,3)
  f.box(0,19.372,.097,f.w+.312,.224,.365,iron)
  f.box(0,19.662,.222,f.w+.794,.321,.613,copper,8)
  f.box(0,19.974,.081,f.w+.413,.11,.411,brick,3)
  const n=Math.floor(f.w/.436)
  for(let i=0;i<n;i++)panel(f,((i+.5)/n-.5)*f.w,19.361,.29,.141,.16,copper)
}

function sides(b,f){
  cornice(f)
  for(let i=0;i<9;i++){
    const x=(i-4)*3.442
    for(let j=0;j<3;j++)sash(b,f,x,floors[j],j===0,false)
    light(b,f,x,1.86,.061,1.253,1.384,2,2,iron)
  }
  for(const d of [-1,1]){
    f.box(d*5.662,9.633,.085,.359,19.318,.261,brick,3)
    f.box(d*5.662,9.643,.236,.099,19.411,.095,copper,8)
  }
}

function arcade(f,x,open){
  const h=12.302
  if(open){
    panel(f,x,11.244,.173,1.297,2.119,0x243739,14)
    for(let j=1;j<=3;j++)panel(f,x,h-2.128+j*.532,.213,1.291,.034,sandstone)
    panel(f,x,11.583,.217,.047,2.961,sandstone)
  }
  const pt=(i,r,v)=>[x+r*Math.cos(i*Math.PI/14),h+r*Math.sin(i*Math.PI/14),v]
  for(let j=0;j<14;j++){
    f.quad(pt(j,.671,.227),pt(j,.843,.227),pt(j+1,.843,.227),pt(j+1,.671,.227),brickDark,3)
    if(open)f.tri([x,h,.172],pt(j,.657,.172),pt(j+1,.657,.172),0x2f4044,14)
  }
  f.box(x,10.124,.152,1.7,.152,.347,sandstone,5)
}

function centralTower(f) {
  for(const d of [-1,1]){
    const x=2.686*d
    f.box(x,11.039,.139,.51,22.136,.316,brick,3)
    for(let i=0;i<33;i++)panel(f,x,.428+i*.661,.303,.572,.073,brickDark,3)
    f.box(x,21.969,.163,.653,.162,.415,copper,8)
  }
  arcade(f,-1.053,true)
  arcade(f,1.053,false)
  f.box(0,14.983,.145,1.342,1.491,.241,brickDark,3)
  for(let j=0;j<10;j++)panel(f,0,14.403+.13*j,.284,1.094,.072,iron)
  f.box(0,22.031,.066,5.99,.154,.481,copper,8)
  // The small round oculus and crest sit above the horizontal cornice.
  f.line([-1.079,20.96,.062],[-1.079,20.96,.196],.721,brickDark,.721,16)
  f.line([-1.079,20.96,.183],[-1.079,20.96,.235],.586,0x45545c,.586,16,14)
  for(let d of [-1,1])panel(f,-1.079+d*.195,20.96,.241,.044,1.075,sandstone)
  f.quad([.7,21.409,.098],[1.598,21.409,.098],[1.512,20.671,.098],[.799,20.671,.098],sandstone,5)
  f.tri([.799,20.671,.098],[1.512,20.671,.098],[1.155,20.416,.098],sandstone,5)
}

function entrance(b,labels){
  const f=frame(b,haultain.x,haultain.z)
  f.box(0,1.622,.116,3.196,3.263,.36,brickDark,3)
  f.box(0,3.211,.238,3.546,.184,.584,sandstone,5)
  f.box(0,3.339,.265,3.691,.075,.631,copper,8)
  glassEntry(f,0,.078,.318,2.143,2,{frame:0x614638,glass:0x273335,h:2.467})
  for(const d of [-1,1]){
    f.box(d*1.351,1.638,.312,.265,3.174,.296,sandstone,5)
    f.box(d*1.351,.462,.341,.38,.916,.32,brickDark,3)
    f.box(d*1.948,2.441,.181,.184,.672,.23,iron)
    panel(f,d*1.948,2.458,.303,.118,.546,0xfde7c8,6)
  }
  labels.add(f,0,2.804,.332,2.164,.411,'Haultain Building')
  f.box(0,.031,.909,3.914,.105,1.87,0xb0a698,5)
}

function lane(b){
  // A service drive arrives from King's College Road. The paved court
  // widens at Haultain and turns down behind the mining building.
  b.quad([37.873,.041,250.924],[37.924,.041,267.38],[69.143,.041,267.271],[69.143,.041,250.924],0x807e75,5)
  b.quad([39.79,.042,218.727],[39.744,.042,246.461],[47.168,.042,246.495],[47.188,.042,218.734],0x87857c,5)
  b.box(40.268,.049,258.943,.268,.113,15.736,0xb3ac9e,0,5)
  for(let i=0;i<4;i++)b.box(44.42+6.137*i,.043,263.076,.079,.011,6.692,0xb8b298)
  for(const z of [252.462,259.944]){
    b.box(66.522,.047,z,.905,.026,.591,iron)
    for(let j=0;j<7;j++)b.box(66.16+j*.119,.064,z,.044,.017,.542,0x787a74)
  }
}

export function haultainBuilding(b,labels) {
  const f=wall(b,47.15,247.7,71.9,247.7)
  cornice(f)
  for(let i of [-1,1]){
    for(let j=0;j<3;j++){
      const x=i*(4.721+j*2.981)
      if(j!==1)sash(b,f,x,floors[0],true)
      sash(b,f,x,floors[1]);sash(b,f,x,floors[2],false,false)
      if(i<0||j===2)light(b,f,x,1.814,.073,1.309,1.531,2,2,iron)
    }
    for(let j=0;j<5;j++)f.box(i*(f.w*.5-.207),.357+j*.64,.108,.554+(j%2)*.176,.564,.242,brickDark,3)
  }
  f.box(.098,1.404,.139,2.426,2.833,.272,0x344e5a)
  panel(f,.098,1.435,.289,.063,2.732,iron)
  centralTower(f.local(.121,0,.021))
  sides(b,wall(b,47.2,215.85,47.15,247.7))
  sides(b,wall(b,71.9,247.7,71.95,216.7))
  entrance(b,labels)
  lane(b)
}
