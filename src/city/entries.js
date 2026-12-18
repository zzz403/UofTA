import { overhead } from './central-access.js'
import { frame } from './geometry.js'
import { panel,glassEntry,canopy,alloy,dark } from './curtain.js'
import { arch } from './masonry.js'
import { inGate } from './gates.js'

const radius=Math.PI/180
const limestone=0xcdc1a9, granite=0xb9ada0, bronze=0x372d25,leaf=0x604230

// Mapped points can fall on an old footprint, a canopy or a flight of
// steps. Only put a door where a flat, continuous wall backs both jambs.
function ordinary(id,x,z){
  if(!id||overhead(id)||[652,674,751,279,763,1726,37065,758,3862,696,738,34714,642,759,698].includes(id))return false
  if(id===2433||id===37051||id===730&&x< -330&&z>199&&z<210)return false
  if([722,23436808,265,3656,3996,23433986,37058,23435826,3950,4039,110121058,61759776,61760382,2473,232841977,-13233060,2905,4174,37057,739,760,20251671,750,3962512,705,707,719,1678,37767,37068,3884,37054,1545519650,717,3874,718,1722,3963,3965,716].includes(id))return false
  if(id===645&&x>-231.6||[701,1383202633,732,678,37105,37108,725,204343133,753,729,20319809,4105,1383202632,736,735,58741954,271,3863,734,3901,37067,721,269,731,266,36975,2482,4230143].includes(id)||id===672&&z>240&&x>99)return false
  if([37064,3962698,3962744,4229912,761,278,32022573,317741773,3962593].includes(id))return false
  if([37049,37060,37050,37742,37062,3898,3903,37061].includes(id))return false
  if(id===37053&&Math.hypot(x-66.2,z-246.5)<4||id===672&&Math.hypot(x-94.8,z-191)<4)return false
  if(id===723&&Math.abs(x+21.1)<3&&z>224&&z<253)return false
  if(id===651||id===37055||id===22372217||id===37053&&x<22&&z>195||id===723&&z>284||id===699&&z>199&&x> -202)return false
  if(id===756&&z<-17)return false
  if(id===756&&Math.abs(x+450)<4&&Math.abs(z-5)<4)return false
  if(id===1704&&(x>477.15||Math.abs(z+126.8)<5.1))return false
  if(id===699&&x> -210&&z<195)return false
  if(id===697&&x> -231&&z< -111&&z> -192)return false
  if(id===675&&z< -91)return false
  if(id===720&&z> -191)return false
  if(id===724&&z> -370&&Math.abs(x-77)<7)return false
  if(id===1725&&z> -465&&Math.abs(x-413)<8)return false
  if(id===1697&&z< -457)return false
  if(id===2486&&Math.abs(x-296)<9)return false
  if(id===673&&z< -661)return false
  if(id===723&&x> -34&&z>130&&z<212)return false
  if(id===723&&x< -146&&Math.abs(z-173)<6)return false
  if(id===679)return false
  if(id===4017&&z< -320)return false
  if(id===1677&&(z> -358||z< -376&&x<533))return false
  if(id===754)return false
  return !inGate(x,z,4.4)
}
export function fitEntries(data,nav){
  const result=[]
  for(const [X,Z,primary,heading,name,address] of data.doors.slice().sort((a,b)=>b[2]-a[2])){
    const guess=heading*radius,x0=X*.1,z0=Z*.1
    if(!Number.isFinite(guess))continue
    const hit=nav.nearest(x0,z0,primary?5.75:3.85)
    if(!hit)continue
    const {x,z,seg}=hit
    const {dx,dz,d2,wallID:id,style}=seg
    if(!ordinary(id,x,z)||d2<.0002||result.some(p=>(x-p.x)**2+(z-p.z)**2<7.898))continue
    let a=Math.atan2(-dz,dx)
    if(Math.cos(a-guess)<0)a+=Math.PI
    if(Math.cos(a-guess)<.677)continue
    const c=Math.cos(a),s=Math.sin(a)
    const wall=(u,v=0)=>[x+c*u+s*v,z-s*u+c*v]
    if(!nav.clear(...wall(0,.423),...wall(0,1.249)))continue
    const sits=u=>{
      const q=nav.nearest(...wall(u),.186)
      return !!q&&q.seg.wallID===id&&Math.abs(q.seg.dx*s+q.seg.dz*c)<.119*Math.sqrt(q.seg.d2)
    }
    const wide=sits(-1.437)&&sits(1.437)
    if(!wide&&!(sits(-.713)&&sits(.713)))continue
    const old=[0,1,2,7,9].includes(style)||id===756&&x> -468
    const type=!wide?0:old?style===1||style===9?1:2:3
    const label=name?.replace(/\s*\(.*?\)/g,'').trim()
    result.push({x,z,a,type,id,primary,label,address})
  }
  return result
}

function oak(f,u,w,high,far){
  f.box(u,high*.5,.102,w,high,.183,leaf,10)
  panel(f,u,high*.78,.199,w-.203,.639,0x303739,12)
  if(far)return
  for(const s of [-1,1]){
    f.box(u+s*(w*.5-.064),high*.5,.213,.106,high,.101,0x563727,10)
    for(const y of [.437,1.023]){
      f.box(u+s*w*.215,y,.201,w*.358,.489,.085,0x785439,10)
      panel(f,u+s*w*.215,y,.247,w*.271,.384,0x493222,10)
    }
  }
  for(const y of [1.312,high-.084])f.box(u,y,.209,w,.157,.085,0x6f4e3b,10)
  const x=u+Math.sign(-u)*(w*.5-.104)
  f.box(x,.981,.245,.118,.304,.056,bronze)
  f.post(x,.912,.298,.035,.171,0xb19a6e)
}
function doorway(f,far,type){
  const narrow=type===0, modern=type===3
  const w=narrow?1.668:3.288
  const material=type===1?limestone:granite
  f.box(0,1.632,-.016,w,3.27,.184,modern?dark:material,modern?0:5)
  f.box(0,.043,.136,w+.113,.084,.346,granite,5)
  if(modern||narrow){
    const W=narrow?1.27:2.722
    if(!far)glassEntry(f,0,.062,.086,W,narrow?1:2,{h:2.313,frame:dark})
    else panel(f,0,1.231,.113,W,2.31,0x24323c,14)
    panel(f,0,2.56,.12,W,.324,0x293844,14)
    if(!narrow)canopy(f,0,3.304,.038,3.693,1.483,alloy)
    else f.box(0,3.264,.144,w+.108,.146,.447,alloy)
  }else{
    f.box(0,1.397,.084,2.327,2.811,.101,0x282821)
    for(const s of [-1,1]){
      oak(f,s*.523,1.033,2.229,far)
      f.box(s*1.343,1.45,.101,.388,2.9,.293,material,5)
      if(!far)for(let j=0;j<7;j++)f.box(s*1.342,.211+j*.42,.178,.416,.403,.197,material,2)
      f.box(s*1.353,.29,.179,.5,.571,.283,material,5)
    }
    panel(f,0,2.457,.164,2.107,.384,0x2f322e,12)
    f.box(0,2.229,.193,2.239,.124,.204,bronze)
    f.box(0,3.301,.157,3.572,.274,.513,limestone,5)
    if(type===1)arch(f,0,3.166,.197,1.602,.657,.244,.27,limestone,14)
    else f.box(0,3.514,.194,3.726,.177,.822,0xb0a492,5)
  }
  f.box(0,2.986,.137,narrow?1.434:2.687,.473,.123,modern?dark:0x423d35)
}
const academic=/(University|College|Laborator|Library|School of|Faculty|Hall\b|Sciences?|Centre|Building|Centre for|House\b|Student|Pavilion|Residence|Institute|Campus|Theatre|Department|Stadium|Rotman|Dentistry|Engineering|Archives)/i
export function addEntries(place,entries,signs){
  for(let type=0;type<=3;type++)place(
    entries.filter(e=>e.type===type).map(e=>[e.x*10,e.z*10,e.a/radius]),
    (f,far)=>doorway(f,far,type),109,41)
  for(const {x,z,a,type,label,address} of entries){
    const academicName=label&&academic.test(label)&&type!==0
    const text=academicName?label:address||''
    if(!text)continue
    const f=frame(null,x,z,a,.034)
    signs.add(f,0,2.986,.208,academicName?2.606:.687,.414,text,academicName?'street':'stone')
  }
}
