// Generated in the browser. No samples or network requests.
let ac, master, room, noise, enabled = false, sleep, birdTime, bellTime, foot = 0;
const random = (a,b) => a+Math.random()*(b-a);
function level(dest,value) {
  const g=ac.createGain();
  g.gain.value=value;
  g.connect(dest);
  return g;
}
function modulate(param,hz,depth) {
  const source=ac.createOscillator();
  source.frequency.value=hz;
  source.connect(level(param,depth));
  source.start();
}
function channel(dest,pan) {
  if(!ac.createStereoPanner) return dest;
  const p=ac.createStereoPanner();
  p.pan.value=pan;p.connect(dest);
  return p;
}
function filtered(dest,frequency,width) {
  const band=ac.createBiquadFilter();
  band.type='bandpass';band.frequency.value=frequency;band.Q.value=width;band.connect(dest);
  const src=ac.createBufferSource();
  src.buffer=noise;src.loop=true;src.connect(band);
  return {src,band};
}
function initialise() {
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context) return false;
  ac=new Context();
  master=level(ac.destination,0);
  room=level(master,1);
  // Subdued wall reflections around a small open court.
  for(const [pan,delay] of [[-.58,.111],[.64,.172]]){
    const echo=ac.createDelay();echo.delayTime.value=delay;
    const cut=ac.createBiquadFilter();cut.frequency.value=1950;
    room.connect(echo);echo.connect(cut);
    cut.connect(level(channel(master,pan),.18));
    cut.connect(level(echo,.22));
  }
  noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
  const wave=noise.getChannelData(0);
  for(let i=0;i<wave.length;i++)wave[i]=random(-1,1);
  for(const [freq,lfo,vol,pan] of [[225,.057,.067,-.2],[550,.093,.032,.5],[2400,.135,.011,-.64]]){
    const g=level(channel(master,pan),vol);
    const {src,band}=filtered(g,freq,.94);
    modulate(g.gain,lfo,vol*.62);
    modulate(band.frequency,lfo*.71,freq*.43);
    src.start(0,random(0,5));
  }
  for(const [freq,lfo,vol,pan] of [[110,.031,.023,-.25],[110.31,.023,.014,.27],[165,.058,.011,.3],[220.27,.074,.006,-.22],[330,.102,.003,0]]){
    const tone=ac.createOscillator();
    const g=level(channel(master,pan),vol);
    tone.frequency.value=freq;
    modulate(g.gain,lfo,vol*.48);
    tone.connect(g);tone.start();
  }
  document.addEventListener('visibilitychange',sync);
  return true;
}
function envelope(dest,t,v,a,d){
  const g=level(dest,0);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(v,t+a);
  g.gain.exponentialRampToValueAtTime(.00001,t+d);
  return g;
}
function note(dest,t,f,v,d,a=.008,to=f) {
  const osc=ac.createOscillator();
  osc.frequency.setValueAtTime(f,t);
  if(to!==f)osc.frequency.exponentialRampToValueAtTime(to,t+d*.78);
  osc.connect(envelope(dest,t,v,a,d));osc.start(t);osc.stop(t+d+.01);
}
function chime(t,f,v,d,pan=0){
  const p=channel(room,pan);
  for(const [ratio,gain,len] of [[1,1,1],[1.003,.37,.83],[2.016,.24,.58],[2.714,.09,.26],[4.08,.055,.15]]){
    note(p,t,f*ratio,v*gain,d*len,.012);
  }
}
function rustle(t,f,to,v,d,pan) {
  const {src,band}=filtered(envelope(channel(master,pan),t,v,d*.18,d),f,.76);
  band.frequency.setValueAtTime(f,t);
  band.frequency.exponentialRampToValueAtTime(to,t+d);
  src.start(t,random(0,4));src.stop(t+d+.01);
}
function birds(){
  if(!enabled||document.hidden)return;
  const t=ac.currentTime, p=channel(room,random(-.88,.88)), f=random(1160,2090);
  for(let i=0,n=Math.floor(random(2,5));i<n;i++){
    const start=t+i*.265, h=f*random(.94,1.06);
    note(p,start,h,.010,.175,.058,h*1.33);
    note(p,start+.094,h*1.22,.006,.11,.027,h*.89);
  }
  birdTime=setTimeout(birds,random(6600,17000));
}
function distantBells(){
  if(!enabled||document.hidden)return;
  chime(ac.currentTime,random(0,1)<.5?220:329.63,.025,5,random(-.75,.75));
  bellTime=setTimeout(distantBells,random(24500,49000));
}
function sync(){
  clearTimeout(birdTime);clearTimeout(bellTime);clearTimeout(sleep);
  const on=enabled&&!document.hidden;
  const t=ac.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(on?.66:0,t,on?.20:.026);
  if(on){
    ac.resume().catch(()=>{});
    birdTime=setTimeout(birds,random(1200,3500));
    bellTime=setTimeout(distantBells,random(9200,16000));
  }else{
    sleep=setTimeout(()=>ac.suspend().catch(()=>{}),175);
  }
}
export function enableAudio(on){
  if(!ac&&!on)return false;
  if(!ac){try{if(!initialise())return false;}catch{return false;}}
  enabled=!!on;sync();return enabled;
}
export function playCue(name){
  if(!enabled||!ac||document.hidden)return;
  const t=ac.currentTime+.005;
  if(name==='longBeat'||name==='shortBeat'){
    const duration=name==='longBeat'?1.35:.24;
    chime(t,238,.095,duration);
    note(room,t,115,.065,.17,.005,72);
  }
  if(name==='open')chime(t,440,.069,1.4);
  if(name==='page'){
    rustle(t,900,2700,.086,.165,-.22);
    rustle(t+.06,2300,570,.058,.26,.22);
  }
  if(name==='seal'||name==='final'){
    const notes=name==='seal'?[440,659.25,880]:[220,330,440,554.37,659.25,880,1108.73];
    notes.forEach((f,i)=>chime(t+.142*i,f,.076/(1+.12*i),name==='seal'?1.75:3.35,Math.sin(i)*.32));
  }
  if(name==='wrong'){
    note(room,t,277,.075,.33,.006,218);
    note(room,t+.089,196,.067,.43,.011,164);
  }
  if(name==='step'&&t>foot){
    foot=t+.17;
    const pan=random(-.25,.25);
    note(master,t,random(108,151),.069,.145,.009,64);
    rustle(t,349,160,.113,.16,pan);
    rustle(t+.04,1350,460,.039,.134,pan);
  }
}
