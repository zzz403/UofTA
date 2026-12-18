import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { lip, paving, wall, sides, light } from './west-common.js'
import { casement, stairRails } from './west-forms.js'
import { sussexCourtStep } from './west-north-access.js'

const grey=0x9e9d88, metal=0x6e766d, mint=0xb1bead, green=0x94ab97
const iron=0x383536, brick=0x995344, red=0xa75643, base=0x724037
const sand=0xb7aa93, ash=0xddd1b8, ivory=0xd4cfc3, dark=0x394247
const floors=[6.83,10.183,13.55,16.903]

function windows(b,f,u,y,v,w,n=1,sill=true){
  panel(f,u,y,v,w+.136,2.261,ivory,5)
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5)
    panel(f,x,y,v+.023,w/n-.116,2.079,(j+Math.round(y))%3?dark:0x465353,1)
  }
  b.level=1
  panel(f,u,y+.249,v+.052,w,.078,ivory)
  b.level=0
  if(sill)lip(f,u,y-1.196,v-.096,w+.281,.139,.245,sand)
}

function doorway(b,f,labels){
  const {h,n,pad,w,d}=sussexCourtStep
  stairRails(f,h,n,pad,d,w,iron)
  f.box(0,2.127,.074,2.688,4.315,.226,0x372c27)
  glassEntry(f,0,h,.226,1.918,2,{frame:iron,h:2.669})
  for(const s of sides){
    f.box(s*1.579,2.039,.406,.531,4.097,.877,sand,2)
    for(const Y of [.691,1.482,2.169,2.821,3.467])lip(f,s*1.566,Y,.126,.648,.059,.762,ash)
  }
  const x=-3.038
  f.box(x,2.081,.379,2.689,4.196,.851,sand,2)
  glassEntry(f,x,.063,.861,1.467,1,{frame:iron,h:2.408})
  f.box(x,2.813,.882,1.826,.529,.151,grey,5)
  labels.add(f,x,2.808,.979,1.764,.411,'Sussex Court')
  f.box(2.771,2.134,.396,2.225,4.321,.804,sand,2)
  f.box(2.62,2.598,.822,1.356,1.781,.106,iron)
  labels.add(f,2.616,2.929,.894,1.317,.463,'21 Sussex')
  for(const y of [4.028,4.369,4.677]){
    const w=9.048-(y-4.069)*1.32
    f.box(0,y,.427,w,.372,1.334,y>4.3?ash:sand,5)
  }
  light(f,0,3.79,.729,.377)
  f.tri([-3.033,4.85,1.096],[3.033,4.85,1.096],[0,5.51,1.096],ash,5)
  for(const s of sides)f.line([s*3.061,4.849,1.114],[0,5.508,1.114],.091,sand,.091,4,5)
  paving(f,-2.937,1.741,2.296,2.603)
  paving(f,0,2.855,2.554,1.271)
}

function balcony(b,f,u,y){
  // The survey has a one metre recess. Seat the door in that opening
  // and extend both joists into the wall behind the ledge.
  const W=4.218,T=y-1.539
  panel(f,u,y,-.761,2.136,2.901,base,10)
  windows(b,f,u,y,-.724,1.887,2,false)
  f.box(u,T,.114,W,.196,2.547,ash,5)
  f.box(u,T+.084,1.377,W+.132,.147,.126,green)
  const rail=(g,w)=>{
    g.box(0,T+1.117,.007,w+.074,.072,.072,iron)
    g.box(0,T+.226,.019,w,.052,.055,iron)
    b.level=1
    const n=Math.round(w/.19)
    for(let j=0;j<=n;j++)panel(g,(j/n-.5)*w,T+.663,.035,j%6?.027:.061,.934,iron)
    b.level=0
  }
  rail(f.local(u,0,1.325),W)
  for(const s of sides){
    rail(f.local(u+s*W*.5,0,.652,s*Math.PI*.5),1.383)
    f.tri([u+s*1.059,T-.064,1.125],[u+s*1.059,T-.631,-.132],[u+s*1.059,T-.062,-.132],metal)
    f.box(u+s*1.058,T-.161,.59,.127,.151,1.513,grey)
  }
}

function bay(b,f,u){
  const outer=f.local(u,0,0)
  const faces=[[0,1.411,0,1.799]]
  for(const s of sides)faces.push([1.362*s,.754,.982*s,1.617])
  for(const [X,Z,A,W] of faces){
    const g=outer.local(X,0,Z,A)
    g.box(0,10.243,-.122,W+.041,10.271,.362,green,8)
    for(let i=0;i<3;i++){
      const y=floors[i]
      const w=W-.427
      windows(b,g,0,y,.083,w,1,false)
      for(const Y of [y-1.416,y+1.438])lip(g,0,Y,-.074,W+.094,.133,.287,mint,8)
      panel(g,0,y+1.227,.112,w+.058,.102,grey)
    }
    for(const s of sides)g.box(s*(W*.5-.092),10.173,.123,.125,10.113,.194,mint,8)
    lip(g,0,15.312,-.166,W+.221,.227,.472,metal,8)
    lip(g,0,5.133,-.164,W+.143,.218,.38,metal,8)
  }
  outer.box(0,15.319,.653,2.353,.135,1.591,grey,5)
  outer.box(0,5.11,.596,2.604,.131,1.306,green,8)
  windows(b,outer,0,floors[3],.154,2.377,2)
  for(const s of sides)outer.tri([s*.968,5.164,1.419],[s*1.716,5.121,.009],[s*.942,4.691,.006],metal,8)
}

// Five upper rhythms across the Sussex elevation. The central vestibule
// has both an elevated doorway and the mapped level entrance to its east.
export function sussexCourt(b,labels){
  const {x,z,a}=sussexCourtStep,f=frame(b,x,z,a)
  doorway(b,f,labels)
  for(const s of sides){
    const U=s<0?6.881:5.943
    for(const y of floors){
      balcony(b,f,s*U,y)
      windows(b,f,11.203*s,y,.087,2.606,2)
      windows(b,f,s*3.056,y,.11,.53,1,false)
    }
    const u=s*11.767
    f.box(u,2.374,.037,13.517,4.744,.118,red,3)
    for(const x of [5.821,8.114,10.953,14.383,16.748]){
      windows(b,f,s*x,3.238,.176,1.332,2,false)
      casement(b,f,s*x,.921,.147,1.319,1.102,2,metal,sand)
    }
    lip(f,u,1.821,.046,13.792,.126,.225,ash)
    lip(f,s*13.678,4.732,.041,10.015,.296,.467,ash)
    lip(f,s*13.678,4.933,.046,10.111,.104,.58,sand)
    f.box(s*13.677,19.654,.107,10.173,1.736,.536,0x544f4e,16)
    lip(f,s*13.677,20.591,.129,10.247,.131,.339,metal)
    f.box(s*6.769,19.237,.032,3.685,.482,.372,iron,16)
  }
  for(const u of [-15.838,0,15.864])bay(b,f,u)
  f.box(-.027,19.751,.119,8.377,1.782,.514,0x544f4e,16)
  lip(f,0,20.644,.122,8.566,.152,.381,metal)
  f.box(0,21.862,-1.071,3.854,3.783,1.819,brick,3)
  f.box(0,23.784,-1.057,4.09,.211,1.998,ash,5)
  panel(f,0,22.101,-.127,1.026,.813,iron,16)
  for(const [a,c,d,e,n] of [[-329.7,-456.25,-329.85,-470.1,4],[-367.55,-470.3,-367.7,-454.95,4],[-364.3,-456.15,-329.7,-456.25,10]]){
    const g=wall(b,a,c,d,e),w=g.w
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n
      for(const y of [3.184,...floors])windows(b,g.f,u,y,.137,j%3?1.427:1.923,j%3?1:2)
      panel(g.f,u,.888,.211,1.457,.802,iron,16)
    }
    lip(g.f,w*.5,4.735,.031,w,.163,.283,sand)
    g.f.box(w*.5,19.644,.047,w,1.698,.214,0x545352,16)
    lip(g.f,w*.5,20.592,.061,w,.221,.381,metal)
  }
}
