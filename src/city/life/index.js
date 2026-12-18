import * as T from 'three'
import { useMovingShadows } from '../../shadows.js'
import { t } from '../../language.js'
import { fx } from '../../sound.js'
import { shadowPool } from './shape.js'
import { traffic } from './traffic.js'
import { examTraffic } from './driving.js'
import { mobility } from './mobility.js'
import { motorPool } from './cars.js'
import { cycleModel } from './handlebars.js'
import { cockpit } from './cockpit.js'
import { parkingView, grade } from './road-art.js'
import { cycleUI } from './cycle-ui.js'
import { gooseGame } from './goose-game.js'
import { birdsView } from './geese.js'
import { plaques } from './plaques.js'
import { courseView } from './course-view.js'
import { ding, honk, soundscape } from './soundscape.js'
import { broadcast } from './broadcast.js'
import { longboard } from './circle.js'
import { parade } from './sound-cart.js'
import { enamel } from './street-art.js'
import { canteen } from './canteen.js'
import { switchSeats } from './switch-seats.js'

export function campusLife(city, renderer, mobile, flash, player, level, actions) {
  const group = new T.Group(),
    shadows = shadowPool(),
    track = city.track
  city.root.add(group)
  group.name = 'Campus activities'
  let run,
    enabled = false,
    cycle,
    cabin,
    previous
  const road = track?.exam ? examTraffic() : traffic(city.landmark?.fleet)
  const garage = track ? null : mobility(road, city.nav, free, city.data, null, city.landmark.fleet)
  const drawCars = motorPool(group, city.data, road, shadows, mobile)
  const drawParking = track?.exam ? null : parkingView(group, city.nav, shadows)
  const sounds = soundscape()
  const radio = broadcast()
  let entry,settle=0
  const dj = track ? null : longboard(city.nav)
  let drawDJ
  const hunt = track ? null : gooseGame(group, player, garage, actions.lawn, flash)
  const birds = hunt?.game
  const onFoot=()=>enabled&&!garage.on&&!city.landmark?.below&&birds.state==='idle'
  const cafe=track?null:canteen(group,shadows,renderer,player,onFoot,flash)
  const drawBirds = birds ? birdsView(group, shadows, mobile) : null
  const course = track ? courseView(city, track, player, flash, actions.reset, shadows) : null
  const cards = track
    ? null
    : plaques(city.nav, mobile, () => onFoot() && !cafe.visible && player().playing)
  const ui = cycleUI(() => enabled && player().playing, ride, chime,radio,tune)
  function tune(reverse=false){
    if(entry?.active)return true
    if(!(run?.vehicle||garage?.current)?.motor)return false
    radio.tune(reverse)
    return true
  }
  useMovingShadows((pass, x, z) => shadows.project(pass, x, z, enabled))
  function refresh(force = false) {
    const { x, z, air } = player()
    const vehicles = run?.garage || garage
    const v = run?.vehicle || garage?.current
    const hint = enabled && !run?.freeze && !air && vehicles ? vehicles.action(x, z) : ''
    radio.setActive(enabled&&!!v?.motor&&!entry?.active)
    if (v?.motor && !cabin) cabin = cockpit(renderer,radio)
    if (v && !v.motor && !cycle) cycle = cycleModel(group, renderer)
    ui.refresh(enabled, v, track, hint, force)
  }
  function setActive(value, s = null) {
    run = s
    course?.show(s)
    enabled = value
    if (!value) {
      entry?.cancel()
      hunt?.cancel()
      cards?.clear()
    }
    refresh(true)
  }
  function stop() {
    ui.stop()
    radio.clear()
    if (!track) garage.current?.stop()
  }
  function arrive(x, z, yaw = 0) {
    entry?.cancel()
    settle=0
    if(Math.hypot(x-5.6,z+71.91)<.05)dj?.reset(true)
    hunt?.cancel()
    cards?.clear()
    if (garage.on && previous) garage.reset(previous.x, previous.z, previous.yaw)
    road.arrive(x, z)
    // Direct visits to the garage start within reach of a car. Prepare
    // its wheel, dashboard and shaders before the player presses Drive.
    if (!cabin && city.landmark.below && garage.action(x,z)==='car') {
      cabin=cockpit(renderer,radio)
      cabin.prepare()
    }
    refresh()
  }
  function ride() {
    if(entry?.active){entry.finish();return}
    if (run) {
      actions.use()
      return
    }
    const p = player()
    if (p.air) return
    const target=garage.on?null:garage.target(p.x,p.z)
    const occupied=target?.dir&&!target.manual
    const side=target?.dir?Math.sign((p.x-target.x)*target.cos-(p.z-target.z)*target.sin)||1:1
    if (!garage.use(p)) {
      if (garage.motor && Math.abs(garage.current.v) > (garage.current.freeDrive ? 1.1 : 3.1))
        flash(t('先刹停再下车', 'Brake before getting out'), 1.31)
      else if (garage.on) flash(t('找个空位再下车', 'Find room to get off'), 1.31)
      else if (!garage.on)
        flash(city.landmark.below ? t('走到车旁再上车', 'Move closer to a car') :
          t('走近停放的自行车或街上的汽车', 'Move closer to a parked bicycle or a car'), 1.4)
      return
    }
    level(p, garage.current)
    cards?.clear()
    if(garage.motor&&!garage.current.p1&&!city.landmark.below&&!garage.current.car.onRamp&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      entry??=switchSeats(group,shadows,()=>enabled&&player().playing,rideHint)
      entry.start(target,occupied,side)
      flash('',0)
      refresh()
      return
    }
    rideHint()
  }
  function rideHint(){
    settle=garage.motor&&!matchMedia('(prefers-reduced-motion: reduce)').matches?.39:0
    refresh()
    flash(
      garage.current?.freeDrive
        ? mobile
          ? t('推摇杆前进或倒车 · 按住刹车停车', 'Push to drive · Pull back to reverse · Hold Brake')
          : t('W 前进 · 按住 S 倒车 · 空格刹车 · A D 转向', 'W drive · Hold S to reverse · Space brake · A D steer')
        : garage.on
        ? garage.motor
          ? mobile
            ? t('按住油门，摇杆左右转向', 'Hold Gas and steer with the stick')
            : t('W 油门 · A D 转向 · S 刹车 · Q 换台', 'W gas · A D steer · S brake · Q radio')
          : mobile
            ? t('推摇杆骑车，按住刹车减速', 'Pedal and steer with the stick · Hold Brake')
            : t('W 蹬车 · A D 转向 · S 刹车 · E 车铃', 'W pedal · A D steer · S brake · E bell')
        : t('已下车', 'Back on foot'),
      2.41,
    )
    if (garage.on && !garage.motor) ding()
    else fx('step')
  }
  function chime() {
    if (run) {
      actions.bell()
      return
    }
    if (garage.current?.ringBell()) {
      if (garage.current.turning) fx('step')
      else if (garage.motor) honk(0.73)
      else ding()
    } else if (garage.current?.blocked) flash(t('空间太窄，找空位掉头', 'Find room to turn around'), 1.2)
  }
  function input(k) {
    if(entry?.active&&(k==='KeyE'||k==='Space'))return true
    if(cafe?.input(k))return true
    if (k === 'KeyI') return cards?.toggle()
    if (hunt?.input(k)) return true
    if (k === 'KeyB') ride()
    else if (k === 'KeyE' && garage.on) chime()
    else return false
    return true
  }
  function step(dt, x, z, yaw, r, f, wants, brake) {
    settle=Math.max(0,settle-dt)
    garage.step(dt)
    const v = garage.current
    if(city.landmark.below&&birds.state!=='idle')hunt.cancel()
    if(!city.landmark.enclosed){
      road.step(dt, x, z, garage.ring > 0.12, garage.on)
      dj.step(dt,x,z,!garage.motor&&garage.ring>.12)
      birds.step(dt, x, z, garage.on)
    }
    if(!city.landmark.below||v)sounds(dt, x, z, road.cars, v || garage)
    cafe.step(dt)
    entry?.step(dt)
    if(entry?.active)return {x,z,yaw}
    if (v) return v.step(dt, x, z, yaw, r, f, wants, brake || ui.braking)
  }
  function draw(camera, x, z, yaw, economy, countdown = 0,dt=1/60) {
    const enclosed=city.landmark?.enclosed
    const entered=enclosed&&!previous?.enclosed
    previous = { x, z, yaw, enclosed }
    const motor=!!(run?.vehicle||garage?.current)?.motor&&!entry?.active
    if(enabled&&player().playing)radio.tick(dt,motor,x,z,yaw,dj)
    else radio.clear()
    if(enclosed){
      // A map visit can skip the entrance entirely. Clear any outdoor
      // activity prompt before suspending the street scene.
      if(entered){
        hunt.draw(x,z,yaw)
        cafe.update()
      }
      refresh()
      return
    }
    drawCars(
      camera.position.x,
      camera.position.z,
      entry?.active?-camera.rotation.y:yaw,
      economy,
      run?.road || road,
      entry?.active?null:run?.vehicle || garage?.current,
      !!entry?.active,
    )
    drawParking?.(run?.garage || garage, x, z)
    drawBirds?.(birds, x, z, economy)
    hunt?.draw(x, z, yaw)
    if(dj){
      entry?.draw()
      cafe.draw(x,z,dj.time)
      if(!drawDJ&&Math.hypot(dj.board.x-x,dj.board.z-z)<131)drawDJ=parade(group,shadows,enamel())
      drawDJ?.(dj,x,z,economy)
    }
    if (run) {
      for (const p of run.people) {
        if (Math.abs(p.x - x) < 135 && Math.abs(p.z - z) < 135) p.h = grade(city.nav, p.x, p.z)
      }
      course.update(x, z, yaw, countdown)
    }
    refresh()
  }
  function rider(aspect, yaw, pitch, time, look, pose) {
    if(entry?.active)return
    const v = run?.vehicle || garage?.current
    if (v?.motor) cabin.view(v, aspect, yaw, pitch, time, look, pose)
    else if (v) cycle.view(v, aspect, yaw, pitch, time)
  }
  function free(ax, az, x, z) {
    if(!city.landmark.free(ax,az,x,z,garage.on&&!garage.current.freeDrive))return false
    return city.landmark.below||road.free(ax,az,x,z)&&garage.clear(ax,az,x,z)&&dj.free(ax,az,x,z)
  }
  function dispose() {
    entry?.dispose()
    radio.clear()
    useMovingShadows(null)
    shadows.dispose()
    course?.dispose()
    cards?.dispose()
    cafe?.dispose()
    hunt?.dispose()
    ui.dispose()
    cycle?.dispose()
    cabin?.dispose()
  }
  return {
    get settle(){return settle/.39},
    get boarding(){return entry?.active?entry:null},
    tune,radio,dj,meal:cafe?.lunch,held:cafe?.held,
    get speedFactor(){return cafe?.lunch.energy>0&&onFoot()?1.2:1},
    setActive,
    cards,
    stop,
    step,
    hunt,
    draw,
    free,
    arrive,
    road,
    garage,
    birds,
    input,
    rider,
    dispose,
    pulse(dt) {
      course?.pulse(dt)
    },
    get vehicle() {
      return run?.vehicle || garage?.current
    },
    get braking() {
      return ui.braking
    },
  }
}
