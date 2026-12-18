import { frame } from './geometry.js'
import { seed } from './data.js'
import { marsBeds, fitzSouth, bordenNorth } from './south-access.js'
import { deckY, terraceBeds } from './welcome-path.js'

// Reuse the same cutout material and patch builder as eastVines. Keep
// sight lines through the window centres and clearance at every landing.
export function southVines(patch,density){
  const random=seed(516422)
  patch((spray)=>{
    function ivy(x,z,a,w,n,offset=0){
      const f=frame(null,x,z,a)
      for(let j=0;j<1250*density;j++){
        const u=(random()-.5)*w,y=.14+14.411*random()
        const q=(u+w*.5)*n/w, edge=Math.abs(q-Math.floor(q)-.5)
        if(y>9.17+2.592*Math.sin(u*1.077)+2.66*Math.cos(u*1.784)
          && Math.abs(u)<w*.343)continue
        if(edge<.218&&((y>1.928&&y<4.526)||(y>6.252&&y<9.143)||(y>11.077&&y<13.568)))continue
        if(Math.abs(u-offset)<1.607&&y<3.789)continue
        if(Math.sin(.712*u+.087*y)+.494*Math.cos(u*1.137-y*.414)<-.459)continue
        spray(f,u,y,.087+.281*random(),.441+.543*random(),a)
      }
    }
    ivy(-161,116.85,-1.583616,15.443,5,-.347)
    ivy(-147.05,126.525,-.013725,25.231,8,5.768)
  })
  patch((spray)=>{
    const f=frame(null,186.725,25.925,1.555921)
    for(let j=0;j<413*density;j++){
      const u=-6.734+19.719*random()
      const h=.794+.392*Math.sin(u*1.574)+.273*Math.cos(u*.891)
      spray(f,u,.187+random()*h,.342+random()*.791,.392+random()*.709,1.555921)
    }
  })
  patch((spray)=>{
    const f=frame(null,fitzSouth.x,fitzSouth.z,fitzSouth.a)
    for(const d of [-1,1])for(let j=0;j<136*density;j++){
      const z=.134+6.913*random(),u=6.168+random()*.913
      spray(f,d*u,.314+random()*.511,z,.394+random()*.455)
    }
  })
  patch((spray)=>{
    const f=frame(null,bordenNorth.x,bordenNorth.z,bordenNorth.a)
    for(const [x,top,front] of [
      [-16.82,6.644,3.783],[-13.45,9.874,3.935],[-10.16,10.911,3.967],
      [-9.26,5.134,3.314],[-5.624,4.803,3.212],[-1.878,4.874,3.216],
      [1.869,4.861,3.327],[5.616,6.352,2.781],[9.87,7.816,3.977],
    ]){
      for(let j=0;j<top*14*density;j++){
        const y=.081+random()*top,w=.312+.397*Math.sin(.749*y+.34*x)**2
        const u=x+.337*Math.sin(y*1.412+x)+w*(random()-.5)
        spray(f,u,y,front+.097*random(),.327+.48*random(),bordenNorth.a)
      }
    }
    for(let i=0;i<174*density;i++){
      const x=random()*9.794-9.484,h=4.623+.617*random()
      spray(f,x,h,3.337+random()*.181,.381+.517*random(),bordenNorth.a)
    }
  })
  patch((spray)=>{
    const a=Math.atan2(-24.1,5.05)
    const f=frame(null,-418.025,73.85,a)
    for(let j=0;j<592*density;j++){
      const u=23.797*(random()-.5), v=random()
      const h=1.222+.393*Math.sin(u*.912)+.314*Math.cos(u*1.742)
      spray(f,u,.233+random()*h,(Math.abs(u)>6.352?.609:-.109)+.919*v,.423+random()*.703,a)
    }
  })
  patch((spray)=>{
    for(const [x,X] of marsBeds){
      const f=frame(null,X,335.374,Math.PI)
      for(let j=0;j<196*density;j++){
        const u=(X-x-.566)*random()+.288
        spray(f,u,1.05+random()*.267,(random()-.5)*.742,.339+.449*random(),Math.PI)
      }
    }
  })
  // Low sprays at right angles stay full when seen down either walk.
  patch((spray)=>{
    for(const [x,z,w,d] of terraceBeds){
      const cross=frame(null,x,z,0,deckY),along=frame(null,x,z,Math.PI/2,deckY)
      for(let i=0;i<w*d*6.5*density;i++){
        const u=(random()-.5)*(w-.42),v=(random()-.5)*(d-.42)
        const y=.594+.313*random()+.103*Math.cos(1.91*u+v)
        const size=.473+.542*random()
        spray(cross,u,y,v,size)
        spray(along,-v,y+.024,u,size*.929,Math.PI/2)
      }
    }
  })
}
