// Anonymous, opt-in public results and a completely independent local history.
import { limit, bytesPerFrame } from './race.js'
import { classic, tracks, trackById } from './tracks.js'
import { t, read, store } from './language.js'
import { pageSize, runnerName } from './identity.js'
const $ = (id) => document.getElementById(id)
const hosted =
  (location.protocol === 'http:' || location.protocol === 'https:') &&
  !document.querySelector('meta[name="classdash-personal"]')
let boardTrack = classic
const seconds = (ticks, track = boardTrack) => (ticks / track.rate).toFixed(2)
const recordKey = (track) => (track === classic ? 'records' : 'records.' + track.version)
const oldBest = () => {
  try {
    const n = Number(localStorage.getItem('front-campus.gerstein.v1'))
    return n >= 25 && n <= limit ? n : 0
  } catch {
    return 0
  }
}
const historyByTrack = new Map()
function historyOf(track) {
  if (historyByTrack.has(track)) return historyByTrack.get(track)
  let runs = []
  try {
    const saved = JSON.parse(read(recordKey(track), '[]'))
    if (Array.isArray(saved))
      runs = saved
        .filter(
          (row) =>
            Number.isInteger(row?.ticks) &&
            row.ticks > 0 &&
            row.ticks <= track.rate * track.seconds &&
            Number.isInteger(row?.metres) &&
            Number.isSafeInteger(row?.when) &&
            row.when >= 0 &&
            row.when < 8640000000000000,
        )
        .slice(0, 100)
  } catch {}
  historyByTrack.set(track, runs)
  return runs
}
export function bestTime(track) {
  const best = historyOf(track)[0]?.ticks
  const seconds = Math.min(
    track === classic ? oldBest() || Infinity : Infinity,
    best ? best / track.rate : Infinity,
  )
  return Number.isFinite(seconds) ? seconds : 0
}
let persisted = true,
  attempt = null,
  sequence = 0,
  which = hosted ? 'campus' : 'personal',
  page = 0,
  listed = null
let confirming = false,
  problem = '',
  busy = false
const board = $('board')
const status = (key) =>
  ({
    unavailable: t(
      '校园榜暂时无法连接。请重试或查看个人记录。',
      'Campus times are unavailable. Retry or check My runs.',
    ),
    offline: t(
      '离线版只保存个人记录。进入联网版即可参加校园排名。',
      'This offline copy saves personal times. Play the hosted version for campus rankings.',
    ),
    version: t('赛道已更新，请刷新页面再试。', 'The course has changed. Reload the game.'),
    early: t('请稍等片刻再提交。', 'Give it a moment and try posting again.'),
    busy: t('操作频繁，请稍后重试。', 'Please wait a moment and try again.'),
    cookies: t('请允许本站使用 Cookie，然后重新开始。', 'Allow cookies for this site and start a new run.'),
    name: t(
      '昵称限 1 至 16 个字符，以文字或数字开头，可含空格、点、连字符、撇号和下划线。',
      'Use 1–16 characters. Start with a letter or number. Spaces, dots, hyphens, apostrophes and underscores are OK.',
    ),
    run: t(
      '回放核验未通过。本次成绩保留在个人记录中。',
      'The replay could not be verified. Your local time is still saved.',
    ),
    ticket: t('本次提交已过期。再跑一次即可参加排名。', 'This run has expired. Try a new run to post a time.'),
    submitting: t('正在核验成绩…', 'Verifying run…'),
    pending: t('正在连接校园榜…', 'Connecting to campus…'),
    removed: t('已撤下校园榜成绩。', 'Your time was removed.'),
    loading: t('正在读取排名…', 'Loading times…'),
    post: t('暂时无法提交。请稍后重试。', 'Couldn’t post this time. Please try again.'),
    memory: t(
      '浏览器存储受限。成绩只在本次打开期间保留。',
      'Storage is unavailable. Personal times last for this session.',
    ),
  })[key]
async function request(url, data, track) {
  if (!hosted) throw Error('offline')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8500)
  try {
    const endpoint = new URL('api/' + url, document.baseURI)
    if (track !== classic) endpoint.searchParams.set('track', track.id)
    const response = await fetch(endpoint, {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
      ...(data
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, version: track.version }),
          }
        : {}),
    })
    if (!response.headers.get('content-type')?.includes('application/json')) throw Error('unavailable')
    const result = await response.json()
    if (!response.ok) throw Error(result.error || 'unavailable')
    if (!result || typeof result !== 'object') throw Error('unavailable')
    if (result.version && result.version !== track.version) throw Error('version')
    return result
  } finally {
    clearTimeout(timeout)
  }
}
export function startAttempt(track = classic) {
  boardTrack = track
  const a = { track, waiting: hosted, tape: new Uint8Array(bytesPerFrame * track.rate * track.seconds) }
  attempt = a
  if (hosted)
    request('start', {}, track)
      .then((r) => {
        a.ticket = r.ticket
      })
      .catch((e) => {
        a.error = e.message
      })
      .finally(() => {
        a.waiting = false
        if (a === attempt && a.won) paintShare()
      })
  return a.tape
}
export function finishAttempt(s) {
  const track = attempt.track
  const runs = historyOf(track)
  const previous = bestTime(track) || Infinity
  const record = { when: Date.now(), ticks: s.tick, metres: Math.round(s.distance) }
  runs.push(record)
  runs.sort((a, b) => a.ticks - b.ticks || a.when - b.when)
  if (runs.length > 100) runs.length = 100
  persisted = store(recordKey(track), JSON.stringify(runs))
  const used = record.ticks / track.rate
  attempt.won = true
  attempt.commands = btoa(String.fromCharCode(...attempt.tape.subarray(0, record.ticks * bytesPerFrame)))
  $('runner').value = read('name')
  return { pb: used < previous, best: Math.min(used, previous) }
}
function paintShare() {
  const a = attempt
  if (!a?.won) return
  const done = a.receipt
  const form = $('submitTime')
  form.hidden = !a.ticket || !!done
  $('runner').placeholder = t('公开昵称', 'Public nickname')
  $('runner').disabled = $('post').disabled = !!a.posting
  $('runner').setAttribute('aria-invalid', String(a.problem === 'name'))
  $('post').textContent = t('发布成绩', 'Post time')
  $('consent').textContent = form.hidden
    ? ''
    : t(
        '自愿参加。昵称、距离和用时将公开。操作记录只用于核验，核验后丢弃。',
        'Optional. Your name, distance and time will be public. Controls are checked, then discarded.',
      )
  $('posted').hidden = !done || !!a.removed
  let label = ''
  if (a.removed) label = status('removed')
  else if (done) {
    $('postedRank').textContent = t('校园榜第 ' + done.mine.rank + ' 名', 'Campus #' + done.mine.rank)
    const time = seconds(done.mine.ticks, a.track)
    $('postedStatus').textContent = done.improved
      ? t('已发布', 'Time posted')
      : t('保留最佳 ' + time + ' 秒', 'Best kept · ' + time + ' s')
  } else if (a.waiting) label = status('pending')
  else if (a.posting) label = status('submitting')
  else if (!a.ticket)
    label = !hosted ? t('已记录在本机。', 'Saved on this device.') : status(a.error) || status('unavailable')
  else if (a.problem) label = status(a.problem) || status('post')
  if (!persisted) label = (!hosted ? '' : label + ' ') + status('memory')
  $('receipt').textContent = label
}
$('runner').oninput = () => {
  if (attempt?.problem === 'name' && runnerName($('runner').value)) {
    attempt.problem = ''
    paintShare()
  }
}
$('submitTime').onsubmit = async (e) => {
  e.preventDefault()
  const a = attempt
  if (!a?.ticket || !a.won || a.receipt || a.posting) return
  const name = runnerName($('runner').value)
  if (!name) {
    a.problem = 'name'
    paintShare()
    $('runner').focus()
    return
  }
  a.posting = true
  a.problem = ''
  paintShare()
  try {
    a.receipt = await request('finish', { ticket: a.ticket, name, commands: a.commands, controls: a.track.controls }, a.track)
    a.commands = ''
    store('name', name)
    if (board.hidden === false && which === 'campus' && a.track === boardTrack) load(a.receipt.mine.page)
  } catch (e) {
    a.problem = e.message
  } finally {
    a.posting = false
    if (a === attempt) paintShare()
  }
}
function when(ms) {
  return new Intl.DateTimeFormat(t('zh-CN', 'en-CA'), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(ms)
}
function paintBoard() {
  if (board.hidden) return
  const select = $('board-track')
  if (!select.options.length) for (const track of tracks) select.add(new Option('', track.id))
  tracks.forEach((track, i) => {
    select.options[i].textContent = String(i + 1).padStart(2, '0') + '   /   ' + t(...track.name)
  })
  select.value = boardTrack.id
  board.style.setProperty('--board-accent', boardTrack.colour)
  const local = which === 'personal'
  const items = listed?.items || []
  const total = listed?.total || 0
  const mine = listed?.mine
  const pages = Math.ceil(total / pageSize)
  $('ranking').classList.toggle('personal', local)
  const title = $('boardTitle')
  const tail = document.createElement('span')
  tail.textContent = t('榜', 'BOARD')
  title.replaceChildren(document.createTextNode(t('排行', 'LEADER')), tail)
  $('personal').setAttribute('aria-pressed', String(local))
  $('campus').setAttribute('aria-pressed', String(!local))
  $('refresh').disabled = busy
  $('who').textContent = local ? t('完成时间', 'Finished') : t('玩家', 'Runner')
  $('rows').replaceChildren()
  for (const entry of items) {
    const row = document.createElement('tr')
    if (entry.rank === 1) row.classList.add('first')
    if (entry.me) row.classList.add('mine')
    const title = local ? when(entry.when) : entry.name
    for (const [i, value] of [
      String(entry.rank).padStart(2, '0'),
      title,
      entry.metres + ' m',
      seconds(entry.ticks) + ' s',
    ].entries()) {
      const cell = document.createElement('td')
      cell.textContent = value
      if (i === 0 && entry.rank >= 1000) cell.classList.add('largeRank')
      if (i === 1) {
        cell.title = value
        cell.dir = 'auto'
        if (!local && [...value].reduce((n, c) => n + (/[a-zA-Z0-9 ._-]/.test(c) ? 0.63 : 1), 0) > 6.05)
          cell.classList.add('longName')
      }
      row.append(cell)
    }
    $('rows').append(row)
  }
  const empty = $('empty')
  empty.hidden = items.length > 0
  empty.textContent = problem
    ? status(problem) || status('unavailable')
    : busy
      ? status('loading')
      : local
        ? t(
            '这条赛道还没有完赛记录。\n在时限内抵达，就能留下你的成绩。',
            'No finishes on this track yet.\nBeat the clock to record a time.',
          )
        : t(
            '校园榜还没有成绩。\n准时抵达后，发布你的第一条记录。',
            'No campus times yet.\nFinish on time and post the first one.',
          )
  $('page').hidden = $('next').hidden = $('prev').hidden = pages <= 1
  $('page').textContent = page + 1 + ' / ' + pages
  $('prev').disabled = busy || !page
  $('next').disabled = busy || page >= pages - 1
  $('myRank').hidden = local || !mine
  $('cancelRemove').hidden = !confirming
  if (mine) {
    $('findSelf').textContent =
      t('我的排名　', 'My rank  ') + '#' + mine.rank + '  ·  ' + seconds(mine.ticks) + ' s'
    $('remove').textContent = confirming ? t('确认撤下', 'Confirm removal') : t('撤下成绩', 'Remove my time')
  }
}
async function load(number = 0) {
  const id = ++sequence
  page = Math.max(0, number)
  listed = null
  problem = ''
  confirming = false
  if (which === 'personal') {
    busy = false
    const runs = historyOf(boardTrack)
    const items = runs
      .slice(page * pageSize, (page + 1) * pageSize)
      .map((r) => ({ ...r, rank: 1 + runs.findIndex((a) => a.ticks === r.ticks) }))
    listed = { items, total: runs.length }
    paintBoard()
    return
  }
  busy = true
  paintBoard()
  try {
    const data = await request('leaderboard?page=' + page, undefined, boardTrack)
    if (id !== sequence) return
    if (!Array.isArray(data.items) || data.version !== boardTrack.version) throw Error('unavailable')
    page = data.page
    listed = data
  } catch (e) {
    if (id === sequence) problem = e.message
  } finally {
    if (id === sequence) {
      busy = false
      paintBoard()
    }
  }
}
let onReturn
export function openBoard(track = classic, back) {
  onReturn = back
  boardTrack = track
  $('menu').hidden = true
  board.hidden = false
  document.body.classList.add('ranking')
  $('boardTitle').focus({ preventScroll: true })
  which = hosted ? 'campus' : 'personal'
  load(attempt?.track === boardTrack ? attempt?.receipt?.mine?.page || 0 : 0)
}
export function closeBoard() {
  if (board.hidden) return
  ++sequence
  board.hidden = true
  document.body.classList.remove('ranking')
  $('menu').hidden = false
  const back=onReturn
  onReturn=null
  if(back) back(boardTrack)
  else $('leaderboard').focus({ preventScroll: true })
}
export function standingsUI(mode) {
  $('share').hidden = mode !== 'win'
  $('leaderboard').hidden = mode === 'pause'
  $('language').hidden = false
  $('menu').classList.toggle('result', mode === 'late' || mode === 'win')
  if (mode === 'win') paintShare()
  if (!board.hidden) {
    $('menu').hidden = true
    paintBoard()
  }
}
$('leaderboard').onclick = () => openBoard($('menu').classList.contains('result') ? attempt?.track : classic)
$('board-track').onchange = (e) => {
  boardTrack = trackById(e.target.value) || classic
  load()
}
$('back').onclick = closeBoard
$('prev').onclick = () => load(page - 1)
$('next').onclick = () => load(page + 1)
$('personal').onclick = () => {
  which = 'personal'
  load()
}
$('campus').onclick = () => {
  which = 'campus'
  load()
}
$('refresh').onclick = () => load(page)
$('findSelf').onclick = () => load(listed.mine.page)
$('cancelRemove').onclick = () => {
  confirming = false
  paintBoard()
}
$('remove').onclick = async () => {
  if (!confirming) {
    confirming = true
    paintBoard()
    return
  }
  const id = ++sequence
  $('remove').disabled = true
  try {
    const track = boardTrack
    await request('remove', {}, track)
    if (attempt?.receipt && attempt.track === track) {
      attempt.removed = true
      paintShare()
    }
    if (id === sequence) load()
  } catch (e) {
    if (id === sequence) {
      listed = null
      problem = e.message
      paintBoard()
    }
  } finally {
    $('remove').disabled = false
  }
}
