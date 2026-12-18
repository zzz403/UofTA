import { T,scene,tex,mats as courseMaterials,distantBarriers,opaqueSolids } from '../kit.js'
import { masonryScreens,boundsOf } from './screens.js'
import exam from '../../assets/track_exam.bin'
import george from '../../assets/track_george.bin'
import roads from '../../assets/streets.bin'
import skyline from '../../assets/skyline.bin'
import survey from '../../assets/blocks.bin'
import { unpack,decodeBlocks,inside } from './data.js'
import { walking } from './walking.js'
import { finishes } from './materials.js'
import { exteriors } from './exteriors.js'
import { paving } from './paving.js'
import { monuments } from './monuments.js'
import { bethune } from './bethune.js'
import { landmarkGarage } from './landmark/index.js'
import { foottraffic } from './foottraffic.js'
import { signs } from './signs.js'
import { fitEntries } from './entries.js'
import { streetLife } from './streetlife.js'
import { reveals } from './reveals.js'
import { grove } from './grove.js'
import {parkTruck} from './life/lunch.js'

export const streetSource=roads
export const modelSource=survey
export const horizonSource=skyline
import { budget,paint as yieldFrame } from '../loading.js'

// Keep the posted course untouched. These optional index buffers replace
// the surrounding scenic shells only while entering the full St George walk.
function legacy(outline){
  const changed=[]
  for(const object of scene.children){
    const {backdrop,footprints}=object.userData
    if(!backdrop&&!footprints)continue
    const geo=object.geometry
    const original=geo.index
    const ranges=backdrop?.slice()||[]
    if(footprints){
      for(let i=0;i<footprints.length;i++){
        const [x,z,start]=footprints[i]
        if(inside(x,z,outline))ranges.push([start,footprints[i+1]?.[2]??original.count])
      }
    }
    if(!ranges.length)continue
    let from=0
    const index=[]
    for(const [start,end] of ranges){
      for(let i=from;i<start;i++)index.push(original.array[i])
      from=end
    }
    for(let i=from;i<original.count;i++)index.push(original.array[i])
    const extended=index.length?new T.BufferAttribute(new original.array.constructor(index),1):null
    object.userData.extended=extended
    changed.push({object,geo,original,extended})
  }
  const centre=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.name&&!['district','cn','grass'].includes(o.name))
  const ground=scene.children.find(o=>o.name==='grass')
  const originalVis=centre.map(o=>o.visible)
  let usingCity=false
  return (active,away)=>{
    // Preserve the grass material, contact shadows and world-space texture
    // coordinates beyond the course. A single plane avoids an extra layer
    // of overdraw and a straight seam 460 metres away.
    if(usingCity!==active){
      usingCity=active
      const size=active?6:1
      ground.scale.set(size,1,size)
      ground.updateMatrix()
    }
    centre.forEach((o,i)=>o.visible=originalVis[i]&&!away)
    for(const {object,geo,original,extended} of changed){
      if(extended){
        const index=active?extended:original
        if(geo.index!==index)geo.setIndex(index)
      }else object.visible=!active
    }
  }
}

// Cold race entry fetches one signed-route cut. No full-campus download,
// path-finder connectivity flood or map indexing unless Free roam opens.
const coursePack={george,exam}
async function loadSurvey(track){
  if(!track)return Promise.all([unpack(roads),unpack(survey),unpack(skyline)])
  const pack=await unpack(coursePack[track.id])
  const sizes=new DataView(pack)
  const first=8+sizes.getUint32(0,true),last=first+sizes.getUint32(4,true)
  if(first>last||last>=pack.byteLength)throw Error('Incomplete course pack')
  return [pack.slice(8,first),pack.slice(first,last),pack.slice(last)]
}

export async function campus(renderer,mobile,report,track=null){
  const [json,buffer,field]=await loadSurvey(track)
  const data=JSON.parse(new TextDecoder().decode(json))
  if(data.version!==2||data.track!==track?.id)throw Error('Unexpected map version')
  const models=decodeBlocks(buffer)
  const root=new T.Group()
  root.name='St George'
  root.visible=false
  report(1)
  await yieldFrame()
  const breathe=budget()
  const nav=walking(data,models,distantBarriers)
  if(!track)parkTruck(nav)
  await breathe()
  if(!track)nav.connected()
  await breathe()
  const mats=finishes(field,mobile,data.cover)
  const doors=fitEntries(data,nav)
  const windows=reveals(root,mats,mobile,doors)
  await exteriors(data,models,root,mats,breathe,windows.wall)
  report(2)
  await yieldFrame()
  await paving(data,root,mats,breathe)
  const labels=signs()
  await monuments(root,mats,labels,breathe,data.details)
  if (!track) bethune(root)
  const furniture=streetLife(data,root,mats,labels,mobile,doors)
  labels.finish(root)
  await yieldFrame()
  const populate=grove(data,root,mobile)
  const people=track?null:await foottraffic(data,nav,mobile,breathe)
  const swap=legacy(nav.outline)
  const sun=scene.children.find(light=>light.isDirectionalLight)
  const key=sun.position.clone()
  const target=sun.target
  const tiles=root.children.filter(mesh=>mesh.geometry?.boundingSphere&&!mesh.isInstancedMesh)
  // The puddle camera is below the horizon. Exclude the ground from its
  // layers so the backing plane never obscures the reflected skyline.
  for(const o of tiles){
    // Camera distance and LOD use metres, native frustum tests use
    // the geometry's local bounds, including quantised building meshes.
    o.userData.citySphere=o.geometry.boundingSphere.clone().applyMatrix4(o.matrix)
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    o.userData.cityBounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrix)
    o.userData.occlusionBounds=boundsOf(o.userData.cityBounds)
    o.userData.sunCaster=o.castShadow
    if(['terrain','marks','shrubs','passage','hockey'].includes(o.name))o.layers.set(1)
  }
  const landmark=track?null:landmarkGarage(scene,root,nav,tex,courseMaterials.pave)
  scene.add(root)
  // Continuous inner strip across both south wings and the connector
  // in collegeRoof(). The porch and the passage at the east are outside.
  const screens=masonryScreens([...opaqueSolids,{x:1,z:-102,w:32.5,d:1.15,cos:1,sin:0,height:15.78}])
  const inReach=[]
  let prevX=Infinity,prevZ=Infinity,previousAway=false
  function moveSun(x,z){
    target.position.set(x,0,z)
    target.updateMatrixWorld()
    sun.position.copy(key).add(target.position)
    sun.updateMatrixWorld()
    renderer.shadowMap.needsUpdate=true
  }
  function setActive(value){
    if(root.visible===value)return
    if(!value)landmark?.setActive(false)
    swap(value,false)
    if(value)landmark?.setActive(true)
    previousAway=false
    root.visible=value
    prevX=prevZ=Infinity
    if(!value)moveSun(0,0)
  }
  function update(x,z,yaw,aspect,pitch,economy=false,eye=1.65,fov=50){
    landmark?.update(x,z,yaw,aspect,pitch,economy,fov)
    if(landmark?.enclosed)return false
    mats.clock.value=(performance.now()*.001)%3600
    mats.detail.value=mobile||economy?0:1
    populate(x,z,yaw,aspect,pitch,economy)
    furniture(x,z,yaw,aspect,pitch)
    windows.update(x,z,yaw,aspect,pitch,economy)
    const far=Math.max(Math.abs(x),Math.abs(z))>338
    if(far!==previousAway){swap(true,far);previousAway=far}
    if(Math.max(Math.abs(x-prevX),Math.abs(z-prevZ))>=15) shift(x,z)
    if(renderer.shadowMap.needsUpdate) {
      for(const o of inReach)o.visible=true
    } else {
      screens.prepare(x,z,eye)
      for(const o of inReach)o.visible=!screens.obscured(x,z,o.userData.occlusionBounds)
    }
    return screens.sheltered(x,z,eye,yaw,pitch,aspect,fov)
  }
  function shift(x,z){
    inReach.length=0
    prevX=x;prevZ=z
    for(const o of tiles){
      const {center,radius}=o.userData.citySphere
      const d=Math.hypot(x-center.x,z-center.z)-radius
      const {lod,sunCaster}=o.userData
      if(o.userData.monument){
        const {middle,fine}=o.geometry.userData
        if(middle)o.geometry.setIndex(d<(mobile?29:41)?fine:middle)
      }
      if(lod){
        const {min,max}=o.userData.cityBounds
        const near=Math.hypot(Math.max(min.x-x,0,x-max.x),Math.max(min.z-z,0,z-max.z))
        const select=near<(mobile?33:53)?2:near<(mobile?73:111)?1:0
        o.geometry.setDrawRange(0,lod[select])
      }
      // Standalone tower crowns still need to reach the skyline at
      // the same distances as the massing they replaced.
      const skyline=o.name==='blocks'||(lod&&o.userData.cityBounds.max.y>41)
      const reach=o.userData.monument?119:skyline?(mobile?500:685):
        o.name==='signs'?74:o.name==='passage'||o.name==='shrubs'?(mobile?89:133):
        o.name==='marks'?(mobile?158:228):mobile?248:352
      o.visible=d<reach
      if(o.visible)inReach.push(o)
      o.castShadow=sunCaster&&d<186
    }
    moveSun(Math.round(x/16)*16,Math.round(z/16)*16)
  }
  function dispose(){
    setActive(false)
    landmark?.dispose()
    root.removeFromParent()
    const materials=new Set(),geometry=new Set()
    root.traverse(o=>{
      if(o.geometry)geometry.add(o.geometry)
      if(o.material)materials.add(o.material)
      if(o.isInstancedMesh)o.dispose()
      if(o.isSkinnedMesh)o.skeleton.dispose()
    })
    for(const item of geometry)item.dispose()
    for(const item of materials){
      if(item.map?.isDataTexture||item.map?.isCanvasTexture)item.map.dispose()
      item.dispose()
    }
    mats.cover.dispose()
    root.clear()
  }
  return {data,nav,setActive,update,people,root,track,landmark,dispose}
}
