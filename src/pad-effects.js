import { FALL, SPRING } from './trampoline.js'
import { rate } from './race.js'

// View-only events use the race clock so pausing freezes the effect. A new
// run discards both timestamps, even on a restart in the middle of a fall.
const colours=['#ffdf38','#ff466e','#56edff','#b891ff','#a4fe58','#fff8cf','#ff8840']
const smooth=x=>x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x)
export function padEffects(hud) {
  const canvas=document.createElement('canvas')
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.hidden=true
  hud.prepend(canvas)
  const c=canvas.getContext('2d')
  let run, start=0, fall=false
  const ribbons=Array.from({length:104},(_,i)=>({
    side:i%2, hue:colours[i%colours.length], delay:Math.random()*.095,
    lift:1.72+Math.random()*1.38, speed:.17+Math.random()*.92,
    twist:Math.random()*6, spin:6+Math.random()*10, size:5+Math.random()*5
  }))
  function burst(t,w,h,still) {
    for (const p of ribbons) {
      const u=t-p.delay
      if (u<0) continue
      const a=p.twist+u*p.spin
      const d=still ? .07+.19*p.speed : .028+p.speed*(1-Math.exp(-1.85*u))*.68+.014*Math.sin(a)
      const y=still ? .8-.19*p.lift : .95-p.lift*u+1.94*u*u
      const size=p.size*Math.min(1.4,h/620)
      c.save()
      c.translate(w*(p.side ? 1-d : d),h*y)
      c.rotate(still ? p.twist : a*.56)
      c.globalAlpha=still ? .75*(1-smooth(t/.55)) : 1-smooth((t-.89)/.51)
      c.fillStyle=p.hue
      c.fillRect(-size*.45,-size,size*(still ? .65 : .9*Math.cos(a)),2*size)
      c.restore()
    }
  }
  function stumble(t,w,h,camera,still) {
    const impact=smooth(t/.16)*(1-smooth((t-.16)/.67))
    const sway=smooth(t/.09)*(1-smooth(t/1.36))
    if (!still) {
      camera.position.y-=.91*impact
      camera.rotation.x-=.37*impact+.034*sway*Math.sin(13*t)
      camera.rotation.z+=.26*impact+.112*sway*Math.sin(11*t)
      camera.rotation.y+=.048*sway*Math.sin(10*t)
    }
    c.save()
    c.translate(w/2,h/2)
    c.scale(w,h)
    const fade=c.createRadialGradient(0,0,.19,0,0,.67)
    fade.addColorStop(0,'#21183300')
    fade.addColorStop(1,'#1a1037')
    c.fillStyle=fade
    c.globalAlpha=.76*sway
    c.fillRect(-.5,-.5,1,1)
    c.restore()
    for (let i=0;i<5;i++) {
      const a=i*2*Math.PI/5+(still ? 0 : t*5.3)
      const size=Math.min(w,h)*(.021+.007*Math.sin(a))
      c.save()
      c.translate(w*(.5+.27*Math.cos(a)),h*(.28+.067*Math.sin(a*2)))
      c.rotate(still ? 0 : a*2)
      c.globalAlpha=smooth(t/.12)*(1-smooth((t-.7)/.65))
      c.fillStyle='#ffe450'
      c.strokeStyle='#673a22'
      c.lineWidth=2
      c.beginPath()
      for(let n=0;n<10;n++) {
        const r=n%2 ? .46*size : size
        c.lineTo(r*Math.sin(n*Math.PI/5),-r*Math.cos(n*Math.PI/5))
      }
      c.closePath()
      c.stroke()
      c.fill()
      c.restore()
    }
  }
  return {
    step(s) {
      if ((s.events & FALL) || ((s.events & SPRING) && s.bounce.target.grade===0)) {
        start=s.tick
        run=s
        fall=!!(s.events & FALL)
      }
    },
    draw(s,camera,mix,still) {
      const t=s ? (s.tick-start-mix)/rate : 0
      if (!s || run!==s || t>=1.4) {
        if (run) canvas.hidden=true
        run=null
        return
      }
      canvas.hidden=false
      const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.5)
      if (canvas.width!==Math.round(w*dpr) || canvas.height!==Math.round(h*dpr)) {
        canvas.width=Math.round(w*dpr)
        canvas.height=Math.round(h*dpr)
        c.setTransform(dpr,0,0,dpr,0,0)
      }
      c.clearRect(0,0,w,h)
      if (fall) stumble(t,w,h,camera,still)
      else burst(t,w,h,still)
    }
  }
}
