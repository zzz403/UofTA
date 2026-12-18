import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'

const white=0xcacbc6, zinc=0x8d9596, iron=0x4a555b, shade=0x1f2427
const charcoal=0x373840, olive=0xbe8b37, shadow=0x59514a, green=0x3f6d6b

export function graduateStyle(x,y,z){
  if(x< -467.65&&z> -367.801&&z< -341.488&&y<3.43)return 6
  if(x< -463.2&&z> -334.51&&z< -316.041&&y<3.414)return 6
  if(x< -467.5)return 14
  if(z> -317.412)return y<3.22?6:14
  if(x> -430.377||z< -363.427)return 14
  if(x> -443.022&&z< -323.036)return 6
  if(x< -459.1&&z< -332.448)return 6
  return 5
}

// The Graduate House sign is part of its envelope. These simple paired
// paths define the stencil behind the curtain wall, in letter coordinates.
const letters={
  U:[[0,1,0,.26,.1,.119,.285,.033,.695,.033,.896,.119,1,.26,1,1]],
  N:[[0,0,0,1,1,0,1,1]],I:[[.5,0,.5,1]],
  V:[[0,1,.493,0,1,1]],E:[[1,1,0,1,0,0,1,0],[0,.5,.793,.5]],
  R:[[0,0,0,1,.645,1,.944,.906,1,.732,.914,.587,.667,.499,0,.499],[.448,.506,1,0]],
  S:[[.955,.87,.706,.989,.304,.965,.059,.837,.07,.673,.223,.591,.777,.443,.949,.348,.986,.201,.786,.064,.46,.019,.171,.06,.014,.171]],
  T:[[0,1,1,1],[.5,1,.5,0]],Y:[[0,1,.502,.539,1,1],[.5,.541,.5,0]],
  F:[[1,1,0,1,0,0],[0,.537,.82,.537]]
}

function initialO(f,u,y,v,w,h,t,face,depth=0){
  const arc=(i,d,z)=>[u+(w*.5-d)*Math.cos(i*Math.PI/10),y+(h*.5-d)*Math.sin(i*Math.PI/10),z]
  for(let i=0;i<20;i++){
    f.quad(arc(i,0,v),arc(i+1,0,v),arc(i+1,t,v),arc(i,t,v),face)
    if(depth){
      f.quad(arc(i,0,v-depth),arc(i+1,0,v-depth),arc(i+1,t,v-depth),arc(i,t,v-depth),zinc)
      for(const d of [0,t])f.quad(arc(i,d,v),arc(i+1,d,v),arc(i+1,d,v-depth),arc(i,d,v-depth),iron)
    }
  }
}

function lettering(f){
  const text='UNIVERSITY OF TORONT'
  let u=15.516
  const y=15.1,H=4.534
  for(const letter of text) {
    if(letter===' '){u+=2.262;continue}
    const w=letter==='I'?1.014:2.286
    const col=0x294241
    if(letter==='O')initialO(f,u+w*.5,y+H*.5,.087,w+.287,H+.219,.407,col)
    else for(const path of letters[letter]){
      for(let j=2;j<path.length;j+=2){
        const x=u+path[j-2]*w,Y=y+path[j-1]*H,X=u+path[j]*w,Z=y+path[j+1]*H
        const a=X-x,b=Z-Y,L=Math.hypot(a,b)
        const i=.223*a/L,k=.223*b/L,p=.094*a/L,q=.094*b/L
        f.quad([x+k-p,Y-i-q,.087],[X+k+p,Z-i+q,.087],[X-k+p,Z+i+q,.087],[x-k-p,Y+i-q,.087],col)
      }
    }
    u+=w+.896
  }
}

// Cantilever tip measured in the city orthophoto at z = -300.2 m.
// The open O hangs off both the roof truss and the lower steel ledge.
export function graduateGate(b){
  const f=frame(b,-471.316,-377.797,-Math.PI*.5-.00951)
  const first=9.561,end=74.173,run=end-first,mid=(end+first)*.5
  const center=17.274,h=6.261
  f.box(mid,center,-.136,run,h,.28,0x6c9190)
  panel(f,mid,center,.037,run,h,0x719f9c,1)
  lettering(f)
  f.box(mid,14.174,-1.062,run,.225,2.537,0x898b85,5)
  f.box((first+77.631)*.5,20.576,-1.154,77.631-first,.263,3.159,white)
  f.box((first+77.563)*.5,14.011,-.013,77.563-first,.182,.277,iron)
  f.box((first+77.563)*.5,14.011,-2.159,77.563-first,.182,.252,iron)
  for(let i=0;i<=34;i++){
    const u=first+run*i/34
    f.box(u,17.222,.141,.084,6.318,.099,white)
    if(i>26){
      f.box(u,14.078,-1.107,.142,.205,2.299,iron)
      f.box(u,17.328,-2.172,.115,6.354,.164,iron)
    }
  }
  for(let i=0;i<=5;i++)f.box(mid,14.279+i*1.216,.171,run+.062,.076,.135,white)
  const last=75.788
  initialO(f,last,17.173,.228,3.273,4.947,.474,white,1.792)
  for(const u of [74.996,76.544]){
    f.box(u,14.059,-1.076,.149,.193,2.267,iron)
    f.box(u,14.511,-.622,.124,.942,.177,iron)
    f.box(u,19.904,-.547,.101,1.182,.137,iron)
  }
  // The survey catches a short, deeper return underneath the truss.
  // Match its soffit to the louvres and tie the screen back to the facade.
  b.box(-469.462,12.818,-312.833,2.595,2.341,6.53,charcoal,-.011,16)
  for(const y of [11.748,12.922,13.949]){
    b.box(-470.837,y,-312.833,.359,.124,6.624,zinc,-.011)
    b.box(-469.639,y,-309.54,2.664,.121,.212,zinc,-.011)
  }
  for(const y of [15.386,20.181]){
    b.box(-462.338,y,-311.109,14.638,.283,.275,iron)
    b.box(-462.38,y,-312.88,14.642,.334,.322,white)
    for(let i=0;i<=4;i++)b.box(-469.39+3.541*i,y,-312.709,.164,.278,3.571,zinc)
  }
  // Return the truss towards Harbord. The sightline beneath remains open.
  for(let i=0;i<5;i++)f.box(61.441+i*3.086,14.179,-1.082,.132,.222,2.258,iron)
  const reverse=f.local(end,0,-2.129,Math.PI)
  curtain(reverse,6.122,17.149,.029,12.251,5.957,7,3,{frame:iron,bar:.083,glass:green})
  for(const y of [14.452,18.113,20.112])lip(reverse,6.121,y,.043,12.332,.113,.323,shade,0)
}

// The dark louvre courses wrap the southwest corner without a vertical
// mullion. Use three exposed faces per horizontal shelf for shadows.
function louvres(b,group,low,high,n,project=.353){
  const {f,w}=group
  f.box(w*.5,(low+high)*.5,.043,w,high-low,.149,charcoal,16)
  const pitch=(high-low)/n,modules=Math.max(1,Math.round(w/1.746))
  for(let j=0;j<n;j++){
    const y=low+pitch*j
    if(j%2===1){
      panel(f,w*.5,y+.509*pitch,.14,w,.749*pitch,shade)
      b.level=1
      for(let i=0;i<modules;i++){
        const u=(i+.5)*w/modules
        const tone=(i*3+5*j)%11
        panel(f,u,y+.51*pitch,.161,w/modules-.087,.702*pitch,tone<4?0x3e5259:tone<9?0x27353e:0x584e41,1)
      }
      b.level=0
    }
    lip(f,w*.5,y,.083,w+.078,.124,.183+project,zinc,0)
    panel(f,w*.5,y+.056,.279+project,w,.042,white)
  }
  lip(f,w*.5,high,.033,w+.051,.176,project+.226,iron,0)
}

export function graduateSpadina(b,labels){
  const southwest=wall(b,-469.5,-334.35,-471.6,-316.2)
  const north=wall(b,-470.1,-368.2,-470.35,-341.55)
  louvres(b,southwest,3.303,14.063,7,.389)
  louvres(b,north,3.296,14.058,7,.351)
  louvres(b,wall(b,-471.05,-377.8,-471.15,-368.2),3.295,20.396,11,.244)
  const street=wall(b,-469.7,-330.1,-469.8,-316.3)
  const back=wall(b,-468.85,-368.15,-469.1,-341.85)
  for(const {f,w} of [street,back]){
    curtain(f,w*.5,1.661,.029,w,3.219,Math.round(w/1.455),1,{frame:zinc,bar:.071})
    lip(f,w*.5,3.218,.029,w+.171,.158,.211,iron,0)
    paving(f,w*.5,1.688,w,3.489,0xb9b3a7)
  }
  const west=street.f
  glassEntry(west,3.91,.067,.143,2.009,2,{frame:zinc})
  labels.add(west,3.961,2.669,.309,2.166,.444,'Graduate House')
  glassEntry(back.f,8.789,.073,.165,2.11,2,{frame:iron})
  glassEntry(back.f,23.791,.073,.165,2.11,2,{frame:iron})
  // Deep yellow passage wall below a glazed return to the central court.
  const ochre=wall(b,-470.35,-341.55,-461.2,-341.5)
  ochre.f.box(ochre.w*.5,7.041,.018,ochre.w,14.075,.139,olive)
  for(const y of [3.296,6.96,10.562])panel(ochre.f,ochre.w*.5,y,.095,ochre.w,.028,shadow)
  const glassWall=wall(b,-462.9,-333.6,-469.5,-334.35)
  curtain(glassWall.f,3.315,8.695,.044,6.582,10.737,5,3,{frame:iron,bar:.09,slab:.239})
  const passage=frame(b,-462.61,-337.497,-Math.PI*.5-.006)
  curtain(passage,0,9.341,.028,8.317,8.694,6,3,{frame:iron,bar:.119,slab:.318})
  for(const s of sides)passage.box(s*3.946,9.398,.011,.307,9.086,.608,iron)
  passage.box(0,4.909,.037,8.236,.254,.743,iron)
  paving(passage,.153,4.725,6.971,10.523)
  for(let j=0;j<4;j++)light(west,2.287+3.191*j,3.189,.443,.518)
}

function zincSheet(b,group,y,h,v=.091,colour=zinc){
  const {f,w}=group
  f.box(w*.5,y,v-.021,w,h,.132,colour,16)
  b.level=1
  const count=Math.ceil(w/.837)
  for(let i=0;i<=count;i++)panel(f,w*i/count,y,v+.075,.026,h,iron)
  b.level=0
}

export function graduateHarbord(b,labels){
  louvres(b,wall(b,-471.6,-316.2,-442.703,-312.851),3.303,20.273,11,.294)
  louvres(b,wall(b,-442.7,-312.15,-429.16,-311.5),3.332,11.52,5,.419)
  // Three pairs of precast columns at street level carry a large
  // suspended screen. Its offset slots line up with the residence floors.
  const west=wall(b,-455.9,-311.65,-442.7,-311.518)
  const westFace=west.f
  const block=wall(b,-442.685,-311.52,-430.8,-311.4)
  const F=block.f
  zincSheet(b,west,15.621,24.68,.217,0x9b9b93)
  zincSheet(b,block,19.715,16.311,.208,0x9c9f9b)
  for(const y of [5.947,12.442,21.71])panel(westFace,2.857,y,.316,2.763,.666,shade)
  for(let j=0;j<5;j++){
    const y=6.164+j*4.443
    panel(westFace,8.076,y,.313,4.406,4.086,0x232a2d)
    westFace.box(8.081,y-1.211,.361,4.366,.412,.337,white,5)
    for(let i=0;i<3;i++)panel(westFace,8.077,y-.832+i*.28,.478,4.332,.041,zinc)
  }
  for(const u of [5.831,10.313])westFace.box(u,14.885,.423,.243,22.923,.607,white,5)
  for(const y of [13.417,17.699,22.004,25.501]){
    for(const u of [2.604,7.48]){
      panel(F,u,y,.319,3.147,.722,0x43515a,14)
      for(let k=-1;k<=1;k++)panel(F,u+k*.888,y,.354,.048,.769,zinc)
    }
    F.box(5.841,y-1.474,.318,11.814,.042,.204,iron)
  }
  lip(westFace,west.w*.5,27.929,.016,west.w+.068,.188,.442,white)
  lip(F,block.w*.5,27.928,.016,block.w+.094,.188,.437,white)
  for(const [x,z,X,Z] of [[-469.8,-316.3,-457.7,-316.2],[-457.9,-314.6,-449.8,-313.7],[-449.5,-316.15,-442.65,-316.05],[-442.7,-314.6,-430.5,-313.2]]){
    const {f,w}=wall(b,x,z,X,Z)
    curtain(f,w*.5,1.646,.048,w,3.197,Math.round(w/1.348),1,{frame:zinc})
    for(let i=0;i<w/4;i++)light(f,1.371+i*3.858,3.213,.668,.41)
  }
  for(const [x,z] of [[-453.8,-311.74],[-448.29,-311.68],[-442.795,-311.66]]){
    b.box(x,1.598,z,1.074,3.198,.472,white,-.009,15)
    b.box(x,.17,z,1.116,.346,.562,iron,-.009,5)
  }
  const door=frame(b,-434.716,-313.69,-.1148)
  glassEntry(door,0,.063,.182,2.484,2,{frame:iron})
  labels.add(door,0,2.741,.327,2.367,.469,'60 Harbord St','stone')
  glassEntry(westFace.local(2.79,0,-2.557),0,.066,.216,2.468,2,{frame:zinc})
  labels.add(westFace,3.088,4.123,.317,4.892,.618,'Graduate House','stone')
  const walk=frame(b,-446.127,-311.981,-.0112)
  paving(walk,1.799,.982,32.247,7.176)
  const corner=wall(b,-469.73,-316.3,-457.73,-316.204)
  glassEntry(corner.f,3.527,.067,.188,2.23,2,{frame:zinc})
  paving(corner.f,6.209,2.884,12.753,6.028)
}

function grid(b,group,n,m,h,y){
  const {f,w}=group
  const W=w/n,H=h/m
  panel(f,w*.5,y+h*.5,.132,w,h,iron)
  for(let i=0;i<=n;i++)f.box(i*W,y+h*.5,.197,.468,h+.069,.398,white,15)
  for(let j=0;j<m;j++){
    const Y=y+j*H
    for(let i=0;i<n;i++){
      const x=(i+.5)*W
      panel(f,x,Y+H*.5,.189,W-.384,H-.341,(j+i)%3===0?green:0x3b5050,14)
      panel(f,x,Y+H*.462,.212,W-.497,H*.211,0x396a64,1)
      b.level=1
      for(const s of sides)panel(f,x+s*W*.162,Y+H*.5,.27,.049,H-.331,shade)
      b.level=0
      lip(f,x,Y+H*.632,.138,W-.372,.097,.257,shade,0)
    }
    f.box(w*.5,Y,.209,w+.293,.369,.415,white,15)
  }
  lip(f,w*.5,y+h,.067,w+.447,.303,.328,white)
}

export function graduateCourt(b,labels){
  const street=wall(b,-429.1,-311.5,-428.5,-374.9)
  const {f,w}=street
  zincSheet(b,street,19.97,15.87,.078,0x93948e)
  for(const y of [14.671,18.133,21.576,24.97]){
    for(let i=0;i<8;i++){
      const u=3.969+i*7.824
      const width=i%3===0?4.983:6.633
      panel(f,u,y,.211,width,1.092,0x364248,14)
      for(let j=1;j<4;j++)panel(f,u+width*(j/4-.5),y,.227,.076,1.119,zinc)
    }
  }
  for(let i=0;i<=10;i++)f.box(i*w/10,19.874,.167,.144,15.788,.189,iron)
  lip(f,w*.5,27.909,.029,w,.137,.281,white)
  const eastLow=wall(b,-430.5,-313.2,-430.35,-329.3)
  const eastCorner=wall(b,-428.75,-351.9,-428.5,-374.9)
  const service=wall(b,-430.9,-335.4,-430.75,-351.9)
  louvres(b,wall(b,-429.002,-324.7,-428.903,-335.4),3.412,12.007,6,.147)
  grid(b,eastLow,4,2,8.613,3.391)
  grid(b,eastCorner,6,3,11.51,.516)
  grid(b,service,4,2,8.551,3.47)
  curtain(eastLow.f,eastLow.w*.5,1.695,.069,eastLow.w,3.212,9,1,{frame:iron})
  curtain(service.f,service.w*.5,1.694,.151,service.w,3.253,9,1,{frame:iron})
  glassEntry(service.f,3.671,.063,.276,2.063,2,{frame:zinc})
  const courtyard=wall(b,-452.9,-329.95,-469.7,-330.1)
  curtain(courtyard.f,courtyard.w*.5,1.68,.061,courtyard.w,3.245,10,1,{frame:iron})
  glassEntry(courtyard.f,7.608,.063,.21,2.251,2,{frame:iron})
  const back=wall(b,-441.7,-377.5,-470,-377.8)
  const rear=back.f
  rear.box(back.w*.5,6.788,.068,back.w,9.421,.215,white,5)
  for(const y of [3.589,7.893])curtain(rear,14.361,y,.202,27.286,1.049,17,1,{low:true,frame:zinc,bar:.063})
  zincSheet(b,back,15.831,8.976,.094,iron)
  for(const y of [13.814,17.397])panel(rear,14.217,y,.223,23.434,1.531,0x465659,14)
  glassEntry(rear,18.896,.077,.261,2.248,2,{frame:zinc})
  labels.add(rear,18.886,2.814,.433,2.014,.283,'Graduate House')
  const flank=wall(b,-428.5,-374.9,-441.75,-375)
  grid(b,flank,3,4,15.726,12.091)
  grid(b,wall(b,-461,-363.7,-442.2,-363.5),4,4,16.972,3.292)
  const east=wall(b,-442.2,-363.5,-442.6,-324.35)
  const west=wall(b,-461.2,-341.5,-461,-363.7)
  grid(b,east,8,2,7.177,20.625)
  curtain(east.f,east.w*.5,11.495,.116,east.w,17.655,21,5,{frame:iron,slab:.542,low:true})
  grid(b,west,5,4,16.907,3.337)
  const lower=frame(b,-451.607,-347.886,-.01)
  paving(lower,.269,.992,18.931,32.023)
}
