/* ================= La passeggiata =================
   Dopo il pannolino pulito. Fasi: vesti (stivaletti, giacca con la zip, cappello) -> strada (si spinge il passeggino).
   Lungo la strada: pozzanghere, bolle di sapone, un fiore che fa starnutire; intanto scende la sera e si arriva a casa. */
const passeggiata = (()=>{
  const {testa,manina,ell,PELLE,OMBRA} = bebe;
  // tappe, misurate in teste di bebè
  const POZZE=[[13,1.1],[16.5,1.7],[20.5,1.2]], BOLLE=30, FIORE=43, CASA=60, NBOLLE=9;
  let fase='vesti', t=0, idle=0, hint=9, id=null, fx=0, fy=0, px=0, py=0, moved=0, S={}, sg=[0,0], ride=0, j=0, jv=0, finito=false, mostrato={};
  // vestirsi
  let capo=0, C={}, messi=[0,0,0], zip=0, zipS=0, tieni=null, y0=0, z0=0;
  // strada
  let s=0, v=0, acc=0, bob=0, bobV=0, giro=0, gocce=[], stelle=[], petali=[], bolle=[], tappa=0, attesa=0, fiore={}, annusa=-1, sbadiglio=-1, casa=-1, bagnate=[], suono=0;

  function misure(){
    const vert=H>=W, r=vert?Math.min(W*.215,H*.122):Math.min(H*.15,W*.11), q=vert?Math.min(W*.158,H*.092):Math.min(W*.085,H*.118); const vq=S.q;
    S={vert,r,x:vert?cx:cx-r*1.35,y:vert?H*.25:H*.05+r*1.5,q,gx:vert?cx-q*.12:cx-q*.4,gy:vert?H*.735:H*.78}; S.tx=vert?cx:S.x+r*3.9; S.ty=vert?H-Math.max(r*1.05,H*.115):H*.55;
    if(vq&&vq!==q){ s*=q/vq; v=0; for(const b of bolle){ b.r*=q/vq; b.x=S.gx+(b.x-S.gx)*q/vq; b.y=S.gy+(b.y-S.gy)*q/vq; } }
  }
  function inizia(da='vesti'){ misure(); vai(da); id=null; mostrato={}; ride=0; j=jv=0; finito=false; stelle=[]; gocce=[]; petali=[]; bolle=[]; capo=0; messi=[0,0,0]; zip=zipS=0; tieni=null; nuovoCapo(); s=0; v=S.q*1.6; acc=0; bob=bobV=giro=0; tappa=0; attesa=0; annusa=-1; sbadiglio=-1; casa=-1; bagnate=[]; fiore={k:0,preso:false,x:0,y:0,dato:-1}; if(da==='strada') ride=1; }
  function vai(f){ fase=f; t=0; idle=0; hint=9; tieni=null; }
  function nuovoCapo(){ C={x:S.vert?S.tx:W+S.r*2,y:S.vert?H+S.r*2:S.ty,messo:-1}; }
  const arrivo=()=>[[S.x,S.y+S.r*2.72],[S.x,S.y+S.r*1.7],[S.x,S.y-S.r*.75]][capo];
  const notte=()=>clamp(s/(CASA*S.q),0,1);
  const testaP=()=>[S.gx+S.q*.25,S.gy-S.q*2.85+bob*S.q*.06];

  // ---------- comandi ----------
  function giu(x,y){
    moved=0; fx=px=x; fy=py=y; idle=0; hint=9; acc=0;
    if(fase==='vesti'){
      if(capo===1&&messi[1]>=1&&zip<1){ tieni='zip'; y0=y; z0=zip; note([420,560],0,.06,.14); buzz(8); return; }
      if(capo<3&&C.messo<0&&Math.hypot(x-C.x,y-C.y)<S.r*1.7){ tieni='capo'; note([420*vary(),680],0,.08,.25,'triangle'); buzz(10); return; }
      if(Math.hypot(x-S.x,y-S.y-S.r*.8)<S.r*2){ ride=.8; jv+=6; bebe.risata(); return; } ring(x,y); return note([240*vary(),180],0,.1,.2);
    }
    if(tappa===1){ scoppia(x,y); tieni='bolle'; return; }
    if(tappa===3&&fiore.dato<0){ if(Math.hypot(x-fiore.x,y-fiore.y)<S.q*1.6){ tieni='fiore'; fiore.preso=true; note([520*vary(),780],0,.09,.25,'triangle'); hiss(1800,0,.05,.35,1); buzz(12); } else { ring(x,y); hint=0; note([240*vary(),180],0,.1,.2); } return; }
    if(casa<0) tieni='spingi';
  }
  function su(){
    const k=tieni; tieni=null;
    if(k==='zip'&&zip<1){ if(moved<S.r*.15) hint=0; }
    if(k==='capo'){ const a=arrivo(); if(Math.hypot(C.x-a[0],C.y-a[1])<S.r*1.7) indossa(); else if(moved<S.r*.2) hint=0; }
    if(k==='spingi'&&moved<S.q*.25){ v+=S.q*2.6; bobV+=5; note([260*vary(),380],0,.08,.2); }
    if(k==='fiore'){ const h=testaP(); if(Math.hypot(fiore.x-h[0],fiore.y-h[1])<S.q*1.7) dona(); else { fiore.preso=false; if(moved<S.q*.3) hint=0; } }
  }
  function indossa(){ if(C.messo>=0) return; C.messo=0; C.x0=C.x; C.y0=C.y; if(tieni==='capo') tieni=null; note([400,640],0,.12,.2); }
  function scoppia(x,y){ for(const b of bolle) if(b.via<0&&Math.hypot(x-b.x,y-b.y)<b.r*1.35){ b.via=0; const n=bolle.filter(b=>b.via>=0).length; note([500*vary(),1400],0,.04,.5); hiss(2600,0,.03,.6,.8); note([[523,587,659,784,880,1047,1175,1319,1568][Math.min(8,n-1)]],.03,.3,.2,'triangle'); buzz(14); bobV+=2; if(n%3===0){ ride=.9; bebe.risata(); } for(let i=0;i<(calm?0:8);i++){ const a=i/8*TAU; gocce.push({x:b.x+Math.cos(a)*b.r,y:b.y+Math.sin(a)*b.r,vx:Math.cos(a)*S.q*2,vy:Math.sin(a)*S.q*2,r:S.q*.045,t:0,c:i%2?'#ffd3ec':'#e4f8ff'}); } } }
  function dona(){ fiore.dato=0; fiore.preso=true; if(tieni==='fiore') tieni=null; annusa=0; note([600,900],0,.15,.2,'triangle'); }

  // ---------- aggiornamento ----------
  function aggiorna(dt){
    t+=dt; idle+=dt; hint+=dt; ride=Math.max(0,ride-dt); [j,jv]=spring(j,jv,200,9,dt);
    if(fase==='vesti') aggVesti(dt); else aggStrada(dt);
    for(const g1 of gocce){ g1.t+=dt; g1.vy+=S.q*16*dt; g1.x+=(g1.vx-(g1.suolo?v:0))*dt; g1.y+=g1.vy*dt; } gocce=gocce.filter(d=>d.t<1.3&&!(d.suolo&&d.vy>0&&d.y>S.gy+S.q*.45)).slice(-160);
    for(const e of stelle){ e.t+=dt*1.1; e.vy+=S.r*4*dt; e.x+=e.vx*dt; e.y+=e.vy*dt; } stelle=stelle.filter(e=>e.t<1);
    for(const p of petali){ p.t+=dt*.5; p.vx*=Math.exp(-dt*1.6); p.vy+=(S.q*1.6-p.vy)*(1-Math.exp(-dt*1.8)); p.x+=(p.vx+Math.sin(p.t*14+p.d)*S.q)*dt; p.y+=p.vy*dt; p.a+=p.va*dt; } petali=petali.filter(p=>p.t<1);
    const libero=fase==='vesti'?(capo<3&&C.messo<0||capo===1&&messi[1]>=1&&zip<1):casa<0&&annusa<0; if(idle>HINT_AFTER&&!tieni&&libero){ idle=0; hint=0; if(fase==='vesti'&&capo===1&&messi[1]>=1) note([500,640],0,.08,.08); }
    const k=fase+capo+(messi[1]>=1&&zip<1?'z':'')+(fase==='strada'?tappa:''); if(!mostrato[k]&&(fase==='vesti'?t>1:attesa>.7||tappa===0&&t>1)&&!tieni&&libero){ mostrato[k]=true; hint=0; }
  }
  function brilla(x,y,n,r=S.r){ if(calm) return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, q=r*(1+Math.random()*2.4); stelle.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-r,t:0,r:r*(.07+Math.random()*.09)}); } }
  function aggVesti(dt){
    const r=S.r; if(capo<3){
      if(tieni==='capo'){ const k=1-Math.exp(-dt*28); C.x+=(fx-C.x)*k; C.y+=(fy-r*.2-C.y)*k; const a=arrivo(); if(Math.hypot(C.x-a[0],C.y-a[1])<r*.75) indossa(); }
      else if(C.messo<0){ const k=1-Math.exp(-dt*8); C.x+=(S.tx-C.x)*k; C.y+=(S.ty+Math.sin(time*2.4)*r*.05-C.y)*k; }
      else { const w=C.messo; C.messo+=dt; messi[capo]=Math.min(1,C.messo/.2); const a=arrivo(), k=messi[capo]; C.x=mix(C.x0,a[0],k); C.y=mix(C.y0,a[1],k); if(w<.2&&C.messo>=.2){ jv+=9; note([300,900],0,.05,.5); hiss(700,0,.07,.6,.7); note([[523,784],[587,880],[784,1175]][capo],.05,.3,.22,'triangle'); buzz(18); brilla(a[0],a[1],9); if(capo!==1) ride=1; }
        if(C.messo>.7&&(capo!==1||zip>=1)){ capo++; if(capo<3) nuovoCapo(); t=0; idle=0; } }
      if(capo===1&&messi[1]>=1&&zip<1){ if(tieni==='zip'){ const w=zipS; zip=clamp(Math.max(zip,z0+(y0-fy)/(r*1.35)),0,1); zipS+=(zip-zipS)*(1-Math.exp(-dt*30)); if(Math.floor(w*16)!==Math.floor(zipS*16)){ hiss(1700+zipS*2400,0,.03,.6,3); buzz(5); } if(zip>.93) zip=1; } if(zip>=1){ tieni=null; note([190,110],0,.14,.4); [659,784,1047].forEach((f,i)=>note([f],.05+i*.08,.35,.2,'triangle')); jv+=7; ride=1.2; bebe.risata(); brilla(S.x,S.y+r*1.1,8); C.messo=.05; buzz([15,30,15]); } }
      if(zip>=1) zipS+=(1-zipS)*(1-Math.exp(-dt*24));
    } else if(!finito){ if(t-dt<=0||!ride) { } if(t>.25&&t-dt<=.25){ ride=3; bebe.risata(); confetti(S.x,S.y,18,['#ffd23f','#3f9cf0','#ff5964','#ffffff']); [523,659,784,1047].forEach((f,i)=>note([f],i*.09,.4,.2,'triangle')); } if(t>1.8){ finito=true; carota.passa(()=>carota.stanza(passeggiata,'strada')); } }
    const o=capo<3&&C.messo<0?C:null, gx=o?o.x-S.x:0, gy=o?o.y-S.y:0, gl=Math.max(r,Math.hypot(gx,gy)), f=1-Math.exp(-dt*8); sg[0]+=(gx/gl-sg[0])*f; sg[1]+=(gy/gl-sg[1])*f;
  }
  function spruzzo(x,f){ const q=S.q; for(let i=0,n=calm?4:Math.round(16+f*22);i<n;i++){ const a=-Math.PI*(.12+Math.random()*.76), w=q*(3+Math.random()*7)*(.55+f*.6); gocce.push({x:x+(Math.random()-.5)*q*1.4,y:S.gy+q*.1,vx:Math.cos(a)*w*.7,vy:Math.sin(a)*w,r:q*(.045+Math.random()*.09),t:0,c:['#7fd0f7','#b9e8ff','#4fb0e8'][i%3],suolo:true}); } hiss(900,0,.34,.9,.5); hiss(2600,.02,.2,.5,.6); note([300,90],0,.16,.5); note([500,1100],.05,.09,.2); buzz([25,20,15]); bobV+=7+f*5; ride=1.1; bebe.risata(); }
  function aggStrada(dt){
    const q=S.q, w=s; attesa+=dt; let fermo=null;
    if(tappa===0&&s>=BOLLE*q-q*4) fermo=BOLLE*q; if(tappa===2&&s>=FIORE*q-q*4) fermo=FIORE*q; if(tappa===4&&s>=CASA*q-q*5) fermo=CASA*q; if(tappa===1) fermo=BOLLE*q; if(tappa===3) fermo=FIORE*q;
    if(tieni==='spingi'&&moved>q*.12){ const d=acc*(1-Math.exp(-dt*30)); acc-=d; v=mix(v,Math.max(-q*2,d/dt*1.35),1-Math.exp(-dt*9)); } else v*=Math.exp(-dt*.55);
    v=clamp(v,-q*2,q*9.5); if(tappa===0&&s<=0&&v<0) v=0;
    if(fermo!==null){ const d=fermo-s; v=clamp(v,-q,Math.max(q*.5,d*2.2)); if(Math.abs(d)<q*.08||s>=fermo){ s=fermo; v=0; if(tappa===0) iniziaBolle(); else if(tappa===2){ tappa=3; attesa=0; idle=0; hint=9; tieni=null; } else if(tappa===4&&casa<0){ casa=0; tieni=null; } } }
    s=Math.max(0,s+v*dt); giro+=(s-w)/(q*.62);
    [bob,bobV]=spring(bob,bobV,170,8,dt); const p0=Math.floor(w/(q*.85)), p1=Math.floor(s/(q*.85)); if(p0!==p1){ bobV+=.8+Math.abs(v)/q*.16; note([p1%2?150:118,82],0,.045,.16+Math.min(.14,Math.abs(v)/q*.02)); }
    // pozzanghere: spruzza ogni ruota
    POZZE.forEach(([x,g1],i)=>[-1.15,1.15].forEach((o,k)=>{ const c=(x+3)*q, a=s+o*q+q*3; if(!bagnate[i*2+k]&&a>=c-g1*q*.5&&w+o*q+q*3<c-g1*q*.5+q*.01+Math.abs(s-w)){ bagnate[i*2+k]=true; spruzzo(S.gx+o*q,clamp(v/(q*8),.25,1)); } }));
    if(tappa===1){
      let vivi=0; for(const b of bolle){ if(b.via>=0){ b.via+=dt; continue; } vivi++; b.k+=(1-b.k)*(1-Math.exp(-dt*3)); b.t+=dt; b.x+=((b.cx-b.x)*.7+Math.sin(b.t*1.1+b.d)*q*.5)*dt; b.y+=((b.cy-b.y)*.7+Math.cos(b.t*.9+b.d)*q*.45)*dt; }
      if(!vivi&&bolle.length){ if(!bolle.fine) bolle.fine=attesa; if(attesa>bolle.fine+.5){ bolle=[]; tappa=2; v=q*2.4; ride=1.4; bebe.risata(); t=0; idle=0; tieni=null; [523,659,784].forEach((f,i)=>note([f],i*.09,.35,.18,'triangle')); } }
    }
    // il fiore
    const fb=[S.gx+(FIORE*q-s)+q*2.45,S.gy-q*1.05]; if(tieni==='fiore'){ const k=1-Math.exp(-dt*26); fiore.x+=(fx-fiore.x)*k; fiore.y+=(fy-q*.2-fiore.y)*k; const h=testaP(); if(Math.hypot(fiore.x-h[0],fiore.y-h[1])<q*1.05) dona(); }
    else if(annusa>=0){ const h=testaP(), k=1-Math.exp(-dt*12); fiore.x+=(h[0]+q*.1-fiore.x)*k; fiore.y+=(h[1]+q*.86-fiore.y)*k; }
    else { const k=fiore.preso?1:1-Math.exp(-dt*(tappa===3?9:60)); fiore.x+=(fb[0]-fiore.x)*k; fiore.y+=(fb[1]-fiore.y)*k; }
    if(annusa>=0&&tappa===3){ const a=annusa; annusa+=dt; const poi=x=>a<x&&annusa>=x; if(poi(.25)||poi(.65)) hiss(1500,0,.2,.16,.6); if(poi(1.1)) note([380,620],0,.45,.2); if(poi(1.65)){ hiss(1900,0,.26,1,.5); hiss(700,0,.16,.8,.6); note([700,180],0,.2,.5); buzz([40,20,20]); bobV-=11; jv+=12; fiore.via=true; for(let i=0;i<26;i++){ const g1=-Math.PI*.5+(Math.random()-.5)*3.4, n=q*(4+Math.random()*8); petali.push({x:fiore.x,y:fiore.y,vx:Math.cos(g1)*n+q*2,vy:Math.sin(g1)*n,a:Math.random()*TAU,va:(Math.random()-.5)*9,t:0,d:Math.random()*9,c:['#ff8fc0','#ffb3d6','#ffffff'][i%3]}); } } if(poi(2.3)){ ride=1.5; bebe.risata(); } if(annusa>3.3){ tappa=4; v=q*2.2; t=0; idle=0; annusa=-1; } }
    // sbadigli e arrivo a casa
    if(tappa===4&&sbadiglio<0&&s>(FIORE+7)*q) sbadiglio=0; if(sbadiglio>=0){ if(sbadiglio===0||(casa>.4&&casa-dt<=.4)){ sbadiglio=.001; note([300,430,240],0,1,.16); note([302,434,242],0,1,.08,'triangle'); } sbadiglio+=dt; }
    if(casa>=0){ casa+=dt; if(casa>2.6&&!finito){ finito=true; carota.passa(()=>carota.stanza(nanna)); } }
    suono-=dt; if(suono<0){ suono=1.6+Math.random()*2.4; const n=notte(); if(n<.6){ const f=2300+Math.random()*900; for(let i=0;i<3;i++) note([f,f*1.25,f*.95],i*.11,.07,.025); } else for(let i=0;i<4;i++) note([4200,4300],i*.07,.035,.012); }
    const o=tieni==='fiore'||tappa===3&&annusa<0?[fiore.x,fiore.y]:tappa===1&&bolle.find(b=>b.via<0)?(b=>[b.x,b.y])(bolle.find(b=>b.via<0)):[S.gx+q*5,S.gy-q*3], h=testaP(), ex=o[0]-h[0], ey=o[1]-h[1], el=Math.max(q,Math.hypot(ex,ey)), f=1-Math.exp(-dt*6); sg[0]+=(ex/el-sg[0])*f; sg[1]+=(ey/el-sg[1])*f;
  }
  function iniziaBolle(){ tappa=1; attesa=0; idle=0; hint=9; tieni=null; bolle=[]; const q=S.q; for(let i=0;i<NBOLLE;i++){ const col=i%3, riga=Math.floor(i/3), cxb=S.vert?W*(.2+col*.3)+(riga%2?W*.05:-W*.03):S.gx+q*(-4+i*1.15), cyb=S.vert?H*(.11+riga*.115)+col*H*.012:S.gy-q*(4.7+(i%3)*.75+(i%2)*.3); bolle.push({x:cxb+W*.9,y:cyb+q,cx:cxb,cy:Math.max(q*.9,cyb),r:q*(.55+((i*7)%5)*.07),t:0,d:i*1.9,k:.4,via:-1}); } note([700,1200],0,.4,.12); }

  // ---------- disegno: vestirsi ----------
  function corpo(){ // il bebè seduto sul tappeto
    const r=S.r, x=S.x, y=S.y, m=calm?0:1, b=j*.03, su=ride>0, k=messi[1], z=zipS; g.save(); g.translate(x,y+r*2.9); g.scale(1+b,1-b); g.translate(-x,-y-r*2.9);
    const busto=(w,giu)=>{ g.beginPath(); g.moveTo(x-r*.55*w,y+r*.86); g.quadraticCurveTo(x,y+r*1.02,x+r*.55*w,y+r*.86); g.bezierCurveTo(x+r*1.0*w,y+r*1.05,x+r*1.12*w,y+r*1.7,x+r*1.05*w,y+r*giu); g.quadraticCurveTo(x,y+r*(giu+.2),x-r*1.05*w,y+r*giu); g.bezierCurveTo(x-r*1.12*w,y+r*1.7,x-r*1.0*w,y+r*1.05,x-r*.55*w,y+r*.86); g.closePath(); };
    ell(x,y+r*2.5,r*1.02,r*.46,'#d7e6f1'); ell(x,y+r*2.46,r*1.02,r*.45,'#ffffff');
    busto(1,2.3); g.fillStyle='#ffb52e'; g.fill(); g.save(); g.clip(); g.fillStyle='#ffd06b'; for(let q=y+r*1.02;q<y+r*2.6;q+=r*.3) g.fillRect(x-r*1.4,q,r*2.8,r*.14); g.restore();
    // braccia
    for(const d of [-1,1]){ const w=su?Math.sin(time*12+d)*.22*m:Math.sin(time*2+d)*.03*m, hx=x+d*r*1.42, hy=y+r*(1.98-(su?.75:0)+w); g.lineCap='round'; for(const [c,o] of [[OMBRA,.05],[PELLE,0]]){ g.strokeStyle=c; g.lineWidth=r*.36; g.beginPath(); g.moveTo(x+d*r*.66,y+r*1.28+o*r); g.quadraticCurveTo(x+d*r*1.25,y+r*1.5+o*r,hx,hy+o*r); g.stroke(); } manina(hx,hy,r*.25); g.strokeStyle='#ffb52e'; g.lineWidth=r*.5; g.beginPath(); g.moveTo(x+d*r*.5,y+r*1.22); g.lineTo(x+d*r*.86,y+r*1.42); g.stroke();
      if(k>=1){ g.save(); for(const [c,o] of [['#2272c4',.06],['#3f9cf0',0]]){ g.strokeStyle=c; g.lineWidth=r*.56; g.beginPath(); g.moveTo(x+d*r*.6,y+r*1.26+o*r); g.quadraticCurveTo(x+d*r*1.2,y+r*1.46+o*r,mix(x+d*r*1.2,hx,.72),mix(y+r*1.5,hy,.72)+o*r); g.stroke(); } g.restore(); } }
    if(k>=1) giacca(x,y,r,z);
    // gambe verso di noi, con le piante dei piedi o gli stivaletti
    for(const d of [-1,1]){ const w=(su?Math.sin(time*11+d*2)*.08:0)*m, a=[x+d*r*.52,y+r*2.42], c=[x+d*r*1.12,y+r*(2.68+w)]; g.lineCap='round'; for(const [col,o] of [[OMBRA,.07],[PELLE,0]]){ g.strokeStyle=col; g.lineWidth=r*.58; g.beginPath(); g.moveTo(a[0],a[1]+o*r); g.lineTo(c[0],c[1]+o*r); g.stroke(); }
      if(messi[0]>=1) stivale(c[0]+d*r*.1,c[1]+r*.04,r,d); else { ell(c[0]+d*r*.1,c[1]+r*.08,r*.34,r*.42,OMBRA); ell(c[0]+d*r*.1,c[1]+r*.03,r*.34,r*.42,PELLE); ell(c[0]+d*r*.1,c[1]+r*.14,r*.19,r*.2,'#ffc09c'); for(let i=0;i<5;i++) dot(c[0]+d*r*.1+(i-2)*r*.125,c[1]-r*(.38-Math.abs(i-2)*.03),r*.085,PELLE); } }
    g.save(); g.translate(x,y+r*.9); g.rotate((su?Math.sin(time*11)*.045:Math.sin(time*1.4)*.025)*m); g.translate(0,-r*.9); testa(r,{sx:sg[0],sy:sg[1],occhi:su?'felici':'aperti',bocca:su?'ride':tieni==='capo'?'oh':undefined}); if(messi[2]>=1) bebe.cappello(r); g.restore(); g.restore();
  }
  function giacca(x,y,r,z){ // due falde; la zip sale dal fondo al collo
    const y1=y+r*.92, y2=y+r*2.36, cur=mix(y2-r*.12,y1+r*.12,z), ap=r*.46*Math.pow(1-z,.7); for(const d of [-1,1]) for(const [c,o] of [['#2272c4',r*.06],['#3f9cf0',0]]){ g.fillStyle=c; g.beginPath(); g.moveTo(x+d*(r*.26+ap*.5),y1-r*.06+o); g.quadraticCurveTo(x+d*r*.5,y1-r*.04+o,x+d*r*.62,y+r*.92+o); g.bezierCurveTo(x+d*r*1.12,y+r*1.05+o,x+d*r*1.24,y+r*1.75+o,x+d*r*1.17,y2+r*.02+o); g.quadraticCurveTo(x+d*r*.6,y2+r*.2+o,x,y2+r*.18+o); g.lineTo(x,cur+o); g.bezierCurveTo(x+d*ap*.35,cur-r*.3+o,x+d*(r*.1*(1-z)+ap),y1+r*.4+o,x+d*(r*.26*(1-z)+ap*.75),y1-r*.04+o); g.closePath(); g.fill(); }
    // colletto, tasche, dentini
    for(const d of [-1,1]){ g.strokeStyle='#8cc8ff'; g.lineWidth=r*.17; g.lineCap='round'; g.beginPath(); g.moveTo(x+d*r*.6,y+r*.93); g.quadraticCurveTo(x+d*r*.42,y+r*1.02,x+d*(r*.12+ap*.8),y1+r*.09); g.stroke(); g.fillStyle='#2c84d8'; box(x+d*r*.72-r*.2,y+r*1.88,r*.4,r*.32,r*.08); g.fill(); g.fillStyle='#8cc8ff'; box(x+d*r*.72-r*.23,y+r*1.83,r*.46,r*.12,r*.05); g.fill(); }
    g.fillStyle='#ffd23f'; for(let q=y2+r*.08;q>cur;q-=r*.085) { box(x-r*.055,q,r*.11,r*.05,r*.02); g.fill(); }
    if(z<.995||zip<1||true){ g.fillStyle='#e0a010'; box(x-r*.13,cur-r*.1+r*.03,r*.26,r*.24,r*.08); g.fill(); g.fillStyle='#ffd23f'; box(x-r*.13,cur-r*.1,r*.26,r*.23,r*.08); g.fill(); g.fillStyle='#fff'; box(x-r*.075,cur+r*.06,r*.15,r*.36,r*.075); g.fill(); g.fillStyle='#ffd23f'; box(x-r*.04,cur+r*.2,r*.08,r*.17,r*.04); g.fill(); }
  }
  function stivale(x,y,r,d){ ell(x,y+r*.1,r*.42,r*.5,'#a81f33'); ell(x,y+r*.03,r*.42,r*.5,'#ff5964'); ell(x,y+r*.09,r*.29,r*.36,'#d93a4c'); g.strokeStyle='#ff8d96'; g.lineWidth=r*.045; g.lineCap='round'; for(const q of [-.1,.06,.22]){ g.beginPath(); g.moveTo(x-r*.16,y+r*(q+.02)); g.lineTo(x+r*.16,y+r*(q+.02)); g.stroke(); } g.globalAlpha=.6; ell(x-r*.2,y-r*.28,r*.1,r*.06,'#fff'); g.globalAlpha=1; }
  function oggetto(){ // il capo da indossare
    if(capo>2||messi[capo]>=1) return; const r=S.r, k=tieni==='capo'?1.07:1; g.globalAlpha=.2; ell(C.x,C.y+r*.72,r*.8,r*.14,'#6b4a1c'); g.globalAlpha=1; g.save(); g.translate(C.x,C.y); g.scale(k,k); g.rotate(tieni?clamp((fx-C.x)/r*.5,-.25,.25):0);
    if(capo===0) for(const d of [-1,1]){ g.save(); g.translate(d*r*.42,0); g.scale(d,1); for(const [c,o] of [['#a81f33',r*.06],['#ff5964',0]]){ g.fillStyle=c; g.beginPath(); g.moveTo(-r*.24,-r*.52+o); g.lineTo(r*.2,-r*.52+o); g.lineTo(r*.2,r*.05+o); g.bezierCurveTo(r*.42,r*.1+o,r*.52,r*.26+o,r*.5,r*.46+o); g.lineTo(-r*.26,r*.46+o); g.closePath(); g.fill(); } g.fillStyle='#fff'; box(-r*.29,-r*.6,r*.54,r*.17,r*.07); g.fill(); g.fillStyle='#8e1728'; box(-r*.28,r*.42,r*.8,r*.11,r*.05); g.fill(); g.globalAlpha=.5; ell(-r*.1,-r*.14,r*.05,r*.18,'#fff'); g.globalAlpha=1; g.restore(); }
    if(capo===1){ g.scale(.72,.72); g.translate(-C.x,-C.y-0); const y=C.y-r*1.66; for(const d of [-1,1]) for(const [c,o] of [['#2272c4',.06],['#3f9cf0',0]]){ g.strokeStyle=c; g.lineWidth=r*.56; g.lineCap='round'; g.beginPath(); g.moveTo(C.x+d*r*.66,y+r*1.26+o*r); g.lineTo(C.x+d*r*1.42,y+r*1.95+o*r); g.stroke(); } g.fillStyle='#1c5fa8'; g.beginPath(); g.moveTo(C.x-r*.5,y+r*.95); g.lineTo(C.x+r*.5,y+r*.95); g.lineTo(C.x,y+r*2.3); g.fill(); giacca(C.x,y,r,0); }
    if(capo===2){ g.translate(0,r*.85); g.scale(.92,.92); bebe.cappello(r); }
    g.restore();
  }
  function stanzaVesti(){
    const r=S.r, py=S.y+r*1.75; g.fillStyle='#ffe9b8'; g.fillRect(0,0,W,H); g.fillStyle='#ffe19e'; const q=r*.7; for(let x=cx%(q*2)-q*2;x<W;x+=q*2) g.fillRect(x,0,q,py); g.fillStyle='#d99a5b'; g.fillRect(0,py,W,H); g.fillStyle='#fff6e0'; g.fillRect(0,py-r*.16,W,r*.18); g.strokeStyle='#c98847'; g.lineWidth=3; for(let y=py+r*.5;y<H;y+=r*.55){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
    // attaccapanni e quadretto
    const hx=S.vert?W*.14:S.x-r*2.6; g.fillStyle='#fff'; box(hx-r*.42,S.y-r*.95,r*.84,r*1.0,r*.12); g.fill(); g.fillStyle='#9fdcf5'; box(hx-r*.33,S.y-r*.86,r*.66,r*.82,r*.06); g.fill(); dot(hx+r*.1,S.y-r*.58,r*.14,'#ffd23f'); ell(hx,S.y-r*.1,r*.33,r*.16,'#7fd68b');
    ell(S.x,S.y+r*2.82,r*2.1,r*.78,'#3f9d90'); ell(S.x,S.y+r*2.76,r*2.1,r*.76,'#6fd6c4'); ell(S.x,S.y+r*2.76,r*1.72,r*.6,'#a8ecdf'); ell(S.x,S.y+r*2.76,r*1.36,r*.46,'#6fd6c4');
  }

  // ---------- disegno: la strada ----------
  const mix3=(a,b,c,p)=>p<.58?mixc(a,b,p/.58):mixc(b,c,(p-.58)/.42), mod=(a,b)=>((a%b)+b)%b;
  // il cielo passa per rosa e lilla, mai per il grigio: [punto, alto, basso]
  const CIELO=[[0,'#4fc0ff','#d6f5ff'],[.28,'#6bbcff','#ffeccb'],[.42,'#a9a2f2','#ffd3a6'],[.58,'#ff8f8a','#ffdf9a'],[.74,'#a85a9c','#ff9f86'],[.88,'#4a3f8f','#a273c0'],[1,'#232a66','#6f64bd']];
  function cielo(p,k){ let i=0; while(i<CIELO.length-2&&p>CIELO[i+1][0]) i++; const a=CIELO[i], b=CIELO[i+1]; return mixc(a[k],b[k],clamp((p-a[0])/(b[0]-a[0]),0,1)); }
  function strada(){
    const q=S.q, n=notte(), buio=clamp((n-.62)/.38,0,1), G=S.gy; const sky=g.createLinearGradient(0,0,0,G); sky.addColorStop(0,cielo(n,1)); sky.addColorStop(1,cielo(n,2)); g.fillStyle=sky; g.fillRect(0,0,W,H);
    if(buio>0) for(let i=0;i<34;i++){ g.globalAlpha=buio*(.5+.5*Math.sin(time*2+i*2.1)); dot(mod(i*137.5-s*.02,W),(i*53)%(G*.55),q*(.025+(i%3)*.012),'#fff'); } g.globalAlpha=1;
    const sx=W*.76, sy=mix(H*.13,G-q*.6,Math.pow(clamp(n/.82,0,1),1.5)), sr=q*(.95+n*.35); g.globalAlpha=.25; dot(sx,sy,sr*1.45,mixc('#fff3b0','#ffb36b',n)); g.globalAlpha=1; dot(sx,sy,sr,mixc('#ffd84a','#ff7f50',clamp(n*1.2,0,1)));
    if(n>.7){ const k=clamp((n-.7)/.3,0,1), mx=W*.2, my=mix(G*.75,H*.12,k); dot(mx,my,q*.8,'#fff4c9'); dot(mx-q*.25,my-q*.2,q*.14,'#ecd99a'); dot(mx+q*.28,my+q*.2,q*.18,'#ecd99a'); }
    for(const [a,b,k] of [[.1,.1,.9],[.55,.2,1.1],[1.0,.07,.8],[1.35,.26,1]]){ const L=W*1.5+q*5, x=mod(a*W-s*.08-time*4,L)-q*2.5, y=b*H, z=q*.55*k, c=mix3('#ffffff','#ffd9c9','#6a62a8',n); g.globalAlpha=.92; dot(x-z*.8,y,z*.6,c); dot(x,y-z*.3,z*.85,c); dot(x+z*.85,y,z*.65,c); g.fillStyle=c; box(x-z*1.35,y-z*.05,z*2.8,z*.66,z*.33); g.fill(); } g.globalAlpha=1;
    const colle=(col,base,amp,per,k)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(-10,H); for(let x=-10;x<=W+16;x+=14) g.lineTo(x,base-amp*(.5+.5*Math.sin((x+s*k)/per))); g.lineTo(W+16,H); g.fill(); }; colle(mix3('#a4e3b6','#e8b892','#4a4a8c',n),G-q*1.9,q*1.3,q*1.7,.1);
    // casette
    const gap=q*3.7, tinte=[['#ff9a8a','#d9574a'],['#ffd98a','#e0913a'],['#9fd8f5','#4a8fc4'],['#c9b5f5','#7e5cc4'],['#a9e6b8','#3f9d68']]; for(let i=Math.floor(s*.42/gap)-1;i*gap-s*.42<W+gap;i++){ const x=i*gap-s*.42+q*.8, [c,d]=tinte[mod(i*3,5)], h=q*(2+mod(i*7,3)*.45), w=q*2.3, y=G-q*.5; g.fillStyle=mixc(c,'#5a4a8a',buio*.55); g.fillRect(x-w/2,y-h,w,h); g.fillStyle=mixc(d,'#3a2f6e',buio*.55); g.beginPath(); g.moveTo(x-w*.6,y-h+2); g.lineTo(x,y-h-q*1.05); g.lineTo(x+w*.6,y-h+2); g.fill(); for(const a of [-.27,.27]) for(let b=0;b<(h>q*2.3?2:1);b++){ const acceso=buio>.15&&mod(i*5+b+(a>0?1:0),3)>0; g.fillStyle='#fff'; box(x+a*w-q*.31,y-h+q*(.3+b*.95),q*.62,q*.66,q*.06); g.fill(); g.fillStyle=acceso?mixc('#8fd0f0','#ffe27a',Math.min(1,buio*2)):mixc('#8fd0f0','#4a4a8c',buio); box(x+a*w-q*.24,y-h+q*(.37+b*.95),q*.48,q*.52,q*.04); g.fill(); } }
    // alberi
    const ga=q*4.3; for(let i=Math.floor(s*.7/ga)-1;i*ga-s*.7<W+ga;i++){ const x=i*ga-s*.7+q*2.4, k=q*(1.15+mod(i*5,3)*.16), y=G-q*.28; g.fillStyle=mixc('#a8683a','#4a3560',buio*.6); box(x-k*.12,y-k*1.1,k*.24,k*1.1,k*.06); g.fill(); const c1=mix3('#37b36a','#8fae4a','#2c4f70',n), c2=mix3('#5fd08a','#bccb62','#3f6a86',n); dot(x,y-k*1.75,k*.82,c1); dot(x-k*.5,y-k*1.35,k*.55,c1); dot(x+k*.52,y-k*1.38,k*.55,c1); dot(x-k*.2,y-k*1.98,k*.45,c2); dot(x+k*.3,y-k*1.6,k*.28,c2); if(mod(i,2)) for(const [a,b] of [[-.45,-1.5],[.35,-1.95],[.1,-1.35],[.6,-1.45]]) dot(x+a*k,y+b*k,k*.09,mixc('#ff5964','#8a3f70',buio*.6)); }
    // prato, marciapiede, strada
    g.fillStyle=mix3('#6fd07a','#a9bf62','#34557a',n); g.fillRect(0,G-q*.42,W,H); g.fillStyle=mix3('#8be08f','#c6d27c','#426a8c',n); g.fillRect(0,G-q*.42,W,q*.12); g.fillStyle=mix3('#f3e3c8','#f2cfa6','#7f78ae',n); g.fillRect(0,G-q*.1,W,q*.72); g.strokeStyle=mix3('#dcc6a2','#d9ae82','#6a6398',n); g.lineWidth=q*.045; g.beginPath(); for(let x=-mod(s,q*1.7);x<W+q;x+=q*1.7){ g.moveTo(x,G-q*.1); g.lineTo(x-q*.22,G+q*.62); } g.stroke(); g.fillStyle=mix3('#c9b48e','#c49a70','#5a5488',n); g.fillRect(0,G+q*.62,W,q*.13); g.fillStyle=mix3('#7fd98a','#b2c56a','#3a5f82',n); g.fillRect(0,G+q*.75,W,H);
    for(let i=Math.floor(s/(q*1.25))-1;i*q*1.25-s<W+q;i++){ const x=i*q*1.25-s, y=G+q*(1.2+mod(i*7,5)*.42), c=mixc(['#ff8fc0','#ffffff','#ffe04d'][mod(i,3)],'#8f86c8',buio*.6), k=q*.075; for(let a=0;a<5;a++) dot(x+Math.cos(a*TAU/5)*k,y+Math.sin(a*TAU/5)*k,k*.72,c); dot(x,y,k*.6,mixc('#ff9f43','#c9a24a',buio)); }
    // lampioni
    for(let i=Math.floor((s-q*3)/(q*9));i*q*9-s<W+q*3;i++){ const x=i*q*9-s+q*7.6, y=G-q*.1; if(x<-q*3||i<0) continue; g.strokeStyle=mixc('#5b6b8a','#3a3a6a',buio); g.lineWidth=q*.13; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-q*4.4); g.stroke(); if(buio>0){ g.globalAlpha=buio*.22; dot(x,y-q*4.6,q*1.5,'#ffe9a0'); g.globalAlpha=buio*.35; dot(x,y-q*4.6,q*.85,'#ffe9a0'); g.globalAlpha=1; } dot(x,y-q*4.6,q*.34,mixc('#eef3f8','#fff0a8',buio)); g.fillStyle=mixc('#5b6b8a','#3a3a6a',buio); box(x-q*.3,y-q*5.02,q*.6,q*.17,q*.08); g.fill(); }
    // pozzanghere
    for(const [a,k] of POZZE){ const x=S.gx+a*q-s, y=G+q*.24; if(x<-q*3||x>W+q*3) continue; ell(x,y,k*q,q*.25,mixc('#b9a27c','#5a5488',buio)); ell(x,y+q*.01,k*q*.95,q*.21,mix3('#6cc3f0','#f5b58a','#5f6fc0',n)); g.globalAlpha=.7; ell(x-k*q*.35,y-q*.05,k*q*.26,q*.04,'#fff'); g.globalAlpha=1; }
    // la casa del bebè, in fondo
    const X=S.gx+CASA*q-s+q*3.1; if(X<W+q*4){ const y=G-q*.1, w=q*3.7, h=q*4.1; g.fillStyle='#ffe3c4'; g.fillRect(X-w/2,y-h,w,h); g.fillStyle='#ffd0a0'; g.fillRect(X-w/2,y-q*.3,w,q*.3); g.fillStyle='#d9574a'; g.beginPath(); g.moveTo(X-w*.62,y-h+2); g.lineTo(X,y-h-q*1.9); g.lineTo(X+w*.62,y-h+2); g.fill(); g.fillStyle='#ff7a6b'; g.beginPath(); g.moveTo(X-w*.62,y-h+2); g.lineTo(X,y-h-q*1.9); g.lineTo(X+w*.62,y-h+2); g.lineTo(X+w*.5,y-h-q*.16); g.lineTo(X-w*.5,y-h-q*.16); g.fill(); cuore(X,y-h-q*.62,q*.32,'#fff'); g.globalAlpha=.3; dot(X-q*.75,y-q*1.2,q*1.9,'#fff0a8'); g.globalAlpha=1; g.fillStyle='#fff'; box(X-q*1.5,y-q*2.5,q*1.5,q*2.5,[q*.75,q*.75,0,0]); g.fill(); g.fillStyle='#ffe27a'; box(X-q*1.36,y-q*2.36,q*1.22,q*2.36,[q*.6,q*.6,0,0]); g.fill(); for(const [a,b] of [[.95,-3.1],[.95,-1.6],[-.75,-3.35]]){ g.fillStyle='#fff'; box(X+a*q-q*.46,y+b*q-q*.42,q*.92,q*.86,q*.1); g.fill(); g.fillStyle='#ffe27a'; box(X+a*q-q*.36,y+b*q-q*.32,q*.72,q*.66,q*.06); g.fill(); g.fillStyle='#fff'; g.fillRect(X+a*q-q*.03,y+b*q-q*.32,q*.06,q*.66); } }
  }
  function cuore(x,y,r,c){ g.fillStyle=c; g.beginPath(); g.moveTo(x,y+r); g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); g.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); g.fill(); }
  function ruota(x,y,r){ g.save(); g.translate(x,y); g.rotate(giro); dot(0,0,r,'#33364f'); dot(0,0,r*.76,'#f3f6fb'); g.strokeStyle='#9aa6bd'; g.lineWidth=r*.09; g.lineCap='round'; for(let i=0;i<4;i++){ g.rotate(TAU/8); g.beginPath(); g.moveTo(0,-r*.68); g.lineTo(0,r*.68); g.stroke(); } dot(0,0,r*.24,'#ffd23f'); g.restore(); }
  function passeggino(){
    const q=S.q, m=calm?0:1, x=S.gx, y=S.gy, su=ride>0, n=notte(); g.globalAlpha=.22; ell(x,y+q*.14,q*2.1,q*.2,'#2a2350'); g.globalAlpha=1;
    // telaio
    g.lineCap='round'; for(const [c,w] of [['#7d8aa3',.17],['#c3cddd',.1]]){ g.strokeStyle=c; g.lineWidth=q*w; g.beginPath(); g.moveTo(x-q*1.15,y-q*.62); g.lineTo(x+q*.75,y-q*1.5); g.moveTo(x+q*1.15,y-q*.62); g.lineTo(x-q*1.3,y-q*1.95); g.quadraticCurveTo(x-q*2.0,y-q*2.35,x-q*2.35,y-q*3.05); g.stroke(); } g.strokeStyle='#33364f'; g.lineWidth=q*.26; g.beginPath(); g.moveTo(x-q*2.2,y-q*2.82); g.lineTo(x-q*2.42,y-q*3.2); g.stroke();
    g.save(); g.translate(x,y-q*.62); g.rotate(bob*.006); g.translate(0,bob*q*.03); g.translate(-x,-y+q*.62);
    // cappottina
    const hx=x-q*.35, hy=y-q*1.98, hr=q*2.0; g.fillStyle='#c93f66'; g.beginPath(); g.moveTo(hx,hy); g.arc(hx,hy,hr,Math.PI*.98,Math.PI*1.66); g.closePath(); g.fill(); g.fillStyle='#e85a80'; g.beginPath(); g.moveTo(hx,hy); g.arc(hx,hy,hr*.93,Math.PI*.98,Math.PI*1.62); g.closePath(); g.fill(); for(const [a,b] of [[1.02,1.16],[1.3,1.44]]){ g.fillStyle='#ff7f9f'; g.beginPath(); g.moveTo(hx,hy); g.arc(hx,hy,hr*.93,Math.PI*a,Math.PI*b); g.closePath(); g.fill(); } g.strokeStyle='#fff'; g.lineWidth=q*.1; g.beginPath(); g.arc(hx,hy,hr*.97,Math.PI*1.0,Math.PI*1.65); g.stroke();
    // il bebè
    const r=q*.92, bx=x+q*.28, by=y-q*2.88; g.fillStyle='#3f9cf0'; g.beginPath(); g.ellipse(bx,by+r*1.42,r*.98,r*.72,0,0,TAU); g.fill(); g.strokeStyle='#8cc8ff'; g.lineWidth=r*.17; g.beginPath(); g.arc(bx,by+r*.62,r*.5,.18*Math.PI,.82*Math.PI); g.stroke();
    const st=annusa>=0&&tappa===3, y1=sbadiglio>=0&&sbadiglio<1.1||casa>.4&&casa<1.6, sg0={sx:sg[0],sy:sg[1],occhi:su?'felici':'aperti',bocca:su?'ride':undefined,palp:su?0:clamp((n-.72)*1.9,0,.5)};
    if(st&&annusa<1.0) Object.assign(sg0,{occhi:'chiusi',bocca:undefined,sy:.5,sx:0}); else if(st&&annusa<1.65) Object.assign(sg0,{occhi:'stretti',bocca:undefined,m:clamp((annusa-1)*1.6,0,1)}); else if(st&&annusa<2.2) Object.assign(sg0,{occhi:'stretti',bocca:'storta',rosso:.3}); if(y1&&!su) Object.assign(sg0,{occhi:'chiusi',bocca:undefined,m:1}); if(tieni==='fiore') sg0.bocca='oh';
    g.save(); g.translate(bx,by+r*.9); g.rotate(((su?Math.sin(time*11)*.05:Math.sin(time*1.4)*.02)+(st&&annusa>1&&annusa<1.65?-.12:st&&annusa<1.85&&annusa>1.65?.16:0))*m); g.translate(0,-r*.9); testa(r,sg0); bebe.cappello(r); g.restore();
    // navicella
    const nav=(c,o)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(x-q*1.68,y-q*2.06+o); g.quadraticCurveTo(x,y-q*1.84+o,x+q*1.62,y-q*2.06+o); g.bezierCurveTo(x+q*1.62,y-q*1.1+o,x+q*1.0,y-q*.86+o,0+x,y-q*.86+o); g.bezierCurveTo(x-q*1.05,y-q*.86+o,x-q*1.66,y-q*1.1+o,x-q*1.68,y-q*2.06+o); g.fill(); }; nav('#c93f66',q*.07); nav('#ff6f91',0); g.save(); g.clip(); for(let i=-4;i<=4;i++) for(let k=0;k<3;k++) dot(x+(i+(k%2)*.5)*q*.52,y-q*1.68+k*q*.36,q*.075,'#ffb0c4'); g.restore(); g.strokeStyle='#fff'; g.lineWidth=q*.17; g.lineCap='round'; g.beginPath(); g.moveTo(x-q*1.66,y-q*2.05); g.quadraticCurveTo(x,y-q*1.83,x+q*1.6,y-q*2.05); g.stroke();
    for(const d of [-1,1]) manina(bx+d*r*.98,y-q*1.98-(su?Math.abs(Math.sin(time*10+d))*q*.32*m:0),r*.22); g.restore();
    ruota(x-q*1.15,y-q*.62,q*.62); ruota(x+q*1.15,y-q*.62,q*.62);
  }
  function disFiore(){ if(fiore.via) return; const q=S.q, x=fiore.x, y=fiore.y; if(tappa>3||x>W+q*2||x<-q*2) return; const w=calm?0:Math.sin(time*2)*.06, fisso=!fiore.preso; const base=[S.gx+(FIORE*q-s)+q*2.45,S.gy-q*.12]; g.strokeStyle='#2f9a48'; g.lineWidth=q*.13; g.lineCap='round'; g.beginPath(); if(fisso){ g.moveTo(base[0],base[1]); g.quadraticCurveTo(base[0]+q*.1,mix(base[1],y,.5),x,y); } else { g.moveTo(x,y); g.quadraticCurveTo(x+q*.08,y+q*.5,x-q*.04,y+q*.95); } g.stroke(); for(const d of [-1,1]){ g.save(); g.translate(fisso?base[0]+q*.04:x+q*.03,fisso?mix(base[1],y,.4):y+q*.6); g.rotate(d*.7-Math.PI/2+(d<0?0:0)); ell(q*.26,0,q*.27,q*.11,'#43b95c'); g.restore(); }
    g.save(); g.translate(x,y); g.rotate(w); const k=tieni==='fiore'?1.12:1+(tappa===3&&fisso?Math.sin(time*5)*.05:0); g.scale(k,k); for(let i=0;i<8;i++){ g.save(); g.rotate(i*TAU/8); ell(0,-q*.4,q*.17,q*.25,i%2?'#ff8fc0':'#ffb3d6'); g.restore(); } dot(0,0,q*.29,'#e0a010'); dot(0,-q*.02,q*.28,'#ffd23f'); face(q*.3,true,'#7a3b10'); g.restore(); }
  function disBolle(){ for(const b of bolle){ if(b.via>=0){ if(b.via<.22){ const k=b.via/.22; g.globalAlpha=1-k; g.strokeStyle='#fff'; g.lineWidth=S.q*.1*(1-k)+.5; g.beginPath(); g.arc(b.x,b.y,b.r*(1+k*.4),0,TAU); g.stroke(); g.globalAlpha=1; } continue; } const r=b.r*b.k*(1+Math.sin(b.t*3+b.d)*.03); g.globalAlpha=.32; dot(b.x,b.y,r,'#ffffff'); g.globalAlpha=.95; g.lineCap='round'; for(const [c,a0,a1,w,k] of [['#ffffff',0,TAU,.07,1],['#ff9fd0',.2,1.6,.1,.86],['#8fe0ff',3.4,4.6,.1,.86],['#fff3a0',1.9,2.7,.08,.86]]){ g.strokeStyle=c; g.lineWidth=r*w; g.beginPath(); g.arc(b.x,b.y,r*k,a0,a1); g.stroke(); } ell(b.x-r*.38,b.y-r*.42,r*.2,r*.12,'#fff'); g.globalAlpha=1; } }
  function guida(){
    if(hint<0||hint>1.5||tieni) return; let a=null,b=null; const r=S.r, q=S.q; if(fase==='vesti'){ if(capo===1&&messi[1]>=1&&zip<1){ const x=S.x; a=[x,mix(S.y+r*2.4,S.y+r*1.1,zip)]; b=[x,S.y+r*.7]; } else if(capo<3&&C.messo<0){ a=[C.x,C.y]; b=arrivo(); } } else if(casa<0){ if(tappa===1){ const c=bolle.find(b=>b.via<0); if(c){ a=[c.x+q*.8,c.y+q*.9]; b=[c.x,c.y]; } } else if(tappa===3){ if(annusa<0){ a=[fiore.x,fiore.y]; b=testaP(); } } else { a=[S.gx-q*1.4,S.gy-q*1.4]; b=[S.gx+q*2.2,S.gy-q*1.4]; } } if(!a) return;
    const e=clamp(hint/1.1,0,1), k=e*e*(3-2*e), al=clamp(hint*6,0,1)*clamp((1.5-hint)*4,0,1), d=(fase==='vesti'?r*.2:q*.28), x=mix(a[0],b[0],k), y=mix(a[1],b[1],k); g.save(); g.globalAlpha=al*.9; g.strokeStyle='#fff'; g.lineWidth=d*.36; g.lineCap='round'; g.setLineDash([.1,d*.8]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); g.globalAlpha=al*.3; dot(x+2,y+5,d*1.05,'#33203f'); g.globalAlpha=al*.55; dot(x,y,d*1.35,'#fff'); g.globalAlpha=al; dot(x,y,d*.95,'#fff'); g.restore();
  }
  function disegna(){
    if(fase==='vesti'){ stanzaVesti(); corpo(); oggetto(); }
    else { strada(); if(!fiore.preso) disFiore(); passeggino(); if(fiore.preso) disFiore(); disBolle(); const b=clamp((notte()-.7)/.3,0,1); if(b>0){ g.globalAlpha=b*.16; g.fillStyle='#1a1f5c'; g.fillRect(0,0,W,H); g.globalAlpha=1; } }
    for(const d of gocce) dot(d.x,d.y,d.r,d.c); for(const p of petali){ g.save(); g.globalAlpha=Math.min(1,(1-p.t)*2); g.translate(p.x,p.y); g.rotate(p.a); g.scale(1,.55+.45*Math.cos(p.t*20+p.d)); ell(0,0,S.q*.13,S.q*.2,p.c); g.restore(); }
    for(const e of stelle){ g.globalAlpha=1-e.t*e.t; star(e.x,e.y,e.r*(1-e.t*.4),'#ffe27a'); } g.globalAlpha=1; guida();
  }
  return {
    inizia,
    resize(){ if(S.r){ misure(); if(C.messo<0&&capo<3){ C.x=S.tx; C.y=S.ty; } if(tappa===1) iniziaBolle(); } },
    enter(){ id=null; tieni=null; idle=0; },
    down(i,x,y){ if(tieni) return; id=i; giu(x,y); },
    move(i,x,y){ if(i!==id) return; idle=0; if(tieni==='spingi') acc+=x-px; const d=Math.hypot(x-px,y-py); moved+=d; if(tieni==='bolle'){ const n=Math.max(1,Math.ceil(d/(S.q*.3))); for(let k=1;k<=n;k++) scoppia(mix(px,x,k/n),mix(py,y,k/n)); } fx=px=x; fy=py=y; },
    up(i){ if(i!==id) return; id=null; su(); },
    key(){ idle=0; if(fase==='vesti'){ if(capo===1&&messi[1]>=1) zip=1; else if(capo<3&&C.messo<0) indossa(); } else if(tappa===1){ const b=bolle.find(b=>b.via<0); if(b) scoppia(b.x,b.y); } else if(tappa===3&&fiore.dato<0) dona(); else if(casa<0) v+=S.q*3; },
    update: aggiorna, draw: disegna,
    stato(){ return {fase,capo,messi,zip,C,S,tappa,s:s/S.q,fiore,bolle:bolle.map(b=>[b.x,b.y,b.via]),testa:fase==='strada'?testaP():null,casa}; }
  };
})();
