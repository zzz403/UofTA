import './access.js'
import { northBorden, southBorden } from './south-borden.js'
import { huronTower } from './south-huron.js'
import { mcmurrichBuilding } from './south-mcmurrich.js'
import { medicalTerrace, medicalTower, terraceGarden } from './medical-sciences.js'
import { visitorsCentre } from './south-visitors.js'
import { spadinaCollege } from './south-spadina.js'
import { examBridge, haultainBridge, hospitalBridge, marsBridge, whitneyBridge } from './south-bridges.js'
import { marsCollegeWing } from './south-mars-wing.js'
import { marsWestTower, marsLabs, queensParkPavilion } from './south-mars.js'
import { canadianaGallery } from './south-gallery.js'
import { physicalGeography } from './south-geography.js'
import { cumberlandHouse } from './south-cumberland.js'
import { naylorBuilding } from './south-naylor.js'
import { fitzGerald } from './south-fitzgerald.js'
import { prattBuilding } from './south-pratt.js'
import { engineeringAnnex } from './south-annex.js'
import { rosebrughBuilding } from './south-rosebrugh.js'
import { haultainBuilding } from './south-haultain.js'
import { innovationCampus } from './south-innovation.js'
import { donnellyCentre } from './south-donnelly.js'
import { leslieDan } from './south-pharmacy.js'
import { anthropologyBuilding } from './south-anthropology.js'
import { fieldsInstitute } from './south-fields.js'
import { healthSciences } from './south-health.js'
import { examCentre } from './south-exam.js'
import { mining } from './south-mining.js'
import { physicalLabs } from './south-physics.js'
import { mechanicalEngineering, astronomy } from './south-labs.js'
import { wallberg } from './south-wallberg.js'
import { kofflerCentre } from './south-koffler.js'

export const southModels = [
  mechanicalEngineering, astronomy, wallberg, physicalLabs, kofflerCentre,
  mining, anthropologyBuilding, fieldsInstitute, healthSciences, examCentre, leslieDan, donnellyCentre, innovationCampus,
  haultainBuilding, rosebrughBuilding, engineeringAnnex, prattBuilding, fitzGerald,
  naylorBuilding, canadianaGallery, cumberlandHouse, physicalGeography,
  visitorsCentre, spadinaCollege, mcmurrichBuilding, huronTower,
  northBorden, southBorden,
  marsWestTower, marsLabs, marsCollegeWing, queensParkPavilion,
  examBridge, haultainBridge, hospitalBridge, marsBridge, whitneyBridge,
  medicalTerrace, medicalTower, terraceGarden,
]

// Preserve the city model behind every entrance. 651 includes all three
// physics wings, 699 extends north to Bahen, 723 to Sandford Fleming.
export function southStyle(id, type, x, y, z, nx, ny, nz) {
  if (id===34598 && x>141.82 && z<136.211) return 18
  // Both dairies, the curved link and Earth Sciences share one survey.
  if(id===758 && (x< -398.817 && z>13.91 && z<50.008 ||
      x< -414.892 && z>=49.812 && z<60.9 ||
      x< -393.79 && z>=59.699 && z<87.14))return 24
  if (id===730) return y<4.1 && z<191.93 ? 16 : 10
  if (id===3915) return 16
  if (id===37051 && (x>171.99 && z>10 || x>158.8 && z>40.2)) return 18
  if (id===3898) return 24
  if (id===2433) return 18
  if (id===37062) return 24
  if (id===37061) return 16
  if (id===672) {
    if (x<111.3 && z>191.65 && y<20.235) return 16
    if (x>110.9 && y>55.9) return 14
    if (x>111.32 && z>246.148 || x>132.41 && x<133.71 && z>197.19) return 10
    if (x>111.31 && x<133.35 && y>30.29 && z>197.48) return 10
  }
  if (id===2482) return y>57.79 ? 14 : 10
  if (id===36975) return z<328.26 || x<59.25 || x>140.9 || y>29.88 ? 10 : 3
  if (id===731 && (z<110.72 || x< -330.38 || x> -300.98)) return 24
  if (id===269 && (z>271.4 || x< -289.37 || x> -262.92)) return y>4.5?24:18
  if (id===266 && (x<58.64 || z>437.27)) return 16
  if (id===721) return x<21.228 || z>286.102 ? 24 : 0
  if (id===651) return 21
  if (id===37053) {
    if (x>46.61 && x<72.39 && z>215.24) return 24
    return x<21.05 && z>189.28 ? 10 : 2
  }
  if (id===37055) {
    if (z>77.8 || x> -196.12 || (z<51.3 && x> -204.55)) return 24
  }
  if (id===723) {
    if (z>285.97) return 24
    if (z>220.31 && z<246.64 && x> -67.03 || x> -30.27 && z>=246.64 && z<255.72) return 16
    if (x> -56.58 && x< -53.05 && z>206.3 && z<220.51 && y>=9.37 && y<=13.23) return 16
  }
  if (id===699) {
    if ((x> -197.32 && z>196.67) || (z>274.35 && x> -252.17)) return 16
  }
}
