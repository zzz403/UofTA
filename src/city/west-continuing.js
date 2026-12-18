import { frame } from './geometry.js'
import { curtain, panel, glassEntry } from './curtain.js'
import { stairRails, casement } from './west-forms.js'
import { wall, sides, paving, lip, light } from './west-common.js'
import { continuing } from './west-north-access.js'

const zinc=0x8a9193, grey=0x5d5f5a, pearl=0xd5d0bd, stone=0xb7b0a1
const glass=0x435858, leaf=0x9f9759, iron=0x5b6364

function upper(f,u,y,v,w,n,h=1.479){
  panel(f,u,y,v+.045,w+.071,h+.129,grey)
  curtain(f,u,y,v+.062,w,h,n,1,{frame:zinc,glass:0x475868,bar:.073,low:true})
  for(let i=0;i<n;i+=3){
    const x=u+w*((i+.337)/n-.5)
    panel(f,x,y,v+.122,.055,h,zinc)
    panel(f,x-.157,y-.321,v+.123,.289,.055,zinc)
  }
  lip(f,u,y-h*.5-.099,v,w+.176,.144,.257,stone,5)
}

function studiesStair(b,f,labels){
  const {w,h,n,d,pad}=continuing
  stairRails(f,h,n,pad,d,w,iron)
  glassEntry(f,0,h,.096,1.751,2,{frame:zinc,h:2.326,glass})
  f.box(0,3.616,.181,2.156,.579,.557,zinc,5)
  labels.add(f,0,3.631,.469,1.651,.347,'158','stone')
  f.box(0,3.827,.949,2.229,.171,1.963,zinc,5)
  light(f,0,3.692,1.527,.459)
  for(const s of sides)f.box(.994*s,1.481,pad*.615,.174,3.042,pad,grey,5)
  const shield=f.local(-1.212,0,0,-Math.PI/2)
  shield.box(1.952,1.917,.081,4.072,3.854,.242,pearl,5)
  for(const y of [1.035,2.014,2.993])panel(shield,1.942,y,.223,4.102,.022,stone)
  paving(f,0,7.672,2.031,5.104)
}

function schoolGarden(b,f,labels){
  f.box(1.874,1.216,1.012,1.225,.892,.142,stone,5)
  labels.add(f,1.874,1.267,1.095,1.182,.457,'Continuing Studies')
  for(const s of sides)f.post(1.874+s*.422,.061,1.01,.038,.917,zinc,.038,5)
  f.box(4.718,.202,.664,4.856,.394,.788,0x796a4e)
  for(let j=0;j<18;j++){
    const x=2.397+j*.268
    b.level=1
    for(let k=0;k<8;k++){
      const a=j*.17+k*2.47
      const dx=Math.sin(a)*.211,dz=Math.cos(a)*.239
      const H=.862+((j*11+k*5)%23)*.02
      const z=.69+dz
      f.tri([x+dx,.29,z],[x+dx*1.361,H,z+dz*.544],[x+dx*.36-.177*dz,.291,z+.142*dx],k%2?leaf:0x5f6b30,9)
    }
    b.level=0
  }
}

// The curtain wall of the reading room stops one bay short of the door.
// The street stair enters along the south side, beside the glazed return.
export function continuingStudies(b,labels){
  const {x,z,a}=continuing
  const entrance=frame(b,x,z,a)
  studiesStair(b,entrance,labels)
  const east=wall(b,-191.4,-632.55,-191.3,-641.5)
  const {f,w}=east
  curtain(f,w*.5,3.563,.085,w,6.889,6,2,{frame:iron,bar:.061,depth:.177,glass})
  lip(f,w*.5,2.898,.071,w,.121,.237,zinc)
  lip(f,w*.5,4.357,.071,w,.079,.177,zinc)
  schoolGarden(b,f,labels)
  const side=wall(b,-200.25,-632.49,-191.4,-632.55)
  curtain(side.f,side.w*.5,3.721,.026,side.w,6.469,7,2,{frame:iron,bar:.069,glass})
  const other=wall(b,-191.3,-641.5,-200.4,-641.55)
  curtain(other.f,other.w*.5,3.663,.048,other.w,6.698,7,2,{frame:iron,bar:.073,glass})
  // The roof plate projects over the entire glazed foyer. Steel tees
  // extend over the free edges of the steel-and-glass shade.
  const canopy=wall(b,-188.7,-629.9,-188.6,-642.9)
  const C=canopy.f
  C.box(6.5,7.009,.032,13.147,.292,.192,zinc)
  for(let j=0;j<=5;j++){
    const u=j*2.594
    C.box(u,6.828,-1.157,.136,.367,3.091,grey)
    C.box(u,6.676,-1.157,.244,.082,3.187,zinc)
    if(j<5){
      C.box(u+1.291,6.863,-1.226,2.479,.079,2.589,pearl)
      light(C,u+1.302,6.778,-2.467,.463)
    }
  }
  const fins=wall(b,-202.05,-630,-188.7,-629.9)
  fins.f.box(fins.w*.5,7.147,.016,fins.w,.208,.245,zinc)
  for(let i=0;i<6;i++)fins.f.box(.161+1.87*i,6.947,-1.161,.139,.274,2.862,zinc)
  for(let i=0;i<=18;i++)fins.f.box(.118+i*.572,6.873,-1.336,.087,.127,2.367,grey)

  const front=wall(b,-194.6,-632.45,-194.55,-641.5)
  const brick=wall(b,-231.25,-632.7,-194.6,-632.45)
  const back=wall(b,-194.55,-641.5,-231.15,-641.85)
  const backDoor=wall(b,-231.15,-641.85,-231.25,-632.7)
  for(const y of [9.051,12.213]){
    upper(front.f,5.179,y,.098,7.629,5)
    upper(brick.f,17.63,y,.063,33.725,21)
    upper(back.f,18.829,y,.063,34.123,21)
    upper(backDoor.f,4.683,y,.119,6.713,4)
  }
  for(const y of [2.68,5.861]){
    upper(brick.f,14.738,y,.089,27.413,15)
    upper(back.f,22.791,y,.089,24.779,14)
    for(const u of [2.191,6.197]){
      if(u<3&&y<3)glassEntry(backDoor.f,u,.089,.129,2.174)
      else casement(b,backDoor.f,u,y,.126,2.461,1.537,2,zinc,stone)
    }
  }
  for(const {f,w} of [front,brick,back,backDoor])lip(f,w*.5,13.602,0,w,.146,.257,zinc)
  const vent=wall(b,-226.75,-632.65,-205.25,-632.5)
  panel(vent.f,10.753,14.642,.07,21.482,1.61,0x767a76,16)
  for(let i=0;i<=15;i++)vent.f.box(i*1.432,14.561,.089,.078,1.722,.163,zinc)
  lip(vent.f,10.738,15.523,.016,21.589,.157,.247,zinc)
}
