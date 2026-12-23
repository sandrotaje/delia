/* ================= Il cambio del pannolino =================
   Dopo la pappa. Fasi: sporco (nel cestino) -> pulisci (con la salvietta) -> pulito (mettere quello nuovo) -> festa.
   Mentre il bebè è senza pannolino resta sempre coperto da un asciugamano. */
const pannolino = (()=>{
  const {testa,ell,PELLE,OMBRA} = bebe;
  const STROFINA = 2.1;      // quanto bisogna strofinare ogni macchia (in teste di bebè)
  let fase='sporco', t=0, idle=0, hint=9, id=null, fx=0, fy=0, px=0, py=0, moved=0, mostrato={};
  let S={}, D={}, N={}, sal={}, cesto={}, telo=0, teloV=0, macchie=[], schiuma=[], stelle=[], nubi=[], gam=0, gamV=0, corpo=0, corpoV=0, sg=[0,0], ride=0, solletico=0, suono=0, presa=null, finito=false;

  function misure(){
    const v=H>=W, r=v?Math.min(W*.205,H*.118):Math.min(H*.153,W*.115); S={v,r,x:v?cx:cx-r*1.35,y:v?H*.205+r*.1:H*.045+r*1.5,q:r*.92}; S.px=S.x; S.py=S.y+r*2.42;
    S.tx=v?cx:S.x+r*3.75; S.ty=v?H-Math.max(r*1.18,H*.12):H*.56;   // in orizzontale gli oggetti stanno di fianco
  }
  function inizia(){
    misure(); fase='sporco'; t=0; idle=0; hint=9; id=null; presa=null; mostrato={}; telo=teloV=0; schiuma=[]; stelle=[]; nubi=[]; ride=0; solletico=0; finito=false;
    D={x:S.px,y:S.py,su:true,k:0,a:0,via:-1}; N={x:S.tx,y:H+S.r*2,k:0,messo:-1}; sal={x:S.tx,y:H+S.r*2,a:0,usata:0}; cesto={k:0,kv:0,op:0,j:0,jv:0,via:false};
    macchie=[[-1,.42,.1],[1,.5,-.12],[-1,.86,.05],[1,.95,.02],[0,0,0]].map((m,i)=>({lato:m[0],s:m[1],o:m[2],a:1,i,seed:Math.random()*9}));
  }
  function vai(f){ fase=f; t=0; idle=0; hint=9; presa=null; }
  const cestoY=()=>mix(H+S.r*2.2,S.ty,cesto.k);

  // ---------- comandi ----------
  function giu(x,y){
    moved=0; fx=px=x; fy=py=y; idle=0; hint=9; const d=(o)=>Math.hypot(x-o.x,y-o.y)/S.r;
    if(fase==='sporco'&&D.via<0&&d(D)<1.45){ presa=D; if(D.su){ D.su=false; teloV=9; corpoV+=5; for(const q of [0,.09]) hiss(2600,q,.06,.7,.8); note([300,480],.05,.1,.2); } note([330*vary(),520],0,.08,.2,'triangle'); buzz(12); return; }
    if(fase==='pulisci'){ presa=sal; note([420*vary(),620],0,.07,.16,'triangle'); buzz(8); return; }
    if(fase==='pulito'&&N.messo<0&&(d(N)<1.7)){ presa=N; note([420*vary(),700],0,.08,.25,'triangle'); buzz(10); return; }
    if(Math.hypot(x-S.x,y-S.y)<S.r*1.2||Math.hypot(x-S.px,y-S.py)<S.r*1.8){ gamV+=9; ride=.8; bebe.risata(); return; }   // solletico
    ring(x,y); note([240*vary(),180],0,.1,.2);
  }
  function su(){
    const o=presa; presa=null; if(!o) return;
    if(o===D){ if(vicino(D,S.tx,S.ty)<1.7) butta(); else if(moved<S.r*.2) hint=0; D.x=clamp(D.x,S.r*.8,W-S.r*.8); D.y=clamp(D.y,S.r*.8,H-S.r*.8); }
    if(o===N){ if(vicino(N,S.px,S.py)<1.6) metti(); else if(moved<S.r*.2) hint=0; }
  }
  const vicino=(o,x,y)=>Math.hypot(o.x-x,o.y-y)/S.r;
  function butta(){ if(D.via>=0) return; D.via=0; D.x0=D.x; D.y0=D.y; if(presa===D) presa=null; note([500,220],0,.2,.2); }
  function metti(){ if(N.messo>=0) return; N.messo=0; N.x0=N.x; N.y0=N.y; if(presa===N) presa=null; note([400,640],0,.12,.2); }

  // ---------- aggiornamento ----------
  function aggiorna(dt){
    t+=dt; idle+=dt; hint+=dt; ride=Math.max(0,ride-dt); solletico=Math.max(0,solletico-dt*2.2);
    [telo,teloV]=spring(telo,teloV,170,13,dt,!D.su&&N.messo<.12?1:0); [gam,gamV]=spring(gam,gamV,120,5,dt); [corpo,corpoV]=spring(corpo,corpoV,200,9,dt); [cesto.j,cesto.jv]=spring(cesto.j,cesto.jv,240,9,dt); [cesto.k,cesto.kv]=spring(cesto.k,cesto.kv,95,13,dt,fase==='sporco'?1:0);
    const seg=1-Math.exp(-dt*28);
    if(presa){ const alto=presa===sal?0:S.r*.25; presa.x+=(fx-presa.x)*seg; presa.y+=(fy-alto-presa.y)*seg; }
    if(fase==='sporco'){
      const v=D.via<0&&!D.su?vicino(D,S.tx,S.ty):9; cesto.op+=((D.via>=0&&D.via<.8||v<3?1:0)-cesto.op)*(1-Math.exp(-dt*13)); if(!D.su) D.k+=(1-D.k)*(1-Math.exp(-dt*12)); if(presa===D&&v<1.05) butta();
      if(D.via>=0){ const w=D.via; D.via+=dt/.42; const e=Math.min(1,D.via); D.x=mix(D.x0,S.tx,e); D.y=mix(D.y0,cestoY()+S.r*.35,e)-4*e*(1-e)*S.r*1.1; D.a=e*5; if(w<1&&D.via>=1){ cesto.jv+=11; note([170,70],0,.13,.7); hiss(600,0,.08,.6,.8); note([523,784],.12,.3,.2,'triangle'); buzz([20,40,15]); for(let i=0;i<7;i++) nubi.push({x:S.tx+(Math.random()-.5)*S.r,y:cestoY()-S.r*.5,t:0,d:Math.random()*9}); ride=1; }
        if(D.via>3) vai('pulisci'); }
      else if(D.su&&Math.random()<dt*1.1) nubi.push({x:S.px+(Math.random()-.5)*S.r*1.4,y:S.py,t:0,d:Math.random()*9});
    }
    if(fase==='pulisci'){
      if(!presa){ const b=Math.sin(time*2.4)*S.r*.05; sal.x+=(S.tx-sal.x)*(1-Math.exp(-dt*9)); sal.y+=(S.ty+b-sal.y)*(1-Math.exp(-dt*9)); }
      if(macchie.every(m=>m.a<=0)&&!finito){ finito=true; t=0; [784,1047,1319].forEach((f,i)=>note([f],i*.09,.4,.2,'triangle')); brilla(S.px,S.py+S.r*.4,16); ride=1.2; bebe.risata(); buzz([15,30,15]); }
      if(finito&&t>.9){ finito=false; vai('pulito'); }
    } else sal.y+=(H+S.r*2-sal.y)*(1-Math.exp(-dt*7));
    if(fase==='pulito'){
      if(N.messo<0){ if(!presa){ const b=Math.sin(time*2.4)*S.r*.05; N.x+=(S.tx-N.x)*(1-Math.exp(-dt*9)); N.y+=(S.ty+b-N.y)*(1-Math.exp(-dt*9)); } else if(vicino(N,S.px,S.py)<.75) metti(); }
      else { const w=N.messo; N.messo+=dt; const e=Math.min(1,N.messo/.2), k=e*(2-e); N.x=mix(N.x0,S.px,k); N.y=mix(N.y0,S.py,k); N.k=k; if(w<.2&&N.messo>=.2){ corpoV+=6; hiss(500,0,.08,.5,.7); note([190,110],0,.09,.4); buzz(12); }
        for(const q of [.45,.72]) if(w<q&&N.messo>=q){ hiss(3200,0,.05,.9,.9); note([q<.5?620:830,q<.5?760:1040],.03,.12,.25,'triangle'); corpoV+=3; buzz(16); brilla(S.px+(q<.5?-1:1)*S.r*.95,S.py-S.r*.35,5); }
        if(N.messo>1.1){ vai('festa'); ride=9; gamV+=12; bebe.risata(); confetti(S.px,S.py-S.r,30,['#ffd23f','#7fd6ff','#ffffff','#ff8fb0','#8be0a8']); [523,659,784,1047,1319].forEach((f,i)=>note([f],i*.1,.5,.22,'triangle')); buzz([20,40,20,40,40]); } }
    }
    if(fase==='festa'){ if(Math.random()<dt*6) stelle.push({cuore:true,x:S.x+(Math.random()-.5)*S.r*4,y:S.y+S.r*(1-Math.random()*1.4),vx:0,vy:-S.r*2,t:0,r:S.r*(.13+Math.random()*.12)}); gamV+=Math.sin(time*13)*70*dt; if(t>1.5&&t-dt<=1.5) bebe.risata(); if(t>3.6&&!finito){ finito=true; carota.passa(()=>carota.ricomincia()); } }
    const o=presa||(fase==='pulito'&&N.messo<0?N:fase==='sporco'&&!D.su?D:null), gx=o?o.x-S.x:0, gy=o?o.y-S.y:S.r*(D.su?3:0), gl=Math.max(S.r,Math.hypot(gx,gy)), f=1-Math.exp(-dt*8); sg[0]+=(gx/gl-sg[0])*f; sg[1]+=(gy/gl-sg[1])*f;
    for(const l of [schiuma,stelle,nubi]) for(const s of l) s.t+=dt*(l===nubi?.7:1.15); for(const s of stelle){ s.x+=s.vx*dt; s.y+=s.vy*dt; if(!s.cuore) s.vy+=S.r*5*dt; } for(const b of schiuma){ b.y-=S.r*.35*dt; b.x+=Math.sin(b.t*5+b.d)*S.r*.15*dt; } for(const n of nubi) n.y-=S.r*.9*dt;
    schiuma=schiuma.filter(s=>s.t<1).slice(-70); stelle=stelle.filter(s=>s.t<1); nubi=nubi.filter(s=>s.t<1);
    if(idle>HINT_AFTER&&!presa&&!finito&&fase!=='festa'){ idle=0; hint=0; } if(!mostrato[fase]&&t>1.2&&!presa&&fase!=='festa'){ mostrato[fase]=true; hint=0; }
  }
  function brilla(x,y,n){ if(calm) return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=S.r*(1+Math.random()*2.4); stelle.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-S.r*1.2,t:0,r:S.r*(.08+Math.random()*.1)}); } }
  function strofina(x,y,d){
    suono-=d; let tocca=false; for(const m of macchie) if(m.a>0){ const p=posMacchia(m); if(Math.hypot(x-p[0],y-p[1])<S.r*.72){ const w=m.a; m.a-=d/(S.r*STROFINA); tocca=true; if(m.a<=0&&w>0){ m.a=0; const n=macchie.filter(q=>q.a<=0).length; note([[523,659,784,988,1175][n-1]||1175],0,.3,.24,'triangle'); brilla(p[0],p[1],8); buzz(18); } } }
    if(suono<0){ suono=S.r*.42; if(tocca||onBebe(x,y)){ note([700+Math.random()*500,1100+Math.random()*500],0,.05,.1); hiss(2400,0,.05,.22,.8); solletico=1; gamV+=(Math.random()-.5)*7; if(tocca){ buzz(5); if(Math.random()<.12){ ride=.7; bebe.risata(); } } for(let i=0;i<(calm?1:tocca?3:1);i++) schiuma.push({x:x+(Math.random()-.5)*S.r*.8,y:y+(Math.random()-.5)*S.r*.6,r:S.r*(.06+Math.random()*.12),t:0,d:Math.random()*9}); } }
  }
  const onBebe=(x,y)=>Math.abs(x-S.x)<S.r*1.6&&y>S.y&&y<S.py+S.r*1.8;

  // ---------- il corpo ----------
  function gamba(d){ // anca, ginocchio, piede
    const r=S.r, k=gam*.12*(d<0?1:-.8)+Math.sin(time*1.7+d)*(calm?0:.03); return [[S.px+d*r*.42,S.py+r*.12],[S.px+d*r*(1.14+k*.25),S.py+r*(.52-k*.5)],[S.px+d*r*(.98+k*.5),S.py+r*(1.32-k*1.3)]];
  }
  function lungo(p,s){ const a=1-s; return [a*a*p[0][0]+2*a*s*p[1][0]+s*s*p[2][0],a*a*p[0][1]+2*a*s*p[1][1]+s*s*p[2][1]]; }
  function posMacchia(m){ if(!m.lato) return [S.px+S.r*.3,S.py-S.r*.72]; const p=lungo(gamba(m.lato),m.s); return [p[0]+m.o*S.r,p[1]]; }
  function macchia(m){ if(m.a<=0) return; const [x,y]=posMacchia(m), r=S.r*.21*(.55+.45*m.a); g.globalAlpha=Math.min(1,m.a*1.6); for(const [c,k,o] of [['#7a4a1e',1,.03],['#9a642e',.86,0]]){ for(let i=0;i<5;i++){ const a=i*TAU/5+m.seed, q=.55+.2*Math.sin(m.seed*3+i*2); dot(x+Math.cos(a)*r*q,y+Math.sin(a)*r*q*.8+o*S.r,r*.6*k,c); } dot(x,y+o*S.r,r*.8*k,c); } g.globalAlpha=Math.min(.6,m.a); ell(x-r*.35,y-r*.35,r*.25,r*.13,'#c79257'); g.globalAlpha=1; }
  function sagoma(r,sp){ g.beginPath(); g.moveTo(-r*1.04,-r*.56); g.quadraticCurveTo(0,-r*.36,r*1.04,-r*.56); g.quadraticCurveTo(r*1.14,-r*.3,r*1.05,-r*.06); g.bezierCurveTo(r*.76,r*.02,r*.52,r*.26,r*.45,r*.56); g.quadraticCurveTo(0,r*(.86+sp*.16),-r*.45,r*.56); g.bezierCurveTo(-r*.52,r*.26,-r*.76,r*.02,-r*1.05,-r*.06); g.quadraticCurveTo(-r*1.14,-r*.3,-r*1.04,-r*.56); g.closePath(); }
  function indossato(x,y,r,sporco,ali){ // pannolino addosso; ali: linguette chiuse 0..1 per lato
    g.save(); g.translate(x,y); g.save(); g.translate(0,r*.06); sagoma(r,sporco); g.fillStyle=sporco?'#cdb98a':'#b9d3e6'; g.fill(); g.restore(); sagoma(r,sporco); g.fillStyle=sporco?'#fff3cf':'#ffffff'; g.fill(); g.save(); g.clip();
    if(sporco){ g.globalAlpha=.55; ell(0,r*.5,r*.62,r*.42,'#dcae5c'); g.globalAlpha=.85; ell(0,r*.58,r*.42,r*.27,'#a8712f'); ell(-r*.12,r*.52,r*.2,r*.12,'#8a5722'); g.globalAlpha=1; } else for(const [a,b,q] of [[-.5,-.12,.11],[.5,-.12,.11],[0,.1,.13],[-.2,.44,.09],[.22,.46,.09]]) star(a*r,b*r,q*r,'#8fd3ff');
    g.strokeStyle=sporco?'#e6cf97':'#8fd3ff'; g.lineWidth=r*.07; g.beginPath(); g.moveTo(-r*1.04,-r*.47); g.quadraticCurveTo(0,-r*.27,r*1.04,-r*.47); g.stroke(); g.restore();
    g.strokeStyle=sporco?'#e6cf97':'#d7e6f1'; g.lineWidth=r*.035; g.lineCap='round'; for(const d of [-1,1]) for(const q of [0,.1]){ g.beginPath(); g.moveTo(d*r*(.98-q*.4),r*(.0+q*.3)); g.quadraticCurveTo(d*r*(.6-q*.3),r*(.12+q*.2),d*r*(.45-q*.4),r*.5); g.stroke(); }
    for(const d of [-1,1]){ const k=ali[d<0?0:1]; g.save(); g.translate(d*r*1.02,-r*.38); g.rotate(d*(1-k)*-1.1); g.fillStyle=sporco?'#e8a35a':'#4db4f0'; g.globalAlpha=k<.02?0:1; box(d<0?-r*.05:-r*.42,-r*.12,r*.47,r*.23,r*.09); g.fill(); g.globalAlpha=1; g.restore(); } g.restore();
  }
  function fagotto(x,y,r,a){ // il pannolino sporco appallottolato, con la cacca che fa capolino
    g.save(); g.translate(x,y); g.rotate(a+Math.sin(time*5)*.05); 
    for(const [c,w,o] of [['#7a4a1e',1,.04],['#a26a30',.92,0]]){ g.fillStyle=c; for(const [q,yy,h] of [[.42,-.42,.2],[.3,-.62,.17],[.16,-.8,.14]]){ g.beginPath(); g.ellipse(0,r*(yy+o),r*q*w,r*h*w,0,0,TAU); g.fill(); } } g.strokeStyle='#a26a30'; g.lineWidth=r*.11; g.lineCap='round'; g.beginPath(); g.moveTo(0,-r*.88); g.quadraticCurveTo(r*.02,-r*1.0,r*.12,-r*1.0); g.stroke(); for(const d of [-1,1]){ dot(d*r*.12,-r*.6,r*.075,'#fff'); dot(d*r*.12,-r*.59,r*.04,'#33203f'); } g.strokeStyle='#5a3210'; g.lineWidth=r*.035; g.beginPath(); g.arc(0,-r*.5,r*.09,.15*Math.PI,.85*Math.PI); g.stroke();
    ell(0,r*.1,r*.84,r*.52,'#cdb98a'); ell(0,r*.04,r*.84,r*.5,'#fff3cf'); g.fillStyle='#e8a35a'; for(const d of [-1,1]){ g.save(); g.rotate(d*.35); box(d<0?-r*.72:r*.24,-r*.1,r*.48,r*.22,r*.08); g.fill(); g.restore(); } g.strokeStyle='#e6cf97'; g.lineWidth=r*.05; g.beginPath(); g.moveTo(-r*.3,r*.36); g.quadraticCurveTo(0,r*.16,r*.3,r*.36); g.stroke(); g.restore();
  }
  function asciugamano(){ const k=clamp(telo,0,1.15); if(k<.02) return; const r=S.r, x=S.px, y=S.py+(1-k)*-r*.5; g.save(); g.translate(x,y); g.scale(k,k); g.globalAlpha=clamp(k*2,0,1); const f=(o)=>{ g.beginPath(); g.moveTo(-r*1.16,-r*.62+o); g.quadraticCurveTo(0,-r*.5+o,r*1.16,-r*.62+o); g.quadraticCurveTo(r*1.24,0+o,r*1.12,r*.68+o); for(let i=0;i<5;i++){ const a=r*(1.12-i*.448), b=a-r*.448; g.quadraticCurveTo((a+b)/2,r*.86+o,b,r*.68+o); } g.quadraticCurveTo(-r*1.24,o,-r*1.16,-r*.62+o); g.closePath(); g.fill(); }; g.fillStyle='#4aa79c'; f(r*.07); g.fillStyle='#7fdccb'; f(0); g.save(); g.clip(); g.fillStyle='#a8ecdf'; for(let j=0;j<4;j++) for(let i=-3;i<=3;i++) { g.beginPath(); g.arc((i+(j%2)*.5)*r*.42,-r*.38+j*r*.36,r*.075,0,TAU); g.fill(); } g.fillStyle='#fff'; g.fillRect(-r*1.3,r*.48,r*2.6,r*.08); g.restore(); g.restore(); }
  function disBebe(){
    const r=S.r, x=S.x, y=S.y, m=calm?0:1, b=corpo*.03; g.save(); g.translate(x,S.py); g.scale(1+b,1-b); g.translate(-x,-S.py);
    // gambe cicciottelle
    for(const d of [-1,1]){ const p=gamba(d); for(const [c,o,w] of [[OMBRA,.06,.58],[PELLE,0,.56]]){ g.strokeStyle=c; g.lineWidth=r*w; g.lineCap='round'; g.beginPath(); g.moveTo(p[0][0],p[0][1]+o*r); g.quadraticCurveTo(p[1][0],p[1][1]+o*r,p[2][0],p[2][1]+o*r); g.stroke(); } const q=lungo(p,.55); g.strokeStyle=OMBRA; g.lineWidth=r*.045; g.beginPath(); g.arc(q[0]-d*r*.1,q[1],r*.2,d<0?-.5:Math.PI-.5,d<0?.5:Math.PI+.5); g.stroke();
      const f=p[2]; ell(f[0]+d*r*.06,f[1]+r*.2,r*.31,r*.36,OMBRA); ell(f[0]+d*r*.06,f[1]+r*.16,r*.31,r*.36,PELLE); for(let i=0;i<5;i++) dot(f[0]+d*r*.06+(i-2)*r*.115,f[1]+r*(.45-Math.abs(i-2+d*.6)*.03),r*(.085-Math.abs(i-(d<0?3.4:.6))*.007),PELLE); }
    // braccia e maniche
    for(const d of [-1,1]){ const w=Math.sin(time*(ride>0?12:2.1)+d*1.3)*(ride>0?.2:.06)*m, hx=x+d*r*1.62, hy=y+r*(1.02+w*1.6)-(ride>0?r*.25:0); g.lineCap='round'; for(const [c,o] of [[OMBRA,.05],[PELLE,0]]){ g.strokeStyle=c; g.lineWidth=r*.36; g.beginPath(); g.moveTo(x+d*r*.62,y+r*1.28+o*r); g.quadraticCurveTo(x+d*r*1.25,y+r*1.55+o*r,hx,hy+o*r); g.stroke(); } bebe.manina(hx,hy,r*.25); g.strokeStyle='#ffb52e'; g.lineWidth=r*.5; g.beginPath(); g.moveTo(x+d*r*.5,y+r*1.24); g.lineTo(x+d*r*.86,y+r*1.42); g.stroke(); }
    // body a righe
    const busto=()=>{ g.beginPath(); g.moveTo(x-r*.55,y+r*.86); g.quadraticCurveTo(x,y+r*1.02,x+r*.55,y+r*.86); g.bezierCurveTo(x+r*1.02,y+r*1.05,x+r*1.12,y+r*1.7,x+r*1.02,S.py-r*.2); g.lineTo(x-r*1.02,S.py-r*.2); g.bezierCurveTo(x-r*1.12,y+r*1.7,x-r*1.02,y+r*1.05,x-r*.55,y+r*.86); g.closePath(); }; busto(); g.fillStyle='#ffb52e'; g.fill(); g.save(); g.clip(); g.fillStyle='#ffd06b'; for(let q=y+r*1.02;q<S.py;q+=r*.3) g.fillRect(x-r*1.3,q,r*2.6,r*.14); g.restore();
    macchia(macchie[4]);
    if(D.su) indossato(S.px,S.py,r*(1+Math.sin(time*3)*.008*m),1,[1,1]); for(const m of macchie) if(m.lato) macchia(m);
    if(N.messo>=.2) indossato(S.px,S.py,r,0,[clamp((N.messo-.38)/.09,0,1),clamp((N.messo-.65)/.09,0,1)]); asciugamano();
    // testa
    g.save(); g.translate(x,y+r*.9); g.rotate((ride>0?Math.sin(time*11)*.045:Math.sin(time*1.4)*.025)*m); g.translate(0,-r*.9);
    const s={sx:sg[0],sy:sg[1],occhi:ride>0?'felici':'aperti',bocca:ride>0?'ride':fase==='sporco'&&D.su?'storta':undefined}; if(!s.bocca&&presa===N) s.bocca='oh'; if(solletico>.2&&ride<=0){ s.occhi='felici'; s.bocca='ride'; } testa(r,s); g.restore(); g.restore();
  }

  // ---------- scena e oggetti ----------
  function fondo(){
    const r=S.r; g.fillStyle='#cbb8f7'; g.fillRect(0,0,W,H); const q=r*1.15; for(let y=q*.3,k=0;y<H+q;y+=q*.8,k++) for(let x=cx%q-q+(k%2?q*.5:0);x<W+q;x+=q) (k+Math.round(x/q))%3?dot(x,y,r*.06,'#dccdfb'):star(x,y,r*.13,'#dccdfb');
    // fasciatoio
    const w=Math.min(W*.47,r*2.5), y0=S.y-r*1.42, h=S.py+r*2.02-y0; g.globalAlpha=.25; g.fillStyle='#3c2380'; box(S.x-w,y0+r*.16,w*2,h,r*.7); g.fill(); g.globalAlpha=1; g.fillStyle='#e58aa8'; box(S.x-w,y0+r*.08,w*2,h,r*.7); g.fill(); g.fillStyle='#ffa9c3'; box(S.x-w,y0,w*2,h,r*.7); g.fill(); g.fillStyle='#ffe3ec'; box(S.x-w+r*.24,y0+r*.24,w*2-r*.48,h-r*.48,r*.5); g.fill(); g.save(); g.clip(); g.fillStyle='#ffd3e0'; for(let j=0;j<9;j++) for(let i=-3;i<=3;i++) dot(S.x+(i+(j%2)*.5)*r*.8,y0+r*.5+j*r*.62,r*.09,'#ffd0de'); g.restore();
    ell(S.x,S.y+r*.22,r*1.32,r*1.12,'#ffffff'); ell(S.x,S.y+r*.18,r*1.22,r*1.02,'#f1f7ff');
  }
  function disCesto(davanti){
    if(cesto.k<.01) return; const r=S.q, x=S.tx, y=cestoY(); g.save(); g.translate(x,y+r*.9); g.scale(1+cesto.j*.03,1-cesto.j*.04); g.translate(0,-r*.9);
    if(!davanti){ g.globalAlpha=.22; ell(0,r*.92,r*.9,r*.16,'#3c2380'); g.globalAlpha=1; ell(0,-r*.42,r*.86,r*.24,'#2f8f86'); ell(0,-r*.4,r*.74,r*.18,'#1c5c57'); g.save(); g.translate(-r*.84,-r*.46); g.rotate(-cesto.op*1.45); g.fillStyle='#3faea3'; g.beginPath(); g.moveTo(-r*.04,r*.06); g.quadraticCurveTo(r*.1,-r*.38,r*.84,-r*.4); g.quadraticCurveTo(r*1.6,-r*.38,r*1.74,r*.06); g.closePath(); g.fill(); g.fillStyle='#7fdccb'; g.beginPath(); g.moveTo(r*.06,-r*.02); g.quadraticCurveTo(r*.2,-r*.33,r*.84,-r*.35); g.quadraticCurveTo(r*1.5,-r*.33,r*1.64,-r*.02); g.closePath(); g.fill(); g.fillStyle='#fff'; box(r*.66,-r*.52,r*.36,r*.16,r*.07); g.fill(); g.restore(); }
    else { const b=(c,o)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(-r*.86,-r*.42+o); g.quadraticCurveTo(0,-r*.05+o,r*.86,-r*.42+o); g.lineTo(r*.7,r*.74+o); g.quadraticCurveTo(0,r*1.02+o,-r*.7,r*.74+o); g.closePath(); g.fill(); }; b('#3faea3',r*.05); b('#5fcdbd',0); g.globalAlpha=.35; g.fillStyle='#fff'; g.beginPath(); g.moveTo(-r*.7,-r*.26); g.lineTo(-r*.52,-r*.2); g.lineTo(-r*.44,r*.74); g.lineTo(-r*.58,r*.7); g.fill(); g.globalAlpha=1; g.save(); g.translate(0,r*.36); face(r*.42,cesto.op>.5||cesto.j>.1); g.restore(); }
    g.restore();
  }
  function salvietta(x,y,r,ferma){ g.save(); g.translate(x,y); if(ferma){ g.globalAlpha=.2; ell(r*.03,r*.62,r*.95,r*.2,'#3c2380'); g.globalAlpha=1; g.fillStyle='#e08a2a'; box(-r*.95,-r*.02,r*1.9,r*.72,r*.2); g.fill(); g.fillStyle='#ffb052'; box(-r*.95,-r*.08,r*1.9,r*.7,r*.2); g.fill(); ell(0,r*.02,r*.62,r*.14,'#b7631a'); g.save(); g.translate(0,r*.38); face(r*.3,true); g.restore(); g.translate(0,-r*.32); } const w=Math.sin(time*9)*(ferma?.02:.06); g.rotate(ferma?0:clamp((fx-px)/r,-.3,.3)+w); const f=(o,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(-r*.62,-r*.46+o); g.quadraticCurveTo(-r*.2,-r*.62+o,0,-r*.46+o); g.quadraticCurveTo(r*.3,-r*.34+o,r*.64,-r*.5+o); g.quadraticCurveTo(r*.52,0+o,r*.66,r*.42+o); g.quadraticCurveTo(r*.2,r*.32+o,0,r*.46+o); g.quadraticCurveTo(-r*.3,r*.58+o,-r*.64,r*.42+o); g.quadraticCurveTo(-r*.5,o,-r*.62,-r*.46+o); g.fill(); }; f(r*.07,'#b9d8ea'); f(0,'#ffffff'); g.strokeStyle='#d3e8f4'; g.lineWidth=r*.05; g.lineCap='round'; g.beginPath(); g.moveTo(-r*.38,-r*.2); g.quadraticCurveTo(0,-r*.3,r*.36,-r*.16); g.moveTo(-r*.36,r*.16); g.quadraticCurveTo(0,r*.04,r*.4,r*.16); g.stroke(); star(0,-r*.02,r*.14,'#9fdcff'); g.restore(); }
  function percorso(){
    if(fase==='sporco'&&D.via<0) return [[D.x,D.y],[S.tx,S.ty-S.r*.3]]; if(fase==='pulito'&&N.messo<0) return [[N.x,N.y],[S.px,S.py]];
    if(fase==='pulisci'&&!finito){ const m=macchie.find(m=>m.a>0); if(m){ const p=posMacchia(m); return [[sal.x,sal.y-S.r*.3],p,true]; } } return null;
  }
  function guida(){ if(hint<0||hint>1.7||presa) return; const q=percorso(); if(!q) return; const e=clamp(hint/(q[2]?.8:1.15),0,1), k=e*e*(3-2*e), a=clamp(hint*6,0,1)*clamp((1.7-hint)*4,0,1), r=S.r*.24; let x=mix(q[0][0],q[1][0],k), y=mix(q[0][1],q[1][1],k); if(q[2]&&hint>.8) x+=Math.sin((hint-.8)*22)*S.r*.4;
    g.save(); g.globalAlpha=a*.9; g.strokeStyle='#fff'; g.lineWidth=r*.34; g.lineCap='round'; g.setLineDash([.1,r*.8]); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); g.setLineDash([]); g.globalAlpha=a*.3; dot(x+2,y+5,r*1.05,'#33203f'); g.globalAlpha=a*.55; dot(x,y,r*1.35,'#fff'); g.globalAlpha=a; dot(x,y,r*.95,'#fff'); g.restore(); }
  function puzza(){ if(!(fase==='sporco'&&D.via<1)) return; const r=S.r; g.strokeStyle='#8fc75a'; g.lineCap='round'; g.lineWidth=r*.075; for(const d of [-1,0,1]){ const f=(time*.5+d*.31+9)%1, x=(D.su?S.px:D.x)+d*r*.62, y=(D.su?S.py-r*.5:D.y-r*.95)-f*r*.6; g.globalAlpha=Math.sin(f*Math.PI)*.8; g.beginPath(); for(let i=0;i<=10;i++) g.lineTo(x+Math.sin(i*.9+time*3)*r*.09,y-i*r*.055); g.stroke(); } g.globalAlpha=1; }
  function cuore(x,y,r){ g.fillStyle='#ff5d7a'; g.beginPath(); g.moveTo(x,y+r); g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); g.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); g.fill(); }
  function disegna(){
    fondo(); disBebe(); puzza();
    for(const n of nubi){ g.globalAlpha=.4*Math.sin(n.t*Math.PI); dot(n.x+Math.sin(n.t*6+n.d)*S.r*.2,n.y,S.r*(.12+n.t*.2),'#a9d977'); } g.globalAlpha=1;
    disCesto(false); if(!D.su&&D.via>=0&&D.via<1) fagotto(D.x,D.y,S.r*.78*(1-.25*D.via),D.a); disCesto(true);
    if(fase==='pulisci'||sal.y<H+S.r*1.5) salvietta(sal.x,sal.y,S.r*.86,presa!==sal);
    for(const b of schiuma){ g.globalAlpha=(1-b.t)*.9; dot(b.x,b.y,b.r*(1+b.t*.5),'#ffffff'); g.globalAlpha=(1-b.t)*.8; g.strokeStyle='#9fdcff'; g.lineWidth=b.r*.16; g.beginPath(); g.arc(b.x,b.y,b.r*(.85+b.t*.5),.2,1.7); g.stroke(); } g.globalAlpha=1;
    if(fase==='pulito'&&N.messo<.2){ const k=presa===N?1.06:1; g.globalAlpha=.2; ell(N.x+S.r*.08,N.y+S.r*(presa===N?.9:.72),S.r*.8,S.r*.16,'#3c2380'); g.globalAlpha=1; indossato(N.x,N.y,S.r*mix(.88,1,N.k)*k,0,[0,0]); }
    if(!D.su&&D.via<0) fagotto(D.x,D.y,S.r*mix(.95,.8,D.k)*(presa===D?1.08:1),0);
    for(const s of stelle){ g.globalAlpha=1-s.t*s.t; if(s.cuore) cuore(s.x+Math.sin(s.t*7+s.r)*s.r*.6,s.y,s.r*Math.min(1,s.t*6)); else star(s.x,s.y,s.r*(1-s.t*.4),'#ffe27a'); } g.globalAlpha=1; guida();
  }
  return {
    inizia,
    resize(){ if(!S.r) return; const o=S; misure(); for(const q of [D,N,sal]){ q.x=q===D&&D.su?S.px:S.tx; if(q===D) q.y=D.su?S.py:S.ty-S.r*2.2; } if(N.messo>=0){ N.x0=N.x=S.px; N.y0=N.y=S.py; } },
    enter(){ id=null; presa=null; idle=0; },
    down(i,x,y){ if(id!==null&&presa) return; id=i; giu(x,y); },
    move(i,x,y){ if(i!==id) return; const d=Math.hypot(x-px,y-py); moved+=d; idle=0; if(fase==='pulisci'&&presa===sal){ const n=Math.max(1,Math.ceil(d/(S.r*.25))); for(let k=1;k<=n;k++) strofina(mix(px,x,k/n),mix(py,y,k/n),d/n); } px=fx; fx=x; fy=y; px=x; py=y; },
    up(i){ if(i!==id) return; id=null; su(); },
    key(){ idle=0; if(fase==='sporco'&&D.via<0){ if(D.su){ D.su=false; teloV=9; } butta(); } else if(fase==='pulisci'){ const m=macchie.find(m=>m.a>0); if(m){ const p=posMacchia(m); for(let i=0;i<12;i++) strofina(p[0],p[1],S.r*.2); } } else if(fase==='pulito'&&N.messo<0) metti(); },
    update: aggiorna, draw: disegna,
    stato(){ return {fase,S,D,N,macchie:macchie.map(m=>[...posMacchia(m),m.a])}; }
  };
})();
