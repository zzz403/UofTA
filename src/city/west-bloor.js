import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { wall, lip, light, paving } from './west-common.js'

const alloy=0x8b9598, joint=0x39444a, concrete=0xd2c9b8
const shadow=0x242b2c
const glass=[0x45545e,0x46525e,0x697278,0x39454f,0x4e5e66]
const frit=[0xa2b1b8,0xaaaaaa,0x858e92,0xa6afb2,0xb9bdb9]

// Mapped limits of the reveals at 4.40 m and 12.15 m in the city file.
// Listed as pairs of northings along St George or westings along Bloor.
const west=[
  701.3,698.15,696.5,696.05,695,694.1,692.9,691.55,690.75,690.3,
  689.5,688.6,687.7,687.25,686.65,685.75,684.85,683.5,681.55,680.2,
  679.15,678.25,677.5,677.05,676.15,673.65,672.95,672.45,671.75,670.85,669.85,668.05
]
const north=[
  154.4,153.05,151.55,150.65,149.9,149.45,148.55,147.2,146,145.1,144.35,143.9,
  143.15,142.25,141.65,141.2,140.3,137.15,135.95,135.5,134.75,133.85,132.5,131.15,129.95,
  128.6,127.7,125.9,124.55,123.65,122.9,122.45,121.85,121.4,120.65,119.75,118.85,117.95,
  117.2,116.75,115.7,114.35,113.15,112.25,111.5,111.05,110.15,108.35,107.75,107.3,106.25,105.35
]

export function bloorStyle(x,y,z){
  if(y<12.737){
    if(x> -104.912 || x> -120.012&&z> -655.84)return 5
    if(x< -155.82||z< -701.377||x< -144.23&&z> -657.37||x> -145&&x< -119&&z> -687.5)return 21
    return 5
  }
  if(y>12.845&&z< -675.61&&x< -133.935)return 14
  return 6
}

function slot(b,f,u,w,v=.041) {
  // The lower lecture rooms span three levels between two deep reveals.
  const y=8.275,h=7.747
  panel(f,u,y,v,w,h,joint)
  const n=w>2.25?3:w>1.125?2:1
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5)
    for(let k=0;k<3;k++){
      const t=y+2.592*(k-1)
      panel(f,x,t,v+.014,w/n-.083,2.393,glass[(j+3*k)%5],14)
    }
    if(j)f.box(x-w/n*.5,y,v+.044,.057,h,.136,joint)
  }
  b.level=1
  for(const Y of [6.975,9.578])panel(f,u,Y,v+.054,w,.141,alloy)
  b.level=0
}

function screen(b,group,measure) {
  const {f,w}=group
  for(const [u,W] of measure)slot(b,f,u,W,.042)
  for(const y of [4.356,6.971,9.573,12.193])panel(f,w*.5,y,.262,w,.023,0x979182)
  lip(f,w*.5,12.777,.056,w+.225,.123,.219,concrete)
}

export function bloorBase(b,labels){
  const W=wall(b,-158.55,-702,-158.9,-664.15)
  const N=wall(b,-104.65,-701.45,-158.55,-702)
  const S=wall(b,-155.8,-655.8,-144.75,-655.7)
  const pairs=(a,fn)=>a.reduce((all,t,j)=>{
    if(j%2)all.push([fn((t+a[j-1])*.5),a[j-1]-t])
    return all
  },[])
  screen(b,W,pairs(west,t=>702-t))
  screen(b,N,pairs(north,t=>t-104.65))
  screen(b,S,pairs([154.1,152.8,152.1,151.6,150.9,150,146.85,145.55],t=>155.8-t))
  // Three ground-level cuts in the podium, with a deeply recessed entry
  // at the centre of the Bloor frontage and separate St George doors.
  const walks=[
    [-158.35,-701.8,-158.45,-691.3],
    [-158.85,-688.85,-159.1,-663.7],
    [-106.35,-701.7,-131.05,-701.9],
    [-131.05,-701.61,-135.35,-701.66],
    [-139.8,-701.731,-147.25,-701.812],
    [-147.25,-701.7,-158.35,-701.8],
    [-155.6,-657.15,-144.55,-657.05]
  ]
  for(const [x,z,X,Z] of walks){
    const {f,w}=wall(b,x,z,X,Z)
    curtain(f,w*.5,1.384,.063,w-.026,2.566,Math.round(w/1.488),1,{frame:joint,bar:.077})
    lip(f,w*.5,2.675,.071,w,.128,.206,joint)
  }
  const door=frame(b,-137.56,-700.83,Math.PI-.0112)
  curtain(door,0,1.387,.048,4.403,2.613,4,1,{frame:alloy})
  glassEntry(door,0,.062,.14,2.354,2,{frame:joint})
  door.box(0,2.682,.743,4.573,.142,1.508,joint)
  light(door,0,2.574,1.098,.872)
  // The address is at 321 Bloor Street West.
  door.box(0,2.442,.257,1.849,.294,.181,joint)
  labels.add(door,0,2.442,.359,1.768,.256,'321 Bloor St W','stone')
  N.f.box(32.953,3.598,.239,5.481,.898,.143,concrete,5)
  labels.add(N.f,32.953,3.588,.331,5.18,.711,'Woodsworth College Residence','stone')
  paving(door,0,1.864,4.48,3.715)
  const westDoor=frame(b,-158,-690.062,-Math.PI/2)
  glassEntry(westDoor,0,.061,.041,2.026,2,{frame:joint})
  westDoor.box(0,2.673,.418,2.331,.182,.916,joint)
  light(westDoor,0,2.555,.471)
  W.f.box(11.985,3.564,.219,3.953,.836,.168,concrete,5)
  labels.add(W.f,11.985,3.554,.332,3.772,.511,'Woodsworth College','stone')
  paving(westDoor,0,2.27,2.628,4.31)
  // The white courtyard wings are more open than the street elevations.
  for(const [x,z,X,Z,n] of [[-144.55,-655.7,-144.35,-675.9,8],[-119.25,-687.15,-119.55,-655.25,12]]) {
    const {f,w}=wall(b,x,z,X,Z)
    curtain(f,w*.5,1.372,.041,w,2.611,Math.round(w/1.6),1,{frame:joint,low:true})
    f.box(w*.5,7.753,.012,w,10.052,.281,concrete,15)
    for(let j=0;j<n;j++)slot(b,f,(j+.5)*w/n,[1.409,.491,1.109,2.069][j%4],.19)
    lip(f,w*.5,12.786,.016,w,.116,.283,alloy)
  }
  const court=wall(b,-143.4,-676.25,-134.6,-676.2)
  curtain(court.f,4.382,7.811,.029,8.658,9.789,5,3,{frame:joint,slab:.332})
  const back=wall(b,-134.1,-684.55,-119.25,-684.4)
  curtain(back.f,back.w*.5,1.372,.042,back.w,2.574,9,1,{frame:joint,low:true})
  for(let j=0;j<6;j++)slot(b,back.f,(j+.5)*back.w/6,[.761,1.441,2.167][j%3],.052)
  lip(back.f,back.w*.5,12.737,.02,back.w,.14,.209,alloy)
  paving(back.f,7.349,1.496,14.722,3.118)
  const inside=frame(b,-137.819,-674.95,0)
  paving(inside,0,3.389,4.257,6.703)
  glassEntry(inside,0,.06,.067,2.124,2,{frame:joint})
}

export function bloorTower(b){
  // Two curtain wall systems meet at a one-metre step in plan. Alternating
  // opaque panels turn into horizontal spandrels on the taller corner.
  for(const [x,z,X,Z,n,high] of [
    [-156.8,-700.7,-156.95,-684.75,12,true],
    [-148.85,-700.65,-156.8,-700.7,6,true],
    [-155.95,-685.2,-156.05,-676,7],
    [-133.95,-699.5,-149.3,-699.65,11],
    [-156.05,-676,-143.4,-675.85,9],
    [-143.4,-676.25,-134.6,-676.2,6],
    [-134.15,-680.65,-133.95,-699.5,14],
    [-134.6,-676.2,-134.55,-680.65,3]
  ]){
    const {f,w}=wall(b,x,z,X,Z)
    const base=12.921,top=high?54.18:50.867,pitch=w/n
    panel(f,w*.5,(top+base)*.5,.054,w,top-base,high?0x606d73:0x707a7f)
    if(high){
      for(let j=0;j<15;j++){
        const y=14.021+j*2.65
        panel(f,w*.5,y,.078,w,2.191,glass[j%5],14)
        panel(f,w*.5,y+1.164,.099,w,.624,frit[(j+2)%5])
        if(j<12) {
          const u=pitch*(.5+(j*7+2)%n)
          panel(f,u,y-.553,.101,pitch*.911,.672,shadow)
          f.quad([u-pitch*.485,y-.746,.216],[u+pitch*.485,y-.746,.216],[u+pitch*.485,y-.139,.114],[u-pitch*.485,y-.139,.114],0x3a484e,14)
        }
      }
    }else{
      for(let i=0;i<n;i++){
        const u=(i+.5)*pitch
        panel(f,u,(base+top)*.5,.082,pitch-.034,top-base,i%2?0x435560:0xa3a7a6,i%2?14:0)
        for(let k=0;k<13;k++){
          const y=14.374+2.65*k
          if(!((i*3+k)%4))panel(f,u,y,.101,pitch-.083,2.574,(i%2?glass:frit)[(i+k)%5],i%2?14:0)
          if((i+k*3)%13===1)panel(f,u,y+.358,.117,pitch*.287,1.849,0x32414b,14)
        }
      }
    }
    for(let i=0;i<=n;i++){
      const u=i*pitch
      if(i%3===0)f.box(u,(base+top)*.5,.136,.073,top-base,.114,joint)
      else panel(f,u,(base+top)*.5,.163,.058,top-base,joint)
    }
    for(let j=0;j<=(high?15:13);j++){
      const y=(high?12.798:13.043)+j*2.65
      panel(f,w*.5,y,.19,w,.094,joint)
      if(!high)panel(f,w*.5,y+.067,.191,w,.047,alloy)
    }
    lip(f,w*.5,top,.063,w+.074,.167,.168,alloy)
    panel(f,w*.5,(top+46.361)*.5,.109,w,top-46.361,high?0x697d88:0x7e8a92,14)
  }
}
