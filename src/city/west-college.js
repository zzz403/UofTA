import { frame } from './geometry.js'
import { panel,curtain,glassEntry } from './curtain.js'
import { westFlights,plaza,seatWidth,seatDepth,huronCorner } from './west-access.js'
import { concrete,edge,trim,iron,sides,wall,lip,light,verticalName,paving } from './west-common.js'

const cedar=0x955735, oak=0xba8248
const blinds=[0x4b4d52,0x7f786c,0x565452,0x898570,0x544f49,0x99978c]

// The station points are the exterior edges of the city mesh (metres).
// Sweep the bands around both quadrangles in one continuous run so their
// spacing is independent of the number of short facets in each bend.
const wetmore=[
  [-442.6,-172.95],[-430.4,-169.4],[-418.85,-166.1],[-413.05,-164.4],
  [-409.35,-164.2],[-406.25,-164.15],[-402.45,-164.6],[-399,-165.45],
  [-395.3,-166.95],[-390.45,-170.05],[-387.55,-172.05],[-383.15,-173.8],
  [-378.7,-174.35],[-374.3,-173.8],[-355.9,-169.05],[-352.45,-168],
  [-349.95,-166.1],[-348.05,-163.05],[-347.1,-159.75],[-346.8,-155.95],
  [-347.2,-152.65],[-348.6,-148.75],[-350.7,-145.6],[-353.5,-142.65],
  [-355.85,-140.85],[-357.75,-138.8],[-359.5,-134.4],[-365.5,-114.5]
]
const wilson=[
  [-378.2,-147.25],[-386.85,-147.4],[-387.65,-145.5],[-388.8,-143.1],
  [-390.05,-141.05],[-391.5,-138.9],[-393.2,-136.85],[-394.75,-135.7],
  [-397.4,-134.45],[-401.25,-133.6],[-406.25,-132.5],[-409.75,-131.75],
  [-412.9,-131.1],[-416.2,-130.35],[-419.25,-129.15],[-421.5,-127.8],
  [-423.55,-126.05],[-426.5,-122.45],[-428.6,-121.05],[-430.45,-120.45],
  [-433.4,-120.5],[-435.7,-121.5],[-447.05,-128.15],[-447.75,-128.65],
  [-449.15,-130.4],[-449.8,-132.5],[-449.5,-135.4],[-447.95,-138.4],
  [-446.45,-141.25],[-445.15,-143.65],[-444.05,-146.35],[-443.55,-148.5],
  [-443.35,-150.45],[-443.45,-152.25],[-443.75,-153.95],[-449.2,-175.55]
]

function sweep(b,points){
  const seg=[]
  let total=0
  for(let j=1;j<points.length;j++) {
    const {f,w}=wall(b,...points[j-1],...points[j])
    const [x,z]=points[j-1]
    const [a,,d]=f.at(0,0,1)
    seg.push({f,w,offset:total,n:[a-x,d-z]})
    total+=w
  }
  const normals=points.map((_,j)=>{
    const [a,c]=seg[Math.max(0,j-1)].n,[d,e]=seg[Math.min(seg.length-1,j)].n
    const f=1+Math.max(-.91,a*d+c*e)
    return [(a+d)/f,(c+e)/f]
  })
  const at=(i,y,d)=>[points[i][0]+normals[i][0]*d,y,points[i][1]+normals[i][1]*d]
  const strip=(y,d,Y,D,col,tag=5)=>{
    for(let i=0;i<seg.length;i++)b.quad(at(i,y,d),at(i+1,y,d),at(i+1,Y,D),at(i,Y,D),col,tag)
  }
  const shelf=(y,h,d,col=edge)=>{
    strip(y-h*.5,-.014,y-h*.5,d,0x766c61)
    strip(y-h*.5,d,y+h*.5,d,col)
    strip(y+h*.5,d,y+h*.5,-.014,col)
  }
  return {seg,total,shelf,strip}
}

// Four fine ribbons on Wilson; three deeper framed rows on Wetmore.
// A single broad strip carries the distant reflection. Close-up drapes,
// mullions and one-sided reveals use the two shorter draw ranges.
function residence(b,points,{wet=false,low=false,spacing=3.027}={}){
  const {seg,total,shelf,strip}=sweep(b,points)
  const floors=low?2:wet?3:4
  const roof=low?10:15
  const n=Math.max(1,Math.round(total/spacing)),bay=total/n
  for(let j=0;j<floors;j++){
    const bottom=low?3.835+j*3.177:wet?5.501+j*3.167:4.538+j*2.868
    const top=bottom+(wet?1.137:.985)
    strip(bottom-.061,.029,top+.062,.029,0x24231f,0)
    strip(bottom,.052,top,.052,0x26333c,1)
    shelf(bottom-.054,.083,.186)
    shelf(top+.058,.081,.211)
    b.level=1
    for(const {f,w,offset} of seg){
      const h=top-bottom
      for(let k=Math.floor(offset/bay);k<n && k*bay<offset+w;k++) {
        const u=k*bay-offset
        const noise=(j*17+k*59+j*k*3)%73
        const start=Math.max(.006,u+.074),end=Math.min(w-.006,u+(.3+.63*(noise%8)/7)*bay)
        if(end>start+.063 && noise%6!==0)
          panel(f,(start+end)/2,bottom+h*.496,.064,end-start,h-.08,blinds[noise%blinds.length],1)
        if(u>=0 && u<w){
          const t=wet?.128:.082
          panel(f,u,bottom+h*.5,.155,t,h+.045,wet?edge:trim,5)
          for(const sign of sides) {
            const x=u+sign*t*.5
            f.quad([x,bottom,.154],[x,bottom,.032],[x,top,.032],[x,top,.154],wet?concrete:trim,5)
          }
        }
        if(u+bay*.72>=0&&u+bay*.72<w)
          panel(f,u+bay*.72,bottom+h*.5,.097,.05,h+.013,0x343431)
      }
    }
    b.level=0
  }
  if(!wet&&!low)shelf(14.558,.903,.146,concrete)
  shelf(roof,.122,.203,edge)
  shelf(.175,.314,.102,concrete)
  return {seg,total,roof,shelf}
}

function portico(b,f,w,h=3.607,spacing=3.54){
  const n=Math.max(1,Math.round(w/spacing))
  panel(f,w*.5,h*.5,.042,w,h,0x242828,14)
  lip(f,w*.5,h-.043,.001,w,.239,.315)
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n
    const width=w/n
    b.level=1
    panel(f,u,h*.466,.059,width-.103,h*.874,0x343c3b,14)
    b.level=0
    f.box(u-width*.5,h*.5,.136,.164,h,.324,concrete,5)
    for(let sign of sides)panel(f,u+sign*.26*width,h*.46,.084,.055,h*.906,trim)
  }
  f.box(w,h*.5,.136,.164,h,.324,concrete,5)
}

function beechDoor(f,w,h,y,v){
  panel(f,0,y+h*.5,v+.034,w+.18,h+.122,0x352f28)
  for(const s of sides){
    const x=s*w*.25
    f.box(x,y+h*.5,v+.081,w*.5-.034,h,.076,oak,10)
    panel(f,s*.293,y+h*.614,v+.127,.096,h*.628,0x262b2e,1)
    f.box(s*.114,y+.991,v+.151,.095,.366,.048,trim)
    f.post(s*.114,y+.851,v+.214,.022,.319,0xa0998a)
    f.box(x,y+.091,v+.127,w*.5-.046,.165,.022,iron)
  }
}

function railing(f,{h,w,pad,length,id}){
  const top=pad
  for(const s of sides) {
    if(id==='NCHS' || (id==='NCH'&&s===-1))continue
    const u=s*(w*.5-.058)
    const a=.089,b=length+.082
    const b0=top+.04
    {
      f.line([u,h+.951,a],[u,h+.951,b0],.033,iron)
      f.post(u,h,a,.033,.952,iron)
    }
    f.line([u,h+.951,b0],[u,1.122,b],.033,iron)
    for(const fraction of [0,.5,1]){
      const end=h+.951-fraction*(h-.171)
      f.post(u,end-1.12,b0+fraction*(b-b0),.031,1.12,iron)
    }
    f.line([u,h+.625,b0],[u,.796,b],.016,iron)
  }
}

function gate(f,labels,name,h,w,top,leaves=2){
  const mid=(h+top)*.5
  curtain(f,0,mid,.076,w,top-h,4,1,{frame:trim,bar:.067,depth:.125})
  beechDoor(f,leaves*1.035,2.29,h,.172)
  f.box(0,top+.18,.117,w+.415,.423,.441,concrete,5)
  f.box(0,h+.036,.156,w,.076,.321,concrete,5)
  labels.add(f,0,top+.18,.347,1.943,.334,name,'stone')
  for(const s of sides){
    f.box(s*(w+.153)*.5,mid,.139,.171,top-h,.363,concrete,5)
    light(f,s*1.289,top+.182,.361,.17)
  }
}

export function wetmoreQuad(b,labels) {
  const {seg,shelf}=residence(b,wetmore,{wet:true})
  shelf(4.599,.253,.195)
  for(let j=0;j<seg.length;j++){
    const {f,w}=seg[j]
    // Leave the curved end and the two entrance recesses solid.
    if(j===8||j===9||j===13||j===14||j===15||j>=24)continue
    if(j>=16){
      panel(f,.318,2.361,.048,.639,3.914,0x2d3739,14)
      panel(f,.318,2.182,.095,.639,.243,concrete,5)
      f.box(0,2.233,.103,.141,4.466,.233,edge,5)
    }else{
      panel(f,w*.5,2.68,.034,w,2.739,0x364044,14)
      panel(f,w*.5,.749,.038,w,.887,0x333535,1)
      lip(f,w*.5,1.265,0,w,.357,.237,concrete)
      const n=Math.max(1,Math.round(w/.685))
      for(let i=0;i<n;i++)panel(f,(i+.5)*w/n,2.741,.068,.063,2.776,trim)
      for(let i=0;i<Math.round(w/3.07);i++)f.box(i*w/Math.round(w/3.07),2.273,.103,.146,4.522,.245,edge,5)
    }
  }
  for(const spec of westFlights.slice(2,4)){
    const {x,z,a,h,id,w}=spec
    const f=frame(b,x,z,a)
    const east=id==='NCE'
    if(east){
      const lower=seg[13].f
      for(const [lo,hi] of [[0,9.371],[14.51,18.996]]){
        const n=Math.round((hi-lo)/.543)
        const side=lower.local(lo,0,0)
        curtain(side,(hi-lo)*.5,2.798,.043,hi-lo,2.422,n,1,{frame:trim,bar:.061})
        panel(side,(hi-lo)*.5,.701,.044,hi-lo,.827,0x2a3639,1)
        lip(side,(hi-lo)*.5,1.288,0,hi-lo,.481,.22,concrete)
        side.box((hi-lo)*.5,4.204,.085,hi-lo,.411,.29,concrete,5)
        for(let i=0;i<=2;i++)side.box(i*(hi-lo)*.5,2.11,.131,.174,4.164,.312,concrete,5)
      }
    }
    gate(f,labels,'Wetmore Hall',h,w-.36,east?3.999:3.853)
    paving(f,0,spec.length+.443,w+.226,1.041)
    railing(f,spec)
  }
}

export function wilsonQuad(b,labels){
  const {seg,shelf}=residence(b,wilson)
  shelf(3.5,.157,.321,concrete)
  for(let j=0;j<seg.length;j++){
    if(j>=22&&j<=25)continue
    const {f,w}=seg[j]
    const h=3.454
    panel(f,w*.5,h*.489,.042,w,h*.978,0x363c3f,14)
    const n=Math.max(1,Math.round(w/3.087))
    for(let i=0;i<n;i++){
      const u=w*i/n
      f.box(u,h*.5,.132,.139,h,.314,edge,5)
      panel(f,u+w/n*.5,1.65,.071,.07,3.291,0x323435)
    }
    if(j>=8&&j<=17)lip(f,w*.5,.355,0,w,.618,.196,concrete)
  }
  const side=frame(b,-449.79,-132.519,Math.PI/2+.265)
  // The lobby meets the bend in the masonry. Narrow sidelights
  // continue onto the two adjacent faces.
  for(const j of [22,23,24,25]){
    const {f,w}=seg[j]
    curtain(f,w*.5,1.779,.047,w,3.342,Math.round(w/1.197),1,{frame:trim})
  }
  side.box(.063,2.873,.248,4.023,.207,.747,concrete,5)
  glassEntry(side,0,.055,.316,2.261)
  paving(side,0,1.445,3.711,3.094)
  labels.add(side,0,2.586,.536,1.723,.399,'Dining Hall')
}

function huronEntrance(b,labels){
  const [street,path]=westFlights
  const f=frame(b,street.x,street.z,street.a),y=street.h
  const corner=frame(b,huronCorner.x,huronCorner.z)
  for(let j=0;j<street.n;j++){
    const h=y-j*street.rise,w=(j+1)*street.d,d=(j+1)*path.d+path.pad
    corner.box(w*.5,h-.5*street.rise,d*.5,w,street.rise,d,0xb2a899,5)
    corner.box(w,h-.037,d*.5,.083,.079,d+.063,0xdacfb9,5)
    corner.box(w*.5,h-.037,d,w+.063,.079,.083,0xdacfb9,5)
  }
  corner.line([.014,2.248,.026],[2.812,1.122,3.039],.033,iron)
  for(const a of [0,.5,1])corner.post(.014+2.798*a,1.128-1.126*a,.026+3.013*a,.031,1.12,iron)
  paving(corner,1.319,1.971,2.651,4.121)
  beechDoor(f,2.028,2.406,y,.103)
  f.box(0,y+.037,.194,2.412,.068,.34,concrete,5)
  f.box(-.048,4.186,2.035,2.929,.494,4.245,concrete,5)
  f.box(-.055,3.907,2.038,2.932,.072,4.267,0x706b63)
  labels.add(f,-.041,4.188,4.169,2.367,.372,'300 Huron St','stone')
  for(let i=0;i<2;i++)f.box(-.061,3.851,.714+2.068*i,.476,.074,.142,0xf5deac,6)
  for(const spec of [street,path]){
    const g=frame(b,spec.x,spec.z,spec.a)
    railing(g,spec)
    paving(g,0,spec.length+1.008,spec.w+.172,2.118)
  }
}

export function wetmoreStreet(b,labels){
  const huron=[[-333.95,-130.9],[-333.15,-177.95]]
  residence(b,huron,{wet:true})
  const {f,w}=wall(b,...huron[0],...huron[1])
  const n=12
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n
    panel(f,u,3.294,.052,w/n-.223,1.447,0x283035,1)
    f.box(u,2.582,.081,w/n,.126,.279,edge,5)
    panel(f,u,3.339,.092,.063,1.493,trim)
    f.box(w*(i+1)/n,3.294,.104,.143,1.448,.264,edge,5)
  }
  lip(f,w*.5,4.19,0,w,.489,.267,concrete)
  for(let j=0;j<3;j++){
    const y=6.073+3.167*j
    for(const s of sides){
      const u=w*.5+s*(w*.5-1.183)
      panel(f,u,y,.207,2.389,1.101,concrete,5)
      panel(f,u+.914*s,y,.218,.572,1.088,0x303e45,1)
    }
  }
  huronEntrance(b,labels)
  for(const points of [
    [[-346.6,-185.7],[-383.15,-186.4]],
    [[-333.15,-177.95],[-346.55,-178.35]],
    [[-347,-115.25],[-346.75,-130.9]],
    [[-365.5,-114.5],[-359.65,-114.35]]
  ])residence(b,points,{wet:true})
}

export function classicAvenue(b,labels) {
  const classic=[[-383.1,-190.75],[-430.25,-191.45]]
  const wing=[[-430.3,-189.9],[-461.45,-190.35]]
  for(const points of [classic,wing]){
    residence(b,points,{low:true})
    const {f,w}=wall(b,...points[0],...points[1])
    lip(f,w*.5,3.07,0,w,.381,.253,concrete)
    for(let j=0;j<Math.floor((w-8)/3.681);j++){
      const u=6.903+j*3.681
      panel(f,u,1.816,.036,2.998,1.744,0x26343a,14)
      for(const x of [-1.519,-.531,.531,1.519])panel(f,u+x,1.816,.067,.083,1.865,iron)
      lip(f,u,.962,0,3.239,.126,.227)
    }
  }
  const {f}=wall(b,...classic[0],...classic[1])
  const lobby=f.local(1.941,0,0)
  glassEntry(lobby,0,.042,.047,2.073)
  lobby.box(0,2.817,.557,3.696,.272,1.358,concrete,5)
  labels.add(lobby,0,2.548,.199,1.784,.241,'21 Classic Ave','stone')
  paving(lobby,0,1.651,3.429,3.32)
  const high=wall(b,-402.4,-178.2,-420.9,-177.65).f
  for(let j=0;j<2;j++) {
    panel(high,9.254,11.517+j*2.613,.051,17.818,.944,0x324147,1)
    lip(high,9.254,11.002+j*2.613,0,18.087,.093,.169)
  }
}

export function wilsonStreet(b,labels) {
  const outer=[[-459.5,-106.6],[-411.9,-106]]
  const library=[[-411.8,-112.3],[-382.75,-111.9]]
  residence(b,outer)
  residence(b,library)
  residence(b,[[-469.15,-163.7],[-469.6,-128.85]])
  residence(b,[[-466.9,-128.7],[-467.15,-107.9]])
  residence(b,[[-377.65,-113.5],[-377.25,-136.35]])
  const {f,w}=wall(b,...outer[0],...outer[1])
  const entrance=f.local(5.107,0,0)
  portico(b,f.local(8.679,0,0),w-8.718,3.513,3.682)
  gate(entrance,labels,'Wilson Hall',.058,5.2,3.093)
  paving(entrance,0,2.031,6.747,4.162)
  entrance.box(0,3.398,.889,7.112,.267,2.27,concrete,5)
  entrance.box(0,3.234,.887,7.112,.067,2.27,0x937d69)
  for(const s of sides)light(entrance,1.735*s,3.197,1.567,.81)
  entrance.box(-2.977,1.478,.287,.865,.739,.199,trim)
  labels.add(entrance,-2.977,1.481,.397,.821,.64,'40','stone')
  const librarySide=wall(b,...library[0],...library[1])
  const L=librarySide.f
  for(let i=0;i<9;i++){
    const u=1.739+i*3.191
    panel(L,u,2.969,.042,2.936,1.588,0x323d3f,14)
    L.box(u-1.533,2.973,.131,.162,1.614,.292,concrete,5)
  }
  lip(L,librarySide.w*.5,2.068,0,librarySide.w,.244,.292,concrete)
  lip(L,librarySide.w*.5,3.84,0,librarySide.w,.253,.321,edge)
  const east=wall(b,-377.65,-113.5,-377.25,-136.35)
  portico(b,east.f,east.w,3.489,3.657)
  const lobby=frame(b,-411.858,-109.28,Math.PI*.5-.01587)
  gate(lobby,labels,'New College',.071,4.406,3.214)
  lobby.box(.031,3.623,1.269,5.643,.283,2.761,concrete,5)
  lobby.box(-1.923,1.994,.286,.804,.583,.193,trim)
  labels.add(lobby,-1.923,1.994,.393,.771,.532,'30','stone')
  const eastEntry=frame(b,-379.357,-113.462,-.018)
  gate(eastEntry,labels,'New College',.061,3.047,3.196)
  eastEntry.box(0,3.499,.728,4.25,.218,1.673,concrete,5)
  eastEntry.box(-1.998,1.992,.286,.767,.571,.193,trim)
  labels.add(eastEntry,-1.998,1.992,.393,.712,.503,'20','stone')
}

function plazaSeat(b,f){
  f.box(0,.174,0,seatWidth-.417,.312,seatDepth-.482,concrete,5)
  f.box(0,.342,0,seatWidth-.112,.055,seatDepth-.096,0x372a1c)
  f.box(0,.429,0,seatWidth,.162,seatDepth,cedar,10)
  const n=23
  b.level=2
  for(let j=1;j<n;j++){
    const u=seatWidth*(j/n-.5)
    f.quad([u-.006,.511,-seatDepth*.5],[u-.006,.511,seatDepth*.5],
           [u+.006,.511,seatDepth*.5],[u+.006,.511,-seatDepth*.5],0x33251c)
  }
  b.level=0
}

// Two separate folded concrete roofs allow the existing tree to grow
// through the centre of the New College plaza.
export function willcocksPlaza(b,labels) {
  const {x,z,a,centres,pitch}=plaza
  const base=frame(b,x,z,a)
  paving(base,-1.759,-.216,36.027,9.393,0xa69e92)
  // Round tree grate around the mature trunk between the canopies.
  const bed=frame(b,-393.4,-108.6)
  const pt=(i,r,y)=>[Math.cos(i*Math.PI/12)*r,y,Math.sin(i*Math.PI/12)*r]
  for(let i=0;i<24;i++) {
    bed.tri([0,.092,0],pt(i,1.527,.092),pt(i+1,1.527,.092),0x574d3b)
    bed.quad(pt(i,1.527,.141),pt(i+1,1.527,.141),pt(i+1,1.664,.141),pt(i,1.664,.141),edge,5)
    bed.quad(pt(i,1.664,.071),pt(i+1,1.664,.071),pt(i+1,1.664,.141),pt(i,1.664,.141),concrete,5)
    for(const r of [.671,.92,1.189,1.418])bed.quad(pt(i,r,.095),pt(i+1,r,.095),pt(i+1,r+.024,.095),pt(i,r+.024,.095),iron)
    bed.quad(pt(i,.31,.096),pt(i+.045,.31,.096),pt(i+.045,1.493,.096),pt(i,1.493,.096),iron)
  }
  for(const c of centres){
    const g=base.local(c,0,0)
    for(const s of sides){
      const col=g.local(s*pitch*.5,0,0,-Math.PI/2)
      plazaSeat(b,g.local(s*pitch*.5,0,0))
      col.box(0,1.897,0,1.519,3.511,.423,edge,5)
      col.box(0,2.928,0,1.527,.018,.431,0x807a76)
      for(const direction of [0,Math.PI]){
        const face=col.local(0,0,0,direction)
        verticalName(labels,face,.527,1.816,.222,1.86,.281,'New College')
      }
      col.box(0,3.631,0,1.534,.148,.456,concrete,5)
      for(const t of sides)g.box(s*pitch*.5,3.564,t*1.283,.435,.059,.141,0xf0ddaf,6)
    }
    g.box(0,3.825,0,8.416,.159,3.697,concrete,5)
    g.box(0,3.919,0,8.471,.091,3.745,0x665e51)
    for(const s of sides){
      const x=s*4.201
      g.tri([x,3.798,-1.849],[x,3.798,1.849],[x,3.456,0],concrete,5)
      g.quad([-4.201,3.749,s*1.841],[4.201,3.749,s*1.841],[4.201,3.456,0],[-4.201,3.456,0],edge,5)
    }
  }
}

