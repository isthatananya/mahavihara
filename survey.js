// The drawing follows ASI, Appendix 2, Site No. 1, Plan at Level 1 (15 January 2015).
// Survey coordinates below are drawing units, not distances or true-world coordinates.
const marks=[
 {id:'well',name:'Brick well',letter:'A',x:617,y:334,where:'Northwest corner of the open court',
  hint:'Stand at the west gate facing east. Water was close at hand in the first corner of the open court on your left.',
  note:'The plan marks a round well in the northwest corner. The lifting gear in the 3D scene is imagined.',
  trace:'<circle cx="617" cy="334" r="29"/><circle cx="617" cy="334" r="16" fill="#f4deae"/><path d="M617 334l40-22h27" fill="none"/>',
  art:'<path d="M17 41v28c0 24 86 24 86 0V41" fill="#b76b43"/><path d="M17 41v28c0 14 32 18 45 17V58" fill="#874329"/><ellipse cx="60" cy="41" rx="43" ry="18" fill="#dfac70"/><ellipse cx="60" cy="41" rx="29" ry="11" fill="#673a29"/><path fill="#729283" d="M35 46q24-8 50 0c-8 8-42 8-50 0Z"/><path d="M17 51c0 24 86 24 86 0M17 61c0 24 86 24 86 0M39 56v10m16 3v-9m18-2v9m19-14v10M26 62v10m22-5v11m17-9v10m20-13v10M28 30l10 5m22-12v6m32 0-10 6M20 46l12-2m66 5-10-4M46 58l5-7m21 6-3-6" fill="none"/>'},
 {id:'chambers',name:'Twin chambers',letter:'B',x:798,y:317,where:'Middle of the north side of the court',
  hint:'Two adjoining chambers held traces of charred rice. Their entrances opened south, toward the courtyard. Find the pair along its north edge.',
  note:'The charred rice suggests grain storage. The purpose of the two chambers remains uncertain.',
  trace:'<path d="M722 278h17v65h17v17h-34ZM772 360v-17h15v-65h19v65h17v17h-24v-7h-7v7ZM839 360v-17h17v-65h15v82h-8v-7h-7v7Z"/>',
  art:'<path fill="#d6a069" d="M9 35l29-16 73 12-27 18Z"/><path fill="#b0633c" d="M9 35l75 14v39L9 73Z"/><path fill="#703b24" d="M84 49l27-18v39L84 88Z"/><path d="M10 42l74 14 27-18M10 50l74 14 27-18M10 58l74 14 27-18M10 66l74 14 27-18M56 23L28 39m46-14L47 42m46-14L65 45M24 27l74 13" fill="none"/><path fill="#502b1c" d="M17 74V55h4v-6l8-5 9 9v6h4v20Zm35 7V61h4v-6l8-5 9 9v6h4v21Z"/><path d="M20 70l8-4 13 3m14 7 8-4 13 3" stroke="#d39459" fill="none"/>'},
 {id:'shrine',name:'Courtyard shrine',letter:'C',x:918,y:518,where:'Inside the court, just west of the east platform',
  hint:'The shrine stood inside the court, a short way west of the platform on the east side. A smaller shrine lay to its southwest.',
  note:'Repairs revealed traces of lime on the shrine. Its footprint preserves several phases of use.',
  trace:'<path d="M850 447h28v-3h18v4h10v11h10v17h48v6h4v4h11v11h22v16h-16v31h-3v40h-28v2h-74v-2h-30Z"/>',
  art:'<path fill="#bd7247" d="M5 60l43-19 67 14v15L70 91 5 76Z"/><path d="M5 60l65 15 45-20M70 75v16M5 68l65 15 45-20" fill="none"/><path d="M5 60l43-19 67 14-45 20Z" fill="#e5b982"/><path d="M19 60V43l32-16 49 10v17L69 69Z" fill="#a95836"/><path d="M19 43l50 10 31-16-49-10Z" fill="#e3ae72"/><path d="M19 51l50 10 31-16M69 69V53" fill="none"/><path d="M32 41V27l21-10 34 7v13L67 48Z" fill="#965234"/><path d="M32 27l35 7 20-10-34-7Z" fill="#e4b781"/><path d="M67 48V34M34 34l33 7 20-10" fill="none"/>'},
 {id:'stairs',name:'Brick stair',letter:'D',x:466,y:749,where:'Southwest corner beside the row of cells',
  hint:'At the west gate, turn right along the verandah. The stair to the upper rooms began in the southwest corner, beside the row of cells.',
  note:'The surviving brick stair gives evidence of an upper level. Its full height and roofline are uncertain.',
  trace:'<path d="M431 798V691h34v71h39v36Z" fill="#efd4a4"/><path d="M432 726h33m-33 11h33m-33 11h33m-33 11h33m16 4v34m6-34v34m6-34v34m6-34v34" fill="none"/>',
  art:'<path d="M7 72l15-8v-9l14-7v-9l15-7v-9l16-8 47 10v43L54 91 7 81Z" fill="#c57845"/><path d="M114 25v43L54 91v-9l15-8v-9l14-7v-9l15-7v-9Z" fill="#81452c"/><path d="M7 72l15-8 47 10-15 8ZM22 55l14-7 47 10-14 7ZM36 39l15-7 47 10-15 7ZM51 23l16-8 47 10-16 8Z" fill="#e7bb82"/><path d="M79 72l35-14M91 56l23-10M103 41l11-5" fill="none"/>'}
]
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function drawing(){
 const cells=[561,622,680,741,801,861,923,983,1045]
 // Use each recorded offset to place the staggered door reveals along the south verandah.
 const rooms=cells.map((x,i)=>{
  const a=x-17, b=x+23, w=i===0?41:42
  return `<path d="M${x} 795v-43h-17v-26h40v26h19v43Z" fill="none" stroke="#846649" stroke-width=".7"/>
  <path d="M${a} 725h40v27h${w-23}v43h-${w}v-43h-17Z" fill="#efdeba"/>
  <path d="M${a+1} 730h38M${b-2} 754h${w-24}v39" stroke="#ae7f57" fill="none" stroke-width="1.4"/>`
 }).join('')
 return `<svg class="sv-ink" viewBox="60 0 1360 965" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
 <pattern id="sv-fine" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><rect width="7" height="7" fill="#d8ba88"/><path d="M0 0v7m3.5-5v4" stroke="#704229" stroke-width="1.1" opacity=".67"/></pattern>
 <pattern id="sv-grid" width="63" height="63" patternUnits="userSpaceOnUse"><path d="M0 63V0h63" fill="none" stroke="#705234" opacity=".28"/></pattern>
 <marker id="sv-tip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0l8 4-8 4 2-4Z" fill="#a4472b"/></marker>
 </defs>
 <rect x="80" y="20" width="1320" height="925" fill="url(#sv-grid)" stroke="#725333" stroke-width="2"/>
 <rect x="88" y="28" width="1304" height="909" fill="none" stroke="#725333" stroke-width=".9"/>
 <g stroke="#755532" stroke-width="1.4">${repeat(37,i=>`<path d="M${110+i*35} 28v${i%5?6:15}m0 ${i%5?903:894}v-${i%5?6:15}"/>`)}</g>
 <g class="sv-type" fill="#543621"><text x="123" y="91" font-size="27">NĀLANDĀ</text>
 <text x="123" y="147" font-family="var(--serif)" font-size="55" letter-spacing="-1">Site 1</text>
 <path d="M123 169h186" stroke="currentColor" stroke-width="2"/>
 <text x="123" y="201" font-size="19">LEVEL 1</text>
 <text x="123" y="229" font-size="19">WEST GATE</text>
 <path d="M183 244v159l16 23" fill="none" stroke="currentColor" stroke-width="1.5"/>
 <text x="124" y="853" font-size="21">ENTRY</text>
 <path d="M121 872h173" stroke="#a4472b" marker-end="url(#sv-tip)" stroke-width="3"/>
 <text x="124" y="911" fill="#944128" font-size="22">FACING EAST</text>
 <text x="768" y="894" font-size="22" text-anchor="middle">SOUTH VERANDAH &amp; CELLS</text>
 <path d="M527 856h167l24-19h87l23 19h165" fill="none" stroke="#63442d" stroke-width="1.3"/>
 <text x="1352" y="908" font-size="18" text-anchor="end">PLAN STUDY / 01</text>
 </g>
 <g stroke="#624027" stroke-width="2.8" fill="url(#sv-fine)" stroke-linejoin="round">
 <path d="M399 119h61v-15h25v15h621v-17h43v15h109l-3 281h22v132h-25l2 297-247-3-605 2-2-194h-86v-96h87v-26h11v-24h15v4h5v26h46v-8h26v61h-26v-30h-45v44h45v-7h26v20h-26v-6h-45v10h45v7h26v22h-26v-3h-45v47h45v-19h26v150h40v-69l562-1v70h39v-16h27v16h46v-44h-46v12h-27v-36h27v-17h46v-43h-46v14h-27v-40h27v18h46v-46h-46v15h-27v-42h27v-9h47v-42h-47v33h-27v-83h31v16h69v-18h-6v-31h6v-17h-64v35h-37V364h-35v282h-22V279H561v275h122v119l372-9v23l-516 6-2-214h-61v-50h-45v30h-20v-9h-12v-13h-87V326h87Z"/>
 <path d="M339 357h60v41h-12l-8 11-29 2-11-12ZM1175 214h50v45h-50Z" fill="#efdeba"/>
 <path d="M340 540h63v58h-55v-32h55M311 437h28v-14h16v14m0 99v14h-16v-14" fill="none"/>
 ${rooms}
 </g>
 <g stroke="#7a5939" stroke-width="1.65" fill="none">
 <path d="M155 425h129v23h28v89h-44v21h-97v-20h-16Zm0 16h94v96h-94m112-90v90m0-55h45m-45 19h45M248 537v21M399 327v108m0 104v94M537 482v211M562 389h114v69m-115-3h115v37H561m115 0v34h24v22h12v123M677 497h116v-94h89v-22h-9m-115 18v99m-81 10h99l20 14h43m-56 42h69m-69 0v95h69v-76m-54 18h40v42h-40ZM1089 396h-38l-100 9v31h-60v-10h-40v20m-1 69h-12v-56h12m126-53v71m25 12h23v-89m0 0v155h62m-64-276v20l8 13 45-22v-13m-52 36 10 6 46-21M875 664v-25l174-15 12 15-186 15M1225 225h127v26h-97m0-19h97m-97 11h97"/>
 ${repeat(13,i=>`<path d="M${162+i*7} 441v96"/>`)}
 ${repeat(22,i=>`<path d="M${565+i*5} 455v37"/>`)}
 ${repeat(4,i=>`<path d="M${1006+i*5} 466v22"/>`)}
 ${repeat(5,i=>`<path d="M677 ${508+i*5}h18"/>`)}
 <path d="M468 102l5 12 5-12m640-4 7 14 7-14" stroke-width="1"/>
 </g>
 <g class="sv-type" fill="#69462d" font-size="19">
 <text x="1322" y="290" text-anchor="middle">DRAIN</text><path d="M1322 266v-23" stroke="#69462d" stroke-width="1.8"/>
 <text transform="translate(1080 551) rotate(-90)" font-size="17">PLATFORM</text>
 <text x="710" y="429" text-anchor="middle">COURT</text>
 <text transform="translate(1341 504) rotate(90)" text-anchor="middle" font-size="22">EAST</text>
 </g>
 <path d="M125 482H642" stroke="#994226" stroke-width="4" stroke-dasharray="20 8 4 8" marker-end="url(#sv-tip)" fill="none"/>
 <g transform="translate(1322 141)" stroke="#64452d" fill="none" stroke-width="2.1">
  <circle r="45"/><circle r="37"/><circle r="51" stroke-dasharray="1.8 5"/>
  <path d="M0-58V59M-61 0H61M-25 26l50-52m-50 0 50 52" stroke-width="1.3"/>
  <path d="M0-56l14 74L0 8l-14 10Z" fill="#f1daba"/><path d="M0-56v64l-14 10Z" fill="#6a3621"/>
  <text y="-65" text-anchor="middle" fill="#5a3924" font-family="var(--serif)" font-size="35" stroke="none">N</text>
 </g>
 ${marks.map((m,i)=>`<g data-reveal="${i}" stroke="#64331e" fill="#ad6240" stroke-width="3.7" stroke-linejoin="round" opacity="0">${m.trace}</g>`).join('')}
 </svg>`
}
function woodcut(m){
 return `<svg aria-hidden="true" viewBox="0 0 120 102"><g stroke="#4e2e21" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${m.art}</g></svg>`
}
export function mountSurvey(host,{playCue,notify,earn,images}){
 let selected=2, drag=null, suppress=false
 const done=new Set(), order=[2,0,3,1]
 host.innerHTML=`<section class="sv" aria-label="Restore the Site 1 plan">
  <div class="sv-desk">
   <figure class="sv-paper">
    ${drawing()}
    ${marks.map((m,i)=>`<button type="button" class="sv-zone" data-zone="${i}" aria-label="${m.letter} · ${m.where}" style="left:${(m.x-60)/13.6}%;top:${m.y/9.65}%"><span>${m.letter}</span></button>`).join('')}
   </figure>
   <p class="sv-dir"><b>W → E</b> Enter from the left. The courtyard view looks east, with north on your left.</p>
  </div>
  <div class="sv-notes">
   <div class="sv-kicker">Monastery 1 <span class="sv-total">0 / 4 placed</span></div>
   <h2>Restore the plan</h2>
   <p class="sv-instruct">Drag each piece onto the plan, or select a piece and then a letter.</p>
   <div class="sv-tray">${order.map(i=>`<button type="button" class="sv-piece" data-piece="${i}" aria-pressed="${selected===i}"><span class="sv-card">${woodcut(marks[i])}</span><span class="sv-title">${marks[i].name}</span></button>`).join('')}</div>
   <div class="sv-status" role="status" aria-live="polite"><b></b><p></p></div>
   <div class="sv-actions"><button type="button" data-do="shelf:2">Field notes ↗</button><button type="button" class="sv-repeat">Start over</button><button type="button" data-do="close" hidden>Courtyard →</button></div>
   <details><summary>Drawing, evidence &amp; controls</summary>
    <p>Redrawn from the Archaeological Survey of India’s <a target="_blank" rel="noopener noreferrer" href="https://whc.unesco.org/uploads/nominations/1502.pdf#page=301">Site 1 plan, sheet 01</a> of 15 January 2015. Cross-check the <a target="_blank" rel="noopener noreferrer" href="https://whc.unesco.org/uploads/nominations/1502.pdf#page=257">earlier plan</a> and <a target="_blank" rel="noopener noreferrer" href="https://whc.unesco.org/uploads/nominations/1502.pdf#page=62">description, pp. 43–45</a>.</p>
    <p>The survey combines several building phases. This simplified plan has no measurement scale. The carved pieces imagine the lost upper portions. The rice suggests possible storage in the paired chambers.</p>
    <p>Tab to a piece and press Enter, then Tab to a target and press Enter. You can also press 1–4 in tray order, then A–D to place it.</p>
   </details>
  </div>
 </section>`
 const root=host.querySelector('.sv'),q=s=>root.querySelector(s)
 const pieces=marks.map((_,i)=>q('[data-piece="'+i+'"]'))
 const zones=marks.map((_,i)=>q('[data-zone="'+i+'"]'))
 const state=q('.sv-status'),instruction=q('.sv-instruct'),initial=instruction.textContent
 const abort=new AbortController()
 const listen=(el,t,fn)=>el.addEventListener(t,fn,{signal:abort.signal})
 function message(title,body,wrong=false){
  state.querySelector('b').textContent=title
  state.querySelector('p').textContent=body
  state.classList.toggle('sv-error',wrong)
 }
 function select(i,play=true){
  if(done.has(i))return
  selected=i
  pieces.forEach((p,j)=>p.setAttribute('aria-pressed',String(j===i)))
  message(marks[i].name,marks[i].hint)
  if(play)playCue('page')
 }
 function target(i){
  if(done.has(i)||done.size===4)return
  if(selected!==i){
   playCue('wrong')
   message(marks[i].letter+' · Try another spot',marks[selected].hint,true)
   zones[i].classList.remove('sv-shake')
   void zones[i].offsetWidth
   zones[i].classList.add('sv-shake')
   return
  }
  const focused=root.contains(document.activeElement)
  done.add(i)
  q('[data-reveal="'+i+'"]').setAttribute('opacity','1')
  pieces[i].disabled=true
  pieces[i].setAttribute('aria-pressed','false')
  zones[i].disabled=true
  zones[i].setAttribute('aria-label',marks[i].letter+' · '+marks[i].name+' placed')
  instruction.textContent=marks[i].letter+' · '+marks[i].note
  q('.sv-total').textContent=done.size+' / 4 placed'
  if(done.size===4){
   q('h2').textContent='The plan is complete'
   const back=q('[data-do="close"]')
   back.hidden=false
   message('Four features placed','The well and paired chambers line the north side. The stair lies southwest, and the shrine sits inside the open court.')
   if(focused)back.focus({preventScroll:true})
   earn()
   return
  }
  playCue('page')
  select(order.find(j=>!done.has(j)),false)
  message('Next · '+marks[selected].name,marks[selected].hint)
  if(focused)pieces[selected].focus({preventScroll:true})
 }
 function reset(){
  finish()
  done.clear()
  instruction.textContent=initial
  q('h2').textContent='Restore the plan'
  q('.sv-total').textContent='0 / 4 placed'
  q('[data-do="close"]').hidden=true
  marks.forEach((m,i)=>{
   pieces[i].disabled=zones[i].disabled=false
   zones[i].classList.remove('sv-shake')
   zones[i].setAttribute('aria-label',m.letter+' · '+m.where)
   q('[data-reveal="'+i+'"]').setAttribute('opacity','0')
  })
  select(order[0])
 }
 function near(x,y){
  let best=-1,d=Infinity
  zones.forEach((z,i)=>{
   if(done.has(i))return
   const b=z.getBoundingClientRect(),dx=x-b.left-b.width/2,dy=y-b.top-b.height/2
   const n=Math.hypot(dx,dy)
   if(n<Math.max(25,b.width*.81)&&n<d){d=n;best=i}
  })
  return best
 }
 function finish(){
  drag?.ghost?.remove()
  zones.forEach(z=>z.classList.remove('sv-hover'))
  drag=null
 }
 pieces.forEach((p,i)=>{
  listen(p,'click',e=>{if(!suppress||e.detail===0)select(i)})
  listen(p,'pointerdown',e=>{
   if(e.button!==0||drag||p.disabled)return
   suppress=false
   p.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,i,x:e.clientX,y:e.clientY}
  })
  listen(p,'pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(!drag.ghost){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
    select(i)
    const ghost=drag.ghost=p.querySelector('.sv-card').cloneNode(true)
    ghost.classList.add('sv-carry')
    ghost.setAttribute('aria-hidden','true')
    root.append(ghost)
   }
   drag.ghost.style.left=e.clientX+'px'
   drag.ghost.style.top=e.clientY+'px'
   const dest=near(e.clientX,e.clientY)
   zones.forEach((z,j)=>z.classList.toggle('sv-hover',j===dest))
  })
  listen(p,'pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dest=near(e.clientX,e.clientY)
   suppress=!!drag.ghost
   finish()
   if(suppress&&dest>=0)target(dest)
  })
  listen(p,'pointercancel',finish)
  listen(p,'lostpointercapture',finish)
 })
 zones.forEach((z,i)=>listen(z,'click',()=>target(i)))
 listen(q('.sv-repeat'),'click',reset)
 listen(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||drag||!root.isConnected)return
  const k=e.key.toUpperCase()
  if(/^[1-4]$/.test(k)){e.preventDefault();select(order[Number(k)-1])}
  if(/^[ABCD]$/.test(k)){e.preventDefault();target('ABCD'.indexOf(k))}
 })
 select(selected,false)
 return ()=>{finish();abort.abort()}
}
