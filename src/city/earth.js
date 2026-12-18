import {frame,TAU} from './geometry.js'
import {panel,glassEntry,curtain,canopy,parapet} from './curtain.js'
import {arcAngles,arcStart,arcEnd,arcEdge,arcRise,arcXY} from './bancroft.js'

const metal=0xb5b6af,steel=0x677277,flashing=0x8b9090
const rail=0x4b5257,rose=0xab7767,lead=0x354145,tea=0x49797c
const brick=0xbb7153,glass=0x38525e
const half=Math.PI*.5,pi=Math.PI

// Earth Sciences lab lights. Mullions in brushed aluminium stand proud
// of blue-green spandrels and a projecting folded sill.
function light(f,x,y,z,w,h,n,deep=false){
 panel(f,x,y+h*.5,z+.019,w+.094,h+.049,0x303a3e)
 panel(f,x,y+h*.5,z+.047,w,h,glass,14)
 panel(f,x,y+.276,z+.058,w,.532,tea,1)
 f.box(x,y-.069,z+.066,w+.232,.111,.252,flashing)
 f.box(x,y+h+.045,z+.046,w+.125,.072,.193,metal)
 for(const v of [.543,h-.598])f.box(x,y+v,z+.115,w+.056,.044,.09,metal)
 for(let j=0;j<=n;j++){
  const a=x+w*(j/n-.5)
  if(deep||!j||j===n)f.box(a,y+.5*h,z+.104,.062,h,.138,metal)
  else panel(f,a,y+.5*h,z+.119,.055,h,metal)
 }
}
function entrance(f,x,z,w){
 curtain(f,x,4.228,z,w,8.325,3,2,{glass:0x355356,frame:metal,bar:.063,slab:.39})
 glassEntry(f,x,.06,z+.139,w*.682,2,{frame:flashing,glass:0x253038,h:2.282})
 f.box(x,4.33,z+.16,w+.189,.292,.328,metal)
}

// Huron Street is propped up over Bancroft. The surveyed columns and
// soffit are intact and also define the street's collision envelope.
export function bancroft(b,labels){
 const east=frame(b,-332.799,4.798,half-.004)
 const west=frame(b,-350.428,5.325,-half-.006)
 east.box(0,5.016,.014,11.779,.27,.293,metal)
 for(const s of [-1,1]){
  const f=s>0?east:west
  const n=s>0?2:3
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*5.03
    for(let k=0;k<3;k++)light(f,x,5.728+k*4.01,.098,4.416,2.861,4,true)
  }
  f.box(0,17.455,.056,s>0?11.81:17.16,.237,.294,flashing)
 }
 // South stair glazing and the next lab bays flank the eastern portal.
 const bay=frame(b,-334.49,12.632,half+.17)
 entrance(bay,0,.014,3.184)
 for(let i=0;i<2;i++)light(bay,0,9.252+4.073*i,0,2.825,3.074,2)
 const body=frame(b,-341.606,4.73,-.006)
 for(const [u,w] of [[-4.607,4.797],[.085,4.051],[4.635,4.419]]){
   body.box(u,4.974,.05,w,.063,11.644,0xa59f93,5)
   for(const v of [-4.31,.31,4.272]){
     body.box(u,4.896,v,1.359,.099,.485,steel)
     body.box(u,4.833,v,1.216,.063,.379,0xf6deb0,6)
   }
 }
 // Concrete splash guards, pier shoes, road-facing bollards and
 // recessed wall lights bring the arcade down to walking scale.
 for(const [x,z] of [[-334.9,3.075],[-343.55,3.031],[-349.75,2.95],[-334.95,8.01],[-343.6,7.925],[-349.8,7.852]]){
    b.box(x,.47,z,1.238,.932,1.049,0xb9b3a8,-.007,15)
    b.box(x,4.816,z,1.302,.348,1.157,0xd5cebd,-.007,5)
    b.box(x,.913,z,1.263,.051,1.094,flashing,-.007)
 }
 for(const z of [3.41,7.62]){
   b.pillar(-333.555,z,.034,.968,.091,0xeeb221,.091,10)
   b.pillar(-333.555,z,1.002,.064,.09,0xf5c557,.058,10)
   b.pillar(-333.555,z,.788,.092,.092,0xd5d2bc,.092,10)
 }
 const sign=frame(b,-334.315,3.079,half)
 labels.add(sign,0,2.161,.038,.614,.502,'Bancroft Ave','street')
 const guide=frame(b,-352.429,10.615,pi)
 for(const s of [-1,1])guide.post(s*.61,3.349,0,.023,1.752,rail,.022,5)
 guide.box(0,3.474,0,1.973,.463,.093,lead)
 labels.add(guide,0,3.474,.052,1.965,.457,'ES 1050   →','street',true)
 const south=frame(b,-350.516,33.6,-half-.006)
 for(let j=0;j<10;j++){
   const x=-16.423+j*5.48
   curtain(south,x,2.488,.116,3.708,3.876,3,1,{frame:metal,bar:.057,slab:.464,low:true})
   if(j%3===1)glassEntry(south,x,.058,.277,2.27,2,{frame:flashing,h:2.268})
   south.box(x,4.903,1.722,.372,.164,3.4,rose,18)
   south.box(x,4.805,1.72,.219,.055,.78,0xffe6b5,6)
 }
 // The short gallery on the north side runs out to Willcocks.
 const north=frame(b,-350.185,-26.825,-half-.0066)
 for(let i=0;i<8;i++){
   const x=-21.65+i*5.936
   curtain(north,x,2.54,.035,4.259,3.597,4,1,{frame:metal,bar:.074,low:true,slab:.593})
   north.box(x,4.93,1.879,.271,.169,3.81,metal)
   if(i===2||i===7)glassEntry(north,x,.051,.181,2.2,2,{frame:flashing})
 }
}

export function earthLabs(b,labels){
 // Both long wings are skewed very slightly to Huron Street. The joint
 // between them is the cut through to the Bancroft pedestrian arcade.
 for(const [x,z,w,n] of [[-334.046,-32.401,62.69,19],[-334.593,48.325,64.609,20]]){
   const f=frame(b,x,z,half-.007)
   for(let i=0;i<n;i++){
     const u=w*((i+.5)/n-.5)
     for(let j=0;j<4;j++){
       const h=j===0?3.104:2.844
       const start=j===0?.985:5.764+(j-1)*4.031
       light(f,u,start,.062,i%6===0?1.497:2.443,h,2)
     }
   }
   for(const y of [.406,4.742,8.984,13.036,17.466]){
      f.box(0,y,.033,w+.12,y<1?.745:.148,y<1?.22:.162,y<1?0xb2ada4:0xd1c3a9,5)
   }
   f.box(0,17.478,.039,w+.296,.164,.428,metal)
 }
 // Long conservatories along the two roof ridges. The small vertical
 // bars are strips on shared glass planes, not individual glass cubes.
 for(const [x,z,L] of [[-343.407,-25.372,76.917],[-343.869,48.294,64.54]]){
   const f=frame(b,x,z,half-.0081)
   for(const s of [-1,1]){
     const d=s*2.809
     const side=f.local(0,0,d,s<0?pi:0)
     curtain(side,0,18.382,0,L,1.749,Math.ceil(L/1.063),1,{frame:metal,low:true})
     const ridge=[0,20.868,.02]
     const pts=[[-L/2,19.239,d],[L/2,19.239,d],[L/2,ridge[1],0],[-L/2,ridge[1],0]]
     if(s<0)pts.reverse()
     f.quad(...pts,0x6d8f98,1)
     const count=Math.ceil(L/1.072)
     for(let j=0;j<=count;j++){
       const u=L*(j/count-.5)
       f.quad([u-.033,19.269,d],[u+.033,19.269,d],[u+.033,20.914,0],[u-.033,20.914,0],metal)
     }
     f.box(0,19.229,d,L+.087,.134,.153,metal)
   }
   f.box(0,20.936,0,L+.034,.132,.157,metal)
 }
 const copper=frame(b,-371.13,-77.662,pi-.00827)
 // Willcocks approach at the north collection houses.
 for(let j=0;j<4;j++)for(let k=-5;k<=5;k++){
    const x=k*3.125
    if(Math.abs(k)<2&&j<2)continue
    light(copper,x,j*4.24+.889,.042,2.007,2.9,2)
 }
 curtain(copper,0,4.351,.063,8.935,8.41,6,2,{frame:flashing,slab:.669})
 canopy(copper,0,3.175,.237,8.717,1.501,metal)
 glassEntry(copper,0,.062,.257,4.247,4,{frame:metal})
 copper.box(0,2.712,.345,4.636,.492,.108,lead)
 labels.add(copper,0,2.712,.409,4.592,.467,'Earth Sciences Centre')
 for(const side of [-1,1]){
   for(let j=0;j<6;j++)copper.box(side*(4.297+j*.098),4.334,.171,.056,8.722,.384,0xbcae92,5)
 }
 for(let s of [-1,1])copper.box(s*11.491,.232,.071,13.2,.476,.167,0xafa9a1,5)
 copper.box(0,17.438,.048,36.414,.133,.228,flashing)
}

// 5 Bancroft. Follow the auditorium all the way round to the west
// lobby. Each panel of paving and its rail use the collision profile.
export function earthRamp(b,labels){
 const point=(t,r,h=0)=>{
   const [x,z]=arcXY(t,r)
   return [x,arcRise(t)+h,z]
 }
 const at=(x,z,h)=>[x,h,z]
 const inner=.987,outer=arcEdge+.004
 for(let k=1;k<arcAngles.length;k++){
   const a=arcAngles[k-1],t=arcAngles[k]
   b.quad(point(a,inner),point(a,outer),point(t,outer),point(t,inner),0x98786b,11)
   const [x,z]=arcXY(t,outer)
   const [u,v]=arcXY(a,outer)
   b.quad(at(x,z,-.01),at(u,v,-.01),point(a,outer,.263),point(t,outer,.263),rose,18)
   const r=arcEdge-.012
   b.quad(point(a,r),point(t,r),point(t,r,.262),point(a,r,.262),rose,18)
   b.quad(point(a,r,.265),point(a,outer,.265),point(t,outer,.265),point(t,r,.265),0xbda59b,5)
   for(const y of [.438,.672,.916,1.156]){
      const R=y===.916?.031:.02
      b.rod(point(a,arcEdge-.007,y),point(t,arcEdge-.007,y),R,rail,R,6)
   }
   b.rod(point(a,1.012,.904),point(t,1.012,.904),.034,rail,.034,7)
 }
 for(let k=0;k<arcAngles.length;k+=2){
   const t=arcAngles[k]
   b.rod(point(t,.994,.876),point(t,1.012,.899),.018,steel,.018,5)
   b.rod(point(t,arcEdge-.007,.244),point(t,arcEdge-.007,1.171),.027,rail,.027,6)
 }
 const p=arcXY(arcEnd),q=arcXY(arcEnd,arcEdge)
 const f=frame(b,(p[0]+q[0])*.5-.029,(p[1]+q[1])*.5+.03,2.333)
 const h=arcRise(arcEnd)
 f.box(0,2.864,-.143,2.926,5.722,.264,0x473836)
 curtain(f,0,h+2.56,.005,2.65,5.12,3,2,{glass:tea,frame:metal,bar:.055,slab:.74})
 glassEntry(f,0,h,.113,1.831,2,{frame:flashing,h:2.127,glass:0x344d54})
 f.box(1.451,3.174,-.164,.422,6.59,.69,brick,3)
 f.box(-1.324,3.169,-.063,.235,6.47,.462,rose,18)
 f.box(0,3.726,.175,2.742,.101,.349,metal)
 labels.add(f,0,3.452,.194,1.554,.349,'ES 1050','street')
 // The grade-level gallery and the connector to the lab block.
 const cover=frame(b,-355.08,14.614,pi-.18)
 cover.box(0,4.831,.024,6.682,.385,.271,rose,18)
 const pier=frame(b,-354.45,14.622,pi)
 labels.add(pier,0,1.657,.021,.697,.433,'ES 1050 →','street')
 const frameAt=(a,h=0,r=1.004)=>{
   const [x,z]=arcXY(a,r)
   return [x,h,z]
 }
 for(const y of [.318,5.019,9.729,13.436,21.1]){
   for(let i=0;i<56;i++){
     const a=i*TAU/56,t=a+TAU/56
     const r=y===21.1?.115:.045
     b.rod(frameAt(a,y),frameAt(t,y),r,y>20?flashing:0xaa6f5c,r,5)
   }
 }
 // Rooftop services and the two small glazed skylights on the drum.
 const top=frame(b,-365.09,30.892)
 for(const u of [-1.469,1.469]){
   top.box(u,21.473,0,2.733,.817,6.832,0x6b767c,5)
   top.box(u,21.897,0,2.589,.071,6.635,glass,1)
   for(let j=-3;j<=3;j++)top.box(u,21.971,j*.872,2.734,.069,.067,metal)
 }
}

