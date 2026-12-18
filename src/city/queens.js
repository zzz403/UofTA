import { assemblySteps as steps } from './access.js'
import { frame,TAU } from './geometry.js'
import { arch,sash } from './masonry.js'
import { panel } from './curtain.js'

const red=0xa26f5a,brown=0x7d5145, pink=0xc09880,stone=0xaa8473
const black=0x222321,bronze=0x654431,carved=0xc6a68f
const both=[-1,1]
function shaft(f,x,y,z,r,h,colour=pink){
  f.post(x,y,z,r,h,colour,r*.93,10,17)
  for(const [offset,H,base,cap] of [[0,.324,1.46,1.39],[.328,.157,1.32,1.08],[h-.412,.142,1.088,1.071],[h-.27,.269,1.095,1.491]]){
    f.post(x,y+offset,z,r*base,H,red,r*cap,10,17)
  }
  f.box(x,y+h+.036,z,r*3.406,.136,r*3.407,stone,17)
}
function rosette(f,x,y,z,r,petals=12){
  const point=(theta,d,depth)=>[x+r*d*Math.sin(theta),y+r*d*Math.cos(theta),z+depth]
  for(let i=0;i<petals*3;i++){
    const a=i*TAU/(petals*3),b=a+TAU/(petals*3)
    f.tri([x,y,z+.041],point(a,1,.041),point(b,1,.041),0x26262a,12)
    for(const [inner,outer,depth,c] of [[.914,1.013,.138,brown],[1.016,1.093,.203,pink],[1.094,1.241,.15,red]]){
      f.quad(point(a,inner,depth),point(b,inner,depth),point(b,outer,depth),point(a,outer,depth),c,17)
    }
    f.quad(point(a,.913,.157),point(b,.913,.157),point(b,.913,0),point(a,.913,0),brown,17)
    f.quad(point(a,1.24,.153),point(b,1.24,.153),point(b,1.24,-.104),point(a,1.24,-.104),red,17)
  }
  for(let i=0;i<petals;i++){
    const t=i*TAU/petals
    f.line(point(t,.163,.112),point(t,.937,.112),.041*r,pink,.027*r,5)
    for(const s of both)f.line(point(t,.589,.119),point(t+s*2.724/petals,.864,.119),.025*r,carved,.021*r,4)
  }
  f.line([x,y,z+.031],[x,y,z+.171],r*.179,pink,r*.165,10,17)
}
function roman(f,x,y,v,width,h,m=2,ratio=.931){
  const r=width*.5,rise=r*ratio,a=y+h-rise
  panel(f,x,(a+y)*.5,v+.051,width,a-y,0x253039,12)
  const p=i=>[x+r*Math.cos(i*Math.PI/14),a+rise*Math.sin(i*Math.PI/14),v+.052]
  for(let i=0;i<14;i++)f.tri([x,a,v+.051],p(i),p(i+1),0x293039,12)
  arch(f,x,a,v+.238,r,rise,.18,.267,pink,17,17)
  arch(f,x,a,v+.202,r+.194,rise+.194,.163,.209,brown,17,17)
  f.box(x,a,v+.144,width+.162,.125,.172,bronze)
  f.box(x,y-.112,v+.138,width+.659,.244,.387,pink,17)
  for(const s of both)f.box(x+s*(r+.096),(a+y)*.5,v+.099,.204,a-y,.238,stone,17)
  for(let j=1;j<m;j++){
    const X=width*(j/m-.5),Y=a+Math.sqrt(1-X*X/(r*r))*rise
    f.box(x+X,(y+Y)*.5,v+.126,.098,Y-y,.139,bronze)
  }
}
function vestibule(f,u,r,sy,rise){
  const wide=r>2
  const n=24
  const p=(i,z)=>[u+r*Math.cos(i*Math.PI/n),sy+rise*Math.sin(i*Math.PI/n),z]
  const top=10.788
  const span=wide?4.052:2.904
  for(let i=0;i<n;i++){
    const a=p(i,5.022),b=p(i+1,5.022)
    f.quad(a,b,[b[0],top,b[2]],[a[0],top,a[2]],red,17)
    f.quad(a,b,p(i+1,.06),p(i,.06),0x694839,17)
  }
  for(const s of both){
    f.box(u+s*(r+span)*.5,(sy+top)*.5,4.41,span-r+.021,top-sy,1.224,red,17)
    f.box(u+s*(r+span)*.5,(sy+2.16)*.5,4.522,span-r+.014,sy-2.087,1.014,brown,17)
    const x=u+s*(r+.312)
    shaft(f,x,2.263,5.235,.257,sy-2.327,carved)
    shaft(f,u+s*(r+.811),2.249,5.116,.214,sy-2.321,stone)
    f.box(u+s*r,(sy+2.191)*.5,2.361,.127,sy-2.19,4.688,0x6b4c3b,17)
  }
  for(const [dr,t,d,col] of [[0,.152,5.184,brown],[.161,.264,5.284,pink],[.437,.38,5.146,red],[.834,.159,5.285,stone]]){
    arch(f,u,sy,d,r+dr,rise+dr,t,.464,col,27,17)
  }
  f.box(u,6.074,.021,span*2+.063,9.33,.362,0x59443b,17)
  f.box(u,3.872,.244,2.632,3.387,.29,0x241c1a)
  for(let s of both){
    const x=u+s*.577
    f.box(x,3.544,.398,1.12,2.648,.162,0x684334,10)
    for(let j of [-1,1])f.box(x+j*.24,2.797,.488,.421,.881,.086,0x472d26,10)
    panel(f,x,3.939,.486,.906,1.372,0x243339,12)
    f.box(x,3.312,.55,.97,.077,.136,bronze)
    f.post(u+s*.165,3.226,.629,.038,.553,0xcaa965)
  }
  sash(f,u,5.172,.361,2.376,.555,{trim:brown,frame:bronze,vertical:4,horizontal:1,sill:false})
  arch(f,u,5.502,.439,1.358,.78,.227,.326,pink,17,17)
  f.post(u,sy+rise-.352,2.714,.06,.621,black)
  f.post(u,sy+rise-.813,2.714,.268,.563,0xffe0ac,.201,6,6)
  f.post(u,sy+rise-.936,2.714,.164,.138,black,.298,6)
}
function arcade(f){
  vestibule(f,0,2.644,5.319,2.682)
  for(const s of both){
    vestibule(f,6.821*s,1.592,5.194,1.879)
    f.box(4.019*s,4.288,2.175,.362,4.262,4.611,red,17)
    f.box(9.714*s,4.383,2.368,.277,5.088,5.312,stone,17)
  }
  for(const [y,w,h] of [[9.633,19.988,.257],[9.918,20.022,.178],[10.57,20.396,.241]]){
    f.box(0,y,5.152,w,h,.617,pink,17)
  }
  for(let j=-21;j<=21;j++)f.box(.458*j,10.244,5.231,.293,.448,.453,pink,17)
  f.box(0,10.701,2.564,19.524,.185,5.269,0x89746b,5)
  f.box(0,11.679,5.211,19.63,.162,.207,black)
  for(let j=-36;j<=36;j++)f.box(.269*j,11.128,5.211,.043,1.066,.064,black)
  for(let j=-3;j<=3;j++)f.box(j*3.168,11.219,5.216,.383,1.235,.369,red,17)
}


function tower(f,s){
  const front=f.local(s*13.847,0,5.158)
  for(let [y,h,w,c] of [[1.433,2.798,8.12,brown],[2.856,.446,8.43,pink],[13.21,.381,8.319,stone],[15.334,.277,8.217,red],[16.387,.291,8.534,pink],[23.012,.32,8.638,brown],[23.662,.287,8.658,pink],[31.052,.481,8.47,stone],[34.281,.319,8.429,pink]]){
    front.box(0,y,.071,w,h,.658,c,17)
  }
  for(const side of both){
    const u=side*1.306
    for(let j=0;j<2;j++)sash(front,u,5.732+j*4.314,.153,1.068,3.733,{vertical:2,horizontal:5,trim:pink,frame:bronze})
    front.box(3.614*side,18.238,.169,.723,31.77,.592,red,17)
    for(let j=0;j<6;j++)front.box(3.614*side,5.756+j*4.941,.286,.847,.184,.526,stone,17)
    shaft(front,side*3.198,16.692,.438,.221,13.977)
    front.box(side*3.621,31.481,.209,.868,2.036,.604,pink,17)
  }
  for(let j=-1;j<=1;j++){
    roman(front,1.413*j,17.271,.091,.896,4.115,1)
    front.box(1.423*j,16.196,.318,.784,.362,.432,brown,17)
  }
  for(let j=-6;j<=6;j++)front.box(.553*j,22.678,.163,.271,.338,.508,pink,17)
  const flank=front.local(s*4.112,0,-4.026,s*Math.PI*.5)
  for(let y of [2.891,13.179,15.748,16.387,23.632,31.13])flank.box(0,y,.075,8.719,.297,.388,pink,17)
  for(let u of [-1.823,1.823]){
    for(let j=0;j<2;j++)sash(flank,u,5.732+j*4.314,.129,1.293,3.733,{vertical:2,horizontal:5,trim:pink,frame:bronze})
    roman(flank,u,17.139,.073,1.483,4.482,2)
    roman(flank,u,24.871,.073,2.161,4.316,2)
  }
  if(s<0)rosette(front,0,27.574,.148,2.659,14)
  else {
    roman(front,0,24.229,.143,4.109,3.333,3)
    for(let j=0;j<9;j++)front.box(0,24.569+j*.241,.315,3.426,.089,.181,black)
  }
  roman(front,0,31.848,.243,2.781,2.961,2)
  for(const side of both)shaft(front,side*1.889,31.492,.371,.166,2.024)
}

function centre(f){
  f.box(0,20.805,-.211,19.722,20.554,.622,red,17)
  for(const y of [11.747,16.623,21.962,27.141,29.756]){
    f.box(0,y,.114,20.243,.285,.722,pink,17)
    f.box(0,y-.261,.086,20.019,.187,.652,brown,17)
  }
  for(let j=-1;j<=1;j++){
    const x=6.773*j
    roman(f,x,11.87,.221,4.915,8.696,4)
    f.box(x,16.419,.546,5.415,.463,.321,red,17)
    for(const s of both)shaft(f,x+2.819*s,11.973,.541,.202,6.323)
  }
  for(const u of [-7.841,-4.27,4.27,7.841])rosette(f,u,24.473,.167,1.359,9)
  for(let j=-1;j<=1;j++)roman(f,j*1.837,31.021,.432,1.214,2.739,2)
  for(const s of both){
    f.line([s*3.855,33.576,.531],[0,37.739,.531],.172,pink,.148,7,17)
    f.line([s*3.629,33.362,.587],[0,37.265,.587],.133,brown,.108,6,17)
  }
  rosette(f,0,35.294,.487,.682,9)
  rosette(f,0,24.519,.183,1.945,12)
  for(let j=-19;j<=19;j++)f.box(.5*j,29.381,.218,.349,.438,.481,pink,17)
  f.box(0,30.798,.396,7.094,.436,.481,stone,17)
}
function pennant(f,x,colour){
  f.line([x,10.675,4.09],[x,15.973,5.714],.044,0xb6ac96,.031)
  const p=(j,y)=>{
    const t=j/16
    return [x-1.897*t,15.867-y-1.5*t*t*.211,5.67+.167*Math.sin(t*10)-.276*y+.396*t]
  }
  for(let j=0;j<16;j++){
    const canada=!x
    const c=canada&&j>=4&&j<12?0xf8f7eb:colour
    f.quad(p(j,0),p(j+1,0),p(j+1,.955),p(j,.955),c)
    if(canada&&j>=6&&j<10){
      const lead=j===6||j===9?.335:.152
      const mark=(k,y)=>{const q=p(k,y);q[2]+=.03;return q}
      f.quad(mark(j,lead),mark(j+1,lead),mark(j+1,.657),mark(j,.657),colour)
    }
  }
}
export function legislature(b,labels){
  const f=frame(b,steps.x,steps.z,steps.a)
  arcade(f)
  centre(f)
  for(const s of both)tower(f,s)
  for(let j=-2;j<=2;j++)pennant(f,j*3.158,[0x244880,0xac2026,0xc91f2c,0xb32628,0x27649c][j+2])
  for(const u of [-10.936,-3.963,3.963,10.936]){
    const plinth=f.local(u,0,10.26)
    plinth.post(0,.048,0,.529,.543,red,.48,10,17)
    plinth.post(0,.573,0,.51,.184,stone,.55,10,17)
    for(let k=0;k<9;k++)plinth.post(.312*Math.cos(k*TAU/9),.741,.306*Math.sin(k*TAU/9),.194,.271,k%2?0x64804c:0x5b7036,.156,5,9)
  }
  f.line([11.93,.05,9.179],[11.93,2.349,9.179],.062,black)
  labels.add(f,11.93,1.615,9.268,2.346,.733,'Legislative Assembly of Ontario','street')
}
