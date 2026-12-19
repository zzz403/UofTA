import * as T from 'three'
import { pads, showPad, showBounce, rimRadius, bedRadius, bedHeight, cursor, sweeps, zones, deflection,
  MOUNT, SPRING, TOUCHDOWN, CONTACT, FALL } from './trampoline.js'
import { t } from './language.js'
import { play, playVoice } from './sound.js'
import { bounceSound, voiceRate } from './ring-effects.js'
import { rate } from './race.js'
import { jumpingStudent } from './people/jumper.js'

const tau = 2*Math.PI
function canvasPrint(occupied=false) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.translate(512,512)
  c.fillStyle='#19263b'
  c.fillRect(-512,-512,1024,1024)
  for (let i=-512;i<=512;i+=4) {
    c.fillStyle='#8899af27'
    c.fillRect(i,-512,1,1024)
    c.fillRect(-512,i,1024,1)
  }
  c.strokeStyle='#fff5d7'
  c.lineWidth=6
  c.setLineDash([16,9])
  c.beginPath()
  c.arc(0,0,489,0,tau)
  c.stroke()
  c.setLineDash([])
  c.strokeStyle=occupied ? '#ffb569' : '#b9e957'
  c.lineWidth=11
  c.beginPath()
  c.arc(0,0,215,0,tau)
  c.stroke()
  for (let j=0;!occupied && j<4;j++) {
    for (let i=0;i<2;i++) {
      c.strokeStyle=i ? '#fff8e2' : '#b9e957'
      c.lineWidth=22
      c.beginPath()
      c.moveTo(-84,362-i*62)
      c.lineTo(0,311-i*62)
      c.lineTo(84,362-i*62)
      c.stroke()
    }
    c.rotate(tau/4)
  }
  c.lineWidth=30
  c.strokeStyle='#faf5dc'
  c.beginPath()
  if(occupied) c.arc(0,0,100,0,tau)
  else {
    c.moveTo(-75,0)
    c.lineTo(75,0)
    c.moveTo(0,-75)
    c.lineTo(0,75)
  }
  c.stroke()
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

function trampoline(parent,pad,print) {
  const root=new T.Group()
  root.position.set(pad[0],0,pad[1])
  parent.add(root)
  const steel=new T.MeshStandardMaterial({color:0xa5b4c2,metalness:.55,roughness:.34})
  const navy=new T.MeshLambertMaterial({color:0x1c304e})
  const edge=rimRadius
  function add(geo,material,y) {
    const mesh=new T.Mesh(geo,material)
    mesh.position.y=y
    root.add(mesh)
    return mesh
  }
  function radial(geometry,material,count,r,y) {
    const batch=new T.InstancedMesh(geometry,material,count)
    const pose=new T.Object3D()
    for(let i=0;i<count;i++) {
      const a=i*tau/count
      pose.rotation.y=a
      pose.position.set(r*Math.sin(a),y,r*Math.cos(a))
      pose.updateMatrix()
      batch.setMatrixAt(i,pose.matrix)
    }
    root.add(batch)
  }
  const loop=(radius,tube,material,h)=>{
    add(new T.TorusGeometry(radius,tube,10,96),material,h).rotation.x=-Math.PI/2
  }
  const shadow=new T.MeshBasicMaterial({color:0x091419,transparent:true,opacity:.36,depthWrite:false})
  add(new T.CircleGeometry(edge+.1,72),shadow,.042).rotation.x=-Math.PI/2
  const leg=new T.CatmullRomCurve3([[-.42,.36],[-.4,.065],[-.29,.04],[.29,.04],[.4,.065],[.42,.36]]
    .map(([x,y])=>new T.Vector3(x,y,0)))
  radial(new T.TubeGeometry(leg,22,.034,8,false),steel,10,edge-.05,0)
  loop(edge,.052,steel,bedHeight-.08)
  loop(edge,.115,navy,bedHeight)
  // Individual vinyl pads with narrow dark seams over the outer steel tube.
  const segment=new T.TorusGeometry(edge,.14,14,12,tau/20-.012)
  segment.rotateZ(Math.PI/2-tau/40)
  segment.rotateX(-Math.PI/2)
  const colours=pad===showPad ? [0x9f482c,0xce692e,0x9f482c,0xce692e,0xffcf88] :
    [0x20619f,0x2d91b2,0x20619f,0x2d91b2,0xd2ed55]
  for (const [n,color] of colours.entries()) {
    radial(segment.clone().rotateY(n*tau/20),new T.MeshLambertMaterial({color}),4,0,bedHeight+.035)
  }
  const helix=new T.CatmullRomCurve3(Array.from({length:65},(_,i)=>{
    const a=tau*i/8
    return new T.Vector3(.024*Math.sin(a),.024*Math.cos(a),.27*i/64)
  }))
  radial(new T.TubeGeometry(helix,64,.006,4,false),steel,64,bedRadius,bedHeight)
  loop(bedRadius,.038,navy,bedHeight)
  // A radial mesh keeps the perimeter attached to the springs as the bed dips.
  const surface=new T.RingGeometry(.0001,bedRadius,64,14)
  surface.rotateX(-Math.PI/2)
  const p=surface.attributes.position
  const dip=p.clone()
  for (let i=0;i<p.count;i++) {
    const r2=(p.getX(i)**2+p.getZ(i)**2)/bedRadius**2
    dip.setY(i,-.32*(1-r2))
  }
  surface.morphAttributes.position=[dip]
  const compressed=surface.clone()
  compressed.setAttribute('position',dip)
  compressed.computeVertexNormals()
  surface.morphAttributes.normal=[compressed.attributes.normal]
  const bed=add(surface,new T.MeshLambertMaterial({map:print}),bedHeight)
  return sag=>{
    bed.morphTargetInfluences[0]=sag/.32
  }
}

function playerSag(b,mix) {
  if (!b) return 0
  const t=b.tick+b.age-b.entry-mix
  const since=b.age-b.release-mix
  return b.target && since>0 ? -.11*Math.sin(.51*since)*Math.exp(-.093*since) : deflection(t)
}

export function padView(parent) {
  const print=canvasPrint()
  const beds=pads.map(p=>trampoline(parent,p,print))
  const occupied=trampoline(parent,showPad,canvasPrint(true))
  const jump=jumpingStudent(parent)
  const label=document.getElementById('pad-label')
  const meter=document.getElementById('pad-meter')
  const timer=document.getElementById('pad-time')
  const needle=document.getElementById('pad-needle')
  const hint=document.getElementById('pad-hint')
  for(const [i,z] of zones.entries()) meter.style.setProperty('--zone'+i,z*50+'%')
  return (s,phone,mix)=>{
    const b=s?.bounce
    beds.forEach((deform,i)=>deform(b?.index===i ? playerSag(b,mix) : 0))
    if (s) {
      const pose=showBounce(s.tick-mix)
      occupied(pose.sag)
      jump(pose)
    }
    hint.hidden=!s || phone || !!b || !!s.toss || !pads.some(([x,z])=>Math.hypot(s.x-x,s.z-z)<=9)
    meter.hidden=!b || (b.target && b.age>=b.release)
    if (meter.hidden) return
    label.textContent=t('蹦床校准','TRAMPOLINE')+'  '+(b.index+1)+' / 2'
    timer.textContent=b.target ? t('已锁定','LOCKED') : ((2*sweeps[b.index]-b.tick)/rate).toFixed(1)+' s'
    needle.style.left=(cursor(b.tick,b.index)+1)*50+'%'
  }
}

export function padFeedback(s,flash) {
  if (s.events & MOUNT) {
    flash('',0)
    play(103,.25,.22,0,52,'triangle')
    play(510,.16,.14,.09,835)
  }
  if (s.events & CONTACT) {
    play(130,.17,.155,0,57,'triangle')
    play(165,.23,.095,.12,340,'triangle')
  }
  if (s.events & SPRING) {
    const {grade,chain}=s.bounce.target
    const direction=cursor(s.bounce.tick,s.bounce.index)<0 ? ' ↖' : ' ↗'
    flash([chain ? t('完美！接力第二跳','PERFECT! NEXT PAD') : t('完美！','PERFECT!'),t('漂亮！','GREAT!')+direction,
      t('偏了！','OFF CENTRE')+direction,t('反弹！','BACKFIRE!')][grade],1.12)
    if (grade===0 || grade===3) {
      playVoice('pad-'+grade,voiceRate,()=>bounceSound(grade===0))
    } else {
      play(128,.29,.2,0,328,'triangle')
      play(330,.36,.15,.055,grade===1 ? 880 : 255)
    }
  }
  if (s.events & TOUCHDOWN) {
    if (s.events & FALL) {
      play(148,.36,.38,0,46)
      play(212,.23,.17,.105,69,'triangle')
    } else play(112,.21,.29,0,45,'triangle')
    play(520,.16,.14,0,140,'noise')
  }
}
