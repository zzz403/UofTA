import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { arch } from './masonry.js'
import { lip, wall, sides, paving } from './west-common.js'
import { casement, fan, gable } from './west-forms.js'
import { faskenStep } from './west-north-access.js'

const brick=0xb26a4c, red=0x9a583d, clay=0xb47759, rust=0x874734
const stone=0x9a8671, sand=0xb69e83, slate=0x444548, ash=0x928775
const walnut=0x483932, iron=0x30302e, lamp=0xf1ddbe, soot=0x343230
const cream=0xd7cfb8, green=0x4f612f, leaf=0x354e32

function rail(b,g,w,h){
  for(const s of sides)g.box(s*w*.5,h+.4,0,.147,.858,.155,walnut,10)
  g.box(0,h+.776,0,w+.177,.146,.195,iron)
  g.box(0,h+.092,0,w+.085,.086,.127,soot)
  b.level=1
  const n=Math.ceil(w/.143)
  for(let i=1;i<n;i++)panel(g,w*(i/n-.5),h+.424,.037,.073,.627,iron)
  b.level=0
}

function porch(b,f){
  // Approach on the left, then turn toward the arched opening. The
  // adjacent plinth is a second landing at exactly the last tread level.
  const {w,h,pad,length}=faskenStep
  const side=w*.5-.18
  rail(b,f.local(2.231,0,pad),2.621,h)
  rail(b,f.local(3.533,0,pad*.5,Math.PI*.5),pad,h)
  rail(b,f.local(-side,0,pad*.5,-Math.PI*.5),pad,h)
  f.box(2.233,h*.5,2.034,2.656,h-.108,.132,brick,3)
  lip(f,2.229,h-.036,2.005,2.733,.116,.2,sand)
  for(const s of sides){
    const x=side*s
    f.line([x,h+.821,pad],[x,1.017,length+.078],.093,iron,.093,4)
    f.box(x,.529,length+.072,.168,1.074,.167,walnut,10)
    for(let i=1;i<=6;i++){
      const v=pad+(i-.17)*.287
      f.box(x,h+.351-(i-1)*.153,v,.072,.764,.078,iron)
    }
    f.box(x,.485,pad+.037,.173,.955,.313,brick,3)
  }
  paving(f,0,4.794,2.204,1.841)
}

function portal(f,labels){
  const h=faskenStep.h,y=3.132
  f.box(0,h+1.331,.061,2.58,2.695,.16,rust,3)
  f.box(0,h+1.134,.111,1.779,2.343,.151,iron,10)
  f.box(0,h+1.123,.191,1.122,2.282,.063,walnut,10)
  panel(f,0,h+1.232,.236,.979,1.824,0x262829,1)
  panel(f,.038,h+1.493,.251,.231,.294,cream)
  panel(f,0,h+.401,.257,.401,.07,sand)
  panel(f,0,h+2.567,.218,1.641,.491,0x414d42,12)
  f.post(.438,h+.847,.296,.025,.374,sand,.024,6)
  for(const s of sides){
    panel(f,s*.727,h+1.303,.211,.252,1.862,0x383c3a,1)
    f.box(s*1.476,(h+y)*.5,.447,.52,y-h,.842,brick,3)
    lip(f,s*1.482,y,.394,.616,.158,.573,sand)
    f.post(s*.924,h+1.766,.296,.096,.169,lamp,.109,8,6)
    f.box(s*1.177,h+1.638,.541,.078,.264,.193,soot)
  }
  f.box(0,3.989,.387,2.707,.677,.582,cream,10)
  arch(f,0,y,.948,1.193,1.294,.287,.842,brick,17,3)
  arch(f,0,y,1.009,1.528,1.632,.117,.189,red,17,3)
  f.box(0,4.742,.95,.274,.572,.23,sand,5)
  lip(f,0,5.029,.769,.442,.092,.352,stone)
  for(let j=0;j<17;j++){
    const p=i=>[1.643*Math.cos(i*Math.PI/17),y+1.749*Math.sin(i*Math.PI/17),.833]
    const A=p(j),B=p(j+1)
    f.quad(A,B,[B[0],5.092,.833],[A[0],5.092,.833],brick,3)
  }
  f.box(0,5.113,.407,3.328,.151,.893,brick,3)
  for(const s of sides)f.box(s*1.641,3.837,.443,.107,2.551,.834,red,3)
  const u=2.62
  f.box(u,1.363,3.219,1.213,1.614,.16,cream,5)
  for(const s of sides)f.post(u+s*.612,.059,3.216,.044,2.077,ash,.044,6)
  labels.add(f,u,1.898,3.315,1.18,.282,'Fasken Martineau')
  labels.add(f,u,1.111,3.318,1.162,.244,'Downtown Legal Services','stone')
}

function roundWindow(b,f,u,y,v,w,h,span,n=1){
  casement(b,f,u,y+h*.5,v,w,h,n,iron,stone,.535)
  fan(f,u,y+h,v,w*.5,span,.159,clay,3,w>1.6?11:7,iron)
}

function dormer(b,f,u,y,v,w,h){
  f.box(u,y+.584,v-1.127,w,1.218,2.383,slate,4)
  gable(f,u,y+1.161,v+.187,w+.267,h,2.509,walnut,iron,10,slate)
  casement(b,f,u,y+.611,v+.123,w-.294,1.068,2,iron,0,.444)
  lip(f,u,y+1.169,v+.027,w+.262,.161,.289,iron,0)
}

// Three facets meet the two long elevations. Each has its own sill
// and sandstone band. A timbered gable faces the diagonal corner.
function cornerOriel(b){
  const r=2.556,w=2*r*Math.tan(Math.PI/8)
  for(let i=-1;i<=1;i++){
    const a=-Math.PI/4+i*Math.PI/4
    const f=frame(b,-470.222+r*Math.sin(a),-401.585+r*Math.cos(a),a)
    f.box(0,5.026,-.405,w+.023,10.184,.839,brick,3)
    f.box(0,.581,-.061,w+.038,1.193,.289,ash,2)
    for(const Y of [1.972,5.158,9.42])lip(f,0,Y,-.025,w+.127,.18,.115,stone)
    for(const Y of [4.98,9.467])panel(f,0,Y,.082,w+.031,.347,stone,5)
    for(const y of [3.447,7.491]){
      casement(b,f,0,y,.108,i?.613:1.124,i?2.413:2.698,1,iron,stone,.633)
      if(!i)f.box(.1,y+1.034,.349,.807,.388,.388,ash,16)
    }
    for(let j=0;j<7;j++)panel(f,(j-3)*.268,5.489,.077,.063,.503,red,3)
    f.box(0,9.861,.149,w+.19,.554,.374,walnut,10)
    if(!i){
      gable(f,0,10.059,.426,3.507,3.106,4.813,walnut,iron,10,slate)
      for(let j=-2;j<=2;j++){
        const h=2.611-.746*Math.abs(j)
        f.box(j*.449,9.995+h*.5,.489,.082,h,.091,sand,5)
      }
      for(const s of sides)f.line([s*1.968,9.493,.553],[0,13.081,.553],.118,iron,.118,4)
    }else{
      f.quad([-w*.5,10.097,.274],[w*.5,10.097,.274],[w*.5,12.193,-2.686],[-w*.5,12.193,-2.686],slate,4)
    }
  }
  const lower=frame(b,-470.222,-401.585,-Math.PI/4)
  lower.box(0,.588,.751,2.871,1.17,2.375,ash,2)
}

function lowFence(b,x,z,X,Z){
  const {f,w}=wall(b,x,z,X,Z)
  const count=Math.ceil(w/2.018)
  for(let j=0;j<=count;j++)f.box(j*w/count,.464,0,.124,.933,.115,iron)
  for(const Y of [.165,.702])f.box(w*.5,Y,0,w,.052,.055,iron)
  const n=Math.ceil(w/.124)
  b.level=1
  for(let j=1;j<n;j++)panel(f,j*w/n,.459,.034,.03,.759,iron)
  b.level=0
}

function yard(b,f){
  for(const seg of [[-476.238,-408.109,-476.291,-401.559],[-476.291,-401.559,-474.654,-399.194],[-474.654,-399.194,-472.179,-398.819],[-472.179,-398.819,-453.811,-398.748]])lowFence(b,...seg)
  for(let j=0;j<18;j++){
    const u=2.075+j*.423,v=3.29+.347*Math.cos(j*3)
    f.post(u,.052,v,.608,.483+.459*Math.sin(j*4)**2,j%3?green:leaf,.286,6,9)
    if(j%3===1)for(let k=0;k<3;k++)f.post(u+.124*k,.827,v+.172*Math.sin(k),.082,.102,k>1?0xc1818b:0xd8ba9c,.143,6,9)
  }
}

export function faskenHouse(b,labels){
  const f=frame(b,faskenStep.x,faskenStep.z,faskenStep.a)
  f.box(3.042,5.018,.043,13.02,10.107,.118,brick,3)
  f.box(3.047,.576,.079,13.038,1.163,.209,stone,2)
  for(const y of [3.141,5.181,8.096,9.992]){
    if(y===3.141){
      lip(f,-1.781,y,.044,3.188,.085,.139,clay,3)
      lip(f,5.543,y,.044,3.947,.085,.139,clay,3)
    }else lip(f,2.975,y,.049,12.988,y>9?.244:.087,.201,y>9?iron:clay,y>9?0:3)
  }
  porch(b,f)
  portal(f.local(1.818,0,0),labels)
  yard(b,f)
  for(const u of [-1.451,4.803]){
    casement(b,f,u,3.397,.219,1.858,2.794,3,iron,stone,.641)
    lip(f,u,4.927,.077,2.152,.26,.291,stone)
  }
  for(let i=0;i<3;i++)for(let j=0;j<7;j++)f.box(-2.233+j*.253,5.212+i*.16,.149,.185,.144,.172,i%2?red:clay,3)
  roundWindow(b,f,-1.467,5.947,.176,2.141,1.944,.893,2)
  for(let i=0;i<3;i++)roundWindow(b,f,1.157+i*1.452,5.946,.167,.748,1.998,.547)
  f.post(6.014,.056,.314,.073,9.976,iron,.073,6)
  gable(f,-1.362,9.872,.482,3.703,2.463,4.318,brick,iron,3,slate)
  casement(b,f,-1.349,10.554,.526,1.771,1.038,2,iron,0,.483)
  dormer(b,f,2.857,9.861,.357,2.196,1.329)
  const south=wall(b,-471.75,-400.15,-450.4,-399.95),g=south.f
  panel(g,south.w*.5,5.046,.067,south.w,10.156,brick,3)
  panel(g,south.w*.5,.582,.094,south.w,1.173,stone,2)
  lip(g,11.094,9.991,.093,20.801,.246,.284,iron,0)
  for(const U of [3.715,8.069,11.852,16.284,19.869]){
    const w=U<5?1.898:1.37
    roundWindow(b,g,U,1.897,.192,w,2.144,.752,2)
    roundWindow(b,g,U,5.974,.182,w,1.968,.674,2)
  }
  for(const u of [5.859,10.376,14.608])dormer(b,g,u,9.896,.314,1.858,1.12)
  cornerOriel(b)
}
