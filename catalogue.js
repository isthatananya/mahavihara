import {shortLabel} from './editions.js'

const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const external=(href,name)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>'
const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const refs={
 stanford:['Stanford · Śāntideva',''],
 source:['Biography III · T 2053, 238c28–239a',''],
 gretil:['Śikṣāsamuccaya · Sanskrit',''],
 yijing:['Cultural Contacts · Yijing','#page=320'],
 xuan:['Internet Encyclopedia of Philosophy · Xuanzang',''],
 hartzell:['Hartzell · Pacific World, p. 72','#page=11'],
 peacock:['Peacock scripture · T 985','']
}
export function provenance(data,r){
 const list=[external(r.url,r.kind==='pali'?'English edition':r.kind==='tang'?'Read at CBETA':'Cambridge IIIF record')]
 for(const key of r.refs||[]){
  const [txt,fragment]=r.id==='ms1161'&&key==='yijing'?['Cultural Contacts · Candrakīrti','#page=253']:refs[key]
  list.push(external(data.collection.references[key].url+fragment,txt))
 }
 let note='',extra=''
 if(r.kind==='tang'){
  list.push(external(r.xml,'TEI source'),external(data.collection.references.cb.url,'Catalogue'))
  note='CBETA · Taishō, '+r.code+' · '+r.attribution+'. The English label is a reading aid. Line numbers refer to the printed edition. Editorial notes and variant readings are omitted.'
  extra='<details><summary>Full CBETA header</summary><pre>'+esc(data.headers[r.id])+'</pre></details>'
 }else if(r.kind==='pali'){
  list.push(external(r.paliUrl,'Pāli edition'),external(r.witness.indexUrl,'Copenhagen catalogue'),external(r.translationLicense,'Text licence'))
  note=r.credit+' Selection '+r.first+' – '+r.last+'. '+r.region
  extra='<p>'+esc(r.witness.shelfmark)+' · '+esc(r.witness.witness)+'. '+esc(r.witness.note)+' The displayed words come from the digital edition.</p>'
 }else{
  list.push(external('https://creativecommons.org/licenses/by-nc/4.0/','Image licence'))
  if(r.kind==='pair'){
   list.push(external('https://cudl.lib.cam.ac.uk/iiif/MS-ADD-01464','Bengal record'),external('https://www.mdpi.com/2077-1444/16/7/900','Jinah Kim · table A1'))
   note='Cambridge University Library · CC BY-NC 4.0 photographs, masked and compressed. Two selections with gaps. Their locations in this game are interpretive.'
  }else note='Cambridge University Library · CC BY-NC 4.0. '+r.images.length+' photographs, shown with the outer background trimmed. Open a scan for the full frame. '+(r.id==='ms1702'?'The catalogue metadata has a separate CC BY-NC-ND 4.0 licence.':'')
 }
 return '<h3>'+esc(r.link)+'</h3><p>'+esc(r.detail)+'</p><p>'+esc(note)+'</p><div class="c-links">'+list.join(' · ')+'</div>'+extra
}
let query='',filter='all'
export function catalogue(host,data,saved){
 const {records,positions}=data.collection
 const order=['wisdom','t1680',...positions.left,...positions.right,...positions.gallery]
 const books=order.map(key=>records.find(r=>r.id===key))
 host.innerHTML='<div class="pad archive-list"><div class="eyelid">West gate · Shelf register</div><h2>Find a work</h2><p>Eleven works in photographed manuscripts. Seventy-nine Chinese editions and twelve Pāli discourses. Open Provenance in hand to check each connection with Nālandā.</p><div class="c-search"><input aria-label="Search shelves" placeholder="Title, shelfmark, translator or place"><select aria-label="Filter works"><option value="all">All shelves</option><option value="images">Manuscript photographs</option><option value="tang">Chinese editions</option><option value="pali">Pāli and English</option><option value="opened">Already opened</option></select></div><p id="c-count" role="status"></p><div id="c-list"></div></div>'
 const search=host.querySelector('input'),kind=host.querySelector('select')
 search.value=query;kind.value=filter
 const seen=r=>r.kind==='pair'?!!(saved[0]||saved[4]):!!saved[r.id]
 function render(){
  query=search.value;filter=kind.value
  const selected=books.filter(r=>{
   if(filter==='images'?!['scan','pair'].includes(r.kind):filter==='opened'?!seen(r):filter!=='all'&&r.kind!==filter)return false
   return fold([r.title,r.original,r.translator,r.link,r.code,r.detail,r.location,r.id].join(' ')).includes(fold(query.trim()))
  })
  host.querySelector('#c-count').textContent=selected.length+' of '+books.length+' works   ·   '+books.filter(seen).length+' opened'
  host.querySelector('#c-list').innerHTML=selected.map(r=>{
   const area=r.id==='wisdom'?'Gate desk':r.id==='t1680'?'Reading desk':positions.left.includes(r.id)?'Left shelf':positions.right.includes(r.id)?'Right shelf':'Gallery'
   return '<button data-do="take:'+r.id+'"><span><small>'+esc(r.code)+' · '+area+(seen(r)?' · Opened':'')+'</small><b>'+esc(r.title)+'</b><span>'+esc(r.original)+'</span></span><span>'+esc(shortLabel(r))+'<small>'+esc(r.link)+'</small></span></button>'
  }).join('')||'<p>No match. Try a shorter title or another shelf.</p>'
 }
 search.oninput=kind.onchange=render;render()
}
export function fallbackText(host,data,row,images){
 const heading='<h2>'+esc(row.title)+'</h2><div class="eyelid">'+esc(row.code+' · '+row.original)+'</div>'
 const text=row.kind==='scan'?row.images.map(p=>'<figure><img loading="lazy" alt="'+esc(row.code+' '+p.label)+'" src="'+images['scans/'+p.file]+'"><figcaption>'+external(p.url,p.label)+'</figcaption></figure>').join(''):
  row.kind==='pali'?'<h3>English</h3><p>'+esc(row.english)+'</p><h3>Pāli</h3><p>'+esc(row.pali)+'</p>':
   '<div class="c-original">'+row.excerpt.map(([n,t])=>'<p><small>'+esc(n)+'</small> '+esc(t)+'</p>').join('')+'</div>'
 host.innerHTML='<div class="pad c-record">'+heading+text+provenance(data,row)+'</div>'
}
