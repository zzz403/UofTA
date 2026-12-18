// Per-building exceptions to the regular survey facade material and
// roof planes. Only the measured pieces underneath the new roofs are cut.
import {fisherWestStair,fisherPergola} from './fisher-west.js'
import {brownHouse,brownTurret,bancroftLabs,bancroftWest} from './bancroft-house.js'
import {clearedSite,surreyPlace} from './college-east.js'
import {boardFront,adminRoof,adminSides,adminCourt} from './old-admin.js'
import {communications,mccaulStreet,mccaulLaneway} from './mccaul.js'
import {stewartFront,stewartTurrets,stewartMurray,stewartWest,stewartRoof} from './stewart.js'
import {stewartObservatory,observatoryCourt} from './observatory.js'
import {deanHouse,mowatHouse} from './graduate.js'
import {prichardHouse} from './prichard.js'
import {unionHouse,unionRooms} from './uc-union.js'
import {morrisonTower,morrisonStreet,morrisonDining} from './morrison.js'
import {rehabUniversity,rehabSimcoe,nationalLife} from './rehabilitation.js'
import {chestTower,chestBase} from './chestnut.js'
import {dentalClinic,dentalLabs} from './dentistry.js'
import {larkinHall,ignatieffTheatre} from './larkin.js'
import {lawsonHall,lawsonPavilion,lawsonResidences} from './lawson.js'
import {hildaMain,hildaWings} from './hilda.js'
import {musicEast,musicWest,musicWalk,macmillanStage} from './music.js'
import {grahamLibrary,devonNorth,devonSouth,devonGarden} from './devonshire.js'
import {wycliffeHall} from './wycliffe.js'
import {masseySouth,masseyResidences,masseyCourt} from './massey.js'
import {whitneyWest,whitneyEast,whitneyNorth} from './whitney.js'
import {newmanHouse} from './newman.js'
import {newmanChapel} from './newman-chapel.js'
export const centralModels=[fisherWestStair,fisherPergola,brownHouse,brownTurret,bancroftLabs,bancroftWest,clearedSite,surreyPlace,boardFront,adminRoof,adminSides,adminCourt,communications,mccaulStreet,mccaulLaneway,stewartFront,stewartTurrets,stewartMurray,stewartWest,stewartRoof,stewartObservatory,observatoryCourt,deanHouse,mowatHouse,prichardHouse,unionHouse,unionRooms,morrisonTower,morrisonStreet,morrisonDining,rehabUniversity,rehabSimcoe,nationalLife,chestTower,chestBase,dentalClinic,dentalLabs,larkinHall,ignatieffTheatre,lawsonHall,lawsonPavilion,lawsonResidences,hildaMain,hildaWings,musicEast,musicWest,musicWalk,macmillanStage,grahamLibrary,devonNorth,devonSouth,devonGarden,wycliffeHall,newmanHouse,newmanChapel,whitneyWest,whitneyEast,whitneyNorth,masseySouth,masseyResidences,masseyCourt]
export function centralStyle(id,type,x,y,z,nx,ny,nz){
 if(id===61759776||id===61760382)return 21
 if(id===2473)return 21
 if(id===37050||id===37060)return 21
 if(id===37049)return 24
 if(id===37058)return 21
 if(id===758&&x>=-418.62&&x< -394.614&&z>=-4.15&&z<-.389)return 24
 if(id===758&&x>=-394.614&&x< -359.4&&z> -13.075&&z<=-3.23)return 24
 if(id===2434&&z>222.99&&x<488.02||id===2434&&z>223.79&&Math.abs(nz)>.84)return 27
 if(id===722)return 27
 if(id===23436808||id===265)return 24
 if(id===3656)return 24
 if(id===37742)return 24
 if(id===675&&z< -181.575)return y>7.477&&x<-132.58?21:18
 if(id===2905)return 24
 if(id===37054||id===1545519650)return 24
 if(id===3884)return 24
 if(id===701)return y>10.4||z< -524.7?24:21
 if(id===725){
    if(z< -296.58&&x<130.34 || x<57.62 && z<-278.58 || x>130&&x<130.35 && z< -282)return 24
    if(z> -271&&x<59)return 24
    return 0
 }
 if(id===732||id===3863)return 24
 if(id===271)return 24
 if(id===734)return 24
 if(id===3901)return 18
}
export function centralRoof(id,a,b,c){
 if(id===734&&Math.max(a[1],b[1],c[1])>14.7)return true
 if(id===734&&Math.min(a[0],b[0],c[0])>=-146.02&&Math.max(a[0],b[0],c[0])<=-137.34&&Math.min(a[1],b[1],c[1])>=4.99&&Math.max(a[1],b[1],c[1])<7.03)return true
 return false
}

