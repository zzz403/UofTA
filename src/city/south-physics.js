import { frame } from './geometry.js'
import { glassEntry, curtain, panel } from './curtain.js'
import { deckY, plinth, deckSteps, towerGrid } from './south-access.js'
import { wall, apron } from './south-trim.js'

const stone = 0xb5afa6
const spandrel = 0x554c48
const mullion = 0xa4a19a
const rail = 0x262c30

// The surveyed column grid continues up to the two observatory domes.
// Build one level of mullions inside each pair of deep brick spandrels.
function tower(b, f) {
  const top=60.126, base=5.781, pitch=(top-base)/14
  const w=towerGrid.w
  f.box(0,(base+top)*.5,.003,w,top-base,.133,stone,5)
  for(let i=-2; i<=2; i++){
    const u=i*w*.25
    f.box(u,30.984,.104,.746,58.183,.631,stone,5)
    f.box(u,31.012,.454,.164,58.128,.084,0x8e877d,5)
    f.box(u,31.012,.5,.062,58.128,.058,0xb8b1a8)
    if(i===2)continue
    const a=u+w*.125
    f.box(a,32.93,.19,.247,54.327,.297,0x958e83,5)
    for(let j=0; j<14; j++){
      const y=base+(j+.5)*pitch
      panel(f,a,y-.449,.082,4.917,2.788,spandrel,3)
      const glass=[0x3e5360,0x566f7f,0x475d6c,0x425769][(j*3+i+2)%4]
      panel(f,a,y+.076,.101,4.93,1.676,glass,14)
      b.level=1
      for(let k=-1;k<=1;k++)panel(f,a,y+.076+k*.416,.128,4.89,.043,mullion)
      b.level=0
    }
    panel(f,a,3.825,-1.514,5.687,3.773,0x24363d,14)
    for(const s of [-1,0,1])panel(f,a+s*1.406,3.8,-1.453,.083,3.686,mullion)
    panel(f,a,4.396,-1.434,5.671,.054,mullion)
  }
  f.box(0,60.087,.073,w+.922,.208,.415,0xe4ded1,5)
}

function entrance(b,f,labels,south=false) {
  const half=south?3.328:7.138
  f.box(0,6.792,.047,2*half,9.725,.176,0x4d5351)
  curtain(f,0,7.977,.141,half*2-.223,6.829,south?5:9,2,{glass:0x32454f,bar:.093,frame:mullion})
  f.box(0,11.569,.184,2*half+.046,.534,.456,stone,5)
  f.box(0,7.244,.18,2*half,.674,.276,0x9a9890,5)
  for(const s of [-1,1]){
    const w=half-2.221
    curtain(f,s*(half-w*.5),3.293,.147,w,2.691,south?1:3,1,{frame:mullion})
  }
  glassEntry(f,0,deckY,.144,4.126,4,{h:2.193,frame:0xbdbbb5,mat:0x989998})
  for(let i=0;i<4;i++)f.box((i-1.5)*1.029,3.008,.256,.973,.307,.058,0x777477)
  f.box(0,4.401,.231,4.313,.469,.213,0x173761)
  const names=['McLENNAN','PHYSICAL','LABORATORIES']
  for(let i=0;i<3;i++)labels.add(f,(i-1)*1.417,4.405,.346,1.396,.374,names[i],'street')
  if(!south){
    f.box(0,4.915,.981,6.471,.119,2.286,0x4f5c5a)
    f.box(0,4.986,1.989,6.578,.127,.271,0xc2beb7)
    for(let i=-2;i<=2;i++)f.box(i*1.491,4.82,.99,.108,.137,2.061,mullion)
  }
}

function terraceRail(b,x,z,u,v) {
  const f=wall(b,x,z,u,v), w=f.w
  // Paired dark metal rails on the outside of a cast concrete ledge.
  f.box(0,1.433,.057,w,.899,.247,stone,5)
  f.box(0,.821,.041,w,.236,.189,0x544e48,5)
  f.box(0,1.86,.093,w,.092,.368,0xc2bfb9,5)
  f.box(0,3.001,-.013,w,.083,.097,rail)
  f.box(0,2.113,-.013,w,.058,.075,rail)
  const n=Math.ceil(w/2.219)
  b.level=1
  for(let i=0;i<=n;i++)panel(f,w*(i/n-.5),2.452,.041,.076,1.133,rail)
  b.level=2
  for(let i=0;i<n*7;i++)panel(f,w*(i/(n*7)-.5),2.545,.023,.024,.879,rail)
  b.level=0
}

function stairRails(b,s) {
  const f=frame(b,s.x,s.z,s.a)
  for(const side of [-1,1]){
    const u=(s.w*.5-.058)*side
    const start=[u,deckY+1.069,s.pad+s.d*.6]
    const end=[u,1.031,s.length+.096]
    f.line([u,deckY+1.069,s.pad-.256],start,.055,rail)
    f.line(start,end,.055,rail)
    f.line([u,deckY+.228,s.pad+s.d*.6],[u,.196,s.length+.096],.038,rail)
    for(let i=0;i<=s.n;i++){
      const y=deckY-i*s.rise,v=s.pad+(i+.218)*s.d
      f.box(u,y+.501,v,.061,1.148,.052,rail)
    }
  }
}

function horizontalWing(f,g,n) {
  // The 4.9 m survey section expands by about a metre on both sides.
  // Keep the lower glazing and uprights on the recessed ground floor.
  g.box(0,3.396,.016,g.w,3.045,.084,stone,5)
  panel(g,0,3.527,.079,g.w-.044,1.846,0x41525a,14)
  for(const y of [4.351,3.74])panel(g,0,y,.097,g.w-.061,.053,mullion)
  for(let i=0;i<=n;i++)g.box(g.w*(i/n-.5),3.392,.132,.098,2.988,.126,mullion)
  const w=f.w
  f.box(0,9.296,.047,w,8.792,.215,stone,5)
  panel(f,0,5.162,.165,w-.047,.518,0x59524e,3)
  for(let j=1;j<3;j++) {
    const y=3.527+j*3.852
    panel(f,0,y,.172,w-.048,1.846,0x41525a,14)
    panel(f,0,y+.824,.173,w-.068,.06,mullion)
    panel(f,0,y+.213,.174,w-.068,.048,mullion)
    panel(f,0,y+1.625,.165,w-.047,1.303,0x59524e,3)
    f.box(0,y+2.372,.169,w,.169,.316,stone,5)
  }
  for(let i=0;i<=n;i++){
    f.box(w*(i/n-.5),9.296,.227,.104,8.792,.25,mullion)
  }
}

function lectureWing(f) {
  const w=f.w
  f.box(0,6.871,.037,w,10.013,.117,0x655b53,3)
  f.box(0,6.027,.133,w,.907,.298,stone,5)
  f.box(0,10.795,.076,w,2.178,.196,0x445355,5)
  const n=Math.round(w/1.146)
  for(let j=0;j<=n;j++)panel(f,w*(j/n-.5),10.831,.193,.062,2.062,0x222c30)
  f.box(0,11.885,.108,w+.161,.111,.309,mullion)
  const u=-w*.5+1.326
  for(let j=0;j<=1;j++){
    curtain(f,u,3.871+3.987*j,.123,1.846,3.06,1,5,{bar:.048,frame:mullion})
  }
  for(const dir of [-1,1])f.box(u+dir*1.059,5.781,.156,.189,7.756,.383,stone,5)
}

export function physicalLabs(b,labels) {
  const turn=-.0082
  for(let i=0;i<4;i++){
    const f=frame(b,towerGrid.x,towerGrid.z,towerGrid.a+i*Math.PI/2)
    tower(b,f.local(0,0,towerGrid.depth))
  }
  // The two court elevations face one another across each of the doors.
  const south=wall(b,-284.1,64.55,-277.32,64.6)
  const east=wall(b,-268.55,47.1,-268.4,32.6)
  const west=wall(b,-277.05,32.55,-277.22,53.25)
  entrance(b,east,labels)
  entrance(b,south,labels,true)
  entrance(b,west.local(-3.213,0,0),labels)
  for(const q of [
    [-302.95,32.35,-259.8,32.65,23, -301.95,32.35,-260.75,32.65],
    [-259.3,-23.7,-302.45,-24.05,23, -260.3,-23.7,-301.5,-24.05],
    [-259.8,32.65,-259.3,-23.7,28, -260.75,32.65,-260.3,-23.7],
    [-302.45,-24.05,-302.95,32.35,28, -301.5,-24.05,-301.95,32.35],
  ]){
    horizontalWing(wall(b,...q),wall(b,...q.slice(5)),q[4])
  }
  lectureWing(wall(b,-258.5,47.15,-268.55,47.1))
  lectureWing(wall(b,-256,82.45,-255.7,51.35))
  lectureWing(wall(b,-275.95,86.75,-258.85,86.9))
  const long=wall(b,-277.32,64.60,-277.5,86.15)
  for(let j=0;j<=1;j++)curtain(long,0,3.845+3.832*j,.089,long.w,3.357,10,2,{frame:mullion})
  for(let j=-5;j<=5;j++)long.box(j*long.w*.1,6.779,.151,.274,9.841,.378,stone,5)
  // Metal balustrades stop before the three sets of steps and the blank
  // lecture hall. Their extents match the open edges in south-access.
  const [north,e0,,,s1,w0,w1]=plinth
  for(const q of [north,e0,[-255.64,43.41,-255.69,51.28],
    [-256,86.95,-258.91,86.926],[-275.91,86.79,-278.87,86.77],s1,w0,w1]){
    terraceRail(b,q[2],q[3],q[0],q[1])
  }
  for(const s of deckSteps)stairRails(b,s)
  const a=frame(b,-284.147,29.55,turn)
  a.box(0,1.893,0,57.221,.048,114.336,0xaaa69f,11)
  apron(frame(b,-251.694,39.802,Math.PI/2+turn),0,0,7.432,5.278)
}

