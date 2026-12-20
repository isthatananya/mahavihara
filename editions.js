import * as T from 'three'

// Digital settings are typeset at display time. Scans always use the photographed surface.
const tones=[[0x9e2510,0xf49848,'#662518'],[0xb46c19,0xffd278,'#6a3618'],[0x316754,0xadd9a6,'#173d36'],
 [0x385c8c,0x98b7dd,'#202e46'],[0x973857,0xffbdae,'#4b2037'],[0x986b30,0xffebae,'#4d3323']]
export function binding(row){
 if(row.kind==='pair')return tones[0]
 const n=[...row.id].reduce((s,c)=>s*17+c.charCodeAt(0),0)
 return tones[n%tones.length]
}
export function shortLabel(r){
 return r.kind==='scan'?'Manuscript photograph':r.kind==='tang'?'Chinese edition · '+r.translator:
  r.kind==='pali'?'Pāli and English':'Two manuscripts'
}
const sheet=(w,h)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d')
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return {ctx,texture}
}
function write(g,txt,x,y,font,col,align='left',width=1770){
 g.font=font;g.textAlign=align;g.fillStyle=col;g.fillText(txt,x,y,width)
}
const display='Cormorant,Georgia,serif',serif='"Folio TC","MingLiU","SimSun",serif'
export function bookCover(row){
 const {ctx:g,texture}=sheet(1800,210)
 const tone=binding(row)[2]
 const grad=g.createLinearGradient(0,0,0,210)
 grad.addColorStop(0,'#120d0b');grad.addColorStop(.33,tone);grad.addColorStop(.73,tone);grad.addColorStop(1,'#100805')
 g.fillStyle=grad;g.fillRect(0,0,1800,210)
 for(let i=0;i<190;i++){
  g.fillStyle=i%2?'#12070721':'#ffd79b11'
  g.fillRect(i*521%1800,i*89%210,i*137%900,.6+i%2)
 }
 g.strokeStyle='#e4b869';g.lineWidth=2
 for(let i of [12,20])g.strokeRect(i,i,1800-i*2,210-i*2)
 for(let x of [250,1550]){
  g.save();g.translate(x,105)
  for(let i=0;i<12;i++){
   g.rotate(Math.PI/6);g.beginPath();g.ellipse(32,0,29,9,0,0,Math.PI*2);g.stroke()
  }
  g.beginPath();g.arc(0,0,68,0,Math.PI*2);g.stroke();g.restore()
 }
 write(g,row.code,900,77,'700 30px Manrope','#ffd699','center',435)
 write(g,row.title,900,147,'600 66px '+display,'#ffe7b7','center',454)
 return texture
}
function wrap(content){
 const result=[]
 for(const para of content.split('\n')){
  let line=''
  for(const word of para.split(/\s+/)){
   if(line&&line.length+word.length>70){result.push(line);line=''}
   line+=(line?' ':'')+word
  }
  if(line)result.push(line)
 }
 return result
}
function pages(row,lang){
 if(row.kind==='scan')return row.images
 let out=[]
 if(row.kind==='pali'){
  const lines=wrap(lang?row.pali:row.english)
  for(let i=0;i<lines.length;i+=7)out.push({label:(lang?'Pāli ':'English ')+(out.length+1),lines:lines.slice(i,i+7),url:lang?row.paliUrl:row.url})
 }else{
  for(let i=0;i<row.excerpt.length;i+=14){
   const chunk=row.excerpt.slice(i,i+14)
   out.push({label:chunk[0][0]+'–'+chunk.at(-1)[0],lines:chunk,url:row.url})
  }
 }
 return out
}
function typeset(row,item,n,total){
 const {ctx:g,texture}=sheet(1920,540)
 const paper=g.createLinearGradient(0,0,0,540)
 for(let [t,c] of [[0,'#865020'],[.022,'#dbad68'],[.32,'#f6dba5'],[.86,'#e8be7e'],[1,'#9e5e30']])paper.addColorStop(t,c)
 g.fillStyle=paper;g.fillRect(0,0,1920,540)
 for(let i=0;i<1400;i++){
  g.fillStyle=i%3?'#66380d09':'#ffe8b91f';g.fillRect(i*337%1920,i*353%541,12+i*67%534,1)
 }
 const red='#772d19'
 g.strokeStyle='#9e5b37';g.lineWidth=2
 for(let x of [36,44,1876,1884])g.strokeRect(x,15,1,510)
 g.fillStyle=red;g.fillRect(72,76,1776,2)
 write(g,row.code+'   ·   '+row.original,84,57,row.kind==='pali'?'600 36px '+display:'32px '+serif,red,'left',1320)
 write(g,(n+1)+'   /   '+total,1830,56,'700 27px Manrope',red,'right')
 if(row.kind==='pali'){
  item.lines.forEach((line,i)=>write(g,line,112,140+i*56,'48px Georgia, serif','#29190f','left',1696))
 }else{
  g.fillStyle='#b46d44';g.fillRect(953,99,2,398)
  item.lines.forEach(([no,line],i)=>{
   const x=i<7?77:986,y=141+i%7*56
   write(g,no,x,y,'600 21px Manrope',red)
   write(g,line,x+98,y,'42px '+serif,'#29180b','left',746)
  })
 }
 return texture
}
// Each reading has a short-lived texture cache. Release its GPU memory on return.
export function edition(row,images,refresh,cover){
 let lang=0,cache=new Map(),active=true
 let list=pages(row,lang)
 function clear(){for(const t of cache.values())t.dispose();cache.clear()}
 function texture(n){
  if(n===0)return cover
  if(cache.has(n))return cache.get(n)
  const entry=list[n-1]
  let tex
  if(row.kind==='scan'){
   tex=new T.TextureLoader().load(images['scans/'+entry.file],()=>{if(active)refresh()})
   // Present the central photographic field without stretching the manuscript.
   const [,height,y0,y1]=entry.field
   tex.repeat.y=(y1-y0)/height;tex.offset.y=1-y1/height
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  }else tex=typeset(row,entry,n-1,list.length)
  cache.set(n,tex)
  if(cache.size>5){
   const oldest=[...cache.keys()].sort((a,b)=>Math.abs(n-b)-Math.abs(n-a))[0]
   cache.get(oldest).dispose();cache.delete(oldest)
  }
  return tex
 }
 return {row,texture,get list(){return list},get lang(){return lang},
  switchLanguage(){clear();lang=1-lang;list=pages(row,lang)},
  release(){active=false;clear()}}
}
