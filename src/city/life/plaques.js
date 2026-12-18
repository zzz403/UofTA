import { Vector3 } from 'three'
import { t, language } from '../../language.js'
import { bindAction, guardPlaySurface } from '../../touch.js'
import { guidebook } from '../notes.js'
import { campusCode } from '../places.js'
import { anchor, visible, sites } from './sightline.js'

const style = `
#facade-note{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:0;
  pointer-events:none;will-change:transform;--pin:#e7ff54;max-width:min(322px,88vw)}
#facade-note button{touch-action:none;display:flex;gap:0;flex-direction:column;
  color:#f8f9ef;border-radius:13px;background:linear-gradient(117deg,#102433ed,#11232ad9);
  border:1px solid #e2f2eb72;box-shadow:0 3px 14px #06151e42;min-height:40px;
  max-width:min(294px,73vw);padding:6px 9px;text-shadow:none;text-align:left}
#facade-note button:focus-visible{outline:2px solid var(--pin)}
#facade-note button[aria-expanded=true]{width:min(320px,88vw);max-width:none;
  padding:12px 15px 13px;background:linear-gradient(117deg,#102432fa,#14272af2);border-color:#e6f7efab}
#facade-note .identity{display:flex;align-items:center;gap:9px;width:100%;line-height:1.14}
#facade-note b{flex:none;min-width:28px;text-align:center;border-radius:6px;background:var(--pin);
 color:#112026;font-size:12px;font-weight:800;letter-spacing:.02em;padding:5px}
#facade-note strong{font:650 15px/1.14 var(--font);text-wrap:balance}
#facade-note em{font:600 13px/19px var(--font);border:1px solid #c4d9df84;border-radius:6px;
 width:20px;flex:none;text-align:center;margin-left:auto;color:#e4ecec}
#facade-note span.copy{width:100%;padding:9px 0 0;font-size:14px;
 line-height:1.45;font-weight:420;color:#edf2ed;text-wrap:pretty}
#facade-note .sub{align-self:flex-start;font-size:13px;line-height:1.22;color:#bacfce;margin:5px 0 0}
#facade-note .stem{width:1.5px;height:24px;background:linear-gradient(#fffc,var(--pin));position:relative;box-shadow:0 2px 3px #0004}
#facade-note .stem:after{content:'';position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);
 width:7px;height:7px;border:2px solid #13262e;border-radius:50%;background:var(--pin);box-shadow:0 0 0 3px #ffffff4a}
@media(pointer:coarse){
 #facade-note button{min-height:44px}
 #facade-note em{border-radius:50%;font-family:Georgia,serif;font-weight:700}
 #facade-note strong{font-size:14px}
 #facade-note .stem{height:17px}
}
@media(max-height:480px){
 #facade-note button[aria-expanded=true]{padding:8px 11px;width:min(379px,68vw)}
 #facade-note span.copy{padding-top:6px;font-size:13px;line-height:1.25}
 #facade-note .stem{height:13px}
}
`

export function plaques(nav, mobile, canPlay) {
  const landmarks = sites.map((p) => anchor(nav, p))
  const root = document.createElement('div')
  root.id = 'facade-note'
  root.innerHTML =
    '<style>' +
    style +
    '</style><button type="button" aria-expanded="false"><span class="identity"><b></b><strong></strong><em></em></span><span class="sub" hidden></span><span class="copy" hidden></span></button><span class="stem"></span>'
  root.hidden = true
  const hud = document.getElementById('hud'),
    bearing = document.getElementById('bearing')
  hud.append(root)
  const pick = (s) => root.querySelector(s)
  const stem = pick('.stem')
  const button = pick('button'),
    info = pick('.copy'),
    alt = pick('.sub'),
    hint = pick('em')
  const q = new Vector3()
  let selected = null,
    expanded = false,
    lang,
    dimX = 0,
    dimY = 0,
    width,
    height,
    screen = ''
  function fill() {
    const p = selected.p
    const note = guidebook.get(p.id)
    lang = language
    pick('b').textContent = campusCode(p)
    pick('strong').textContent = t(p.zh, p.en)
    hint.textContent = expanded ? '×' : mobile ? 'i' : 'I'
    info.textContent = t(note.zh, note.en)
    alt.textContent = p.en
    info.hidden = !expanded
    alt.hidden = !expanded || language !== 'zh'
    button.setAttribute('aria-expanded', String(expanded))
    button.setAttribute(
      'aria-label',
      t(p.zh, p.en) +
        ' · ' +
        (expanded ? t('收起', 'Close') : t('建筑介绍', 'Read more') + (mobile ? '' : ' (I)')),
    )
    button.setAttribute('aria-keyshortcuts', 'I')
    root.dataset.place = p.id
    root.hidden = false
    dimX = 0
  }
  function toggle() {
    if (!selected || !canPlay()) return false
    expanded = !expanded
    fill()
    return true
  }
  bindAction(button, toggle)
  guardPlaySurface(root, canPlay)
  function clear() {
    if (selected) {
      selected = null
      expanded = false
      root.hidden = true
    }
  }
  function update(camera, x, z) {
    if (!canPlay() || !bearing.hidden || document.body.classList.contains('quiet')) return clear()
    const w = window.innerWidth,
      h = window.innerHeight
    let best = null,
      score = Infinity,
      sx = 0,
      sy = 0
    for (const a of landmarks) {
      const dx = a.x - x,
        dz = a.z - z,
        d2 = dx * dx + dz * dz
      if (d2 > 76 * 76 || d2 < 0.32) continue
      const d = Math.sqrt(d2)
      if (d > Math.max(38, a.offset + 5) && Math.hypot(a.p.x - x, a.p.z - z) > 5.2) continue
      if ((a.u * dx + a.v * dz) / d < -0.06) continue
      const height = Math.min(a.y, camera.position.y + d * Math.max(0.34, Math.tan(a.p.pitch - 0.19)))
      q.set(a.x, height, a.z).project(camera)
      if (q.z > 1 || q.z < -1 || Math.abs(q.x) > (w < 510 ? 0.61 : 0.78) || q.y < -0.78 || q.y > 0.88) continue
      const at = Math.hypot(a.p.x - x, a.p.z - z)
      const cost =
        Math.abs(q.x) * 0.93 +
        Math.abs(q.y) * 0.115 +
        d * 0.012 -
        (at < 3 ? 0.86 : at < 7 ? 0.21 : 0) -
        (selected === a ? (expanded ? 0.84 : 0.112) : 0)
      if (cost >= score) continue
      // Recheck occlusion as the player moves. Looking around a stationary
      // point never needs a new spatial query.
      if (a.lastX === undefined || (x - a.lastX) ** 2 + (z - a.lastZ) ** 2 > 0.21) {
        a.lastX = x
        a.lastZ = z
        a.unblocked = visible(nav, a, x, z, d)
      }
      if (!a.unblocked) continue
      best = a
      score = cost
      sx = (0.5 + q.x * 0.5) * w
      sy = (0.5 - q.y * 0.5) * h
    }
    if (!best) return clear()
    if (selected !== best || lang !== language) {
      selected = best
      expanded = false
      fill()
    }
    if (!dimX || w !== width || h !== height) {
      dimX = root.offsetWidth
      dimY = root.offsetHeight
      width = w
      height = h
    }
    const left = Math.min(w - 12 - dimX, Math.max(12, sx - dimX * 0.5))
    const top = Math.max(h < 480 ? 52 : 76, Math.min(sy - dimY, h * 0.78 - dimY))
    const matrix = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)'
    if (matrix !== screen) {
      root.style.transform = screen = matrix
    }
    const tip = Math.round(Math.max(12, Math.min(dimX - 12, sx - left)) - dimX * 0.5)
    stem.style.transform = 'translateX(' + tip + 'px)'
  }
  return {
    landmarks,
    update,
    toggle,
    clear,
    dispose() {
      root.remove()
    },
  }
}
