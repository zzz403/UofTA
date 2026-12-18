import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { lip, wall, light, paving, sides } from './west-common.js'
import { casement, gable, stairRails } from './west-forms.js'
import { wrightHouse } from './west-north-access.js'

const chalk=0xdbd6c8, pale=0xc2bdac, red=0xa25943, trim=0x524a42
const iron=0x343433, slate=0x49484b, wood=0x584435, ash=0xbaaf9c

function wrightDoor(b,labels){
  const {x,z,a,h,n,pad,w,d}=wrightHouse
  const f=frame(b,x,z,a)
  stairRails(f,h,n,pad,d,w,iron)
  f.box(0,h+1.27,.074,1.366,2.533,.166,iron,10)
  panel(f,0,h+1.142,.172,.936,1.757,0x282a2a,10)
  for(const y of [h+1.096,h+1.427])panel(f,-.059,y,.187,.278,.145,chalk)
  f.post(-.412,h+.791,.236,.026,.451,0x947641,.026,6)
  for(const s of sides){
    const u=s*.976
    f.box(u,2.302,1.51,.091,2.831,.098,iron)
    f.box(u,3.514,.799,.173,.182,1.826,iron)
    f.box(u,h*.5,pad*.5,.244,h+.048,pad+.026,ash,5)
  }
  f.box(0,3.67,.973,2.555,.222,2.183,iron)
  light(f,0,3.519,.834,.32)
  labels.add(f,.963,2.783,.173,.392,.211,'703','stone')
  casement(b,f,-.063,5.349,.168,1.248,2.295,1,trim,pale,.596)
  const sign=frame(b,-470.621,-597.61,-Math.PI*.5)
  sign.box(0,1.161,0,1.057,1.411,.123,pale,5)
  labels.add(sign,0,1.416,.079,.986,.268,'703 Spadina','stone')
  for(const s of sides)sign.post(s*.569,.056,.034,.048,1.992,trim,.04,6)
  paving(f,0,5.097,w-.287,3.498)
}

function bay(b){
  const f=frame(b,-467.112,-595.626,wrightHouse.a)
  f.box(0,4.593,.447,2.214,9.201,1.187,chalk,7)
  for(const s of sides){
    const u=s*1.67
    f.box(u,4.033,.493,1.622,8.067,.178,chalk,7,s*.703)
    const g=f.local(u,0,.492,s*.703)
    for(const y of [2.787,6.291])casement(b,g,0,y,.134,.875,2.049,1,trim,pale,.287)
    lip(g,0,1.67,.055,1.737,.166,.184,pale)
    panel(g,0,.755,.145,.667,.672,dark,16)
    f.tri([s*1.086,7.967,1.051],[s*2.304,7.967,.029],[s*1.086,9.037,1.051],pale,7)
    f.line([s*2.378,7.681,.139],[s*1.352,8.817,1.026],.082,trim,.081,4)
  }
  casement(b,f,0,.714,1.089,1.229,.794,4,iron,0,.471)
  for(const y of [2.815,6.322])casement(b,f,0,y,1.117,1.165,2.052,1,trim,pale,.286)
  lip(f,0,1.672,1.042,2.298,.147,.221,pale)
  gable(f,0,8.038,1.196,4.551,3.332,7.417,chalk,trim,7,slate)
  for(const s of sides){
    f.line([s*2.36,7.704,1.376],[0,11.297,1.376],.091,pale,.091,4)
    for(let j=1;j<=6;j++)f.box(s*.303*j,11.042-.447*j,1.343,.082,.157,.123,trim)
  }
  f.box(0,8.711,.978,2.156,1.443,.517,chalk,7)
  casement(b,f,0,9.049,1.256,1.09,1.187,1,trim,pale,.326)
  f.box(.215,8.672,1.498,.571,.32,.297,ash,16)
}

const dark=0x303230
export function ramsayHouse(b,labels){
  const front=wall(b,-467.05,-601.3,-467.15,-592.05)
  panel(front.f,front.w*.5,3.973,.052,front.w,8.058,chalk,7)
  lip(front.f,front.w*.5,7.991,.039,front.w+.226,.178,.361,trim)
  const south=wall(b,-467.15,-592.05,-444.55,-591.8)
  const {f,w}=south
  panel(f,w*.5,4.028,.056,w,8.026,chalk,7)
  for(const u of [3.426,6.086,10.261,14.077,18.605,20.944]){
    for(const y of [2.654,6.013])casement(b,f,u,y,.102,1.197,1.849,1,iron,pale,.33)
  }
  lip(f,w*.5,7.992,.012,w+.318,.174,.361,trim)
  f.post(.874,.044,.136,.067,7.896,trim,.068,6)
  wrightDoor(b,labels)
  bay(b)
  const next=wall(b,-469.05,-612.7,-469.2,-601.35)
  const n=next.f
  for(const s of sides){
    const u=5.651+3.462*s
    gable(n,u,7.901,.386,3.695,2.221,5.033,red,pale,3,slate)
    casement(b,n,u,8.684,.451,.982,.983,2,pale,ash)
    for(const Y of [2.329,5.899])casement(b,n,u,Y,.081,1.956,2.243,2,pale,ash,.673)
    const q=5.68+1.157*s
    casement(b,n,q,5.832,.092,1.135,2.127,1,pale,ash,.518)
    n.box(q,1.267,.076,1.234,2.472,.175,wood,10)
    casement(b,n,q,1.674,.193,.789,1.144,2,pale)
  }
  lip(n,5.683,7.973,.061,11.569,.218,.329,ash)
  for(const p of [[-447.25,-612.45,-469.05,-612.7],[-444.55,-591.8,-444.4,-601.65],[-447.35,-601.65,-447.25,-612.45]]){
    const {f,w}=wall(b,...p),N=w>14?5:3
    for(let j=0;j<N;j++)for(const y of [2.437,5.867])casement(b,f,(j+.5)*w/N,y,.118,1.224,1.824,1,trim,pale,.532)
  }
}
