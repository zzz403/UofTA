import * as T from 'three'
import { play } from '../../sound.js'
import { t } from '../../language.js'
import { bindAction,guardPlaySurface } from '../../touch.js'
import { actor,sub,part,enamel,ivory,personShadow,graphite } from './street-art.js'
import { contact } from './shape.js'
import { vehicleShell } from './car-door.js'

const ease=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp
const stretch=(t,a,b)=>ease(t,a,b)
const PI=Math.PI
function handle(){
 play(741,.083,.143,0,216,'noise')
 play(184,.101,.18,.041,99,'triangle')
 play(421,.157,.057,.078,273)
}
function thump(){
 play(297,.149,.32,0,53,'triangle')
 play(675,.142,.27,0,125,'noise')
 play(112,.216,.22,.039,47)
 play(205,.14,.092,.067,142,'noise')
}
function ignition(){
 play(387,.237,.17,0,894,'noise')
 play(52,.394,.19,.037,139,'triangle')
 play(87,.426,.081,.106,48,'triangle')
}
const css=`
#hud.boarding #hints,#hud.boarding #bike-panel,#hud.boarding #touch,#hud.boarding #tuning,
#hud.boarding #notice,#hud.boarding #dot,#hud.boarding #reticle,#hud.boarding #bearing{display:none}
#skip-ride{position:absolute;right:var(--pad);bottom:max(5vh,env(safe-area-inset-bottom));
 border:1px solid #f8ffdf7a;background:#0b1724bf;color:#fffdeb;font-weight:600;
 padding:0 14px;border-radius:28px;min-height:44px;touch-action:none}
#skip-ride kbd{margin-right:9px}
@media(pointer:coarse){#skip-ride kbd{display:none}}
`
export function switchSeats(parent,shadows,enabled,onSeat){
 const root=sub(parent,'Curbside seat exchange')
 const mat=enamel(),shade=contact(parent,3,.97)
 const cars=new Map(),hero=actor(root,mat,0,{name:'Runner',jacket:0x183250,face:0xc28061,pants:0x202a3b,pack:0x1f3150})
 const guest=actor(root,mat,3,{name:'Driver with coffee',face:0xf3ba94,cut:0x50352a,plain:true,jacket:0xe9a436})
 const shadowHero=personShadow(shadows,hero.mesh)
 const shadowGuest=personShadow(shadows,guest.mesh)
 const cup=part(guest.right.elbow,mat,'Coffee to go',b=>{
   b.rod([0,-.061,0],[0,.084,0],.031,ivory,.047,14)
   b.rod([0,-.035,0],[0,.046,0],.036,0x9c3226,.044,14)
   b.rod([0,.081,0],[0,.099,0],.05,graphite,.048,14)
   b.rod([0,.098,0],[0,.101,0],.045,graphite,.0001,14)
 })
 cup.position.set(.031,-.313,.197)
 const sheets=[]
 for(let j=0;j<3;j++)sheets.push(part(root,mat,'Loose notes',b=>{
    b.box(0,.002,0,.162,.004,.216,ivory)
    for(let n=0;n<8;n++)b.box(-.007,.005,.081-.018*n,.125-.02*(n%3),.001,.006,n===0?0x8f263a:0x686e87)
 }))
 const hud=document.getElementById('hud'),skip=document.createElement('button')
 const style=document.createElement('style')
 style.textContent=css;document.head.append(style)
 skip.id='skip-ride';skip.hidden=true
 hud.append(skip)
 bindAction(skip,()=>{if(enabled())finish()})
 guardPlaySurface(skip,enabled)
 const eye=new T.Vector3(),target=new T.Vector3(),aim=new T.Quaternion(),basis=new T.Matrix4()
 const up=new T.Vector3(0,1,0)
 let car,occupied=false,active=false,age=0,linger=0,side=1,sit=0,end=0
 root.visible=false
 function start(source,wasOccupied,sideOfCar){
   if(car){car.root.visible=false;car.cast(false)}
   if(!cars.has(source.type))cars.set(source.type,vehicleShell(root,source.type,shadows))
   car=cars.get(source.type)
   car.root.visible=true;car.paint(source.paint)
   side=sideOfCar
   occupied=wasOccupied
   active=true
   age=linger=0
   sit=occupied?.92:.23
   end=sit+1.018
   root.visible=hero.mesh.visible=true
   guest.mesh.visible=occupied
   root.position.set(source.x,.036,source.z)
   root.rotation.y=source.yaw
   root.scale.x=side
   hud.classList.add('boarding')
   skip.innerHTML='<kbd>B</kbd>'+t('跳过','Skip')
   skip.hidden=false
   handle()
 }
 function close(){
    if(!car)return
    hud.classList.remove('boarding')
    skip.hidden=true
    active=false
    car.root.visible=hero.mesh.visible=false
    car.cast(false);shadowHero(false)
    for(const o of sheets)o.visible=false
 }
 function finish(){
   if(!active)return
   close()
   linger=occupied?4.62:0
   age=end
   thump();ignition()
   if(!linger)cancel()
   onSeat()
 }
 function cancel(){
    close()
    linger=0
    root.visible=false
    shade.reset();shade.draw()
    shadowGuest(false)
 }
 function step(dt){
    if(!active&&!linger)return
    const before=age
    age+=dt
    if(active){
      if(occupied&&before<.627&&age>=.627){
        // A startled chirp and the rustle of three pages, not an impact.
        play(349,.173,.086,0,567,'triangle')
        play(810,.126,.05,.078,831,'triangle')
        play(3140,.213,.097,.096,761,'noise')
      }
      if(age>=end)finish()
    }else{
      linger=Math.max(0,linger-dt)
      if(!linger)cancel()
    }
 }
 function guestPose(){
   const a=age,turn=stretch(a,.247,.605),pull=stretch(a,.507,.985),stagger=stretch(a,.827,1.327)
   const stand=stretch(a,.713,1.024),tilt=Math.sin(PI*pull)
   const fumble=Math.sin(PI*stagger),wave=Math.sin(a*17.56)
   const walk=stretch(a,2.47,4.77)
   const {mesh,left:L,right:R,head,chest}=guest
   // Preserve the takeaway through the entire shuffle. The other arm
   // flails once while both shoes come down in succession.
   mesh.position.set(.379+1.851*pull-.432*stagger+.461*walk,
     -.422*(1-stand)+.041*tilt+.034*fumble,
     .13-.19*pull-1.312*stagger-1.66*walk)
   mesh.rotation.y=turn*1.458-stagger*1.67+walk*3.42
   const swing=.34*Math.sin(a*8.44)*Math.sin(walk*PI)
   L.leg.rotation.set(-1.777*(1-stand)+.21*fumble+swing,0,.15*stand)
   R.leg.rotation.set(-1.839*(1-stand)-.311*fumble-swing,0,-.176*stand)
   L.knee.rotation.x=.9*(1-stand)+.43*fumble+Math.max(0,swing)
   R.knee.rotation.x=.936*(1-stand)+.343*tilt+Math.max(0,-swing)
   chest.rotation.set(.176-.442*tilt+.31*fumble,-.31*stagger,.25*fumble)
   head.rotation.set(-.097-.217*tilt+.091*Math.sin(a*12),.712*(1-turn)-.234*stagger, .16*wave*tilt)
   L.arm.rotation.set(-.735-.358*pull,0,.063+1.17*pull+.58*fumble+.177*wave*pull)
   L.elbow.rotation.set(-.35-.201*pull,0,.735*pull)
   R.arm.rotation.set(-.683-.357*tilt,0,-.128-.388*pull)
   R.elbow.rotation.x=-.419-.314*tilt
   cup.rotation.set(.966+.712*tilt,0,.23*pull)
   for(let j=0;j<sheets.length;j++){
     const p=(a-.69-.038*j)/(.92+.12*j)
     const o=sheets[j]
     o.visible=active&&p>0&&p<1
     if(!o.visible)continue
     o.position.set(1.137+p*(.5+j*.412),1.129*(1-p)+(.773+j*.185)*Math.sin(p*PI),-.09-p*(1.04+j*.56))
     o.rotation.set(p*9+j,p*3,p*5.87+j*.417)
   }
 }
 function heroPose(){
   const a=age
   const open=stretch(a,.023,.34),lean=occupied?stretch(a,.137,.458)*(1-stretch(a,.567,.922)):0
   const tug=occupied?stretch(a,.46,.799)*(1-stretch(a,.75,1.060)):0
   const shift=stretch(a,sit,sit+.382),enter=stretch(a,sit+.235,sit+.889),sitDown=stretch(a,sit+.267,sit+.683)
   const dip=Math.sin(enter*PI)
   const close=stretch(a,sit+.786,end+.054)
   car.hinge.rotation.y=-1.118*open*(1-close)
   const {mesh,left:L,right:R,head,chest}=hero
   mesh.position.set(1.372+.194*open-.176*lean+.113*tug-.26*shift-.917*enter,
     -.421*sitDown-.065*dip,.031-.535*open-.125*lean-.193*tug+.536*shift+.095*enter)
   mesh.rotation.y=-1.51+.862*open+.358*shift+.47*enter
   chest.rotation.set(.17+lean*.433-tug*.247+dip*.48-.098*enter,.19*lean,-.146*tug)
   head.rotation.set(.148-.33*lean+.19*dip,-.129-.373*open+.47*enter,.18*tug)
   const reach=1-stretch(a,.69,1.082)
   R.arm.rotation.set(-.967-.41*lean-.214*enter,0,-.132-.28*tug)
   R.elbow.rotation.x=-.23-.635*tug
   L.arm.rotation.set(-.269-1.031*lean-.642*enter,0,.159+.233*reach)
   L.elbow.rotation.x=-.53-.124*enter
   L.leg.rotation.set(-.192-1.571*enter-.457*shift*(1-enter),0,.134-.111*enter)
   L.knee.rotation.x=.119+.711*enter+.263*dip
   R.leg.rotation.set(.059-1.856*stretch(a,sit+.104,sit+.669),0,-.18+.14*enter)
   R.knee.rotation.x=.098+.806*enter+.374*dip
 }
 function draw(){
   if(!active&&!linger)return
   shade.reset()
   if(occupied){
      guestPose()
      const p=guest.mesh.getWorldPosition(target)
      if(pullVisible())shade.add(p.x,.067,p.z,.583,.383,root.rotation.y)
   }
   shadowGuest(occupied&&pullVisible())
   if(active){
     heroPose()
     const p=hero.mesh.getWorldPosition(target)
     shade.add(root.position.x,.067,root.position.z,1.47,2.779,root.rotation.y)
     shade.add(p.x,.065,p.z,.443,.43)
     shadowHero(age<sit+.543)
     car.cast(true)
   }
   shade.draw()
 }
 function pullVisible(){return age>.793}
 function camera(cam){
   if(!active)return
   const p=stretch(age,0,end),narrow=T.MathUtils.clamp(1.4-cam.aspect,0,1)
   const swing=Math.sin(p*PI)
   const push=stretch(age,sit+.431,end)
   // Stay outside the hinge sweep. Cut on the closing door to the first
   // person view rather than sending the lens through the driver's head.
   eye.set(3.971+1.364*narrow+.618*swing,1.493+.287*swing,-1.741+2.033*p+.303*swing)
   root.localToWorld(eye)
   target.set(.918+.31*swing,.884+.075*swing,-.094-.302*swing)
   root.localToWorld(target)
   basis.lookAt(eye,target,up)
   aim.setFromRotationMatrix(basis)
   cam.position.copy(eye)
   cam.quaternion.copy(aim)
   cam.fov=lerp(46+34*narrow+2.37*swing,43+35*narrow,push)
   cam.updateProjectionMatrix()
 }
 function dispose(){cancel();skip.remove();style.remove()}
 return {start,step,draw,camera,finish,cancel,dispose,get active(){return active},get occupied(){return occupied},get age(){return age}}
}
