import { designCommons,designNeighbours,spadinaPairs } from './west-design.js'
import { gageInstitute } from './west-gage.js'
import { faskenHouse } from './west-legal.js'
import { spadinaTower,spadinaMall } from './west-spadina.js'
import { ramsayHouse } from './west-wright-house.js'
import { graduateUnion } from './west-union.js'
import { coOp } from './west-coop.js'
import { earlyLearning } from './west-learning.js'
import { studioTheatre } from './west-studio.js'
import { sussexCourt } from './west-court.js'
import { bloorEntrance,bloorStreet,huronSchool,schoolTheatre,schoolGym } from './west-schools.js'
import { sussexHouses } from './west-sussex.js'
import { universityWomen } from './west-clubhouse.js'
import { gluskinStyle,gluskinHouse,gluskinCourt } from './west-gluskin.js'
import { continuingStudies } from './west-continuing.js'
import { observatoryHouse,observatoryDome } from './west-observatory.js'
import { registrar } from './west-enrolment.js'
import { jackmanStyle,jackmanStudio,mccainPavilion,mccarthyHouse,jackmanCourt } from './west-jackman.js'
import { oakTower,funstonCorner,oakFront,sussexMews } from './west-oak.js'
import { commonsStyle,commonsCollege,commonsHuron,commonsNorth } from './west-commons.js'
import { clubHouse } from './west-club.js'
import { graduateStyle,graduateGate,graduateSpadina,graduateHarbord,graduateCourt } from './west-graduate.js'
import { bissellStyle,bissellNorth,bissellStreet,bissellEntrance } from './west-bissell.js'
import { millerStyle,chemistry,chemistryAddition,millerLabs,davenportWing } from './west-miller.js'
import { wrightStyle,wrightEast,wrightTheatre,wrightNorth,wrightHuron } from './west-wright.js'
import { bloorBase, bloorTower, bloorStyle } from './west-bloor.js'
import { woodsworthStyle,macArthurHouse,kruger,bronfmanCourt,industrialHouse,annexHouse } from './west-woodsworth.js'
import { innisStyle, innisMain, sussexFront, innisResidence } from './west-innis.js'
import { residenceStyle, residenceWest, residenceFront, eastCourt } from './west-willcocks.js'
import { wetmoreQuad, wilsonQuad, wetmoreStreet, classicAvenue, wilsonStreet, willcocksPlaza } from './west-college.js'
import { harbord,spadina,southCourt,benson } from './west-athletic.js'

export const westModels = [
  wetmoreQuad,wilsonQuad,wetmoreStreet,classicAvenue,wilsonStreet,willcocksPlaza,
  harbord,spadina,southCourt,benson,residenceWest,residenceFront,eastCourt,
  innisMain,sussexFront,innisResidence,
  macArthurHouse,kruger,bronfmanCourt,industrialHouse,annexHouse,bloorBase,bloorTower,
  wrightEast,wrightTheatre,wrightNorth,wrightHuron,
  chemistry,chemistryAddition,millerLabs,davenportWing,
  bissellNorth,bissellStreet,bissellEntrance,
  graduateGate,graduateSpadina,graduateHarbord,graduateCourt,clubHouse,commonsCollege,commonsHuron,commonsNorth,oakTower,funstonCorner,oakFront,sussexMews,
  jackmanStudio,mccainPavilion,mccarthyHouse,jackmanCourt,registrar,observatoryHouse,observatoryDome,continuingStudies,gluskinHouse,gluskinCourt,universityWomen,sussexHouses,
  bloorEntrance,bloorStreet,huronSchool,schoolTheatre,schoolGym,sussexCourt,studioTheatre,earlyLearning,coOp,graduateUnion,ramsayHouse,spadinaTower,spadinaMall,faskenHouse,gageInstitute,designCommons,designNeighbours,spadinaPairs,
]

// Retain both surveyed floor plans. Each wing has its own complete runs
// of purpose-built windows, so it only needs solid masonry behind them.
export function westStyle(id,type,x,y,z,nx,ny,nz) {
  if(id===23433986)return 16
  if(id===3962744)return 24
  if(id===729)return commonsStyle(x,z)
  if(id===760)return gluskinStyle(x,z)
  if(id===750)return (z> -654&&x> -381)?21:24
  if(id===3962698)return x> -382.8?16:24
  if(id===4229912||id===4229911)return 16
  if(id===3962593)return z> -601.406?16:24
  if(id===278)return 24
  if(id===761)return 21
  if(id===37064)return 24
  if(id===3962512)return 24
  if(id===37057)return 24
  if(id===739)return 16
  if(id===20251671)return 18
  if(id===4174)return y>11.286?14:24
  if(id===4105)return jackmanStyle(x,y,z,nx,nz)
  if(id===1383202633)return 24
  if(id===20319809)return 24
  if(id===753)return graduateStyle(x,y,z)
  if(id===652)return bissellStyle(x,z)
  if(id===698)return millerStyle(x,y,z)
  if(id===759)return wrightStyle(x,y,z)
  if(id===642)return bloorStyle(x,y,z)
  if(id===738||id===22372217||id===34714)return woodsworthStyle(id,x,y,z,nx,nz)
  if(id===3862||id===696)return innisStyle(id,x,y,z,nx,nz)
  if(id===756 && z< -17)return residenceStyle(x,y,z,nx,ny,nz)
  if(id===279)return 24
  if(id===763)return x> -379.9?16:21
}
