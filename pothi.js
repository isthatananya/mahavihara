// The front and back of one leaf share the same 3D transform. Turn across the long edge.
export function mountPothi(host, {images,index,playCue,earn,book,reduced,save,progress}){
 const nepal=book===4, ms=nepal?1643:1464
 const ids=nepal?[1,3,5,7,9,11,247,267,279,295,303,315,329,445,447,449]:[1,3,5,7,9,11,453,455,457]
 const name=i=>'leaf-'+ms+'-'+i+'.webp', src=i=>images['assets/'+name(i)], record=i=>index.leaves[name(i)]
 const count=ids.length, target=nepal?316:5, leafNo=ids.indexOf(nepal?315:5)
 const state=progress
 let page=Math.min(count,Math.max(0,state.page||0)),loose=Number(state.loose)||0,found=state.found||0,zoom=false,busy=false,drag=null,turn=null,timer
 const done=()=>found===(nepal?1:7)
 const $=s=>host.querySelector(s)
 const persist=()=>save({page,loose,found})
 const cap=i=>record(i).label.replace(/^(\d+)([rv])$/,(_,n,s)=>n+' '+(s==='r'?'· front':'· reverse'))
 const cue=(msg)=>{$('.p-message').textContent=msg}
 const action=(id,label)=>'<button type="button" data-p="'+id+'">'+label+'</button>'
 host.innerHTML='<div class="p-table" style="--wood:url('+images['assets/table.webp']+')">'+
 '<div class="p-head"><div class="p-info"><small>'+(nepal?'Nepal  ·  1015 CE':'Bengal  ·  date debated')+' &emsp; / &emsp; MS Add.'+ms+'</small><h2>'+(nepal?'Find Nālandā on a leaf':'The keeper’s first bundle')+'</h2></div>'+
 '<div class="p-tools">'+action('loupe','<span>⌕</span> Lens')+action('source','Source')+'<button data-do="shelf:'+book+'">Field notes</button></div></div>'+
 '<div class="p-stage"><div class="p-desk"><div class="p-spread"></div></div><div class="p-lens"></div></div>'+
 '<div class="p-goal"><div class="p-clue"></div><div><div class="p-instruct"></div><p class="p-message" role="status"></p></div></div>'+
 '<div class="p-foot"><div class="p-nav">'+action('prev','← <span>Turn back</span>')+'<select aria-label="Jump to a selected leaf"></select>'+action('next','<span>Turn over</span> →')+'</div><div class="p-actions">'+action('bind','Retie')+action('again','Replay')+'<button data-do="map">Other tasks →</button></div></div>'+
 '<div class="p-source" hidden></div></div>'
 const root=$('.p-table'),stage=$('.p-stage'),desk=$('.p-desk'),spread=$('.p-spread'),select=$('.p-nav select'),lens=$('.p-lens')
 select.innerHTML=ids.map((id,i)=>'<option value="'+i+'">'+(i===0?'Wooden cover':(i===count-1?'Inner back board':'Folio '+cap(id)))+'</option>').join('')+'<option value="'+count+'">Back cover</option>'
 const place=(i,side)=>{
  if(i==null)return ''
  const board=i<3||i>=ids[count-1]
  return '<button class="p-leaf '+side+(board?' board':'')+'" data-id="'+i+'" aria-label="'+cap(i)+'. '+(side==='above'?'Turn back':'Turn over')+'"><img alt="" draggable="false" src="'+src(i)+'"><span class="p-folio">'+cap(i)+'</span></button>'
 }
 function ties(){
  return [1,2].map((bit,k)=>(loose&bit)?'':'<button class="p-tie t'+k+'" data-tie="'+bit+'" aria-label="Loosen '+(k?'right':'left')+' cord"><img draggable="false" alt="" src="'+images['assets/tie'+(+nepal)+'.webp']+'"></button>').join('')
 }
 function source(){
  const s=$('.p-source');s.hidden=!s.hidden
  if(s.hidden)return
  s.innerHTML='<div>'+action('source','Close ×')+'<small>Cambridge University Library</small><h2>MS Add.'+ms+'</h2><p>'+(nepal?'This manuscript from Nepal contains three texts. Near the end of chapter 19 of the Eight Thousand Lines, folio 157v has two painted panels. Jinah Kim identifies the left as Tārā of Vaiśālī and the right as Candragomin’s Lokanātha at Nālandā. <a target="_blank" rel="noopener" href="https://www.mdpi.com/2077-1444/16/7/900">Kim, table A1 ↗</a>':'The first leaf is a later replacement. On leaf 2, Rāhulabhadra’s hymn ends on the reverse and the Perfection of Wisdom in Eight Thousand Lines begins. Cambridge discusses two possible kings named Mahīpāla in the dating of the manuscript. The covers also have their own history.')+'</p><p>These photographs show a selection of '+(count-2)+' leaves and two boards. Folio numbers jump where leaves are omitted. The ties, stacking, perspective and tasks are an interpretation. Neither book has a confirmed place on an ancient Nālandā shelf.</p><p>Both faces are cropped for play. At a jump, facing images may come from distant parts of the book. Read the full scans for context.</p><div>'+[page?ids[page-1]+1:null,page<count?ids[page]:null].filter(Boolean).map(n=>'<a href="'+record(n).url+'" target="_blank" rel="noopener">Original '+cap(n)+' ↗</a>').join(' &nbsp; ')+'</div><p>Photographs © Cambridge University Library · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. Background masked, resized and compressed. Catalogue data '+(nepal?'<a href="https://creativecommons.org/licenses/by-nc/3.0/" target="_blank" rel="noopener">CC BY-NC 3.0</a>':'CC BY-NC 4.0')+'.</p></div>'
  s.querySelector('button').focus()
 }
 function goal(){
  const top=$('.p-instruct'),clue=$('.p-clue')
  clue.innerHTML=''
  root.classList.toggle('solved',done())
  $('[data-p=again]').hidden=!done()
  $('[data-p=bind]').hidden=loose===0
  if(done()&&loose===3&&page>0){
   top.textContent=nepal?'Seal earned · A portrait of Nālandā':'Seal earned · The palm-leaf keeper'
   cue(nepal?'The right panel on 157v shows Candragomin’s Lokanātha at Nālandā. The book itself was made in Nepal.':'On 2r the painter shares the leaf with a hymn. Turn it over to 2v, where the hymn gives way to the sūtra.')
   clue.innerHTML='<button data-do="'+(nepal?'study':'folio')+'">'+(nepal?'Compare texts':'Inspect 2r')+' ↗</button>'
  } else if(loose!==3){
   top.textContent=loose?'One cord left':'Unfasten the manuscript'
   cue('Pull each knot down or tap it to slip the cord off the cover.')
  } else if(page===0){
   top.textContent='Lift the wooden cover'
   cue('Drag the board up or tap it. Then lift the loose leaves by the long edge.')
  } else if(nepal){
   top.textContent='Find the painted figure on the reverse of 157'
   cue(page===leafNo+1?'Touch the painting that matches this detail.':page===leafNo?'Lift 157r to see the reverse.':'Jump to folio 157 below, then turn it over. The painting is on the upper leaf.')
   clue.innerHTML='<button class="p-sample" data-p="hint" aria-label="Locate folio 157" style="background-image:url('+src(316)+')"></button>'
  } else if((found&3)!==3){
   top.textContent='Find both holes on 2r · '+(+!!(found&1)+ +!!(found&2))+' of 2'
   cue(page===leafNo?'Tap the two dark holes between the blocks of writing on the lower leaf.':'Turn to the front of leaf 2. Look for three paintings on the same side.')
  } else{
   top.textContent='Find the middle miniature'
   cue(page===leafNo?'Touch the figure between the two cord holes.':'Return to 2r and inspect the painted panels.')
  }
 }
 function render(){
  const first=page===0,last=page===count
  root.classList.toggle('shut',first||last)
  root.classList.toggle('tied',loose!==3)
  spread.innerHTML=place(page?ids[page-1]+1:null,'above')+place(last?null:ids[page],'below')+(first?ties():'')
  if(page===leafNo&&!nepal) for(let [bit,x] of [[1,32.4],[2,69.4],[4,51]])if(found&bit)$('.below').insertAdjacentHTML('beforeend','<i class="p-found" style="left:'+x+'%"></i>')
  if(page===leafNo+1&&nepal&&done())$('.above').insertAdjacentHTML('beforeend','<i class="p-found" style="left:83.6%"></i>')
  select.value=page;select.disabled=loose!==3
  const jump=page>0&&page<count-1&&ids[page]!==ids[page-1]+2
  if(jump)spread.insertAdjacentHTML('beforeend','<div class="p-omitted">Selected leaves · intervening folios omitted</div>')
  $('[data-p=prev]').disabled=first
  $('[data-p=next]').disabled=last||loose!==3
  $('[data-p=next]').innerHTML='<span>'+(first?'Lift cover':'Turn over')+'</span> →'
  lens.hidden=true;goal();persist()
 }
 function finish(){
  clearTimeout(timer);timer=0;busy=false
  turn?.remove();turn=null;render()
 }
 function begin(sign){
  if(busy||loose!==3||page+sign>count||page+sign<0)return false
  let id=ids[sign===1?page:page-1],b=sign===1?$('.below'):$('.above')
  let box=b.getBoundingClientRect(),a=desk.getBoundingClientRect()
  turn=document.createElement('div');turn.className='p-moving'
  turn.innerHTML='<img draggable="false" src="'+src(id)+'"><img draggable="false" src="'+src(id+1)+'">'
  desk.append(turn)
  Object.assign(turn.style,{width:box.width+'px',height:box.height+'px',left:(box.left-a.left)+'px',top:(box.top-a.top)+'px',transformOrigin:'center center'})
  turn.y=sign*1;turn.offset=box.top+box.height/2-(a.top+a.height/2)
  let next=sign>0?(page<count-1?ids[page+1]:null):(page>1?ids[page-2]+1:null)
  if(next)b.outerHTML=place(next,sign>0?'below':'above');else b.style.visibility='hidden'
  lens.hidden=true;tilt(0)
  return true
 }
 function tilt(f){
  if(!turn)return
  let sign=turn.y,start=turn.offset,end=page+sign===0||page+sign===count?0:-sign*desk.clientHeight*.274
  let q=start*(1-f)+end*f
  turn.style.transform='translate3d(0,'+(q-start)+'px,'+Math.sin(Math.PI*f)*Math.min(90,desk.clientWidth*.095)+'px) rotateX('+((sign<0?180:0)+sign*f*180)+'deg)'
 }
 function settle(take=true){
  if(!turn)return
  const sign=turn.y
  busy=true
  if(take)playCue('page')
  if(reduced){if(take)page+=sign;finish();return}
  turn.getBoundingClientRect()
  turn.style.transition='transform 480ms cubic-bezier(.21,.64,.24,1)'
  tilt(take?1:0)
  if(take)page+=sign
  timer=setTimeout(finish,490)
 }
 function step(sign){if(begin(sign))settle()}
 function inspect(id,x,y){
  if(done()||id!==target)return false
  let bit=0
  if(!nepal){
   if(Math.abs(x-.324)<.052&&Math.abs(y-.54)<.38)bit=1
   if(Math.abs(x-.694)<.052&&Math.abs(y-.46)<.38)bit=2
   if((found&3)===3&&x>.445&&x<.578)bit=4
  }else if(x>.765&&x<.898)bit=1
  if(bit&&!(found&bit)){
   found|=bit;render();if(done())earn();else playCue('open')
  }else cue(nepal?'Compare the red arch in the small detail with the two painted panels.':(found&3)===3?'Look between the two holes, at the central painted figure.':'Look between the text blocks for two dark openings. You can turn on the lens.')
  return true
 }
 function focus(b,x,y){
  let a=b.getBoundingClientRect(),box=stage.getBoundingClientRect(),s=Math.max(164,Math.min(264,box.height*.52)),w=Math.max(1880,a.width*2.4),h=a.height*w/a.width
  lens.hidden=false
  Object.assign(lens.style,{height:s+'px',width:s+'px',left:Math.max(3,Math.min(box.width-s-3,x-box.left-s/2))+'px',top:Math.max(-8,Math.min(box.height-s+8,y-box.top-s*.68))+'px',backgroundImage:'url('+src(+b.dataset.id)+')',backgroundSize:w+'px '+h+'px',backgroundPosition:(s/2-(x-a.left)*w/a.width)+'px '+(s/2-(y-a.top)*h/a.height)+'px'})
 }
 stage.onpointerdown=e=>{
  const b=e.target.closest('.p-tie,.p-leaf')
  if(!b||busy||drag||e.button!==0||b.classList.contains('released'))return
  e.preventDefault()
  stage.setPointerCapture(e.pointerId)
  drag={b,x:e.clientX,y:e.clientY,id:e.pointerId,tie:+b.dataset.tie,sign:b.classList.contains('above')?-1:1}
  if(!drag.tie&&zoom)focus(b,e.clientX,e.clientY)
 }
 stage.onpointermove=e=>{
  if(!drag){
   const b=e.target.closest('.p-leaf')
   if(zoom&&b&&!busy)focus(b,e.clientX,e.clientY);else lens.hidden=true
   return
  }
  if(drag.id!==e.pointerId)return
  let {b,y,tie,sign}=drag,d=e.clientY-y
  if(tie)b.style.transform='translateY('+Math.min(150,Math.max(-18,d))+'px) rotate('+(-d*.04)+'deg)'
  else if(zoom)focus(b,e.clientX,e.clientY)
  else if(loose===3){
   if(!turn&&-sign*d>7)begin(sign)
   if(turn)tilt(Math.max(0,Math.min(1,-sign*d/(desk.clientHeight*.54))))
  }
 }
 function unbind(tie,b){
  if(loose&tie)return
  loose|=tie;playCue('page');persist();b.classList.add('released');b.disabled=true
  if(loose===3){select.disabled=false;$('[data-p=next]').disabled=false;root.classList.remove('tied')}
  goal()
 }
 stage.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {b,tie,x,y,sign}=drag;drag=null
  const moved=Math.hypot(e.clientX-x,e.clientY-y)
  if(tie){if(moved<9||e.clientY-y>=15)unbind(tie,b);else b.style.transform='';return}
  if(turn){settle((y-e.clientY)*sign>Math.min(45,desk.clientHeight*.17));return}
  if(loose!==3){cue('Undo the ties first. Pull down on the two knots.');return}
  const a=b.getBoundingClientRect()
  if(moved<10&&inspect(+b.dataset.id,(x-a.left)/a.width,(y-a.top)/a.height))return
  if(!zoom&&moved<10)step(sign)
  else if(zoom&&!done())cue('Turn off Lens to turn leaves. Tap a detail to check it.')
 }
 stage.onpointercancel=()=>{if(turn)settle(false);if(drag?.tie)drag.b.style.transform='';drag=null}
 stage.onpointerleave=()=>{if(!drag)lens.hidden=true}
 select.onchange=()=>{if(busy||drag||loose!==3){select.value=page;return}page=+select.value;playCue('page');render()}
 root.onclick=ev=>{
  if(busy||drag)return
  const b=ev.target.closest('button')
  if(!b)return
  if(ev.detail===0&&b.dataset.tie)return unbind(+b.dataset.tie,b)
  if(ev.detail===0&&b.dataset.id){
   if(+b.dataset.id===target&&!done())inspect(target,nepal?.84:!(found&1)?.324:!(found&2)?.694:.51,.5)
   else step(b.classList.contains('above')?-1:1)
   return
  }
  switch(b.dataset.p){
   case 'prev':step(-1);break
   case 'next':step(1);break
   case 'source':source();break
   case 'loupe':zoom=!zoom;b.setAttribute('aria-pressed',zoom);root.classList.toggle('zooming',zoom);lens.hidden=true;if(zoom){const el=$('.below')||$('.above'),a=el.getBoundingClientRect();focus(el,a.left+a.width*.5,a.top+a.height*.5)}else goal();break
   case 'hint':page=leafNo;render();break
   case 'again':found=0
   case 'bind':page=loose=0;render();break
  }
 }
 const onKey=e=>{
  if(e.target===select||busy||drag||!$('.p-source').hidden)return
  if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();step(1)}
  if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();step(-1)}
 }
 document.addEventListener('keydown',onKey)
 render()
 return ()=>{document.removeEventListener('keydown',onKey);clearTimeout(timer)}
}
