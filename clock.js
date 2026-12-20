// Yijing's morning sequence. The water levels illustrate the principle, not elapsed minutes.
const drum='<svg viewBox="0 0 116 92" aria-hidden="true"><defs><linearGradient id="wcwood" x2="0" y2="1"><stop stop-color="#ebae66"/><stop offset=".32" stop-color="#a44327"/><stop offset="1" stop-color="#471a12"/></linearGradient><radialGradient id="wcleather" cx=".35" cy=".3" r=".76"><stop stop-color="#ffe8b5"/><stop offset=".68" stop-color="#db9f5e"/><stop offset="1" stop-color="#813d22"/></radialGradient></defs><ellipse cx="61" cy="80" rx="49" ry="7" fill="#090603" opacity=".5"/><path d="M30 15Q54 -2 93 15Q117 45 93 74Q65 86 30 79Z" fill="url(#wcwood)" stroke="#c78c5c"/><path d="M33 17L94 19L62 32L102 40L62 51L98 63L56 67L90 75L44 77M65 10Q82 39 70 80M87 14Q102 34 89 75" stroke="#efbe82" stroke-width="2.4" fill="none"/><ellipse cx="37" cy="46" rx="29" ry="34" fill="#6f2a16" stroke="#d38c4c" stroke-width="2"/><ellipse cx="37" cy="46" rx="25" ry="30" fill="url(#wcleather)" stroke="#f6d99a" stroke-dasharray="2 4" stroke-width="3"/><ellipse cx="37" cy="46" rx="11" ry="14" fill="#6d3826" opacity=".65"/><g class="wc-stick"><path d="M5 83L30 56" fill="none" stroke="#f0b776" stroke-width="5" stroke-linecap="round"/><ellipse cx="31" cy="55" rx="7" ry="8" fill="#fff1ce" stroke="#99552d"/></g></svg>'
const conch='<svg viewBox="0 0 116 92" aria-hidden="true"><defs><linearGradient id="wcshell" x2=".55" y2="1"><stop stop-color="#936040"/><stop offset=".3" stop-color="#fff7cf"/><stop offset=".65" stop-color="#ecd4ad"/><stop offset="1" stop-color="#955634"/></linearGradient></defs><ellipse cx="58" cy="80" rx="43" ry="6" fill="#090603" opacity=".5"/><g transform="rotate(-20 58 47)" stroke="#b18962" fill="url(#wcshell)"><path d="M9 47Q10 36 19 35Q29 16 38 24Q47 7 60 23C78 17 75 41 106 53L104 63Q74 49 66 77Q47 86 39 70Q24 73 21 60Q12 57 9 47"/><path d="M17 36Q32 36 21 60M34 22Q52 40 35 70M48 19Q71 37 48 73M57 20Q74 33 59 49" fill="none" stroke-width="2"/><path d="M104 63Q79 58 69 76Q60 89 41 75Q36 63 50 50Q68 33 82 43L106 53Z"/><path d="M99 58Q75 54 67 71Q58 82 46 72Q42 63 57 51Q69 39 99 58" fill="#b16a42"/><path d="M67 70Q51 74 53 61Q60 49 77 52Q67 54 67 70" fill="#673824" stroke="none"/></g></svg>'

function basin(){
 const waves=Array.from({length:14},(_,i)=>'<ellipse class="wc-wave" cx="300" cy="217" rx="'+(94+i*11)+'" ry="'+(35+i*4.1)+'" fill="none" stroke="'+(i%2?'#84c1b0':'#f2d699')+'" stroke-width="'+(i%3+1)*.65+'" stroke-dasharray="25 63 56 19 72 101" opacity=".22" style="animation-delay:-'+i*.85+'s"/>').join('')
 const ribs=Array.from({length:41},(_,i)=>{
  const a=(i-20)*.074, x=Math.sin(a), h=Math.cos(a)
  return '<path d="M'+(300+254*x)+' '+(230+93*h)+'Q'+(300+243*x)+' '+(300+90*h)+' '+(300+154*x)+' '+(351+59*h)+'" fill="none" stroke="#f5c587" opacity=".23" stroke-width="1.25"/>'
 }).join('')
 return `<svg viewBox="0 0 600 464" role="img" aria-label="A perforated copper bowl floats in a larger copper vessel. Water rises inside it and the bowl sinks.">
 <defs>
  <linearGradient id="wc-bronze"><stop stop-color="#562414"/><stop offset=".08" stop-color="#bb5f34"/><stop offset=".19" stop-color="#74321c"/><stop offset=".27" stop-color="#db7640"/><stop offset=".34" stop-color="#ffd298"/><stop offset=".43" stop-color="#c16a3c"/><stop offset=".56" stop-color="#8b3920"/><stop offset=".77" stop-color="#451b11"/><stop offset=".91" stop-color="#7c3822"/><stop offset="1" stop-color="#b66037"/></linearGradient>
  <linearGradient id="wc-shade" x2="0" y2="1"><stop stop-color="#1b0a03" stop-opacity=".8"/><stop offset=".45" stop-color="#aa481f" stop-opacity=".1"/><stop offset="1" stop-color="#1d0b05" stop-opacity=".86"/></linearGradient>
  <radialGradient id="wc-bowl" cx=".42" cy=".7" r=".8"><stop stop-color="#f1a364"/><stop offset=".38" stop-color="#b9552c"/><stop offset=".85" stop-color="#511c0f"/><stop offset="1" stop-color="#361509"/></radialGradient>
  <radialGradient id="wc-water" cx=".36" cy=".65" r=".72"><stop stop-color="#7bafa0"/><stop offset=".44" stop-color="#336461"/><stop offset=".89" stop-color="#102f32"/><stop offset="1" stop-color="#071d20"/></radialGradient>
  <radialGradient id="wc-shadow"><stop stop-color="#030100" stop-opacity=".9"/><stop offset=".68" stop-color="#090401" stop-opacity=".6"/><stop offset="1" stop-color="#100c09" stop-opacity="0"/></radialGradient>
  <pattern id="wc-marks" width="30" height="17" patternUnits="userSpaceOnUse"><path d="M1 5h10m3 8h14" stroke="#ffdf99" stroke-width="2" opacity=".3" stroke-linecap="round"/><path d="M8 9h10m2-5h7" stroke="#401505" opacity=".42" stroke-linecap="round"/></pattern>
  <clipPath id="wc-interior"><ellipse cx="300" cy="211" rx="247" ry="90"/></clipPath>
  <clipPath id="wc-cupclip"><ellipse cx="300" cy="147" rx="99" ry="38"/></clipPath>
  <clipPath id="wc-floatclip"><path class="wc-above" d="M0 0H600V228H0Z"/></clipPath>
  <path id="wc-body" d="M32 207C36 317 110 427 300 427S564 317 568 207Z"/>
  <clipPath id="wc-outline"><use href="#wc-body"/></clipPath>
 </defs>
 <ellipse cx="298" cy="408" rx="282" ry="50" fill="url(#wc-shadow)"/>
 <ellipse cx="300" cy="389" rx="134" ry="46" fill="url(#wc-bronze)" stroke="#74331b" stroke-width="3"/>
 <use href="#wc-body" fill="url(#wc-bronze)"/><use href="#wc-body" fill="url(#wc-marks)" opacity=".43"/><use href="#wc-body" fill="url(#wc-shade)"/>
 <g clip-path="url(#wc-outline)">${ribs}</g>
 <path d="M40 258C98 386 502 386 560 258M44 271C100 397 500 397 556 271M103 365Q300 490 497 365" fill="none" stroke="url(#wc-bronze)" stroke-width="6"/>
 <ellipse cx="300" cy="209" rx="271" ry="108" fill="url(#wc-bronze)" stroke="#efb17c" stroke-width="1.8"/>
 <ellipse cx="300" cy="206" rx="266" ry="102" fill="none" stroke="#752c15" stroke-width="3"/>
 <ellipse cx="300" cy="210" rx="250" ry="92" fill="url(#wc-bowl)" stroke="#ffd28e" stroke-width="3"/>
 <g clip-path="url(#wc-interior)">
   <ellipse cx="300" cy="224" rx="247" ry="89" fill="url(#wc-water)"/>${waves}
   <ellipse cx="301" cy="226" rx="136" ry="46" fill="url(#wc-shadow)"/>
   <path d="M76 208q8 -37 132 -56M115 228q23 28 82 36M416 273q43 -11 60 -22" stroke="#f7e2b7" opacity=".47" fill="none" stroke-width="3" stroke-dasharray="42 8 3 6 23 12"/>
 </g>
 <g clip-path="url(#wc-interior)">
   <ellipse class="wc-waterline" cx="300" cy="202" rx="86" ry="28" fill="none" stroke="#ffe2a7" stroke-dasharray="8 5 27 10 100 3" stroke-width="1.6" opacity=".7"/>
 </g>
 <g clip-path="url(#wc-floatclip)"><g class="wc-cup">
  <path d="M196 147Q201 232 300 232Q399 232 404 147Z" fill="url(#wc-bronze)" stroke="#652413" stroke-width="2"/>
  <path d="M198 157C211 209 389 209 402 157M206 180C229 221 371 221 394 180" fill="none" stroke="#ffd699" stroke-width="2" opacity=".65"/>
  <ellipse cx="300" cy="147" rx="104" ry="41" fill="url(#wc-bowl)" stroke="#ffd394" stroke-width="4"/>
  <ellipse cx="300" cy="165" rx="5" ry="3" fill="#311107" stroke="#e89449"/>
  <g clip-path="url(#wc-cupclip)"><ellipse class="wc-fill" cx="300" cy="165" rx="1" ry="1" fill="url(#wc-water)" stroke="#9ec7aa"/><ellipse class="wc-inner" cx="300" cy="165" rx="1" ry="1" fill="none" stroke="#d5f3ce" opacity=".7"/></g>
 </g></g>
 <g clip-path="url(#wc-interior)">
  <path class="wc-edge" fill="none" stroke="#badac0" stroke-width="1.4" opacity=".85"/>
  <g class="wc-splash" opacity="0"><ellipse cx="300" cy="221" rx="125" ry="46" fill="none" stroke="#d6f1cb" stroke-width="2"/><ellipse cx="300" cy="221" rx="145" ry="54" fill="none" stroke="#c2e2c2" stroke-dasharray="67 42 9 4" stroke-width="1.6"/></g>
 </g>
 </svg>`
}

export function mountClock(host,{playCue,earn}){
 host.innerHTML=`<section class="wc">
 <div class="wc-scene">
  <div class="wc-caption">Nālandā &nbsp; / &nbsp; Seventh century</div>
  <button class="wc-vessel" aria-label="Float the copper bowl">${basin()}</button>
  <div class="wc-caption wc-scale">Copper vessel &nbsp; · &nbsp; Sinking bowl</div>
 </div>
 <div class="wc-notes">
   <div class="wc-line"><span class="wc-count"></span><button class="wc-audio"></button></div>
   <h2>Keep the morning watch</h2>
   <div class="wc-score" aria-hidden="true"></div>
   <div class="wc-instruction" role="status" aria-live="polite" aria-atomic="true"></div>
   <div class="wc-controls">
     <button data-hit="D" title="Strike drum (D)" aria-keyshortcuts="D">${drum}<span>Strike drum</span></button>
     <button data-hit="C" title="Blow conch (C)" aria-keyshortcuts="C">${conch}<span>Blow conch</span></button>
   </div>
   <div class="wc-actions"><button class="wc-float"></button><button data-do="shelf:1">Field notes</button></div>
   <details><summary>How Yijing describes the clock</summary>
   <p>A pinhole let water into a copper bowl. A timekeeper adjusted the opening with the seasons. Eight sinkings marked the interval from morning to noon. The first four made up the first division of the day.</p>
   <p>Count one beat, then two, then three. At the fourth sinking strike four beats, blow the conch twice and strike once more. The signal at noon was different. Here time is compressed and the vessels and sounds are imagined.</p>
   <a href="https://www.rarebooksocietyofindia.org/book_archive/196174216674_10154058887746675.pdf#page=215" target="_blank" rel="noopener noreferrer">Yijing, chapter 30 · J. Takakusu translation ↗</a><br>
   <a href="https://raw.githubusercontent.com/cbeta-org/xml-p5/master/T/T54/T54n2125.xml" target="_blank" rel="noopener noreferrer">Chinese text · T54 no. 2125, 0225c24–0226a08 ↗</a>
   </details>
 </div></section>`
 const $=s=>host.querySelector('.wc-'+s), root=$('scene').parentNode
 const cup=$('cup'), water=$('fill'), inner=$('inner'), wave=$('splash'),controls=$('controls'), start=$('float'),vessel=$('vessel')
 const sequence=['D','DD','DDD','DDDDCCD'], reduce=document.body.classList.contains('reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const waterline=$('waterline'), above=$('above'), edge=$('edge')
 let round=0, beat=0, phase='ready', frame=0, ac=null, sound=document.querySelector('[data-do="sound"]')?.getAttribute('aria-pressed')==='true'
 function tone(c){
  if(!sound)return
  try{
   ac ||= new AudioContext()
   if(ac.state==='suspended')ac.resume().catch(()=>{})
   const t=ac.currentTime, drum=c==='D'
   for(const [f,q] of (drum?[[167,.38],[313,.11],[685,.045]]:[[222,.14],[444,.058],[666,.034],[888,.015]])){
    const v=ac.createOscillator(),g=ac.createGain()
    v.frequency.setValueAtTime(f,t);v.frequency.exponentialRampToValueAtTime(f*(drum?.48:1.06),t+(drum?.12:.26))
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(q,t+(drum?.006:.10))
    g.gain.exponentialRampToValueAtTime(.0001,t+(drum?.5:.93))
    v.connect(g).connect(ac.destination);v.start(t);v.stop(t+1)
   }
  }catch{sound=false;audioLabel()}
 }
 function audioLabel(){
  $('audio').textContent=sound?'Sound on':'Sound off'
  $('audio').setAttribute('aria-pressed',String(sound))
 }
 $('audio').onclick=()=>{sound=!sound;audioLabel();if(sound)tone('D');else ac?.suspend().catch(()=>{})}
 audioLabel()
 function draw(p){
  const f=Math.min(1,p/.85), sink=Math.max(0,(p-.85)/.15)
  const dy=f*54+sink*31
  cup.setAttribute('transform','translate(0 '+dy+')')
  cup.setAttribute('opacity',1-.89*sink)
  const t=Math.min(1,Math.sqrt((30+dy)/85)), r=198*t-94*t*t
  const line='M'+(300-r)+' 202 A'+r+' '+(r*.31)+' 0 0 0 '+(300+r)+' 202'
  waterline.setAttribute('rx',r+5)
  waterline.setAttribute('ry',r*.31+2)
  edge.setAttribute('d',line)
  above.setAttribute('d',line+' H600V0H0V202 Z')
  for(const [e,m] of [[water,1],[inner,.66]]){
   e.setAttribute('cy',165-18*f)
   e.setAttribute('rx',Math.sqrt(f)*101*m)
   e.setAttribute('ry',Math.sqrt(f)*39*m)
  }
  wave.setAttribute('opacity',.3*f+.49*sink)
  wave.setAttribute('transform','translate(300 221) scale('+(.77+.35*p)+') translate(-300 -221)')
 }
 function show(miss=false){
  const done=phase==='done',active=phase==='signal',fill=phase==='filling',pattern=sequence[round]
  $('count').textContent=done?'Morning signal complete':'Immersion '+(round+1)+' of 4'
  $('score').innerHTML=sequence.map((s,i)=>'<div class="'+(done||i<round?'past':i===round?'now':'')+'">'+s.split('').map((c,j)=>'<i class="'+(c==='C'?'shellmark ':'')+(done||i<round||i===round&&j<beat?'played':'')+'"></i>').join('')+'</div>').join('')
  const next=pattern[beat],count=(pattern.slice(beat).match(/^D+|^C+/)||[''])[0].length
  const action=next==='C'?'Blow the conch':'Strike the drum'
  $('instruction').textContent=done?'The first division of daylight is complete. Four more sinkings would take the community to noon.':active?(miss?'Try the other instrument. ':'')+action+(count>1?' '+count+' times.':' once.')+(round===3&&beat<4?' Next, two conch calls and a final beat.':''):fill?'Water enters through the pinhole. Wait for the bowl to sink, or skip ahead.':round?'You sounded the signal. Empty the bowl and float it again.':'Float the copper bowl. When it sinks, announce the time with a single drumbeat.'
  for(const b of controls.children){ b.disabled=!active;b.classList.toggle('lit',active&&b.dataset.hit===next) }
  start.disabled=active
  start.textContent=done?'Play again':active?'Bowl submerged':fill?'Skip to sinking':round?'Refloat bowl':'Float bowl'
  vessel.disabled=active||done
  vessel.setAttribute('aria-label',start.textContent)
  $('scale').textContent=done?'Four immersions · First division':active?'Bowl submerged · Give the signal':fill?'Water entering the bowl':'Copper vessel · Sinking bowl'
 }
 function sank(){
  const focus=document.activeElement===start||document.activeElement===vessel
  cancelAnimationFrame(frame);phase='signal';draw(1);show()
  if(focus)controls.children[0].focus({preventScroll:true})
 }
 function begin(){
  if(phase==='filling')return sank()
  if(phase==='done'){round=beat=0;phase='ready';draw(0);show();return}
  if(phase!=='ready')return
  phase='filling';draw(0);show()
  if(reduce)return sank()
  const t=performance.now()
  function advance(now){const p=Math.max(0,(now-t)/2450);if(p>=1)return sank();draw(p);frame=requestAnimationFrame(advance)}
  frame=requestAnimationFrame(advance)
 }
 start.onclick=vessel.onclick=begin
 controls.onclick=e=>{
  const b=e.target.closest('[data-hit]')
  if(!b||phase!=='signal')return
  const c=b.dataset.hit
  if(c!==sequence[round][beat]){playCue('wrong');show(true);return}
  tone(c)
  if(!reduce)b.querySelector('svg').animate?.([{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:225})
  beat++
  if(beat===sequence[round].length){
   if(round===3){phase='done';show();start.focus({preventScroll:true});earn();return}
   round++;beat=0;phase='ready';draw(0)
  }
  show()
  if(phase==='ready')start.focus({preventScroll:true})
 }
 const onKey=e=>{
  if(!root.isConnected||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  const b=e.code==='KeyD'?controls.children[0]:e.code==='KeyC'?controls.children[1]:null
  if(b&&!b.disabled){e.preventDefault();e.stopPropagation();b.click()}
 }
 window.addEventListener('keydown',onKey,true)
 draw(0);show()
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('keydown',onKey,true);ac?.close().catch(()=>{})}
}
