import { test } from 'node:test'
import assert from 'node:assert/strict'
import {quality} from '../src/quality.js'
const frames=(q,dt,n,active=true)=>{
  let changes=0
  for(let i=0;i<n;i++)changes+=Number(q.sample(dt,active))
  return changes
}
test('resolution follows sustained load without mistaking an idle frame cap for lag',()=>{
  const q=quality('unknown'),scale=()=>q.scale(768,390,3,true),full=scale()
  assert.equal(q.mode,'auto')
  assert.equal(frames(q,1/30,360,false),0)
  assert.equal(frames(q,1/60,316),0)
  assert.equal(frames(q,.061,3),0)
  assert.equal(frames(q,1/60,210),0)
  assert.ok(frames(q,.054,156)>=1)
  assert.ok(q.economy&&q.reduced)
  const min=scale()
  assert.ok(min<full&&min>.8)
  assert.equal(frames(q,1/60,120),0)
  assert.ok(frames(q,1/60,1700)>0)
  assert.ok(scale()>min)
})
test('player-selected graphics are stable and only change the rendering load',()=>{
  const q=quality('high'),pixels=()=>q.scale(1440,900,2,false)
  const hi=pixels()
  assert.ok(hi*hi*1440*900<=3200001)
  assert.equal(frames(q,.086,500),0)
  assert.equal(pixels(),hi)
  q.select('smooth')
  assert.ok(pixels()<hi&&q.reduced)
  assert.equal(frames(q,.01,6000),0)
  q.select('auto')
  assert.equal(pixels(),hi)
})

test('the free-roam pixel budget leaves headroom for reflections only in auto',()=>{
  const q=quality()
  const effective=roam=>q.scale(1440,900,2,false,roam)**2*1440*900
  assert.ok(effective(true)<=2350001&&effective(true)>2073600)
  assert.equal(q.scale(1280,720,1,false,true),1)
  assert.ok(effective(false)>3100000)
  q.select('high')
  assert.equal(effective(true),effective(false))
})

test('a browser capped at 30 Hz keeps full detail until frames actually miss refreshes',()=>{
  const q=quality()
  for(let i=0;i<18;i++)q.observe(i===2?.12:1/30)
  assert.equal(frames(q,1/30,480),0)
  assert.ok(!q.economy&&!q.reduced)
  assert.ok(frames(q,1/15,122)>=2)
  assert.ok(q.reduced)
  q.select('auto')
  assert.equal(frames(q,1/60,211),0)
  assert.ok(frames(q,1/30,300)>0)
})

test('a busy load on a 60 Hz display does not lower the frame target',()=>{
  const q=quality()
  for(let i=0;i<20;i++)q.observe(i%9===1?1/60:1/30)
  assert.ok(frames(q,1/30,300)>0)
  assert.ok(q.reduced)
})
