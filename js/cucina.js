/* ================= Cucina: dalle ciotole alla padella, al piatto, alla bocca =================
   Segue il taglio delle verdure (verdure.js la avvia e le passa le fettine raccolte).
   Fasi: versa -> salta -> impiatta -> tavola -> fine. Si fa tutto trascinando un dito. */
const cucina = (()=>{
  // ---------- valori da regolare ----------
  const COTTURA = .2;         // quanto cuoce un pezzo a ogni salto ben riuscito (1 = pronto)
  const GRAV = 2.7;           // gravità, in altezze di schermo al secondo quadrato
  const CIOTOLE = [['#ff8b22','#d9640c'],['#5fc05a','#38883f'],['#ff5964','#c2303f'],['#9a5fd0','#6b379c']];

  let fase='versa', t=0, idle=0, id=null, fx=0, fy=0, px=0, py=0, hint=9, moved=0;
  let ciotole=[], P=[], presa=null, pan={x:0,y:0,vx:0,vy:0,a:0,j:0,jv:0,fly:0}, piatto={k:0,v:0,j:0,jv:0};
  let fuoco=1, vamp=0, sfr=0, vapore=[], stelle=[], briciole=[], pronto=false, nVersi=0;
  let bimbo={m:0,mast:0,gonf:0,sx:0,sy:0,j:0,jv:0,felice:0,n:0}, finito=null, mostrato={};
  let S={};
  const cotta = ()=>P.length?P.reduce((s,p)=>s+Math.min(1,p.cook),0)/P.length:0;

  function misure(){
    const v=H>=W, r=v?Math.min(W*.35,H*.21):Math.min(W*.2,H*.27);
    S={v,r,e:.56,hx:v?cx-r*.12:cx+r*.6,hy:v?H*.665:H*.68,top:v?H*.47:H*.46};
    S.cr=v?Math.min(W*.17,H*.085):Math.min(W*.085,H*.115);
    ciotole.forEach((c,i)=>{ c.hx=v?cx+(i%2?1:-1)*W*.235:cx+(i-1.5)*S.cr*2.75; c.hy=v?H*(i<2?.135:.32):H*.235; if(presa!==c){ c.x=c.hx; c.y=c.hy; } });
    S.px=v?cx:cx-r*1.4; S.py=v?H*.355:H*.6; S.pr=r*.98;                         // piatto vicino ai fornelli
    S.tx=cx; S.ty=v?H*.79:H*.81; S.tr=v?Math.min(W*.34,H*.2):Math.min(W*.2,H*.27);   // piatto in tavola
    S.bx=cx; S.by=v?H*.33:H*.33; S.br=v?Math.min(W*.31,H*.19):H*.225; S.tav=v?H*.625:H*.655;
    if(fase==='versa'||fase==='salta'){ pan.x=S.hx; pan.y=S.hy; }
  }
  function inizia(rac){
    P=[]; presa=null; id=null; pronto=false; finito=null; vapore=[]; stelle=[]; briciole=[]; nVersi=0; fuoco=1; mostrato={};
    ciotole=rac.map((c,i)=>({v:c.v,i,pezzi:c.p.map((q,k)=>({v:c.v,a:q[0],b:q[1],k,cook:0,ang:0,va:0,dir:Math.random()*TAU,h:0,w:0,vx:0,vz:0,x:0,z:0,aria:0,seed:Math.random()*9})),x:0,y:0,a:0,j:0,jv:0,vuota:false,via:0,versa:-1}));
    pan={x:0,y:0,vx:0,vy:0,a:0,j:0,jv:0,fly:0}; piatto={k:0,v:0,j:0,jv:0}; bimbo={m:0,mast:0,gonf:0,sx:0,sy:0,j:0,jv:0,felice:0,n:0};
    vai('versa'); misure();
  }
  function vai(f){ fase=f; t=0; idle=0; hint=9; presa=null; }
  const lim=(x,a,b)=>clamp(x,a,b);

  // ---------- pezzi ----------
  const dim = p=>{ const q=carota.raggio(p); return S.r*.27*mix(.82,1.08,clamp((q-.5)/.9,0,1))/q; };   // scala: tutti di grandezza simile
  function disegna(p,x,y,scala=1){
    const s=Math.sin(p.ang), c=Math.cos(p.ang), u=[s*Math.cos(p.dir)+Math.sin(p.seed)*.16,c,s*Math.sin(p.dir)+.34+Math.cos(p.seed*2)*.12], h=Math.hypot(...u);
    carota.pezzo(p,x,y,u.map(q=>q/h),dim(p)*scala,p.cook);
  }
  function sfrigola(f){ // olio caldo
    hiss(5200+Math.random()*2600,0,.05+Math.random()*.06,.09*f,1.2); if(Math.random()<.25*f) hiss(2600+Math.random()*1800,0,.018,.3*f,2.5);
  }
  function fumo(x,y,n,s=1){ if(calm) return; for(let i=0;i<n;i++) vapore.push({x:x+(Math.random()-.5)*S.r*1.1,y:y+(Math.random()-.5)*S.r*.3,r:S.r*(.07+Math.random()*.08)*s,t:0,d:Math.random()*9}); if(vapore.length>50) vapore.splice(0,vapore.length-50); }
  function brilla(x,y,n){ if(calm) return; for(let i=0;i<n;i++){ const a=Math.random()*TAU,v=S.r*(1+Math.random()*2.5); stelle.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-S.r,t:0,r:S.r*(.06+Math.random()*.07)}); } }

  // ---------- comandi ----------
  function giu(x,y){
    moved=0; fx=px=x; fy=py=y; idle=0; hint=9;
    if(fase==='versa'){
      let best=null; for(const c of ciotole) if(!c.vuota&&c.versa<0){ const d=Math.hypot(x-c.x,y-c.y-S.cr*.2)/S.cr; if(d<1.65&&(!best||d<best.d)) best={c,d}; }
      if(best){ presa=best.c; presa.jv+=6; note([330*vary(),560],0,.08,.25,'triangle'); buzz(10); return; }
    }
    if(fase==='salta'||fase==='impiatta'){ if(fase==='impiatta'&&pan.fly) return; presa=pan; pan.ox=pan.x-x; pan.oy=pan.y-y; pan.jv+=3; note([210*vary(),300],0,.06,.2); buzz(8); return; }
    if(fase==='tavola'){
      let best=null; for(const p of P) if(!p.mangiato){ const d=Math.hypot(x-p.X,y-p.Y)/(S.r*.3), sc=d-(d<.95?p.lay*.4+2:0); if(d<2.6&&(!best||sc<best.sc)) best={p,sc}; }
      if(best){ presa=best.p; presa.presa=true; note([360*vary(),600],0,.08,.25,'triangle'); hiss(1500,0,.03,.3,1); buzz(10); return; }
      if(Math.hypot(x-S.bx,y-S.by)<S.br*1.1){ bimbo.jv+=6; bimbo.felice=1; note([520*vary(),760,640],0,.22,.2,'triangle'); return; }
    }
    ring(x,y); note([240*vary(),180],0,.1,.2);
  }
  function su(){
    const c=presa; presa=null; if(!c) return;
    if(fase==='versa'){ if(c.versa<0){ if(sopra(c.x,c.y,1.35)) versa(c); else if(moved<S.cr*.3){ hint=0; } } }
    else if(fase==='salta'){ if(moved<S.r*.12){ pan.vy-=H*.75; hint=pronto?9:0; } }   // un tocco fa solo un saltino e mostra il gesto
    else if(fase==='impiatta'){ if(Math.hypot((pan.x-S.px)/S.r,(pan.y-S.py)/S.r)<1.5) impiatta(); else if(moved<S.r*.12) hint=0; }
    else if(fase==='tavola'){ c.presa=false; if(vicino(c)<1.25) mangia(c); else { c.cade=0; c.x0=c.X; c.y0=c.Y; if(moved<S.r*.12) hint=0; } }
  }
  const sopra=(x,y,k)=>Math.abs(x-S.hx)<S.r*k&&y>S.hy-S.r*1.9&&y<S.hy+S.r*.8;
  function versa(c){ c.versa=0; if(presa===c) presa=null; note([420,260],0,.18,.18); }
  function impiatta(){ pan.fly=1; pan.ft=0; pan.fx=pan.x; pan.fy=pan.y; presa=null; note([420,260],0,.18,.18); }
  const bocca=()=>[S.bx+bimbo.sx*S.br*.06,S.by+S.br*.42+bimbo.sy*S.br*.05];
  const vicino=p=>{ const b=bocca(); return Math.hypot(p.X-b[0],p.Y-b[1])/(S.br*.5); };
  function mangia(p){
    p.mangiato=true; p.presa=false; if(presa===p) presa=null; bimbo.n++; bimbo.mast=1.25; bimbo.gonf=1; bimbo.jv+=7; p.eat=0; p.x0=p.X; p.y0=p.Y; idle=0; buzz([15,40,15,40,15]);
    const tutti=P.filter(q=>q.mangiato).length/P.length; note([[523,587,659,784,880,1047,1175,1319][Math.min(7,Math.floor(tutti*7.99))]],.05,.3,.22,'triangle');
    for(let k=0;k<4;k++){ const o=.12+k*.27; for(let i=0;i<5;i++) hiss(1200+Math.random()*2600,o+i*.014,.02,.5,1.5); note([190*vary(),110],o,.05,.28); }
    note([250,330,300],1.2,.4,.2); note([252,333,300],1.2,.4,.1,'triangle');   // "mmm"
    const b=bocca(); for(let i=0;i<(calm?0:7);i++) briciole.push({x:b[0],y:b[1],vx:(Math.random()-.5)*S.br*3,vy:-S.br*(.4+Math.random()*1.6),r:S.br*.025*(1+Math.random()),c:carota.colore(p.v),t:0,d:.12+Math.random()*.7});
    if(P.every(q=>q.mangiato)) finito=0;
  }

  // ---------- aggiornamento ----------
  function aggiorna(dt){
    t+=dt; idle+=dt; hint+=dt; vamp*=Math.exp(-dt*3);
    if(fase==='versa') aggVersa(dt); else if(fase==='tavola') aggTavola(dt); if(fase!=='tavola') aggPadella(dt);
    for(const v of vapore){ v.t+=dt*.8; v.y-=S.r*.75*dt; v.x+=Math.sin(v.t*5+v.d)*S.r*.12*dt; } vapore=vapore.filter(v=>v.t<1);
    for(const s of stelle){ s.t+=dt*1.1; s.vy+=S.r*3*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; } stelle=stelle.filter(s=>s.t<1);
    for(const b of briciole){ if(b.d>0){ b.d-=dt; continue; } b.t+=dt; b.vy+=S.br*9*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; } briciole=briciole.filter(b=>b.t<1.2);
    if(idle>HINT_AFTER&&!presa&&!pronto&&finito===null){ idle=0; hint=0; }
    if(!mostrato[fase]&&t>1.1&&!presa){ mostrato[fase]=true; hint=0; }
  }
  function aggVersa(dt){
    for(const c of ciotole){
      [c.j,c.jv]=spring(c.j,c.jv,240,10,dt);
      if(c.vuota){ c.via+=dt; c.a*=Math.exp(-dt*6); c.y-=H*1.7*dt*Math.min(1,c.via*3); continue; }
      if(c.versa>=0){ // si inclina e i pezzi scivolano giù uno alla volta
        const dir=c.x>S.hx?-1:1; c.dir=c.dir||dir; c.versa+=dt; const k=1-Math.exp(-dt*12); c.x+=(S.hx-c.dir*S.r*.55-c.x)*k; c.y+=(S.hy-S.r*1.25-c.y)*k; c.a+=(c.dir*1.75-c.a)*(1-Math.exp(-dt*9));
        const n=c.pezzi.filter(p=>p.dentro).length; if(c.versa>.28+n*.15&&n<c.pezzi.length){ const p=c.pezzi[n]; p.dentro=true; p.x=(c.x+c.dir*S.cr*.7-pan.x)/S.r; p.z=(Math.random()-.5)*.5; p.h=pan.y-c.y-S.cr*.2; p.w=S.r*.6; p.vx=c.dir*(.1+Math.random()*.5); p.vz=(Math.random()-.5)*.5; p.va=(Math.random()-.5)*9; p.nuovo=true; P.push(p); c.jv+=3; }
        if(n===c.pezzi.length&&c.versa>.28+n*.15+.3){ c.vuota=true; nVersi++; note([[523,659,784,1047][nVersi-1]||1047],0,.35,.22,'triangle'); }
        continue;
      }
      if(presa===c){ const k=1-Math.exp(-dt*28), nx=fx, ny=fy-S.cr*.35; c.a+=(lim((nx-c.x)/S.cr*.35,-.4,.4)-c.a)*(1-Math.exp(-dt*12)); c.x+=(nx-c.x)*k; c.y+=(ny-c.y)*k; if(sopra(c.x,c.y,.85)&&moved>S.cr) versa(c); }
      else { const k=1-Math.exp(-dt*11); c.x+=(c.hx-c.x)*k; c.y+=(c.hy-c.y)*k; c.a*=Math.exp(-dt*9); }
    }
    if(ciotole.every(c=>c.vuota&&c.via>.6)&&P.every(p=>p.h<=0)){ vai('salta'); }
  }
  function aggPadella(dt){
    const G=GRAV*H, oy=pan.y, ox=pan.x; [pan.j,pan.jv]=spring(pan.j,pan.jv,260,11,dt);
    // la padella segue il dito; lasciata, torna sul fuoco
    if(fase==='impiatta'&&pan.fly){ aggImpiatta(dt); }
    else if(presa===pan){ let tx=fx+pan.ox, ty=fy+pan.oy; if(fase==='salta'){ tx=lim(tx,S.hx-W*.2,S.hx+W*.2); ty=lim(ty,S.hy-H*.2,S.hy+H*.035); } else { tx=lim(tx,S.r*.6,W-S.r*.6); ty=lim(ty,S.r*.6,H-S.r*.7); }
      const k=1-Math.exp(-dt*34); pan.x+=(tx-pan.x)*k; pan.y+=(ty-pan.y)*k; if(dt>0){ pan.vx=(pan.x-ox)/dt; pan.vy=(pan.y-oy)/dt; }
      if(fase==='impiatta'&&moved>S.r*.4&&Math.hypot((pan.x-S.px)/S.r,(pan.y-S.py)/S.r)<.72) impiatta(); }
    else { [pan.x,pan.vx]=spring(pan.x,pan.vx,150,17,dt,S.hx); [pan.y,pan.vy]=spring(pan.y,pan.vy,150,17,dt,S.hy); }
    if(!pan.fly) pan.a+=(lim(pan.vx/(W*9)-pan.vy/(H*26),-.16,.16)-pan.a)*(1-Math.exp(-dt*14));
    const dy=oy-pan.y, dx=pan.x-ox, su=dt>0?dy/dt:0; let lanciati=0, atterrati=0, spinta=0;
    if(!pan.fly) for(const p of P){
      const wmax=Math.sqrt(2*G*Math.max(S.r*.5,pan.y-S.r*.42)*.8);
      if(p.h>0||p.aria>0){ // in volo: la padella si muove sotto, il pezzo no
        p.w-=G*dt; p.h+=p.w*dt-dy; p.x+=p.vx*dt-dx/S.r; p.z+=p.vz*dt; p.ang+=p.va*dt; p.aria+=dt;
        const d=Math.hypot(p.x,p.z); if(d>.55&&p.w<0){ const q=Math.exp(-dt*9); p.x*=q; p.z*=q; }   // non cade mai fuori
        if(p.h<=0){ const v=su-p.w; p.h=0; atterrati++; const giro=Math.min(1,p.aria/.42); if(fase==='salta'&&p.aria>.16&&!p.nuovo) p.cook=Math.min(1.12,p.cook+COTTURA*giro*(.85+Math.random()*.3)); p.nuovo=false;
          spinta=Math.max(spinta,v); if(v>G*.16){ p.w=su+v*.22; p.h=.5; p.va*=.4; p.aria=.001; } else { p.aria=0; p.w=0; } p.vx*=.5; p.vz*=.5; }
      } else { // appoggiato: parte quando la padella frena di colpo mentre sale
        const vp=p.pw||0; if(vp-su>G*dt*1.05&&vp>H*.16){ p.w=Math.min(wmax,vp*1.12*(.86+Math.random()*.26)); p.h=1; p.aria=.001; p.vx=(Math.random()-.5)*.9-p.x*.5; p.vz=(Math.random()-.5)*.7-p.z*.5; p.va=(Math.random()<.5?-1:1)*(5+p.w/H*7); lanciati++; }
        p.vx-=dx/S.r*4.2; p.vx*=Math.exp(-dt*7); p.vz*=Math.exp(-dt*7); p.x+=p.vx*dt; p.z+=p.vz*dt; p.ang+=(Math.round(p.ang/Math.PI)*Math.PI-p.ang)*(1-Math.exp(-dt*12));
        if(fase==='salta') p.cook=Math.min(1.12,p.cook+Math.min(.004,Math.abs(dx)/S.r*.004));
      }
      p.pw=su; const d=Math.hypot(p.x,p.z); if(d>.66){ p.x*=.66/d; p.z*=.66/d; if(p.h<=0){ p.vx*=-.3; p.vz*=-.3; } }
    }
    // si fanno spazio tra loro
    for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const a=P[i],b=P[j]; if(Math.abs(a.h-b.h)>S.r*.3) continue; const ex=b.x-a.x, ez=b.z-a.z, d=Math.hypot(ex,ez)||.01, m=.34; if(d<m){ const f=(m-d)*Math.min(.5,dt*7)/d; a.x-=ex*f; a.z-=ez*f; b.x+=ex*f; b.z+=ez*f; } }
    if(lanciati&&fase!=='impiatta'){ const f=Math.min(1,lanciati/P.length+.3); hiss(900,0,.16,.3*f,.7); note([260*vary(),620],0,.16,.16*f); vamp=Math.max(vamp,f); buzz(12); idle=0; }
    if(atterrati){ const f=Math.min(1,atterrati/4); for(let i=0;i<Math.min(3,atterrati);i++) note([mix(200,330,Math.random()),110],i*.018,.05,.28); hiss(4300,0,.22,.4*f,.7); hiss(1500,0,.03,.4*f,.9); pan.jv+=1.1*f; fumo(pan.x,pan.y,atterrati>3?3:1); vamp=Math.max(vamp,.5*f); buzz(8); }
    // sfrigolio di fondo
    if(P.length&&fuoco>.3&&!pan.fly){ sfr-=dt; if(sfr<0){ sfr=.055+Math.random()*.05; sfrigola(.35+.65*Math.min(1,P.length/9)); } if(Math.random()<dt*(1+cotta()*3)) fumo(pan.x,pan.y,1); }
    if(fase==='salta'&&!pronto&&cotta()>=1&&P.every(p=>p.h<=0)){ pronto=true; t=0; for(const p of P) p.cook=Math.max(1,p.cook); presa=null; id=null; [784,1047,1319,1568].forEach((f,i)=>note([f],i*.09,.6,.2,'triangle')); note([2093],.36,1,.12); brilla(pan.x,pan.y-S.r*.2,18); confetti(pan.x,pan.y-S.r*.3,16,['#ffd23f','#ffffff','#ff8b22']); buzz([20,40,30]); }
    if(pronto&&fase==='salta'){ fuoco=Math.max(0,1-t*1.6); if(t>1){ vai('impiatta'); note([300,700],0,.3,.15); } }
    if(fase==='impiatta'){ fuoco=0; pronto=false; const f=fuori(); [piatto.k,piatto.v]=spring(piatto.k,piatto.v,95,14,dt,f?0:1); [piatto.j,piatto.jv]=spring(piatto.j,piatto.jv,250,10,dt); }
  }
  const fuori=()=>false;
  function aggImpiatta(dt){
    pan.ft+=dt; const dir=S.v?1:-1, k=1-Math.exp(-dt*11), n=P.filter(p=>p.volo!==undefined).length, tot=P.length, fine=.3+tot*.1+.3;
    if(pan.ft<fine){ pan.x+=(S.px-dir*S.r*(S.v?.3:.75)-pan.x)*k; pan.y+=(S.py-S.r*.98-pan.y)*k; pan.a+=(dir*.85-pan.a)*(1-Math.exp(-dt*8));
      if(pan.ft>.3+n*.1&&n<tot){ const p=[...P].filter(p=>p.volo===undefined).sort((a,b)=>dir*(b.x-a.x))[0]; const s=posPadella(p); p.volo=0; p.x0=s[0]; p.y0=s[1]; p.lay=n; sistema(p,n,tot); } }
    else { pan.x+=(dir<0?1:-1)*W*1.5*dt; pan.y-=H*.25*dt; pan.a*=Math.exp(-dt*5); }
    for(const p of P) if(p.volo!==undefined&&p.volo<1){ p.volo=Math.min(1,p.volo+dt/.36); p.ang+=dt*9; if(p.volo===1){ p.ang=0; piatto.jv+=2.4; note([360*vary(),190],0,.05,.35); hiss(1900,0,.03,.4,1); buzz(7); } }
    if(pan.ft>fine+.95){ pan.fly=2; if(!pan.fatto){ pan.fatto=true; [659,784,1047].forEach((f,i)=>note([f],i*.09,.35,.2,'triangle')); carota.passa(()=>{ vai('tavola'); for(const p of P){ p.X=0; p.Y=0; p.torna=1; } }); } }
  }
  // posto di ogni pezzo nel piatto: un giro esterno, uno interno, uno in cima
  function sistema(p,i,tot){ const e=Math.min(7,Math.ceil(tot*.55)), a=i<e?i/e*TAU+.4:(i-e)/Math.max(1,tot-e-1)*TAU, q=i<e?.56:i===tot-1?0:.24; p.qx=Math.cos(a)*q; p.qz=Math.sin(a)*q; p.alt=i<e?0:i===tot-1?.17:.09; }
  function posPadella(p){ const c=Math.cos(pan.a), s=Math.sin(pan.a), x=p.x*S.r, y=p.z*S.r*S.e+S.r*.07; return [pan.x+x*c-y*s,pan.y+x*s+y*c-p.h]; }
  const posPiatto=(p,x,y,r)=>[x+p.qx*r,y+p.qz*r*S.e-p.alt*r-r*.03];

  function aggTavola(dt){
    const b=bimbo; [piatto.j,piatto.jv]=spring(piatto.j,piatto.jv,250,10,dt); [b.j,b.jv]=spring(b.j,b.jv,210,9,dt);
    let vic=9; for(const p of P){
      if(p.mangiato){ p.eat+=dt/.2; const m=bocca(), e=Math.min(1,p.eat); p.X=mix(p.x0,m[0],e); p.Y=mix(p.y0,m[1],e); continue; }
      const q=posPiatto(p,S.tx,S.ty,S.tr);
      if(p.presa){ const k=1-Math.exp(-dt*26); p.X+=(fx-p.X)*k; p.Y+=(fy-S.r*.16-p.Y)*k; p.ang+=(lim((fx-p.X)/S.r,-.5,.5)-p.ang)*(1-Math.exp(-dt*10)); vic=Math.min(vic,vicino(p)); if(vicino(p)<.62){ mangia(p); } }
      else if(p.cade!==undefined&&p.cade<1){ p.cade=Math.min(1,p.cade+dt/.3); const e=p.cade; p.X=mix(p.x0,q[0],e); p.Y=mix(p.y0,q[1],e)-4*e*(1-e)*S.r*.35; if(e===1){ p.cade=undefined; p.ang=0; piatto.jv+=2; note([330*vary(),180],0,.05,.3); hiss(1700,0,.03,.35,1); } }
      else { p.X=q[0]; p.Y=q[1]; p.ang*=Math.exp(-dt*8); }
    }
    b.mast=Math.max(0,b.mast-dt); b.felice=Math.max(0,b.felice-dt*.7); b.gonf+=((b.mast>.15?1:0)-b.gonf)*(1-Math.exp(-dt*9));
    const vuole=b.mast>0?0:presa?clamp(1.5-vic*.32,.25,1):0; b.m+=(vuole-b.m)*(1-Math.exp(-dt*13));
    const g0=presa?[presa.X,presa.Y]:hint<1.5?guidaPos():[S.tx,S.ty]; const ex=g0[0]-S.bx, ey=g0[1]-S.by, d=Math.hypot(ex,ey)||1, f=1-Math.exp(-dt*9); b.sx+=(ex/d*Math.min(1,d/S.br)-b.sx)*f; b.sy+=(ey/d*Math.min(1,d/S.br)-b.sy)*f;
    if(finito!==null){ const w=finito; finito+=dt; if(w<1.7&&finito>=1.7){ b.felice=9; b.jv+=9; confetti(S.bx,S.by,30,['#ffd23f','#ff8b22','#5fd36c','#ff5964','#ffffff']); [523,659,784,1047,1319].forEach((f,i)=>note([f],i*.1,.5,.22,'triangle')); buzz([20,40,20,40,40]); }
      if(finito>1.7&&finito<4.6&&Math.random()<dt*7) stelle.push({cuore:true,x:S.bx+(Math.random()-.5)*S.br*2.6,y:S.by+S.br*(.2-Math.random()),vx:0,vy:-S.r*1.8,t:0,r:S.br*(.1+Math.random()*.1)});
      if(finito>5&&fase==='tavola'){ fase='fine'; carota.passa(()=>carota.ricomincia()); } }
  }

  // ---------- disegno ----------
  function ell(x,y,rx,ry,c){ g.fillStyle=c; g.beginPath(); g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU); g.fill(); }
  function ciotola(c,davanti){
    const r=S.cr, [c0,c1]=CIOTOLE[c.v]; g.save(); g.translate(c.x,c.y+r*.35); g.rotate(c.a); g.scale(1+c.j*.06,1-c.j*.08); g.translate(0,-r*.35);
    if(!davanti){ ell(0,0,r,r*.42,'#fff'); ell(0,r*.02,r*.9,r*.35,'#e3ebf7'); }
    else { g.fillStyle=c0; g.beginPath(); g.moveTo(-r,0); g.bezierCurveTo(-r*.95,r*.62,-r*.5,r*.8,0,r*.8); g.bezierCurveTo(r*.5,r*.8,r*.95,r*.62,r,0); g.ellipse(0,0,r,r*.42,0,0,Math.PI); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle=c1; g.beginPath(); g.ellipse(r*.35,r*.1,r*1.1,r*.95,0,0,TAU); g.rect(-r*2,-r,r*4,r*3); g.fill('evenodd'); g.restore();
      g.strokeStyle='#fff'; g.lineWidth=r*.07; g.lineCap='round'; g.beginPath(); g.ellipse(0,0,r*.98,r*.41,0,.02,Math.PI-.02); g.stroke(); g.save(); g.translate(0,r*.56); face(r*.3,presa===c||c.versa>=0); g.restore(); }
    g.restore();
  }
  function disCiotola(c){
    if(c.y<-S.cr*2) return; if(!c.vuota&&c.versa<0&&presa!==c) ell(c.hx,c.hy+S.cr*.82,S.cr*.75,S.cr*.12,'rgba(80,45,10,.22)');
    ciotola(c,false); const ca=Math.cos(c.a), sa=Math.sin(c.a); [...c.pezzi].filter(p=>!p.dentro).forEach((p,i)=>{ const x=[-.36,.36,0,.05][i]*S.cr, y=[-.02,0,-.16,-.3][i]*S.cr; disegna(p,c.x+x*ca-y*sa,c.y+x*sa+y*ca,S.cr/S.r*1.55); }); ciotola(c,true);
  }
  function fondo(){
    g.fillStyle='#bfe8f2'; g.fillRect(0,0,W,S.top+4); const q=Math.max(44,S.r*.5); g.strokeStyle='#fff'; g.lineWidth=3; g.globalAlpha=.75; g.beginPath(); for(let x=cx%q-q;x<W+q;x+=q){ g.moveTo(x,0); g.lineTo(x,S.top); } for(let y=S.top%q;y<S.top;y+=q){ g.moveTo(0,y); g.lineTo(W,y); } g.stroke(); g.globalAlpha=1;
    // piano di legno e fornello
    g.fillStyle='#e9b46f'; g.fillRect(0,S.top,W,H); g.fillStyle='#f6cf93'; g.fillRect(0,S.top,W,S.r*.1); g.strokeStyle='#d99c53'; g.lineWidth=3; for(let y=S.top+S.r*.4,i=0;y<H;y+=S.r*.42,i++){ g.beginPath(); g.moveTo(0,y); g.bezierCurveTo(W*.3,y+Math.sin(i*1.7)*12,W*.6,y-Math.sin(i*2.3)*12,W,y); g.stroke(); }
    const x=S.hx, y=S.hy+S.r*.32, w=S.r*1.36; g.fillStyle='#8c5a24'; g.globalAlpha=.3; box(x-w,y-S.r*.74+10,w*2,S.r*1.4,S.r*.24); g.fill(); g.globalAlpha=1; g.fillStyle='#c7d2de'; box(x-w,y-S.r*.74+S.r*.07,w*2,S.r*1.36,S.r*.24); g.fill(); g.fillStyle='#f4f8fb'; box(x-w,y-S.r*.74,w*2,S.r*1.34,S.r*.24); g.fill();
    ell(x,y-S.r*.08,S.r*.98,S.r*.5,'#dbe4ec'); ell(x,y-S.r*.06,S.r*.72,S.r*.35,'#4a5162'); ell(x,y-S.r*.08,S.r*.6,S.r*.28,'#2d3240');
    const mk=S.r*.12; for(const s of [-1,1]){ dot(x+s*w*.78,y+S.r*.44+3,mk,'#b9c4cf'); dot(x+s*w*.78,y+S.r*.44,mk,s<0?'#ff5964':'#8fa0b2'); g.save(); g.translate(x+s*w*.78,y+S.r*.44); g.rotate(s<0?fuoco*1.6:0); g.fillStyle='#fff'; box(-mk*.14,-mk*.8,mk*.28,mk*.8,mk*.14); g.fill(); g.restore(); }
  }
  function fiamme(){ if(fuoco<.03) return; const x=S.hx, y=S.hy+S.r*.24, N=16; for(const [c,k] of [['#2f9bff',1],['#8fd4ff',.6],['#fff3b0',.28]]){ g.fillStyle=c; for(let i=0;i<N;i++){ const a=i/N*TAU, fx=Math.cos(a)*S.r*.62, fz=Math.sin(a)*S.r*.29, h=S.r*(.2+.05*Math.sin(time*17+i*2.4)*(calm?0:1)+vamp*.28)*k*fuoco, w=S.r*.085*(.6+k*.4); g.beginPath(); g.moveTo(x+fx-w,y+fz); g.quadraticCurveTo(x+fx*1.12-w,y+fz-h*.5,x+fx*1.3,y+fz-h); g.quadraticCurveTo(x+fx*1.12+w,y+fz-h*.4,x+fx+w,y+fz); g.fill(); } } if(vamp>.15&&!calm){ g.fillStyle='rgba(255,150,40,'+Math.min(.85,vamp)+')'; for(let i=0;i<9;i++){ const a=i/9*TAU+.3, fx=Math.cos(a)*S.r*.66, fz=Math.sin(a)*S.r*.31, h=S.r*vamp*(.42+.14*Math.sin(time*21+i*3)); g.beginPath(); g.moveTo(x+fx-S.r*.09,y+fz); g.quadraticCurveTo(x+fx*1.2-S.r*.05,y+fz-h*.6,x+fx*1.22,y+fz-h); g.quadraticCurveTo(x+fx*1.2+S.r*.08,y+fz-h*.5,x+fx+S.r*.09,y+fz); g.fill(); } } }
  function padella(parte){
    const r=S.r, e=S.e; g.save(); g.translate(pan.x,pan.y); g.rotate(pan.a); g.scale(1+pan.j*.02,1-pan.j*.03);
    if(parte===0){
      // manico verso chi gioca, in basso a destra
      g.save(); g.rotate(S.v?.98:.5); const m=(o,c,h)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(r*.7,-h*.72+o); g.lineTo(r*1.14,-h*.62+o); g.quadraticCurveTo(r*1.3,-h+o,r*1.55,-h+o); g.lineTo(r*2,-h*1.05+o); g.quadraticCurveTo(r*2.18,-h+o,r*2.18,o); g.quadraticCurveTo(r*2.18,h+o,r*2,h*1.05+o); g.lineTo(r*1.55,h+o); g.quadraticCurveTo(r*1.3,h+o,r*1.14,h*.62+o); g.lineTo(r*.7,h*.72+o); g.fill(); }; m(r*.05,'#7a3f1a',r*.115); m(0,'#b8692f',r*.115); g.fillStyle='#d58a4b'; box(r*1.38,-r*.08,r*.62,r*.05,r*.025); g.fill(); g.fillStyle='#8f9bb0'; g.beginPath(); g.moveTo(r*.6,-r*.085); g.lineTo(r*1.17,-r*.075); g.lineTo(r*1.17,r*.075); g.lineTo(r*.6,r*.085); g.fill(); dot(r*2.03,0,r*.045,'#5c2d10'); g.restore();
      g.fillStyle='#1c5fb8'; g.beginPath(); g.ellipse(0,0,r,r*e,0,0,Math.PI); g.bezierCurveTo(-r*.98,r*.3,-r*.86,r*.42,-r*.72,r*.5); g.quadraticCurveTo(0,r*.92,r*.72,r*.5); g.bezierCurveTo(r*.86,r*.42,r*.98,r*.3,r,0); g.fill();
      g.fillStyle='#2f7fe0'; g.beginPath(); g.ellipse(0,0,r,r*e,0,0,Math.PI); g.bezierCurveTo(-r*.98,r*.22,-r*.9,r*.34,-r*.76,r*.42); g.quadraticCurveTo(-r*.2,r*.74,r*.3,r*.66); g.quadraticCurveTo(r*.9,r*.5,r,0); g.fill();
      ell(0,0,r,r*e,'#6fb2ff'); ell(0,r*.012,r*.94,r*e*.93,'#262b38'); ell(0,r*.075,r*.83,r*e*.8,'#3a4152'); g.globalAlpha=.5; ell(-r*.1,r*.05,r*.6,r*e*.52,'#4a5266'); g.globalAlpha=1;
      g.strokeStyle='rgba(255,230,150,.35)'; g.lineWidth=r*.03; g.lineCap='round'; g.beginPath(); g.ellipse(0,r*.075,r*.7,r*e*.66,0,3.5,4.4); g.stroke();
    } else { g.strokeStyle='#2a6fce'; g.lineWidth=r*.05; g.lineCap='round'; g.beginPath(); g.ellipse(0,r*.004,r*.972,r*e*.965,0,.08,Math.PI-.08); g.stroke(); g.strokeStyle='#8cc4ff'; g.lineWidth=r*.022; g.beginPath(); g.ellipse(0,0,r*.975,r*e*.965,0,.5,1.7); g.stroke(); }
    g.restore();
  }
  function disPiatto(x,y,r,j=0){ g.save(); g.translate(x,y); g.scale(1+j*.03,1-j*.05); g.globalAlpha=.22; ell(r*.05,r*.2,r*1.02,r*S.e*1.02,'#4a2a08'); g.globalAlpha=1; ell(0,r*.07,r,r*S.e,'#c9d6e6'); ell(0,0,r,r*S.e,'#ffffff'); g.strokeStyle='#ffb52e'; g.lineWidth=r*.035; g.beginPath(); g.ellipse(0,0,r*.9,r*S.e*.9,0,0,TAU); g.stroke(); ell(0,r*.015,r*.74,r*S.e*.73,'#dfe8f3'); ell(0,r*.035,r*.71,r*S.e*.69,'#f5f9fd'); g.restore(); }
  function cottura(){ // un sole che si riempie: dice quanto manca, senza numeri
    if(fase!=='salta') return; const k=clamp(cotta(),0,1), r=S.r*.3, x=S.v?cx:S.hx-S.r*2.05, y=S.v?H*.085:H*.3; g.globalAlpha=clamp(t*3,0,1)*(pronto?clamp(1.6-t*1.6,0,1):1); dot(x,y+r*.08,r*1.12,'rgba(40,90,110,.25)'); dot(x,y,r*1.12,'#fff'); dot(x,y,r*.94,'#d6e6ee'); g.save(); g.beginPath(); g.arc(x,y,r*.94,0,TAU); g.clip(); g.fillStyle='#ffb52e'; const h=y+r*.94-k*r*1.88; g.beginPath(); g.moveTo(x-r,y+r); for(let i=0;i<=10;i++) g.lineTo(x-r+i*r*.2,h+Math.sin(i*1.1+time*4)*r*.05*(k<1?1:0)); g.lineTo(x+r,y+r); g.fill(); g.restore(); g.save(); g.translate(x,y); face(r*.8,k>.98||vamp>.4,'#7a3b10'); g.restore(); g.globalAlpha=1; }
  function disVapore(){ for(const v of vapore){ g.globalAlpha=.24*Math.sin(Math.min(1,v.t)*Math.PI); dot(v.x,v.y,v.r*(1+v.t*1.7),'#fff'); } g.globalAlpha=1; }
  function cuore(x,y,r){ g.fillStyle='#ff5d7a'; g.beginPath(); g.moveTo(x,y+r); g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); g.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); g.fill(); }
  function disStelle(){ for(const s of stelle){ g.globalAlpha=1-s.t*s.t; if(s.cuore) cuore(s.x+Math.sin(s.t*7+s.r)*s.r*.6,s.y,s.r*Math.min(1,s.t*6)); else star(s.x,s.y,s.r*(1-s.t*.4),'#ffe27a'); } g.globalAlpha=1; }

  function guidaPos(){ // dito che mostra il gesto, in ogni fase
    const e=clamp(hint/1.15,0,1), k=e*e*(3-2*e); let a,b;
    if(fase==='versa'){ const c=ciotole.find(c=>!c.vuota&&c.versa<0); if(!c) return null; a=[c.x,c.y+S.cr*.3]; b=[S.hx,S.hy-S.r*.2]; }
    else if(fase==='salta'){ if(pronto) return null; const q=Math.sin(e*Math.PI*3); return [S.hx,S.hy+S.r*.1-Math.max(0,q)*S.r*.85,[S.hx,S.hy+S.r*.1],[S.hx,S.hy-S.r*.75]]; }
    else if(fase==='impiatta'){ if(pan.fly) return null; a=[pan.x,pan.y]; b=[S.px,S.py]; }
    else if(fase==='tavola'){ const p=[...P].filter(p=>!p.mangiato).sort((a,b)=>b.alt-a.alt)[0]; if(!p) return [S.tx,S.ty]; a=[p.X,p.Y]; b=bocca(); }
    else return null; return [mix(a[0],b[0],k),mix(a[1],b[1],k),a,b];
  }
  function guida(){ if(hint<0||hint>1.5||presa) return; const q=guidaPos(); if(!q||!q[2]) return; const a=clamp(hint*6,0,1)*clamp((1.5-hint)*4,0,1), r=S.r*.17; g.save(); g.globalAlpha=a*.9; g.strokeStyle='#fff'; g.lineWidth=r*.36; g.lineCap='round'; g.setLineDash([.1,r*.8]); g.beginPath(); g.moveTo(...q[2]); g.lineTo(...q[3]); g.stroke(); g.setLineDash([]); g.globalAlpha=a*.3; dot(q[0]+2,q[1]+5,r*1.05,'#33203f'); g.globalAlpha=a*.5; dot(q[0],q[1],r*1.35,'#fff'); g.globalAlpha=a; dot(q[0],q[1],r*.95,'#fff'); g.restore(); }

  function disCucina(){
    fondo();
    if(fase==='versa'){ g.fillStyle='#b8692f'; for(const y of S.v?[H*.135,H*.32]:[H*.235]){ const Y=y+S.cr*.8, w=S.v?W*.44:S.cr*5.6; g.fillStyle='rgba(40,90,110,.18)'; box(cx-w,Y+S.cr*.12,w*2,S.cr*.2,S.cr*.08); g.fill(); g.fillStyle='#c97b3d'; box(cx-w,Y,w*2,S.cr*.2,S.cr*.08); g.fill(); g.fillStyle='#e8a565'; box(cx-w,Y,w*2,S.cr*.07,S.cr*.035); g.fill(); } }
    if(fase==='impiatta'){ const x=S.v?S.px:mix(-S.pr*1.5,S.px,piatto.k), y=S.v?mix(-S.pr,S.py,piatto.k):S.py; S.ax=x; S.ay=y; if(S.v){ g.globalAlpha=1; } disPiatto(x,y,S.pr,piatto.j); }
    fiamme(); const alto=clamp((S.hy-pan.y)/(H*.2),0,1); if(!pan.fly){ g.globalAlpha=.3-.16*alto; ell(pan.x+S.r*.05,S.hy+S.r*(.32),S.r*(.9-.1*alto),S.r*.42,'#10131c'); g.globalAlpha=1; }
    if(fase==='impiatta'){ const giu=P.filter(p=>p.volo!==undefined).sort((a,b)=>a.alt-b.alt||a.qz-b.qz); for(const p of giu) if(p.volo>=1){ const q=posPiatto(p,S.ax,S.ay+piatto.j*2,S.pr); disegna(p,q[0],q[1]); } }
    padella(0); const vol=[], base=[]; for(const p of P) if(p.volo===undefined) (p.h>S.r*.1?vol:base).push(p);
    for(const p of base.concat(vol).sort((a,b)=>a.z-b.z)){ const k=clamp(1-p.h/(S.r*3),.25,1); g.globalAlpha=.3*k; const c=posPadella({...p,h:0}); ell(c[0]+S.r*.02,c[1]+S.r*.05,S.r*.26*k,S.r*.15*k,'#0b0d14'); } g.globalAlpha=1;
    for(const p of base.sort((a,b)=>a.z-b.z)){ const c=posPadella(p); disegna(p,c[0],c[1]); } padella(1);
    for(const p of vol.sort((a,b)=>a.h-b.h)){ const c=posPadella(p); disegna(p,c[0],c[1],1+Math.min(.25,p.h/H*.6)); }
    if(fase==='impiatta') for(const p of P) if(p.volo!==undefined&&p.volo<1){ const q=posPiatto(p,S.ax,S.ay,S.pr), e=p.volo; disegna(p,mix(p.x0,q[0],e),mix(p.y0,q[1],e)-4*e*(1-e)*S.r*.5); }
    disVapore(); if(fase==='versa') for(const c of ciotole) if(c!==presa&&c.versa<0) disCiotola(c); if(fase==='versa') for(const c of ciotole) if(c===presa||c.versa>=0) disCiotola(c);
    cottura(); disStelle(); guida();
  }

  // ---------- il bimbo ----------
  function disBimbo(){
    const r=S.br, b=bimbo, m=calm?0:1, mast=b.mast>0&&b.mast<1.13?Math.sin(b.mast*23):0, lieto=b.felice>0, salto=finito>1.7?Math.abs(Math.sin(finito*7))*r*.12*m:0;
    const x=S.bx, y=S.by-salto; g.save();
    // corpo e bavaglino
    g.fillStyle='#ffb52e'; g.beginPath(); g.moveTo(x-r*1.18,S.tav+r*.2); g.bezierCurveTo(x-r*1.12,y+r*1.12,x-r*.6,y+r*1.02,x,y+r*1.02); g.bezierCurveTo(x+r*.6,y+r*1.02,x+r*1.12,y+r*1.12,x+r*1.18,S.tav+r*.2); g.fill(); g.save(); g.clip(); g.fillStyle='#ffd06b'; for(let q=y+r*1.12;q<S.tav+r*.3;q+=r*.26) g.fillRect(x-r*1.3,q,r*2.6,r*.12); g.restore();
    g.fillStyle='#e9ae80'; box(x-r*.2,y+r*.72,r*.4,r*.42,r*.16); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.moveTo(x-r*.44,y+r*1.02); g.quadraticCurveTo(x,y+r*1.24,x+r*.44,y+r*1.02); g.quadraticCurveTo(x+r*.62,y+r*1.75,x,y+r*1.8); g.quadraticCurveTo(x-r*.62,y+r*1.75,x-r*.44,y+r*1.02); g.fill(); star(x,y+r*1.46,r*.16,'#ff7a8a');
    // testa
    g.translate(x+b.sx*r*.035,y+b.sy*r*.03+r*.9); g.rotate((presa?b.sx*.05:Math.sin(time*1.3)*.018*m)); g.scale(1+b.j*.045,1-b.j*.055); g.translate(0,-r*.9);
    const pelle='#f7c9a0', scura='#eab183', capelli='#6b3f22', px=b.sx*r*.07, py=b.sy*r*.06;
    g.fillStyle=capelli; g.beginPath(); g.arc(0,-r*.12,r*1.04,Math.PI*.96,Math.PI*2.04); g.fill(); for(const s of [-1,1]){ dot(s*r*.98,r*.1,r*.19,scura); dot(s*r*.98,r*.07,r*.19,pelle); dot(s*r*.98,r*.08,r*.09,scura); }
    const gu=b.gonf*r*.07*(1+mast*.35); g.fillStyle=pelle; g.beginPath(); g.moveTo(0,-r*.86); g.bezierCurveTo(r*.66,-r*.86,r*.94,-r*.45,r*.94,0); g.bezierCurveTo(r*.94+gu,r*.5,r*.62+gu,r*.9+mast*r*.03,0,r*.92+mast*r*.045+b.m*r*.05); g.bezierCurveTo(-r*.62-gu,r*.9+mast*r*.03,-r*.94-gu,r*.5,-r*.94,0); g.bezierCurveTo(-r*.94,-r*.45,-r*.66,-r*.86,0,-r*.86); g.fill();
    // ciuffo
    g.fillStyle=capelli; g.beginPath(); g.moveTo(-r*.97,-r*.06); g.bezierCurveTo(-r*1.12,-r*.8,-r*.6,-r*1.2,0,-r*1.17); g.bezierCurveTo(r*.65,-r*1.2,r*1.12,-r*.75,r*.97,-r*.06); g.bezierCurveTo(r*.9,-r*.36,r*.74,-r*.5,r*.58,-r*.58); g.bezierCurveTo(r*.42,-r*.42,r*.18,-r*.42,r*.06,-r*.6); g.bezierCurveTo(-r*.1,-r*.38,-r*.42,-r*.36,-r*.52,-r*.55); g.bezierCurveTo(-r*.74,-r*.46,-r*.9,-r*.34,-r*.97,-r*.06); g.fill(); g.strokeStyle=capelli; g.lineWidth=r*.09; g.lineCap='round'; g.beginPath(); g.moveTo(-r*.02,-r*1.12); g.quadraticCurveTo(-r*.05,-r*1.36,r*.16,-r*1.34); g.moveTo(r*.05,-r*1.12); g.quadraticCurveTo(r*.12,-r*1.26,r*.26,-r*1.22); g.stroke(); g.strokeStyle='#8a5734'; g.lineWidth=r*.05; g.beginPath(); g.arc(-r*.05,-r*.1,r*.92,3.9,4.55); g.stroke();
    // guance, occhi, sopracciglia
    g.globalAlpha=.5; for(const s of [-1,1]) ell(s*r*.56+px*.6,r*.3+py*.5,r*.17,r*.12,'#ff8f8a'); g.globalAlpha=1;
    const chiusi=lieto||(b.mast>0&&b.mast<.75), batte=time%3.9<.12; for(const s of [-1,1]){ const ox=s*r*.36+px, oy=-r*.02+py; g.strokeStyle='#3a2418'; g.lineWidth=r*.065; if(chiusi){ g.beginPath(); g.arc(ox,oy+r*.06,r*.14,1.1*Math.PI,1.9*Math.PI); g.stroke(); } else if(batte){ g.beginPath(); g.moveTo(ox-r*.13,oy); g.lineTo(ox+r*.13,oy); g.stroke(); } else { ell(ox,oy,r*.165,r*.2,'#fff'); ell(ox+b.sx*r*.055,oy+b.sy*r*.065,r*.115,r*.14,'#3a2418'); dot(ox+b.sx*r*.055-r*.035,oy+b.sy*r*.065-r*.05,r*.042,'#fff'); }
      g.strokeStyle='#5a331b'; g.lineWidth=r*.05; const su=(b.m*.08+(lieto?.05:0))*r; g.beginPath(); g.moveTo(ox-r*.13,oy-r*.29-su+(s<0?r*.03:0)); g.quadraticCurveTo(ox,oy-r*.37-su,ox+r*.13,oy-r*.29-su+(s>0?r*.03:0)); g.stroke(); }
    g.strokeStyle=scura; g.lineWidth=r*.06; g.beginPath(); g.arc(px*1.3,r*.2+py,r*.07,.1*Math.PI,.9*Math.PI); g.stroke();
    // bocca
    const bx=px*.9, by=r*.45+py*.7; if(b.m>.06||finito>1.7){ const k=finito>1.7?.75:b.m, w=r*(.19+.13*k), h=r*(.05+.26*k); g.save(); g.beginPath(); if(finito>1.7){ g.moveTo(bx-w,by-h*.4); g.quadraticCurveTo(bx,by-h*.15,bx+w,by-h*.4); g.quadraticCurveTo(bx+w*.8,by+h,bx,by+h); g.quadraticCurveTo(bx-w*.8,by+h,bx-w,by-h*.4); } else g.ellipse(bx,by,w,h,0,0,TAU); g.fillStyle='#7c2030'; g.fill(); g.clip(); ell(bx,by+h*.85,w*.8,h*.62,'#ff7f8e'); g.fillStyle='#fff'; box(bx-w*.62,by-h*1.05,w*1.24,h*.42,h*.12); g.fill(); g.restore(); }
    else if(b.mast>.12){ g.strokeStyle='#a34a3c'; g.lineWidth=r*.06; g.beginPath(); g.moveTo(bx-r*.11,by+mast*r*.02); g.quadraticCurveTo(bx+mast*r*.06,by+r*.05+mast*r*.04,bx+r*.11,by-mast*r*.02); g.stroke(); }
    else { g.strokeStyle='#a34a3c'; g.lineWidth=r*.06; g.beginPath(); g.arc(bx,by-r*.1,r*.2,.17*Math.PI,.83*Math.PI); g.stroke(); }
    g.restore();
  }
  function disTavola(){
    g.fillStyle='#ffe3c4'; g.fillRect(0,0,W,H); g.fillStyle='#ffd7ad'; const q=S.br*.62; for(let x=cx%(q*2)-q*2;x<W;x+=q*2) g.fillRect(x,0,q,H);
    // finestra
    const wx=S.v?W*.17:W*.18, wy=S.v?H*.13:H*.24, w=S.v?W*.12:W*.09; for(const s of [-1,1]){ const X=cx+s*(cx-wx); g.fillStyle='#fff'; box(X-w*1.12,wy-w*1.12,w*2.24,w*2.24,w*.2); g.fill(); g.fillStyle='#9fdcf5'; box(X-w,wy-w,w*2,w*2,w*.12); g.fill(); if(s>0) dot(X+w*.35,wy-w*.3,w*.34,'#ffd23f'); else { dot(X-w*.3,wy+w*.1,w*.26,'#fff'); dot(X+w*.05,wy-w*.02,w*.34,'#fff'); dot(X+w*.4,wy+w*.12,w*.24,'#fff'); } g.fillStyle='#fff'; g.fillRect(X-w*.05,wy-w,w*.1,w*2); g.fillRect(X-w,wy-w*.05,w*2,w*.1); }
    disBimbo();
    // tavolo con tovaglia a quadretti
    g.fillStyle='#fff6ea'; g.fillRect(0,S.tav,W,H); g.fillStyle='rgba(255,122,110,.28)'; const c=S.br*.42; for(let x=cx%(c*2)-c*2;x<W;x+=c*2) g.fillRect(x,S.tav,c,H); for(let y=S.tav+c*.5;y<H;y+=c*1.5) g.fillRect(0,y,W,c*.75); g.fillStyle='#e8674f'; g.fillRect(0,S.tav,W,S.br*.06); g.fillStyle='rgba(120,60,20,.12)'; g.fillRect(0,S.tav+S.br*.06,W,S.br*.07);
    disPiatto(S.tx,S.ty,S.tr,piatto.j);
    const vivi=P.filter(p=>!p.mangiato||p.eat<1); for(const p of vivi.filter(p=>!p.presa&&!p.mangiato).sort((a,b)=>a.alt-b.alt||a.qz-b.qz)) disegna(p,p.X,p.Y);
    for(const p of vivi) if(p.mangiato) disegna(p,p.X,p.Y,1.05*(1-Math.min(1,p.eat)*.75)); for(const p of vivi) if(p.presa) disegna(p,p.X,p.Y,1.15);
    for(const b of briciole) if(b.d<=0) dot(b.x,b.y,b.r,b.c); disStelle(); guida();
  }
  return {
    inizia,
    resize(){ if(ciotole.length) misure(); },
    enter(){ id=null; if(presa&&presa.presa) presa.presa=false; presa=null; idle=0; },
    down(i,x,y){ if(id!==null&&presa) return; id=i; giu(x,y); },
    move(i,x,y){ if(i!==id) return; moved+=Math.hypot(x-px,y-py); px=fx=x; py=fy=y; idle=0; },
    up(i){ if(i!==id) return; id=null; su(); },
    key(k){ idle=0; if(fase==='versa'){ const c=ciotole.find(c=>!c.vuota&&c.versa<0); if(c) versa(c); } else if(fase==='salta'){ pan.vy-=H*2.2; } else if(fase==='impiatta'&&!pan.fly) impiatta(); else if(fase==='tavola'){ const p=P.find(p=>!p.mangiato); if(p) mangia(p); } },
    update: aggiorna,
    draw(){ if(fase==='tavola'||fase==='fine') disTavola(); else disCucina(); },
    // per le prove
    stato(){ return {fase,cotta:cotta(),n:P.length,mangiati:P.filter(p=>p.mangiato).length,S,ciotole:ciotole.map(c=>[c.x,c.y,c.vuota]),pan:[pan.x,pan.y],pezzi:P.map(p=>[p.X,p.Y,!!p.mangiato,p.h])}; }
  };
})();
