// Open every catalogue record through the production controls and inspect its source links.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {records}=require('./collection.json')
async function run(){
 const browser=await chromium.launch({
  executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']
 })
 try{
  const hosted=process.argv[2]
  const page=await browser.newPage({viewport:{width:1152,height:720},reducedMotion:'reduce',offline:!hosted})
  const errors=[]
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+r.url().slice(0,120))})
  await page.goto(hosted||pathToFileURL(path.join(__dirname,'Nalanda-3D.html')).href)
  await page.locator('#load').waitFor({state:'detached'})
  assert.equal(await page.locator('body.fallback').count(),0)
  await page.keyboard.press('c')
  assert.equal(await page.locator('#c-list button').count(),records.length)
  await page.locator('.c-search input').fill('siksasamuccaya')
  assert.equal(await page.locator('#c-list button').count(),1)
  await page.locator('.c-search input').fill('')
  await page.keyboard.press('Escape')
  const observed=await page.evaluate(async entries=>{
   const $=s=>document.querySelector(s)
   const hand=k=>$('[data-hand="'+k+'"]').click()
   const next=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const seen=[]
   for(const entry of entries){
    $('nav [data-do=catalogue]').click()
    $('#c-list [data-do="take:'+entry.id+'"]').click()
    if($('#modal').open||$('#inhand').hidden)throw Error(entry.id+' did not open in the scene')
    hand('untie');hand('untie');hand('next')
    await next()
    if($('#inhand').dataset.page!=='1')throw Error('Wrong first leaf of '+entry.id)
    hand('source')
    if(!$('#hand-info a'))throw Error('No provenance '+entry.id)
    hand('source')
    const href=()=>$('#hand-folio a').href
    if(entry.first&&href()!==entry.first)throw Error('Unexpected source '+entry.id)
    if(entry.kind==='pali'){
     hand('other');await next()
     if(href()!==entry.pali)throw Error('Incorrect language '+entry.id)
    }
    const select=$('#hand-page')
    if(entry.kind==='scan'&&select.options.length!==13)throw Error('Scan count '+entry.id)
    select.selectedIndex=select.options.length-1
    select.dispatchEvent(new Event('change'))
    await next()
    if(entry.last&&href()!==entry.last)throw Error('Last scan '+entry.id)
    seen.push($('#inhand').dataset.work)
    hand('return')
   }
   return seen
  },records.map(r=>({id:r.id,kind:r.kind,first:r.kind==='pair'?null:r.images?.[0].url||r.url,pali:r.paliUrl,last:r.images?.at(-1).url})))
  assert.deepEqual(observed,records.map(r=>r.id))
  assert.deepEqual([...new Set(errors)],[])
  console.log('PASS search, physical pickup, open, first and last selection, switch language, provenance and return for',observed.length,'distinct works')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
