import * as T from 'three'
import { junctionAt } from './life/traffic.js'
import { Batch, frame, TAU } from './geometry.js'

const steel=0x777d79,iron=0x313b3a,black=0x1f2425,blue=0x17385c,bronze=0x524f44
const nickel=0xc4c4bc,ochre=0xe39e28,silver=0xa6a8a5,white=0xefeeda,oil=0x5e6162
const radians=Math.PI/180

function streetlamp(f,far) {
  f.post(0,0,0,.124,8.79,steel,.073,far?4:8)
  f.line([0,8.351,0],[0,8.961,1.876],.059,steel,.046,far?3:6)
  f.box(0,8.942,2,.419,.103,.812,silver)
  if(far)return
  f.post(0,0,0,.194,.479,oil,.175)
  f.post(0,.45,0,.163,.097,nickel)
  for(let h of [.21,1.652,7.3,8.279])f.post(0,h,0,.146,.051,bronze,.143)
  f.line([0,7.825,0],[0,8.908,1.69],.043,oil,.028,5)
  f.box(0,8.884,2.059,.332,.048,.571,white)
}
function lantern(f,far) {
  f.post(0,.012,0,.082,3.677,iron,.056,far?4:7)
  f.post(0,3.642,0,.148,.41,0xdcdaca,.237,far?4:6)
  f.post(0,4.049,0,.297,.191,iron,.051,far?4:6)
  if(far)return
  f.post(0,0,0,.152,.666,iron,.12)
  f.post(0,.66,0,.137,.094,bronze,.09)
  f.post(0,4.224,0,.048,.14,bronze,.006)
  f.post(0,3.498,0,.089,.157,iron,.196)
  for(let k=0;k<5;k++){
    const t=k*TAU/5
    f.line([.154*Math.cos(t),3.617,.154*Math.sin(t)],[.238*Math.cos(t),4.058,.238*Math.sin(t)],.015,iron,.021,4)
  }
}
function signals(f,far,controlled=false) {
  f.post(0,0,0,.122,5.87,steel,.092,far?4:7)
  f.line([0,5.771,0],[0,5.832,3.759],.076,steel,.055,far?3:6)
  f.box(0,3.32,1.138, .058,.446,2.158,blue)
  if(!far){
    f.post(0,0,0,.198,.417,oil,.164)
    f.line([0,5.067,0],[0,5.811,2.06],.034,steel,.039)
    f.box(0,1.066,.156,.156,.267,.144,ochre)
    f.box(.159,2.425,.121,.276,.394,.381,black)
    f.box(.295,2.441,.132,.022,.254,.238,0xe06038,6)
  }
  for(const s of [-1,1]){
    const head=f.local(0,0,s>0?3.378:.569,s*Math.PI*.5)
    head.box(0,5.08,0,.534,1.432,.151,ochre)
    if(far)continue
    head.box(0,5.067,.115,.409,1.269,.149,black)
    head.box(0,5.08,-.089,.371,1.274,.114,0x8d6928)
    for(let i=-1;i<=1;i++) {
      const y=5.067+.374*i
      head.box(0,y+.158,.314,.312,.055,.281,black)
      head.line([0,y,.139],[0,y,.223],.138,!controlled&&i===1?0xe4472b:0x26302d,.136,9,!controlled&&i===1?6:0)
    }
  }
}
export function bench(f) {
  for(let s of [-1,1]){
    const u=s*.682
    f.box(u,.217,0,.063,.429,.382,iron)
    f.box(u,.423,0,.083,.131,.506,iron)
    f.box(u,.654,-.185,.061,.486,.074,iron)
    f.box(u,.52,.135,.055,.246,.066,iron)
    f.box(u,.659,-.021,.065,.068,.369,iron)
  }
  for(let i=0;i<5;i++)f.box(0,.476,-.196+.094*i,1.674,.073,.079,0x866147,10)
  for(let i=0;i<3;i++)f.box(0,.601+i*.102,-.192-.012*i,1.674,.084,.068,0x7e6048,10)
}
function bin(f) {
  f.post(0,.027,0,.329,.822,0x454c44,.364,8)
  f.post(0,.804,0,.397,.083,black,.37,8)
  f.post(0,.889,0,.347,.216,0x4f5a57,.279,8)
  f.post(0,1.101,0,.276,.074,steel,.089,8)
  for(const s of [-1,1]){
    f.box(0,.923,.307*s,.34,.133,.024,black)
    f.box(0,.662,.356*s,.27,.111,.025,blue)
  }
}

function ring(f,x,y,z,r,t,col,n=13){
  const at=k=>[x+r*Math.sin(k*TAU/n),y+r*Math.cos(k*TAU/n),z]
  for(let k=0;k<n;k++)f.line(at(k),at(k+1),t,col,t,4)
}
export function rack(f) {
  f.post(0,.012,0,.038,1.021,steel,.04,6)
  f.post(0,.007,0,.088,.082,iron,.082,6)
  ring(f,0,.653,0,.286,.028,silver,11)
}
export function bicycle(f,colour){
  for(let s of [-1,1]){
    const u=s*.524
    ring(f,u,.367,.169,.331,.029,black)
    for(let j=0;j<4;j++){
      const p=[.311*Math.cos(j*TAU/8),.311*Math.sin(j*TAU/8)]
      f.line([u-p[0],.367-p[1],.169],[u+p[0],.367+p[1],.169],.007,steel,.007,3)
    }
  }
  const A=[-.526,.358,.174],B=[-.114,.817,.174],C=[.019,.343,.174],D=[.323,.806,.174]
  for(const [a,b] of [[A,B],[B,C],[A,C],[B,D],[C,D],[D,[.524,.37,.174]]])f.line(a,b,.023,colour,.022,4)
  f.line([-.17,.981,.177],B,.024,iron)
  f.box(-.194,.967,.177,.264,.052,.143,black)
  f.line(D,[.311,1.03,.174],.019,nickel)
  f.line([.308,1.021,-.088],[.308,1.021,.432],.018,black)
  f.line([.016,.34,.111],[.016,.34,.24],.081,iron,.079,8)
}
function transit(f) {
  f.post(0,0,0,.053,3.86,steel,.05,6)
  f.post(0,.691,0,.057,1.94,0xb73226,.057)
  f.box(0,3.241,0,.372,.957,.077,0xc43024)
  f.box(0,3.143,.009,.32,.432,.084,white)
  f.box(0,1.651,.068,.269,.471,.083,silver)
  f.box(0,1.681,.109,.221,.365,.016,white)
}
function shelter(f) {
  for(const s of [-1,1])for(const t of [-1,1])f.box(s*1.616,1.264,t*.608,.068,2.479,.078,steel)
  f.box(0,2.485,0,3.728,.158,1.751,steel)
  f.box(0,2.57,0,3.54,.06,1.65,0xa9b3b5)
  for(let h of [.149,2.289]){
    f.box(0,h,-.624,3.184,.075,.068,oil)
    for(let s of [-1,1])f.box(s*1.62,h,0,.067,.072,1.179,oil)
  }
  f.box(1.627,1.238,0,.067,2.085,1.215,0x314859)
  for(let side of [-1,1]){
    const s=f.local(1.632*side,0,0,Math.PI/2)
    if(side===1){
      s.box(0,1.244,.046,1.102,1.88,.032,blue)
      for(let j=0;j<3;j++)s.box(.071*j-.183,.762+j*.295,.065,.674,.221,.016,0xacf443)
    }
    s.box(0,1.919,0,1.224,.072,.052,silver)
  }
  for(let s of [-1,1])f.box(s*.82,.223,-.342,.069,.483,.351,oil)
  f.box(0,.471,-.347,2.03,.069,.372,steel)
  f.box(0,1.314,-.625,3.24,.053,.062,nickel)
}
function guide(f){
  f.box(0,1.087,0,.786,2.174,.121,iron)
  for(let s of [-1,1]){
    const q=f.local(0,0,0,s>0?0:Math.PI)
    q.box(0,1.179,.066,.712,1.879,.027,0x233e52)
    q.box(0,1.404,.082,.612,1.017,.025,0xb9bdad)
    for(let j=-2;j<=2;j++){
      q.box(j*.105,1.408,.098,.028,.979,.009,0xe6ddc9)
      q.box(0,1.409+j*.181,.097,.618,.019,.009,0xe6ddc9)
    }
    q.box(0,.758,.079,.591,.064,.038,0x67adce)
  }
}

// One geometry per repeated shape, one matrix per nearby item. All of the
// positions come from the same filtered arrays used to build collision.
import { addEntries } from './entries.js'
export function streetLife(data,parent,mats,signs,mobile,entries) {
  const groups=[]
  function place(points,build,reach,cut=0){
    if(!points.length)return
    const transforms=points.map(([x,z,a])=>{
      const matrix=new T.Matrix4().makeRotationY(a*radians).setPosition(.1*x,.034,.1*z)
      return {x:.1*x,z:.1*z,matrix}
    })
    function assemble(far){
      const b=new Batch()
      build(frame(b,0,0),far)
      const item=b.finish(mats.trim,new T.Group(),'streetlife')
      const mesh=new T.InstancedMesh(item.geometry,item.material,points.length)
      mesh.name='streetlife'
      mesh.castShadow=!far
      mesh.receiveShadow=true
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parent.add(mesh)
      mesh.count=0
      return mesh
    }
    const near=assemble(false),far=cut?assemble(true):null
    groups.push({transforms,near,far,cut,reach:reach*(mobile?.8:1)})
  }
  addEntries(place,entries,signs)
  for(const tall of [1,0])
    place(data.lamps.filter(p=>p[2]===tall).map(([x,z,,a])=>[x,z,a]),tall?streetlamp:lantern,tall?165:139,tall?55:51)
  place(data.signals.filter(p=>!junctionAt(p)),signals,181,78)
  place(data.signals.filter(p=>junctionAt(p)),(f,far)=>signals(f,far,true),181,78)
  place(data.benches,bench,82)
  place(data.bins,bin,71)
  place(data.racks,rack,63)
  // Rideable bicycles are placed and removed by the street mobility controller.
  place(data.transit,transit,126)
  place(data.shelters,shelter,151)
  place(data.guides,guide,97)
  for(const [x,z,a,name] of data.signals){
    const f=frame(null,x*.1,z*.1,a*radians,.034)
    signs.add(f.local(0,0,1.138,Math.PI/2),0,3.32,0,2.158,.446,name,'street',true)
  }
  for(const [x,z,a] of data.guides){
    const f=frame(null,x*.1,z*.1,a*radians,.034)
    signs.add(f,0,2.005,.085,.662,.16,'St. George','campus')
  }
  let px=Infinity,pz=Infinity,pa=Infinity
  return (x,z,yaw,aspect,pitch)=>{
    if((x-px)**2+(z-pz)**2<29&&Math.abs(yaw-pa)<.177)return
    px=x;pz=z;pa=yaw
    const sx=Math.sin(yaw),sz=-Math.cos(yaw)
    const side=Math.min(.52,Math.max(.11,aspect*.274-.27)+Math.abs(pitch)*.33)
    for(const {transforms,near,far,reach,cut} of groups){
      near.count=0
      if(far)far.count=0
      for(const p of transforms){
        const X=p.x-x,Z=p.z-z,d=X*X+Z*Z
        if(d>reach*reach)continue
        if(d>196 && X*sx+Z*sz<-(9+side*Math.sqrt(d)))continue
        const m=far&&d>cut*cut?far:near
        m.setMatrixAt(m.count++,p.matrix)
      }
      for (const mesh of far?[near,far]:[near]){
        mesh.visible=mesh.count>0
        if(mesh.count){
          mesh.instanceMatrix.clearUpdateRanges()
          mesh.instanceMatrix.addUpdateRange(0,16*mesh.count)
          mesh.instanceMatrix.needsUpdate=true
        }
      }
    }
  }
}
