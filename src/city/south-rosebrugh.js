import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { rosebrugh } from './south-access.js'
import { wall, light, iron, lobby, apron } from './south-trim.js'

const brick=0xa78d6a, brickDark=0x846d50, sill=0xb9aa92
const levels=[1.66,6.2,11.4,15.86]

// The yellow-brick arches survive at the south corner of Rosebrugh.
// Build up the reveal in two steps and keep the treads of the arch
// small enough to also use it for the lights over Engineering Annex.
export function fanlight(f,x,y,v,r,metal=iron,divisions=8) {
  for(let i=0;i<divisions;i++){
    const p=(j,R,d)=>[x+R*Math.cos(j*Math.PI/divisions),y+R*Math.sin(j*Math.PI/divisions),v+d]
    f.tri([x,y,v],p(i,r,0),p(i+1,r,0),0x344041,14)
    for(const [a,b,d,c] of [[r,r+.051,.019,metal],[r+.051,r+.129,.04,brickDark],[r+.129,r+.213,.093,brick]]){
      f.quad(p(i,a,d),p(i,b,d),p(i+1,b,d),p(i+1,a,d),c,7)
      if(a>r+.1)f.quad(p(i,a,.037),p(i,a,d),p(i+1,a,d),p(i+1,a,.037),brickDark,7)
    }
  }
  panel(f,x,y,v+.027,2*r+.1,.081,metal)
}

function stack(b,f,x,w=1.29,ground=true,arch=true){
  for(let j=ground?0:1;j<4;j++){
    const y=levels[j], h=[2.124,2.946,2.956,2.565][j], top=y+h*.5
    light(b,f,x,y,.069,w,h,3,j===0?3:5,iron,Math.abs(Math.round(7*x+3*j))%8===2?1:0)
    panel(f,x,y-.26,.122,w,.077,iron)
    f.box(x,y-h*.5-.063,.078,w+.164,.129,.298,sill,5)
    if(j===3&&arch){
      fanlight(f,x,top,.099,w*.5)
      panel(f,x,top+w*.243,.131,.051,w*.49,iron)
    }else {
      panel(f,x,top+.173,.087,w+.111,.279,brickDark,7)
      const m=w*.5+.041
      f.quad([x-m,top,.098],[x+m,top,.098],[x+m+.129,top+.28,.098],[x-m-.129,top+.28,.098],brick,7)
    }
  }
}

function band(f){
  f.box(0,13.983,.06,f.w,.173,.308,brickDark,7)
  f.box(0,18.978,.07,f.w,.228,.317,brick,7)
  f.box(0,19.836,.114,f.w+.254,.234,.471,brickDark,7)
  f.box(0,20.071,.147,f.w+.411,.164,.524,0x655f50)
  const n=Math.floor(f.w/.693)
  for(let i=0;i<n;i++)f.box((i+.5-n*.5)*f.w/n,19.554,.084,.285,.453,.348,brick,7)
}

function north(b,labels){
  const q=wall(b,111.35,192.2,92.35,192.4)
  band(q)
  for(const [x,z] of [[97.498,192.95],[99.175,192.95],[102.225,192.9],[103.9,192.9],[106.925,192.875],[108.625,192.85]]){
    stack(b,frame(b,x,z,Math.PI),0,1.191)
  }
  const f=frame(b,rosebrugh.x,rosebrugh.z,rosebrugh.a)
  stack(b,f,.16,1.183,false)
  f.box(0,1.81,.028,2.914,3.68,.334,brickDark,7)
  lobby(f.local(0,0,.17),1.954,2.396,2)
  f.box(0,3.649,.257,3.186,.159,.679,sill,5)
  labels.add(f,0,3.376,.332,2.208,.436,'Rosebrugh Building')
  apron(f,0,0,3.69,3.552)
}

function south(b){
  const f=wall(b,102.25,254.05,111.43,254)
  band(f)
  for(const x of [-2.109,2.054])stack(b,f,x,1.372,x>0)
  fanlight(f,-.028,17.142,.06,.793,brickDark)
  panel(f,-.028,15.862,.086,1.644,2.584,brick,7)
  const east=wall(b,102.4,261.1,102.35,255.85)
  for(let i of [-1,1])stack(b,east,i*1.264,1.212,false,false)
  const end=wall(b,88.85,261.2,102.4,261.1)
  for(const x of [-4.771,-1.806,1.312,4.786])stack(b,end,x,1.572,true,false)
  const shelter=wall(b,102.4,260.927,106,260.927)
  shelter.box(0,4.368,.256,3.941,.188,.772,0x55524c)
  for(const d of [-1,1])shelter.post(d*1.64,.016,.521,.09,4.324,iron,.084)
  for(let j=-1;j<=1;j++)shelter.box(j*1.123,4.237,.248,.072,.164,.747,0x3e402d)
  lobby(shelter,2.112,2.536,2,0x492f21)
  apron(shelter,0,0,4.013,2.733)
}

export function rosebrughBuilding(b,labels) {
  north(b,labels)
  south(b)
  const west=wall(b,92.25,193.1,92.35,219.3)
  for(let i=-3;i<=3;i++)stack(b,west,i*3.547,1.561)
  const wing=wall(b,83.05,219.3,83.15,259.25)
  for(const z of [221.28,224.1,226.94,232.126,233.896,236.854,238.602,241.598,243.346,246.29,248.051,252.347,255.121,257.647]){
    stack(b,wing,z-239.275,1.206,z<226)
  }
  const low=wall(b,75.6,227.2,75.7,249.2)
  for(let i=-3;i<=3;i++)light(b,low,i*2.927,2.087,.061,1.72,1.991,3,3)
  low.box(0,3.899,.068,low.w,.173,.268,sill,5)
}
