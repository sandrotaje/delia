/* ================= 3. Taglia le verdure ================= */
const carota = (()=>{
  /* Piccolo 3D senza librerie: X lungo la carota, Y in alto, Z verso chi guarda. La telecamera
     guarda quasi dall'alto, appena da sinistra. Si taglia trascinando il dito attraverso la carota:
     la fessura si apre dietro al dito e il pezzo si stacca quando si arriva dall'altra parte. */
  const A = 13*Math.PI/180, Bt = 66*Math.PI/180, ca=Math.cos(A), sa=Math.sin(A), cb=Math.cos(Bt), sb=Math.sin(Bt);
  const TILT = .075, ax = [Math.cos(TILT),Math.sin(TILT),0];
  let R=60, L=320, ox=0, oy=0, segs=[], sl=[], juice=[], spots=[], marks=[], leaf=null;
  let taught=false, held=null, hs=null, taughtBowl=false, AN=0, LEN=1, QR=.1, id=null, fx=0, fy=0, drag=0, free=true, lastS=null, cutting=null, kn={x:0,y:0,l:1,o:0}, grain=0, stop=0, shake=0, idle=0, nCut=0, hintT=9, lift=0, roll=1, phase='taglia', pt=0, bowl={y:0,v:0,j:0,jv:0,n:0}, glint=0;
  const P = (x,y,z)=>{ const q=-x*sa+z*ca; return [ox+x*ca+z*sa,oy-y*cb+q*sb]; };
  const ground = (sx,sy)=>{ const a=sx-ox, q=(sy-oy)/sb; return [a*ca-q*sa,a*sa+q*ca]; };
  // ---------- le verdure ----------
  // l: lunghezza e y: altezza dell'asse (in R); r(t): raggio da 0 (punta) a 1 (picciolo); skin: [base, luce, ombra]
  // slit: [bordo, fondo, interno] della fessura; hz: [minimo, ampiezza] dello scricchiolio; wet: quanto è succosa
  const round=(t,a,b)=>Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,t/a),2)))*Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,(1-t)/b),2)));
  const VERDURE = [
    {l:5.5,y:.52,skin:['#ff8b22','#ffb04a','#cf5206'],gloss:.55,mark:'rgba(176,66,0,.5)',end:'#e87412',slit:['#ffd796','#8c3200','#ffae4c'],juice:['#ffb04d','#ff9a2e','#ffd08a'],bit:'#ff8a1f',hz:[1500,3800],wet:0,
      r:t=>(.5+.5*Math.pow(t,.75))*round(t,.075,1e-9)*(t>.9?Math.sqrt(Math.max(0,1-Math.pow((t-.9)/.1,2)*.62)):1)*(1+Math.sin(t*23)*.012),face:faceCarrot,top:tuft},
    {l:5.5,y:.66,skin:['#3da548','#7ccf63','#1c6a34'],gloss:.4,stripes:'rgba(190,232,130,.5)',end:'#2f8a3e',slit:['#d9f3a8','#3f7a2c','#e6f8c4'],juice:['#d6f3a6','#b9e67f','#effbd4'],bit:'#5fbf57',hz:[2100,3600],wet:.45,
      r:t=>.84*round(t,.13,.1)*(1+Math.sin(t*17)*.018-.05*Math.pow(2*t-1,2)),face:faceCucumber,top:stub},
    {l:2.75,y:1.24,skin:['#f03a32','#ff7a5e','#b3161f'],gloss:.85,end:'#c9222a',slit:['#ff9a82','#8c0f14','#ff5c4c'],juice:['#ff4b3e','#ff7a62','#ffd27a'],bit:'#ffd98a',hz:[500,1100],wet:1,big:.82,
      r:t=>1.38*Math.pow(Math.max(0,1-Math.pow(Math.abs(2*t-1),2.25)),.5),face:faceTomato,top:calyx},
    {l:5.1,y:.86,skin:['#6a2f97','#a868d2','#3a1259'],gloss:.8,cap:.84,end:'#3f8f3f',slit:['#fff3cf','#7a5a2a','#fbeebf'],juice:['#fff3cf','#f3dfa6','#fbeebf'],bit:'#7a3aa8',hz:[900,1900],wet:.2,big:.9,
      r:t=>(.62+.52*Math.pow(Math.cos(clamp((t-.24)/.76,0,1)*Math.PI/2),1.15)+.0*t)*round(t,.24,.05),face:faceEggplant,top:stem},
  ];
  let vi=-1, V=VERDURE[0], raccolte=[], trans=null, COTTO=0, luogo=null;
  // la storia riprende da dove si era arrivati: r = verdure già tagliate, s = scena
  const SCENE={cucina:q=>inCucina(q),tavola:q=>inCucina(q,'tavola'),sporco:()=>stanza(pannolino),bagnetto:()=>stanza(bagnetto),pulito:()=>stanza(pannolino,'pulito'),vesti:()=>stanza(passeggiata),strada:()=>stanza(passeggiata,'strada'),nanna:()=>stanza(nanna)};
  const prova=SCENE.hasOwnProperty(location.hash.slice(1))?location.hash.slice(1):location.hash==='#pannolino'?'sporco':location.hash==='#passeggiata'?'vesti':null;   // scorciatoie per provare una scena, senza toccare il salvataggio
  let scena=null;
  try{ const m=JSON.parse(localStorage.getItem('verdure')); if(!prova&&m&&Array.isArray(m.r)&&m.r.every((q,i)=>q.v===i&&Array.isArray(q.p)&&q.p.length)&&m.r.length<=VERDURE.length){ raccolte=m.r; vi=m.r.length-1; if(raccolte.length===VERDURE.length) scena=SCENE.hasOwnProperty(m.s)?m.s:'cucina'; } }catch(e){}
  const salva=()=>{ if(!prova) try{ localStorage.setItem('verdure',JSON.stringify({r:raccolte,s:scena})); }catch(e){} };
  function segna(n){ if(n===null){ raccolte=[]; scena=null; } else scena=n; salva(); }
  const ESEMPIO=[[[1.6,2.05],[2.9,3.35],[4.2,4.65]],[[1.2,1.65],[2.5,2.95],[3.8,4.25]],[[.6,1],[1.2,1.6],[1.8,2.2]],[[1,1.45],[2.1,2.55],[3.2,3.65]]].map((p,v)=>({v,p}));
  // tre fettine per verdura, le più belle, vanno in cucina
  function raccogli(){ const estremo=q=>q[0]<V.l*.04||q[1]>V.l*.96?1:0;   // punta e fondo mostrerebbero la buccia
    const c=sl.map(s=>[s.a/R,s.b/R]).filter(q=>!(V.cap&&q[1]>V.l*V.cap)).map(q=>({q,r:Math.max(V.r(q[0]/V.l),V.r(q[1]/V.l),V.r((q[0]+q[1])/2/V.l))})).sort((a,b)=>(estremo(a.q)-estremo(b.q))||b.r-a.r), n=c.filter(o=>!estremo(o.q)).length||c.length, k=n?[0,Math.floor(n*.3),Math.floor(n*.6)]:[]; const p=k.map(i=>{ let [a,b]=c[i].q; const m=(a+b)/2, d=Math.min(b-a,.5)/2; return [m-d,m+d]; }); raccolte[vi]={v:vi,p:p.length?p:ESEMPIO[vi].p}; salva(); }
  function passa(fn){ if(!trans) trans={t:0,fn}; }
  function inCucina(rac,da){ segs=[]; sl=[]; cutting=null; held=null; phase='cucina'; luogo=cucina; cucina.inizia(rac,da); segna(da||'cucina'); }
  function stanza(q,da){ segs=[]; sl=[]; phase='cucina'; luogo=q; q.inizia(da); segna(da||(q===pannolino?'sporco':q===bagnetto?'bagnetto':q===passeggiata?'vesti':'nanna')); }   // le scene dopo il taglio
  const rad = s=>R*V.r(clamp(s/L,0,1));
  const axisY = s=>R*V.y+s*Math.sin(TILT)*1.02;
  const wx = (q,s)=>(s-L/2)*ax[0]+q.off;
  // dito -> posizione lungo la carota (s) e distanza dal suo asse sullo schermo (v)
  const loc = (x,y,off)=>{ const o=P(off,axisY(L/2),0), dx=x-o[0], dy=y-o[1], c=Math.cos(AN), d=Math.sin(AN); return [L/2+(dx*c+dy*d)/LEN,-dx*d+dy*c]; };
  // punto dello schermo sulla linea di taglio: s lungo la carota, v da un bordo (-r) all'altro (+r)
  const onCut = (q,s,v)=>{ const o=P(wx(q,s),axisY(s),0), r=rad(s), x=Math.sqrt(Math.max(0,1-Math.min(1,(v/r)*(v/r))))*r*QR, c=Math.cos(AN), d=Math.sin(AN); return [o[0]+x*c-v*d,o[1]+x*d+v*c]; };
  const MARKS = Array.from({length:22},(_,i)=>({s:.06+i*.042+Math.random()*.02,a:-1.1+Math.random()*2,l:.25+Math.random()*.5}));

  function fresh(){ vi=(vi+1)%VERDURE.length; V=VERDURE[vi]; L=R*V.l; segs=[{a:0,b:L,off:0,v:0,flash:9}]; sl=[]; leaf=null; roll=0; phase='arriva'; pt=0; cutting=null; nCut=0; free=true; lastS=null; juice=[]; }
  function resize(){
    cucina.resize(); bagnetto.resize(); pannolino.resize(); passeggiata.resize(); nanna.resize();
    const old=R; R=W>H?Math.min(W*.1,H*.155):Math.min(W*.155,H*.115); L=R*V.l; ox=cx-R*.3; oy=W>H?H*.5:H*.45;
    { const px=ax[0]*ca, py=-ax[1]*cb-ax[0]*sa*sb; AN=Math.atan2(py,px); LEN=Math.hypot(px,py); QR=Math.abs(-ax[0]*sa*cb+ax[1]*sb); }
    for(const q of segs){ q.a*=R/old; q.b*=R/old; q.off*=R/old; } for(const s of sl){ s.a*=R/old; s.b*=R/old; if(s.g) place(s); s.t=9; }
    juice=[]; spots=[]; marks=[]; cutting=null; id=null; held=null; kn={x:cx,y:H,l:1,o:0}; if(!segs.length&&!sl.length&&phase!=='cucina'){ if(prova) SCENE[prova](ESEMPIO); else if(scena) SCENE[scena](raccolte); else fresh(); }
  }
  // punto valido più vicino: niente fettine troppo sottili
  function choose(x,y){
    let best=null; const m=R*.24; for(const q of segs){ const a=q.a+m, b=q.b-m; if(b<a) continue; const [s0,v]=loc(x,y,q.off), s=clamp(s0,a,b), d=Math.abs(s-s0); if(!best||d<best.d) best={q,s,v,d}; } return best;
  }
  function begin(q,s,dir){ cutting={q,s,dir,p:0,want:.02,acc:0}; grain=0; idle=0; hiss(3600,0,.025,.9,1); note([420,240],0,.035,.35); buzz(10); }
  function track(x,y,dx,dy){ // un passetto del dito
    drag+=Math.hypot(dx,dy);
    if(cutting){ const k=cutting, rr=rad(k.s), v=loc(x,y,k.q.off)[1]; k.acc+=Math.hypot(dx,dy); k.want=Math.max(k.want,(k.dir*v/rr+1)/2,k.acc*.5/(2*rr)); return; }
    if(drag<R*.16) return; const c=choose(x,y); if(!c) return; const rr=rad(c.s), X=wx(c.q,c.s);
    if(Math.abs(c.v)>rr*1.12){ free=true; return; }
    if(c.d>R*.55||(!free&&lastS!==null&&Math.abs(X-lastS)<R*.55)) return;
    const dv=-dx*Math.sin(AN)+dy*Math.cos(AN); begin(c.q,c.s,Math.abs(c.v)>rr*.6?(c.v<0?1:-1):(dv<0?-1:1));
  }
  function place(s){ // atterraggio: davanti alla carota, dove c'è più spazio
    let best=null; for(let i=0;i<14;i++){ const sx=mix(W*.17,W*.83,Math.random()), lo=oy+R*1.9-(sx-ox)*.24, hi=H-(W>H?R*.85:R*1.75), sy=mix(Math.min(lo,hi),hi,Math.random()); const [x,z]=ground(sx,sy); let near=9; for(const o of sl) if(o!==s&&o.g) near=Math.min(near,Math.hypot(o.g[0]-x,o.g[1]-z)/R); const sc=near-Math.hypot(sx-s.sx,sy-s.sy)/R*.12; const bad=arrow(sx,sy)?4:0; if(!best||sc-bad>best.sc) best={x,z,sc:sc-bad}; }
    s.g=[best.x,best.z]; s.h=pile(s,sl);
  }
  const arrow=(x,y)=>y>H-(side_>=100?96:72)-R*.95&&(x<(side_>=100?96:70)+R*.9||x>W-(side_>=100?96:70)-R*.9);   // zona delle frecce
  function pile(s,list){ const r=Math.max(rad(s.a),rad(s.b)); let h=0; for(const o of list) if(o!==s&&o.g&&o.fly===undefined&&o!==held&&Math.hypot(o.g[0]-s.g[0],o.g[1]-s.g[1])<(r+Math.max(rad(o.a),rad(o.b)))*.72) h=Math.max(h,o.h+(o.b-o.a)); return Math.min(h,R*2); }
  // tolta una fettina, quelle sopra si riappoggiano
  function settle(){ const done=[]; for(const o of sl.filter(o=>o.fly===undefined&&o!==held).sort((a,b)=>a.h-b.h)){ const h=pile(o,done), d=o.h-h; if(d>1){ o.h=h; o.lf=(o.lf||0)+d; } done.push(o); } }
  // ---- fettine da mettere nella ciotola, una alla volta, con il dito
  const inside=(x,y)=>Math.abs(x-cx)<BR()*1.08&&y>bowlY()-BR()*.95&&y<bowlY()+BR()*.85;
  function carry(x,y){ const s=held, th=(s.b-s.a)/2; s.g=ground(x,y-R*.3+(th+(s.lf||0))*cb); }
  function pick(x,y){
    let best=null; for(const s of sl){ if(s.fly!==undefined||!s.last) continue; const d=Math.hypot(x-s.last[0],y-s.last[1]), r=Math.max(rad(s.a),rad(s.b)); if(d>r+R*.7) continue; const sc=(d<r*1.05?100+s.h/R*3:0)-d/R; if(!best||sc>best.sc) best={s,sc}; }
    if(!best){ ring(x,y); return note([240*vary(),180],0,.1,.2); }
    held=best.s; held.h=0; held.lv=0; held.vx=held.vy=0; held.path=0; settle(); hs=null; hiss(2200,0,.04,.35,1); note([330*vary(),560],0,.08,.25,'triangle'); buzz(10);
  }
  function release(){
    const s=held; if(!s) return; held=null; const [x,y]=s.last||[0,0], fling=s.vy<-R*7&&Math.abs(x+s.vx*.25-cx)<BR()*1.3&&y+s.vy*.35<bowlY()+BR()*.6;
    if(inside(x,y)||inside(fx,fy)||fling){ s.fly=0; s.i=bowl.n+sl.filter(o=>o!==s&&o.fly!==undefined&&o.fly<1).length; s.fT=clamp(Math.hypot(x-cx,y-bowlY())/(R*15),.17,.42); s.from=[x,y]; hiss(1800,0,.05,.2,.8); return; }
    const sx=clamp(x,W*.13,W*.87), sy0=clamp(y,R,H-(W>H?R:R*1.75)), sy=arrow(sx,sy0)?H-(side_>=100?96:72)-R:sy0; s.g=ground(sx,sy); s.h=pile(s,sl); s.lv=0; if(s.path<R*.3){ hintT=0; hs=s; }
  }
  function hop(q,dir){
    const m=(q.a+q.b)/2, p=[wx(q,m),axisY(m),0], [sx,sy]=P(...p), r=Math.max(rad(q.a),rad(q.b));
    const s={a:q.a,b:q.b,p,sx,sy:sy+R*2,t:0,T:.52+Math.random()*.1,up:R*(1.5+Math.random()*.7),spin:dir<0?1:-1,tw:(Math.random()-.5)*.22,flash:0,lands:0,seed:Math.random()*9,g:null,h:0}; place(s); sl.push(s);
    if(q.b>=L-1){ leaf={x:sx+R,y:sy-R*.4,vx:R*3,vy:-R*7,a:-.3,va:5,t:0}; }
  }
  function split(){
    const {q,s}=cutting, i=segs.indexOf(q), l={a:q.a,b:s,off:q.off,v:-R*3.4,flash:9}, r={a:s,b:q.b,off:q.off,v:R*2.6,flash:0}, X=wx(q,s);
    segs.splice(i,1,l,r); cutting=null; free=false; lastS=X; nCut++; idle=0; stop=calm?0:.055; shake=1; const small=R*.86;
    for(const [o,d] of [[l,-1],[r,1]]) if(o.b-o.a<small){ segs.splice(segs.indexOf(o),1); hop(o,d); }
    // TOC: colpo sul tagliere + schiocco della carota
    hiss(3400*vary(),0,.03,1,.7); hiss(1300,.004,.05,.9,.8); note([230*vary(),92],0,.085,.9); note([72,48],0,.13,.7); hiss(V.hz[0]+V.hz[1],.012,.05,.5,1.2); if(V.wet){ hiss(620,.01,.13,.55*V.wet,.7); note([420,130],.012,.1,.28*V.wet); }
    note([[392,440,523,587,659,784,880,1047][nCut%8]],.05,.28,.12,'triangle'); buzz([28,12,10]);
    marks.push([X,-R*(.8+Math.random()*.3),R*(.9+Math.random()*.4)]); if(marks.length>40) marks.shift();
    const rr=rad(s), y=axisY(s); for(let k=0;k<(calm?0:18+V.wet*16);k++){ const a=Math.random()*TAU, v=R*(2+Math.random()*5.5); juice.push({x:X-R*.05,y:y+Math.sin(a)*rr*.8,z:Math.cos(a)*rr*.8,vx:(Math.random()-.5)*R*8,vy:Math.abs(Math.sin(a))*v+R*2,vz:Math.cos(a)*v+R*.6,r:R*(.025+Math.random()*.045),bit:k%4===0,c:V.juice[k%3]}); }
    if(!segs.length){ phase='finita'; pt=0; }
  }
  function chopSound(dt,v){ // scricchiolio: tanti granelli, più fitti se si va veloci
    grain-=v/R; while(grain<0){ grain+=.075; hiss(V.hz[0]+Math.random()*V.hz[1],Math.random()*.012,.016+Math.random()*.014,.35+Math.random()*.45,1.6); if(Math.random()<.4) note([300+Math.random()*250,160],0,.02,.2); if(Math.random()<.35) buzz(6); }
  }
  return {
    resize,
    passa, stanza, segna,
    ricomincia(){ segna(null); vi=-1; phase='arriva'; fresh(); },
    // usati dalla cucina: raggio (in R), colore del succo e disegno di una fettina qualsiasi, anche cotta
    raggio(p){ const v=VERDURE[p.v]; return Math.max(v.r(p.a/v.l),v.r(p.b/v.l),v.r((p.a+p.b)/2/v.l)); },
    colore: v=>VERDURE[v].juice[0],
    pezzo(p,x,y,n,k,cook){ const v0=V, l0=L; V=VERDURE[p.v]; L=R*V.l; COTTO=clamp(cook,0,1); piece(x,y,n,p.a*R,p.b*R,0,9,k/R); COTTO=0; V=v0; L=l0; },
    enter(){ id=null; cutting=null; idle=0; if(phase==='cucina') return luogo.enter(); if(phase==='via') pt=Math.max(pt,.61); },
    down(i,x,y){ if(trans) return; if(phase==='cucina') return luogo.down(i,x,y); id=i; fx=x; fy=y; drag=0; free=true; lastS=null; idle=0; hintT=9; if(phase==='ciotola'&&!bowl.joy) return pick(x,y); if(phase!=='taglia'){ ring(x,y); return note([240*vary(),180],0,.1,.2); } hiss(4200,0,.09,.14,3); note([900,1300],0,.05,.05); },
    move(i,x,y){
      if(phase==='cucina') return luogo.move(i,x,y);
      if(i!==id) return; idle=0; hintT=9; const n=Math.max(1,Math.ceil(Math.hypot(x-fx,y-fy)/(R*.12))), dx=(x-fx)/n, dy=(y-fy)/n;
      if(phase==='taglia') for(let k=1;k<=n;k++) track(fx+dx*k,fy+dy*k,dx,dy); if(held) held.path+=Math.hypot(x-fx,y-fy); fx=x; fy=y;
    },
    up(i){ if(phase==='cucina') return luogo.up(i); if(i!==id) return;  id=null; if(held) return release(); if(cutting) cutting.want=cutting.want>.3?1.1:-1; else if(drag<R*.16&&phase==='taglia'){ hintT=0; idle=0; } },   // un tocco mostra come si fa
    key(k){ if(trans) return; if(phase==='cucina') return luogo.key(k); if(phase==='ciotola'&&!held){ const s=sl.find(s=>s.fly===undefined); if(s){ held=s; s.vx=s.vy=0; s.path=R; fx=cx; fy=bowlY(); release(); } return; } if(phase==='taglia'&&!cutting&&segs[0]){ begin(segs[0],segs[0].a+Math.min(R*.5,(segs[0].b-segs[0].a)/2),-1); cutting.want=1.1; } },
    update(dt0){
      if(trans){ const w=trans.t; trans.t+=dt0/1.05; if(w<.5&&trans.t>=.5){ trans.fn(); hiss(900,0,.2,.3,.8); note([330,660],0,.2,.18); } if(trans.t>=1) trans=null; }
      if(phase==='cucina') return luogo.update(dt0);
      if(stop>0){ stop-=dt0; dt0*=.06; } const dt=dt0;
      idle+=dt; hintT+=dt; glint+=dt; pt+=dt; shake*=Math.exp(-dt*13);
      // ---- coltello
      const play=phase==='taglia'; lift+=((play&&roll===1?0:1)-lift)*(1-Math.exp(-dt*(play?9:5)));
      if(cutting){ // la lama insegue il dito, con un po' di resistenza
        const k=cutting, rr=rad(k.s), was=k.p, d=k.want-k.p; k.p+=d>0?Math.min(d,Math.max(d*(1-Math.exp(-dt*24)),(k.want>=1?R*13:R*2)*dt/(2*rr))):d*(1-Math.exp(-dt*12));
        if(k.p>was) chopSound(dt,(k.p-was)*2*rr); if(k.want<0&&k.p<.02) cutting=null; else if(k.p>=.985) split();
      }
      // verso l'alto taglia la punta, verso il basso la lama resta dietro al dito: il manico è sempre in basso
      { let o=0; const back=R*2.3; if(cutting) o=cutting.dir>0?back:R*.1; else if(id!==null&&segs.length) o=loc(fx,fy,0)[1]<0?back:R*.1; kn.o+=(o-kn.o)*(1-Math.exp(-dt*(cutting?30:18))); }
      { const g0=restAt(); let t=g0, l=1; if(cutting){ const k=cutting; t=onCut(k.q,k.s,k.dir*(2*clamp(k.p,0,1)-1)*rad(k.s)); l=0; } else if(id!==null&&play){ t=[fx,fy]; l=.55; } else if(hintT<1.5&&g0[2]){ const e=clamp(hintT/1.1,0,1), k=e*e*(3-2*e); t=onCut(g0[2],g0[3],mix(1.5,-1.6,k)*rad(g0[3])); l=.6; }
        const f=1-Math.exp(-dt*(cutting?60:id!==null?38:hintT<1.5?16:9)); kn.x+=(t[0]-kn.x)*f; kn.y+=(t[1]-kn.y)*f; kn.l+=(l-kn.l)*(1-Math.exp(-dt*22)); }
      if(idle>HINT_AFTER&&play&&id===null){ idle=0; hintT=0; }
      // ---- pezzi rimasti
      const gap=R*.17; segs.forEach((q,i)=>{ q.flash+=dt; [q.off,q.v]=spring(q.off,q.v,150,15,dt,(i-(segs.length-1)/2)*gap); });
      // ---- fettine
      if(held){ const o=held.last?[held.last[0],held.last[1]]:[fx,fy]; held.lf=(held.lf||0)+(R*1.1-(held.lf||0))*(1-Math.exp(-dt*18)); carry(fx,fy); if(dt>0){ held.vx=mix(held.vx,(fx-(held.px??fx))/dt,.35); held.vy=mix(held.vy,(fy-(held.py??fy))/dt,.35); } held.px=fx; held.py=fy; }
      for(const s of sl) if(s!==held){ s.px=s.py=undefined; if(s.lf>0||s.lv>0){ s.lv=(s.lv||0)-R*30*dt; s.lf=(s.lf||0)+s.lv*dt; if(s.lf<=0){ s.lf=0; if(s.lv<-R*2){ note([330*vary(),120],0,.06,.35); hiss(1500,0,.03,.4,.9); s.lv*=-.3; } else s.lv=0; } } }
      for(const s of sl){ s.t+=dt; s.flash+=dt; const n=s.t<s.T?0:s.t<s.T+.2?1:2; if(n>s.lands){ s.lands=n; const v=n===1?1:.35, big=Math.max(rad(s.a),rad(s.b))/R; note([mix(420,230,big)*vary(),120],0,.06,.42*v); hiss(1500,0,.03,.5*v,.9); if(n===1) buzz(7); } }
      for(const j of juice){ j.vy-=R*26*dt; j.x+=j.vx*dt; j.y+=j.vy*dt; j.z+=j.vz*dt; if(j.y<0){ j.dead=true; spots.push({x:j.x,z:j.z,r:j.r*1.5,t:0,c:j.c,bit:j.bit}); } } juice=juice.filter(j=>!j.dead);
      for(const s of spots) s.t+=dt; spots=spots.filter(s=>s.t<5).slice(-130);
      if(leaf){ leaf.t+=dt; leaf.vy+=R*20*dt; leaf.x+=leaf.vx*dt; leaf.y+=leaf.vy*dt; leaf.a+=leaf.va*dt; if(leaf.y>H+R*3) leaf=null; }
      // ---- arrivo della carota e gran finale
      if(phase==='arriva'){ const was=roll; roll=Math.min(1,pt/.55); if(was<1&&roll===1){ phase='taglia'; idle=0; if(!taught){ taught=true; hintT=-.5; } shake=.7; segs[0].v=-R*3; note([150,75],0,.12,.6); hiss(700,0,.07,.5); buzz(20); } }
      if(phase==="finita"&&pt>1){ phase='ciotola'; pt=0; bowl={y:-H*.5,v:0,j:0,jv:0,n:0}; sl.sort((a,b)=>b.h-a.h); note([700,300],0,.35,.15); }
      if(phase==='ciotola'){
        if(pt<.05) idle=0; [bowl.y,bowl.v]=spring(bowl.y,bowl.v,110,14,dt,0); [bowl.j,bowl.jv]=spring(bowl.j,bowl.jv,260,10,dt);
        for(const s of sl) if(s.fly!==undefined&&s.fly<1){ s.fly=Math.min(1,s.fly+dt/s.fT); if(s.fly===1){ bowl.jv+=4.2; bowl.n++; const k=bowl.n/sl.length; note([[523,587,659,784,880,1047,1175,1319][Math.min(7,Math.floor(k*7.99))]],.02,.3,.26,'triangle'); note([210,105],0,.08,.5); hiss(1100,0,.04,.5,.9); buzz(14); idle=0; } }
        if(bowl.n===sl.length&&!bowl.joy){ if(!bowl.end) bowl.end=pt; if(pt>bowl.end+.3){ bowl.joy=true; bowl.jv+=9; confetti(cx,bowlY(),26,['#ff8a1f','#ffd23f','#ffffff','#5fd36c']); [523,659,784,1047].forEach((f,i)=>note([f],i*.1,.45,.22,'triangle')); buzz([20,40,30]); } }
        if(!taughtBowl&&pt>.9||idle>HINT_AFTER&&!held&&!bowl.joy){ taughtBowl=true; idle=0; hintT=0; hs=sl.filter(s=>s.fly===undefined).sort((a,b)=>b.h-a.h)[0]||null; if(hs) hs.lv=R*4; }
        if(bowl.joy&&pt>bowl.end+2.2){ phase='via'; pt=0; note([400,900],0,.3,.16); }
      }
      if(phase==='via'){ bowl.y-=dt*H*2.2*Math.min(1,pt*4); if(pt>.6&&!trans){ raccogli(); if(raccolte.length===VERDURE.length) passa(()=>inCucina(raccolte)); else fresh(); } }
    },
    draw(){ if(phase==='cucina') luogo.draw(); else disegna(); sipario(); }
  };
  // cerchio che copre e scopre la scena
  function sipario(){ if(!trans) return; const a=Math.min(1,trans.t), M=Math.hypot(W,H)*.56; g.fillStyle='#ff8b22'; g.beginPath(); if(a<.5){ const e=a*2; g.arc(cx,H/2,M*e*e*(3-2*e)+1,0,TAU); } else { const e=a*2-1; g.rect(-9,-9,W+18,H+18); g.arc(cx,H/2,M*e*e*(3-2*e)+1,0,TAU,true); } g.fill(); const k=Math.sin(Math.PI*clamp((a-.25)*2,0,1)); if(k>0){ g.save(); g.translate(cx,H/2); face(U*k,true,'#fff'); g.restore(); } }
  function disegna(){
      const m=calm?0:1, sh=shake*R*.075*m, z=1+shake*.012*m; g.save(); g.translate(cx+Math.sin(time*90)*sh*.4,H/2+Math.cos(time*77)*sh+shake*R*.05*m); g.scale(z,z); g.translate(-cx,-H/2);
      // tagliere
      g.fillStyle='#2bb3a3'; g.fillRect(-20,-20,W+40,H+40); g.save(); g.translate(ox,oy); g.rotate(Math.atan2(-sa*sb,ca)); g.fillStyle='#33bdad'; for(let y=-H*1.2;y<H*1.2;y+=R*1.5) g.fillRect(-W*2-H,y,W*4+H*2,R*.75); g.restore();
      g.lineCap='round'; g.strokeStyle='rgba(6,84,78,.22)'; for(const [x,a,b] of marks){ const p=P(x,0,a), q=P(x,0,b); g.lineWidth=2.2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
      for(const s of spots){ const p=P(s.x,0,s.z); g.globalAlpha=(s.bit?1:.6)*Math.min(1,(5-s.t)); g.fillStyle=s.c; g.beginPath(); g.ellipse(p[0],p[1],s.r*1.5,s.r*(s.bit?1.1:.9),0,0,TAU); g.fill(); } g.globalAlpha=1;
      // ombra e carota
      const slide=roll<1?(1-Math.pow(roll,2)*(3-2*roll))*(W*1.1):0; g.save(); g.translate(slide,0);
      const parts=segs;
      for(const q of parts){ const s=(q.a+q.b)/2, c=P(wx(q,s)+R*.14,axisY(s)*.5,R*.16); piece(c[0],c[1],ax,q.a,q.b,1); }
      for(const q of [...parts].sort((a,b)=>b.a-a.a)){ const s=(q.a+q.b)/2, c=P(wx(q,s),axisY(s),0); if(q.b>=L-1) greens(wx(q,L)); piece(c[0],c[1],ax,q.a,q.b,0,q.flash); if(cutting&&cutting.q===q) slit(); }
      g.restore();
      // fettine atterrate e in volo
      const onB=[], air=[], inB=[]; for(const s of sl){ if(s===held) continue; if(s.fly===1) inB.push(s); else (s.fly!==undefined||s.t<s.T?air:onB).push(s); }
      onB.sort((a,b)=>(a.h-b.h)||(P(a.g[0],0,a.g[1])[1]-P(b.g[0],0,b.g[1])[1])); for(const s of onB) slice(s,true); for(const s of onB.length?onB:[]) slice(s,false);
      for(const s of air) if(s.fly===undefined) slice(s,true);
      guide(); knife();
      for(const s of air) if(s.fly===undefined) slice(s,false);
      for(const j of juice){ const p=P(j.x,j.y,j.z); if(j.bit){ g.save(); g.translate(...p); g.rotate(j.x); g.fillStyle=V.bit; g.fillRect(-j.r*1.3,-j.r,j.r*2.6,j.r*2); g.restore(); } else dot(p[0],p[1],j.r,j.c); }
      if(leaf){ g.save(); g.translate(leaf.x,leaf.y); g.rotate(leaf.a); V.top(R); g.restore(); }
      if(phase==='ciotola'||phase==='via'){ bowlDraw(0); for(const s of inB) inBowl(s); bowlDraw(1); for(const s of air) if(s.fly!==undefined) flying(s); if(held){ slice(held,true); slice(held,false); } guideBowl(); }
      g.restore();
  }

  /* ---------- disegno dei pezzi ---------- */
  function shadeOf(t,c=V.skin){ return t>0?mixc(c[0],c[1],Math.min(1,t)):mixc(c[0],c[2],Math.min(1,-t)); }
  // un pezzo di carota da a a b, centrato nel punto (x,y) dello schermo, con asse n nello spazio
  function piece(x,y,n,a,b,shadow,flash=9,k=1){
    const q0=-n[0]*sa+n[2]*ca, px=n[0]*ca+n[2]*sa, py=-n[1]*cb+q0*sb, dep=clamp(q0*cb+n[1]*sb,-1,1), len=Math.hypot(px,py), an=Math.atan2(py,px), q=Math.abs(dep), mid=(a+b)/2;
    const near=dep<0?a:b, far=dep<0?b:a, N=Math.max(2,Math.ceil((b-a)/(R*.055))), X=s=>(s-mid)*len;
    g.save(); g.translate(x,y); g.scale(k,k); g.rotate(an);
    const body=()=>{ g.beginPath(); for(let i=0;i<=N;i++){ const s=mix(a,b,i/N); g.lineTo(X(s),-rad(s)); } for(let i=N;i>=0;i--){ const s=mix(a,b,i/N); g.lineTo(X(s),rad(s)); } g.closePath(); g.fill(); const e=s=>{ g.beginPath(); g.ellipse(X(s),0,rad(s)*q,rad(s),0,0,TAU); g.fill(); }; e(far); e(near); };
    if(shadow){ g.fillStyle='#168a7e'; body(); g.restore(); return; }
    // luce dall'alto a sinistra, sempre coerente mentre la fetta gira
    const lv=-(-Math.sin(an)*-.35+Math.cos(an)*-.94), rm=Math.max(rad(a),rad(b),rad(mid),rad(mix(a,b,.25)),rad(mix(a,b,.75)),1), gr=g.createLinearGradient(0,-rm,0,rm); gr.addColorStop(0,shadeOf(lv*.75)); gr.addColorStop(.26,shadeOf(lv*1.05)); gr.addColorStop(.55,shadeOf(-lv*.1)); gr.addColorStop(1,shadeOf(-lv*1.05)); g.fillStyle=gr; body();
    // rughette della buccia
    const side=dep<0?1:-1; g.lineCap='round'; if(V.cap&&b>L*V.cap){ // calotta verde con il bordo a punte
      const s0=Math.max(a,L*V.cap), c2=['#4fae4a','#8ad86a','#256b33'], g2=g.createLinearGradient(0,-rm,0,rm); g2.addColorStop(0,shadeOf(lv*.75,c2)); g2.addColorStop(.3,shadeOf(lv,c2)); g2.addColorStop(1,shadeOf(-lv,c2)); g.fillStyle=g2;
      const pt=(q1,t)=>[X(q1)+side*Math.cos(t)*rad(q1)*q,Math.sin(t)*rad(q1)];
      g.beginPath(); for(let i=0;i<=10;i++) g.lineTo(...pt(s0,-Math.PI/2+i*Math.PI/10)); for(let i=0;i<=8;i++) g.lineTo(...pt(mix(s0,b,i/8),Math.PI/2)); for(let i=10;i>=0;i--) g.lineTo(...pt(b,-Math.PI/2+i*Math.PI/10)); for(let i=8;i>=0;i--) g.lineTo(...pt(mix(s0,b,i/8),-Math.PI/2)); g.closePath(); g.fill();
      if(a<L*V.cap) for(let i=0;i<4;i++){ const t=-Math.PI/2+i*Math.PI/4, s1=Math.min(b,s0+R*.06), s2=Math.max(a,s0-R*(i%2?.46:.32)); g.beginPath(); g.moveTo(...pt(s1,t)); g.lineTo(...pt(s2,t+Math.PI/8)); g.lineTo(...pt(s1,t+Math.PI/4)); g.lineTo(...pt(s1,t+Math.PI/8)); g.closePath(); g.fill(); } }
    if(V.stripes&&len>.3){ g.strokeStyle=V.stripes; for(const t of [-1.05,-.62,-.2,.22,.64,1.06]){ g.lineWidth=R*.05*Math.cos(t*.8); g.beginPath(); for(let i=0;i<=N;i++){ const s=mix(a,b,i/N); g.lineTo(X(s)+side*Math.cos(t)*rad(s)*q,Math.sin(t+Math.sin(s/R*2+t*9)*.03)*rad(s)); } g.stroke(); } }
    g.strokeStyle=V.mark; if(V.mark) for(const w of MARKS){ const s=w.s*L; if(s<a+R*.05||s>b-R*.05) continue; const r=rad(s); g.lineWidth=R*.028; g.beginPath(); for(let i=0;i<=6;i++){ const t=w.a+w.l*i/6; g.lineTo(X(s)+side*Math.cos(t)*r*q,Math.sin(t)*r); } g.stroke(); }
    if(len>.4&&b-a>R*.5){ g.strokeStyle='rgba(255,246,230,'+V.gloss+')'; g.lineWidth=R*(.05+V.gloss*.06); g.beginPath(); const s0=a+R*.16, s1=b-R*.16; for(let i=0;i<=N;i++){ const s=mix(s0,s1,i/N); g.lineTo(X(s)+side*rad(s)*q*.55,-rad(s)*.66); } g.stroke(); }
    // faccia tagliata
    const r=rad(near); if(r>R*.05&&near>0&&near<L){ g.translate(X(near),0); g.scale(Math.max(q,.01),1); V.face(r); if(COTTO) rosola(r); g.globalAlpha=.5; g.strokeStyle='#fff'; g.lineWidth=r*.06; g.lineCap='round'; g.beginPath(); g.arc(0,0,r*.74,1.08*Math.PI,1.42*Math.PI); g.stroke(); g.globalAlpha=1; if(flash<.35){ g.globalAlpha=.75*(1-flash/.35); dot(0,0,r,'#fff'); g.globalAlpha=1; } }
    else if(near>=L){ g.translate(X(near),0); g.scale(Math.max(q,.01),1); dot(0,0,r,V.end); dot(0,0,r*.4,'#7fae3a'); }
    g.restore();
  }
  function rosola(r){ // doratura che cresce: bordo più scuro e segni della padella
    const c=COTTO, q=g.createRadialGradient(0,0,r*.2,0,0,r); q.addColorStop(0,'rgba(196,110,20,'+.2*c+')'); q.addColorStop(.7,'rgba(178,88,10,'+.38*c+')'); q.addColorStop(1,'rgba(104,44,4,'+.78*c+')'); g.fillStyle=q; g.beginPath(); g.arc(0,0,r,0,TAU); g.fill();
    if(c>.35){ g.save(); g.beginPath(); g.arc(0,0,r*.93,0,TAU); g.clip(); g.globalAlpha=(c-.35)*.75; g.strokeStyle='#6b2f08'; g.lineWidth=r*.11; g.lineCap='round'; for(const d of [-.46,0,.46]){ g.beginPath(); g.moveTo(-r*.62,d*r-r*.28); g.lineTo(r*.62,d*r+r*.28); g.stroke(); } g.restore(); g.globalAlpha=1; }
  }
  function faceCarrot(r){
    dot(0,0,r,'#f07a14'); dot(0,0,r*.945,'#ffa63d'); dot(0,0,r*.86,'#ffb556');
    g.strokeStyle='rgba(255,226,170,.75)'; g.lineWidth=r*.035; g.lineCap='round'; g.beginPath(); for(let i=0;i<14;i++){ const a=i*TAU/14+.2; g.moveTo(Math.cos(a)*r*.56,Math.sin(a)*r*.56); g.lineTo(Math.cos(a)*r*(i%2?.76:.7),Math.sin(a)*r*(i%2?.76:.7)); } g.stroke();
    g.fillStyle='#ff9226'; g.beginPath(); for(let i=0;i<=40;i++){ const a=i/40*TAU, q=r*(.44+.035*Math.cos(a*7)); g.lineTo(Math.cos(a)*q,Math.sin(a)*q); } g.fill(); dot(0,0,r*.31,'#ffbf66'); g.strokeStyle='rgba(240,128,24,.7)'; g.lineWidth=r*.03; g.beginPath(); for(let i=0;i<7;i++){ const a=i*TAU/7; g.moveTo(Math.cos(a)*r*.08,Math.sin(a)*r*.08); g.lineTo(Math.cos(a)*r*.24,Math.sin(a)*r*.24); } g.stroke();
  }
  function faceCucumber(r){
    dot(0,0,r,'#2f8f3e'); dot(0,0,r*.93,'#9fd96c'); dot(0,0,r*.87,'#d8f2a8'); dot(0,0,r*.78,'#e9f9c8');
    g.fillStyle='#cfeea0'; g.beginPath(); for(let i=0;i<=48;i++){ const a=i/48*TAU, q=r*(.5+.075*Math.cos(a*3)); g.lineTo(Math.cos(a)*q,Math.sin(a)*q); } g.fill();
    g.strokeStyle='#e9f9c8'; g.lineWidth=r*.06; g.lineCap='round'; g.beginPath(); for(let i=0;i<3;i++){ const a=i*TAU/3+TAU/6; g.moveTo(0,0); g.lineTo(Math.cos(a)*r*.42,Math.sin(a)*r*.42); } g.stroke();
    for(let i=0;i<12;i++){ const a=i*TAU/12+(i%4-1.5)*.05, d=r*(i%2?.4:.3); g.save(); g.rotate(a); g.fillStyle='#a9d873'; g.beginPath(); g.ellipse(d,r*.012,r*.095,r*.044,0,0,TAU); g.fill(); g.fillStyle='#fbfde6'; g.beginPath(); g.ellipse(d,0,r*.085,r*.036,0,0,TAU); g.fill(); g.restore(); }
  }
  function faceTomato(r){
    dot(0,0,r,'#d3222a'); dot(0,0,r*.955,'#ff6a55'); dot(0,0,r*.9,'#ff5445');
    for(let i=0;i<5;i++){ g.save(); g.rotate(i*TAU/5+.3); g.fillStyle='#ff9179'; const lob=(k)=>{ g.beginPath(); g.moveTo(r*.27,0); g.bezierCurveTo(r*.36,-r*.3*k,r*.62,-r*.44*k,r*.76*k,-r*.2*k); g.bezierCurveTo(r*.83*k,-r*.06,r*.83*k,r*.06,r*.76*k,r*.2*k); g.bezierCurveTo(r*.62,r*.44*k,r*.36,r*.3*k,r*.27,0); g.fill(); }; lob(1); g.fillStyle='#c91f22'; lob(.9);
      g.fillStyle='rgba(255,120,80,.5)'; g.beginPath(); g.ellipse(r*.55,-r*.06,r*.14,r*.17,0,0,TAU); g.fill();
      for(const [x,y,a] of [[.45,-.1,.5],[.45,.11,-.5],[.6,-.19,.2],[.61,.19,-.2],[.62,0,0]]){ g.save(); g.translate(x*r,y*r); g.rotate(a); g.fillStyle='#ffb35c'; g.beginPath(); g.ellipse(0,r*.01,r*.062,r*.042,0,0,TAU); g.fill(); g.fillStyle='#ffe6a6'; g.beginPath(); g.ellipse(0,0,r*.05,r*.032,0,0,TAU); g.fill(); g.restore(); } g.restore(); }
    dot(0,0,r*.2,'#ff9a84'); dot(0,0,r*.09,'#ffc0ad');
  }
  function faceEggplant(r){
    dot(0,0,r,'#542080'); dot(0,0,r*.935,'#e2cf98'); dot(0,0,r*.9,'#fbf1cf'); g.fillStyle='#f3e2ae'; g.beginPath(); for(let i=0;i<=48;i++){ const a=i/48*TAU, q=r*(.58+.05*Math.cos(a*5)); g.lineTo(Math.cos(a)*q,Math.sin(a)*q); } g.fill(); dot(0,0,r*.24,'#fbf1cf');
    for(let i=0;i<22;i++){ const a=i*2.4, d=r*(.3+((i*7)%10)*.026); g.save(); g.rotate(a); g.fillStyle='#c79a52'; g.beginPath(); g.ellipse(d,0,r*.038,r*.02,0,0,TAU); g.fill(); g.restore(); }
  }
  // ---------- piccioli e foglie ----------
  function stub(q){ g.fillStyle='#1c6a34'; box(-q*.1,-q*.1,q*.42,q*.24,q*.1); g.fill(); g.fillStyle='#6fbf55'; box(-q*.1,-q*.13,q*.4,q*.2,q*.09); g.fill(); }
  function calyx(q){ for(const [a,l,c] of [[-1.35,1.15,'#2f9a48'],[1.35,1.15,'#2f9a48'],[-.75,1,'#43b95c'],[.75,1,'#43b95c']]){ g.save(); g.translate(-q*.12,0); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(0,-q*.14); g.quadraticCurveTo(q*l*.5,-q*.26,q*l,q*.05); g.quadraticCurveTo(q*l*.5,q*.2,0,q*.14); g.fill(); g.restore(); } g.strokeStyle='#2c7a3c'; g.lineWidth=q*.2; g.lineCap='round'; g.beginPath(); g.moveTo(-q*.1,0); g.quadraticCurveTo(q*.4,0,q*.58,-q*.2); g.stroke(); g.strokeStyle='#5fc968'; g.lineWidth=q*.08; g.beginPath(); g.moveTo(0,-q*.04); g.quadraticCurveTo(q*.4,-q*.05,q*.55,-q*.22); g.stroke(); }
  function stem(q){ g.strokeStyle='#256b33'; g.lineWidth=q*.36; g.lineCap='round'; g.beginPath(); g.moveTo(-q*.2,0); g.quadraticCurveTo(q*.45,q*.02,q*.8,-q*.26); g.stroke(); g.strokeStyle='#62bd55'; g.lineWidth=q*.24; g.beginPath(); g.moveTo(-q*.2,-q*.03); g.quadraticCurveTo(q*.45,-q*.02,q*.78,-q*.28); g.stroke(); }
  function tuft(q){ for(const [a,l,c] of [[-.75,1.25,'#2f9a48'],[.62,1.2,'#2f9a48'],[-.4,1.65,'#43b95c'],[.3,1.6,'#43b95c'],[-.05,1.9,'#5fd36c']]){ g.save(); g.rotate(a+(calm?0:Math.sin(time*2.2+a*5)*.04)); g.fillStyle=c; g.beginPath(); g.moveTo(0,-q*.07); g.quadraticCurveTo(q*l*.45,-q*.1,q*l*.55,-q*.2); g.quadraticCurveTo(q*l*.95,-q*.34,q*l,0); g.quadraticCurveTo(q*l*.95,q*.34,q*l*.55,q*.2); g.quadraticCurveTo(q*l*.45,q*.1,0,q*.07); g.fill(); g.strokeStyle='rgba(255,255,255,.3)'; g.lineWidth=q*.04; g.lineCap='round'; g.beginPath(); g.moveTo(q*l*.3,0); g.lineTo(q*l*.85,0); g.stroke(); g.restore(); } }
  function greens(x){ const p=P(x-R*.05,axisY(L),0); g.save(); g.translate(...p); g.rotate(Math.atan2(-sa*sb,ca)-.08); V.top(R); g.restore(); }
  function slice(s,shadow){
    const t=s.t/s.T, r=Math.max(rad(s.a),rad(s.b)), e=clamp(t,0,1), th=(s.b-s.a)/2, end=s.h+th+R*.02; let X=mix(s.p[0],s.g[0],e), Z=mix(s.p[2],s.g[1],e), Y=mix(s.p[1],end,e)+4*s.up*e*(1-e), wob=0;
    if(t>=1){ const u=s.t-s.T; if(u<.2) Y+=R*.34*4*(u/.2)*(1-u/.2); else if(u<.32) Y+=R*.08*4*((u-.2)/.12)*(1-(u-.2)/.12); wob=Math.exp(-u*8)*Math.sin(u*30)*.3; } Y+=s.lf||0;
    const full=Math.PI/2+(calm?0:Math.PI*2), k=e*e*(3-2*e), tl=s===held&&!calm?clamp(s.vx/(R*40),-.35,.35):0, a=tl+s.spin*full*k+TILT*(1-k)+(t>=1?0:0), yaw=s.tw*k+wob*.4, n=[Math.cos(a+wob),Math.sin(a+wob)*Math.cos(yaw),Math.sin(a+wob)*Math.sin(yaw)];
    if(shadow){ const c=P(X+Y*.2,s.h*.9,Z+Y*.12), q=1+Y/R*.05; g.globalAlpha=clamp(1-(Y-end)/(R*4),.35,1)*.55*clamp(e*2.5-.4,0,1); g.fillStyle='#0d6f66'; g.beginPath(); g.ellipse(c[0]+R*.06,c[1]+R*.06,r*q,mix(r*.35,r*sb,k)*q,0,0,TAU); g.fill(); g.globalAlpha=1; return; }
    const c=P(X,Y,Z); s.last=[c[0],c[1],n]; piece(c[0],c[1],n,s.a,s.b,0,s.flash,1+Math.max(0,Y-end)/R*.13);
  }
  // posizione di riposo del coltello: sotto il pezzo più lungo, manico verso chi gioca, pronto a salire
  function restAt(){ let q=null; for(const o of segs) if(!q||o.b-o.a>q.b-q.a) q=o; if(!q) return [cx,H*.9]; const s=clamp((q.a+q.b)/2-R*.5,q.a+R*.25,q.b-R*.25), p=onCut(q,s,rad(s)), b=calm?0:Math.sin(time*2.4)*R*.06; return [p[0]+R*.08,p[1]+R*.5+b,q,s]; }
  function slit(){ // la fessura: larga dove si è già passati, chiusa sotto la lama
    const {q,s,dir,p}=cutting, rr=rad(s), t1=Math.asin(clamp(dir*(2*clamp(p,0,1)-1),-1,1)), t0=-dir*Math.PI/2, o=P(wx(q,s),axisY(s),0), N=18, w0=R*(.09+.24*clamp(p,0,1));
    g.save(); g.translate(...o); g.rotate(AN); const at=(i,k)=>{ const e=i/N, t=mix(t0,t1,e), w=w0*Math.pow(1-e,.7)*k; return [Math.cos(t)*rr*QR+w,Math.sin(t)*rr]; };
    const strip=(a,b,col)=>{ g.fillStyle=col; g.beginPath(); for(let i=0;i<=N;i++) g.lineTo(...at(i,a)); for(let i=N;i>=0;i--) g.lineTo(...at(i,b)); g.closePath(); g.fill(); };
    strip(-1.25,1.25,V.slit[0]); strip(-1,1,V.slit[1]); strip(.1,1,V.slit[2]); g.restore();
  }
  function guide(){ // il dito che mostra il gesto
    if(hintT<0||hintT>1.5||!segs.length||id!==null) return; const [,,q,s]=restAt(), rr=rad(s), a=clamp(hintT*6,0,1)*clamp((1.5-hintT)*4,0,1), A0=onCut(q,s,-rr), B0=onCut(q,s,rr), M=onCut(q,s,0);
    g.save(); g.globalAlpha=a; g.strokeStyle='#fff'; g.lineWidth=R*.07; g.lineCap='round'; g.setLineDash([R*.02,R*.17]); g.beginPath(); g.moveTo(...A0); g.quadraticCurveTo(2*M[0]-(A0[0]+B0[0])/2,2*M[1]-(A0[1]+B0[1])/2,...B0); g.stroke(); g.restore();
  }
  function knife(){
    // visto dall'alto: filo verso il tagliere, si vedono il dorso della lama e il manico
    if(lift>.98) return; const z=v=>v*R, up=lift*H*1.1, k=1+kn.l*.07;
    const half=(w,sd)=>{ g.beginPath(); g.moveTo(0,z(.03)); g.bezierCurveTo(sd*z(w*.35),z(-.35),sd*z(w*.8),z(-.8),sd*z(w),z(-1.5)); g.lineTo(sd*z(w*1.1),z(-3)); g.lineTo(0,z(-3)); g.closePath(); g.fill(); };
    const grip=(w)=>{ g.beginPath(); g.moveTo(z(-w*.72),z(-3.02)); g.bezierCurveTo(z(-w*1.05),z(-3.5),z(-w*.72),z(-3.9),z(-w*.86),z(-4.4)); g.bezierCurveTo(z(-w*1.1),z(-5.05),z(-w*.6),z(-5.25),0,z(-5.25)); g.bezierCurveTo(z(w*.6),z(-5.25),z(w*1.1),z(-5.05),z(w*.86),z(-4.4)); g.bezierCurveTo(z(w*.72),z(-3.9),z(w*1.05),z(-3.5),z(w*.72),z(-3.02)); g.closePath(); g.fill(); };
    const put=(dx,dy,fn)=>{ g.save(); g.translate(kn.x+dx,kn.y+up+dy); g.rotate(AN+(cutting?0:kn.l*.06)); g.translate(0,-kn.o); g.scale(k,-k); fn(); g.restore(); };
    g.globalAlpha=.22; put(R*(.12+kn.l*.3),R*(.08+kn.l*.36),()=>{ g.fillStyle='#04302d'; half(.17,-1); half(.17,1); grip(.3); }); g.globalAlpha=1;
    put(0,0,()=>{
      // fianchi della lama appena visibili, poi il dorso al centro
      g.fillStyle='#f4f9fd'; half(.17,-1); g.fillStyle='#8fa1b3'; half(.17,1); g.fillStyle='#c9d5e0'; half(.075,-1); half(.075,1);
      g.save(); g.beginPath(); g.rect(z(-.075),z(-3),z(.15),z(2.7)); g.clip(); const s=-((glint*.45)%1)*z(5)+z(1); g.fillStyle='#fff'; g.beginPath(); g.moveTo(z(-.1),s); g.lineTo(z(.1),s-z(.1)); g.lineTo(z(.1),s-z(.6)); g.lineTo(z(-.1),s-z(.5)); g.fill(); g.restore();
      g.fillStyle='#8d1f33'; g.save(); g.translate(z(.045),z(-.04)); grip(.3); g.restore();
      const h=g.createLinearGradient(z(-.3),0,z(.3),0); h.addColorStop(0,'#e8435c'); h.addColorStop(.3,'#ff8494'); h.addColorStop(.62,'#ee4a62'); h.addColorStop(1,'#bb2a43'); g.fillStyle=h; grip(.3);
      g.fillStyle='#c9d5e0'; box(z(-.055),z(-5),z(.11),z(1.85),z(.05)); g.fill(); g.fillStyle='rgba(90,20,35,.35)'; box(z(.055),z(-5),z(.03),z(1.85),z(.015)); g.fill();
      const b=g.createLinearGradient(z(-.24),0,z(.24),0); b.addColorStop(0,'#f4f9fd'); b.addColorStop(.5,'#b9c7d4'); b.addColorStop(1,'#7e90a2'); g.fillStyle=b; box(z(-.24),z(-3.14),z(.48),z(.24),z(.07)); g.fill();
    });
    if(hintT>0&&hintT<1.5&&id===null&&segs.length){ g.globalAlpha=.9*clamp(hintT*6,0,1)*clamp((1.5-hintT)*4,0,1); dot(kn.x,kn.y,R*.36,'rgba(255,255,255,.45)'); dot(kn.x,kn.y,R*.25,'#fff'); g.globalAlpha=1; }
  }
  /* ---------- ciotola ---------- */
  function bowlY(){ return H*(W>H?.31:.3)+bowl.y; }
  function guideBowl(){ // il dito che porta una fettina verso la ciotola
    if(!hs||hs===held||hs.fly!==undefined||hintT<0||hintT>1.6||!hs.last||bowl.joy) return; const e=clamp(hintT/1.2,0,1), k=e*e*(3-2*e), a=clamp(hintT*6,0,1)*clamp((1.6-hintT)*4,0,1), A0=hs.last, B0=[cx,bowlY()];
    g.save(); g.globalAlpha=a; g.strokeStyle='#fff'; g.lineWidth=R*.08; g.lineCap='round'; g.setLineDash([R*.02,R*.2]); g.beginPath(); g.moveTo(A0[0],A0[1]); g.lineTo(...B0); g.stroke(); g.setLineDash([]); const x=mix(A0[0],B0[0],k), y=mix(A0[1],B0[1],k); g.globalAlpha=a*.45; dot(x,y,R*.4,'#fff'); g.globalAlpha=a*.95; dot(x,y,R*.27,'#fff'); g.restore();
  }
  function BR(){ return Math.min(W*.36,H*.3); }
  function bowlDraw(front){
    const r=BR(), y=bowlY(), sx=1+bowl.j*.05, sy=1-bowl.j*.07; g.save(); g.translate(cx,y); g.translate(0,r*.7); g.scale(sx,sy); g.translate(0,-r*.7);
    if(!front){ g.globalAlpha=.3*clamp(1+bowl.y/H,0,1); g.fillStyle='#043f3b'; g.beginPath(); g.ellipse(r*.08,r*.74,r*.72,r*.2,0,0,TAU); g.fill(); g.globalAlpha=1; g.fillStyle='#fff'; g.beginPath(); g.ellipse(0,0,r,r*.42,0,0,TAU); g.fill(); g.fillStyle='#d9e4f5'; g.beginPath(); g.ellipse(0,r*.02,r*.9,r*.35,0,0,TAU); g.fill(); }
    else { const b=c=>{ g.fillStyle=c; g.beginPath(); g.moveTo(-r,0); g.bezierCurveTo(-r*.95,r*.62,-r*.5,r*.78,0,r*.78); g.bezierCurveTo(r*.5,r*.78,r*.95,r*.62,r,0); g.ellipse(0,0,r,r*.42,0,0,Math.PI); g.closePath(); g.fill(); };
      b('#ff6277'); g.save(); g.clip(); g.fillStyle='#e0435c'; g.beginPath(); g.ellipse(r*.35,r*.1,r*1.1,r*.95,0,0,TAU); g.rect(-r*2,-r,r*4,r*3); g.fill('evenodd'); g.restore();
      g.strokeStyle='#fff'; g.lineWidth=r*.055; g.lineCap='round'; g.beginPath(); g.ellipse(0,0,r*.985,r*.415,0,.02,Math.PI-.02); g.stroke(); g.save(); g.translate(0,r*.56); face(r*.3,!!bowl.joy||bowl.j>.12||!!(held&&held.last&&inside(held.last[0],held.last[1]))); g.restore(); }
    g.restore();
  }
  function spot(s){ const r=BR(), i=s.i, a=i*2.4, q=Math.sqrt((i%9+.5)/9)*r*.62, lay=Math.floor(i/9); return [cx+Math.cos(a)*q,bowlY()+Math.sin(a)*q*.32-lay*r*.1+r*.02-bowl.j*r*.04]; }
  function tiltOf(s){ return [Math.sin(s.seed)*.3,.93,Math.cos(s.seed*2)*.25]; }
  function inBowl(s){ const p=spot(s); piece(p[0],p[1],tiltOf(s),s.a,s.b,0,9,Math.min(1,BR()/(R*2.6))*(V.big||1)); }
  function flying(s){ const p=spot(s), e=s.fly, l=s.last||[cx,H,[0,1,0]], k=mix(1,Math.min(1,BR()/(R*2.6))*(V.big||1),e), a=Math.hypot(l[0]-p[0],l[1]-p[1])>R*3&&!calm?e*TAU:0, t=tiltOf(s), n=[Math.sin(a)+t[0]*e,Math.cos(a),t[2]*e], h=Math.hypot(...n); piece(mix(l[0],p[0],e),mix(l[1],p[1],e)-4*e*(1-e)*Math.min(H*.15,R*.5+Math.hypot(l[0]-p[0],l[1]-p[1])*.3),n.map(v=>v/h),s.a,s.b,0,9,k); }
})();
