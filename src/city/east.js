// Initialise the shared flight lengths and landing heights even when
// building these models on their own, outside the full campus scene.
import './access.js'
import { odetteHall } from './east-odette.js'
import { carrHall } from './east-carr.js'
import { stBasil, westLodge } from './east-basil.js'

import { emmanuelCollege } from './east-emmanuel.js'
import { fryeHall, prattLibrary } from './east-library.js'

import { baderTheatre, goldringCentre } from './east-charles.js'
import { lillianMassey } from './east-massey.js'
import { jackmanLaw, flavelleHouse } from './east-law.js'
import { falconerHall } from './east-falconer.js'
import { kellyLibrary } from './east-kelly.js'
import { highPerformanceSport } from './east-goldring.js'
import { varsityArena, varsityStand, varsityBoard } from './east-varsity.js'
import { varsityPavilion } from './east-pavilion.js'
import { oiseBuilding } from './east-oise.js'
import { bataMuseum } from './east-bata.js'
import { jackmanHumanities } from './east-humanities.js'
import { socialWork } from './east-social.js'
import { annesleyHall } from './east-annesley.js'
import { margaretAddison } from './east-addison.js'
import { rowellJackman } from './east-rowell.js'
import { birgeCarnegie } from './east-birge.js'
import { lorettoCollege } from './east-loretto.js'
import { elmsleyHall, elmsleyClock } from './east-elmsley.js'
import { muzzoHall } from './east-alumni.js'
import { torontoTheology } from './east-theology.js'
import { coachHouse } from './east-coach.js'
import { queensParkHouse } from './east-queens.js'
import { pontificalInstitute } from './east-pontifical.js'
import { musicSouth } from './east-wellesley.js'
import { foundersHouse } from './east-founders.js'
import { historicHouses } from './east-houses.js'
import { zionChapel } from './east-zion.js'
export const eastModels = [
  carrHall,
  stBasil,
  odetteHall,
  westLodge,
  emmanuelCollege,
  fryeHall,
  prattLibrary,
  baderTheatre,
  goldringCentre,
  lillianMassey,
  jackmanLaw,
  flavelleHouse,
  falconerHall,
  kellyLibrary,
  highPerformanceSport,
  varsityArena,
  varsityStand,
  varsityBoard,
  varsityPavilion,
  oiseBuilding,
  bataMuseum,
  jackmanHumanities,
  socialWork,
  annesleyHall,
  margaretAddison,
  rowellJackman,
  birgeCarnegie,
  lorettoCollege,
  elmsleyHall,
  elmsleyClock,
  muzzoHall,
  torontoTheology,
  coachHouse,
  queensParkHouse,
  pontificalInstitute,
  musicSouth,
  foundersHouse,
  historicHouses,
  zionChapel,
]

export function eastStyle(id, type, x, y, z) {
  if (id === 4017 && (z < -315.848 || (x > 454.2 && x < 455 && z < -302.9))) return 18
  if (id === 1704 && x > 474.04 && z < -114.297) return 24
  if (id === 1701) return 24
  if (id === 3962436) return 24
  if (id === 37068) return 21
  if (id === 1677 && (x < 543.81 || z < -415)) return 21
  if (id === 37767) return 24
  if (id === 1678) return 16
  if (id === 707) return 24
  if (id === 705) return 24
  if (id === 37105) return 18
  if (id === 37108) return y < 8.21 ? 18 : 27
  if (id === 645 && x > -231.54 && z < -688.744) return y >= 13.266 && y <= 13.42 ? 19 : 18
  if (id === 678) return y > 19.498 ? 18 : 21
  if (id === 736) return 24
  if (id === 735) return 21
  if (id === 37067) return 21
  if (id === 3874) return 24
  if (id === 717) {
    if ((x > 210 && z < -418) || (x > 253 && z < -413)) return 24
    if (y > 14.774) return 22
    return 18
  }
  if (id === 716) return 21
  if (id === 718) return 18
  if (id === 3963 && z > -586.1 && x > 372) return 21
  if (id === 719) return 18
  if (id === 1722 || id === 3965) return 21
  if (id === 37065 || id === 204281828) return 18
  if (id === 1726) return 16
}
