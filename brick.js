// Printed plate and lines from ASI, Epigraphia Indica XXI, no. 32.
// PDF pages 262 (whole plate) and 260 (crop x42 y594 w578 h144 of 760 × 1021).
export function mountBrick(host,{playCue,notify,earn,images}){
 const file=k=>images?.['assets/brick-'+k+'.webp'] || 'assets/brick-'+k+'.webp'
 const source=(url,t)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>'
 const pub='https://commons.wikimedia.org/wiki/File:Epigraphia_Indica_Vol_21.pdf?page='
 const choices=[
 ['取','Grasping','Grasping comes after craving. Find the link just before craving.'],
 ['受','Feeling','Contact conditions feeling. Feeling conditions craving.'],
 ['生','Birth','Birth comes later, just before aging and death. Try the link after contact.']
 ]
 const item=(i)=>'<button type="button" class="bk-piece" data-stone="'+i+'" aria-label="'+choices[i][1]+' '+choices[i][0]+'"><span lang="zh-Hant">'+choices[i][0]+'</span>'+choices[i][1]+'</button>'
 host.innerHTML=`<article class="bk" aria-label="A sūtra in clay">
 <section class="bk-left">
  <div class="bk-head"><span>Plate B &nbsp; / &nbsp; Nālandā</span><button type="button" class="bk-glass" aria-pressed="false" aria-describedby="bk-assist"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5 M5 8h6M8 5v6"/></svg> <span>Magnify</span></button></div>
  <span id="bk-assist" hidden>When magnified, use the arrow keys here or move over the plate to inspect the inscription.</span>
  <div class="bk-plate">
   <img draggable="false" src="${file('plate')}" alt="Historical printed plate of Brick B. The Sanskrit inscription runs across a single face in twenty-three numbered lines.">
   <div class="bk-lens" hidden aria-hidden="true"></div>
  </div>
  <div class="bk-caption"><span>23 lines on one face</span><span>Epigraphia Indica &nbsp; XXI</span></div>
  <details class="bk-record"><summary>Object record &amp; sources</summary>
  <p>J. A. Page’s team found two inscribed bricks in small votive stūpas near Nālandā’s main stūpa in 1924. Brick A carries writing across four faces. Brick B carries all 23 lines on top. The vertical folds belong to the printed plate.</p>
  <p>N. P. Chakravarti, <i>Two Brick Inscriptions from Nalanda</i>, Archaeological Survey of India, 1931–32. ${source(pub+'256','Find context, pp. 193–194')} · ${source(pub+'262','Plate B')} · ${source(pub+'260','Transcription, p. 197')}. Scans via Wikimedia Commons, marked public domain. The transcription is cropped to lines 3–4.</p>
  <p>${source('https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002242820','Jin-il Chung’s 2017 re-examination')} compares the Sanskrit with Chinese and Tibetan versions. The underline marks the repeated word in the earlier edition. The caption uses normalized Sanskrit spelling. The Chinese gaps are part of the exercise. The Tibetan term in the solution comes from the glossary of Toh 211.</p>
  <p>${source('https://github.com/cbeta-org/xml-p5/blob/master/T/T02/T02n0124.xml#L94','CBETA · T02, no. 124, 0547b19')}<br>${source('https://84000.co/translation/toh211.pdf','84000 · Toh 211, §§1.4, 1.11–1.13 and glossary g.10')}</p></details>
 </section>
 <section class="bk-right">
  <div class="bk-kicker">Dependent arising &nbsp; / &nbsp; Lines 3–4</div>
  <h2>A sūtra in clay</h2>
  <p>In 1924, excavators found two bricks bearing the same Sanskrit teaching in small stūpas at Nālandā. Look at the end of line 3 in this printed reading of Brick B. One word appears twice.</p>
  <figure class="bk-extract"><img draggable="false" src="${file('reading')}" alt="Printed transcription. On line 3, the word vedanā repeats and carries over to line 4."><i aria-hidden="true"></i></figure>
  <div class="bk-caption"><span>vedanā &nbsp;·&nbsp; vedanā-</span><span>Chakravarti &nbsp; / &nbsp; p. 197</span></div>
  <p class="bk-task">Which character fills both gaps in Xuanzang’s Chinese version? Tap a tile or drag it into either space.</p>
  <div class="bk-line" lang="zh-Hant" aria-label="Chinese parallel with the same word hidden in two places">觸緣<span class="bk-gap"></span><span class="bk-comma">，</span><span class="bk-gap"></span>緣愛</div>
  <div class="bk-choices">${[0,1,2].map(item).join('')}</div>
  <div class="bk-feedback" aria-live="polite"></div>
  <div class="bk-bottom"><button class="bk-hint" type="button">Read a clue</button><button type="button" data-do="shelf:3">Field notes ↗</button></div>
 </section>
 </article>`
 const root=host.firstElementChild, $=s=>root.querySelector(s)
 const plate=$('.bk-plate'),lens=$('.bk-lens'),toggle=$('.bk-glass'),line=$('.bk-line'),feedback=$('.bk-feedback'),hint=$('.bk-hint')
 const pieces=[...root.querySelectorAll('.bk-piece')]
 let solved=false, drag=null, glass=false, hitTime=-1000, frame=0, posX=.79, posY=.24
 const controller=new AbortController()
 const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal})
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
 lens.style.backgroundImage='url("'+file('plate')+'")'
 function moveLens(x,y){
  const w=plate.clientWidth,h=plate.clientHeight,d=lens.offsetWidth,zoom=2.7
  if(!w||!h||!glass)return
  x=clamp(x,0,w); y=clamp(y,0,h); posX=x/w;posY=y/h
  lens.style.left=clamp(x-d/2,0,w-d)+'px'
  lens.style.top=clamp(y-d/2,0,h-d)+'px'
  lens.style.backgroundSize=w*zoom+'px '+h*zoom+'px'
  lens.style.backgroundPosition=(lens.clientWidth/2-x*zoom)+'px '+(lens.clientHeight/2-y*zoom)+'px'
 }
 function magnify(on){
  glass=on;toggle.setAttribute('aria-pressed',String(on))
  toggle.lastElementChild.textContent=on?'Close lens':'Magnify'
  lens.hidden=!on;plate.classList.toggle('bk-active',on)
  if(on)moveLens(plate.clientWidth*posX,plate.clientHeight*posY)
 }
 const aim=e=>{const r=plate.getBoundingClientRect();moveLens(e.clientX-r.left,e.clientY-r.top)}
 listen(toggle,'click',()=>magnify(!glass))
 listen(toggle,'keydown',e=>{
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!glass||!dir)return
  e.preventDefault()
  e.stopPropagation()
  moveLens(plate.clientWidth*(posX+dir[0]*.044),plate.clientHeight*(posY+dir[1]*.033))
 })
 listen(plate,'pointermove',e=>{if(glass)aim(e)})
 listen(plate,'pointerdown',e=>{if(!e.isPrimary)return; if(!glass)magnify(true);aim(e);plate.setPointerCapture(e.pointerId)})
 listen(window,'resize',()=>{if(glass)magnify(true)})
 listen(hint,'click',()=>{
  if(solved)return
  if(root.classList.contains('bk-miss')){root.classList.remove('bk-miss');pieces.forEach(p=>p.classList.remove('bk-selected'));fill('')}
  playCue('page')
  feedback.textContent='Toh 211, §1.12 describes three possibilities for this link. It can be pleasant, painful or neutral.'
  hint.textContent='Clue open';reveal()
 })
 const reveal=()=>{
  if(window.innerWidth<=900){
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>{if(root.isConnected)feedback.scrollIntoView({block:'nearest'})})
  }
 }
 const fill=s=>root.querySelectorAll('.bk-gap').forEach(el=>{el.textContent=s})
 function choose(i){
  if(solved)return
  const [glyph,word,explanation]=choices[i]
  pieces.forEach((p,j)=>p.classList.toggle('bk-selected',j===i))
  fill(glyph);solved=i===1
  root.classList.toggle('bk-miss',!solved)
  feedback.textContent=explanation
  if(!solved){
   hint.textContent='Read a clue'
   playCue('wrong');reveal()
   return
  }
  root.classList.add('bk-done')
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&line.animate){
   root.querySelectorAll('.bk-gap').forEach((el,idx)=>el.animate([{transform:'translateY(5px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:220,delay:idx*85,fill:'backwards'}))
  }
  line.setAttribute('aria-label','觸緣受，受緣愛')
  pieces.forEach(p=>p.disabled=true)
  feedback.innerHTML='<strong><span lang="sa-Latn">vedanā</span> · <span lang="bo">ཚོར་བ།</span> · <span lang="zh-Hant">受</span> · '+word+'</strong>'+explanation+'<small>CBETA T02, no. 124, 0547b19 &nbsp; / &nbsp; Toh 211, g.10</small>'
  hint.outerHTML='<button type="button" data-do="close">Return to courtyard →</button>'
  reveal()
  earn()
 }
 function resetDrag(){
  if(drag){drag.el.style.transform='';drag.el.classList.remove('bk-moving');line.classList.remove('bk-over');drag=null}
 }
 pieces.forEach((el,i)=>{
  listen(el,'click',e=>{if(!e.detail||performance.now()-hitTime>400)choose(i)})
  listen(el,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||solved||drag)return
   drag={el,x:e.clientX,y:e.clientY,moving:false,id:e.pointerId}
   el.setPointerCapture(e.pointerId)
  })
  listen(el,'pointermove',e=>{
   if(drag?.el!==el||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moving&&Math.hypot(dx,dy)<6)return
   drag.moving=true;el.classList.add('bk-moving')
   el.style.transform='translate('+dx+'px,'+dy+'px) rotate(-3deg)'
   const r=line.getBoundingClientRect()
   line.classList.toggle('bk-over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8)
  })
  listen(el,'pointerup',e=>{
   if(drag?.el!==el||drag.id!==e.pointerId)return
   const commit=!drag.moving||line.classList.contains('bk-over')
   resetDrag();hitTime=performance.now()
   if(commit)choose(i)
  })
  listen(el,'pointercancel',resetDrag)
  listen(el,'lostpointercapture',resetDrag)
 })
 const record=$('.bk-record')
 listen(record,'toggle',()=>{if(record.open)frame=requestAnimationFrame(()=>record.scrollIntoView({block:'nearest'}))})
 return ()=>{controller.abort();cancelAnimationFrame(frame);resetDrag()}
}
