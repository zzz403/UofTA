import { westSills } from './west-sills.js'
import { northFlights,northObstacles,northFloor,learningHeight,height667,learningRamp,ramp667 } from './west-north-access.js'

// New College. The two flights up to 300 Huron share an upper landing.
// The two stairs in the quad follow the axes of the curved masonry walls.
export const westFlights = [
  {id:'NCH', x:-337.96,z:-129.54,a:Math.PI/2,w:2.56,n:8,d:.34,rise:.155,pad:2.678},
  {id:'NCHS',x:-336.621,z:-128.26,a:0,w:2.678,n:8,d:.369,rise:.155,pad:.026},
  {id:'NCE',x:-362.721,z:-170.811,a:-.25263646,w:5.449,n:6,d:.385,rise:.151,pad:1.771},
  {id:'NCW',x:-390.723,z:-169.881,a:.5820236,w:4.41,n:4,d:.496,rise:.161,pad:1.245},
  ...northFlights
]

// The paving is built with the individual façades. Mark it on the walking
// grid too, so that a handrail near a cell centre gets the same clearance
// recheck as sidewalk furniture. Use dimensions before access.js sets c/s.
const apron={
  IN:6.31,SUS:7.95,WWM:11.16,WWA:10.12,CIR:9.89,RWE:27.68,RWN:10.07,
  BIS:19.30,FCL:8.98,JICS:13.15,JW:8.57,AD:6.37,MK:13.06,CS:10.22,
  GE:8.44,GEL:7.4,SX:7.48,S42:7.48,S44:7.48,FE:9.42,GU:5.05,IA:6.85,
  LG:5.72,LGP:2.01,XG:5.25,GA:5.49,GAN:6.23
}
function walkRect(x,z,u,v){return [[x,z],[x,v],[u,v],[u,z]]}
export const westWalks=[
  ...westSills.map(([x,z,u,v])=>{
    const m=1.46/Math.hypot(u-x,v-z),dx=(z-v)*m,dz=(u-x)*m
    return [[x,z],[u,v],[u+dx,v+dz],[x+dx,z+dz]]
  }),
  ...westFlights.map(({x,z,a,w,id,pad,n,d,rest=0})=>{
    const c=Math.cos(a),s=Math.sin(a),half=w*.5+.21
    const end=apron[id]??pad+n*d+rest+1.08
    return walkRect(-half,-.23,half,end).map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
  }),
  // 300 Huron, Davenport, McCain, and the lateral approach at 230 College.
  walkRect(-335.4,-128.7,-332.35,-125.2),
  walkRect(-207.55,14.546,-202.482,18.499),
  walkRect(-531.069,-1086.951,-523.45,-1081.593),
  walkRect(-526.102,-1081.593,-523.45,-1077.231),
  walkRect(-450.018,3.849,-445.327,8.102),
  walkRect(-337.3,252.935,-330.83,259.765),
  walkRect(-323.401,285.147,-315.152,289.978),
  // The east gate at Sussex Court, Glen Morris and the Spadina ramps.
  walkRect(-346.8,-479.5,-344.287,-470.337),
  walkRect(-382.661,-401.488,-372.799,-395.451),
  walkRect(learningRamp.start,learningRamp.outer,learningRamp.end+1,learningRamp.inner),
  walkRect(ramp667.outer,ramp667.start-1.432,ramp667.inner,ramp667.end),
  walkRect(ramp667.outer,ramp667.end,-471.49,ramp667.south),
  walkRect(-518.028,-588.987,-512.052,-584.824)
]

// Two pairs of canopy piers with slatted seats frame a tree on Willcocks.
export const plaza = {x:-392.19,z:-107.213,a:-.01377, centres:[-10,10], pitch:4.018}
export const seatWidth=2.315,seatDepth=2.754

export function westObstacles({line,box,post}){
  northObstacles({line,box,post})
  for(const sill of westSills)line(...sill,.21)
  // Koffler House. The municipal wall turns behind a straight glazed
  // vestibule at the top of the east walk. access.js supplies its rails.
  line(-449.741,3.747,-449.741,8.195,.224)
  for(const z of [3.577,8.369])line(-450.731,z,-449.971,z,.197)
  line(-448.071,8.061,-448.071,9.586,.158)
  const atBay=i=>{
    const a=-1.189+i*.2287
    return [-446.961+3.573*Math.sin(a),-.298+3.573*Math.cos(a)]
  }
  for(let i=0;i<10;i++)line(...atBay(i),...atBay(i+1),.171)
  // Willcocks entries have timber leaves in front of the glazing.
  line(-457.61,-106.225,-451.722,-106.159,.187)
  line(-411.556,-111.618,-411.63,-106.983,.188)
  line(-381.672,-113.191,-377.749,-113.123,.191)
  // The north lobby of 45 Willcocks spans two surveyed supports.
  line(-456.253,-74.052,-464.632,-74.144,.267)
  const {x,z,a,centres,pitch}=plaza
  for(const centre of centres)for(const sign of [-1,1]){
    const u=centre+sign*pitch*.5
    box(x+Math.cos(a)*u,z-Math.sin(a)*u,seatWidth,seatDepth,a)
  }
  for(const stair of westFlights.slice(2,4)){
    const {x,z,w,c,s}=stair,r=w*.5-.093
    line(x+s*.292-c*r,z+c*.292+s*r,x+s*.292+c*r,z+c*.292-s*r,.175)
  }
  line(-337.713,-130.775,-337.713,-128.36,.157)
  // One shared handrail follows the diagonal between the street and path.
  line(huronCorner.x,huronCorner.z,-332.47,-125.22,.244)
  for(const stair of westFlights.slice(0,4)){
    const {x,z,c,s,w,length,id}=stair
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    for(const sign of [-1,1]){
      if(id==='NCHS' || (id==='NCH'&&sign===-1))continue
      const u=sign*(w*.5-.058)
      line(...at(u,.057),...at(u,length+.082),.253)
    }
  }
}

// Miter between the two approaches to the Huron doorway. Match the
// straight step edges and the landing of each neighbouring flight.
export const huronCorner={x:-335.282,z:-128.26}
export function westCornerHeight(x,z){
  if(x< -471&&z> -461&&z< -446)return height667(x,z)
  if(x< -379&&z> -382&&z< -379)return learningHeight(x,z)
  if(z< -1068&&x< -518){
    if(x>=-531.069&&x<=-523.45&&z>=-1086.951&&z<=-1081.593)return 1.128
    if(x>=-526.102&&x<=-523.45&&z>=-1081.593&&z<=-1077.231)return 1.128
    return 0
  }
  if(x> -217)return northFloor(x,z)
  const [east,south]=westFlights
  const a=(x-huronCorner.x)/east.d,b=(z-huronCorner.z-south.pad)/south.d
  if(a<0||z<huronCorner.z || a>=east.n||b>=south.n)return 0
  return east.h-east.rise*Math.floor(Math.max(a,b))
}
