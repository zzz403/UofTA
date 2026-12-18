import assert from 'node:assert/strict'
import { test } from 'node:test'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import * as T from 'three'
import { garageAccess, inGarage } from '../src/city/landmark/access.js'
import { openings } from '../src/city/landmark/cutouts.js'
import { bays, chargers, columns, connections, deck, entrances, lift, parked,
  payStations, ramp, se, stairs, treads } from '../src/city/landmark/plan.js'
import { directory, findPlace } from '../src/city/places.js'
import { bethuneSite, welcomeBarriers } from '../src/city/welcome-path.js'
import { seatedBronze } from '../src/city/bethune.js'

test('garage and statue search, share links and the two distinct ground levels', () => {
  for (const [query, code] of [['地下车库','P1'],['白求恩雕像','BETH'],['Bethune','BETH'],
    ['Landmark Garage','P1'],['Hart House Circle','HHC'],['35 Hart House Circle','RAMP'],
    ['地热展廊','P1'],['车库电梯','PAV']]) {
    assert.equal(directory(query)[0].id, code, query)
  }
  const p = findPlace('P1')
  const a = garageAccess({ groundY: () => 0, free: () => true })
  assert.ok(p.below && inGarage(p.x,p.z))
  assert.equal(a.height(p.x,p.z), 0)
  a.reset(p.below)
  assert.equal(a.height(p.x,p.z), deck)
  const door = se.at(lift.u,lift.front+1.45)
  assert.ok(a.byLift(...door) && a.free(...door))
  assert.ok(!a.byLift(...se.at(0,lift.front+1.45)), 'lift triggered from stair')
  a.reset()
  assert.ok(a.byLift(...door) && a.free(...door))
  assert.equal(a.height(...door), 0)
})

test('four walk-down stairwells and the ramp change level in either direction', () => {
  const access = garageAccess({ groundY: () => 0, free: () => true })
  assert.equal(stairs.length, 4)
  for (const p of entrances) {
    const start = findPlace(p===se?'PAV':p===ramp?'RAMP':'P'+p.id)
    const [u,v] = p.local(start.x,start.z)
    assert.ok(Math.abs(u)<.003 && v<0 && Math.abs(p.s-Math.sin(start.yaw))<.001)
    assert.ok(!access.free(...p.at(0,.02),...p.at(0,-.02),true), 'street vehicle admitted')
    assert.ok(!access.free(...p.at(p.half-.13,.5),...p.at(p.half-.19,.5)))
    const n = Math.ceil((p.length+1-v)/.045)
    let before = [start.x,start.z], height = 0
    for (let i=1; i<=n*2; i++) {
      const t = 1-Math.abs(n-i)/n
      const at = p.at(0,v+t*(p.length+1-v))
      assert.ok(access.free(...at,...before),p.id+' step '+i)
      const next = access.step(...at)
      assert.ok(Math.abs(next-height)<.161,p.id+' height change at '+i)
      if (i===n)assert.ok(access.below && next===deck)
      height = next
      before = at
    }
    assert.ok(!access.below && height===0)
    // Walking on the lawn directly over a covered flight must not drop
    // the player onto the lower part of the stair.
    if (p!==ramp)assert.equal(access.step(...p.at(0,p.cut+.37)), 0)
  }
})

test('P1 markings match the bay inventory and its obstacles block the player', () => {
  assert.equal(bays.length, 236)
  assert.equal(bays.filter(b=>b.ev).length, 48)
  assert.equal(chargers.length*2, 48)
  assert.equal(bays.filter(b=>b.accessible).length, 7)
  assert.equal(new Set(columns.map(p=>p.id)).size, columns.length)
  for (const {x,z} of [...columns,...parked])assert.ok(!inGarage(x,z))
  for (const [x,z] of [...chargers,...payStations])assert.ok(!inGarage(x,z))
  for (const b of bays)if(b.accessible){
    assert.ok(inGarage(b.x,b.z))
    assert.ok(!inGarage(b.x+b.s*2.44,b.z-b.s*.462))
  }
  for (const {path,p} of connections)for (const at of path)
    assert.ok(inGarage(...at),p.id+' disconnected corridor')
})

test('the same indexed outdoor mesh opens for free roam and restores for a race', () => {
  const g = new T.PlaneGeometry(240,240).rotateX(-Math.PI/2)
  g.setAttribute('weight', new T.Float16BufferAttribute(new Uint16Array(4),1))
  for(let i=0;i<4;i++)g.attributes.weight.setX(i,g.attributes.uv.getX(i))
  const scene = new T.Scene(), root = new T.Group()
  const mesh = new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
  mesh.name='grass'
  scene.add(mesh)
  const cuts = openings(scene,root)
  const down = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1)
  const covered = ([x,z])=>{
    down.ray.origin.set(x,.5,z)
    return down.intersectObject(mesh,false).length>0
  }
  cuts.setActive(true)
  const clipped = mesh.geometry
  assert.notEqual(clipped,g)
  for (const p of entrances) {
    assert.ok(!covered(p.at(0,p.cut/2)))
    assert.ok(!covered(p.at(-p.half+.17,p.cut-.03)))
    assert.ok(covered(p.at(p.half+.21,p.cut/2)))
    assert.ok(covered(p.at(0,p.cut+.38)))
  }
  const {weight,uv,position} = clipped.attributes
  assert.ok(weight.count===uv.count && position.count===weight.count)
  for(let i=0;i<weight.count;i++)assert.ok(Math.abs(weight.getX(i)-uv.getX(i))<.002)
  cuts.setActive(false)
  assert.equal(mesh.geometry,g)
  for (const p of entrances)assert.ok(covered(p.at(0,p.cut/2)))
  cuts.setActive(true)
  assert.equal(mesh.geometry,clipped)
  cuts.setActive(false)
  cuts.dispose()
})

// Load the real batches and sign atlas without loading the outdoor textures
// or requiring WebGL. The dummy canvas still exercises the packing and UVs.
async function structures(){
  const {outputFiles:[file]} = await build({
    stdin:{resolveDir:resolve('src/city/landmark'),contents:`
      import * as T from 'three'
      import { entries } from './entries.js'
      import { interior } from './interior.js'
      import { Fabric } from './fabric.js'
      import { lettering } from './lettering.js'
      export function assemble(make){
        const group=new T.Group(), b=new Fabric(), glass=new Fabric()
        const letters=lettering(group,'signs')
        const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
        make(b,glass,letters)
        const mesh=b.finish(mat,group,'structure')
        const signs=letters.finish()
        const panes=glass.finish(mat,group,'windows')
        return {mesh,panes,signs}
      }
      export const top=assemble(entries), lower=assemble(interior)
    `},
    bundle:true,write:false,format:'esm',platform:'node',
    define:{document:'mockCanvas'},
    banner:{js:'const mockCanvas={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}'},
    plugins:[{name:'skip-outdoor-textures',setup(b){
      b.onLoad({filter:/\/kit\.js$/},()=>({contents:'export const tex={}'}))
      b.onLoad({filter:/\/daylight\.js$/},()=>({contents:'export const viewProbe={value:null}'}))
    }}]
  })
  return import('data:text/javascript;base64,'+Buffer.from(file.text).toString('base64'))
}

test('rendered steps, ramp and passages supply a floor and headroom at walking height', async () => {
  const {top,lower}=await structures()
  for(const {mesh,panes,signs} of [top,lower]){
    for(const m of [mesh,panes,signs]){
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
      assert.ok(m.geometry.index.count>0)
    }
    const {width,height}=signs.material.map.image
    assert.ok(width<=2048 && height<=2048,'sign atlas exceeds 2K at '+width+' × '+height)
    assert.ok(signs.geometry.attributes.uv.array.every(n=>n>=0&&n<=1))
  }
  const down = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.12)
  const check = (mesh,[x,z],y,reason)=>{
    down.ray.origin.set(x,y+2.06,z)
    const hit=down.intersectObject(mesh,false)[0]
    assert.ok(hit && Math.abs(hit.point.y-y)<.06,reason+' floor at '+[x,z]+' got '+hit?.point.y)
  }
  for (const p of stairs)for(const {v,to,y} of treads)
    check(top.mesh,p.at(.138,(v+to)/2),y,p.id)
  for(let i=0;i<42;i++){
    const v=ramp.length*(i+.5)/42
    check(top.mesh,ramp.at(-1.4,v),ramp.height(v),'motor ramp')
  }
  for (const {path,p} of connections)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i]
    check(lower.mesh,[(x+a)/2,(z+b)/2],deck,p.id)
  }
})

test('seated bronze has finite cast surfaces, a curved inscription and a solid base', () => {
  const g=seatedBronze()
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert.ok(max.y>1.35 && max.y<1.56 && min.y>0)
  assert.ok(min.x<-.32 && max.x>.32 && max.z>.5)
  const {position,normal,uv}=g.attributes
  for(const attr of [position,normal,uv])assert.ok(attr.array.every(Number.isFinite))
  assert.ok(!g.attributes.joint)
  let count=0
  for(let i=0;i<uv.count;i++)if(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1){
    count++
    assert.ok(position.getZ(i)>.25 && position.getY(i)<.92)
  }
  assert.ok(count>150)
  const posts=[]
  welcomeBarriers({line(){},box(){},post:(x,z)=>posts.push([x,z])})
  assert.ok(posts.some(([x,z])=>x===bethuneSite.x&&z===bethuneSite.z))
  g.dispose()
})

