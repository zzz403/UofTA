import { t } from './language.js'

const $ = (id) => document.getElementById(id)
const symbols = {
  bolt: 'M13 2 4 14h7l-1 8 10-13h-8Z',
  gate: 'M4 21V5h16v16M4 8h16M7 5v3m5-3v3m5-3v3',
  return: 'M4 12a8 8 0 1 1 3 6M4 5v7h7',
  time: 'M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0m8-4v4l3 2m-5-13h4',
  leaf: 'M4 22C5 9 19 16 20 2 12 5 1 5 5 17M4 22q3-11 10-12',
}
const natural = new Map()
function field(id, value, label, icon) {
  const row = $(id),
    dt = row.previousElementSibling,
    svg = dt.firstElementChild,
    txt = dt.lastElementChild
  if (!natural.has(id)) natural.set(id, svg.innerHTML)
  txt.textContent = label || t(txt.dataset.zh, txt.dataset.en)
  svg.innerHTML = icon ? '<path d="' + symbols[icon] + '"/>' : natural.get(id)
  row.textContent = value
}
function stats(run) {
  const { track } = run
  if (!track) {
    field('runPerfects', run.perfects)
    field('runSplashes', run.splashes)
    field('runCalls', run.calls)
    return
  }
  if (track.open) {
    field('runPerfects', run.boosts, t('加速带', 'Boosts'), 'bolt')
    field('runSplashes', run.splashes)
    field('runCalls', Math.round(run.peak * 3.6) + ' km/h', t('极速', 'Top speed'), 'time')
  } else {
    field('runPerfects', run.driver.clean + '/4', t('平稳过弯', 'Clean turns'), 'gate')
    field('runSplashes', run.bumps, t('碰撞', 'Impacts'), 'return')
    field('runCalls', run.parkedAt ? run.parkedAt.toFixed(1) + ' s' : '—', t('停车用时', 'Parked at'), 'time')
  }
}

// A run and the campus record can have different times. This panel always
// describes the just-finished run. The server receipt lives in standings.js.
export function showResult(run, best, remaining) {
  const won = run.practice || !!best
  const { distance, splashes, timer, elapsed } = run
  $('menu').classList.toggle('late', !won)
  $('menu').scrollTop = 0
  $('outcomeLabel').textContent = won ? t('完赛用时', 'Finish time') : t('剩余距离', 'Distance left')
  $('score').textContent = won ? elapsed.toFixed(2) : remaining
  $('unit').textContent = won ? t('秒', 's') : t('米', 'm')
  const margin = Math.max(0, timer).toFixed(2)
  $('margin').textContent = run.practice ? t('测试完成', 'Practice complete') : won
    ? timer > 0
      ? t('提前 ' + margin + ' 秒', margin + ' s early')
      : t('踩铃抵达', 'Right on the bell')
    : t('剩余距离', 'To the finish')
  const pb = $('personalBest')
  pb.classList.toggle('record', !!best?.pb)
  pb.lastElementChild.textContent = run.practice ? t('不计成绩', 'Unranked') : !won
    ? t('用时 ' + elapsed.toFixed(0) + ' 秒', elapsed.toFixed(0) + ' s elapsed')
    : best.pb
      ? t('个人新纪录', 'New personal best')
      : t('最佳 ' + best.best.toFixed(2) + ' 秒', 'Best ' + best.best.toFixed(2) + ' s')
  $('runDistance').textContent = Math.round(distance) + t(' 米', ' m')
  stats(run)
  $('nextTry').hidden = won
  $('nextTry').textContent = won
    ? ''
    : run.track
      ? t(...run.track.article)
      : splashes >= 2
        ? t('沿水坑边缘跑，冲刺起跳越过小水坑。', 'Skirt the puddles. Sprint and jump over the small ones.')
        : t('遇到人群时喊声「借过」，趁空隙冲刺。', 'Use “Excuse me” in crowds, then sprint through the gap.')
}
