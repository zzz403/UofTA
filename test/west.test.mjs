import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {Batch} from '../src/city/geometry.js'
import {decodeBlocks} from '../src/city/data.js'
import {walking} from '../src/city/walking.js'
import {westModels} from '../src/city/west.js'

const unpack=name=>inflateSync(readFileSync(new URL('../assets/'+name+'.bin',import.meta.url)))
const data=JSON.parse(unpack('streets')),bytes=unpack('blocks')
const survey=decodeBlocks(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const nav=walking(data,survey)

test('West stairs, ramps and turning landings connect to the walk grid in both directions',()=>{
  // Fixed world coordinates. The last point is on the landing, outside
  // the doors. A null step count indicates a ramp rather than a flight.
  const walks=[
    ['NCH',8,1.297,[-332.214,-129.54],[-336.853,-129.54]],
    ['NCHS',8,1.297,[-336.621,-124.934],[-336.621,-128.09],[-336.652,-128.587],[-337.17,-129.542]],
    ['NCE',6,0.963,[-363.828,-166.523],[-362.998,-169.739]],
    ['NCW',4,0.701,[-388.757,-166.893],[-390.114,-168.956]],
    ['IN lane -0.691',3,0.516,[-192.812,-501.447],[-195.687,-501.434]],
    ['SUS',6,0.975,[-235.481,-486.682],[-235.481,-488.891]],
    ['WWM',7,1.128,[-160.524,-591.925],[-157.827,-591.925]],
    ['CIR',6,0.975,[-161.093,-621.131],[-158.706,-621.071]],
    ['WWA',7,1.128,[-161.421,-645.385],[-158.617,-645.432]],
    ['RWE',8,1.281,[-217.157,-251.299],[-220.21,-251.299]],
    ['RWN lane -1.14',5,0.822,[-279.388,-251.605],[-279.378,-248.585]],
    ['RWN',5,0.822,[-280.528,-251.601],[-280.518,-248.581]],
    ['RWN lane 1.14',5,0.822,[-281.668,-251.597],[-281.658,-248.577]],
    ['LMS',7,1.128,[-201.096,21.248],[-201.096,15.653],[-204.178,16.645],[-206.612,16.518]],
    ['BIS',22,3.700,[-206.014,-423.387],[-215.865,-429.143]],
    ['FCL',6,0.975,[-432.724,-81.644],[-432.71,-78.857]],
    ['SUN',9,1.434,[-323.042,286.742],[-317.732,286.742],[-317.716,285.833]],
    ['JICS lane -0.866',7,1.128,[-520.596,-1089.344],[-529.395,-1089.344]],
    ['JICS lane 2.026',7,1.128,[-520.596,-1092.236],[-529.395,-1092.236],[-529.395,-1089.344]],
    ['JICS old house',7,1.128,[-520.596,-1089.344],[-524.642,-1087.361],[-524.735,-1079.724],[-525.129,-1079.724]],
    ['JW',5,0.822,[-611.497,-1096.747],[-608.696,-1096.77]],
    ['AD',3,0.516,[-191.364,-798.191],[-192.939,-798.191]],
    ['MK',15,2.352,[-79.024,-702.977],[-79.125,-697.299]],
    ['CS',6,0.975,[-190.032,-631.398],[-194.639,-631.398]],
    ['GE',8,1.281,[-193.762,-572.804],[-196.943,-572.804]],
    ['GEL',5,0.822,[-197.306,-560.127],[-199.303,-560.127]],
    ['SX',5,0.822,[-414.548,-491.276],[-414.548,-493.943]],
    ['S42',6,0.975,[-421.039,-490.986],[-421.039,-493.943]],
    ['S44',6,0.975,[-423.126,-490.986],[-423.126,-493.943]],
    ['FE lane -1.087',8,1.281,[-391.158,-707.797],[-391.218,-701.781]],
    ['FE lane 1.087',8,1.281,[-393.332,-707.818],[-393.392,-701.803]],
    ['SC',5,0.822,[-348.546,-472.912],[-348.564,-470.995]],
    ['GMW',12,1.893,[-382.622,-400.486],[-377.715,-400.506]],
    ['GM',12,1.893,[-372.79,-400.486],[-377.712,-400.506]],
    ['ER lane -1.071',6,0.975,[-395.029,-383.768],[-395.029,-380.459]],
    ['ER lane 1.071',6,0.975,[-397.171,-383.768],[-397.171,-380.459]],
    ['GU',2,0.363,[-423.22,-0.863],[-423.212,-2.033]],
    ['IA',6,0.975,[-471.017,-599.457],[-468.178,-599.426]],
    ['LG',7,1.128,[-476.088,-409.712],[-473.018,-409.699],[-473.026,-407.886],[-472.466,-407.884]],
    ['GAN',7,1.128,[-267.294,315.814],[-267.412,319.194]],
    ['GA',7,1.128,[-255.349,331.95],[-257.993,331.88]],
    ['XG',5,0.822,[-475.158,-445.408],[-472.667,-445.398]],
    ['667',null,0.822,[-475.096,-459.496],[-475.102,-448.089],[-472.543,-448.077]],
    ['ER ramp',null,0.975,[-379.321,-380.447],[-394.245,-380.399],[-395.812,-380.466]],
    ['SU Huron South',0,0.000,[-337.115,256.407],[-335.353,257.846],[-331.78,257.847]],
    ['SU Huron North',0,0.000,[-337.115,256.407],[-335.353,255.223],[-331.791,255.205]],
    ['FA main',0,0.000,[-505.561,-586.401],[-516.867,-586.899]],
    ['KP',0,0.000,[-441.63,4.73],[-449.38,5.90]],
    ['Wilson 40',0,0.000,[-455.944,-99.047],[-454.404,-105.673]],
    ['Wilson 30',0,0.000,[-407.542,-109.519],[-411.142,-109.266]],
    ['Wilson 20',0,0.000,[-376.7,-106.93],[-379.357,-112.554]],
    ['SC side',0,0.000,[-345.537,-479.499],[-345.52,-471.855]],
  ]
  nav.connected()
  for(const [title,steps,landing,...path] of walks){
    let n=0,previous=path[0],y=nav.groundY(...previous)
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j]
      assert.ok(nav.clear(x,z,u,v)&&nav.clear(u,v,x,z),title+' passage')
      const samples=Math.ceil(Math.hypot(u-x,v-z)/.065)
      for(let i=1;i<=samples;i++){
        const next=[x+(u-x)*i/samples,z+(v-z)*i/samples]
        assert.ok(nav.free(...next,...previous),title+' collision')
        const h=nav.groundY(...next),rise=h-y
        assert.ok(rise>-.001&&rise<=.235,title+' step height '+rise)
        if(rise>.1)n++
        if(h>0)assert.equal(nav.surface(...next),5,title+' paving')
        previous=next
        y=h
      }
    }
    if(steps!==null)assert.equal(n,steps,title+' steps')
    assert.ok(Math.abs(y-landing)<.001,title+' landing')
    const start=path[0],end=path.at(-1)
    assert.ok(nav.cellFor(...start)&&nav.cellFor(...end),title+' missing grid cell')
    assert.ok(nav.route(...start,...end)&&nav.route(...end,...start),title+' route')
  }
})

test('West glass doors stop the camera outside the jambs and leaves',()=>{
  let count=0
  for(const model of westModels){
    const batch=new Batch(true)
    // Pick the 71 mm high metal sill in glassEntry. Check what was built,
    // independently of the collision lines and the original wall survey.
    batch.box=(x,y,z,w,h,d,colour,angle,tag)=>{
      if(h!==.071||d!==.384||tag!==5)return
      count++
      const c=Math.cos(angle),s=Math.sin(angle)
      for(const t of [-.499,-.292,0,.292,.499]){
        const X=x+c*w*t+s*.11,Z=z-s*w*t+c*.11
        assert.ok(!nav.free(X,Z),model.name+' threshold at '+X+','+Z)
      }
    }
    model(batch,{add(){}})
  }
  assert.ok(count>=97,'expected all west glazed entries')
})

test('Western thresholds, courtyard furniture and handrails block shortcuts',()=>{
  const railCases=[
    ['Fasken porch',-473.02,-407.87,-474.014,-407.87],
    ['Early Learning south guard',-388.041,-380.4,-388.041,-379.077],
    ['Early Learning north guard',-386.042,-380.4,-386.042,-381.787],
    ['665 Spadina side ramp',-475.147,-452.952,-474.036,-452.952],
    ['Student Commons centre pier',-333.823,256.518,-331.675,256.518],
    ['Bloor entrance handrail',-391.218,-704.338,-393.392,-704.338],
    ['300 Huron diagonal guard',-334.058,-128.021,-335.178,-126.654],
    ['Willcocks west seats',-407.086,-106.889,-401.973,-106.908],
    ['Gage west fence',-270.681,314.175,-270.681,316.832],
    ['Wilson patio',-380.609,-109.801,-380.896,-105.912],
    ['Observatory west fence',-85.5,-706.531,-85.5,-703.663],
    ['KP east door jamb',-441.63,4.73,-449.85,4.56],
    ['Wilson 40 timber leaves',-454.404,-105.673,-454.404,-106.224],
    ['Wilson 30 timber leaves',-411.142,-109.266,-411.573,-109.289],
    ['Wilson 20 timber leaves',-379.357,-112.554,-379.357,-113.178],
    ['Glen Morris front guard',-377.71,-400.514,-377.71,-398.792],
  ]
  for(const [label,x,z,u,v] of railCases){
    assert.ok(nav.free(x,z),label+' approach')
    assert.ok(!nav.clear(x,z,u,v),label+' missing barrier')
  }
})
