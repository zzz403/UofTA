// Original Class Dash lettering. Render the vector art just once on each
// game event. Only the outer card and the little reward banner move.
const ink = '#0b1420',
  cream = '#fffdf0',
  acid = '#e7ff32',
  pool = '#7ce6ff'
const shapes = {
  A: [52, 'M-1 70L14 2L39 0L52 69L34 70L32 56L18 57L16 70ZM21 43L31 42L26 16Z'],
  C: [
    48,
    'M46 27L30 28C31 15 28 12 24 14C17 15 16 30 17 41C17 53 19 58 24 57Q30 56 30 43L47 41C48 60 41 71 23 71C4 71 -1 56 0 34C1 12 8 -1 26 -1Q48 -1 46 27Z',
  ],
  E: [43, 'M2 2L43 0L41 14L18 16L18 28L38 26L37 40L17 42L17 55L43 53L41 69L0 71Z'],
  H: [49, 'M1 1L18 0L17 27L31 26L32 1L49 0L47 70L30 70L30 42L17 42L16 69L0 70Z'],
  I: [20, 'M2 0L20 0L18 69L0 70Z'],
  J: [43, 'M24 1L43 0L42 45Q42 72 19 71Q-3 71 0 42L16 41Q14 57 20 56Q24 56 24 46Z'],
  L: [40, 'M2 2L20 0L17 54L40 52L39 69L0 70Z'],
  M: [63, 'M3 2L23 0L31 32L40 1L60 0L63 69L46 70L45 32L34 63L26 63L18 33L16 70L0 70Z'],
  N: [52, 'M1 1L18 0L35 36L34 2L52 0L50 69L34 70L17 35L17 69L0 70Z'],
  O: [
    51,
    'M25 71Q-2 72 0 34Q1 -1 27 -1Q53 -2 51 35Q50 72 25 71ZM26 14Q17 13 17 35Q16 57 25 56Q33 57 33 35Q35 14 26 14Z',
  ],
  P: [48, 'M2 1L24 0Q49 -1 48 23Q49 47 17 49L17 69L0 70ZM18 14L18 35Q31 34 31 23Q32 12 18 14Z'],
  R: [
    50,
    'M2 1L23 0Q48 -2 48 22Q48 37 36 41L51 69L31 70L20 44L17 45L17 69L0 70ZM18 14L18 32Q31 32 31 22Q31 12 18 14Z',
  ],
  S: [
    46,
    'M45 21L29 23Q30 12 23 13Q17 13 18 20C19 28 46 30 46 50Q46 71 22 71Q-2 72 0 48L17 46Q16 59 24 57Q30 56 28 49C24 41 -1 39 1 18Q2 -1 24 -1Q46 -2 45 21Z',
  ],
  T: [45, 'M-1 2L46 0L45 16L31 17L30 69L12 70L14 17L0 18Z'],
  U: [49, 'M1 2L18 0L17 46Q16 58 24 56Q31 56 31 46L32 2L49 0L48 45Q48 71 23 71Q-1 71 0 46Z'],
  W: [68, 'M0 2L17 0L19 42L28 5L41 4L47 40L52 1L69 0L57 69L39 70L33 38L26 69L8 70Z'],
  X: [51, 'M1 2L20 -1L27 21L34 1L52 0L36 34L51 69L32 71L25 47L17 69L-2 70L15 34Z'],
  '!': [22, 'M2 -2L23 -4L17 48L3 49ZM1 54L18 53L16 70L0 71Z'],
  '?': [
    43,
    'M0 22Q-1 0 22 -1Q44 -2 43 18C43 32 25 36 26 48L11 49C9 34 26 29 26 19Q26 12 21 13Q15 13 16 22ZM10 55L27 53L26 70L9 71Z',
  ],
  '+': [44, 'M1 29L15 28L16 12L30 11L30 27L44 27L43 41L29 42L28 57L14 58L15 42L0 42Z'],
  2: [
    45,
    'M0 23Q-1 0 23 -1Q45 -1 44 19Q44 32 20 54L44 53L43 69L0 70L1 56Q27 28 27 20Q27 13 22 13Q16 13 17 23Z',
  ],
  '%': [
    61,
    'M2 69L45 0L59 0L15 70ZM0 17Q0 0 14 0Q27 0 27 16Q27 32 13 32Q0 32 0 17ZM10 16Q10 23 14 23Q18 23 18 16Q18 9 14 9Q10 9 10 16ZM34 54Q34 38 48 38Q61 38 61 54Q61 70 47 70Q34 70 34 54ZM44 54Q44 61 48 61Q52 61 52 54Q52 47 48 47Q44 47 44 54Z',
  ],
  ' ': [20, ''],
}
const path = (d, fill = ink, w = 0, stroke = ink, extra = '') =>
  '<path d="' +
  d +
  '" fill="' +
  fill +
  '" stroke="' +
  (w ? stroke : 'none') +
  '" stroke-width="' +
  w +
  '" ' +
  extra +
  '/>'
const g = (o, b) => '<g transform="' + o + '">' + b + '</g>'
const tr = (x, y) => 'translate(' + x + ' ' + y + ')'
const zoom = (x, y, s, turn = 0) => tr(x, y) + ' rotate(' + turn + ') scale(' + s + ') ' + tr(-x, -y)
function letters(str, x, y, width, height, fill = ink, arch = 0, trk = 4) {
  let ofs = 0
  const run = [...str],
    len = run.reduce((v, a) => v + shapes[a][0] + trk, 0) - trk
  let d = ''
  run.forEach((a, i) => {
    const [w, data] = shapes[a],
      z = (2 * (ofs + w / 2)) / len - 1
    const turn = [-2, 1, -1.8, 2.5, 1, -1.2, 1.2, 2, -0.8, -1][i % 10] + arch * z * 0.4
    const dy = [0, -0.8, 1.5, 0.5, -1, 0, 0.8, -1][i % 8] + arch * z * z
    d += g(
      tr(ofs, dy) + ' rotate(' + turn + ' ' + w / 2 + ' 35)',
      path(data, fill, 0, ink, 'fill-rule="evenodd"'),
    )
    ofs += w + trk
  })
  return g(tr(x - width / 2, y) + ' scale(' + width / len + ' ' + height / 70 + ') translate(5,0) skewX(-8)', d)
}
function print(d, base, dots) {
  return path(d, base, 8) + path(d, dots, 0, ink, 'opacity=".8"')
}
export function comicSVG(kind, locale = 'en') {
  const id = 'dot' + kind,
    dots = 'url(#' + id + ')',
    shade = 'url(#' + id + 'b)'
  const def =
    '<defs><pattern id="' +
    id +
    '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(23)"><circle cx="3" cy="3" r="1.7" fill="' +
    ink +
    '" opacity=".28"/></pattern><pattern id="' +
    id +
    'b" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(-25)"><circle cx="3" cy="3" r="1.8" fill="#118393" opacity=".23"/></pattern></defs>'
  let art = '',
    tilt = -4
  const cn = (words, x, y, size, fill = ink) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" fill="' +
    fill +
    '" text-anchor="middle" style="font:1000 ' +
    size +
    'px PingFang SC,Microsoft YaHei,sans-serif;font-style:italic" stroke="' +
    fill +
    '" stroke-width="2">' +
    words +
    '</text>'
  if (kind === 'call') {
    const d =
      'M72 141C68 73 145 39 286 39C420 32 526 55 529 123Q537 199 380 210L473 269Q384 257 312 214C166 218 80 206 72 141Z'
    const lines =
      path('M92 72L38 30L74 85Z M115 54L86 13L98 62Z M72 103L12 89L64 119Z', acid, 5) +
      path('M531 83L567 59L538 97Z M540 119L582 116L540 130Z', cream, 5)
    art =
      g(tr(3, 11), path(d, ink, 10)) +
      g(tr(-5, 8), print(d, acid, dots)) +
      path(d, cream, 8) +
      path('M79 143Q86 213 301 207Q140 195 79 143Z M299 46Q465 35 511 97Q468 47 299 46Z', shade)
    art += locale === 'zh' ? cn('借过一下！', 312, 159, 83) : letters('EXCUSE ME!', 300, 82, 391, 84, ink, 5)
    art += g(zoom(314, 128, 1.09), lines)
  } else if (kind === 'jump') {
    tilt = -5
    const star =
      'M69 139L15 77L135 99L98 34L201 69L218 17L274 60L357 10L350 60L474 19L451 72L568 47L515 106L591 131L517 158L575 206L463 194L500 257L403 225L389 279L319 235L253 284L235 235L124 268L158 218L49 238L96 181L11 170Z'
    art = g(tr(4, 9), path(star, ink, 9)) + path(star, acid, 8) + path(star, dots)
    art += path(
      'M108 137L86 107L163 117L154 85L220 99L247 74L292 90L379 59L364 90L473 72L455 102L531 90L489 126L529 149L462 159L483 196L398 174L375 208L305 183L265 215L238 185L153 215L181 171L78 189L133 149Z',
      '#f9ff89',
    )
    art += locale === 'zh' ? cn('干净落地！', 311, 156, 75) : letters('CLEAN JUMP!', 298, 87, 405, 69, ink, 6)
    const tag =
      path(
        'M133 170L466 163L456 180L479 177L459 205L472 211L124 224L141 209L116 212L138 183L121 185Z',
        ink,
        4,
      ) +
      (locale === 'zh'
        ? cn('体力 +22%', 300, 207, 40, cream)
        : letters('+22%', 217, 182, 114, 32, acid, 0, 4) + letters('STAMINA', 362, 179, 153, 32, cream, 0, 6))
    art += '<g class="ink-bonus">' + tag + '</g>'
  } else if (kind === 'wet') {
    tilt = 4
    const d =
      'M79 143Q46 95 126 86C112 50 187 30 234 55C266 18 335 17 367 57C405 18 500 49 483 94C543 87 563 163 511 177C536 226 443 237 402 213C359 256 306 245 266 223Q187 266 157 215C94 232 42 198 79 143Z'
    art =
      g(tr(4, 10), path(d, ink, 8)) +
      path(d, pool, 8) +
      path(d, shade) +
      path(
        'M90 137Q98 104 144 102Q131 56 236 73Q301 21 366 75Q463 36 465 106Q528 108 503 161Q484 129 467 138Q390 196 296 188Q154 181 90 137Z',
        '#c4f6ff',
      )
    art += locale === 'zh' ? cn('鞋湿了！', 310, 170, 81) : letters('WET SHOES!', 299, 94, 381, 79, ink, 4)
    art += g(
      zoom(303, 143, 1),
      path(
        'M75 97C-27 40 50 -8 75 97Z M89 75C44 11 110 -2 89 75Z M513 82C543 -10 598 55 513 82Z M538 106C593 65 613 122 538 106Z M467 227C536 249 488 287 467 227Z M117 238C94 288 61 245 117 238Z',
        pool,
        6,
      ),
    )
  } else if (kind === 'think') {
    tilt = -3
    const d =
      'M72 136C37 86 115 54 154 62C165 26 232 26 259 48Q347 8 389 54C457 40 500 65 494 95C561 96 555 181 503 184Q493 228 411 208C374 244 312 222 292 210C230 244 176 220 165 207C105 226 35 184 72 136Z'
    art =
      g(tr(4, 8), path(d, ink, 10)) +
      path(d, cream, 8) +
      path(
        'M110 193Q163 206 193 186Q241 226 292 196Q355 224 406 190Q451 209 490 182Q471 215 410 201Q370 235 290 205Q221 239 166 200Q126 213 110 193Z',
        dots,
      )
    art += locale === 'zh' ? cn('抄近路？', 304, 165, 76) : letters('SHORTCUT?', 302, 88, 395, 81, ink, 4)
    art +=
      '<ellipse cx="478" cy="237" rx="24" ry="17" fill="' +
      cream +
      '" stroke="' +
      ink +
      '" stroke-width="7"/><ellipse cx="526" cy="258" rx="12" ry="10" fill="' +
      cream +
      '" stroke="' +
      ink +
      '" stroke-width="6"/>'
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -37 696 374" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    def +
    g(tr(0, -4) + zoom(300, 159, 1, tilt), art) +
    '</svg>'
  )
}

// Keep simultaneous call and landing cues, with one instance of each SVG id.
// Age effects on the game clock so a slow frame cannot desynchronise them.
export function comicLayer(layer) {
  const active = new Map()
  return {
    clear() {
      layer.replaceChildren()
      active.clear()
    },
    play(kind, seconds, locale) {
      const card = layer.ownerDocument.createElement('div')
      card.className = 'ink-card'
      card.dataset.event = kind
      card.innerHTML = comicSVG(kind, locale)
      active.get(kind)?.card.remove()
      layer.append(card)
      active.set(kind, { card, left: seconds })
    },
    step(dt) {
      if (!active.size) return
      for (const [kind, cue] of active) {
        cue.left -= dt
        if (cue.left <= 0) {
          cue.card.remove()
          active.delete(kind)
        } else if (cue.left < 0.14 && !cue.leaving) {
          cue.card.classList.add('leaving')
          cue.leaving = true
        }
      }
    },
  }
}
