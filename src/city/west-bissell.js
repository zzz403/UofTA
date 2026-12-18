import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'
import { bissell } from './west-north-access.js'

const stone=0xc5beae, edge=0xd6d0c1, shadow=0x776f64, bronze=0x383934
const grey=0x8b887d, glass=0x394653

// Stop at the south face of the stack. The high-level bridge, Robarts
// curtain wall and Thomas Fisher entrance have their own separate models.
export function bissellStyle(x,z){
  if(z< -425.187&&x> -239.712)return 21
}

function courses(b,f,w,v,top=29.1,base=.8){
  b.level=1
  for(let y=base;y<top;y+=.819)panel(f,w*.5,y,v,w,.035,shadow)
  b.level=0
}

function screen(b,f,u,y,w,h,v){
  panel(f,u,y,v,w,h,grey,16)
  b.level=1
  const n=Math.round(w/.21)
  for(let i=0;i<n;i++)panel(f,u+w*((i+.5)/n-.5),y,v+.033,.043,h,0x545149)
  b.level=0
}

function strip(f,u,y,w,h,v,n=2){
  panel(f,u,y,v,w,h,bronze)
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5)
    panel(f,x,y,v+.017,w/n-.116,h-.149,(j%4===1)?0x555a59:glass,14)
    if(j)f.box(x-w/n*.5,y,v+.071,.081,h,.163,bronze)
  }
  for(const s of sides)f.box(u+s*(w*.5+.056),y,v+.096,.119,h+.145,.272,stone,15)
  lip(f,u,y-h*.5-.079,v-.054,w+.414,.164,.299,edge)
}

// North bank of five projecting window bays. They are not parallel to
// Sussex; each successive pair of survey corners has its own tangent.
const northBays=[
  [-216.7,-465.2,-214.45,-463.9],[-212.65,-462.85,-210.4,-461.55],
  [-208.6,-460.45,-206.35,-459.15],[-204.55,-458.1,-202.3,-456.75],
  [-200.5,-455.7,-198.25,-454.4]
]
export function bissellNorth(b,labels){
  for(const [x,z,X,Z] of northBays){
    const {f,w}=wall(b,X,Z,x,z)
    const c=w*.5
    // Slanted base coping, two low lights and the concrete reveal above.
    f.box(c,1.158,.056,w,2.314,.175,stone,15)
    courses(b,f,w,.164,2.372)
    f.quad([0,2.312,.167],[w,2.312,.167],[w,3.935,-.013],[0,3.935,-.013],stone,15)
    strip(f,c,5.579,w-.322,3.231,.069)
    strip(f,c,9.583,w-.322,2.564,.068)
    f.box(c,7.702,.094,w,.996,.287,stone,15)
    const W=w+.301
    f.quad([-.15,10.912,.021],[w+.15,10.912,.021],[w+.15,11.996,1.157],[-.15,11.996,1.157],shadow,15)
    f.box(c,17.806,.513,W,11.669,1.269,stone,15)
    for(const s of sides){
      const u=c+s*(W*.5-.131)
      f.box(u,17.881,1.138,.262,11.869,.269,edge,5)
      f.tri([u,11.914,1.195],[u,10.877,.041],[u,11.914,.041],stone,15)
    }
    for(const y of [13.913,17.83,21.746])strip(f,c,y,w-.397,3.072,1.156)
    screen(b,f,c,25.894,w-.312,3.312,.014)
    strip(f,c,27.429,w-.35,1.624,.061)
    lip(f,c,24.199,.097,w+.502,.487,1.23,edge)
    lip(f,c,29.104,.048,w+.21,.193,.423,edge)
  }
  for(let i=0;i<4;i++){
    const here=northBays[i],next=northBays[i+1]
    const A=wall(b,next[0],next[1],here[2],here[3])
    const {f,w}=A
    f.box(w*.5,14.618,-.027,w-.051,28.858,.348,stone,15)
    courses(b,f,w,.152)
    // Faculty banners hang from steel standoffs between the low windows.
    f.box(w*.5,7.681,.317,.778,6.419,.063,0x19436b)
    for(const sign of sides){
      const y=7.681+3.211*sign
      f.box(w*.5,y,.265,.949,.054,.233,bronze)
      f.tri([w*.5-.387,y,.355],[w*.5+.387,y,.355],[w*.5+.143*sign,y-sign*.71,.355],0x2fa5b9)
      f.tri([w*.5-.389,y,.357],[w*.5+.123*sign,y,.357],[w*.5-.389,y-sign*.613,.357],0xc34461)
    }
    labels.add(f,w*.5,7.719,.358,.747,.511,'iSchool')
  }
  const east=wall(b,-196.95,-439.8,-196.85,-452.45)
  const west=wall(b,-230,-462.1,-229,-430.75)
  for(const [group,n] of [[east,2],[west,5]]){
    const {f,w}=group
    const pitch=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch
      screen(b,f,u,14.329,pitch-.316,26.673,.072)
      for(const y of [4.151,8.489,12.202,16.148,20.311,24.284])panel(f,u,y,.16,pitch-.138,.214,stone,15)
    }
  }
}

function sideBay(b,f,w,name,labels){
  const c=w*.5
  for(const s of sides){
    const u=c+s*(c-.479)
    f.box(u,14.547,.152,.872,29.131,.628,stone,15)
    const t=f.local(u-.433,0,.483)
    courses(b,t,.867,.017)
  }
  screen(b,f,c,6.48,w-1.736,8.717,.058)
  f.quad([.832,.079,.534],[w-.832,.079,.534],[w-.832,2.149,.119],[.832,2.149,.119],edge,15)
  f.quad([.818,10.769,.11],[w-.818,10.769,.11],[w-.818,12.668,1.137],[.818,12.668,1.137],stone,15)
  f.box(c,18.744,.524,w-1.597,12.363,1.197,stone,15)
  for(const s of sides){
    const u=c+s*(w-1.599)*.258
    const W=(w-1.598)*.352
    for(const y of [14.976,18.728,22.521])strip(f,u,y,W,3.398,1.141,1)
  }
  strip(f,c,26.76,w-1.897,2.404,.077,4)
  lip(f,c,25.072,.121,w-1.44,.266,1.124,edge)
  lip(f,c,29.173,.028,w+.177,.189,.632,edge)
  if(name){
    labels.add(f,c,5.698,.133,w-2.344,.738,'Faculty of Information','stone')
    labels.add(f,c+.81,4.976,.138,w*.347,.538,'iSchool','stone')
  }
}

export function bissellStreet(b,labels){
  const east=wall(b,-197,-428.8,-196.95,-439.8)
  const {f,w}=east
  for(let i=0;i<2;i++){
    const u=(i+.5)*w*.5
    screen(b,f,u,14.574,w*.5-.349,27.927,.077)
    for(const y of [7.679,13.745,20.832])f.box(u,y,.129,w*.5,.317,.175,stone,15)
  }
  for(const u of [.195,w*.5,w-.195])f.box(u,14.587,.098,.383,29.125,.264,edge,15)
  lip(f,w*.5,29.12,.041,w+.142,.215,.369,stone)
  const angle=wall(b,-202.55,-425.65,-197,-428.8)
  sideBay(b,angle.f,angle.w,true,labels)
  const front=wall(b,-213.25,-431.95,-202.55,-425.65)
  const F=front.f
  F.box(front.w*.5,14.551,.027,front.w,29.14,.111,stone,15)
  courses(b,F,front.w,.09)
  for(const u of [1.177,2.789,4.394])strip(F,u,16.384,1.052,14.782,.119,1)
  for(const y of [10.997,14.738,18.424,22.239])panel(F,2.779,y,.152,4.37,.227,bronze)
  labels.add(F,8.375,4.926,.123,4.174,.652,'Claude T. Bissell','stone')
  const crown=wall(b,-194.45,-441.25,-194.4,-444.45)
  for(const [group,top] of [[crown,29.1],[wall(b,-195.9,-446.35,-195.85,-448.95),24.4]]){
    const {f,w}=group
    courses(b,f,w,.014,top)
    lip(f,w*.5,top,.018,w,.181,.183,edge)
  }
  const west=wall(b,-239.6,-453.8,-239.65,-447.4)
  sideBay(b,west.f,west.w,false,labels)
  const sloped=wall(b,-230.05,-459.2,-239.6,-453.8)
  for(let i=0;i<2;i++){
    const g=sloped.f
    const u=2.68+i*5.561
    screen(b,g,u,14.49,5.273,27.071,.095)
    for(const y of [8.679,15.562,21.386])panel(g,u,y,.142,5.419,.212,stone)
  }
  // Penthouse clerestory above the west stacks.
  const cap=wall(b,-229,-430.75,-222.3,-426.8)
  screen(b,cap.f,cap.w*.5,30.778,6.603,2.113,.037)
  lip(cap.f,cap.w*.5,33.03,.034,cap.w+.123,.211,.261,edge)
}

export function bissellEntrance(b,labels){
  // The upper walk crosses to Robarts. Its two-metre overhang is a
  // separate slab, below the actual plane of the strip windows.
  const bridge=wall(b,-224.3,-408.15,-224.2,-427.9)
  strip(bridge.f,bridge.w*.5,16.349,bridge.w-.317,2.99,.063,14)
  lip(bridge.f,bridge.w*.5,18.327,.106,bridge.w,.221,.24,edge)
  const entry=wall(b,-222.3,-426.8,-213.25,-431.95)
  const f=entry.f
  const u=6.146
  curtain(f,entry.w*.5,7.989,.061,entry.w,8.499,9,2,{frame:bronze,slab:.419})
  glassEntry(f,u,bissell.h,.183,2.466,2,{frame:bronze})
  f.box(u,6.38,.242,3.881,.511,.119,bronze)
  labels.add(f,u,6.397,.313,3.507,.434,'Faculty of Information')
  lip(f,entry.w*.5,12.545,.071,entry.w+.143,.494,.814,stone)
  curtain(f,entry.w*.5,14.528,.039,entry.w,3.196,8,1,{frame:bronze})
  for(const y of [18.658,22.657,26.655])strip(f,entry.w*.5,y,entry.w-.894,2.714,.072,8)
  for(const x of [1.118,3.612,8.614])light(f,x,7.524,.304,.284)
  const {x,z,a,h,w,n,d,pad,length,rest,rise}=bissell
  const walk=frame(b,x,z,a)
  for(const s of sides){
    const U=s*(w*.5-.17)
    walk.box(U,h+.412,pad*.5,.32,.86,pad+.023,stone,15)
    const k=n*.5
    for(let j=0;j<2;j++){
      const front=pad+j*(d*k+rest),back=front+d*k
      const top=h-j*k*rise,base=top-k*rise
      walk.line([U,top+.987,front],[U,base+.987,back],.046,bronze)
      for(let i=0;i<k;i++){
        const y=top-i*rise
        walk.box(U,(y+.811)*.5,front+(i+.5)*d,.312,y+.811,d+.012,stone,15)
      }
      for(const V of [U-.157,U+.157])walk.quad([V,top+.457,front],[V,top+.851,front],[V,base+.851,back],[V,base+.457,back],edge,15)
      for(const i of [0,k*.5,k])walk.post(U,top-rise*i+.595,front+d*i,.038,.414,bronze,.038,6)
      if(!j){
        walk.box(U,(base+.857)*.5,back+rest*.5,.316,base+.857,rest,stone,15)
        walk.box(U,base+.991,back+rest*.5,.076,.076,rest,bronze)
      }
    }
  }
  paving(walk,0,length+2.817,w+.239,5.812)
}
