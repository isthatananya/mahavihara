import {edition,shortLabel} from './editions.js'
import * as T from 'three'
import {makeBundle,leafPair} from './holding-model.js'
import {playCue} from './sound.js'

const V=(...args)=>new T.Vector3(...args)
const {clamp,lerp}=T.MathUtils
const ease=t=>t*t*(3-2*t)
const html=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const task=book=>book===4?'Nepal':'Bengal'
const name=book=>'MS Add.'+(book===4?1643:1464)
export function manuscriptHand({mystery,refresh,scene,camera,renderer,library,canvas,lowMotion,index,progress,save,earned,earn,describeSource}){
 // Keep the courtyard and manuscript in one camera and one WebGL canvas.
 // The camera's near layer gets a separate depth pass so railings cannot cut through a held leaf.
 const rig=new T.Group(),frame=new T.Group(),key=new T.DirectionalLight(0xffedce,1.75)
 key.position.set(-.8,1.8,2.2)
 const ambient=new T.AmbientLight(0xfff5e7,1.86)
 key.layers.set(1);ambient.layers.set(1)
 camera.add(rig,ambient,key,key.target);scene.add(camera);rig.add(frame);rig.visible=false
 const $=s=>document.querySelector(s)
 const ui=$('#inhand'),select=$('#hand-page'),lines=$('#hand-clue'),rubric=$('#hand-folio')
 const tool=k=>ui.querySelector('[data-hand="'+k+'"]')
 const ray=new T.Raycaster(),aim=new T.Vector2()
 ray.layers.set(1)
 const atlas=[...Object.values(index.leaves)]
 const top=leafPair(),under=leafPair(),moving=leafPair()
 const surface=leafPair(1.77,.5),turningSurface=leafPair(1.77,.5)
 const samples=new Map(),dots=[]
 for(const x of [top,under,moving,surface,turningSurface])frame.add(x.pivot)
 for(let n=0;n<3;n++){
  let mark=new T.Mesh(new T.RingGeometry(.034,.038,48),
   new T.MeshBasicMaterial({color:0xffec9b,side:T.DoubleSide,depthTest:false}))
  mark.renderOrder=12;mark.rotation.x=-Math.PI/2;frame.add(mark);dots.push(mark)
 }
 let slot=null,model=null,ids=[],page=0,loose=0,found=0,anim=null,drag=null
 let zoom=1,zoomGoal=1,pan=0,panGoal=0,rise=0,riseGoal=0
 let lean=0,tilt=0,source=null,time=0
 let volume=null,witness=0
 const current=()=>volume?slot.book:witness
 const size=()=>volume?volume.list.length:ids.length
 const photo=id=>volume?volume.texture(id-1):library.photo(witness?1643:1464,id)
 const entry=id=>index.leaves['leaf-'+(witness?1643:1464)+'-'+id+'.webp']
 const hasGoal=()=>current()===4?found===1:found===7
 const persist=()=>save(current(),{page,loose,found,lang:volume?.lang})
 const front=(n=page)=>ids[n],back=(n=page)=>ids[n-1]+1
 const timing=(kind,ms,props={})=>({kind,start:performance.now(),ms,...props})
 const busy=()=>!!(anim||drag)
 function layer(){frame.traverse(o=>o.layers.set(1))}
 function buildModel(){
  if(model)frame.remove(model.root)
  const key=volume?slot.tone[2]:witness
  if(!samples.has(key))samples.set(key,makeBundle(photo(1),current(),volume?slot.tone:null))
  model=samples.get(key)
  model.front.material.map=photo(1)
  frame.add(model.root);layer()
 }
 function menu(){
  const labels=['Front cover',...volume.list.map(v=>v.label)]
  select.innerHTML=labels.map((label,i)=>'<option value="'+i+'">'+html(label)+'</option>').join('')
 }
 function describeEdition(){
  const {row,list,lang}=volume
  const leaf=list[page-1]
  const label=leaf?leaf.label:'Cover · modern design'
  const ref=leaf?leaf.url:row.url
  rubric.innerHTML='<a href="'+html(ref)+'" target="_blank" rel="noopener noreferrer">'+html(label)+'</a>　'+html(row.code)
  ui.dataset.page=page;ui.dataset.loose=loose;ui.dataset.found=0
  tool('untie').hidden=loose===3
  tool('untie').textContent=loose?'Untie last cord':'Untie cord'
  tool('prev').disabled=page===0
  tool('next').disabled=loose!==3||page===size()
  tool('next').textContent=page===size()?'End of selection':page?'Next side':'Lift cover'
  tool('retie').hidden=loose===0
  tool('replay').hidden=true
  tool('other').hidden=row.kind!=='pali'
  tool('other').textContent=lang?'Read English':'Read Pāli'
  tool('lens').setAttribute('aria-pressed',String(zoomGoal>1))
  select.value=page;select.disabled=loose!==3
  $('#hand-status').textContent=page?row.link+'  ·  '+page+' / '+size():shortLabel(row)
  lines.textContent=loose!==3?loose?'Undo the remaining knot.':'Tap the knots or pull both cords down.':
   !page?'Lift the cover to read.':row.kind==='scan'?row.original+'  ·  '+row.material:
   row.kind==='pali'?row.location+'  ·  '+(lang?'Pāli':'Bhikkhu Sujato'):'Taishō '+row.code.slice(2)+'  ·  '+row.translator+' attribution'
  if(page<size())volume.texture(page+1)
 }
 function describe(){
  refresh()
  mystery.leaf(slot.row.id,current(),page,busy)
  if(volume){describeEdition();return}
  // Decode the next pair before a turn exposes it, including after a folio jump.
  for(const n of [page-2,page-1,page,page+1]){
   if(ids[n]){photo(ids[n]);photo(ids[n]+1)}
  }
  const atEnd=page===size()
  const upper=page?back():0,lower=!atEnd?front():0
  const names=[upper,lower].filter(Boolean).map(i=>{
   const r=entry(i)
   return '<a href="'+html(r.url)+'" target="_blank" rel="noopener noreferrer" title="Open this side at Cambridge University Library">'+html(r.label)+' ↗</a>'
  })
  rubric.innerHTML=names.join(' <span> / </span> ')+(upper&&lower&&lower!==upper+1?' <b>Selected leaves</b>':'')
  ui.dataset.page=page;ui.dataset.loose=loose;ui.dataset.found=found
  tool('untie').hidden=loose===3
  tool('untie').textContent=loose?'Untie last cord':'Untie cord'
  tool('prev').disabled=page===0
  tool('next').disabled=loose!==3||atEnd
  tool('next').textContent=page?'Next leaf →':'Lift cover ↑'
  tool('retie').hidden=loose===0
  tool('replay').hidden=!hasGoal()
  tool('lens').setAttribute('aria-pressed',String(zoomGoal>1))
  select.value=page;select.disabled=loose!==3
  let clue=''
  if(loose!==3)clue=loose?'Slip off the remaining cord.':'Pull the two knots down or tap them to untie the bundle.'
  else if(!page)clue='Lift the cover by dragging up, or tap the wood.'
  else if(hasGoal())clue=current()?'You found Candragomin’s Lokanātha at Nālandā on 157v.':'Seal earned. Turn 2r over to see where the hymn gives way to the sūtra.'
  else if(current()===4){
   if(upper===316)clue='Find the seated figure under a red arch on the upper leaf.'
   else if(lower===315)clue='Turn 157r over. Its reverse holds two paintings.'
   else clue='Choose 157r below and turn it over to find the image of Nālandā.'
  }else if(lower!==5)clue='Turn to 2r, the leaf with three miniature paintings.'
  else if((found&3)!==3)clue='Tap the two cord holes on 2r · '+(found?1:0)+' of 2'
  else clue='Touch the painting between the two holes on 2r.'
  lines.textContent=clue
  $('#hand-status').textContent=earned(current())?'Seal collected':'Seal '+(current()===4?'V':'I')

 }
 function initReading(s,copy){
  witness=copy
  const row=s.row
  volume=row.kind==='pair'?null:edition(row,library.images,refresh,library.cover(row))
  const old=progress(current())||{}
  if(volume&&old.lang)volume.switchLanguage()
  ids=volume?[]:atlas.filter(r=>r.shelfmark===name(witness)&&r.position%2===1).map(r=>r.position).sort((a,b)=>a-b)
  page=clamp(old.page|0,0,size());found=(old.found|0)&(witness?1:7)
  loose=page?3:(old.loose|0)&3
  buildModel()
  zoom=zoomGoal=1;pan=panGoal=rise=riseGoal=lean=tilt=0
  ui.dataset.ms=volume?row.id:(copy?1643:1464)
  ui.dataset.work=row.id
  ui.hidden=false
  $('#hand-info').hidden=true
  tool('source').setAttribute('aria-expanded','false')
  $('#hand-name').textContent=volume?row.title:name(copy)
  $('#hand-place').textContent=volume?row.code+'   ·   '+shortLabel(row):task(copy)+(copy?'  ·  1015 CE':'  ·  date debated')
  $('#hand-credit').href=volume?row.url:'https://cudl.lib.cam.ac.uk/view/MS-ADD-0'+ui.dataset.ms+'/1'
  $('#hand-credit').textContent=volume?(row.kind==='scan'?'Cambridge University Library · IIIF':row.kind==='pali'?'SuttaCentral · digital edition':'CBETA · Chinese excerpt'):'Cambridge University Library'
  if(volume)menu()
  else{
   tool('other').hidden=false
   tool('other').textContent=copy?'Bengal copy':'Nepal copy'
   select.innerHTML=ids.map((id,i)=>'<option value="'+i+'">'+(i===0?'Front cover':i===size()-1?'Inner back board':'Folio '+html(entry(id).label))+'</option>').join('')+'<option value="'+size()+'">Back cover</option>'
  }
 }
 function pick(s,copy=0){
  if(slot||!s)return
  slot=s
  initReading(s,copy);library.remove(s)
  document.body.classList.add('holding')
  $('#hud').inert=true
  rig.visible=true
  source=sourcePose()
  anim=timing('take',680)
  playCue('open');describe()
  tick(performance.now(),0)
 }
 function sourcePose(){
  const position=camera.worldToLocal(slot.position.clone())
  const facing=camera.getWorldQuaternion(new T.Quaternion()).invert().multiply(slot.orientation)
  const scale=V(slot.width/1.8,slot.height/.118,slot.depth/.215)
  // The maps also provide access to a copy outside the current field of view.
  const projected=slot.position.clone().project(camera)
  if(position.z>-.17||Math.abs(projected.x)>1.15||Math.abs(projected.y)>1.15){
   position.set(0,-1.15,-1.6);facing.identity();scale.setScalar(.65)
  }
  return {position,facing,scale}
 }
 function putBack(){
  if(!slot||anim?.kind==='return')return
  drag=null
  if(document.activeElement?.closest('#inhand'))document.activeElement.blur()
  persist()
  source=sourcePose()
  anim=timing('return',580)
  ui.classList.add('stowing')
  playCue('page')
  if(lowMotion())release()
 }
 function release(){
  volume?.release();volume=null
  library.remove(null)
  refresh()
  slot=null;drag=anim=null
  ui.hidden=true;ui.classList.remove('stowing')
  rig.visible=false;$('#hud').inert=false
  document.body.classList.remove('holding')
  canvas.style.cursor=''
 }
 function finish(){
  const a=anim;anim=null
  if(!a)return
  if(a.kind==='return'){release();return}
  if(a.kind==='turn'&&a.commit)page+=a.sign
  if(a.kind==='untie')loose|=1<<a.side
  if(a.kind==='bind'){page=loose=0}
  persist();describe()
 }
 function untie(side){
  if(loose&(1<<side))return
  anim=timing('untie',385,{side});playCue('page')
  if(lowMotion())finish()
 }
 function step(sign,from=0,commit=true){
  if(page+sign<0||page+sign>size()||loose!==3)return
  anim=timing('turn',Math.max(120,490*(commit?1-from:from)),{sign,from,commit})
  if(commit)playCue('page')
  if(lowMotion())finish()
 }
 function setPage(next){
  page=clamp(next,0,size());persist();describe();playCue('page')
 }
 function lens(){
  zoomGoal=zoomGoal===1?2.05:1
  panGoal=riseGoal=0
  tool('lens').setAttribute('aria-pressed',String(zoomGoal>1))
  refresh()
  if(zoomGoal>1)lines.textContent='Drag to inspect the ink. Tap a detail to check it.'
  else describe()
 }
 function control(k){
  if(k==='return'){putBack();return}
  if(!slot||busy())return
  switch(k){
   case 'source':{
    const el=$('#hand-info')
    el.hidden=!el.hidden
    tool('source').setAttribute('aria-expanded',String(!el.hidden))
    if(!el.hidden){el.innerHTML=describeSource(slot.row);el.scrollTop=0}
    break
   }
   case 'other':{
    persist()
    if(volume){
     const ratio=page?((page-1)/size()):0
     volume.switchLanguage()
     page=page?Math.min(size(),1+Math.floor(size()*ratio)):0
     menu()
    }else initReading(slot,witness?0:4)
    persist();describe();playCue('page');break
   }
   case 'untie':untie(loose&1?1:0);break
   case 'next':step(1);break
   case 'prev':step(-1);break
   case 'lens':lens();break
   case 'retie':case 'replay':
    if(k==='replay')found=0
    zoomGoal=1;panGoal=riseGoal=0;anim=timing('bind',350);playCue('page')
    if(lowMotion())finish()
    break
  }
 }
 ui.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-hand]')
  if(b&&!b.disabled)control(b.dataset.hand)
 })
 select.onchange=()=>{if(busy()||loose!==3)select.value=page;else setPage(+select.value)}
 function keys(e){
  if(!slot||e.ctrlKey||e.metaKey||e.altKey)return false
  if(e.key==='Escape'){e.preventDefault();if(!$('#hand-info').hidden)control('source');else putBack();return true}
  if(e.key==='Tab'||(e.target===select&&e.code!=='KeyQ'&&e.code!=='KeyZ'&&e.code!=='KeyE'))return true
  if((e.key==='Enter'||e.code==='Space')&&e.target.closest?.('button,a'))return true
  const command={KeyE:loose!==3?'untie':'next',ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'next',ArrowDown:'prev',KeyZ:'lens',Space:'next',KeyQ:'return'}[e.code]
  if(command){e.preventDefault();if(!e.repeat)control(command)}
  return true
 }
 // Re-use a fixed number of meshes across every spread. A board or a single
 // loose leaf has two textured sides and a defined thickness even mid-turn.
 function place(pair,id,z,y,spin,board=false){
  pair.pivot.visible=true
  pair.paint(0,photo(id),id);pair.paint(1,photo(id+1),id+1)
  pair.pivot.position.set(0,y,z)
  pair.pivot.rotation.x=spin
  pair.pivot.scale.set(1,board?7:1,board?1.08:1)
 }
 // A photograph keeps its own aspect ratio. A newly typeset side has no invented verso.
 function poseEdition(open,from,sign,f){
  const {lid,bottom,block,spent,backing}=model
  const flip=sign===1?f:1-f
  const turning=sign!==0
  const pageIndex=sign===-1?from-1:from
  const rest=turning?pageIndex+1:from
  const amount=turning?flip:1
  const ratio=i=>{
   if(i===0)return .207
   const field=volume.list[i-1].field
   return field?1.77*(field[3]-field[2])/field[0]:.498
  }
  const height=lerp(.207,turning?lerp(ratio(pageIndex),ratio(rest),amount):ratio(rest),open)
  const depth=height/.207
  bottom.visible=block.visible=true
  bottom.position.set(0,.0095,0);bottom.scale.z=depth
  block.position.set(0,0,0);block.scale.set(1,1,depth)
  spent.visible=backing.visible=false
  lid.visible=!turning&&open<.02
  top.pivot.visible=under.pivot.visible=moving.pivot.visible=false
  surface.pivot.visible=!lid.visible
  turningSurface.pivot.visible=turning
  function face(pair,i,t){
   const tex=volume.texture(i)
   pair.paint(0,tex,i)
   pair.faces[1].visible=false
   const h=ratio(i)
   pair.pivot.scale.set(1,i?1:6,h*2)
   pair.pivot.rotation.x=-Math.PI*t*.98
   pair.pivot.position.set(0,.107+Math.sin(Math.PI*t)*.25,-t*h*.77)
  }
  if(!lid.visible)face(surface,rest,0)
  if(turning){
   face(turningSurface,pageIndex,amount)
   turningSurface.pivot.position.y+=.012
   turningSurface.pivot.visible=amount<.92
   turningSurface.pivot.scale.z*=1-ease(clamp((amount-.56)/.36,0,1))
  }
 }
 function pose(open,returning,from,sign,f){
  const {block,lid,bottom,cords,spent,backing}=model
  surface.pivot.visible=turningSurface.pivot.visible=false
  if(volume)poseEdition(open,from,sign,f)
  else{
   const sep=.151*open
   block.position.z=bottom.position.z=sep
   const turnIndex=sign===1?from:from-1
   const turning=sign!==0
   const first=turning&&turnIndex===0
   const depth=from/size()
   block.scale.y=1-.75*depth
   block.position.y=.019*(1-block.scale.y)
   const deck=.019+.079*block.scale.y
   const raised=from>0||first
   const upperIndex=from-1-(sign===-1?1:0)
   const lowerIndex=from+(sign===1?1:0)
   bottom.visible=block.visible=lowerIndex<size()||open<.035
   spent.visible=backing.visible=upperIndex>=0&&open>.35
   spent.scale.y=.75*Math.max(0,upperIndex)/size()
   if(upperIndex<=0)spent.visible=false
   spent.position.set(0,.086-.099*spent.scale.y,-sep)
   backing.position.set(0,.076-.08*spent.scale.y,-sep)
   const lift=sign===1?f:1-f
   lid.visible=!raised||open<.035
   top.pivot.visible=under.pivot.visible=moving.pivot.visible=false
   if(open>.035||turning){
    if(upperIndex>=0){
     place(top,ids[upperIndex],-sep,.09,Math.PI,upperIndex===0||upperIndex===size()-1)
    }
    if(lowerIndex<size()&&lowerIndex>0){
     place(under,ids[lowerIndex],sep,deck+.012,0,lowerIndex===size()-1)
    }
    if(turning){
     const arc=Math.sin(Math.PI*lift)
     place(moving,ids[turnIndex],lerp(.151,-.151,lift)*(first?open:1),
      first?.108+arc*.156:lerp(deck+.012,.09,lift)+arc*.185,-Math.PI*lift,first||turnIndex===size()-1)
     if(first)lid.visible=false
    }
   }
  }
  for(let k=0;k<2;k++){
   const knot=cords[k],side=k?1:-1
   let t=loose&(1<<k)?1:0
   if(anim?.kind==='untie'&&anim.side===k)t=anim.t
   if(drag?.side===k)t=drag.f*.75
   if(returning)t*=anim.kind==='take'?anim.t:1-anim.t
   knot.visible=t<.996
   knot.scale.setScalar(1-t*t)
   knot.position.set(side*(.326+t*.205),t*.058,t*.36)
   knot.rotation.z=side*t*.76
  }
  dots.forEach(o=>o.visible=false)
  if(!volume&&sign===0&&open>.96){
   const goal=current()?316:5
   const layer=goal===back(from)?top:goal===front(from)?under:null
   if(layer){
    const marks=current()?[[1,.836]]:[[1,.324],[2,.694],[4,.51]]
    marks.forEach(([bit,u],j)=>{
     if(!(found&bit))return
     dots[j].visible=true
     dots[j].position.set((u-.5)*1.764,layer.pivot.position.y+.004,layer.pivot.position.z)
    })
   }
  }
 }
 function tick(now,dt){
  if(!slot)return
  time+=dt
  if(anim){
   const t=lowMotion()?1:clamp((now-anim.start)/anim.ms,0,1)
   anim.t=ease(t)
   if(t>=1)finish()
   if(!slot)return
  }
  const take=anim?.kind==='take',out=anim?.kind==='return',bind=anim?.kind==='bind'
  const t=take?anim.t:out?1-anim.t:1
  const turn=anim?.kind==='turn'?anim:drag?.sign?drag:null
  const sign=turn?.sign||0
  const f=turn?(turn===anim?lerp(turn.from,turn.commit?1:0,turn.t):turn.f):0
  const factor=sign===1&&page===0?f:sign===-1&&page===1?1-f:page>0?1:0
  const open=factor*(bind?1-anim.t:ease(clamp((t-.42)/.58,0,1)))
  pose(open,out||bind||take,page,sign,f)
  const damping=lowMotion()?1:1-Math.exp(-dt*16)
  zoom=lerp(zoom,zoomGoal,damping);pan=lerp(pan,panGoal,damping)
  rise=lerp(rise,riseGoal,damping)
  const height=2*Math.tan(camera.fov*Math.PI/360)*1.33
  const width=height*camera.aspect
  const wide=volume&&volume.row.kind==='scan'&&volume.row.images.some(i=>i.field[3]-i.field[2]>500)
  const scale=Math.min(width*(camera.aspect<1?.93:.815)/1.8,height*(wide?.68:volume?.85:.97))*zoom
  const bias=lerp(camera.aspect<1?.046:.073,.004,(zoom-1)/1.05)
  const target=V(pan*width,height*(rise-bias),-1.33-scale*.097)
  const motion=lowMotion()?0:Math.sin(time*1.32)*.0025
  const angle=lerp(1.11,volume?1.47:1.295,open)+motion+tilt
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(angle,lean,-.009+motion*.5,'YXZ'))
  if(t<1){
   frame.position.lerpVectors(source.position,target,t)
   frame.position.y+=Math.sin(t*Math.PI)*Math.min(.22,Math.abs(source.position.z)*.075)
   frame.quaternion.slerpQuaternions(source.facing,rotation,t)
   frame.scale.lerpVectors(source.scale,V(scale,scale,scale),t)
  }else{
   frame.position.copy(target);frame.quaternion.copy(rotation);frame.scale.setScalar(scale)
  }
  frame.updateMatrixWorld(true)
 }
 function draw(){
  if(!slot)return
  const oldAuto=renderer.autoClear
  renderer.autoClear=false
  renderer.clearDepth()
  camera.layers.set(1)
  renderer.render(scene,camera)
  camera.layers.set(0)
  renderer.autoClear=oldAuto
 }
 function hit(e){
  aim.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  ray.setFromCamera(aim,camera)
  const hits=ray.intersectObject(frame,true)
  for(const h of hits){
   let o=h.object,kind=null,shown=true
   while(o&&o!==frame){
    if(!o.visible)shown=false
    if(o===top.pivot)kind=-1
    if(o===under.pivot)kind=1
    if(model.cords.includes(o))kind='cord'+model.cords.indexOf(o)
    o=o.parent
   }
   if(!shown)continue
   const local=frame.worldToLocal(h.point.clone())
   // The gap inside a loop and the strands around it should both grab the knot.
   const side=local.x<0?0:1
   if(!page&&!(loose&(1<<side))&&Math.abs(Math.abs(local.x)-.326)<.072)kind='cord'+side
   return {kind:kind??1,id:h.object.userData.canvas,u:local.x/1.764+.5}
  }
  return null
 }
 function inspect(h){
  if(volume||!h||hasGoal()||h.id!==(current()?316:5))return false
  const u=h.u
  const bit=current()?(u>.765&&u<.9?1:0):Math.abs(u-.324)<.052?1:
   Math.abs(u-.694)<.052?2:(found&3)===3&&u>.445&&u<.578?4:0
  if(!bit||found&bit){
   lines.textContent=current()?'Look for the seated figure under a red arch.':(found&3)===3?'Find the central painting on the lower leaf.':'Look for the two dark gaps in the writing on the lower leaf.'
   return true
  }
  found|=bit;persist()
  if(hasGoal())earn(current());else playCue('open')
  describe()
  return true
 }
 function down(e){
  if(!slot||busy()||e.button!==0)return
  if(!$('#hand-info').hidden){control('source');return}
  canvas.setPointerCapture(e.pointerId)
  const h=hit(e)
  drag={start:h,id:e.pointerId,x:e.clientX,y:e.clientY,pan:panGoal,rise:riseGoal,f:0,tilt,lean}
  if(h&&loose!==3&&typeof h.kind==='string')drag.side=+h.kind.at(-1)
 }
 function move(e,look){
  if(!drag){
   if(!busy()&&e.pointerType==='mouse')canvas.style.cursor=hit(e)?'pointer':'grab'
   return
  }
  if(e.pointerId!==drag.id)return
  const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.start){look(dx,dy);d.x=e.clientX;d.y=e.clientY;return}
  if(d.side!==undefined){d.f=clamp(dy/110,0,1);return}
  if(zoomGoal>1){
   panGoal=clamp(d.pan+dx/innerWidth,-.54,.54)
   riseGoal=clamp(d.rise-dy/innerHeight,-.26,.26)
   return
  }
  if(Math.abs(dx)>Math.abs(dy)&&!d.sign){
   lean=clamp(d.lean+dx*.0012,-.27,.27)
   tilt=clamp(d.tilt+dy*.0018,-.23,.13)
   return
  }
  const sign=volume&&page&&dy>7?-1:d.start.kind
  if(loose===3&&typeof sign==='number'&&page+sign>=0&&page+sign<=size()&&-sign*dy>7){
   d.sign=sign;d.f=clamp(-sign*dy/Math.min(220,innerHeight*.29),0,1)
  }else if(d.sign)d.f=0
 }
 function up(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return
  const d=drag;drag=null
  if(!d.start||cancel)return
  const tap=Math.hypot(e.clientX-d.x,e.clientY-d.y)<10
  if(d.side!==undefined){if(tap||d.f>.15)untie(d.side);return}
  if(loose!==3){
   if(tap)untie(loose&1?1:0)
   return
  }
  if(d.sign)step(d.sign,d.f,d.f>.19)
  else if(tap&&!inspect(d.start))step(d.start.kind)
 }
 return {get active(){return !!slot},get moving(){return !!(anim||drag||Math.abs(zoom-zoomGoal)>.005||Math.abs(pan-panGoal)>.001||Math.abs(rise-riseGoal)>.001)},
  pick,putBack,keys,down,move,up,tick,draw}
}
