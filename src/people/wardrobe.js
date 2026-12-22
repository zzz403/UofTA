import {tailor,colour,tone,sat,ease,bell,mix,TAU,skinTag,hairTag,leatherTag,glassTag} from './mesh.js'
import {portrait,hairdo} from './portrait.js'

// Silhouette, tailoring and accessories stay the same at every distance.
const looks=[
 'cap','long','waves','bun','cap','curls','tail','part','crop','part','bun','crop','long',
 'part','tail','waves','cap','curls','crop','long','bun','part','waves','part','crop','tail'
]
const tops=[
 0x9d4032,0x36536b,0x30343c,0xa66c2b,0xccbea8,0x526250,0x8c7283,0xb15e46,0x2a3142,0x7791aa,
 0x456763,0x713349,0xafa697,0x213449,0x703831,0x5b5045,0x495748,0x325568,0x52606c,0x966453,
 0xafa896,0x3b4945,0x854a41,0x49363b,0x535552,0x45566f
]
const thread=0xd9d3bc, black=0x171a20, nickel=0xa09d90
const little={detail:true}
function identity(i) {
 const mode=looks[i]
 const fem=mode==='tail'||mode==='bun'||mode==='long'||mode==='waves'||i===7||i===16
 const wide=1+(i%5-2)*.021+(fem?-.023:.05)
 const sy=1.025+((i*17)%7-3)*.009
 const coat=i%8
 const hood=coat===1||coat===3||coat===6
 const parka=coat===2||coat===5
 const varsity=coat===0
 const long=parka||i===9||i===19
 const tote=i%6===5||i===7
 const chin=1.498+(1-sy)*.097+(fem?.006:0)
 const slim=(fem?.916:1.008)+(i%3-1)*.047+(i===18?.082:0)
 const cans=i===3||i===7||i===9||i===23||i===24
 const umbrella=i%6===2
 const scarf=i===10||i===15||i===21
 return {mode,fem,wide,sy,chin,hood,slim,tote,parka,varsity,scarf,cans,umbrella,long,
    jacket:tops[i],hem:long?.778:fem&&i%3===0?.978:.91,coat}
}
function simpleHead(g,i,{face,cut,pack},look) {
 const {wide,chin,sy,mode}=look
 const y=chin+.104*sy
 g.ellipsoid(0,y,.009,.08*wide,.114,.093,face,skinTag,8,6)
 const cap=mode==='cap'
 g.ellipsoid(0,y+.063,-.019,.095,.079,.116,cap?pack:cut,cap?1:hairTag,8,5)
 g.ellipsoid(0,y,-.051,.085,.115,.065,cut,hairTag,7,4)
 if(mode==='long'||mode==='waves')g.ellipsoid(0,y-.094,-.075,.125,.193,.087,cut,hairTag,7,5,{tilt:.037})
 if(cap)g.ellipsoid(0,y+.052,.117,.087,.012,.072,pack,1,8,3)
 if(mode==='tail'||mode==='bun')g.ellipsoid(0,y+.083,-.088,.055,.058,.049,cut,hairTag,7,4)
}

export function coat(g,i,{pack,face},look){
 const {fem,hem,slim,hood,parka,varsity,scarf,jacket}=look
 const track=look.coat===4
 const trim=varsity?0x232c37:track?0x494b4d:tone(jacket,.576)
 const inner=look.coat===7?0xb5a88f:0xc9c4b7
 const hi=look.long?.205:fem?.174:.182
 const taper=parka?1.047:hood?1.064:1
 const waist=slim*taper
 const w=(fem?.151:.161)*waist
 const profile=[
   [hem-.008,hi*slim*.951,.123*waist,0,.006,.61],
   [hem+.008,hi*slim,.128*waist,0,.006,.94,varsity?trim:jacket],
   [hem+.052,hi*slim*1.01,.133*waist,0,.006,1,varsity?trim:jacket],
   [hem+.066,hi*slim*1.057,.137*waist,0,.006,.834],
   [mix(hem,1.157,.541),(.194+(fem?.002:0))*slim,.127*waist,0,.008,.979],
   [1.103,w*1.03,.119*waist,0,.006,.893],
   [1.145,w,.119*waist,0,.004,.992],
   [1.211,w*1.046,.124*waist,0,.003,.942],
   [1.286,.188*slim,.137*waist,0,.009],
   [1.335,.195*slim,.133*waist,0,.009],
   [1.388,.206*slim,.119*waist,0,.007,.948],
   [1.413,.192*slim,.104*waist,0,.006,.849],
   [1.441,.14*slim,.092*waist,0,0,.755],
   [1.456,.096,.078,0,0,.586],
   [1.467,.059,.063,0,0,.556]
 ]
 const band=look.coat===7
 const folds=(p,a,v,j)=>{
   const h=profile[j][0],lift=bell((h-1.059)/.119)
   const f=.0028*(Math.sin(13*a+v*9)+.421*Math.cos(a*7-v*13))+
     .0062*lift*Math.sin(6*a-v*22)+.0084*bell((h-.98)/.163)*Math.cos(v*16+Math.sin(a*4))
   p[0]+=f*Math.sin(a);p[2]+=f*Math.cos(a)
   p[1]+=f*.26+.0042*Math.sin(a*2+.962)*ease(1.36,.953,p[1])
   const seam=bell((Math.abs(p[0])-.127*slim)/.024)*ease(1.04,1.31,h)
   p[4]=(.95+f*7-(look.tote?0:.328)*seam)*(p[4]??1)
 }
 g.form(g.far?profile.filter((_,j)=>[0,4,6,9,11,14].includes(j)):profile,g.far?8:24,jacket,g.far?1:2+i,
        {power:.917,shape:g.far?null:folds,coarseY:2})
 // Ribbed collar folded around a narrower neck. Let the jaw project past it.
 g.form([[1.398,.067,.057,0,0,.45],[1.464,.057,.056,0,0,.61],[1.517,.051,.05,0,.006,.612],
    [1.566,.055,.056,0,.014,.571],[1.598,.056,.047,0,.001,.43]],g.far?7:12,face,skinTag)
 if(hood)g.ellipsoid(0,1.408,-.098,.175*slim,.086,.123,jacket,1,g.far?7:14,g.far?4:8,{tilt:.039})
 if(g.far)return
 const c=scarf?pack:varsity||track?trim:band?inner:jacket
 const h=scarf?.048:parka?.036:.014
 g.form([[1.411,.119,.096,0,.014,.58],[1.446,.111,.095,0,.008,.984],
  [1.453+h*.497,.114,.095,0,.009,.966],[1.457+h,.098,.089,0,.006,.814],
  [1.458+h,.074,.071,0,.003,.451],[1.439,.057,.051,0,.001,.447]],18,c,1,
  {shape(p,a){p[1]+=(.015+(scarf?.008:0))*Math.sin(a)*Math.cos(a)-Math.max(0,Math.cos(a))**3*(hood?.031:.02)}})
 if(hood||parka)for(const s of [-1,1]){
    const f=s*.095
    g.tube([[f*1.61,1.413,-.069,.51],[f*1.36,1.474,-.023,1.014],[f,1.466,.054,.923],[f*.66,1.434,.096,.818],[f*.286,1.408,.125,.417],[f*.188,1.409,.073,.167]],.0255,8,tone(jacket,.89),1)
 }
 if(look.coat===7){
   // Lay the sweater inside the open coat. Taper the lapels into
   // the neck instead of ending a flat triangle across the collar.
   const placket=v=>.164*waist-.035*(1-v)**2-.061*v**6
   g.grid(6,11,inner,1,(u,v)=>{
     const w=mix(.008,.072,v*v),x=(u*2-1)*w
     return [x,1.171+v*.277,placket(v)-1.9*x*x,inner,.742+.156*v]
   })
   for(const s of [-1,1]){
      const path=Array.from({length:10},(_,j)=>{
        const v=j/9,x=s*(mix(.008,.072,v*v)+.004)
        return [x,1.172+.276*v,placket(v)-1.76*x*x+.002,.66+.624*v]
      })
      g.tube(path,.009,6,tone(jacket,.657),1)
   }
 }
 if(varsity||track)for(const h of [hem+.019,hem+.037]){
   g.form([[h,.18455*slim,.136*waist,0,.006],[h+.006,.18455*slim,.136*waist,0,.006]],20,thread,0,little)
 }
}

export function legs(g,i,{pants,boot},look){
 const {fem,slim}=look
 const factor=(i%3===2?1.111:i%3===0?1.05:.938)*(fem?.929:1)
 const sock=i%3===2?thread:black
 const denim=i%4===1?0x465f74:pants
 g.ellipsoid(0,.898,.001,.169*slim,.124,.119,denim,1,g.far?8:14,g.far?4:7)
 for(const s of [-1,1]){
   const x=s*(fem?.082:.089)*slim
   g.group(s)
   const w=.087*factor,d=.101*factor
   const mid=x*.842
   const wrinkle=(p,a,v,j)=>{
     const q=.0028*Math.sin(a*6+v*3.4)+.0019*Math.sin(a*9-v*13)
     p[0]+=q*Math.sin(a);p[2]+=q*Math.cos(a);p[1]+=.008*(Math.cos(a*2-j*.656)+Math.sin(a*.993))*bell((p[1]-.445)/.28)
     p[4]=(p[4]??1)*(.953+q*14)
   }
   if(!g.far)g.form([[.395,.045,.041,mid,0,.656],[.433,.066*factor,.069*factor,mid,.008],
    [.474,.069*factor,.08*factor,mid,.008],[.499,.069*factor,.074*factor,mid,.007,.834],
    [.542,.073*factor,.076*factor,mid,.014],[.633,w*.926,d*.935,mid,.019],[.714,w,d,x,.013],
    [.818,w*1.07,d*1.146,x,.008],[.906,w*1.037,d*1.11,x,.003,.61],[.945,.055,.079,x,0,.566]],
    12,denim,1,{shape:wrinkle,coarseY:2})
   else g.form([[.415,.075,.071,mid],[.624,w,d,mid],[.936,w,d,x]],6,denim,1)
   g.group(s*2)
   if(g.far)g.form([[.103,.051,.051,x],[.344,.067,.076,x],[.468,.071,.075,mid]],6,denim,1)
   else {
     g.form([[.119,.064*factor,.066*factor,x,-.004,.657],[.127,.066*factor,.069*factor,x,-.004],
      [.174,.061*factor,.068*factor,x,-.004,.89],[.195,.065*factor,.069*factor,x,-.004],
      [.218,.057*factor,.064*factor,x,-.009,.842],[.294,.061*factor,.072*factor,x,-.013],
      [.346,.069*factor,.083*factor,mid,-.012],[.398,.067*factor,.079*factor,mid,-.006],
      [.446,.07*factor,.071*factor,mid,.005,.88],[.463,.065,.076,mid,.005,.82],[.486,.052,.056,mid,.003,.664]],
      12,denim,1,{shape:wrinkle,coarseY:2})
     g.form([[.059,.04,.043,x,-.011],[.151,.048,.05,x,-.011]],10,sock,1)
   }
   // Rounded heel, toe box and angled instep keep the heel grounded.
   const sole=boot===0xede7db?0xdad9cb:i%3===1?0x333236:0xb6b4a7
   const shape=(p,a)=>{p[0]+=s*(.059*p[2]+.003*Math.cos(a))}
   if(g.far)g.form([[.009,.058,.12,x,.046,.7,sole],[.042,.058,.129,x,.046,1,sole],[.076,.057,.114,x,.041],[.132,.049,.061,x,-.023]],7,boot,leatherTag)
   else {
     g.form([[.001,.019,.041,x,.032,.499],[.004,.052,.119,x,.048,.69],[.012,.056,.129,x,.047,1],
       [.035,.057,.131,x,.047],[.044,.057,.128,x,.047,.855]],14,sole,leatherTag,{power:.725,shape,coarseY:2})
     g.form([[.038,.056,.127,x,.048],[.063,.056,.126,x,.047],[.078,.052,.116,x,.04],
       [.085,.051,.091,x,.016],[.113,.048,.068,x,-.003],[.133,.05,.059,x,-.012],
       [.126,.04,.049,x,-.012,.546]],14,boot,leatherTag,{power:.778,shape,coarseY:2})
     for(let j=0;j<4;j++){
       const h=.087+j*.009,z=.099-j*.0169
       g.tube([[x-.024,h-.004,z],[x,h+.003,z+.004],[x+.025,h-.003,z]],.0028,4,sole,0,little)
     }
     g.tube([[x+s*.051,.059,-.042],[x+s*.057,.072,-.017],[x+s*.059,.061,.036],
       [x+s*.057,.075,.069]],.0058,5,i%4===2?0x8c472c:sole,0,little)
   }
   g.group(0)
 }
}

// Shoulder straps trace the back, crown of the shoulder and chest in
// the same joint as the bag. They don't float away when the sleeves swing.
function carry(g,i,{pack},look){
 const {slim,tote,hood}=look
 const shade=tone(pack,.584)
 if(tote){
   const x=-.215*slim
   g.form([[.794,.054,.032,x,-.124,.516],[.811,.117,.056,x,-.134],[1.067,.126,.074,x,-.164],
     [1.093,.122,.063,x,-.157,.766]],g.far?7:12,pack,1,{power:.58})
   if(g.far)return
   for(let j=0;j<2;j++){
     const u=x+(j-.5)*.128
     g.tube([[u,1.043,-.207],[u,1.176,-.186],[x*.837,1.385,-.122],[x*.768,1.435,-.051],[x*.763,1.448,.027],
       [x*.781,1.425,.089],[x*.792,1.347,.115],[x*.846,1.221,.089],[u,1.05,-.094]],.016,6,pack,1)
   }
   g.bar(x-.108,.923,-.145,.038,.128,.028,0xc2b293,1)
   return
 }
 const roll=i%3===1
 const bw=(roll?.142:.151)*slim
 const top=hood?1.364:1.408
 const z=-.191
 const profile=[
  [.941,bw*.67,.076,0,z-.031,.53],[.953,bw,.093,0,z-.031,.89],[.994,bw*1.032,.102,0,z-.031],
  [1.103,bw*1.053,.102,0,z-.015],[top-.099,bw,.094,0,z+.011],
  [top-.048,bw*.938,.08,0,z+.016],[top-.009,bw*(roll?.891:.694),.068,0,z+.021],
  [top+.016,bw*.556,.037,0,z+.021,.79],[top+.02,.007,.006,0,z+.024,.642]]
 g.form(g.far?[profile[1],profile[4],profile[7]]:profile,g.far?7:14,pack,1,{power:.615,coarseY:2})
 if(g.far)return
 g.form([[.992,bw*.704,.032,0,-.305,.667],[1.028,bw*.897,.044,0,-.309],[1.147,bw*.872,.045,0,-.292],
    [1.18,bw*.832,.032,0,-.283],[1.191,bw*.709,.009,0,-.277,.48]],12,pack,1,{power:.558})
 g.bar(0,1.152,-.336,bw*1.616,.009,.008,black,0,0,.1)
 g.bar(bw*.49,1.132,-.341,.009,.035,.005,nickel,0,0,.1,true)
 const badge=tone(colour(pack,thread,.553),.834)
 if(roll){
   g.form([[top-.12,bw*.966,.036,0,z-.065,.53],[top-.10,bw,.047,0,z-.065],[top+.008,bw*.872,.04,0,z-.064]],
      12,shade,leatherTag,{power:.5})
   for(const s of [-1,1])g.bar(s*bw*.551,top-.117,z-.108,.021,.139,.017,black,leatherTag,0,-.067)
 }else{
   g.tube([[-.047,top-.023,z],[-.043,top+.033,z-.01],[0,top+.044,z-.014],[.038,top+.031,z-.01],[.042,top-.023,z]],
     .0085,6,shade,1)
   g.bar(0,top-.116,z-.096,.058,.031,.011,badge,1,0,.062)
 }
 for(const s of [-1,1]){
   const X=slim*s
   const path=[
    [X*.125,1.044,-.178,.743],[X*.13,1.25,-.132],[X*.131,1.391,-.093],[X*.133,1.438,-.06],
    [X*.134,1.456,.001],[X*.13,1.424,.092*slim],[X*.124,1.393,.126*slim],[X*.124,1.309,.142*slim],
    [X*.13,1.219,.122*slim,.97],[X*.142,1.154,.09*slim,.772],[X*.172,1.079,.02,.591],[X*.186,1.026,-.103,.41],
    [X*.14,1.032,-.179,.4]]
   // A flatter padded webbing profile with dark edging.
   g.grid(8,path.length-1,pack,1,(u,v,k,j)=>{
      const [x,y,z,w=1]=path[j],a=u*TAU
      const t=path[Math.min(j+1,path.length-1)],b=path[Math.max(0,j-1)]
      const angle=Math.atan2(t[2]-b[2],t[1]-b[1])
      const shift=Math.cos(a)*.0139*w
      return [x+.024*w*Math.sin(a),y-shift*Math.sin(angle),z+shift*Math.cos(angle),pack,k%4===2?.49:.903]
   },{wrap:true,coarseX:2})
   g.bar(.134*X,1.202,.123*slim,.043,.036,.016,black,leatherTag,.377*s,.166)
   g.bar(.134*X,1.202,.138*slim,.031,.012,.006,0x6d6e69,0,.377*s,.16,true)
 }
 if(i%4===0||i===15){
   const x=bw+.008
   g.form([[.981,.028,.032,x,-.238],[1.008,.036,.036,x,-.233],[1.174,.036,.036,x,-.214],
     [1.212,.018,.017,x,-.208],[1.238,.019,.02,x,-.206,.72,0x33342f]],10,0x718b86,leatherTag)
 }
}

function hand(g,s,x,y,z,skin,mobile,held){
 const knuckle=colour(skin,0x97463a,.194)
 if(g.far){g.ellipsoid(x,y,z,.036,.081,.047,skin,skinTag,6,4,{tilt:-.029});return}
 if(held){
    g.ellipsoid(x,y,z,.041,.057,.049,skin,skinTag,10,6)
    for(let k=0;k<4;k++){
      g.ellipsoid(x-.014,y+.032-k*.018,z+.023,.038,.01,.026,knuckle,skinTag,8,5,little)
    }
    g.ellipsoid(x-.033,y+.014,z-.011,.014,.041,.015,skin,skinTag,7,5,{lean:.017,tilt:-.021})
    return
 }
 g.form([[-.043,.021,.037,.013,.018],[-.028,.025,.041,.003,.013],[.016,.028,.039,.001,-.006],[.04,.028,.034,0,-.017],
   [.069,.031,.032,0,-.027]].map(([h,w,d,b,t])=>[y+h,w,d,x-s*b,z+t,.91]),9,skin,skinTag)
 for(let k=0;k<4;k++){
    const j=k-1.5,L=[.041,.054,.064,.06][k]
    const X=x-s*.006,Z=z+.023+j*.0183,Y=y-.03
    const u=mobile?.012:.025
    g.tube([[X,Y+.011,Z-.008,1.12],[X-.002*s,Y-.004,Z],[X-s*u*.26,Y-L*.46,Z+.013],
      [X-s*u*.791,Y-L*.811,Z+.016],[X-s*u,Y-L,Z+.014,.583]],.00968,6,knuckle,skinTag,{detail:k===1||k===3,coarseY:2})
 }
 g.tube([[x-s*.011,y+.021,z+.017,1.397],[x-s*.024,y+.001,z+.041],[x-s*.027,y-.026,z+.059],
       [x-s*.031,y-.041,z+.058,.633]],.0135,7,skin,skinTag)
 if(mobile){
    g.bar(x-s*.038,y-.012,z+.037,.014,.147,.074,0x24262b,glassTag,0,-.388)
    g.bar(x-s*.046,y-.011,z+.039,.004,.134,.069,0x546475,glassTag,0,-.388)
 }
}
function arms(g,i,{face},look){
 const {slim,jacket,varsity,hood,parka,umbrella,fem}=look
 const sleeve=varsity?0xb9b09e:jacket
 const cuff=varsity?0x252e3e:tone(jacket,.619)
 const w=(fem?.906:1)*(parka||hood?1.118:1)
 for(const s of [-1,1]){
   const X=s*slim
   const x=X*.229
   const held=umbrella&&s===1
   const phone=!umbrella&&s===1&&i%5===4
   const shift=(p,a,v)=>{
     const L=.0026*Math.sin(a*6+v*4.353)+.0026*Math.sin(v*26+Math.sin(a*5))
     p[0]+=L*Math.sin(a);p[2]+=L*Math.cos(a);p[1]+=.011*Math.cos(a)*bell((v-.281)/.245)
     p[4]=(p[4]??1)*(.934+L*15)
   }
   g.group(held?0:s*3)
   const upper=[
     [1.03,.046*w,.042*w,x,-.005,.63],[1.065,.067*w,.064*w,x,0],[1.099,.071*w,.072*w,x,-.004],
     [1.13,.067*w,.072*w,X*.222,0,.847],[1.188,.071*w,.076*w,X*.221,0],[1.296,.078*w,.092*w,X*.204,-.003],
     [1.354,.079*w,.088*w,X*.197,.001],[1.393,.069*w,.078*w,X*.189,0],
     [1.417,.047*w,.057*w,X*.17,.002,.871],[1.431,.016,.042,X*.154,.003,.783]]
   g.form(g.far?[upper[1],upper[4],upper[6],upper[8]]:upper,g.far?6:12,sleeve,1,
     {shape:g.far?null:shift,coarseY:2})
   if(held){
     g.tube([[x,1.115,-.01],[x,1.092,.035],[x,1.132,.085],[.228,1.203,.165],[.223,1.252,.22,.772]],
       .063*w,g.far?6:11,sleeve,1)
     g.tube([[.222,1.236,.207],[.222,1.274,.241]],.054*w,g.far?6:10,cuff,1)
     hand(g,s,.22,1.302,.261,face,false,true)
   } else{
     g.group(s*4)
     const Z=phone?.142:.125
     const lower=[
       [.841,.046*w,.046*w,x,Z,.74,cuff],[.85,.051*w,.05*w,x,Z,.941,cuff],[.881,.052*w,.056*w,x,Z-.016,.958,cuff],
       [.895,.061*w,.062*w,x,Z-.022,.776],[.921,.059*w,.066*w,x,Z-.035],
       [1.006,.066*w,.076*w,x,.052],[1.058,.069*w,.081*w,x,.021],[1.106,.068*w,.076*w,x,.001,.839],
       [1.132,.056*w,.055*w,x,-.009,.869]]
     g.form(g.far?[lower[1],lower[5],lower[7]]:lower,g.far?6:11,sleeve,1,
       {shape:g.far?null:shift,coarseY:2})
     hand(g,s,x,.812,Z+.024,face,phone,false)
   }
   g.group(0)
 }
}

function umbrella(g,i,{canopy}){
 g.group(0)
 const x=.22,z=.26
 g.tube([[x,1.209,z],[x,2.086,z]],.006,g.far?5:8,black,leatherTag)
 g.tube([[x,1.207,z],[x,1.357,z]],.0136,6,0x3c322e,leatherTag)
 // A short glazed highlight on the ribs, and a scalloped fabric edge
 // tensioned between the ferrules.
 const top=2.076,n=g.far?10:40
 for(const side of g.far?[1]:[1,-1]){
   g.grid(n,g.far?2:5,canopy,1,(u,v)=>{
     const r=.628*(1-v)+.006,a=u*TAU,t=.5+.5*Math.cos(a*10)
     return [x+r*Math.sin(a),top-.513*r*r-.068*(1-v)*(1-t)+side*.002,z+r*Math.cos(a),canopy,side>0?.81+.176*t:.306+.104*t]
   },{wrap:true,flip:side<0,coarseX:2,coarseY:2})
 }
 if(g.far)return
 for(let j=0;j<10;j++){
    const a=j*TAU/10
    const p=r=>[x+Math.sin(a)*r,top-.513*r*r-.005,z+Math.cos(a)*r]
    g.tube([p(.01),p(.214),p(.407),p(.544),p(.637)],.0034,4,black,leatherTag,little)
    g.tube([[x,1.79,z],p(.386)],.0036,4,black,leatherTag,little)
    g.ellipsoid(x+.634*Math.sin(a),1.866,z+.634*Math.cos(a),.0091,.0091,.01,black,0,6,3,little)
 }
}

export function studentGeometry(i,far,style){
 const g=tailor(far),look=identity(i)
 if(style.jacket!=null)look.jacket=style.jacket
 g.group(5)
 if(far)simpleHead(g,i,style,look)
 else {portrait(g,i,style,look);hairdo(g,i,style,look)}
 g.group(0)
 coat(g,i,style,look)
 if(!style.plain)carry(g,i,style,look)
 legs(g,i,style,look)
 arms(g,i,style,look)
 if(look.umbrella)umbrella(g,i,style)
 return g.finish()
}
