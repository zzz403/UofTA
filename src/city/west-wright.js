import { frame } from './geometry.js'
import { panel, curtain, glassEntry, canopy } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'
import { stairRails } from './west-forms.js'
import { rwEast,rwNorth,theatreOutline } from './west-north-access.js'

const concrete=0xb9b7af,chalk=0xd9dbd8,alum=0xb2b7b7,iron=0x535c5e
const fascia=0x404449,slate=0x6a7371,brick=0xb49471,patina=0x5c8c82
const panes=[0x465259,0x485665,0x556068,0x757265,0x58626c,0x444e53]

export function wrightStyle(x,y,z){
  if(z> -220.48&&x< -261.491)return x< -305.93?14:6
  if(x> -264.407&&x< -209.978&&z> -227.414)return 6
  return 16
}

// The City mesh already has three tiers of individual 900 x 1600 mm
// reveals. Set the glass inside those voids; a regular texture would cut
// across both jambs. The top tier is a continuous strip behind the fins.
function windows(b,group,n,v=.037) {
  const {f,w}=group
  for(const y of [11.797,15.797,19.797,23.831]){
    for(let i=0;i<n;i++){
      const u=.449+1.5*i
      const h=y>22?1.657:1.59, t=(i*83+Math.round(y)*7)%17
      panel(f,u,y,v,.9,h,iron)
      panel(f,u,y,v+.015,.801,h-.108,panes[t%panes.length],1)
      b.level=1
      if(t%5===2)panel(f,u,y+.333,v+.024,.756,.711,0x97968e,1)
      panel(f,u,y-h*.5+.036,v+.048,.93,.093,alum)
      if(y>22){
        panel(f,u,y,v+.067,.873,1.624,0x3a4853,1)
        if(i)panel(f,u-.749,y,v+.077,.605,1.701,concrete)
      }
      b.level=0
    }
    if(y>22)lip(f,w*.5,24.743,v-.039,w+.237,.097,.212,iron)
  }
  lip(f,w*.5,26.927,v-.173,w+.648,.121,.398,slate)
}

// Two low bands of glass and the dark precast spandrel at the lab benches.
function labs(b,group,count,skirt=false,lines=[]){
  const {f,w}=group
  const at=j=>lines[j]??j*w/count
  f.box(w*.5,4.278,.101,w,8.527,.241,fascia,15)
  f.box(w*.5,1.061,.124,w,2.128,.248,concrete,15)
  for(let j=0;j<count;j++){
    const pitch=at(j+1)-at(j)
    const u=at(j)+pitch*.5
    for(const [y,h] of [[3.451,2.528],[7.693,1.514]]){
      const W=pitch-.554
      panel(f,u,y,.264,W,h,panes[(j*3+1)%6],14)
      for(let i=1;i<4;i++){
        const x=u+W*(i/4-.5)
        f.box(x,y,.311,.059,h,.106,alum)
      }
      if(!skirt)panel(f,u,y+.043,.329,W,.062,alum)
    }
    for(const y of [2.23,4.779,6.885,8.459])panel(f,u,y,.295,pitch,.119,alum)
    for(const sign of sides){
      const t=u+sign*(pitch*.5-.309)
      panel(f,t,5.373,.284,.063,6.362,alum)
    }
    if(skirt){
      panel(f,u,.598,.253,pitch-.06,.867,0x30383b)
      b.level=1
      for(let i=-4;i<=4;i++)panel(f,u+pitch*i/9,.579,.267,.027,.837,slate)
      b.level=0
    }
  }
  for(let j=0;j<=count;j++)f.box(at(j),4.706,.174,.529,7.489,.352,concrete,5)
  lip(f,w*.5,8.605,.013,w+.425,.197,.673,chalk)
  lip(f,w*.5,skirt?1.379:1.949,.061,w+.445,.456,.548,concrete,15)
}

function fence(f,u,z,w,y=.081,h=1.039) {
  const n=Math.ceil(w/1.4)
  for(let j=0;j<=n;j++)f.box(u+w*(j/n-.5),y+h*.5,z,.053,h,.06,alum)
  for(const t of [h,.131])f.box(u,y+t,z,w+.091,.069,.077,alum)
  for(let i=0;i<n*6;i++)panel(f,u+w*((i+.5)/(n*6)-.5),y+h*.53,z+.02,.024,h-.101,alum)
}

function rails(f,flight){
  const {h,n,pad,d,w}=flight
  stairRails(f,h,n,pad,d,w,chalk)
  for(const s of sides){
    const u=s*(w*.5-.18)
    f.box(u,h+.814,pad*.5+.071,.091,.217,pad+.164,fascia)
    const start=pad+d*.48,end=pad+d*(n+.48),lo=.057
    for(const t of [-1,1]){
      const x=u+.042*t
      f.quad([x,h+.689,start],[x,h+.914,start],[x,lo+.914,end],[x,lo+.689,end],fascia)
    }
    for(let j=0;j<n;j++){
      for(const offset of [.103,.259]){
        const height=h-j*.153
        f.box(u,height+.419,pad+j*d+offset,.043,.921,.048,chalk)
      }
    }
  }
}

export function wrightEast(b,labels){
  // Approach to rooms 110 and 117 from St George. The connecting lobby
  // links the concave lecture theatre to the long north lab elevation.
  const {x,z,a,h}=rwEast
  const f=frame(b,x,z,a)
  const frontage=8.351
  f.box(0,h*.5,.052,frontage,h,.157,concrete,5)
  curtain(f,0,h+1.668,.027,frontage,3.376,8,1,{frame:alum})
  f.box(0,h+1.231,.149,frontage,.239,.082,alum)
  glassEntry(f,0,h,.205,3.066,3,{frame:chalk,mat:alum})
  f.box(0,h+2.422,.271,3.297,.112,.208,chalk)
  labels.add(f,0,h+2.687,.28,2.41,.389,'Ramsay Wright')
  f.box(0,h+3.577,.199,frontage+.117,.463,.617,alum,15)
  light(f,0,h+3.81,.519,.311)
  for(const s of sides){
    f.box(s*4.026,h+1.765,.139,.288,3.707,.529,chalk)
    f.box(s*2.941,h+.069,.294,2.233,.254,.688,concrete)
  }
  // Translucent band tying the two wings together.
  curtain(f,0,7.455,.034,frontage,4.872,8,2,{frame:alum,glass:0x495555,slab:.349})
  lip(f,0,10.003,-.076,frontage+.155,.138,.448,chalk)
  rails(f,rwEast)
  paving(f,-.106,15.595,4.14,24.164,0xb0aba4)
  const eastLabs=wall(b,-198.674,-247.049,-221.167,-247.11)
  labs(b,eastLabs,5,true,[0,2.977,8.977,14.977,20.977])
  fence(eastLabs.f,8.168,.857,16.042)
  // Blind end wall on St George, cut by an external riser.
  const g=frame(b,-195.602,-237.125,Math.PI*.5+.00261)
  for(const s of sides){
    g.box(s*1.904,12.791,.023,.104,25.381,.087,brick,7)
    g.box(s*2.449,24.531,-1.737,.787,.124,2.318,concrete,5)
    g.box(s*8.13,13.461,-2.507,.265,26.869,.196,brick,7)
  }
  g.box(0,25.433,-.237,4.137,.187,.722,concrete,5)
  for(const y of [2.244,4.769,7.009])lip(g,0,y,-.081,3.896,.071,.124,0x977f68,7)
  labels.add(g,0,2.255,.089,2.973,.682,'Ramsay Wright')
}

export function wrightTheatre(b,labels){
  const outline=theatreOutline
  for(let j=1;j<outline.length;j++){
    const {f,w}=wall(b,...outline[j-1],...outline[j])
    const count=Math.max(1,Math.round(w/4.03))
    f.box(w*.5,.711,.021,w,1.407,.201,concrete,15)
    lip(f,w*.5,1.532,-.036,w,.254,.391,concrete)
    lip(f,w*.5,8.412,-.069,w+.042,.523,.349,chalk)
    f.box(w*.5,9.311,.042,w+.129,1.359,.193,patina,8)
    lip(f,w*.5,10.019,-.018,w+.13,.131,.281,slate)
    if(j!==18){
      for(let i=0;i<count;i++){
        f.box((i+.037)*w/count,4.944,.081,.188,6.494,.182,brick,7)
        panel(f,(i+.04)*w/count-.101,4.921,.036,.074,6.481,0x725d47)
      }
    }
    for(let i=0;i<count*3;i++)panel(f,(i+.5)*w/(count*3),9.321,.163,.027,1.345,0x36544e)
    if(j===18){
      const g=f.local(w*.5,0,.361)
      curtain(g,0,1.707,.036,w,3.283,3,1,{frame:alum})
      glassEntry(g,0,.079,.141,2.023,2,{frame:alum,hood:1.061})
      labels.add(g,0,2.701,.259,1.652,.298,'25 Harbord St','stone')
      paving(g,.063,4.673,2.56,9.618)
    }
  }
  // The service opening on the concave eastern face interrupts the
  // otherwise unbroken buff brick band.
  const east=wall(b,-203.45,-268.55,-203.35,-272.4)
  for(let j=0;j<8;j++)east.f.box(1.966,2.167+j*.139,.081,2.718,.072,.147,slate)
}

export function wrightNorth(b,labels){
  for(const [x,z,X,Z] of [[-198.95,-247.15,-235.85,-247.25],[-237.45,-247.25,-274.35,-247.35]]){
    windows(b,wall(b,x,z,X,Z),25)
  }
  const middle=wall(b,-229.658,-247.134,-274.492,-247.248)
  labs(b,middle,8,false,[0,6,12,18,24,30,36,42])
  const {x,z,a,h}=rwNorth
  const f=frame(b,x,z,a)
  // Front courtyard on Harbord. A glazed lobby and a five-step flight
  // are sheltered by the projecting upper volume.
  f.box(.798,4.292,.119,13.018,8.379,.312,fascia,15)
  curtain(f,0,2.674,.289,8.562,3.922,8,1,{frame:alum})
  curtain(f,.818,7.697,.285,12.711,1.482,9,1,{frame:alum})
  for(const s of sides){
    f.box(s*4.337,4.332,.487,.522,8.413,1.294,chalk,5)
    f.box(s*4.337,.89,.627,.709,1.783,.871,slate,15)
  }
  glassEntry(f,0,h,.447,4.621,4,{frame:alum})
  canopy(f,0,h+3.167,.081,8.516,1.793,alum)
  labels.add(f,0,h+2.679,.493,2.978,.387,'25 Harbord St','stone')
  for(const s of sides)light(f,s*2.091,h+3.007,1.173,.179)
  lip(f,.791,8.598,-.021,13.184,.213,1.117,chalk)
  rails(f,rwNorth)
  paving(f,0,5.462,10.531,3.474)
  paving(f,-.803,8.528,4.071,3.083)
  windows(b,wall(b,-275.91,-247.438,-287.31,-247.493),8,.084)
  windows(b,wall(b,-287.901,-248.35,-287.849,-258.25),7)
  labs(b,wall(b,-287.998,-247.831,-287.952,-258.656),3,false,[0,1.72,7.72])
  // Short return and flue on Harbord.
  const g=frame(b,-297.851,-259.009,Math.PI-.00275)
  for(const s of sides){
    g.box(s*8.316,13.363,.037,.285,26.827,.126,brick,7)
    g.box(s*1.881,12.708,2.681,.133,25.412,.104,brick,7)
  }
  g.box(0,25.459,2.399,4.073,.136,.697,concrete,5)
  lip(g,0,26.91,.016,16.619,.148,.213,slate)
  const plant=frame(b,-239.936,-237.006,Math.PI-.00265)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*11.511
    plant.box(x,27.125,1.77,7.846,.643,4.814,alum,16)
    plant.box(x,27.515,1.798,6.479,.174,2.603,slate,16)
  }
  for(let i=0;i<11;i++){
    const u=1.164*i-32.21
    plant.post(u,26.848,-2.43,.203,1.996,alum,.199,7)
    plant.box(u,28.833,-2.43,.493,.153,.493,slate)
  }
}

export function wrightHuron(b){
  const west=wall(b,-307.8,-258.3,-307.9,-221.4)
  windows(b,west,25)
  const labsWest=wall(b,-307.7,-258.526,-307.8,-221.146)
  labs(b,labsWest,6)
  const glass=wall(b,-306.361,-220.599,-306.395,-204.75)
  const f=glass.f
  // The Huron addition has a white enamel skin, distinct from the
  // original stack, and a recessed service entrance under its overhang.
  panel(f,7.881,9.856,.103,15.819,11.538,0xc7cbc7)
  for(const y of [5.467,9.913,13.721]){
    panel(f,7.881,y,.119,15.832,1.732,0x596366,14)
    for(const s of sides)panel(f,7.881,y+s*.866,.151,15.825,.048,alum)
  }
  for(let i=0;i<=10;i++)f.box(i*1.581,9.849,.152,.063,11.586,.137,alum)
  lip(f,7.939,15.602,.046,15.957,.164,.263,alum)
  lip(f,7.939,4.085,.042,15.939,.167,.311,iron)
  const entry=f.local(10.51,0,-3.698)
  glassEntry(entry,0,.068,.047,2.318,2,{frame:iron})
  for(let i=0;i<3;i++)light(f,7.29+i*3.669,3.95,-1.979,.477)
  windows(b,wall(b,-274.4,-227.4,-264.5,-227.4),7)
  windows(b,wall(b,-208.95,-227.2,-199.05,-227.2),7)
  const south=wall(b,-263.503,-226.421,-209.901,-226.276)
  const s=south.f
  for(const y of [4.12,8.59,12.549,16.524,20.53,24.54]){
    lip(s,26.801,y,.03,53.665,.314,.303,concrete)
  }
  for(let i=0;i<=15;i++)s.box(i*3.572,14.141,.167,.117,24.795,.332,alum)
}
