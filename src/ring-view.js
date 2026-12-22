import * as T from 'three'
import { streetHelper } from './people/ring-helper.js'
import { loonies, nearHelper, COIN, HUG, THROW, LAND } from './ring-road.js'
import { t } from './language.js'
import { play, playVoice } from './sound.js'
import { helperVoice, voiceRate } from './ring-effects.js'
import { padView, padFeedback } from './trampoline-view.js'

function coinModel() {
  const coin = new T.Group()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')
  const gold = c.createLinearGradient(32,0,200,256)
  for (const [at,col] of [[0,'#ffbf22'],[.4,'#fff6a2'],[.67,'#ffc12c'],[1,'#ed820b']]) gold.addColorStop(at,col)
  c.fillStyle = gold
  c.fillRect(0,0,256,256)
  for (const [r,col,w] of [[119,'#fff9b3',7],[109,'#bc650d',6],[97,'#d88612',3]]) {
    c.strokeStyle=col
    c.lineWidth=w
    c.beginPath()
    c.arc(128,128,r,0,Math.PI*2)
    c.stroke()
  }
  c.fillStyle='#a6490a'
  c.fill(new Path2D('M128 45 144 77 161 66 155 119 179 94 185 107 210 101 201 128 211 135 163 167 168 181 132 176 133 209 123 209 124 176 88 181 93 167 45 135 55 128 46 101 71 107 77 94 101 119 95 66 112 77Z'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const face = new T.MeshBasicMaterial({map})
  const edge = new T.MeshBasicMaterial({color:0xffad1c})
  const disc = new T.Mesh(new T.CylinderGeometry(.5,.5,.105,32),[edge,face,face])
  disc.rotation.x=Math.PI/2
  coin.add(disc)
  return coin
}

export function ringView(scene) {
  const group = new T.Group()
  group.name='Ring road'
  scene.add(group)
  const model = coinModel()
  const coins = loonies.map(([x,z]) => {
    const coin = model.clone()
    coin.scale.setScalar(.55)
    coin.position.set(x,1,z)
    group.add(coin)
    return coin
  })
  const actor = streetHelper(group)
  const updatePad = padView(group)
  const hud = document.getElementById('hud')
  const badge = document.getElementById('loonies')
  const prompt = document.getElementById('ring-action')
  function update(s,phone,mix) {
    group.visible = !!s
    hud.classList.toggle('ring-toss', !!(s?.toss || s?.bounce))
    updatePad(s,phone,mix)
    prompt.hidden = badge.hidden = true
    if (!s) return
    actor(s)
    coins.forEach((coin,i) => {
      coin.visible = !s.paid && !(s.picked & (1<<i))
      coin.position.y = 1+.06*Math.sin(s.elapsed*2.5+i)
      coin.rotation.y = Math.atan2(s.x-coin.position.x,s.z-coin.position.z)+.86*Math.sin(s.elapsed*3)
    })
    if (phone || s.paid || s.toss || s.bounce) return
    if (s.coins) {
      badge.hidden=false
      badge.dataset.count=s.coins
      badge.lastElementChild.textContent=s.coins+' / 2'
    }
    if (nearHelper(s)) {
      prompt.hidden=false
      prompt.lastElementChild.textContent = s.coins ? t('交给大叔 '+s.coins+' 枚金币','Give '+s.coins+' · Get a lift') : t('没金币给你，别挡路！', 'No coins for you. Move!')
    }
  }
  return update
}

export function ringFeedback(s,flash) {
  padFeedback(s,flash)
  if (s.events & COIN) {
    // A metal strike, a rising two-note chime and a third note for a full pair.
    play(4100,.058,.24,0,1650,'noise')
    play(988,.17,.25,0,1011)
    play(2380,.18,.08,0,2360)
    play(1480,.43,.24,.075,1480)
    if (s.coins === 2) play(1976,.56,.21,.16,1976)
  }
  if (s.events & HUG) {
    const fare = s.toss.fare
    playVoice('ring-'+fare,voiceRate,() => helperVoice(fare))
    flash([t('你说谁挡路？！', 'WHO’S IN YOUR WAY?!'),
      t('嘿嘿，送你一程！','Heh heh, hop on!'),
      t('哈哈哈！好兄弟，抱一个！','Ha ha ha! Big hug, buddy!')][fare],.84)
  }
  if (s.events & THROW) {
    play(490,1.2,.38,0,2400,'noise')
    play(182,.32,.14,0,760,'triangle')
  }
  if (s.events & LAND) {
    play(132,.25,.24,0,42)
    flash(s.paid ? t('落地！冲向柱廊','Go! Sprint to the columns') : t('快跑！还在计时！','Run! Clock’s still ticking!'),1.42)
  }
}
