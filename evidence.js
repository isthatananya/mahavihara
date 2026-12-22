// Fictional clues for The False Order. The ink and wax are drawn here, separately
// from the library's photographed folios. Each half has a full-size tap target.
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const circle=(x,y,r,ink='none',attrs='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'" '+attrs+'/>'
const path=(d,ink='none',attrs='')=>'<path d="'+d+'" fill="'+ink+'" '+attrs+'/>'
const group=(at,body,attrs='')=>'<g transform="'+at+'" '+attrs+'>'+body+'</g>'
const label=(x,y,text,fill,size)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="'+size+'" fill="'+fill+'" stroke="none">'+text+'</text>'
const paper='#f8dfa5',red='#942e21',ink='#48291e'
const tones={
  wax:['#ce5840','#9f2321','#5b1419'],
  silk:['#db5841','#b12c1c','#611819'],
  wood:['#dda253','#b26b32','#69371f'],
  bronze:['#ffe395','#c18035','#794321'],
  slate:['#52706b','#324d47','#1b322d'],
  peacock:['#54b9dc','#126292','#102b58'],
  flame:['#fffdeb','#ffd764','#f0701b']
}
function surface(id){
 const ramps=Object.entries(tones).map(([name,[a,b,c]])=>
  '<linearGradient id="'+id+name+'" x2="28%" y2="100%"><stop stop-color="'+a+'"/><stop offset=".5" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')
 return '<defs>'+ramps+
  '<radialGradient id="'+id+'paper" r="72%"><stop stop-color="#f9e6b6"/><stop offset=".73" stop-color="#efd2a0"/><stop offset="1" stop-color="#bd8b55"/></radialGradient>'+
  '<filter id="'+id+'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".63" numOctaves="2" stitchTiles="stitch"/></filter>'+
  '</defs>'
}
function border(id,split){
 const corner=path('M0 19V0H19M0 7L7 0M4 15Q4 4 15 4Q15 15 4 15Z',ink)+circle(9,9,2,paper)
 return '<rect width="500" height="205" fill="url(#'+id+'paper)"/>'+
  '<g stroke="#683c23" stroke-width=".8" opacity=".73"><rect x="6" y="6" width="488" height="193" fill="none"/>'+
  group('translate(6 6)',corner)+group('translate(494 6) scale(-1 1)',corner)+group('translate(6 199) scale(1 -1)',corner)+group('translate(494 199) scale(-1 -1)',corner)+
  group('translate('+split+' 102)',path('M0 -89V-11M0 11V90','none','stroke-dasharray="1 3"')+path('M0 -7L3 0L0 7L-3 0Z',red))+'</g>'
}
function lotus(){
 return '<g fill="none" stroke-width="2.6">'+
  path('M0 16C-16 7 -15 -10 0 -32C15 -10 16 7 0 16Z')+
  repeat(2,i=>group('scale('+(i?1:-1)+' 1)',
   path('M0 16Q-24 16 -30 -18Q-16 -16 -11 -6M0 16Q-27 23 -41 -3L-25 -1M0 24Q-20 27 -31 15L-17 14')))+
  path('M0 12V-14M-14 30H14')+'</g>'
}
function seal(fill){
 const rim='M-14 -65L0 -35L16 -66Q37 -64 52 -45L55 -39Q72 -25 67 -4Q73 10 58 34Q56 47 39 55L31 60Q11 71 -9 67Q-28 65 -43 53L-51 48Q-63 40 -62 28Q-74 13 -67 -9L-67 -24Q-59 -41 -45 -49Q-39 -62 -14 -65Z'
 return group('translate(124 103) rotate(-4)',
  path(rim,'#4b1717','transform="translate(1 5)"')+path(rim,fill('wax'))+
  path('M-57 25Q-65 -8 -56 -27M-48 -40Q-34 -57 -18 -59L-8 -37M22 -58Q42 -53 52 -32M-44 44Q-16 75 24 58','none','stroke="#f49462" stroke-width="2.5"')+
  path('M-14 -53A55 55 0 1 0 14 -53','none','stroke="#621113" stroke-width="5"')+
  path('M-14 -53A55 55 0 1 0 14 -53','none','stroke="#ef8658" stroke-width="1.5"')+
  repeat(37,i=>group('rotate('+(20+i*8.9)+')',circle(0,-49,1.55,'#ef9566','stroke="none"')))+
  group('translate(0 6)',lotus(),'stroke="#59111a"')+group('translate(0 4)',lotus(),'stroke="#f4aa6f"'))
}
function writ(fill){
 const tie='M-98 0Q-44 3 0 0T98 0M0 -49Q-5 -26 0 0T0 49M0 0C-59 -70 -65 -11 -1 1C60 -60 63 -5 0 0M0 0Q-23 28 -33 66M0 0Q9 23 46 39'
 return group('translate(373 104) rotate(-9)',
  path('M-99 -48L96 -48L100 49L-96 49Z','#71452a','transform="translate(1 4)"')+
  path('M-99 -48L96 -48L100 49L-96 49Z','#ffedbd')+
  path('M-96 49L0 -11L100 49Z','#efd09a')+path('M-99 -48L-8 16L7 15L96 -48Z','#bc8655')+
  path('M-99 -48L-6 9L5 10L96 -48Z','#fae1aa')+
  path('M-84 -43L-4 4H3L80 -43ZM-76 -39H75','none','stroke="#a5643c" stroke-width="1"')+
  repeat(4,i=>path('M-88 '+(26+i*4)+'l25 -14M89 '+(26+i*4)+'l-25 -14','none','stroke="#b2764d" stroke-width="1"'))+
  path(tie,'none','stroke="#6c301c" stroke-width="9"')+path(tie,'none','stroke="#b52419" stroke-width="6"')+
  path(tie,'none','stroke="#ef854f" stroke-width="4" stroke-dasharray="1 5"')+
  circle(0,0,9,fill('silk'))+path('M-7 1L4 -7M-2 7L7 -2','none','stroke="#ffab75"')+
  path('M-37 63L-30 65L-32 78L-39 76ZM44 42L49 35L62 39L56 48Z',fill('silk')))
}
function feather(){
 const vane='M-55 0Q-35 -31 -3 -27L-14 -20L5 -27Q42 -32 100 0Q68 29 29 29L-4 21L8 28Q-38 18 -55 0Z'
 return group('translate(128 106) rotate(-37)',
  path('M-105 1Q-8 -15 98 0','none','stroke="#774621" stroke-width="4"')+path(vane,'#f7edcf')+
  path('M-55 0Q-15 2 100 0Q68 29 29 29L-4 21L8 28Q-38 18 -55 0Z','#be874d')+
  repeat(21,i=>{
   const x=-46+i*6,h=Math.round(20*Math.sin(Math.PI*(i+2)/23)+1)
   return path('M'+x+' 0q10 -5 19 -'+h+'M'+x+' 1q9 6 20 '+h,'none','stroke-width="'+(i%4===3?'1.6':'.7')+'"')
  })+
  path('M-88 0Q-22 -2 85 0','none','stroke="#fff1c9" stroke-width="2.5"')+
  path('M-103 2L-85 -4L-84 2Z',ink)+path('M-54 1Q-45 -4 -55 -13M-51 2Q-48 10 -61 10M-56 5Q-60 8 -63 7')+
  circle(-110,3,4,ink)+circle(-101,12,1.6,ink)+circle(-90,10,1,ink))
}
function tally(fill){
 const tablet='M-91 -39Q-95 -26 -93 -10L-92 41L89 39L96 30L93 -42Z'
 return group('translate(374 106) rotate(-4)',path(tablet,'#61341f','transform="translate(0 5)"')+
  path(tablet,fill('wood'))+path('M-84 -31L86 -34L87 30L-84 32Z','#e8b56e')+
  repeat(14,i=>path('M'+(-89+i%5*5)+' '+(i*5-33)+'q52 -4 86 -2l'+(62+i%6*4)+' -1','none','opacity=".33" stroke-width=".9"'))+
  path('M-80 -26L81 -29M-80 26L82 25','none','stroke="#622c19" stroke-width="1"')+
  circle(-56,0,14,'#291c17')+circle(-7,0,14,'#291c17')+path('M27 -5H72V5H27Z','#291c17'))
}
function bundles(fill){
 const bundle=path('M-92 -13L-83 -21H93L90 -13Z','#dda65f')+
  path('M-93 -13H91V17H-93Z',fill('wood'))+
  path('M-92 -7H89V11H-92Z','#f5d98c')+
  repeat(4,i=>path('M-93 '+(i*4-5)+'q34 1 67 0t115 0','none','stroke-width=".8"'))+
  path('M-90 12H88M-89 -11H89','none','stroke="#eaa157" stroke-width="1.3"')+
  repeat(2,i=>group('translate('+(i?-51:43)+' 0)',
   path('M-10 -14L-4 -21H14L10 -14V18H-10Z',fill('peacock'))+
   path('M-7 16V-13L-2 -20M7 16V-13L11 -20M-9 -8L9 -8M-9 10H9','none','stroke="#a4eae7" stroke-width="1"')+
   path('M0 -5L5 0L0 6L-5 0Z','#9ed6d8','stroke="#073756" stroke-width="1"')))
 return group('translate(126 103) rotate(-3)',group('translate(-4 47)',bundle)+
  group('translate(2 2) rotate(1)',bundle)+group('translate(-3 -43)',bundle))
}
function key(fill){
 return group('translate(371 105) rotate(26)',
  circle(-69,0,28,'none','stroke-width="8"')+circle(-69,0,28,'none','stroke="#cb9756" stroke-width="4"')+
  path('M-18 -8H95V30H79V18H70V30H55V8H-18Z',fill('bronze'))+
  circle(-27,0,29,fill('bronze'))+circle(-27,0,21,'#744021')+circle(-27,0,18,'#eed29f')+
  path('M-66 -28A28 28 0 0 1 -41 8','none','stroke-width="8"')+
  path('M-66 -28A28 28 0 0 1 -41 8','none','stroke="#fec777" stroke-width="4"')+
  path('M-88 16A24 24 0 0 1 -86 -17M-28 -24A24 24 0 0 1 -6 -9M2 -4H88','none','stroke="#ffe8a5" stroke-width="2"')+
  repeat(3,i=>path('M'+(i*9+2)+' -11h5v22h-5Z',fill('bronze')))+
  path('M62 11V26M87 11V26M55 9H95','none','stroke-width="1.4"'))
}
function wheel(fill){
 return group('translate(106 105) rotate(-13)',
  repeat(7,i=>group('rotate('+(i*45+45)+')',path('M-4 2L-6 -57H6L4 2Z',fill('wood'))+
    path('M-2 -14L-3 -52','none','stroke="#f9c27f" stroke-width="1"')))+
  path('M-20 -65A68 68 0 1 0 23 -64L22 -56L16 -58L20 -48A52 52 0 1 1 -14 -50L-21 -53L-16 -58Z',fill('wood'))+
  path('M-25 -54A60 60 0 1 0 28 -53M-29 -54A62 62 0 1 0 33 -53','none','stroke="#df9753" stroke-width="1"')+
  repeat(7,i=>group('rotate('+(i*45+45)+')',circle(0,-60,3,fill('bronze'))))+
  path('M-10 -63L-7 -54L0 -70ZM6 -49L9 -65L14 -54Z','#b7803e')+
  circle(0,0,18,fill('wood'))+circle(0,0,13,fill('bronze'))+circle(0,0,7,ink))
}
function map(fill){
 const cross=path('M-23 -19L23 19M-23 19L23 -19','none','stroke="#fae1b6" stroke-width="8"')+
   path('M-23 -19L23 19M-23 19L23 -19','none','stroke="#af2419" stroke-width="5.5"')
 const waves=repeat(3,i=>path('M-32 '+(-12+i*11)+'q7 -9 15 0t15 0t15 0t15 0','none','stroke="#225260" stroke-width="3"'))
 const gate=path('M-27 17V-17H27V17M-30 -18H30M-30 -24H30','none','stroke-width="4"')+
   repeat(7,i=>path('M'+(i*7-21)+' -15V17','none','stroke-width="3"'))
 const shrine=path('M-41 21V13H-35V6H-30V-6H-23V-20H-15V-30H-5L0 -41L5 -30H15V-20H23V-6H30V6H35V13H41V21Z',fill('wood'))+
   path('M-34 13H34M-31 6H31M-23 -6H23M-23 -13H23M-15 -20H15M-15 -26H15M-12 6V13M8 6V13M-22 14V21M0 14V21M22 14V21M-22 -6V6M22 -6V6M-11 -19V-13M12 -19V-13M0 -13V-6','none','stroke-width="1.2"')+
   path('M-8 6V2Q-8 -5 0 -5T8 2V6Z',ink)
 const tracks='M264 103L280 48Q283 36 312 36H402M264 103H308Q319 103 322 124Q324 139 345 139H407Q422 139 425 123T462 104M264 103L282 157Q287 169 302 169H402'
 return path(tracks,'none','stroke-width="6"')+path(tracks,'none','stroke="#f8d191" stroke-width="2.5" stroke-dasharray="4 5"')+
  group('translate(430 36)',waves+cross)+group('translate(430 169)',gate+cross)+
  group('translate(373 104)',shrine)+path('M456 96L469 104L456 112Z',ink)+
  repeat(3,i=>group('translate('+(i===1?295:318)+' '+[36,103,169][i]+')',
   circle(0,0,15,paper)+label(0,7,'ABC'[i],ink,20)))+
  circle(264,103,7,paper)+circle(264,103,3,ink)
}
function slate(fill){
 const gong=path('M-24 22V-18H24V22M-31 -21H31M-31 23H-17M17 23H31M0 -17V-13')+
  circle(0,3,16)+circle(0,3,6)+path('M-29 -24L-32 -27M29 -24L32 -27')
 const trail=path('M-20 20H7Q22 20 22 10T7 0H-4Q-20 0 -20 -10T-3 -20H17M7 -29L18 -20L7 -11')+circle(-23,20,4)
 return group('translate(166 105) rotate(-3)',
  path('M-134 -56L125 -57L134 -46V56H-129L-135 48Z','#532e22','transform="translate(1 5)"')+
  path('M-134 -56L125 -57L134 -46V56H-129L-135 48Z',fill('wood'))+
  path('M-127 -48H120L126 -40V48H-123L-127 44Z',fill('slate'))+
  path('M-117 38H117M-117 -39H117','none','stroke="#f8d594" stroke-width="1" opacity=".65"')+
  group('translate(0 1)',group('translate(-86 0) scale(.78)',lotus(),'stroke-width="4"')+
   gong+group('translate(87 0)',trail)+path('M-52 0H-37L-42 -5M-37 0L-42 5M37 0H52L47 -5M52 0L47 5'),
   'stroke="#fff3cd" stroke-width="3.5"'))
}
function lamps(fill){
 const lamp=path('M-16 18Q-4 10 -5 1H5Q4 10 16 18Z',fill('bronze'))+
  path('M-35 -20L31 -17Q29 -7 13 1Q1 8 -17 -1Q-30 -6 -35 -20Z',fill('wood'))+
  path('M-35 -20Q-9 -33 31 -17Q11 -6 -35 -20Z','#672d16')+
  path('M-31 -20L-20 -17M-19 18H20M-21 22H21M-22 -12Q0 1 20 -9','none','stroke-width="3"')+
  path('M-31 -23Q-47 -33 -28 -62Q-30 -50 -21 -39Q-14 -28 -31 -23Z',fill('flame'))+
  path('M-30 -27Q-33 -36 -29 -41L-25 -31Z','#fff5b8','stroke="none"')
 return group('translate(411 90)',lamp)+group('translate(420 151) scale(-1 1)',lamp)
}
const plates=[
 ['A lotus seal with a V missing at its top. A red cord tied around a folded order.',250,seal,writ],
 ['A feather quill and a wooden tally marked with two solid dots followed by one line.',250,feather,tally],
 ['Three bundles, each wrapped with two blue bands. A bronze key on a ring.',250,bundles,key],
 ['A broken wheel. On the plan, A ends in crossed-out waves, B curves around a brick shrine and C ends at crossed-out bars.',205,wheel,map],
 ['A slate with three marks in order. A lotus seal, a hanging gong, a route with an arrow. Two lit lamps.',325,slate,lamps]
]

export function exhibit(stage){
 const [title,split,left,right]=plates[stage],id='case'+stage+'-'
 const fill=tone=>'url(#'+id+tone+')'
 const spot=(value,x,w,art)=>'<g data-case="inspect" data-value="'+value+'" style="cursor:pointer">'+
  '<rect x="'+x+'" width="'+w+'" height="205" fill="transparent"/>'+
  art(fill)+group('translate('+(x+28)+' 29)',circle(0,0,13,red,'stroke="#fbe3a4"')+label(0,6,value+1,'#fff2cc',17))+
  '</g>'
 return '<svg class="case-exhibit" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 205" width="100%" role="img" aria-label="'+title+'" style="display:block;height:auto;user-select:none">'+
  '<title>'+title+'</title>'+surface(id)+border(id,split)+
  '<g stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+
  spot(0,0,split,left)+spot(1,split,500-split,right)+'</g>'+
  '<rect width="500" height="205" filter="'+fill('grain')+'" opacity=".24" pointer-events="none" style="mix-blend-mode:multiply"/></svg>'
}
