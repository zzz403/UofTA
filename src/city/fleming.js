import {frame,TAU} from './geometry.js'
import {sash,shade,arch,surround} from './masonry.js'
import {sfEntries} from './access.js'
import {panel} from './curtain.js'

const brick=0xc1a477, cut=0xc8c0b4, pale=0xd9d2c7, ash=0xa79d90, dark=0x564b44
const brass=0xc79e62, oak=0x674833
// The arc is fit to 19 ground section samples, not a complete cylinder.
// The flat ranges on either side stand about ten metres behind its nose.
const R=12.181, span=1.412
function arc(f,a,r=R){
  return f.local(r*Math.sin(a),0,r*Math.cos(a),a)
}
function drape(f,y,h,r,hex,tag=5,lip=.0,n=38){
  // Common angular boundaries on every course keep the projecting stone
  // rims joined even at the extreme ends. Top and soffit are visible too.
  const at=(j,y,d)=>[Math.sin(j)*d,y,Math.cos(j)*d]
  for(let i=0;i<n;i++){
    const a=span*(2*i/n-1),b=span*((2*i+2)/n-1)
    f.quad(at(a,y,r),at(b,y,r),at(b,y+h,r),at(a,y+h,r),hex,tag)
    if(lip>0)for(let k of [0,h]){
      const q=k+y
      f.quad(at(a,q,r-lip),at(b,q,r-lip),at(b,q,r),at(a,q,r),k===0?shade(hex,.742):hex,tag)
    }
  }
}
function ionic(f,x){
  f.box(x,7.509,.557,1.124,.334,1.132,ash,5)
  for(const [y,r,t,h,col] of [[7.674,.598,.61,.142,cut],[7.816,.57,.513,.175,pale],
    [7.988,.52,.49,.145,cut],[8.127,.476,.399,8.838,pale],[16.946,.453,.5,.149,cut],
    [17.074,.51,.597,.154,pale]])f.post(x,y,.571,r,h,col,t,14,5)
  for(let j=-5;j<=5;j++){
    const a=TAU*j/16,c=Math.sin(a),s=Math.cos(a)
    f.line([x+.476*c,8.196,.571+.476*s],[x+.402*c,16.892,.571+.402*s],.019,cut,.013,4)
  }
  f.box(x,17.274,.552,1.252,.201,1.144,cut,5)
  for(let j=0;j<2;j++){
    const sign=j===0?-1:1,u=x+sign*.479
    const point=(i,r)=>[u+Math.cos(i)*r*sign,17.132+Math.sin(i)*r,1.139]
    for(let k=0;k<12;k++) {
      const a=k*TAU/12,b=a+TAU/12
      f.tri([u,17.132,1.139],point(a,.198),point(b,.198),ash,5)
      const p=point(a,.22),q=point(b,.22)
      f.line(p,q,.041,pale,.041,4)
    }
    f.box(u,17.139,1.171,.123,.116,.066,pale,5)
    f.box(u,17.133,.574,.373,.407,1.106,cut,5)
  }
  f.box(x,17.423,.591,1.366,.139,1.272,pale,5)
}
function door(f,y,z,tall=false){
  const h=tall?2.763:3.314,w=tall?2.049:1.884
  f.box(0,y+h*.5,z+.063,w+.095,h+.15,.148,0x261b17)
  for(let sign of [-1,1]){
    const u=sign*w*.25
    f.box(u,y+h*.5,z+.153,w*.5-.042,h-.044,.084,oak,10)
    for(const [p,H] of tall?[[.6,.86],[1.847,1.317]]:[[.543,.716],[1.672,1.167],[2.759,.734]]){
      panel(f,u,y+p,z+.221,w*.5-.238,H,tall&&p>1?0x25303b:0x563c2c,tall&&p>1?1:10)
      surround(f,u,y+p,z+.236,w*.5-.241,H,.031,.036,0x72553a)
    }
    f.box(sign*.126,y+1.193,z+.224,.082,.373,.062,brass)
    f.post(sign*.126,y+1.051,z+.272,.023,.293,brass)
    f.box(u,y+.096,z+.205,w*.5-.139,.145,.028,brass)
  }
  surround(f,0,y+h*.5,z+.087,w,h,.117,.228,0x473e32)
  f.box(0,y+.028,z+.151,w+.253,.054,.324,ash,5)
}
function rotunda(f,labels){
  const ring=(...args)=>drape(f,...args)
  ring(.017,1.816,R+.103,ash,2,.163)
  ring(1.806,.162,R+.233,pale,5,.264)
  for(let j=0;j<8;j++){
    const y=1.968+j*.579
    ring(y,.549,R+(j%2)*.018+.057,j%3===2?0xbfb8ac:cut,5,.109)
    for(let k=-9;k<=9;k++){
      const a=(k+.5*(j%2))*.148
      const g=arc(f,a)
      g.box(0,y+.279,.061+(j%2)*.018,.014,.539,.009,ash,5)
    }
  }
  for(const [y,h,r,c,d] of [[6.54,.301,.162,ash,.274],[6.817,.337,.348,cut,.457],[7.151,.208,.591,pale,.692],[7.341,.146,.473,cut,.572],
   [17.313,.417,.394,cut,.468],[17.712,.192,.78,pale,.584],[17.904,.444,.598,ash,.649],[18.224,.313,1.171,cut,.622],[18.525,.181,1.32,pale,1.331],
   [19.898,.22,.184,pale,.26],[20.092,.097,.207,0x776a57,.413]])ring(y,h,R+r,c,5,d)
  for(let s of [-1,1])for(let a of [.325,.968]){
    const g=arc(f,s*a)
    g.box(0,7.278,.559,3.285,.33,1.25,pale,5)
    g.box(0,7.078,.409,3.267,.159,1.012,cut,5)
  }
  ring(7.435,9.966,R,brick,7)
  ring(18.666,1.312,R,brick,7)
  for(let i=-26;i<=26;i++){
    const g=arc(f,i*.05263)
    g.box(0,18.075,.802,.288,.29,.774,pale,5)
  }
  for(let sign of [-1,1])for(let a of [.325,.968])for(let u of [-.908,.908])ionic(arc(f,a*sign),u)
  for(let j=-2;j<=2;j++){
    const g=arc(f,j*.644)
    const frame=0xe5dacc
    sash(g,0,12.637,.06,1.831,4.72,{trim:frame,frame,vertical:3,horizontal:5})
    surround(g,0,12.79,.114,2.112,5.127,.222,.278,cut,5)
    g.box(0,15.578,.179,2.811,.367,.423,cut,5)
    g.box(0,15.818,.213,3.003,.151,.536,pale,5)
    g.box(0,10.071,.175,2.564,.177,.548,cut,5)
    sash(g,0,8.435,.073,.553,.871,{trim:ash,frame:dark,horizontal:1,vertical:2})
    if(Math.abs(j)===2)continue
    for(let s of [-1,1]){
      g.box(s*1.232,1.911,.191,.376,3.734,.413,pale,5)
      g.box(s*1.271,3.598,.278,.492,.441,.528,cut,5)
    }
    door(g,.067,.211)
    g.box(0,3.62,.249,2.921,.297,.562,cut,5)
    g.box(0,3.835,.289,3.348,.211,.753,pale,5)
    g.box(0,3.997,.299,3.486,.124,.822,cut,5)
    if(!j)labels.add(g,0,3.585,.568,2.078,.208,'Sandford Fleming','stone')
  }
}


function entrance(b,a,labels){
  const {x,z,h,d,pad,n,rise,length}=a
  const f=frame(b,x,z,a.a)
  const H=6.217
  for(let s of [-1,1]){
    const u=s*1.786
    f.box(u,h*.5+.116,pad*.5,.404,h+.226,pad+.334,ash,2)
    for(let i=0;i<n;i++){
      const L=pad+(i+.5)*d,Y=h-i*rise
      f.box(u,Y*.5+.09,L,.399,Y+.177,d+.013,ash,2)
    }
    f.line([u,h+.291,pad-.078],[u,.251,length+.035],.268,cut,.267,4,5)
    f.box(u,h+.272,pad*.51,.433,.157,pad+.224,pale,5)
    f.box(s*1.799,H*.5,.217,1.193,H,.756,cut,5)
    for(let j=0;j<9;j++)f.box(s*1.792,H*(j+.5)/9,.59,1.191,H/9-.023,.134,cut,5)
    f.box(s*1.42,3.458,.713,.386,4.763,.417,pale,5)
    f.box(s*1.42,5.717,.729,.512,.317,.55,ash,5)
    f.box(s*1.42,h+.218,.686,.493,.454,.532,ash,5)
  }
  f.box(0,5.941,.24,4.71,.648,.858,cut,5)
  f.box(0,6.399,.447,5.179,.27,1.26,pale,5)
  f.box(0,6.634,.373,4.993,.253,1.024,ash,5)
  f.box(0,5.191,.142,2.73,1.713,.304,0x322d26)
  sash(f,0,4.673,.51,2.166,1.198,{frame:dark,trim:dark,vertical:5,horizontal:3,sill:false})
  arch(f,0,5.012,.789,1.196,.506,.207,.474,pale,13,5)
  door(f,h,.559,true)
  labels.add(f,0,h+3.093,.705,2.221,.394,'Sandford Fleming Building','campus')
  f.box(0,h+3.096,.451,2.288,.442,.482,0x382c1d)
}
function ashlar(f,w,n){
  f.box(0,1.103,.041,w,2.168,.253,ash,2)
  for(let i=0;i<7;i++)f.box(0,2.448+i*.601,.079,w,.573,.233,cut,5)
  if(n)for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w
    sash(f,x,1.223,.23,1.336,1.135,{trim:ash,frame:0xe6d7c2,horizontal:2})
    sash(f,x,4.458,.223,1.397,2.156,{frame:pale,trim:ash,vertical:3})
  }
}
function flat(f,w,n,entry,top=20,bridge=false){
  const base=bridge?6.947:0
  f.box(0,(top+base)/2,-.037,w,top-base,.155,brick,7)
  if(!bridge)ashlar(f,w,0)
  for(const [y,h,d,col] of [[2.09,.209,.54,pale],[6.489,.213,.311,ash],[6.713,.316,.602,pale],
    [top-2.204,.188,.436,pale],[top-1.623,.372,.949,cut],[top-1.364,.169,1.141,pale],[top,.176,.512,ash]]){
    if(!bridge||y>6)f.box(0,y,d*.5-.046,w+.117,h,d+.193,col,5)
  }
  for(let j=0;j<n*4;j++)f.box(((j+.5)/(n*4)-.5)*w,top-2.018,.291,.304,.32,.634,pale,5)
  const tall=top>16
  for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w,open=Math.abs(x-entry)>3.066
    if(open&&!bridge){
      sash(f,x,1.223,.23,1.336,1.135,{trim:ash,frame:0xe6d7c2,horizontal:2})
      sash(f,x,4.458,.223,1.397,2.156,{frame:pale,trim:ash,vertical:3})
    }
    if(tall){
      for(const y of [9.641,14.261]){
        sash(f,x,y,.066,1.556,2.986,{frame:cut,trim:pale,vertical:3,horizontal:4})
        f.box(x,y+1.731,.149,1.936,.167,.32,cut,5)
      }
    }else{
      sash(f,x,top-3.658,.056,1.147,1.121,{frame:pale,trim:cut,vertical:3,horizontal:2})
      f.box(x-w/n*.5,(top+4.536)*.5,.119,.297,top-9.02,.274,cut,5)
    }
  }
}
export function fleming(b,labels){
  rotunda(frame(b,-32.31,174.49,Math.PI/2),labels)
  // Positive facade coordinates run towards the north.
  const side=(x,z)=>frame(b,x,z,Math.PI/2-.00347)
  flat(side(-30.256,157.36),10.59,3,4.428)
  flat(side(-30.361,198.373),24.071,6,3.897)
  const low=side(-30.193,143.472)
  low.box(0,10.302,-6.861,17.373,6.725,13.759,brick,7)
  flat(low,17.38,5,-9.459,13.64)
  // The upper corner spans the sidewalk, but the ground-floor facade
  // returns 3.65 m at Galbraith Road (city survey 723 at y=7.0).
  const north=low.local(8.69,0,-6.907,Math.PI*.5)
  flat(north,13.773,4,-15,13.64,true)
  ashlar(north.local(-4.731,0,0),4.303,1)
  ashlar(north.local(2.141,0,-3.65),9.494,3)
  ashlar(north.local(-2.58,0,-1.825,Math.PI/2),3.649,1)
  north.box(2.11,6.922,-1.826,9.522,.16,3.824,ash,2)
  for(let k=-1;k<=1;k++)north.box(2.11+2.734*k,6.815,-1.849,.561,.061,.307,0xf2d3a1,6)
  const west=north.local(6.919,0,-1.824,Math.PI/2)
  sash(west,0,9.988,.078,1.15,1.144,{frame:pale,trim:cut,vertical:3,horizontal:2})
  for(const item of sfEntries)entrance(b,item,labels)
}

