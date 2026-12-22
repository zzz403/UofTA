// Timing in classic race ticks. The jaw and the synthesized voice follow
// the same syllables, even when the display is running below 60 fps.
import { windup } from './ring-road.js'
import { rate } from './race.js'

// onset, length, pitch, level
const reactions = [
  [[5, 20, 98, .68], [25, 29, 154, 1]],                  // grrr — RAH!
  [[13, 10, 162, .58], [26, 15, 143, .48]],              // heh heh
  [[3, 15, 172, 1], [18, 11, 189, .91], [29, 23, 147, .82]], // HA HA HAA
]
const clamp = x => Math.min(1, Math.max(0, x))
const envelope = u => Math.sin(Math.PI * Math.pow(clamp(u), .78))

export function expression(f, delay=0) {
  if (!f) return 0
  let amount = 0
  for (const [on, length, , level] of reactions[f.fare]) {
    amount += level * envelope((f.age-delay-on)/length)
  }
  return amount
}

// Only the view turns. Finish before touchdown so the player can line up
// the last sprint. Spin in the direction of the final turn back at Gerstein.
export function turnInAir(f, reducedMotion) {
  if (!f || reducedMotion) return 0
  const u = clamp((f.age-windup)/(f.ticks*.86))
  return (f.fare ? 1 : -1) * 2 * Math.PI * u*u*(3-2*u)
}

export const voiceRate = 24000
// Simple source-filter voice. The resonances shape a breathy glottal pulse
// into open "ah", narrower "eh" or a rough, low growl.
function resonance(hz, bandwidth) {
  const r = Math.exp(-Math.PI*bandwidth/voiceRate)
  const a = 2*r*Math.cos(2*Math.PI*hz/voiceRate)
  let y1 = 0, y2 = 0
  return x => {
    const y = (1-r)*x + a*y1 - r*r*y2
    y2 = y1
    y1 = y
    return y
  }
}

export function helperVoice(fare) {
  const samples = new Float32Array(windup*voiceRate/rate)
  let seed = 2937
  for (const [on, length, pitch, level] of reactions[fare]) {
    const growl = fare === 0 && on === 5
    const laugh = fare === 2
    const [first,second] = growl ? [410,930] : fare === 1 ? [505,1710] :
      laugh ? [on===30 ? 670 : 735, on===5 ? 1280 : 1150] : [755,1180]
    const low = resonance(first,105), mid = resonance(second,140), high = resonance(2560,210)
    const hiss = resonance(3380,1350)
    const n = length*voiceRate/rate
    let phase = 0, last = 0, jitter = 0
    for (let i=0; i<n; i++) {
      const u = i/n, time = i/voiceRate
      const env = envelope(u)
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0
      const noise = seed/2147483648-1
      const rough = Math.sin(2*Math.PI*32*time)
      if (laugh) {
        // An unvoiced attack, then a short, irregular closure. The longer
        // exhalation loses pitch and becomes breathier as it dies away.
        const voiced = clamp((u-.19)*8)*clamp((.95-u)*4)
        const freq = pitch*(1.18-.48*u+.14*Math.sin(5*u)+.026*rough+jitter)
        phase += freq/voiceRate
        if (phase>=1) {
          phase--
          jitter=noise*.055
        }
        const air = noise*(.26+.91*(1-voiced)+.11*u)
        const pulse = phase<.43 ? Math.sin(phase*3.65)**2 :
          phase<.54 ? Math.cos((phase-.43)*14.28)**2 : 0
        const excitation = (pulse-last)*5.4*voiced+air
        last=pulse
        const ah = low(excitation)+1.14*mid(excitation)+.56*high(excitation)
        const attack = hiss(noise)*(.026+.46*(1-voiced)**2)
        samples[on*voiceRate/rate+i]=level*env**.59*Math.tanh((ah+attack)*1.87)*.8
        continue
      }
      const hz = pitch * (.93 + .33*env - .25*u + (fare ? .012 : .09)*rough)
      phase = (phase + hz/voiceRate) % 1
      const pulse = phase < .58 ? Math.sin(Math.PI*phase/.58)**2 : 0
      const breath = noise*(.025 + .23*Math.exp(-u*13) + (fare ? 0 : .085))
      const source = breath + (pulse-last)*9*clamp(u*10)*(fare ? 1 : .78+.35*rough)
      last = pulse
      const voice = low(source) + .85*mid(source) + .58*high(source)
      samples[on*voiceRate/rate+i] = level*env*Math.tanh(voice*1.7)*.84
    }
  }
  return samples
}

// One cached mono sample per result, routed through the game's voice bus.
export function bounceSound(cheer) {
  const data=new Float32Array(voiceRate*(cheer ? 1.35 : .7))
  let seed=941
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1
  function layer(start,length,sample) {
    const offset=Math.round(start*voiceRate)
    const n=Math.min(data.length-offset,Math.round(length*voiceRate))
    for (let i=0;i<n;i++) data[offset+i]+=sample(i/voiceRate,i/n)
  }
  const tau=2*Math.PI
  if (cheer) {
    // A clear major arpeggio up front. Leave space for each pair of hands
    // to be heard, with a short reflection after each palm impact.
    for (const [i,hz] of [523.25,659.25,783.99,1046.5].entries()) {
      layer(.085*i,.68,(t,u)=>{
        const a=tau*hz*t
        return .26*(Math.sin(a)+.21*Math.sin(2*a)*Math.exp(-14*t))*clamp(t/.005)*Math.exp(-6*u)
      })
    }
    for (const [start,duration,base] of [[.18,.58,368],[.35,.54,458],[.52,.48,315]]) {
      let phase=0
      layer(start,duration,(t,u)=>{
        phase+=tau*base*(1+.58*Math.sin(Math.PI*u**.74)+.018*Math.sin(35*t))/voiceRate
        return .086*envelope(u)*(Math.sin(phase)+.17*Math.sin(2*phase))
      })
    }
    for (const beat of [.1,.29,.47,.64,.8,.96,1.13]) {
      for (let j=0;j<3;j++) {
        const palm=resonance(1110+235*noise(),680)
        const fingers=resonance(2650+340*noise(),1650)
        layer(beat+j*.031+.013*noise(),.11,t=>{
          const strike=Math.exp(-86*t)+.33*Math.exp(-130*Math.abs(t-.011))
          const x=noise()
          return (.21*palm(x)+.38*fingers(x))*strike*clamp(t/.001)
        })
      }
    }
  } else {
    // Two puffs with a soft lip flutter. Smooth the pitch drop to avoid
    // the discontinuities of a pulse wave on small speakers.
    for (const [start,len,hz,level] of [[0,.43,125,.38],[.48,.21,94,.26]]) {
      let phase=0
      const air=resonance(490,380)
      layer(start,len,(t,u)=>{
        const flutter=Math.sin(tau*(22*t-10*t*t))
        phase+=tau*hz*(1-.57*u+.24*flutter+.06*noise())/voiceRate
        const lips=Math.sin(phase)+.54*Math.sin(2*phase)+.28*Math.sin(3*phase)+.16*Math.sin(5*phase)
        return level*clamp(t/.012)*clamp((1-u)*4)*(.71+.29*flutter)*(lips+.22*air(noise()))
      })
    }
  }
  return data
}
