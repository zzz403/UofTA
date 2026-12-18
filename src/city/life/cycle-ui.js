import { t, language } from '../../language.js'
import { bindAction, guardPlaySurface } from '../../touch.js'
const bike =
  '<circle cx="5.5" cy="16.5" r="4"/><circle cx="18.5" cy="16.5" r="4"/><path d="m5.5 16.5 4-8h6l-4 8h-6m6 0L8 5.5H6m12.5 11-4-12H18"/>'
const car = '<path d="M3 11 6 5h12l3 6v8h-3v-3H6v3H3ZM3 11h18M6 14h2m8 0h2"/>'
const bell = '<path d="M5 11a7 7 0 0 1 14 0v3l2 3H3l2-3v-3ZM9 20q3 3 6 0M3 4 1 7m20-3 2 3"/>'
const pivot = '<path d="M19 20V9a7 7 0 0 0-14 0v7m-4-4 4 5 5-5"/>'
const brake = '<circle cx="12" cy="12" r="8.5"/><path d="M9 8v8m6-8v8" stroke-width="3"/>'
const radioDial = '<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M4 7 19 1M6 12h5m-5 4h5"/><circle cx="16.5" cy="14" r="3"/>'
const style = `
#bike-panel{position:absolute;right:var(--pad);bottom:4.5vh;display:flex;align-items:center;gap:9px}
#bike-panel button{min-height:46px;padding:0 12px;border-radius:28px;gap:7px;font-weight:650;font-size:15px;
  border:1px solid #fff7;background:linear-gradient(125deg,#0b202ceb,#12252acc);color:#fffef4;
  touch-action:none;box-shadow:0 2px 8px #040a1126}
#bike-panel kbd{margin:0;border-color:#fff6;background:#ffffff0c;min-width:23px}
#bike-panel #brake{display:none}
#bike-panel button:hover,#bike-panel button:focus-visible,#bike-panel #cycle[aria-pressed=true]{background:var(--acid);color:#122029;border-color:var(--acid)}
#bike-panel #cycle[aria-pressed=true] kbd,#bike-panel button:hover kbd{border-color:#0b202c80}
#bike-panel button:active{transform:scale(.94)}
#bike-panel svg{width:23px;height:23px;stroke-width:1.7}
#bike-panel span{line-height:1}
#hud.near-ride #bike-panel{right:50%;transform:translateX(50%);bottom:15.5vh}
#hud.near-ride #cycle{background:#e7ff49;color:#0c1821;box-shadow:0 3px 17px #0c181f4a}
#hud.near-ride #cycle kbd{border-color:#14232d99}
#hud.riding #callHint,#hud.riding #stamina,#hud.riding #jump,#hud.riding #excuse{display:none}
@media(pointer:coarse){
  #hud.near-ride #bike-panel{transform:none}
  #hud.near-ride #cycle{right:calc(var(--touch-right) + 75px);bottom:calc(var(--excuse-bottom) - 9px);text-shadow:none}
}

#hud.riding #hints{bottom:4.6vh;left:var(--pad);transform:none;font-size:13px;gap:12px}
#hud.riding #notice{top:59%}
#reverse-camera{position:absolute;left:50%;top:16vh;transform:translateX(-50%);
 color:#ffe7ac;font-size:14px;letter-spacing:.05em;font-weight:650;
 text-shadow:none;background:#071521d9;border-radius:7px;padding:7px 13px}
#tuning{position:absolute;left:var(--pad);bottom:14vh;background:linear-gradient(104deg,#071624f5,#101c27dc);
 padding:10px 18px 11px 16px;display:flex;align-items:center;gap:13px;color:#fff;border-left:3px solid var(--fm);
 text-shadow:none;pointer-events:none;box-shadow:0 5px 14px #09152230;max-width:70vw;border-radius:2px 8px 8px 2px}
#tuning i{display:block;width:40px;height:40px;border-radius:50%;background:repeating-radial-gradient(#0d1821 0 2px,#3e4549 2px 3px);
 outline:1px solid #ffffff2e;position:relative;flex-shrink:0}
#tuning i:before{content:'';position:absolute;inset:28%;border-radius:50%;background:radial-gradient(#19232d 0 12%,var(--fm) 14%)}
#tuning b,#tuning span{display:block;line-height:1.3}
#tuning b{font-weight:800;color:var(--fm);font-size:16px;letter-spacing:.05em}
#tuning span{font-size:13px;font-weight:550}
#bike-panel #tuner{position:relative;color:var(--fm);overflow:hidden}
#bike-panel #tuner:hover{color:#10242c}
@media(pointer:coarse){
 #hud #bike-panel #tuner{position:absolute;right:var(--touch-right);bottom:calc(var(--excuse-bottom) + 76px)}
 #hud #bike-panel #tuner:hover{background:#10242ccd;color:var(--fm)}
 #hud #bike-panel #tuner:active{background:var(--fm);color:#10242c}
 #hud #tuning{bottom:auto;top:17vh;max-width:calc(100vw - 2 * var(--pad));padding:7px 12px;gap:9px}
 #hud #tuning i{width:30px;height:30px}
 #hud #tuning b{font-size:13px}
 #hud #tuning span{font-size:11px}
}
@media(pointer:coarse) and (max-height:600px){
 #hud #bike-panel #tuner{right:calc(var(--touch-right) + 147px);bottom:calc(var(--jump-bottom) + 60px);width:54px;height:54px}
 #hud #tuning{top:auto;bottom:11px;left:50%;transform:translateX(-50%);width:max-content;max-width:39vw}
}
@media (max-width:1150px){
  #hud.riding #hints{bottom:13vh}
  #bike-panel{bottom:3vh}
}
@media (max-width:860px){
  #hud.riding #hints{display:none}
  #hints.hideable{bottom:14vh}
}
@media (pointer:coarse){
  #bike-panel{display:block;position:static}
  #bike-panel kbd{display:none}
  #bike-panel button,#bike-panel #brake{display:flex;position:absolute;right:var(--touch-right);bottom:var(--jump-bottom);
    border-radius:50%;width:64px;height:64px;gap:3px;padding:0;flex-flow:column;line-height:1.04;background:#10242caa;
    font-size:12px;text-shadow:0 1px 2px #0006;border-color:#fffa}
  #bike-panel #cycle[aria-pressed=true]{bottom:var(--excuse-bottom);text-shadow:none}
  #bike-panel #ring{bottom:calc(var(--excuse-bottom) - 5px);right:calc(var(--touch-right) + 80px);width:56px;height:56px}
  #bike-panel #brake:active{background:var(--acid);color:#172127}
  #bike-panel #cycle svg{width:26px;height:26px}
  #hud.riding #notice{top:auto}
}
@media(pointer:coarse) and (min-aspect-ratio:1/1){
  #hud.riding #notice{top:58%;width:max-content;max-width:50vw;white-space:normal;text-align:center}
}
@media(pointer:coarse) and (max-height:420px){
  #bike-panel button,#bike-panel #brake{width:58px;height:58px}
  #bike-panel #cycle[aria-pressed=true]{bottom:calc(var(--jump-bottom) + 66px)}
  #bike-panel #ring{bottom:calc(var(--jump-bottom) + 58px);width:52px;height:52px}
}
`
export function cycleUI(enabled, ride, chime, radio, tune) {
  const $ = (id) => document.getElementById(id)
  const panel = document.createElement('div')
  panel.id = 'bike-panel'
  const css = document.createElement('style')
  css.textContent = style
  document.head.append(css)
  $('hud').append(panel)
  function button(id, path, key) {
    const b = document.createElement('button')
    b.id = id
    b.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg><span></span><kbd>' + key + '</kbd>'
    panel.append(b)
    return b
  }
  const tuner = button('tuner', radioDial, 'Q'),
    ring = button('ring', bell, 'E'),
    toggle = button('cycle', bike, 'B'),
    slow = button('brake', brake, 'S')
  const broadcast=document.createElement('div')
  broadcast.id='tuning'
  broadcast.setAttribute('role','status')
  broadcast.hidden=true
  broadcast.innerHTML='<i></i><div><b></b><span></span></div>'
  $('hud').append(broadcast)
  const rear = document.createElement('div')
  rear.id = 'reverse-camera'
  rear.hidden = true
  $('hud').append(rear)
  bindAction(tuner,()=>{if(enabled())tune()})
  let previousFM
  function fm(motor){
    tuner.hidden=!motor
    broadcast.hidden=!motor||radio.info<=0
    if(!motor)return
    const key=radio.display+language+radio.id
    if(key===previousFM)return
    previousFM=key
    const s=radio.station
    broadcast.style.setProperty('--fm',s.colour)
    tuner.style.setProperty('--fm',s.colour)
    write(tuner,t('换台','Radio'))
    tuner.title=t('切换车载电台','Change radio station')+' · '+radio.display
    const title=radio.muted?t('音乐已静音','Music muted'):radio.signal?'FM '+s.freq+'   /   '+s.name:t('电台已关闭','Radio off')
    tuner.setAttribute('aria-label',tuner.title)
    broadcast.querySelector('b').textContent=title
    broadcast.querySelector('span').textContent=radio.muted?t('用顶部音符按钮打开音乐','Use the music control to unmute'):radio.signal?s.genre+'  ·  '+s.title:t('只留引擎和街道声','Engine and street sounds only')
    if(!broadcast.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      broadcast.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:185})
  }
  guardPlaySurface(panel, enabled)
  bindAction(toggle, () => {
    if (enabled()) ride()
  })
  bindAction(ring, () => {
    if (enabled()) chime()
  })
  let held = null
  slow.onpointerdown = (e) => {
    if (!enabled() || held !== null) return
    e.preventDefault()
    held = e.pointerId
    slow.setPointerCapture(held)
  }
  slow.onpointercancel =
    slow.onpointerup =
    slow.onlostpointercapture =
      (e) => {
        if (e.pointerId === held) held = null
      }
  const write = (b, s) => {
    b.querySelector('span').textContent = s
    b.title = s
  }
  let last = ''
  function refresh(active, vehicle, track, action, force = false) {
    const motor = !!vehicle?.motor,
      on = !!vehicle
    const freeDrive = !!vehicle?.freeDrive, reverse = !!vehicle?.rear
    const canTurn = motor && !vehicle.exam && Math.abs(vehicle.v) <= (freeDrive ? 1.1 : 3.1)
    fm(active&&motor)
    const key = [language, active, motor, on, track?.id, action, canTurn, freeDrive, reverse].join('/')
    if (!force && last === key) return
    last = key
    const trial = !!track
    const hud = $('hud')
    hud.classList.toggle('riding', active && on)
    hud.classList.toggle('near-ride', active && !on && !!action)
    panel.hidden = !active || (!action && !on)
    rear.hidden = !active || !reverse
    if (reverse) rear.textContent = t('R　倒车后视','R　Rear view')
    toggle.hidden = !action
    if (!active || !on) held = null
    if (!active) return
    $('jump').hidden = on
    if (trial) {
      for (const id of ['excuse', 'callHint', 'stamina']) $(id).hidden = on
    }
    toggle.setAttribute('aria-pressed', String(on))
    toggle.querySelector('svg').innerHTML = motor || action === 'car' ? car : bike
    write(toggle, on ? t('下车', 'Exit') : action === 'car' ? t('上车', 'Drive') : t('骑车', 'Ride'))
    ring.querySelector('svg').innerHTML = canTurn ? pivot : bell
    write(ring, canTurn ? t('掉头', 'Turn') : motor ? t('鸣笛', 'Horn') : t('车铃', 'Bell'))
    write(slow, t('刹车', 'Brake'))
    ring.hidden = slow.hidden = !on
    $('sprint').textContent = motor
      ? t('油门', 'Gas')
      : on
        ? t('加速', 'Boost')
        : trial
          ? t('冲刺', 'Sprint')
          : t('跑步', 'Run')
    const extra = trial ? [['R', t('重置', 'Reset')]] : [['M', t('地图', 'Map')]]
    $('hints').innerHTML = (
      on
        ? [
            ['W', motor ? t('油门', 'Gas') : t('蹬车', 'Pedal')],
            ['A D', t('转向', 'Steer')],
            ['S', freeDrive ? t('倒车', 'Reverse') : t('刹车', 'Brake')],
            freeDrive ? [t('空格','Space'), t('刹车', 'Brake')] : ['Shift', t('加速', 'Boost')],
            ...extra,
          ]
        : [
            ['WASD', trial ? t('移动', 'Move') : t('行走', 'Walk')],
            ['Shift', trial ? t('冲刺', 'Sprint') : t('跑步', 'Run')],
            [t('空格', 'Space'), t('跳跃', 'Jump')],
            ...(trial ? [] : extra),
            ['P', t('暂停', 'Pause')],
          ]
    )
      .map(([k, s]) => '<span><kbd>' + k + '</kbd> ' + s + '</span>')
      .join('')
  }
  return {
    refresh,
    dispose() {
      panel.remove()
      broadcast.remove()
      rear.remove()
      css.remove()
    },
    get braking() {
      return held !== null
    },
    stop() {
      held = null
    },
  }
}
