// McLennan is one storey higher at the doors than at the sidewalk.
// The three flared wedges in the survey sit on the same 1.9 m plinth.
export const deckY = 1.918
const landing = 1.128
function terrace(id, x, z, a, w, depth) {
  return { id, x:x-landing*Math.sin(a), z:z-landing*Math.cos(a), a, w,
    n:11, d:depth/11, rise:(deckY-.057)/11, pad:landing }
}
export const eastMP = terrace('MPE', -255.61, 39.775, Math.PI/2-.0083, 7.355, 3.897)
export const westMP = terrace('MPW', -312.856, 39.32, -Math.PI/2-.0083, 7.369, 3.914)
export const southMP = terrace('MP', -281.35, 86.725, -.0083, 5.036, 3.365)
export const deckSteps = [eastMP, westMP, southMP]
export const towerGrid={x:-297.489,z:58.789,a:-.0082,depth:13.012,w:22.759}

// Each staircase addresses a separate projecting bay on College Street.
export const wallbergSteps = [
  {id:'WB', x:-54.75, z:289.172, a:-.008, w:16.94, n:10, d:.395, rise:.141, pad:1.517},
  {id:'WBW', x:-121.295, z:289.172, a:-.008, w:16.56, n:10, d:.395, rise:.141, pad:1.517},
]
export const collegeKS = {id:'KS',x:-202.31,z:276.97,a:-.0208,w:10.135,n:16,d:.397,rise:.151,pad:1.698,rest:1.272}
export const georgeKS = {id:'KSE',x:-194.434,z:215.872,a:Math.PI/2-.0174,w:5.119,n:4,d:.329,rise:.139,pad:1.307}
export const miningCollege={id:'MB',x:60.875,z:289.026,a:.002865,w:6.037,n:19,d:.387,rise:.159,pad:1.679}
export const miningWest={id:'MBW',x:20.176,z:277.228,a:-Math.PI*.5+.003697,w:5.276,n:17,d:.296,rise:.172,pad:1.452}
export const miningSteps=[miningCollege,miningWest]

export const anthropology={x:-315.625,z:110.05,a:Math.PI-.00336}
export const anthropologySteps=[-1,1].map(dir=>{
  const [x,z]=at(anthropology,dir*5.413,0)
  return {id:dir===1?'APW':'AP',x,z,a:anthropology.a,w:4.117,n:6,d:.329,rise:.157,pad:1.627}
})
export const health={id:'HS',x:86.214,z:328.118,a:Math.PI-.00061,w:12.224,n:4,d:.402,rise:.147,pad:2.244}

export const healthPlanters=[[69.423,7],[112.07,12],[129.93,8]]
export const annex={id:'EA',x:-70.074,z:218.213,a:Math.PI*.5-.05654,n:3,d:.317,rise:.144,w:2.014,pad:.991}
export const annexNorth={x:-85.925,z:214.105,a:Math.PI+.003134}
export const marsBeds=[[427.051,440.137],[446.756,459.938]]
export const marsCourt={id:'M2C',x:443.403,z:335.584,a:Math.PI,n:6,d:.308,rise:.161,pad:.952,w:3.114}
export const marsWest={x:338.327,z:362.01,a:Math.atan2(-83.7,.9)}
export const marsNorth={x:377.304,z:341.201,a:Math.PI}
export const marsReturn={x:467.408,z:341.191,a:Math.PI}
export const marsEast={x:524.908,z:341.41,a:Math.PI+.012738}
export const prattNorth={x:-20.946,z:229.349,a:Math.PI}
export const prattEast={x:-20.926,z:250.361,a:Math.PI*.5+.02127}
export const fitzWest={id:'FGW',x:147.301,z:257.745,a:-Math.PI*.5+.002535,n:12,d:.291,rise:.159,pad:1.497,w:3.946}
export const fitzSouth={x:154.712,z:277.498,a:.00196}
export const fitzNorth={x:161.694,z:207.217,a:Math.PI+.0041}
export const bordenNorth={id:'NB',x:-436.24536,z:34.29813,a:Math.atan2(-8.25,7.6),
  n:4,d:.324,rise:.153,w:2.731,pad:2.971}
// A second landing abuts the top of the steps and reaches the far two
// arches. It has no treads. Both walking and rendering use this rectangle.
const [px,pz]=at(bordenNorth,-5.343,0)
export const bordenGallery={id:'NBP',x:px,z:pz,a:bordenNorth.a,n:0,d:.324,rise:0,
  base:bordenNorth.n*bordenNorth.rise+.057,w:7.955,pad:2.974}
export const bordenSouth={id:'SB',x:-408.816,z:86.987,a:Math.atan2(-.2,6.3),
  n:5,d:.329,rise:.158,w:3.068,pad:1.916}
export const huron={x:-331.23,z:205.09,a:Math.atan2(-25.05,-.15)}
export const mcmurrich={id:'MR',x:165.8248,z:125.454,a:Math.atan2(43.3,.1),n:2,d:.362,rise:.145,pad:1.152,w:2.967}
export const visitor={x:-106.13,z:41.9,a:0}
export const spadinaWest={x:-476.748,z:264.88,a:Math.atan2(-33.45,-.6)}
export const naylor={id:'NL',x:222.217,z:213.489,a:Math.atan2(11.9,-11.95),n:8,d:.331,rise:.154,pad:1.691,w:3.624}
export const naylorSouth={x:224.903,z:243.645,a:-.00365}
export const gallery={id:'CG',x:186.557,z:36.478,a:Math.atan2(30.25,.45),n:4,d:.354,rise:.151,pad:2.987,w:5.51}
export const geography={x:-160.996,z:116.503,a:Math.atan2(-15.6,-.2)}
export const geographyRear={x:-141.289,z:126.604,a:-.013725}
export const cumberland={id:'CU',x:-144.007,z:230.187,a:-Math.PI*.5,n:5,d:.312,rise:.16,pad:1.441,w:2.863}
export const rosebrugh={x:94.755,z:192.359,a:Math.PI-.0068}
export const haultain={x:66.173,z:247.7,a:0}
export const fields={x:-283.963,z:274.083,a:-.02282}
export const exams={x:58.206,z:389.775,a:-Math.PI*.5+.00306}
export const pharmacy={x:223.8,z:281.603,a:Math.PI*.5-.0018}
export const pharmacyNorth={x:209.5,z:257.5,a:Math.PI}
export const forecourt=[118.5,265,122.3,259.9]
export const donnelly={x:117.325,z:253.7,a:-.00232}
export const innovation={x:410.1,z:293.136,a:.00697}
export const gardenWest={x:381.526,z:280.799,a:-Math.PI*.5+.00943}
export const beds=[386.04,391.84,397.64,403.44,414.92,420.72,426.52]
export const southFlights=[...deckSteps,...wallbergSteps,collegeKS,georgeKS,...miningSteps,...anthropologySteps,health,annex,marsCourt,fitzWest,naylor,gallery,cumberland,mcmurrich,bordenNorth,bordenGallery,bordenSouth]

// Rebuild the three open edges in sections. Test height in the same
// rotated coordinate system so the seams at each landing are level.
export const plinth = [
  [-312.3,-27.85,-255.05,-27.4],
  [-255.05,-27.4,-255.58,36.14],
  [-255.64,43.41,-256,86.95],
  [-256,86.95,-278.87,86.77],
  [-283.83,86.73,-313.25,86.5],
  [-313.25,86.5,-312.89,42.97],
  [-312.83,35.68,-312.3,-27.85],
]

export function southHeight(x,z) {
  const dx=x+312.3, dz=z+27.85
  const u=dx+.0083*dz, v=dz-.00786*dx
  return u>=0 && u<=57.255 && v>=0 && v<=114.37 ? deckY : 0
}

export const mech = {x:20.105, z:219.216, a:-Math.PI/2-.0015}
export const astro = {x:-227.13, z:82.88, a:-.01568}

function at({x,z,a},u,v){
  return [x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]
}
function approach(s,run,w=s.w){
  const d=run+(s.pad?s.pad+s.n*s.d+(s.rest||0):0)
  return [[-w/2,0],[w/2,0],[w/2,d],[-w/2,d]].map(([u,v])=>at(s,u,v))
}

// The scanner uses even-odd filling. Trace the deck and its stairs as
// one ring to keep the top three landings from becoming holes.
const deckRim=plinth.flatMap(([x,z,X,Z],i)=>{
  const stair={1:eastMP,3:southMP,5:westMP}[i]
  if(!stair)return [[x,z]]
  const d=stair.pad+stair.n*stair.d+(stair===eastMP?5.278:0)
  return [[x,z],[X,Z],at(stair,stair.w/2,d),at(stair,-stair.w/2,d)]
})
export const southWalks=[
  deckRim,
  ...wallbergSteps.map(s=>approach(s,5.592)),
  approach(collegeKS,9.893),approach(georgeKS,4.37),
  approach(astro,9.334,3.238),approach(mech,14.94,7.188),
  approach(miningCollege,2.938),approach(miningWest,2.114),
  approach(anthropology,4.926,23.647),approach(health,3.483,19.988),
  approach(annex,1.628),approach(annexNorth,5.993,2.853),
  approach(marsCourt,11.428,3.764),
  approach(marsNorth,17.884,3.897),approach(marsReturn,17.886,2.901),
  approach(marsWest,12.934,5.456),approach(marsEast,17.384,3.382),
  approach(prattNorth,6.166,2.529),approach(prattEast,8.354,1.903),
  approach(fitzSouth,15.538,11.127),approach(fitzNorth,9.833,2.843),approach(fitzWest,2.496),
  approach(naylor,6.476),approach(naylorSouth,9.575,2.982),
  [[-337.94,225.68],[-324.24,225.63],[-324.17,217.006],[-292.107,217.19],
   [-292.16,237.073],[-324.251,236.891],[-337.972,236.48]],
  approach(bordenNorth,3.387),approach(bordenGallery,.042),approach(bordenSouth,2.231),
  [[-423.364,45.971],[-389.164,46.129],[-388.256,50.689],[-423.364,50.646]],
  [[-405.932,86.302],[-393.994,86.534],[-393.856,60.541],[-420.989,60.417],
   [-421.781,55.528],[-394.479,55.578],[-394.479,50.451],[-388.379,50.455],
   [-386.467,60.588],
   [-384.957,69.149],[-386.956,72.961],[-387.042,91.86],[-405.923,91.861]],
  approach(huron,7.254,5.646),
  [[-339.04,182.817],[-336.522,182.817],[-336.686,211.407],[-339.204,211.407]],
  approach(mcmurrich,2.264),
  approach(visitor,4.811,5.86),approach(spadinaWest,5.816,3.214),
  approach(gallery,9.346),approach(cumberland,15.927,2.844),
  approach(geography,10.285,2.864),approach(geographyRear,4.314,2.69),
  approach(rosebrugh,3.552,3.69),approach({x:104.2,z:260.927,a:0},2.733,4.013),
  approach(haultain,1.877,3.914),
  [[37.873,250.924],[37.924,267.38],[69.143,267.271],[69.143,250.924]],
  [[39.79,218.727],[39.744,246.461],[47.168,246.495],[47.188,218.734]],
  approach(fields,20.271,5.452),approach(exams,3.253,6.148),
  [[185.621,286.213],[222.173,286.362],[222.227,255.294],[227.059,255.294],[226.969,289.72],[185.62,289.72]],
  approach(pharmacy,10.974,4.141),approach(pharmacyNorth,10.127,2.681),
  approach(donnelly,4.573,6.19),
  approach({x:408.125,z:293.15,a:innovation.a},7.266,58.141),
  approach(gardenWest,7.982,4.626),
  [[372.584,265.313],[375.764,265.28],[375.963,282.207],[375.44,287.5],
   [376.901,293.764],[377.072,300.574],[373.711,300.603],[372.546,287.56]],
]

export function southObstacles({line, box}){
  // Recessed sash in the little court behind the east side of Bahen.
  line(-193.79,189.991,-193.858,193.386,.17)
  // The steel jamb of the first full-height pane east of Donnelly’s doors.
  line(119.852,252.826,119.964,252.829,.162)
  // Survey walls sit behind the entrance assemblies. Keep the camera in
  // front of the door leaves and projecting pulls on the final approach.
  for(const [s,half,depth] of [
    [mech,1.96,.28],[astro,1.215,.273],[health,2.84,.601],
    [collegeKS,1.41,.281],[georgeKS,1.418,.28],[fitzWest,1.254,.324],
    [fitzSouth,4.815,.366],[fitzNorth,1.32,.395],[prattNorth,1.294,.291],[rosebrugh,1.364,.372],
    [annexNorth,1.346,.288],[naylorSouth,1.161,.32],[mcmurrich,1.181,.314],
    [geography,1.282,.393],[geographyRear,1.244,.334],[spadinaWest,1.553,.368],
    [huron,1.281,.396],[bordenNorth,1.324,.406],[bordenSouth,1.285,.409],
    [innovation,3.932,.399],[gardenWest,2.389,.39],[marsNorth,2.49,.371],
    [marsReturn,2.548,.406],[marsWest,3.677,.405],[marsEast,3.088,.414],
    ...wallbergSteps.map(s=>[s,1.411,.411]),
    ...anthropologySteps.map(s=>[s,1.568,.331]),
    ...miningSteps.map(s=>[s,1.486,.394]),
  ])line(...at(s,-half,depth),...at(s,half,depth),.249)
  // Keep street-facing shopfronts, the loading shutter and the Exam
  // Centre's older entrance in front of the source wall section.
  line(-476.91,251.23,-477.51,284.47,.245)
  line(-477.11,284.91,-446.19,285.45,.245)
  line(-330.17,225.423,-325.78,225.456,.246)
  line(57.589,397.29,57.598,399.91,.252)
  line(-331.588,201.71,-331.657,208.433,.243)
  for(const edge of plinth)line(...edge,.276)
  for(let i=0;i<4;i++){
    const face={...towerGrid,a:towerGrid.a+i*Math.PI/2}
    for(let j=-2;j<=2;j++)box(...at(face,j*face.w*.25,face.depth+.148),.746,.775,face.a)
  }
  line(...forecourt,.512)
  box(-406.716,59.221,16.314,2.668,-.00711)
  for(const u of [-1.868,1.868])box(...at(bordenNorth,u,2.938),.526,.571,bordenNorth.a)
  line(...at(bordenNorth,-9.524,2.934),...at(bordenNorth,-1.498,2.934),.436)
  line(...at(bordenNorth,-1.426,2.943),...at(bordenNorth,-1.426,4.216),.291)
  line(...at(bordenNorth,1.426,2.943),...at(bordenNorth,1.426,4.216),.291)
  box(...at(bordenNorth,-2.278,4.389),1.202,.173,bordenNorth.a)
  for(const sign of [-1,1]){
    line(...at(bordenSouth,sign*1.532,.143),...at(bordenSouth,sign*1.532,3.503),.188)
  }
  box(166.096,131.969,.58,7.618,mcmurrich.a-Math.PI*.5)
  box(165.95,75.75,.839,.839)
  box(148.5,75.25,.839,.839)
  // Simcoe's projecting sill and belt course face the Visitors Centre.
  // Keep the eye in front of both when backing up in this narrow lane.
  line(-107.61,49.86,-90.39,49.86,.288)
  box(-476.66,284.973,.27,.263)
  box(-126.813,241.832,3.46,1.681)
  box(...at(gallery,4.249,6.077),1.564,.164,gallery.a)
  line(...at(gallery,-1.779,.393),...at(gallery,1.779,.393),.469)
  for(const d of [-1,1]){
    line(...at(mcmurrich,d*1.487,.105),...at(mcmurrich,d*1.487,1.753),.347)
    box(...at(visitor,d*1.573,1.517),.235,.235)
    box(...at(visitor,d*2.263,.197),.613,.452)
    line(...at(naylor,d*1.799,.138),...at(naylor,d*1.799,4.419),.232)
    box(...at(naylor,d*1.451,.472),.503,.637,naylor.a)
    box(...at(gallery,d*2.526,2.507),.306,.306,gallery.a)
    line(...at(gallery,d*2.723,.231),...at(gallery,d*2.723,3.092),.331)
    line(...at(cumberland,d*1.371,.139),...at(cumberland,d*1.371,3.094),.189)
    box(...at(cumberland,d*1.334,1.285),.196,.21,cumberland.a)
  }
  for(const d of [-1,1]){
    line(...at(fitzWest,1.956*d,.138),...at(fitzWest,1.956*d,5.069),.227)
    box(...at(fitzWest,1.246*d,.482),.577,.672,fitzWest.a)
  }
  box(...at(fitzSouth,-5.852,3.764),.291,7.519,fitzSouth.a)
  box(...at(fitzSouth,5.86,3.764),.291,7.519,fitzSouth.a)
  box(...at(fitzSouth,7.691,5.846),1.459,.245,fitzSouth.a)
  for(const [x,X] of marsBeds)line(x,335.374,X,335.374,.694)
  for(const d of [-1,1]){
    line(...at(marsCourt,d*1.541,.069),...at(marsCourt,d*1.541,2.876),.29)
    box(...at(marsCourt,d*1.434,.324),.472,.472,marsCourt.a)
  }
  for(const d of [-1,1])box(104.2+d*1.64,261.448,.227,.227)
  for(const d of [-1,1])line(...at(annex,d*.931,.113),...at(annex,d*.931,1.949),.167)
  line(...at(haultain,-1.581,.285),...at(haultain,1.581,.285),.407)
  for(const x of beds)box(x,297.396,4.261,2.915)
  for(const s of miningSteps) {
    const run=s===miningCollege?s.length-5*s.d:s.length
    line(...at(s,0,s.pad+.031),...at(s,0,s.length+.084),.252)
    for(const d of [-1,1]){
      line(...at(s,d*s.w*.5,.153),...at(s,d*s.w*.5,run),.608)
      if(run<s.length)line(...at(s,d*s.w*.5,run),...at(s,d*s.w*.5,s.length+.083),.274)
      line(...at(s,d*1.488,.11),...at(s,d*4.152,.11),.416)
    }
  }
  for(const s of anthropologySteps){
    for(const d of [-1,0,1]){
      const u=d*(s.w*.5-.056)
      line(...at(s,u,d===0?s.pad:.112),...at(s,u,s.length+.219),.241)
    }
  }
  box(...at(anthropology,0,2.109),2.797,1.169,anthropology.a)
  for(const d of [-1,1]){
    for(const u of [3.227,9.812])box(...at(health,d*u,.681),.631,1.226,health.a)
    line(...at(health,d*6.022,2.223),...at(health,d*6.022,health.length+.185),.245)
  }
  for(const [x,n] of healthPlanters)box(x,326.177,n*1.072+.37,1.613)
  box(...at(fields,4.629,6.297),1.213,1.288,fields.a)
  for(const s of [-1,1]){
    box(...at(exams,s*2.539,1.041),.267,1.773,exams.a)
  }
  line(...at(exams,-2.526,.515),...at(exams,2.526,.515),.362)
  line(...at(fields,-2.97,.768),...at(fields,2.97,.768),.302)
  line(...at(fields,-5.341,15.316),...at(fields,-3.803,15.316),.315)
  line(...at(anthropology,-3.271,1.097),...at(anthropology,3.271,1.097),.352)
  for(const s of [-1,1]){
    box(...at(health,s*9.127,1.256),5.921,2.277,health.a)
    line(...at(anthropology,s*7.49,.539),...at(anthropology,s*14.859,.539),.337)
  }
  for(const s of deckSteps) {
    for(const dir of [-1,1]) {
      const u=dir*(s.w*.5-.072)
      line(...at(s,u,s.pad-.104), ...at(s,u,s.length+.057), .292)
    }
  }
  for(const s of wallbergSteps) {
    for(const dir of [-1,1]) {
      line(...at(s,dir*1.39,.397), ...at(s,dir*(s.w*.5+.48),.397), .524)
      box(...at(s,dir*4.861,.845),3.468, .436, s.a)
      line(...at(s,dir*3.031,1.848),...at(s,dir*3.031,s.length+.139),.273)
      line(...at(s,dir*(s.w*.5+.123),.199),...at(s,dir*(s.w*.5+.123),3.622),.537)
    }
  }
  line(...at(collegeKS,0,1.753),...at(collegeKS,0,collegeKS.length+.097),.288)
  line(...at(mech,10.467-.757,5.012),...at(mech,10.467+.757,5.012),.306)
  line(...at(astro,-5.374-.757,4.599),...at(astro,-5.374+.757,4.599),.306)
  box(...at(mech,1.982,1.374),.704,1.161,mech.a)
  for(const s of [collegeKS,georgeKS]){
    for(const dir of [-1,1]){
      line(...at(s,dir*1.287,.405),...at(s,dir*s.w*.5,.405),.442)
    }
  }
  for(const dir of [-1,1]){
    line(...at(georgeKS,2.401*dir,.239),...at(georgeKS,2.401*dir,2.879),.285)
    box(...at(collegeKS,dir*4.663,3.201),1.144,3.693,collegeKS.a)
    box(...at(mech,dir*2.724,1.032),.551,2.394,mech.a)
    box(...at(mech,dir*6.504,3.044),5.643,.802,mech.a)
    box(...at(astro,dir*1.664,.636),.342,1.477,astro.a)
  }
}
