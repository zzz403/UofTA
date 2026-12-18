import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { bordenNorth, bordenSouth } from './south-access.js'
import { wall, apron, light, iron, zinc } from './south-trim.js'

const brick=0x8d503e, red=0x874435, dark=0x653328, burnt=0xa45842
const brown=0x614838, rough=0x94847a, buff=0xbfaa93, gold=0xc19b77
const copper=0xb45950, green=0x325757, pewter=0x55534c, white=0xd9cec0

// Brick voussoirs at the two dairy buildings. The three arcade arches
// on the north side are open all the way to a shared raised gallery.
function arch(b,f,x,y,v,r,spring,depth=.077,open=false,tone=brick){
  const n=open?14:10,a=r+.254,T=y+spring+.363
  const point=(k,dr,dv)=>{
    const t=2*k/n-1
    return [x+t*(r+dr),y+spring*(1-t*t)+dr*(1-.939*t*t),v+dv]
  }
  for(let j=0;j<n;j++){
    const i=j+1
    if(!open)f.tri([x,y,v-.047],point(i,0,-.047),point(j,0,-.047),0x354648,14)
    f.quad(point(j,0,-depth),point(i,0,-depth),point(i,0,.085),point(j,0,.085),red,3)
    const p=point(j,0,.085),q=point(i,0,.085)
    const P=point(j,.254,.085),Q=point(i,.254,.085)
    f.quad(p,q,Q,P,tone,3)
    const t=j/n*2-1,h=i/n*2-1
    f.quad(P,Q,[x+h*a,T,v+.071],[x+t*a,T,v+.071],tone,3)
    b.level=1
    f.quad(point(j+.056,0,.098),point(i-.046,0,.098),point(i-.046,.322,.134),
      point(j+.056,.322,.134),j%2?(tone===brick?burnt:rough):tone,3)
    b.level=0
  }
}

function cap(f,tall=true,short=false){
  const w=f.w,top=tall?15.047:14.498,head=short?8.973:top
  f.box(0,head-.092,.099,w+.391,.231,.479,pewter)
  if(short)return
  f.box(0,head-.477,.073,w+.101,.616,.227,dark,3)
  const y=head-1.403
  f.box(0,y,.119,w+.217,1.261,.414,copper)
  const n=Math.ceil(w/.249)
  for(let i=0;i<n;i++){
    const u=w*(i/n-.5)
    panel(f,u,y,.333,.028,1.237,0x7b3932)
  }
  f.box(0,head-2.082,.124,w+.312,.094,.367,dark,3)
  f.box(0,head-2.356,.071,w+.162,.387,.246,red,3)
  f.box(0,head-2.621,.118,w+.401,.165,.389,rough,5)
}

function casing(b,f,x,y,v,w,h,frame=green,air=false) {
  light(b,f,x,y,v,w,h,1,2,frame)
  panel(f,x,y-.124,v+.074,w,.083,frame)
  f.box(x,y-h*.5-.076,v,w+.323,.141,.279,buff,5)
  f.box(x,y+h*.5+.135,v-.029,w+.496,.194,.273,brick,3)
  f.box(x,y+h*.5+.271,v-.018,w+.523,.082,.274,brown,3)
  for(let d of [-1,1])panel(f,x+d*(w*.5+.087),y,v+.068,.136,h+.122,red,3)
  if(air){
    f.box(x+.132,y-h*.5+.233,v+.179,.522,.412,.401,0xaca99b)
    panel(f,x+.133,y-h*.5+.228,v+.387,.407,.284,zinc)
    b.level=1
    for(let k=-2;k<=2;k++)panel(f,x+.129,y-h*.5+.228+k*.047,v+.397,.388,.018,iron)
    b.level=0
  }
}

function masonryPanel(f,hi){
  panel(f,0,hi/2,.045,f.w,hi,brick,3)
  f.box(0,.574,.036,f.w+.037,1.235,.233,rough,2)
  for(let y of [1.174,4.996,12.252])f.box(0,y,.109,f.w+.123,.116,.273,brown,5)
}
function roundWindow(b,f,u,v,r,base=1.341,high=3.109){
  const width=r*2
  const glass=v-.071
  light(b,f,u,(base+high)*.5,glass,width,high-base,3,2,green)
  for(let j of [-1,1])f.box(u+r*j/3,(base+high)*.5,v,.066,high-base,.094,green)
  f.box(u,high,v,width,.124,.136,green)
  arch(b,f,u,high,v,r,r*.731,.115)
  f.box(u,base-.064,v,width+.232,.117,.261,rough,5)
  for(let j of [-1,1])f.box(u+j*(r+.103),(base+high)*.5,v,.216,high-base+.143,.234,brick,3)
}

function turret(b,f,side){
  masonryPanel(f,14.946)
  cap(f)
  const a=f.w*.417
  for(let d of [-1,0,1]){
    const x=d*a
    f.box(x,14.022,.247,.634,2.441,.602,brick,3)
    f.box(x,15.183,.264,.814,.156,.737,pewter,5)
    f.box(x,13.654,.376,.717,1.327,.55,copper)
    f.post(x,5.193,.146,.297,7.176,brick,.281,10,3)
    f.post(x,5.187,.143,.359,.152,dark,.374,10,3)
    f.post(x,5.325,.143,.381,.117,brown,.312,10,5)
    f.post(x,12.051,.134,.322,.323,red,.464,10,3)
    f.box(x,12.441,.15,.921,.183,.931,dark,3)
    f.box(x,12.597,.127,.855,.136,.854,brick,3)
    for(let j of [-1,1])f.box(x+j*.211,12.221,.412,.142,.257,.147,rough,5)
  }
  for(let d of [-1,1]){
    const u=d*a*.5
    roundWindow(b,f,u,.198,1.096)
    for(let j=0;j<2;j++)casing(b,f,u,6.849+3.547*j,.167,1.306,2.119,green,(side+j+d)%3===0)
  }
  f.box(0,5.179,.299,f.w+.132,.183,.609,red,3)
  for(let j=-4;j<=4;j++)f.box(j*.626,4.826,.336,.189,.462,.158,burnt,3)
}

function portico(b,labels) {
  const n=bordenNorth,f=frame(b,n.x,n.z,n.a)
  const y=n.h
  apron(f,0,n.length-.046,2.731,3.426,0xc9c2b7)
  const center=-3.736,front=2.938
  f.box(center,2.502,.081,11.192,4.832,.264,0x6f2926,10)
  f.box(center,4.557,1.53,11.199,.219,3.142,white,5)
  f.box(center,4.843,1.61,11.211,.476,3.339,brick,3)
  // The first two arches have a waist-high parapet. The third opens
  // directly onto the steps, with no cross-rail through the clear width.
  f.box(-5.567,.765,front,7.653,1.599,.546,rough,2)
  f.box(-5.561,1.428,front,7.657,.311,.579,brick,3)
  f.box(-5.567,1.641,front,7.739,.124,.649,brown,5)
  for(let j=0;j<3;j++){
    const u=-j*3.737
    arch(b,f,u,3.296,front+.207,1.662,.946,.479,true)
    f.box(u,4.624,front+.147,3.754,.218,.435,brick,3)
    f.box(u,4.836,front+.182,3.764,.149,.546,dark,3)
    f.box(u,4.988,front+.166,3.769,.155,.588,rough,5)
    for(let m=-3;m<=3;m++)f.box(u+m*.483,4.672,front+.413,.169,.192,.186,burnt,3)
    f.post(u,4.274,1.592,.098,.224,bronze)
    f.post(u,4.121,1.592,.108,.203,0xffe8bc,.177,6,6)
    f.post(u,4.308,1.592,.199,.1,bronze,.129,6)
  }
  for(let j=-1;j<=2;j++){
    const u=-1.869-j*3.737
    f.post(u,1.016,front,.219,2.288,brick,.195,10,3)
    f.post(u,3.103,front,.228,.129,red,.347,8,3)
    f.box(u,3.294,front,.603,.141,.611,rough,5)
    f.box(u,1.509,front,.545,.261,.573,dark,3)
    f.box(u,1.327,front,.443,1.219,.468,brick,3)
    f.box(u,.368,front,.526,.788,.569,rough,2)
    f.box(u,3.962,front,.438,1.195,.465,brick,3)
  }
  for(let d of [-1,1]){
    const u=d*1.461
    f.box(u,.556,3.562,.31,1.085,1.316,rough,2)
    f.box(u,1.083,3.562,.413,.119,1.365,buff,5)
    f.box(d*1.284,2.365,.297,.153,3.346,.285,red,3)
  }
  glassEntry(f,0,y,.215,1.891,2,{frame:green,h:2.388,glass:0x2e3b43})
  f.box(0,3.547,.217,2.197,1.02,.137,green)
  panel(f,0,3.552,.29,1.851,.803,0x293539,14)
  for(const u of [-3.675,-7.389])casing(b,f,u,2.303,.286,1.108,2.277,green)
  for(const d of [-1,1])f.box(-2.278+d*.539,.885,4.389,.081,1.813,.093,iron)
  f.box(-2.278,1.135,4.389,1.028,1.331,.113,white,5)
  labels.add(f,-2.278,1.261,4.455,1.012,.56,'North Borden')
  labels.add(f,-2.278,.672,4.455,1.012,.184,'563 Spadina','street')
}
const bronze=0x3a3229

function innerFront(b){
  const f=wall(b,-442.6,27.4,-435,35.65)
  const g=wall(b,-436.8,37.3,-431.6,42.9)
  for(const [face,n] of [[f,3],[g,2]]){
    masonryPanel(face,14.976)
    cap(face)
    const w=face.w/n
    for(let j=0;j<n;j++){
      const u=(.5+j-.5*n)*w
      if(face===g)roundWindow(b,face,u,.227,1.503)
      for(let k=0;k<2;k++)casing(b,face,u,6.911+k*3.583,.177,1.461,2.279,green,j===k)
    }
    for(let j=0;j<=n;j++){
      const x=(j-n*.5)*w
      face.box(x,8.689,.123,.354,7.122,.273,red,3)
      face.box(x,12.121,.146,.477,.337,.358,brick,3)
    }
  }
  // Close the angled returns. The upper wall of the central bay is
  // almost three metres back from the face of the open arcade.
  for(const side of [
    wall(b,-445.25,29.75,-442.6,27.4),
    wall(b,-435,35.65,-436.8,37.3),
    wall(b,-431.6,42.9,-432.3,43.55),
  ]){
    masonryPanel(side,14.948)
    cap(side)
  }
  for(let i=0;i<8;i++){
    const u=(i-3.5)*g.w/8
    g.post(u,5.119,.232,.069,.599,burnt,.082,6,3)
  }
  g.box(0,5.613,.189,g.w,.16,.271,red,3)
}


function connector(b){
  // This bent gallery in the survey starts at 3.5 m above the service
  // drive. Follow each segment independently to keep the curve walkable.
  const edges=[
    [[-426.55,49.65],[-425.4,50.9],[-423.65,53.15],[-422.15,55.55],[-421.35,57.1],[-420.4,59.4],[-419.95,60.75]],
    [[-415.05,59.7],[-416.8,56.05],[-418.25,53.7],[-420.3,50.85],[-421.75,49.15],[-423.4,47.65]],
  ]
  for(const [i,pts] of edges.entries())for(let k=1;k<pts.length;k++){
    const f=wall(b,...pts[k-1],...pts[k])
    panel(f,0,4.757,.024,f.w+.07,2.532,brick,3)
    f.box(0,3.628,.068,f.w+.137,.192,.226,0x70423a)
    f.box(0,5.793,.069,f.w+.136,.151,.271,0x4a6154)
    f.box(0,5.978,.14,f.w+.199,.189,.405,pewter)
    if(i===0&&k===3 || i===1&&k===3) {
      light(b,f,0,4.606,.108,2.186,1.086,3,2,zinc)
      f.box(0,4.017,.128,2.337,.107,.285,gold,5)
      arch(b,f,0,5.137,.138,1.069,.157,.144)
    } else if(k===1 || k===pts.length-1) {
      light(b,f,0,4.671,.102,.687,1.291,1,2,iron)
      f.box(0,3.982,.134,.886,.091,.273,buff,5)
    }
    for(let d=-1;d<=1;d++)f.box(d*f.w*.31,5.684,.159,.123,.267,.279,0x496456)
  }
}

function dairyYard(b) {
  for(const [x,z,X,Z,n] of [
    [-420.2,16.85,-441.8,16.75,7],
    [-399,16.95,-416.75,16.85,6],
    [-423.3,46,-399.2,46.15,8]
  ]){
    const f=wall(b,x,z,X,Z)
    cap(f,true,true)
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      for(let k=0;k<2;k++){
        const y=2.534+k*3.784
        light(b,f,u,y,.117,2.274,2.284,3,4,green)
        f.box(u,y-1.249,.124,2.49,.129,.335,buff,5)
      }
    }
  }
  const f=frame(b,-410.911,31.18,-.007)
  f.box(0,9.471,0,22.696,1.106,11.841,red,3)
  for(const d of [-1,1]){
    const x=11.69,t=6.124*d
    const a=[-x,9.973,t],c=[x,9.973,t],p=[-x,11.982,0],q=[x,11.982,0]
    if(d>0)f.quad(a,c,q,p,0xac5c45)
    else f.quad(c,a,p,q,0xac5c45)
    f.line(a,c,.073,zinc)
    f.tri([d*x,9.927,6.123*d],[x*d,9.927,-6.123*d],[x*d,11.982,0],brick,3)
    for(let i=-11;i<=11;i++)f.line([i,11.963,0],[i,9.981,t],.027,0x884338,.027,4)
  }
}
export function northBorden(b,labels){
  turret(b,wall(b,-450.65,23.9,-445.25,29.75),0)
  turret(b,wall(b,-432.3,43.55,-426.55,49.65),1)
  const north=wall(b,-444.9,17.1,-450.55,22.75)
  masonryPanel(north,14.967)
  cap(north)
  for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)casing(b,north,j*north.w*.291,3.078+i*3.667,.172,1.214,2.063)
  const south=wall(b,-425.35,49.65,-423.3,47.6)
  masonryPanel(south,14.993)
  cap(south)
  for(let j=0;j<2;j++)casing(b,south,0,6.921+3.508*j,.154,1.176,2.169)
  const wing=wall(b,-423.3,47.6,-423.25,39.8)
  masonryPanel(wing,14.993)
  cap(wing)
  for(let i of [-1,1])casing(b,wing,i*1.782,11.237,.149,1.211,2.188)
  innerFront(b)
  portico(b,labels)
  dairyYard(b)
  connector(b)
}


// In contrast to the round brick shafts of North Borden, the southern
// creamery has square rusticated piers, tripartite windows and a ribbed
// copper-coloured band that wraps around the end pavilions.
function southStreet(b,f,n,end=false,low=true){
  masonryPanel(f,14.99)
  cap(f,end)
  const pitch=f.w/n
  f.box(0,2.273,.052,f.w+.197,4.783,.198,brown,5)
  for(let k=1;k<=9;k++)panel(f,0,.487*k,.157,f.w,.025,0x432f27)
  f.box(0,4.697,.148,f.w+.161,.215,.343,red,3)
  f.box(0,5.127,.163,f.w+.144,.097,.369,burnt,3)
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*pitch, w=Math.min(2.932,pitch*.632)
    if(low){
      roundWindow(b,f,u,.296,w*.5,.926,2.794)
      if(end){
        f.box(u+.372,2.61,.503,.627,.442,.36,white)
        panel(f,u+.384,2.607,.697,.519,.304,zinc)
      }
    }
    for(let j=0;j<2;j++){
      const y=6.876+j*3.519
      light(b,f,u,y,.141,w,2.312,1,2,green)
      f.box(u,y-1.212,.186,w+.421,.156,.38,gold,5)
      f.box(u,y+1.265,.152,w+.506,.192,.288,red,3)
      for(const d of [-1,1]){
        f.box(u+d*(w*.5+.082),y,.139,.156,2.469,.226,burnt,3)
        f.box(u+d*w*.219,y,.191,.141,2.387,.232,buff,5)
        panel(f,u+d*w*.351,y+.267,.201,w*.246,.081,green)
      }
      if(((2*i+j+n)%4)===0){
        f.box(u,y-.883,.28,.642,.488,.403,white)
        panel(f,u,y-.879,.487,.531,.381,zinc)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const x=(i-.5*n)*pitch
    f.box(x,8.78,.107,.407,7.09,.277,brick,3)
    f.box(x,11.898,.141,.534,.567,.283,red,3)
    f.box(x,13.792,.088,.441,2.257,.369,brick,3)
    f.box(x,14.028,.233,.488,1.209,.165,copper)
  }
}

function sbEntrance(b,labels){
  const s=bordenSouth,y=s.h
  const f=frame(b,s.x,s.z,s.a)
  const face=wall(b,-411.55,86.9,-405.25,87.1)
  southStreet(b,face,1,true,false)
  apron(f,0,s.length-.044,s.w,2.275)
  f.box(0,2.421,.154,3.663,3.636,.183,red,3)
  f.box(0,2.479,.221,2.876,3.341,.221,bronze)
  glassEntry(f,0,y,.333,2.137,2,{frame:green,h:2.356,glass:0x253038})
  f.box(0,3.612,.384,2.497,.818,.127,green)
  panel(f,0,3.618,.455,2.292,.619,0x30444a,14)
  f.box(0,4.255,.408,3.94,.214,.691,rough,5)
  f.box(0,3.647,1.188,3.659,.151,2.249,0x43463f)
  f.box(0,3.687,2.243,3.737,.468,.139,green)
  labels.add(f,0,3.691,2.317,2.674,.416,'South Borden')
  for(const d of [-1,1]){
    const u=d*1.533
    f.box(u,2.472,.371,.281,3.366,.558,brown,5)
    f.box(u,3.654,1.239,.139,.254,2.284,pewter)
    f.line([u,3.706,.491],[u,3.468,2.242],.065,iron)
    f.box(u*.618,3.522,1.307,.419,.084,.285,0xffebbd,6)
    f.post(u,y-.027,1.791,.034,1.009,iron)
    f.line([u,y+.967,.214],[u,y+.967,1.839],.043,iron)
    f.line([u,y+.967,1.817],[u,1.077,3.461],.043,iron)
    for(let i=0;i<5;i++){
      f.post(u,y-.079-i*s.rise,2.022+i*.322,.031,1.006,iron)
    }
    f.box(d*1.802,.342,.953,.581,.724,1.955,rough,2)
  }
  f.box(2.477,1.744,.326,.949,1.159,.163,white,5)
  labels.add(f,2.477,1.844,.416,.927,.398,'U of T Free Store')
  labels.add(f,2.477,1.487,.416,.927,.228,'487 Spadina','street')
}

function yardPaving(b){
  // The service lane widens under the curved bridge into a continuous
  // loading yard. The road layer only follows its narrow centreline.
  const asphalt=0x797875
  const yard=(a,c,d,e,tone=asphalt)=>b.quad(...[a,c,d,e].map(([x,z])=>[x,.119,z]),tone,tone===asphalt?5:15)
  const p=[-423.364,45.971],q=[-389.164,46.129],r=[-386.472,60.588],s=[-420.891,60.407]
  yard(s,r,q,p)
  yard(s,p,[-426.023,49.308],[-426.531,55.912])
  // A short bevel meets the lower asphalt at Spadina and the sidewalk
  // at Ursula Franklin, leaving no open underside at a grass verge.
  b.quad([-427.41,.019,55.988],[-426.531,.119,55.912],[-426.023,.119,49.308],[-426.86,.019,49.539],asphalt,5)
  b.quad([-426.531,0,55.912],[-420.891,0,60.407],[-420.891,.119,60.407],[-426.531,.119,55.912],asphalt,5)
  // A secondary entrance from Ursula Franklin runs between SB and
  // Earth Sciences. Respect the bend in the wall of the latter.
  const a=[-393.86,60.55],c=[-394.055,86.554],d=[-387.011,86.53]
  yard(c,d,[-386.937,72.989],[-393.952,72.995])
  yard([-393.952,72.995],[-386.937,72.989],[-384.917,69.16],[-393.923,69.13])
  yard([-393.923,69.13],[-384.917,69.16],r,a)
  yard([-405.923,91.691],[-387.033,91.722],d,[-405.932,86.302],0xa79d8c)
  b.quad([-405.923,.02,91.691],[-387.033,.02,91.722],[-387.033,.119,91.722],[-405.923,.119,91.691],0x9f9380,5)
  b.quad([-405.932,.011,86.302],[-405.923,.011,91.691],[-405.923,.119,91.691],[-405.932,.119,86.302],0x9f9380,5)
  // Keep a clear turning aisle along the south edge of the marked bays.
  for(let j=0;j<=5;j++){
    const x=-415.143+2.649*j
    b.stripe(x,46.516,x-.048,50.477,.079,.126,0xd3cec0)
  }
  b.stripe(-415.177,50.477,-401.946,50.477,.081,.126,0xd3cec0)
  for(let i=0;i<2;i++){
    const x=-399.78+i*3.113
    b.box(x,.126,56.834,.483,.015,.784,iron)
    for(let j=-2;j<=2;j++)b.box(x,.135,56.834+.149*j,.437,.009,.044,zinc)
  }
}

function dock(b) {
  yardPaving(b)
  const f=wall(b,-393.8,60.5,-414.9,60.35)
  const x=2.359
  f.box(x,.543,1.193,16.176,1.134,2.621,rough,5)
  f.box(x,1.093,1.324,16.346,.177,2.524,zinc)
  for(let i=-2;i<=2;i++){
    const u=i*3.859+.753
    f.box(u,5.996,.117,.307,12.143,.266,brick,3)
    for(let j=0;j<2;j++)casing(b,f,u+1.767,6.921+j*3.342,.173,1.406,2.169)
  }
  for(let u of [-3.46,4.76,8.654]){
    glassEntry(f,u,1.19,.159,1.735,2,{frame:green,h:2.519})
    f.box(u,3.924,.114,2.114,.241,.273,burnt,3)
  }
  for(let i=-1;i<=1;i+=2){
    f.box(1.256,4.913+(i+1)*1.686,1.119,7.765,.134,1.417,iron)
    const h=4.988+(i+1)*1.686
    for(let j=0;j<=9;j++)f.post(-2.416+j*.819,h,1.741,.024,.973,iron)
    for(let k=1;k<=2;k++)f.line([-2.416,h+.48*k,1.741],[4.956,h+.48*k,1.741],.031,iron)
    for(let j=0;j<16;j++){
      const y=1.316+(i+1)*1.739+j*.222,u=1.213+i*(2.875-j*.361)
      f.box(u,y,1.091,.37,.069,1.162,iron)
      if(j%3===0)f.post(u,y-.024,1.609,.026,1.092,iron)
    }
    for(let v of [.589,1.605]){
      f.line([1.213+i*2.849,1.302+(i+1)*1.739,v],[1.213-i*2.548,4.719+(i+1)*1.739,v],.093,iron,.093,4)
      f.line([1.213+i*2.849,2.316+(i+1)*1.739,v],[1.213-i*2.548,5.723+(i+1)*1.739,v],.036,iron)
    }
  }
  for(let u of [-5.512,6.26,9.97]){
    f.post(u,1.11,2.305,.091,1.054,0xc99633)
    f.post(u,1.989,2.305,.098,.111,iron)
  }
  cap(f)
}
function backstage(b){
  const f=wall(b,-394,86.55,-393.8,60.5)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*3.194
    for(let j=0;j<3;j++)casing(b,f,u,2.89+3.881*j,.139,1.244,2.076,green,(i+3*j)%6===0)
  }
  cap(f)
  const z=frame(b,-405.69,65.191,-.008)
  z.box(0,15.963,0,4.831,2.217,2.951,brick,3)
  z.box(0,17.109,0,5.072,.181,3.147,iron)
}

export function southBorden(b,labels){
  const west=[
    [-420.55,61.8,-419.3,67.8,1],
    [-418.4,67.7,-415.9,79.6,2],
    [-416.7,79.8,-415.5,85.9,1],
  ]
  for(const [x,z,X,Z,n] of west)southStreet(b,wall(b,x,z,X,Z),n,n===1)
  southStreet(b,wall(b,-414.7,86.2,-411.55,86.25),1)
  southStreet(b,wall(b,-405.2,86.35,-394,86.55),3)
  for(const q of [
    [-419.3,67.8,-418.4,67.7],
    [-415.9,79.6,-416.7,79.8],
    [-415.5,85.9,-414.7,85.9],
    [-411.55,86.25,-411.55,86.9],
    [-405.25,87.1,-405.2,86.35],
    [-415.05,59.7,-419.95,60.75],
  ])cap(wall(b,...q))
  const shoulder=wall(b,-415.05,59.7,-419.95,60.75)
  for(let j of [0,1])casing(b,shoulder,0,6.897+3.421*j,.177,1.182,2.229)
  sbEntrance(b,labels)
  dock(b)
  backstage(b)
}
