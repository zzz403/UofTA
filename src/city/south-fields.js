import { frame } from './geometry.js'
import { glassEntry, curtain, panel } from './curtain.js'
import { fields } from './south-access.js'
import { wall, apron, light, placard, zinc, iron } from './south-trim.js'

const brick=0xb77855
const block=0xb2afa4
const aluminium=0x878784
const grey=0x535957

function rebuiltWing(b,f,n,front=false) {
  panel(f,0,10.935,.05,f.w,12.914,brick,7)
  f.box(0,17.398,.057,f.w+.291,.126,.463,grey)
  f.box(0,4.36,.19,f.w+.346,.246,.568,block,5)
  f.box(0,.407,.216,f.w+.29,.827,.437,block,15)
  // The deep stone piers on the first floor are part of the original
  // massing. Keep the openings between them clear of the canopy posts.
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*(f.w-.423)/n
    if(!front || x> -3.5){
      light(b,f,x,2.44,.176,1.827,2.842,1,1,grey)
      f.box(x,3.696,.229,1.894,.369,.166,zinc)
      f.box(x,.992,.286,2.065,.169,.32,block,5)
    }
    for(let j=0;j<3;j++){
      const h=6.358+j*4.269
      light(b,f,x,h,.103,1.237,2.585,1,1,aluminium)
      f.box(x,h-.633,.146,1.315,.067,.098,aluminium)
      f.box(x,h-1.351,.15,1.516,.107,.277,block,5)
      for(const d of [-1,1])f.box(x+.658*d,h,.128,.073,2.661,.139,grey)
    }
  }
}

function notch(f) {
  curtain(f,0,10.898,.053,f.w-.171,12.653,3,5,{glass:0x5a6968,bar:.073,frame:zinc})
  for(let j=0;j<5;j++) {
    const y=4.583+j*2.527
    f.box(0,y+.285,.168,f.w-.103,.593,.123,0x6f807e)
    f.box(0,y+.593,.175,f.w,.059,.173,grey)
  }
  f.box(0,4.324,.16,f.w+.277,.346,.55,block,5)
  f.box(0,17.34,.166,f.w+.351,.079,.508,grey)
}

function canopy(f,labels){
  f.box(0,1.628,.269,6.065,3.286,.321,iron)
  curtain(f,0,1.674,.435,5.844,3.111,6,1,{glass:0x293736,frame:grey})
  for(const dir of [-1,1]){
    const u=dir*1.444
    glassEntry(f,u,.083,.611,1.739,2,{frame:grey,h:2.28})
    f.box(dir*3.092,1.728,.487,.221,3.478,.612,block,15)
  }
  f.box(0,1.602,2.126,.846,3.238,.581,grey)
  f.box(0,1.713,2.438,.436,3.325,.108,iron)
  // The sloped wedge in the scan is the metal canopy. Each beam
  // overhangs the end a little further than the end flashing.
  for(let i=-5;i<=5;i++){
    const u=i*.611
    f.line([u,3.131,.416],[u,3.762,4.214],.079,iron,.059,4)
    if(i%2===0)f.box(u,3.364,2.313,.223,.054,.414,0xefe1c1,6)
  }
  f.box(0,3.893,4.014,7.359,.286,.253,iron)
  f.box(0,4.296,3.867,7.462,.124,.496,grey)
  f.box(0,3.919,4.153,3.835,.369,.068,0x26353b)
  labels.add(f,0,3.912,4.194,3.632,.327,'Fields Institute','street')
  apron(f,0,0,5.452,20.271,0xaba090)
  for(let i=1;i<=7;i++)f.box(0,.077,3.947+i*2.172,5.424,.021,.204,0x847765,5)
}

function foldedStone(f){
  const stone=0xa4a294
  const p=[[-.861,.171,0],[.052,1.745,-.342],[.824,.162,0]]
  const q=[[-.912,.171,.331],[-.109,1.109,.44],[.567,.161,.387]]
  // Abstract folded shape beside the entrance, sized from the photograph.
  for(const x of [p,q]){
    f.tri(x[0],x[2],x[1],stone,5)
    f.tri(x[0],x[1],x[2],0xb4b3a5,5)
  }
  for(let j=0;j<2;j++)f.quad(p[j],q[j],q[j+1],p[j+1],0x817c70,5)
}

export function fieldsInstitute(b,labels) {
  const f=frame(b,fields.x,fields.z,fields.a)
  rebuiltWing(b,wall(b,-287.75,274,-265.85,274.5),8,true)
  rebuiltWing(b,wall(b,-289.55,249.05,-290.1,271.55),8)
  rebuiltWing(b,wall(b,-262.7,271.5,-262.2,249.7),8)
  notch(wall(b,-290.1,271.55,-287.75,274))
  notch(wall(b,-265.15,274.5,-262.7,272.15))
  canopy(f,labels)
  placard(f,labels,-4.572,15.316,'Fields Institute')
  foldedStone(f.local(4.629,0,6.297))
}

