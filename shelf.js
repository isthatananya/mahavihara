import {binding,bookCover} from './editions.js'
import * as T from 'three'
import {makeBundle} from './holding-model.js'

// Instances share geometry, but each shelf position can be picked and vacated independently.
const V=(...args)=>new T.Vector3(...args)
const groupMatrix=(x,y,z,w,h,d)=>new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
export function shelfInventory(scene,images,collection){
 const {positions,records}=collection
 const byId=new Map(records.map(r=>[r.id,r]))
 const cursor={left:0,right:0,gallery:0}
 const covers=new Map()
 function cover(row){
  if(row.kind==='pair')return photo(1464,1)
  if(!covers.has(row.id)){
   if(covers.size>=6){
    const id=[...covers.keys()].find(key=>key!==positions.desk)
    covers.get(id).dispose();covers.delete(id)
   }
   covers.set(row.id,bookCover(row))
  }
  return covers.get(row.id)
 }
 const slots=[],parts=[],maps=new Map()
 let invalidate=()=>{}
 const unit=new T.BoxGeometry(), plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const key=(ms,n)=>'leaf-'+ms+'-'+n+'.webp'
 function photo(ms,n){
  const file=key(ms,n)
  if(!maps.has(file)){
   const texture=new T.TextureLoader().load(images['assets/'+file],()=>invalidate())
   texture.colorSpace=T.SRGBColorSpace
   texture.anisotropy=8
   maps.set(file,texture)
  }
  return maps.get(file)
 }
 function register(parent,book,x,y,z,width,height,depth,yaw,place,below=null){
  parent.updateWorldMatrix(true,false)
  const basis=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(yaw))
  basis.premultiply(parent.matrixWorld)
  const row=byId.get(book)
  if(!row)throw new Error('Missing catalogue entry for '+book)
  const slot={book,row,tone:binding(row),place,basis,below,width,height,depth,
   position:V().setFromMatrixPosition(basis),normal:V(0,0,1).transformDirection(basis),
   orientation:new T.Quaternion().setFromRotationMatrix(basis),index:slots.length}
  slot.matrix=local=>basis.clone().multiply(groupMatrix(0,local?.drop||0,local?.slide||0,width,height,depth))
  slots.push(slot)
  return slot
 }
 function section(parent,x,z,w,random){
  const main=x===0
  for(let k=0;k<5;k++)for(let sign of [-1,1]){
   const center=x+sign*(w-.12)/4
   let y=.293+k*.556
   const n=k===2||main&&k===3?2:1
   let below=null
   for(let j=0;j<n;j++){
    const width=w*(.387+.039*random()),height=.153+random()*.042
    const side=V(center,y,z).applyMatrix4(parent.matrixWorld).x
    const area=main?(side>0?'right':'left'):'gallery'
    const book=positions[area][cursor[area]++]
    below=register(parent,book,center+(random()-.5)*.08,y,z+.075+random()*.045,
      width,height,.285,(random()-.5)*.058,'shelf',below)
    y+=height+.004
   }
  }
 }
 function desk(parent,book,x,y,z,width,height,depth){
  register(parent,book?positions.desk:positions.entrance,x,y,z,width,height,depth,0,'desk')
 }
 function material(color,map=null,lit=true){
  return lit?new T.MeshLambertMaterial({color,map}):new T.MeshBasicMaterial({color,map})
 }
 function build(){
  if(slots.length!==records.length||new Set(slots.map(s=>s.book)).size!==records.length)
   throw new Error('Every work must have one physical shelf or desk position')
  function instances(geo,mat,local,filter=()=>true,tint=null){
   const mesh=new T.InstancedMesh(geo,mat,slots.length)
   mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.receiveShadow=true
   const zero=new T.Matrix4().makeScale(0,0,0)
   const paint=(s,base,highlight)=>{
    if(!base||!filter(s)){mesh.setMatrixAt(s.index,zero);return}
    mesh.setMatrixAt(s.index,base.clone().multiply(local))
    if(tint)mesh.setColorAt(s.index,new T.Color(tint(s)).multiplyScalar(highlight?1.85:1))
   }
   parts.push({paint,mesh})
   scene.add(mesh)
  }
  // A single cloth-and-leaf edge texture across all side faces.
  const c=document.createElement('canvas');c.width=768;c.height=128
  const g=c.getContext('2d')
  for(let y=0;y<128;y++){
   g.fillStyle='hsl('+(27+y%5)+' 51% '+(y%7===1?26:53+((y*137)%19))+'%)'
   g.fillRect(0,y,768,1)
   for(let i=0;i<18;i++){
    g.fillStyle=i%2?'#58210a23':'#fff2bc1f'
    g.fillRect((y*73+i*239)%768,y,(y*31+i*113)%145,1)
   }
  }
  const edges=new T.CanvasTexture(c);edges.colorSpace=T.SRGBColorSpace
  instances(unit,material(0xffffff,edges),groupMatrix(0,.5,0,.984,.78,.964),undefined,s=>s.index%2?0xffe4ad:0xfff6da)
  for(let y of [.075,.925])instances(unit,material(0xffffff),groupMatrix(0,y,0,1,.15,1),undefined,s=>Number('0x'+s.tone[2].slice(1)))
  instances(plane,material(0xffffff),groupMatrix(0,1.004,0,1,1,1),undefined,s=>Number('0x'+s.tone[2].slice(1)))
  for(const side of [-1,1])instances(unit,material(0xf5cc78),groupMatrix(side*.43,1.009,0,.004,.014,.71))
  for(let sign of [-1,1]){
   instances(unit,material(0xffffff),groupMatrix(.18*sign,.504,0,.024,1.032,1.047),undefined,s=>s.tone[0])
   instances(unit,material(0xedb05f),groupMatrix(.18*sign,.505,.527,.003,1.024,.008))
   instances(unit,material(0x916039),groupMatrix(.18*sign,.54,0,.042,1.092,.27))
  }
  for(let i=0;i<2;i++)instances(unit,material(0xffcf76),groupMatrix(0,.40+.19*i,.49,.021,.17,.032))
  // The foreground reading desk is close enough to see the individual strands.
  for(const s of slots.filter(s=>s.place==='desk')){
   s.model=makeBundle(cover(s.row),0,s.row.kind==='pair'?null:s.tone).root
   s.model.matrixAutoUpdate=false
   scene.add(s.model)
  }
  for(const s of slots)s.box=new T.Box3(V(-s.width*.5,0,-s.depth*.53),V(s.width*.5,s.height*1.04,s.depth*.57))
  for(const s of slots){s.inv=s.basis.clone().invert();repaint(s)}
 }
 let hover=null,removed=null
 function offset(s){
  return {slide:hover===s&&s.place==='shelf' ? .085 : 0,drop:removed&&removed===s.below?-removed.height-.004:0}
 }
 function repaint(s){
  const base=s===removed?null:s.matrix(offset(s))
  if(s.model){
   s.model.visible=!!base
   if(base){
    s.model.matrix.copy(base).multiply(new T.Matrix4().makeScale(1/1.8,1/.118,1/.215))
    s.model.matrixWorldNeedsUpdate=true
   }
  }
  for(const part of parts){
   part.paint(s,s.model?null:base,hover===s)
   part.mesh.instanceMatrix.needsUpdate=true
   if(part.mesh.instanceColor)part.mesh.instanceColor.needsUpdate=true
  }
 }
 function focus(s){
  if(s===hover)return
  const old=hover;hover=s
  if(old)repaint(old)
  if(s)repaint(s)
 }
 function remove(s){
  const last=removed
  focus(null);removed=s
  for(const item of slots)if(item===s||item===last||(item.below&&(item.below===last||item.below===s)))repaint(item)
 }
 const ray=new T.Ray(),p=V()
 // Broadphase against oriented slots. Check the static world only up to the nearest book.
 const occlusion=new T.Raycaster()
 let solid
 function pick(sight,reach=15,blocked){
  let best=null
  for(const s of slots){
   if(s===removed||s.position.distanceToSquared(sight.origin)>(reach+1)**2)continue
   if(s.place==='shelf'&&s.normal.dot(sight.direction)>-.05)continue
   ray.copy(sight).applyMatrix4(s.inv)
   if(!ray.intersectBox(s.box,p))continue
   const d=ray.origin.distanceTo(p)
   if(d<reach){reach=d;best=s}
  }
  if(!best||blocked?.(reach))return null
  if(!solid)solid=scene.children.filter(o=>o.isMesh&&o.castShadow&&!o.isInstancedMesh)
  occlusion.ray.copy(sight);occlusion.far=Math.max(.001,reach-.045)
  return occlusion.intersectObjects(solid,false).length?null:best
 }
 const lookup=id=>slots.find(s=>s.book===id)
 return {section,desk,slots,build,focus,remove,pick,lookup,photo,cover,images,
  onChange:fn=>{invalidate=fn},get hovered(){return hover},get deskBook(){return lookup(positions.entrance)}}
}
