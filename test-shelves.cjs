// Smoke and regression checks for the actual WebGL scene in a fresh, offline profile.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const catalogue=Object.values(require('./leaf-index.json').leaves)

async function run(){
 const browser=await chromium.launch({
  executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']
 })
 try{
  const p=await browser.newPage({viewport:{width:1320,height:825},reducedMotion:'reduce',offline:true,hasTouch:true})
  p.setDefaultTimeout(90000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected request to '+r.url())})
  const held=p.locator('#inhand'),key=k=>p.keyboard.press(k)
  const tick=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const command=async name=>{await p.locator('[data-hand="'+name+'"]').click();await tick()}
  const check=async(ms,page,loose)=>{
   await tick()
   assert.equal(await p.locator('dialog[open]').count(),0)
   assert.equal(await held.isVisible(),true)
   assert.deepEqual(await held.evaluate(h=>[h.dataset.ms,h.dataset.page,h.dataset.loose].map(Number)),[ms,page,loose])
  }
  const checkSources=async ms=>{
   const pages=catalogue.filter(r=>r.shelfmark==='MS Add.'+ms).sort((a,b)=>a.position-b.position)
   const jump=p.locator('#hand-page')
   const spreads=await jump.locator('option').count()
   assert.equal(spreads,pages.length/2+1)
   for(let i=0;i<spreads;i++){
    await jump.selectOption(String(i));await check(ms,i,3)
    const sides=pages.slice(Math.max(0,i*2-1),i*2+1)
    assert.deepEqual(await p.locator('#hand-folio a').evaluateAll(links=>links.map(a=>a.href)),sides.map(r=>r.url))
    assert.equal(await p.locator('#hand-folio b').count(),+(sides.length===2&&sides[1].position!==sides[0].position+1))
   }
   console.log('PASS all '+pages.length+' photographed sides, catalogue links and gaps for Add.'+ms)
  }
  const click=async(x,y)=>{await p.mouse.click(x,y);await tick()}
  const drag=async(x,y,distance)=>{
   await p.mouse.move(x,y);await p.mouse.down()
   await p.mouse.move(x,y+distance,{steps:3});await p.mouse.up();await tick()
  }
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'Nalanda-3D.html'))).href)
  await p.locator('#load').waitFor({state:'detached'})
  assert.equal(await p.locator('body.fallback').count(),0,'Test requires working WebGL 2')
  const marker=await p.locator('#minimap .arrow').getAttribute('transform')
  await click(215,350) // left bookcase, middle shelf
  await check(1464,0,0)
  await drag(462,442,87);await check(1464,0,1)
  await click(856,440);await check(1464,0,3)
  await drag(672,438,-143);await check(1464,1,3)
  await drag(660,540,-156);await check(1464,2,3)
  await click(469,550);await click(870,542);await click(665,548)
  assert.equal(await held.getAttribute('data-found'),'7')
  assert.equal(await p.locator('#quest .earned').count(),1)
  await command('lens')
  assert.equal(await p.locator('[data-hand="lens"]').getAttribute('aria-pressed'),'true')
  await drag(660,556,-120);await check(1464,2,3)
  await command('lens')
  await drag(646,369,130);await check(1464,1,3)
  await key('Escape');await held.waitFor({state:'hidden'})
  assert.equal(await p.locator('#minimap .arrow').getAttribute('transform'),marker)
  console.log('PASS left shelf, knots, turn in both directions, seal, zoom and camera position')
  await click(215,350);await check(1464,1,3)
  await command('return');await held.waitFor({state:'hidden'})
  await click(1060,328);await check(1643,0,0)
  await command('untie');await command('untie')
  await p.locator('#hand-page').selectOption('11');await check(1643,11,3)
  await command('next');await check(1643,12,3)
  assert.match(await p.locator('#hand-folio').innerText(),/157v/)
  await click(1001,370)
  assert.equal(await held.getAttribute('data-found'),'1')
  assert.equal(await p.locator('#quest .earned').count(),2)
  await command('prev');await check(1643,11,3)
  await checkSources(1643)
  await command('retie');await check(1643,0,0)
  await key('Escape');await held.waitFor({state:'hidden'})
  await p.mouse.move(640,170);await key('e');await check(1464,1,3)
  await checkSources(1464)
  await command('return')
  console.log('PASS right shelf, 157v, independent seals, retie and saved reading position')
  await p.setViewportSize({width:390,height:844})
  await tick();await key('m');await p.locator('#inside [data-do="go:4"]').click()
  await check(1643,0,0)
  await p.locator('[data-hand=untie]').tap();await tick()
  await p.locator('[data-hand=untie]').tap();await tick()
  await p.locator('[data-hand=next]').tap()
  await check(1643,1,3)
  assert.ok(await held.evaluate(el=>el.scrollWidth<=innerWidth))
  await command('return')
  await p.waitForSelector('#inhand',{state:'hidden'})
  assert.deepEqual(errors,[])
  console.log('PASS mobile viewport, direct map shortcut and offline WebGL')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
