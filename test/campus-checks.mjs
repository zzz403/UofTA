import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { decodeBlocks } from '../src/city/data.js'
import { arcAngles,arcXY,arcRise } from '../src/city/bancroft.js'
import { rampPoint, rampHeight } from '../src/city/rehab-access.js'
import { westEnd, westLevel, eastLevel, slope } from '../src/city/music-access.js'
import { centralFlights,landingPoint,devonPool } from '../src/city/central-access.js'
import { fisher } from '../src/city/access.js'
import { fisherWest, westPoint } from '../src/city/fisher-access.js'
import { walking } from '../src/city/walking.js'
import { garageAccess, inGarage } from '../src/city/landmark/access.js'
import { wayfinding } from '../src/city/landmark/route.js'
import { se, lift } from '../src/city/landmark/plan.js'
import { gates } from '../src/city/gates.js'
import { welcomeWalk, welcomeStairs, canopyPosts, deckY } from '../src/city/welcome-path.js'
import { places, origin, directory } from '../src/city/places.js'

const unpack = name=>inflateSync(readFileSync(new URL('../assets/'+name+'.bin',import.meta.url)))

export function checkCampus(omitted){
  const data=JSON.parse(unpack('streets'))
  const buffer=unpack('blocks')
  const models=decodeBlocks(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
  const nav=walking(data,models,omitted)
  const travel=wayfinding(nav),level=garageAccess(nav)
  function checkStops(a,b){
    const label=a.id+' → '+b.id
    if(!a.below&&!b.below)return checkPath(label,[a.x,a.z],[b.x,b.z])
    const route=travel(a,b)
    assert.ok(route,label+' no route')
    assert.deepEqual(route[0].slice(0,2),[a.x,a.z])
    assert.deepEqual(route.at(-1).slice(0,2),[b.x,b.z])
    level.reset(a.below)
    for(let i=1;i<route.length;i++){
      const [x,z]=route[i-1],[u,v]=route[i]
      if(!route[i-1][2]&&!route[i][2]){
        assert.ok(!level.below&&nav.clear(x,z,u,v),label+' surface')
        continue
      }
      const n=Math.ceil(Math.hypot(u-x,v-z)/.045)
      let px=x,pz=z
      for(let j=1;j<=n;j++){
        const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
        assert.ok(level.free(X,Z,px,pz),label+' obstruction at '+X+', '+Z)
        level.step(X,Z)
        px=X;pz=Z
      }
    }
    assert.equal(level.below,b.below,label+' wrong floor')
  }
  nav.connected()
  assert.equal(data.version,2)
  assert.ok(data.sections.length>0 && data.sections.length%4===0,'Missing facade collision')
  assert.ok(data.sections.every(n=>Number.isInteger(n)&&Math.abs(n)<250000),'Invalid centimetre guards')
  assert.equal(places.length,new Set(places.map(p=>p.id)).size)
  const checkPath=(label,a,b,max=Infinity)=>{
    const route=nav.route(...a,...b)
    assert.ok(route,label+' no route')
    assert.deepEqual(route[0],a)
    assert.deepEqual(route.at(-1),b)
    let length=0
    for(let i=1;i<route.length;i++){
      const [x,z]=route[i-1],[u,v]=route[i]
      assert.ok(nav.clear(x,z,u,v),label+' blocked at '+[x,z,u,v])
      length+=Math.hypot(x-u,z-v)
    }
    assert.ok(length<=max,label+' unexpected detour '+length)
  }
  for (const [x,z] of [[431.336,-592.528],[433.453,-593.078],[119.898,252.842],[-193.838,191.165],[419.695,-526.084]])
    assert.ok(!nav.free(x,z),'Unprotected facade return '+x+', '+z)
  checkPath('ES 1050 via the curved ramp',[-355.666,19],[-369.482,12.317],29)
  for (const walk of [welcomeWalk,[...welcomeWalk].reverse()]) {
    checkPath('Medical Sciences through walk',walk[0],walk.at(-1),157)
    for (let i=1;i<walk.length;i++) {
      const [x,z]=walk[i-1],[u,v]=walk[i]
      assert.ok(nav.clear(x,z,u,v),'Welcome Path blocked at '+[x,z,u,v])
      if(i>=4 && i<=9) assert.equal(nav.groundY(x,z),deckY,'Gap in raised terrace at '+[x,z])
    }
  }
  for(const f of welcomeStairs){
    for(const {v,to,y} of f.steps)assert.equal(nav.groundY(...f.at(0,(v+to)/2)),y)
    for(const u of f.rails)assert.ok(!nav.free(...f.at(u,1.5)),'Missing stair rail')
  }
  for (const [x,z] of canopyPosts)assert.ok(!nav.free(x+.25,z),'Missing MS column')
  // A player following the share link and pressing forward should walk
  // between the handrails, without having to align the camera first.
  const ms=places.find(p=>p.id==='MS')
  for(const angle of [ms.yaw-.04,ms.yaw,ms.yaw+.04]){
    const x=ms.x+Math.sin(angle)*32,z=ms.z-Math.cos(angle)*32
    assert.ok(nav.clear(ms.x,ms.z,x,z),'Medical Sciences arrival points at a handrail')
    assert.equal(nav.groundY(x,z),deckY,'Medical Sciences arrival misses the covered walk')
  }
  for(const p of places) {
    assert.equal(directory(p.id)[0]?.id,p.id)
    assert.ok(p.below?inGarage(p.x,p.z):nav.free(p.x,p.z),p.id+' spawn')
    checkStops(origin,p)
  }
  const garage=places.find(p=>p.id==='P1')
  const [ex,ez]=se.at(lift.u,lift.front+1.45)
  checkStops({id:'Lift',x:ex,z:ez,below:false},garage)
  for(const p of places.filter(p=>['PAV','PNW','PSW','PNE','RAMP','BETH'].includes(p.id))){
    checkStops(p,garage)
    checkStops(garage,p)
  }
  for(const gate of gates){
    const L=gate.depth/2+3
    const a=gate.world(0,L),b=gate.world(0,-L)
    assert.ok(nav.clear(...a,...b),gate.id+' impassable')
    assert.ok(nav.clear(...b,...a),gate.id+' impassable reverse')
    for(const s of [-1,1]){
      const at=gate.id==='VICN'?s*3.23:0
      assert.ok(!nav.free(...gate.world(s*gate.width/2,at)),gate.id+' missing jamb')
    }
    checkPath(gate.id,a,b,L*2+4)
  }
  for(const x of [475,492,502])for(const z of [-446,-461]){
    const a=[x,-453.94],b=[480.372,z]
    const budget=Math.abs(x-b[0])+Math.abs(z-a[1])+2
    checkPath('Lower Burwash cross passage',a,b,budget)
    checkPath('Lower Burwash return',b,a,budget)
  }
  for(const [name,a,b] of [
    ['Upper Burwash path',[480.09,-512.19],[479.51,-479.7]],
    ['Chestnut sidewalk',[509.7,992],[509.9,1062]],
    ['Chestnut arcade',[514.569,1023.32],[514.681,1060.831]],
    ['Chestnut lobby',[508,1058.53],[515.19,1058.53]],
    ['Larkin arcade',[-35.469,-442.082],[-35.44,-476.039]],
    ['Ignatieff entrance',[-44.7,-475.9],[-30.71,-475.894]],
    ['Lawson quad',[77.33,-452.71],[77.555,-484.81]]
  ]){
    assert.ok(nav.clear(...a,...b)&&nav.clear(...b,...a),name+' obstructed')
    checkPath(name,a,b,Math.hypot(a[0]-b[0],a[1]-b[1])+4)
  }
  for(const stair of centralFlights){
    const start=landingPoint(stair,0,stair.length+.69),top=landingPoint(stair,0,.713)
    assert.ok(nav.clear(...start,...top)&&nav.clear(...top,...start),stair.id+' stair blocked')
    assert.ok(Math.abs(nav.groundY(...top)-stair.h)<.002,stair.id+' stair landing')
    for(let i=0;i<stair.n;i++){
      const p=landingPoint(stair,0,stair.length-stair.d*(i+.5)-(i>=stair.n*.5?(stair.rest||0):0))
      const rise=(stair.base??.057)+(i+1)*stair.rise
      assert.ok(Math.abs(nav.groundY(...p)-rise)<.002,stair.id+' tread '+i)
    }
  }
  for(const u of [-1,0,1]){
    const a=westEnd(u,35.2),b=westEnd(u,.79)
    assert.ok(nav.clear(...a,...b)&&nav.clear(...b,...a),'music school west bridge')
    for(let v=1;v<=34;v+=3)assert.ok(Math.abs(nav.groundY(...westEnd(u,v))-westLevel(v))<.002,'bridge slope')
  }
  assert.ok(!nav.clear(...westEnd(0,18),...westEnd(3,18)),'footbridge guard missing')
  const middle=(slope.east+slope.west)*.5
  assert.ok(nav.clear(middle,slope.bottom+.38,middle,slope.top-1.1),'east lobby ramp')
  for(let z=slope.top;z<slope.bottom;z+=.5)assert.ok(Math.abs(nav.groundY(middle,z)-eastLevel(z))<.002,'music ramp')
  const simcoeStart=rampPoint(10,.814),simcoeEnd=rampPoint(0,.728)
  assert.ok(nav.clear(...simcoeStart,...simcoeEnd)&&nav.clear(...simcoeEnd,...simcoeStart),'Simcoe ramp obstructed')
  for(let u=0;u<9.4;u+=.35)assert.ok(Math.abs(nav.groundY(...rampPoint(u,.875))-rampHeight(u))<.001)
  for(const [a,b] of [
    [[69.45,-145.98],[72.753,-143.775]],
    [[72.753,-143.775],[78.179,-142.19]],
    [[76.187,-128.52],[76.72,-141.017]],
    [[76.72,-141.017],[78.179,-142.19]],
    [[-164.11,-185.61],[-145.673,-185.61]]
  ])assert.ok(nav.clear(...a,...b)&&nav.clear(...b,...a),'covered approach or observatory terrace')
  assert.ok(nav.groundY(76.7,-141.06)>1.12)
  assert.ok(!nav.clear(75.9,-138.839,70.98,-138.839),'west terrace railing')
  const [poolX,poolZ,pondWidth,pondDepth]=devonPool
  assert.ok(!nav.clear(poolX-pondWidth*.6,poolZ,poolX+pondWidth*.6,poolZ),'reflecting pool long edge')
  assert.ok(!nav.clear(poolX,poolZ-pondDepth,poolX,poolZ+pondDepth),'reflecting pool short edge')
  checkPath('Devonshire through garden to Graham',[-40,-381.411],[-.151,-381.03],47.6)
  checkPath('Whitney passage from St George',[-168.51,-276.616],[-100,-276.616],70.1)
  assert.ok(nav.clear(-168.51,-276.616,-100,-276.616),'Whitney gate or path obstructed')
  checkPath('Devonshire to Massey court',[-52,-363.2],[-78,-363.2],27.6)
  assert.ok(nav.clear(-53,-363.2,-80,-363.2),'Massey gate obstructed')
  assert.ok(!nav.free(-84.6,-369.7),'Massey bell tower collision missing')
  for(const z of [4.25,5.25,6.18]) assert.ok(nav.clear(-319.66,z,-406,z),'Bancroft colonnade')
  for(const radius of [1.05,1.095,1.145]){
    let prior
    for(const angle of arcAngles.slice(0,-1)){
      const p=arcXY(angle,radius)
      assert.ok(nav.free(...p),'ES1050 ramp clearance')
      assert.equal(nav.surface(...p),5,'ES1050 paving')
      assert.ok(Math.abs(nav.groundY(...p)-arcRise(angle))<.002,'ES1050 deck mismatch')
      if(prior)assert.ok(nav.clear(...prior,...p)&&nav.clear(...p,...prior),'ES1050 ramp blocked')
      prior=p
    }
  }
  checkPath('Slype to the main quad',[442,-300.14],[477,-300.33],36)
  checkPath('Sorbara to courtyard',[590,-283.05],[628.4,-282.81],39.6)
  assert.ok(nav.clear(590,-283.05,628.4,-282.81),'Tree blocks covered walk')
  assert.ok(!nav.clear(477,-300.28,493,-300.73),'Sculpture missing')
  checkPath('Beside Knox fence',[-82.5,33.45],[.78,3.35])
  const longRoute=nav.route(-115,-135.1,495,1023).slice(1)
  for(const [x,z] of [[-123.1,-135.1],[-116,-132],[-111.5,-122.44]]){
    const reconnect=nav.rejoin(x,z,longRoute)
    assert.ok(reconnect?.length,'No route after diversion')
    assert.deepEqual(reconnect.at(-1),[495,1023])
    assert.ok(nav.clear(x,z,...reconnect[0]),'Bad return to route')
    for(let i=1;i<reconnect.length;i++)assert.ok(nav.clear(...reconnect[i-1],...reconnect[i]))
    assert.equal(reconnect.at(-1),longRoute.at(-1),'Expected to reuse the verified tail')
  }
  if(process.env.CAMPUS_ALL_ROUTES==='1'){
    let n=0
    for(const p of places)for(const q of places)if(p!==q){
      checkStops(p,q)
      n++
    }
    console.log(n+' directed routes checked')
  }
  const quad=places.find(p=>p.id==='SDQ'),street=places.find(p=>p.id==='SD')
  for(const z of [-135.11,-135.81,-134.61]){
    for(const [from,to] of [[quad.x,street.x],[street.x,quad.x]]){
      let prev=from
      const count=Math.ceil(Math.abs(to-from)/.035)
      for(let i=1;i<=count;i++){
        const x=from+i/count*(to-from)
        assert.ok(nav.free(x,z,prev,z),'Obstruction at Sir Dan’s '+[x,z])
        assert.ok(Math.abs(nav.groundY(x,z)-nav.groundY(prev,z))<.17,'Step too high')
        prev=x
      }
      checkPath('Sir Dan’s to St George',[from,z],[to,z],Math.abs(to-from)+1.7)
    }
  }
  assert.ok(!nav.clear(-183,-141,-114,-141),'West wall missing')
  assert.ok(nav.groundY(-155,-135.11)>.31)
  const approach=(start,end,z,count,expected)=>{
    let rises=0,prev=nav.groundY(start,z)
    for(let x=start;x>end;x-=.04){
      assert.ok(nav.free(x,z),'Stair blocked at '+[x,z])
      const h=nav.groundY(x,z)
      if(h>prev)rises++
      assert.ok(h>=prev&&h-prev<.211,'Unexpected step at '+[x,z,h])
      prev=h
    }
    assert.equal(rises,count)
    assert.ok(Math.abs(prev-expected)<.001)
  }
  for(const z of [-170.2,-157.8,-146.6,-135.5,-125.3])approach(-194,-205.9,z,11,1.64)
  approach(-188,-197.93,182.64,6,.597)
  checkPath('Thomas Fisher stairs',[-192,-348.1],[-224,-355.9],40)
  checkPath('Thomas Fisher exit',[-224,-355.9],[-192,-348.1],40)
  function flight(name,start,arrival,n,top) {
    assert.ok(nav.clear(...start,...arrival)&&nav.clear(...arrival,...start), name+' blocked')
    const N=Math.ceil(Math.hypot(start[0]-arrival[0],start[1]-arrival[1])/.029)
    let steps=0
    let prev=nav.groundY(...start)
    for(let i=1;i<=N;i++){
      const pt=start.map((a,k)=>a+(arrival[k]-a)*i/N)
      const h=nav.groundY(...pt)
      if(h>prev+.0001)steps++
      assert.ok(h>=prev-.0001&&h-prev<=.235,name+' bad step at '+pt)
      prev=h
    }
    assert.equal(steps,n,name+' count')
    assert.ok(Math.abs(prev-top)<1e-4,name+' top')
  }
  for(const u of [-1.17,1.17])flight('Fisher west',westPoint(u,fisherWest.length+.72),westPoint(u,.69),26,3.7)
  assert.ok(!nav.clear(...westPoint(-1,9),...westPoint(1,9)),'Fisher west central rail missing')
  assert.ok(nav.clear(-243.22,-321,-243.22,-334),'Fisher west bypass')
  for(const u of [-2.41,-1,0,1,2.41]){
    const run=v=>[fisher.x+fisher.s*v+fisher.c*u,fisher.z+fisher.c*v-fisher.s*u]
    flight('Fisher',run(14.2),run(0),26,3.7)
  }
  assert.ok(Math.abs(nav.groundY(-224,-355.9)-3.7)<1e-6)
  for(const z of [166.9,172.05,176.29,180.01])flight('Galbraith',[-168,z],[-149.12,z],5,.822)
  flight('Fleming north',[-22.3,152.936],[-29.104,152.936],5,.842)
  flight('Fleming south',[-22.3,194.477],[-29.232,194.477],7,1.1)
  flight('One Spadina',[-496.65,132.14],[-496.65,128.59],6,.987)
  assert.ok(!nav.clear(-496.5,59.77,-496.5,78.6),'Daniels north wing missing')
  for(const [a,b,max] of [
    [[161.32,-706.533],[164.62,-684.31],24],
    [[152.58,-355.68],[156.25,-344.27],13],
    [[161.32,-706.533],[154.72,-346.78],384]
  ]){
    checkPath('Philosopher’s Walk',a,b,max)
    checkPath('Philosopher’s Walk return',b,a,max)
  }
  assert.ok(!nav.clear(160.5,-700.4,157.7,-700.4),'Missing Alexandra Gate pier')
  flight('Sir Dan’s',[-165,-135.09],[-154,-135.09],3,.42)
  for(const x of [290.56,297.409,304.292])flight('Legislature',[x,58.3],[x,45.34],11,2.2)
  flight('Brennan Hall',[550.502,-335.74],[550.59,-341.19],10,1.657)
  flight('Rotman',[-152,-402],[-152,-406.22],7,1.3)
  checkPath('Downey steps',[-152,-400],[-152,-407.58],7.9)
  flight('Trinity',[76.875,-350],[76.875,-359.8],9,1.452)
  for(const x of [411.34,413.7])flight('Old Vic',[x,-450],[x,-461.16],15,2.457)
  assert.ok(!nav.clear(-167,197.1,-161,197.1),'Missing sculpture base')
  assert.ok(!nav.clear(411.32,-455,413.82,-455),'Missing centre rail')
  for(const z of [174.5,214.3,248.1,259.91])assert.equal(nav.surface(-.55,z),5,'Curb in pedestrian spine')
  for(const [a,b] of [['ONT','GB'],['PAV','FI'],['BL','KS'],['WB','ANNEX'],['KS','ANNEX'],['KS','AP'],['SP','SOUTH']]){
    const coords=id=>{const p=places.find(p=>p.id===id);return [p.x,p.z]}
    checkPath(a+' to '+b,coords(a),coords(b))
    checkPath(b+' to '+a,coords(b),coords(a))
  }
  assert.ok(nav.clear(-187,-382.1,-204,-382.1),'Robarts accessible entry')
  
}
