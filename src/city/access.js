import { stairBeds } from './forecourt.js'
import { welcomeHeight } from './welcome-path.js'
import {fisherWest, westApronHeight, fisherBarriers} from './fisher-access.js'
import {observatoryHeight} from './observatory-access.js'
import {simcoeHeight} from './rehab-access.js'
import {musicLevel} from './music-access.js'
import {centralFlights,centralObstacles,stewartFloor} from './central-access.js'
import {southFlights,southHeight,southObstacles} from './south-access.js'
import {bancroftHeight,bancroftObstacles} from './bancroft.js'
import {westFlights,westObstacles,westCornerHeight} from './west-access.js'
import { eastFlights,eastObstacles } from './east-access.js'
// Shared stone landings and straight flights. Visual treads and first-person
// height both use these dimensions. The landing stops at the actual facade.
export const fisher={x:-215.397,z:-355.04,a:1.02028,id:'RB',w:5.95,n:26,d:.384,rise:(3.7-.057)/26,pad:1.56,rest:1.672}
export const assemblySteps={id:'ONT',x:297.358,z:44.579,a:.0122173,w:19.602,n:11,d:.2,rise:.2,base:0,pad:4.97}
export const sfEntries=[
  {id:'SFN',x:-30.244,z:152.936,a:Math.PI*.5-.00335,w:3.465,n:5,d:.317,rise:.157,pad:1.212},
  {id:'SFS',x:-30.359,z:194.477,a:Math.PI*.5-.00335,w:3.436,n:7,d:.273,rise:.149,pad:1.216}
]
export const downeyStair={id:'RT',x:-152,z:-408.35,a:0,w:2.59,n:7,d:.3,rise:1.3/7,base:0,pad:3.15}
export const brennanStair={id:'BR',x:550.612,z:-342.191,a:-.01614,w:3.61,n:10,d:.361,rise:.16,pad:2.474}
export const flights=[
  ...centralFlights,
  ...southFlights,
  ...westFlights,
  ...eastFlights,
  brennanStair,
  downeyStair,
  ...sfEntries,
  assemblySteps,
  {id:"SP",x:-496.65,z:128.061,a:-.00574,w:3.833,n:6,d:.363,rise:.155,pad:1.458},
  fisher,
  fisherWest,
  {id:'VC',x:412.587,z:-461.657,a:-.01058,w:6.08,n:15,d:.339,rise:.16,pad:3.694},
  {id:'TC',x:76.875,z:-360.426,a:-.01215,w:7.462,n:9,d:.408,rise:.155,pad:2.153},
  {id:'GB',x:-148.658,z:174.314,a:-Math.PI*.5-.0027,w:16.983,n:5,d:1.332,rise:.153,pad:7.968},
  {id:'BA',x:-198.363,z:182.731,a:Math.PI*.5-.0073,w:4.318,n:6,d:.413,rise:.09,pad:5.141},
  {id:'BA44',x:-201.664,z:129.051,a:Math.PI*.5,w:2.154,n:5,d:.314,rise:.169,pad:1.146},
  {id:'HH',x:88.52,z:-181.047,a:-.017,w:7.076,n:4,d:.354,rise:.13,pad:1.247},
  {id:'HHE',x:134.31,z:-179.735,a:-.019,w:6.237,n:3,d:.364,rise:.137,pad:1.146},
]
for(const item of flights) {
  item.c=Math.cos(item.a)
  item.s=Math.sin(item.a)
  item.length=item.pad+item.n*item.d+(item.rest||0)
  item.h=item.n*item.rise+(item.base??.057)
}
// The top step of the diagonal stair cuts the south-east corner of the
// otherwise rectangular landing. Use the same plane for feet and concrete.
const east=-213.52,south=-351.507,north=-359.415,west=-227.56
const edge=fisher.pad+fisher.d*.871
export const landing=[
  [west,north],[east,north],
  [east,fisher.z+(edge-fisher.s*(east-fisher.x))/fisher.c],
  [fisher.x+(edge-fisher.c*(south-fisher.z))/fisher.s,south],
  [west,south],
]
// Sidney Smith's east terrace is modelled by the city as a vertical
// 1.6 m plinth. Five 11-riser stairs are mapped on the street side.
export const sidney={
  x:-204.441,z:-148.495,a:Math.PI*.5-.00774,
  width:57.931,depth:22.341,landing:1.64,
  trees:[[-202.3,-131.8],[-199.6,-154.4],[-200.6,-140.1],[-200.5,-163.0],[-199.9,-120]],
  rails:[-175.767,-168.437,-161.394,-156.49,-151.041,-142.68,-137.755,-133.629,-128.504,-122.992]
}
export const sidneyTreads=Array.from({length:11},(_,i)=>({
  edge:(i+1)*.441+(i>=5?1.432:0),height:sidney.landing-i*(sidney.landing-.051)/11
}))

export function sidneyHeight(x,z){
  const X=x-sidney.x,Z=z-sidney.z
  if(X< -23||X>7||Math.abs(Z)>29.184)return 0
  const fwd=X*.99997+.00774*Z,u=Z*.99997-.00774*X
  if(Math.abs(u)>sidney.width*.5||fwd< -sidney.depth)return 0
  for(const {edge,height} of sidneyTreads)if(fwd<=edge)return height
  return 0
}
export function treadHeight(x,z,checkFlights=true){
  if(x>72 && x<174 && z>79 && z<148) {
    const level=welcomeHeight(x,z)
    if(level)return level
  }
  if(x>161&&x<169&&z>325.4&&z<328){const y=stewartFloor(x,z);if(y)return y}
  if(x>71&&x<80&&z> -145.4&&z< -128.69){const y=observatoryHeight(x,z);if(y)return y}
  if(x>241&&x<244&&z>808&&z<821)return simcoeHeight(x,z)
  if(x>145&&x<223&&z>-494&&z< -475){const level=musicLevel(x,z);if(level)return level}
  if(x< -255&&x> -314&&z> -28&&z<87){const y=southHeight(x,z);if(y)return y}
  if(x> -376&&x< -354&&z>9.6&&z<19.2)return bancroftHeight(x,z)
  if((x> -477&&x< -471&&z> -461&&z< -446)||(x> -395&&x< -379&&z> -382&&z< -379)||(z< -1068 && z> -1096 && x< -518 && x> -533)||(x>-336&&x<-332&&z>-129&&z<-125)||(x>-208&&x<-202&&z>14&&z<19)){const corner=westCornerHeight(x,z);if(corner)return corner}
  if(x< -195&&x> -229&&z< -118&&z> -179)return sidneyHeight(x,z)

  if(x>-245&&x< -229&&z>-356&&z< -334){const h=westApronHeight(x,z);if(h)return h}
  if(x>=west&&x<=east&&z>=north&&z<=south&&
    (x-fisher.x)*fisher.s+(z-fisher.z)*fisher.c<=edge)return fisher.h
  if(!checkFlights)return 0
  for(const {x:a,z:b,w,n,d,rise,pad,c,s,length,h,rest,base=.057} of flights){
    const X=x-a,Z=z-b
    if(Math.abs(X)>w+length||Math.abs(Z)>w+length)continue
    if(Math.abs(X*c-Z*s)>w*.5+.01)continue
    const t=X*s+Z*c
    if(t<-.26||t>length) continue
    let distance=t-pad
    if(rest&&distance>n*.5*d)distance=Math.max(n*.5*d,distance-rest)
    return t<=pad?h:base+rise*(n-Math.min(n-1,Math.floor(distance/d)))
  }
  return 0
}

export const colonnade={x:45.33,z:-179.542,a:1.702,length:13.335,count:5}
// Two entrances to Philosopher’s Walk. Reuse these surveyed centre
// lines in both the ironwork generator and the collision index.
export const alexandra=[[159.49,-700.43],[162.84,-700.38],[152.71,-703.36],[156.61,-703.37],[166.27,-703.1],[169.86,-703.02]]
export const bloorRails=[
  [[150.63,-697.67],[151.18,-703.35],[156.61,-703.37],[156.75,-702.21],[157.43,-701.02],[158.38,-700.49],[159.49,-700.43]],
  [[162.84,-700.38],[164.67,-700.58],[165.3,-701.04],[165.86,-701.69],[166.27,-703.1],[171.31,-702.99],[172.31,-698.58],[171.1,-670.28]],
  [[159.49,-700.43],[159.52,-698.29],[158.77,-697.8],[158.23,-696.87],[158.06,-695.88],[158.43,-694.52],[159.82,-693.25],[161.22,-693.02],[163.76,-684.86]],
  [[166.42,-685.58],[163.58,-694.62],[163.78,-696.68],[162.79,-698.17],[162.84,-700.38]]
]
export const bennett={x:154.697,z:-347.038,a:.232}
export function accessObstacles({post,box,line}){
  for(const bed of stairBeds)box(...bed)
  fisherBarriers({line,post})
  bancroftObstacles({post,line})
  westObstacles({post,box,line})
  eastObstacles({post,box,line})
  southObstacles({post,box,line})
  centralObstacles({post,box,line})
  const br=brennanStair
  const portico=(x,z)=>[br.x+x*br.c+z*br.s,br.z+z*br.c-x*br.s]
  line(...portico(-2.038,.098),...portico(2.038,.098),.294)
  for(let s of [-1,1]){
    line(...portico(s*2.026,-1.281),...portico(s*2.026,.173),.326)
    line(...portico(s*1.922,.022),...portico(s*1.922,br.length+.174),.364)
  }
  post(484.834,-300.817,2.143)
  box(-163.783,-387.571,.889,8.117)
  line(-153.364,-408.35,-153.364,-401.935,.288)
  for(let k=0;k<alexandra.length;k++)box(...alexandra[k],k<2?.99:.651,k<2?.989:.648)
  for(let j=0;j<bloorRails.length;j++) {
    const points=bloorRails[j]
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],j<2?.289:.314)
  }
  for(let u of [-6.97,-2.157,2.157,6.97]){
    box(bennett.x+Math.cos(bennett.a)*u,bennett.z-Math.sin(bennett.a)*u,.86,.86,bennett.a)
  }
  for(const side of [-1,1])post(-227.115,-355.461+side*1.367,1.147)
  for(const z of [165.86,182.775])line(-148.869,z,-161.691,z-.038,.187)
  for(const s of [-1,1]){
    line(76.87+s*3.654,-360.41,76.801+s*3.654,-354.256,.293)
    post(76.874+s*3.819,-355.124,.512)
    post(76.871+s*5.758,-360.298,.853)
  }
  for(const s of [-1,1])line(-449.931,5.971+s*1.946,-445.632,5.971+s*1.946,.217)
  for(const s of [-1,1])line(-496.65+s*1.763,128.095,-496.67+s*1.763,131.657,.251)
  for(const {x,z,length} of sfEntries){
    line(x+.748,z-1.77,x+.748,z+1.77,.288)
    for(let s of [-1,1])line(x,z+s*1.772,x+length,z+s*1.772,.337)
  }
  for(const a of [-.644,0,.644]){
    const c=Math.cos(a),s=Math.sin(a)
    const x=-32.31+c*12.614,z=174.49+s*12.614
    line(x-s*1.453,z+c*1.453,x+s*1.453,z-c*1.453,.279)
  }
  const Q=assemblySteps
  const q=(u,v)=>[Q.x+u*Q.c+v*Q.s,Q.z-u*Q.s+v*Q.c]
  line(...q(-9.854,0),...q(9.854,0),.347)
  for(const s of [-1,1]){
    line(...q(s*9.69,0),...q(s*9.69,Q.length),.327)
    line(...q(s*4.003,0),...q(s*4.003,Q.pad),.31)
    box(...q(s*3.993,4.539),2.718,1.085,Q.a)
    box(...q(s*9.189,4.539),1.288,1.073,Q.a)
  }
  for(const u of [-10.936,-3.963,3.963,10.936])post(...q(u,10.26),.531)
  line(221.336,-685.613,228.909,-690.218,.36)
  line(439.024,-477.834,439.024,-473.49,.428)
  box(-164.54,197.11,2.32,6.763,.008)
  const stair=(u,v)=>[fisher.x+fisher.c*u+fisher.s*v,fisher.z+fisher.c*v-fisher.s*u]
  line(-227.35,-359.415,-213.52,-359.415)
  line(-213.52,-359.415,-213.52,stair(2.975,.377)[1])
  line(-227.35,-351.507,-215.33,-351.507)
  line(...stair(2.975,.36),...stair(2.975,fisher.length),.284)
  line(...stair(-2.975,1.813),...stair(-2.975,fisher.length),.284)

  for(const z of [180.432,185.031])line(-198.351,z,-193.43,z,.268)
  for(let i=0;i<6;i++)post(-195.908,144.24+i*6.259,.162)
  for(const s of [-1,1])for(const t of [-1,1]){
    box(52.578+s*4.35,-190.224+t*6.874,2.04,2.023)
    box(52.578+s*6.594,-190.224+t*4.541,2.002,2.242)
  }
  for(const s of [-1,1]){
    const z1=sidney.z+sidney.width*.5*s
    line(-226.66,z1-.17,-198.182,z1+.049,.255)
  }
  line(-226.629,-177.318,-226.95,-119.563,.245,true)
  line(-221.545,-177.233,-221.615,-168.068,.25,true)
  line(-221.615,-168.068,-226.3,-168.115,.25,true)
  for(const [x,z] of sidney.trees)box(-201.274,z,6.42,2.56,sidney.a-Math.PI*.5)
  for(const z of sidney.rails)line(-204.697,z,-198.129,z-.05,.263)
  for(let z of [-162.051,-154.081,-146.111,-138.141,-130.171,-122.201])box(-219.28,z,.564,.68)
  for(let x of [-197.372,-200.842,-204.447])box(x,-178.106,.573,.772)
  const {x,z,a,length,count}=colonnade
  const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]
  line(...at(-length/2,-1.32),...at(length/2,-1.32),.459)
  for(let i=0;i<=count;i++)post(...at((i/count-.5)*length,1.24),.251)
  // Door leaves and raised stone jambs sit in front of the survey planes.
  line(-145.311,-187.75,-145.293,-183.364,.252)
  for(const s of [-1,1])for(const t of [-1,1]){
    box(480.36+2.812*s,-527.601+3.852*t,.91,.836)
  }
  for(const [x,z] of [[88.461,-181.014],[134.303,-179.725]]){
    line(x-3.067,z+.422,x+3.067,z+.532,.248)
  }
  for(let x of [84.84,92.12,130.61,138.04])box(x,x<100?-180.487:-179.127,1.236,1.343)
  for(let x of [84.969,92.068,131.08,137.532])post(x,x<100?-178.3:-177.1,.157)
}

