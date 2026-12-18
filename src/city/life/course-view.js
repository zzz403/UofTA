import { guide, startCue, turnBearing } from '../../course-guide.js'
import { turnWindow } from './driving.js'
import { trackArt } from './road-art.js'
import { t } from '../../language.js'
import { bindAction } from '../../touch.js'
import {
  PASS,
  PICKUP,
  BOARD,
  PARK,
  BELL,
  RETURN,
  IMPACT,
  SKID,
  CLEAN,
  DENIED,
  PIVOT,
  TIGHT,
} from '../../trials.js'
import { fx, play } from '../../sound.js'
import { ding, honk, soundscape } from './soundscape.js'

const skin = `
#run-panel{position:absolute;inset:0;--on:#fffef9;--paper:#081521;--glass:#0b1725df;text-shadow:none}
#dash-progress{position:absolute;top:max(4.35vh,env(safe-area-inset-top));left:var(--pad);padding:11px 17px 12px;
  min-width:180px;border-left:4px solid var(--tone);color:var(--on);background:linear-gradient(120deg,var(--glass),#051320ad);
  font-variant-numeric:tabular-nums;display:grid;grid-template-columns:auto 1fr;align-items:end;gap:7px 14px}
#dash-progress label,#run-sections{grid-column:1/-1}
#dash-progress label{font-size:14px;font-weight:680;color:var(--tone);line-height:1.3}
#run-watch{font:400 44px/1 Anton,sans-serif;color:var(--on);letter-spacing:.01em;transform:skew(-8deg)}
#run-numbers {text-align:right;font-weight:660;line-height:1.25;font-size:13px;white-space:pre-line}
#run-sections{height:4px;display:flex;gap:3px}
#run-sections i{background:#f9faff54;flex:1}
#run-sections .done{background:var(--tone)}
#run-sections .next{background:white}
#run-bearing{display:flex;gap:10px;align-items:center;position:absolute;top:5vh;left:50%;transform:translateX(-50%);font-weight:700;color:white;letter-spacing:.012em;
  background:var(--glass);padding:7px 17px 7px 9px;border-radius:25px;font-size:16px}
#run-bearing svg{box-sizing:content-box;width:21px;height:21px;padding:4px;background:var(--tone);border-radius:50%;stroke-width:2.6;stroke:var(--paper);fill:var(--paper)}
#run-compass {position:absolute;left:var(--pad);top:calc(5vh + 132px);width:118px;height:118px;filter:drop-shadow(0 2px 5px #0410205c)}
#run-compass svg{width:100%;height:100%;overflow:hidden;border-radius:50%;background:#081726cc;stroke:none;outline:1px solid #ffffff78}
#run-compass path{fill:none;stroke:var(--tone);stroke-width:2.6}
#run-compass polygon{fill:#fffde6;stroke:#081b29;stroke-width:1.7}
#run-compass circle{fill:var(--tone);stroke-width:2;stroke:#08111c}
#prev-gate{position:absolute;right:var(--pad);top:calc(4.35vh + 58px);font-size:14px;padding:8px 13px;min-height:40px;background:#071728bf;color:#fffdf3;border-radius:25px;font-weight:680;border:1px solid #fff6;touch-action:none}
#prev-gate svg{width:19px;height:19px}
#prev-gate:hover{color:var(--tone)}
#run-count{position:absolute;top:39%;left:50%;transform:translate(-50%,-50%) skewX(-11deg);
  font:400 min(23vh,27vw) Anton;color:var(--tone);text-shadow:0 .045em .01em #051621,0 0 .18em #05162160;line-height:1}
#run-jet{position:absolute;top:calc(5vh + 56px);left:50%;transform:translateX(-50%) skewX(-10deg);font-size:16px;font-weight:850;
 background:var(--tone);color:#061825;white-space:nowrap;padding:.13em .72em;letter-spacing:.035em}
#run-panel.near-edge{box-shadow:inset 0 0 12vh -1vh #ff6e2440}
#run-panel.accel{box-shadow:inset 0 0 12vh -5vh var(--tone)}
@media(max-width:901px){
  #dash-progress{min-width:146px;padding:9px 12px;gap:6px 10px}
  #dash-progress label{font-size:13px}
  #run-watch{font-size:35px}
  #run-numbers{font-size:12px}
  #run-compass{width:95px;height:95px;top:calc(5vh + 107px)}
}
@media(pointer:coarse){
  #prev-gate{font-size:12px;gap:4px}
  #prev-gate kbd{display:none}
}
@media(max-height:520px){
  #dash-progress{top:calc(2vh + 5px);padding:6px 10px;min-width:131px;gap:4px 8px}
  #dash-progress label{font-size:12px}
  #run-watch{font-size:30px}
  #run-numbers{font-size:11px}
  #run-compass{height:68px;width:68px;top:calc(2vh + 92px)}
  #run-bearing{top:3vh;font-size:13px;padding:4px 11px 4px 5px;gap:7px}
  #run-jet{top:calc(3vh + 45px);font-size:13px}
  #prev-gate{min-height:34px;top:calc(3vh + 50px)}
}
#run-bearing{white-space:nowrap}
#run-metres{display:inline-block;min-width:3.1ch;text-align:right;font-variant-numeric:tabular-nums}
#run-arc{display:none;vertical-align:middle;overflow:hidden;border-radius:3px;width:5ch;height:4px;background:#ffffff45}
#run-arc i{display:block;width:100%;height:100%;background:var(--tone);transform-origin:left}
#run-range.bend #run-value{display:none}
#run-range.bend #run-arc{display:inline-block}
#run-panel.finals.departing #run-count{top:67%;font-size:min(15vh,23vw)}
#run-panel.finals.departing :is(#run-compass,#run-bearing svg,#prev-gate,#run-range){display:none}
#run-panel.finals.departing #run-bearing{left:50%;font-size:clamp(12px,1.1vw,17px);padding:.64em 1em;border-radius:3px;letter-spacing:.04em;border-bottom:2px solid var(--tone)}
@media(max-width:660px) and (min-height:521px){#run-panel.finals #run-bearing{left:57%;font-size:13px}#run-panel.finals #run-jet{left:57%;font-size:12px}}
@media(max-height:345px){#run-compass{display:none}}
@media(max-width:660px) and (min-height:521px){
  #run-panel{--roof:max(14px,env(safe-area-inset-top))}
  #dash-progress{top:var(--roof);min-width:124px;padding:7px 10px;left:4vw;gap:4px 7px;border-left-width:3px}
  #dash-progress label{font-size:12px}
  #run-watch{font-size:30px}
  #run-numbers{font-size:11px}
  #run-bearing{top:calc(var(--roof) + 98px);font-size:14px;gap:7px;padding:5px 11px 5px 5px;white-space:nowrap}
  #run-bearing svg{width:18px;height:18px}
  #run-jet{top:calc(var(--roof) + 143px);font-size:13px}
  #run-compass{width:75px;height:75px;top:calc(var(--roof) + 99px);left:4vw}
  #prev-gate{top:calc(var(--roof) + 51px);right:4.5vw;min-height:34px;padding:5px 10px}
}
@media(max-width:460px) {
 body:has(#run-panel:not([hidden])) #evening{display:none}
 body:has(#run-panel:not([hidden])) nav{gap:0}
}
@media(max-width:360px){body:has(#run-panel:not([hidden])) #full{display:none}}
`
const arrow = '<svg viewBox="0 0 24 24"><path d="M12 4 4.5 20 12 16 19.5 20Z"/></svg>'

export function courseView(city, track, player, flash, reset, shadows) {
  const draw = trackArt(city.root, city.nav, track, shadows)
  const root = document.createElement('div')
  root.id = 'run-panel'
  root.hidden = true
  root.style.setProperty('--tone', track.colour)
  root.innerHTML = `<style>${skin}</style>
    <div id="dash-progress"><label></label><b id="run-watch"></b><span id="run-numbers"></span><div id="run-sections"></div></div>
    <div id="run-compass"><svg viewBox="-48 -48 96 96"><g><path/><circle r="4.3"/></g><polygon points="0,-10 7,8 0,5 -7,8"/></svg></div>
    <div id="run-bearing">${arrow}<span><span id="run-destination"></span><span id="run-range"> · <span id="run-value"><span id="run-metres"></span> m</span><span id="run-arc" aria-hidden="true"><i></i></span></span></span></div>
    <button id="prev-gate"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 1 3 6M4 5v7h7"/></svg><span></span><kbd>R</kbd></button>
    <div id="run-count"></div><strong id="run-jet"></strong>`
  const el = (s) => root.querySelector(s)
  document.getElementById('hud').append(root)
  const segments = track.gates.map(() => el('#run-sections').appendChild(document.createElement('i')))
  const route = el('#run-compass g'),
    next = el('#run-compass circle')
  const unit = 0.594
  const [a, b] = track.path[0]
  const pair = ([x, z]) => [(x - a) * unit, (z - b) * unit]
  el('#run-compass path').setAttribute('d', 'M' + track.path.map(pair).join(' L'))
  const bearing = el('#run-bearing svg'),
    range = el('#run-range'),
    arc = el('#run-arc i'),
    tag = el('#run-destination'),
    metres = el('#run-metres'),
    jet = el('#run-jet'),
    count = el('#run-count')
  const status = el('#run-numbers'),
    clock = el('#run-watch')
  const roadSound = soundscape()
  el('#run-compass').hidden = track.open
  root.classList.toggle('finals', !!track.exam)
  const isTouch = matchMedia('(pointer:coarse)').matches
  let previous,
    shown,
    lastEdge = -5,
    run
  function show(r) {
    root.hidden = !r
    if (run !== r) {
      previous = -1
      shown = null
      lastEdge = -5
    }
    run = r
    if (!r) return
    el('#dash-progress label').textContent = t(...track.name)
    el('#prev-gate span').textContent = t('重置 +2 秒', 'Reset +2 s')
  }
  bindAction(el('#prev-gate'), () => {
    if (player().playing) reset()
  })
  function pulse(dt) {
    const e = run.events
    if (e & BELL) run.vehicle?.motor ? honk(0.72) : ding()
    if (e & PARK) {
      fx('clear')
      flash(t('到了！跑到考试中心门口', 'Parked! Run to the exam doors'), 1.7)
    } else if (e & BOARD && !(e & RETURN)) {
      if (run.vehicle && !run.vehicle.motor) ding()
      else fx('step')
      if (run.vehicle?.motor)
        flash(
          isTouch
            ? t('按住油门，摇杆左右转向', 'Hold Gas and steer with the stick')
            : t('W 油门 · A D 转向 · S 刹车 · B 下车', 'W gas · A D steer · S brake · B exit'),
          1.8,
        )
    }
    if (e & DENIED)
      flash(
        run.vehicle?.motor && Math.abs(run.vehicle.v) > 3.1
          ? t('先刹停再下车', 'Brake before getting out')
          : t('找个空位再下车', 'Find room to get off'),
        1.15,
      )
    if (e & TIGHT) flash(t('空间太窄，找空位掉头', 'Find room to turn around'), 1.24)
    if (e & PIVOT) play(259, 0.27, 0.073, 0, 387, 'triangle')
    if (e & IMPACT) {
      play(119, 0.277, 0.172, 0, 36, 'noise')
      flash(t('撞到了，向侧面绕开', 'Blocked · Steer around'), 0.94)
    }
    if (e & SKID) {
      play(880, 0.46, 0.093, 0, 144, 'noise')
      flash(t('入弯太快！提前刹车', 'Too fast! Brake before the turn'), 1.41)
    }
    if (e & CLEAN) flash(t('漂亮过弯！', 'Clean turn!'), 1.08)
    if (e & RETURN) flash(t('已重置　+2 秒', 'Reset · +2 s'), 1.29)
    if (e & (PICKUP | CLEAN)) {
      const f = 647
      play(f, 0.193, 0.112, 0, f * 1.29)
      play(f * 1.49, 0.324, 0.081, 0.067, f * 1.78)
      play(400, 0.39, 0.091, 0, 1900, 'noise')
    }
    if (e & PASS) play(763, 0.26, 0.085, 0, 924)
    if (run.timer <= 7 && run.tick % track.rate === 0) fx('tick')
    if (run.road) roadSound(dt, run.x, run.z, run.road.cars, run.vehicle || { on: false })
  }
  function update(x, z, yaw, seconds) {
    if (!run || run.state !== 'run') return
    const hint = guide(run, x, z)
    const { gate, boost, timer, elapsed } = run
    const motor = run.vehicle?.motor
    draw(run, hint, yaw, elapsed - seconds)
    const { count: pre, departing } = startCue(track, seconds, elapsed)
    if (pre !== shown) {
      if (pre === 'GO') play(932, 0.252, 0.129, 0, 1397)
      else if (pre) play(618, 0.152, 0.12)
      count.textContent = pre
      shown = pre
    }
    const clockTime = timer.toFixed(1)
    if (clock.textContent !== clockTime) clock.textContent = clockTime
    clock.style.color = timer <= 7 ? '#ff9a6b' : ''
    const key = gate
    if (key !== previous) {
      previous = key
      for (const [i, s] of segments.entries()) s.className = i < gate ? 'done' : i === gate ? 'next' : ''
      const aim = track.path[track.gates[gate] ?? track.gates.at(-1)]
      const [u, v] = pair(aim)
      next.setAttribute('cx', u)
      next.setAttribute('cy', v)
    }
    if (track.open) {
      segments[0].style.background = track.colour
      segments[0].style.transformOrigin = 'left'
      segments[0].style.transform = 'scaleX(' + Math.max(0, 1 - hint.remaining / track.metres) + ')'
    }
    const [u, v] = pair([x, z])
    route.setAttribute('transform', 'rotate(' + (-yaw * 180) / Math.PI + ') translate(' + -u + ' ' + -v + ')')
    const forward = Math.atan2(hint.dx - x, z - hint.dz) - yaw
    const distance = hint.gateDistance,
      turn = hint.turn
    const label = turn
      ? turn.name
      : track.open
        ? t('终点', 'Finish')
        : motor
          ? t('刹停区', 'Drop-off')
          : t('考试中心', 'Exam Centre')
    const turning = !!turn && distance === 0
    range.classList.toggle('bend', turning)
    const angle = turn && distance < 98 ? turnBearing(turn, yaw) : forward
    if (turning) arc.style.transform = 'scaleX(' + ((run.driver.at-turn.start)/(turn.end-turn.start)) + ')'
    bearing.style.transform = 'rotate(' + angle + 'rad)'
    root.classList.toggle('departing', departing)
    const text = departing
      ? t('杰克曼儿童研究所   ·   复习结束', 'Jackman Institute   ·   Study session over')
      : label
    if (tag.textContent !== text) tag.textContent = text
    if (metres.textContent !== String(distance)) metres.textContent = distance
    const stats = track.open
      ? t('终点', 'Finish') + '\nRobarts'
      : t('剩余', 'Left') + '\n' + hint.remaining + ' m'
    if (status.textContent !== stats) status.textContent = stats
    el('#prev-gate').hidden = !!(track.exam && !motor)
    let call = run.freeze
      ? t('重置中', 'Resetting') + ' ' + (run.freeze / track.rate).toFixed(1) + ' s'
      : boost > 0
        ? t('加速！', 'BOOST')
        : ''
    if (!run.freeze && track.exam && motor) {
      if (turn) {
        if (distance <= 52 && run.speed > 12.5 && !run.driver.entered)
          call = t('刹车 · 45 km/h 以下', 'Brake · Under 45 km/h')
        if (distance <= turnWindow(run.driver.v) && !run.driver.committed)
          call =
            turn.sign > 0
              ? isTouch
                ? t('摇杆向右', 'Steer right')
                : t('D 右转', 'D · Turn right')
              : isTouch
                ? t('摇杆向左', 'Steer left')
                : t('A 左转', 'A · Turn left')
      } else if (distance < 47) call = t('在橙色区域刹停', 'Brake inside the orange zone')
    }
    jet.hidden = !call
    if (call && jet.textContent !== call) jet.textContent = call
    const limit = hint.edge < 0.79
    root.classList.toggle('near-edge', limit)
    root.classList.toggle('accel', !limit && boost > 0.7)
    if (limit && elapsed - lastEdge > 3.11) {
      lastEdge = elapsed
      flash(t('赛道边界', 'Street boundary'), 0.92)
    }
  }
  return {
    show,
    pulse,
    update,
    dispose() {
      root.remove()
    },
  }
}
