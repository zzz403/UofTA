import { gates,gateFootprint } from './gates.js'
import { welcomeSurfaces, welcomeWalk } from './welcome-path.js'
import { places,landmarks } from './places.js'
import { basement, floorKey, parkedCars } from './landmark/map.js'
import { pairs } from './data.js'
import { t } from '../language.js'
import site from '../site.json'

const roads=[
  ['ST. GEORGE ST',-176,-281,-1.56],['SPADINA AVE',-503,-260,-1.56],
  ['BLOOR ST W',17,-722,.009],['COLLEGE ST',38,311,.011],['BAY ST',690,-239,-1.57],
  ['HOSKIN AVE',-22,-325,.009],['HARBORD ST',-373,-303,.033],
  ['WELLESLEY ST W',504,-97,.012],['QUEEN’S PARK',302,-588,-1.57],
  ['UNIVERSITY AVE',294,602,-1.57],['KING’S COLLEGE RD',-.7,196,-1.57],
  ['HURON ST',-317,16,-1.56],['HOSKIN AVE',136,-324,.009],
  ['COLLEGE ST',-343,301,.02],['COLLEGE ST',524,311,.02],
  ['ST. GEORGE ST',-176,102,-1.56],['ST. GEORGE ST',-176,-549,-1.56],
  ['BLOOR ST W',409,-714,.004],['BLOOR ST W',-331,-721,.024],
  ['SPADINA CRES',-494,174,.01],['DEVONSHIRE PL',-54,-514,-1.57],
]
const ink='#112b36',blue='#2663ef',lime='#e4ff24'
export const shortName=(p)=>({
  RL:'Robarts',HH:'Hart House',SS:'Sidney Smith',BA:'Bahen',CH:'Conv Hall',ROM:'ROM',SP:'One Spadina',
  VARSITY:'Varsity',VC:'Old Vic',SMC:'St. Michael’s',RT:'Rotman',MY:'Myhal',TC:'Trinity',OI:'OISE',
  CHEST:'Chestnut',ANNEX:'Jackman',UC:'UC',PARK:'Queen’s Park',TR:'Soldiers’ Tower',EX:'Exam Centre',SM:'Gerstein'
}[p.id]||p.en)
const colors=['#e1dfd4','#d0d0c8','#ced0c7','#fffdf6','#fffef9','#a4c49c','#84b885','#749fbb','#f1eee3']

function polygon(path,loops){
  for(const ring of loops){
    for(let i=0;i<ring.length;i++)path[i?'lineTo':'moveTo'](...ring[i])
    path.closePath()
  }
}
function packed(path,loops){polygon(path,loops.map(pairs))}
const within=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d
const fit=(v,min,max)=>Math.max(min,Math.min(max,v))

export function chart(map,data){
  const ctx=map.getContext('2d')
  const tiles=data.ground.map(([x,z,kind,areas])=>{
    const path=new Path2D()
    for(const q of areas)packed(path,q)
    return {x:x*152,z:z*152,kind,path}
  })
  const paving=new Path2D(),lawn=new Path2D(),buildings=new Map(),outside=new Path2D()
  polygon(outside,[pairs(data.outline)])
  polygon(lawn,[site.park])
  for(const rings of site.walks)polygon(paving,rings)
  for(const loops of data.buildings){
    const x=Math.floor(loops[0][0]/1520),z=Math.floor(loops[0][1]/1520),k=x+1024*z
    if(!buildings.has(k))buildings.set(k,{x:x*152,z:z*152,path:new Path2D()})
    packed(buildings.get(k).path,loops)
  }
  let X=33,Z=-205,scale=.5,W=0,H=0,dpr=1
  let min=.12
  const targets=[]
  const project=(x,z)=>[.5*W+(x-X)*scale,.5*H+(z-Z)*scale]
  const invert=(x,y)=>[X+(x-.5*W)/scale,Z+(y-.5*H)/scale]
  function limit(){
    X=fit(X,-676,920);Z=fit(Z,-1160,1112)
    scale=fit(scale,min,7.5)
  }
  function resize(){
    const r=map.getBoundingClientRect()
    W=r.width;H=r.height
    dpr=Math.min(window.devicePixelRatio||1,2.5)
    map.width=Math.round(W*dpr);map.height=Math.round(H*dpr)
    min=Math.max(.047,Math.min((W-26)/1640,(H-24)/2300))
    limit()
  }
  function overview(){X=123;Z=-24;scale=min}
  function core(){X=43;Z=-207;scale=Math.max(min,Math.min((W-25)/1300,(H-18)/1190))}
  function focus(x,z,r,card=0){
    scale=fit(Math.min(W,H-card)/r,min,7.5)
    X=x;Z=z+.5*card/scale;limit()
  }
  function show(p,player,card){
    const [a,b]=p
    const u=player.x,v=player.z
    scale=fit(Math.min((W-93)/(92+Math.abs(a-u)),(H-card-57)/(94+Math.abs(b-v)),3.25),min,7.5)
    X=(a+u)*.5+8/scale;Z=(b+v)*.5+.5*card/scale;limit()
  }
  function fitRoute(route,card){
    const xs=route.map(p=>p[0]),zs=route.map(p=>p[1])
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
    scale=fit(Math.min((W-98)/(right-left+32),(H-card-69)/(bottom-top+32)),min,5.33)
    X=(left+right)*.5+6/scale;Z=(top+bottom)*.5+.5*card/scale;limit()
  }
  function zoom(r,a=W*.5,b=H*.5){
    const [x,z]=invert(a,b)
    scale=fit(scale*r,min,7.5)
    X=x-(a-W*.5)/scale;Z=z-(b-H*.5)/scale;limit()
  }
  function pan(dx,dz){X-=dx/scale;Z-=dz/scale;limit()}

  function draw({player,selected,route,seen,card,visible,cars}){
    if(W<1||H<1)return
    const c=ctx
    const small=W<475||H<385
    const left=X-W*.5/scale,right=X+W*.5/scale,top=Z-H*.5/scale,bottom=Z+H*.5/scale
    c.setTransform(dpr,0,0,dpr,0,0)
    c.fillStyle='#e5e4da';c.fillRect(0,0,W,H)
    c.save()
    c.translate(W*.5-X*scale,H*.5-Z*scale);c.scale(scale,scale)
    c.fillStyle='#dde2d2';c.fill(outside)
    c.fillStyle='#bfd9ad'
    c.fillRect(-507,-717,1190,1010)
    c.fillStyle='#aacd9d';c.beginPath();c.ellipse(305,-200,104,196,0,0,Math.PI*2);c.fill()
    c.lineJoin='round'
    for(const {x,z,path,kind} of tiles){
      if(x+153<left||z+153<top||x>right||z>bottom)continue
      c.fillStyle=colors[kind];c.fill(path,'evenodd')
    }
    c.fillStyle='#fffef6';c.fill(paving,'evenodd')
    c.fillStyle='#90c482';c.fill(lawn)
    if(scale>.68){
      c.fillStyle='rgba(60,116,68,.26)'
      c.beginPath()
      for(const [a,b,h] of data.trees){
        const x=.1*a,z=b*.1,r=h*.018
        if(!within(x,z,left,top,right,bottom))continue
        c.moveTo(x+r,z);c.arc(x,z,r,0,Math.PI*2)
      }
      c.fill()
    }
    for(const {x,z,path} of buildings.values()){
      if(x+405<left||z+405<top||x-225>right||z-225>bottom)continue
      c.save();c.translate(1.6,-.9)
      c.fillStyle='#152e392c';c.fill(path,'evenodd');c.restore()
      c.fillStyle='#ccc5b5';c.fill(path,'evenodd')
      c.lineWidth=.63/scale;c.strokeStyle='#a79f8f';c.stroke(path)
    }
    if(left<174 && right>73 && top<148 && bottom>79){
      c.fillStyle='#fffef6'
      for(const p of welcomeSurfaces){c.beginPath();polygon(c,[p]);c.fill()}
      if(scale>1.18){
        c.strokeStyle='#667d79';c.lineWidth=1.04/scale;c.setLineDash([2.5,1.5])
        c.beginPath()
        welcomeWalk.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p))
        c.stroke();c.setLineDash([])
      }
    }
    for(const gate of gates){
      const p=gateFootprint(gate)
      c.fillStyle='#fffef6';c.beginPath();polygon(c,[p]);c.fill()
      if(scale>1.18){
        c.strokeStyle='#5e7775';c.lineWidth=.87/scale
        c.setLineDash([2.5,1.2])
        c.beginPath()
        c.moveTo(...p[0]);c.lineTo(...p[1]);c.moveTo(...p[2]);c.lineTo(...p[3]);c.stroke()
        c.setLineDash([])
      }
    }
    const lower=player.below||selected?.below
    const overGarage=left<164&&right>-67&&bottom>-97&&top<82
    if(overGarage)basement(c,scale,lower)
    parkedCars(c,scale,!!lower,cars)
    c.setLineDash([6/scale,5/scale]);c.lineWidth=1.3/scale;c.strokeStyle='#4a667fb0';c.stroke(outside);c.setLineDash([])
    c.restore()
    const blocks=[],selectedRects=[]
    const collides=(r)=>blocks.some(([x,z,u,v])=>x<r[2]&&z<r[3]&&u>r[0]&&v>r[1])
    const inScreen=([a,b,x,z])=>a>4&&b>4&&x<W-4&&z<H-4
    blocks.push([W-66,0,W,196],[0,0,46,62],[0,H-42,118,H])
    if(card)blocks.push([(W-Math.min(W*.94,587))*.5-4,H-card,(W+Math.min(W*.94,587))*.5+4,H])
    const [px,pz]=project(player.x,player.z)
    blocks.push([px-17,pz-17,px+17,pz+17])
    c.lineJoin='round';c.lineCap='round'
    if(route?.length){
      c.beginPath()
      for(let i=0;i<route.length;i++)c[i?'lineTo':'moveTo'](...project(...route[i]))
      c.lineWidth=7;c.strokeStyle='#fffef6';c.stroke()
      c.lineWidth=4;c.strokeStyle=blue;c.stroke()
      if(lower){
        c.beginPath()
        for(let i=1;i<route.length;i++){
          if(!route[i][2]&&!route[i-1][2])continue
          c.moveTo(...project(...route[i-1]));c.lineTo(...project(...route[i]))
        }
        c.strokeStyle='#09645b';c.stroke()
      }
    }
    if(lower&&overGarage&&scale>1.01){
      const key=floorKey(c,W,t)
      if(key)blocks.push(key)
    }
    targets.length=0
    c.textBaseline='middle';c.textAlign='center'
    const priority=(p)=>p===selected?-20:p.below?-10:landmarks.includes(p.id)?landmarks.indexOf(p.id):seen.has(p.id)?30:40
    const ordered=[...visible].sort((a,b)=>priority(a)-priority(b))
    for(const p of ordered){
      const [x,y]=project(p.x,p.z),major=landmarks.includes(p.id),pick=p===selected
      // Keep surface labels off the deck, while retaining explicit search hits.
      if(!pick&&visible===places&&(lower?['LAWN','DJ','UC'].includes(p.id):p.below))continue
      if(!within(x,y,4,4,W-5,H-5))continue
      if(!major&&!pick&&scale<.378&&ordered.length>15)continue
      const r=pick?8.5:major?5.7:4.55
      const current=Math.hypot(px-x,pz-y)<17
      if(!pick&&!current&&collides([x-r-1,y-r-1,x+r+1,y+r+1]))continue
      const zone=[x-r-2,y-r-2,x+r+2,y+r+2]
      if(!current||pick){
        c.beginPath();c.arc(x,y,r,0,Math.PI*2)
        c.fillStyle=pick?lime:seen.has(p.id)?'#347761':major?ink:'#52746b'
        c.fill();c.strokeStyle=pick?ink:'#fffcf0';c.lineWidth=pick?3:1.7;c.stroke()
        if(seen.has(p.id)&&!pick){
          c.strokeStyle='white';c.lineWidth=1.42;c.beginPath();c.moveTo(x-2.54,y);c.lineTo(x-.35,y+2);c.lineTo(x+2.62,y-1.8);c.stroke()
        }
      }
      if(!current||pick||p===ordered[0])targets.push({x,y,p})
      const compact=scale<.93&&ordered.length>12
      const fontSize=pick?14:major?(small?11.4:13):(small?10.8:11.7)
      const txt=t(compact&&p.zh.length>8?shortName(p):p.zh,compact?shortName(p):p.en)
      if(!pick&&!major&&scale<.67&&ordered.length>12){blocks.push(zone);continue}
      c.font=(pick||major?'760 ':'620 ')+fontSize+'px Outfit, Arial, sans-serif'
      const w=c.measureText(txt).width*.5+5,h=.5*fontSize+4
      const offset=(current?16:r)+1.5
      let named=false
      for(const [cx,cy] of [[x,y-offset-h],[x,y+offset+h],[x+offset+w,y],[x-offset-w,y]]){
        const rect=[cx-w,cy-h,cx+w,cy+h]
        if(!inScreen(rect)||collides(rect))continue
        if(pick){
          c.fillStyle=ink
          c.beginPath();c.roundRect(cx-w,cy-h,w*2,h*2,6);c.fill()
          c.fillStyle='#fff'
        }else{
          c.strokeStyle='#fffcf1';c.lineWidth=3.96;c.strokeText(txt,cx,cy)
          c.fillStyle=major?ink:'#37514c'
        }
        c.fillText(txt,cx,cy)
        blocks.push(rect);selectedRects.push({p,rect})
        named=true;break
      }
      if(!named&&current&&!pick&&p!==ordered[0])continue
      blocks.push(zone)
    }
    if(scale>.40){
      c.font='680 '+(small?9:10)+'px Outfit, sans-serif'
      for(const [name,X,Z,angle] of roads){
        const [x,y]=project(X,Z),len=c.measureText(name).width*.5+3
        const vert=Math.abs(angle)>1,dx=vert?7:len,dz=vert?len:7,rect=[x-dx,y-dz,x+dx,y+dz]
        if(collides(rect)||!inScreen(rect))continue
        c.save();c.translate(x,y);c.rotate(angle)
        c.lineWidth=2.8;c.strokeStyle='#eeeee69c';c.strokeText(name,0,0)
        c.fillStyle='#5a696c';c.fillText(name,0,0)
        c.restore();blocks.push(rect)
      }
    }
    targets.push(...selectedRects)
    function needle(x,z,angle,colour,size){
      c.save();c.translate(x,z);c.rotate(angle);c.scale(size,size)
      c.beginPath();c.moveTo(0,-14);c.lineTo(-9,9);c.lineTo(0,5);c.lineTo(9,9);c.closePath()
      c.strokeStyle='#fffef9';c.lineWidth=4;c.stroke()
      c.fillStyle=colour;c.fill();c.restore()
    }
    if(within(px,pz,-12,-12,W+12,H+12)){
      c.beginPath();c.arc(px,pz,18,0,Math.PI*2);c.fillStyle='#2467f535';c.fill()
      needle(px,pz,player.yaw,blue,1.045)
    }
    needle(26,40,.291,ink,.856)
    c.font='800 12px Outfit, sans-serif';c.fillStyle=ink;c.strokeStyle='#fffef9';c.lineWidth=3
    c.strokeText('N',29,17);c.fillText('N',29,17)
    const units=[5,10,20,50,100,200,500,1000].filter(n=>n*scale<=81).at(-1)||5
    const y=H-19-card,w=units*scale
    if(y>85){
      c.beginPath();c.moveTo(17,y-4);c.lineTo(17,y);c.lineTo(17+w,y);c.lineTo(17+w,y-4)
      c.strokeStyle='#fffef6';c.lineWidth=4;c.stroke();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke()
      c.font='700 11px Outfit, sans-serif';c.textAlign='left';c.strokeStyle='#fffef6';c.lineWidth=3
      c.strokeText(units+' m',17,y-12);c.fillText(units+' m',17,y-12)
    }
  }
  function hit(x,y){
    for(const {p,rect} of targets)if(rect&&within(x,y,...rect))return p
    let best=null,distance=18
    for(const pin of targets)if(!pin.rect){
      const value=Math.hypot(x-pin.x,y-pin.y)
      if(value<distance){best=pin.p;distance=value}
    }
    return best
  }
  return {draw,pan,zoom,focus,show,fitRoute,resize,core,overview,hit}
}

