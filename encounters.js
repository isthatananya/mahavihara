import * as T from 'three'
import {people,chapters} from './casebook.js'
import {makeCharacter} from './characters.js'
import {exhibit} from './evidence.js'

// Each clue is a small lectern in the court. Its page and the inspection view
// use the same drawing, so details stay in the same place as the camera moves.
function lectern(group,refresh){
 const timber=new T.MeshLambertMaterial({color:0x7a3819}),brass=new T.MeshLambertMaterial({color:0xe9ae4c})
 function box(material,w,h,d,x,y,z,angle=0){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),material)
  o.position.set(x,y,z);o.rotation.x=angle;group.add(o)
 }
 box(timber,.68,.065,.48,0,.04,0)
 box(brass,.54,.052,.34,0,.09,0)
 for(const x of [-.19,.19]){
  box(timber,.087,.89,.11,x,.55,0)
  for(const y of [.16,.79])box(brass,.1,.06,.13,x,y,0)
 }
 box(timber,1.05,.072,.53,0,.96,0,.4)
 box(brass,1.07,.037,.55,0,1,0,.4)
 const mat=new T.MeshBasicMaterial({color:0xffefcb})
 const sheet=new T.Mesh(new T.PlaneGeometry(.98,.407),mat)
 sheet.rotation.x=.4-Math.PI/2;sheet.position.set(0,1.03,.02);group.add(sheet)
 const cache=new Map()
 return i=>{
  if(!cache.has(i)){
   const svg=exhibit(i).replace('width="100%"','width="1000" height="410"')
   const tex=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),refresh)
   tex.colorSpace=T.SRGBColorSpace;cache.set(i,tex)
  }
  mat.map=cache.get(i);mat.needsUpdate=true
 }
}
// Sparks rise above the outer walls as the structure suffers damage.
// Their motion follows the same clock as the lamps, including reduced motion.
function driftingEmbers(group){
 const count=220,xyz=new Float32Array(3*count),geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 const sparks=new T.Points(geo,new T.PointsMaterial({size:.031,color:0xff7021,
  transparent:true,opacity:.86,blending:T.AdditiveBlending,depthWrite:false}))
 sparks.frustumCulled=false;group.add(sparks)
 return (t,damage)=>{
  const visible=Math.min(count,damage*3)
  geo.setDrawRange(0,visible)
  for(let i=0;i<visible;i++){
   const h=(i*.73+t*(.33+(i%5)*.079))%6
   attr.setXYZ(i,(i%2?1:-1)*(3+(i*31%77)/16)+.41*Math.sin(i+h),
    h+.2,-10+(i*7%92)/5+.51*Math.sin(t+i*31))
  }
  attr.needsUpdate=!!visible
 }
}
export function encounters(scene,camera,mystery,refresh){
 const group=new T.Group(),point=new T.Vector3(),spot=new T.Group()
 const pins=document.querySelector('#case-pins')
 const actors=[],labels=[]
 let page=null,embers,last=-1,closest=-1
 function init(){
  people.forEach((p,i)=>{
   const actor=makeCharacter(i)
   actor.root.position.set(p.at[0],0,p.at[1])
   actors.push(actor);group.add(actor.root)
  })
  group.add(spot);scene.add(group)
  page=lectern(spot,refresh);embers=driftingEmbers(group)
  for(let i=0;i<6;i++){
   const b=document.createElement('button')
   b.onclick=()=>mystery.travel(i);b.hidden=true
   pins.appendChild(b);labels.push(b)
  }
 }
 function tick(t){
  group.visible=mystery.running
  if(!group.visible)return
  if(!page)init()
  const i=chapters.indexOf(mystery.site)
  spot.visible=i>=0
  if(i>=0&&i!==last){
   last=i;page(i);spot.position.set(mystery.site.at[0],0,mystery.site.at[1])
  }
  embers(t,mystery.damage)
  for(const a of actors)a.update(t)
 }
 function project(occupied){
  closest=-1
  if(!mystery.running)return
  const goal=mystery.target
  let rank=Infinity
  const order=[0,1,2,3,4,5].sort((a,b)=>Number(b===goal)-Number(a===goal))
  for(const i of order){
   const pin=labels[i],target=i===goal
   pin.hidden=true
   if(i===5&&!spot.visible)continue
   point.copy(i===5?spot.position:actors[i].root.position)
   point.y=i===5?1.26:1.96
   const d=point.distanceTo(camera.position)
   point.project(camera)
   const x=(point.x+1)*innerWidth*.5,y=(1-point.y)*innerHeight*.5
   if(d>(target?16:6.4)||point.z<0||point.z>=1||x<52||x>innerWidth-52||y<94||y>innerHeight-54||
     (x<300&&y<200)||occupied.some(([a,b])=>Math.abs(x-a)<126&&Math.abs(y-b)<58))continue
   const text=i===5?mystery.site.site:people[i].name
   pin.hidden=false;pin.style.left=x+'px';pin.style.top=y+'px'
   pin.classList.toggle('wanted',target)
   if(pin.textContent!==text)pin.textContent=text
   occupied.push([x,y])
   const r=d+Math.abs(point.x)*4
   if(r<rank&&d<3.8){closest=i;rank=r}
  }
 }
 function aim(ray,limit=8){
  if(!mystery.running||!page)return -1
  // Coarse test first to avoid intersecting every triangle in the court.
  const hits=[]
  actors.forEach(({root},i)=>{
   point.copy(root.position);point.y=1
   if(ray.ray.distanceToPoint(point)<1.15){
    const hit=ray.intersectObject(root,true)[0]
    if(hit&&hit.distance<limit)hits.push({i,d:hit.distance})
   }
  })
  const hit=spot.visible&&ray.intersectObject(spot,true)[0]
  if(hit&&hit.distance<limit)hits.push({i:5,d:hit.distance})
  return hits.sort((a,b)=>a.d-b.d)[0]?.i??-1
 }
 function meet(i,glide,done){
  const mobile=innerWidth<760
  if(i===5){
   const [x,z]=mystery.site.at
   glide([x,z+1.36,0,-.54],done)
  }else{
   const [x,z]=people[i].at
   const yaw=mobile?0:Math.atan(Math.min(.55,.245*innerWidth/innerHeight))
   glide([x,z+(mobile?1.12:1.4),yaw,mobile?-.56:-.34],done)
  }
 }
 function blocks(x,z){
  return mystery.running&&(people.some(p=>Math.hypot(x-p.at[0],z-p.at[1])<.41)||
   (spot.visible&&Math.abs(x-spot.position.x)<.58&&Math.abs(z-spot.position.z)<.43))
 }
 return {meet,tick,project,aim,blocks,get closest(){return closest}}
}
