const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--disable-webgl','--no-first-run','--disable-gpu']});
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',offline:true});
 try{
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(pathToFileURL(path.resolve('Nalanda-3D.html')).href);await p.locator('#load').waitFor({state:'detached',timeout:18000});await p.locator('nav [data-do=study]').click();
 const x=await p.evaluate(()=>{
 const $=s=>document.querySelector(s), norm=x=>x.normalize('NFD').replace(/[^\p{L}\p{M}]/gu,'')
 const bad=[]
 for(let m=0;m<15;m++)for(let i=0;i<3;i++){
  $('[data-act=mode][data-arg=compare]').click()
  const el=$('[data-field=match]');el.value=m;el.dispatchEvent(new Event('change',{bubbles:true}))
  let exp=norm(document.querySelectorAll('.s-passage .s-text')[i].textContent);
  document.querySelectorAll('[data-act=jump]')[i].click()
  let got=norm([...document.querySelectorAll('.s-exact')].map(n=>n.textContent).join(''))
  if(exp!==got)bad.push({m,i,len:exp.length,g:got.length})
 }
 return bad
 })
 console.log('45 ranges, failed normalized highlights:',JSON.stringify(x))
 await p.locator('[data-act=mode][data-arg=compare]').click();await p.locator('[data-field=match]').selectOption('0')
 await p.screenshot({path:'Study-final.jpg',quality:94});await p.locator('[data-act=jump]').first().click();await p.screenshot({path:'Highlight-final.jpg'})
 await p.locator('[data-act=mode][data-arg=glossary]').click()
 await p.locator('[data-field=term]').fill('4518');assert.ok((await p.locator('.s-gloss').innerText()).includes('kadalī'));await p.screenshot({path:'Glossary-final.jpg'})
 await p.setViewportSize({width:360,height:775});await p.screenshot({path:'Gloss-mobile.jpg'})
 console.log('glossary passed')
 assert.equal(x.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
