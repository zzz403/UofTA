import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'
import { eastReliefs,northReliefs,westReliefs } from './west-alchemy.js'
import { davenport } from './west-north-access.js'

const bronze=0x514c48,alum=0xa2a8a6,iron=0x586265,red=0x7f4840
const pale=0xccc4b8,stone=0xb2a99b,zinc=0x778381
const glass=[0x38515a,0x425460,0x44494a,0x687475,0x46565a]

export function millerStyle(x,y,z){
  if(z< -66.481&&x> -238.27)return 21
  if(z< -42.647&&x> -209.731)return 21
  if(z< -47.746&&x< -209.769){
    if(y>25.65)return 14
    if(x< -305.632&&z> -61.074)return 4
    return 16
  }
  if(y>20.121)return 14
  if(z> -43.03&&x> -198.68)return y>9.1?14:16
  if(z>=13.96)return 21
  if(x< -234.421)return z< -28.13?24:16
  return 4
}

// A continuous cast concrete backdrop carries all seventeen reliefs.
// A narrow vertical joint either side of each module breaks up the formwork.
function panels(group,n){
  const {f,w}=group
  for(let j=0;j<=n;j++){
    const x=w*j/n
    panel(f,x,2.856,.048,.057,5.638,0x626966)
    panel(f,x+.029,2.846,.06,.026,5.618,0x97978a)
  }
  lip(f,w*.5,.189,-.024,w,.219,.117,stone)
  lip(f,w*.5,5.671,.019,w,.238,.468,pale)
  lip(f,w*.5,5.937,.069,w,.187,.49,iron)
}

function entry(f,u,w){
  f.box(u,2.812,.127,w+.18,5.524,.319,0x403f39)
  curtain(f,u,2.496,.317,w,4.788,5,2,{frame:alum,glass:0x294049,bar:.081})
  for(const s of sides)f.box(u+s*(w*.5+.116),2.791,.201,.329,5.523,.694,pale,15)
  glassEntry(f,u,.097,.421,3.166,3,{frame:iron,mat:alum})
  for(let i=-1;i<=1;i++)panel(f,u+i*1.054,1.207,.571,.995,.164,0x155379)
  f.box(u,5.219,.308,w+.578,.649,.876,bronze)
  light(f,u,4.884,.546,.319)
}

export function chemistry(b,labels){
  const north=wall(b,-196,-85.6,-238,-85.55)
  const east=wall(b,-195.95,-54.1,-196,-85.6)
  const west=wall(b,-238,-85.55,-237.95,-66.75)
  const N=north.f,E=east.f
  panels(north,18);panels(east,14);panels(west,8)
  northReliefs(b,N)
  eastReliefs(b,E)
  westReliefs(b,west.f)
  entry(N,20.721,5.066)
  labels.add(N,20.721,5.215,.765,3.887,.478,'Lash Miller Laboratories','stone')
  paving(N,20.724,1.864,5.529,3.679)
  // The building address is on St George, with a second set of doors
  // facing the pedestrian commons on the return.
  entry(E,25.263,5.331)
  labels.add(E,25.263,5.238,.768,3.347,.409,'80 St George St','stone')
  paving(E,25.263,1.336,5.945,2.692)
  curtain(N,1.851,2.717,.089,3.501,5.151,3,2,{frame:bronze})
  curtain(E,29.884,2.677,.082,3.018,5.237,3,2,{frame:bronze})
  // East end beside Willcocks: turn the glass around the corner while
  // keeping the relocated symbol's backing in concrete.
  N.box(2.228,2.817,.153,2.646,5.652,.157,pale,15)
  const side=wall(b,-198.55,-42.7,-198.55,-54.1)
  curtain(side.f,5.725,2.89,.068,11.382,5.753,8,2,{frame:alum})
  glassEntry(side.f,3.477,.084,.183,2.22,2,{frame:alum})
  labels.add(side.f,3.481,2.723,.349,1.849,.315,'Chemistry')
  paving(side.f,3.42,1.865,2.657,3.831)
}

// The proposal adds three laboratory floors at 4.4 m centres, with a
// setback mechanical level. Include the two different corner conditions.
export function chemistryAddition(b){
  const walls=[
    [-195.808,-54.171,-195.86,-85.721,17],
    [-195.86,-85.721,-238.114,-85.67,23],
    [-238.114,-85.67,-238.075,-66.727,11],
    [-209.806,-54.138,-195.808,-54.171,8],
  ]
  b.box(-216.949,12.434,-76.188,42.19,13.041,19.013,0x484341,0,16)
  b.box(-202.887,12.432,-60.588,14.071,13.031,13.096,0x474849,0,16)
  for(const [x,z,X,Z,n] of walls){
    const {f,w}=wall(b,x,z,X,Z)
    const pitch=w/n
    for(let j=0;j<3;j++){
      const y=8.13+j*4.4
      for(let i=0;i<n;i++){
        const u=(i+.5)*pitch
        const offset=j===1&&i>0&&i<n-1
        const v=offset?.373:.09
        panel(f,u,y,v,pitch+.012,4.319,glass[(i*7+j*3)%5],14)
        if(offset){
          for(const s of sides){
            const edge=u+s*pitch*.5
            f.quad([edge,y-2.186,.073],[edge,y-2.186,v],[edge,y+2.183,v],[edge,y+2.183,.073],iron)
          }
        }
        if((i*3+j)%8===1)panel(f,u,y+.994,v+.017,pitch-.113,1.844,0x777571,1)
        b.level=1
        panel(f,u,y+.958,v+.025,pitch,.044,bronze)
        panel(f,u,y-1.621,v+.033,pitch,.143,iron)
        b.level=0
        panel(f,i*pitch,y,v+.159,.081,4.346,bronze)
      }
      lip(f,w*.5,y-2.114,-.031,w+.491,.188,j===0?.403:.613,bronze,0)
    }
    lip(f,w*.5,19.153,-.039,w+.473,.207,.527,bronze,0)
    f.box(w,12.523,.047,.163,13.038,.226,iron)
  }
  const roof=frame(b,-217.774,-73.659,Math.PI+.0013)
  roof.box(0,21.538,0,33.246,4.923,15.409,bronze,16)
  roof.box(0,24.018,0,33.477,.159,15.622,iron)
  for(let i=-7;i<=7;i++)roof.box(i*2.179,21.566,7.699,.096,4.821,.191,0x383732)
  for(let i=-3;i<=3;i++)roof.box(i*2.106,21.566,0,33.33,4.817,.126,0x393731)
}

// Repeating punched windows along the 1960s laboratories. Group sill and
// head strips by floor, and keep detachable spandrels out of the far LOD.
function ribbon(b,group,n){
  const {f,w}=group
  const pitch=w/n
  for(let i=0;i<=n;i++)f.box(i*pitch,12.864,.054,.162,25.597,.248,pale,5)
  for(let j=0;j<6;j++){
    const y=2.747+j*4.129
    lip(f,w*.5,y+1.421,.031,w,.148,.212,pale)
    for(let i=0;i<n;i++){
      const u=pitch*(i+.5)
      b.level=1
      panel(f,u,y,.051,1.451,2.702,alum)
      b.level=0
      panel(f,u,y+.406,.063,1.263,1.702,glass[(i*3+j*7)%5],1)
      panel(f,u,y-.909,.078,1.274,.719,0x577977,8)
      b.level=1
      panel(f,u,y-.466,.086,1.338,.066,pale)
      b.level=0
    }
  }
  lip(f,w*.5,25.708,.047,w+.342,.331,.679,pale)
}

export function millerLabs(b,labels){
  const N=wall(b,-237.95,-66.75,-305.7,-66.6)
  ribbon(b,N,26)
  ribbon(b,wall(b,-309.75,-47.85,-235.86,-48),28)
  const entrance=frame(b,-307.721,-61.112,Math.PI)
  curtain(entrance,0,1.958,.071,3.935,3.815,4,1,{frame:alum})
  glassEntry(entrance,0,.078,.182,2.139,2,{frame:iron,hood:1.226})
  labels.add(entrance,0,2.615,.334,1.965,.327,'Lash Miller')
  paving(entrance,0,2.638,3.873,5.219)
  // Service walkway, vent stacks and mechanical plant above the old wing.
  const g=frame(b,-275.291,-58.962,Math.PI-.0022)
  for(const u of [-34.667,-31.188,-28.694,-26.442,-23.961,-21.912,-15.011,-12.553,14.806,17.181,23.014,25.565]){
    g.post(u,27.929,-.584,.252,2.336,zinc,.226,6)
    g.box(u,30.285,-.584,.552,.161,.556,iron)
  }
  g.box(0,32.71,-5.601,19.253,.188,11.477,zinc)
  curtain(g,0,29.098,.218,17.593,3.447,13,1,{frame:iron,low:true})
  for(let i=0;i<4;i++)panel(g,0,28.06+i*.699,.384,17.511,.301,iron)
}

export function davenportWing(b,labels){
  const e=wall(b,-197.9,15.7,-197.95,-42.7)
  const E=e.f
  curtain(E,29.211,14.537,.104,58.331,10.842,36,2,{frame:alum,slab:.706,bar:.082})
  for(let i=0;i<=17;i++){
    const u=i*3.413
    E.box(u,14.537,.309,.061,11.101,.743,i%2?alum:iron)
  }
  lip(E,29.209,20.115,.031,58.412,.207,.366,pale)
  const low=wall(b,-198.454,14.549,-198.501,-42.7)
  const L=low.f
  for(let i=0;i<9;i++)L.box(3.223+i*6.296,4.612,.034,.419,9.182,.348,0xb19475,7)
  curtain(L,28.589,6.095,.041,55.719,1.649,38,1,{frame:alum,low:true})
  lip(L,28.619,9.13,.039,57.33,.263,1.065,pale)
  const west=wall(b,-234.7,-28.8,-234.65,14.6)
  const W=west.f
  curtain(W,21.621,14.565,.033,43.199,10.786,27,2,{frame:alum,slab:.714})
  lip(W,21.697,20.121,.017,43.532,.181,.355,iron)
  const garden=frame(b,-235.751,-7.123,-Math.PI/2+.0015)
  curtain(garden,0,5.912,.077,43.119,1.991,27,1,{frame:alum,low:true})
  lip(garden,0,1.074,.013,43.267,1.851,.413,stone,15)
  // Copper-clad curved stair at the garden return.
  const turn=[
    [-234.75,-48],[-235.5,-46.65],[-236.55,-44.1],[-237.4,-39.55],[-237.3,-36.25],
    [-236.85,-33.8],[-235.95,-31.2],[-234.7,-28.8]
  ]
  for(let i=1;i<turn.length;i++){
    const {f,w}=wall(b,...turn[i-1],...turn[i])
    f.box(w*.5,16.556,.091,w+.096,7.054,.118,red,16)
    panel(f,w*.5,14.559,.211,w+.093,1.898,0x3a5057,14)
    lip(f,w*.5,20.121,-.057,w+.255,.206,.324,bronze)
  }
  const westDoor=frame(b,-235.807,-38.056,-Math.PI/2+.00167)
  curtain(westDoor,0,2.455,.054,6.427,4.593,6,1,{frame:iron})
  glassEntry(westDoor,0,.075,.155,2.282,2,{hood:1.283})
  labels.add(westDoor,0,2.725,.33,2.052,.374,'Chemistry')
  paving(westDoor,0,1.679,3.169,3.359)
  const south=frame(b,-216.039,19.369,.002)
  for(const s of sides)for(const y of [4.151,10.873,15.985])curtain(south,s*5.73,y,.113,2.19,3.146,2,1,{frame:alum})
  const vent=frame(b,-209.512,21.346,.002)
  vent.box(0,14.617,.045,4.572,11.338,.157,0x445a57)
  for(let i=0;i<21;i++)vent.box(0,9.265+i*.549,.174,4.95,.104,.446,alum)
  const lower=frame(b,-203.11,14.579,.001)
  lower.box(.025,4.731,.065,8.871,8.65,.151,0xb5997c,7)
  curtain(lower,0,5.753,.153,5.722,1.941,4,1,{frame:alum,low:true})
  lip(lower,0,3.907,.081,8.913,.268,.231,stone)
  lower.box(3.973,4.774,.198,.693,8.838,.317,stone,15)
  labels.add(lower,1.52,2.887,.159,3.277,.631,'Davenport Wing')
  const core=frame(b,-201.586,15.703,.001)
  curtain(core,.742,14.64,.066,3.075,10.891,3,3,{frame:alum,slab:.611})
  const angle=frame(b,-207.549,16.531,Math.PI*.5)
  const {x,z,w,h,pad,n,d}=davenport
  glassEntry(angle,0,h,.054,2.128,2,{frame:alum,hood:1.106})
  labels.add(angle,0,h+2.611,.218,2.055,.401,'Davenport')
  const leg=frame(b,x,z,0)
  leg.box(-3.905,h*.5,pad*.5,5.119,h,pad,pale,11)
  for(const s of sides){
    const u=s*(w*.5-.174)
    if(s>0){
      leg.box(u,h+.943,pad*.5,.071,.081,pad,iron)
      for(let i=0;i<5;i++)leg.box(u,h+.462,.061+(pad-.068)*i*.25,.058,.975,.057,iron)
    }
    leg.box(u,.479,pad+n*d,.053,.996,.052,iron)
    leg.line([u,h+.943,pad],[u,1.0,pad+d*n],.038,iron)
    for(let i=0;i<n;i++)leg.post(u,h-i*.153-.14,pad+i*d,.027,1.073,iron,.027,5)
  }
  for(let j=0;j<=5;j++)leg.box(-6.364+j*1.011,h+.457,pad-.091,.047,.949,.047,iron)
  leg.box(-3.807,h+.945,pad-.091,5.246,.073,.074,iron)
}
