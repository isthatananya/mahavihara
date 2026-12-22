import {people,chapters,newCase,rescuePlan,manifest,restoreCase,solve,over,lost,outstanding} from './casebook.js'
import {exhibit} from './evidence.js'
import {playCue} from './sound.js'

const mark='<svg class="writ" viewBox="0 0 70 78" fill="none" aria-hidden="true"><path d="M18 40 9 75l16-8 8 9 6-32m9-6 13 34-13-5-6 8-8-32" fill="#772621" stroke="#c7814c"/><path fill="#97382a" stroke="#e69858" stroke-width="1.5" d="M5 29Q9 3 28 5L35 14 41 5Q61 5 65 29T43 59Q14 66 5 36Z"/><g stroke="currentColor" stroke-width="1.4"><path d="M28 12a22 22 0 1 0 14 0M35 47Q22 40 22 27Q38 31 35 47ZM35 47Q48 40 48 27Q32 31 35 47ZM30 31Q30 26 35 19Q40 26 40 31M30 45Q20 45 17 35L24 36M40 45Q50 45 53 35L46 36M25 49H45"/></g></svg>'
const nums=['I','II','III','IV','V']
const btn=(a,label,v='',css='',off=false)=>'<button type="button" data-case="'+a+'" data-value="'+v+'" class="'+css+'" '+(off?'disabled':'')+'>'+label+'</button>'
const gold=(a,label,v='',off=false)=>btn(a,label,v,'c-gold',off)
const tag=t=>'<div class="c-tag">'+t+'</div>'
const note=(c,n)=>n<2?[c.ask[n][2],c.ask[n][1]]:c.find[n-2]
const notes=(c,ids)=>ids.map(i=>'<p class="c-note"><b>'+note(c,i)[0]+'</b> '+note(c,i)[1]+'</p>').join('')
const nextPerson=i=>(i+1)%5
const stageLabel=i=>i===5?'The last signal':'Chapter '+nums[i]+' / V'
const key='mahavihara.case.v1'

export function createMystery({data,images,walk}){
 const $=s=>document.querySelector(s),dialog=$('#case-dialog'),launch=$('#case-launch'),recover=$('#recover')
 const rows=data.collection.records,byId=new Map(rows.map(r=>[r.id,r])),plan=rescuePlan(rows)
 let s=null,best=0,chosen=[],temp=false
 try{
  const prev=JSON.parse(localStorage.getItem(key))
  s=restoreCase(prev?.game,plan)
  if(Number.isInteger(prev?.best)&&prev.best>0&&prev.best<=rows.length)best=prev.best
 }catch{}
 const active=()=>!!s&&!over(s)
 const score=()=>manifest(s,plan).rescued.length
 const chapter=()=>chapters[s.stage]
 const getGoal=()=>{
  if(!active()||!chapter())return {name:'Review the rescue',action:'book'}
  const i=s.stage,c=chapter()
  if(!s.notes.some(n=>n<2))return {name:'Question '+people[i].name,action:'person',id:i}
  if(!s.notes.some(n=>n>1))return {name:'Inspect the '+c.site.toLowerCase(),action:'site',id:5}
  const id=nextPerson(i)
  return {name:(s.proven?'Decide with ':'Give evidence to ')+people[id].name,action:'person',id}
 }
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({game:s,best}))}catch{temp=true}
  hud();walk()?.refresh()
 }
 function apply(action,v){
  const result=solve(s,plan,action,v)
  if(result){
   if(result==='won')best=Math.max(best,score())
   playCue(['lost','rejected','wrong'].includes(result)?'wrong':result==='won'?'final':result==='collected'?'page':'seal')
   persist()
  }
  return result
 }
 function meters(){
  return '<div class="c-meters"><span><b>'+score()+'</b> saved</span><span><i style="--burn:'+s.damage+'%"></i><b>'+s.damage+'%</b> damage</span></div>'
 }
 function hud(){
  document.body.classList.toggle('on-case',active())
  document.body.classList.toggle('threatened',!!s&&(active()||lost(s))&&s.damage>=50)
  launch.innerHTML=mark+'<span>'+tag(active()?stageLabel(s.stage)+' · Casebook':s?'Case report':'Play detective story')+
   '<strong>'+(active()?getGoal().name:'The False Order')+'</strong>'+(active()?meters():'')+'</span><kbd>F</kbd>'
 }
 function close(){
  document.body.classList.remove('in-case')
  dialog.close();chosen=[];walk()?.cancelMotion();walk()?.refresh()
 }
 function draw(mode,eyebrow,title,body,face=false){
  dialog.dataset.screen=mode
  dialog.classList.toggle('talking',!!walk()&&face)
  dialog.innerHTML='<div class="c-frame"><div class="c-bar">'+tag(eyebrow)+'<button data-case="close" aria-label="Return to courtyard" title="Return to courtyard">×</button></div>'+
   '<h2 id="case-title" tabindex="-1">'+title+'</h2>'+(temp?'<p>Storage unavailable. This run lasts for this session.</p>':'')+body+'</div>'
  if(!dialog.open){
   walk()?.cancelMotion()
   document.body.classList.add('in-case')
   dialog.showModal()
   playCue('open')
  }
  dialog.scrollTop=0
  $('#case-title').focus({preventScroll:true})
 }
 const foot=()=>'<div class="c-foot">'+btn('book','‹ Casebook')+(s?meters():'')+'</div>'
 const goto=()=>{const g=getGoal();return gold(g.action,g.name+'  →',g.id)}
 function intro(){
  draw('intro','Alternate history  ·  Detective story','The False Order',
   '<div class="c-seal">'+mark+'</div><p class="c-lead">Carts wait at the west gate. A writ bearing the keeper’s seal orders the library emptied into them. The keeper swears he never signed it.</p>'+
   '<p>Question five witnesses, inspect the courtyard and prove the forgery before the plunderers get inside.</p>'+
   '<div class="c-rules"><p><b>100 texts</b> earns the highest ending. Save up to 97 with the porters and recover 5 yourself.</p><p><b>Above 70% damage</b> the library falls. Decisions cost you. Reading and exploring are free.</p></div>'+
   gold('begin','Take the case  →')+'<small>An imagined rescue. The characters, clues and events are fictional. The reading collection draws on surviving sources.</small>')
 }
 function book(){
  chosen=[]
  if(!s)return intro()
  if(over(s))return report()
  const i=s.stage,c=chapter(),g=getGoal(),left=outstanding(s)
  const strip='<div class="c-path">'+nums.map((v,n)=>'<span class="'+(n<i?'done':n===i?'here':'')+'">'+(n<i?'✓':v)+'</span>').join('')+'</div>'
  draw('book','Casebook  ·  '+stageLabel(i),c?c.title:'Seal the gates',
   strip+meters()+(c?
    '<p class="c-lead">'+(s.proven?c.prompt:g.id===i?c.opening:g.id===5?'Search the '+c.place.toLowerCase()+'. You need physical evidence to back up the testimony.':c.request)+'</p>'+
    goto()+'<div class="c-pair">'+
    [[i,'Question '+people[i].name],[5,c.site],[nextPerson(i),'Visit '+people[nextPerson(i)].name]].filter(([n])=>n!==g.id).map(([n,t])=>btn(n===5?'site':'person',t,n)).join('')+'</div>':
    '<p class="c-lead">Jaya holds the order over the flame. Send the signal to stop the plunder, or search for the last missing works first.</p>'+
    gold('send','Send the countermand  →'))+
   '<div class="c-list">'+btn('leads','Missing texts <em>'+left.length+' available  ›</em>')+
   btn('notes','Evidence <em>'+(c?s.notes.length+' this chapter':'Review')+'  ›</em>')+
   btn('roster','Rescue register <em>'+score()+' / '+rows.length+'  ›</em>')+'</div>'+
   '<div class="c-foot">'+btn('close','Return to court')+btn('team','Witnesses')+btn('reset','Restart')+'</div>'+
   '<small>Highest rank at 100 saved. Above 70% damage ends the case.'+(temp?'':' Your decisions are saved automatically.')+'</small>')
 }
 function travel(n){
  if(!active()||(n===5&&!chapter()))return
  const open=()=>n===5?site():person(n)
  if(!walk())return open()
  close()
  walk().meet(n,open)
 }
 function person(n,last){
  const p=people[n],i=s.stage,c=chapter()
  const witness=i===n,receiver=c&&n===nextPerson(i)
  const line=last!=null?c.ask[last][1]:witness?c.opening:receiver?c.request:p.line
  const text='<p class="c-say">“'+line+'”</p>'+
   (last!=null?tag('Evidence recorded  ·  '+c.ask[last][2]):'')
  draw('person',p.role+'  ·  '+stageLabel(i),p.name,text+
    (witness?c.ask.map(([q],k)=>btn('ask',(s.notes.includes(k)?'✓  ':'')+q,k)).join('')+
      (s.notes.some(k=>k<2)?goto():''):
     receiver?gold(s.proven?'puzzle':'proof',s.proven?'Give the order  →':'Present evidence  →'):
     chapter()?goto():gold('book','Review the rescue'))+foot(),true)
 }
 function site(last){
  const i=s.stage,c=chapter()
  if(!c)return book()
  draw('site',c.place+'  ·  Search the scene',c.site,
   exhibit(i)+'<div class="c-pair">'+c.find.map(([name],k)=>btn('inspect',(s.notes.includes(k+2)?'✓ ':k+1+' · ')+name,k)).join('')+'</div>'+
   (last==null?'<p>Examine both details. Which one supports the testimony?</p>':
    '<p class="c-say">'+c.find[last][1]+'</p>'+tag('Recorded  ·  '+c.find[last][0])+goto())+foot())
 }
 function proof(warning=''){
  const c=chapter(),p=people[nextPerson(s.stage)]
  draw('proof',p.name+'  ·  Weigh the evidence','Present two clues',
   '<p>'+c.request+'</p>'+warning+
   '<div class="c-slips">'+Array.from({length:4},(_,k)=>s.notes.includes(k)?
    btn('pick','<b>'+note(c,k)[0]+'</b> '+note(c,k)[1],k,chosen.includes(k)?'picked':''):
    btn(k<2?'person':'site','+  '+(k<2?'Question '+people[s.stage].name:'Inspect the '+c.site.toLowerCase()),s.stage,'c-empty')).join('')+'</div>'+
   gold('submit','Submit evidence  ·  '+chosen.length+' / 2','',chosen.length!==2)+
   '<small>Weak evidence costs 5% damage. Examining more clues is free.</small>'+foot())
 }
 function puzzle(warning=''){
  const i=s.stage,c=chapter(),p=people[nextPerson(i)]
  const reference=i===4?[0,1,3,4]:[i]
  const room=chosen.length<c.answer.length
  draw('puzzle',p.name+'  ·  Evidence accepted',c.title,
   '<p class="c-say">'+c.prompt+'</p>'+warning+
   '<div class="c-code">'+c.answer.map((_,k)=>'<b>'+(c.options[chosen[k]]||'·')+'</b>').join('<span>→</span>')+'</div>'+
   '<div class="c-options">'+c.options.map((o,k)=>btn('digit',o,k,'',!room)).join('')+btn('undo','Undo','','',!chosen.length)+'</div>'+
   gold('act',i===1?'Sound the signal':i===4?'Verify the countermand':'Give the order','',room)+
   '<small>A wrong order adds 10% damage and costs up to 3 texts from this load.</small>'+
   '<details '+(i===4?'open':'')+'><summary>Consult the evidence</summary>'+reference.map(n=>notes(chapters[n],chapters[n].proof)).join('')+'</details>'+foot())
 }
 function cleared(){
  const i=s.stage-1,c=chapters[i],n=plan[i].length-s.losses[i]
  draw('clear','Chapter '+nums[i]+'  ·  Solved',n+' texts secured',
   '<p class="c-lead">'+c.success+'</p>'+meters()+
   (s.found.includes(i)?'':'<div class="c-rules"><p><b>Missing  ·  '+c.lead[2]+'</b><br>'+c.lead[4]+'</p>'+btn('lead','Track this text  →',i)+'</div>')+
   goto()+btn('book','Open casebook'))
 }
 function report(){
  const fallen=lost(s),n=score(),high=n>=100
  dialog.dataset.outcome=fallen?'defeat':high?'highest':'saved'
  draw('report','The False Order  ·  '+(fallen?'Defeat':high?'Highest rank':'Victory'),
    fallen?'The library falls':high?'Keeper of a hundred':'The gates hold',
    '<div class="c-seal">'+mark+'</div><p class="c-lead">'+(fallen?'Damage passed 70%. The west beam gives way and the raiders pour in. The works you carried out survive.':
    'The runners reach every gate. The porters tear up the false order and the plunderers retreat, leaving the library standing.')+'</p>'+meters()+
    '<p>'+s.found.length+' recovered by hand · '+(n-s.found.length)+' carried by the porters. '+(best?'Best victory  ·  '+best+' saved.':'')+'</p>'+
    (!high?'<p>Reach 100 by solving every order without losing a load and recovering at least three missing works.</p>':'')+
    gold('roster','Read the rescue register')+btn('reset','Play again')+btn('close','Explore the library'))
 }
 function roster(){
  const {rescued,missing}=manifest(s,plan)
  const list=(label,ids)=>ids.length?'<h3>'+label+' · '+ids.length+'</h3><ol>'+ids.map(id=>'<li><b>'+byId.get(id).code+'</b> '+byId.get(id).title+'</li>').join('')+'</ol>':''
  draw('roster','The False Order','Rescue register',meters()+foot()+
   list('Safe',rescued)+list('Seized',missing)+list(over(s)?'Left behind':'Still in the library',rows.map(r=>r.id).filter(id=>!rescued.includes(id)&&!missing.includes(id)))+foot())
 }
 function leads(){
  draw('leads','Hand recovery  ·  '+s.found.length+' / 5','Missing texts',
   '<p>One work goes missing each chapter. Find its marked side in the reader, then choose Recover. You have until the final signal.</p>'+
   chapters.map(({lead},i)=>i>s.stage?'<p class="c-locked">Chapter '+nums[i]+'  ·  Sealed</p>':
    btn('lead','<b>'+lead[2]+'</b>  ·  '+lead[3]+(s.found.includes(i)?'  ✓':''),i,'',s.found.includes(i))).join('')+foot())
 }
 function lead(i){
  const [id,page,code,target,hint]=chapters[i].lead,row=byId.get(id)
  let sample=''
  if(!walk()){
   if(row.kind==='pair'||row.kind==='scan'){
    const src=images[row.kind==='pair'?'assets/leaf-1643-316.webp':'scans/'+row.images[page-1].file]
    sample='<img src="'+src+'" alt="'+code+' · '+target+'">'
   }else sample='<p class="c-sample">'+(row.kind==='pali'?row.english.slice(0,200)+'…':row.excerpt.slice(0,4).map(v=>v[1]).join(''))+'</p>'
  }
  draw('lead','Missing text  ·  '+code,row.title,'<p class="c-lead">'+hint+'</p>'+tag('Target  ·  '+target)+sample+
   (walk()?'<p>Untie both cords, then use the arrows or the leaf list. The recovery mark lights up at the right opening.</p>'+gold('take','Pick up '+code,i):
    gold('still','Recover this work',i))+btn('leads','Other missing texts')+foot())
 }
 function leaf(id,witness,page,busy){
  const n=active()?outstanding(s).find(i=>chapters[i].lead[0]===id):null
  recover.hidden=n==null
  if(n==null)return
  const [,target,code,side]=chapters[n].lead
  const other=id==='wisdom'&&witness!==4
  recover.disabled=page!==target||other
  recover.textContent=other?'Switch to the Nepal copy':page===target?'Recover text  ·  '+code:'Missing text  ·  Find '+side
  recover.onclick=()=>{
   if(!busy()&&apply('recover',n)==='found'){
    recover.textContent='✓ Recovered  ·  '+score()+' saved'
    recover.disabled=true
   }
  }
 }
 function restart(){s=newCase();persist();travel(0)}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('click',e=>{
  if(e.target===dialog){close();return}
  const b=e.target.closest('[data-case]')
  if(!b||b.disabled)return
  const n=Number(b.dataset.value),a=b.dataset.case
  switch(a){
   case 'close':return close()
   case 'book':return book()
   case 'begin':return restart()
   case 'roster':return roster()
   case 'reset':
    return draw('reset','The False Order','Start a new case?','<p>You will lose this run. The best score, library seals, reading positions and bookmarks stay on this device.</p>'+gold('begin','Start again')+btn('book','Keep this run'))
  }
  if(!active())return
  switch(a){
   case 'person':return travel(n)
   case 'site':return travel(5)
   case 'ask':apply('note',n);return person(s.stage,n)
   case 'inspect':apply('note',n+2);return site(n)
   case 'team':
    return draw('team','The False Order','Witnesses',people.map((p,i)=>btn('person',p.name+'  ·  '+p.role,i)).join('')+foot())
   case 'notes':{
    const log=chapters.map((c,i)=>i>s.stage?'':'<h3>'+nums[i]+' · '+c.title+'</h3>'+
     (i===s.stage&&!s.notes.length?'<p>Nothing recorded yet.</p>':notes(c,i===s.stage?s.notes:c.proof))).reverse().join('')
    return draw('notes','The False Order','Evidence',foot()+log)
   }
   case 'proof':chosen=[];return proof()
   case 'pick':
    if(chosen.includes(n))chosen=chosen.filter(v=>v!==n)
    else {if(chosen.length===2)chosen.shift();chosen.push(n)}
    return proof()
   case 'submit':{
    const result=apply('submit',chosen)
    chosen=[]
    if(over(s))return report()
    return result==='accepted'?puzzle():proof('<p class="c-warn">+5% damage. This pair doesn’t prove it. Bring one relevant observation and one witness statement.</p>')
   }
   case 'puzzle':chosen=[];return puzzle()
   case 'digit':
    if(s.stage===1)playCue(n===1?'shortBeat':'longBeat')
    chosen.push(n);return puzzle()
   case 'undo':chosen.pop();return puzzle()
   case 'act':{
    const before=s.losses[s.stage],hint=chapter().miss,result=apply('act',chosen)
    chosen=[]
    if(over(s))return report()
    return result==='cleared'?cleared():puzzle('<p class="c-warn">+10% damage · '+(s.losses[s.stage]-before)+' seized. '+hint+'</p>')
   }
   case 'send':if(apply('send')==='won')report();return
   case 'leads':return leads()
   case 'lead':return lead(n)
   case 'still':apply('recover',n);return book()
   case 'take':close();return walk().takeBook(n===4?4:chapters[n].lead[0])
  }
 })
 launch.onclick=book
 hud()
 return {
  get open(){return dialog.open},get talking(){return dialog.open&&dialog.classList.contains('talking')},book,leaf,travel,
  get running(){return active()},get damage(){return s?.damage||0},get target(){return getGoal().id},
  get site(){return active()?chapter():null},
  erase(){s=null;best=0;try{localStorage.removeItem(key)}catch{}hud()}
 }
}
