import * as T from 'three'

// Original courtyard cast. Coordinates are metres in a neutral pose, looking along +Z.
const tau=2*Math.PI, V=(...p)=>new T.Vector3(...p)
const {sin,cos}=Math
const brass=0xd8973b,gold=0xffcf72,bronze=0x885133,ink=0x251820,hair=0x271a21,leather=0x643829
const characters=[
 {skin:0xbd7350,cloth:0x972726,wrap:0xef9230,trim:0xffc55e,size:.958},
 {skin:0x9f583a,cloth:0x244469,wrap:0xa73029,trim:0xf6bf68,size:1.016},
 {skin:0xad6445,cloth:0xdf691f,wrap:0x9b291e,trim:0xffc559,size:.98},
 {skin:0xb76b43,cloth:0x126b68,wrap:0xe8c895,trim:0xffc961,size:.94},
 {skin:0xac6040,cloth:0x8e3031,wrap:0xe39230,trim:0xffcf72,size:.976}
]
const color=(hex,value=1)=>new T.Color(hex).multiplyScalar(value)
const shapeMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// A hint of warm reflected light keeps expressions readable in the unlit galleries.
shapeMaterial.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
  'outgoingLight += diffuseColor.rgb * vec3(.25,.205,.19);\n#include <opaque_fragment>')
}

// Combine all surfaces attached to a joint in one indexed, vertex-coloured mesh.
function sculpt(parent,name,pivot,origin=[0,0,0]){
 const positions=[],colors=[],triangles=[]
 function vertex(p,c){
  const index=colors.length/3
  positions.push(p[0]-pivot[0],p[1]-pivot[1],p[2]-pivot[2])
  colors.push(c.r,c.g,c.b)
  return index
 }
 function strip(a,b,loop=false){
  for(let i=0;i<a.length-(loop?0:1);i++){
   const j=(i+1)%a.length
   triangles.push(a[i],a[j],b[i],b[i],a[j],b[j])
  }
 }
 function add(g,c,at,q=null){
  const offset=colors.length/3,p=V()
  const attr=g.attributes.position,col=color(c)
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i)
   if(q)p.applyQuaternion(q)
   vertex([at[0]+p.x,at[1]+p.y,at[2]+p.z],col)
  }
  const indices=g.index.array
  for(let i=0;i<indices.length;i++)triangles.push(indices[i]+offset)
  g.dispose()
 }
 function ell(c,at,r,rot=null,n=10){
  const g=new T.SphereGeometry(1,n,Math.max(5,Math.ceil(n*.62))).scale(...r)
  add(g,c,at,rot&&new T.Quaternion().setFromEuler(new T.Euler(...rot)))
 }
 function box(c,at,dims,rot=null){
  add(new T.BoxGeometry(...dims),c,at,rot&&new T.Quaternion().setFromEuler(new T.Euler(...rot)))
 }
 function pole(c,a,b,r,R=r,n=9){
  const d=V(...b).sub(V(...a)),g=new T.CylinderGeometry(R,r,d.length(),n)
  add(g,c,V(...b).lerp(V(...a),.5).toArray(),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))
 }
 function ring(c,at,r,size,rot=[0,0,0],n=16){
  add(new T.TorusGeometry(r,size,5,n),c,at,new T.Quaternion().setFromEuler(new T.Euler(...rot)))
 }
 function line(c,ps,width){
  for(let i=1;i<ps.length;i++){
   const a=ps[i-1],b=ps[i]
   pole(c,a,b,a[3]??width,b[3]??width,6)
  }
 }
 // A sequence of cross-sections gives the face, folds, shoulders and hem their silhouettes.
 function profile(c,rows,folds=0,n=folds?36:18){
  let last
  for(const [y,rx,rz,cz=0,dx=0,shade=1] of rows){
   const next=[]
   for(let j=0;j<n;j++){
    const a=j*tau/n,crease=sin(a*9+y*2.8)+.4*cos(5*a-y*3)
    const f=folds*crease,light=shade*(1+f*1.7)
    next.push(vertex([dx+sin(a)*rx*(1+f),y+f*.061,cz+cos(a)*rz*(1+f)],color(c,light)))
   }
   if(last)strip(last,next,true)
   last=next
  }
 }
 // Fabric strip with alternating piping, weave highlights and a soft central fold.
 function band(c,trim,rows){
  const marks=[0,.055,.11,.16,.25,.49,.66,.81,.87,.93,1]
  let last
  for(const [y,x0,z0,x1,z1,bow=0] of rows){
   const next=marks.map((v,i)=>{
    const fold=sin(v*12+y*.75)
    const cc=(i===1||i===8)?color(trim):color(c,(i===0||i===10)?.65:1+fold*.14)
    return vertex([x0+(x1-x0)*v,y,z0+(z1-z0)*v+sin(v*Math.PI)*bow+fold*.004],cc)
   })
   if(last)strip(last,next)
   last=next
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,shapeMaterial)
  mesh.position.copy(V(...pivot).sub(V(...origin)));mesh.name=name
  mesh.castShadow=true
  parent.add(mesh)
  return mesh
 }
 return {ell,box,pole,profile,ring,line,band,finish}
}

function lowerBody(m,role,palette){
 const {skin,cloth,wrap,trim}=palette,{ell,pole,profile,line,band}=m
 const short=role===1||role===4
 const hem=short?.59:role===3?.104:.202
 for(let side of [-1,1]){
  const x=side*(short?.135:.105),z=side*(role===4?.07:.039)
  const garment=short?0xe2c493:skin
  pole(garment,[x,.08,z],[x,.43,z],.047,short?.072:.057)
  pole(garment,[x,.43,z],[x*.72,.87,0],short?.073:.057,.095)
  if(short){
   for(let [h,r,k] of [[.125,.055,leather],[.15,.054,brass],[.177,.06,leather],[.43,.075,0xb99773]])pole(k,[x,h,z],[x,h+.019,z],r)
  }
  const a=side*.14
  ell(leather,[x+.008*side,.024,z+.044],[.065,.024,.129],[0,a,0])
  ell(skin,[x+.008*side,.055,z+.043],[.061,.043,.117],[.09,a,0])
  for(let s of [-1,1])line(0x73432d,[[x+s*.055,.036,z+.099],[x+s*.025,.091,z+.072],[x-s*.036,.095,z+.011],[x-s*.057,.032,z]],.009)
  ell(brass,[x,.096,z+.049],[.011,.006,.013],null,6)
 }
 const w=short?.255:role===3?.251:.261
 const robe=role===2?wrap:cloth
 // The rolled edges and border follow the same pleats as the garment.
 profile(robe,[[hem,.001,.001],[hem,w,.178,0,0,.68],[hem+.046,w,.179],[hem+.12,w-.009,.176],
   [.806,.203,.154],[.91,.193,.141],[1.04,.15,.111,0,0,.68]],.058)
 for(let [y,dye,thick] of [[hem+.016,trim,.008],[hem+.04,wrap,.018],[hem+.063,trim,.005]]){
  profile(dye,[[y,w+.006,.185],[y+thick,w+.006,.185]],.058)
 }
 const end=short?hem-.045:hem+.015
 if(short){
  band(cloth,trim,[[end,-.102,.177,.084,.187,.025],[end+.045,-.1,.191,.088,.191,.025],[.866,-.06,.158,.073,.164,.028],[.997,-.047,.132,.053,.132,.02]])
 }else{
  band(role===0?0xb13b23:role===3?0x21635a:cloth,trim,[
    [end,.006,.207,.132,.175,.017],[end+.066,0,.207,.127,.181,.022],[.57,-.009,.197,.104,.164,.018],[.844,-.052,.172,.086,.158,.015],[1.035,-.117,.115,.027,.134,.009]])
 }
}


function face(head,eyes,role,palette){
 const {skin,cloth,wrap}=palette,{ell,profile,pole,ring,line}=head
 const elder=role===0,guard=role===1,scribe=role===3,runner=role===4
 const brow=elder?0xe1c2a0:hair,lip=scribe?0x863529:0x6b3025
 const width=scribe?.113:guard?.13:.122
 const jaw=scribe?.071:guard?.095:.083
 profile(skin,[
  [1.464,.011,.017,.078,0,.61],[1.471,.049,.065,.047,0,.74],
  [1.495,jaw,.093,.025,0,.89],[1.538,width*.9,.111,.011],
  [1.583,width,.13,.003],[1.616,width,.124,.001,0,.89],
  [1.644,width,.132,0],[1.689,width*.966,.126,-.006],
  [1.725,width*.786,.108,-.009],[1.746,width*.54,.077,-.011],
  [1.759,width*.31,.043,-.012],[1.764,.001,.001,-.012]
 ],0,20)
 for(const side of [-1,1]){
  ell(skin,[side*width,1.564,.003],[.028,.046,.032],[.1,0,side*-.135])
  ell(color(skin,.65),[side*(width+.009),1.566,.023],[.014,.025,.01],null,8)
  if(scribe||guard||runner&&side>0){
   const r=scribe?.018:.013
   ell(gold,[side*(width+.006),1.536,.025],[.009,.009,.006],null,7)
   ring(brass,[side*(width+.008),1.534-r,.022],r,.0036)
   if(scribe)ell(0xfed986,[side*(width+.008),1.496,.022],[.006,.01,.005],null,7)
  }
  const x=side*.048,z=scribe?.115:guard?.12:.118
  const slant=side*(scribe?.09:elder?-.065:.015)
  const rot=[0,side*.389,slant]
  // Tapered brows and almond-shaped eyelids surround each iris.
  const y=guard?1.628:1.635
  line(brow,[[side*.019,y,.133,.005],[x,y+.005,z+.004,elder?.009:.007],[side*.071,y+.002,z-.009,.005],[side*.087,y-.007,z-.023,.0018]])
  ell(color(skin,.68),[x,1.611,z-.002],[.032,.014,.007],rot)
  eyes.ell(ink,[x,1.608,z+.001],[.03,.0119,.0066],rot)
  eyes.ell(0xf6d6ae,[x,1.6057,z+.003],[.026,.01,.006],rot)
  eyes.ell(0x2d1914,[x*.96,1.607,z+.009],[.0114,.0111,.005],rot)
  eyes.ell(0xffefd7,[x*.96-.003,1.61,z+.0138],[.0028,.0027,.0015],rot,6)
  if(elder){
   line(color(skin,.67),[[side*.025,1.584,.129],[x,1.58,.125],[side*.075,1.586,.105]],.0016)
   line(color(skin,.66),[[side*.027,1.548,.123],[side*.043,1.531,.114],[side*.051,1.51,.104]],.0018)
  }
 }
 profile(skin,[[1.546,.008,.009,.125,0,.62],[1.553,.021,.018,.135,0,.82],
   [1.566,.018,.021,.138],[1.606,.012,.009,.125],[1.635,.01,.006,.121]],0,8)
 for(const s of [-1,1]){
  ell(skin,[s*.014,1.556,.137],[.011,.009,.012],null,7)
  ell(0x713726,[s*.012,1.551,.143],[.005,.003,.004],null,6)
 }
 const up=guard?.002:runner?.009:.004
 ell(color(skin,.82),[0,1.512,.116],[.023,.006,.006])
 line(lip,[[-.031,1.517+up,.115,.001],[-.016,1.518,.122,.003],[0,1.517,.122,.0033],[.016,1.518,.122,.003],[.031,1.517+up,.115,.001]])
 if(elder){
  for(const y of [1.665,1.678])line(color(skin,.78),[[-.055,y,.112],[-.024,y+.001,.124],[0,y+.002,.129],[.024,y+.001,.124],[.055,y,.112]],.0011)
 }
 if(guard||scribe||runner){
  ell(hair,[0,1.663,-.045],[width+.014,.122,.119],null,16)
  for(let s of [-1,1]){
   if(scribe)ell(hair,[s*.051,1.723,.041],[.075,.062,.102],[.22,s*.02,-s*.49],14)
   else ell(hair,[s*.065,1.698,.025],[.069,.065,.118],[.35,s*.03,-s*.48])
   ell(hair,[s*(width-.011),1.64,.021],[.025,.066,.066],[.18,0,s*.11])
  }
 }
 if(guard){
  for(const s of [-1,1]){
   line(hair,[[0,1.537,.123,.004],[s*.025,1.538,.125,.011],[s*.052,1.526,.11,.008],[s*.066,1.53,.099,.002]])
   line(hair,[[s*.118,1.597,.043,.009],[s*.105,1.541,.062,.013],[s*.075,1.491,.081,.018],[s*.034,1.47,.083,.018],[0,1.465,.086,.019]])
  }
  // Several opposing bands of fabric form a wrapped headcloth.
  ell(cloth,[0,1.748,-.012],[.158,.104,.17],null,16)
  ell(0x3e6592,[.002,1.739,.015],[.167,.071,.166],[.055,0,.228],16)
  ell(0x1f3856,[0,1.732,.019],[.165,.063,.169],[.084,0,-.242],16)
  line(gold,[[-.121,1.73,.134],[-.07,1.705,.172],[0,1.702,.188],[.075,1.72,.168],[.143,1.759,.114]],.004)
  ell(brass,[.033,1.734,.187],[.019,.025,.007])
  ell(wrap,[.033,1.734,.194],[.012,.015,.005],null,8)
 }
 if(scribe){
  ell(hair,[0,1.703,-.125],[.09,.073,.091],null,14)
  for(let i=-3;i<=3;i++)ell(0xeab75f,[i*.024,1.753-.002*i*i,-.084],[.014,.014,.012],null,7)
  ell(0xb42d17,[0,1.652,.134],[.0065,.0078,.0023])
  for(let s of [-1,1])line(hair,[[s*.006,1.731,.111,.012],[s*.071,1.704,.098,.023],[s*.107,1.665,.065,.02],[s*.113,1.59,.039,.004]])
 }
 if(runner){
  profile(wrap,[[1.661,.132,.142,.003],[1.704,.134,.147,.003],[1.711,.13,.135,0,0,.8]])
  profile(gold,[[1.667,.134,.144,.003],[1.673,.134,.145,.003]])
  for(let i=-2;i<=2;i++)ell(hair,[i*.046,1.747-.007*i*i,.056],[.048,.053,.071],[.06,0,-.31])
  ell(wrap,[-.121,1.674,-.081],[.041,.035,.044])
  pole(wrap,[-.122,1.674,-.085],[-.173,1.557,-.133],.023,.03,5)
 }
}

function tunic(m,role,palette){
 const {skin,cloth,wrap,trim}=palette,{profile,ell,band,line,ring}=m
 const monk=role===0||role===2,scribe=role===3,guard=role===1
 const w=scribe?.186:guard?.232:.211
 profile(skin,[[1.376,.083,.069],[1.445,.064,.066,.003,0,.81],[1.525,.063,.067,.005,0,.6]])
 profile(cloth,[[.909,.177,.128,0,0,.78],[1.003,.157,.118],[1.126,.154,.123],
  [1.264,w-.02,.141],[1.348,w,.134],[1.395,w-.022,.107],[1.425,.117,.091],[1.438,.071,.073]],.016)
 profile(monk?cloth:wrap,[[.951,.196,.15,0,0,.67],[.983,.191,.143],[1.029,.172,.139],[1.039,.166,.131]],.031)
 if(monk||scribe){
  band(wrap,trim,[
   [.967,-.175,.095,-.016,.154,.021],[1.07,-.171,.069,.048,.148,.036],
   [1.17,-.11,.112,.141,.118,.047],[1.28,-.043,.154,.193,.101,.044],
   [1.365,.031,.155,scribe?.204:.232,.094,.024],[1.406,.068,.096,.186,.061,.029],
   [1.433,.075,.038,.15,-.014,.019],[1.423,.081,-.056,.164,-.079,0],
   [1.35,.04,-.15,.204,-.093,-.023],[1.11,.033,-.153,.153,-.097,-.025],
   [.897,-.01,-.171,.157,-.13,-.018],[.718,.021,-.183,.18,-.126,-.017]
  ])
  const chain=scribe?gold:0x6c351d,cord=[]
  for(let i=0;i<=32;i++){
   const t=i/32,s=sin(t*Math.PI)
   const r=i===16?.016:.009
   const p=[(t-.5)*.17,1.435-.223*s,.043+.153*s**.6+(t>.5?.028*sin(Math.PI*s):0)]
   cord.push(p)
   ell(i%5===1?brass:chain,p,[r,r,r],null,7)
  }
  line(scribe?brass:leather,[[-.073,1.413,-.022],...cord,[.073,1.413,-.022]],.0023)
  if(scribe){
   ring(brass,[0,1.207,.198],.021,.005)
   ell(0x90271d,[0,1.207,.198],[.014,.015,.007])
  }
 }else{
  band(guard?0x54332a:leather,brass,[
    [.954,.11,.132,.169,.078,.014],[1.09,.056,.136,.132,.093,.012],
    [1.267,-.071,.152,.023,.152,.011],[1.371,-.165,.113,-.083,.142,.008],
    [1.422,-.181,.039,-.1,.082,.018],[1.436,-.171,-.045,-.096,-.058],
    [1.351,-.146,-.127,-.081,-.151],[1.17,.003,-.145,.074,-.13],[.951,.11,-.139,.181,-.081],
    ...(guard?[[.93,.127,-.077,.161,-.056]]:[
      [.92,.157,-.104,.222,-.041],[.911,.2,-.052,.243,.011],[.906,.229,.03,.254,.069]
    ])
  ])
  profile(wrap,[[1.388,.108,.099],[1.424,.117,.111],[1.456,.084,.089],[1.462,.062,.065]],.041)
  if(!guard)band(wrap,trim,[[.814,-.177,.123,-.091,.171,.013],[1.054,-.166,.086,-.095,.155,.022],[1.23,-.175,.117,-.072,.171,.012],[1.36,-.123,.155,-.035,.165,.022],[1.421,-.091,.069,-.021,.098,.015]])
  ell(brass,[0,.99,.148],[.033,.033,.009])
  ring(gold,[0,.99,.155],.025,.004)
  line(trim,[[-.012,.99,.163],[0,1.003,.163],[.012,.99,.163],[0,.978,.163],[-.012,.99,.163]],.003)
 }
}


// Keep the held item and its fingers on the same joint, even while breathing.
function arms(m,role,palette){
 const {skin,cloth,wrap,trim}=palette,{ell,pole,ring,line,box}=m
 function arm(s,elbow,grip,open=false){
  const shoulder=[s*(role===3?.173:.199),1.326,0]
  const point=t=>V(...shoulder).lerp(V(...elbow),t).toArray()
  const sleeve=s===1&&(role===0||role===2)?wrap:cloth
  const radius=role===3?.075:.085
  const hem=role===3?.48:.82
  ell(sleeve,shoulder,[radius,.083,.092])
  pole(sleeve,shoulder,point(hem),radius,radius+.003,12)
  pole(trim,point(hem-.105),point(hem-.07),radius+.005,radius+.005,12)
  pole(color(sleeve,.75),point(hem-.06),point(hem),radius+.006,radius+.006,12)
  pole(skin,point(hem-.04),elbow,.058,.05)
  ell(skin,elbow,[.05,.052,.049])
  const hand=t=>V(...elbow).lerp(V(...grip),t).toArray()
  pole(skin,elbow,hand(.29),.049,.053)
  pole(skin,hand(.29),grip,.053,.032)
  if(role===1||role===3||role===4){
   pole(role===3?brass:leather,hand(.6),hand(.78),.047,.042)
   for(let f of [.6,.74])pole(gold,hand(f),hand(f+.027),.048,.044)
  }
  const [x,y,z]=grip
  if(open){
   ell(skin,grip,[.049,.031,.062])
   for(let i=0;i<4;i++){
    const a=x+s*(i-1.5)*.019
    line(skin,[[a,y-.006,z+.009,.013],[a,y+.002,z+.063,.012],[a,y+.022-i*.003,z+.08,.009]])
   }
   ell(skin,[x+.044*s,y+.022,z+.033],[.017,.032,.021],[.63,0,-s*.2])
  }else{
   ell(skin,[x+s*.006,y,z-.017],[.049,.054,.041])
   for(let i=0;i<4;i++)ell(skin,[x,y+.028-.019*i,z+.021],[.037,.013,.018],[0,-s*.09,0],8)
   ell(skin,[x-.031*s,y+.018,z+.001],[.018,.02,.036],[-.4,0,s*.14])
  }
 }
 function folio(x,y,z,thickness){
  box(0x633020,[x,y,z],[.466,thickness,.147])
  box(0xf2c980,[x,y+.002,z+.001],[.455,thickness-.014,.151])
  for(let i of [-1,0,1])box(0xb98248,[x,y+thickness*.18*i,z+.077],[.45,.0018,.001])
  box(0x8a482a,[x,y+thickness*.5,z],[.471,.012,.151])
 }
 if(role===0){
  for(let s of [-1,1])arm(s,[s*.258,1.052,.021],[s*.171,1.071,.291],true)
  folio(0,1.132,.29,.082)
  for(let s of [-1,1]){
   box(wrap,[s*.102,1.138,.29],[.019,.101,.165])
   box(trim,[s*.102,1.138,.29],[.005,.102,.166])
   ell(brass,[s*.102,1.188,.29],[.017,.008,.017])
   ring(gold,[s*.102,1.191,.29],.012,.002,[Math.PI*.5,0,0])
  }
  line(0xa3281a,[[-.1,1.195,.29],[.11,1.195,.29],[.189,1.192,.35],[.201,1.164,.375]],.004)
  pole(wrap,[.2,1.165,.375],[.209,1.093,.383],.006,.021)
 }
 if(role===1){
  arm(-1,[-.303,1.049,.021],[-.339,1.225,.235])
  arm(1,[.279,1.061,-.019],[.153,1.034,.201])
  pole(0x5b3022,[-.339,.012,.235],[-.339,1.713,.235],.02,.018)
  for(let y of [.015,1.144,1.275,1.646,1.697])pole(brass,[-.339,y,.235],[-.339,y+.027,.235],.023)
  ell(0xb57732,[-.339,1.755,.235],[.04,.061,.04])
  pole(gold,[-.339,1.749,.235],[-.339,1.762,.235],.041)
  ring(brass,[.154,.983,.21],.047,.006)
  for(let i of [-1,0,1]){
   const x=.154+i*.031,y=.92+.018*Math.abs(i)
   ring(gold,[x,y,.218],.019,.006)
   const end=x+i*.034
   pole(brass,[x,y-.016,.218],[end,y-.121,.218],.007)
   for(let h of [0,.014])box(gold,[end+.011,y-.116+h,.218],[.032,.008,.009])
  }
 }
 if(role===2){
  arm(-1,[-.264,1.083,.079],[-.119,1.304,.247])
  arm(1,[.27,1.04,.02],[.204,1.064,.266])
  line(leather,[[-.204,1.165,.261],[-.119,1.321,.244],[-.031,1.165,.261]],.006)
  const x=-.117,y=1.043
  pole(bronze,[x,y,.229],[x,y,.274],.15,.15,28)
  pole(brass,[x,y,.274],[x,y,.29],.147,.106,28)
  for(let r of [.144,.111,.067])ring(r===.111?bronze:gold,[x,y,r===.144?.278:.29],r,.004,[0,0,0],26)
  ell(0xaf682e,[x,y,.291],[.055,.055,.041],null,16)
  pole(leather,[.25,.979,.232],[.086,1.294,.328],.012)
  ell(wrap,[.086,1.294,.328],[.036,.043,.036],null,10)
  pole(trim,[.097,1.272,.321],[.089,1.284,.325],.036)
 }

 if(role===3){
  arm(-1,[-.249,1.046,.047],[-.114,1.181,.28])
  arm(1,[.233,1.044,.018],[.148,1.059,.285],true)
  folio(.039,1.099,.286,.043)
  box(0xf9d493,[.039,1.129,.286],[.439,.005,.133])
  for(let i=0;i<5;i++){
   for(let x of [-.122,-.011,.122,.193])box(0x734931,[x,1.132,.246+.018*i],[.061+.013*cos(i+x*4),.001,.004])
  }
  for(let x of [-.069,.091])ring(0x95512b,[x,1.133,.284],.008,.003,[Math.PI*.5,0,0])
  pole(0x593521,[-.034,1.132,.29],[-.269,1.278,.246],.003,.009)
  pole(brass,[-.243,1.262,.251],[-.266,1.276,.246],.01,.011)
  ell(ink,[-.169,.91,.137],[.059,.066,.054])
  pole(ink,[-.169,.927,.137],[-.169,.979,.137],.046,.03)
  ring(brass,[-.169,.972,.137],.034,.006,[Math.PI*.5,0,0])
 }
 if(role===4){
  arm(-1,[-.247,1.031,.028],[-.118,1.13,.238])
  arm(1,[.275,1.059,.035],[.212,.954,.221])
  box(leather,[.217,.86,.116],[.227,.218,.124],[0,.133,-.123])
  box(0x9a5030,[.225,.904,.177],[.234,.124,.033],[0,.133,-.123])
  box(0x502718,[.216,.855,.2],[.054,.139,.021],[0,.133,-.123])
  for(let i of [-1,1])ell(brass,[.218+.096*i,.864-.012*i,.197-.013*i],[.007,.007,.004],null,6)
  ring(brass,[.214,.842,.214],.023,.005,[0,.133,-.123])
  ell(gold,[.214,.842,.214],[.01,.01,.004],null,7)
  const point=t=>[-.235+t*.234,.954+t*.352,.212+t*.052]
  pole(0xfddc97,point(0),point(1),.032,.032,14)
  pole(0xba8243,point(1),point(1.008),.021)
  pole(0x794320,point(1.008),point(1.01),.011)
  for(let i of [.08,.28,.68,.89]){
   pole(0x982529,point(i),point(i+.036),.034)
   pole(gold,point(i+.01),point(i+.02),.0345)
  }
 }
}

// A soft ground contact remains visible even when shadow maps are off.
const shadowGeo=new T.CircleGeometry(.41,24).rotateX(-Math.PI/2)
const shadowColors=[]
for(let i=0;i<shadowGeo.attributes.position.count;i++)shadowColors.push(1,1,1,i===0?.74:0)
shadowGeo.setAttribute('color',new T.Float32BufferAttribute(shadowColors,4))
const shadowMaterial=new T.MeshBasicMaterial({vertexColors:true,color:0x32191a,transparent:true,depthWrite:false})

export function makeCharacter(role){
 const palette=characters[role]
 const root=new T.Group()
 root.name=['Archivist','Gatekeeper','Watch keeper','Scribe','Courier'][role]
 root.scale.setScalar(palette.size)
 const shadow=new T.Mesh(shadowGeo,shadowMaterial)
 shadow.position.y=.009
 shadow.scale.z=.75
 shadow.raycast=()=>{}
 root.add(shadow)
 const waist=[0,.953,0],neck=[0,1.448,.002]
 const base=sculpt(root,'Stance',[0,0,0])
 lowerBody(base,role,palette)
 base.finish()
 const torso=sculpt(root,'Breathing',waist)
 tunic(torso,role,palette)
 arms(torso,role,palette)
 const body=torso.finish()
 const gaze=sculpt(body,'Gaze',neck,waist)
 const lids=sculpt(body,'Eyes',[0,1.607,.119],neck)
 face(gaze,lids,role,palette)
 const head=gaze.finish(),eyes=lids.finish()
 head.add(eyes)
 function update(time){
  const t=time+role*1.31
  const breath=sin(t*1.86)
  body.position.y=waist[1]+(role===1?.0007:.003)*breath
  body.rotation.x=(role===1?.003:.007)*breath
  body.rotation.z=role===1?0:.009*sin(t*.77)
  head.rotation.y=.105*sin(t*.91)+.039*sin(t*.38)
  head.rotation.x=(role===3?.072:-.034)+.038*sin(t*1.29)
  head.rotation.z=.019*sin(t*.64)
  const phase=t%(3.14+role*.42)
  eyes.scale.y=Math.min(1,.03+Math.abs(phase-1.45)*12)
 }
 update(0)
 return {root,update}
}
