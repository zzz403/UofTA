import { deck, se, gallery, lift } from './plan.js'
import { axis, span, sides, cool, white, steel, metal, plaster, luminaire, graphite, warm } from './fabric.js'
import { line, ivory } from './lettering.js'

const blue=0x285783,deep=0x193152
const topics=[
  ['01','Front Campus','The lawn and the campus below','#407996'],
  ['02','Geoexchange','Hundreds of U-shaped pipes reach deep below the lawn','#326698'],
  ['03','Summer','Heat travels from the buildings into the ground','#274a7c'],
  ['04','Winter','Stored heat returns to campus','#25658d'],
  ['05','Energy centre','Follow the coloured pipes through the windows','#1c416a'],
  ['06','Electric vehicles','48 parking spaces with charging connections','#285572'],
  ['07','Back to campus','Four stairways lead up to King’s College Circle','#183c65']
]

// Small, original line illustrations of the seasonal thermal cycle. Draw on
// one canvas atlas to let the display wrap around the curved corridor.
function exhibit(i){
  return (c,w,h)=>{
    const [id,title,caption,bg]=topics[i]
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    line(c,id,w*.085,h*.312,h*.267,'#94d2e5')
    line(c,title,w*.57,h*.23,h*.148,ivory,w*.741,'bold Georgia')
    line(c,caption,w*.56,h*.397,h*.08,ivory,w*.753,'Arial')
    c.lineWidth=h*.009;c.lineCap='round'
    const pale='#b4deed',heat='#f8ac7d',cold='#80d3fa'
    const circle=(x,y,r,col)=>{
      c.strokeStyle=col
      c.beginPath();c.arc(x*w,y*h,r*h,0,Math.PI*2);c.stroke()
    }
    if(i===2||i===3){
      const summer=i===2,accent=summer?heat:cold
      // Radiating sun or branched snowflake. The direction of the heat
      // transfer reverses between the two panels.
      c.save();c.translate(w*.186,h*.699)
      circle(0,0,summer?.092:.038,accent)
      for(let k=0;k<12;k++){
        c.rotate(Math.PI/6)
        c.beginPath();c.moveTo(0,h*(summer?.124:.041));c.lineTo(0,.18*h)
        if(!summer){c.moveTo(-h*.027,h*.144);c.lineTo(0,h*.119);c.lineTo(h*.027,h*.144)}
        c.stroke()
      }
      c.restore()
      for(const [j,word] of ['CAMPUS','GROUND'].entries()){
        const y=.573+.291*j
        line(c,word,.472*w,y*h,h*.064,pale,w*.245)
        c.strokeStyle=accent
        c.beginPath();c.moveTo(w*.563,y*h);c.lineTo(w*.825,y*h)
        c.arc(w*.825,h*.7185,h*.1455,-Math.PI/2+j*Math.PI,0,!!j);c.stroke()
        if(j===+summer)line(c,'◀',.574*w,y*h,.089*h,accent)
      }
      return
    }
    if(i===4){
      for(const [j,colour] of [heat,'#70d7c0',cold,'#f3d066'].entries()){
        const x=w*(.23+.18*j),y=h*(.52+j*.072)
        c.strokeStyle=colour;c.lineWidth=h*.032
        c.beginPath();c.moveTo(0,y);c.lineTo(x-.064*h,y)
        c.quadraticCurveTo(x,y,x,y+.064*h);c.lineTo(x,h);c.stroke()
        c.lineWidth=.013*h;circle(x/w,.875,.054,ivory)
      }
      return
    }
    if(i===5){
      for(let j=0;j<12;j++){
        const x=.082+.076*j
        c.strokeStyle=j<3?'#8ae0b5':pale
        c.strokeRect((x-.031)*w,.582*h,.062*w,.286*h)
        if(j<3)line(c,'EV',w*x,h*.729,h*.063,'#8ae0b5')
      }
      return
    }
    if(i===6){
      c.strokeStyle=pale;c.beginPath();c.ellipse(w*.5,h*.721,w*.283,h*.182,0,0,Math.PI*2);c.stroke()
      for(const [x,y,id] of [[.245,.596,'NW'],[.755,.596,'NE'],[.245,.848,'SW'],[.755,.848,'SE']]){
        c.fillStyle=bg;c.fillRect((x-.051)*w,(y-.053)*h,w*.102,h*.106)
        line(c,id,x*w,y*h,h*.085,id==='SE'?heat:ivory)
      }
      line(c,'P1',w*.5,h*.732,h*.147,ivory)
      return
    }
    c.strokeStyle=pale
    c.beginPath()
    c.moveTo(0,.79*h)
    for(let k=0;k<9;k++){
      const a=k*w*.096+w*.072,r=(k===4?.292:.11+(k%3)*.041)*h
      c.lineTo(a,.79*h)
      c.lineTo(a,.79*h-r)
      c.lineTo(a+.026*w,.743*h-r)
      c.lineTo(a+.058*w,.79*h-r)
      c.lineTo(a+.058*w,.79*h)
    }
    c.lineTo(w,.79*h)
    c.stroke()
    for(let k=0;k<16;k++){
      const x=(k+.47)*w/16
      c.strokeStyle=k%2?heat:cold
      c.beginPath()
      c.moveTo(x-.014*w,h*.795)
      c.lineTo(x-.014*w,h*.913)
      c.quadraticCurveTo(x,h*.961,x+.014*w,h*.913)
      c.lineTo(x+.014*w,h*.795);c.stroke()
    }
  }
}

function bentPipe(f,start,dir,y,z,r,colour){
  const bend=.325,sign=dir<0?-1:1
  let prev=[start,.093,z]
  const to=point=>{f.line(prev,point,r,colour,r,12,metal);prev=point}
  to([start,y-bend,z])
  for(let j=1;j<=7;j++){
    const a=j*Math.PI/14
    to([start+sign*bend*(1-Math.cos(a)),y-bend+bend*Math.sin(a),z])
  }
  to([dir,y,z])
  for(const h of [.327,y*.51,y-bend-.084]){
    f.post(start,h,z,r+.022,.068,graphite,r+.022,12,metal)
    f.post(start,h+.026,z,r+.027,.014,steel,r+.027,12,metal)
  }
  f.post(start,y*.51-.19,z,r+.03,.13,0xb39952,r+.031,10,metal)
  f.line([start,y*.51-.118,z],[start,y*.51-.118,z+.254],.026,steel)
  f.line([start-.114,y*.51-.118,z+.266],[start+.114,y*.51-.118,z+.266],.016,0xe85529)
}

function plantRoom(f,glass,letters,w){
  const colors=[0xcb3027,0x643e9e,0x12855d,0xe4ac1b,0xcb3a2f]
  const h=3.165
  f.box(0,h/2,-4.16,w,h,.124,0xd7cdb8,plaster)
  f.box(0,.006,-2.08,w,.055,4.12,white)
  f.box(0,h-.065,-2.074,w,.13,4.164,white)
  for(const s of sides){
    f.box(s*w*.5,h/2,-2.061,.12,h,4.14,white,plaster)
    f.box(s*w*.26,2.885,-2.125,.124,.075,3.781,cool,luminaire)
  }
  const size=(w-.59)/2
  for(const s of sides){
    const x=s*w*.242
    f.box(x,.334,0,size+.07,.673,.18,deep,plaster)
    f.box(x,2.849,0,size+.07,.65,.18,deep,plaster)
    for(const h of [.691,2.511])f.box(x,h,.01,size,.072,.209,graphite,metal)
    for(const sign of sides)f.box(x+sign*size*.5,1.59,0,.071,1.835,.171,graphite,metal)
    glass.quad([x-size*.5,.71,0],[x+size*.5,.71,0],[x+size*.5,2.494,0],[x-size*.5,2.494,0],white)
    letters.sign(f,x,2.844,.097,size-.308,.341,
      s<0?'GEOEXCHANGE     /     ENERGY CENTRE':'FRONT CAMPUS     /     BELOW THE LAWN',{bg:null,res:768,size:.575})
    for(let j=0;j<5;j++){
      const z=-3.324+j*.42
      bentPipe(f,x+(.63*j-1.4)*s,s*(w*.5-.188),1.463+.267*j,z,.143,colors[j])
      f.line([-w*.5,.604+j*.405,-3.87],[w*.5,.604+j*.405,-3.87],.112,colors[4-j],.112,10,metal)
      if(j%2===0)f.post(x+(j-2)*.944,.082,-.789,.028,1.029,steel,.028,8,metal)
    }
    for(const h of [.519,1.055])f.line([x-size/2,h,-.789],[x+size/2,h,-.789],.029,steel,.029,7,metal)
  }
  for(const x of [-w/2,0,w/2])
    f.box(x,h/2,0,.345,h,.204,blue,plaster)
  // Ceiling distribution mains and small couplings seen through the windows.
  for(let i=0;i<4;i++){
    const z=-.484-i*.432
    f.line([-w/2,2.652,z],[w/2,2.652,z],.103,colors[i],.103,12,metal)
  }
}

export function geoGallery(b,panes,letters){
  const f=axis(b,se).local(0,deck,0)
  const g=axis(panes,se).local(0,deck,0)
  const v=se.length+3.92,w=v-lift.front
  const windowFrame=a=>a.local(-5.86,0,lift.front+w/2,Math.PI/2)
  plantRoom(windowFrame(f),windowFrame(g),letters,w)
  for(let i=0;i<4;i++)f.box(-3.536,3.011,3.167+i*2.997,3.219,.065,.127,warm,luminaire)
  f.box(0,3.011,v-2.116,2.639,.067,.115,warm,luminaire)
  f.box(-2.239,1.567,v,7.219,3.185,.169,blue,plaster)
  const front=f.local(-2.248,0,v-.093,Math.PI)
  letters.sign(front,0,1.597,0,4.281,1.525,'',{id:'panel0',res:768,paint:exhibit(0)})
  letters.sign(front,-2.18,2.586,.027,2.582,.334,'←   P1  Parking    /   Lift   →',{res:468})
  letters.sign(front,1.347,2.586,.027,3.23,.334,'←   P1  Parking   ·   SE Steps',{res:468})
  for(const [side,wall] of [gallery.left,gallery.right].entries()){
    for(let j=1;j<wall.length;j++){
      const e=span(b,wall[j-1],wall[j]),s=side?-1:1
      e.box(0,deck+1.567,-s*.072,e.w+.03,3.178,.153,side?blue:deep,plaster)
      for(const h of [.182,.72,2.625])e.box(0,deck+h,0,e.w+.009,h===.182?.153:.019,.035,
        h===.182?deep:0x9ebcc6,metal)
    }
    for(const [i,start] of [0,5,10].entries()){
      const e=span(b,wall[start],wall[start+4])
      const id=1+i+side*3
      // The chord sits just in front of the curved wall, with the frame
      // returned to the wall at its ends.
      const r=e.local(0,deck+1.639,side?-.048:.146,side?Math.PI:0)
      r.box(0,0,-.026,e.w*.939,1.513,.062,deep)
      letters.sign(r,0,0,.01,e.w*.93,1.493,'',{id:'panel'+id,res:568,paint:exhibit(id)})
    }
  }
  for(const i of [1,3,5,7,9,12]){
    const e=span(b,...gallery.sections[i])
    e.box(0,deck+3.056,0,e.w-.818,.096,.212,steel,metal)
    e.box(0,deck+2.998,0,e.w-.84,.033,.115,warm,luminaire)
  }
  const exit=span(b,...gallery.sections[8]).local(0,deck+2.72,0)
  exit.box(0,.17,0,.085,.363,.05,graphite,metal)
  exit.box(0,0,0,.926,.266,.078,steel,metal)
  letters.sign(exit,0,0,.041,.9,.249,'↑   P1',{bg:'#137958',res:179})
  letters.sign(exit,0,0,-.041,.9,.249,'↑   EXIT   SE',{bg:'#137958',angle:Math.PI,res:179})
}
