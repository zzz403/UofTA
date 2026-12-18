import { Batch, frame } from './geometry.js'
import { flights } from './access.js'
import { gates } from './gates.js'
import { vaultedWalk } from './masonry.js'
import { hartHouse, memorial, stairways } from './hart.js'
import { smithTerrace,sidneySmith } from './sidney.js'
import { bahen, myhal,galbraith } from './engineering.js'
import { trinity } from './trinity.js'
import { soldiers } from './soldiers.js'
import { common,robarts,rareBooks } from './robarts.js'
import { victoria,burwash } from './victoria.js'
import { regis,koffler } from './porticos.js'
import { legislature } from './queens.js'
import { crystal } from './crystal.js'
import { daniels,studios } from './daniels.js'
import { alexandraGate,bennettGate } from './philosophers.js'
import { fleming } from './fleming.js'
import { lowerBurwash } from './burwash.js'
import { burwashHall,burwashCharles,burwashUpper,burwashRoad } from './burwash-hall.js'
import { rotman,rotmanNorth } from './rotman.js'
import { teefy,brennan,sorbaraHall } from './michaels.js'
import {bancroft,earthLabs,earthRamp} from './earth.js'
import { westModels } from './west.js'
import { devonGarden } from './devonshire.js'
import { masseyCourt } from './massey.js'
import { centralModels } from './central.js'
import { southModels } from './south.js'
import { eastModels } from './east.js'
import { wilson } from './wilson.js'

export const landmarkBuilders=[wilson,soldiers,hartHouse,memorial,smithTerrace,sidneySmith,bahen,myhal,galbraith,robarts,common,rareBooks,trinity,victoria,burwash,burwashHall,burwashCharles,burwashUpper,burwashRoad,regis,koffler,legislature,crystal,daniels,studios,alexandraGate,bennettGate,fleming,lowerBurwash,rotman,rotmanNorth,teefy,brennan,sorbaraHall,...eastModels,...westModels,...southModels,...centralModels,bancroft,earthLabs,earthRamp]

export async function monuments(parent,materials,labels,breathe,subset){
  for(const gate of gates){
    if(gate.id==='VICN')continue
    const b=new Batch(true)
    const spec=gate.id==='MA'?[0xbd835c,3]:gate.id==='WT'?[0x91634f,7]:gate.id==='SD'?[0xb5a287,7]:gate.id==='FISHER'?[0xafa392,5]:[0xb3a492,2]
    vaultedWalk(frame(b,gate.x,gate.z,gate.angle),gate,...spec)
    b.finish(materials.trim,parent,'passage')
  }
  // Keep distant flights out of the view and shadow frusta. The hand
  // modelled treads for the Downey stair replace the original survey.
  for(const {id} of flights){
    if(id==='RT'||id==='CN')continue
    const steps=new Batch(true)
    stairways(steps,id)
    steps.finish(materials.trim,parent,'heritage')
  }
  for(const build of (subset?subset.map(i=>landmarkBuilders[i]):landmarkBuilders)){
    const b=new Batch(true)
    build(b,labels)
    b.finish(build===masseyCourt||build===devonGarden?materials.pool:materials.trim,parent,'heritage')
    await breathe()
  }
}
