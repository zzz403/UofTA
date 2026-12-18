import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { cumberland } from './south-access.js'
import { layer } from './south-mars.js'
import { wall, apron, light, iron } from './south-trim.js'
import { fanlight } from './south-rosebrugh.js'

const brick=0x9f5136, dark=0x783624, white=0xded7bf, chalk=0xeee9d8
const stone=0xae9c84, pale=0xccc0ad, copper=0x4e665e, slate=0x696a70
const lower=3.577, eaves=7.417

// Trace the full ground wall, including bay returns. Several wings stop
// under the porch roofs; the taller house sits inside this line.
const ground=[
  [-144,216.05],[-144.05,221.85],[-145.1,223.2],[-145.7,223.2],[-145.5,227.85],
  [-144.9,227.85],[-144,228.75],[-144,233.85],[-143.05,233.85],[-143.05,243],
  [-130.95,243],[-130.95,240.85],[-124.15,240.85],[-124.15,234.4],[-123.6,234.4],
  [-123.6,233.7],[-117.25,233.7],[-117.25,221.6],[-118.45,221.6],[-118.45,219.65],
  [-122.7,219.75],[-124.35,220.6],[-125.05,220.6],[-125.05,212.45],[-135.55,212.45],[-135.55,216.1],
]

function arch(b,f,x,y,w,h,frame=0x5f4c3b) {
  light(b,f,x,y,.093,w,h,2,2,frame)
  fanlight(f,x,y+h*.5,.122,w*.5,0x523629)
  for(let d of [-1,1])f.box(x+d*(w*.5+.104),y,.083,.167,h+.051,.17,dark,3)
  f.box(x,y-h*.5-.081,.113,w+.456,.159,.347,stone,5)
}

function hip(f,y,w,d,height,cut) {
  const X=w*.5,Z=d*.5,t=y+height,i=X-cut,j=Z-cut
  const foot=[[X,y,Z],[X,y,-Z],[-X,y,-Z],[-X,y,Z]]
  const ridge=[[i,t,j],[i,t,-j],[-i,t,-j],[-i,t,j]]
  for(let n=0;n<4;n++){
    const k=(n+1)%4
    f.quad(foot[n],foot[k],ridge[k],ridge[n],slate,4)
    f.line(foot[n],ridge[n],.046,0x8e8981)
    f.line(foot[n],foot[k],.075,copper,.075,6,8)
  }
  f.quad(...ridge,0x777575,5)
}

function gable(f,w,y,rise,d,v,tone=brick) {
  const r=w*.5,h=y+rise
  f.tri([-r,y,v],[r,y,v],[0,h,v],tone,tone===brick?3:5)
  for(let s of [-1,1]){
    const a=[s*(r+.256),y-.107,v+.193],top=[0,h+.156,v+.193]
    const end=[0,h+.156,v-d],b=[s*(r+.256),y-.107,v-d]
    if(s<0)f.quad(a,top,end,b,slate,4)
    else f.quad(b,end,top,a,slate,4)
    f.line(a,top,.095,white,.089,5)
    f.line([a[0],a[1]+.09,a[2]],[0,h+.226,v+.21],.044,copper)
    f.line(a,b,.076,white)
  }
  f.line([0,h+.155,v+.239],[0,h+.155,v-d],.067,0x54493c)
}

function tower(b) {
  const f=frame(b,-126.314,220.693)
  f.post(0,lower-.129,0,1.567,4.536,brick,1.567,8,3)
  f.post(0,7.792,0,1.667,.184,dark,1.724,8,3)
  f.post(0,7.958,0,1.771,.164,copper,1.814,8,8)
  f.post(0,8.075,0,1.816,3.97,slate,.094,8,4)
  f.post(0,12.002,0,.121,.433,iron,.052,6)
  for(let i=0;i<8;i++){
    const q=f.local(0,0,0,i*Math.PI*.25)
    q.line([0,8.143,1.781],[0,12.024,.094],.029,0x454743)
    if(i>=2&&i<6){
      const side=f.local(0,0,0,(i+.5)*Math.PI*.25)
      light(b,side,0,6.117,1.487,.693,1.183,1,2,0x795440)
      side.box(0,5.425,1.487,.835,.136,.192,stone,5)
    }
  }
}

function stacks(b) {
  for(const [x,z,h] of [[-141.006,231.972,12.084],[-134.806,233.89,11.648],[-130.998,225.934,11.822]]){
    b.box(x,(h+6.501)*.5,z,.913,h-6.501,.618,brick,0,3)
    b.box(x,h-.177,z,1.046,.216,.731,dark,0,3)
    b.box(x,h+.014,z,1.129,.132,.784,stone,0,5)
    for(let i of [-1,1])b.rod([x+i*.241,h+.021,z],[x+i*.241,h+.345,z],.174,0xb66c4c,.154)
  }
}

function porch(b,labels) {
  const f=frame(b,cumberland.x,cumberland.z,cumberland.a)
  const h=cumberland.h
  apron(f,0,cumberland.length-.06,2.844,15.944)
  f.box(0,h+1.31,.071,2.146,2.729,.219,white,5)
  f.box(0,h+1.201,.191,1.726,2.433,.127,0x513625,10)
  for(let d of [-1,1]){
    const u=d*.416
    for(let j=0;j<2;j++){
      const y=h+.537+j*1.174
      panel(f,u,y,.262,.714,1.015,0x84583a,10)
      panel(f,u,y,.273,.602,.887,j===1?0x283433:0x533023,j===1?14:10)
    }
    f.box(d*.106,h+1.116,.339,.046,.367,.069,brass)
    f.post(d*1.334,h-.033,1.285,.086,2.417,chalk,.087,6)
    f.box(d*1.334,h+.206,1.285,.201,.458,.224,white)
    f.box(d*1.334,3.183,1.285,.261,.341,.278,white)
    f.box(d*1.338,2.08,.623,.106,2.431,1.186,white)
    f.box(d*1.339,1.742,.713,.164,.071,1.286,chalk)
    const x=d*1.371
    f.line([x,h+.912,1.291],[x,.981,2.994],.046,chalk)
    for(let j=0;j<5;j++){
      const y=h-j*cumberland.rise
      f.post(x,y-.057,1.561+j*.312,.036,.985,white,.036,5)
    }
    f.box(x,.533,2.869,.151,.964,.135,white)
  }
  f.box(0,3.333,.711,3.287,.201,1.797,white,5)
  gable(f,3.146,3.407,1.019,1.772,1.515,chalk)
  labels.add(f,0,3.599,1.531,1.774,.342,'Cumberland House','stone')
}
const brass=0xa79569

function returnFront(b) {
  // The rear stair enclosure and the projecting upper bay on the
  // service lane are visible between lecture rooms on the south side.
  const f=wall(b,-124.15,240.85,-124.15,234.4)
  gable(f,6.508,eaves,3.172,7.522,.021)
  for(const d of [-1,1]){
    arch(b,f,d*1.406,1.841,1.162,1.927)
    arch(b,f,d*1.406,5.224,1.295,2.211)
    light(b,f,d*.52,8.354,.084,.828,1.254,2,2,white)
  }
  f.box(0,7.386,.173,5.084,.184,.663,white,5)
  const back=wall(b,-130.95,240.85,-124.15,240.85)
  const p=back.local(.737,0,.298)
  for(let y of [.226,3.674,7.068])p.box(0,y,.685,3.459,.134,1.678,steel)
  for(let d of [-1,1]){
    for(let z of [.059,1.469])p.box(d*1.637,3.666,z,.101,7.327,.099,steel)
    p.box(d*1.639,4.824,.769,.059,.074,1.321,iron)
    panel(p,d*.827,5.38,1.413,1.612,3.274,0x4b5964,14)
  }
  for(let i=0;i<14;i++)p.box(-1.474+i*.212,.361+i*.249,.738,.237,.069,1.084,steel)
  p.line([-1.527,1.291,1.241],[1.43,4.739,1.241],.041,steel)
  for(let i=0;i<14;i++)p.box(1.474-i*.212,3.797+i*.244,.738,.237,.069,1.084,steel)
  p.line([1.43,4.739,1.241],[-1.497,7.774,1.241],.041,steel)
  for(let s of [-1,1]){
    const side=p.local(s*1.65,0,.755,s*Math.PI*.5)
    light(b,side,0,5.368,.011,1.332,3.249,1,2,steel)
  }
  for(let i=0;i<14;i+=3)p.box(-1.474+i*.212,.839+i*.249,1.244,.042,.981,.047,steel)
}
const steel=0x8d9499

export function cumberlandHouse(b,labels){
  const base=layer(b,ground,-.17,lower,brick,3)
  const body=layer(b,[[-141.218,219.158],[-141.218,221.922],[-144.041,221.879],
    [-145.12,223.206],[-145.698,223.204],[-145.501,227.85],[-144.9,227.85],
    [-144.004,228.747],[-144,233.85],[-141.27,233.85],[-141.27,241.02],[-130.977,241.02],
    [-130.975,240.85],[-124.15,240.85],[-124.15,234.38],[-124.002,219.158]],lower-.02,eaves,brick,3)
  for(const f of base){
    f.box(0,.328,.069,f.w+.054,.722,.195,stone,5)
    f.box(0,3.429,.036,f.w+.041,.088,.197,dark,3)
  }
  for(let i of [0,8,9,11,16,22,23]){
    const f=base[i],n=Math.max(1,Math.floor(f.w/2.429))
    for(let j=0;j<n;j++)light(b,f,(j+.5-n*.5)*f.w/n,1.972,.071,1.402,1.763,3,3,white)
    f.box(0,3.526,.099,f.w+.247,.146,.387,white)
  }
  for(let i of [4,9,10,14,15]){
    const f=body[i],n=Math.max(1,Math.round(f.w/3.228))
    for(let j=0;j<n;j++)arch(b,f,(j+.5-n*.5)*f.w/n,5.382,1.193,1.938)
    f.box(0,7.286,.091,f.w+.17,.193,.352,dark,3)
  }
  for(const x of [-1.091,1.091])arch(b,base[3],x,1.854,.933,1.683)
  for(const x of [-1.591,1.591])arch(b,body[7],x,5.682,1.066,1.532)
  const east=base[16]
  for(let d of [-1,1])east.box(d*2.641,1.893,.153,.169,3.581,.212,white)
  hip(frame(b,-132.566,230.11),7.37,18.029,22.622,3.862,7.602)
  hip(frame(b,-130.331,216.214),3.508,11.139,8.537,1.309,2.86)
  hip(frame(b,-120.862,226.865),3.524,7.884,14.728,1.823,3.304)
  hip(frame(b,-137.373,238.263),3.506,12.453,9.845,1.451,4.035)
  hip(frame(b,-140.062,219.295),3.518,8.722,7.232,1.277,2.832)
  hip(frame(b,-143.407,225.407),7.357,5.102,7.624,1.486,2.289)
  gable(body[7],5.152,eaves,3.098,9.091,.032)
  returnFront(b)
  stacks(b)
  tower(b)
  porch(b,labels)
}
