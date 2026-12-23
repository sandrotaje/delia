/* ================= Valori da regolare ================= */
const FABRICS = [
  {base:'#e8436e', dot:'#f9809d', dark:'#b92750', inside:'#3b1d5e', stripe:'#4b2a73', metal:'#ffd23f', metalD:'#e0a010'},
  {base:'#12a5a0', dot:'#58cdc2', dark:'#0a7a7b', inside:'#0c3b5c', stripe:'#134b70', metal:'#ff9a4d', metalD:'#d96a1d'},
  {base:'#ff8b2c', dot:'#ffb468', dark:'#d5640c', inside:'#7a1f4b', stripe:'#8e2c5b', metal:'#6fd6ff', metalD:'#2b9fd0'},
  {base:'#3c6df0', dot:'#7d9fff', dark:'#254bbd', inside:'#1d2469', stripe:'#29317f', metal:'#ffd23f', metalD:'#e0a010'},
];
const THINGS = ['palla','palloncino','sole','gatto'];
const HINT_AFTER = 3.5;   // secondi di pausa prima del suggerimento
const VOLUME = 0.6;

/* ================= Parti comuni ================= */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TAU = Math.PI*2, clamp = (v,a,b)=>Math.max(a,Math.min(b,v)), mix = (a,b,t)=>a+(b-a)*t;
const mixc = (a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(clamp(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t),0,255))).join()+')';
// molla: restituisce [posizione, velocità]
const spring = (x,v,k,c,dt,to=0)=>{ v += ((to-x)*k-v*c)*dt; return [x+v*dt,v]; };
let W,H,cx,U,side_,cur;      // side_ = spazio riservato alle frecce
let time = 0, bits = [], rings = [];
const ring = (x,y)=>{ rings.push({x,y,t:0}); if(rings.length>8) rings.shift(); };
/* ---------- Suono ---------- */
let ac, out, noise;
function wake(){
  try{
    if(!ac){
      ac = new (window.AudioContext||window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      out = ac.createGain(); out.gain.value = VOLUME; out.connect(comp); comp.connect(ac.destination);
      noise = ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);
      const n = noise.getChannelData(0); for(let i=0;i<n.length;i++) n[i]=Math.random()*2-1;
    }
    if(ac.state!=='running') ac.resume().catch(()=>{});
  }catch(e){}
}
const ready = ()=>ac && ac.state==='running';
function note(freqs,when,dur,vol,type='sine'){
  if(!ready()) return;
  const t = ac.currentTime+when, a = ac.createOscillator(), v = ac.createGain();
  a.type = type; a.frequency.setValueAtTime(freqs[0],t);
  freqs.slice(1).forEach((f,i)=>a.frequency.exponentialRampToValueAtTime(f,t+dur*(i+1)/(freqs.length-1)));
  v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(vol,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+dur);
  a.connect(v); v.connect(out); a.start(t); a.stop(t+dur+.02);
}
function hiss(freq,when,dur,vol,q=2){
  if(!ready()) return;
  const t = ac.currentTime+when, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  s.buffer = noise; f.type='bandpass'; f.frequency.value=freq; f.Q.value=q;
  v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(v); v.connect(out); s.start(t,Math.random()*.08,dur+.02);
}
const vary = ()=>.94+Math.random()*.12;
const buzz = p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

function confetti(x,y,n,colors){
  if(calm) return;
  for(let i=0;i<n;i++){
    const a = -Math.PI/2+(Math.random()-.5)*2.4, s = H*(.45+Math.random()*.6);
    bits.push({x,y,vx:Math.cos(a)*s*.7,vy:Math.sin(a)*s,r:U*(.07+Math.random()*.09),c:colors[i%colors.length],a:Math.random()*TAU,va:(Math.random()-.5)*9,life:1.7});
  }
}
function speak(n){
  const k = vary();
  if(n==='palla'){ note([170*k,330*k,150*k],0,.28,.45); note([330*k,170*k],.32,.16,.25); }
  if(n==='palloncino'){ note([260*k,720*k],0,.5,.22); }
  if(n==='sole'){ [659,880,1109].forEach((f,i)=>note([f*k],i*.08,.7,.15)); }
  if(n==='gatto'){ note([480*k,820*k,700*k,430*k],0,.5,.2,'triangle'); }
  if(n==='stella'){ [1175,1568,2093].forEach((f,i)=>note([f*k],i*.07,.35,.12)); }
  if(n==='fiore'){ note([330*k,660*k],0,.3,.25,'triangle'); note([880*k],.25,.3,.12); }
  if(n==='macchina'){ for(const d of [0,.2]){ note([392*k],d,.13,.14,'triangle'); note([494*k],d,.13,.14,'triangle'); } }
}
function box(x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }
function dot(x,y,r,c){ g.fillStyle=c; g.beginPath(); g.arc(x,y,Math.max(0,r),0,TAU); g.fill(); }

function star(x,y,r,c){
  g.fillStyle=c; g.strokeStyle=c; g.lineWidth=r*.22; g.lineJoin='round'; g.beginPath();
  for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, q=(i%2?.5:.9)*r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); }
  g.closePath(); g.fill(); g.stroke();
}
function face(r,happy,c='#33203f'){
  g.strokeStyle=c; g.lineWidth=r*.07; g.lineCap='round';
  const blink = time%3.7<.13;
  for(const x of [-.3,.3]){
    if(happy||blink){ g.beginPath(); g.arc(x*r,happy?0:-.05*r,r*.12,happy?Math.PI:0,happy?TAU:Math.PI); g.stroke(); }
    else { g.fillStyle=c; g.beginPath(); g.ellipse(x*r,-.05*r,r*.09,r*.13,0,0,TAU); g.fill(); dot(x*r+r*.03,-r*.1,r*.035,'#fff'); }
    g.globalAlpha=.55; dot(x*r*1.75,r*.17,r*.11,'#ff7d8e'); g.globalAlpha=1;
  }
  g.beginPath(); g.arc(0,r*.12,r*.2,.15*Math.PI,.85*Math.PI); if(happy){ g.closePath(); g.fillStyle='#b3263f'; g.fill(); } g.stroke();
}
function drawThing(n,x,y,r,pop,poke,happy,live){
  if(pop<.01) return;
  const m = calm?0:1;
  g.save(); g.translate(x,y);
  if(n==='palla'){
    const h = Math.abs(Math.sin(time*(happy?6.5:3)))*live*m, sq = (1-h)*.1*live;
    g.translate(0,r*.18-h*r*.3); g.scale(pop*(1+sq),pop*(1-sq));
    g.save(); g.rotate(Math.sin(time*1.5)*.35*m+(poke<1?poke*TAU:0));
    g.beginPath(); g.arc(0,0,r,0,TAU); g.clip();
    ['#ff5964','#ffffff','#35a7ff','#ffffff','#ffe74c','#ffffff'].forEach((c,i)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(0,0); g.arc(0,0,r,i*TAU/6,(i+1)*TAU/6+.01); g.fill(); });
    dot(0,0,r*.2,'#ff5964'); g.restore();
    g.globalAlpha=.16; g.strokeStyle='#33203f'; g.lineWidth=r*.22; g.beginPath(); g.arc(0,0,r*.89,.1*Math.PI,.75*Math.PI); g.stroke();
    g.globalAlpha=.75; g.fillStyle='#fff'; g.beginPath(); g.ellipse(-r*.45,-r*.5,r*.2,r*.11,-.7,0,TAU); g.fill(); g.globalAlpha=1;
  }
  if(n==='palloncino'){
    g.rotate(Math.sin(time*1.6)*.1*m); g.translate(0,Math.sin(time*2)*r*.07*m);
    g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.moveTo(0,r*pop); g.bezierCurveTo(r*.3,r*1.5,-r*.3,r*1.9,0,r*2.6); g.stroke();
    g.scale(pop*.92,pop);
    g.fillStyle='#c92a3f'; g.beginPath(); g.moveTo(0,r*.9); g.lineTo(-r*.14,r*1.13); g.lineTo(r*.14,r*1.13); g.fill();
    dot(0,0,r,'#ff4d5e'); g.globalAlpha=.7; g.fillStyle='#fff'; g.beginPath(); g.ellipse(-r*.45,-r*.5,r*.15,r*.26,.6,0,TAU); g.fill(); g.globalAlpha=1;
    face(r*.9,happy&&pop>.8);
  }
  if(n==='sole'){
    g.scale(pop,pop);
    g.save(); g.rotate(time*(happy?1.6:.35)*m);
    for(let i=0;i<12;i++){ g.rotate(TAU/12); const k=1+Math.sin(time*4+i*2)*.06*m+(happy?.12:0); g.fillStyle=i%2?'#ffb01f':'#ffd23f'; box(-r*.1,-r*1.12*k,r*.2,r*.4,r*.1); g.fill(); }
    g.restore(); dot(0,0,r*.74,'#ffd23f'); face(r*.78,happy,'#7a3b10');
  }
  if(n==='gatto'){
    g.translate(0,r*.12); g.rotate(Math.sin(time*(happy?9:1.8))*(happy?.09:.04)*m); g.scale(pop,pop);
    for(const x of [-1,1]){
      g.fillStyle='#f4a259'; g.beginPath(); g.moveTo(x*r*.92,-r*.2); g.quadraticCurveTo(x*r*.98,-r*.95,x*r*.8,-r*1.08); g.quadraticCurveTo(x*r*.5,-r*1,x*r*.2,-r*.7); g.fill();
      g.fillStyle='#ffc3b0'; g.beginPath(); g.moveTo(x*r*.76,-r*.45); g.quadraticCurveTo(x*r*.82,-r*.8,x*r*.74,-r*.86); g.quadraticCurveTo(x*r*.55,-r*.8,x*r*.4,-r*.66); g.fill();
    }
    g.fillStyle='#f4a259'; g.beginPath(); g.ellipse(0,0,r,r*.86,0,0,TAU); g.fill();
    g.strokeStyle='#d47c30'; g.lineWidth=r*.1; g.lineCap='round';
    for(const x of [-.24,0,.24]){ g.beginPath(); g.moveTo(x*r,-r*.72); g.lineTo(x*r*.8,-r*(x?.52:.44)); g.stroke(); }
    g.fillStyle='#fff3e2'; g.beginPath(); g.ellipse(0,r*.3,r*.42,r*.3,0,0,TAU); g.fill();
    face(r,happy); g.fillStyle='#e2596b'; g.beginPath(); g.ellipse(0,r*.12,r*.09,r*.065,0,0,TAU); g.fill();
    g.strokeStyle='#fff'; g.lineWidth=r*.035; for(const x of [-1,1]) for(const d of [0,.13]){ g.beginPath(); g.moveTo(x*r*.62,r*(.3+d)); g.lineTo(x*r*1.05,r*(.24+d*1.6)); g.stroke(); }
  }
  if(n==='stella'){
    g.rotate(Math.sin(time*2)*.12*m+(poke<.7?poke/.7*TAU*m:0)); g.scale(pop,pop);
    star(0,r*.09,r*1.06,'#e0a010'); star(0,0,r*1.06,'#ffd23f'); face(r*.72,happy,'#7a3b10');
  }
  if(n==='fiore'){
    g.rotate(Math.sin(time*1.7)*.08*m); g.scale(pop,pop);
    g.save(); g.rotate(time*(happy?1.2:.15)*m);
    for(let i=0;i<8;i++){ g.rotate(TAU/8); g.fillStyle=i%2?'#ff8fc0':'#ffb3d6'; g.beginPath(); g.ellipse(0,-r*.7,r*.27,r*.36,0,0,TAU); g.fill(); }
    g.restore(); dot(0,0,r*.55,'#ffd23f'); face(r*.58,happy,'#7a3b10');
  }
  if(n==='macchina'){
    g.translate(0,Math.sin(time*(happy?28:9))*r*.02*m); g.scale(pop,pop);
    g.fillStyle='#35a7ff'; g.beginPath(); g.moveTo(-r*.62,-r*.02); g.quadraticCurveTo(-r*.5,-r*.66,-r*.2,-r*.66); g.lineTo(r*.22,-r*.66); g.quadraticCurveTo(r*.45,-r*.6,r*.62,-r*.02); g.fill();
    g.fillStyle='#e2f6ff'; box(-r*.4,-r*.52,r*.36,r*.42,r*.09); g.fill(); box(r*.05,-r*.52,r*.36,r*.42,r*.09); g.fill();
    g.fillStyle='#1f7fd0'; box(-r*1.02,0,r*2.04,r*.5,r*.2); g.fill(); g.fillStyle='#35a7ff'; box(-r*1.02,-r*.1,r*2.04,r*.5,r*.2); g.fill();
    dot(r*.86,r*.1,r*.11,'#ffe74c');
    for(const x of [-.55,.55]){ g.save(); g.translate(x*r,r*.42); g.rotate(time*(happy?14:2)*m); dot(0,0,r*.27,'#33203f'); dot(0,0,r*.13,'#fff'); dot(r*.06,0,r*.04,'#33203f'); g.restore(); }
  }
  g.restore();
}
