/* ================= Contenitore: passaggio tra i giochi ================= */
const GAMES = [zip,popit,carota];
let idx = 0, old = null, slide = 1, dir = 1;
try{ idx = clamp(parseInt(localStorage.getItem('gioco'))||0,0,GAMES.length-1); }catch(e){}
if(['#cucina','#tavola','#pannolino','#sporco','#bagnetto','#pulito','#passeggiata','#vesti','#strada','#nanna'].includes(location.hash)) idx = GAMES.indexOf(carota);   // scorciatoia per provare subito una scena della storia
cur = GAMES[idx];
function resize(){
  const d = Math.min(devicePixelRatio||1,2);
  W = innerWidth; H = innerHeight; cx = W/2;
  cv.width = W*d; cv.height = H*d; g.setTransform(d,0,0,d,0,0);
  U = clamp(Math.min(W,H)*.2,70,130);
  side_ = W>=700&&H>=500 ? 104 : 68;
  for(const q of GAMES) q.resize();
}
addEventListener('resize',resize); resize();
function go(d){
  if(slide<.6) return;
  wake(); old = cur; dir = d; slide = 0; bits = []; rings = [];
  idx = (idx+d+GAMES.length)%GAMES.length; cur = GAMES[idx]; cur.enter();
  try{ localStorage.setItem('gioco',idx); }catch(e){}
  hiss(900,0,.18,.35,.8); note(d>0?[330,660]:[660,330],0,.2,.22); buzz(12);
}
for(const [id,d] of [['prev',-1],['next',1]]){
  const b = document.getElementById(id); let at = -1e4;
  // al tocco, senza aspettare il click: i bimbi spesso trascinano il dito
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); at = performance.now(); go(d); });
  b.addEventListener('pointerup',wake); b.addEventListener('touchend',wake);
  b.addEventListener('click',()=>{ if(performance.now()-at>1200) go(d); });
}
const down = new Set();
cv.addEventListener('pointerdown',e=>{
  e.preventDefault(); wake(); if(slide<.6) return;
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  down.add(e.pointerId); cur.down(e.pointerId,e.clientX,e.clientY);
});
cv.addEventListener('pointermove',e=>{ if(down.has(e.pointerId)&&slide>=.6) cur.move(e.pointerId,e.clientX,e.clientY); });
const drop = e=>{ wake(); if(down.delete(e.pointerId)) cur.up(e.pointerId); };
for(const n of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(n,drop);
for(const n of ['touchstart','touchmove','gesturestart','dblclick','contextmenu']) document.addEventListener(n,e=>{ if(e.target===cv||n==='contextmenu') e.preventDefault(); },{passive:false});
cv.addEventListener('touchend',wake);
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ e.preventDefault(); return go(e.key==='ArrowLeft'?-1:1); }
  if(['ArrowUp','ArrowDown',' '].includes(e.key)&&e.target.tagName!=='BUTTON'){ e.preventDefault(); wake(); cur.key(e.key); }
});
function page(q,x){ g.save(); g.translate(x,0); g.beginPath(); g.rect(0,0,W,H); g.clip(); q.draw(); g.restore(); }
let last = performance.now();
function frame(now){
  const dt = clamp((now-last)/1000,.001,.034); last = now; time += dt;
  cur.update(dt);
  for(const b of bits){ b.vy += H*1.5*dt; b.vx *= Math.exp(-dt); b.x += b.vx*dt; b.y += b.vy*dt; b.a += b.va*dt; b.life -= dt; }
  bits = bits.filter(b=>b.life>0&&b.y<H+50);
  for(const r of rings) r.t += dt*1.8; rings = rings.filter(r=>r.t<1);
  if(slide<1){
    slide = Math.min(1,slide+dt/(calm?.01:.5));
    const e = 1-Math.pow(1-slide,3);
    page(old,-dir*W*e); page(cur,dir*W*(1-e));
  } else cur.draw();
  for(const r of rings){ g.globalAlpha=(1-r.t)*.7; g.strokeStyle='#fff'; g.lineWidth=U*.12*(1-r.t)+1; g.beginPath(); g.arc(r.x,r.y,U*(.2+r.t*.7),0,TAU); g.stroke(); }
  for(const b of bits){ g.globalAlpha=Math.min(1,b.life*2); g.save(); g.translate(b.x,b.y); g.rotate(b.a); g.scale(1,.55+.45*Math.abs(Math.cos(b.a*1.3))); dot(0,0,b.r,b.c); dot(-b.r*.3,0,b.r*.14,'rgba(0,0,0,.3)'); dot(b.r*.3,0,b.r*.14,'rgba(0,0,0,.3)'); g.restore(); }
  g.globalAlpha=1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Schermo intero: pressione lunga, per i grandi */
const fs = document.getElementById('fs'); let hold = 0;
const installata = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;
if(document.fullscreenEnabled&&!installata){
  fs.hidden = false;
  fs.addEventListener('pointerdown',()=>{ hold = performance.now(); });
  fs.addEventListener('click',e=>{ if(e.detail===0||performance.now()-hold>600) (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{}); });
}

/* Funziona anche senza internet */
if('serviceWorker' in navigator) addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
