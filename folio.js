// MS Add.1464, folio 2. Fit each catalogue crop to the nominal dimensions.
export function mountFolio(host, {recto, verso, playCue, notify}) {
  const root=document.createElement('div')
  root.className='folio'
  const guides=[
    ['The painted panel',0,.51,'Three miniatures share this side with the Sanskrit text. The central painting nearly fills the height of the leaf. Compare the short blocks of script on either side with the longer one beyond each hole.'],
    ['Binding holes',0,.325,'Two holes allowed a cord to pass through the leaf. Notice the narrow strip of bare palm on either side of the opening. The lettering stays clear of the cord.'],
    ['Five lines',1,.182,'On the reverse, follow the five lines of script across the first block. The dark vertical strokes at its edges mark the limits of the writing area.']
  ]
  const btn=(key,text,label=text)=>'<button type="button" data-f="'+key+'" aria-label="'+label+'" title="'+label+'">'+text+'</button>'
  const icon=d=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
  root.innerHTML=`
    <div class="f-sheet">
      <div class="f-title"><div><div class="f-tag">Bengal &nbsp; / &nbsp; MS Add.1464</div><h2>Two texts on one leaf</h2></div>
      <div class="f-size">Palm leaf &nbsp;·&nbsp; 53.4 × 5.4 cm</div></div>
      <div class="f-studio">
        <div class="f-top"><span class="f-side" aria-live="polite"></span>${btn('flip',icon('M2 9h20v6H2zM5 5c3-4 11-4 14 0m0-3v3h-3M19 19c-3 4-11 4-14 0m0 3v-3h3')+' Flip leaf','Flip the leaf')}</div>
        <div class="f-desk" tabindex="0" role="group" aria-label="Manuscript viewer. Drag to rotate or pan. Use arrows to move, plus or minus to zoom, F to flip and 0 to reset.">
          <div class="f-axis"><div class="f-card">
            <canvas role="img" aria-label="Recto, three painted panels with Sanskrit writing"></canvas>
            <canvas role="img" aria-label="Verso, five lines of Sanskrit"></canvas>
          </div></div>
          <div class="f-dot" hidden></div>
        </div>
        <div class="f-actions"><div>${btn('tilt',icon('M5 8C-4 16 10 21 19 15S18 3 14 5M9 8l5-3-3-3M3 13c0 8 18 10 18 0')+' Tilt','Drag to rotate')}${btn('pan',icon('M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3')+' Pan','Drag to move')}</div>
        <div>${btn('out','−','Zoom out')}<span class="f-zoom"></span>${btn('in','+','Zoom in')}${btn('reset',icon('M3 5v6h6M3 11a9 9 0 1 1 3 8'),'Reset view')}</div></div>
        <div class="f-help"></div>
      </div>
      <div class="f-guides">${guides.map(([title],n)=>btn(n,'<b>0'+(n+1)+'</b> '+title,title)).join('')}</div>
      <div class="f-caption" aria-live="polite"></div>
      <div class="f-source">Rāhulabhadra’s Prajñāpāramitāstotra occupies 2r and ends on 2v, where the Aṣṭasāhasrikā Prajñāpāramitā begins.<br><strong>Comparative manuscript</strong> · Cambridge University Library identifies Bengal as its place of origin. Its presence at Nālandā is unproven.<br>
      <a href="https://resolver.ark.lib.cam.ac.uk/ark:/12090/cula/544t5cf6g" target="_blank" rel="noopener noreferrer">Cambridge University Library, MS Add.1464, folio 2 ↗</a> · Cropped and fitted to a flat reference model under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0 ↗</a>. Detail positions are approximate.</div>
    </div>`
  host.replaceChildren(root)
  const $=s=>root.querySelector(s), desk=$('.f-desk'),card=$('.f-card'),axis=$('.f-axis')
  const images=[]
  for(const [i,canvas] of [...root.querySelectorAll('canvas')].entries()){
    const img=new Image(); images.push(img)
    const [x,y,w,h]=i?[129,65,1541,165]:[108,82,1562,173]
    canvas.width=w;canvas.height=h
    img.onload=()=>{
      const c=canvas.getContext('2d')
      c.drawImage(img,x,y,w,h,0,0,w,h)
      // Knock out the near-black photographic backdrop and the two cord openings.
      const pixels=c.getImageData(0,0,w,h),d=pixels.data
      for(let a=0;a<w*h;a++){
        const px=a%w,py=Math.floor(a/w)
        if(py<h*.26||py>h*.74||px<48||px>w-48||Math.abs(px-w*.325)<31||Math.abs(px-w*.693)<30){
          d[a*4+3]=Math.max(0,Math.min(255,(d[a*4]-23)*11))
        }
      }
      c.putImageData(pixels,0,0)
    }
    img.onerror=()=>notify?.('The folio image could not be opened.')
    img.src=i?verso:recto
  }
  let face=0,mode='tilt',zoom=1,dx=0,dy=0,rx=-8,ry=-4,guide=-1
  const clamp=(v,m,M)=>Math.min(M,Math.max(m,v))
  const pointers=new Map()
  let pinch=0
  const width=()=>desk.clientWidth*.915
  const height=()=>width()*54/534
  function show(animate=true){
    const limitX=Math.max(0,width()*(zoom-1)/2),limitY=Math.max(0,height()*zoom/2-desk.clientHeight*.36)
    dx=clamp(dx,-limitX,limitX);dy=clamp(dy,-limitY,limitY)
    desk.classList.toggle('f-fast',!animate)
    desk.classList.toggle('f-pan',mode==='pan')
    axis.style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg)'
    card.style.transform='translate('+dx+'px,'+dy+'px) rotateX('+(face*180)+'deg) scale('+zoom+')'
    $('.f-side').textContent=face?'02v   ·   Verso':'02r   ·   Recto'
    $('.f-zoom').textContent=zoom.toFixed(1)+'×'
    $('.f-help').textContent=(mode==='tilt'?'Drag to tilt':'Drag to move')+'   ·   Scroll or pinch to zoom'
    $('.f-dot').hidden=guide<0
    $('.f-caption').textContent=guide<0?'Explore both sides of the leaf. Select a detail above to see how the artist and scribe shared the surface.':guides[guide][3]
    for(const button of root.querySelectorAll('[data-f]')){
      const b=button.dataset.f
      if(b==='tilt'||b==='pan'||!isNaN(+b))button.setAttribute('aria-pressed',String(b===mode||+b===guide))
      if(b==='in')button.disabled=zoom>=8
      if(b==='out')button.disabled=zoom<=1
    }
  }
  function magnify(factor,x=0,y=0,animate=true){
    guide=-1
    const z=clamp(zoom*factor,1,8),k=z/zoom
    dx=x+(dx-x)*k;dy=y+(dy-y)*k;zoom=z
    mode=zoom>1?'pan':'tilt'
    show(animate)
  }
  function act(which){
    if(!isNaN(+which)){
      guide=+which;const [,side,pos]=guides[guide]
      face=side;zoom=clamp(desk.clientHeight*.9/height(),1.5,7.4)
      rx=ry=dy=0;dx=width()*(.5-pos)*zoom;mode='pan'
      playCue?.('page')
    }else if(which==='flip'){face=1-face;guide=-1;playCue?.('page')}
    else if(which==='in'||which==='out')return magnify(which==='in'?1.45:1/1.45)
    else if(which==='reset'){zoom=1;dx=dy=0;rx=-8;ry=-4;mode='tilt';guide=-1}
    else if(which==='pan'||which==='tilt'){mode=which;if(mode==='pan'&&zoom===1)return magnify(2)}
    show()
  }
  function move(x,y){
    guide=-1
    if(mode==='pan'){dx+=x;dy+=y}
    else {rx=clamp(rx-y*.42,-65,65);ry=clamp(ry+x*.25,-45,45)}
    show(false)
  }
  root.onclick=e=>{const button=e.target.closest('[data-f]');if(button)act(button.dataset.f)}
  const dist=()=>{const [a,b]=pointers.values();return Math.hypot(b.x-a.x,b.y-a.y)}
  desk.onpointerdown=e=>{
    desk.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===2)pinch=dist()
  }
  desk.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return
    const x=e.clientX-p.x,y=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
    if(pointers.size===2){const next=dist();if(next&&pinch)magnify(next/pinch,0,0,false);pinch=next}
    else if(x||y)move(x,y)
  }
  desk.onpointercancel=desk.onlostpointercapture=desk.onpointerup=e=>pointers.delete(e.pointerId)
  desk.onwheel=e=>{
    e.preventDefault();e.stopPropagation()
    const b=desk.getBoundingClientRect()
    magnify(Math.exp(clamp(-e.deltaY*.0025,-.5,.5)),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2,false)
  }
  desk.onkeydown=e=>{
    const action={f:'flip',F:'flip','+':'in','=':'in','-':'out','0':'reset'}[e.key]
    const arrow={ArrowUp:[0,-18],ArrowDown:[0,18],ArrowLeft:[-24,0],ArrowRight:[24,0]}[e.key]
    if(!action&&!arrow)return
    e.preventDefault();e.stopPropagation()
    if(action)act(action);else move(...arrow)
  }
  show(false)
  const ro=new ResizeObserver(()=>{if(guide>=0){zoom=clamp(desk.clientHeight*.9/height(),1.5,7.4);dx=width()*(.5-guides[guide][2])*zoom}show(false)})
  ro.observe(desk)
  return ()=>{ro.disconnect();for(const img of images)img.onload=img.onerror=null;root.remove()}
}

