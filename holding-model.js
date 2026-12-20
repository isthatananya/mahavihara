import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=(...a)=>new T.Vector3(...a)
const group=()=>new T.Group()
function add(parent,geo,mat,x=0,y=0,z=0){
 const mesh=new T.Mesh(geo,mat)
 mesh.position.set(x,y,z)
 parent.add(mesh)
 return mesh
}
const surface=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.89,...opts})
function many(parent,mat,pieces){
 const geometry=mergeGeometries(pieces)
 for(const g of pieces)g.dispose()
 return add(parent,geometry,mat)
}
const strand=(points,r=.004,segments=48)=>new T.TubeGeometry(
 new T.CatmullRomCurve3(points.map(p=>V(...p))),segments,r,7,false)
function weave(dye,highlight){
 const root=group()
 const color=surface(dye),braid=surface(highlight)
 // Wrap two lengths around a 118 mm model and tie two loops with unequal free ends.
 let main=[],thread=[]
 for(let k of [-1,1]){
  let x=.008*k
  let line=[[x,.126,0],[x,.126,-.084],[x,.124,-.106],[x,.11,-.114],
   [x,.025,-.114],[x,.001,-.108],[x,-.004,-.083],[x,-.004,.075],
   [x,.001,.109],[x,.022,.114],[x,.097,.115],[x,.121,.111],[x,.126,.095],[x,.126,.012]]
  main.push(strand(line,.0078,84))
  thread.push(strand(line.map(([x,y,z])=>[x+.001,y+(y>.118?.006:0),z+(z>.1?.006:0)]),.002,84))
  let loop=[[0,.132,.01],[.04*k,.14,-.03],[.068*k,.148,-.076],
    [.052*k,.149,-.093],[.024*k,.147,-.074],[.005*k,.14,-.021],[0,.14,.008]]
  let tail=[[0,.131,.004],[.019*k,.138,.039],[.04*k,.139,.087],[.049*k,.123,.117],
   [.061*k,.09,.131],[.066*k,k>0?.059:.033,.14]]
  for(const p of [loop,tail]){
   main.push(strand(p,.0071))
   thread.push(strand(p.map(([x,y,z])=>[x+.003,y+.0058,z]),.00148))
  }
  const [tx,ty,tz]=tail.at(-1)
  for(let i=-2;i<=2;i++)thread.push(strand([[tx,ty+.01,tz],[tx+.001*i,ty,tz+.002],[tx+.005*i,ty-.022+.005*Math.sin(i),tz+.004]],.0015,9))
 }
 for(let i=-1;i<=1;i++)main.push(strand([[-.022,.132,i*.01],[-.006,.147,i*.012],[.014,.148,i*.011],[.025,.136,i*.01]],.0064,18))
 many(root,color,main);many(root,braid,thread)
 return root
}
export function makeBundle(cover,variant,dye){
 const root=group(),lid=group(),block=group(),bottom=group(),cords=[]
 const umber=surface(0x45221a),brass=surface(0xb88447,{metalness:.46,roughness:.48}),leaf=surface(0xc5834f)
 const edge=surface(0xe8b377)
 const board=new RoundedBoxGeometry(1.8,.019,.215,3,.005)
 for(const part of [lid,bottom]){
  add(part,board,umber)
  for(const sign of [-1,1]){
   add(part,new T.BoxGeometry(1.776,.0017,.0014),brass,0,.002,.107*sign)
   add(part,new T.BoxGeometry(1.776,.001,.0014),brass,0,-.004,.107*sign)
  }
  part.position.y=part===lid?.108:.0095
  root.add(part)
 }
 const front=add(lid,new T.PlaneGeometry(1.787,.207),new T.MeshBasicMaterial({map:cover}),0,.00964,0)
 front.rotation.x=-Math.PI/2
 // Offsets along exposed edges give each loose leaf a slightly different silhouette.
 const leaves=[],edges=[]
 for(let j=0;j<27;j++){
  const y=.02045+j*.00291
  const g=new T.BoxGeometry(1.76+.011*Math.sin(j*47),.00262,.202+.005*Math.cos(j*13))
  g.translate(.005*Math.cos(j*34),y,.002*Math.sin(j*13))
  ;(j%3?leaves:edges).push(g)
 }
 many(block,leaf,leaves);many(block,edge,edges)
 root.add(block)
 const cord=dye?weave(dye[0],dye[1]):variant===4?weave(0xc97a25,0xffc96a):weave(0x9e2510,0xe87739)
 for(const sign of [-1,1]){
  const knot=sign<0?cord:cord.clone()
  knot.position.x=.326*sign
  cords.push(knot);root.add(knot)
 }
 // Turned leaves rest on the top board, with the next recto on the lower stack.
 const spent=block.clone(),backing=bottom.clone()
 spent.visible=backing.visible=false
 root.add(spent,backing)
 return {root,lid,block,bottom,cords,spent,backing,front}
}

// Each photographed face is a distinct texture. Spin around X to reveal the verso.
export function leafPair(width=1.764,height=.191,thickness=.002){
 const pivot=group()
 add(pivot,new RoundedBoxGeometry(width-.024,thickness,height-.014,1,.001),
  surface(0x3c2016))
 const faces=[1,-1].map(sign=>{
  const face=add(pivot,new T.PlaneGeometry(width,height),
   new T.MeshBasicMaterial({alphaTest:.28}),0,sign*(thickness/2+.0004),0)
  face.rotation.x=-sign*Math.PI/2
  return face
 })
 function paint(i,map,label){
  const face=faces[i]
  face.userData.canvas=label
  if(face.material.map!==map){face.material.map=map;face.material.needsUpdate=true}
 }
 return {pivot,faces,paint}
}
