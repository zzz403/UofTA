import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {geometry} from './shape.js'
import {frame} from '../geometry.js'
import {stations} from './grooves.js'

// This is part of the cockpit, not a second car camera or an HTML dial.
// The animated hand and the physical knob meet in the same coordinates.
export function receiver(cabin,mount,wheel,grip,chrome,dark){
 const box=new T.Group()
 cabin.add(box)
 box.position.set(.355,-.254,-.788)
 box.rotation.y=-.265
 box.rotation.x=-.12
 const shell=new T.Mesh(new RoundedBoxGeometry(.245,.13,.086,3,.018),dark)
 box.add(shell)
 const canvas=document.createElement('canvas')
 canvas.width=608;canvas.height=250
 const pen=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=2
 const glass=new T.Mesh(new T.PlaneGeometry(.223,.0917),new T.MeshBasicMaterial({map,toneMapped:false}))
 glass.position.set(0,.005,.044)
 box.add(glass)
 const knob=new T.Mesh(geometry(b=>{
   const f=frame(b,0,0)
   for(const [z,r,c] of [[.021,.031,0x14171b],[.029,.028,0xb2b8b7],[.042,.023,0x222731],[.046,.02,0x444d53]]){
     f.line([0,0,0],[0,0,z],r,c,r,32)
     for(let j=0;j<32;j++)b.triangle([0,0,z],[r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16),z],[r*Math.cos((j+1)*Math.PI/16),r*Math.sin((j+1)*Math.PI/16),z],c)
   }
   for(let i=0;i<22;i++){
     const a=i*Math.PI/11
     const x=.023*Math.cos(a),y=.023*Math.sin(a)
     f.line([x,y,.029],[x,y,.043],.0012,0x859093)
   }
   f.box(0,.011,.047,.003,.013,.002,0xf8e6a1)
 }),chrome)
 knob.position.set(.297,-.338,-.676)
 knob.rotation.y=-.24
 cabin.add(knob)
 const panel=new T.Mesh(geometry(b=>{
   const f=frame(b,0,0)
   for(let i=0;i<6;i++){
     f.box(.349+.022*i,-.347,-.682,.019,.018,.027,0x172432)
     f.box(.349+.022*i,-.344,-.667,.01,.003,.005,i===0?0xffb968:0xa7b6b2)
   }
   f.box(.36,-.322,-.738,.259,.018,.054,0x222733)
 }),chrome)
 cabin.add(panel)
 let prior='',priorId=-1
 const finger=grip.position.clone(),grasp=grip.quaternion.clone()
 const aim=new T.Quaternion(),spindle=new T.Euler(),handPoint=new T.Vector3()
 let dialAngle=-.51
 cabin.add(grip)
 function adjust(radio,thin){
   const dt=radio.change,station=radio.station
   const reach=dt<0?0:T.MathUtils.smoothstep(dt,.012,.222)*(1-T.MathUtils.smoothstep(dt,.424,.69))
   const twist=dt<0?0:radio.direction*T.MathUtils.smoothstep(dt,.184,.378)
   const slide=thin*.062
   box.position.x=.355-slide
   box.scale.x=1-.17*thin
   knob.position.x=.297-slide*.27
   knob.position.y=-.334+thin*.02
   if(priorId!==radio.id){
     priorId=radio.id
     dialAngle+=radio.direction*1.19
   }
   knob.rotation.z=dialAngle+twist*.593
   // Preserve the live steering pose under the reach. Return to the correct
   // location on a moving wheel even if the player turns mid-change.
   grip.position.copy(finger).applyQuaternion(wheel.quaternion).applyQuaternion(mount.quaternion).add(mount.position)
   grip.quaternion.copy(mount.quaternion).multiply(wheel.quaternion).multiply(grasp)
   if(reach>0){
     const lift=Math.sin(reach*Math.PI)
     handPoint.copy(knob.position)
     handPoint.x-=.027
     handPoint.y+=.039+lift*.065
     handPoint.z+=.061+lift*.107
     grip.position.lerp(handPoint,reach)
     aim.setFromEuler(spindle.set(.144,.409,.16-.81*twist,'YXZ'))
     grip.quaternion.slerp(aim,reach)
   }
   const tick=dt>=0?Math.floor(dt*28):0
   const id=radio.id+'-'+radio.display+'-'+tick+'-'+(radio.signal?Math.floor(radio.age*5):0)
   if(prior===id)return
   prior=id
   const on=radio.signal,c=on?station.colour:'#9eb2bd'
   pen.fillStyle='#091720';pen.fillRect(0,0,608,250)
   pen.fillStyle=c
   pen.font='bold 38px Arial'
   pen.fillText(on?'FM  '+station.freq:'FM',25,53)
   for(let i=0;i<16;i++){
     const h=on?7+37*Math.abs(Math.sin(radio.age*4.7+1.6*i)*Math.cos(i*.13+radio.age)):4
     pen.fillRect(361+i*14,55-h,9,h)
   }
   pen.fillStyle=on?'#fffde8':c
   pen.font='bold 83px Arial'
   pen.fillText(radio.display,21,145,560)
   for(let i=0;i<57;i++){
     pen.fillStyle=i%7?'#49616f':c
     pen.fillRect(23+10*i,183,3,i%7?14:28)
   }
   const k=on?(Number(station.freq)-87.5)/20.8:0
   const scan=dt>0&&dt<.38?Math.sin(17*dt)*.133:0
   const u=T.MathUtils.clamp(k+scan,0,1)
   pen.fillStyle=c;pen.fillRect(21+560*u,167,7,66)
   for(const preset of stations)if(preset.bpm){
      pen.fillRect(21+(Number(preset.freq)-87.5)*560/20.8,220,9,6)
   }
   map.needsUpdate=true
 }
 return adjust
}
