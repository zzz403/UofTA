import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRace, advanceRace, verifyRun, record, bytesPerFrame, maxTicks,
  rate, DASH, JUMP, TIRED, TICK } from '../src/race.js'
import { pads, FALL, TOUCHDOWN, SPRING } from '../src/trampoline.js'
import { finish } from '../src/routes.js'

test('practice reuses one input frame beyond the race deadline with unlimited stamina',()=>{
  const s=createRace({practice:true}), tape=new Uint8Array(bytesPerFrame)
  assert.equal(s.timer,0)
  for(let i=0;i<maxTicks*2;i++) {
    record(tape,0,i*.045,0,1,DASH|JUMP)
    advanceRace(s,tape)
    assert.equal(s.stamina,1)
    assert.ok(!s.winded && !(s.events & (TIRED|TICK)))
  }
  assert.equal(s.state,'run')
  assert.equal(s.timer,maxTicks*2/rate)
  assert.equal(verifyRun(tape),null)
  ;[s.x,s.z]=finish
  record(tape,0,0,0,0,0)
  advanceRace(s,tape)
  assert.equal(s.state,'win')
})

test('only practice grants triple speed and the race clock stays at 60 Hz',()=>{
  for(const practice of [false,true]) for(const turbo of [false,true]) {
    const s=createRace({practice}), tape=new Uint8Array(bytesPerFrame)
    s.turbo=turbo
    record(tape,0,-1.697,0,1,DASH)
    advanceRace(s,tape)
    assert.ok(Math.abs(s.distance*rate-(practice&&turbo?3:1)*5.98)<.002)
    assert.equal(s.elapsed,1/rate)
    assert.equal(s.timer,practice?s.elapsed:50-s.elapsed)
  }
})

test('only a backfire triggers the fall, once on landing, at either movement speed',()=>{
  for (const turbo of [false,true]) for (const press of [1,16,28,33]) {
    const s=createRace({practice:true}), tape=new Uint8Array(bytesPerFrame)
    s.turbo=turbo
    ;[s.x,s.z]=pads[1]
    let releases=0,landings=0
    for (let i=0;i<240;i++) {
      record(tape,0,0,0,0,s.bounce?.tick===press?JUMP:0)
      advanceRace(s,tape)
      if (s.events&SPRING) releases++
      if (s.events&TOUCHDOWN) landings++
      assert.equal(!!(s.events&FALL),press===1 && !!(s.events&TOUCHDOWN))
    }
    assert.equal(releases,1)
    assert.equal(landings,1)
  }
})

test('hosted and offline releases exclude the practice controls and URL opt-in',async()=>{
  const {readFileSync}=await import('node:fs')
  const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
  const page=read('dist/uoft.html')
  const script=page.match(/src="\.\/(classdash-[A-Z0-9]{8}\.js)"/)[1]
  for(const text of [page,read('dist/index.html'),read('dist/'+script),read('index.html')]) {
    assert.doesNotMatch(text,/practice-option|id="turbo"|get\(["']practice["']\)|Unlimited time and stamina/)
  }
})
