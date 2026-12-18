import * as T from 'three'
import { TAU,frame } from '../geometry.js'
import { contact,oval } from './shape.js'
import { roastingSpit } from './wrap.js'
import { actor,enamel,part,sub,silhouette,black,graphite,steel,ivory,amber,pane,warm,glow } from './street-art.js'
import { livery } from './livery.js'
import { van } from './lunch.js'
import { night } from '../../night.js'
const jade=0x087055, forest=0x054234, citron=0xffd563, tomato=0xe45126, tin=0xcdd2c8

// +Z is south towards College. The driver faces along St. George, the
// opening and counter face west towards the Bahen entrance.
function coachwork(b){
 const f=frame(b,0,0)
 f.box(0,.364,0,1.87,.254,6.29,graphite)
 f.box(0,.809,0,2.148,.831,6.471,jade)
 f.box(0,1.072,2.39,2.072,.402,1.613,jade)
 f.box(0,1.824,2.277,2.011,1.175,1.407,0x233440,pane)
 f.box(0,2.429,2.282,2.077,.399,1.51,jade)
 f.box(0,2.631,2.263,2.114,.117,1.611,ivory)
 f.box(0,1.916,1.564,2.141,1.488,.09,forest)
 f.box(1.037,1.952,-.767,.089,1.587,4.87,jade)
 f.box(0,1.918,-3.16,2.172,1.527,.171,jade)
 f.box(0,2.682,-.762,2.161,.738,4.968,jade)
 f.box(0,3.056,-.772,2.203,.08,5.019,ivory)
 f.box(0,3.196,-1.284,1.243,.279,1.278,tin)
 for(let j=0;j<8;j++){
   f.box(0,3.339,-1.815+j*.147,1.031,.027,.094,steel)
   for(const s of [-1,1])f.box(.627*s,3.19,-1.795+j*.14,.009,.168,.082,graphite)
 }
 f.post(.453,3.079,.712,.153,.256,steel,.153,14)
 f.post(.453,3.299,.712,.26,.06,graphite,.207,14)
 for(const s of [-1,1]){
  f.box(s*1.021,1.763,2.907,.062,1.051,.094,jade)
  f.box(s*1.018,1.761,1.714,.075,1.081,.16,jade)
  f.box(s*1.013,1.821,2.571,.04,1.069,.051,forest)
  f.box(s*1.074,1.26,2.379,.053,.06,1.563,tin)
  f.box(s*1.07,1.899,-3.197,.063,2.294,.073,tin)
  f.box(s*1.069,2.837,1.658,.057,.464,.093,ivory)
  f.box(s*1.078,1.062,0,.024,.045,6.436,citron)
  f.box(s*1.077,.507,0,.024,.099,6.436,forest)
  for(const z of [1.706,2.872]) f.box(s*1.084,.95,z,.013,.595,.012,forest)
  f.box(s*1.091,1.133,1.874,.054,.038,.175,steel)
  // Headlamps, mirrors, bumper rubbers and rear marker lights.
  for(const z of [3.227,-3.269]){
    f.box(0,.355,z,2.147,.166,.142,steel)
    f.box(s*.741,.358,z+Math.sign(z)*.052,.266,.139,.091,graphite)
    f.box(0,.373,z+Math.sign(z)*.083,.357,.142,.028,ivory)
    f.box(0,.407,z+Math.sign(z)*.105,.301,.014,.009,0x366193)
  }
  f.box(s*.792,.911,3.212,.422,.344,.078,black)
  for(let j=0;j<2;j++)f.box(s*.792,.832+j*.151,3.264,.358,.109,.053,j?ivory:amber,glow)
  f.box(s*.911,1.037,-3.263,.185,.373,.07,graphite)
  for(let j=0;j<3;j++)f.box(s*.911,.923+j*.106,-3.306,.14,.09,.029,j===2?amber:0xbe1b0a,glow)
  for(let j=0;j<2;j++)f.line([s*1.024,1.3+j*.665,2.787],[s*1.286,1.588,2.753],.021,steel)
  f.box(s*1.27,1.682,2.743,.198,.401,.061,black)
  f.box(s*1.27,1.682,2.705,.169,.367,.022,0x668495,pane)
  f.line([s*.311,1.265,3.109],[s*.453,1.467,3.02],.014,black)
  f.line([s*.108,1.405,3.026],[s*.831,1.511,3.017],.018,black)
  for(const z of [-2.021,2.071]){
    const tyre=(r,u,col,depth=.016)=>f.line([s*(u-depth),.398,z],[s*u,.398,z],r,col,r,26)
    tyre(.459,1.087,0x122328,.207)
    tyre(.396,1.129,black,.18)
    tyre(.35,1.139,graphite)
    tyre(.281,1.149,black)
    tyre(.25,1.162,tin)
    tyre(.212,1.17,graphite)
    tyre(.146,1.176,steel)
    tyre(.079,1.214,graphite,.05)
    for(let j=0;j<8;j++){
     const a=j*TAU/8
     const bolt=(radius,n,r,k)=>{const y=.398+radius*Math.sin(a),u=z+radius*Math.cos(a)
       f.line([s*(n-.014),y,u],[s*n,y,u],r,k,r,7)}
     bolt(.183,1.18,.023,tin);bolt(.104,1.195,.015,black)
    }
   }
 }
 f.box(0,.835,3.236,1.066,.548,.076,graphite)
 for(let j=0;j<9;j++)f.box(0,.609+j*.057,3.288,1.013,.021,.03,steel)
 f.box(0,1.77,2.997,.047,1.121,.045,forest)
 for(let j=-2;j<=2;j++)f.box(j*.393,2.635,3.074,.138,.069,.037,amber,glow)
 f.box(0,1.934,-3.249,1.859,1.077,.029,forest)
 for(let j=0;j<5;j++)f.box(0,.714+j*.077,-3.25,1.183,.036,.047,steel)
 // Clear rectangular hatch, stainless returns and a built-in menu panel.
 const k=frame(b,0,0,-Math.PI/2)
 k.box(-.707,1.139,1.084,3.139,.218,.085,jade)
 k.box(-2.75,1.702,1.032,.986,1.306,.099,jade)
 k.box(1.217,1.723,1.032,.765,1.397,.099,jade)
 k.box(-.689,2.66,1.088,4.872,.739,.06,forest)
 k.box(-2.744,1.628,1.101,.843,1.174,.054,tin)
 k.box(1.219,1.89,1.093,.592,.361,.042,black)
 k.box(-.321,.806,1.097,2.765,.409,.048,forest)
 for(const u of [-2.273,.846])k.box(u,1.782,1.067,.058,1.115,.111,steel)
 k.box(-.71,1.191,1.239,3.176,.089,.584,tin)
 k.box(-.71,1.133,1.505,3.162,.044,.038,graphite)
 for(const x of [-2.032,-.68,.618])k.line([x,.792,1.093],[x,1.152,1.489],.026,steel)
 // Pivoted sun shade with a scalloped canvas edge and under-counter lights.
 for(let i=0;i<15;i++){
  const a=-2.381+i*.223,d=a+.223,color=i%2?ivory:tomato
  k.quad([a,2.356,1.077],[d,2.356,1.077],[d,2.252,1.959],[a,2.252,1.959],color)
  k.box(a+.1115,2.208,1.956,.224,.096,.039,color)
  oval(b,[-1.956,2.161,a+.1115],[.021,.049,.111],color,0,10,5)
  if(i%2===1)oval(b,[-1.81,2.187,a+.112],[.039,.045,.039],ivory,0,9,5,glow)
 }
 for(const u of [-2.311,.881])k.line([u,1.654,1.122],[u,2.223,1.951],.023,steel)
 k.box(-.743,2.278,1.186,3.165,.048,.061,ivory,glow)
}
function kitchen(b){
 const f=frame(b,0,0,-Math.PI/2)
 f.box(-.68,1.748,-.932,4.557,1.397,.061,0x484b42,warm)
 f.box(-.68,1.254,-.716,4.612,.115,.607,tin,warm)
 // Tile joints, shelves, take-out containers and pantry supplies.
 for(let i=0;i<8;i++)f.box(-.72,1.329+.148*i,-.892,4.466,.007,.018,0x928574)
 for(let i=0;i<16;i++)f.box(-2.979+.289*i,1.837,-.89,.007,1.03,.015,0x777162)
 for(const y of [1.632,2.043]){
   f.box(-.73,y,-.755,4.288,.047,.351,steel)
   f.box(-.73,y-.024,-.629,4.217,.023,.037,citron,glow)
   for(let j=0;j<16;j++){
     const x=-2.79+j*.265
     if(j>8)for(let k=0;k<4+j%3;k++)f.box(x,y+.046+k*.033,-.732,.231,.024,.216,ivory,warm)
     else{
       f.post(x,y+.023,-.706,.067,.161,[tomato,0xb76c23,0x83964e,ivory][j%4],.063,10,warm)
       f.post(x,y+.179,-.706,.067,.031,forest,.067,10)
       f.post(x,y+.091,-.706,.068,.058,ivory,.068,10,warm)
     }
   }
 }
 // Grill, heating elements, drip pan.
 f.box(-1.772,1.707,.146,.68,.927,.158,graphite)
 for(const u of [-2.067,-1.501])f.box(u,1.715,.342,.051,.942,.412,tin,warm)
 for(let j=0;j<3;j++)f.box(-1.927+j*.153,1.725,.238,.071,.69,.045,0xf86119,glow)
 f.box(-1.778,1.285,.547,.613,.098,.691,tin,warm)
 f.box(-1.778,2.135,.438,.63,.117,.566,steel)
 f.post(-1.778,1.288,.62,.016,.811,tin)
 f.post(-1.778,1.328,.62,.201,.025,steel,.21,21)
 // Sauces and mise en place behind the lip of the counter.
 for(let j=0;j<3;j++){
   const u=.31+j*.12
   f.post(u,1.239,1.218,.047,.168,[tomato,ivory,amber][j],.046,13,warm)
   f.post(u,1.407,1.218,.046,.029,forest,.032,11)
   f.post(u,1.436,1.218,.015,.043,ivory,.006,10)
 }
 for(let j=0;j<4;j++){
   const x=-1.999+j*.246
   f.box(x,1.274,1.192,.226,.089,.185,graphite)
   f.box(x,1.312,1.192,.23,.032,.191,tin)
   for(let k=0;k<9;k++)f.box(x+Math.cos(k*8)*.064,1.342+.009*Math.sin(k*3),1.198+Math.sin(k*4)*.047,.053,.023,.045,[0x80ab31,0xd84427,0xc76a3c,0xc1406f][j],warm,k)
 }
 f.box(.029,1.256,1.216,.259,.049,.177,graphite)
 f.post(.029,1.274,1.22,.029,.101,steel)
 f.box(.029,1.382,1.261,.237,.151,.057,black)
 f.box(.029,1.389,1.294,.206,.129,.009,0x335f65,warm)
 f.box(.029,1.418,1.301,.175,.015,.009,0x9df8c7,glow)
 for(let j=0;j<4;j++)f.box(-.04+j*.046,1.365,1.302,.032,.038,.009,j===3?citron:ivory,warm)
 f.box(-.695,1.249,1.261,.465,.021,.324,tomato,warm)
 f.box(-.695,1.265,1.265,.421,.011,.294,ivory,warm)
}
export function foodTruck(group,shadows) {
 const root=sub(group,'BA Wrap Co. • shawarma truck',van.x,.054,van.z)
 const mat=enamel()
 const vanBody=part(root,mat,'Kitchen and step van',coachwork)
 const insides=part(root,mat,'Stainless galley and counter',kitchen)
 const rotisserie=part(root,mat,'Rotating shawarma',roastingSpit)
 rotisserie.position.set(-.62,1.359,-1.778)
 const art=livery(root)
 const cook=actor(root,mat,16,{name:'Cook',lit:true,plain:true,jacket:0xe4d9b8,pack:0x084633,face:0xbd8051})
 const {mesh,left,right,chest,head}=cook
 mesh.position.set(-.537,.281,-.692)
 mesh.rotation.y=-Math.PI/2
 part(chest,mat,'Apron',b=>{
    const f=frame(b,0,0)
    f.box(0,.174,.14,.338,.478,.033,forest,warm)
    for(const s of [-1,1])f.line([s*.107,.282,.142],[s*.066,.568,.079],.016,forest)
    f.box(0,.231,.161,.097,.022,.011,ivory,warm)
    f.box(0,.148,.16,.222,.119,.014,jade,warm)
 })
 const cast=silhouette(shadows,vanBody)
 const shade=contact(root,3)
 shade.reset()
 shade.add(0,.014,0,1.52,3.77)
 shade.add(0,.017,0,1.22,3.37)
 shade.add(-.828,.019,-.674,.995,2.267)
 shade.draw()
 return (x,z,time,meal)=>{
    const d=Math.hypot(x-van.x,z-van.z)
    root.visible=d<149
    cast(d<41)
    if(!root.visible)return
    const near=d<38
    mesh.visible=insides.visible=rotisserie.visible=near
    art.visible=d<89
    art.material.color.setScalar(night.value?.59:.91)
    if(!near)return
    cook.lod(d>15)
    rotisserie.rotation.y=time*.896
    const sale=meal.order!==null&&meal.age<.88?Math.sin(Math.PI*meal.age/.88):0
    const talk=Math.sin(time*2.81)
    head.rotation.set(.162+.1*talk-.15*sale,T.MathUtils.clamp((z-van.z+.69)*.209,-.71,.71),.041*talk)
    chest.rotation.set(.064+sale*.23,.13*Math.sin(time*.86),.02*talk)
    right.arm.rotation.set(-.47-.51*sale+.16*talk,0,-.117)
    right.elbow.rotation.set(-.59-.081*talk,0,.07)
    left.arm.rotation.set(-.39+.14*talk,0,.087)
    left.elbow.rotation.x=-.78-.27*talk
 }
}
