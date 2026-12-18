import { tempo } from './circle.js'

// The synthesis and playback code is MIT-licensed. The musical compositions
// and arrangements are excluded from that grant. See CREDITS.md.
// Original instrumental programmes. Clocked in sixteenths so the LED meter,
// the skater's knees and the sound of his trailer share the same downbeat.
// A station is a small score and a handful of reusable one-shot samples.
export const stations=[
  { name:'STACKS', freq:'88.5', genre:'Lo-fi', title:'Last Study Seat', bpm:84, colour:'#ffc071',
    roots:[41,40,38,36,41,40,45,43], type:'keys', swing:.22 },
  { name:'CIRCLE', freq:'94.7', genre:'Funk', title:'King’s College Loop', bpm:tempo, colour:'#70ffca',
    roots:[38,38,43,45,38,41,43,45], type:'pluck',swing:.125 },
  { name:'SKYLINE', freq:'101.3', genre:'Synthwave', title:'Spadina at Dusk', bpm:116, colour:'#ff91c6',
    roots:[33,29,36,31,33,29,38,31], type:'synth',swing:0 },
  { name:'RUSH', freq:'107.9', genre:'Drum & bass', title:'One Minute Left', bpm:168, colour:'#92d8ff',
    roots:[38,38,34,36,38,41,34,33],type:'break',swing:0 },
  { name:'OFF',freq:'—', genre:'',title:'',bpm:0,colour:'#b2bbbe' },
]
export const cartStation=1
export const silent=stations.length-1
const minor=[0,3,7,10],major=[0,4,7,11],seven=[0,4,7,10]
const hooks=[
 [76,72,69,67,64,67,69,72,71,67,64,62,60,62,64,67],
 [69,72,74,77,76,72,69,65,67,69,72,69,67,65,64,62],
 [69,72,76,79,76,72,69,67,69,71,72,76,72,69,67,64],
 [74,69,72,67,65,64,62,67,69,72,74,77,76,74,72,69],
]
const kicks=[[0,7,10],[0,6,8,11],[0,4,8,12],[0,10]]
export function pattern(id,bar,emit) {
  const s=stations[id]
  if(!s?.bpm)return
  const n=(bar%8+8)%8,root=s.roots[n],last=n===7
  const chord=[0,5,10].includes(root%12)?major:minor
  const notes=id===1&&n%4>=2?seven:chord
  const expanse=Math.floor(bar/8)%4
  const lift=expanse===1||expanse===3
  const gap=expanse===2&&n<2
  const fire=(i,voice,key,level,length=1)=>{
    const delay=(i%2===1?s.swing:0)+i
    emit(delay,voice,key,level,length)
  }
  if(!gap) {
   for(const d of kicks[id])fire(d,'kick',36,d===0?.48:.4)
   if(n%2&&id!==2)fire(id===3?13:14,'kick',36,.3)
   for(const d of [4,12]){
     fire(d,'snare',36,.31)
     if(id===1||id===2)fire(d+.091,'clap',36,.141)
   }
   if(last||id===3)for(const d of last?[7,13,14,15]:[7,15])fire(d,'snare',36,last?.131:.074)
   for(let i=0;i<16;i++){
     if(i%2&&!(lift||id===1||last))continue
     const open=i%4===2&&(id===2||id===1||i===14)
     fire(i,open?'open':'hat',36,(i%4===2?.111:i%2?.041:.078)*(1+.099*Math.sin(i*13+bar)))
   }
   const bass=[[0,6,8,11,14],[0,3,6,8,10,13,15],[0,2,4,6,8,10,12,14],[0,6,10,13]][id]
   for(let j=0;j<bass.length;j++){
     const d=bass[j]
     const delta=id===2?j%2*12:d===15||d===14&&n%2?0:d===6?7:d===10?10:j%3===1?12:0
     const key=(d>=14&&n%2?s.roots[(n+1)%8]-1:root)+delta
     fire(d,id===3?'sub':'bass',key,id===1?.242:.223,Math.min(5,(bass[j+1]??16)-d)*.85)
   }
  }
  const chops=[[0,7,12],[2,5,10,14],[0,8],[0,7,14]][id]
  for(let j=0;j<chops.length;j++){
   const slot=chops[j]
   if(gap&&slot>0)continue
   for(let i=0;i<4;i++){
    const key=root+12+notes[i]+(i===0?12:0)+(root<37?12:0)
    fire(slot+i*.037,id===2?'pad':'keys',key,(j?.057:.075)*(id===1?.87:1),gap?14:id===2?8:id===1?1.21:j?2.8:6)
   }
  }
  if(id===2&&!gap){
    for(let i=0;i<8;i++)fire(i*2,'pluck',root+24+notes[[0,1,2,3,2,1,0,2][i]],.056,1.64)
  }
  const line=hooks[id]
  const melody=[[2,6,9,14],[0,3,7,10,12],[0,6,11],[2,5,7,10,14]][id]
  if((n%2===0||lift||id===1)&&!gap){
    for(let i=0;i<melody.length;i++){
     if(n%2&&!lift&&i<2)continue
     const pos=(n*4+i+(expanse===3?8:0))%line.length
     const key=line[pos]-(id===3?12:0)
     fire(melody[i],s.type,key,id===2?.087:.118,Math.min(4,(melody[i+1]??16)-melody[i])*.8)
    }
  }
}
const pi2=Math.PI*2
export const sampleRate=22050
// Only a few short, normalized timbres live in memory. Pitched samples play
// at different rates; a per-note envelope handles articulation and release.
export function voice(name){
 const drum=['kick','snare','clap','open','hat'].includes(name)
 const duration=drum?(name==='kick'?.54:name==='hat'?.081:.37):name==='pad'?4.6:2.3
 const data=new Float32Array(Math.round(sampleRate*duration))
 let seed=426,prior=0,lp=0
 for(let i=0;i<data.length;i++){
   const t=i/sampleRate,a=t*pi2*261.626
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const n=seed/2147483648-1,hi=(n-prior)*.61
   lp+=.243*(n-lp)
   prior=n
   let f=0
   switch(name){
    case 'kick':f=Math.sin(pi2*52*t+14*(1-Math.exp(-t*46)))*Math.exp(-9.56*t)+.18*hi*Math.exp(-188*t);break
    case 'snare':f=.67*Math.sin(pi2*192*t+.97*(1-Math.exp(-t*66)))*Math.exp(-t*28)+(.64*n+.34*lp)*Math.exp(-t*15.2);break
    case 'clap':f=(hi+lp)*(.81*Math.exp(-t*10)+.25*Math.sin(t*480)*Math.exp(-t*32));break
    case 'open':case 'hat':f=(hi+.18*Math.sin(pi2*t*5840)*Math.sin(pi2*t*7510))*Math.exp(-t*(name==='hat'?66:15.42));break
    case 'sub': f=.77*Math.sin(a)+.159*Math.sin(2.003*a)+.088*Math.sin(3*a+1.21*Math.sin(19*t));break
    case 'bass': f=(.76*Math.sin(a)+.31*Math.sin(2*a)+.15*Math.sin(3*a)*Math.exp(-8*t))*Math.exp(-1.25*t);break
    case 'keys': f=(.76*Math.sin(a+.82*Math.exp(-6*t)*Math.sin(2.006*a))+.24*Math.sin(1.003*a))*Math.exp(-2.28*t);break
    case 'pluck': f=(.83*Math.sin(a+.91*Math.sin(1.996*a)*Math.exp(-17*t))+.17*Math.sin(3*a))*Math.exp(-5.7*t);break
    case 'pad': f=(.4*Math.sin(a)+.34*Math.sin(a*1.006)+.24*Math.sin(1.995*a))*(1-Math.exp(-14*t));break
    case 'synth':f=.46*Math.sin(a)+.24*Math.sin(a*1.005)+.16*Math.sin(2*a)+.137*Math.sin(3.001*a);break
    case 'break':f=Math.tanh(1.54*Math.sin(a+.22*Math.sin(2.002*a))+.36*Math.sin(2*a))*Math.exp(-4.1*t);break
   }
   data[i]=f*Math.min(1,t*(drum?800:245),(duration-t)*100)
 }
 return data
}
export function trailerMix(x,z,yaw,cart){
 const dx=cart.x-x,dz=cart.z-z,d=Math.hypot(dx,dz)
 const near=Math.max(0,Math.min(1,(39-d)/35))
 const level=near*near*(3-2*near)
 return { level,pan:.92*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,d),cut:720+level*8200 }
}
