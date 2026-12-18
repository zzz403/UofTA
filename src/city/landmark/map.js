import { lowerFloors, entrances, se, bays, bikeRoom, machines, lift } from './plan.js'

const access='#fac65b',evBay='#75bb9c',blueBay='#70a7da',elevator='#286795'
export function floorKey(c,w,t){
  const labels=[[access,t('出入口','Access')],[evBay,t('充电','EV')],[blueBay,t('无障碍','Accessible')],[elevator,t('电梯','Lift')]]
  c.save()
  c.font='650 11px Outfit, Arial, sans-serif'
  c.textBaseline='middle';c.textAlign='left'
  const width=labels.reduce((a,[,txt])=>a+27+c.measureText(txt).width,37)
  if(width>w-112){c.restore();return}
  c.fillStyle='#122b36ed'
  c.beginPath();c.roundRect(50,13,width,28,8);c.fill()
  c.fillStyle='#fff';c.fillText('P1',61,27)
  let x=87
  for(const [col,txt] of labels){
    c.fillStyle=col;c.fillRect(x,22,10,10)
    c.fillStyle='#fff';c.fillText(txt,x+14,27)
    x+=27+c.measureText(txt).width
  }
  c.restore()
  return [46,9,width+54,46]
}

// Draw from the physical floor plan, with charging and accessible bays.
export function basement(c,scale,below){
  function path(ring){
    c.beginPath()
    for(const [x,z] of ring)c.lineTo(x,z)
    c.closePath()
  }
  c.save()
  if(below){
    c.lineWidth=2.3/scale
    c.strokeStyle='#233e4e'
    c.fillStyle='#f4f5f0'
    for(const p of lowerFloors){path(p);c.stroke()}
    for(const p of lowerFloors){path(p);c.fill()}
    for(const {x,z,pitch,accessible,ev} of bays){
      c.fillStyle=accessible?blueBay:ev?evBay:'#c1cace'
      c.fillRect(x-2.6,z-pitch/2+.15,5.2,pitch-.3)
    }
    c.fillStyle='#78909a'
    for(const [x,z,w,d] of [bikeRoom,...machines])c.fillRect(x-w/2,z-d/2,w,d)
    const [x,z]=se.at(lift.u,lift.front)
    c.fillStyle=elevator
    c.fillRect(x-1.63,z-1.63,3.26,3.26)
  }
  if(below||scale>1.42)for(const p of entrances){
    c.fillStyle=below?access:'#56858f'
    c.strokeStyle='#294253'
    c.lineWidth=1/scale
    path(p.corners(p.half,0,below?p.length:p.cut));c.fill();c.stroke()
    if(scale>1.57){
      c.strokeStyle='#fffdf1'
      c.beginPath()
      for(let t=.75;t<(below?p.length:p.cut);t+=1.22){
        c.moveTo(...p.at(-p.half,t));c.lineTo(...p.at(p.half,t))
      }
      c.stroke()
    }
  }
  c.restore()
}

export function parkedCars(c,scale,below,cars=[]){
  if(scale<=1.6)return
  for(const car of cars){
    if(car.occupied||car.below!==below)continue
    const {x,z,w,d}=car.box
    c.save()
    c.translate(x,z)
    c.rotate(-car.angle)
    c.fillStyle='#445967'
    c.beginPath();c.roundRect(-w,-d,w*2,d*2,.36);c.fill()
    c.fillStyle='#c9d6de'
    c.fillRect(-w*.73,d*.31,w*1.46,.42)
    c.restore()
  }
}
