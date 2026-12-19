// Deterministic input probes, not estimates of the player population.
// Run with node tools/route-balance.mjs after adjusting launch geometry.
import { createRace, record, advanceRace, verifyRun, maxTicks, bytesPerFrame, traction, flooded,
  DASH, CALL, JUMP } from '../src/race.js'
import { helper, loonies, nearHelper } from '../src/ring-road.js'
import { pads, sweeps, TOUCHDOWN, MOUNT } from '../src/trampoline.js'
import { start, finish, across, paved } from '../src/routes.js'

const right=[start,[80,-17],[66,-22],[52,-23],[42,-24],pads[0]]
const left=[...paved.slice(0,6),helper]
const single=left.map((p,i)=>i===5 ? [65.5,35] : p)
const cutLeft=[start,...loonies,helper]
// A clean line found by varying the intermediate waypoints on the lawn.
const clean=[start,[86.6,-14.8],[80.2,-14.8],[69.1,-12.7],[57.3,-7.1],
  [50.8,-1.6],[42,9.1],[32.2,18.1],[21.5,26.4],[4.7,42.1],[-2.4,47.6],
  [-9.7,59.5],[-24.9,67.8],[-28.2,73.7],finish]

export function probe(route, {presses=[], recover=false, lookahead=.63, crowd=.64, corner=.45}={}) {
  const s=createRace(), tape=new Uint8Array(maxTicks*bytesPerFrame)
  let next=1, landing=null, fare=null
  const landings=[], mounts=[]
  while (s.state==='run') {
    const retry=recover && landing && mounts.length===1 && mounts[0]===0
    const [x,z]=retry ? pads[1] : fare!==null || landing ? finish : route[next]
    const yaw=Math.atan2(x-s.x,s.z-z)
    const vx=Math.sin(yaw), vz=-Math.cos(yaw)
    const call=nearHelper(s) || (!s.cool && traction(s,vx,vz)<crowd)
    const b=s.bounce
    const jump=b ? !b.target && b.tick===presses[b.index] :
      !s.wasWet && !s.air && flooded(s.x+vx*lookahead,s.z+vz*lookahead)
    record(tape,s.tick,yaw,0,1,DASH | (call ? CALL : 0) | (jump ? JUMP : 0))
    if (next<route.length-1 && Math.hypot(x-s.x,z-s.z)<corner) next++
    advanceRace(s,tape)
    if (s.events&MOUNT) mounts.push(s.bounce.index)
    if (s.events&TOUCHDOWN) {
      landing=[s.x,s.z]
      landings.push(landing)
    }
    if (s.toss?.age===1) {
      fare=s.toss.fare
      landings.push([s.toss.tx,s.toss.tz])
    }
  }
  return {s,fare,landings,mounts,bytes:tape.slice(0,s.tick*bytesPerFrame)}
}
export { right,cutLeft,clean }
if (import.meta.main) {
  const [a,b]=sweeps.map(t=>t/2)
  console.log('Clean centre',probe(clean,{crowd:.82,lookahead:.26}).s.elapsed.toFixed(2))
  for(const [name,path,presses,recover] of [['Centre',across],['Clean grid',clean],['Two coins',left],['One coin',single],
    ['Cut two coins',cutLeft],['Cut one coin',[start,loonies[0],helper]],
    ['Perfect x2',right,[a,b]],['Second early',right,[a,b-6]],['Second late',right,[a,b+6]],
    ['First early',right,[a-7]],['First late',right,[a+7]],
    ['First early save',right,[a-7,b],true],['First late save',right,[a+7,b],true],
    ['First off',right,[a+17]],['Second off',right,[a,b+15]],
    ['First red',right,[2]],['Second red',right,[a,2]],
    ['Return sweep x2',right,[3*a,3*b]],['Skip pad 1',[start,pads[1]],[0,b]]]) {
    const times=[]
    for (const lookahead of [.36,.63,.9]) for(const crowd of [.55,.64,.74]) for(const corner of [.25,.7,1.1]) {
      const {s,bytes,mounts}=probe(path,{presses,recover,lookahead,crowd,corner})
      if (s.state==='win' && verifyRun(bytes)?.ticks!==s.tick) throw Error('Replay mismatch: '+name)
      if (presses && (mounts[0]!==Number(path!==right) || ((recover || presses[0]===a || presses[0]===3*a) && mounts[1]!==1))) throw Error('Mount mismatch: '+name)
      times.push(s.elapsed)
    }
    times.sort((a,b)=>a-b)
    const q=p=>times[Math.floor((times.length-1)*p)].toFixed(2)
    console.log(name.padEnd(16),'best',q(0),'median',q(.5),'p90',q(.9),'timed out',times.filter(t=>t>=50).length)
  }
  // Fixed control settings. Offset each target east/west in survey metres.
  for(const radius of [1,1.5,2]) {
    const fares=[0,0,0], times=[]
    for(let i=-radius;i<=radius;i+=.5) for(let j=-radius;j<=radius;j+=.5) {
      const path=[start,...loonies.map(([x,z],k)=>[x+(k?j:i),z]),helper]
      const {s,fare}=probe(path)
      if (fare===null) throw Error('Missed helper')
      fares[fare]++
      times.push(s.elapsed)
    }
    const mean=times.reduce((a,b)=>a+b,0)/times.length
    console.log('Coin offset ±'+radius,fares,'timeout',times.filter(t=>t>=50).length,'capped mean',mean.toFixed(2))
  }
  // Sensitivity to input error on the first sweep. Enumerate independent
  // uniform tick offsets exactly, including misses on the first pad.
  for (const jitter of [1,2,3,4,6,8]) {
    let total=0, saved=0, trials=0, fast=0
    for (let i=-jitter;i<=jitter;i++) for (let j=-jitter;j<=jitter;j++) {
      const {s,mounts}=probe(right,{presses:[a+i,b+j]})
      total+=s.elapsed
      saved+=mounts.length===2 ? s.elapsed : probe(right,{presses:[a+i,b+j],recover:true}).s.elapsed
      trials++
      if (s.elapsed<30) fast++
    }
    console.log('±'+jitter+' ticks','mean',(total/trials).toFixed(2),'under 30s',fast+'/'+trials,'mean with recovery',(saved/trials).toFixed(2))
  }
}
