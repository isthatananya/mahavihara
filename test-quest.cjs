const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const target=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'Nalanda-3D.html');
const shelves=JSON.parse(fs.readFileSync(path.join(__dirname,'content.js'),'utf8').replace(/^[^[]+/,'').replace(/;\s*$/,''));
if(!fs.existsSync(target)){throw new Error('Run npm run build first')}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--disable-webgl','--no-first-run','--disable-gpu']});
 const p=await b.newPage({viewport:{width:1366,height:844},reducedMotion:'reduce',offline:true});
 const errors=[],remote=[];
 p.on('request',req=>{if(/^https?:/.test(req.url()))remote.push(req.url())});
 p.on('pageerror',e=>{errors.push(e.message);console.error('Page error',e.message)});
 p.on('console',m=>{if(m.type()==='error'&&!/WebGL/i.test(m.text()))console.warn('Console error',m.text().slice(0,160))});
 p.setDefaultTimeout(11000);
 const css=s=>p.locator(s),click=s=>css(s).first().click(),cmd=a=>click('#inside [data-do="'+a+'"]'),nav=a=>click('nav [data-do="'+a+'"]'),act=(a,arg)=>click('[data-act="'+a+'"]'+(arg==null?'':'[data-arg="'+arg+'"]')),field=k=>css('[data-field="'+k+'"]'),n=async(s,v)=>assert.equal(await css(s).count(),v,s),txt=async(s,piece)=>assert.ok((await css(s).first().innerText()).toLowerCase().includes(piece.toLowerCase()),s+' missing '+piece),saved=(key='court')=>p.evaluate(k=>JSON.parse(localStorage.getItem('nalanda.'+k+'.v1')),key);
 const load=async()=>{
  await p.goto(pathToFileURL(target).href);await css('#load').waitFor({state:'detached',timeout:40000});await n('body.fallback',1);await n('.beacon:not([hidden])',3);await n('#modal[open]',0);
 };
 const esc=async()=>{await p.keyboard.press('Escape');await css('#modal').waitFor({state:'hidden'})};
 const art=async()=>{await p.waitForFunction(()=>[...document.querySelectorAll('#inside img')].every(i=>i.complete&&i.naturalWidth>0))};
 try{
  await load();await txt('.tips','Still view');
  await click('[data-do=sound]');assert.equal(await css('[data-do=sound]').getAttribute('aria-pressed'),'true');await click('[data-do=sound]');
  await click('[data-do=help]');await cmd('motion');await cmd('credits');await txt('#inside','Evidence');await click('#back');await esc();
  await nav('explore');await n('#inside .route',5);await cmd('home');await esc();
  await click('.beacon:not([hidden])');await n('.p-table',1);await esc();await click('#minimap');await n('#inside .route',5);await esc();
  console.log('PASS navigation, fallback, sound, settings, map, credits');
  await nav('research');await n('.research-row',40);await css('#rs-find').fill('Furui');await txt('#rs-hits','grant');await esc();await nav('library');await n('.tile',6);await art();await cmd('folio');
  await p.waitForFunction(()=>[...document.querySelectorAll('.folio canvas')].length===2&&[...document.querySelectorAll('.folio canvas')].every(c=>c.getContext('2d').getImageData(470,80,1,1).data[3]>0));
  await click('[data-f="flip"]');await txt('.f-side','verso');await click('[data-f="0"]');await txt('.f-side','recto');await click('[data-f="in"]');await click('[data-f="reset"]');await txt('.f-zoom','1.0');
  await click('#back');await cmd('shelf:0');await cmd('read:0:0');await cmd('pin:0:0');await txt('[data-do="pin:0:0"]','Saved');await esc();
  await click('#quest');await n('.bookmarks .route',1);await cmd('read:0:0');await txt('#inside',shelves[0].books[0].title);await click('#x');
  console.log('PASS reading bookmarks and 2-sided folio');
  await nav('study');await n('[data-field=match] option',15);await n('.s-passage',3);await act('next');assert.equal(await field('match').inputValue(),'1');await act('prev');await field('match').selectOption('14');
  await act('jump');assert.ok(await css('.s-active').count()>0);await n('[data-field=edition] option',5);
  for(let k=0;k<5;k++){await field('edition').selectOption(String(k));assert.ok(await css('.s-record').count()>0)}
  await field('edition').selectOption('3');await field('query').fill('zzzxxyynothing');await txt('.s-output','No matching');await act('reset');await field('query').fill('kadaliva');await txt('.s-output','kadalīva');await act('context');await txt('.s-active','kadalīva');await click('.s-active [data-act=pin]');await n('[data-field=pins] option',2);await act('size','2');
  await act('mode','pilot');await act('challenge');await n('.gap',3);await esc();await load();
  await p.keyboard.press('r');await act('mode','read');await n('[data-field=pins] option',2);await field('pins').selectOption({index:1});await txt('.s-active','kadalīva');await esc();
  console.log('PASS scriptures, five editions, search, context, saved passages, reload');
  for(let i=0;i<5;i++){
   await p.keyboard.press('l');await cmd('shelf:'+i);await n('.bookrow',3);await art();
   for(let j=0;j<3;j++){await cmd('read:'+i+':'+j);await txt('.reader',shelves[i].books[j].title);await art();await click('#back')}
   await cmd('quiz:'+i);await n('.answer',3);const correct=shelves[i].quiz.correct;
   await cmd('pick:'+i+':'+((correct+1)%3));await n('.answer.miss:disabled',1);await n('#quest .earned',i);
   await cmd('pick:'+i+':'+correct);await n('.answer.hit',1);await n('#quest .earned',i+1);await n('.answer:disabled',3);await txt('#result','Seal earned');
   if(i<4)await esc();
  }
  console.log('PASS all 15 readings, 5 wrong answers, 5 seals');
  await cmd('challenge');
  for(const [k,v] of [1,0,2].entries()){
   await n('.gap',3-k);await cmd('word:'+((v+1)%3));await n('.token.miss',1);await n('.verse mark',k);await cmd('word:'+v);await n('.token.hit',1);await n('.verse mark',k+1);await cmd('advance')
  }
  await txt('.earnedbox','Keeper of the library');await txt('.earnedbox','6 attempts');await n('.verse mark',3);await n('.gap',0);await cmd('context:3:1.12');await txt('.s-active','kadalīva');await click('#back');await cmd('journal');await txt('#inside','15 of 15');await txt('#inside','Keeper');await n('.bookmarks .route',1);await esc();
  await load();await txt('#quest','Archive complete');assert.equal((await saved()).restored,true);await p.keyboard.press('j');await n('.questitem.lit',5);await esc();
  await p.keyboard.press('l');await cmd('shelf:4');await cmd('quiz:4');await cmd('pick:4:'+shelves[4].quiz.correct);await n('#quest .earned',5);await esc();
  console.log('PASS verse, reward, reload and replay without duplicate seals');
  await click('[data-do=help]');await cmd('reset');await cmd('back');assert.equal((await saved()).restored,true);await cmd('reset');await cmd('erase');await load();
  const fresh=await saved();for(const k of ['read','pinned','seals'])assert.deepEqual(fresh[k],[]);assert.equal(fresh.restored,false);assert.equal(await saved('study'),null);await n('#quest .earned',0);
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);console.log('PASS cancel reset, confirm reset, no network requests, no JS errors')
 }catch(e){
  console.error('FAILED',e.stack);console.error(await p.evaluate(()=>document.querySelector('#inside')?.innerText.slice(-600)));
  await p.screenshot({path:path.join(__dirname,'quest-failure.jpg')});process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
