// Fictional characters, signals and incidents. No historical claims or scripture text.
export const people=[
 {name:'Jaya',role:'Keeper of the archive',at:[-1.46,6.43],line:'Every bundle that leaves this court passes through my hands. Or so I thought.'},
 {name:'Vīra',role:'Gatekeeper',at:[2.47,8.42],line:'I can keep the gate shut. But give me a reason before the porters force it.'},
 {name:'Soma',role:'Keeper of the watch',at:[-5.72,4.6],line:'Water drops. A bowl sinks. A watch ends. Tonight even a few beats matter.'},
 {name:'Tārā',role:'Scribe',at:[3.05,-.27],line:'If a bundle goes missing, I can tell you the shape of the gap it left.'},
 {name:'Nīla',role:'Courier',at:[-2.44,-2.85],line:'I travel light. Give me a clear road and I can carry a message past the cordon.'}
]

export const chapters=[
 {
  title:'A broken seal', place:'West gate', site:'Evacuation writ', at:[0,1.18,9.84],
  opening:'Someone slipped a writ under my door. It orders every book onto the carts outside. I never gave that order.',
  ask:[['Who can seal a writ?', 'I alone keep the lotus seal. A fall chipped the bottom rim yesterday. Look for the bite below the flower.', 'Chipped die'],
       ['Who delivered it?', 'A porter with red dust up to his knees. Half the court looks like that in this weather.', 'Dusty porter']],
  find:[['Wax impression','The missing wedge is above the lotus. Someone carved a copy upside down.'],['Red cord','The order is bound with ordinary red cotton.']],
  proof:[0,2],request:'I have porters calling for the bar to be lifted. Show me what the real die leaves and what the writ carries.',
  prompt:'The carts are at the gate. Which order do I give?',
  options:['Admit the carts','Bar the gate','Send the books outside'],answer:[1],
  miss:'Compare the top of the impression with the bottom of Jaya’s die.',
  success:'The bar falls. Men hidden beneath the cart covers break for the side passage. Vīra has seen their lookout.',
  lead:['ms1688',2,'MS Add.1688','2r','The Five Protections. Look just past the first photographed side.']
 },
 {
  title:'The stolen watch', place:'Water court', site:'Watch tally', at:[-6.15,1.47,7.15],
  opening:'The lookout has our gong signals. I scattered his men, but he left a scrap by the water clock.',
  ask:[['Did you see a lantern?', 'A lamp was burning on the steps. The night porters leave one there every watch.', 'Step lamp'],
       ['How do I read watch marks?', 'A round mark means a short beat. A stroke means a long one. Repeat the marks from the left to call the inner guard.', 'Beat key']],
  find:[['Quill','The tip is stained with black ink.'],['Marked tally','Two round marks, then a single horizontal stroke.']],
  proof:[1,3],request:'I can call the inner guard. First show me the signal and how to read it.',
  prompt:'Sound the three beats in order.',options:['Long','Short'],answer:[1,1,0],
  miss:'Read the rounds first. Save the stroke for last.',
  success:'Footsteps answer from the inner court. The guards intercept a cart of bundled leaves. Soma saw where it was loaded.',
  lead:['t1680',1,'T 1680','first page','Open the verses of praise at the beginning of the Chinese selection.']
 },
 {
  title:'A gap in the stacks', place:'West stacks', site:'Abandoned stack', at:[-4.87,2.23,1.5],
  opening:'The men stripped the tags from the books. Our porters have only a moment to clear the threatened rack.',
  ask:[['How are racks identified?', 'Count the blue bands on one bundle for the row. Count all the bundles for the bay. Row first, then bay.', 'Binding code'],
       ['What opens the side door?', 'A bronze key. The lock broke two seasons ago. We use a beam now.', 'Broken lock']],
  find:[['Blue bindings','Three bundles. Two blue bands cross each one.'],['Loose key','A bronze key on a single ring.']],
  proof:[0,2],request:'I need the binding rule and a count from the stack. Give me both and I can direct the porters.',
  prompt:'Set the row first, then the bay.',options:['1','2','3','4'],answer:[1,2],
  miss:'One bundle gives you the row. The height of the stack gives you the bay.',
  success:'The porters empty the rack just before the raiders reach it. A map falls from its backboard. Tārā recognises the hand.',
  lead:['dn1',1,'DN 1','first page','Follow the road between Rājagaha and Nāḷandā in the opening of The Divine Net.']
 },
 {
  title:'The last passage', place:'Survey desk', site:'Courier’s map', at:[6.36,1.46,7.25],
  opening:'Someone has been marking exits for the raiders. We must move the books to the inner vault before they seal us in.',
  ask:[['Can we use a cart?', 'No. One wheel split when the cart struck a step. The porters will carry the loads.', 'Split wheel'],
       ['Which roads are clear?', 'The water has risen above the ford. Soldiers hold the barred passage. A path that skirts the shrine might still be open.', 'Blocked roads']],
  find:[['Cart wheel','The rim has split along the grain.'],['Three paths','A crosses water. B curves around a shrine. C runs straight to the bars.']],
  proof:[1,3],request:'I need the marked routes and a report on the roads. Which can still take the bearers?',
  prompt:'Which path will you mark for the rescue party?',options:['Path C','Path A','Path B'],answer:[2],
  miss:'Avoid the water and the bars. Find the curve around the shrine.',
  success:'The bearers slip past the shrine. Nīla returns with the token we need to revoke the forged writ.',
  lead:['ms1702',2,'MS Add.1702','25v','Find the reverse of leaf 25 of the Bodhisattvabhūmi.']
 },
 {
  title:'The countermand', place:'Brick shrine', site:'Signal slate', at:[0,1.3,-4.94],
  opening:'The plunderers still have a copy of the writ. At the shrine I found the order in which we must send our answers.',
  ask:[['Where is the token?', 'The slate at the shrine. Read it left to right. Name the false seal’s flaw, the very last beat and the safe path, each when its symbol appears.', 'Token key'],
       ['Who lights the signal?', 'I do. Both lamps must stay lit until the runners are home.', 'Twin lamps']],
  find:[['Three emblems','A seal, a gong and a route arrow, in that order.'],['Two lamps','Both lamps are intact and filled with oil.']],
  proof:[0,2],request:'I can revoke the order for every gate. Show me the token and the courier’s instructions.',
  prompt:'Reconstruct the three replies from the earlier cases. Consult the evidence below.',
  options:['Path A','Lower notch','Long','Path B','Upper notch','Short','Path C'],answer:[4,2,3],
  miss:'Use the notch on the false writ, the last beat of the watch tally and the road by the shrine.',
  success:'The last cache is safe. Jaya waits with the countermand. Once it leaves the court, the gates will close for good.',
  lead:['wisdom',12,'MS Add.1643','157v','Use the Nepal copy of the Perfection of Wisdom. Turn past 157r to see its back on the upper leaf.']
 }
]

// Divide the actual catalogue into five disjoint loads. Five strays must be found in hand.
export function rescuePlan(records){
 const strays=chapters.map(c=>c.lead[0]),ids=records.map(r=>r.id)
 if(new Set(ids).size!==ids.length||strays.some(id=>!ids.includes(id)))throw Error('Invalid rescue manifest')
 const pool=ids.filter(id=>!strays.includes(id))
 return chapters.map((_,i)=>pool.slice(Math.floor(i*pool.length/5),Math.floor((i+1)*pool.length/5)))
}
export const newCase=()=>({stage:0,notes:[],proven:false,damage:0,losses:[0,0,0,0,0],found:[],sent:false})
export const lost=s=>s.damage>70
export const over=s=>lost(s)||s.sent
export const outstanding=s=>chapters.map((_,i)=>i).filter(i=>i<=s.stage&&!s.found.includes(i))
export function manifest(s,plan){
 const rescued=s.found.map(i=>chapters[i].lead[0]),missing=[]
 plan.forEach((load,i)=>{
  if(i<s.stage)rescued.push(...load.slice(s.losses[i]))
  missing.push(...load.slice(0,s.losses[i]))
 })
 return {rescued,missing}
}
export function restoreCase(s,plan){
 const list=(a,n)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<n)
 if(!s||!Number.isInteger(s.stage)||s.stage<0||s.stage>5||!Number.isInteger(s.damage)||s.damage<0||s.damage>80||
   !list(s.notes,4)||!list(s.found,Math.min(5,s.stage+1))||!Array.isArray(s.losses)||s.losses.length!==5||
   s.losses.some((v,i)=>!Number.isInteger(v)||v<0||v>plan[i].length||(i>s.stage&&v))||
   typeof s.proven!=='boolean'||typeof s.sent!=='boolean'||(s.sent&&s.stage!==5)||
   (s.stage===5&&(lost(s)||s.notes.length))||
   (s.proven&&!chapters[s.stage]?.proof.every(i=>s.notes.includes(i))))return null
 return s
}
export function solve(s,plan,action,value){
 if(over(s))return
 const c=chapters[s.stage]
 if(action==='recover'&&outstanding(s).includes(value)){s.found.push(value);return 'found'}
 if(!c){if(action==='send'){s.sent=true;return 'won'}return}
 if(action==='note'&&Number.isInteger(value)&&value>=0&&value<4&&!s.notes.includes(value)){
  s.notes.push(value);return 'collected'
 }
 if(action==='submit'&&!s.proven&&value.length===2&&new Set(value).size===2&&value.every(i=>s.notes.includes(i))){
  if(c.proof.every(i=>value.includes(i))){s.proven=true;return 'accepted'}
  s.damage+=5;return lost(s)?'lost':'rejected'
 }
 if(action==='act'&&s.proven&&value.length===c.answer.length&&value.every(i=>c.options[i])){
  if(!value.every((v,i)=>v===c.answer[i])){
   s.damage+=10;s.losses[s.stage]=Math.min(plan[s.stage].length,s.losses[s.stage]+3)
   return lost(s)?'lost':'wrong'
  }
  s.stage++;s.notes=[];s.proven=false;return 'cleared'
 }
}
