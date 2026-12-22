import {createMystery} from './mystery.js'
import {provenance,catalogue,fallbackText} from './catalogue.js'
import {mountPothi} from './pothi.js'
import {mountClock} from './clock.js'
import {mountSurvey} from './survey.js'
import {mountBrick} from './brick.js'
const tasks=['Open the manuscript','Keep the water clock','Rebuild the plan','Read the inscribed brick','Find Nālandā in a book']
const tasksInfo=['Unfasten the Bengal manuscript and inspect leaf 2.','Sound the drum and conch as the copper bowl sinks.','Fit the missing pieces into the plan of Monastery 1.','Inspect Brick B and complete a line in a Chinese parallel.','Locate a painting in the Nepal manuscript of 1015.']
import {icon,lotus} from './icons.js'
import {startWalk} from './explore.js'
import {stops} from './world.js'
import {shelves} from './content.js'
import {enableAudio,playCue} from './sound.js'
import {mountStudy} from './study.js'
import {mountFolio} from './folio.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const {images,data,notices}=JSON.parse($('#data').textContent)
$('#data').remove()
const modal=$('#modal'),host=$('#inside'),hint=$('#toast')
const storeKey='nalanda.court.v1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
let saveState={read:[],seals:[],pinned:[],restored:false,evening:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...saved}
saveState.bundles??={}
let walk,cleanup=null,pages=[],active=null,sound=false,lastToast,autoToast,savedOK=true,fragment=0,guess=null,trial=0
const symbols=['scroll','pen','stone','tower','book']
// A modern mark drawn after the wheel and facing deer described in the ASI guide, p. 37.
const sealMark=`<svg class="sigil" viewBox="0 0 84 84" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M42 3Q77 4 81 41Q80 76 43 81Q7 79 3 43Q4 8 42 3Z"/><circle cx="42" cy="42" r="34.6" stroke-width="1" stroke-dasharray="2 3"/><circle cx="42" cy="31" r="15"/><circle cx="42" cy="31" r="12.5"/><circle cx="42" cy="31" r="3"/><path d="M42 27V19" transform="rotate(0 42 31)"/><path d="M42 27V19" transform="rotate(45 42 31)"/><path d="M42 27V19" transform="rotate(90 42 31)"/><path d="M42 27V19" transform="rotate(135 42 31)"/><path d="M42 27V19" transform="rotate(180 42 31)"/><path d="M42 27V19" transform="rotate(225 42 31)"/><path d="M42 27V19" transform="rotate(270 42 31)"/><path d="M42 27V19" transform="rotate(315 42 31)"/><path d="M42 46V59M24 60H60M29 64H55M36 68H48"/><g transform=""><path d="M16 50q4 2 9 0l3-9 6 2 2 3-5 1-2 8 6 1v1H19l-4-3Zm12-8-5-4 1 4 3 2M22 53l-3 3"/></g><g transform="translate(84 0) scale(-1 1)"><path d="M16 50q4 2 9 0l3-9 6 2 2 3-5 1-2 8 6 1v1H19l-4-3Zm12-8-5-4 1 4 3 2M22 53l-3 3"/></g></svg>`
const count=()=>saveState.seals.length,complete=()=>count()===5&&saveState.restored
function notify(msg){(modal.open?modal:document.body).appendChild(hint);hint.textContent=msg;hint.classList.toggle('impression',/Seal earned|All five seals earned/.test(msg));if(hint.classList.contains('impression'))hint.insertAdjacentHTML('afterbegin',sealMark);hint.classList.add('show');clearTimeout(lastToast);lastToast=setTimeout(()=>hint.classList.remove('show'),3000)}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(saveState))}catch{if(savedOK)notify('Progress will last for this session.');savedOK=false}}
function addTo(key,id){if(!saveState[key].includes(id))saveState[key].push(id);save();update()}
const action=(code,text,cl='btn')=>'<button data-do="'+code+'" class="'+cl+'">'+text+'</button>'
const tag=s=>'<div class="eyelid">'+s+'</div>'
const link=(url,title)=>'<a href="'+e(url)+'" rel="noopener noreferrer" target="_blank">'+e(title)+' '+icon('external',14)+'</a>'
const mapSVG=(big=false)=>`<svg viewBox="0 0 160 160" class="plan" aria-hidden="true"><g transform="translate(80,80) scale(4.22)"><rect x="-12" y="-14" width="24" height="28" rx=".8" fill="#244640" stroke="#bea069" stroke-width=".35"/><rect x="-8.1" y="-10" width="16.2" height="20" fill="#112e2c" stroke="#a09363" stroke-width=".25"/><path d="M-6 -10H6 M-8 8V-9 M8 8V-9 M-2 10H2" stroke="#bb8765" stroke-width=".48" fill="none"/><circle cx="-6.15" cy="7.15" r="1.38" fill="none" stroke="#99ae91" stroke-width=".26"/><path d="M5 5.8h2M5 6.5h2M5 7.2h2M5 7.9h2" stroke="#bf9866" stroke-width=".35"/><path d="M-7 -11.9H7M-7 11.9H7M-10 9V-9M10 9V-9" fill="none" stroke="#b39460" stroke-dasharray="1 1" stroke-width=".45"/><circle cx="4.9" cy="-4.1" r="2.1" fill="#568267"/><rect x="-2.6" y="-9.8" width="5.2" height="5.2" fill="#967343"/>${stops.map((s,i)=>'<g transform="translate('+s.pos[0]+','+s.pos[2]+')"><rect x="-1.06" y="-1.06" width="2.12" height="2.12" transform="rotate(45)" stroke="#ffdc86" stroke-width=".23" fill="'+(saveState.seals.includes(i)?'#57b988':'#d28c35')+'"/>'+(big?'<text font-size="1.9" y=".69" text-anchor="middle" fill="#1a2219" font-weight="bold">'+(i+1)+'</text>':'')+'</g>').join('')}<g class="arrow" transform="translate(0 11.45)"><path d="M0 -2.15 -1.3 1.29 0 .65 1.3 1.29Z" stroke="#173832" stroke-width=".25" fill="#fffbe1"/></g></g><text font-size="11" font-weight="bold" fill="#f4dca6" x="80" y="14" text-anchor="middle">E</text><text font-size="10" font-weight="bold" fill="#f4dca6" x="9" y="84" text-anchor="middle">N</text></svg>`
function mapUpdate(pos){all('.plan .arrow').forEach(el=>el.setAttribute('transform','translate('+pos.x+' '+pos.z+') rotate('+pos.angle*180/Math.PI+')'))}
$('#logo').innerHTML=$('#loadlogo').innerHTML=sealMark
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
$('#markers').innerHTML=shelves.map((s,i)=>'<button class="beacon" hidden data-do="go:'+i+'" aria-label="'+e(tasks[i])+'"><span class="beaconicon">'+icon(symbols[i],22)+'</span><span class="bname">'+e(tasks[i])+'</span></button>').join('')
$('#x').innerHTML=icon('close',23);$('#back').innerHTML=icon('left')+'<span>Back</span>'
function update(){
 const done=count()===5
 $('#quest').innerHTML='<span class="medal">'+icon(complete()?'lotus':'seal',31)+'</span><span class="qcopy">'+tag(complete()?'Keeper of the library':done?'Final challenge':'Journal  /  Progress')+'<b>'+(complete()?'Archive complete':done?'Restore the verse':'The Five Seals')+'</b><span class="seals">'+symbols.map((_,i)=>'<i class="'+(saveState.seals.includes(i)?'earned':'')+'"></i>').join('')+'<small>'+count()+' / 5</small></span></span>'+icon('right',17)
 all('.beacon').forEach((el,i)=>{let yes=saveState.seals.includes(i);el.classList.toggle('earned',yes);el.firstChild.innerHTML=icon(yes?'check':symbols[i],22)})
 $('#minimap').innerHTML=mapSVG()+'<span>'+icon('map',12)+' Map</span>'
 if(walk)mapUpdate(walk.pos)
 for(let [key,on,label,offlabel,ic,ico] of [['time',saveState.evening,'Switch to day','Switch to dusk','sun','moon'],['sound',sound,'Mute sound','Turn on sound','sound','off']]){
  const b=$('[data-do='+key+']');b.title=on?label:offlabel;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on));b.innerHTML=icon(on?ic:ico)
 }
 document.body.classList.toggle('reduced',saveState.reduced)
}
function close(){
 cleanup?.();cleanup=null;hint.classList.remove('show');document.body.appendChild(hint);modal.close();pages=[];active=null;host.replaceChildren();document.body.classList.remove('panel');walk?.cancelMotion()
}
function screen(name,params=[],history=true){
 clearTimeout(autoToast);hint.classList.remove('show')
 if(history&&active)pages.push({...active,scroll:host.scrollTop})
 cleanup?.();cleanup=null;active={name,params};walk?.cancelMotion()
 let title={catalogue:'Shelves',record:'Reading',research:'Research register',activity:tasks[+params[0]],map:'Courtyard map',library:'Library',study:'Scripture room',shelf:'Archive',read:'Reading room',quiz:'Seal challenge',journal:'Your journal',help:'Guide & settings',folio:'Manuscript viewer',restore:'The last copy',credits:'Credits & permissions',reset:'Reset progress'}[name]
 if(name==='shelf'||name==='read'||name==='quiz')title=shelves[+params[0]].title
 modal.className='mode-'+name;$('#back').style.visibility=pages.length?'visible':'hidden';$('#modal-title').textContent=title
 host.innerHTML='';host.scrollTop=0
 if(!modal.open){modal.showModal();document.body.classList.add('panel');playCue('open')}
 $('#x').focus({preventScroll:true})
 const [first,second]=params
 const i=+first,j=+second
 switch(name){
 case 'activity':{
  let once=false
  const earn=()=>{
   if(once)return
   once=true
   const has=saveState.seals.includes(i)
   addTo('seals',i)
   playCue(complete()?'final':'seal')
   notify((has?'Seal already collected':count()===5?'All five seals earned. Open Journal to restore the verse.':'Seal earned · '+count()+' of 5'))
   if(count()===5&&!saveState.restored){
    const choice=document.createElement('button')
    choice.className='last-verse';choice.dataset.do='challenge';choice.textContent='Restore the verse →'
    host.prepend(choice)
   }
  }
  const mount=[mountPothi,mountClock,mountSurvey,mountBrick,mountPothi][i]
  cleanup=mount(host,{images,index:data.index,notify,playCue,earn,book:i,reduced:saveState.reduced,progress:saveState.bundles[i]||{},save:value=>{saveState.bundles[i]=value;save()}})
  break
 }
 case 'research':research();break
 case 'study':
  mountStudy(host,{data,playCue,notify,openChallenge:()=>beginTrial(),onRead:()=>{}},typeof first==='object'?first:{})
  break
 case 'folio':cleanup=mountFolio(host,{recto:images.recto,verso:images.verso,playCue,notify})||null;break
 case 'library':library();break
 case 'catalogue':catalogue(host,data,saveState.bundles);break
 case 'record':fallbackText(host,data,data.collection.records.find(r=>r.id===first),images);break
 case 'map':map();break
 case 'journal':journal();break
 case 'shelf':shelf(i);break
 case 'read':book(i,j);break
 case 'quiz':quiz(i);break
 case 'restore':restore();break
 case 'help':guide();break
 case 'credits':credits();break
 case 'reset':host.innerHTML='<div class="pad"><h2>Start again?</h2><p>This clears your saved leaf positions, seals, readings, scripture bookmarks and completed challenge, including the detective case and its best score on this device.</p><div class="row">'+action('back','Keep progress','btn light')+action('erase','Reset this game')+'</div></div>';break
 }
}
function back(){
 if(!pages.length){close();return}
 let p=pages.pop();screen(p.name,p.params,false);host.scrollTop=p.scroll
}
function map(){
 host.innerHTML='<div class="map-grid"><div class="bigmap">'+mapSVG(true)+'</div><div class="pad">'+tag('West gate · Facing east')+'<h2>Choose your task</h2><p>Five stations in a courtyard inspired by Monastery 1. The positions are compressed for play.</p>'+tasks.map((t,i)=>action('go:'+i,'<span class="num">'+(i+1)+'</span><span><b>'+t+'</b><small>'+tasksInfo[i]+'</small></span>'+icon(saveState.seals.includes(i)?'check':'right'),'route')).join('')+action('home',icon('home',17)+' Return to the entrance','textbtn')+'</div></div>'
 if(walk)mapUpdate(walk.pos)
}
function research(){
 let list=data.research
 host.innerHTML='<div class="pad research">'+tag('Research register  /  December 2026')+'<h2>What survives of Nālandā?</h2><p>Search the evidence behind the five tasks, from excavation drawings to manuscript studies. Each entry distinguishes a published finding from a proposal or a reconstruction. The records are offline. Original sources open online.</p><label>Search the register<input type="text" inputmode="search" placeholder="Try brick, well, Nepal, scan or 2026" id="rs-find"></label><div id="rs-hits"></div></div>'
 const draw=()=>{
  const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const find=key($('#rs-find').value).trim().split(/\s+/)
  const rows=list.filter(r=>find.every(k=>key(Object.values(r).join(' ')).includes(k)))
  $('#rs-hits').innerHTML=tag(rows.length+' of '+list.length+' entries')+rows.map(r=>'<div class="research-row"><div>'+tag(e(r.type))+'<h3>'+e(r.title)+'</h3><p>'+e(r.organization)+' · '+e(r.date)+'</p>'+link(r.url,'Source')+'</div><div><p>'+e(r.evidence)+'</p><p>'+e(r.application)+'</p><p class="rs-limit">'+e(r.limit)+'</p></div></div>').join('')
 }
 $('#rs-find').oninput=draw;draw()
}
const art=b=>'<img alt="" src="'+images[b.image]+'">'
function library(){
 host.innerHTML='<div class="pad">'+tag('Field notes · 15 illustrated readings')+'<div class="heading"><h2>Objects &amp; places</h2>'+action('study',icon('book')+' Read the scriptures')+'</div><div class="shelves">'+shelves.map((s,i)=>action('shelf:'+i,art(s.books[0])+'<div>'+tag('0'+(i+1)+'  ·  '+s.books.filter((_,j)=>saveState.read.includes(i+'-'+j)).length+' / 3 opened')+'<h3>'+e(s.title)+'</h3><p>'+e(s.blurb)+'</p></div>','tile')).join('')+action('folio',art(shelves[0].books[0])+'<div>'+tag('Special collection')+'<h3>Turn a palm leaf</h3><p>Examine MS Add.1464, folio 2. Flip, tilt and magnify both sides.</p></div>','tile')+'</div></div>'
}
function shelf(i){
 const s=shelves[i],got=saveState.seals.includes(i)
 host.innerHTML='<div class="pad">'+tag('Archive 0'+(i+1)+' · '+(got?'Seal collected':'Explore to earn a seal'))+'<h2>'+e(s.blurb)+'</h2><div class="row">'+action('go:'+i,tasks[i]+' →')+'</div><div class="booklist">'+s.books.map((b,j)=>action('read:'+i+':'+j,art(b)+'<span><small>'+(saveState.read.includes(i+'-'+j)?'Opened':j===0?'Start here':'Reading 0'+(j+1))+'</small><strong>'+e(b.title)+'</strong><span>'+e(b.subtitle)+'</span></span>'+icon('right'),'bookrow')).join('')+'</div><div class="row">'+action('quiz:'+i,icon('seal')+(got?' Replay seal challenge':' Take seal challenge'))+(i===0?action('folio',icon('leaf')+' Inspect the leaf','btn light'):action('study',icon('book')+' Scripture room','btn light'))+'</div></div>'
}
function pin(i,j){
 let key=i+'-'+j;return action('pin:'+i+':'+j,icon('pin',17)+(saveState.pinned.includes(key)?' Saved':' Save reading'),'textbtn')
}
function book(i,j){
 const b=shelves[i].books[j];addTo('read',i+'-'+j)
 let related=i===2&&j===0?link('https://dharmalekha.info/texts/INSBengalCharters00104','DHARMA · line 42 and variants'):i===0&&j===0?action('folio','Inspect both sides →','textbtn'):i===4&&j===0?action('context:0:1489','Read the supplied text →','textbtn'):(i===4||i===0)?action('study','Compare the texts →','textbtn'):''
 host.innerHTML='<div class="reader"><figure>'+art(b)+'<figcaption>'+link(b.imageSource,b.credit)+'</figcaption></figure><article><div class="heading">'+tag('Reading 0'+(j+1)+' / 03')+pin(i,j)+'</div><h2>'+e(b.title)+'</h2><div class="sub">'+e(b.subtitle)+'</div>'+b.sections.map(s=>'<h4>'+e(s.heading)+'</h4><p>'+e(s.body)+'</p>').join('')+'<div class="citation">'+link(b.source,b.sourceName)+related+'</div><div class="row">'+action('quiz:'+i,icon('seal',17)+(saveState.seals.includes(i)?' Replay quiz':' Earn the seal'))+(j<2?action('read:'+i+':'+(j+1),'Next reading '+icon('right',16),'btn light'):action('shelf:'+i,'All readings','btn light'))+'</div></article></div>'
}
function quiz(i){
 const s=shelves[i],q=s.quiz
 host.innerHTML='<div class="pad question">'+tag('Seal 0'+(i+1)+' · '+s.title)+'<h2>'+e(q.question)+'</h2>'+q.options.map((a,k)=>action('pick:'+i+':'+k,'<span class="num">'+String.fromCharCode(65+k)+'</span>'+e(a),'answer')).join('')+'<div id="result" aria-live="polite">'+action('read:'+i+':0','Look for a clue in “'+e(s.books[0].title)+'” →','textbtn')+'</div></div>'
}
function pick(i,k,btn){
 const s=shelves[i],q=s.quiz
 if(k!==q.correct){
  btn.classList.add('miss');btn.disabled=true;playCue('wrong')
  $('#result').innerHTML='<p>Look again. The first reading contains a clue.</p>'+action('read:'+i+':0','Read “'+e(s.books[0].title)+'” →','textbtn');return
 }
 const known=saveState.seals.includes(i)
 btn.classList.add('hit');all('.answer').forEach(b=>b.disabled=true);addTo('seals',i)
 playCue(complete()?'final':'seal')
 $('#result').innerHTML='<div class="earnedbox">'+icon('seal',36)+'<div><b>'+(complete()?'Keeper of the library':known?'Correct · Seal already earned':'Seal earned · '+count()+' of 5')+'</b><p>'+e(q.explanation)+'</p></div></div><div class="row">'+(count()===5?action(saveState.restored?'journal':'challenge',saveState.restored?'View your journal':'Restore the verse'):action('map','Find another archive'))+action('close','Explore','btn light')+'</div>'
 $('#result').scrollIntoView({block:'nearest'})
}
function journal(){
 const done=complete()
 host.innerHTML='<div class="pad">'+tag(done?'Quest complete':'Your quest · '+count()+' / 5 seals')+'<h2>'+(done?'Keeper of the library':'The Five Seals')+'</h2><p>'+(done?'You have gathered all five seals and restored a verse from its surviving edition. Your readings and the library remain open.':'Untie the books, keep time, rebuild a plan and read a brick. Complete the five tasks and restore a verse. Field notes include optional quiz routes to the same seals.')+'</p><div class="questgrid">'+shelves.map((s,i)=>action('go:'+i,'<span class="circle">'+(saveState.seals.includes(i)?sealMark:icon(symbols[i],24))+'</span><b>'+tasks[i]+'</b><small>'+(saveState.seals.includes(i)?'Collected':'Visit →')+'</small>','questitem '+(saveState.seals.includes(i)?'lit':''))).join('')+'</div><div class="reward">'+icon('lotus',38)+'<div><h3>Restore the verse</h3><p>'+(saveState.restored?'Completed · Replay at any time.':'Read the clues and return three words to Bodhicaryāvatāra 1.12.')+'</p></div>'+action('challenge',saveState.restored?'Replay':'Begin')+'</div><h3>Saved readings</h3><div class="bookmarks">'+(saveState.pinned.length?saveState.pinned.map(k=>{let [a,b]=k.split('-');return action('read:'+a+':'+b,icon('pin',15)+e(shelves[a].books[b].title)+icon('right',15),'route')}).join(''):'<p>Use Save reading in an exhibit. Scripture bookmarks live under Read editions.</p>')+'</div><div class="heading"><small>'+saveState.read.length+' of 15 readings opened</small>'+action('map',icon('map',17)+' Courtyard map','textbtn')+'</div></div>'
}
const gaps=[
 {word:'phalaṃ',clue:'The first line compares a good deed to a plantain that has given its fruit. Find the Sanskrit word for “fruit”.',tib:'འབྲས་བུ་',opts:['kuśalaṃ','phalaṃ','kṣayaṃ'],why:'phalaṃ is the object of vihāya. The plantain has yielded its fruit.'},
 {word:'satataṃ',clue:'Look for the word meaning “continually”. It describes how the second tree bears fruit.',tib:'རྟག་པར་',opts:['satataṃ','kadalīva','sarvameva'],why:'satataṃ is an adverb. The next word, phalati, means “bears fruit”.'},
 {word:'bodhicittavṛkṣaḥ',clue:'What keeps growing? Find the compound that ends in the word for tree, vṛkṣaḥ.',tib:'བྱང་ཆུབ་སེམས་ཀྱི་ལྗོན་ཤིང་',opts:['prasavatyeva','kṣayamanyat','bodhicittavṛkṣaḥ'],why:'The tree of bodhicitta, the mind directed toward awakening, continues to bear fruit.'}
]
function beginTrial(){fragment=0;guess=null;trial=0;screen('restore')}
function restore(){
 const p=data.pilot,done=fragment===3,g=gaps[fragment],solved=guess===g?.word
 let verse=e(p.sanskrit.text.replace(' // SBca_1.12 //',' //'))
 gaps.forEach((v,i)=>{let mark=i<fragment||i===fragment&&solved;verse=verse.replace(v.word,mark?'<mark>'+v.word+'</mark>':'<span class="gap '+(i===fragment?'focus':'')+'"> '+(i+1)+' </span>')})
 host.innerHTML='<div class="pad challenge">'+tag('Śāntideva · Bodhicaryāvatāra 1.12')+'<h2>'+(done?'The verse is whole':'Restore the verse')+'</h2><p>Three words are hidden in a surviving Sanskrit edition. Use the Tibetan clues to place them.</p><div class="verse">'+verse+'</div>'+(done?'<div class="earnedbox">'+icon('lotus',38)+'<div><b>'+(complete()?'Keeper of the library':'Verse restored')+'</b><p>'+trial+' attempts · Three words restored</p></div></div><p>'+e(p.english_gloss)+'</p><div class="tib" lang="bo">'+e(p.tibetan.text)+'</div><div class="row">'+action('journal','See your quest')+action('context:3:1.12','Read in context','btn light')+'</div>':'<div class="clue">'+tag('Gap 0'+(fragment+1)+' / 03')+'<span class="tib" lang="bo">'+g.tib+'</span></div><p>'+g.clue+'</p><div class="row">'+g.opts.map((w,i)=>action('word:'+i,w,'btn light token '+(guess===w?(solved?'hit':'miss'):''))).join('')+'</div><div class="response" aria-live="polite">'+(solved?'<p>'+g.why+'</p>'+action('advance',fragment===2?'Reveal the verse':'Next word →'):guess?'<p>Try another word. Check how it fits the English clue.</p>':'')+'</div>')+'<div class="fine">Learning exercise · '+link(p.sanskrit.reader,'GRETIL, Vaidya edition, 1960')+' · '+link(p.sanskrit.rights_url,'CC BY-NC-SA 4.0')+'<br>Digital Sanskrit Buddhist Canon Input Project, SUB Göttingen. Three words masked for play. Tibetan by Esukhia and Barom Theksum Choling, D3871, fol. 2b, lines 2–3. The verse has a surviving reference. Its historic custody at Nālandā remains unproven.</div></div>'
}
function guide(){
 host.innerHTML='<div class="pad">'+tag('Walk · Read · Restore')+'<h2>Welcome to Nālandā</h2><p>This is a present-day interpretation of a medieval library. The exact location and form of the historical libraries remain uncertain. '+link('https://whc.unesco.org/uploads/nominations/1502.pdf#page=39','ASI, p. 39')+'</p><h4>The False Order</h4><p>Press F or select the broken seal to open the casebook. Walk up to a witness or a lectern and click it. You can also travel to each from the casebook. Compare testimony with physical evidence. If a text goes missing, find its marked leaf and recover it before the final signal. This detective story imagines an alternate history. The people, plot and rescue register are fictional.</p><h4>Explore</h4><p>Drag to turn. Use W A S D or tap the paving to walk. Arrow keys turn or move forward and back. Select an object or press E on the highlighted object. Take a red or ochre bundle directly from a shelf or the entrance desk. Every position holds a different work. Press C to browse the 102 titles. The entrance desk combines two copies of the same work. Switch between Bengal and Nepal while holding it. Open Provenance to check sources and distinguish photographs from modern editions. Undo the two knots and lift the cover. Drag the scenery around the held book to look about. Press Z to zoom, drag the leaf to pan and use Escape to put it back. Each manuscript remembers your place. On devices without WebGL the books open on a separate reading table. Turn leaves by dragging up or down, by tapping, or with the arrow buttons. M opens the map. Home returns to the entrance. Escape closes a page.</p><h4>Read</h4><p>Scriptures contains two works across five source editions. Compare 15 passage candidates, bookmark a verse, or search 9,379 Mahāvyutpatti glossary entries by word or catalogue number. Field notes opens 15 illustrated readings and a detailed viewer. Use Research for sources behind the game.</p><h4>Play</h4><p>Complete the five tasks on the map. Each earns a seal. Optional field quizzes offer another way to earn the same seal. Finish five seals and restore a verse to complete your journal. Progress is saved in this browser where local storage is available.</p><div class="row">'+action('motion','Reduced motion · '+(saveState.reduced?'On':'Off'),'btn light')+action('home','Return to entrance','btn light')+action('map','Open map')+'</div><div class="heading">'+action('credits','Sources & licences','textbtn')+action('reset','Reset progress','textbtn')+'</div></div>'
}
function credits(){
 host.innerHTML='<div class="pad credits">'+tag('Noncommercial study · Attribution')+'<h2>Evidence & permissions</h2><p>The game faces east at a west entrance. The well, stair, drain, north chambers and east platform draw on the '+link('https://whc.unesco.org/uploads/nominations/1502.pdf#page=301','Site 1 survey')+'. See Research for the changing floor levels. Distances, the roofline and fitting details are interpretive. The game draws on '+link('https://whc.unesco.org/uploads/nominations/1502.pdf#page=243','ASI plans')+' and the '+link('https://www.isro.gov.in/media_isro/pdf/Publications/book/Atlasfinal28pril_2023spread.pdf#page=19','ISRO atlas')+'. The courtyard, shelving, foliage, shrine and quests are design choices. The game emblem is a new drawing based on the wheel flanked by deer described in the '+link('https://ignca.gov.in/Asi_data/14484.pdf#page=46','ASI guide, p. 37')+'. The five prizes are fictional. Production, teaching and later transmission are distinct from ancient library ownership.</p><p>Keep this collection for noncommercial study. Check each contributor’s rights before sharing. The texts have separate notices, accessible in Read editions. The historical Mahāvyutpatti glossary credits the Glossaries Team at Dharma Drum Buddhist College. See the Glossary tab for its usage notes. Extracted readings and exercises based on GRETIL and MITRA use '+link('https://creativecommons.org/licenses/by-nc-sa/4.0/','CC BY-NC-SA 4.0')+' terms. The viewer and corpus licence notices for MITRA differ. Confirm intended uses with the project.</p><h3>Source editions</h3>'+data.versions.map(v=>'<p>'+link(v.url,v.edition)+'<br>'+e(v.credit)+'</p>').join('')+'<h3>Manuscripts and inscription</h3><p>Cambridge University Library · '+link('https://cudl.lib.cam.ac.uk/view/MS-ADD-01464/1','MS Add.1464')+' and '+link('https://cudl.lib.cam.ac.uk/view/MS-ADD-01643/1','MS Add.1643')+'. The 50 selected sides from these two copies are cropped and masked from digital photographs under CC BY-NC 4.0. Ten other Cambridge manuscripts contribute 120 more photographs under the same licence. Open Provenance while holding any bundle to see the record and its connection to Nālandā. Cambridge metadata is CC BY-NC 4.0 for Add.1464 and CC BY-NC 3.0 for Add.1643. No missing leaf has been generated. '+link('https://www.mdpi.com/2077-1444/16/7/900','Jinah Kim, table A1')+'. Brick photographs and publication details appear at the shrine.</p><h3>Image credits</h3>'+shelves.flatMap(s=>s.books).map(b=>'<p>'+link(b.imageSource,b.title)+'<br>'+e(b.credit)+'</p>').join('')+'<p>Images have been resized and some cropped for display. '+['by/4.0','by/3.0','by/2.0','by-sa/4.0','by-nc/4.0'].map(a=>link('https://creativecommons.org/licenses/'+a+'/','CC '+a.toUpperCase())).join(' · ')+'</p><h3>Technology and type</h3>'+Object.entries(notices).map(([title,txt])=>'<details><summary>'+e(title)+'</summary><pre>'+e(txt)+'</pre></details>').join('')+'</div>'
}
function visit(i){
 if(walk&&(i===0||i===4)){
  if(modal.open)close()
  walk.takeBook(i)
 }else screen('activity',[i])
}
const mystery=createMystery({data,images,walk:()=>walk})
const reading={
 mystery,
 collection:data.collection,
 describeSource:r=>provenance(data,r),
 index:data.index,
 progress:i=>saveState.bundles[i],
 save:(i,value)=>{saveState.bundles[i]=value;save()},
 earned:i=>saveState.seals.includes(i),
 earn(i){
  const known=saveState.seals.includes(i)
  addTo('seals',i);playCue(complete()?'final':'seal')
  notify(known?'Seal already collected':count()===5?'All five seals earned. Return the book and open Journal.':'Seal earned · '+count()+' of 5')
 }
}
function route(key,btn){
 const [a,p,q]=key.split(':'),i=+p,j=+q
 switch(a){
 case 'back':back();break
 case 'close':close();break
 case 'explore':case 'home':close();walk?.go(-1,false);if(!walk)screen('map');break
 case 'take':{
  if(walk){close();walk.takeBook(p)}
  else if(p==='wisdom')visit(0)
  else{saveState.bundles[p]??={};save();screen('record',[p])}
  break
 }
 case 'go':visit(i);break
 case 'study':screen('study');break
 case 'context':screen('study',[{version:i,locator:q}]);break
 case 'pin':{const k=i+'-'+j;saveState.pinned=saveState.pinned.includes(k)?saveState.pinned.filter(a=>a!==k):[...saveState.pinned,k];save();btn.outerHTML=pin(i,j);break}
 case 'challenge':beginTrial();break
 case 'word':{
  let g=gaps[fragment]
  if(!g||guess===g.word)return
  guess=g.opts[i];trial++;playCue(guess===g.word?'seal':'wrong');restore();break}
 case 'advance':if(fragment<3&&guess===gaps[fragment].word){
  fragment++;guess=null
  if(fragment===3){saveState.restored=true;save();update();playCue('final')}else playCue('page')
  restore();host.scrollTop=0
 }break
 case 'pick':pick(i,j,btn);break
 case 'motion':saveState.reduced=!saveState.reduced;save();update();btn.textContent='Reduced motion · '+(saveState.reduced?'On':'Off');break
 case 'time':saveState.evening=!saveState.evening;walk?.setTime(saveState.evening);update();save();break
 case 'sound':sound=enableAudio(!sound);if(sound)playCue('open');update();break
 case 'erase':mystery.erase();saveState.bundles={};saveState.read=[];saveState.pinned=[];saveState.restored=false;saveState.seals=[];try{localStorage.removeItem('nalanda.study.v1')}catch{}save();update();close();walk?.go(-1,false);notify('Your journey begins again.');break
 default:if(modal.open)playCue('page');screen(a,[p,q]);break
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-do]')
 if(b&&!b.disabled)route(b.dataset.do,b)
})
modal.addEventListener('cancel',ev=>{ev.preventDefault();close()})
modal.addEventListener('click',ev=>{if(ev.target===modal)close()})
window.addEventListener('keydown',ev=>{
 if(ev.repeat||modal.open||mystery.open||walk?.holding||ev.ctrlKey||ev.metaKey||ev.altKey)return
 if(ev.code==='KeyF')mystery.book()
 if(ev.code==='KeyE'&&!walk)visit(0)
 if(ev.code==='KeyC')screen('catalogue')
 if(ev.code==='KeyM')screen('map')
 if(ev.code==='KeyJ')screen('journal')
 if(ev.code==='KeyL')screen('library')
 if(ev.code==='KeyR')screen('study')
})
function fallback(){
 walk=null;document.body.classList.add('fallback');$('#scene').style.backgroundImage='url("'+images.fallback+'")'
 $('#scene').style.backgroundSize='cover';$('#scene').style.backgroundPosition='center'
 all('.beacon').forEach((b,i)=>{b.hidden=![0,1,2].includes(i);b.classList.toggle('aim',i===0);b.classList.toggle('close',i===0);b.style.left=({0:50,1:19,2:81}[i]||0)+'%';b.style.top=(i===0?70:49)+'%'})
 $('.tips').textContent='Still view · Open the bundle or use the map';$('[data-do=time]').hidden=true
 notify('3D is unavailable here. All readings and challenges are still open.')
}
update()
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
  document.fonts.load('32px "Folio TC"').catch(()=>{})
  walk=startWalk({images,reading,visible:()=>!modal.open&&!mystery.open,visit,info:notify,mapUpdate,lowMotion:()=>saveState.reduced})
  walk.setTime(saveState.evening)
 }catch(err){console.error(err);fallback()}
 $('#load').classList.add('ready')
 setTimeout(()=>$('#load').remove(),900)
}))
