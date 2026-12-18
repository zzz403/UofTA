import {t,language} from '../../language.js'
import {guardPlaySurface,bindAction} from '../../touch.js'
import {play} from '../../sound.js'
import {van,atCounter,refill,boostTime,price,lunchBreak} from './lunch.js'
import {foodTruck} from './truck.js'
import {lunchView} from './wrap.js'

const style=`
#lunch{position:absolute;left:50%;bottom:14vh;transform:translateX(-50%);display:flex;align-items:center;
 max-width:min(94vw,475px);background:#052e28f7;border:1px solid #fff3c877;padding:7px;gap:8px;
 color:#fff3cd;border-radius:15px;box-shadow:0 6px 18px #0411124f;text-shadow:none;text-align:left}
#lunch button{font:650 15px/1.2 var(--font);display:flex;align-items:center;min-height:48px;white-space:nowrap;
 color:#fff3cd;gap:9px;touch-action:none;border-radius:10px;padding:0 10px;letter-spacing:0}
#lunch button:focus-visible{outline:2px solid white}
#lunch button:active{transform:scale(.96)}
#lunch #flavour{background:#ffffff13;color:#fff4ce}
#lunch #flavour:hover{background:#ffffff23}
#lunch #take-wrap{background:#ffd366;color:#0f2e28}
#lunch #take-wrap[aria-disabled=true]{background:#d2c7a8}
#lunch button svg{width:22px;height:22px}
#lunch kbd{margin:0;border-color:currentColor;border-radius:5px;font:600 13px/1 var(--font);min-width:22px;text-shadow:none}
#lunch strong,#lunch small{display:block;white-space:nowrap}
#lunch strong{font:700 16px/1.25 var(--font)}
#lunch small{font:500 12px/1.4 var(--font);color:#e8dcbc}
#lunch .order{padding:2px 6px}
#lunch .order b{color:#ffcf59}
#lunch[data-mode=snack]{bottom:13vh}
#lunch[data-mode=snack] #take-wrap{min-width:125px;justify-content:center}
#lunch[data-hot=true] #take-wrap{background:#ff945f}
#lunch-boost{position:absolute;left:var(--pad);top:calc(6vh + 73px);color:#fdf3d8;
 font:650 14px/1.2 var(--font);padding:9px 13px 12px 13px;text-shadow:none;overflow:hidden;
 border-radius:8px;background:#112a22df;font-variant-numeric:tabular-nums;pointer-events:none}
#lunch-boost i{position:absolute;left:0;bottom:0;height:3px;background:#ffcb57;width:100%;transform-origin:0 50%}
#hud.ordering #hints,#hud.ordering #bike-panel:has(#cycle[aria-pressed=false]){display:none}
@media (pointer:coarse),(max-width:620px){
 #lunch{max-width:96vw;gap:5px;padding:5px;bottom:calc(var(--excuse-bottom,20vh) + 73px)}
 #lunch button{font-size:14px;gap:6px;padding:0 9px;min-height:46px}
 #lunch button svg{width:18px;height:18px}
 #lunch .order{padding:0 4px}
 #lunch strong{font-size:14px}
 #lunch small{font-size:11px}
 #lunch[data-mode=snack]{bottom:calc(var(--excuse-bottom,20vh) + 18px)}
 #lunch[data-mode=snack] #take-wrap{min-width:94px}
}
@media (pointer:coarse){
 #lunch kbd{display:none}
}
@media (max-width:360px){
 #lunch{gap:4px}
 #lunch button{font-size:13px;padding:0 6px}
 #lunch button svg{display:none}
 #lunch strong{font-size:13px}
}
@media(max-width:1050px) and (min-aspect-ratio:1/1){
 #lunch,#lunch[data-mode=snack]{bottom:max(9px,env(safe-area-inset-bottom))}
}
@media(max-width:726px) and (min-aspect-ratio:1/1){
 #lunch{bottom:14px}
 #lunch button svg{display:none}
 #lunch button{font-size:13px;min-height:42px}
 #lunch strong{font-size:13px}
}`
function sound(order){
 if(order==='sale'){
   play(995,.17,.072,0,1002)
   play(1320,.269,.087,.093,1320)
   play(3900,.141,.091,.186,1100,'noise')
 } else if(order==='bite'){
   for(let i=0;i<6;i++)play(3640-i*281,.082,.192-i*.021,.286+i*.028,725,'noise')
   play(246,.138,.097,.341,82)
   play(903,.133,.17,.463,206,'noise')
 }else{
   play(159,.14,.068,0,130,'triangle')
 }
}
export function canteen(group,shadows,renderer,player,canEat,flash){
 const lunch=lunchBreak()
 const hud=document.getElementById('hud')
 const css=document.createElement('style')
 css.textContent=style;document.head.append(css)
 const panel=document.createElement('div')
 panel.id='lunch';panel.hidden=true
 panel.innerHTML=`<div class="order" role="status"><strong></strong><small></small></div>
 <button id="flavour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-4-4m4 10H4l4 4"/></svg><span></span><kbd>Q</kbd></button>
 <button id="take-wrap"><span></span><kbd>E</kbd></button>`
 const boost=document.createElement('div')
 boost.hidden=true;boost.id='lunch-boost'
 boost.innerHTML='<span></span><i></i>'
 hud.append(panel,boost)
 const flavour=panel.querySelector('#flavour'),buy=panel.querySelector('#take-wrap')
 let vendor,hand,key='',status=''
 function serving(){
    const p=player()
    return canEat()&&p.playing&&!p.air
 }
 function input(code){
   if(!serving())return false
   const near=atCounter(player())
   if(code==='KeyQ'&&near&&lunch.swap()){
     play(lunch.spicy?590:413,.104,.039,0,710,'triangle')
     return true
   }
   if(code!=='KeyE'||!near&&lunch.order===null)return false
   const what=lunch.use(near)
   if(what)sound(what)
   if(what==='sale')flash('',0)
   return true
 }
 bindAction(flavour,()=>input('KeyQ'))
 bindAction(buy,()=>input('KeyE'))
 guardPlaySurface(panel,serving)
 function update(){
   const can=serving(),snack=!!lunch.order
   const mode=!can?'':snack?'snack':atCounter(player())?'menu':''
   const n=Math.ceil(lunch.energy)
   const active=n&&canEat()&&player().playing
   if(active){
     if(status!==n+language){
       status=n+language
       boost.firstChild.textContent=t('沙威玛加速 · '+n+' 秒','Shawarma sprint · '+n+'s')
     }
     boost.lastChild.style.transform='scaleX('+(lunch.energy/boostTime).toFixed(3)+')'
   }
   boost.hidden=!active
   const empty=lunch.credit<price,seconds=empty?Math.ceil(refill-lunch.accrued):0
   const k=[language,mode,lunch.credit,lunch.bites,lunch.spicy,seconds,lunch.action>0].join('/')
   if(k===key)return
   key=k
   hud.classList.toggle('ordering',!!mode)
   panel.hidden=!mode
   if(!mode)return
   panel.dataset.mode=mode
   panel.dataset.hot=String(lunch.spicy)
   flavour.hidden=snack
   const kind=lunch.spicy?t('辣味','Spicy'):t('蒜香','Garlic')
   flavour.querySelector('span').textContent=kind
   flavour.setAttribute('aria-label',t('切换口味，当前','Change flavour, now ')+kind)
   panel.querySelector('strong').textContent=snack?t(kind+'鸡肉卷',kind+' wrap'):t('沙威玛','Shawarma')
   panel.querySelector('small').textContent=!snack&&empty?t(seconds+' 秒后补券','Refill in '+seconds+'s'):t('餐券余额 '+lunch.credit,lunch.credit+' meal tickets')
   buy.querySelector('span').textContent=snack?t('吃一口 '+(3-lunch.bites)+'/3','Bite  '+(3-lunch.bites)+'/3'):t('购买 · '+price+' 券','Buy · '+price)
   buy.setAttribute('aria-disabled',String(snack?lunch.action>0:empty))
 }
 function step(dt){
    if(lunch.step(dt,canEat()))play(1011,.34,.061,0,1211,'triangle')
 }
 function draw(x,z,time){
    if(!vendor&&Math.hypot(x-van.x,z-van.z)<151)vendor=foodTruck(group,shadows)
    vendor?.(x,z,time,lunch)
    update()
 }
 function held(aspect,yaw,phase,speed,time){
    if(!lunch.order||!canEat())return
    if(!hand)hand=lunchView(renderer)
    hand.view(lunch,aspect,yaw,phase,speed,time)
 }
 function dispose(){
    css.remove();panel.remove();boost.remove();hud.classList.remove('ordering')
    hand?.dispose()
 }
 return {lunch,draw,update,step,input,held,dispose,get visible(){return !panel.hidden}}
}
