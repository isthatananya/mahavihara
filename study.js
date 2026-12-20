// All passages, references and edition notices come from the offline snapshot.
export function mountStudy(host,{data,playCue,notify,openChallenge,onRead},state={}) {
  const {versions:V,matches:M,pilot:P}=data
  const lang={sa:'Sanskrit',bo:'Tibetan',zh:'Chinese'}
  const language=['sa','bo','zh']
  const titles=['Eight Thousand Lines','Bodhicaryāvatāra']
  const label=i=>titles[+(i>=3)]+' · '+lang[V[i].lang]
  const locname=['XML line','Folio','Taishō','Verse','Folio']
  const escape=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+escape(title)+' ↗</a>'
  const el=document.createElement('div')
  el.className='study'
  host.replaceChildren(el)
  const $=s=>el.querySelector(s)
  const fmt=x=>x.toLocaleString('en-US')
  const attr=(n,v)=>' data-'+n+'="'+escape(v)+'"'
  const button=(action,text,arg='',cl='',more='')=>'<button type="button" class="'+cl+'"'+attr('act',action)+attr('arg',arg)+' '+more+'>'+text+'</button>'
  const options=(pairs,sel)=>pairs.map(([n,t])=>'<option value="'+escape(n)+'"'+(String(n)===String(sel)?' selected':'')+'>'+escape(t)+'</option>').join('')
  const setting='nalanda.study.v1'
  const load=()=>{try{return JSON.parse(localStorage.getItem(setting))||{}}catch{return {}}}
  const saved=load()
  let size=Math.min(30,Math.max(16,+saved.size||20))
  let pins=Array.isArray(saved.pins)?saved.pins.filter(id=>{if(typeof id!=='string')return false;const [i,n]=id.split(':');return !!V[i]?.rows?.[n]}):[]
  function save(){try{localStorage.setItem(setting,JSON.stringify({size,pins}))}catch{notify?.('These settings will last until the reader closes.')}}
  let vi=V[state.version]?Number(state.version):0,mi=M[state.match]?Number(state.match):0
  const G=data.glossary?.rows?.length?data.glossary:null
  let term=String(state.glossary??''),gp=0,gIndex,gFound=[]
  let view=G&&term?'glossary':V[state.version]?'read':'compare'
  let chapter='',query='',focusRow=-1,endRow=-1,pages=[],page=0,count=0
  const names=['Compare passages','Read editions','Verse 1.12']
  const modes=['compare','read','pilot']
  if(G){names.push('Glossary');modes.push('glossary')}
  const concepts=['The jewel','A warning','Ānanda rises','Colors of light','Three circuits','Two comparisons','Paired qualities','A page boundary','Waiting to hear','No turning back','A change of form','The pavilion','Seven palm trees','Three qualities','Space and ocean']
  const fold=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()
  const cache=[]
  const jump=(i,ref,txt='Read in context')=>button('jump',txt+' →',i+':'+ref,'s-link')
  // Index folded strings, then map each match back to the original Unicode
  // even when one printed character decomposes into several code points.
  function highlighted(text,needle){
    const key=fold(needle)
    if(!key||!fold(text).includes(key))return escape(text)
    let index='',map=[],pos=0
    for(const ch of text){
      let part=ch.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      if(/\s/.test(part))part=index.endsWith(' ')?'':' '
      for(let j=0;j<part.length;j++)map.push(pos)
      index+=part
      pos+=ch.length
    }
    map.push(pos)
    let start=0,from=0,html=''
    while((start=index.indexOf(key,start))>=0){
      const a=map[start],b=map[start+key.length]
      html+=escape(text.slice(from,a))+'<mark>'+escape(text.slice(a,b))+'</mark>'
      from=b;start+=key.length
    }
    return html+escape(text.slice(from))
  }
  const mainText=(l,text,needle='')=>'<div class="s-text" lang="'+l+'">'+highlighted(text,needle)+'</div>'
  function connection(i){
    if(i<3)return '<details class="s-notes"><summary>What connects this work to Nālandā?</summary><p>'+link('https://asiasocietymuseum.org/treasure_detail.asp?ObjectID=479','Asia Society 1987.001')+' preserves five leaves of the Eight Thousand Lines attributed to the monastery. The '+link('https://rubinmuseum.org/projecthimalayanart/essays/illuminated-pages-of-the-prajnaparamita-sutra-manuscript/','Rubin Museum study, fig. 10')+' interprets the colophons as evidence for copying in 1073 and rededication in 1151. The editions here transmit the work. The selected passages have not been identified on those leaves. See also the '+link('https://84000.co/translation/b43ac3f8-f616-4db3-a6ff-cbce4e6ad6dc','84000 reading translation')+'.</p></details>'
    return '<details class="s-notes"><summary>What connects Śāntideva to Nālandā?</summary><p>The account of his recitation at the monastery comes through a biographical tradition. These later texts cannot establish the location of a particular manuscript. See '+link('https://plato.stanford.edu/entries/shantideva/','Stanford Encyclopedia of Philosophy, section 1')+'.</p></details>'
  }
  const information=i=>{
    const d=V[i]
    return '<div class="s-source"><b>'+escape(d.edition)+'</b><p>'+escape(d.description)+'</p><p>'+escape(d.credit)+'</p>'+link(d.url,'Source file')+'<details><summary>Original notice and credits</summary><pre>'+escape(d.notice)+'</pre></details></div>'
  }
  const getLoc=(i,r)=>(r.startsWith('XML ')?'':locname[i]+' ')+r
  function passage(i,ref,text,id=''){
    const l=V[i].lang
    return '<section class="s-passage"><div class="s-by"><b>'+lang[l]+'</b><span>'+escape(getLoc(i,ref))+'</span>'+jump(i,ref)+'</div><div class="s-lines">'+mainText(l,text)+(id?'<small>MITRA · '+escape(id)+'</small>':'')+'</div></section>'
  }
  function compare(){
    const p=M[mi]
    return '<div class="s-eyebrow">Perfection of Wisdom · Eight Thousand Lines</div>'+
      '<div class="s-switch">'+button('prev','←','', 's-arrow','aria-label="Previous passage"'+(mi?'':' disabled'))+
      '<select aria-label="Select parallel passage" data-field="match">'+options(M.map((_,i)=>[i,String(i+1).padStart(2,'0')+' / '+M.length+'   ·   '+concepts[i]]),mi)+'</select>'+
      button('next','→','','s-arrow','aria-label="Next passage"'+(mi+1<M.length?'':' disabled'))+'</div>'+
      '<div class="s-insight"><strong>Look closely</strong> '+escape(p.note)+'</div>'+
      '<div class="s-stack">'+language.map((l,i)=>passage(i,p[l+'Ref'],p[l].trim(),p[l+'Id'])).join('')+'</div>'+
      '<p class="s-note">These excerpts occur in three surviving editions. A match locates the words in each text. It cannot establish that their meanings agree or that a lost manuscript has been recovered.</p>'+
      connection(0)+'<details class="s-notes"><summary>How the passages were matched · Sources</summary><p>Of 529 sets of linked identifiers, 195 repeated the same spans in each language across both pair files. These 15 also had unique normalized matches in all three reading texts. The display uses original pair-file excerpts with outer spaces trimmed. Folio references come from the editions. MITRA identifiers use a different system.</p><p>'+escape(data.matchesCredit)+'</p>'+
      '<div class="s-links">'+data.matchesUrls.map((u,i)=>link(u,['Sanskrit–Tibetan','Sanskrit–Chinese','Tibetan–Chinese'][i])).join('')+'</div>'+[0,1,2].map(information).join('')+'</details>'
  }
  function pilot(){
    return '<div class="s-eyebrow">Śāntideva · Bodhicaryāvatāra · 1.12</div><h2>The tree that keeps bearing fruit</h2>'+
      '<p class="s-note">The challenge uses a verse with surviving Sanskrit. You can try it before opening the reference below. It is a reading exercise, with no evidence that this particular copy belonged to Nālandā.</p>'+
      '<div class="s-stack">'+passage(4,'2b.2–2b.3',P.tibetan.text)+'</div>'+
      '<div class="s-links">'+button('challenge','Try the restoration →','','s-primary')+link(P.tibetan.scan.url,'Inspect the Tibetan print')+'</div>'+
      (G?button('plantain','Look up the plantain comparison · Entry 4518 →','','s-link'):'')+
      '<details class="s-notes"><summary>Reveal the Sanskrit and English gloss</summary>'+passage(3,'1.12',P.sanskrit.text)+'<p class="s-eyebrow">English gloss</p>'+
      mainText('en',P.english_gloss)+'<p>'+escape(P.gloss_note)+'</p></details>'+
      '<details class="s-notes"><summary>Textual witnesses and credits</summary><p>'+escape(P.status)+'</p><p>'+escape(P.tibetan.scan.credit)+'. '+escape(P.tibetan.scan.rights)+'</p>'+
      '<p>'+escape(P.tibetan.changes)+' '+escape(P.sanskrit.changes)+'</p><div class="s-links">'+P.cross_checks.map((x,i)=>link(x.url,['Tsadra','Oslo','MITRA'][i])).join('')+'</div>'+information(4)+information(3)+'</details>'
  }
  function glossary(){
    return '<div class="s-eyebrow">Translation glossary · '+fmt(G.rows.length)+' entries</div><h2>Mahāvyutpatti</h2>'+
      '<p class="s-note">Compare Sanskrit, Tibetan and Chinese terms in this historical glossary. The entries suggest possible readings. Check each word in its passage.</p>'+
      '<details class="s-notes"><summary>Edition, editorial choices and credits</summary><p>'+escape(G.credit)+'</p><p>'+escape(G.rights)+'</p>'+
      '<p>The reader uses the DDBC corrections and additions, omits deleted readings and separates alternatives with a dot. Entry numbers follow the source, including gaps and repeated keys 1055 and 2347. A dash marks a missing form.</p>'+
      '<div class="s-links">'+link(G.url,'DILA edition')+link(G.source,'TEI archive')+'</div><div class="s-source"><details><summary>Original header</summary><pre>'+escape(G.notice)+'</pre></details></div></details>'+
      '<div class="s-fields"><input type="search" aria-label="Search glossary" data-field="term" placeholder="Word, Wylie or entry number…" value="'+escape(term)+'">'+button('plantain','Verse 1.12 · #4518')+button('clearterm','Clear')+'</div><div class="s-gloss"></div>'
  }
  function filterGloss(){
    gp=0
    const k=fold(term).replace(/^#/,'')
    if(!gIndex)gIndex=G.rows.map(row=>fold(row.slice(1).join(' ')))
    gFound=!k?G.rows:/^\d+[a-z]?$/.test(k)?G.rows.filter(r=>k===r[0]):G.rows.filter((_,i)=>gIndex[i].includes(k))
    renderGloss()
  }
  function renderGloss(){
    const max=14,n=Math.ceil(gFound.length/max)
    const nav='<div class="s-controls">'+button('gprev','← Previous','','',gp?'':'disabled')+'<span>'+fmt(gp+1)+' / '+fmt(n)+'</span>'+button('gnext','Next →','','',gp+1<n?'':'disabled')+'</div>'
    const items=gFound.slice(gp*max,gp*max+max).map(([key,title,sa,dev,bo,wy,zh])=>{
      const cell=(name,lang,a,b='',bLang='')=>'<div><small>'+name+'</small>'+mainText(lang,a||'—',term)+(b?mainText(bLang,b,term):'')+'</div>'
      return '<article class="s-entry"><div class="s-entry-key">#'+escape(key)+' <span lang="zh">'+escape(title)+'</span>'+(key==='4518'?button('mode','Open verse 1.12 →','pilot','s-link'):'')+'</div>'+
        cell('Sanskrit','sa',sa,dev,'sa-Deva')+cell('Tibetan','bo',bo,wy,'bo-Latn')+cell('Chinese','zh',zh)+'</article>'
    }).join('')
    $('.s-gloss').innerHTML='<div class="s-browse"><span aria-live="polite">'+fmt(gFound.length)+' '+(gFound.length===1?'entry':'entries')+'</span>'+(n>1?nav:'')+'</div>'+
      (items?'<div class="s-stack">'+items+'</div>':'<div class="s-insight">No matching entry. Try a shorter word or an exact entry number.</div>')+(n>1?'<div class="s-foot">'+nav+'</div>':'')
  }
  function bookmarkOptions(){
    const s=$('[data-field=pins]')
    if(!s)return
    s.hidden=!pins.length
    s.innerHTML=options([['','Bookmarks ('+pins.length+')'],...pins.map(key=>{
      const [i,n]=key.split(':')
      return [key,label(i)+' · '+V[i].rows[n][1]]
    })],'')
  }
  function edition(){
    const v=V[vi]
    const sections=Array.from(new Set(v.rows.map(x=>x[0])))
    return '<div class="s-fields"><select data-field="edition" aria-label="Select edition">'+options(V.map((v,i)=>[i,label(i)]),vi)+'</select><select aria-label="Open bookmark" data-field="pins"></select></div>'+
      '<div class="s-eyebrow">'+escape(v.edition)+'</div><h2 lang="'+v.lang+'">'+escape(v.title)+'</h2>'+
      '<p class="s-note">'+escape(v.description)+'</p>'+
      connection(vi)+'<details class="s-notes"><summary>Edition and permissions</summary>'+information(vi)+'</details>'+
      '<div class="s-fields"><input type="search" data-field="query" value="'+escape(query)+'" aria-label="Search edition" placeholder="Find words or a reference…"><select data-field="chapter" aria-label="Filter section">'+options([['','All sections'],...sections.map(x=>[x,x])],chapter)+'</select></div>'+
      '<div class="s-output"></div>'
  }
  function pinButton(n){
    const key=vi+':'+n,active=pins.includes(key)
    return button('pin',active?'✓ Saved':'+ Save',key,'s-link', 'aria-pressed="'+active+'" aria-label="'+(active?'Remove bookmark at ':'Bookmark ')+escape(V[vi].rows[n][1])+'"')
  }
  let selection=''
  // Map the normalized parallel to exact character offsets in the displayed
  // rows. Preserve the original edition's punctuation and spacing.
  function markSelection(){
    if(!selection || focusRow<0)return
    const nodes=[...el.querySelectorAll('.s-active .s-text')]
    const offsets=[];let sequence=''
    const filtered=x=>x.normalize('NFD').replace(/[^\p{L}\p{M}]/gu,'')
    const key=filtered(selection)
    if(!key)return
    nodes.forEach((node,n)=>{
      let pos=0
      for(const ch of node.textContent){
        const q=filtered(ch);sequence+=q
        for(let j=0;j<q.length;j++)offsets.push([n,pos,pos+ch.length])
        pos+=ch.length
      }
    })
    const start=sequence.indexOf(key)
    if(start<0)return
    const [a,lead]=offsets[start],[b,_,tail]=offsets[start+key.length-1]
    for(let n=a;n<=b;n++){
      const node=nodes[n],s=node.textContent,l=n===a?lead:0,h=n===b?tail:s.length
      node.innerHTML=escape(s.slice(0,l))+'<mark class="s-exact">'+escape(s.slice(l,h))+'</mark>'+escape(s.slice(h))
    }
  }
  function showPage(){
    const result=$('.s-output'),d=V[vi],items=pages[page]||[]
    const buttons=()=>'<div class="s-controls">'+button('back','← Previous','','',page?'':'disabled')+
       '<span>'+fmt(page+1)+' / '+fmt(pages.length)+'</span>'+button('more','Next →','','',page+1<pages.length?'':'disabled')+'</div>'
    const range=items.length?d.rows[items[0]][0]:''
    const summary='<div class="s-browse"><span aria-live="polite">'+fmt(count)+' '+(count===1?'record':'records')+(range?' · '+escape(range):'')+'</span>'+
      (pages.length>1?buttons():'')+'</div>'
    const contents=items.map(n=>{
      const [section,ref,text]=d.rows[n]
      const highlighted=n>=focusRow&&n<=endRow
      return '<article class="s-record'+(highlighted?' s-active':'')+'" data-item="'+n+'"><div class="s-by"><span>'+escape(section)+'</span><b>'+escape(getLoc(vi,ref))+'</b>'+pinButton(n)+(query||chapter?button('context','Context →',n,'s-link'):'')+'</div>'+
        mainText(d.lang,text,query)+'</article>'
    }).join('')
    result.innerHTML=summary+(contents?'<div class="s-stack">'+contents+'</div>':'<div class="s-insight">No matching text in this selection. '+button('reset','Clear filters','','s-link')+'</div>')+
      (pages.length>1?'<div class="s-foot">'+buttons()+'</div>':'')
  }
  function reindex(){
    const d=V[vi],term=fold(query)
    if(term&&!cache[vi])cache[vi]=d.rows.map(([s,r,t])=>fold(r+' '+t))
    pages=[];count=0;page=0
    let items=[],len=0
    for(let i=0;i<d.rows.length;i++){
      const [s,loc,t]=d.rows[i]
      if((chapter&&chapter!==s)||(term&&!cache[vi][i].includes(term)))continue
      if(items.length&&(items.length>=18||len+t.length>5100||s!==d.rows[items[0]][0])&&!(i>focusRow&&i<=endRow)){
        pages.push(items);items=[];len=0
      }
      if(i===focusRow)page=pages.length
      items.push(i);count++;len+=t.length
    }
    if(items.length)pages.push(items)
    showPage()
  }
  function align(node){
    if(!node)return
    host.scrollTop+=node.getBoundingClientRect().top-host.getBoundingClientRect().top-$('.s-toolbar').offsetHeight-12
  }
  function toLoc(i,ref){
    selection=''
    vi=+i;view='read';chapter='';query=''
    const locs=String(ref).split('–')
    focusRow=V[vi].rows.findIndex(x=>x[1]===locs[0])
    endRow=Math.max(focusRow,V[vi].rows.findIndex(x=>x[1]===locs[locs.length-1]))
  }
  function draw(){
    el.style.setProperty('--s-fs',size+'px')
    el.innerHTML='<div class="s-toolbar"><div class="s-tabs" role="group" aria-label="Study mode">'+modes.map((v,i)=>button('mode',names[i],v,v===view?'s-primary':'','aria-pressed="'+(v===view)+'"')).join('')+
      '</div><div class="s-resize">'+button('size','A−',-2,'','aria-label="Smaller text"')+button('size','A+',2,'','aria-label="Larger text"')+'</div></div>'+
      (view==='read'?edition():view==='compare'?compare():view==='glossary'?glossary():pilot())
    host.scrollTop=0
    if(view==='glossary')filterGloss()
    if(view==='read'){
      bookmarkOptions();reindex()
      if(focusRow>=0){markSelection();align($('.s-exact')||$('.s-active'))}
    }
  }
  const reset=()=>{focusRow=endRow=-1;chapter=query=''}
  el.addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-act]')
    if(!b||b.disabled)return
    const {act,arg}=b.dataset
    if(act==='challenge'){openChallenge();return}
    if(act==='size'){
      size=Math.min(30,Math.max(16,size+Number(arg)))
      el.style.setProperty('--s-fs',size+'px');save();return
    }
    if(act==='pin'){
      const isNew=!pins.includes(arg)
      pins=isNew?[arg,...pins]:pins.filter(id=>id!==arg)
      const n=Number(arg.split(':')[1])
      save();bookmarkOptions();b.outerHTML=pinButton(n)
      if(isNew)onRead?.('scripture-'+arg)
      notify?.(isNew?'Bookmark saved':'Bookmark removed');return
    }
    playCue?.('page')
    if(act==='mode'){view=arg;reset()}
    if(act==='plantain'||act==='clearterm'){
      term=act==='plantain'?'4518':''
      view='glossary';draw();return
    }
    if(act==='gprev'||act==='gnext'){
      gp+=act==='gnext'?1:-1
      renderGloss();align($('.s-gloss'));return
    }
    if(act==='reset')reset()
    if(act==='prev'||act==='next')mi+=act==='prev'?-1:1
    if(act==='jump'){
      toLoc(...arg.split(':'))
      selection=vi<3?M[mi][language[vi]]:vi===3?P.sanskrit.text:P.tibetan.text
    }
    if(act==='context')toLoc(vi,V[vi].rows[+arg][1])
    if(act==='more'||act==='back'){
      page+=act==='more'?1:-1
      focusRow=endRow=-1
      showPage();align($('.s-output'));return
    }
    draw()
  })
  el.addEventListener('change',e=>{
    const k=e.target.dataset.field,x=e.target.value
    if(k==='query'||k==='term'||!k)return
    playCue?.('page')
    if(k==='pins'&&x){const [i,n]=x.split(':');toLoc(i,V[i].rows[n][1])}
    if(k==='chapter'){focusRow=endRow=-1;chapter=x;reindex();return}
    if(k==='match')mi=+x
    if(k==='edition'){vi=+x;reset()}
    draw()
  })
  el.addEventListener('input',e=>{
    if(e.target.dataset.field==='term'){term=e.target.value;filterGloss()}
    if(e.target.dataset.field==='query'){focusRow=endRow=-1;query=e.target.value;reindex()}
  })
  if(state.locator!=null){
    toLoc(vi,state.locator)
    if(vi===0&&state.locator==='1489')selection=V[0].rows[focusRow][2].split('⟦')[1]?.split('⟧')[0]||''
  }
  draw()
}
