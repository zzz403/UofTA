import {rehabObstacles,rehabStair} from './rehab-access.js'
import {musicStair,musicObstacles} from './music-access.js'
// College entrances along St George, Hoskin and Devonshire.
export const newman = {id:'NEWMAN',x:-158.697,z:-357.936,a:-Math.PI*.5,w:2.919,n:7,d:.331,rise:.166,pad:1.293}
export const wycliffe={id:'WY',x:86.794,z:-297.962,a:Math.PI-.00258,w:3.385,n:10,d:.329,rise:.168,pad:3.043}
// Elevated bridge footprints have no continuous wall at street level.
// The spans and abutments are built separately in south-bridges.
const elevatedOSM=new Set([1026901990,1034280135,204340752,984141060,991538588])
export function overhead(id){return elevatedOSM.has(id)}
export const devonPool=[-21.242,-381.297,17.052,4.23]
export const gardenFrames=[[-26,-389],[-17.1,-388.8],[-26,-375.6],[-17.2,-375.4]]
export const grahamEast={id:'GR',x:18.001,z:-381.511,a:Math.PI/2-.0111,w:2.718,n:7,d:.332,rise:.154,pad:1.54}
// 89 Chestnut. Keep a continuous setback behind the stair at street
// level. Only the exterior steps and their top landing are traversable.
export const chestStair={id:'CN',x:512.294,z:1052.311,a:Math.PI-.0099,w:2.226,n:62,d:.306,rise:(10.85-.057)/62,pad:1.917,rest:1.928}
export const chestPiers=Array.from({length:6},(_,i)=>[511.187+i*.069,992.703+6.741*i])
export const lawsonStair={id:'LAWSON',x:-36.333,z:-499.927,a:-Math.PI/2-.006,w:5.777,n:4,d:.376,rise:.142,pad:3.193}
export const lawsonPiers=Array.from({length:5},(_,i)=>[-38.601,-490.822+i*4.168])
export const larkinPiers=Array.from({length:6},(_,i)=>[-36.789-i*.039,-469.03+i*5.012])
export const gitPost=[-40.584,-479.212]
export const hildaSteps={id:'HI',x:-71.782,z:-483.85,a:Math.PI/2-.0091,w:3.357,n:4,d:.359,rise:.154,pad:2.811}
export const unionStair={id:'UP',x:-157.817,z:-232.238,a:-Math.PI*.5,w:4.084,n:4,d:.318,rise:.171,pad:2.714}
export const prichardStair={id:'DR',x:-97.02,z:-71.697,a:Math.PI/2-.00815,w:7.641,n:4,d:.436,rise:.19,base:0,pad:2.638}
export const gradStair={id:'GS',x:-153.235,z:-69.019,a:0,w:2.798,n:6,d:.326,rise:.16,pad:3.041}
export const mowatStair={id:'MM',x:-149.248,z:-37.112,a:-Math.PI*.5,w:2.532,n:6,d:.326,rise:.163,pad:3.233}
import {soStair,observatoryBarriers} from './observatory-access.js'
export const eastRail=[503.889,276.495,41.637]
export const brickRemnant=[482.129,255.413,41.29]
export const brownSteps={id:'BF',x:-362.22,z:-4.912,a:Math.PI/2-.0057,w:2.083,n:6,d:.306,rise:.166,pad:2.51}
export const stewartFlights=[-1,1].map(s=>({id:s<0?'EPW':'EPE',x:165.03,z:324.268,a:s*Math.PI*.5,w:2.566,n:18,d:.291,rise:.178,pad:3.268}))
export function stewartFloor(x,z){
 if(x>161.756&&x<168.304&&z>325.433&&z<327.82)return stewartFlights[0].h
 return 0
}
export const centralFlights=[brownSteps,...stewartFlights,soStair,gradStair,mowatStair,prichardStair,unionStair,rehabStair,chestStair,lawsonStair,hildaSteps,newman,wycliffe,grahamEast,musicStair]
export function landingPoint(s,u,v){
  const c=Math.cos(s.a),d=Math.sin(s.a)
  return [s.x+c*u+d*v,s.z-d*u+c*v]
}
export const bellCourt = [-86.485,-369.76]
export const darkMirror = [[-82.122,-360.786,14.793,2.185],[-85.606,-366.183,5.184,1.933],[-83.913,-368.211,1.798,2.136]]
export const porticoColumns = Array.from({length:8},(_,i)=>[-92.764+i*2.623,-358.752])
export const quadBenches = [[-88.92,-382.218],[-88.92,-397.916],[-78.79,-382.224],[-78.79,-397.91]]
export function centralObstacles({line,post,box}){
 for(const s of [-1,1])line(...landingPoint(unionStair,s*1.871,0),...landingPoint(unionStair,s*1.871,2.615),.224)
 post(-159.04,-227.721,.926)
 for(const s of [-1,1])box(...landingPoint(prichardStair,s*5.622,2.144),3.583,4.399,prichardStair.a)
 for(const s of [-1,1])box(gradStair.x+s*1.907,-66.344,1.003,.925)
 line(-149.32,-35.855,-152.723,-35.855,.158)
 line(-156.211,-44.941,-157.329,-44.163,.303)
 line(-157.329,-44.163,-157.311,-41.557,.294)
 line(-157.311,-41.557,-156.121,-40.901,.299)
 for(const s of [-1,1]){
   line(38.511,342.35+s*8.236-1.334,38.511,342.35+s*8.236+1.334,.244)
   post(39.058,378.7+11.459*s,.098)
 }
 // Original north wall, later side entrance and two strips of planting.
 line(101.089,364.908,120.72,364.955,.283)
 line(108.956,364.536,112.728,364.54,.322)
 line(100.539,365.485,100.492,392.378,.204)
 line(100.226,368.681,100.227,372.433,.258)
 box(67.4,366.547,8.882,2.319)
 box(86.907,366.547,17.644,2.319)
 box(95.347,366.176,1.435,.186,-Math.PI/2-.195)
 line(38.802,377.031,38.802,380.783,.246)
 line(38.812,386.327,38.812,389.062,.239)
 box(brickRemnant[0],brickRemnant[1],brickRemnant[2],.649,-.011)
 box(461.557,256.274,2.317,.271,-Math.PI/2-.011)
 line(503.726,297.314,504.052,255.677,.287)
 line(-362.345,-3.288,-359.547,-3.269,.337)
 post(-359.802,-6.131,.271)
 box(-360.986,-2.43,1.038,.092,.22)
 line(-362.073,-5.927,-362.084,-3.881,.237)
 line(156.562,323.003,173.496,323.003,.224)
 post(165.03,325.434,.477)
 for(const s of [-1,1]){
    line(165.03+s*3.426,325.355,165.03+s*3.426,327.58,.433)
 }
 post(175.062,327.283,2.427)
 post(154.753,325.963,1.601)
 post(175.46,356.179,2.693)
 observatoryBarriers({line})
 rehabObstacles({line})
 musicObstacles({line,post,box})
 // The base of the bell tower is already in the plan (OSM 376319921).
 for(const p of chestPiers)box(...p,.818,.812)
 for(const s of [-1,1])line(...landingPoint(chestStair,s*1.063,0),...landingPoint(chestStair,s*1.063,chestStair.length+.096),.193)
 line(...landingPoint(chestStair,-1.261,.092),...landingPoint(chestStair,1.265,.092),.28)
 for(const p of lawsonPiers)box(...p,.593,.569)
 line(-33.7,-442.859,11.439,-442.617,.246)
 line(-34.329,-445.003,-34.314,-448.457,.159)
 line(-34.166,-463.412,-34.149,-467.989,.218)
 line(-34.604,134.514,-30.152,134.541,.258)
 line(-34.677,134.739,-34.68,138.374,.252)
 line(-43.999,138.108,-34.498,138.146,.237)
 for(const p of larkinPiers)box(...p,.447,.613)
 box(...gitPost,.175,2.911)
 box(...devonPool)
 box(-35.105,-381.431,.601,4.12)
 for(const p of gardenFrames)box(...p,1.116,1.136)
 for(const s of [-1,1]){
    box(...landingPoint(lawsonStair,s*5.682,2.143),4.43,5.587)
    line(...landingPoint(lawsonStair,s*2.748,3.154),...landingPoint(lawsonStair,s*2.748,lawsonStair.length),.192)
    line(...landingPoint(hildaSteps,s*1.941,.093),...landingPoint(hildaSteps,s*1.941,2.534),.738)
    line(...landingPoint(hildaSteps,s*1.614,2.592),...landingPoint(hildaSteps,s*1.614,hildaSteps.length),.219)
    line(...landingPoint(grahamEast,s*1.344,.121),...landingPoint(grahamEast,s*1.344,grahamEast.length),.105)
    for(const x of [2.367,5.911,9.575,13.16,16.71,20.33]){
      box(.812-.0111*x*s,-381.044+x*s,.529,1.417)
      if(x*s<6.1)box(-8.743+x*s,-405.852+.0111*x*s,1.417,.548)
      if(x*s>-6.1)box(-9.382-x*s,-356.366-.0111*x*s,1.417,.548)
    }
 }
 box(57.45,-261.59,2.41,16.902)
 for(const pool of darkMirror)box(...pool)
 for(const p of porticoColumns)post(...p,.142)
 for(const p of quadBenches)box(...p,.728,2.23)
 box(-73.257,-360.55,2.179,1.587)
 line(-70.464,-362.164,-70.442,-360.33,.33)
 line(-61.335,-365.353,-59.068,-365.31,.408)
 line(-61.185,-361.084,-59.138,-361.053,.414)
 for(const side of [-1,1]){
   line(...landingPoint(wycliffe,side*1.679,.061),...landingPoint(wycliffe,side*1.679,wycliffe.length+.058),.319)
   box(...landingPoint(wycliffe,side*1.883,1.031),.853,2.145)
   const u=side*newman.w*.49
   line(...landingPoint(newman,u,.555),...landingPoint(newman,u,newman.length),.274)
 }
 line(-159.16,-356.39,-159.16,-351.23,.335)
 line(-158.11,-338.256,-151.095,-338.256,.387)
 line(-151.095,-338.256,-151.095,-343.587,.36)
 box(-131.04,-350.956,1.074,1.241)
 line(-132.88,-351.8,-132.88,-344.96,.269)
 line(-132.88,-344.96,-135.998,-342.946,.302)
 line(-135.998,-342.946,-137.412,-342.946,.312)
 for(const x of [-116.726,-114.816,-109.426,-107.56])box(x,-337.94,.703,1.096)
 line(-123.584,-342.93,-119.928,-342.93,.263)
}

