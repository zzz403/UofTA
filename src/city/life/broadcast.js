import {musicBus, musicStatus, foreground, play} from '../../sound.js'
import {read, store} from '../../language.js'
import {cartStation, pattern,sampleRate,silent,stations,trailerMix,voice} from './grooves.js'

const library=new Map()
function sample(ctx,name){
  if(library.has(name))return library.get(name)
  const a=voice(name),b=ctx.createBuffer(1,a.length,sampleRate)
  b.getChannelData(0).set(a)
  library.set(name,b)
  return b
}
// Schedule a little ahead on the audio clock. If a frame is late, skip past
// missed notes, never play them in a burst. Only the audible station runs.
function transmitter(bus,id,seconds) {
  const {ctx,out}=bus
  const master=ctx.createGain(),filter=ctx.createBiquadFilter()
  const pan=ctx.createStereoPanner?.()
  const wet=ctx.createGain(),echo=ctx.createDelay(1)
  const tick=15/stations[id].bpm
  echo.delayTime.value=tick*3
  wet.gain.value=.21
  echo.connect(wet).connect(filter)
  filter.type='lowpass'
  filter.Q.value=.36
  if(pan)filter.connect(pan).connect(master)
  else filter.connect(master)
  master.gain.value=0
  master.connect(out)
  const start=ctx.currentTime-seconds+.039
  const nodes=new Set()
  let bar=Math.floor(seconds/(16*tick)), stopped=false
  function schedule(seek){
    const now=ctx.currentTime
    if(now-start>(bar+1)*tick*16)bar=Math.floor((now-start)/(tick*16))
    while(start+bar*tick*16<now+.43){
      const base=start+bar*tick*16
      pattern(id,bar,(step,voice,key,level,length)=>{
        const when=base+step*tick
        if(when<now-.024&&!seek)return
        const isDrum=key===36&&['kick','snare','hat','open','clap'].includes(voice)
        const rate=isDrum?1:Math.pow(2,(key-60)/12)
        const sound=sample(ctx,voice)
        const life=isDrum?sound.duration:Math.min(sound.duration/rate,length*tick)
        const tail=isDrum?0:voice==='pad'?.39:voice==='keys'?.17:.059
        const offset=Math.max(0,now-when)
        if(offset>life*.89)return
        const node=ctx.createBufferSource(),amp=ctx.createGain()
        const t=when+offset
        node.buffer=sound
        node.playbackRate.value=rate
        node.connect(amp).connect(filter)
        if(!isDrum&&key>=58)amp.connect(echo)
        const g=amp.gain
        g.value=level
        if(!isDrum){
          g.setValueAtTime(0,t)
          g.linearRampToValueAtTime(level,Math.min(when+life,t+.007))
          g.setValueAtTime(level,when+life)
          g.exponentialRampToValueAtTime(.0001,when+life+tail)
        }
        node.start(t,offset*rate)
        node.stop(when+life+tail+.006)
        nodes.add(node)
        node.onended=()=>{
          nodes.delete(node)
          amp.disconnect()
          if(stopped&&!nodes.size)master.disconnect()
        }
      })
      bar++
    }
  }
  schedule(true)
  let previous=-1
  return {
    id,
    get stopped(){ return stopped },
    tick(level,side,cut){
      const now=ctx.currentTime
      if(now-previous<.021)return
      previous=now
      schedule(false)
      master.gain.setTargetAtTime(level,now,.062)
      filter.frequency.setTargetAtTime(cut,now,.091)
      pan?.pan.setTargetAtTime(side,now,.054)
    },
    stop(){
      if(stopped)return
      stopped=true
      const now=ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(0,now,.014)
      if(!nodes.size||ctx.state!=='running'||document.hidden)master.disconnect()
      for(const n of nodes)n.stop(now+.078)
    }
  }
}
function scan(){
  play(322,.062,.096,0,202,'triangle')
  play(5800,.142,.13,.028,310,'noise')
  play(2240,.102,.068,.077,6680,'noise')
  play(870,.078,.049,.137,872,'sine')
}
export function broadcast(){
  const selected=Number(read('fm','1'))
  let id=Number.isInteger(selected)&&stations[selected]?selected:cartStation
  let channel=null,change=-1,direction=1,age=0,info=0,wasCar=false
  let elapsed=0
  function clear(){
    foreground(null)
    channel=null
  }
  function setActive(car){
    if(wasCar===car)return
    wasCar=car
    change=-1
    age=0
    info=car?3.45:0
    clear()
  }
  function tune(reverse=false){
    if(!wasCar||change>=0&&change<.48)return false
    direction=reverse?-1:1
    change=0
    info=3.75
    return true
  }
  function tick(dt,car,x,z,yaw,dj){
    setActive(car)
    elapsed+=dt
    age+=dt
    info=Math.max(0,info-dt)
    if(change>=0){
      const prior=change
      change+=dt
      if(prior<.245&&change>=.245){
        id=(id+stations.length+direction)%stations.length
        store('fm',String(id))
        scan()
        clear()
      }
      if(change>=.69)change=-1
    }
    const bus=musicBus()
    if(!bus){
      if(channel)clear()
      return
    }
    if(car&&id===silent){
      foreground(null,0)
      return
    }
    const mix=car?null:dj&&trailerMix(x,z,yaw,dj.cart)
    if(!car&&(!mix||mix.level<=.004)){
      if(channel)clear()
      return
    }
    const target=car?id:cartStation
    if(!channel||channel.stopped||target!==channel.id){
       channel=transmitter(bus,target,car?(id===cartStation&&dj?dj.time:elapsed):dj.time)
    }
    foreground(channel,car?0:1-Math.min(1,2.32*mix.level))
    channel.tick(car?.6:.66*mix.level,car?0:mix.pan,car?13500:mix.cut)
  }
  return {
    tune,tick,clear,setActive,
    get station(){return stations[id]},
    get id(){return id},
    get change(){return change},
    get age(){return age},
    get info(){return info},
    get direction(){return direction},
    get active(){return !!channel&&!channel.stopped},
    get muted(){return !musicStatus()},
    get display(){return !musicStatus()?'MUTE':id===silent?'OFF':stations[id].name},
    get signal(){return id!==silent&&musicStatus()},
  }
}
