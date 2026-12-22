import {encounters} from './encounters.js'
import {manuscriptHand} from './hand.js'
import * as T from 'three'
import {buildWorld,stops} from './world.js'
import {playCue} from './sound.js'
export function startWalk({visible,visit,info,mapUpdate,lowMotion,images,reading}){
 const canvas=document.querySelector('#world'),pins=[...document.querySelectorAll('.beacon')]
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.065,102)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const env=buildWorld(scene,renderer,images,reading.collection)
 const library=env.library
 const refresh=()=>{lastDraw=-1e5}
 const cast=encounters(scene,camera,reading.mystery,refresh)
 library.onChange(refresh)
 const hand=manuscriptHand({refresh,scene,camera,renderer,library,canvas,lowMotion,...reading})
 const hover=document.querySelector('#slot-label')
 const keys=new Set(),ndc=new T.Vector3(),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 const origin=[0,11.45,0,-.096], pos={x:0,z:11.45,angle:0,pitch:-.096}
 const {obstacles}=env
 let touch=null,goal=null,travel=null,last=0,lastDraw=0,lastStep=0,bob=0,idleSince=0,near=-1,time=0
 const mobile=()=>innerWidth<700
 function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.fov=camera.aspect<1?73:camera.aspect>2?53:58;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1650000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false);lastDraw=-100000
 }
 const clipping=(x,z)=>Math.abs(x)>10.15||Math.abs(z)>12.16||cast.blocks(x,z)||obstacles.some(a=>Math.abs(x-a.x)<a.w+.21&&Math.abs(z-a.z)<a.d+.21)
 function move(dx,dz){
  const [x,z]=[pos.x,pos.z];if(!clipping(x+dx,z))pos.x+=dx;if(!clipping(pos.x,z+dz))pos.z+=dz
  return x!==pos.x||z!==pos.z
 }
 function focus(s){
  if(library.hovered===s)return
  library.focus(s);lastDraw=-1e5
  hover.hidden=!s
  document.body.classList.toggle('at-shelf',!!s)
  canvas.style.cursor=s?'pointer':''
  if(s)hover.textContent=s.row.title+'  ·  '+s.row.code+'   /   Pick up'
 }
 function shelved(x,y){
  ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera)
  return library.pick(ray.ray,15,d=>cast.aim(ray,d)>=0)
 }
 function take(s,witness=0){
  cancelMotion();focus(null)
  hand.pick(s,witness)
  lastDraw=-1e5
 }
 function takeBook(book){
  const where=typeof book==='number'?library.deskBook:library.lookup(book)
  if(where)take(where,book===4?4:0)
 }
 function look(dx,dy){
  pos.angle-=dx*(mobile()?.0053:.0036)
  pos.pitch=T.MathUtils.clamp(pos.pitch+dy*.0035,-1.08,1.08)
  lastDraw=-1e5
 }
 function project(){
  camera.position.set(pos.x,1.83+(lowMotion()?0:bob),pos.z)
  camera.rotation.set(pos.pitch,-pos.angle,0,'YXZ');camera.updateMatrixWorld()
  if(hand.active)return
  let best=100;near=-1;const occupied=[]
  cast.project(occupied)
  const list=stops.map((s,i)=>{
   ndc.fromArray(s.pos);const d=ndc.distanceTo(camera.position);if(i===3)ndc.y+=.91*T.MathUtils.clamp((8-d)/3,0,1);ndc.project(camera)
   return {i,d,left:(ndc.x+1)*innerWidth*.5,top:(1-ndc.y)*innerHeight*.5,depth:ndc.z}
  }).sort((a,b)=>a.d-b.d)
  for(let {i,d,left,top,depth} of list){
   const btn=pins[i],canSee=depth<1&&depth>0&&left>29&&left<innerWidth-29&&top>104&&top<innerHeight-67&&d<23
   if(!canSee || (d>7.8 && Math.abs(pos.x)<1.8 && pos.z>10.5) || occupied.some(a=>Math.abs(a[0]-left)<(mobile()?93:126)&&Math.abs(a[1]-top)<85)){btn.hidden=true;continue}
   occupied.push([left,top])
   btn.hidden=false;btn.style.left=left+'px';btn.style.top=top+'px'
   btn.classList.toggle('close',d<3.4);btn.classList.toggle('edge',left<80||left>innerWidth-80)
   const rank=d+Math.abs(left/innerWidth-.5)*13
   if(rank<best){best=rank;near=i}
  }
  for (let i=0;i<pins.length;i++)pins[i].classList.toggle("aim",i===near)
  mapUpdate(pos)
 }
 function go(id,autoOpen=true){
  let to=origin
  if(id>=0){let s=stops[id];to=[...s.view,s.yaw,id===0?-.096:id===3?.14:-.07]}
  glide(to,autoOpen&&id>=0?()=>visit(id):null)
 }
 function glide(to,done){
  const diff=to[2]-pos.angle;let turn=Math.atan2(Math.sin(diff),Math.cos(diff))
  const dist=Math.hypot(pos.x-to[0],pos.z-to[1])
  cancelMotion()
  travel={done,to,from:{...pos},turn,t:performance.now(),ms:lowMotion()?1:Math.min(1280,460+dist*51),jump:dist>5.7}
  if(travel.jump&&!lowMotion())document.body.classList.add('crossing')
 }
 function cancelMotion(){focus(null);keys.clear();touch=null;travel=null;goal=null;document.body.classList.remove('crossing')}
 function update(dt,now){
  if(travel){
   const v=travel,p=Math.min(1,(now-v.t)/v.ms),q=p*p*(3-2*p)
   pos.x=v.from.x+(v.to[0]-v.from.x)*q;pos.z=v.from.z+(v.to[1]-v.from.z)*q
   pos.angle=v.from.angle+v.turn*q;pos.pitch=v.from.pitch+(v.to[3]-v.from.pitch)*q
   if(p>.72)document.body.classList.remove('crossing')
   if(p===1){pos.angle=v.to[2];travel=null;lastDraw=-1e5;if(v.done)queueMicrotask(v.done)}
   return true
  }
  const has=k=>keys.has(k)?1:0
  let f=has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown'),s=has('KeyD')-has('KeyA')
  pos.angle+=(has('ArrowRight')-has('ArrowLeft'))*1.78*dt
  let dx=0,dz=0,spd=(has('ShiftLeft')?5.6:3.1)*dt
  if(f||s){
   goal=null;let m=Math.hypot(f,s)
   dx=(f*Math.sin(pos.angle)+s*Math.cos(pos.angle))*spd/m;dz=(-f*Math.cos(pos.angle)+s*Math.sin(pos.angle))*spd/m
  }else if(goal){
   let d=Math.hypot(goal.x-pos.x,goal.z-pos.z)
   if(d<.12)goal=null
   else{dx=(goal.x-pos.x)*Math.min(spd/d,1);dz=(goal.z-pos.z)*Math.min(spd/d,1)}
  }
  // The first desk is directly ahead. Walk around its nearest corner when advancing.
  if(pos.z>=10.6&&pos.z<11.6&&Math.abs(pos.x)<1.92&&dz<0&&Math.abs(dx)<-dz*1.4){
    let side=goal?Math.sign(goal.x):0
    if(!side||Math.abs(pos.x)>.35)side=pos.x<0?-1:1
    dx=side*spd*.93
    dz=Math.max(-spd*.36,Math.min(0,10.65-pos.z))
  }
  const walked=move(dx,dz)
  if(!walked&&goal)goal=null
  if(walked&&now-lastStep>420){lastStep=now;playCue('step')}
  bob=T.MathUtils.lerp(bob,walked?.024*Math.sin(now*.014):0,.37)
  return !!(walked||touch||keys.size||Math.abs(bob)>.002)
 }
 function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(.07,(now-last)/1000);last=now
  if(document.hidden)return
  if(!visible()){
   if(reading.mystery.talking&&!lowMotion()&&now-lastDraw>65){
    time+=Math.min(.16,(now-lastDraw)/1000);lastDraw=now
    cast.tick(time);env.tick(time);renderer.render(scene,camera)
   }
   return
  }
  const moving=hand.active?hand.moving:update(dt,now)
  if(moving)idleSince=now
  if(!moving&&now-idleSince>280&&now-lastDraw<(lowMotion()?1600:74))return
  if(now-lastDraw<15)return
  lastDraw=now
  if(!lowMotion())time+=dt
  cast.tick(time);project();env.tick(time);hand.tick(now,dt);renderer.render(scene,camera);hand.draw()
 }
 const motion=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft']
 window.addEventListener('keydown',e=>{
  if(!visible()||e.ctrlKey||e.metaKey||e.altKey)return
  if(hand.keys(e))return
  if(motion.includes(e.code)){focus(null);e.preventDefault();if(travel)cancelMotion();keys.add(e.code)}
  if(e.code==='KeyE'&&!e.repeat){
   const s=library.hovered||shelved(innerWidth/2,innerHeight/2)
   if(s){take(s);return}
   const hit=cast.aim(ray),who=hit>=0?hit:cast.closest
   if(who>=0)reading.mystery.travel(who)
   else if(near>=0)visit(near)
   else info('Turn toward a gold marker or open the map.')
  }
  if(e.code==='Home')go(-1,false)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();touch=null})
 canvas.addEventListener('pointerdown',e=>{
  if(!visible()||e.button!==0||touch||travel)return
  if(hand.active){hand.down(e);return}
  goal=null;touch={x:e.clientX,y:e.clientY,drag:0,id:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
 })
 let pointerFrame=0
 canvas.addEventListener('pointermove',e=>{
  if(!visible())return
  if(hand.active){hand.move(e,look);return}
  if(!touch){
   if(e.pointerType==='mouse'&&!travel&&!keys.size){
    cancelAnimationFrame(pointerFrame)
    pointerFrame=requestAnimationFrame(()=>{
     if(!hand.active&&!touch&&visible()&&!travel&&!keys.size)focus(shelved(e.clientX,e.clientY))
    })
   }
   return
  }
  if(touch.id!==e.pointerId)return
  focus(null)
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y
  touch.drag+=Math.hypot(dx,dy);touch.x=e.clientX;touch.y=e.clientY
  look(dx,dy)
 })
 canvas.addEventListener('pointerleave',()=>{cancelAnimationFrame(pointerFrame);focus(null)})
 canvas.addEventListener('pointerup',e=>{
  if(hand.active){hand.up(e);return}
  if(!touch||touch.id!==e.pointerId)return
  const tap=touch.drag<6;touch=null
  if(tap&&visible()){
   const selected=shelved(e.clientX,e.clientY)
   if(selected){take(selected);return}
   const hit=cast.aim(ray)
   if(hit>=0){reading.mystery.travel(hit);return}
   for(const [id,s] of stops.entries()){
    const v=new T.Vector3(...s.pos),d=camera.position.distanceTo(v)
    if(d<4.7&&ray.ray.distanceToPoint(v)<(id===0?.25:.98)){visit(id);return}
   }
   const where=ray.ray.intersectPlane(floor,new T.Vector3())
   if(where&&where.distanceTo(camera.position)<22)goal=where
   else info('Tap paving to walk. Drag to look around.')
  }
 })
 canvas.addEventListener('pointercancel',e=>{touch=null;hand.up(e,true)})
 document.querySelectorAll('[data-move]').forEach(el=>{
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.move);e.preventDefault()}
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>keys.delete(el.dataset.move)
 })
 window.addEventListener('resize',resize);resize();cast.tick(0);project();renderer.render(scene,camera);requestAnimationFrame(frame)
 return {go,cancelMotion,takeBook,refresh,meet:(n,done)=>cast.meet(n,glide,done),slots:library.slots,get holding(){return hand.active},setTime(n){env.setTime(n);lastDraw=-100000},pos}
}
