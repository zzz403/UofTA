export const pickerSkin = `
#tracks {
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
  background:#0c1821;border:0;color:var(--paper);font:600 16px var(--font);
  margin:0;padding:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;
  --margin:max(env(safe-area-inset-left,0px),var(--pad));--gap:clamp(14px,3.2vh,44px);
}
#tracks::backdrop{background:#0c1821}
#tracks .cover,#tracks .veil{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#tracks .cover{object-fit:cover;object-position:57% 44%;transition:opacity .19s}
#tracks .veil{background:
  linear-gradient(90deg,#07121cf7,#04121be8 19%,#07131d9c 37%,#09131e10 59%),
  linear-gradient(0deg,#09141efd,#0a151fea 13%,#06111cc2 32%,#07162010 69%,#0b121a80)}
#tracks .grid{position:relative;min-height:100%;padding:max(env(safe-area-inset-top,0px),4vh) var(--margin) max(env(safe-area-inset-bottom,0px),6vh);display:grid;
  grid-template-columns:clamp(280px,30.5vw,490px) 1fr;
  grid-template-rows:auto 1fr auto;grid-template-areas:"top top" "rows lead" "rows cta";
  gap:var(--gap) clamp(36px,7.6vw,170px);max-width:1840px;margin:auto}
#tracks header{grid-area:top;display:flex;align-items:center;justify-content:space-between}
#tracks header b{display:inline-flex;align-items:center;gap:.65em;font-weight:850;letter-spacing:.095em;font-size:14px;text-shadow:0 2px 7px #03142066}
#tracks header i{width:22px;height:15px;transform:skew(-24deg);background:repeating-linear-gradient(90deg,var(--tint) 0 5px,transparent 5px 8px)}
#tracks button{font-weight:670;min-height:40px;touch-action:manipulation}
#tracks button:hover{color:var(--tint)}
#tracks button:focus-visible{outline:2px solid var(--tint);outline-offset:4px}
#tracks header svg{transform:scaleX(-1)}
#tracks section{grid-area:rows;display:flex;flex-direction:column;justify-content:flex-end}
#tracks h2{font-weight:800;font-size:clamp(14px,1.28vw,21px);text-transform:uppercase;letter-spacing:.135em;margin:0 0 .97em}
#track-list {display:grid;gap:clamp(4px,1.13vh,12px)}
#track-list button{--row:#11212cf5;background:var(--row);color:#f7fafc;
  border:1px solid #ffffff21;min-height:clamp(58px,10.8vh,122px);
  display:grid;grid-template-columns:auto 1fr auto;gap:.92em;padding:0 1em;
  box-shadow:0 1px 8px #0002;text-align:left;font-size:clamp(15px,1.42vw,23px);
  border-left:4px solid var(--tint);transition:transform .18s,color .16s}
#track-list button i{font:400 1.46em/1 Anton;transform:skew(-10deg);color:var(--tint)}
#track-list button svg{width:3.14em;height:2.22em;color:var(--tint)}
#tracks #track-list button[aria-pressed=true]{--row:var(--tint);color:#0b1921;transform:translateX(.55em);border-color:var(--tint)}
#track-list button[aria-pressed=true] :is(i,svg){color:inherit}
#tracks article{grid-area:lead;align-self:end;max-width:780px;text-shadow:0 2px 12px #071018b5}
#tracks .spec,#track-route,#tracks .numbers,#tracks .numbers span,#tracks footer{display:flex;align-items:center}
#tracks .spec{font-size:clamp(12px,1.12vw,17px);text-transform:uppercase;letter-spacing:.07em;font-weight:800;gap:1em}
#track-tag {background:var(--tint);color:#081a21;text-shadow:none;padding:.32em .87em;clip-path:polygon(.5em 0,100% 0,calc(100% - .5em) 100%,0 100%)}
#track-title{font:400 clamp(43px,6vw,110px)/1.13 Anton,var(--font);text-transform:uppercase;margin:.22em 0 .17em;
transform:skew(-9deg);transform-origin:left bottom;letter-spacing:-.01em;text-shadow:0 2px 12px #07101844;white-space:nowrap}
:lang(zh) #track-title{font-family:var(--font);font-weight:950;letter-spacing:-.035em;margin:.28em 0 .23em}
#track-route{gap:.49em;font-size:clamp(16px,1.64vw,27px);font-weight:650;letter-spacing:-.01em}
#track-route svg{color:var(--tint);stroke-width:2.6;width:1.25em;height:1.25em}
#track-tip{font-weight:450;max-width:34em;line-height:1.46;color:#f1f4fa;min-height:2.92em;margin:.72em 0 1em;font-size:clamp(15px,1.26vw,22px)}
#tracks .numbers{gap:1.36em;font-size:clamp(14px,1.27vw,19px);font-variant-numeric:tabular-nums}
#tracks .numbers span{gap:.42em}
#tracks .numbers svg{color:var(--tint);width:1.22em;height:1.22em}
#tracks footer{grid-area:cta;gap:clamp(12px,2.8vw,54px)}
#tracks #track-play{color:#0d1b22;min-height:clamp(50px,8.2vh,85px);font-size:clamp(19px,1.88vw,30px);font-weight:810;
  padding:0 1.63em;background:var(--tint);clip-path:polygon(.81em 0,100% 0,calc(100% - .81em) 100%,0 100%)}
#tracks #track-play:focus-visible,#tracks #track-play:hover{background:#fffdf0}
#tracks #track-play svg{stroke-width:2.7;width:1.32em;height:1.32em}
#tracks #track-ranks{font-size:clamp(14px,1.4vw,20px)}
#track-ranks svg{width:1.3em;height:1.3em}
@media (max-height:610px) and (min-aspect-ratio:6/5){
  #tracks{--gap:2.65vh}
  #tracks .grid{padding-top:1.8vh;padding-bottom:max(4vh,env(safe-area-inset-bottom));grid-template-columns:32% 1fr;column-gap:5.8vw}
  #track-list button{font-size:clamp(12px,1.87vw,16px);padding:0 .7em;gap:.6em;min-height:13vh}
  #tracks header button{min-height:32px;font-size:14px}
  #tracks h2{font-size:12px;margin-bottom:.6em}
  #track-title{font-size:min(5.4vw,10.9vh)}
  #track-route{font-size:min(1.88vw,4.1vh)}
  #track-tip{font-size:clamp(12px,3.3vh,16px);margin:.43em 0 .67em}
  #tracks .spec,#tracks .numbers,#tracks #track-ranks{font-size:13px}
  #tracks #track-play{min-height:42px;font-size:17px}
}
@media (max-aspect-ratio:6/5),(max-width:680px) and (min-height:510px){
  #tracks{--gap:clamp(9px,2vh,25px);--margin:max(5vw,env(safe-area-inset-left))}
  #tracks .cover{height:57%;object-position:50% 40%}
  #tracks .veil{background:linear-gradient(0deg,#0b1721 44%,#0b1721dc 54%,#0b172108 84%,#08131c87)}
  #tracks .grid{grid-template-columns:1fr;grid-template-areas:"top" "lead" "rows" "cta";grid-template-rows:auto 1fr auto auto;
    padding-top:max(1.65vh,env(safe-area-inset-top));padding-bottom:max(3.4vh,env(safe-area-inset-bottom))}
  #tracks h2{font-size:12px;margin-bottom:.68em}
  #tracks header b{font-size:12px}
  #tracks article {max-width:none;padding-top:6vh}
  #track-title{font-size:clamp(30px,min(10vw,6.25vh),68px)}
  #track-route{font-size:clamp(12px,3.81vw,22px);gap:.35em}
  #track-tip{font-size:clamp(13px,3.55vw,18px);margin:.48em 0 .76em;min-height:2.9em;max-width:none}
  #track-list{gap:clamp(3px,.52vh,8px)}
  #track-list button{min-height:clamp(36px,5.92vh,72px);font-size:clamp(14px,3.97vw,21px);padding:0 .95em;gap:1em}
  #track-list button svg{width:2.72em;height:1.75em}
  #track-list button i{font-size:1.21em}
  #tracks #track-list button[aria-pressed=true]{transform:none}
  #tracks footer{justify-content:space-between;gap:8px}
  #tracks #track-play{min-height:clamp(46px,6.6vh,70px);font-size:clamp(16px,4.7vw,24px);padding:0 1.27em}
  #tracks #track-ranks{font-size:clamp(13px,3.63vw,20px);margin-right:.26em}
}
@media(max-height:700px) and (max-aspect-ratio:6/5){
  #tracks article {padding-top:2vh}
  #tracks .grid{row-gap:1.7vh}
  #track-tip{min-height:0;margin:.46em 0}
  #track-list button{min-height:6.18vh}
  #tracks h2{display:none}
}
@media(prefers-reduced-motion:reduce){#tracks *{transition:none!important}}
`
