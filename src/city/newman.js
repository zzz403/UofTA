import {frame,TAU} from './geometry.js'
import {panel} from './curtain.js'
import {arch} from './masonry.js'
import {newman} from './central-access.js'
import {light,flue,band,gable,roundDoor,prow} from './college-craft.js'

const pi=Math.PI,side=[-1,1],red=0xac543c,clay=0x9a5242,lintel=0xa98b79,rose=0xc69e88
const brown=0x49332b,lead=0x423b38,roof=0x53565b,rough=0x876d61,glass=0x403e3b
const style={trim:brown,stone:lintel,cols:1,rows:2,t:.083,glass,nose:.241}
const slender={...style,stone:null,t:.043,glass:0x454545}
function stoneBase(f,x,z,w,h=1.317){
 f.box(x,h*.5,z+.006,w,h,.094,rough,2)
 f.box(x,h-.041,z+.031,w+.03,.168,.226,lintel,5)
 for(let y=.247;y<h-.099;y+=.288)panel(f,x,y,z+.057,w,.026,0x5b463e)
}
function corbel(f,u,y,z){
 f.box(u,y-.053,z,.137,.211,.41,brown,10)
 f.box(u,y-.179,z-.103,.107,.156,.206,brown,10)
 f.line([u,y-.245,z-.085],[u,y-.025,z+.181],.054,brown,.061,5)
}
// The round west stair tower and the much smaller domed cupola above
// the east verandah have different silhouettes. The survey gave both
// of them the same cone.
function ring(f,b,y,r,R,col,tag=3,n=32){
 const at=(i,h,d)=>[Math.sin(i*TAU/n)*d,h,Math.cos(i*TAU/n)*d]
 for(let j=1;j<=n;j++)f.quad(at(j-1,b,r),at(j,b,r),at(j,y,R),at(j-1,y,R),col,tag)
}
function turret(b,X,Z,cupola){
 const f=frame(b,X,Z)
 if(!cupola){
   for(const [y,h,r,c,tag] of [[-.04,1.21,2.332,rough,2],[1.21,1.337,2.39,lintel,5],
     [4.628,4.867,2.348,lintel,5],[5.492,5.63,2.334,lintel,5],
     [8.928,9.041,2.364,clay,3],[9.648,9.814,2.406,red,3],
     [9.815,10.162,2.447,brown,10]])ring(f,y,h,r,r,c,tag)
   // Radial window frames follow the curved masonry, including their sills.
   for(let j=-3;j<=1;j++){
     const a=.856*j+.027
     const q=f.local(0,0,0,a)
     
     for(let y of [3.021,7.024])light(q,0,y,2.282,1.174,2.52,style)
     q.box(0,1.616,2.297,1.393,.219,.346,rough,2)
   }
   for(let j=0;j<32;j++){
     const g=f.local(0,0,0,j*TAU/32)
     g.box(0,9.427,2.309,.146,.338,.119,clay,3)
   }
   ring(f,9.982,10.037,2.19,2.56,lead,0)
   ring(f,10.031,10.286,2.551,2.496,lead,0)
   ring(f,10.275,14.741,2.507,.259,0xad5540,4)
   ring(f,14.625,15.401,.326,.035,0x68a896,8,14)
   f.post(0,15.31,0,.034,.76,0x6a9083,.014)
   return
 }
 for(const [y,h,r] of [[4.962,5.326,2.43],[8.138,8.449,2.385],[10.096,10.401,2.406]])ring(f,y,h,r,r,lead,10)
 for(let j=-2;j<=4;j++){
   const g=f.local(0,0,0,.571*j)
   light(g,0,9.274,2.287,1.156,1.462,slender)
   g.box(.641,9.27,2.253,.112,1.789,.163,brown,10)
 }
 ring(f,10.366,10.593,2.441,2.25,0x54443b,0)
 for(let i=0;i<10;i++){
   const a=i*pi/20,c=(i+1)*pi/20
   ring(f,10.532+2.564*Math.sin(a),10.532+2.564*Math.sin(c),2.251*Math.cos(a),2.251*Math.cos(c),0x985645,4,24)
 }
 f.post(0,13.007,0,.426,.608,0x84aa92,.098,12,8)
 f.post(0,13.566,0,.094,.491,0x6e9f8d,.026,8,8)
}
function crown(f,u,z,w,eave,rise,depth){
 gable(f,u,eave,z,w,rise,depth,red,roof,brown)
 for(const s of side)band(f,u+s*(w*.5+.28),eave-.253,u,eave+rise+.162,z+.329,.299,.188,brown,10)
 f.box(u,eave-.166,z+.157,w+.604,.312,.547,brown,10)
 f.box(u,eave-.012,z+.072,w+.595,.105,.574,lead)
 for(let j=0;j<13;j++)corbel(f,u+(j/12-.5)*(w+.287),eave-.307,z+.145)
}
// Corner mansion at St George and Hoskin. Its portal is on St George.
export function newmanHouse(b,labels){
 const front=frame(b,newman.x,newman.z,newman.a)
 const h=newman.h
 const x0=4.786
 stoneBase(front,x0,.009,5.718)
 prow(front,x0,4.87,.026,4.834,7.472,.747,.873,.873,red)
 for(const y of [1.365,4.779,5.579,8.485])prow(front,x0,y,.055,4.951,.185,.853,.941,.941,lintel,5)
 for(const s of side){
   const q=front.local(x0+s*2.008,0,.418,s*.71)
   for(const y of [3.002,7.01])light(q,0,y,.045,.728,2.492,slender)
 }
 for(const u of [x0-.712,x0+.712])for(const y of [3.006,7.023])light(front,u,y,.798,.975,2.519,{...style,stone:null})
 for(let i=0;i<2;i++)for(let j=0;j<13;j++)panel(front,x0+(j-6)*.221,4.998+i*.228,.794,.178,.162,i%2===j%2?rough:clay,5)
 for(const u of [7.993])for(const y of [3.025,7.053])light(front,u,y,.011,1.018,2.489,style)
 front.box(0,2.868,.117,3.328,5.896,.224,red,3)
 roundDoor(front,0,h,.266,1.128,.306,rose,0x542e20)
 arch(front,0,h+2.36,.62,1.454,1.454,.115,.361,lintel,19,2)
 for(const s of side){
   const x=s*1.332
   front.box(x,h+.395,.418,.52,.809,.679,rough,2)
   for(let i of [-1,1])front.post(x+i*.099,h+.811,.648,.127,1.377,rose,.121,9,5)
   for(let [y,w] of [[.823,.535],[.932,.455],[2.119,.45],[2.244,.521],[2.362,.62]])front.box(x,h+y,.492,w,.126,.647,lintel,5)
   for(let v of [1.122,2.334,3.536]){
     const y=v>newman.pad?h-(v-newman.pad)/newman.d*newman.rise:h
     front.post(s*1.424,y,v,.035,.94,0x333235)
   }
   front.line([s*1.424,h+.932,.976],[s*1.424,h+.932,newman.pad+.166],.039,lead)
   front.line([s*1.424,h+.932,newman.pad+.166],[s*1.424,1.031,3.687],.039,lead)
 }
 light(front,0,7.152,.023,1.105,2.296,style)
 front.box(0,h+3.184,.107,.184,.086,.192,0xffdeb4,6)
 crown(front,2.786,.372,9.128,8.654,5.38,1.95)
 // Second-floor balcony with the deep timber bressummer and pierced screen.
 panel(front,2.8,9.797,.424,6.464,2.272,0x291e19,10)
 for(let k=0;k<4;k++)light(front,k*1.255+.931,9.801,.455,1.056,1.826,slender)
 for(let k=0;k<=19;k++)front.box(-.472+k*.344,9.201,.844,.066,1.113,.083,brown,10)
 for(const y of [8.733,9.758])front.box(2.822,y,.839,6.839,.103,.205,brown,10)
 front.box(2.826,8.588,.532,7.128,.221,1.034,lead)
 labels.add(front,-1.87,1.593,1.31,1.036,.511,'Newman Centre')
 front.post(-1.87,.041,1.243,.046,1.887,brown)
 // Facade along Hoskin with a glazed three-light bay and two chimneys.
 const f=frame(b,-148.35,-343.551)
 stoneBase(f,0,.045,4.742)
 prow(f,0,4.796,.026,4.693,7.389,.655,.836,.836,red)
 for(const y of [1.45,4.976,5.633,8.489])prow(f,0,y,.037,4.882,.19,.768,.874,.874,lintel,5)
 for(const y of [3.118,7.013])for(const j of [-1,0,1])light(f,j*1.012,y,.727,.809,2.476,slender)
 crown(f,0,.649,5.585,8.863,4.587,3.789)
 for(let i=-1;i<=1;i++)light(f,1.016*i,9.782,.683,.894,1.244,slender)
 f.box(0,9.032,.741,3.421,.171,.249,rough,5)
 const flank=f.local(-4.674,0,-3.078)
 stoneBase(flank,.64,.007,3.268)
 light(flank,.514,6.876,.023,1.195,1.752,style)
 flank.box(.491,3.044,.025,1.137,2.726,.083,0x9a503d,3)
 gable(flank,.491,4.628,.274,1.806,.519,.388,brown,lead,lead,10)
 const rear=frame(b,-131.345,-351.811)
 for(const y of [3.1,7.137])light(rear,.658,y,.056,1.28,2.113,style)
 for(const [x,z,H] of [[-152.72,-348.412,14.428],[-143.295,-349.906,14.495],[-131.04,-350.956,14.421],[-151.96,-356.44,15.446],[-140.15,-356.23,15.209]]){
  const chimney=frame(b,x,z)
  const low=x> -132?-.08:7.19
  flue(chimney,0,low,0,.94,H-low,1.194,red,clay)
  chimney.box(0,H-3.942,0,1.257,2.894,1.418,red,3)
  chimney.box(0,H-2.519,0,1.338,.134,1.506,clay,3)
  for(let i of side)chimney.box(i*.226,H+.079,0,.272,.17,.797,0x5a3830)
 }
 turret(b,-156.55,-346,false)
 turret(b,-136.3,-347.3,true)
 // Low semicircular reading room, deep basement and stone coping.
 const sun=frame(b,-142.03,-341.065)
 // The curved front meets a flat deck, with a raised rectangular
 // skylight facing the original house wall.
 sun.box(.355,5.028,-3.035,8.774,.183,10.626,roof,4)
 sun.post(0,4.969,0,4.076,.159,lead,4.089,32)
 sun.post(0,1.108,0,4.083,.217,lintel,4.099,32,5)
 sun.post(0,-.031,0,4.057,1.222,rough,4.06,32,2)
 sun.box(-.248,5.412,-.997,2.881,.582,5.083,lead)
 for(let i=0;i<6;i++){
   sun.box(-.247,5.729,-3.055+i*.828,2.649,.044,.753,0x435762,1)
 }
 sun.box(4.619,2.511,1.476,1.761,5.009,1.708,red,3)
 light(sun,4.744,3.183,2.347,.919,1.47,{...style,tag:12})
 sun.box(4.757,5.014,1.592,1.814,.189,1.756,lead)
 // Edge of the basement retaining wall along the street.
 const wall=frame(b,-154.601,-338.256)
 for(const h of [.264,.617,.959]){
   wall.box(0,h,0,7.19,.346,.49,rough,2)
   wall.box(3.485,h,-2.485,.475,.35,5.293,rough,2)
 }
 wall.box(0,1.133,0,7.23,.093,.551,lintel,5)
 wall.box(3.494,1.133,-2.536,.535,.093,5.363,lintel,5)
 for(let i=0;i<10;i++)wall.post(i*.689-3.072,.521,-.472,.632,1.008,0x486225,.526,7,9)
 // The sheltered east porch follows the curve of the turret.
 const porch=frame(b,-136.3,-347.3)
 for(let y of [4.48,8.27]){
   ring(porch,y,y+.287,3.252,3.252,brown,10)
   ring(porch,y+.286,y+1.147,3.252,2.237,lead,4)
   ring(porch,y-.012,y,2.136,3.25,brown,10)
 }
 for(let i=0;i<6;i++){
   const rail=porch.local(0,0,0,.382*i)
   for(let y of [4.707,7.832])rail.box(0,y,3.04,1.248,.137,.16,brown,10)
   rail.post(0,.091,3.056,.092,8.253,brown,.076,7,10)
   for(let j=-2;j<=2;j++)rail.box(j*.238,7.429,3.027,.057,.866,.063,brown,10)
 }
 
 for(let j=-4;j<=4;j++){
   const s=sun.local(0,0,0,j*.227)
   const v=3.993
   if(Math.abs(j)<=2){
      light(s,0,3.574,v,.774,1.514,{...style,tag:12,cols:1,rows:1})
      light(s,0,.704,v,.675,.821,slender)
   }
   s.box(0,2.749,v,.973,.151,.346,lintel,5)
   s.box(0,4.428,v,.966,.157,.276,lintel,5)
   s.box(0,4.967,v,1.041,.158,.328,brown,5)
 }
 for(let s of side){
  const w=frame(b,s===-1?-145.993:-137.35,-340.991,s*pi*.5)
  stoneBase(w,0,.024,5)
  for(let j=-1;j<=1;j++)light(w,1.277*j,3.335,.031,1.016,1.86,style)
  w.box(0,4.917,.034,5.11,.169,.317,brown)
 }
 const back=frame(b,-151.502,-359.755,pi)
 for(let j=-2;j<=2;j++)for(let y of [3.017,6.917])light(back,j*2.771,y,.014,1.248,2.291,style)
 const wing=frame(b,-135.75,-361.206,pi)
 for(let i=-3;i<=3;i++)for(let y of [3.012,6.917])light(wing,i*2.342,y,0,1.114,2.2,style)
 const e=frame(b,-127.19,-356.45,pi*.5)
 for(const u of [-2.81,0,2.81])for(let y of [3.01,6.711])light(e,u,y,0,1.145,1.995,style)
 e.box(0,8.496,.056,9.776,.26,.481,lead)
}

