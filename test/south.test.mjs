import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { examBridge, haultainBridge, hospitalBridge, marsBridge, whitneyBridge } from '../src/city/south-bridges.js'
import { Batch } from '../src/city/geometry.js'
import { southModels } from '../src/city/south.js'
import { decodeBlocks, segments } from '../src/city/data.js'
import { walking } from '../src/city/walking.js'

const unpack = name => inflateSync(readFileSync(new URL('../assets/' + name + '.bin', import.meta.url)))
const data = JSON.parse(unpack('streets'))
const bytes = unpack('blocks')
const survey = decodeBlocks(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
const nav = walking(data, survey)

test('South campus approaches, landings and doors stay accessible from their sidewalks', () => {
  // Coordinates measured independently of the local frames in south-access.
  const paths = [
    ['MP east', -238.5, 40.92, -267.7, 39.71, 11, 1.918],
    ['MP west', -319.2, 39.29, -277.86, 39.59, 11, 1.918],
    ['MP east terrace',-257.47,-26.05,-257.93,36.44,0,1.918],
    ['MP west terrace',-305.22,-25.94,-305.32,35.09,0,1.918],
    ['MP north return',-305.22,-25.94,-257.47,-26.05,0,1.918],
    ['MP tower west',-311.81,39.19,-311.84,76.66,0,1.918],
    ['MP Russell', -281.55, 92.9, -281.29, 65.04, 11, 1.918],
    ['WB 184', -54.838, 300, -54.75, 289.85, 10, 1.467],
    ['WB 200', -121.39, 300, -121.29, 289.85, 10, 1.467],
    ['KS west of rail', -202.9, 296, -202.94, 277.92, 16, 2.473],
    ['KS east of rail', -201.57, 296, -201.58, 277.92, 16, 2.473],
    ['KS bookshop', -190.01, 215.93, -193.6, 215.87, 4, .613],
    ['AB', -227.24, 91.21, -227.14, 83.51, 0, 0],
    ['MC', 3.2, 219.32, 19.48, 219.28, 0, 0],
    ['MB west lane', 60.017, 300.117, 60.019, 289.769, 19, 3.078],
    ['MB east lane', 61.798, 300.117, 61.786, 289.769, 19, 3.078],
    ['MB King north', 12.633, 276.299, 19.362, 276.336, 17, 2.981],
    ['MB King south', 12.633, 278.199, 19.362, 278.206, 17, 2.981],
    ['AP right', -321.83, 105.627, -321.828, 109.311, 6, .999],
    ['AP left', -309.437, 105.693, -309.435, 109.388, 6, .999],
    ['FI left', -285.432, 294.71, -285.393, 275.346, 0, 0],
    ['FI right', -282.759, 294.71, -282.498, 275.364, 0, 0],
    ['HS', 86.14, 321.609, 86.136, 327.238, 4, .645],
    ['EX', 54.421, 389.786, 57.094, 389.782, 0, 0],
    ['PB north', 209.462, 247.703, 209.521, 256.811, 0, 0],
    ['FG College west',154.786,292.334,154.728,278.19,0,0],
    ['FG College east',157.661,292.185,157.651,278.197,0,0],
    ['FG north',161.663,197.893,161.686,206.383,0,0],
    ['FG Taddle Creek',140.437,257.738,146.686,257.747,12,1.965],
    ['HU west',-339.07,205.044,-332.015,205.094,0,0],
    ['HU Huron sidewalk',-337.539,184.987,-337.645,211.094,0,0],
    ['HU service bay',-328,236.43,-328,225.84,0,0],
    ['HU service lane',-336.74,230.18,-291.548,230.681,0,0],
    ['NB steps',-441.25844,38.91624,-436.78447,34.79477,4,.669],
    ['NB arcade',-437.257,35.232,-442.421,29.6239,0,.669],
    ['SB east service lane',-391.734,53.45,-391.723,92.318,0,0],
    ['SB Ursula Franklin',-391.723,92.318,-408.986,92.299,0,0],
    ['SB steps',-408.986,92.299,-408.84,87.732,5,.847],
    ['VI west path',-155.536,47.07,-107.172,46.962,0,0],
    ['VI east path',-101.496,46.338,-97.416,44.938,0,0],
    ['VI corner',-97.416,44.938,-96.7,42.717,0,0],
    ['VI lawn connection',-96.7,42.717,-93.67,41.79,0,0],
    ['MR',194.671,125.596,166.561,125.461,2,.347],
    ['VI',-106.13,46.33,-106.13,42.649,0,0],
    ['TT west',-482.681,264.693,-477.477,264.864,0,0],
    ['TT café',-456.88,288.421,-456.886,285.602,0,0],
    ['NL east',228.963,206.72,222.81,212.92,8,1.289],
    ['NL south',224.873,252.663,224.896,244.42,0,0],
    ['CG',202.57,36.713,187.594,36.493,4,.661],
    ['PG west',-170.638,116.366,-161.737,116.49,0,0],
    ['PG south',-141.36,129.842,-141.279,127.289,0,0],
    ['CU',-165.443,229.24,-144.797,230.171,5,.857],
    ['PT bridge',-27.316,218.875,-65.993,218.882,0,0],
    ['PT north',-21.041,217.314,-21.035,228.62,0,0],
    ['PT south',-12.158,250.433,-20.226,250.351,0,0],
    ['EA east', -66.762,218.394,-69.336,218.238,3,.489],
    ['EA north', -85.935,210.485,-85.935,213.438,0,0],
    ['RS south',104.211,263.517,104.21,261.717,0,0],
    ['RS north',94.761,189.195,94.754,191.54,0,0],
    ['HA', 66.243, 249.398, 66.218, 248.497, 0, 0],
    ['PB east', 235.981, 281.72, 224.412, 281.624, 0, 0],
    ['DON east', 117.967, 277.439, 117.916, 254.47, 0, 0],
    ['DON west', 117.18, 271.228, 116.71, 254.59, 0, 0],
    ['SRI park', 374.261, 280.745, 380.847, 280.808, 0, 0],
    ['SRI park walk', 374.225, 300.289, 374.059, 280.808, 0, 0],
    ['MaRS West',322.649,361.924,337.6,361.924,0,0],
    ['MaRS 101 College',443.54,321,443.54,334.91,6,1.023],
    ['MaRS College west',377.32,322,377.32,340.523,0,0],
    ['MaRS College east',467.4,322,467.4,340.424,0,0],
    ['MaRS East',524.9,322,524.9,340.65,0,0],
    ['SRI', 410.04, 301.89, 410.05, 293.91, 0, 0],
    ['EX heritage', 54.421, 398.634, 57.118, 398.621, 0, 0],
  ]
  for (const [label, x, z, u, v, steps, landing] of paths) {
    assert.ok(nav.clear(x,z,u,v) && nav.clear(u,v,x,z), label + ' blocked')
    assert.ok(nav.route(x,z,u,v), label + ' missing from navigation graph')
    const n = Math.ceil(Math.hypot(u-x, v-z)/.05)
    let previous = nav.groundY(x,z), count = 0
    for (let i=1; i<=n; i++) {
      const a = x+(u-x)*i/n, b = z+(v-z)*i/n, h = nav.groundY(a,b)
      assert.ok([4,5,9].includes(nav.surface(a,b)), label + ' discontinuity ' + [a,b])
      if(h-previous>.08) count++
      previous = h
    }
    assert.equal(count, steps, label + ' riser count')
    assert.ok(Math.abs(previous-landing)<.005, label + ' incorrect landing level')
  }
  assert.ok(!nav.clear(-202.65,280,-201,280), 'College Street centre handrail')
  assert.ok(!nav.clear(-252,27,-258,27), 'closed side of the McLennan terrace')
  // Eye-level surfaces that project beyond the survey wall. The door
  // itself must stop the player once the approach above reaches it.
  for(const [x,z] of [
    [-121,289.55],[-54.75,289.62],[86.219,327.393],[-408.838,87.432],
    [-331.646,205.093],[94.762,191.92],[381.014,278.84],[-161.509,117.74],
  ])assert.ok(!nav.free(x,z),'Door leaf behind player at '+[x,z])
})

test('Covered corridors span the route without closing it at ground level', () => {
  const paths = [
    [haultainBridge, 18.44,248.721,73.06,249.52, 2.54],
    [haultainBridge, 54,255,70,255, 2.54],
    [examBridge, 54.26,363.249,96.43,363.526, 7.53],
    [hospitalBridge, -429.737,174.214,-429.684,190.982, 3.98],
    [marsBridge, 365.21,433.24,400.3,433.8, 24.36],
    [whitneyBridge, 517.58,-12.48,517.31,12.626, 4.16],
  ]
  for(const [build,x,z,u,v,minY] of paths) {
    const b = new Batch(true)
    build(b)
    const heights = b.p.filter((_,i) => i%3===1)
    assert.ok(heights.length && Math.min(...heights)>=minY, build.name + ' clearance')
    assert.ok(nav.clear(x,z,u,v) && nav.clear(u,v,x,z), build.name + ' wall')
    assert.ok(nav.route(x,z,u,v), build.name + ' missing from navigation graph')
  }
})

test('New south campus models fit their near-detail budget and have finite geometry', () => {
  for (const build of southModels) {
    const b = new Batch(true)
    build(b, {add() {}})
    const tris = b.levels.reduce((n,level) => n + level.length/3, 0)
    assert.ok(tris>0 && tris<15000, build.name + ' uses ' + tris + ' triangles')
    assert.ok(b.p.every(Number.isFinite), build.name)
  }
})

// The footprint remains the collision source. Missing any section leaves an
// invisible wall. Intersect each visible triangle with the player's eye plane
// and cover the exterior edges at a spacing smaller than one doorway.
function sectionWalls(builds,h=1.65){
  const lines=[]
  for(const build of builds){
    const b=new Batch(true)
    build(b,{add(){}})
    const p=b.p
    for(const face of b.levels){
      for(let j=0;j<face.length;j+=3){
        const hits=[]
        for(let k=0;k<3;k++) {
          const a=face[j+k]*3,c=face[j+(k+1)%3]*3,y=p[a+1],Y=p[c+1]
          if((y<h)===(Y<h))continue
          const t=(h-y)/(Y-y)
          hits.push([p[a]+(p[c]-p[a])*t,p[a+2]+(p[c+2]-p[a+2])*t])
        }
        if(hits.length===2)lines.push([...hits[0],...hits[1]])
      }
    }
  }
  return lines
}
function wallAt(edges,x,z,tolerance) {
  for(const [a,b,c,d] of edges){
    const u=c-a,v=d-b,r=u*u+v*v
    const t=r?Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/r)):0
    const dx=a+u*t-x,dz=b+v*t-z
    if(dx*dx+dz*dz<tolerance*tolerance)return true
  }
  return false
}
function mapEdges(ids){
  const edge=[]
  for(const [id,,,polys] of data.blocks)if(ids.includes(id)){
    for(const ring of polys){
      for(let i=0;i<ring.length;i+=2){
        const a=.1*ring[i],b=.1*ring[i+1],u=.1*ring[(i+2)%ring.length],v=.1*ring[(i+3)%ring.length]
        const count=Math.ceil(Math.hypot(a-u,b-v)/.61)
        for(let j=0;j<count;j++)edge.push([a+(u-a)*j/count,b+(v-b)*j/count])
      }
    }
  }
  return edge
}

test('Borden’s curved passage clears the loading yard at ground level', () => {
  const models=survey.filter(m=>m.id===758)
  const link=southModels.find(f=>f.name==='northBorden')
  assert.ok(link && models.length)
  const visible=[link,b=>models.forEach(model=>segments(model,(a,c,d)=>b.triangle(a,c,d,0x777777)))]
  const lower=sectionWalls(visible,3.42)
  const upper=sectionWalls(visible,4.5)
  const a=[-427.111,54.336],c=[-391.734,53.45]
  assert.ok(nav.clear(...a,...c) && nav.clear(...c,...a))
  assert.ok(nav.route(...a,...c))
  let underBridge=false
  for(let i=0;i<=360;i++){
    const x=a[0]+(c[0]-a[0])*i/360,z=a[1]+(c[1]-a[1])*i/360
    assert.ok([1,5].includes(nav.surface(x,z)),'Unpaved yard at '+[x,z])
    assert.ok(!wallAt(lower,x,z,.19),'Low bridge section at '+[x,z])
    if(wallAt(upper,x,z,.12))underBridge=true
  }
  assert.ok(underBridge)
})

test('The three MaRS models cover both collision footprints and the court', () => {
  const parts=southModels.filter(f=>['marsCollegeWing','marsWestTower','marsLabs'].includes(f.name))
  assert.equal(parts.length,3)
  const walls=sectionWalls(parts)
  const samples=mapEdges([232841977,-13233060])
  assert.ok(samples.length>800)
  for(const [x,z] of samples)assert.ok(wallAt(walls,x,z,.16),'MaRS footprint gap at '+[x,z])
})

test('Cumberland House and the Queen’s Park subway pavilion meet their collision edges',()=>{
  const ref=survey.find(m=>m.id===3903)
  assert.ok(ref)
  const lines=sectionWalls([b=>segments(ref,(a,c,d)=>b.triangle(a,c,d,0x808080))])
  const house=sectionWalls(southModels.filter(f=>f.name==='cumberlandHouse'))
  assert.ok(lines.length>=28)
  for(const [x,z,u,v] of lines){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.42)
    for(let j=0;j<=n;j++)assert.ok(wallAt(house,x+(u-x)*j/n,z+(v-z)*j/n,.085),'Cumberland gap at '+[x,z])
  }
  const subway=sectionWalls(southModels.filter(f=>f.name==='queensParkPavilion'))
  const samples=mapEdges([110121058])
  assert.ok(samples.length>=60)
  for(const [x,z] of samples)assert.ok(wallAt(subway,x,z,.11),'Pavilion gap at '+[x,z])
})
