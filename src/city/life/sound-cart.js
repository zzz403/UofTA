import * as T from 'three'
import {TAU,frame} from '../geometry.js'
import {contact,oval} from './shape.js'
import {actor,sub,part,personShadow,silhouette,graphite,black,steel,ivory,amber,glow,diode} from './street-art.js'
import {bobBeat} from './circle.js'
const turquoise=0x29e8bb, pink=0xfc528a, red=0xc93123, navy=0x14293d

function longboard(b){
 const f=frame(b,0,0)
 f.box(0,.133,0,.313,.035,.908,0xe4ab62)
 f.box(0,.154,0,.31,.011,.912,black)
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
    f.box(0,.136+i*i*.0016,s*(.471+i*.029),.3-i*.031,.037,.034,0xb47549)
    f.box(0,.159+i*i*.0016,s*(.471+i*.029),.298-i*.031,.01,.034,black)
  }
  f.box(0,.146,s*.605,.145,.032,.018,s===1?ivory:red,glow)
  f.box(s*.144,.161,0,.008,.004,.926,turquoise)
  f.box(0,.084,s*.396,.126,.066,.094,graphite)
  f.line([-.177,.057,s*.402],[.177,.057,s*.402],.015,steel,.015,10)
  for(const j of [-1,1])for(const k of [-1,1])f.post(j*.042,.156,s*.398+k*.032,.005,.007,steel)
  f.line([s*.079,.054,-.343],[s*.135,.054,-.343],.038,graphite,.038,12)
  f.line([s*.107,.054,-.343],[s*.117,.054,-.343],.039,amber,.039,12)
 }
 f.box(0,.08,0,.221,.091,.556,graphite)
 for(let j=-5;j<=5;j++)f.box(0,.064,j*.044,.227,.053,.026,black)
 for(let j=0;j<3;j++)f.box(0,.164,-.068+j*.062,.135,.002,.034,turquoise,0,-.24)
}
function rollers(b,r,d,axle,board){
 const f=frame(b,0,0)
 for(const s of [-1,1]){
   const X=s*axle
   for(const [side,radius,col] of [[0,r,board?0xeb9345:black],[.004,r*.7,graphite],[.008,r*.52,board?black:steel],[.012,r*.28,black],[.017,r*.17,steel]]){
    const x=X+s*side
    f.line([x-s*(side?.008:d),0,0],[x,0,0],radius,col,radius,18)
   }
   for(let i=0;i<5;i++){
    const angle=TAU*i/5
    f.line([X+.011*s,0,0],[X+.011*s,r*.56*Math.cos(angle),r*.56*Math.sin(angle)],r*.05,board?steel:black,r*.102)
   }
 }
}
function soundBox(f,side){
 f.box(0,0,0,.641,.419,.047,black)
 for(const s of [-1,1]){
   const x=s*.155
   for(const [d,r,c] of [[.024,.142,graphite],[.03,.125,black],[.039,.104,0x343a40],[.048,.055,black]]){
     f.line([x,0,d-.014],[x,0,d],r,c,r*.95,24)
   }
   for(let i=0;i<24;i++){
     const p=j=>[x+.117*Math.cos(TAU*j/24),.117*Math.sin(TAU*j/24),.045]
     f.line(p(i),p(i+.91),.006,i%12<4?pink:turquoise,.006,5,diode)
   }
 }
 for(let j=0;j<9;j++)f.box(0,.024-j*.014,.032,.039,.008,.014,j<5?turquoise:amber,diode)
 for(const s of [-1,1])f.box(0,s*.169,.031,.087,.009,.012,steel)
}
function wagon(b){
 const f=frame(b,0,0)
 f.box(0,.231,0,.63,.08,.844,graphite)
 f.box(0,.367,0,.59,.203,.796,amber)
 f.box(0,.561,-.027,.601,.491,.728,navy)
 f.box(0,.829,-.027,.621,.054,.769,black)
 f.box(0,.861,-.069,.42,.027,.355,steel)
 f.post(0,.87,-.05,.148,.021,black,.148,20)
 f.post(0,.887,-.05,.054,.008,pink)
 for(let i=0;i<6;i++)f.post(-.22+i*.088,.858,.232,.017,.056,i%2?turquoise:ivory,.014,10,diode)
 for(const s of [-1,1]){
  const side=f.local(s*.309,.61,-.017,s*Math.PI/2)
  soundBox(side)
  f.line([-.315,.115,s*.305],[.315,.115,s*.305],.029,black)
  for(const j of [-1,1]){
    f.line([s*.272,.111,j*.306],[s*.255,.281,j*.291],.023,steel)
    f.post(s*.302,.23,j*.392,.022,.623,black)
    f.post(s*.302,.84,j*.392,.027,.03,amber)
  }
  f.box(s*.318,.32,0,.039,.132,.826,amber)
  f.box(s*.321,.389,0,.043,.016,.858,ivory)
  for(let j=0;j<7;j++)side.box(-.26+j*.087,-.284,.036,.044,.055,.011,j%2?ivory:red)
  f.box(0,.31,s*.401,.647,.155,.045,amber)
  f.box(s*.233,.31,-.428,.091,.046,.016,red,glow)
 }
 soundBox(f.local(0,.607,-.386,Math.PI))
 // Telescopic aerial and a small two-colour pennant.
 f.post(.246,.466,.329,.009,.956,steel,.005)
 f.tri([.246,1.419,.329],[.246,1.25,.329],[.246,1.3,-.028],pink,diode)
 f.tri([.244,1.367,.328],[.244,1.315,.328],[.244,1.33,.188],ivory)
 f.post(.246,1.41,.329,.017,.02,amber)
}
function headphones(b) {
 const f=frame(b,0,0)
 for(const s of [-1,1]){
  f.line([s*.078,.077,-.004],[s*.13,.077,-.004],.056,graphite,.047,16)
  f.line([s*.13,.077,-.004],[s*.134,.077,-.004],.038,turquoise,.035,16,diode)
  f.line([s*.134,.077,-.004],[s*.139,.077,-.004],.025,black,.024,12)
  f.line([s*.109,.099,0],[s*.078,.209,0],.013,graphite)
  f.line([s*.078,.209,0],[0,.235,0],.014,graphite)
 }
}
function rumbleSeat(b){
 const f=frame(b,0,0)
 f.box(0,.223,0,.739,.075,1.037,black)
 f.box(0,.321,0,.746,.152,1.013,red)
 f.box(-.104,.417,0,.49,.089,.827,navy)
 f.box(-.316,.576,0,.096,.482,.917,red)
 f.box(-.255,.606,0,.077,.371,.793,graphite)
 f.box(.411,.093,0,.193,.036,.601,graphite)
 for(const s of [-1,1]){
   f.line([-.432,.125,s*.371],[.431,.125,s*.371],.034,black)
   f.line([.349,.239,s*.278],[.473,.102,s*.278],.016,steel)
   f.box(-.013,.421,s*.479,.729,.34,.052,red)
   f.box(-.004,.351,s*.514,.722,.037,.014,ivory)
   f.box(.001,.443,s*.51,.23,.09,.016,amber,glow)
   f.line([-.361,.61,s*.453],[.353,.61,s*.453],.023,steel)
   f.line([-.329,.34,s*.459],[-.329,.812,s*.459],.026,steel)
   f.line([.311,.28,s*.451],[.311,.61,s*.451],.026,steel)
   f.line([-.329,.809,s*.46],[-.329,.809,0],.03,steel)
   f.box(.38,.331,s*.357,.017,.048,.129,ivory)
   f.box(.385,.278,s*.357,.023,.03,.115,turquoise,diode)
   f.box(-.375,.52,s*.323,.038,.101,.09,turquoise,diode)
   f.line([-.254,.21,s*.408],[.254,.21,s*.408],.028,black)
 }
 f.box(-.377,.494,0,.025,.21,.432,ivory)
 for(let i=0;i<11;i++)f.box(-.398,.494,-.18+i*.036,.02,.052+.115*Math.abs(Math.sin(77*i)),.024,i%2?red:navy)
}
export function parade(root,shadows,material){
 const board=sub(root,'Electric longboard'),cart=sub(root,'Circle Radio • rolling sound system')
 const deck=part(board,material,'Honey maple deck and hub motors',longboard)
 const box=part(cart,material,'Two channel PA and turntable',wagon)
 const caboose=sub(root,'Circle Radio • passenger wagon')
 const seat=part(caboose,material,'Red steel wagon and footrest',rumbleSeat)
 const friend=actor(caboose,material,17,{name:'The passenger',plain:true,jacket:0x50b4ac,face:0xd7976e,cut:0x301b17,boot:0xfff5e2,pants:0x253658})
 friend.mesh.rotation.y=Math.PI/2
 friend.mesh.position.set(-.073,-.312,0)
 part(friend.head,material,'Passenger headphones',headphones)
 const link=part(root,material,'Rear articulated hitch',b=>{
    b.rod([0,0,0],[0,0,1],.026,graphite,.026,10)
    for(const z of [.07,.93])oval(b,[0,0,z],[.054,.045,.087],steel)
    b.rod([0,0,.25],[0,0,.73],.029,amber,.029,10)
 })
 const wheels=[]
 for(const s of [-1,1]){
   const small=part(board,material,'Urethane wheels',b=>rollers(b,.056,.052,.193,true))
   small.position.set(0,.057,s*.402)
   const back=part(cart,material,'Trailer wheels',b=>rollers(b,.114,.074,.349,false))
   back.position.set(0,.115,s*.305)
   const rear=part(caboose,material,'Wagon wheels',b=>rollers(b,.123,.069,.449,false))
   rear.position.set(0,.124,s*.371)
   wheels.push({small,back,rear})
 }
 const rider=actor(board,material,0,{name:'Circle DJ',jacket:0xd95223,pack:0x183d45,face:0xba8055,pants:0x243141})
 const cans=part(rider.head,material,'On air',headphones)
 const {mesh,left,right,head,chest}=rider
 mesh.position.y=.134
 mesh.rotation.y=1.38
 // Weight over the trucks. Both feet stay on the deck during the head nod.
 left.leg.rotation.set(-.265,0,.209)
 right.leg.rotation.set(-.263,-.22,-.246)
 left.knee.rotation.x=.483
 right.knee.rotation.x=.44
 left.arm.rotation.set(.05,0,.264)
 left.elbow.rotation.set(-.48,0,.26)
 const tow=part(root,material,'Trailer grip',b=>{
   b.rod([0,0,0],[0,0,1],.013,graphite,.012,7)
   b.rod([0,0,.021],[0,0,.198],.019,amber,.019,9)
   b.rod([0,0,.89],[0,0,.987],.017,steel,.017)
   oval(b,[0,0,.976],[.028,.029,.019],graphite)
 })
 const end=new T.Vector3()
 const shade=contact(root,4,.87)
 const rearShadow=silhouette(shadows,seat),friendShadow=personShadow(shadows,friend.mesh)
 const boardShadow=silhouette(shadows,deck), cartShadow=silhouette(shadows,box),human=personShadow(shadows,mesh)
 return (dj,x,z,economy)=>{
   const p=dj.board,q=dj.cart,t=dj.time
   const dist=Math.hypot(p.x-x,p.z-z), show=dist<(economy?84:127)
   const close=dist<(economy?23:38),near=dist<41
   const r=dj.passenger
   board.visible=cart.visible=caboose.visible=link.visible=show
   tow.visible=show&&dist<67
   shade.reset()
   if(show){
     const groove=Math.cos(TAU*bobBeat(t)),wave=Math.sin(Math.PI*dj.board.wave/1.76)
     material.userData.pulse.value=Math.exp(-6.4*bobBeat(t))
     board.position.set(p.x,.057,p.z)
     cart.position.set(q.x,.058,q.z)
     caboose.position.set(r.x,.057,r.z)
     caboose.rotation.y=r.yaw
     link.position.set(q.x-.384*Math.sin(q.yaw),.293,q.z-.384*Math.cos(q.yaw))
     end.set(r.x+.506*Math.sin(r.yaw),.289,r.z+.506*Math.cos(r.yaw))
     link.scale.z=link.position.distanceTo(end)
     link.lookAt(end)
     friend.lod(!close)
     const swing=Math.sin(TAU*t*106/120)
     const glance=Math.atan2(x-r.x,z-r.z)-r.yaw-Math.PI/2
     friend.head.rotation.set(.112+.129*groove,dist<12?Math.sin(glance)*.71:-.31+.136*swing,.103*swing)
     friend.chest.rotation.set(.042+.047*groove-.641*p.lean,-.13,.056*swing)
     for(const side of [-1,1]){
       const {leg,knee,arm,elbow}=side>0?friend.left:friend.right
       leg.rotation.set(-1.626,0,.095*side)
       knee.rotation.x=1.338+side*.292*swing
       const raised=side>0?wave:0
       arm.rotation.set(-.181-raised*.5,0,side*(.352+1.713*raised))
       elbow.rotation.set(-.37-raised*.34,0,side*(.114+raised*(.876+.541*Math.sin(t*19))))
     }
     board.rotation.y=p.yaw
     cart.rotation.y=q.yaw
     mesh.rotation.x=p.lean*.36
     chest.rotation.set(.129+.027*groove+p.lean,-.41-.06*groove,.088)
     head.rotation.set(.084+.127*groove,-.85-.14*Math.sin(t*1.22)+wave*.72,.074*Math.cos(2*t))
     right.arm.rotation.set(-.31+.19*groove-.77*wave,0,-.428-1.37*wave)
     right.elbow.rotation.set(-.67+.158*groove-.49*wave,0,-.3-.51*wave*Math.sin(t*17))
     rider.lod(!close)
     cans.visible=close
     for(const {small,back,rear} of wheels){
       small.rotation.x=p.roll
       back.rotation.x=q.roll
       rear.rotation.x=r.roll
     }
     if(tow.visible){
       tow.position.set(0,-.295,.148)
       left.elbow.localToWorld(tow.position)
       end.set(0,.29,.423)
       cart.localToWorld(end)
       tow.scale.z=tow.position.distanceTo(end)
       tow.lookAt(end)
     }
     if(dist<68){
       shade.add(p.x,.069,p.z,.39,1.01,p.yaw)
       shade.add(q.x,.067,q.z,.61,.82,q.yaw)
       shade.add(r.x,.067,r.z,.71,.923,r.yaw)
       shade.add(p.x,.069,p.z,.266,.676,p.yaw)
     }
   }
   shade.draw()
   boardShadow(near);cartShadow(near);human(near)
   rearShadow(near);friendShadow(near)
 }
}
