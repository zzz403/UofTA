import * as T from 'three'
import { tailor, colour, skinTag, hairTag, ease, bell } from './mesh.js'
import { portrait } from './portrait.js'
import { coat, legs } from './wardrobe.js'
import { contact } from '../city/life/shape.js'
import { helper } from '../ring-road.js'
import { expression } from '../ring-effects.js'

const style = { face:0xbd805f, cut:0x493931, pack:0x8b4a36, pants:0x465163, boot:0x63442f }
const jacket = 0x505c49, trim = 0x333c32
const chin = 1.505
const look = {
  fem:false, wide:1.12, sy:1.065, chin, slim:1.115, parka:true,
  coat:2, jacket, scarf:true, long:true, hem:.752,
}
const sides = [-1,1]
const salt = [0x483c35,0x675448,0x74665d,0x3c3431,0x93847a,0x59493e,0xb3a89b]

// Reuse the campus portrait and clothing patterns. The helper has separate
// pivots for his neck, shoulders and elbows instead of the crowd gait shader.
function cutPattern(draw, pivot=[0,0,0]) {
  const g = tailor()
  draw(g)
  const geo = g.finish()
  const {position,color} = geo.attributes
  const xyz = new Float32Array(position.array.length)
  for (let i=0;i<xyz.length;i++) {
    xyz[i] = position.array[i]*2.25/32767-pivot[i%3]
    color.array[i] = Math.round(color.array[i]**2/255)
  }
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.computeBoundingSphere()
  return geo
}

function whiskers(g) {
  // Root the beard along the cheeks and under the lower lip. A dark
  // undercoat keeps the jaw covered between the irregular curls.
  g.group(1)
  const lock=(a,v)=>{
    const c=Math.cos(a), s=Math.sin(a)
    const y=chin+.022+.059*(1-c)**1.45+.022*ease(.14,.78,Math.abs(a))
    const h=.094+.022*(1-c)-.014*Math.sin(3*a)**2
    const spread=.955+.15*Math.sin(3.55*v)-.07*v
    return [.081*s*spread,y-v*h,.104*c*spread+.006*v+.009*s*s*(1-v)]
  }
  g.grid(60,8,0x483a33,hairTag,(u,v)=>{
    const p=lock((u-.5)*3.32,1-v)
    return [p[0]*.98,p[1]+.006,p[2]*.97]
  })
  for (let i=0;i<97;i++) {
    const a=(i/96-.5)*3.32, lean=.05*Math.sin(i*4.57)
    const length=.93+.13*Math.cos(i*2.28)+.085*Math.sin(i*.66)
    const path=Array.from({length:9},(_,j)=>{
      const v=j/8, wave=Math.sin(v*8+i*3.3)
      const [x,y,z]=lock(a+v*(lean+.059*wave),v*length)
      return [x,y+.004*Math.sin(i),z+.003*wave,.04+Math.sin(Math.PI*v**.76)**.56]
    })
    g.tube(path,.008,6,colour(salt[(5*i)%6],style.cut,.4),hairTag)
    for (let k=0;k<2;k++) {
      const line=path.map(([x,y,z,w],j)=>{
        const r=w*.007+.0015*Math.cos(i+j*.9)
        return [x+r*Math.sin(a)+.003*k,y,z+r*Math.cos(a),w]
      })
      g.tube(line,k?.00072:.0012,4,salt[(i*5+3*k)%7],hairTag)
    }
  }
  for (const s of sides) {
    g.group(2)
    for (let i=0;i<22;i++) {
      const v=i/21
      const line=Array.from({length:11},(_,j)=>{
        const u=j/10
        const x=.001+.057*u+.005*v
        const y=chin+.056-.007*v+.002*Math.sin(u*5)-(.024+.015*v)*u*u
        const z=.106+.008*Math.sin(Math.PI*u)-.017*u*u+.004*v
        return [s*x,y+.0012*Math.cos(i+u*9),z,.12+.85*Math.sin(Math.PI*u)**.55]
      })
      g.tube(line,.0052,7,colour(salt[i%6],style.cut,.38),hairTag)
      g.tube(line.map(([x,y,z,r])=>[x,y,z+.005*r,r]),.00076,4,salt[(i*3)%7],hairTag)
    }
    g.group(0)
    // Uncombed hair below the toque, longer at the nape.
    for(let i=0;i<39;i++) {
      const a=1.01+i*.056, x=s*Math.sin(a), z=Math.cos(a)
      const curl=.008*Math.sin(i*2.79)
      const y=chin+.142+.013*Math.sin(i)
      const length=.092+.125*i/39+.022*Math.cos(1.4*i)
      const strand=Array.from({length:10},(_,j)=>{
        const v=j/9, wave=Math.sin(v*8+i*1.24)
        return [x*(.096+.021*v)+curl*wave,y-v*length,z*(.106+.013*v)+curl*wave,
          .02+Math.sin(Math.PI*v**.6)**.7]
      })
      g.tube(strand,.012,7,colour(salt[i%6],style.cut,.32),hairTag)
      g.tube(strand.map(([a,b,c,r])=>[a+.011*r*x,b,c+.011*r*z,r]),.0011,4,salt[(i*2)%7],hairTag)
    }
  }
}

function toque(g) {
  const rim=chin+.155
  const orange=0xc75523
  const knit=(p,a,v)=>{
    const rib = Math.cos(a*48+v*.75)
    p[1]+=.007*Math.sin(a+.7)
    p[4]=(p[4]??1)*(.9+.11*rib+.04*Math.sin(a*5))
  }
  g.form([[rim,.098,.114],[rim+.047,.1,.115,0,-.009],[rim+.089,.089,.103,.004,-.023],
    [rim+.112,.076,.082,.012,-.039,.77],[rim+.126,.069,.078,.02,-.05],
    [rim+.146,.039,.048,.033,-.069],[rim+.15,.001,.001,.037,-.069,.5]],96,orange,1,{shape:knit})
  g.form([[rim-.008,.095,.111,0,.003,.48],[rim-.006,.103,.119,0,.003],
    [rim+.002,.105,.121,0,.003],[rim+.032,.105,.12,0,.003],
    [rim+.04,.101,.117,0,.003,.88],[rim+.04,.097,.113,0,.003,.55]],96,0xe06c30,1,{shape:knit})
  g.bar(-.037,rim+.018,.117,.036,.027,.004,0xd6b989,0,-.36)
  for (let i=0;i<3;i++) g.bar(-.037,rim+.022-i*.005,.12,.022-i*.003,.0018,.002,trim,0,-.36)
}

function faceGeometry() {
  const geo=cutPattern(g=>{
    portrait(g,6,style,{...look})
    g.group(0)
    whiskers(g)
    toque(g)
    // Flat, tapered creases catch less light than a raised hair.
    for (let i=0;i<2;i++) {
      g.grid(24,1,0x94583b,0,(u,v)=>{
        const t=u*2-1
        const y=1.651-i*.005+.0008*Math.cos(7*t+i)+.0011*v*(1-t*t)
        return [.043*t,y,.107-.011*t*t]
      })
    }
    for (const s of sides) {
      for (let i=0;i<3;i++) {
        g.tube([[s*.05,1.615-i*.002,.086,.2],[s*.057,1.616-i*.004,.081],
          [s*.064,1.62-i*.006,.073,.04]],.00074,5,0x82492e,skinTag)
      }
      for (let i=0;i<9;i++) {
        const x=.032+.027*(i*7%11)/11
        g.ellipsoid(s*x,1.594+.005*Math.sin(i*7+s),.105-.58*(x-.032),
          .00094,.00072,.001,0x935634,skinTag,6,3)
      }
    }
  },[0,1.595,0])
  const {position,joint,tailoring,color,normal} = geo.attributes
  // Recess the portrait's fixed lip line behind the moving mouth. Shape
  // the reflected light on the nose, cheeks and sockets under the brim.
  for (let i=0;i<position.count;i++) {
    if (joint.getX(i)!==0) continue
    const x=Math.abs(position.getX(i)), y=position.getY(i), z=position.getZ(i)
    if (z<.055) continue
    const recess=ease(.029,.017,x)*ease(.013,.006,Math.abs(y+.049))
    position.setZ(i,z-.008*recess)
    if (tailoring.getX(i)!==skinTag) continue
    const bridge=bell(x/.009)*bell((y-.001)/.029)
    const tip=bell(x/.011)*bell((y+.017)/.007)
    const shadow=bell(x/.019)*bell((y+.026)/.006)
    const flank=bell((x-.015)/.006)*bell((y+.002)/.023)
    const socket=bell((x-.036)/.023)*bell((y-.021)/.011)
    const key=.39*normal.getY(i)-.21*normal.getX(i)
    const shade=1.13+key+.19*bridge+.29*tip-.35*shadow-.21*flank-.22*socket
    color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
  }
  const grin = position.clone(), scowl = position.clone(), jaw = position.clone()
  const warm = color.clone(), flushed = color.clone()
  for (let i=0;i<position.count;i++) {
    const px=position.getX(i), x=Math.abs(px), y=position.getY(i), z=position.getZ(i)
    const part=joint.getX(i), material=tailoring.getX(i)
    const eye=(x-.037)/.016
    const jawWeight=ease(-.039,-.069,y)*ease(.025,.089,z)
    if (part>5) {
      // Lift the lower lids into the cheeks and close them at the peak.
      const lid=.021+.004*(1-eye*eye)
      grin.setXYZ(i,px,lid+.12*(y-.022)-.001*eye,z+.002)
      if (material!==skinTag) warm.setXYZ(i,.025,.015,.01)
      scowl.setY(i,.022+1.28*(y-.022)+.0026*eye)
    } else if (part===5 && material===hairTag && y>.028) {
      grin.setY(i,y+.0025+.0014*eye+.0018*Math.cos(eye*2))
      scowl.setXYZ(i,px*.94,y-.004+(x-.039)*.43,z+.003)
    } else if (part===2) {
      const corner=ease(.006,.046,x)
      grin.setXYZ(i,px*1.05,y+.004+.01*corner,z+.002)
      scowl.setY(i,y-.008*corner)
    } else if (part===1) {
      jaw.setXYZ(i,px,y-.018*jawWeight,z-.003*jawWeight)
      grin.setY(i,y-.004*jawWeight+.006*ease(.02,.068,x))
    }
    if (material===skinTag && z>.035) {
      const cheek=bell((x-.045)/.024)*bell((y+.005)/.021)
      const nose=bell(x/.017)*bell((y+.018)/.016)
      if (part<=5) {
        const corner=bell((x-.033)/.016)*bell((y+.048)/.015)
        grin.setXYZ(i,px*(1+.08*corner),y+.005*cheek+.008*corner,z+.004*cheek)
        jaw.setXYZ(i,px,y-.018*jawWeight,z-.003*jawWeight)
      }
      const r=color.getX(i),g=color.getY(i),b=color.getZ(i)
      const blush=cheek+.6*nose
      const crease=bell((y-.013-.003*eye*eye)/.0035)*bell(eye/1.12)
      const fold=bell((x-.02+.78*(y+.019))/.004)*bell((y+.03)/.014)
      const shade=1+.15*cheek-.33*crease-.35*fold
      warm.setXYZ(i,Math.min(1,(r+.056*blush)*shade),g*shade*(1-.12*blush),b*shade*(1-.1*blush))
      flushed.setXYZ(i,Math.min(1,r*1.26+.085*blush),g*.62,b*.64)
    }
  }
  geo.morphAttributes.position=[grin,scowl,jaw]
  geo.morphAttributes.color=[warm,flushed,color]
  geo.computeBoundingSphere()
  return geo
}

// Sample the lips, teeth and inside of the mouth along the same cross
// sections. The upper incisors stay in place as the lower jaw opens.
function mouthGeometry() {
  const columns=64
  const rows=[0x794132,0xb46b59,0x934d42,0x40201e,0x8b4343,0x472324,0x210f11,
    0x351918,0xbea48a,0xf5e3c9,0xb79478,0x592a24,0x864334,0x75402d]
  const geo=cutPattern(g=>{
    g.grid(columns,rows.length-1,0,0,(u,v,i,j)=>{
      const t=2*u-1
      const shade=j>=8 && j<=10 ? .98-.47*t*t : 1-.24*t*t
      return [t*.03,1+.01*v,0,rows[j],shade]
    })
  })
  const p=geo.attributes.position
  function pose(smile,anger,open) {
    const width=.024+.011*smile+.005*anger
    for (let i=0;i<=columns;i++) {
      const u=i*2/columns-1, x=u*width
      const taper=1-u*u, gap=1-u**4
      const corner=(.01*smile-.009*anger)*u*u+.0016*u*smile
      const bow=.001*bell((Math.abs(x)-.006)/.004)
      const top=corner+(.0006+bow+.0046*smile+.002*anger+.001*open)*gap
      const bottom=corner-(.0004+.003*smile+.003*anger+.018*open)*gap
      const space=top-bottom
      const z=.103-7*x*x
      const roll=.0038*taper
      const tooth=x/.0078, edge=Math.abs(tooth-Math.round(tooth))
      const enamel=Math.max(0,.0054-.003*(x/.027)**2-.0014*(1-2*edge)**5)
      const bite=Math.min(enamel,space*.44)*ease(.028,.021,Math.abs(x))*ease(.001,.006,space)
      const tongue=bottom+.24*space*taper
      const shift=-.003*open*gap
      let k=i
      const point=(y,d)=>{
        p.setXYZ(k,x,y,z+d)
        k+=columns+1
      }
      point(bottom-1.65*roll,shift-.006)
      point(bottom-.79*roll,shift+.002)
      point(bottom,shift+.001)
      point(bottom,shift-.001)
      point(tongue,shift-.0016)
      point(tongue+.022*space,shift-.002)
      point(bottom+.4*space,-.0026)
      point(top-bite,-.0022)
      point(top-bite,-.0011)
      point(top-.68*bite,-.0007)
      point(top,-.0013)
      point(top,0)
      point(top+.43*roll,.0015)
      point(top+1.1*roll,-.005)
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
  }
  pose(0,0,0)
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,0,.1),.05)
  return {geo,pose}
}

function outfit(g) {
  coat(g,2,style,look)
  legs(g,2,style,look)
  // Frayed knees, seams, a darned patch and muddy hems.
  for(const s of sides) {
    for(let i=0;i<10;i++) {
      const x=.094*s, y=(s<0?.484:.548)+i*.004
      const w=.036+.008*Math.cos(i*2)
      g.tube([[x-w,y,.082],[x,y-.004,.099],[x+w,y+.003,.08]],.0021,4,
        i%3===1?0xa49b85:0x26323a)
    }
    for(let i=0;i<17;i++) {
      const a=i*.37
      g.ellipsoid(.1*s+.071*Math.sin(a),.147+.018*Math.sin(5*a),.074*Math.cos(a),
        .013,.024,.012,i%3?0x514638:0x625340)
    }
    // Bulging pockets, flaps with snap fasteners, repaired fabric.
    g.bar(.135*s,.968,.121,.14,.144,.033,trim,1,s*.41)
    g.bar(.135*s,1.031,.136,.151,.05,.035,0x65715a,1,s*.41,.07)
    g.ellipsoid(.136*s,1.026,.159,.008,.008,.005,0xa38d65)
    g.tube([[s*.063,1.396,.134],[s*.042,1.282,.159],[s*.021,1.136,.148],
      [s*.011,.938,.168],[s*.028,.763,.153]],.009,6,trim)
  }
  g.bar(-.117,1.276,.15,.086,.051,.009,0x7b6a4f,1,-.28)
  for(let i=0;i<8;i++) g.bar(-.15+i*.009,1.298,.146+i*.0026,.002,.009,.004,0xd6b986)
  for(let i=0;i<6;i++) g.ellipsoid(.022,1.17-i*.071,.169,.006,.006,.004,0x92836c)
  // Striped wool scarf with a ragged fringe.
  g.form([[1.36,.129,.127,0,.021],[1.388,.149,.144,0,.021],
    [1.441,.148,.13,0,.016],[1.478,.12,.11],[1.484,.08,.072]],32,0x883727,1,{
      shape(p,a,v){p[1]+=.015*Math.sin(a+v)-.038*Math.max(0,Math.cos(a))}
    })
  g.grid(24,88,jacket,1,(u,v)=>{
    const i=Math.floor(v*22)%8
    const x=.029+.094*u-.017*Math.sin(v*5)
    const y=1.114+.29*v+.009*Math.sin(4*u+v*7)
    const z=.182-.035*u*u+.005*Math.sin(u*14+v*4)-.046*v**12
    return [x,y,z,i<2?0x54352d:i===3?0xbc905c:0x923d2e,.9+.1*Math.cos(15*u+v*4)]
  })
  for (let i=0;i<11;i++) {
    const x=.029+i*.009, z=.182-.00032*i*i
    g.tube([[x,1.125,z],[x,1.089,z+.004],
      [x+.003,1.063+.01*Math.cos(i),z+.007]],.0035,4,0x793323)
  }
  // Bedroll strapped across a faded canvas pack.
  g.ellipsoid(0,1.118,-.183,.218,.307,.126,0x7a694d)
  g.tube([[-.269,1.38,-.198,.09],[-.263,1.38,-.198],[.26,1.38,-.198],[.269,1.38,-.198,.09]],.098,18,0x837660)
  for(const s of sides) {
    g.tube([[.17*s,1.22,-.26],[.16*s,1.473,-.187],[.144*s,1.439,.035],
      [.16*s,1.31,.124],[.162*s,1.154,.099]],.023,7,0x4e3827)
  }
}

function sleeve(g,s,lower) {
  const x=.254*s
  if(!lower) {
    g.form([[1.024,.056,.057,x,0,.55],[1.073,.082,.085,x,0],[1.129,.077,.083,x,-.008],
      [1.19,.072,.082,x,0,.77],[1.233,.08,.088,x],[1.342,.092,.098,.226*s],
      [1.39,.086,.08,.208*s],[1.429,.043,.048,.176*s],[1.432,.012,.013,.158*s]],16,jacket,1)
    return
  }
  g.form([[.82,.001,.001,x,0,.55,trim],[.82,.052,.05,x,0,.64,trim],[.851,.056,.055,x,0,1,trim],
    [.856,.072,.071,x],[.896,.078,.079,x,0,.79],[.93,.071,.076,x],
    [1,.079,.081,x],[1.068,.084,.084,x],[1.115,.068,.071,x],[1.142,.021,.025,x]],16,jacket,1,{
      shape(p,a,v){p[1]+=.008*Math.cos(3*a+v*12);p[4]*=.92+.07*Math.sin(5*a+v*22)}
    })
  // Fingerless gloves with exposed fingertips hooked over the cardboard.
  g.ellipsoid(x,.794,0,.044,.069,.047,0x343130)
  for(let k=0;k<4;k++) {
    const z=(k-1.5)*.018
    g.tube([[x+s*.024,.772,z],[x+s*.031,.739,z],[x+s*.026,.713,z],
      [x+s*.014,.706,z],[x-s*.015,.707,z,.94],[x-s*.028,.712,z,.78],
      [x-s*.032,.714,z,.04]],.0102,9,colour(style.face,0x843e2a,.21))
  }
  g.ellipsoid(x-s*.037,.762,.015,.017,.033,.016,style.face)
}

// Hand-lettered marker strokes on a creased piece of corrugated cardboard.
function cardboard() {
  const canvas = document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const c = canvas.getContext('2d')
  let seed=47
  const rand=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296
  const paper=c.createLinearGradient(0,0,110,512)
  paper.addColorStop(0,'#b78a51')
  paper.addColorStop(.34,'#e0b77b')
  paper.addColorStop(.91,'#c5945c')
  paper.addColorStop(1,'#88613d')
  c.fillStyle=paper
  c.fillRect(0,0,1024,512)
  for(let i=0;i<1024;i+=9) {
    c.fillStyle='#51290e12'
    c.fillRect(i,0,2,512)
  }
  for(let i=0;i<28000;i++) {
    c.fillStyle=rand()<.5?'#40220c22':'#fff4cd30'
    c.fillRect(rand()*1024,rand()*512,rand()*6,rand()*2)
  }
  for(const x of [169,650]) {
    c.fillStyle='#55341435'
    c.fillRect(x,0,5,512)
    c.fillStyle='#fff5d63b'
    c.fillRect(x+5,0,4,512)
  }
  const glyphs={
    A:'M0 100L27 1 54 100 M11 62L43 60', N:'M0 100V0L54 100V0',
    Y:'M0 2L27 48 54 0 M27 48L26 100', T:'M0 2L54 0 M26 1L27 100',
    H:'M2 0L0 100 M54 0L53 99 M1 50L53 46', I:'M10 1L44 0 M27 1L26 100 M7 99L45 98',
    G:'M52 22Q46 -7 21 3Q-3 12 2 68Q5 109 39 96L53 88V53L31 54',
    E:'M53 0L2 2 0 99 54 98 M1 50L43 48', L:'M2 0L0 99 54 97',
    P:'M0 100L1 1Q53 -5 53 25Q56 55 1 53',
    S:'M52 14C30 -15 -11 10 9 38C21 54 54 43 53 74Q49 115 1 91',
  }
  c.lineCap=c.lineJoin='round'
  c.strokeStyle='#2d211a'
  for(const [word,y,scale] of [['ANYTHING',51,1.46],['HELPS',246,1.8]]) {
    const step=74*scale
    for(let i=0;i<word.length;i++) {
      c.save()
      c.translate(512-step*word.length/2+i*step+10*scale,y+rand()*9)
      c.rotate(rand()*.095-.055)
      c.scale(scale,scale)
      c.lineWidth=10+rand()*3
      c.stroke(new Path2D(glyphs[word[i]]))
      c.restore()
    }
  }
  c.lineWidth=10
  c.stroke(new Path2D('M184 464 Q461 441 835 453'))
  for(const [x,y,r] of [[48,38,-.53],[967,477,-.54],[974,31,.54]]) {
    c.save()
    c.translate(x,y)
    c.rotate(r)
    c.fillStyle='#d4caa4ad'
    c.fillRect(-87,-26,174,52)
    c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const outline=new T.Shape()
  for(let i=0;i<=32;i++) outline[i?'lineTo':'moveTo'](-.31+i*.019375,-.16+rand()*.009)
  outline.lineTo(.307,.129)
  outline.lineTo(.284,.153)
  for(let i=0;i<=30;i++) outline.lineTo(.284-i*.0198,.16-rand()*.009)
  outline.closePath()
  const board=new T.ExtrudeGeometry(outline,{depth:.008,bevelEnabled:false})
  const {uv,position}=board.attributes
  for(let i=0;i<position.count;i++) uv.setXY(i,position.getX(i)/.62+.5,position.getY(i)/.32+.5)
  return new T.Mesh(board,[new T.MeshLambertMaterial({map,emissive:0x221507}),new T.MeshLambertMaterial({color:0x704827})])
}

export function streetHelper(parent) {
  const root=new T.Group()
  root.position.set(helper[0],0,helper[1])
  parent.add(root)
  const cloth=new T.MeshLambertMaterial({vertexColors:true,emissive:0x0e0a07})
  function mount(parent,geo,x=0,y=0,z=0) {
    const mesh=new T.Mesh(geo,cloth)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  mount(root,cutPattern(outfit))
  const head=mount(root,faceGeometry(),0,1.595,.031)
  const mouth=mouthGeometry()
  mount(head,mouth.geo,0,-.049,0)
  const arms=sides.map(s=>{
    const shoulder=[.213*s,1.345,0], elbow=[.254*s,1.08,0]
    const upper=mount(root,cutPattern(g=>sleeve(g,s,false),shoulder),...shoulder)
    const lower=mount(upper,cutPattern(g=>sleeve(g,s,true),elbow),.041*s,-.265,0)
    return {upper,lower}
  })
  const sign=cardboard()
  root.add(sign)
  const feet=contact(root,1)
  feet.add(0,.027,.016,.43,.33)
  feet.draw()
  return s=>{
    const f=s.toss, age=f?.age || 0
    root.rotation.y=f ? f.facing : Math.atan2(s.x-helper[0],s.z-helper[1])
    const beat=expression(f), angry=f?.fare===0
    const release=ease(0,7,age), squeeze=ease(6,31,age), lift=ease(44,66,age)
    const hold=ease(0,11,age)*(1-ease(49,66,age))
    const big=f?.fare===2
    const happy=angry ? 0 : hold*(big ? .75+.25*beat : .44+.19*beat)
    const mad=angry ? hold : 0
    const shake=mad*Math.sin(age*.49)*(.4+.6*beat)
    // Keep a little air between syllables. Let the neck lean back once
    // across the laugh, with the shoulders trailing the jaw by two ticks.
    const breath=happy*ease(5,26,age)*(1-ease(34,48,age))
    const shoulder=f ? expression(f,2)*happy : 0
    const jaw=angry ? beat : .76*beat+.21*happy
    head.position.y=1.595+.003*Math.sin(3*s.elapsed)+.008*breath+.005*shoulder-.009*mad
    head.position.z=.043+.039*mad-.009*breath
    head.rotation.set(.025+.1*mad-.15*breath-.064*shoulder-.2*lift,
      .12*shake+.047*breath,.058*breath-.024*mad)
    const weights=head.morphTargetInfluences
    if (weights[0]!==happy || weights[1]!==mad || weights[2]!==jaw) {
      weights[0]=happy
      weights[1]=mad
      weights[2]=jaw
      mouth.pose(happy,mad,jaw)
    }
    for (const [i,{upper,lower}] of arms.entries()) {
      upper.position.y=1.345+.016*shoulder+.021*mad
      upper.rotation.x=-1.32*squeeze-.98*lift-.06*beat+.22*mad
      upper.rotation.z=sides[i]*((.31+.28*happy)*Math.sin(Math.PI*squeeze)+.043*shake+.12*mad)
      lower.rotation.x=-1.61+.98*squeeze+.32*lift
      lower.rotation.z=sides[i]*(.137+.24*release-.61*squeeze)
    }
    const drop=ease(4,32,age)
    sign.position.set(0,1.09-1.061*drop,.338+.082*drop)
    sign.rotation.set(-.04-1.53*drop,0,0)
  }
}
