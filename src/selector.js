import { classic, tracks } from './tracks.js'
import { t } from './language.js'
import { bestTime, openBoard } from './standings.js'
import rain from '../assets/intro_classic.webp'
import exam from '../assets/intro_exam.webp'
import george from '../assets/intro_george.webp'
import { pickerSkin } from './selector-style.js'
import { onLoopback, addPracticeControls } from './practice.js'

const images = { classic: rain, george, exam }
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const trophy =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v5q0 7-6 7T6 8ZM6 5H2Q1 12 7 12m11-7h4q1 7-5 7m-5 3v6m-4 0h8"/></svg>'
const clock =
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 1M10 2h4M5 6 3 4m16 2 2-2"/></svg>'
const course =
  '<svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H17a3 3 0 1 0 0-6H7a3 3 0 1 1 0-6h9.5"/></svg>'
const best =
  '<svg viewBox="0 0 24 24"><path d="m12 2 3.1 6.6 7.1.9-5.2 5 1.4 7L12 18l-6.4 3.5 1.4-7-5.2-5 7.1-.9Z"/></svg>'
const no = (i) => String(i + 1).padStart(2, '0')

// Survey metres, north up. Draw at a constant stroke width even for the 550 m straight.
function route({ path, laps }) {
  const xs = path.map((p) => p[0]),
    zs = path.map((p) => p[1])
  const a = Math.min(...xs),
    b = Math.min(...zs),
    w = Math.max(...xs) - a,
    h = Math.max(...zs) - b
  const k = Math.min(55 / (w || 1), 36 / (h || 1))
  const pairs = path.map(([x, z]) => [34 + (x - a - w / 2) * k, 24 + (z - b - h / 2) * k])
  const dot = ([x, y], r, fill) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'
  return (
    '<svg viewBox="0 0 68 48" aria-hidden="true"><polyline stroke-width="2.6" points="' +
    pairs.join(' ') +
    '"/>' +
    dot(pairs[0], 3.5, 'var(--row)') +
    (laps === 1 ? dot(pairs.at(-1), 3, 'currentColor') : '') +
    '</svg>'
  )
}
export function coursePicker(start) {
  const dialog = document.createElement('dialog')
  dialog.id = 'tracks'
  dialog.setAttribute('aria-labelledby', 'choose-heading')
  const css = document.createElement('style')
  css.textContent = pickerSkin
  document.head.append(css)
  dialog.innerHTML = `<img class="cover" alt=""/><div class="veil"></div>
    <div class="grid">
      <header><button id="track-back">${arrow}<span></span></button><b><i></i> UofTA</b></header>
      <section>
        <h2 id="choose-heading"></h2>
        <div id="track-list"></div>
      </section>
      <article aria-live="polite">
        <div class="spec"><span id="track-tag"></span><span id="track-pos"></span></div>
        <h3 id="track-title"></h3>
        <strong id="track-route"></strong>
        <p id="track-tip"></p>
        <div class="numbers"><span>${course}<b></b></span><span>${clock}<b></b></span><span>${best}<b></b></span></div>
      </article>
      <footer>
        <button id="track-play"><span></span>${arrow}</button>
        <button id="track-ranks">${trophy}<span></span></button>
      </footer>
    </div>`
  document.body.append(dialog)
  const el = (s) => dialog.querySelector(s)
  const copy = (selector, s) => {
    el(selector).textContent = s
  }
  let selected = classic
  const practice = __LOCAL_DEV__ && onLoopback() && addPracticeControls(dialog)
  if (practice) practice.onchange = () => choose(selected)
  const testing = () => !!practice && selected === classic && practice.checked
  const rows = tracks.map((track, i) => {
    const row = document.createElement('button')
    row.dataset.track = track.id
    row.style.setProperty('--tint', track.colour)
    row.innerHTML = '<i>' + no(i) + '</i><span></span>' + route(track)
    row.onclick = () => choose(track)
    el('#track-list').append(row)
    return row
  })
  function choose(track) {
    selected = track
    if (__LOCAL_DEV__ && practice) {
      el('#practice-option').hidden = track !== classic
      copy('#practice-option span', t('测试模式 · 无限时间和体力 · 不计成绩','Practice · Unlimited time & stamina · Unranked'))
    }
    for (const [i, row] of rows.entries()) row.setAttribute('aria-pressed', String(tracks[i] === selected))
    const image = el('img')
    if (image.getAttribute('src') !== images[track.id]) {
      image.style.opacity = '0'
      image.onload = () => (image.style.opacity = '1')
      image.src = images[track.id]
    }
    dialog.style.setProperty('--tint', track.colour)
    copy('#track-pos', no(tracks.indexOf(track)) + ' / ' + ('0' + tracks.length).slice(-2))
    copy('#track-tag', t(...track.tag))
    copy('#track-title', t(...track.name))
    el('#track-route').innerHTML = track.from + arrow + track.to
    copy('#track-tip', t(...track.article))
    const previous = bestTime(track)
    const metrics = [
      track.metres + ' m',
      testing() ? '∞' : track.seconds + ' s',
      t('最佳 ', 'PB ') + (previous ? previous.toFixed(2) + ' s' : '—'),
    ]
    dialog.querySelectorAll('.numbers b').forEach((el, i) => (el.textContent = metrics[i]))
    copy('#track-play span', __LOCAL_DEV__ && testing() ? t('开始测试','Practice') : t('开始比赛', 'Start race'))
  }
  function open(track = selected) {
    copy('#track-back span', t('返回', 'Back'))
    copy('#choose-heading', t('选择赛道', 'Select track'))
    copy('#track-ranks span', t('本赛道排名', 'Leaderboard'))
    rows.forEach((row, i) => (row.querySelector('span').textContent = t(...tracks[i].name)))
    choose(track)
    dialog.showModal()
    el('#track-play').focus({ preventScroll: true })
  }
  function play() {
    dialog.close()
    start(selected, testing())
  }
  el('#track-back').onclick = () => dialog.close()
  el('#track-play').onclick = play
  el('#track-ranks').onclick = () => {
    dialog.close()
    openBoard(selected, open)
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.altKey || e.metaKey || e.ctrlKey) return
    const digit = Number(e.key)
    const dir = ['ArrowLeft', 'ArrowUp'].includes(e.key)
      ? -1
      : ['ArrowRight', 'ArrowDown'].includes(e.key)
        ? 1
        : 0
    if (dir || (digit >= 1 && digit <= tracks.length)) {
      e.preventDefault()
      const i = dir ? (tracks.indexOf(selected) + dir + tracks.length) % tracks.length : digit - 1
      choose(tracks[i])
      el('#track-play').focus({ preventScroll: true })
    }
  }
  return {
    open,
    get visible() {
      return dialog.open
    },
  }
}
