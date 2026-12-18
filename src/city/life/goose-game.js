import * as T from 'three'
import { t } from '../../language.js'
import { bindAction, guardPlaySurface } from '../../touch.js'
import { fx,play } from '../../sound.js'
import { geometry } from './shape.js'
import { honk } from './soundscape.js'
import { flock, papers, startPen, roundSeconds, onLawn } from './flock.js'

const style=`
#goose-ui{position:absolute;inset:0;--duck:#ffda70;color:#fffef5;--pool:#0a1d27e6}
#goose-ui button{background:var(--pool);border:1px solid #ffffff77;border-radius:27px;padding:8px 13px;min-height:45px;gap:8px;font-weight:670;touch-action:none;font-size:14px}
#goose-ui button:hover{color:var(--duck)}
#goose-start{position:absolute;top:calc(4.33vh + 66px);left:var(--pad)}
#goose-start svg{width:24px;height:26px;stroke:none}
#goose-start strong{color:var(--duck);text-transform:uppercase;letter-spacing:.025em}
#goose-ui kbd{margin:0;background:none;color:#fffdf2;border-color:#ffffff75}
#goose-timer{position:absolute;top:max(4vh,env(safe-area-inset-top));left:var(--pad);display:grid;grid-template-columns:auto auto;align-items:center;gap:7px 13px;background:var(--pool);border-left:4px solid var(--duck);padding:10px 13px}
#goose-timer .label{color:var(--duck);font-size:13px;font-weight:800}
#goose-timer b{font:400 42px/1 Anton;transform:skew(-7deg);grid-column:1}
#goose-timer em{font-style:normal;grid-column:1/3;font-size:13px;white-space:nowrap}
#goose-timer span{line-height:1.3;font-size:14px;white-space:pre-line;font-weight:690}
#goose-ui #goose-stop{font-size:13px;min-height:28px;padding:4px 8px}
#page-direction{position:absolute;top:14vh;left:50%;display:flex;align-items:center;gap:7px;transform:translateX(-50%);background:var(--pool);padding:8px 14px 8px 8px;border-radius:30px;font-weight:690;white-space:nowrap}
#page-direction svg{height:25px;width:25px;color:var(--duck);fill:var(--duck)}
#shoo{position:absolute;left:var(--pad);bottom:4.4vh}
#goose-ui #shoo:not([aria-disabled=true]){background:var(--duck);color:var(--pool);border-color:var(--duck)}
#goose-ui #shoo:not([aria-disabled=true]) kbd{border-color:#04182780;color:#041827}
#goose-ui.hit{box-shadow:inset 0 0 19vh -4vh #ff823f80}
#goose-ui.pulse{box-shadow:inset 0 0 12vh -5vh #ffeb7585}
#goose-result{position:absolute;left:50%;top:26%;min-width:242px;max-width:90vw;transform:translate(-50%,-50%);text-align:center;
background:var(--pool);border-top:3px solid var(--duck);padding:19px 25px;display:grid;gap:9px}
#goose-result strong{font-size:21px;line-height:1.23;color:var(--duck)}
#goose-result span{font-weight:600;font-size:14px}
#goose-result div{display:flex;justify-content:center;gap:11px}
#goose-ui #goose-again{color:#11212b;background:var(--duck)}
#hud.honking #roam,#hud.honking #hints,#hud.honking #ring{display:none}
@media(pointer:coarse){
  #goose-ui kbd{display:none}
  #goose-ui #shoo{left:auto;right:calc(var(--touch-right) + 80px);bottom:calc(var(--excuse-bottom) - 3px);
    width:62px;height:62px;padding:0;border-radius:50%;font-size:13px;gap:2px;flex-direction:column}
  #goose-start{top:calc(4vh + 59px)}
  #goose-ui #goose-start{font-size:12px;min-height:39px;padding:5px 10px}
  #goose-timer{top:3vh;padding:7px 11px;gap:4px 11px}
  #goose-timer .label,#goose-timer em,#goose-timer span{font-size:12px}
  #goose-timer b{font-size:34px}
  #goose-timer em{max-width:40vw;white-space:normal}
}
@media(max-width:675px) and (orientation:portrait){
  #page-direction{top:calc(3vh + 138px);font-size:14px}
  #goose-ui #goose-start{left:4vw;top:calc(4vh + 48px)}
  #goose-timer{left:4vw;top:2.25vh}
  #goose-result{top:31%}
}
@media(max-height:480px){
  #goose-timer{gap:3px 8px}
  #goose-timer b{font-size:29px}
  #goose-timer em{max-width:182px}
  #page-direction{top:6vh;font-size:14px}
  #goose-result{top:38%;padding:11px 16px}
  #goose-result strong{font-size:17px}
}
@media(max-width:560px){
  body:has(#hud.honking:not([hidden])) #evening{display:none}
}
@media(max-width:392px){
  body:has(#hud.honking:not([hidden])) #full{display:none}
}
`

function pageMarker(group){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const part=(make,name)=>{
    const m=new T.Mesh(geometry(make),mat)
    m.name=name
    m.layers.set(1)
    m.visible=false
    group.add(m)
    return m
  }
  const gold=0xffd451,ink=0x223349
  const paper=part(b=>{
    b.box(.049,-.033,-.035,.661,.933,.031,ink,.068)
    b.box(.027,-.023,-.022,.655,.926,.019,gold)
    b.box(0,0,0,.643,.901,.017,0xfff9e4)
    b.box(-.047,.302,.019,.445,.094,.012,ink)
    b.box(-.033,.164,.019,.483,.026,.011,0xea8a36)
    for(let j=0;j<5;j++){
      const w=[.482,.303,.52,.397,.197][j]
      b.box(-.271+w*.5,.058-j*.078,.018,w,.024,.01,0x4b6687)
    }
    b.plane([.146,-.444,.021],[.316,-.447,.021],[.316,-.268,.021],null,0xe4a855)
    b.rod([-.151,-.562,0],[0,-.684,0],.033,gold)
    b.rod([.151,-.562,0],[0,-.684,0],.033,gold)
  },'Lecture notes')
  const ring=part(b=>{
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18
      b.box(Math.sin(a)*2.5,0,Math.cos(a)*2.5,.331,.026,.09,i%4?gold:0xfffaec,a)
    }
  },'Collect')
  return (event,yaw)=>{
    const show=event.state==='ready'||event.state==='hunt'
    paper.visible=ring.visible=show
    if(!show)return
    const [x,z]=papers[event.target]
    paper.position.set(x,1.38+.126*Math.sin(event.clock*3.4),z)
    paper.rotation.set(.126,-yaw,.097*Math.sin(event.clock*3.711),'YXZ')
    ring.position.set(x,.067,z)
    ring.rotation.y=event.clock*.492
  }
}

export function gooseGame(group,player,bike,jumpToStart,flash){
  const hud=document.getElementById('hud')
  const root=document.createElement('div')
  root.id='goose-ui'
  root.innerHTML=`<style>${style}</style>
    <button id="goose-start" hidden>
      <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff9de" d="M1 19C7 21 10 15 16 17L19 23C17 30 6 27 1 19Z"/>
        <path fill="#bed4db" d="M1 18q10-1 15 2C11 26 6 22 1 18Z"/>
        <path fill="#08121b" stroke="#fffc" stroke-width="1.18" d="M14 17q4 0 3-8C16 3 24 1 26 7l5 2-7 2q-3 3-1 9c0 2-2 4-5 5Z"/>
        <path fill="#fff9de" d="M18.4 8q3.7 1 5-.5l.7 2q-2.7 4-5.5.6Z"/><circle fill="#fff9de" cx="23" cy="6" r=".82"/></svg>
      <strong>Goose Attack</strong><span>30 s</span><kbd>G</kbd>
    </button>
    <div id="goose-timer" hidden><div class="label">GOOSE ATTACK</div><button id="goose-stop"></button><b></b><span></span><em></em></div>
    <div id="page-direction" hidden><svg viewBox="0 0 24 24"><path d="M12 3 4 21 12 16 20 21Z"/></svg><span></span></div>
    <button id="shoo" hidden><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m4-12q6 8 0 16"/></svg><span></span><kbd>E</kbd></button>
    <section id="goose-result" hidden><strong></strong><span></span><div><button id="goose-again"></button><button id="goose-done"></button></div></section>`
  hud.append(root)
  const el=s=>root.querySelector(s)
  const marker=pageMarker(group)
  const game=flock(sound)
  const active=()=>['ready','hunt'].includes(game.state)
  const running=()=>game.state!=='idle'
  function sound(key,pitch){
    if(key==='ready')fx('tick')
    if(key==='go')fx('start')
    if(key==='paper')fx('clear')
    if(key==='honk')honk(pitch)
    if(key==='tagged'){honk(.87);flash(t('被追上了！扣 3 秒','Tagged!  −3 s'),.87)}
    if(key==='repel'){
      play(1292,.27,.124,0,2174)
      play(2292,.242,.071,.107,1424,'triangle')
    }
    if(key==='won')fx('win')
    if(key==='lost')fx('late')
  }
  function cancel(){
    if(running())game.cancel()
    hud.classList.remove('honking')
    root.classList.remove('pulse','hit')
  }
  function start(){
    if(!player().playing||player().below)return
    const {x,z}=player()
    if(!running()&&!onLawn(x,z)){
      flash(t('到 Front Campus 大草坪再按 G','Press G on the Front Campus lawn'),2.1)
      return
    }
    const [a,b]=startPen
    jumpToStart(a,b,Math.atan2(papers[0][0]-a,b-papers[0][1]))
    game.begin(bike.on)
    flash(t('拿回 3 页讲义，躲开大鹅！','Recover 3 pages. Dodge the geese!'),2.54)
  }
  guardPlaySurface(root,()=>player().playing)
  for(const [id,fn] of [['start',start],['again',start],['stop',cancel],['done',cancel]])
    bindAction(el('#goose-'+id),fn)
  bindAction(el('#shoo'),game.repel)
  const number=el('#goose-timer b'),status=el('#goose-timer span'),hint=el('#goose-timer em')
  const arrow=el('#page-direction svg'),goal=el('#page-direction span'),shoo=el('#shoo')
  const prompt=el('#goose-start'),result=el('#goose-result')
  const write=(el,value)=>{if(el.textContent!==value)el.textContent=value}
  function draw(x,z,yaw){
    const live=active()
    marker(game,yaw)
    hud.classList.toggle('honking',live)
    prompt.hidden=player().below||!onLawn(x,z)||running()||!document.getElementById('bearing').hidden
    el('#page-direction').hidden=el('#goose-timer').hidden=shoo.hidden=!live
    result.hidden=live||!running()
    root.classList.toggle('hit',live&&game.hit>.38)
    root.classList.toggle('pulse',live&&game.pulse>.24)
    if(!result.hidden){
      const won=game.state==='won'
      write(el('#goose-result strong'),won?t('讲义全找回来了！','All notes recovered!'):
        game.reason==='time'?t('时间到了','Time’s up'):t('离开了大草坪','Outside the lawn'))
      write(el('#goose-result span'),(won?game.age.toFixed(2)+' s':game.target+' / 3')+
        t('　·　被追上 '+game.hits+' 次','   ·   Tags '+game.hits))
      write(el('#goose-again'),t('再来一次','Retry'))
      write(el('#goose-done'),t('继续漫游','Free roam'))
      if(!onLawn(x,z)&&Math.hypot(x,z)>81)cancel()
    }
    if(!live)return
    const [a,b]=papers[game.target]
    arrow.style.transform='rotate('+(Math.atan2(a-x,z-b)-yaw)+'rad)'
    write(goal,t('讲义 ','Page ')+(game.target+1)+' · '+Math.ceil(Math.hypot(a-x,b-z))+' m')
    write(el('#goose-stop'),t('退出','Quit'))
    write(number,game.age<0?'30.0':(roundSeconds-game.age).toFixed(1))
    number.style.color=game.age>23?'#ffac68':'#fffdfa'
    write(status,t('已找回','Pages')+'\n'+game.target+' / 3')
    write(hint,game.state==='ready'?t('预备…','Get ready…'):game.near<6?
      game.call>0?t('快跑！','Run!'):t('吹哨赶走大鹅','Whistle to scatter geese'):t('避开大鹅，被追上扣 3 秒','Lose 3 s for each tag'))
    shoo.setAttribute('aria-disabled',String(game.call>0))
    write(shoo.querySelector('span'),game.call>0?game.call.toFixed(1):t('吹哨','Whistle'))
  }
  function input(code){
    if(code==='KeyG'){if(active())cancel();else start()}
    else if(code==='KeyE'&&active())game.repel()
    else return false
    return true
  }
  return { game,start,active,input,draw,cancel,dispose(){cancel();root.remove()} }
}
