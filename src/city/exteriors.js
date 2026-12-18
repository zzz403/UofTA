import {overhead} from './central-access.js'
import { westStyle } from './west.js'
import { centralStyle,centralRoof } from './central.js'
import { southStyle } from './south.js'
import { eastCut } from './east-access.js'
import { eastStyle } from './east.js'
import { windowGrid } from './window-grid.js'
import * as T from 'three'
import { Batch, bucket, tileKey } from './geometry.js'
import { pairs, segments, seed } from './data.js'

// Wall paint, storey height and structural bay in metres. Values reflect the
// different construction systems, with local exceptions in assembly().
const families=[
  [0xc58e74,3.84,2.85], // red brick academic
  [0xd3c8bb,4.14,3.6],  // collegiate stone
  [0xd5c5a8,4.15,3.08], // limestone
  [0xb8b5ae,3.69,2.38], // precast
  [0xbdb7aa,3.97,2.1],  // ribbon glazing
  [0xd1c9bb,4.26,2.16], // concrete fins
  [0x888f94,4.05,1.72], // glazed
  [0xc38a6f,3.13,2.61], // townhouses
  [0xbebdbc,3.12,2.17], // apartment balconies
  [0xe2b09c,4.51,3.44], // sandstone
  [0xb9b6ae,3.8,2.6],   // solid
  [0x50565b,3.92,2.1],  // dark steel
  [0xbdb4a3,4.04,3.28], // Robarts ribbed concrete
  [0xa0abb3,5.26,3.5],  // angular glass
  [0xbabfc0,4,3.2],     // metal
  [0xd2bea9,4.32,2.32], // framed laboratory
  [0xc9b69a,3.125,2.998], // buff brick
  [0x6c9c8e,3,1.3], // copper
  [0xb9b3a8,3,3], // solid limestone
]
const variations={
  724:[0xe2d4c1,4.14,3.43],720:[0xc6bfae,4.32,3.83],726:[0xd6cfc7,4.12,4.23],
  36868:[0xd1c7c1,4.24,3.45],1725:[0xbf9284,5.36,3.38],2486:[0xd4a28c,5.08,3.87],
  674:[0xe1d9ca,4.52,2.38],723:[0xc39077,4.66,2.98],697:[0xccc0aa,4.18,2.11],
  279:[0xd08069,3.27,2.5],751:[0x747b77,4.64,1.92],754:[0xdbcfb6,4.94,3.36],
  673:[0xd4bb99,5.41,3.61],1697:[0xd2ccc7,4.01,3.05],651:[0x9d9a92,3.96,2.13],
  3863:[0xbe8168,3.7,3.15],735:[0x373b42,4.52,1.8],678:[0xb9a993,4.49,2.19],
}
const colors=new Map()
function paint(hex){
  if(!colors.has(hex)){
    const c=new T.Color(hex)
    colors.set(hex,[c.r,c.g,c.b].map(x=>Math.round(x*255)))
  }
  return colors.get(hex)
}
function assembly(id,type,x,y,z,nx,ny,nz){
  if(id===32022573||id===317741773)return 21
  if(id===1383202632)return 24
  const central=centralStyle(id,type,x,y,z,nx,ny,nz)
  if(central!==undefined)return central
  const south=southStyle(id,type,x,y,z,nx,ny,nz)
  if(south!==undefined)return south
  const east=eastStyle(id,type,x,y,z,nx,ny,nz)
  if(east!==undefined)return east
  if(id===3950||id===4039)return 24
  const west=westStyle(id,type,x,y,z,nx,ny,nz)
  if(west!==undefined)return west
  if(id===1677){
    if(z> -343.68&&x>542&&x<573.486&&Math.abs(nz)>.85)return 18
    if(z> -359.85&&x>542&&x<582&&y<11.33)return 2
    return 3
  }
  if(id===15401950){
    if(x>596&&x<612&&z>=-300&&z< -265&&Math.abs(nx)>.61)return 18
    return 2
  }
  if(id===4017){
    if(x>462||x>452.5&&z< -296.11&&z> -302.99)return 18
    return 2
  }
  if(id===679){
    if(z< -426.947){
      if(z< -446.43&&x< -152.6&&y<=13.04)return 24
      if(z< -426.951&&x< -157.06&&y<12.64)return 22
      return y>16.5?10:4
    }
    if(z< -400&&z> -418.5&&x< -142.71&&y<14.99)return 24
    return 22
  }
  if (id===697&&x>-233.85&&z> -194.6&&z< -118.6&&((Math.abs(nx)>.86&&x> -227.2)||(z< -176.22&&Math.abs(nz)>.79)))return 10
  if (id===674){
    if(y<37.56)return 16
    return 10
  }
  if (id===699){
    if(z>120.47&&z<134.132&&x> -217.91)return 16
    if(x> -205.81&&z>140.28&&z<186.892)return 16
    if(x> -210.92&&z>186.9&&z<199.06)return 18
    if(z>208)return z>231?0:2
    if(z<148&&x< -239)return 0
    if(x> -204||Math.abs(nx)>.91&&x> -225)return 15
    return Math.abs(nz)>.7?6:15
  }
  if(id===754){
    if(z<90.87)return 6
    if(y>30.086)return 19
    if(z>90.95&&z<91.15&&x> -480&&Math.abs(nz)>.74)return 18
    if(x< -532.89&&z<100.3&&z>91.56)return 18
    if(x>-466.78&&z<102.64||z>120.45&&Math.abs(nz)>.59||y>17.18||z>122.58&&x>-500.37&&x<-493.13)return 18
    if(z<110&&x>=-511&&x<=-481.06)return 6
    return 1
  }
  if(id===673&&z< -648.99&&x>176.689&&x<263.4){
    if(z< -678&&x>219&&x<238&&Math.abs(ny)<.152&&Math.abs(nx)>.35)return 26
    if(Math.abs(ny)>.171&&Math.abs(ny)<.989&&!(x>253.31&&z> -688.7))return 25
  }
  if (id===673&&z> -557)return 10
  if (id===720&&((x<59&&z> -202)||(z> -190.1&&x<138.81&&y<13.13)))return 18
  if(id===652){
    if(z< -425&&x> -239.63&&y>6&&y<28)return 12
    return 21
  }
  if(id===751)return y>23.41?14:22
  if(id===723&&x> -47&&z>133.1&&z<211.51){
    if(x> -30.58&&z>=134.01&&Math.abs(nx)>.061)return 18
    if(x> -35&&z<135.65)return 18
    return 2
  }
  if(id===723&&z<206.95&&z>146.44&&x< -148.43)return 10
  if (id===723&&x< -90&&z<229)return 2
  if (id===675&&z> -181.57){
    if (x< -146&&z< -90.6){
      if(y>18.517 || (y<10.39&&y>7.425&&Math.abs(ny)>.102))return 17
      if(Math.abs(nx)>.74||y>9)return 16
    }
    return 0
  }
  if (id===672&&x<100)return 0
  if(id===758){
    if(x> -376.2 && x< -353.98&&z>12.36&&z<39.68){
      const r=((x+365.03)/10.962)**2+((z-26.025)/13.48)**2
      if(Math.abs(r-1)<.16)return 29
    }
    if(x> -351&&x< -332.5){
      if(y>17.5)return 22
      if(z>11.1&&z<16.18&&x> -341.14)return 6
      if(Math.abs(nx)>.92&&x< -349.9&&(z< -3.2||z>14.2))return 0
      return 27
    }
    if(x>=-355.4&&z> -53&&z<69.5)return z>11.04?28:27
    if(z< -64.5&&x> -390&&x< -353)return y<17.5?27:14
    if(z> -37.51&&z< -3.26&&x> -394.7&&x< -368.37)return 0
    return x> -399.3?15:0
  }
  if (id===34598&&x>145&&z<145)return 0
  if (id===37051&&x>153)return 0
  if (id===717&&x>210&&z< -418)return 0
  if (id===756&&z> -14.4&&z<21.443){
    if(x> -452.38&&z> -1&&z<9.12)return 16
    return 0
  }
  if (id===2482&&y<18)return 2
  if(id===2486&&x>279.22&&x<315.5&&z>38.52)return 23
  if(id===1725&&(z> -463.31||x<393.066))return 23
  if(id===1704&&x>477.15)return 24
  if(id===1704&&x<437.46&&z< -119.8&&z> -134.81)return 24
  if(id===1697&&x>476.1&&x<496.359&&z< -448.459&&z> -458.184)return 18
  if(id===1697&&z< -457)return 18
  if(id===1725&&x>430&&z> -482&&z< -470)return 23
  return type
}

function facade(batch,id,style,fullHeight,grid=null){
  const random=seed(Math.abs(id)*17437)
  const noise=.76+random()*.32
  const variant=variations[id]
  const cache=[]
  return (a,b,c,d=null)=>{
    if(centralRoof(id,a,b,c))return
    // Replace the four survey planes above St Basil’s with the copper roof.
    if((id===717||id===37067||id===3963||id===1677||id===4039||id===1701)&&eastCut(id,a,b,c))return
    if(id===1726&&Math.max(a[1],b[1],c[1])>40)return
    // The survey simplifies Old Vic to one roof plane and a single giant
    // spike. Rebuild its two towers above the surveyed eaves.
    if(id===1725&&(Math.min(a[1],b[1],c[1])>=17.936||Math.max(a[1],b[1],c[1])>18.01))return
    // The old slab is only 2.3 m above survey zero, which would put it
    // through the raised 40 St George landing. The new canopy replaces it.
    if(id===699 && Math.max(a[0],b[0],c[0])> -200.6 &&
        Math.min(a[1],b[1],c[1])>=2.29 && Math.max(a[1],b[1],c[1])<2.81 &&
        Math.min(a[2],b[2],c[2])>180.49 && Math.max(a[2],b[2],c[2])<186.34)return
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    const length=Math.sqrt(nx*nx+ny*ny+nz*nz)
    if(length<.00004)return
    const norm=[nx/length,ny/length,nz/length]
    const mean=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3]
    const h=Math.abs(norm[1])
    // A survey wall is usually two triangles. Their centroids lie on
    // different sides of a material boundary, which produces a diagonal
    // change from glass to brick. A shared bounding centre keeps both
    // halves in one treatment, including quads from the street plan.
    if(h<.1)for(let i=0;i<3;i++)mean[i]=(Math.min(a[i],b[i],c[i])+Math.max(a[i],b[i],c[i]))*.5
    let type=assembly(id,style,...mean,...norm)
    if(id===724&&Math.min(a[0],b[0],c[0])>66.85&&Math.max(a[0],b[0],c[0])<87.403&&
        mean[2]>-379.221&&mean[2]<-359.75)type=18
    if(h>.276 && type!==25&&type!==26 && type!==13 && type!==17 && !(type===14&&h<.84))type=h>.958?20:19
    if(!cache[type]){
      let [hex,H,W]=variant&&type===style?variant:families[type]||families[10]
      if(type===19)hex=id===1725?0xa6533e:id===2486?0x566660:0x665e5c
      if(id===1697&&type===18)hex=0xaaa69e
      if(id===1697&&type===19)hex=0x655e5c
      if(type===20)hex=0x797977
      if(!variant && type<19){
        const count=Math.max(1,Math.round(fullHeight/H))
        H=Math.max(H*.9,Math.min(H*1.12,fullHeight/count))
      }
      if((id===699||id===674)&&type===16)hex=0xe5ddc5
      if(id===699&&type===15){hex=0xdad2c2;H=4.19;W=2.17}
      if(id===754&&(type===1||type===18))hex=0xbbaea0
      if(id===679&&type===19)hex=0x3f4547
      if(id===754&&type===19)hex=0x505860
      if(id===754&&type===6){hex=0x565b5d;W=1.47}
      if(id===723&&type===18)hex=0xbdb09c
      if(id===723&&type===10)hex=0xcbc4b5
      if(type===24)hex=id===679?0xa2543b:0xc17d65
      if(id===736&&type===24)hex=0x975949
      if(id===705&&type===19)hex=0x55565a
      if(id===705&&type===24)hex=0x9b4939
      if(id===707&&type===24)hex=0x8f5e4b
      if(id===3962436&&type===24)hex=0x8c4638
      if(id===1701&&type===24)hex=0x9b5040
      if(id===3950&&type===24)hex=0x9b5340
      if(id===4039&&type===24)hex=0xa46048
      if(id===37742&&type===24)hex=0x9c4f3e
      if(id===265&&type===24)hex=0xa95542
      if(id===23436808&&type===24)hex=0x914e41
      if(id===758&&type===24)hex=0xac543e
      if(id===3656&&type===24)hex=0xcd9471
      if(id===37058&&type===21)hex=0xd4cdbc
      if(id===37050&&type===21)hex=0xcabfa8
      if(id===37060&&type===21)hex=0xd4c3ab
      if(id===37049&&type===24)hex=0x96493b
      if(id===37050&&type===19)hex=0x73938a
      if(id===1678&&type===16)hex=0xc69763
      if(id===37767&&type===24)hex=0xb67c63
      if(id===37068&&type===18)hex=0xd7d3c8
      if(id===725&&type===24)hex=0x924b3d
      if(id===725&&type===19)hex=0x40534c
      if(id===3863&&type===24)hex=0xac7851
      if(id===271&&type===24)hex=0x8c6553
      if(id===271&&type===19)hex=0x485363
      if(id===734&&type===24)hex=0x9e4938
      if(id===3901&&type===18)hex=0x948e82
      if(id===734&&type===19)hex=0x53565b
      if(type===23)hex=id===2486?0xac8372:0xb78a76
      if(type===21)hex=0xc1b9aa
      if(id===675&&type===21)hex=0xc6c9c9
      if(id===675&&type===18)hex=0xe0c89d
      if(id===37068&&type===21)hex=0xd7d3c8
      if(id===1677&&type===21)hex=0xc9c1af
      if(type===22)hex=0x41606b
      if(type===27)hex=0xe3cc9c
      if(id===2434&&type===27)hex=0xb29768
      if(id===722&&type===27)hex=0xa68a63
      if(type===28||type===29)hex=0xc89281
      if((id===735||id===58741954)&&type===21)hex=id===735?0x48484a:0xb4b5b3
      if(id===678&&type===21)hex=0xb9ad98
      if(id===678&&type===18)hex=0xcac9bf
      if(id===37105&&type===18)hex=0xcdbaa0
      if(id===37108&&type===18)hex=0xdbc9ac
      if(id===37108&&type===27)hex=0xcba97d
      if(id===645&&type===18)hex=0xe3d8c9
      if(id===61759776&&type===21)hex=0x595b58
      if(id===61760382&&type===21)hex=0xb6b3aa
      if(id===2473&&type===21)hex=0xc4bdb5
      if(id===2905&&type===24)hex=0xb39769
      if(id===1545519650&&type===24)hex=0xbead9b
      if(id===37054&&type===24)hex=0xb8aa94
      if(id===3884&&type===24)hex=0x804936
      if(id===3884&&type===19)hex=0x69706f
      if(id===701&&type===21)hex=0xaaa398
      if(id===701&&type===24)hex=0x975949
      if(id===732&&type===24)hex=0x874b40
      if(id===732&&type===19)hex=0x50595c
      if(id===758&&type===0)hex=0xb86b57
      if((id===4017||id===1677||id===15401950)&&type===18)hex=0xc6bca6
      if((id===4017||id===1677||id===15401950)&&type===19)hex=0x4e545a
      if((id===720||id===724)&&type===18)hex=0xb6b4b1
      if(id===719&&type===18)hex=0xbfae92
      if(id===718&&type===18)hex=0xd1cdbf
      if(id===716&&(type===18||type===21))hex=0xe4d6ba
      if((id===717||id===3874)&&type===24)hex=id===717?0x915443:0x744238
      if(id===717&&type===18)hex=0xd2c4ad
      if((id===1722||id===3965||id===3963)&&type===21)hex=0xe0dbce
      if(id===37065&&type===18)hex=0xdbcdb1
      if(id===1726&&type===16)hex=0xd9bf95
      if(id===1726&&type===19)hex=0x474d56
      if(id===756&&type===0){hex=0xd9a589;H=4.175;W=2.961}
      if(id===756&&type===16)hex=0xdaac93
      if(id===675&&type===0)hex=0xcdb7a2
      if(type===7)hex=[0xd3a375,0xca9078,0xe1d3bc,0xba836d][Math.floor(random()*4)]
      const colour=paint(hex).map(x=>Math.round(Math.min(255,x*noise)))
      cache[type]=[colour,[type,Math.min(255,Math.round(fullHeight*2.5)),Math.round(H*20),Math.round(W*25)]]
    }
    const [baseColor,meta]=cache[type]
    const color=id===1704&&type===24&&mean[0]>477.15?paint(0xc8a096):baseColor
    const base=batch.p.length/3
    const len=Math.sqrt(nx*nx+nz*nz)||1
    const ax=nz/len,az=-nx/len
    for(const p of d?[a,b,c,d]:[a,b,c])batch.point(p,norm,color,meta,p[0]*ax+p[2]*az)
    if(grid&&h<.264&&type<=15&&type!==10&&type!==14)grid.wall(base,d?4:3,ax,az,type)
    batch.i.push(base,base+1,base+2)
    if(d)batch.i.push(base,base+2,base+3)
  }
}

function shell(batch,[id,style,h,rings],register){
  if(id===23435826||id===110121058||id===232841977||id===-13233060||overhead(id)||id===58741954||id===376319921||id===204343133)return
  // Keep the measured tower in the horizon field. Upper storeys of
  // Oak House have their own stepped envelope above the podium.
  const H=id===1383202632?10.55:(id===32022573||id===317741773)?14.76:h*.1
  const poly=rings.map(pairs)
  const run=windowGrid(batch,register,id)
  const build=facade(batch,id,style,H,run)
  for(const ring of poly)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    build([x,-.15,z],[x,H,z],[u,H,v],[u,-.15,v])
  }
  run.finish()
  batch.horizontal(rings,H,0x7a7773,[20,80,60,70])
  // Paired slopes on the short edge of brick houses. Use the actual rotated
  // footprint, with no roof drawn across the holes of a larger quadrangle.
  if(style===7&&poly.length===1&&poly[0].length===4){
    const p=poly[0].slice()
    const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
    if(d(p[0],p[1])>d(p[1],p[2]))p.push(p.shift())
    if(d(p[0],p[1])>17)return
    const rise=Math.min(3.63,d(p[0],p[1])*.36)
    const A=p.map(([x,z])=>[x,H,z])
    const ridges=[0,2].map(i=>[(p[i][0]+p[i+1][0])/2,H+rise,(p[i][1]+p[i+1][1])/2])
    const [left,right]=ridges
    build(A[0],left,right,A[3]);build(left,A[1],A[2],right)
    const fill=facade(batch,id,10,H)
    fill(A[0],A[1],left);fill(A[2],A[3],right)
  }
}
export async function exteriors(data,models,parent,materials,breathe,register){
  const tiles=new Map()
  for(let model of models){
    // The stepped Schwartz Reisman building replaces its envelope in full.
    if(model.id===4230143||model.id===3903||model.id===3996)continue
    // CG wing gables replace the flat survey eaves. Leave
    // the adjacent library and the collision geometry unchanged.
    if(model.id===37051){
      model={...model,points:model.points.map(([x,y,z])=>
        Math.abs(y-16.9)<.01&&((x>171.99&&z>10)||(x>158.8&&z>40.2)) ? [x,13.55,z] : [x,y,z])}
    }
    const [x,,z]=model.points[0]
    bucket(tiles,tileKey(x,z),model)
  }
  for(const unit of data.blocks){
    const line=unit[3][0]
    bucket(tiles,tileKey(.1*line[0],.1*line[1]),unit)
  }
  for(const list of tiles.values()){
    const batch=new Batch()
    for(const model of list){
      if(Array.isArray(model))shell(batch,model,register)
      else{
        const grid=windowGrid(batch,register,model.id)
        segments(model,facade(batch,model.id,model.style,model.height,grid))
        grid.finish()
      }
    }
    batch.finish(materials.blocks,parent,'blocks')
    await breathe()
  }
}

