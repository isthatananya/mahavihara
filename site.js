// Site 1. ASI nomination pp. 43–45, appendix 2 plate 02 and sheet 01.
// View east from the western gate. North is -x, east is -z.
// Scale compressed for play. Fittings, upstanding courses and vessels are conjectural.
export function addSite({T,box,at,cyl,orb,plank,V,wall,flat,brick,paving,trim,patina,wood,dark,honey,sandstone,cream,rust,deep,darken,PI,tau}){
 let seed=517
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const earth=[0x9d4731,0x88432d,0xaa593d,0xb16240,0x844634,0xa95336].map(c=>flat(c))
 const fired=()=>earth[Math.floor(rand()*earth.length)]
 const pool=flat(0x1d4747), reed=flat(0xbe9252), jade=flat(0x5f7d70)
 // Assign an individual mesh without altering the shared box primitive.
 function form(x,y,z,geo,material){
  const mesh=box(x,y,z,1,1,1,material)
  mesh.geometry=geo
  return mesh
 }
 function hoop(x,y,z,r,t,m,up=false,arc=tau){
  const mesh=form(x,y,z,new T.TorusGeometry(r,t,6,30,arc),m)
  mesh.rotation.x=up?0:-PI/2
  return mesh
 }
 function pot(x,y,z,k,m){
  // The neck turns back into the pot so a player looking down sees an open mouth.
  const profile=[[0,0],[.095,0],[.109,.035],[.16,.1],[.177,.18],[.165,.224],
   [.12,.274],[.075,.301],[.07,.337],[.098,.349],[.1,.364],[.082,.374],
   [.06,.363],[.058,.308],[.091,.284],[.124,.252],[0,.205]]
  form(x,y,z,new T.LatheGeometry(profile.map(a=>new T.Vector2(a[0]*k,a[1]*k)),20),m)
  cyl(x,y+.283*k,z,.089*k,.089*k,.007*k,deep,18)
  for(const h of [.178,.217,.227])hoop(x,y+h*k,z,(h===.178?.177:.166)*k,.003*k,trim)
 }
 // Radially cut bricks form a hollow shaft, with bonded joints between courses.
 function course(y,inner,outer,h,count,offset,cap=false){
  const a=tau/count
  for(let i=0;i<count;i++){
   const bearing=i*a+offset
   const edge=outer-.024*rand(),height=h-.006-rand()*.006
   const near=inner+rand()*.008
   const geo=new T.BoxGeometry(1,1,1),p=geo.attributes.position
   for(let j=0;j<p.count;j++){
    const dist=p.getZ(j)>0?edge:near
    const angle=(p.getX(j)>0?1:-1)*(a*.5-.005)
    p.setXYZ(j,dist*Math.sin(angle),p.getY(j)*height,dist*Math.cos(angle))
   }
   geo.computeVertexNormals()
   const m=cap&&i%4===0?sandstone:fired()
   form(0,y+h*.5,0,geo,m).rotation.y=bearing
  }
 }
 at(-6.15,0,7.15,-.42,()=>{
  cyl(0,.046,0,1.105,1.14,.092,trim,36)
  form(0,.435,0,new T.CylinderGeometry(.674,.674,.692,32,1,true),deep)
  course(.075,.54,1.14,.092,26,0)
  for(let j=0;j<6;j++)course(.16+.087*j,.56,.88+.015*Math.cos(j*PI),.087,21,j%2?PI/21:0)
  course(.682,.51,.952,.112,18,0,true)
  cyl(0,.226,0,.563,.564,.052,pool,40)
  hoop(.034,.254,.06,.164,.008,jade)
  hoop(.034,.254,.06,.223,.004,jade,false,4.5)
  // The rope, windlass and earthen jars illustrate use rather than a recovered mechanism.
  for(const s of [-1,1]){
   const x=s*.733
   box(x,1.35,0,.112,1.37,.117,dark)
   box(x,1.982,0,.159,.155,.161,wood)
   for(let j=0;j<5;j++)box(x,.855+j*.025,0,.135,.021,.137,reed)
   for(const v of [-1,1])plank(V(x,.802,v*.39),V(x,1.287,0),.055,wood)
   cyl(s*.89,1.85,0,.077,.077,.05,dark).rotation.z=PI/2
  }
  cyl(0,1.85,0,.053,.053,1.99,honey,16).rotation.z=PI/2
  plank(V(.965,1.85,0),V(.965,1.57,.12),.059,wood)
  cyl(1.066,1.57,.12,.032,.032,.26,dark,8).rotation.z=PI/2
  for(let i=0;i<14;i++){
   const loop=hoop(-.24+i*.026,1.85,0,.069,.014,i%4===0?patina:reed,true)
   loop.rotation.y=PI/2
  }
  cyl(.096,1.056,.069,.012,.012,1.6,reed,8)
  pot(.156,0,1.213,.97,earth[2])
  pot(.593,0,1.078,.83,rust)
  for(let i=0;i<4;i++)hoop(-.44,.818+i*.019,.56,.147+i*.008,.012,reed)
 })
 darken(-6.15,7.15,3.85,3.63)
 wall(-6.15,7.15,2.26,2.38)

 // Southwest stair, deliberately ending at a broken landing.
 const sx=6.36,sz=7.25
 at(sx,0,sz,0,()=>{
  const count=9,rise=.16,run=.274
  for(let j=0;j<count;j++){
   const top=(j+1)*rise, z=(4.5-j)*run
   box(0,top/2,z,1.68,top,run,brick,2.12)
   for(let n=0;n<5;n++){
    const offset=rand()*.016
    box((n-2)*.335,top+.017,z+offset,.332,.047,run+.008,n%3===j%3?earth[3]:fired())
   }
   for(const side of [-1,1]){
    box(side*.92,(top+.23)/2,z,.245,top+.23,run,brick,2.12)
    box(side*.92,top+.257,z,.273,.061,run-.005,fired())
   }
  }
  box(0,.72,-1.216,2.084,1.44,.238,brick,2.12)
  box(0,1.46,-1.213,1.68,.044,.242,earth[2])
  for(let i=0;i<6;i++)box((i-2.5)*.321,1.5,-1.18,.316,.069,.22,fired())
  for(let i of [0,1,5])box((i-2.5)*.309,1.565,-1.18,.301,.066,.2,fired()).rotation.y=(rand()-.5)*.072
  pot(-.742,0,1.692,.75,earth[1])
 })
 wall(sx,sz+.1,2.08,2.95)
 darken(sx,sz,4.5,5)

 // The paired north enclosures had corbelled openings. Charred rice suggests storage.
 const gx=-7.19,gz=-2.33
 at(gx,0,gz,PI/2,()=>{
  box(0,.093,0,2.73,.186,1.28,brick,2.06)
  box(0,.19,0,2.78,.074,1.32,earth[1])
  box(0,.85,-.468,2.53,1.32,.289,brick,1.98)
  for(const x of [-1.165,0,1.165])box(x,.86,0,.224,1.34,1.19,brick,2.17)
  for(const x of [-.584,.584]){
   box(x,.8,-.262,.95,1.195,.092,deep)
   box(x,.182,.707,.811,.092,.287,earth[1])
   box(x,.067,.861,.968,.134,.297,brick,2)
   for(const s of [-1,1]){
    box(x+s*.404,.589,.39,.238,.743,.416,brick,1.98)
    for(let n=0;n<9;n++)box(x+s*.353,.259+n*.081,.605,.16,.077,.082,fired())
    for(let n=0;n<5;n++){
     const w=.206+.053*n
     box(x+s*(.475-w/2),1.002+.087*n,.357,w,.084,.579,fired())
    }
   }
   box(x,1.414,.378,1.12,.076,.594,earth[4])
   pot(x-.059,.231,.195,.925,earth[3])
  }
  box(0,1.536,.009,2.619,.157,1.307,brick,2.14)
  for(let i=0;i<9;i++){
   box((i-4)*.301,1.646,0,.295,.077,1.369,fired())
   if(i===0||i===1||i===6)box((i-4)*.301,1.722,-.497,.295,.079,.252,fired())
  }
 })
 wall(gx+.13,gz,1.648,2.74)
 darken(gx,gz,3.86,4.7)

 // Brick-lined pranala. The exposed channel is flush enough to walk across.
 at(-7.103,0,-7.864,0,()=>{
  box(0,.013,0,.277,.019,5.55,deep)
  box(0,.024,.04,.132,.006,5.461,pool)
  for(let j=0;j<18;j++){
   const z=(j-8.5)*.31
   for(let s of [-1,1])box(s*.194,.043,z,.127,.085,.301,fired())
   if(j<4||j===7||j===8||j>14)box(0,.103,z,.566,.053,.298,j%2?earth[4]:earth[1])
  }
  for(let j=0;j<8;j++)box(0,.117,1.18+j*.065,.376,.036,.027,dark)
 })

 // Eastern platform and chandrashila. The player approaches here from the rear aisle.
 at(0,0,-9.796,PI,()=>{
  box(0,.218,0,6.72,.431,.877,brick,2)
  box(0,.473,0,6.76,.084,.89,earth[4])
  box(0,.551,0,6.61,.093,.812,brick,1.92)
  box(0,.619,0,6.687,.045,.854,sandstone)
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const x=side*(1.184+k*.677)
   box(x,.259,.459,.165,.329,.113,earth[2])
   for(let y of [.12,.396])box(x,y,.467,.248,.071,.165,earth[3])
  }
  for(let k=0;k<3;k++){
   const depth=.872-k*.276
   box(0,.074+k*.148,.432+depth*.5,1.732,.148,depth,brick,2.055)
   box(0,.148+k*.148,.433+depth*.5,1.777,.034,depth+.009,earth[2])
  }
  const moon=new T.CylinderGeometry(.816,.847,.079,36,1,false,-PI*.5,PI)
  form(0,.046,1.301,moon,sandstone)
  hoop(0,.085,1.301,.706,.009,patina,false,PI).rotation.x=PI/2
  hoop(0,.085,1.301,.742,.008,patina,false,PI).rotation.x=PI/2
 })
 wall(0,-9.796,6.74,.895)
 wall(0,-10.682,1.741,.908)
 darken(0,-9.95,8.72,2.95)
}
