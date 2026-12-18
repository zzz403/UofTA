import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {Group, MeshLambertMaterial, Vector3} from 'three'
import {Batch} from '../src/city/geometry.js'
import {decodeBlocks} from '../src/city/data.js'
import {monuments} from '../src/city/monuments.js'
import {exteriors} from '../src/city/exteriors.js'
import {paving} from '../src/city/paving.js'
import {flights} from '../src/city/access.js'
import {gates} from '../src/city/gates.js'

const asset = name => inflateSync(readFileSync(new URL('../assets/'+name+'.bin',import.meta.url)))
test('construct every custom exterior and every visible urban tile, including distant LODs',async()=>{
  const group=new Group()
  const materials=Object.fromEntries(['blocks','street','pool','trim'].map(k=>[k,new MeshLambertMaterial()]))
  const names=new Set()
  const labels={add(f,x,y,z,w,h,title){
    assert.ok(f.at(x,y,z).every(Number.isFinite),String(title))
    assert.ok(w>0&&h>0&&String(title).trim(),'invalid lettering')
    names.add(title)
  }}
  const breathe=()=>{}
  await monuments(group,materials,labels,breathe)
  const data=JSON.parse(asset('streets'))
  const binary=asset('blocks')
  const surveyed=decodeBlocks(binary.buffer.slice(binary.byteOffset,binary.byteOffset+binary.byteLength))
  await exteriors(data,surveyed,group,materials,breathe)
  await paving(data,group,materials,breathe)
  assert.ok(names.size>80)
  assert.ok(group.children.filter(o=>o.name==='heritage').length>flights.length)
  for(const s of flights)assert.ok([s.c,s.s,s.h,s.length].every(Number.isFinite),s.id)
  for(const g of gates)assert.ok(surveyed.some(a=>a.id===g.building),g.id+' missing parent')
  for(const o of group.children){
    const g=o.geometry,attr=g.attributes,n=attr.position.count
    const where=o.name+' '+o.position.toArray().map(x=>x.toFixed(1)).join(', ')
    assert.ok(n&&g.index.count%3===0&&g.index.array.every(i=>i<n),where)
    assert.equal(attr.surface.itemSize,o.name==='blocks'?4:1,where)
    for(const a of Object.values(attr))assert.equal(a.count,n,where)
    if(attr.station)assert.ok(attr.station.array.every(Number.isFinite),where)
    const bounds=g.boundingSphere.clone().applyMatrix4(o.matrix)
    assert.ok(bounds.center.toArray().every(Number.isFinite)&&bounds.radius>0&&bounds.radius<2050,where)
    if(o.userData.lod){
      const [coarse,mid,full]=o.userData.lod
      assert.ok(coarse>=0&&coarse<=mid&&mid<=full&&full===g.index.count,where)
      assert.ok(o.userData.lod.every(k=>k%3===0),where)
    }
    g.dispose()
  }
  Object.values(materials).forEach(m=>m.dispose())
})

test('local building coordinates retain millimetre placement and camera-space bounds',()=>{
  const g=new Batch(true),root=new Group()
  const mat=new MeshLambertMaterial()
  g.box(-326.771,5.817,-406.818,7.925,10.954,2.726,0x754433,.018,3)
  g.rod([-323.67,2,-404.068],[-321.416,2.5,-403.084],.021,0x4b5171)
  const mesh=g.finish(mat,root,'heritage')
  const pos=mesh.geometry.attributes.position
  assert.ok(pos.array instanceof Int16Array)
  const box=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix).expandByScalar(.001)
  const point=new Vector3(),expected=new Vector3()
  for(let i=0;i<pos.count;i++){
    expected.fromArray(g.p,i*3)
    point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrix)
    assert.ok(point.distanceTo(expected)<.0005)
    assert.ok(box.containsPoint(expected))
  }
  mesh.geometry.dispose()
  mat.dispose()
})
