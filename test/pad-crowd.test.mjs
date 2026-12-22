import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createCrowd, free } from '../src/race.js'
import { pads, showPad, rimRadius, bedHeight, mountPad, showBounce } from '../src/trampoline.js'
import { jumpingStudent } from '../src/people/jumper.js'

test('complete walking circuits clear all three rims even after a full sidestep',()=>{
  const people=createCrowd()
  for (const [x,z] of [...pads,showPad]) {
    // Each sampled segment is at most 0.32 m. Check every point along
    // the segment, independent of walking speed or starting phase.
    const clearance=rimRadius+.14+.7+1.49+.445
    for (const p of people) {
      if (!p.pts) {
        assert.ok(Math.hypot(p.x-x,p.z-z)>clearance)
        continue
      }
      const pts=p.pts
      for(let i=0;i<pts.length-2;i+=2) {
        const a=pts[i]/1000-x, b=pts[i+1]/1000-z
        const dx=(pts[i+2]-pts[i])/1000, dz=(pts[i+3]-pts[i+1])/1000
        const u=Math.min(1,Math.max(0,-(a*dx+b*dz)/(dx*dx+dz*dz || 1)))
        assert.ok(Math.hypot(a+dx*u,b+dz*u)>clearance+Math.abs(p.side))
      }
    }
  }
})

test('the occupied trampoline is solid scenery and cannot start a third calibration',()=>{
  assert.equal(pads.length,2)
  const [x,z]=showPad
  assert.equal(mountPad({x,z,air:0}),false)
  assert.equal(free(x,z,x,z),false)
  assert.ok(free(x+4,z,x+4,z))
})

test('the jumping student lands on the flexing mat and rises clear each cycle',()=>{
  const group=new T.Group()
  const animate=jumpingStudent(group)
  const actor=group.children[0]
  const foot=new T.Vector3()
  const soles=[]
  const position=actor.geometry.attributes.position
  for(let i=0;i<position.count;i++) if(position.getY(i)<.002) soles.push(i)
  assert.ok(soles.length)
  let peak=0
  for(let tick=0;tick<=172;tick++) {
    const pose=showBounce(tick)
    animate(pose)
    group.updateMatrixWorld(true)
    let gap=Infinity
    for(const i of soles) {
      actor.getVertexPosition(i,foot).applyMatrix4(actor.matrixWorld)
      gap=Math.min(gap,foot.y-bedHeight+pose.sag)
    }
    assert.ok(gap>=0)
    if (pose.air===0) assert.ok(gap<.01)
    peak=Math.max(peak,gap)
  }
  assert.ok(peak>1.5)
})
