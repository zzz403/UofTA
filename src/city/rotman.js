import {downeyStair} from './access.js'
import {frame} from './geometry.js'
import {arch,sash,surround} from './masonry.js'
import {lancet,pointed} from './gothic.js'
import {curtain,panel,glassEntry} from './curtain.js'

const west=-Math.PI*.5
const iron=0x2f3339,wood=0x46352c,lime=0xcebaa1,brick=0x914633
const pane={frame:iron,trim:wood,horizontal:2,vertical:1,glass:0x3c4c53}
const steel=0x667276,drip=0x959fa0

function arched(g,u,spring,z,w,H,rise){
  const r=w*.5
  const h=spring-H*.5
  sash(g,u,h,z,w,H,{...pane,vertical:2})
  const point=a=>[u+Math.cos(a)*r,spring+rise*Math.sin(a),z+.071]
  const center=[u,spring,z+.071]
  for(let j=0;j<12;j++)g.tri(center,point(j*Math.PI/12),point((j+1)*Math.PI/12),pane.glass,1)
  arch(g,u,spring,z+.137,r,rise,.094,.141,wood,11,10)
  arch(g,u,spring,z+.159,r+.12,rise+.1,.189,.169,brick,15,3)
  if(r>.6)for(let j=-1;j<=1;j++)g.line([u+j*.06,spring,z+.111],point(Math.PI*(.5+.266*j)),.024,wood)
}

// John Downey House. The five-sided bay, chimney and the narrow gable
// behind it are in the survey; fit the lights to the actual brick reveals.
function downey(b){
  const f=frame(b,-158.15,-412.9,west)
  f.box(.019,8.765,.733,9.842,.273,.925,wood,10)
  f.box(.017,8.905,1.105,9.863,.096,.252,iron)
  for(let i=-19;i<=19;i++)f.box(i*.247,8.519,.987,.103,.211,.216,wood,10)
  for(const s of [-1,1]){
    f.line([0,14.029,1.142],[s*5.166,8.58,1.143],.157,iron,.142,5)
    f.line([0,13.705,1.119],[s*4.731,8.721,1.119],.064,0x694431,.071,5,10)
    f.line([s*4.754,.024,.156],[s*4.754,8.638,.156],.066,iron)
  }
  sash(f,0,10.358,.537,3.825,1.535,{...pane,vertical:3})
  // Central projected oriel with two oblique sidelights.
  const front=f.local(-2.026,0,1.021)
  sash(front,0,3.113,0,1.737,2.22,{...pane,vertical:2})
  arched(front,0,6.874,0,1.752,1.839,.72)
  const right=2.525
  for(let y of [3.05,6.059]){
    const bayY=y===3.05?3.155:6.209
    for(let s of [-1,1]){
      const c=f.local(-2.023+s*1.986,0,.548,s*Math.PI*.251)
      sash(c,0,bayY,.046,.849,y===3.05?2.158:1.681,{...pane,sill:false})
    }
  }
  arched(f,right,3.394,.031,1.736,1.384,.789)
  arched(f,right,6.914,.031,1.712,1.829,.702)
  for(let y of [.41,1.078,1.868,4.945,6.967]){
    const c=y<1.2?0x8c6657:0x713a2b
    f.box(2.01,y,.037,5.268,.086,.188,c,3)
    front.box(0,y,.017,3.104,.084,.119,c,3)
    for(const s of [-1,1])f.box(-2.031+s*1.978,y,.54,1.35,.078,.137,c,3,s*Math.PI*.253)
  }
  const ann=frame(b,-150.71,-404.23,west)
  const stone=0xc4ad90
  ann.box(.357,4.476,.044,6.932,.191,.353,stone,5)
  ann.box(.382,4.668,.061,6.934,.063,.21,brick,3)
  for(let i=-1;i<=1;i++)lancet(ann,.463+i*1.773,5.522,.051,.623,1.475,{thick:.104,lights:1,rise:.395,trim:stone})
  sash(ann,.492,2.776,.025,3.151,1.964,{...pane,vertical:4,horizontal:3,trim:stone})
  ann.box(-2.304,1.79,.039,1.318,3.58,.115,0x452e23,10)
  pointed(ann,-2.304,3.07,.166,.697,.719,.159,.174,stone)
  for(let s of [-1,1])ann.box(-2.304+s*.751,1.547,.098,.178,3.079,.181,lime,5)
  for(let j=-4;j<=4;j++)ann.box(-2.304+j*.14,1.741,.11,.129,3.337,.038,0x633b29,10)
  ann.box(-2.653,1.33,.148,.059,.492,.046,0xb8a276)
  // Lead flashing, gutter, and stone chimney cap along the south addition.
  ann.box(.256,7.606,.139,6.249,.197,.4,iron)
  for(let [y,w] of [[7.453,.761],[9.864,.919],[10.264,.803]])ann.box(3.111,y,.095,w,.136,.963,lime,5)
  const {x,z,n,d,pad,h,rise,w}=downeyStair
  const stairs=frame(b,x,z)
  stairs.box(0,h+.007,pad*.5,w,.061,pad,0xada79d,5)
  for(let i=0;i<n;i++){
    stairs.box(0,h-rise*i+.014,pad+(i+.5)*d,w,.096,d+.014,0xbeb4a7,5)
    stairs.box(0,h-rise*i-.021,pad+(i+1)*d,w,.147,.039,0xa89b89,5)
  }
  const rail=(u,v,s)=>[u,Math.max(0,h-Math.max(0,v-pad)*rise/d)+s,v]
  for(let i=0;i<30;i++){
    const v=.098+i*.183
    stairs.line(rail(-1.334,v,-.063),rail(-1.334,v,.949),i%6===0?.043:.019,iron,.019,5)
  }
  for(const level of [.127,.961]){
    for(const [start,end] of [[.028,pad],[pad,pad+n*d]])stairs.line(rail(-1.334,start,level),rail(-1.334,end,level),.041,iron)
  }
  const side=frame(b,-154.593,-408.35,0)
  for(const u of [-2.184,0,2.184]){
    for(const h of [3.08,6.176])sash(side,u,h,.062,1.074,2.141,pane)
  }
}

function glassTower(b){
  // Alternating clear panels and fritted vertical strips are uninterrupted
  // on the west elevation. The overhang leaves the original gable visible.
  const tower=frame(b,-142.608,-402.9,west)
  const height=19.51, bottom=19.69, N=28,w=39.497/N
  const center=bottom+.5*height
  panel(tower,0,center,.045,w*N,height,0x375c72,14)
  for(let j=0;j<=N;j++){
    const u=w*(j-N/2)
    const s=j%3===1
    if(j<N){
      panel(tower,u+w*.5,center,.066,w-.029,height-.018,s?0x27465b:0x486d84,14)
      if(s)panel(tower,u+.244,center,.079,.426,height,0x324353,5)
    }
    tower.box(u,center,.108,.073,height+.05,.103,iron)
  }
  for(let i=0;i<=5;i++)tower.box(0,bottom+height*i*.2,.112,w*N+.061,.069,.134,iron)
  tower.box(0,bottom-.052,-.09,39.603,.167,.653,iron)
  for(let i=-4;i<=4;i++)tower.box(4.2*i,bottom-.18,-.658,.031,.021,.76,0xffe3ae,6)
}

function south(b,labels){
  const f=frame(b,-159.83,-382.201,west)
  // The common room floats 3.2 m beyond the lobby. Trim all four edges
  // of the screen and continue its transoms around the return to the house.
  const col={frame:iron,bar:.079,depth:.142,glass:0x364d58}
  curtain(f,0,8.54,.038,29.821,8.562,20,2,col)
  for(let j=-10;j<=10;j++){
    const x=j*1.49
    f.box(x,8.581,.223,.079,8.523,.297,0x394750)
    f.box(x,4.596,.16,.136,.301,.309,iron)
  }
  for(const h of [4.267,12.791])f.box(0,h,.124,29.995,.292,.44,iron)
  for(let sign of [-1,1]){
    const u=sign*14.911
    f.box(u,8.492,.13,.164,8.684,.447,iron)
    const ref=f.local(u,0,-8.711,sign*Math.PI*.5)
    curtain(ref,0,8.581,.059,17.37,8.456,13,1,{...col,glass:0x35414c})
  }
  f.box(-5.657,4.126,-1.571,18.785,.148,3.36,0x444649)
  for(let i=-9;i<=9;i++)f.box(-5.657+i*.975,4.038,-1.529,.054,.028,2.714,0xf3deab,6)
  const g=frame(b,-156.648,-387.86,west)
  curtain(g,0,2.121,.029,18.59,4.182,13,1,{frame:drip,glass:0x3e545a})
  glassEntry(g,-6.468,.056,.16,4.075,4,{h:2.781,frame:steel})
  labels.add(g,-6.47,3.391,.283,4.116,.541,'Rotman','campus')
  const flank=g.local(-9.312,0,-7.02,west)
  curtain(flank,0,2.153,0,14.017,4.142,9,1,col)
  // The front edge of the terrace and recessed sign form the two sides
  // of the walk. A clear gap leads to the stone wing's side entrance.
  const plaza=frame(b,-163.771,-387.571,west)
  plaza.box(0,.531,.012,8.117,.96,.871,0x35373a,5)
  plaza.box(0,1.021,.021,8.164,.071,.941,0x535453)
  labels.add(plaza,1.321,.58,.47,4.445,.542,'Rotman School of Management','stone')
  for(let i=0;i<14;i++)plaza.box(-1.041-i*.206,.52,.463,.029,.771,.041,0x5e5c5b)
}

export function rotman(b,labels){
  downey(b)
  south(b,labels)
  glassTower(b)
}


// The north building predates the extension. Its three floors turn the
// corner with rows of galvanized spandrels over a limestone plinth.
export function rotmanNorth(b,labels){
  const f=frame(b,-160.423,-461.405,west)
  const cladding=0x828f90
  function bay(f,u,z,width,n){
    f.box(u,.568,z+.053,width,1.103,.192,0xb7b3a2,5)
    for(let y of [2.389,6.593,10.694]){
      curtain(f,u,y,z+.082,width,2.514,n,2,{frame:steel,glass:0x31474b,bar:.091,depth:.217})
      const h=y>10?.644:1.626,base=y+1.277
      f.box(u,base+h*.5,z+.143,width,h,.335,cladding)
      f.box(u,base+.034,z+.276,width,.071,.129,iron)
      for(let j=0;j<n;j++)panel(f,u+width*((j+.5)/n-.5),base+h*.5,z+.315,width/n-.038,h-.061,j%3===0?0x92a0a0:0x889595,5)
    }
  }
  bay(f,8.762,.012,9.261,7)
  bay(f.local(13.366,0,-2.427,Math.PI/2),0,0,4.885,4)
  f.box(-4.617,.674,.048,17.492,1.329,.19,lime,5)
  for(let j=0;j<3;j++){
    const x=-10.244+5.516*j
    for(const h of [2.52,6.723]){
      curtain(f,x,h,.114,4.732,2.302,4,2,{frame:steel,depth:.186})
      f.box(x,h-1.207,.239,4.873,.136,.336,lime,5)
    }
  }
  for(let h of [4.088,8.213])f.box(-4.589,h,.061,17.466,.256,.143,lime,5)
  curtain(f,-4.315,10.634,.056,16.941,2.635,15,2,{frame:steel,depth:.146})
  f.box(-4.317,12.255,.392,17.803,.727,1.362,cladding)
  f.box(-4.328,12.624,.392,17.925,.129,1.443,iron)
  f.box(-4.307,8.712,.37,17.705,.155,1.358,cladding)
  for(let x=-12.275;x<4;x+=3.822){
    f.post(x,8.708,.873,.077,3.362,steel)
    f.line([x,11.186,.878],[x,12.103,1.244],.055,iron)
  }
  const g=frame(b,-159.133,-436.82,west)
  curtain(g,0,8.182,.022,19.387,8.73,16,3,{frame:cladding,bar:.097,slab:.42,depth:.173})
  for(let h of [4.209,8.406,12.534])g.box(0,h,.114,19.521,.236,.236,steel)
  const d=g.local(-1.553,0,0)
  d.box(0,1.856,-.737,4.296,3.621,1.66,0x3a4549,14)
  d.box(0,3.643,1.25,7.33,.168,2.867,steel)
  for(let i=-4;i<=4;i++)d.box(i*.832,3.732,1.483,.787,.078,2.803,0x617577,14)
  glassEntry(d,0,.057,.122,4.201,4,{frame:iron,h:2.536})
  labels.add(d,0,3.005,.296,4.081,.481,'Rotman','campus')
  for(let s of [-1,1])d.line([s*2.98,3.724,2.612],[s*2.98,4.694,.126],.034,iron)
}

