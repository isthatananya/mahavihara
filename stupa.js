// Interpretive court shrine. Recessed niches and brick courses take their
// proportions from the eastern tower photographs. The upper tiers are imagined.
export function makeStupa(THREE) {
  const T = THREE, PI = Math.PI, tau = PI*2, root = new T.Group()
  root.name = 'Court shrine — interpretation'
  let seed = 41921
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const stoneMap = (brick = false) => {
    const canvas = document.createElement('canvas')
    const s=canvas.height=canvas.width=512, c=canvas.getContext('2d')
    c.fillStyle = brick ? '#663429' : '#ebdfcf'
    c.fillRect(0,0,s,s)
    if (brick) {
      for(let y=0;y<s;y+=16) for(let x=(y%32?-32:0);x<s;x+=64) {
        const light = rand()*19+39
        c.fillStyle='hsl('+(14+rand()*9)+'deg 56% '+light+'%)'
        c.fillRect(x+1,y+1,62,14)
        c.fillStyle='rgba(255,220,160,.36)'; c.fillRect(x+1,y+1,62,1)
        c.fillStyle='rgba(31,17,10,.25)'; c.fillRect(x+1,y+13,62,2)
      }
    }
    for(let i=0;i<4300;i++){
      c.fillStyle=rand()>.36?'rgba(70,41,25,.043)':'rgba(255,248,211,.07)'
      const size=rand()**4*20+1
      c.beginPath();c.arc(rand()*s,rand()*s,size,0,tau);c.fill()
    }
    const im=c.getImageData(0,0,s,s)
    for(let i=0;i<im.data.length;i+=4) {
      const k=(rand()-.5)*30
      for(let j=0;j<3;j++) im.data[i+j]+=k
    }
    c.putImageData(im,0,0)
    const tex=new T.CanvasTexture(canvas)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  const stone=stoneMap(), brick=stoneMap(true)
  const paint=(color,map=stone,metalness=0,roughness=.85,emissive=0)=>new T.MeshStandardMaterial({color,map,roughness,metalness,emissive})
  const red=paint(0xffffff,brick), baked=paint(0xd1774e), edge=paint(0x954430)
  const recess=paint(0x442019), buff=paint(0xf1bf86), dark=paint(0x673929)
  const brass=paint(0xde8925,null,.47,.43,0x351400)
  const gold=paint(0xffca58,null,.39,.33,0x4e2603)
  const old=paint(0x946025,stone,.29,.52), jade=paint(0x20766b)
  const ochre=paint(0xffaf40,stone,.18,.55,0x402003)
  const V=T.Vector3
  function add(parent,geo,mat,x=0,y=0,z=0){
    const obj=new T.Mesh(geo,mat)
    obj.castShadow=obj.receiveShadow=true
    obj.position.set(x,y,z)
    parent.add(obj);return obj
  }
  function round(parent,n,r,fn,offset=0) {
    for(let i=0;i<n;i++) {
      const g=new T.Group(), a=tau*i/n+offset
      g.position.set(Math.sin(a)*r,0,Math.cos(a)*r)
      g.rotation.y=a;parent.add(g);fn(g,i)
    }
  }
  const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,9,6)
  function box(g,m,x,y,z,w,h,d){
    const obj=add(g,cube,m,x,y,z); obj.scale.set(w,h,d);return obj
  }
  function bead(g,m,x,y,z,w,h=w,d=w){
    const obj=add(g,sphere,m,x,y,z);obj.scale.set(w,h,d);return obj
  }
  function band(g,m,y,h,rb,rt=rb,n=32,x=0,z=0){
    const geo=new T.CylinderGeometry(rt,rb,h,n,1,false,PI/n)
    if(m.map){
      const uv=geo.attributes.uv, uScale=Math.max(1,Math.round(tau*rb/1.6))
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*uScale,uv.getY(i)*h/1.6)
    }
    return add(g,geo,m,x,y+h*.5,z)
  }
  function trim(g,m,pts,r,segments=14){
    const c=new T.CatmullRomCurve3(pts.map(v=>new V(...v)))
    add(g,new T.TubeGeometry(c,segments,r,5,false),m)
  }
  function lathe(g,m,pts,n=36){
    return add(g,new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n),m)
  }
  // Four stepped terraces with projecting corbels and gilded corner shrines.
  for(const [y,h,a,b,m] of [
    [0,.105,2.25,2.25,dark],[.105,.105,2.22,2.1,baked],
    [.21,.055,2.12,2.12,edge],[.265,.2,2.025,2.025,red],
    [.465,.05,2.025,2.085,dark],[.515,.075,2.10,2.10,buff],
    [.59,.055,2.065,2.015,baked],[.645,.04,1.935,1.935,edge]
  ]) band(root,m,y,h,a*Math.SQRT2,b*Math.SQRT2,4)
  round(root,4,2.04,g=>{
    for(let i=-8;i<=8;i++){
      box(g,i%2?baked:buff,i*.233,.368,0,.103,.174,.073)
      if(!(i%2))box(g,brass,i*.233,.368,.049,.078,.078,.03).rotation.z=PI/4
    }
  })
  round(root,4,2.13,g=>{
    band(g,dark,.685,.095,.373,.373,4)
    band(g,buff,.78,.1,.387,.31,4)
    band(g,red,.88,.237,.29,.29,8)
    band(g,gold,1.117,.048,.31,.31,8)
    lathe(g,ochre,[[.255,1.165],[.26,1.25],[.223,1.34],[.12,1.418],[.08,1.437]],16)
    band(g,old,1.42,.073,.132,.132,8)
    band(g,gold,1.493,.228,.087,.008,12)
    bead(g,gold,0,1.655,0,.05,.077,.05)
  },PI/4)
  for(const [y,h,a,b,m] of [
    [.685,.095,1.765,1.745,baked],[.78,.08,1.685,1.615,dark],
    [.86,.05,1.72,1.72,brass],[.91,.078,1.665,1.62,buff],
    [.988,1.015,1.42,1.42,red],[2.003,.075,1.545,1.585,dark],
    [2.078,.052,1.61,1.61,buff],[2.13,.105,1.645,1.69,baked],
    [2.235,.045,1.69,1.69,brass],[2.28,.075,1.585,1.53,edge]
  ]) band(root,m,y,h,a,b,8)
  // Arched recesses, framing piers and a small seated relief on each face.
  round(root,8,1.316,(g,i)=>{
    box(g,recess,0,1.286,.006,.656,.596,.026)
    const disc=band(g,recess,1.566,.028,.328,.328,24,0,.009)
    disc.rotation.x=PI/2
    for(const side of [-1,1]){
      for(const [y,h,a,b,m] of [
        [.988,.085,.119,.119,buff],[1.073,.052,.107,.079,baked],
        [1.125,.08,.082,.098,brass],[1.205,.568,.079,.064,buff],
        [1.773,.045,.082,.082,old],[1.818,.061,.092,.11,buff],
        [1.879,.079,.116,.132,baked],[1.958,.045,.134,.134,dark]
      ])band(g,m,y,h,a,b,8,side*.449,.085)
      box(g,baked,side*.354,1.29,.057,.064,.604,.112)
      box(g,brass,side*.323,1.29,.117,.018,.604,.019)
    }
    for(const [r,w,m,z] of [[.357,.052,buff,.071],[.32,.018,gold,.118],[.405,.018,baked,.064]]) {
      add(g,new T.TorusGeometry(r,w,6,20,PI),m,0,1.58,z)
    }
    // A mandorla behind the figure, shoulder mantle, paired hands and lotus seat.
    const icon=i%2?buff:gold
    add(g,new T.TorusGeometry(.199,.021,5,22),brass,0,1.579,.055)
    bead(g,jade,0,1.579,.039,.201,.201,.021)
    bead(g,old,0,1.08,.131,.283,.073,.131)
    bead(g,icon,0,1.161,.127,.234,.065,.096)
    bead(g,icon,0,1.331,.118,.126,.168,.078)
    bead(g,icon,0,1.509,.113,.061,.065,.055)
    bead(g,icon,0,1.59,.128,.084,.101,.073)
    bead(g,old,0,1.649,.108,.094,.078,.084)
    bead(g,icon,0,1.723,.11,.041,.046,.043)
    for(let side of [-1,1]){
      bead(g,icon,side*.083,1.56,.13,.017,.047,.016)
      bead(g,icon,side*.117,1.367,.113,.051,.135,.05).rotation.z=side*.244
      bead(g,icon,side*.088,1.245,.183,.092,.031,.043).rotation.z=side*.275
      bead(g,icon,side*.05,1.229,.213,.057,.027,.026)
    }
    for(let n=-3;n<=3;n++)bead(g,brass,n*.069,1.065,.232,.033,.057,.023).rotation.z=-n*.2
    box(g,gold,0,1.923,.153,.094,.094,.062).rotation.z=PI/4
    for(let n=-3;n<=3;n++)box(g,buff,n*.15,2.163,.168,.089,.094,.138)
  })
  // Sculpted lotus drum below an amber plaster hemisphere.
  band(root,red,2.355,.231,1.388,1.388,36)
  band(root,gold,2.35,.04,1.457,1.457,40)
  round(root,36,1.37,(g,i)=>{
    bead(g,i%2?buff:ochre,0,2.465,0,.114,.137,.071).rotation.x=-.17
    bead(g,brass,0,2.465,.062,.024,.092,.021)
  })
  band(root,old,2.586,.063,1.432,1.397)
  band(root,gold,2.649,.039,1.411,1.411)
  const dome=[[1.332,2.687],[1.325,2.787],[1.30,2.903],[1.25,3.04],
    [1.156,3.203],[1.04,3.345],[.875,3.474],[.68,3.575],[.5,3.636],[.32,3.673],[0,3.68]]
  lathe(root,ochre,dome,64)
  round(root,16,0,g=>{
    trim(g,brass,dome.slice(0,9).map(([r,y])=>[0,y,r+.004]),.015,12)
  })
  band(root,dark,3.569,.08,.678,.659)
  band(root,gold,3.649,.053,.636,.636)
  band(root,baked,3.702,.057,.594,.505,4)
  band(root,jade,3.759,.147,.48,.48,4)
  round(root,4,.343,g=>{
    for(let i=-2;i<=2;i++) box(g,gold,i*.119,3.834,.004,.064,.064,.019).rotation.z=PI/4
  })
  band(root,old,3.906,.083,.5,.612,4)
  band(root,gold,3.989,.046,.612,.612,4)
  // Nested royal umbrellas and pendant bells.
  band(root,brass,4.035,1.374,.145,.035,16)
  for(let i=0;i<5;i++) {
    const y=4.15+i*.245, r=.765-i*.125
    band(root,old,y-.027,.04,r,r,40)
    band(root,gold,y+.013,.038,r+.012,r,40)
    band(root,brass,y+.051,.116,r,.146-i*.017,40)
    band(root,gold,y+.167,.039,.157-i*.017,.149-i*.017,16)
    if(i<2)round(root,12,r*.953,g=>{
      const h=y-(i?.135:.218)
      band(g,brass,h,y-h,.006,.006,5)
      band(g,gold,h-.052,.068,.046,.022,9)
      bead(g,old,0,h-.059,0,.017,.023,.017)
    },i*PI/12)
  }
  lathe(root,gold,[[.08,5.33],[.127,5.382],[.106,5.451],[.068,5.506],[0,5.647]],20)
  return root
}
