/** A sculpted branching form and an atlas of hand-shaped, long-tipped pipal leaves. */
export function makeTree(THREE, seed = 77) {
  const tree = new THREE.Group();
  tree.name = 'Bodhi tree';
  const pi = Math.PI, tau = pi*2, V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const rand = () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296);
  const between = (a,b) => a + (b-a)*rand();
  const polar = (a,r,h) => V(Math.cos(a)*r,h,Math.sin(a)*r);
  const Y = V(0,1,0);
  function paint(w,h,draw) {
    const c = document.createElement('canvas'); c.width=w;c.height=h;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=2;
    return t;
  }
  const barkTexture=paint(256,512,c=>{
    c.fillStyle='#876246';c.fillRect(0,0,256,512);
    for(let i=0;i<1800;i++){
      const x=between(0,256),y=between(-130,520),w=between(.6,4.4);
      const h=between(14,100)*(i<140?3:1);
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x-5,y+h*.34,x+6,y+h*.78,x+between(-9,9),y+h);
      c.strokeStyle=rand()<.42?'rgba(250,220,170,.13)':'rgba(35,13,9,.22)';
      c.lineWidth=i<140?w*2:w;c.stroke();
    }
    for(let i=0;i<5000;i++){
      c.fillStyle=rand()<.4?'#e0c99d30':'#24100f33';
      c.fillRect(rand()*256,rand()*512,rand()*2+.6,rand()*6+.5);
    }
  });
  const leaves=paint(1024,1024,c=>{
    function heart(x,y,angle,width,height,luma){
      c.save();c.translate(x,y);c.rotate(angle);
      c.scale(width,height);
      const col=s=> 'rgb('+[156,178,62].map(v=>Math.floor(v*luma*s)).join(',')+')';
      const gradient=c.createLinearGradient(-.35,0,.48,.9);
      gradient.addColorStop(0,col(.77));gradient.addColorStop(.5,col(1));gradient.addColorStop(.53,col(.86));gradient.addColorStop(1,col(1.15));
      c.fillStyle=gradient;
      c.beginPath();c.moveTo(0,.08);
      c.bezierCurveTo(-.38,-.21,-.75,.22,-.3,.58);
      c.bezierCurveTo(-.06,.75,-.05,.69,.06,1.09);
      c.bezierCurveTo(.07,.68,.16,.73,.38,.51);
      c.bezierCurveTo(.71,.18,.37,-.16,0,.08);
      c.fill();
      c.beginPath();c.moveTo(0,.08);c.lineTo(.037,.85);
      c.lineWidth=.021;c.strokeStyle='rgba(250,236,145,.48)';c.stroke();
      c.restore();
    }
    for(let k=0;k<4;k++){
      c.save();c.translate((k%2)*512,Math.floor(k/2)*512);
      const branchColor='#68583a';
      c.strokeStyle=branchColor;c.lineCap='round';c.lineWidth=6;
      c.beginPath();c.moveTo(249,492);c.quadraticCurveTo(320,290,229,70);c.stroke();
      for(let j=0;j<9;j++){
        const s=j%2===0?-1:1,base=128+32*j;
        const farX=246+s*between(100,194),farY=base-between(49,107);
        const startX=245+28*Math.sin((base-70)/423*pi);
        c.beginPath();c.moveTo(startX,base);
        c.quadraticCurveTo(startX+s*35,farY,farX,farY);c.lineWidth=3;c.stroke();
        const n=k===3?5:8;
        for(let i=0;i<n;i++){
          const t=(i+rand())/n;
          const x=startX+(farX-startX)*t, y=base+(farY-base)*(2*t-t*t);
          const a= -s*(i%2?between(.1,1.4):between(1.65,2.95));
          const l=between(53,91);
          const bx=x-Math.sin(a)*between(10,24),by=y+Math.cos(a)*between(10,25);
          c.beginPath();c.moveTo(x,y);c.lineTo(bx,by);c.lineWidth=1.95;c.stroke();
          if(bx<56||bx>456||by<59||by>444)continue;
          heart(bx,by,a,l*between(.62,.9),l,between(.64,1.25)*(1.09-.23*by/512));
        }
      }
      c.restore();
    }
  });
  function buffers(){return {pos:[],col:[],uv:[],idx:[]}}
  const wood=buffers(),leaf=buffers(),seams=[];
  function mesh(b,m) {
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',b.pos,3],['color',b.col,3],['uv',b.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    g.setIndex(b.idx);g.computeVertexNormals();
    if(b===wood) {
      const a=g.getAttribute('normal');
      for(const [i,j] of seams){
        const v=V().fromBufferAttribute(a,i).add(V().fromBufferAttribute(a,j)).normalize();
        a.setXYZ(i,v.x,v.y,v.z);a.setXYZ(j,v.x,v.y,v.z);
      }
    }
    const o=new THREE.Mesh(g,m);
    o.name=b===wood?'Fluted bark':'Pipal leaves';o.castShadow=o.receiveShadow=true;
    tree.add(o);
  }
  // Path-aligned cross sections keep the furrows continuous through each bend.
  function limb(knots,radii,n=9,steps=8,flute=.13) {
    const curve=new THREE.CatmullRomCurve3(knots,false,'centripetal');
    const length=curve.getLength(),offset=rand()*tau;
    let side=V(0,0,1);
    if(Math.abs(curve.getTangent(0).dot(side))>.9)side=V(1,0,0);
    const repeat=Math.max(1,Math.round(radii[0]*6));
    for(let j=0;j<=steps;j++){
      const t=j/steps,center=curve.getPoint(t),axis=curve.getTangent(t);
      const binormal=V().crossVectors(axis,side).normalize();side=V().crossVectors(binormal,axis).normalize();
      const f=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(f));
      const r=radii[k]+(radii[k+1]-radii[k])*(f-k);
      const start=wood.pos.length/3;seams.push([start,start+n]);
      for(let i=0;i<=n;i++){
        const a=i*tau/n;
        const wave=Math.cos(a*5+t*6+offset)*.63+.27*Math.sin(a*9+t*3)+.26*Math.cos(a*3-t*3);
        const rho=r*(1+flute*wave);
        const p=center.clone().addScaledVector(side,Math.cos(a)*rho).addScaledVector(binormal,Math.sin(a)*rho);
        wood.pos.push(p.x,p.y,p.z);
        const v=(.67+.32*Math.min(1,Math.max(0,p.y)/3))*(.81+wave*.18);
        wood.col.push(v,v*.95,v*.88);wood.uv.push(i/n*repeat,t*length*.5);
        if(i<n&&j<steps){
          const u=start+i,l=u+n+1;
          wood.idx.push(u,u+1,l,l,u+1,l+1);
        }
      }
    }
  }
  // Woven leaf sprays, slanted both outward and down into the skirt of the crown.
  function tuft(center,size) {
    const phase=tau*rand(),h=Math.min(1,Math.max(0,(center.y-3.2)/4.7));
    for(let i=0;i<11;i++){
      const a=phase+i*2.399963;
      const outward=polar(a,1,0);
      const lift=i<8?between(-.85,.75):between(.8,1.42);
      const direction=outward.clone().multiplyScalar(Math.cos(lift)).addScaledVector(Y,Math.sin(lift));
      const side=polar(a+pi/2,1,0).applyAxisAngle(direction,between(-1.28,1.28));
      const span=size*between(.83,1.19);
      const off=center.clone().addScaledVector(direction,.28*size).addScaledVector(Y,between(-.24,.24)*size);
      const id=i%4,lum=(.48+h*.5)*between(.74,1.20);
      if(i===1||i===3||i===6||i===9) continue;
      const base=leaf.pos.length/3;
      for(let v=0;v<3;v++)for(let u=0;u<3;u++){
        const ax=(u-1)*.52*span,ay=(v-1)*.55*span;
        const pt=off.clone().addScaledVector(side,ax).addScaledVector(direction,ay);
        pt.y -= .22*(ax*ax+ay*ay);
        leaf.pos.push(pt.x,pt.y,pt.z);
        const bright=lum*(.80+.21*v);
        leaf.col.push(bright*(.68+.28*h),bright,bright*(.87-h*.23));
        leaf.uv.push((id%2)*.5+.01+u*.24,Math.floor(id/2)*.5+.01+v*.24);
        if(u<2&&v<2){const z=base+v*3+u;leaf.idx.push(z,z+1,z+3,z+1,z+4,z+3);}
      }
    }
  }
  const axis=t=>V(.22*Math.sin(t*1.38)-t*.02,t,.14*Math.cos(t*1.42)-.1);
  limb([V(0,-.18,0),axis(.45),axis(1.2),axis(2.1),axis(2.95),axis(3.8),axis(4.55),axis(5.3)],
    [.92,.69,.52,.53,.47,.33,.21,.07],32,32,.25);
  for(let i=0;i<13;i++){
    const a=i*tau/13+rand()*.2,L=between(1.2,2.15),r=between(.15,.33);
    const root=[axis(between(1.3,2.7)).add(polar(a,.27,0)),polar(a+.18,.59,.74),polar(a,.88,.28),
      polar(a-.15,1.18,.125),polar(a,L,.006),polar(a+.17,L+.4,-.09)];
    limb(root,[r*.6,r,r*.92,r*.48,r*.22,.008],10,12,.2);
    if(i%2)limb([root[3],polar(a-.36,1.42,.085),polar(a-.56,L+.22,-.07)],[.105,.087,.012],7,6);
  }
  for(let j=0;j<11;j++){
    const a=j*2.399963+.16;
    const h=1.82+j*.298,sweep=between(-.42,.42);
    const lateral=j<7;
    const out=lateral?between(2.65,3.48):between(.55,1.87);
    const top=lateral?between(4.25,5.25)+.065*j:between(6.7,7.24);
    const start=axis(h),elbow=polar(a+.31*Math.cos(j),.99,h+.82+.29*Math.sin(j*8)),mid=polar(a+sweep*.66,out*.68,(h+top)*.5+.37),tip=polar(a+sweep,out,top);
    const r=(j<6?.315:.19)*between(.83,1.07);
    const crotch=start.clone().lerp(elbow,.55).add(polar(a+.65,.13,.03)).addScaledVector(Y,.19);
    limb([start,crotch,elbow,mid,tip],[r,r*.95,r*.76,r*.46,r*.09],13,17,.19);
    for(let q=0;q<4;q++){
      const angle=a+sweep+(q-1.5)*.89;
      const p=q===0?elbow:q===3?mid:tip;
      const extent=q===0?between(1.35,2.1):between(.91,1.52);
      const end=p.clone().add(polar(angle,extent,between(.5,1.45)));
      if(q===0)end.y+=.62;
      const fork=p.clone().lerp(end,.53).add(polar(angle+pi/2,.17,.08));
      limb([p,fork,end],[r*.29,r*.19,.014],7,6);
      for(let i=-1;i<=1;i++){
        const origin=i===0?end:fork;
        const dir=angle+i*1.23;
        const next=origin.clone().add(polar(dir,between(.45,.92),between(-.04,.95)));
        const rad=Math.hypot(next.x,next.z);
        if(rad>4.37){next.x*=4.37/rad;next.z*=4.37/rad;}
        next.y=Math.min(next.y,8.19-rad*rad*.071+between(-.52,.23));
        limb([origin,origin.clone().lerp(next,.55).add(polar(dir+.8,.09,.13)),next],[.042,.025,.004],5,4);
        tuft(next,between(1.04,1.37));
      }
    }
  }
  mesh(wood,new THREE.MeshLambertMaterial({map:barkTexture,vertexColors:true}));
  mesh(leaf,new THREE.MeshLambertMaterial({map:leaves,vertexColors:true,side:THREE.DoubleSide,alphaTest:.40,emissive:0x162004}));
  return tree;
}

