// Run the public controls in the bundled game or against a deployed site.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const {records}=require('./collection.json')
const story=require('./casebook.js')
const {solve,newCase,lost,rescuePlan,manifest,restoreCase,chapters}=story
const plan=rescuePlan(records)
const hosted=process.argv[2]
const entry=hosted||pathToFileURL(path.join(__dirname,'Nalanda-3D.html')).href

function checkRules(){
 assert.equal(lost({damage:70}),false)
 assert.equal(lost({damage:71}),true)
 assert.equal(restoreCase({...newCase(),found:[0,0]},plan),null)
 assert.equal(restoreCase({...newCase(),stage:6},plan),null)
 const game=newCase(),play=(a,v)=>solve(game,plan,a,v)
 play('act',[1]);play('recover',4)
 assert.deepEqual(game,newCase())
 for(let i=0;i<5;i++){
  const c=chapters[i]
  c.proof.forEach(n=>play('note',n))
  play('submit',c.proof)
  assert.ok(game.proven)
  if(i===0){
   play('act',[0])
   assert.equal(game.damage,10)
   assert.equal(manifest(game,plan).missing.length,3)
  }
  play('act',c.answer)
  play('recover',i);play('recover',i)
 }
 const {rescued,missing}=manifest(game,plan)
 assert.equal(rescued.length,99)
 assert.deepEqual(new Set([...rescued,...missing]),new Set(records.map(r=>r.id)))
 play('send')
 const snapshot=JSON.stringify(game)
 play('send');play('note',1);play('recover',2)
 assert.equal(JSON.stringify(game),snapshot)
 assert.ok(restoreCase(game,plan))
 console.log('PASS damage threshold, distinct works, invalid saves, replay prevention')
}

async function run(still){
 const browser=await chromium.launch({
  executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless:true,args:['--no-first-run',still?'--disable-webgl':'--enable-unsafe-swiftshader']
 })
 try{
  const p=await browser.newPage({viewport:still?{width:375,height:720}:{width:1280,height:800},reducedMotion:'reduce',offline:!hosted})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(0,130))})
  p.setDefaultTimeout(30000)
  const $=s=>p.locator(s),key=k=>p.keyboard.press(k)
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mahavihara.case.v1')))
  const action=(a,n)=>$('#case-dialog [data-case="'+a+'"]'+(n===undefined?'':'[data-value="'+n+'"]')).last().click()
  const screen=async v=>{
   await $('#case-dialog[open][data-screen="'+v+'"]').waitFor()
   assert.ok(await $('#case-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'overflow in '+v)
  }
  const load=async()=>{
   await p.goto(entry,{waitUntil:'domcontentloaded'})
   await $('#load').waitFor({state:'detached',timeout:90000})
   assert.equal(!!await $('body.fallback').count(),still)
  }
  const recover=async (i)=>{
   await action('leads');await action('lead',i);await screen('lead')
   if(still){
    await action('still',i)
   }else{
    await action('take',i)
    const [id,target]=chapters[i].lead
    await $('#inhand[data-work="'+id+'"]:visible').waitFor()
    assert.ok(await $('#recover').isDisabled())
    assert.equal(await $('dialog[open]').count(),0)
    const hand=name=>$('[data-hand="'+name+'"]').click()
    await hand('untie');await hand('untie')
    if(target===1)await hand('next')
    else await $('#hand-page').selectOption(String(target))
    if(i===4)assert.match(await $('#hand-folio').innerText(),/157v/)
    await $('#recover').click()
    assert.ok(await $('#recover').isDisabled())
    await key('Escape');await $('#inhand').waitFor({state:'hidden'})
    await key('f')
   }
   await screen('book')
   assert.ok((await state()).game.found.includes(i))
  }
  await load()
  await $('#case-launch').click();await screen('intro')
  await action('begin')
  for(let i=0;i<5;i++){
   const c=chapters[i]
   await screen('person')
   if(!still&&i===0){
    await key('Escape');await key('Home')
    await $('#case-pins .wanted:visible').first().click()
    await screen('person')
   }
   for(const n of [0,1])await action('ask',n)
   await action('site');await screen('site')
   if(!still&&i===0){
    await key('Escape')
    await p.mouse.click(643,436)
    await screen('site')
   }
   for(const n of [0,1])await action('inspect',n)
   if(i===0){
    await key('Escape');await load()
    assert.deepEqual((await state()).game.notes,[0,1,2,3])
    await key('f');await screen('book')
   }
   await action('person',(i+1)%5);await screen('person');await action('proof');await screen('proof')
   if(i===0&&still){
    for(let j=1;j<=15;j++){
     await action('pick',1);await action('pick',3);await action('submit')
     if(j===14)await screen('proof')
    }
    await screen('report')
    assert.equal((await state()).game.damage,75)
    assert.equal(await $('#case-title').innerText(),'The library falls')
    await action('reset');await action('begin')
    break
   }
   for(const k of c.proof)await action('pick',k)
   await action('submit');await screen('puzzle')
   for(const k of c.answer)await action('digit',k)
   await action('act');await screen('clear')
   if(i<4)await action('person',i+1)
   else await action('book')
  }
  if(still){
   await screen('person');await action('book');await recover(0)
   assert.equal((await state()).game.damage,0)
   console.log('PASS phone fallback, 70% playable, 75% defeat, restart, still-view rescue')
  }else{
   await screen('book')
   assert.equal(manifest((await state()).game,plan).rescued.length,97)
   await p.setViewportSize({width:390,height:844})
   for(let i=0;i<3;i++)await recover(i)
   await action('send');await screen('report')
   assert.equal((await state()).best,100)
   assert.equal(await $('#case-title').innerText(),'Keeper of a hundred')
   await action('roster');assert.equal(await $('#case-dialog li').count(),102)
   await action('book');await action('reset');await action('begin');await screen('person')
   assert.equal((await state()).best,100)
   assert.deepEqual((await state()).game,newCase())
   // Replay the last search with a saved game to cover the other two editions.
   const last={...newCase(),stage:5,found:[0,1,2]}
   await p.evaluate(game=>localStorage.setItem('mahavihara.case.v1',JSON.stringify({game,best:100})),last)
   await load();await key('f')
   await recover(3);await recover(4)
   await action('send');await screen('report')
   assert.equal((await state()).best,102)
   console.log('PASS five witnesses and sites, proof, orders, reload, 97 → 100 → 102 distinct rescues, all five in hand')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
checkRules()
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1})
