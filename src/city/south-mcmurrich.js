import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { mcmurrich } from './south-access.js'
import { wall, light, apron, iron } from './south-trim.js'

const rock=0x928a82, shadow=0x726865, ash=0xb2a28f, gold=0xcbbaa0
const brass=0xb2945a, wood=0x40291f, copper=0x507567

// Six anatomy hall windows. Each has a shallow segmental arch over
// three lights, but the narrow blind arcade above them has pointed heads.
function head(b,f,x,y,r,rise,v,deep=false,glass=0x30383a) {
  const n=deep?10:6
  const point=(i,w,z)=>{
    const t=i*2/n-1
    const height=1-(deep?t*t:Math.abs(t)*(.32+.68*Math.abs(t)))
    return [x+t*(r+w),y+rise*height+w*(.812+.22*height),z]
  }
  for(let j=0;j<n;j++){
    const p=(i,w,z)=>point(i,w,z+v)
    f.tri([x,y,v],p(j+1,0,0),p(j,0,0),glass,glass===rock?2:14)
    const k=deep?.123:.068,d=deep?.164:.059
    f.quad(p(j,0,.005),p(j+1,0,.005),p(j+1,k,d),p(j,k,d),ash,5)
    if(deep){
      b.level=1
      f.quad(p(j,.122,.135),p(j+1,.122,.135),p(j+1,.233,.207),p(j,.233,.207),gold,5)
      f.quad(p(j,.233,.208),p(j+1,.233,.208),p(j+1,.351,.152),p(j,.351,.152),ash,5)
      f.quad(p(j,.351,.154),p(j+1,.351,.154),p(j+1,.437,.291),p(j,.437,.291),shadow,2)
      b.level=0
    }
  }
}
function lancets(b,f,x) {
  const pitch=4.567
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*pitch*.219
    panel(f,u,20.344,.066,.898,2.119,shadow,2)
    panel(f,u,20.352,.085,.799,2.018,ash,5)
    head(b,f,u,21.331,.414,.611,.087,false,rock)
    panel(f,u-.404,20.457,.128,.087,2.125,shadow,2)
  }
}
function pier(b,f,u){
  f.box(u,12.228,.346,.969,10.362,.732,shadow,2)
  f.box(u,12.179,.514,.747,10.353,.692,rock,2)
  f.box(u,6.971,.369,1.08,.369,.964,ash,5)
  f.box(u,17.377,.439,1.105,.153,.937,shadow,2)
  f.box(u,18.073,.409,.822,1.166,.619,shadow,2)
  panel(f,u,18.091,.736,.499,.898,ash,5)
  head(b,f,u,18.521,.255,.312,.741,false,rock)
  f.box(u,20.827,.225,.478,3.731,.53,rock,2)
  f.box(u,21.739,.306,.556,.164,.596,ash,5)
  head(b,f,u,21.764,.248,.326,.521,false,rock)
}

function hall(b,f,x,entry) {
  if(!entry){
    for(const d of [-1,1]){
      light(b,f,x+d*.716,3.981,.131,1.122,1.844,3,3,iron)
      light(b,f,x+d*.712,.414,.073,1.016,.722,2,1,iron)
      f.box(x+d*.715,2.974,.131,1.312,.147,.357,ash,5)
      f.box(x+d*.719,4.974,.151,1.307,.111,.327,rock,2)
    }
  }
  // Project the window wall 35 cm above the lower ventilation lights.
  f.box(x,11.906,.166,4.587,10.7,.415,rock,2)
  for(let j=-1;j<=1;j++){
    const u=x+j*1.094
    light(b,f,u,8.59,.395,1.002,3.737,3,5,iron)
    light(b,f,u,13.742,.396,1.002,3.937,3,4,iron)
    f.box(u,11.087,.381,1.047,1.459,.206,ash,5)
    panel(f,u,11.113,.49,.818,.941,0xa4937e,5)
  }
  for(let d of [-1,1]){
    f.box(x+d*.547,11.213,.449,.132,9.174,.25,gold,5)
    f.box(x+d*1.656,11.213,.417,.138,9.223,.328,ash,5)
    f.box(x+d*.544,15.944,.464,.102,.867,.212,gold,5)
  }
  head(b,f,x,15.699,1.645,.667,.418,true)
  f.box(x,13.724,.464,3.33,.169,.274,ash,5)
  f.box(x,15.669,.437,3.339,.112,.278,ash,5)
  f.box(x,6.524,.235,4.581,.255,.635,ash,5)
  f.box(x,6.301,.173,4.565,.233,.428,shadow,2)
  lancets(b,f,x)
}

function doorway(b,labels){
  const s=mcmurrich,f=frame(b,s.x,s.z,s.a),h=s.h
  apron(f,0,s.length-.053,s.w,2.317)
  f.box(0,h+1.371,.097,2.464,2.798,.179,wood,10)
  for(const d of [-1,1]){
    const x=d*1.487
    f.box(x,h*.5+.152,.896,.347,h+.303,1.706,rock,2)
    f.box(x,h+.242,1.423,.471,.161,.495,ash,5)
    f.post(x,h+.295,1.423,.064,1.374,iron)
    f.post(x,h+1.599,1.423,.14,.144,iron,.215,8)
    f.post(x,h+1.716,1.423,.147,.098,0xfbe9c2,.237,8,6)
    f.post(x,h+1.813,1.423,.237,.216,0xfff3d4,.211,8,6)
    f.post(x,h+2.026,1.423,.212,.115,0xfff1cb,.057,8,6)
    for(let j=0;j<3;j++){
      f.box(d*(1.112+.118*j),h+1.433,.196+.072*j,.153,2.905,.252,j===0?gold:ash,5)
    }
    for(let j=0;j<2;j++){
      const y=h+.678+j*1.281,u=d*.503
      panel(f,u,y,.196,.878,1.153,0x704833,10)
      panel(f,u,y,.205,.799,1.069,wood,10)
      panel(f,u,y,.219,.715,.989,0x563121,10)
    }
    f.box(d*.125,h+1.291,.271,.053,.448,.076,brass)
  }
  head(b,f,0,h+2.741,1.047,.332,.173,true,0x39241c)
  f.box(0,h+2.734,.217,2.066,.105,.244,wood,10)
  f.box(0,h+3.937,.119,2.907,.996,.304,shadow,2)
  labels.add(f,0,h+3.889,.281,2.204,.481,'McMurrich')
}

function regular(b,f,n,levels) {
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*f.w/n
    for(let i=0;i<levels.length;i++){
      const [y,h,w=1.313]=levels[i]
      light(b,f,x,y,.121,w,h,2,3,iron)
      f.box(x,y-h*.5-.071,.094,w+.276,.129,.358,ash,5)
      panel(f,x,y+h*.5+.129,.084,w+.266,.181,rock,2)
    }
  }
}
const low=[[1.432,1.721,1.019],[6.231,3.48],[10.627,3.581]]
function roundEnd(b) {
  // The north lecture theatre is not square. The segment spacing is
  // taken from the curved section of the city mesh to avoid cut corners.
  const edge=[[165.95,75.75],[164.4,74.8],[163.25,74.25],[162.05,73.8],[160.85,73.45],[159.6,73.2],
    [158.3,73.05],[157.05,73],[155.75,73],[154.5,73.15],[153.25,73.4],[152,73.7],[150.8,74.15],[149.65,74.65],[148.5,75.25]]
  for(let k=1;k<edge.length;k++){
    const f=wall(b,...edge[k-1],...edge[k])
    f.box(0,14.872,.107,f.w+.063,.161,.35,ash,5)
    f.box(0,3.393,.058,f.w+.088,.173,.241,rock,2)
    if(k%2===0)regular(b,f,1,[[1.36,1.683,.698],[7.729,4.261,.867]])
  }
  for(const [x,z] of [edge[0],edge.at(-1)]){
    const f=frame(b,x,z)
    f.post(0,0,0,.463,15.108,rock,.461,6,2)
    f.post(0,15.058,0,.567,.591,copper,.079,6,8)
  }
  const east=wall(b,165.9,92.9,165.95,75.75)
  const west=wall(b,148.5,75.25,148.5,92.95)
  for(const f of [east,west]){
    for(const s of [-1,1]){
      const q=f.local(s*5.494,0,0)
      q.w=4.532
      regular(b,q,3,[[1.628,2.163,.857],[8.661,4.608,.989]])
    }
    f.box(0,3.383,.068,f.w+.115,.177,.269,rock,2)
    f.box(0,14.845,.078,f.w+.293,.205,.382,ash,5)
  }
}

function southTower(b){
  const f=wall(b,165.8,136.2,165.82,127.738)
  f.box(0,11.689,.164,7.349,23.689,.619,rock,2)
  f.tri([-3.691,23.482,.478],[3.691,23.482,.478],[0,25.277,.478],rock,2)
  f.tri([3.691,23.482,-4.11],[-3.691,23.482,-4.11],[0,25.277,-4.11],rock,2)
  for(const d of [-1,1]){
    const a=[0,25.291,.486],c=[d*3.762,23.47,.486]
    const q=[0,25.291,-4.11],p=[d*3.762,23.47,-4.11]
    if(d<0)f.quad(c,a,q,p,0x55545a,4)
    else f.quad(a,c,p,q,0x55545a,4)
    f.line([0,25.291,.455],[d*3.773,23.421,.455],.137,ash,.141,6,5)
    f.box(d*3.443,11.592,.474,.723,23.289,.303,rock,2)
  }
  for(let j=0;j<3;j++){
    const h=4.362+6.648*j
    light(b,f,0,h,.501,1.314,3.285,2,5,iron)
    head(b,f,0,h+1.645,.676,.702,.534)
    f.box(0,h-1.714,.551,1.678,.185,.522,ash,5)
  }
}

export function mcmurrichBuilding(b,labels){
  const f=wall(b,165.8,136.2,165.9,92.9)
  panel(f,0,11.72,.027,f.w,23.527,rock,2)
  // Split the low belt course at the gate. The upper ones run past it.
  f.box(-16.98,2.411,.134,9.53,.234,.281,ash,5)
  f.box(6.064,2.411,.134,31.356,.234,.281,ash,5)
  for(const [y,h,d] of [[18.945,.224,.471],[19.184,.151,.461],[22.393,.203,.427],[23.411,.258,.595]])
    f.box(0,y,.134,f.w+.214,h,d,ash,5)
  for(let i=0;i<6;i++)hall(b,f,-10.904+4.567*i,i===0)
  for(let i=0;i<=6;i++)pier(b,f,-13.1875+4.567*i)
  for(let i=0;i<48;i++)f.box(-12.911+i*.566,18.748,.173,.247,.321,.349,rock,2)
  const side=f.local(17.887,0,0)
  side.w=5.561
  regular(b,side,3,[[.722,1.104,.886],[5.916,3.05],[10.551,3.678],[16.84,3.911]])
  lancets(b,f,17.987)
  const west=wall(b,146.25,92.95,146.15,124.65)
  regular(b,west,10,[...low,[15.334,2.947],[20.889,2.439]])
  regular(b,wall(b,145.55,136.1,165.8,136.2),6,[[13.179,3.198],[17.746,3.049],[21.116,1.984]])
  regular(b,wall(b,159.1,88.65,151.45,88.8),3,[[18.067,2.879],[21.436,2.132]])
  roundEnd(b)
  southTower(b)
  doorway(b,labels)
}
