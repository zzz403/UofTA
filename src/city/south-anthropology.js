import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { anthropology, anthropologySteps } from './south-access.js'
import { wall, light, apron, cap, iron } from './south-trim.js'

const offwhite=0xd7d5c8, brick=0xad6349, metal=0xacaeaa
const enamel=0x78969c, charcoal=0x394144

function teachingWing(b,f,side=false) {
  // Four rows of tall vertical lights, each with a shorter opening sash.
  // Blank corner panels are left intact at both ends.
  const n=side?12:11,pitch=1.974
  panel(f,0,11.483,.033,f.w,14.567,brick,7)
  f.box(0,18.862,.143,f.w+.719,.231,.663,offwhite,5)
  f.box(0,18.993,.213,f.w+.816,.083,.767,metal)
  f.box(0,4.289,.194,f.w+.28,.169,.513,offwhite,5)
  for(let k=0;k<4;k++){
    const y=6.149+k*3.487
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*pitch
      light(b,f,u,y,.097,1.509,3.023,1,1,metal)
      f.box(u,y-.683,.161,1.538,.051,.082,metal)
      f.box(u,y-1.529,.142,1.681,.076,.272,offwhite,5)
      for(const dir of [-1,1])panel(f,u+.819*dir,y,.21,.045,3.099,metal)
    }
  }
}

function libraryWing(b,f) {
  f.box(0,.46,.072,f.w,.903,.169,offwhite,5)
  f.box(0,2.52,.094,f.w,3.298,.194,brick,7)
  f.box(0,4.169,.334,f.w+.422,.181,1.007,cap,5)
  for(let i=0;i<11;i++){
    const u=2.052*(i-5)
    light(b,f,u,2.579,.211,1.633,2.661,1,2,metal)
    f.box(u,1.208,.225,1.803,.134,.238,offwhite,5)
  }
}

function screen(b,f,x) {
  // Pale combs of repeated inset fins inside the sheltered entrance.
  f.box(x,2.549,.119,1.023,2.978,.183,0x5c5d59,5)
  for(let i=-4;i<=4;i++){
    const u=x+.112*i
    f.box(u,2.556,.214,.076,2.983,.161,offwhite,5)
    b.level=2
    for(let k=0;k<7;k++)panel(f,u,1.392+k*.397,.298,.089,.028,iron)
    b.level=0
  }
}

function landing(b,labels,s) {
  const f=frame(b,s.x,s.z,s.a),h=s.h
  for(const dir of [-1,1]){
    screen(b,f,dir*1.545)
    f.box(dir*2.029,2.49,.866,.185,3.163,1.837,offwhite,5)
  }
  f.box(0,h+1.52,.017,2.093,3.046,.296,0x5c4135,10)
  panel(f,0,h+2.601,.198,1.876,.561,0x263339,14)
  glassEntry(f,0,h,.149,1.819,2,{h:2.223,frame:enamel,mat:metal})
  labels.add(f,0,h+2.625,.216,1.732,.295,'Anthropology','street')
  f.box(0,3.871,.987,.564,.109,.412,charcoal)
  f.box(0,3.801,.984,.468,.092,.341,0xf6f2d8,6)
  for(const i of [-1,0,1]){
    const u=i*(s.w*.5-.061)
    if(i){
      f.line([u,h+1.035,.302],[u,h+1.035,s.pad+.137],.041,iron)
      for(let j=0;j<6;j++)f.box(u,h+.519,.397+j*.242,.042,1.022,.037,enamel)
    }
    f.line([u,h+1.035,s.pad+.137],[u,1.112,s.length+.203],.048,iron)
    for(let j=0;j<=6;j++)f.post(u,h-j*s.rise-.034,s.pad+.127+j*s.d,.026,1.092,enamel)
  }
}

function bronzeGrove(f) {
  // An original grouping of abstract bronze trees at the sculpture site.
  const green=0x628878
  f.box(0,.122,2.114,2.981,.126,1.421,offwhite,5)
  for(const [u,z,h,r] of [[-1.092,2.19,1.531,.269],[-.615,1.84,1.97,.395],[-.21,2.45,2.019,.233],
    [.127,1.877,1.775,.418],[.626,2.293,2.182,.264],[1.092,1.995,1.605,.311]]){
    const y=.174+h*.463
    f.post(u,.174,z,.044,h*.475,green,.061,6,8)
    f.post(u,y,z,.061,h*.169,green,r,6,8)
    f.post(u,y+h*.165,z,r,h*.207,green,r*.698,6,8)
    f.post(u,y+h*.365,z,r*.698,h*.148,green,.024,6,8)
    f.post(u,y+h*.501,z,.034,.096,green,.041,6,8)
  }
}

export function anthropologyBuilding(b,labels) {
  const f=frame(b,anthropology.x,anthropology.z,anthropology.a)
  const north=wall(b,-300.85,109.4,-330.4,109.3)
  const west=wall(b,-331.2,110.1,-331.35,139.65)
  const east=wall(b,-300.2,139.75,-300.05,110.2)
  teachingWing(b,north)
  teachingWing(b,west,true)
  teachingWing(b,east,true)
  libraryWing(b,wall(b,-330.5,110,-330.65,139.75))
  libraryWing(b,wall(b,-300.9,139.85,-300.75,110.1))

  f.box(0,4.062,.824,30.142,.198,2.009,offwhite,5)
  f.box(0,4.129,1.792,30.263,.091,.136,metal)
  f.box(0,.527,.521,6.923,1.058,1.239,offwhite,5)
  curtain(f,0,2.496,1.037,6.581,2.911,4,1,{glass:0x20343b,frame:charcoal})
  for(const dir of [-1,1]){
    const u=dir*11.194
    f.box(u,2.046,.225,7.431,4.118,.506,offwhite,5)
    curtain(f,u,2.128,.496,7.091,3.408,6,1,{frame:metal,glass:0x869086,slab:1.016})
    f.box(u,.366,.567,7.534,.613,.391,offwhite,5)
  }
  apron(f,0,0,23.64,4.914,0xc3b9aa)
  for(const s of anthropologySteps)landing(b,labels,s)
  bronzeGrove(f)
}

