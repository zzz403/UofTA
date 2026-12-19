import { HUG, LAND, windup, nearHelper } from './ring-road.js'
import { MOUNT, TOUCHDOWN, flight, bedHeight } from './trampoline.js'
import { turnInAir } from './ring-effects.js'
import { padEffects } from './pad-effects.js'
import { ringFeedback, ringView } from './ring-view.js'
import { classic,trackById } from './tracks.js'
import { createTrial, advanceTrial, BOARD, USE } from './trials.js'
import { countInTicks, guide } from './course-guide.js'
import { coursePicker } from './selector.js'
import { onLoopback } from './practice.js'
import { nightScene,night } from './night.js'
import { budget,paint } from './loading.js'
import { revealDetails } from './visibility.js'
import {findPlace} from './city/places.js'
import {walkSpeed,runSpeed,stridePhase} from './city/pace.js'
import { t, language, languages, read, store } from './language.js'
import { comicLayer } from './comic.js'
import { quality, roamActive } from './quality.js'
import { showResult } from './results.js'
import { bindMovement, bindTap, guardPlaySurface, bindAction, gasAxis } from './touch.js'
import { startAttempt, finishAttempt, standingsUI, closeBoard } from './standings.js'
import {
  createRace,
  bytesPerFrame,
  advanceRace,
  record,
  height,
  flooded,
  limit,
  rate,
  DASH,
  PHONE,
  JUMP,
  CALL,
  CLEAR,
  WATER,
  TIRED,
  STUCK,
  STRIDE,
  TICK,
} from './race.js'
import { installLight, readLight } from './daylight.js'
import { fx, beginAudio, endAudio, mute, ambient, bindSound, toggleMusic, retryAudio } from './sound.js'
import { rainLight, rainGarden, spray } from './weather.js'
import { avatar, start, finish } from './body.js'
import { jumpClock, Travel } from './footwork.js'
import { students } from './students.js'
import font from '../assets/anton.woff2'
import outfit from '../assets/outfit.woff2'
import { grassDetail, makePass } from './finishing.js'
import { T, scene, ready, mats,tex, textures, reflections, lights, pi, seedScene } from './kit.js'
import { university } from './architecture.js'
import { buildingStages } from './campus.js'
import { site, groundStages } from './grounds.js'
const anton = new FontFace('Anton', 'url(' + font + ')')
document.fonts.add(anton)
const uiFont = new FontFace('Outfit', 'url(' + outfit + ')', { weight: '400 900' })
document.fonts.add(uiFont)
const typefaces = Promise.allSettled([anton.load(), uiFont.load()])

const $ = (id) => document.getElementById(id),
  view = $('scene'),
  atlas = $('atlas')
const comics = comicLayer($('ink-events'))
let evening
const initialTime=new URLSearchParams(location.search).get('time')
const requestedNight=initialTime==='night'||(initialTime!=='day'&&read('night')==='on')
function dayNight(dark){
  evening.switchTo(dark)
  $('evening').setAttribute('aria-pressed',String(dark))
  dirty=true
}
function changeTime() {
  if(!evening||assembling)return
  const dark=!night.value
  dayNight(dark)
  store('night',dark?'on':'off')
  if(initialTime)try{
    const u=new URL(location.href)
    u.searchParams.set('time',dark?'night':'day')
    history.replaceState(null,'',u)
  }catch{}
  if(playing())flash(dark?t('夜景','Night'):t('雨后','After the rain'),.94)
}
bindTap($('evening'),changeTime)
const fidelity=quality(read('quality'))
$('quality').value=fidelity.mode
$('quality').onchange=event=>{
  fidelity.select(event.target.value)
  store('quality',fidelity.mode)
  updateQuality()
  resize()
}
const mobile = matchMedia('(pointer:coarse)').matches
const camera = new T.PerspectiveCamera(45, 1, 0.099, 5700)
camera.layers.enable(1)
let city, explorer, life, assembling = false
let draw,details,showRing,
  x,
  z,
  yaw,
  pitch,
  eye,
  renderer,
  dirty = true
const keys = new Set()
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
function teleport(place) {
  stop()
  resetStride()
  ;({x,z,pitch,yaw}=place)
  city.landmark.reset(place.below)
  life?.arrive(x,z,yaw)
  ;({x,z}=city.landmark.destination(place))
  flash('',0)
  carLook=0
  eye = gait = 1.65 + city.landmark.height(x,z)
  air=speed=phase=bob=0
  dirty = true
  if(atlas.open)atlas.close()
}
function toggleMap() {
  if (mode === 'run') {
    if (race.toss || race.bounce) return
    phoneUp = !phoneUp
    comics.clear()
    if (phoneUp) comics.play('think', 1.86, language)
    return
  }
  if (mode !== 'roam') return
  if (atlas.open) {
    atlas.close()
    return
  }
  document.exitPointerLock?.()
  stop()
  life.hunt.cancel()
  explorer.open()
}
bindTap($('show'), toggleMap)
function canLift(){
  return mode==='roam'&&playing()&&!life.vehicle&&!air&&city.landmark.byLift(x,z)
}
function useLift(){
  if(!canLift())return
  teleport(city.landmark.liftExit())
  fx('step')
  flash(city.landmark.below?t('P1 · 地热展廊','P1 · Geoexchange gallery'):t('地面 · 玻璃亭','Ground · Glass Pavilion'),1.46)
}
bindTap($('lift'),useLift)
bindTap($('close'), () => atlas.close())
atlas.onclick = (e) => {
  if (e.target === atlas) atlas.close()
}
atlas.onclose = () => view.focus()
async function fullscreen() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    else
      await (
        document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen
      ).call(document.documentElement)
  } catch {
    $('full').hidden = true
  }
}
bindTap($('full'), fullscreen)
if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen)
  $('full').hidden = true
function stop() {
  keys.clear()
  pendingActions = 0
  movement.reset()
  life?.stop()
  drag = null
  document.body.classList.remove('moving')
}
let drag = null, lastLook = -Infinity, carLook=0
document.addEventListener('keyup', (e) => keys.delete(e.code))

function look(a, b) {
  if ((!a && !b) || (mode === 'run' && (race.toss || race.bounce))) return
  lastLook = performance.now()
  if(life?.vehicle?.motor && (mode==='trial'||mode==='roam')){
    carLook=clamp(carLook+a,-1.58,1.58)
    pitch=clamp(pitch-b,-.26,.22)
  }else{
    yaw += a
    pitch = clamp(pitch - b, -1.47, 1.49)
  }
  dirty = true
}
view.onpointerdown = (e) => {
  if (!active() || drag || document.pointerLockElement || e.button !== 0) return
  view.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0 }
}
view.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId || document.pointerLockElement) return
  let a = e.clientX - drag.x,
    b = e.clientY - drag.y
  drag.d += Math.abs(a) + Math.abs(b)
  drag.x = e.clientX
  drag.y = e.clientY
  let k = e.pointerType == 'touch' ? 0.0042 : 0.0031
  look(a * k, b * k)
}
view.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return
  if (drag.d < 4 && e.pointerType === 'mouse' && view.requestPointerLock) {
    try {
      view.requestPointerLock()?.catch(() => {})
    } catch {}
  }
  drag = null
}
view.onpointercancel = view.onlostpointercapture = (e) => {
  if (drag?.id === e.pointerId) drag = null
}
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === view && active()) look(e.movementX * 0.0023, e.movementY * 0.0023)
})
document.addEventListener('pointerlockchange', () => {
  // Acquiring mouse lock is asynchronous. Keep keys already held at the starting line.
  if (document.pointerLockElement === view) {
    drag = null
    view.focus()
  } else {
    stop()
    if (racing()) pause()
  }
})
let body,
  rain,
  crowd,
  splatter,
  mode = 'title',
  phoneUp = false,
  time = 0
const racing=()=>mode==='run'||mode==='trial'
const active = () => racing() || mode === 'roam'
let currentTrack=classic,readyTicks=0
// The compact replay is sampled at 20 Hz. Blend the last two poses only
// for the view, leaving inputs, physics and score ticks unchanged.
let previousPose=null
const strideJump=jumpClock(), travel=new Travel()
function resetStride(){
  strideJump.reset()
  travel.reset()
}
const padFx=padEffects($('hud'))
const stillCamera=matchMedia('(prefers-reduced-motion:reduce)')
function chooseRace(track,practice=false){
  currentTrack=track
  return begin(track===classic?'run':'trial',false,null,practice)
}
const picker=coursePicker(chooseRace)
const playing = () => active() && !atlas.open
const movement = bindMovement($('joy'), $('sprint'), playing)
guardPlaySurface(view, playing)
guardPlaySurface($('touch'), playing)
function home() {
  ;[x, z] = start
  yaw = -2.162
  pitch = -0.065
  eye = 1.65 + height(x, z)
}
function resize() {
  updateQuality()
  dirty = true
  let a = innerWidth / innerHeight
  camera.aspect = a
  if(!draw)camera.fov = a < 1 ? 76 : 54
  camera.updateProjectionMatrix()
  const roam=mode==='roam'||mode==='pause'&&pausedMode==='roam'
  const scale=fidelity.scale(innerWidth,innerHeight,devicePixelRatio,mobile,roam)
  if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale)
  if(view.width!==Math.floor(innerWidth*scale)||view.height!==Math.floor(innerHeight*scale))
    renderer.setSize(innerWidth,innerHeight,false)
}

const clock = $('time'),
  remaining = $('bar').firstElementChild,
  mark = $('goal')
let last = 0,
  timer = limit,
  elapsed = 0,
  stamina = 1,
  soak = 0,
  cool = 0,
  call = 0,
  air = 0,
  speed = 0,
  phase = 0,
  gait = 0,
  bob = 0,
  notice = 0,
  openingTip = false,
  isDash = false,
  winded = false,
  pausedMode
let race = null,
  tape = null,
  carry = 0,
  pendingActions = 0,
  result = null
function controls(run) {
  const actions = run
    ? [
        ['WASD', t('移动', 'Move')],
        ['Shift', t('冲刺', 'Sprint')],
        [t('空格', 'Space'), t('跳跃', 'Jump')],
        ['M', t('手机', 'Phone')],
        ['P', t('暂停', 'Pause')],
      ]
    : [
        ['WASD', t('行走', 'Walk')],
        ['Shift', t('跑步', 'Run')],
        [t('空格', 'Space'), t('跳跃', 'Jump')],
        ['M', t('地图', 'Map')],
        ['H', t('隐藏', 'Hide UI')],
        ['P', t('暂停', 'Pause')],
      ]
  return actions.map(([key, label]) => '<span><kbd>' + key + '</kbd> ' + label + '</span>').join('')
}
function release() {
  stop()
  if (document.pointerLockElement) document.exitPointerLock()
  if (atlas.open) atlas.close()
}
function lock() {
  if (!mobile && view.requestPointerLock && !document.pointerLockElement) {
    try {
      view.requestPointerLock()?.catch(() => {})
    } catch {}
  }
}
function showMenu(heading, accent, label, text, go, alt, extra) {
  const isTitle = mode === 'title'
  document.body.classList.remove('quiet')
  comics.clear()
  $('hud').hidden = $('show').hidden = $('pause').hidden = true
  $('music').hidden = mode !== 'pause'
  $('quality-box').hidden=mode!=='pause'
  $('menu').hidden = $('shade').hidden = $('brand').hidden = false
  $('brand').hidden=mode==='pause'
  $('menu').classList.toggle('short', !isTitle)
  if (isTitle) $('headline').replaceChildren(...[...$('game-wordmark').children].map(el => el.cloneNode(true)))
  else $('headline').innerHTML = heading + '<span>' + accent + '</span>'
  $('detail').hidden = !label
  $('detail').textContent = label
  $('message').textContent = text
  $('go').firstElementChild.textContent = go
  $('alt').textContent = alt
  $('extra').hidden = !extra
  $('extra').textContent = extra || ''
  $('wet').style.opacity = 0
  const finished = mode === 'win' || mode === 'late'
  $('performance').hidden = !finished
  if (!finished) {
    $('nextTry').hidden = true
    $('menu').classList.remove('late')
  }
  standingsUI(mode,race?.practice)
}
function title() {
  resetStride()
  city?.setActive(false)
  life?.setActive(false)
  explorer?.stop()
  closeDistrict()
  readyTicks=0
  mode = 'title'
  resize()
  release()
  home()
  z -= 0.64
  splatter.reset()
  Object.assign($('notice'), { textContent: '' })
  speed = phase = call = air = bob = 0
  phoneUp = true
  race = tape = result = null
  menuText()
  endAudio()
}
function flash(s, t = 1.8, opening = false) {
  openingTip=opening
  $('notice').classList.remove('sr')
  $('notice').textContent = s
  notice = t
}
function reaction(kind, text, seconds) {
  // Keep the full localized text in the status region for screen readers.
  flash(text, seconds)
  $('notice').classList.add('sr')
  if (!phoneUp) comics.play(kind, seconds, language)
}
function closeDistrict(){
  if(!city)return
  explorer?.dispose()
  life?.setActive(false)
  life?.dispose()
  city.dispose()
  explorer=life=city=null
  evening.refresh(x,z,null)
  renderer.renderLists.dispose()
}
function lawn(a,b,direction){
  stop()
  resetStride()
  explorer.stop()
  city.landmark.reset()
  x=a
  z=b
  yaw=direction
  pitch=-.042
  air=speed=phase=bob=0
  gait=eye=(life.vehicle?1.53:1.65)+city.nav.groundY(x,z)
  dirty=true
}
function resetGate(){
  if(mode==='trial'&&!readyTicks&&!race.freeze)pendingActions|=PHONE
}
function useVehicle(){
  if(mode==='trial'&&race.garage&&!readyTicks&&!race.freeze)pendingActions|=USE
}
function bell(){
  if(mode==='trial'&&race.vehicle&&!readyTicks)pendingActions|=CALL
}
// A direct P1 start bypasses the normal first outdoor draw. Upload the
// exit's city buffers and materials while the loading screen is still up.
// Only the render camera moves. The player, discovery list and clock don't.
function prepareExit() {
  city.setActive(true)
  const {x,z,yaw} = city.landmark.exitView()
  const fov = camera.fov
  camera.position.set(x, 1.3, z)
  camera.rotation.set(0, -yaw, 0, 'YXZ')
  camera.fov = 84
  camera.updateProjectionMatrix()
  try {
    city.update(x,z,yaw,camera.aspect,0,fidelity.economy,1.3,camera.fov)
    life.draw(camera,x,z,yaw,fidelity.economy,0,0)
    evening.refresh(x,z,city)
    details.update(x,z,true,fidelity.economy,1.3,camera)
    draw(fidelity.reduced)
  } finally {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
}
async function begin(as,continuing=false,landing,requestPractice=!!race?.practice) {
  if(assembling)return
  const run=as==='run', trial=as==='trial',district=!run
  const practice=__LOCAL_DEV__ && run && requestPractice && onLoopback()
  const selected=trial?currentTrack:null
  const arrive=district&&(!city||city.track!==selected)
  if(!continuing&&run)currentTrack=classic
  if(!continuing)elapsed=0
  if(arrive||run&&city){
    stop()
    closeDistrict()
  }
  if(arrive) {
    assembling=true
    if(trial)lock()
    // Gesture unlock happens before the optional data fetch or GPU upload.
    beginAudio(trial?'run':'roam',()=>elapsed,false,!!landing)
    $('loading').hidden=false
    $('progress').textContent=trial?t('正在准备赛道…','Setting up the route…'):t('正在展开圣乔治校区…','Opening St. George…')
    try {
      const {campus,navigatorUI,campusLife}=await import('./city/explore.js')
      city=await campus(renderer,mobile,(phase)=>{
        $('progress').textContent = phase === 1 ? t('正在搭建街区…', 'Building campus blocks…') :
            t('正在铺设道路和树荫…', 'Planting the walks…')
      },selected)
      if(!trial)explorer=navigatorUI(city,()=>({x,z,yaw,below:city.landmark.below}),teleport,flash)
      life=campusLife(city,renderer,mobile,flash,
        ()=>({x,z,pitch,yaw,air,below:city.landmark?.below,playing:playing()}),
        (pose,vehicle)=>{
          ;({x,z,yaw}=pose)
          pitch=vehicle?.motor?-.028:clamp(pitch,-.135,-.042)
          resetStride()
          carLook=bob=speed=air=pendingActions=0
          const ground=vehicle?.freeDrive?vehicle.car.height:city.landmark?.height(x,z)??city.nav.groundY(x,z)
          gait=eye=(vehicle?.motor?1.256:vehicle?1.53:1.65)+ground
          dirty=true
        },
        {reset:resetGate,bell,lawn,use:useVehicle})
      if(landing?.below)prepareExit()
    }catch(error){
      console.warn('Could not load St. George.',error)
      endAudio()
      closeDistrict()
      title()
      $('message').textContent=t('校区数据加载失败，请检查网络后重试。','Campus download failed. Check your connection and try again.')
      return
    }finally{
      assembling=false
      $('loading').hidden=true
    }
  }
  city?.setActive(district)
  if(!continuing){
    result=null
    if(run){
      home()
      yaw=-1.697
      pitch=-.097
      race=createRace({practice})
      tape=practice ? new Uint8Array(bytesPerFrame) : startAttempt()
    }else if(trial){
      race=createTrial(selected)
      tape=startAttempt(selected)
      ;({x,z,yaw}=race)
      pitch=selected.exam?-.028:-.081
      eye=(selected.exam?1.256:1.65)+city.nav.groundY(x,z)
    }else{
      explorer.reset(landing)
      race=tape=null
    }
    splatter.reset()
    stamina=1
    timer=trial?selected.seconds:run?race.timer:limit
    readyTicks=trial?countInTicks(selected):0
    previousPose=null
    resetStride()
    elapsed=soak=cool=call=air=speed=phase=bob=notice=carry=carLook=0
    gait=eye
    winded=isDash=phoneUp=false
    if(trial)flash('',0)
    else if(!run&&landing?.below)flash(mobile?t('靠近汽车点「上车」· 沿北侧出口上坡','Tap Drive beside a car · Exit at the north end'):
      t('车旁按 B 上车 · 北侧出口通往地面','Press B beside a car · Drive out at the north end'),3.1,true)
    else if(!run&&landing?.id==='PAV')flash(t('进门直走下楼，靠右绕到电梯门前','Stairs straight ahead · Keep right for the lift'),3.1,true)
    else if(!run&&landing?.id==='RAMP')flash(t('沿坡道进入 P1，走到车旁可以上车','Follow the ramp into P1 to find a car'),3.1,true)
    else if (__LOCAL_DEV__ && practice) flash(t('时间和体力无限 · 不计成绩','Unlimited time & stamina · Unranked'),2.5,true)
    else flash(run?t('雨刚停，赶到大会堂柱廊！','Beat the bell. Reach the colonnade!'):
      mobile?t('点地图找教学楼，靠近路边车辆可上车','Tap Map for buildings. Walk up to a vehicle to ride.'):
      t('M 地图 · 走到车旁按 B 上车 · N 夜景','M map · B beside a vehicle · N night mode'),3.1,true)
  }
  mode=as
  if(!continuing)resize()
  stop()
  $('quality-box').hidden=true
  $('language').hidden=true
  $('menu').hidden=$('brand').hidden=$('shade').hidden=true
  $('hud').hidden=$('pause').hidden=$('notice').hidden=$('music').hidden=false
  $('show').hidden=trial
  for(const id of ['stamina','clock','goal','callHint','jump','excuse'])$(id).hidden=!run
  $('roam').hidden=run||trial
  $('lift').hidden=true
  $('sprint').textContent=run||trial?t('冲刺','Sprint'):t('跑步','Run')
  if (__LOCAL_DEV__ && onLoopback()) {
    $('turbo').hidden=!race?.practice
    if (race?.practice) paintTurbo()
    $('clock').querySelector('small span').textContent=race?.practice
      ? t('测试 · 已用时','Practice · Elapsed') : t('距上课还有','Class starts in')
  }
  $('hud').classList.toggle('classic-race', run)
  $('hints').innerHTML=controls(run)
  $('hints').classList.toggle('hideable',!run)
  life?.setActive(district,trial?race:null)
  document.body.classList.remove('quiet')
  if(!arrive)beginAudio(trial?'run':mode,()=>elapsed,continuing)
  view.focus()
  if(run||trial)lock()
  render(0)
  last=performance.now()
  dirty=true
}
function pause() {
  if (!active() || atlas.open) return
  pausedMode = mode
  mode = 'pause'
  release()
  endAudio()
  menuText()
}
function end(won) {
  mode = won ? 'win' : 'late'
  release()
  endAudio()
  if (won && !race.practice) result = finishAttempt(race)
  menuText()
  $('headline').focus({preventScroll:true})
  fx(mode)
}
function updateQuality(){
  $('quality-value').textContent=(mobile && innerWidth<420?'':t('画质 · ','Graphics · '))+$('quality').selectedOptions[0].textContent
}
function menuText() {
  updateQuality()
  const menu = t('主菜单', 'Menu')
  const roam = t('全校漫游', 'Free roam')
  if (mode === 'title') {
    showMenu(
      'UofTA',
      '',
      '',
      t(
        '穿过雨后的校园，赶上下一堂课，或冲刺最后一场考试。',
        'Cross a rain-soaked campus. Make your next class or beat the clock to your final.',
      ),
      t('选择赛道', 'Select track'),
      roam,
    )
  } else if (mode === 'pause') {
    if(pausedMode==='trial'){
      const name=t(...currentTrack.name)
      const instruction=race.vehicle?.motor?
        mobile?t('按住油门，摇杆左右转向。刹停后向后拉摇杆可倒车。','Hold Gas and steer with the stick. Pull back at a stop to reverse.'):
        t('W 油门，A D 转向，空格刹车，按住 S 可倒车。','W gas · A D steer · Space brake · Hold S to reverse'):
        race.vehicle?
        mobile?t('推摇杆骑车转向，按住刹车减速。','Pedal and turn with the stick. Hold Brake to slow down.'):
          t('W 蹬车，A D 转向，S 刹车，E 车铃。','W pedal · A D steer · S brake · E bell'):
        mobile?t('摇杆移动，滑动环顾，跳过水坑，向同学借过。','Move with the stick. Swipe to look. Jump puddles and call out to the crowd.'):
          t('WASD 移动，Shift 冲刺，空格跳跃，E 借过。','WASD move · Shift sprint · Space jump · E excuse me')
      showMenu('TIME','OUT',name+'   ·   '+timer.toFixed(1)+' s',
        instruction+'\n'+t(...currentTrack.article)+'\n'+t('重置耗时 2 秒。','A reset costs 2 seconds.'),
        t('继续比赛','Resume'),t('重新开始','Restart'),menu)
    }else if (pausedMode === 'run')
      showMenu(
        'TIME',
        'OUT',
        __LOCAL_DEV__ && race.practice ? t('测试模式 · 已用 '+timer.toFixed(1)+' 秒','Practice · '+timer.toFixed(1)+' s elapsed') :
        t('已暂停　·　还剩 ' + timer.toFixed(1) + ' 秒', 'Paused  ·  ' + timer.toFixed(1) + ' s left'),
        __LOCAL_DEV__ && race.practice ? t('无限时间和体力，测试成绩不会上榜。\n点左上角超速或按 V 切换 3 倍跑速。按 R 重来。',
          'Unlimited time and stamina. Unranked.\nTap Turbo or press V for 3× speed. Press R to restart.') : mobile
          ? t(
              '左手推摇杆，右手滑动环顾。\n按住「冲刺」加速，轻点切换持续冲刺。\n跳过水坑，点「借过」穿过人群。',
              'Move with the stick and swipe to look.\nHold Sprint to run or tap to toggle.\nJump puddles and tap “Excuse me” in crowds.',
            )
          : t(
              'WASD 移动，鼠标环顾，按 M 查看路线。\n按住 Shift 冲刺，空格跳跃，按 E 请人让路。\n跳过积水并落在干地上能回体力，借过冷却 6 秒。',
              'WASD to move, mouse to look, M for the map.\nHold Shift to sprint. Jump with Space. Press E to get through.\nClear a puddle to regain stamina. “Excuse me” recharges in 6 s.',
            ),
        t('继续赶课', 'Resume'),
        t('重新开始', 'Restart'),
        menu,
      )
    else
      showMenu(
        'ST.',
        'GEORGE',
        roam,
        t('多伦多大学　·　圣乔治校区', 'University of Toronto  ·  St. George'),
        t('继续漫游', 'Resume'),
        menu,
      )
  } else if (mode === 'win' || mode === 'late') {
    const won = mode === 'win'
    showMenu(race.practice ? 'TEST' : won ? 'ON' : 'TOO',race.practice ? 'RUN' : won ? 'TIME' : 'LATE',t(...currentTrack.name),'',
      currentTrack.exam?t('重新出发','Drive again'):t('再跑一次','Race again'),menu,t('换赛道','Change track'))
    const left=race.track?guide(race).remaining:Math.round(Math.hypot(x-finish[0],z-finish[1]))
    showResult(race,won?result:null,left)
  }
  dirty = true
}
languages(() => {
  menuText()
  if (atlas.open) explorer.paint()
})
function primary() {
  if (mode === 'pause') begin(pausedMode, true)
  else if(mode==='title')picker.open(currentTrack)
  else if (!active()) chooseRace(currentTrack,!!race?.practice)
}
$('go').onclick = primary
$('alt').onclick = () =>
  mode === 'title' ? begin('roam') : mode === 'pause' && pausedMode!=='roam' ? begin(pausedMode) : title()
$('extra').onclick = () => (mode === 'pause' ? title() : picker.open(currentTrack))
bindTap($('pause'), pause)
bindSound(({ enabled, music, blocked, unavailable }) => {
  $('waves').setAttribute('d', enabled ? 'M15 8q4 4 0 8m3-11q7 7 0 14' : 'M16 9l6 6m0-6-6 6')
  $('sound').setAttribute('aria-pressed', String(enabled))
  $('music').setAttribute('aria-pressed', String(music))
  $('audioRetry').hidden = !blocked && !unavailable
  $('audioRetry').textContent = blocked
    ? t('轻点恢复声音', 'Tap for sound')
    : t('轻点重试音乐', 'Retry music')
})
bindTap($('sound'), mute)
bindTap($('music'), toggleMusic)
bindTap($('audioRetry'), retryAudio)
function runningOnFoot(){
  return mode==='run'||mode==='trial'&&!race.vehicle&&!readyTicks&&!race.freeze
}
function jump() {
  if (runningOnFoot()) pendingActions |= JUMP
  else if (mode==='roam' && playing() && !life.vehicle && life.birds.state!=='ready') {
    pendingActions |= JUMP
  }
}
function excuse() {
  if (runningOnFoot()) pendingActions |= CALL
}
bindAction($('jump'), jump)
bindAction($('pad-meter'), jump)
bindAction($('excuse'), excuse)
bindAction($('ring-action'), () => {
  if (mode === 'run' && nearHelper(race)) excuse()
})
function paintTurbo() {
  const button=$('turbo')
  button.textContent=(mobile?'':'V · ')+t('超速','Turbo')+(race.turbo?' ×3':' ×1')
  button.setAttribute('aria-pressed',String(race.turbo))
}
function toggleTurbo() {
  if (mode!=='run' || !race.practice) return
  race.turbo=!race.turbo
  paintTurbo()
  view.focus()
}
if (__LOCAL_DEV__ && onLoopback()) bindTap($('turbo'),toggleTurbo)
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || picker.visible) return
  const k = e.code
  if (e.isComposing || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
    if (k === 'Escape' && !e.isComposing) e.target.blur()
    return
  }
  if (!$('board').hidden) {
    if (k === 'Escape') closeBoard()
    return
  }
  if (!$('loading').hidden) return
  if (atlas.open) {
    if (k === 'KeyM' && !e.repeat) toggleMap()
    return
  }
  if(!e.repeat&&k==='KeyN'){changeTime();return}
  if (!e.repeat && k === 'KeyF') {
    fullscreen()
    return
  }
  if (!active()) {
    if ((k === 'Enter' || k === 'Space') && e.target.tagName === 'BUTTON') return
    if (!e.repeat && (k === 'Enter' || (mode === 'pause' && k === 'KeyP'))) {
      e.preventDefault()
      primary()
    }
    if (k === 'Escape' && mode !== 'title' && mode !== 'pause' && !e.repeat) title()
    return
  }
  if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
  if (e.repeat) {
    if (/^(Key[WASD]|Arrow.+|Shift.+)$/.test(k)) keys.add(k)
    return
  }
  if((mode==='roam'||mode==='trial')&&(k==='KeyQ'||k==='KeyZ')&&life.tune(k==='KeyZ')){e.preventDefault();dirty=true;return}
  if(k==='KeyE'&&canLift()){e.preventDefault();useLift();return}
  if (mode==='roam'&&life.input(k)){e.preventDefault();dirty=true;return}
  if (__LOCAL_DEV__ && mode==='run' && race.practice) {
    if (k==='KeyV') return toggleTurbo()
    if (k==='KeyR') return begin('run')
  }
  if (k === 'KeyR' && mode==='trial')resetGate()
  else if (k === 'KeyE' && mode==='trial'&&race.vehicle)bell()
  else if(k==='KeyB'&&mode==='trial')useVehicle()
  else if (k === 'KeyM') toggleMap()
  else if (k === 'KeyR' && mode === 'roam') explorer.reset()
  else if (k === 'KeyH' && mode === 'roam') document.body.classList.toggle('quiet')
  else if (k === 'Space') jump()
  else if (k === 'KeyE') excuse()
  else if (k === 'KeyP' || k === 'Escape') pause()
  keys.add(k)
})
window.onblur = () => {
  if (racing()) pause()
  stop()
}
document.onvisibilitychange = () => {
  if (document.hidden) {
    if (racing()) pause()
    stop()
  }
}
function hud() {
  const game = mode === 'run'
  if (notice <= 0) $('notice').textContent = ''
  if(!racing()){
    const lift=$('lift')
    lift.hidden=!canLift()
    if(!lift.hidden)lift.textContent=(mobile?'':'E   ')+(city.landmark.below?
      t('↑ 电梯到地面','↑ Lift to ground'):t('↓ 电梯到 P1','↓ Lift to P1'))
    return explorer.hud(x,z,yaw)
  }
  if(race.vehicle){
    $('wet').style.opacity=clamp(soak*.72,0,.55)
    return
  }
  clock.textContent = timer.toFixed(1)
  clock.style.color = !race.practice && timer <= 7 ? '#ff9868' : ''
  $('status').lastElementChild.textContent =
    soak > 0
      ? t('鞋子湿了　减速中', 'Wet shoes · Slowed')
      : winded
        ? t('正在恢复', 'Recovering')
        : isDash
          ? t('冲刺中', 'Sprinting')
          : t('体力', 'Stamina')
  remaining.style.transform = 'scaleX(' + stamina + ')'
  remaining.style.background = soak > 0 ? '#72d9f1' : winded ? '#ff9652' : ''
  $('callHint').lastElementChild.textContent =
    t('借过', 'Excuse me') + (cool > 0 ? '  ' + cool.toFixed(1) + ' s' : '')
  $('excuse').textContent = cool > 0 ? cool.toFixed(1) : t('借过', 'Excuse me')
  if (game) $('callHint').hidden = $('excuse').hidden = !!(race.toss || race.bounce)
  if (game && nearHelper(race)) {
    $('callHint').lastElementChild.textContent = $('excuse').textContent = t('搭话', 'Talk')
  }
  $('wet').style.opacity = clamp(soak * 1.3, 0, 1)
  $('notice').hidden = phoneUp
  if(!game)return
  const a = finish[0] - x,
    b = finish[1] - z,
    dist = Math.hypot(a, b)
  const delta = Math.atan2(a, -b) - yaw
  const aim = new T.Vector3(finish[0], Math.min(6.5, 1.68 + dist * 0.126), finish[1]).project(camera)
  const visible = Math.cos(delta) > 0 && Math.abs(aim.x) < 0.84 && Math.abs(aim.y) < 0.84
  let ux = visible
    ? aim.x
    : Math.cos(delta) > 0
      ? clamp(aim.x, -0.84, 0.84)
      : Math.sign(Math.sin(delta)) * 0.84
  const uy = visible ? aim.y : Math.abs(ux) > 0.81 ? 0.135 : clamp(aim.y, -0.52, 0.56)
  mark.hidden = phoneUp || !!race.toss || !!race.bounce || nearHelper(race)
  mark.style.left = clamp((0.5 + ux * 0.5) * innerWidth, 68, innerWidth - 68) + 'px'
  mark.style.top = clamp((0.5 - uy * 0.5) * innerHeight, 90, innerHeight * 0.78) + 'px'
  mark.firstElementChild.textContent =
    (dist > 14 ? 'Conv Hall  ' : t('入口  ', 'Entrance  ')) + Math.ceil(dist) + ' m'
  mark.lastElementChild.style.transform =
    'rotate(' + (visible ? 0 : Math.abs(ux) > 0.81 ? -90 * Math.sign(ux) : aim.y > 0 ? 180 : 0) + 'deg)'
}
function footstep() {
  if(mode==='roam'&&city.landmark.below)return fx('step')
  // Match the actual lawn outline, including its narrower corners.
  const lawn = site.grass
  let inside = false
  for (let i = 0, j = lawn.length - 1; i < lawn.length; j = i++) {
    const [a, b] = lawn[j]
    const [c, d] = lawn[i]
    if ((b > z) !== (d > z) && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
  }
  if (mode!=='run' && city && (Math.abs(x)>94||Math.abs(z)>94)) inside = [0,6,7].includes(city.nav.surface(x,z))
  fx(inside ? 'grass' : 'step')
}
function feedback(e) {
    if (e & JUMP) {
      strideJump.launch(elapsed - 1 / (race.track?.rate || rate), phase, speed)
      fx('jump')
    }
    if (e & TIRED) flash(t('体力不足，先放慢脚步', 'Slow down to recover'), 0.9)
    if (e & CALL) {
      reaction('call', t('同学，借过一下！', 'Excuse me!'), 1.16)
      fx('call')
    }
    if (e & TICK) fx('tick')
    if (e & CLEAR) {
      fx('clear')
      reaction('jump', t('干净落地！　体力 +22%', 'Clean jump!  +22% stamina'), 1.05)
    }
    if (e & WATER) {
      splatter.burst(x, z, yaw, 1.2)
      rain.splash(x, z)
      fx('water')
      if(!race.vehicle)reaction('wet', t('踩进积水了！', 'Wet shoes!'), 1.1)
    }
    if (e & STUCK && notice <= 0)
      flash(
        mobile
          ? t('点「借过」让人群让路', 'Tap “Excuse me” to get through')
          : t('前方拥挤　按 E 借过', 'Crowded path · Press E'),
        1.3,
      )
    if (e & STRIDE) {
      if (race.wasWet) {
        rain.splash(x, z)
        splatter.burst(x, z, yaw, 0.8)
        if (!(e & WATER)) fx('splash')
      } else footstep()
    }
    if (race.tick % 15 === 0) ambient(1 - race.grip)
}
function update(dt) {
  const run = mode === 'run'
  const startX=x, startZ=z
  let key = (k) => +keys.has(k)
  let r = key('KeyD') - key('KeyA') + movement.x,
    f = key('KeyW') - key('KeyS') - movement.z
  // On a phone the accelerator is also a pedal. It frees the steering
  // thumb for a full horizontal turn. Pulling the stick back still brakes.
  if(movement.sprint&&(mode==='trial'||mode==='roam')&&life?.vehicle?.motor)f=gasAxis(f,r)
  const len = Math.hypot(r, f),
    wants = movement.sprint || key('ShiftLeft') || key('ShiftRight')
  let a = key('ArrowRight') - key('ArrowLeft'),
    b = key('ArrowDown') - key('ArrowUp')
  if (a || b) look(a * 1.81 * dt, b * 1.32 * dt)
  if (len || a || b) dirty = true
  if (len || document.pointerLockElement) document.body.classList.add('moving')
  else document.body.classList.remove('moving')
  notice -= dt
  comics.step(dt)
  if (run) {
    previousPose=race.bounce ? {x,z,eye,yaw,pitch,phase,bob,elapsed} : null
    const flags = pendingActions | (phoneUp ? PHONE : 0) | (wants ? DASH : 0)
    pendingActions = 0
    record(tape, race.practice ? 0 : race.tick, yaw, r, f, flags)
    advanceRace(race, tape)
    if (race.events & (HUG | MOUNT)) {
      resetStride()
      comics.clear()
      phoneUp = false
    }
    if (race.bounce || (race.events & TOUCHDOWN)) {
      yaw = race.yaw
      const b = race.bounce
      const u = flight(b)
      // Keep the fabric in view while bouncing. Follow the landing bed on
      // descent, leaving the timing display steady in screen space.
      const push = b?.target ? clamp((b.age-b.release+14)/30,0,1) : 0
      const tilt = !b || stillCamera.matches ? 0 :
        (.53+.07*(race.air-bedHeight))*(1-push)**2 +
        .35*Math.sin(Math.PI*u)+(b.target?.chain ? .53*u**3 : 0)
      pitch += (-.095-tilt-pitch)*.13
    } else if (race.toss || (race.events & LAND)) {
      yaw = race.yaw
      const f = race.toss
      const u = f ? Math.max(0, (f.age-windup)/f.ticks) : 0
      const tilt = stillCamera.matches ? 0 : .39*Math.sin(Math.PI*u)
      pitch += (-.095-tilt-pitch)*.18
    }
    ;({ x, z, timer, elapsed, stamina, soak, cool, call, air, speed, phase, isDash, winded } = race)
    feedback(race.events)
    ringFeedback(race,flash)
    padFx.step(race)
  } else if(mode==='trial'){
    if(readyTicks>0){
      readyTicks--
      pendingActions=0
      return
    }
    previousPose={x,z,eye,yaw,phase,bob,elapsed}
    if(race.vehicle?.motor){
      const {v,steer,lean,preview}=race.vehicle
      previousPose.motor={v,steer,lean,preview}
    }
    const brake=race.vehicle&&(keys.has('Space')||keys.has('KeyS')||life.braking)
    record(tape,race.tick,yaw,r,f,pendingActions|(wants?DASH:0)|(brake?JUMP:0))
    pendingActions=0
    advanceTrial(race,tape)
    ;({x,z,timer,elapsed,stamina,soak,cool,call,air,speed,phase,isDash,winded}=race)
    if(race.events&BOARD){
      previousPose=null
      resetStride()
      yaw=race.yaw
      pitch=race.vehicle?.motor?-.028:-.081
      carLook=0
      gait=(race.vehicle?.motor?1.256:race.vehicle?1.53:1.65)+city.nav.groundY(x,z)
    }else if(race.vehicle?.motor)yaw=race.yaw
    else yaw+=race.turn
    feedback(race.feedback)
    life.pulse(dt)
  } else if(life.birds.state==='ready'){
    life.step(dt,x,z,yaw,0,0,false,true)
    elapsed+=dt
    speed=0
  } else if(life.vehicle){
    const ride=life.step(dt,x,z,yaw,r,f,wants,keys.has('Space'))
    ;({x,z,yaw}=ride)
    speed=Math.abs(life.vehicle.v)
    elapsed+=dt
    if(speed||life.vehicle.steer)dirty=true
  } else {
    life.step(dt,x,z,yaw,r,f,wants,false)
    // Free-roam jumps are visual. Keep both axes on the existing walkable
    // surface so taking a leap cannot bypass a wall, car or locked doorway.
    if (pendingActions & JUMP && strideJump.available(elapsed)) {
      strideJump.launch(elapsed,phase,speed)
      fx('jump')
    }
    pendingActions=0
    const n = Math.max(1, len),
      ms = wants ? runSpeed*life.speedFactor : walkSpeed
    const vx = (Math.sin(yaw) * f + Math.cos(yaw) * r) / n
    const vz = (Math.sin(yaw) * r - Math.cos(yaw) * f) / n
    const count = Math.ceil((ms * dt) / 0.06) || 1
    if (len)
      for (let i = 0; i < count; i++) {
        const ax = x + (ms * dt * vx) / count,
          az = z + (ms * dt * vz) / count
        if (life.free(ax, z, x, z)) x = ax
        if (life.free(x, az, x, z)) z = az
      }
    const moved = Math.hypot(x - startX, z - startZ)
    speed += (moved / Math.max(0.0001, dt) - speed) * (1 - Math.exp(-dt * 13))
    const stride = Math.floor(phase / Math.PI)
    elapsed += dt
    const wasAirborne=air>0
    air=strideJump.height(elapsed)
    if (air || wasAirborne) dirty=true
    phase += stridePhase(moved,dt)
    soak=Math.max(0,soak-dt)
    if (!air && (wasAirborne || Math.floor(phase / Math.PI) !== stride)) {
      if (!city.landmark.below && flooded(x, z)) {
        soak=1.57
        fx('splash')
      }
      else footstep()
    }
  }
  const riding=!run&&life.vehicle
  if (!riding && !air && !race?.toss && !race?.bounce && !(mode === 'trial' && (race?.events & BOARD))) travel.track(x-startX,z-startZ,yaw,dt)
  if(riding?.motor){
    carLook*=Math.exp(-dt*3.86)
    pitch+=(-.028-pitch)*(1-Math.exp(-dt*2.4))
  }
  bob = riding?0:Math.min(speed / 4, 1) * (racing() ? 0.032 : 0.022) * Math.cos(2 * phase) * Math.max(0,1-air*4)
  const floor=run?height(x,z):city.landmark?.step(x,z)??city.nav.groundY(x,z)
  const ground=riding?.freeDrive?riding.car.height:floor
  gait += ((riding?.motor?1.256:riding?1.53:1.65) + ground - gait) * (1 - Math.exp(-dt * 19))
  eye = gait + air + bob
  if (run && stillCamera.matches && race.bounce && !flight(race.bounce))
    eye = gait + bedHeight
  if (racing() && race.state !== 'run') end(race.state === 'win')
}
function render(dt) {
  const title = mode === 'title',
    trial=!!race?.track,
    game=!trial && mode!=='roam' && !(mode==='pause'&&pausedMode==='roam')
  const riding=!game&&life.vehicle
  const prev=mode==='trial'||(mode==='run' && race.bounce)?previousPose:null
  const mix=prev?clamp(1-carry,0,1):0
  // Position, road bearing, wheel and body roll come from the same two
  // physics ticks. Never write a render-time value back into the replay.
  let pose=riding
  if(prev?.motor&&riding?.motor){
    const last=prev.motor
    pose={
      v:riding.v+(last.v-riding.v)*mix,
      steer:riding.steer+(last.steer-riding.steer)*mix,
      lean:riding.lean+(last.lean-riding.lean)*mix,
      preview:riding.preview+(last.preview-riding.preview)*mix,
    }
  }
  const target =
    (camera.aspect < 1 ? 76 : title ? 54 : riding?.motor ? 64+Math.min(6,Math.abs(pose.v)*.294) : riding ? 55 + Math.min(5,speed*.46) : mode === 'roam' ? 50 : 62) + (!title && (game||trial) && isDash ? 3.2 : 0)+(race?.boost>0?3.93:0)
  camera.fov += (target - camera.fov) * (1 - Math.exp(-dt * 7))
  camera.updateProjectionMatrix()
  const spin = turnInAir(race?.toss, stillCamera.matches)
  const viewYaw=prev&&(riding?.motor||race.bounce)?yaw+Math.atan2(Math.sin(prev.yaw-yaw),Math.cos(prev.yaw-yaw))*mix:yaw+spin
  const viewPhase=prev?phase+(prev.phase-phase)*mix:phase
  const viewTime=prev?elapsed+(prev.elapsed-elapsed)*mix:elapsed
  const viewBob=prev?bob+(prev.bob-bob)*mix:bob
  const leap=!riding && !title ? strideJump.pose(viewTime) : null
  // The car is beside 58 Spadina. Glance through the passenger window at
  // Jackman, returning to the road before the clock begins.
  const countdown=trial?readyTicks/race.track.rate:0
  const intro=trial&&riding?.exam&&countdown>0&&!stillCamera.matches
  const pan=intro?clamp((countdown-.49)/1.23,0,1):0
  const ease=pan*pan*(3-2*pan)
  const preview=riding?.exam&&!stillCamera.matches?pose.preview*Math.max(0,1-Math.abs(carLook)):0
  const reverse=riding?.rear
  const lookRight=reverse?Math.PI:intro?1.535*ease:riding?.motor?carLook+preview:0
  const settle=!game&&!trial&&riding?.motor?life.settle:0
  const viewPitch=prev?.pitch!=null ? pitch+(prev.pitch-pitch)*mix : pitch
  const pitchNow=reverse?-.31:intro?-.028+.159*ease:viewPitch-.117*settle*settle+.018*Math.sin(settle*Math.PI*2)*settle
  const incline=riding?.grade||0
  if(prev)camera.position.set(x+(prev.x-x)*mix,eye+(prev.eye-eye)*mix,z+(prev.z-z)*mix)
  else camera.position.set(x, eye, z)
  if(reverse){
    camera.position.x-=1.85*Math.sin(viewYaw)
    camera.position.z+=1.85*Math.cos(viewYaw)
    camera.position.y-=1.85*Math.tan(incline)
  }
  camera.rotation.set(
    pitchNow+incline*Math.cos(lookRight),
    -viewYaw-lookRight,
    riding?(riding.bank||0)*Math.cos(lookRight)-pose.lean*.41-.021*settle:(game||trial) && !title ? 0.005 * Math.sin(viewPhase) * Math.min(speed / 4, 1) : 0,
    'YXZ',
  )
  padFx.draw(game && !title ? race : null,camera,mix,stillCamera.matches)
  showRing(game && !title ? race : null, phoneUp, mix)
  const shot=!game&&!trial&&life.boarding
  if(shot)shot.camera(camera)
  const sheltered = !game && city.update(x,z,-camera.rotation.y,camera.aspect,camera.rotation.x,fidelity.economy,eye,camera.fov)
  const enclosed=!game&&city.landmark?.enclosed
  if(!game)life.draw(camera,x,z,viewYaw,fidelity.economy,countdown,dt)
  if(!enclosed){
    evening.refresh(x,z,game?null:city)
    details.update(x,z,!game,fidelity.economy,eye,camera)
    const visitors=game||trial?null:city.people(x,z,yaw,elapsed,camera.aspect,riding?.ring||0)
    crowd.frame(dt,x,z,viewYaw,call,(game||trial)&&!title&&!riding,game?height(x,z):trial?city.nav.groundY(x,z):0,game||trial,(game||trial)?race:null,visitors)
    crowd.silhouettes(renderer, x, z)
  }
  splatter.tick(dt)
  rain.update(dt,!game&&(city.landmark?.below||Math.hypot(x,z)>157),fidelity.economy,!game,sheltered)
  if(enclosed){
    const mask=camera.layers.mask
    camera.layers.set(3)
    try { draw(fidelity.reduced) }
    finally {camera.layers.mask=mask}
  } else if (sheltered && !renderer.shadowMap.needsUpdate) {
    const mask = camera.layers.mask
    camera.layers.set(2)
    details.porch(true)
    try { draw(fidelity.reduced) }
    finally {
      camera.layers.mask = mask
      details.porch(false)
    }
  } else draw(fidelity.reduced)
  if(riding&&!reverse)life.rider(camera.aspect,viewYaw,pitchNow,time,lookRight,pose)
  else if (game || trial || leap || pitch < -0.52)
    body({ title, phone: phoneUp, phase:viewPhase, speed, dt, x, z, yaw:viewYaw, t: timer, pitch,
      jump:leap, wet:clamp(soak/1.57,0,1), travel, bob:viewBob, time, game:game||trial, call })
  if(!game&&!trial&&!riding&&!leap)life.held(camera.aspect,viewYaw,viewPhase,speed,time)
  const striding = !riding && (!!leap || pitch < -0.66)
  if (striding && openingTip) flash('',0)
  $('hud').classList.toggle('striding',striding)
  if (active()) hud()
  if(mode==='roam')life.cards.update(camera,x,z)
  dirty = false
}
function frame(now) {
  requestAnimationFrame(frame)
  if (document.hidden || assembling || picker.visible || (atlas.open && !dirty)) return
  const exploring = mode === 'roam' && !atlas.open &&
    (life.boarding || life.settle || life.vehicle?.turning || roamActive(keys, movement, speed, now, lastLook))
  if ((mode === 'title' || (mode === 'roam' && !dirty && !exploring)) && now - last < 32) return
  let dt = clamp((now - last) / 1000, 0, 0.25)
  last = now
  time += dt
  // Ignore intentionally throttled title and stationary/map frames.
  if(fidelity.sample(dt,racing()||exploring))resize()
  if (active() && !atlas.open) {
    if (racing()) {
      const hz=mode==='trial'?race.track.rate:rate
      carry += dt * hz
      while (carry >= 1 && racing()) {
        carry--
        update(1 / hz)
      }
    } else {
      let n = Math.max(1, Math.ceil(dt / 0.032))
      for (let i = 0; i < n; i++) update(dt / n)
    }
  }
  if ((active() || mode === 'title' || dirty) && ($('board').hidden || dirty)) render(dt)
}
async function init() {
  renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' })
  // Sample while textures and geometry load, without delaying startup.
  let previous, samples = 0
  function measure(now) {
    if (active() || samples++ >= 60) return
    if (previous !== undefined) fidelity.observe((now - previous) / 1000)
    previous = now
    requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)
  resize()
  $('progress').textContent = t('正在加载校园…', 'Loading Front Campus…')
  // Report actual textures loaded. Start the light grid concurrently. A separate
  // HTML fetch preload can double the transfer on WebKit.
  textures.onProgress = (_url, count, total) => {
    if (count === total || count % 3 === 0)
      $('progress').textContent = t('正在加载校园', 'Loading Front Campus') + '  ' + count + ' / ' + total
  }
  let light
  try {
    ;[light] = await Promise.all([readLight(), ready, typefaces])
  } finally {
    textures.onProgress = undefined
  }
  $('progress').textContent = t('正在准备光影…', 'Preparing daylight…')
  await paint()
  await paint()
  const breathe=budget()
  scene.matrixAutoUpdate = false
  lights(renderer, mobile)
  // Upload once as soon as images are decoded. Keep large image uploads
  // out of the first live render, which also compiles the main materials.
  for(const image of Object.values(tex)){
    renderer.initTexture(image)
    await breathe()
  }
  $('progress').textContent=t('正在搭建学院和门廊…','Building the colleges…')
  for(const build of [university,...buildingStages]){
    build()
    await breathe()
  }
  seedScene(63666153)
  $('progress').textContent=t('正在铺设步道和草坪…','Laying the paths…')
  for(const stage of groundStages())await breathe()
  seedScene(3034745247)
  rainGarden()
  // Include the storm debris in the same order as tools/world.mjs.
  installLight(scene, light)
  $('progress').textContent=t('正在准备窗户倒影…','Preparing the reflections…')
  await breathe(true)
  reflections(renderer, mobile)
  await breathe()
  seedScene(360991304)
  grassDetail(mobile)
  seedScene(3676707620)
  details = revealDetails(scene,mobile)
  await breathe()
  crowd = await students(breathe)
  await breathe()
  splatter = spray()
  rain = rainLight(renderer, camera, mobile,details.secondary)
  draw = makePass(renderer, camera, mobile)
  body = avatar(renderer)
  showRing = ringView(scene)
  evening=nightScene(scene,mats,mobile)
  dayNight(requestedNight)
  title()
  $('progress').textContent = t('正在前往 Gerstein 图书馆…', 'Arriving at Gerstein Library…')
  await paint()
  await paint()
  render(0)
  $('loading').hidden = true
  window.addEventListener('resize', resize)
  requestAnimationFrame(frame)
  // Share a named outdoor stop. Never accept player coordinates or race
  // state from a link. Audio waits for the first gesture on direct entry.
  const id=new URLSearchParams(location.search).get('place')?.toUpperCase()
  const landing=findPlace(id)
  const route=trackById(new URLSearchParams(location.search).get('track'))
  if(landing)await begin('roam',false,landing)
  else if(route)picker.open(route)
}
function recover(message) {
  $('loading').hidden = false
  $('loading').querySelector('.rail').hidden = true
  $('progress').textContent = message
  $('reload').hidden = false
  $('reload').onclick = () => location.reload()
}
view.addEventListener('webglcontextlost', () => {
  pause()
  recover(t('显卡连接中断，请重新载入游戏。', 'Graphics connection lost. Please reload the game.'))
})
init().catch((e) => {
  console.error(e)
  recover(
    t(
      '场景加载失败，请检查网络并使用支持 WebGL 2 且开启硬件加速的浏览器。',
      'Could not load the campus. Check your connection and use a WebGL 2 browser with hardware acceleration.',
    ),
  )
})
