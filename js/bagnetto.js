/* ================= Il bagnetto =================
   Tra il pannolino sporco e quello pulito. Fasi: spugna (insaponare) -> doccia (sciacquare) -> asciuga (l'asciugamano col cappuccio).
   Il bebè sta nella vaschetta, coperto dalla schiuma dal petto in giù. */
const bagnetto = (()=>{
  const {testa,manina,ell,PELLE,OMBRA} = bebe;
  const INSAPONA = .8, SCIACQUA = 1.05;    // più alto = più veloce
  // dove si attacca la schiuma, in raggi di testa: [x, y, grandezza]. Cappello, barba, spalle, nasino
  const POSTI = [[-.66,-.7,.27],[-.36,-.86,.31],[0,-.9,.33],[.36,-.86,.31],[.66,-.7,.27],[-.46,-1.14,.29],[-.14,-1.2,.32],[.2,-1.19,.32],[.48,-1.1,.27],[-.24,-1.47,.27],[.08,-1.5,.3],[.32,-1.4,.24],[.02,-1.76,.22],[.16,-1.94,.14],
    [-1.0,.5,.2],[-.84,.75,.26],[-.55,.95,.3],[-.19,1.04,.31],[.19,1.04,.31],[.55,.95,.3],[.84,.75,.26],[1.0,.5,.2],[-.3,1.28,.29],[.05,1.33,.31],[.36,1.25,.28],[-1.02,1.22,.29],[1.02,1.22,.29],[-.72,1.34,.27],[.72,1.34,.27],[.02,.31,.1]];
  let fase='spugna', t=0, idle=0, hint=9, id=null, fx=0, fy=0, px=0, py=0, preso=false, mostrato={}, S={}, A={x:0,y:0,vx:0,k:0}, B=[], acqua=[], bolle=[], gocce=[], stelle=[], bordo=[];
  let sg=[0,0], ride=0, bagnato=0, j=0, jv=0, suono=0, scroscio=0, finito=false, avvolto=0, avv=0, lucido=0;

  function misure(){
    const v=H>=W, r=v?Math.min(W*.235,H*.135):Math.min(H*.158,W*.12); S={v,r,x:v?cx:cx-r*1.15,y:v?H*.355:H*.375}; S.bordo=S.y+r*1.42; S.w=v?Math.min(W*.46,r*2.15):r*2.15; S.fondo=v?Math.min(H*.815,S.bordo+r*1.95):Math.min(H*.93,S.bordo+r*1.75);
    S.tx=v?cx:S.x+r*3.6; S.ty=v?H-Math.max(r*.72,H*.09):H*.5;
    bordo=[]; const n=13; for(let i=0;i<n;i++) bordo.push([(i/(n-1)*2-1)*(S.w-r*.2),Math.sin(i*2.7)*r*.05,r*(.27+.09*Math.sin(i*4.1)),i]); 
  }
  function inizia(){ misure(); vai('spugna'); id=null; mostrato={}; acqua=[]; bolle=[]; gocce=[]; stelle=[]; ride=bagnato=j=jv=avvolto=avv=lucido=0; B=POSTI.map((p,i)=>({x:p[0],y:p[1],s:p[2],a:0,v:0,f:0,i})); A={x:S.tx,y:H+S.r*2,vx:0,k:0}; }
  function vai(f){ fase=f; t=0; idle=0; hint=9; preso=false; finito=false; A.y=S.v?H+S.r*2:S.ty; A.x=S.v?S.tx:W+S.r*2; }
  const quanto=()=>B.reduce((s,b)=>s+b.a,0)/B.length;
  const sul=(x,y,k=1)=>Math.hypot((x-S.x)/1.15,y-S.y-S.r*.25)<S.r*1.75*k;

  function giu(x,y){ px=fx=x; py=fy=y; idle=0; hint=9;
    if(finito||fase==='via'){ ring(x,y); return; }
    preso=true; A.vx=0; if(fase==='doccia'){ note([700,1000],0,.06,.12); hiss(1400,0,.2,.35,.5); } else note([380*vary(),600],0,.08,.2,'triangle'); buzz(10); }
  function su(){ preso=false; if(fase==='asciuga'&&!finito&&sul(A.x,A.y)) avvolgi(); }
  function schizzo(x,y,n){ if(!calm) for(let i=0;i<n;i++) gocce.push({x,y,vx:(Math.random()-.5)*S.r*5,vy:-S.r*(1+Math.random()*3.5),r:S.r*(.025+Math.random()*.035),t:0}); if(gocce.length>90) gocce.splice(0,gocce.length-90); }
  function bolla(x,y,q=1){ bolle.push({x,y,r:S.r*(.05+Math.random()*.13)*q,t:0,d:Math.random()*9}); if(bolle.length>40) bolle.shift(); }
  function brilla(x,y,n){ if(!calm) for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=S.r*(1+Math.random()*2.6); stelle.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-S.r,t:0,r:S.r*(.07+Math.random()*.09)}); } }

  function strofina(x,y,d){ // la spugna fa crescere la schiuma dove passa
    if(finito) return; let su=0; for(const b of B){ const q=Math.hypot(x-S.x-b.x*S.r,y-S.y-b.y*S.r)/S.r; if(q<.72&&b.a<1){ const w=b.a; b.a=Math.min(1,b.a+d/S.r*INSAPONA*(1-q*.75)); b.v+=.9; su++; if(w<1&&b.a>=1){ note([[523,587,659,784,880,1047,1175,1319][Math.min(7,Math.floor(quanto()*8))]],0,.16,.09,'triangle'); } } }
    suono-=d; if(suono<0&&sul(x,y)){ suono=S.r*.34; note([520+Math.random()*420,880+Math.random()*520],0,.045,.09); hiss(3200+Math.random()*1500,0,.07,.2,.9); if(Math.random()<.6) note([900+Math.random()*900,1500+Math.random()*700],.03,.025,.07); buzz(4); jv+=(Math.random()-.5)*3; if(Math.random()<.5) bolla(x+(Math.random()-.5)*S.r*.6,y); if(su&&Math.random()<.07){ ride=.9; bebe.risata(); } }
  }
  function avvolgi(){ if(finito) return; finito=true; preso=false; t=0; avv=0; avvolto=.01; jv+=8; hiss(500,0,.16,.6,.6); note([240,420],0,.16,.3); buzz([15,30,15]); }

  function aggiorna(dt){
    t+=dt; idle+=dt; hint+=dt; ride=Math.max(0,ride-dt); bagnato=Math.max(0,bagnato-dt*2.5); lucido=Math.max(0,lucido-dt*.4); [j,jv]=spring(j,jv,200,9,dt);
    const ox=A.x, r=S.r; if(preso){ const k=1-Math.exp(-dt*28), oy=fase==='doccia'?r*.62:fase==='asciuga'?r*.1:0; A.x+=(fx-A.x)*k; A.y+=(Math.max(fase==='doccia'?r*.58:0,fy-oy)-A.y)*k; } else if(!finito){ const k=1-Math.exp(-dt*8); A.x+=(S.tx-A.x)*k; A.y+=(S.ty+Math.sin(time*2.3)*r*.04-A.y)*k; } else if(fase!=='asciuga'){ if(S.v) A.y+=(H+r*2.4-A.y)*(1-Math.exp(-dt*5)); else A.x+=(W+r*2.4-A.x)*(1-Math.exp(-dt*5)); }
    A.vx+=((dt>0?(A.x-ox)/dt:0)/r-A.vx)*(1-Math.exp(-dt*12)); A.k+=((preso?1:0)-A.k)*(1-Math.exp(-dt*14));
    for(const b of B){ [b.f,b.v]=spring(b.f,b.v,240,9,dt,b.a); if(b.f<0){ b.f=0; b.v=0; } }
    if(fase==='spugna'&&!finito&&quanto()>.86){ finito=true; t=0; B.forEach((b,i)=>{ if(b.a<1) b.a=1; b.v+=3+Math.random()*3; }); ride=1.8; bebe.risata(); jv+=7; [523,659,784,1047].forEach((f,i)=>note([f],i*.09,.4,.2,'triangle')); buzz([15,30,15]); for(let i=0;i<12;i++) bolla(S.x+(Math.random()-.5)*r*2.6,S.y+(Math.random()-.8)*r*1.6,1.3); }
    if(fase==='doccia'){
      if(preso&&!finito){ scroscio-=dt; if(scroscio<0){ scroscio=.08; hiss(1500+Math.random()*900,0,.2,.13,.45); if(Math.random()<.4) note([700+Math.random()*700,1300],0,.02,.04); }
        for(let i=0;i<(calm?1:4);i++) if(Math.random()<dt*60) acqua.push({x:A.x+(Math.random()-.5)*r*1.05,y:A.y+r*.2,v:r*7,d:(Math.random()-.5)*r*.7}); 
        let tolta=0; for(const b of B) if(b.a>0){ const bx=S.x+b.x*r, by=S.y+b.y*r, dx=Math.abs(bx-A.x)/r; if(dx<.72&&by>A.y-r*.15||Math.hypot(bx-A.x,by-A.y)<r*.75){ const w=b.a; b.a=Math.max(0,b.a-dt*SCIACQUA*(1.15-dx*.7)); tolta++; if(Math.random()<dt*5) gocce.push({x:bx,y:by,vx:(Math.random()-.5)*r,vy:r*.5,r:r*b.s*(.25+Math.random()*.3),t:0,s:true}); if(w>0&&b.a===0){ note([1319-600*(1-quanto())*.0+Math.random()*200,1760],0,.05,.07); } } }
        if(Math.abs(A.x-S.x)<r*1.1&&A.y<S.y+r*.4){ if(bagnato<=0&&Math.random()<.6){ ride=.8; bebe.risata(); } bagnato=1; } if(tolta) buzz(3); }
      if(!finito&&t>.5&&quanto()<.09){ finito=true; t=0; for(const b of B) b.a=0; ride=1.6; lucido=1; bebe.risata(); brilla(S.x,S.y-r*.2,20); [784,1047,1319,1568].forEach((f,i)=>note([f],i*.08,.45,.18,'triangle')); buzz([15,30,15]); }
    }
    if(fase==='spugna'&&finito&&t>1.5) vai('doccia'); else if(fase==='doccia'&&finito&&t>1.3) vai('asciuga');
    if(fase==='asciuga'){ if(!finito&&preso&&sul(A.x,A.y,.62)) avvolgi(); if(finito){ [avvolto,avv]=spring(avvolto,avv,130,11,dt,1); if(t>.35&&t-dt<=.35){ ride=9; bebe.risata(); brilla(S.x,S.y,14); [659,784,1047].forEach((f,i)=>note([f],i*.09,.4,.2,'triangle')); } if(t>1.9){ fase='via'; carota.passa(()=>carota.stanza(pannolino,'pulito')); } } }
    for(const w of acqua){ w.v+=r*16*dt; w.y+=w.v*dt; w.x+=w.d*dt; const dx=(w.x-S.x)/(r*1.03), dy=(w.y-S.y)/(r*1.0); if(w.y<S.y+r*.3&&dx*dx+dy*dy<1&&dy<.2){ w.via=true; if(Math.random()<.5) gocce.push({x:w.x,y:w.y,vx:dx*r*3+(Math.random()-.5)*r*2,vy:-r*(.6+Math.random()*1.8),r:r*.03,t:0}); } if(w.y>S.bordo-r*.1){ w.via=true; if(Math.random()<.25&&Math.abs(w.x-S.x)<S.w) schizzo(w.x,S.bordo-r*.15,1); } } acqua=acqua.filter(w=>!w.via&&w.y<H);
    for(const q of gocce){ q.t+=dt; q.vy+=r*(q.s?5:15)*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; } gocce=gocce.filter(q=>q.t<1.2&&!(q.vy>0&&q.y>S.bordo-r*.05&&Math.abs(q.x-S.x)<S.w)&&q.y<H);
    if(Math.random()<dt*1.4) bolla(S.x+(Math.random()-.5)*S.w*1.7,S.bordo-r*.2); for(const b of bolle){ b.t+=dt*.42; b.y-=r*.55*dt; b.x+=Math.sin(b.t*9+b.d)*r*.22*dt; } bolle=bolle.filter(b=>b.t<1);
    for(const s of stelle){ s.t+=dt*1.1; s.vy+=r*4*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; } stelle=stelle.filter(s=>s.t<1);
    const gx=A.x-S.x, gy=A.y-S.y, gl=Math.max(r,Math.hypot(gx,gy)), f=1-Math.exp(-dt*8); sg[0]+=((avvolto?0:gx/gl)-sg[0])*f; sg[1]+=((avvolto?0:gy/gl)-sg[1])*f;
    if(idle>HINT_AFTER&&!preso&&!finito){ idle=0; hint=0; } if(!mostrato[fase]&&t>1.1&&!preso&&!finito){ mostrato[fase]=true; hint=0; }
  }

  // ---------- disegno ----------
  function fiocchi(l){ // [x,y,raggio]: tre passate, così la schiuma sembra un'unica massa soffice
    for(const [x,y,r] of l) dot(x+r*.04,y+r*.13,r*1.03,'#bcdcf0'); for(const [x,y,r] of l) dot(x,y,r,'#ffffff');
    g.lineCap='round'; l.forEach(([x,y,r],i)=>{ if(r<S.r*.06) return; g.strokeStyle='#d3eaf8'; g.lineWidth=r*.12; g.beginPath(); g.arc(x,y,r*.62,.1*Math.PI,.52*Math.PI); g.stroke(); if(i%3===0){ g.strokeStyle='#ffd3e6'; g.lineWidth=r*.09; g.beginPath(); g.arc(x-r*.1,y-r*.08,r*.42,1.05*Math.PI,1.5*Math.PI); g.stroke(); } }); }
  function fondo(){
    const r=S.r, q=r*.62; g.fillStyle='#8fdcf0'; g.fillRect(0,0,W,H); g.fillStyle='#9ee4f5'; for(let y=0,k=0;y<H;y+=q,k++) for(let x=cx%(q*2)-q*2+(k%2)*q;x<W+q;x+=q*2) g.fillRect(x,y,q,q); g.strokeStyle='#c9f2fb'; g.lineWidth=3; g.beginPath(); for(let x=cx%q-q;x<W+q;x+=q){ g.moveTo(x,0); g.lineTo(x,H); } for(let y=0;y<H;y+=q){ g.moveTo(0,y); g.lineTo(W,y); } g.stroke();
    const py=S.fondo-r*.08; g.fillStyle='#f7c9d9'; g.fillRect(0,py,W,H); g.fillStyle='#ffe0ea'; g.fillRect(0,py,W,r*.12);
    ell(S.x,S.fondo+r*.12,S.w*1.12,r*.24,'#e59fb8'); ell(S.x,S.fondo+r*.09,S.w*1.12,r*.22,'#fff');
  }
  function vascaDietro(){ const r=S.r; ell(S.x,S.bordo,S.w+r*.16,r*.3,'#dfe9f5'); ell(S.x,S.bordo+r*.03,S.w,r*.24,'#8fd0ee'); }
  function vascaDavanti(){
    const r=S.r, x=S.x, w=S.w, y=S.bordo, f=S.fondo; for(const d of [-1,1]){ dot(x+d*w*.62,f-r*.0,r*.2,'#d99a1c'); dot(x+d*w*.62,f-r*.05,r*.2,'#ffc93c'); }
    const c=(col,o,s)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x-w-r*.1,y); g.quadraticCurveTo(x,y+r*.34,x+w+r*.1,y); g.bezierCurveTo(x+w*.98,y+(f-y)*.62,x+w*.86,f+o,x+w*.6,f+o); g.lineTo(x-w*.6,f+o); g.bezierCurveTo(x-w*.86,f+o,x-w*.98,y+(f-y)*.62,x-w-r*.1,y); g.fill(); }; c('#d3789a',0); c('#ff9dbd',-r*.1); g.save(); g.clip(); g.fillStyle='#ffb8cf'; for(let i=-4;i<=4;i++) for(let k=0;k<4;k++) dot(x+(i+(k%2)*.5)*r*.6,y+r*.5+k*r*.42,r*.085,'#ffc7da'); g.restore();
    g.strokeStyle='#e9849f'; g.lineWidth=r*.2; g.lineCap='round'; g.beginPath(); g.moveTo(x-w-r*.12,y+r*.05); g.quadraticCurveTo(x,y+r*.4,x+w+r*.12,y+r*.05); g.stroke(); g.strokeStyle='#ffe3ec'; g.lineWidth=r*.19; g.beginPath(); g.moveTo(x-w-r*.12,y); g.quadraticCurveTo(x,y+r*.35,x+w+r*.12,y); g.stroke();
  }
  function spugna(x,y,r){ const q=clamp(Math.abs(A.vx)*.02,0,.16)+A.k*.05; g.save(); g.translate(x,y); g.rotate(clamp(A.vx*.03,-.3,.3)); g.scale(1+q,1-q); g.fillStyle='#d99412'; box(-r*.78,-r*.42,r*1.56,r*1.0,r*.3); g.fill(); g.fillStyle='#ffcf3d'; box(-r*.78,-r*.5,r*1.56,r*.98,r*.3); g.fill(); for(const [a,b,s] of [[-.5,-.24,.1],[-.12,-.3,.06],[.24,-.2,.11],[.55,-.28,.06],[-.58,.18,.07],[-.24,.1,.12],[.12,.2,.07],[.5,.14,.1],[.34,.34,.05],[-.4,.36,.05]]){ ell(a*r,b*r,s*r,s*r*.85,'#e6a51f'); } g.save(); g.translate(0,-r*.02); face(r*.36,preso); g.restore(); g.restore(); if(preso) fiocchi([[x-r*.6,y+r*.42,r*.16],[x-r*.3,y+r*.5,r*.2],[x+r*.05,y+r*.52,r*.18],[x+r*.38,y+r*.48,r*.21],[x+r*.66,y+r*.38,r*.14]]); }
  function doccetta(x,y,r){ // soffione con il tubo che esce dallo schermo
    const ex=S.v?W+r*.4:W+r*.3, ey=S.v?S.y-r*.6:H*.16; g.lineCap='round'; for(const [c,w] of [['#8c9bb0',.17],['#c5d1df',.12]]){ g.strokeStyle=c; g.lineWidth=r*w; g.beginPath(); g.moveTo(x+r*.95,y-r*.52); g.bezierCurveTo(x+r*1.7,y-r*1.1,ex-r*.8,ey-r*.5,ex,ey); g.stroke(); }
    g.save(); g.translate(x,y); g.rotate(clamp(A.vx*.025,-.25,.25)); g.strokeStyle='#c2375a'; g.lineWidth=r*.3; g.beginPath(); g.moveTo(r*.25,-r*.2); g.lineTo(r*.95,-r*.52); g.stroke(); g.strokeStyle='#ff6f91'; g.lineWidth=r*.24; g.beginPath(); g.moveTo(r*.25,-r*.23); g.lineTo(r*.93,-r*.55); g.stroke();
    g.fillStyle='#c2375a'; g.beginPath(); g.moveTo(-r*.6,r*.06); g.quadraticCurveTo(-r*.5,-r*.46,0,-r*.46); g.quadraticCurveTo(r*.5,-r*.46,r*.6,r*.06); g.fill(); g.fillStyle='#ff6f91'; g.beginPath(); g.moveTo(-r*.56,0); g.quadraticCurveTo(-r*.46,-r*.42,0,-r*.42); g.quadraticCurveTo(r*.46,-r*.42,r*.56,0); g.fill(); g.globalAlpha=.6; ell(-r*.24,-r*.26,r*.13,r*.06,'#fff'); g.globalAlpha=1; ell(0,r*.05,r*.64,r*.14,'#8c9bb0'); ell(0,r*.02,r*.64,r*.13,'#e8eef5'); for(let i=-3;i<=3;i++) dot(i*r*.16,r*.03,r*.03,'#8c9bb0'); g.restore(); }
  function teloPiegato(x,y,r){ g.save(); g.translate(x,y); g.rotate(clamp(A.vx*.02,-.2,.2)); g.globalAlpha=.2; ell(0,r*.62,r*.9,r*.14,'#5c2540'); g.globalAlpha=1; for(let i=2;i>=0;i--){ g.fillStyle='#4aa79c'; box(-r*.86,-r*.42+i*r*.33+r*.05,r*1.72,r*.36,r*.16); g.fill(); g.fillStyle=i%2?'#a8ecdf':'#7fdccb'; box(-r*.86,-r*.42+i*r*.33,r*1.72,r*.34,r*.16); g.fill(); } for(const d of [-1,1]){ dot(d*r*.5,-r*.5,r*.2,'#4aa79c'); dot(d*r*.5,-r*.52,r*.17,'#7fdccb'); dot(d*r*.5,-r*.51,r*.09,'#ffc1d4'); } g.fillStyle='#7fdccb'; box(-r*.86,-r*.46,r*1.72,r*.36,r*.16); g.fill(); g.save(); g.translate(0,-r*.27); face(r*.3,preso); g.restore(); g.restore(); }
  function disBebe(){
    const r=S.r, m=calm?0:1, k=clamp(avvolto,0,1.2), x=S.x, y=S.y-k*r*.3+Math.sin(time*2)*r*.012*m, allegro=ride>0;
    // spalle; il resto sta sotto la schiuma
    ell(x,y+r*1.42,r*.98,r*.62,OMBRA); ell(x,y+r*1.38,r*.97,r*.62,PELLE);
    if(k>.02){ // cappuccio dietro la testa
      g.save(); g.translate(x,y); const q=.75+.25*k; g.scale(q,q); g.globalAlpha=clamp(k*3,0,1); for(const d of [-1,1]){ dot(d*r*.82,-r*.98,r*.36,'#4aa79c'); dot(d*r*.82,-r*1.02,r*.34,'#7fdccb'); dot(d*r*.8,-r*.98,r*.19,'#ffc1d4'); } for(const [c,o,s] of [['#4aa79c',.05,1.32],['#7fdccb',0,1.3]]){ g.fillStyle=c; g.beginPath(); g.moveTo(-r*1.38,r*2.3); g.bezierCurveTo(-r*1.7,r*1.1,-r*s,r*.8+o*r,-r*s,r*.05+o*r); g.bezierCurveTo(-r*s,-r*.95,-r*.7,-r*1.36+o*r,0,-r*1.36+o*r); g.bezierCurveTo(r*.7,-r*1.36+o*r,r*s,-r*.95,r*s,r*.05+o*r); g.bezierCurveTo(r*s,r*.8+o*r,r*1.7,r*1.1,r*1.38,r*2.3); g.fill(); } g.restore(); }
    g.save(); g.translate(x,y+r*.9); g.rotate((allegro?Math.sin(time*11)*.045:Math.sin(time*1.4)*.025)*m); g.scale(1+j*.03,1-j*.035); g.translate(0,-r*.9);
    const s={sx:sg[0],sy:sg[1],occhi:allegro||bagnato>.2?'felici':'aperti'}; if(allegro) s.bocca='ride'; else if(bagnato>.2||fase==='asciuga'&&preso) s.bocca='oh'; testa(r,s);
    if(lucido>0){ g.globalAlpha=Math.min(1,lucido*1.5); star(-r*.6,-r*.5,r*.15*(1+.3*Math.sin(time*9)),'#fff'); star(r*.75,r*.05,r*.11*(1+.3*Math.sin(time*9+2)),'#fff'); g.globalAlpha=1; }
    g.restore();
    if(k>.02){ g.save(); g.globalAlpha=clamp(k*3-.4,0,1); for(const [c,o] of [['#4aa79c',r*.05],['#8fe6d6',0]]){ g.fillStyle=c; g.beginPath(); g.moveTo(x-r*1.36,y+r*2.5); g.bezierCurveTo(x-r*1.62,y+r*1.3+o,x-r*1.2,y+r*.72+o,x-r*.82,y+r*.78+o); g.quadraticCurveTo(x-r*.1,y+r*1.08+o,x+r*.12,y+r*1.5+o); g.quadraticCurveTo(x+r*.3,y+r*1.0+o,x+r*.82,y+r*.78+o); g.bezierCurveTo(x+r*1.2,y+r*.72+o,x+r*1.62,y+r*1.3+o,x+r*1.36,y+r*2.5); g.fill(); } g.restore(); }
    fiocchi(B.filter(b=>b.f>.04).map(b=>[x+b.x*r*(1+Math.sin(time*2+b.i)*.006*m),y+b.y*r,b.s*r*Math.min(1.2,b.f)]));
  }
  function guida(){ if(hint<0||hint>2||preso||finito||fase==='via') return; const r=S.r*.2, e=clamp(hint/.8,0,1), k=e*e*(3-2*e), a=clamp(hint*6,0,1)*clamp((2-hint)*4,0,1), ty=fase==='doccia'?S.y-S.r*1.1:S.y-S.r*.2; let x=mix(A.x,S.x,k), y=mix(A.y,ty,k); if(hint>.8&&fase!=='asciuga') x+=Math.sin((hint-.8)*12)*S.r*.75; g.save(); g.globalAlpha=a*.9; g.strokeStyle='#fff'; g.lineWidth=r*.34; g.lineCap='round'; g.setLineDash([.1,r*.8]); g.beginPath(); g.moveTo(A.x,A.y); g.lineTo(S.x,ty); g.stroke(); g.setLineDash([]); g.globalAlpha=a*.3; dot(x+2,y+5,r*1.05,'#33203f'); g.globalAlpha=a*.55; dot(x,y,r*1.35,'#fff'); g.globalAlpha=a; dot(x,y,r*.95,'#fff'); g.restore(); }
  function disegna(){
    const r=S.r, m=calm?0:1; fondo(); vascaDietro(); disBebe();
    const pieno=fase==='spugna'?quanto():.75; fiocchi(bordo.map(([x,y,q,i])=>[S.x+x,S.bordo-r*.02+y+Math.sin(time*1.8+i)*r*.02*m-(1-Math.abs(x)/S.w)*r*.06,q*(.86+pieno*.34)]));
    vascaDavanti(); const su=ride>0?Math.abs(Math.sin(time*10))*r*.3*m:0; if(avvolto<.3) for(const d of [-1,1]) manina(S.x+d*r*1.42,S.bordo+r*.02-su*(d<0?1:.8),r*.21);
    g.lineCap='round'; g.strokeStyle='#4fb8f5'; g.lineWidth=r*.06; g.beginPath(); for(const w of acqua){ g.moveTo(w.x,w.y); g.lineTo(w.x-w.d*.02,w.y-r*.32); } g.stroke(); g.strokeStyle='#d6f2ff'; g.lineWidth=r*.018; g.beginPath(); for(const w of acqua){ g.moveTo(w.x-r*.012,w.y); g.lineTo(w.x-r*.012,w.y-r*.14); } g.stroke();
    fiocchi(gocce.filter(q=>q.s).map(q=>[q.x,q.y,q.r])); for(const q of gocce) if(!q.s) dot(q.x,q.y,q.r,'#5cc0f7');
    for(const b of bolle){ const a=Math.sin(b.t*Math.PI), q=b.r*(.6+b.t*.6); g.globalAlpha=a*.35; dot(b.x,b.y,q,'#fff'); g.globalAlpha=a; g.strokeStyle='#fff'; g.lineWidth=q*.12; g.beginPath(); g.arc(b.x,b.y,q,0,TAU); g.stroke(); g.strokeStyle='#ffb3d3'; g.beginPath(); g.arc(b.x,b.y,q*.74,.1*Math.PI,.5*Math.PI); g.stroke(); dot(b.x-q*.36,b.y-q*.38,q*.17,'#fff'); } g.globalAlpha=1;
    if(fase==='spugna') spugna(A.x,A.y,r*.82); else if(fase==='doccia') doccetta(A.x,A.y,r); else if(avvolto===0&&fase==='asciuga') teloPiegato(A.x,A.y,r*.82);
    for(const s of stelle){ g.globalAlpha=1-s.t*s.t; star(s.x,s.y,s.r*(1-s.t*.4),'#ffe27a'); } g.globalAlpha=1; guida();
  }
  return {
    inizia,
    resize(){ if(S.r) misure(); },
    enter(){ id=null; preso=false; idle=0; },
    down(i,x,y){ if(preso) return; id=i; giu(x,y); },
    move(i,x,y){ if(i!==id) return; idle=0; const d=Math.hypot(x-px,y-py); if(fase==='spugna'&&preso){ const n=Math.max(1,Math.ceil(d/(S.r*.2))); for(let k=1;k<=n;k++) strofina(mix(px,x,k/n),mix(py,y,k/n),d/n); } fx=px=x; fy=py=y; },
    up(i){ if(i!==id) return; id=null; su(); },
    key(){ idle=0; if(finito) return; if(fase==='spugna') for(const b of B) b.a=1; else if(fase==='doccia') for(const b of B) b.a=0; else if(fase==='asciuga') avvolgi(); },
    update: aggiorna, draw: disegna,
    stato(){ return {fase,S,A,quanto:quanto(),finito}; }
  };
})();
