// Local coordinates align with the surveyed walls. Narrow guard rails
// extend a short distance beyond the foot of each flight.
export const innis = {id:'IN',x:-196.797,z:-502.12,a:Math.PI*.5+.004425,w:8.23,n:3,d:.361,rise:.153,pad:2.551}
export const sussex = {id:'SUS',x:-235.481,z:-489.95,a:0,w:1.867,n:6,d:.293,rise:.153,pad:1.162}
const west=-Math.PI*.5
export const macArthur={id:'WWM',x:-157,z:-591.925,a:west,w:2.371,n:7,d:.306,rise:.153,pad:1.034}
export const industrial={id:'CIR',x:-157.599,z:-621.043,a:west-.02512,w:2.073,n:6,d:.317,rise:.153,pad:1.245}
export const annex={id:'WWA',x:-157.51,z:-645.45,a:west+.0167,w:2.127,n:7,d:.316,rise:.153,pad:1.352}
export const rwEast={id:'RWE',x:-221.2,z:-251.299,a:Math.PI*.5,w:3.619,n:8,d:.326,rise:.153,pad:1.087}
export const theatreOutline=[
    [-221.2,-255.45],[-215.45,-256.05],[-209.8,-257.1],[-205.9,-258.5],
    [-202.4,-260],[-203.45,-268.55],[-203.35,-272.4],[-202.4,-279.95],
    [-207.6,-282.35],[-210.3,-283.2],[-212.9,-283.85],[-217.55,-284.4],
    [-217.55,-285.8],[-234.35,-285.8],[-234.35,-282.45],[-235.95,-282.5],
    [-235.95,-257.35],[-234.75,-257.35],[-234.75,-254.1],[-229.7,-254.1],[-229.7,-247.05]
  ]
export const rwNorth={id:'RWN',x:-280.514,z:-247.473,a:Math.PI+.0035,w:8.536,n:5,d:.371,rise:.153,pad:1.925}
export const davenport={id:'LMS',x:-201.096,z:14.546,a:0,w:2.894,n:7,d:.343,rise:.153,pad:3.953}
export function northFloor(x,z){
  return x>=-207.55&&x<=-202.482&&z>=14.546&&z<=18.499?davenport.h:0
}
export const bissell={id:'BIS',x:-218.04,z:-430.414,a:1.042,w:3.423,n:22,d:.406,rise:(3.7-.057)/22,pad:3.311,rest:1.337}
export const facultyClub={id:'FCL',x:-432.704,z:-77.75,a:Math.PI+.00521,w:2.467,n:6,d:.297,rise:.153,pad:1.764}
export const commonsStair={id:'SUN',x:-315.616,z:286.742,a:west,w:3.391,n:9,d:.323,rise:.153,pad:4.171}
export const mccain={id:'JICS',x:-531.069,z:-1090.21,a:Math.PI/2,w:6.519,n:7,d:.358,rise:.153,pad:7.619}
export const mccarthy={id:'JW',x:-607.589,z:-1096.779,a:west+.00814,w:2.604,n:5,d:.323,rise:.153,pad:1.945}
export const enrolment={id:'AD',x:-193.8,z:-798.191,a:Math.PI/2,w:3.146,n:3,d:.344,rise:.153,pad:1.056}
export const observatory={id:'MK',x:-79.14454,z:-696.1919,a:Math.PI-.017792,w:3.967,n:15,d:.325,rise:.153,pad:1.563}
export const continuing={id:'CS',x:-195.746,z:-631.398,a:Math.PI/2,w:2.04,n:6,d:.319,rise:.153,pad:3.452}
export const gluskin={id:'GE',x:-198.05,z:-572.804,a:Math.PI/2,w:2.474,n:8,d:.319,rise:.153,pad:1.388}
export const gluskinLink={id:'GEL',x:-200.146,z:-560.127,a:Math.PI/2,w:2.193,n:5,d:.312,rise:.153,pad:.932}
export const sussexRow=[
  {id:'SX',x:-414.548,z:-495.05,a:0,w:2.264,n:5,d:.327,rise:.153,pad:1.791},
  {id:'S42',x:-421.039,z:-495.05,a:0,w:1.742,n:6,d:.314,rise:.153,pad:1.832},
  {id:'S44',x:-423.126,z:-495.05,a:0,w:1.742,n:6,d:.314,rise:.153,pad:1.832}
]
export const bloorSchool={id:'FE',x:-392.317,z:-700.569,a:Math.PI-.00991,w:5.069,n:8,d:.386,rise:.153,pad:2.28,rest:1.523}
export const sussexCourtStep={id:'SC',x:-348.571,z:-470.273,a:Math.PI-.009333,w:2.451,n:5,d:.297,rise:.153,pad:.806}
export const masseyFront=[-1,1].map(s=>({id:s<0?'GMW':'GM',x:-377.706+s*.054,z:-400.486,a:s*Math.PI*.5,w:1.904,n:12,d:.268,rise:.153,pad:1.298}))
export const learningEntry={id:'ER',x:-396.1,z:-379.35,a:Math.PI,w:4.4,n:6,d:.327,rise:.153,pad:2.108}
export const learningRamp={start:-393.9,end:-380.126,outer:-381.369,inner:-379.439}
export function learningHeight(x,z){
  const {start,end,outer,inner}=learningRamp
  if(x<start||x>end||z<outer||z>inner)return 0
  return .061+(learningEntry.h-.061)*(end-x)/(end-start)
}
export const unionDoor={id:'GU',x:-423.207,z:-2.826,a:-.006802,w:2.696,n:2,d:.356,rise:.153,pad:.903}
export const wrightHouse={id:'IA',x:-467.071,z:-599.414,a:west-.010807,w:2.308,n:6,d:.309,rise:.153,pad:1.744}
export const faskenStep={id:'LG',x:-471.721,z:-409.694,a:west-.00421,w:2.185,n:7,d:.287,rise:.153,pad:2.01}
const faskenPorch={id:'LGP',x:-471.731,z:-407.367,a:faskenStep.a,w:2.469,n:0,d:.287,rise:.153,pad:2.01,base:faskenStep.n*faskenStep.rise+.057}
export const gageNorth={id:'GAN',x:-267.45,z:320.3,a:Math.PI-.03467,w:3.716,n:7,d:.334,rise:.153,pad:1.803}
export const gageRoss={id:'GA',x:-259.1,z:331.85,a:Math.PI*.5-.02666,w:3.142,n:7,d:.296,rise:.153,pad:1.332}
export const commons665={id:'XG',x:-471.56,z:-445.393,a:west-.00421,w:2.411,n:5,d:.295,rise:.153,pad:1.775}
export const ramp667={start:-458.718,end:-448.979,outer:-475.982,inner:-474.236,south:-446.913}
export function height667(x,z){
  const {start,end,outer,inner,south}=ramp667
  if(x<outer||x> -471.49||z<start||z>south)return 0
  if(z>=end)return commons665.h
  return x<=inner?.062+(commons665.h-.062)*(z-start)/(end-start):0
}
export const northFlights=[innis,sussex,macArthur,industrial,annex,rwEast,rwNorth,davenport,bissell,facultyClub,commonsStair,mccain,mccarthy,enrolment,observatory,continuing,gluskin,gluskinLink,...sussexRow,bloorSchool,sussexCourtStep,...masseyFront,learningEntry,unionDoor,wrightHouse,faskenStep,faskenPorch,gageNorth,gageRoss,commons665]
// Set the eye collision a body radius in front of the actual door skin.
// The masonry face may be considerably farther back, especially at
// projecting vestibules. Lateral stairs and angled landings are separate.
const thresholds=[
  [innis,.289],[sussex,.291],[macArthur,.24],[industrial,.24],[annex,.24],
  [rwEast,.28],[rwNorth,.583],[davenport,.225],[facultyClub,.196],
  [mccain,.387],[mccarthy,.235],[enrolment,.443],[observatory,.32],
  [continuing,.245],[gluskin,.301],[gluskinLink,.303],
  ...sussexRow.map(stair=>[stair,.293]),[sussexCourtStep,.37],
  [learningEntry,.435],[unionDoor,.301],[wrightHouse,.228],
  [faskenPorch,.238],[gageNorth,.36],[gageRoss,.366],[commons665,.21]
]

export function northObstacles({line,box,post}){
  for(const [stair,depth] of thresholds){
    const {x,z,c,s,w}=stair
    const half=w*.5-.068
    line(x+s*depth-c*half,z+c*depth+s*half,x+s*depth+c*half,z+c*depth-s*half,.178)
  }
  // Bissell's door crosses the top landing diagonally.
  line(-218.449,-428.591,-215.162,-430.462,.201)
  // The stone jambs of 230 College face across the flight.
  line(-319.85,285.576,-318.832,285.581,.183)
  line(-316.569,285.586,-315.578,285.591,.183)
  line(-319.79,285.329,-315.639,285.337,.16)
  line(-331.296,253.116,-331.296,259.419,.158)
  line(-312.818,242.381,-314.863,242.369,.191)
  for(const z of [-1084.134,-1085.66,-1091.326,-1092.607])post(-530.34,z,.099)
  line(-525.633,-1078.902,-525.627,-1081.21,.183)
  // Outer edges of Gage's projecting columns, and the recessed legal
  // clinic vestibule to the right of its approach.
  for(const s of [-1,1]){
    const {x,z,c,s:t}=gageNorth
    post(x+t*.93+c*1.496*s,z+c*.93-t*1.496*s,.306)
    for(const g of [gageRoss,gageNorth]){
      const pt=(u,v)=>[g.x+g.c*u+g.s*v,g.z-g.s*u+g.c*v]
      line(...pt(.943*s,.528),...pt(1.584*s,g===gageRoss?.739:.596),.182)
    }
  }
  line(-471.959,-410.71,-471.963,-409.674,.181)
  line(-472.596,-409.619,-472.599,-409.094,.196)
  line(-472.596,-406.698,-472.599,-406.151,.179)
  line(-472.113,-448.942,-472.113,-446.992,.148)
  line(-517.502,-589.079,-517.515,-584.836,.167)
  // A single stair leads up to both buildings on Spadina Road.
  line(-531.072,-1093.514,-521.144,-1093.514,.185)
  line(-523.412,-1086.938,-521.139,-1086.938,.174)
  line(-523.412,-1086.938,-523.412,-1077.232,.151)
  line(-523.412,-1077.232,-526.102,-1077.232,.122)
  line(-523.412,-1090.963,-520.612,-1090.963,.12)
  box(-521.963,-1081.915,2.931,9.665,0)
  box(-524.736,-1074.438,2.589,5.443,0)
  box(-525.701,-1074.023,3.386,.901,mccain.a)
  box(-608.011,-1103.76,4.619,1.114,mccarthy.a)
  for(const s of [-1,1])box(-608.996,-1096.779+s*1.522,.798,1.667,mccarthy.a)
  box(-606.811,-1080.507,3.521,1.257,.012)
  line(-614.183,-1093.037,-614.201,-1080.041,.137)
  line(-614.201,-1080.041,-608.752,-1080.039,.137)
  for(const sign of [-1,1]){
    box(-193.627,-798.191+sign*2.568,2.072,1.022,enrolment.a)
    line(-193.707,-798.191+sign*2.031,-192.731,-798.191+sign*2.339,.166)
  }
  const {c,s}=observatory,x=-79.156,z=-695.548
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  for(const side of [-1,1]){
    line(...at(side*2.027,.149),...at(side*2.027,7.178),.238)
    post(...at(side*2.744,9.488),.334)
    line(...at(side*2.683,9.488),...at(side*14.393,9.488),.156)
  }
  line(...at(2.523,.463),...at(-2.523,.463),.152)
  for(const s of [-1,1])for(const d of [2.787,5.889])post(-191.05+d,-680.07+s*1.553,.111)
  box(-189.29,-673.228,9.69,1.58,Math.PI*.5)
  box(-411.403,-489.872,1.241,.224,0)
  box(-410.512,-493.451,3.063,.736,0)
  box(-418.046,-494.586,3.488,.944,0)
  box(-426.059,-494.591,3.201,.941,0)
  line(-392.275,-703.075,-392.248,-707.825,.113)
  for(const sign of [-1,1])post(-392.296+sign*2.563,-702.502,.358)
  for(const z of [-638.112,-646.776])box(-358.78,z,1.355,4.457,0)
  box(-362.102,-645.189,.356,2.569,0)
  box(-351.195,-653.379,4.157,.378,0)
  box(-392.305,-700.908,4.431,.441,0)
  line(-390.121,-701.26,-394.499,-701.304,.193)
  box(-345.805,-470.565,2.679,.741,.009)
  box(-351.106,-470.666,2.172,.801,.009)
  box(-381.801,-402.13,2.179,1.381,0)
  box(-377.697,-401.319,2.577,.447,0)
  box(-377.719,-399.131,2.089,.563,0)
  box(-380.352,-398.546,1.114,.218,0)
  for(const s of [-1,1])box(-377.702+s*1.839,-396.815,1.049,.875,0)
  line(-372.342,-401.558,-372.335,-395.556,.119)
  line(-372.335,-395.556,-374.184,-395.61,.13)
  for(const Z of [learningRamp.outer,learningRamp.inner])line(learningRamp.end,Z,learningRamp.start,Z,.114)
  line(-396.076,-381.618,-396.076,-383.788,.126)
  box(-392.512,-381.952,1.199,.193,0)
  box(-386.71,-381.868,9.488,.721,0)
  line(-328.336,-419.595,-328.336,-426.791,.149)
  box(-327.941,-421.169,.219,1.169,0)
  box(-331.453,-429.435,5.194,2.015,Math.PI*.5)
  line(-329.491,-432.445,-329.491,-435.181,.176)
  for(const z of [-435.25,-437.645])post(-329.508,z,.157)
  box(-428.959,-.453,8.336,4.853,-.007)
  box(-421.052,-.456,1.175,.249,0)
  line(-434.639,-30.692,-434.662,-28.515,.104)
  line(-434.682,-26.098,-434.691,-25.043,.104)
  box(-467.631,-595.573,1.258,3.947,0)
  box(-470.621,-597.61,.192,1.081,0)
  // The front stair at 655 Spadina arrives to the left of the portal.
  line(-473.733,-408.774,-473.748,-406.146,.163)
  line(-473.748,-406.146,-471.798,-406.142,.163)
  line(-476.238,-408.109,-476.291,-401.559,.114)
  line(-476.291,-401.559,-474.654,-399.194,.119)
  line(-474.654,-399.194,-472.179,-398.819,.112)
  line(-472.179,-398.819,-453.811,-398.748,.111)
  box(-473.691,-404.006,2.192,4.048,-.007)
  box(-471.907,-401.357,2.162,3.102,.046)
  box(-470.48,-400.087,2.773,2.477,-.024)
  line(-259.172,315.712,-265.143,315.528,.132)
  line(-269.462,315.381,-276.039,315.154,.132)
  line(-259.172,315.712,-259.244,320.528,.113)
  line(-276.039,315.154,-276.133,320.041,.113)
  box(-264.518,316.384,.982,.144,gageNorth.a)
  box(-258.202,329.111,.993,.153,gageRoss.a)
  for(const x of [ramp667.outer,ramp667.inner])line(x,ramp667.start,x,x===ramp667.outer?ramp667.south:ramp667.end,.103)
  line(ramp667.outer,ramp667.south,-471.683,ramp667.south,.12)
  line(ramp667.inner,ramp667.end,-471.777,ramp667.end,.12)
  box(-472.205,-446.712,1.116,.551,0)
  line(-473.751,-450.872,-473.751,-449.635,.153)
  box(-472.119,-450.488,.977,2.613,0)
  for(const s of [-1,1]){
    for(const z of [-433.941,-420.296])post(-472.782,z+s*2.351,.101)
    box(-472.041,-433.941+s*4.422,.836,3.201,0)
    box(-471.871,-420.296+s*4.671,.449,3.208,0)
  }
  box(-472.618,-442.618,1.993,2.633,0)
  post(-510.123,-574.669,.192)
  box(-515.312,-593.678,8.454,5.431,Math.PI*.5-.01089)
  for(const s of [-1,1])box(-517.289,-586.91+s*2.304,.566,1.543,Math.PI*.5-.01089)
  box(-190.429,-634.443,1.29,.262,continuing.a)
  box(-190.626,-637.251,4.849,.786,continuing.a)
  for(const sign of [-1,1])box(-196.917,-572.804+sign*1.42,.29,.411,0)
  box(-196.925,-568.36,1.006,3.268,0)
  line(-515.4,-487.4,-511.2,-490.4,.196)
  post(-511.531,-487.908,.159)
  for(const stair of northFlights){
    const {x,z,c,s,w,length,id}=stair
    if(id==='SUN'||id==='JICS'||id==='AD'||id==='LGP')continue
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    for(const sign of [-1,1]){
      const u=sign*(w*.5-.181)
      line(...at(u,((id==='ER'||id==='LMS')&&sign===-1)||(id==='LG'&&sign===1)?stair.pad:.08),...at(u,id==='GM'||id==='GMW'?length+.01:length+.396),.125)
    }
  }
  line(-315.586,285.166,-315.586,288.444,.139)
  line(-315.573,288.387,-322.803,288.387,.145)
  line(-319.871,285.283,-322.801,285.283,.141)
  box(-317.76,288.736,4.462,.526,0)
  box(-332.069,256.516,1.393,.298,west)
  // The jambs splay by only a few millimetres along Huron.
  line(-330.796,253.302,-333.124,253.294,.328)
  line(-330.82,259.731,-333.131,259.722,.328)
  line(-306.263,242.246,-304.954,242.253,.206)
  line(-207.55,18.412,-202.362,18.412,.129)
  line(-207.368,17.775,-207.368,15.287,.202)
  // The exposed coping on the lecture theatre projects 35 cm at
  // eye level. The same polyline sets out the faceted brickwork.
  for(let i=1;i<theatreOutline.length;i++)line(...theatreOutline[i-1],...theatreOutline[i],.496)
  line(-277.21,-247.76,-274.8,-247.77,.176)
  line(-285.11,-247.29,-285.11,-248.36,.176)
  line(-214.84,-247.929,-198.703,-247.909,.113)
  for(const sign of [-1,1]){
    const u=rwNorth.x+sign*4.337
    box(u,-248.532,.527,.633,0)
  }
  // Projecting piers and mullions interrupt the surveyed street wall.
  for(const [x,z] of [[-228.924,-490.71],[-221.083,-490.75],[-213.242,-490.79],[-209.15,-490.81],[-201.347,-490.84]]){
    line(x-.267,z,x+.267,z,.189)
  }
  line(-158.33,-541.745,-158.33,-542.866,.177)
  line(-158.517,-510.09,-158.516,-510.486,.197)
  // Rounded south sunroom of 123 St George.
  const bayX=annex.x+11.85*annex.c-2.567*annex.s
  const bayZ=annex.z-11.85*annex.s-2.567*annex.c
  post(bayX,bayZ,2.931)
  for(let i=0;i<7;i++){
    const x=-428.354+i*.0416,z=-351.919-i*3.8334
    line(x,z-.226,x,z+.226,.169)
  }
  // The gaps between Bissell's five upper bays are flush stone walls
  // at pedestrian level. Its rear return meets the Robarts court.
  for(let i=0;i<4;i++){
    const x=-214.379+i*4.05,z=-463.998+i*2.384
    line(x,z,x+1.739,z+1.003,.239)
  }
  line(-229.28,-437.176,-229.462,-442.983,.189)
  line(-201.524,-425.696,-202.239,-425.291,.199)
  line(-196.807,-428.374,-197.522,-427.968,.199)
  line(-240.073,-452.889,-240.067,-453.711,.199)
  line(-240.116,-447.447,-240.109,-448.269,.199)
  line(-236.145,14.511,-236.209,-28.756,.207)
  line(-198.79,14.931,-199.382,14.932,.196)
  line(-440.627,-283.156,-437.888,-283.133,.191)
  line(-155.878,-594.829,-155.872,-598.102,.193)
  line(-155.373,-578.011,-155.373,-581.576,.178)
  line(-159.586,-608.952,-159.564,-609.831,.17)
  line(-157.736,-640.367,-157.789,-643.572,.179)
  line(-195.702,-78.204,-195.699,-76.608,.173)
  line(-332.976,256.401,-332.111,256.404,.186)
  line(-580.308,-1086.454,-580.393,-1067.714,.172)
  line(-579.474,-1066.697,-570.098,-1066.609,.172)
  line(-76.78,-696.75,-76.708,-700.499,.164)
  line(-81.493,-696.553,-81.423,-700.746,.164)
  line(-197.741,-578.713,-197.741,-575.61,.174)
  line(-463.942,-591.699,-445.516,-591.496,.182)
  line(-544.821,-487.429,-537.245,-487.299,.202)
  line(-531.934,-1070.197,-528.72,-1070.584,.196)
  line(-340.413,-683.205,-340.429,-681.893,.188)
  line(-338.868,-470.16,-343.563,-470.204,.212)
  line(-358.274,-470.46,-353.578,-470.416,.212)
  line(-471.906,-460.351,-471.89,-464.205,.204)
  // Panel returns on the west and south sides of 7 Glen Morris.
  line(-404.08,-378.013,-401.091,-377.999,.211)
  line(-409.717,-378.022,-406.559,-378.008,.211)
  line(-411.075,-375.361,-411.059,-377.602,.211)
  line(-411.158,-363.629,-411.109,-370.546,.211)
  line(-404.868,-362.952,-410.732,-362.986,.211)
  line(-381.584,-357.987,-387.096,-358.029,.211)
  // Projecting brick piers at Innis College and a raised planting bed.
  for(const [u,w,d] of [[-10.182,.771,.873],[-4.301,.582,.873],[1.633,.7,.873],[4.263,.628,.873],[7.404,.717,.873],[22.398,25.324,1.068]]){
    box(innis.x+d*.5+innis.c*u,innis.z-u,w,d,innis.a)
  }
  // Stone cheeks, an angled bay and the oriel returns frame the path.
  for(const sign of [-1,1]){
    box(-158.489,-591.925+sign*1.368,.46,3.012,macArthur.a)
    box(-158.872,-526.15+sign*2.054,.553,1.14,macArthur.a)
  }
  box(-155.988,-587.463,2.494,.722,macArthur.a)
  box(-158.473,-615.678,3.924,1.459,industrial.a)
  box(-158.543,-609.461,4.786,1.479,industrial.a)
  box(-233.336,-489.449,2.329,1.046,0)
  for(const sign of [-1,1]){
    box(-432.704+sign*1.243,-79.109,.607,.602,facultyClub.a)
    box(-157.95,-645.45+sign*1.51,.33,1.103,annex.a)
  }
}
