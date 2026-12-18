import {test} from 'node:test'
import assert from 'node:assert/strict'
import {studentGeometry} from '../src/people/wardrobe.js'
import {course,createCrowd} from '../src/race.js'
import {runSpeed,walkSpeed,walkMinutes,stridePhase} from '../src/city/pace.js'

test('the campus crowd shares compact vertex buffers across near and middle distances',()=>{
  const style={face:0xd49a73,cut:0x3f3629,pack:0x292a35,pants:0x403220,boot:0x403931,canopy:0x223567}
  const crowd=createCrowd()
  let bytes=0
  for(const far of [false,true])for(let i=0;i<course.types;i++){
    const g=studentGeometry(i,far,style)
    const pos=g.attributes.position
    assert.ok(pos.normalized && pos.array instanceof Int16Array)
    assert.ok(g.attributes.normal.normalized && g.attributes.normal.array instanceof Int8Array)
    assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius<2.25)
    for(const a of Object.values(g.attributes)){
      assert.equal(a.count,pos.count)
      bytes+=a.array.byteLength
    }
    for(const index of [g.index,g.userData.middle].filter(Boolean)){
      assert.equal(index.count%3,0)
      assert.ok(index.array.every(j=>j<pos.count))
      bytes+=index.array.byteLength
    }
    if(!far){
      assert.equal(g.index,g.userData.fine)
      assert.ok(g.userData.middle.count>0&&g.userData.middle.count<g.index.count)
    }
    const capacity=crowd.filter(person=>person.type===i).length+12
    bytes+=capacity*(16+2)*Float32Array.BYTES_PER_ELEMENT
    g.dispose()
  }
  assert.ok(bytes<6*1024*1024,'student buffer budget exceeded: '+bytes)
})
test('free roam pace and step cadence use metres and elapsed seconds',()=>{
  assert.equal(walkSpeed,1.85)
  assert.equal(runSpeed,8.4)
  assert.equal(walkMinutes(112),2)
  for(let hz of [30,60,120]){
    assert.equal(stridePhase(0,1/hz),0)
    assert.ok(Math.abs(hz*stridePhase(runSpeed/hz,1/hz)-3.35*Math.PI)<1e-5)
    assert.ok(stridePhase(walkSpeed/hz,1/hz)<stridePhase(runSpeed/hz,1/hz))
  }
})
