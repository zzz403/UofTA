import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { sash } from './masonry.js'
import { lip, wall, sides, light, paving } from './west-common.js'
import { fan, casement } from './west-forms.js'
import { gageNorth, gageRoss } from './west-north-access.js'

const brick=0x9f8d75, plinth=0xa99a82, sill=0xb8ab92, stone=0xcabca4
const iron=0x3c3833, door=0x37332e, zinc=0x586058, dark=0x4c453d
const white=0xe3dcca, ash=0x9f9585, patina=0x748075, leaf=0x576638

function shield(f,u,y){
  f.box(u,y+.096,.143,.497,.477,.178,stone,5)
  f.tri([u-.238,y-.139,.233],[u,y-.433,.254],[u+.238,y-.139,.233],stone,5)
  f.box(u,y+.061,.235,.356,.32,.072,sill,5)
  f.box(u,y+.441,.158,.167,.264,.137,stone,5)
  for(const s of sides)f.line([u+.246*s,y+.253,.188],[u+.317*s,y+.476,.2],.049,stone,.071,5,5)
}

function cartouche(f){
  for(const s of sides){
    f.box(s*1.078,8.421,.194,.275,2.997,.37,stone,5)
    f.box(s*1.074,7.679,.258,.367,1.331,.517,sill,5)
    f.box(s*1.073,9.867,.266,.469,.324,.572,sill,5)
    f.line([s*1.497,10.147,.529],[s*.366,10.615,.526],.137,stone,.132,5,5)
    f.line([s*1.471,10.243,.564],[s*.353,10.709,.569],.051,zinc,.051,5,8)
  }
  lip(f,0,10.063,.164,2.923,.179,.431,stone)
  const point=(i,r,v)=>{
    const a=i*Math.PI/10
    return [.431*r*Math.cos(a),10.042+.548*r*Math.sin(a),v]
  }
  for(let i=0;i<20;i++){
    f.tri(point(i,1,.632),point(i+1,1,.632),[0,10.042,.628],ash,5)
    f.quad(point(i,1,.677),point(i+1,1,.677),point(i+1,1.302,.631),point(i,1.302,.631),stone,5)
    f.quad(point(i,1.302,.631),point(i+1,1.302,.631),point(i+1,1.302,.378),point(i,1.302,.378),sill,5)
  }
  f.box(0,10.731,.556,.396,.182,.403,sill,5)
  shield(f.local(0,0,.489),0,10.079)
}

function rail(b,g,stair){
  const {w,h,pad,length}=stair
  for(const s of sides){
    const x=s*(w*.5-.181)
    const A=[x,h+.982,pad+.136],B=[x,1.025,length+.114]
    g.line([x,h+.982,.242],A,.044,iron,.044,6)
    g.line(A,B,.045,iron,.045,6)
    g.line(B,[x,1.025,length+.319],.046,iron,.046,6)
    for(const [u,y,z] of [[x,h+.982,.239],A,[x,1.025,length+.306]])g.post(u,y-1.069,z,.045,1.084,iron,.045,6)
    b.level=1
    const face=g.local(x,0,0,Math.PI*.5)
    for(let i=1;i<18;i++){
      const v=.24+i*(length-.123)/18
      const t=Math.max(0,(v-pad-.136)/(length-pad-.022))
      panel(face,-v,h+.437-t*(h-.062),0,.042,1.114,iron)
    }
    b.level=0
  }
}

function entrance(b,labels,stair){
  const north=stair===gageNorth
  const {x,z,a,h,w,length}=stair
  const f=frame(b,x,z,a)
  rail(b,f,stair)
  paving(f,0,length+.933,w+.245,2.297)
  f.box(0,3.631,.077,3.559,5.088,.158,dark)
  f.box(0,2.505,.157,1.887,2.858,.156,iron,10)
  for(const s of sides){
    const x=s*.442
    f.box(x,h+1.302,.238,.861,2.548,.123,door,10)
    panel(f,x,h+1.581,.313,.625,1.493,0x232b2d,1)
    panel(f,x,h+.459,.322,.584,.492,0x241f1f)
    f.post(.115*s,h+.929,.372,.026,.367,ash,.026,6)
    f.box(s*1.057,3.273,.347,.234,4.429,.343,stone,5)
    f.box(s*1.451,3.323,.338,.51,4.408,.442,plinth,5)
    if(north){
      f.post(s*1.496,1.401,.93,.295,3.944,sill,.247,12,5)
      for(const y of [1.537,5.233])f.post(s*1.496,y,.93,.345,.159,stone,.321,12,5)
    } else f.box(s*1.439,3.386,.603,.406,4.037,.337,sill,5)
    for(const y of [1.331,5.402,5.727]){
      f.box(s*1.467,y,.714,.807,.297,1.14,stone,5)
      lip(f,s*1.462,y+.154,.439,.907,.09,.921,ash)
    }
  }
  sash(f,0,4.607,.259,1.863,.945,{trim:stone,vertical:1,horizontal:1,sill:false,glass:0x313638})
  for(const y of [3.911,5.262])f.box(0,y,.357,2.301,.245,.38,sill,5)
  f.box(0,5.779,.637,3.863,.709,1.445,ash,5)
  lip(f,0,6.186,.193,4.057,.223,1.436,sill)
  f.box(0,6.334,.79,4.376,.154,1.857,patina,8)
  if(north){
    cartouche(f)
    labels.add(f,0,5.79,1.376,1.23,.481,'223','stone')
  }else{
    light(f,0,5.458,.919,.525)
    labels.add(f,-2.399,2.615,.152,.603,.253,'223','stone')
  }
  const nameplate=north?frame(b,-264.518,316.384,a):frame(b,-258.202,329.111,a)
  nameplate.box(0,1.291,.015,.984,1.247,.139,white,5)
  for(const s of sides)nameplate.post(.519*s,.06,.021,.044,1.887,dark,.046,6)
  labels.add(nameplate,0,1.628,.101,.967,.228,'Gage Building')
  labels.add(nameplate,0,.881,.103,.955,.217,'223 College','stone')
}

function groundWindow(b,f,u,detailed){
  casement(b,f,u,.683,.157,1.653,.795,4,iron)
  if(!detailed){
    casement(b,f,u,3.26,.167,1.709,2.659,2,white,sill,.521)
    return
  }
  sash(f,u,3.357,.189,1.681,2.574,{trim:white,frame:stone,vertical:4,horizontal:5,sill:false,glass:0x434444})
  fan(f,u,4.642,.208,.887,.933,.181,stone,5,11,white)
  for(const s of sides){
    f.box(u+s*.978,3.359,.212,.177,2.615,.412,sill,5)
    f.box(u+s*.804,1.811,.293,.185,.518,.369,stone,5)
    f.line([u+s*.808,1.6,.206],[u+s*.808,1.937,.478],.126,stone,.096,4,5)
  }
  lip(f,u,2.003,.071,2.241,.188,.444,stone)
  f.box(u,5.652,.371,.244,.288,.369,stone,5)
}

function cornice(b,f,w,north,detailed){
  f.box(w*.5,.637,.029,w+.151,1.299,.292,plinth,2)
  lip(f,w*.5,1.39,.082,w+.444,.298,.216,sill)
  for(const y of [10.525,13.963]){
    lip(f,w*.5,y,.017,w+.428,.352,.284,stone)
    lip(f,w*.5,y+.22,.021,w+.679,.101,.429,y<11?patina:ash,y<11?8:5)
  }
  lip(f,w*.5,14.755,.031,w+1.321,.286,.641,dark,0)
  lip(f,w*.5,14.962,.004,w+1.684,.119,.865,patina,8)
  f.box(w*.5,16.421,.018,w+.229,.206,.257,sill,5)
  if(north){
    panel(f,w*.5,15.673,.151,7.725,.799,stone,5)
    lip(f,w*.5,16.082,.113,7.847,.124,.169,ash)
  }
  if(!detailed)return
  const n=Math.ceil(w/.566)
  for(let i=0;i<n;i++)f.box((i+.5)*w/n,14.432,.334,.182,.343,.563,ash,5)
  b.level=1
  for(let i=0;i<n*3;i++)panel(f,(i+.5)*w/(n*3),14.216,.374,.099,.144,sill)
  b.level=0
}

function fence(b,x,z,X,Z){
  const {f,w}=wall(b,x,z,X,Z)
  for(const y of [.113,.886])f.box(w*.5,y,0,w,.054,.078,iron)
  const n=Math.ceil(w/2.031)
  for(let i=0;i<=n;i++)f.post(w*i/n,.046,0,.045,1.018,iron,.058,6)
  b.level=1
  for(let i=0;i<n*11;i++)panel(f,(i+.5)*w/(n*11),.531,.031,.033,.907,iron)
  b.level=0
}

// 1914 corner building. The monumental north porch is on College.
// The working entrance is the matching, flatter one on Ross Street.
export function gageInstitute(b,labels){
  for(const [x,z,X,Z,n] of [[-258.8,320.6,-276.1,320,3],[-259.4,343.1,-258.8,320.6,5],[-276.1,320,-276.8,342.6,5],[-276.8,342.6,-259.4,343.1,3]]){
    const {f,w}=wall(b,x,z,X,Z)
    const north=x===-258.8,detailed=x> -260
    panel(f,w*.5,8.203,.061,w+.061,16.431,brick,7)
    cornice(b,f,w,north,detailed)
    const pitch=w/(n+.175)
    for(let j=0;j<n;j++){
      const u=w*.5+(j-(n-1)*.5)*pitch
      if(!detailed||j!==Math.floor(n*.5))groundWindow(b,f,u,detailed)
      for(const [y,h] of [[8.199,2.606],[12.263,2.337]]){
        panel(f,u,y,.111,1.909,h+.263,sill,5)
        casement(b,f,u,y,.167,1.527,h,2,white,ash,.545)
      }
    }
    if(detailed){
      for(const s of sides)shield(f,w*.5+s*pitch*.529,8.853)
    }
  }
  entrance(b,labels,gageNorth)
  entrance(b,labels,gageRoss)
  for(const seg of [[-259.172,315.712,-265.143,315.528],[-269.462,315.381,-276.039,315.154],[-259.172,315.712,-259.244,320.528],[-276.039,315.154,-276.133,320.041]])fence(b,...seg)
  for(const x of [-262.108,-272.779])for(let j=0;j<6;j++)b.pillar(x+.581*(j-2.5),318.163,.08,.623+(j%3)*.132,.648,leaf,.502,6,9)
  b.box(-268.41,17.077,331.712,6.511,1.342,5.567,alloy,-.031,16)
  for(const x of [-271.203,-264.88])b.pillar(x,331.292,16.39,3.721,.171,ash,.164,8,5)
}
const alloy=0x858781
