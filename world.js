import * as T from 'three'
import {makeTree} from './tree.js'
import {makeStupa} from './stupa.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const stops=[
 {pos:[-4.72,1.94,1.45],view:[-3.15,4.1],yaw:-.42},
 {pos:[-7.48,1.96,10.1],view:[-4.75,11.72],yaw:-1.1},
 {pos:[7.48,2.25,10.1],view:[4.8,11.72],yaw:1.1},
 {pos:[0,.50,-4.94],view:[0,-.94],yaw:0},
 {pos:[4.72,1.94,1.45],view:[3.15,4.1],yaw:.42}
]
export function buildWorld(scene,renderer) {
 let seed=74325
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const PI=Math.PI, tau=PI*2
 const C=x=>new T.Color(x), V=(...a)=>new T.Vector3(...a)
 function tex(w,h,fn,grain=0){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h)
  if(grain){
   const im=g.getImageData(0,0,w,h)
   for(let i=0;i<im.data.length;i+=4){let q=(r()-.5)*grain;for(let k=0;k<3;k++)im.data[i+k]+=q}
   g.putImageData(im,0,0)
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 function masonry(type){
  return tex(768,768,(g,w,h)=>{
   const stone=type=='stone', roof=type=='roof', a=stone?192:roof?42:128,b=stone?128:roof?96:32
   g.fillStyle=stone?'#7e6b55':'#542a1a';g.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=b)for(let x=(!roof&&y/b%2?-a/2:0);x<w;x+=a){
    let l=r()*12+(stone?57:roof?27:42)
    g.fillStyle='hsl('+(stone?31+r()*5:10+r()*9)+','+(stone?25:roof?55:58)+'%,'+l+'%)'
    g.fillRect(x+1,y+1,a-2,b-2)
    let gr=g.createLinearGradient(x,y,roof?x+a:x,roof?y:y+b)
    gr.addColorStop(0,roof?'#19080099':'#ffdfba5c');gr.addColorStop(roof?.47:.08,roof?'#ffd48555':'#ffffff00')
    gr.addColorStop(.89,'#00000000');gr.addColorStop(1,'#160a045e')
    g.fillStyle=gr;g.fillRect(x+1,y+1,a-2,b-2)
    for(let j=0;j<26;j++){g.fillStyle=r()>.5?'#ffe2b512':'#280c040d';g.beginPath();g.ellipse(x+r()*a,y+r()*b,r()*a*.23,1+r()*b*.09,0,0,tau);g.fill()}
   }
  },28)
 }
 const grain=tex(512,512,(g,w,h)=>{
  g.fillStyle='#995837';g.fillRect(0,0,w,h)
  for(let i=0;i<940;i++){
   g.strokeStyle=i%3?'#280b051a':'#ffbe7522';g.lineWidth=r()*3.6
   let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y)
   g.bezierCurveTo(x+100,y+6,x+156,y-4,x+270,y+r()*5);g.stroke()
  }
 },20)
 function motif(g,x,y,s,color){
  g.save();g.translate(x,y);g.fillStyle=color;g.scale(s,s)
  for(let i=0;i<12;i++){
   g.beginPath();g.moveTo(-.06,-.23);g.quadraticCurveTo(-.24,-.54,0,-1);g.quadraticCurveTo(.24,-.54,.06,-.23);g.fill();g.rotate(tau/12)
  }
  g.beginPath();g.arc(0,0,.16,0,tau);g.fill();g.restore()
 }
 function cloth(color){
  return tex(512,1024,(g,w,h)=>{
   g.fillStyle=color;g.fillRect(0,0,w,h)
   for(let i=0;i<11;i++)for(let j=0;j<21;j++)motif(g,i*52+(j%2?26:0),j*52,15,'#ffc25928')
   for(let x of [0,432]){
    g.fillStyle='#501f15';g.fillRect(x,0,80,h);g.fillStyle='#ebb760'
    for(let dx of [4,10,64,72])g.fillRect(x+dx,0,3,h)
    for(let i=0;i<16;i++)motif(g,x+39,i*64+32,22,'#efb95f')
   }
   g.strokeStyle='#f4ba63';g.lineWidth=4
   for(let y of [256,768]){
    for(let rr of [98,113,118]){g.beginPath();g.arc(256,y,rr,0,tau);g.stroke()}
    motif(g,256,y,96,'#fac96a')
    for(let i=0;i<16;i++)motif(g,256+142*Math.sin(tau*i/16),y+142*Math.cos(tau*i/16),16,'#efb95f')
   }
  },23)
 }
 const flat=(color,opts={})=>new T.MeshLambertMaterial({color,...opts})
 const brick=flat(0xffffff,{map:masonry('brick')}), paving=flat(0xf4dfcc,{map:masonry('stone')}), roof=flat(0xecb68b,{map:masonry('roof')})
 const woods=[flat(0xc98256,{map:grain}),flat(0x824b35,{map:grain}),flat(0xffca8e,{map:grain})]
 const [wood,dark,honey]=woods, sandstone=flat(0xd89963), light=flat(0xe8b377),cream=flat(0xe1c099), rust=flat(0x9b4624), trim=flat(0x65271a),deep=flat(0x30160f), teal=flat(0x174445), moss=flat(0x6c772f)
 const gold=new T.MeshStandardMaterial({color:0xe6a43d,metalness:.27,roughness:.42,emissive:0x2f1705})
 const patina=flat(0x85602e), ochre=flat(0xcb791c),red=flat(0x9e2019)
 const rugs=[flat(0xffffff,{map:cloth('#a12419'),side:T.DoubleSide}),flat(0xffebb7,{map:cloth('#c7750c'),side:T.DoubleSide}),flat(0xffffff,{map:cloth('#1a5150'),side:T.DoubleSide})]
 const bricks=new T.Group(),unit=new T.BoxGeometry(), cache={}, obstacles=[]
 let parent=bricks
 function put(geo,m,x,y,z,sx=1,sy=1,sz=1){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o
 }
 function box(x,y,z,w,h,d,m,rep=0){
  if(rep){
   const bg=new T.BoxGeometry(w,h,d),uv=bg.attributes.uv
   for(let i=0;i<24;i++){const j=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(j<2?d:w)/rep,uv.getY(i)*(j==2||j==3?d:h)/rep)}
   return put(bg,m,x,y,z)
  }
  return put(unit,m,x,y,z,w,h,d)
 }
 function cyl(x,y,z,rt,rb,h,m,n=12){
  const id=rt+'/'+rb+'/'+n
  return put(cache[id]??=new T.CylinderGeometry(rt,rb,1,n),m,x,y,z,1,h,1)
 }
 const sphere=new T.SphereGeometry(1,10,7)
 function orb(x,y,z,a,b,c,m){return put(sphere,m,x,y,z,a,b,c)}
 function plank(a,b,w,m,d=w){
  const v=b.clone().sub(a),o=box(...a.clone().addScaledVector(v,.5).toArray(),w,v.length(),d,m)
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
 }
 function at(x,y,z,angle,fn){const old=parent;parent=new T.Group();old.add(parent);parent.position.set(x,y,z);parent.rotation.y=angle;fn();parent=old}
 function wall(x,z,w,d){obstacles.push({x,z,w:w/2,d:d/2})}
 function darken(x,z,w,d,y=.021,opacity=.72){
  const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:blurMap,color:0x210e05,transparent:true,opacity,depthWrite:false}))
  o.rotation.x=-PI/2;o.position.set(x,y,z);scene.add(o)
 }
 const blurMap=tex(128,128,(g,w,h)=>{let f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#fff');f.addColorStop(.55,'#ffffff91');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,w,h)})
 const fire=new T.MeshBasicMaterial({color:0xfff5bf}),amber=new T.MeshBasicMaterial({color:0xffb12d})
 const flames=[],glowTex=tex(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fffceb');a.addColorStop(.13,'#ffc656ae');a.addColorStop(.43,'#ff770537');a.addColorStop(1,'#ff560000');g.fillStyle=a;g.fillRect(0,0,128,128)})
 function lamp(x,y,z,s=1,hang=0){
  if(hang>0){
   cyl(x,y+hang/2+.05,z,.011,.011,hang,patina,6)
   for(let side of [-1,1])plank(V(x+side*.22*s,y,z),V(x,y+.62*s,z),.012,gold)
   cyl(x,y+.53*s,z,.04*s,.19*s,.095*s,gold)
  }
  cyl(x,y-.07*s,z,.25*s,.105*s,.14*s,gold)
  cyl(x,y+.002,z,.21*s,.21*s,.02*s,amber)
  orb(x,y+.117*s,z,.05*s,.145*s,.05*s,fire)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  sprite.position.set(x,y+.15*s,z);sprite.scale.setScalar(1.22*s);parent.add(sprite);flames.push([sprite,s])
 }
 function pillar(x,z,h=4.15,s=1){
  box(x,.24,z,.92*s,.48,.92*s,brick,2.1)
  for(let [y,w,t,m] of [[.09,1.04,.18,trim],[.5,1,.1,sandstone],[.595,.88,.11,wood],[.67,.8,.055,gold],[.77,.75,.15,honey],[h-.6,.69,.14,wood],[h-.48,.82,.08,gold],[h-.32,1,.23,wood],[h-.17,1.18,.11,sandstone],[h-.07,1.31,.12,dark]])box(x,y,z,w*s,t,w*s,m)
  cyl(x,h/2+.08,z,.29*s,.35*s,h-1.36,wood,8)
  for(let y of [.91,1.04,1.11,h-1,h-.91,h-.74])cyl(x,y,z,.366*s,.366*s,.041,gold,8)
  for(let sign of [-1,1])plank(V(x+sign*.2*s,h-1.07,z),V(x+sign*1.23*s,h-.06,z),.173*s,wood,.29*s)
 }
 function banner(x,z,top,h,w,style){
  const geo=new T.PlaneGeometry(w,h,16,12),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)/w,b=.5-p.getY(i)/h
   p.setZ(i,.042*Math.sin(18*a+b*2)+.12*b*b);p.setY(i,p.getY(i)+Math.abs(a)*.35*b**8)
  }
  geo.computeVertexNormals();put(geo,rugs[style],x,top-h/2,z);box(x,top,z,w+.2,.06,.06,gold)
  for(let i=-1;i<=1;i++)cyl(x+i*w*.4,top-h+.14*Math.abs(i)-.08,z+.09,.012,.044,.17,gold,7)
 }
 const covers=[rust,red,ochre,teal,wood,dark,honey,patina]
 function bundle(x,y,z,w,d,h,angle=0){
  const m=covers[Math.floor(r()*covers.length)],leaf=r()<.45?sandstone:cream
  at(x,y,z,angle,()=>{
   box(0,h/2,0,w*.985,h*.87,d,leaf)
   for(let f of [.035,.965])box(0,f*h,0,w,h*.15,d+.017,m)
   for(let f of [-.28,.28])box(w*f,h*.5,0,.017,h*1.16,d+.023,r()>.33?gold:trim)
   if(h>.11)box(0,h*.48,d/2,w*.973,.006,.003,patina)
  })
 }
 function stack(x,y,z,scale=1,n=4){for(let i=0;i<n;i++){let h=(.1+r()*.058)*scale;bundle(x+(r()-.5)*.065,y,z,(.64+r()*.19)*scale,.25*scale,h,(r()-.5)*.24);y+=h+.01}}
 function bookcase(x,z,w=3.5){
  box(x,1.63,z-.22,w,3.2,.095,deep)
  for(let si of [-1,0,1])box(x+si*(w/2-.06),1.6,z,.115,3.16,.56,wood)
  for(let k=0;k<6;k++){
   let y=.25+k*.556
   box(x,y,z,w,.084,.59,honey);box(x,y-.04,z+.29,w,.037,.025,gold)
   for(let j=0;j<4;j++){
    if(r()<.17)continue
    stack(x+(j-1.5)*(w-.25)/4,y+.048,z+.053,.92,1+Math.floor(r()*3))
   }
  }
  box(x,3.17,z,w+.12,.15,.7,dark);box(x,3.27,z,w+.21,.057,.75,gold)
 }
 // Stone paving, central carpet and inlaid border
 box(0,-.127,0,25,.25,30,paving,3.65)
 for(let i of [-1,1])for(let d of [1.69,1.88,6.45,6.57]) box(i*d,.006,0,.052,.014,28,trim)
 const carpet=new T.PlaneGeometry(2.85,18);carpet.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]*=3.55})
 put(carpet,rugs[0],0,.016,5.3).rotation.x=-PI/2
 // galleries on all four sides
 function gallery(width,bays,depth,front){
  let spacing=width/bays
  box(0,4,-depth,width+(front?7.6:0),8,.55,brick,2.24)
  box(0,4.21,-depth/2,width,.21,depth+.8,dark)
  for(let [y,z,h,d,m] of [[.27,-depth+.34,.53,.26,trim],[3.9,.03,.25,.43,wood],[4.19,.22,.12,.18,gold],[4.4,.12,.22,.4,trim],[6.95,.12,.34,.55,wood],[7.16,.15,.12,.68,gold]])box(0,y,z,width,h,d,m)
  for(let i=0;i<=bays;i++){
   const x=-width/2+i*spacing
   if(!front||Math.abs(x)>.45)pillar(x,0)
   box(x,5.63,0,.29,2.8,.29,wood)
   for(let y of [4.55,5.06,6.66])box(x,y,0,.39,.09,.39,gold)
   if(i===bays)continue
   let a=x+spacing/2
   for(let y of [4.72,5.25])box(a,y,0,spacing,.115,.14,honey)
   for(let n=0;n<11;n++)box(x+(n+.5)*spacing/11,4.99,0,.065,.53,.065,wood)
   box(a,5.78,-depth+.3,spacing*.68,1.99,.12,deep)
   for(let n=0;n<6;n++)box(a+spacing*(n-2.5)*.113,5.76,-depth+.39,.055,2,.1,honey)
   if(i%2===0)banner(a,.31,6.91,2.35,.97,front?0:(i%4?1:0))
   if(i%2===1)lamp(a,3.13,.33,.88,.96)
   if((i+1)%3===0||front) bookcase(a,-depth+.63,Math.min(spacing-.3,3.62))
   else{
    box(a,1.89,-depth+.33,spacing*.54,3.1,.14,wood)
    box(a,1.86,-depth+.43,spacing*.45,2.87,.1,dark)
    for(let n of [-1,1])box(a+n*spacing*.226,1.94,-depth+.52,.09,3.08,.11,gold)
    banner(a,-depth+.62,3.43,2.38,1.06,i%2?2:1)
   }
  }
  box(0,7.59,-depth*.5,width+.68,.22,depth+1.92,roof,2.15).rotation.x=.205
  box(0,7.09,1,width+.75,.22,.21,trim)
  for(let x=-width/2;x<=width/2;x+=.45)box(x,6.88,.42,.11,.15,1.31,honey)
 }
 for(let sign of [-1,1]){
  at(8.1*sign,0,0,-sign*PI/2,()=>gallery(24,6,3.65,false))
  wall(sign*10.98,0,1.1,28)
  for(let z=-12;z<=12;z+=4){wall(sign*8.1,z,.86,.86);darken(sign*8.1,z,2.8,2.6)}
 }
 at(0,0,-10,0,()=>gallery(16.2,4,3.9,true))
 at(0,0,10,PI,()=>gallery(16.2,4,3.9,true))
 for(let sign of [-1,1]){
  wall(0,sign*13.28,24,1.6)
  for(let x=-8.1;x<=8.2;x+=4.05)if(Math.abs(x)>.45)wall(x,sign*10,.91,.91)
 }
 for(let side of [-1,1]){
  for(let north of [-1,1])box(side*11.44,4,north*12.9,.86,8,2.38,brick,2.24)
 }
 // additional gate roof and inner trim to frame approach
 for(let sign of [-1,1]){
  let x=sign*3.92,z=6.76
  pillar(x,z,4.75,1.18);wall(x,z,1.11,1.11);darken(x,z,3,3)
  banner(sign*3.15,z+.11,4.6,2.32,.81,1)
  lamp(sign*2.53,2.74,z+.05,1.1,1.86)
 }
 box(0,4.85,8.86,9.45,.22,4.92,dark)
 box(0,4.59,6.72,9.32,.33,.49,honey)
 box(0,5.16,8.85,9.91,.28,5.32,roof,2).rotation.x=-.03
 // stacks at entrance
 for(let sign of [-1,1]){
  at(sign*4.78,0,7.83,sign*-.34,()=>bookcase(0,0,2.87))
  wall(sign*4.78,7.83,3,.81)
 }
 // raised octagonal plinth and shrine
 const shrine=makeStupa(T);shrine.position.set(0,.37,-7.28);bricks.add(shrine)
 for(let i=0;i<3;i++)box(0,.064+.121*i,-7.28,5.61-.38*i,.126,5.61-.38*i,i==1?rust:sandstone)
 darken(0,-7.28,9,8);wall(0,-7.28,5.21,5.15)
 for(let sign of [-1,1]){
  let x=sign*2.43
  cyl(x,.31,-4.9,.32,.41,.57,brick,8);cyl(x,.68,-4.9,.24,.33,.19,gold,8);lamp(x,.89,-4.9,1.36)
 }
 // upper gatehouse
 for(let i=0;i<4;i++)box(0,7.77+.54*i,-11.79,6.05-.66*i,.7,4.31-.41*i,brick,2.5)
 for(let i=0;i<4;i++)box(0,8.11+.54*i,-11.79,6.37-.66*i,.12,4.5-.41*i,sandstone)
 for(let x of [-1.29,0,1.29]){
  let s=x===0?1:.67
  orb(x,9.91,-11.81,.43*s,.59*s,.43*s,gold);cyl(x,10.15+.51*s,-11.81,.015,.2*s,1.32*s,gold,14)
 }
 // reading tables and side archives
 function desk(x,z,angle,style,back=true){
  at(x,0,z,angle,()=>{
   if(back)bookcase(0,-.96,3.34)
   box(0,.81,0,2.46,.15,.99,honey);box(0,.71,0,2.35,.06,.96,gold)
   for(let s of [-1,1])for(let v of [-1,1])box(s*1.03,.35,v*.33,.16,.72,.16,wood)
   box(0,.894,0,.88,.018,1,rugs[style])
   stack(-.73,.895,.04,.88,4);stack(.77,.895,-.23,.76,2)
   bundle(0,.911,.14,.74,.24,.079,0)
   cyl(.95,.918,.29,.083,.104,.099,patina)
   lamp(.95,1.091,.29,.85)
   for(let i=0;i<3;i++)plank(V(-.23+i*.039,.945,-.27),V(-.36+i*.092,1.41+r()*.15,-.31),.021,gold)
   cyl(-.19,.992,-.27,.088,.065,.19,dark)
   if(back)banner(0,-.93,4.32,1,.75,style)
  });wall(x,z,2.74,back?2.66:1.52);darken(x,z,4.5,3.66)
 }
 for(let s of [-1,1])desk(s*4.72,1.45,-s*.55,s<0?0:2)
 desk(-7.48,10.1,1.22,1,false)
 at(7.48,0,10.1,-1.34,()=>{
  for(let i=0;i<4;i++)box(0,.14+i*.25,0,1.6-i*.14,.25,1.2-i*.14,brick,2.2)
  cyl(0,1.11,0,.55,.65,.23,gold,16)
  cyl(0,1.72,0,.68,.68,.17,patina,36).rotation.x=PI*.5
  for(let i=0;i<18;i++){let a=tau*i/18;orb(Math.sin(a)*.42,1.72+Math.cos(a)*.42,.12,.051,.17,.064,gold).rotation.z=-a}
  orb(0,1.72,.13,.24,.24,.088,gold)
 })
 wall(7.48,10.1,1.85,1.48)
 // sacred fig, planters and leaf clusters
 let tree=makeTree(T,77);tree.position.set(4.94,.36,-3.81);scene.add(tree)
 for(let i=0;i<3;i++)cyl(4.94,.08+.143*i,-3.81,2.09-i*.104,2.09-i*.104,.15,i===1?brick:sandstone,12)
 cyl(4.94,.44,-3.81,1.75,1.78,.04,moss,14)
 wall(4.94,-3.81,3.37,3.39);darken(4.94,-3.81,7,7)
 const leaves=[0x455024,0x7b903e,0x657622,0xa0a24a,0x77904c].map(c=>flat(c,{side:T.DoubleSide}))
 function fern(x,y,z,s){
  for(let j=0;j<13;j++){
   let a=tau*r(),h=(.44+r()*.54)*s,w=(.15+.62*r())*s
   let points=[0,0,0,-.109*s,h*.69,w*.27,0,h*.78,w*.35,.109*s,h*.69,w*.27,0,h*.88,w*.65,0,h*.57,w]
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex([0,1,2,0,2,3,1,4,2,3,2,4,1,5,4,3,4,5]);g.computeVertexNormals()
   put(g,leaves[j%5],x,y,z).rotation.y=a
  }
 }
 for(let s of [-1,1]){
  for(let k=0;k<5;k++){
   let x=s*(k%2?6.91:3.76),z=[-8,-5.9,-2.4,3.18,5.43][k]
   cyl(x,.32,z,.4,.27,.61,rust,10);cyl(x,.58,z,.46,.45,.12,sandstone,10)
   fern(x,.6,z,1.24);wall(x,z,.64,.64);darken(x,z,1.92,1.5)
  }
  for(let k=0;k<8;k++)fern(s*(6.8+r()*.48),.01,-9+r()*16,.92)
  for(let k=0;k<4;k++){
   let x=2.25*s,z=5.8-3.1*k
   cyl(x,.046,z,.32,.35,.09,trim,8);cyl(x,.18,z,.139,.249,.21,patina,12)
   cyl(x,.38,z,.076,.103,.27,gold,10)
   lamp(x,.62,z,1.04);darken(x,z,1.03,1.03)
  }
 }
 for(let i=0;i<17;i++){let a=tau*i/17;fern(4.94+1.42*Math.cos(a),.485,-3.81+1.42*Math.sin(a),.8)}
 const other=tree.clone();other.scale.setScalar(.65);other.position.set(-6.06,0,-7.74);other.rotation.y=1.85;scene.add(other);wall(-6.06,-7.74,1.54,1.53)
 // batch the static geometry, retaining individual candle sprites
 bricks.updateMatrixWorld(true)
 const batches=new Map()
 bricks.traverse(o=>{
  if(o.isSprite){o.position.setFromMatrixPosition(o.matrixWorld);scene.add(o.clone());return}
  if(!o.isMesh)return
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  if(!g.index){const ii=Array.from({length:g.attributes.position.count},(_,i)=>i);g.setIndex(ii)}
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
  if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g)
 })
 for(const [m,gs] of batches){
  const mesh=new T.Mesh(mergeGeometries(gs),m)
  mesh.castShadow=m!==fire&&m!==amber;mesh.receiveShadow=true;scene.add(mesh)
  for(let g of gs)g.dispose()
 }
 batches.clear()
 const sky=new T.Mesh(new T.SphereGeometry(77,42,24),new T.ShaderMaterial({
  uniforms:{dusk:{value:0}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`varying vec3 v;uniform float dusk;
  void main(){vec3 d=normalize(v);float h=pow(max(d.y,0.),.62);
  vec3 c=mix(vec3(1.65,1.21,.67),vec3(.14,.53,.83),smoothstep(.08,.94,h));
  c=mix(c,mix(vec3(.68,.18,.082),vec3(.017,.033,.125),smoothstep(.06,.83,h)),dusk);
  float a=max(0.,dot(d,normalize(vec3(-.51,.74,-.84))));c+=vec3(1.,.75,.4)*(pow(a,14.)*.92+pow(a,500.)*4.)*(1.-dusk*.84);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
 }));scene.add(sky)
 const sun=new T.DirectionalLight(0xffdeb0,2.32);sun.position.set(-9,15,-8);sun.castShadow=true
 sun.shadow.camera.left=sun.shadow.camera.bottom=-18;sun.shadow.camera.right=sun.shadow.camera.top=18
 sun.shadow.camera.near=.25;sun.shadow.camera.far=56;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00024;sun.shadow.normalBias=.022
 scene.add(sun)
 const hemi=new T.HemisphereLight(0xfff4db,0xe8a57d,1.48);scene.add(hemi)
 const fill=new T.DirectionalLight(0xffe6cb,.47);fill.position.set(3.4,7.4,9);scene.add(fill)
 scene.fog=new T.FogExp2(0xffdbac,.021)
 const lamps=[]
 for(let [x,z] of [[-3.7,2.3],[3.7,2.3],[0,-4.44],[0,7.2]]){
  let l=new T.PointLight(0xff962b,4.2,8,1.58);l.position.set(x,1.9,z);scene.add(l);lamps.push(l)
 }
 const dustPos=[]
 for(let i=0;i<255;i++)dustPos.push(r()*19-9.5,r()*8,r()*23-11.5)
 let dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dustPos,3))
 const dust=new T.Points(dg,new T.PointsMaterial({size:.056,map:glowTex,transparent:true,depthWrite:false,opacity:.84,blending:T.AdditiveBlending}));scene.add(dust)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 let evening=false
 const lights=scene.children.filter(x=>x.isSprite)
 function setTime(n){
  evening=n;sky.material.uniforms.dusk.value=n?1:0;sun.intensity=n?.39:2.32;sun.color.set(n?0xffb180:0xffdeb0)
  hemi.intensity=n?.61:1.48;hemi.color.set(n?0x8398e4:0xfff4db);hemi.groundColor.set(n?0x814244:0xe8a57d)
  fill.intensity=n?.18:.47;scene.fog.color.set(n?0x49334c:0xffdbac);dust.material.size=n?.117:.056
 }
 function tick(t){
  dust.position.y=.46*Math.sin(.24*t);dust.position.x=Math.cos(t*.19)*.48;dust.rotation.y=.038*Math.sin(.21*t)
  lights.forEach((sp,i)=>{sp.material.opacity=(.91+.08*Math.sin(i+12*t))*(evening?1:.76)})
  lamps.forEach((l,i)=>{l.intensity=(evening?17:4.2)*(1+.047*Math.sin(17*t+i))})
 }
 return {obstacles,tick,setTime}
}

