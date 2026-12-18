import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { annex, annexNorth } from './south-access.js'
import { wall, apron, light, iron, lobby } from './south-trim.js'
import { fanlight } from './south-rosebrugh.js'

const brick=0x9c896f, lintel=0xd5c6ae, cornice=0x658882, steel=0x413f36

function vestibule(b,labels) {
  const {x,z,a,h}=annex, f=frame(b,x,z,a)
  const faces=[wall(b,-71.75,220.45,-70.15,219.55),f,wall(b,-70,216.9,-71.65,216)]
  f.w=2.654
  for(const side of faces){
    side.box(0,4.134,.054,side.w+.037,1.306,.238,0x6e6053,5)
    side.box(0,3.491,.099,side.w+.171,.124,.397,0x493c33)
    side.box(0,4.705,.127,side.w+.171,.185,.431,0x776854,5)
    side.box(0,4.829,.169,side.w+.188,.076,.526,cornice,8)
    side.box(0,7.831,.048,side.w+.036,.375,.227,lintel,5)
    side.box(0,9.204,.067,side.w+.122,.133,.236,brick,7)
    side.box(0,9.364,.079,side.w+.163,.091,.349,cornice,8)
    light(b,side,0,6.207,.096,side.w-.418,2.516,side===f?5:3,4,steel)
    panel(side,0,6.837,.161,side.w-.381,.128,steel)
    if(side===f)continue
    light(b,side,0,2.356,.073,side.w-.493,1.811,2,3,steel)
    side.box(0,1.408,.077,side.w-.193,.097,.263,lintel,5)
  }
  f.box(0,8.943,.082,.847,1.392,.265,0x85725d,5)
  f.box(0,9.592,.113,.989,.131,.338,cornice,8)
  glassEntry(f,0,h,.11,1.553,1,{frame:0x433323,glass:0x2a2926,h:2.28})
  panel(f,0,3.089,.113,1.556,.486,0x283033,14)
  for(let d of [-1,1]){
    const u=d*.968
    f.box(u,1.931,.122,.301,3.126,.367,0x94826d,5)
    f.box(u,.434,.147,.411,.872,.463,0x746557,5)
    f.box(u,3.305,.158,.391,.184,.476,0x625343,5)
    f.box(u,4.082,.152,.291,1.226,.478,0x514338,5)
    f.box(u,4.571,.193,.353,.129,.494,0x5f5041,5)
    for(let j=0;j<3;j++)f.post(u-.089+j*.089,3.655,.398,.031,.801,0x705f4d,.032,5)
    for(const [v,y] of [[.187,h],[.929,h],[1.726,.201]])f.post(d*.931,y-.037,v,.037,v<1?.919:.864,iron,.037)
    f.line([d*.931,h+.88,.177],[d*.931,h+.88,.944],.038,iron)
    f.line([d*.931,h+.88,.931],[d*.931,.937,1.914],.038,iron)
  }
  f.box(0,4.126,.203,1.689,.859,.06,0x112e4f)
  labels.add(f,0,4.311,.237,1.648,.359,'Engineering Annex')
  labels.add(f,0,3.894,.238,1.648,.315,'11 King’s College Road','street')
  apron(f,0,annex.length-.023,2.014,1.649)
}

function elevation(b,f,n,north=false,east=false){
  const interval=f.w/n
  f.box(0,.338,.029,f.w,.459,.197,0x877a6a,5)
  f.box(0,4.118,.062,f.w,.177,.227,brick,7)
  f.box(0,8.174,.041,f.w,.138,.277,lintel,5)
  f.box(0,12.941,.039,f.w+.119,.178,.284,brick,7)
  f.box(0,13.318,.039,f.w+.141,.193,.304,0x887456,7)
  f.box(0,13.468,.086,f.w+.197,.075,.346,cornice,8)
  const count=Math.ceil(f.w/.583)
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*f.w/count
    f.box(x,12.76,.051,.233,.449,.205,brick,7)
    f.box(x,12.335,.027,.109,.449,.154,brick,7)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*interval
    if(i>0){
      const u=x-interval*.5
      f.box(u,6.213,.025,.583,12.283,.156,brick,7)
      for(const y of [7.712,11.979])f.box(u,y,.046,.616,.251,.207,lintel,5)
    }
    const entry=east&&i===n-1
    if(!entry){
      const width=interval-1.851
      light(b,f,x,6.143,.082,width,2.387,7,4,iron)
      f.box(x,4.871,.077,width+.212,.177,.219,lintel,5)
      f.box(x,7.487,.051,width+.091,.191,.177,brick,7)
      for(let j=-1;j<=1;j++){
        const u=x+j*1.555
        if(north&&Math.abs(u+1.677)<1.519)continue
        light(b,f,u,2.229,.063,1.142,2.372,3,5,steel)
        f.box(u,1.003,.07,1.327,.114,.27,lintel,5)
      }
    }
    for(let j=-1;j<=1;j++){
      const u=x+j*1.637
      light(b,f,u,9.584,.087,1.147,2.291,3,4,0xabb1a7)
      fanlight(f,u,10.73,.119,.571,0xc5c2b7)
      for(let d of [-1,1])panel(f,u+d*.571,9.575,.157,.052,2.336,0xc5c2b7)
    }
  }
}

export function engineeringAnnex(b,labels) {
  elevation(b,wall(b,-71.75,233.7,-71.65,214.15),3,false,true)
  elevation(b,wall(b,-71.65,214.15,-103.55,214.05),5,true)
  elevation(b,wall(b,-103.75,233.65,-71.75,233.7),5)
  const service=wall(b,-109.5,214.05,-109.55,233.65)
  for(let i=0;i<5;i++)light(b,service,(i-2)*3.544,2.677,.053,2.658,2.612,4,4)
  service.box(0,4.953,.079,service.w,.154,.284,cornice,8)
  vestibule(b,labels)
  const f=frame(b,annexNorth.x,annexNorth.z,annexNorth.a)
  apron(f,0,0,2.853,5.993)
  lobby(f,1.807,2.336,2,steel)
  f.box(0,3.644,.192,2.864,.213,.69,lintel,5)
  labels.add(f,0,3.334,.183,1.959,.404,'Engineering Annex')
}
