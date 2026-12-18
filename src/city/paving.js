import {roadX,cycleX,laneYaw,junctions,separation} from './life/traffic.js'
const stencil=0xc8cdc8
import { Batch, tileKey, bucket, TAU } from './geometry.js'
import { approaches } from './approaches.js'
import { pairs } from './data.js'
const surface=[
  [0x767777,.012],[0x676a6f,.013],[0xd9d0c0,.105],[0xd2ccc0,.058],[0xbeb1a3,.043],
  [0x877749,.022],[0x569454,.022],[0x23629e,.024],[0xbebbb3,.021],
]
const chalk=0xe1e3da,mark=0xecbd57
function stripLine(batch,line,offset,width,y,colour,dashes=null){
  let phase=0
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i]
    const d=Math.hypot(a-x,b-z)
    if(d<.05)continue
    const u=(a-x)/d,v=(b-z)/d, X=x+v*offset,Z=z-u*offset
    if(!dashes)batch.stripe(X,Z,X+u*d,Z+v*d,width,y,colour)
    else{
      for(let j=-phase;j<d;j+=dashes[0]){
        const end=Math.min(d,j+dashes[1]),start=Math.max(j,0)
        if(end>start)batch.stripe(X+u*start,Z+v*start,X+u*end,Z+v*end,width,y,colour)
      }
      phase=(phase+d)%dashes[0]
    }
  }
}

// Coordinates stay in the first four slots for navigation, including
// unmarked crossings. Reuse the existing per-tile paint pass and material.
function crossing(batch,[a,c,u,v,style=2,dm=35]) {
  if(style===0)return
  const x=a*.1,z=c*.1,dx=(u-a)*.1,dz=(v-c)*.1,len=Math.hypot(dx,dz)
  if(len<.1)return
  const nx=-dz/len,nz=dx/len,span=dm*.1
  const stripe=(offset,w,y,tint,tag=0)=>{
    const p=x+nx*offset,q=z+nz*offset
    batch.stripe(p,q,p+dx,q+dz,w,y,tint,tag)
  }
  if(style===3||style===4)stripe(0,span,.023,0x918581,11)
  if(style===3)return
  if(style===5){
    // St. Joseph Street, between Elmsley Place and the Kelly Library.
    const colours=[0xbd5147,0xd88a44,0xe4bf52,0x439666,0x457fb6,0x765790]
    const w=(span-.28)/colours.length
    colours.forEach((tint,i)=>stripe((i-2.5)*w,w,.028,tint))
  }
  const edge=span*.5-.075
  for(const side of [-1,1])stripe(side*edge,.15,.046,chalk)
  if(style===2){
    const count=Math.round(len/.91)
    for(let j=0;j<count;j++){
      const p=x+(j+.5)*dx/count,q=z+(j+.5)*dz/count
      const w=edge-.075
      batch.stripe(p+nx*w,q+nz*w,p-nx*w,q-nz*w,.39,.046,chalk)
    }
  }
}

// Skewed stop bars at the four St George / Harbord / Hoskin approaches.
// The cycle boxes follow the intersection angle. They are clear of the
// pedestrian crossings. Positions are measured in world metres.
function cycleBoxes(batch){
  const green=0x3c8864
  for (const [a,b,c,d,angle] of [
    [[-184.64,-334.99],[-178.91,-337.17],[-178.89,-340.99],[-184.74,-338.8],0],
    [[-178.47,-306.96],[-173.15,-309.76],[-173.13,-305.6],[-178.45,-302.85],Math.PI],
    [[-199.27,-312.4],[-199.83,-306.84],[-203.44,-304.98],[-202.8,-310.45],2.055],
    [[-165.75,-331.68],[-165.74,-325.69],[-161.46,-325.65],[-161.45,-331.65],-Math.PI*.5],
  ]){
    const point=([x,z])=>[x,.029,z]
    batch.quad(point(a),point(b),point(c),point(d),green)
    batch.stripe(...a,...b,.161,.039,chalk)
    batch.stripe(...d,...c,.252,.039,chalk)
    const x=(a[0]+b[0]+c[0]+d[0])*.25,z=(a[1]+b[1]+c[1]+d[1])*.25
    cycleMark(batch,x,z,angle)
  }
}

function cycleMark(batch,x,z,angle){
    const f=Math.sin(angle),g=Math.cos(angle)
    const local=(u,v)=>[x+g*u+f*v,z-f*u+g*v]
    const paint=(l,r,width=.061)=>batch.stripe(...local(...l),...local(...r),width,.04,chalk)
    // Two wheels, frame, crank, handlebars and a direction chevron.
    for(const sign of [-1,1]){
      const at=i=>[.246*Math.cos(i*TAU/13),sign*.544+.222*Math.sin(i*TAU/13)]
      for(let i=0;i<13;i++)paint(at(i),at(i+1))
      paint([sign*.412,1.021],[0,1.318],.1)
    }
    const bars=[[[0,-.544],[-.28,-.21]],[[0,-.544],[.034,-.042]],
      [[-.28,-.21],[.034,-.042]],[[-.28,-.21],[-.296,.339]],
      [[.034,-.042],[-.296,.339]],[[-.296,.339],[0,.544]],
      [[-.291,-.326],[-.291,-.102]],[[-.378,.248],[-.411,.448]]]
    for (const [l,r] of bars) paint(l,r)
}

// The road survey and the OSM routing polyline diverge by up to a full
// bicycle lane. Carry the same surveyed axis through the markings, the
// traffic and the replay. Do not paint across crossings or bicycle boxes.
function georgeLanes(item,track){
  if(track&&track!=='arch'&&track!=='george')return
  const blocks=[
    [-703,-594],[-587,-499],[-458,-342],[-302,-104],[-82,40],
    [50,82],[116,176],[187,249]
  ]
  for(const [start,finish] of blocks){
    for(let a=start;a<finish;a+=100){
      const b=Math.min(a+100,finish)
      const path=[]
      for(let z=a;z<b;z+=3.5)path.push([roadX(z),z])
      path.push([roadX(b),b])
      item(roadX(a),a,batch=>{
        stripLine(batch,path,0,.109,.031,mark)
        for(const side of [-1,1])stripLine(batch,path,side*separation,.128,.031,stencil)
      })
    }
  }
  for(const z of [-666,-557,-502,-441,-392,-351,-284,-222,-145,-69,16,63,148,201]){
    for(const dir of [1,-1]){
      const a=z+dir*2.31,x=cycleX(a,dir)
      item(x,a,b=>cycleMark(b,x,a,laneYaw(a,dir)))
    }
  }
  for(const {z,north,south} of junctions){
    if(z<=-704||z>=249||z===-322.4)continue
    for(const dir of [-1,1]){
      const a=dir<0?north:south,x=roadX(a)
      item(x,a,b=>b.stripe(x-dir*.13,a,x-dir*(separation-.06),a,.298,.039,stencil))
    }
  }
}

function originalGeorgeMark(l){
  const [x,z]=l[0],[a,b]=l.at(-1)
  return Math.min(z,b)>-707&&Math.max(z,b)<254&&Math.abs(x-a)<Math.abs(b-z)*.25&&
    Math.abs(x-roadX(z))<6.25&&Math.abs(a-roadX(b))<6.25
}


function pitch(batch,x,z,w,d,goal=false){
  const line=(a,b,u,v,color=chalk)=>batch.stripe(x+a,z+b,x+u,z+v,.117,.037,color,0)
  for(let side of [-1,1]){
    const a=side*w/2,b=side*d/2
    line(a,-d/2,a,d/2)
    line(-w/2,b,w/2,b)
    if(!goal)for(let k of [-1,1]){
      line(1.81*k,b,1.81*k,b+1.29*side)
      batch.rod([x+1.82*k,.06,z+b],[x+1.82*k,2.24,z+b],.079,chalk)
      batch.rod([x+1.82*k,2.24,z+b],[x+1.82*k,.065,z+b+1.33*side],.035,chalk)
    }
    if(!goal){
      batch.rod([x-1.82,2.24,z+b],[x+1.82,2.24,z+b],.07,chalk)
      line(-w/2,b-22.9*side,w/2,b-22.9*side)
      for(let i=0;i<34;i++){
        const circle=j=>[Math.sin(-1.571+j/34*Math.PI)*14.6,b-side*Math.cos(-1.571+j/34*Math.PI)*14.6]
        line(...circle(i),...circle(i+1))
      }
    }
  }
  line(-w/2,0,w/2,0)
  for(let j=0;j<54;j++){
    const point=i=>[8.9*Math.cos(i*TAU/54),8.9*Math.sin(i*TAU/54)]
    line(...point(j),...point(j+1))
  }
}
function varsity(b){
  const x=6.15,z=-614.7
  for(let lane=0;lane<=8;lane++){
    const r=36.45+lane*1.18
    for(let side of [-1,1]){
      b.stripe(x+side*r,z-42.1,x+side*r,z+42.1,.061,.042,chalk)
      const point=a=>[x+side*r*Math.cos(a),z+(42.1+r*Math.sin(a))*side]
      for(let i=0;i<54;i++)b.stripe(...point(i*Math.PI/54),...point((i+1)*Math.PI/54),.062,.042,chalk)
    }
  }
  pitch(b,x,z,58.6,134,true)
  for(let n=-11;n<=11;n++){
    const a=z+n*4.572
    b.stripe(x-29.36,a,x+29.36,a,.11,.039,chalk)
    for(let sign of [-1,1])for(let step=1;step<5;step++){
      const xx=x+sign*8.4
      b.stripe(xx,a+step*.9144,xx+sign*.48,a+step*.9144,.07,.04,chalk)
    }
  }
  for(let s of [-1,1]){
    const y=z+50.3*s
    b.rod([x,0,y],[x,3.19,y],.155,0x153e72)
    b.rod([x-2.83,3.18,y],[x+2.83,3.18,y],.079,mark)
    for(let j of [-1,1])b.rod([x+2.81*j,3.13,y],[x+2.81*j,11.7,y],.078,mark)
    b.box(x,.031,z+s*58,57,.006,15,0x13427e)
    for(let k=0;k<2;k++){
      const X=x+53*s,Z=z+(k-.5)*118
      b.rod([X,0,Z],[X,32,Z],.39,0x858686,.209)
      b.box(X,32.3,Z,.78,3.63,9.67,0x3d4957,0)
      for(let i=-4;i<=4;i++)for(let l=-1;l<=1;l++)
        b.box(X-.42*s,32.3+.97*l,Z+i*.99,.35,.81,.79,0xdde3df,0,6)
    }
  }
  // Raked east stand with thirteen rows of blue bleachers and concrete aisles.
  for(let i=0;i<13;i++){
    const a=53.85+i*.725,h=.65+i*.592
    b.box(a,h*.5,z,.752,h,132,0x999b98)
    for(let j=0;j<8;j++){
      b.box(a,h+.25,z-57.75+j*16.5,.458,.26,14.99,0x15427a)
      b.box(a+.19,h+.5,z-57.75+j*16.5,.11,.45,14.97,0x1e5595)
    }
  }
  for(let k=0;k<=8;k++){
    const Z=z-66+k*16.5
    b.rod([53.7,1.52,Z],[63,9.08,Z],.05,0xb5b5b0)
    for(let i=0;i<=3;i++)b.rod([53.9+i*2.98,.42+i*2.46,Z],[53.9+i*2.98,1.67+i*2.46,Z],.049,0x707782)
  }
}

export async function paving(data,parent,materials,breathe){
  const groups=new Map()
  const item=(x,z,callback)=>bucket(groups,tileKey(x,z),callback)
  for(const [x,z,kind,areas] of data.ground){
    const [hex,y]=surface[kind]
    bucket(groups,x+z*1024,b=>{
      for(const loops of areas){
        b.horizontal(loops,y,hex,[kind,0,0,0])
        if (kind!==2&&kind!==5)continue
        for(const raw of loops) {
          const edge=pairs(raw)
          for(let i=0;i<edge.length;i++) {
            const [a,c]=edge[i],[u,v]=edge[(i+1)%edge.length]
            if((u===a&&Math.abs(u%152)<.01)||(c===v&&Math.abs(c%152)<.01))continue
            if(kind===5){
              b.stripe(a,c,u,v,.094,.092,0xb7af9a,2)
              b.quad([a,.008,c],[u,.008,v],[u,.092,v],[a,.092,c],0x948774,2)
            }else b.quad([a,.005,c],[u,.005,v],[u,y,v],[a,y,c],0x939189,kind)
          }
        }
      }
    })
  }
  for(const [key,list] of groups){
    const batch=new Batch()
    for(const draw of list)draw(batch)
    batch.finish(materials.street,parent,'terrain',false)
    await breathe()
  }
  groups.clear()
  // Segment endpoints stop before intersections and crosswalks.
  for (const [kind,raw] of data.lanes) {
    const line = pairs(raw)
    if(originalGeorgeMark(line))continue
    item(...line[0],b=>stripLine(b,line,0,kind===2?.135:.108,.028,kind===0?mark:chalk,kind===1?[6.92,2.7]:null))
  }
  for(const raw of data.tram){
    const l=pairs(raw)
    item(...l[0],b=>{
      stripLine(b,l,0,2.6,.027,0x797a77)
      for(let j of [-1,1]){
        stripLine(b,l,j*.747,.168,.034,0x383834)
        stripLine(b,l,j*.714,.079,.039,0xc0bab0)
      }
      for(let i=1;i<l.length;i++){
        const [a,c]=l[i-1],[x,z]=l[i]
        b.rod([a,5.87,c],[x,5.87,z],.023,0x393732,.023,4)
      }
    })
  }
  for(const row of data.cross){
    if(row[4]!==0)item(row[0]*.1,row[1]*.1,b=>crossing(b,row))
  }
  for(const [x,z,u,v,y,color] of approaches)item(x,z,b=>{
    b.quad([x,y,z],[x,y,v],[u,y,v],[u,y,z],color,11)
    for(let a=x;a<u;a+=1.704)b.stripe(a,z,a,v,.016,y+.0015,0x8c8072)
    for(let c=v;c>z;c-=1.704)b.stripe(x,c,u,c,.016,y+.0015,0x8c8072)
  })
  georgeLanes(item,data.track)
  if(!data.track||data.track==='george'||data.track==='arch')item(-178.6,-322.4,cycleBoxes)
  for(const list of groups.values()){
    const b=new Batch()
    list.forEach(draw=>draw(b))
    b.finish(materials.trim,parent,'marks',false)
  }
  const sport=new Batch()
  varsity(sport)
  sport.finish(materials.trim,parent,'stands')
  const hockey=new Batch()
  for(const x of [-54.15,8.98]){
    pitch(hockey,x,-250.3,55.1,91.4)
  }
  hockey.finish(materials.trim,parent,'hockey')
}

