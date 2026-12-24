/* ================= La nanna =================
   Il finale tranquillo. Fasi: ciuccio -> coperta -> culla -> luce -> notte -> alba (toccando la luna).
   Niente coriandoli; di notte la scena resta ferma e quasi silenziosa finché qualcuno non tocca la luna. */
const nanna = (()=>{
  const {testa,manina,ell,PELLE,OMBRA} = bebe;
  const SONNO = 11;       // secondi di dondolio dolce per addormentarsi
  const FORTE = 1.45;     // oltre questa velocità si sveglia e ride
  // Ninna nanna di Brahms (1868): [nota, durata in quarti]
  const C=262,D=294,E=330,F=349,G=392,A=440,B=494,c=523, MUSICA=[[E,.5],[E,.5],[G,2],[E,.5],[E,.5],[G,2],[E,.5],[G,.5],[c,1],[B,1.5],[A,.5],[A,1],[G,1],[D,.5],[E,.5],[F,1],[D,1],[D,.5],[E,.5],[F,2],[D,.5],[F,.5],[B,.5],[A,.5],[G,1],[B,1],[c,2],
    [C,.5],[C,.5],[c,2],[A,.5],[F,.5],[G,2],[E,.5],[C,.5],[F,1],[G,1],[A,1],[G,2],[C,.5],[C,.5],[c,2],[A,.5],[F,.5],[G,2],[E,.5],[C,.5],[F,.75],[G,.25],[F,.5],[E,.5],[D,1],[C,2.5]];
  let fase='ciuccio', t=0, idle=0, hint=9, id=null, fx=0, fy=0, px=0, py=0, moved=0, S={}, tieni=null, mostrato={}, finito=false;
  let ciu={x:0,y:0,messo:-1}, cop=0, copV=0, cop0=0, y0=0, ang=0, angV=0, ang0=0, x0=0, sonno=0, ride=0, nota=0, prossima=0, mosso=9, corda=0, cordaV=0, buio=0, alba=0, respiro=0, sg=[0,0], luci=[], sbad=-1, j=0, jv=0, stelle=[], russa=0;

  function misure(){ const v=H>=W, r=v?Math.min(W*.195,H*.108):Math.min(H*.128,W*.1); S={v,r,x:cx,y:v?H*.415:H*.37}; S.tx=v?cx:cx+r*4; S.ty=v?H-Math.max(r*.95,H*.09):H*.66; S.lx=v?W*.83:cx+r*4.1; S.ly=v?H*.115:H*.17; S.wx=v?W*.23:cx-r*4.1; S.wy=v?H*.145:H*.3; S.w=v?Math.min(W*.18,H*.105):r*1.35; }
  function inizia(){ misure(); vai('ciuccio'); id=null; mostrato={}; finito=false; cop=copV=0; ang=.04; angV=0; sonno=0; ride=0; nota=0; prossima=0; mosso=9; corda=cordaV=0; buio=0; alba=0; luci=[]; stelle=[]; sbad=-1; j=jv=0; russa=0; ciu={x:S.v?S.tx:W+S.r*2,y:S.v?H+S.r*2:S.ty,messo:-1}; }
  function vai(f){ fase=f; t=0; idle=0; hint=9; tieni=null; }
  // ---------- comandi ----------
  function giu(x,y){
    moved=0; fx=px=x; fy=py=y; idle=0; hint=9; const r=S.r, luna=Math.hypot(x-S.wx,y-S.wy)<S.w*1.35;
    if(fase==='ciuccio'&&ciu.messo<0&&Math.hypot(x-ciu.x,y-ciu.y)<r*1.7){ tieni='ciuccio'; return note([420*vary(),640],0,.08,.18,'triangle'); }
    if(fase==='coperta'&&Math.abs(x-S.x)<r*2.3&&y>S.y+r*.6){ tieni='coperta'; y0=y; cop0=cop; hiss(600,0,.12,.25,.6); return; }
    if(fase==='culla'){ tieni='culla'; x0=x; ang0=ang; return; }
    if(fase==='luce'&&Math.abs(x-S.lx)<r*1.5&&y<S.ly+r*3.6){ tieni='corda'; y0=y; return note([500,560],0,.05,.1); }
    if(fase==='notte'){ if(luna&&t>1){ vai('alba'); [523,659,784,1047].forEach((f,i)=>note([f],i*.28,1.3,.1)); return; } luci.push({x,y,t:0,r:r*(.12+Math.random()*.12)}); if(luci.length>14) luci.shift(); return note([[1047,1319,1568,2093][Math.floor(Math.random()*4)]],0,1.2,.035); }
    if(fase!=='alba'&&fase!=='notte'&&Math.hypot(x-S.x,y-S.y)<r*1.2&&sonno<.9){ ride=.7; bebe.risata(); return; }
    ring(x,y); note([240*vary(),180],0,.1,.12);
  }
  const bocca=()=>[S.x,S.y+S.r*bebe.BOCCA];
  function su(){
    const k=tieni; tieni=null; const r=S.r;
    if(k==='ciuccio'){ const b=bocca(); if(Math.hypot(ciu.x-b[0],ciu.y-b[1])<r*1.4) metti(); else if(moved<r*.2) hint=0; }
    if(k==='coperta'&&moved<r*.2) hint=0; if(k==='culla'&&moved<r*.2){ angV+=.35*(ang>=0?1:-1); } if(k==='corda'&&moved<r*.2){ cordaV+=5; hint=0; }
  }
  function metti(){ if(ciu.messo>=0) return; ciu.messo=0; ciu.x0=ciu.x; ciu.y0=ciu.y; if(tieni==='ciuccio') tieni=null; }
  function click(){ tieni=null; hiss(2200,0,.025,.8); note([240,130],0,.06,.4); buzz(16); cordaV-=9; vai('notte'); carota.segna(null); }   // la storia è finita: alla prossima apertura si riparte da capo
  const ciuc=q=>{ note([520,300],0,.05,.1*q); hiss(1800,.01,.03,.2*q,1.5); };

  // ---------- aggiornamento ----------
  function aggiorna(dt){
    const r=S.r; t+=dt; idle+=dt; hint+=dt; ride=Math.max(0,ride-dt); mosso+=dt; respiro+=dt; [j,jv]=spring(j,jv,180,9,dt);
    if(fase==='ciuccio'){
      if(ciu.messo<0){ if(tieni){ const k=1-Math.exp(-dt*28); ciu.x+=(fx-ciu.x)*k; ciu.y+=(fy-r*.15-ciu.y)*k; const b=bocca(); if(Math.hypot(ciu.x-b[0],ciu.y-b[1])<r*.5) metti(); } else { const k=1-Math.exp(-dt*8); ciu.x+=(S.tx-ciu.x)*k; ciu.y+=(S.ty+Math.sin(time*2.2)*r*.05-ciu.y)*k; } }
      else { const w=ciu.messo; ciu.messo+=dt; const e=Math.min(1,ciu.messo/.18), b=bocca(); ciu.x=mix(ciu.x0,b[0],e); ciu.y=mix(ciu.y0,b[1],e); if(w<.18&&ciu.messo>=.18){ jv+=6; note([330,760],0,.05,.35); buzz(12); } for(const q of [.45,.75,1.05]) if(w<q&&ciu.messo>=q) ciuc(1); if(ciu.messo>1.5) vai('coperta'); }
    }
    if(fase==='coperta'){ if(tieni==='coperta'){ const a=clamp(cop0+(y0-fy)/(r*1.5),0,1), w=cop; cop+=(a-cop)*(1-Math.exp(-dt*24)); if(Math.abs(cop-w)>.012&&Math.random()<.4) hiss(500+Math.random()*300,0,.07,.16,.6); if(a>.93) copri(); } else if(cop<1) cop+=((cop>.55?1:0)-cop)*(1-Math.exp(-dt*7)); if(tieni!=='coperta'&&cop>.97) copri(); }
    if(fase==='culla'){
      const w=ang; if(tieni==='culla'&&moved>r*.08){ const a=clamp(ang0+(fx-x0)/(r*4.4)*.24,-.25,.25); ang+=(a-ang)*(1-Math.exp(-dt*22)); angV=mix(angV,dt>0?(ang-w)/dt:0,.4); } else [ang,angV]=spring(ang,angV,11,.55,dt);
      const f=Math.abs(angV); if(f>.05) mosso=Math.min(mosso,0); if(f>.05) mosso=0;
      if(f>FORTE&&sonno<1){ sonno=Math.max(0,sonno-dt*.55); if(ride<=0){ ride=1; bebe.risata(); sbad=-1; } } else if(mosso<.9&&ride<=0) sonno=Math.min(1,sonno+dt/SONNO);
      if(w*ang<0&&f>.12) note([92,70],0,.12,.1+Math.min(.12,f*.1));                         // toc del dondolo sul pavimento
      if(sbad<0&&sonno>.55){ sbad=0; note([290,410,230],0,1.1,.13); } if(sbad>=0) sbad+=dt; if(sbad>1.2&&sonno<.4) sbad=-1;
      if(sonno>=1&&t>2){ vai('luce'); tieni=null; }
    } else if(fase!=='ciuccio'&&fase!=='coperta'||ang) [ang,angV]=spring(ang,angV,11,fase==='luce'||fase==='notte'?.35:.8,dt);
    // il carillon suona finché si culla, poi rallenta e si spegne
    if((fase==='culla'&&mosso<1.6&&ride<=0)||fase==='luce'){ prossima-=dt; if(prossima<=0){ const [f,d]=MUSICA[nota%MUSICA.length], q=fase==='luce'?.72:.58; note([f*2],0,d*q+.7,.11); note([f*4],0,.35,.022); note([f],0,d*q+.5,.05); nota++; prossima=d*q; } }
    if(fase==='luce'){ if(tieni==='corda'){ const a=clamp((fy-y0)/(r*.7),0,1); corda+=(a-corda)*(1-Math.exp(-dt*26)); if(a>.72) click(); } else [corda,cordaV]=spring(corda,cordaV,170,8,dt); } else [corda,cordaV]=spring(corda,cordaV,170,7,dt);
    buio+=((fase==='notte'?1:fase==='alba'?clamp(1-t/3,0,1):0)-buio)*(1-Math.exp(-dt*(fase==='notte'?2.2:4)));
    if(fase==='notte'){ russa-=dt; if(russa<=0){ russa=3.6; if(t<40){ hiss(420,0,1.1,.1,.7); note([95,120,90],0,1,.03); hiss(900,1.7,.9,.05,.6); } } }
    if(fase==='alba'){ alba=clamp((t-.4)/2.8,0,1); sonno=clamp(1-(t-2.4)/1,0,1); const poi=q=>t>=q&&t-dt<q; if(poi(1.4)) for(let i=0;i<4;i++) note([2300+i*180,2900,2400],i*.3,.09,.03); if(poi(3)){ sbad=0; note([280,430,250],0,1,.15); } if(sbad>=0) sbad+=dt; if(poi(4.2)){ ciu.via=0; ciu.messo=-1; note([300,900],0,.06,.4); jv+=8; } if(ciu.via!==undefined) ciu.via+=dt; if(poi(4.6)){ ride=3; bebe.risata(); for(let i=0;i<9;i++) stelle.push({x:S.x+(Math.random()-.5)*r*3,y:S.y+r*(.4-Math.random()),t:-i*.12,r:r*(.12+Math.random()*.1)}); [523,659,784,1047].forEach((f,i)=>note([f],i*.12,.5,.16,'triangle')); } if(t>7&&!finito){ finito=true; carota.passa(()=>carota.ricomincia()); } }
    for(const l of luci) l.t+=dt; luci=luci.filter(l=>l.t<9); for(const e of stelle){ e.t+=dt*.7; if(e.t>0) e.y-=r*1.1*dt; } stelle=stelle.filter(e=>e.t<1);
    const o=tieni==='ciuccio'||fase==='ciuccio'&&ciu.messo<0?[ciu.x,ciu.y]:fase==='luce'?[S.lx,S.ly+r*2]:[S.x,S.y+r*3], ex=o[0]-S.x, ey=o[1]-S.y, d=Math.max(r,Math.hypot(ex,ey)), f=1-Math.exp(-dt*6); sg[0]+=(ex/d-sg[0])*f; sg[1]+=(ey/d-sg[1])*f;
    if(fase!=='notte'&&fase!=='alba'){ if(idle>HINT_AFTER+(fase==='culla'&&mosso<2?3:0)&&!tieni&&!(fase==='ciuccio'&&ciu.messo>=0)){ idle=0; hint=0; } if(!mostrato[fase]&&t>1.1&&!tieni){ mostrato[fase]=true; hint=0; } }
  }
  function copri(){ cop=1; tieni=null; note([190,130],0,.16,.25); note([523],.05,.6,.12); note([659],.18,.7,.1); jv+=3; buzz(10); vai('culla'); angV=.25; }

  // ---------- disegno ----------
  const L=(a,b)=>mixc(a,b,buio);        // colore di giorno, colore a luce spenta
  function stanza(){
    const r=S.r, py=S.v?H*.66:H*.72; g.fillStyle=L('#8f9be8','#232a5e'); g.fillRect(0,0,W,H); const q=r*1.25; for(let y=q*.4,k=0;y<py;y+=q*.8,k++) for(let x=cx%q-q+(k%2?q*.5:0);x<W+q;x+=q) star(x,y,r*.1,L('#a5b0f2','#343d7c')); g.fillStyle=L('#c98f5e','#3b3566'); g.fillRect(0,py,W,H); g.fillStyle=L('#fff3df','#5a5a94'); g.fillRect(0,py-r*.13,W,r*.15); g.strokeStyle=L('#b87d4c','#322d5a'); g.lineWidth=3; for(let y=py+r*.5;y<H;y+=r*.55){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
    ell(S.x,S.y+r*4.42,r*2.75,r*.62,L('#6f5bd0','#2c2860')); ell(S.x,S.y+r*4.38,r*2.45,r*.5,L('#8a78e6','#38337a'));
    // finestra con la luna, o col sole quando è mattina
    const x=S.wx, y=S.wy, w=S.w, nt=['#2a3170','#5a4fa0'], al=['#6cc9ff','#ffe3b0']; g.fillStyle=L('#ffffff','#7c86c8'); box(x-w*1.12,y-w*1.12,w*2.24,w*2.24,w*.22); g.fill(); g.save(); g.beginPath(); g.roundRect(x-w*.96,y-w*.96,w*1.92,w*1.92,w*.12); g.clip(); const c1=g.createLinearGradient(0,y-w,0,y+w); c1.addColorStop(0,mixc(nt[0],al[0],alba)); c1.addColorStop(1,mixc(nt[1],al[1],alba)); g.fillStyle=c1; g.fillRect(x-w,y-w,w*2,w*2); g.globalAlpha=1-alba; for(let i=0;i<9;i++) dot(x+Math.sin(i*2.4)*w*.85,y+Math.cos(i*3.7)*w*.8,w*(.02+(i%3)*.012)*(1+.3*Math.sin(time*2+i)),'#fff'); g.globalAlpha=1;
    const my=y+alba*w*2.1, pul=fase==='notte'&&t>5?1+Math.sin(time*2)*.05:1; g.globalAlpha=.25*(.5+.5*buio); dot(x,my,w*.72*pul,'#fff4c9'); g.globalAlpha=1; dot(x,my,w*.5*pul,'#fff4c9'); dot(x-w*.18,my-w*.2,w*.08,'#ecd99a'); dot(x+w*.2,my+w*.18,w*.1,'#ecd99a'); dot(x+w*.14,my-w*.24,w*.05,'#ecd99a'); g.strokeStyle='#8a7550'; g.lineWidth=w*.035; g.lineCap='round'; for(const d of [-1,1]){ g.beginPath(); g.arc(x+d*w*.17,my-w*.02,w*.07,0,Math.PI); g.stroke(); } g.beginPath(); g.arc(x,my+w*.09,w*.08,.1*Math.PI,.9*Math.PI); g.stroke();
    if(alba>0) drawThing('sole',x,mix(y+w*2,y+w*.05,alba),w*.62,1,9,alba>.9,0); g.restore(); g.fillStyle=L('#ffffff','#7c86c8'); g.fillRect(x-w*.05,y-w,w*.1,w*.5); g.fillRect(x-w*.05,y+w*.66,w*.1,w*.34); for(const d of [-1,1]){ g.fillStyle=L('#ff9db4','#5b4a86'); g.beginPath(); g.moveTo(x+d*w*1.25,y-w*1.2); g.lineTo(x+d*w*.62,y-w*1.2); g.quadraticCurveTo(x+d*w*.72,y,x+d*w*1.05,y+w*.45); g.quadraticCurveTo(x+d*w*1.2,y+w*.9,x+d*w*1.12,y+w*1.3); g.lineTo(x+d*w*1.36,y+w*1.3); g.closePath(); g.fill(); } g.fillStyle=L('#e8b06a','#5a4f86'); box(x-w*1.45,y-w*1.32,w*2.9,w*.16,w*.08); g.fill();
  }
  function lampada(){
    const r=S.r, x=S.lx, y=S.ly, acc=1-buio, k=corda; g.strokeStyle=L('#5b6b8a','#3c437a'); g.lineWidth=r*.07; g.beginPath(); g.moveTo(x,0); g.lineTo(x,y-r*.5); g.stroke(); if(acc>.02){ g.globalAlpha=acc*.13; g.fillStyle='#fff3b0'; g.beginPath(); g.moveTo(x-r*.55,y+r*.4); g.lineTo(x+r*.55,y+r*.4); g.lineTo(x+r*2.6,H); g.lineTo(x-r*3.6,H); g.fill(); g.globalAlpha=acc*.3; dot(x,y+r*.45,r*1.15,'#fff3b0'); g.globalAlpha=1; } dot(x,y+r*.42,r*.3,mixc('#ffe98a','#6a70a8',buio));
    // cordicella
    const cy1=y+r*(1.75+k*.7); g.strokeStyle=L('#ffffff','#8e96cf'); g.lineWidth=r*.05; g.beginPath(); g.moveTo(x+r*.3,y+r*.4); g.quadraticCurveTo(x+r*.3+Math.sin(time*1.8)*r*.05,y+r*1.1,x+r*.3,cy1); g.stroke(); const pu=fase==='luce'&&!tieni?1+Math.sin(time*5)*.08:1; star(x+r*.3,cy1+r*.26,r*.3*pu,L('#e0a010','#6d6330')); star(x+r*.3,cy1+r*.22,r*.3*pu,L('#ffd23f','#a3954e'));
    g.fillStyle=L('#e85a80','#4a3a72'); g.beginPath(); g.moveTo(x-r*.36,y-r*.52); g.lineTo(x+r*.36,y-r*.52); g.lineTo(x+r*.86,y+r*.42); g.quadraticCurveTo(x,y+r*.62,x-r*.86,y+r*.42); g.closePath(); g.fill(); g.fillStyle=L('#ff7f9f','#5b4a86'); g.beginPath(); g.moveTo(x-r*.33,y-r*.52); g.lineTo(x+r*.1,y-r*.52); g.lineTo(x+r*.3,y+r*.5); g.quadraticCurveTo(x-r*.3,y+r*.55,x-r*.8,y+r*.4); g.closePath(); g.fill();
  }
  function culla(){
    const r=S.r, x=S.x, y=S.y, m=calm?0:1, resp=Math.sin(respiro*(sonno>.9?1.75:2.4))*.012*m, py=y+r*4.35; g.save(); g.translate(x,py); g.translate(ang*r*4.2,0); g.rotate(ang); g.translate(-x,-py);
    const legno=L('#e9b679','#5d5088'), ombra=L('#c98a4a','#453b70'), chiaro=L('#f8d3a2','#75689e');
    // dondoli e testiera
    for(const [c,o] of [[ombra,r*.08],[legno,0]]){ g.strokeStyle=c; g.lineWidth=r*.26; g.lineCap='round'; g.beginPath(); g.moveTo(x-r*2.05,y+r*3.92+o); g.quadraticCurveTo(x,y+r*4.6+o,x+r*2.05,y+r*3.92+o); g.stroke(); } for(const d of [-1,1]){ g.fillStyle=ombra; box(x+d*r*1.62-r*.13,y+r*3.3,r*.26,r*.8,r*.1); g.fill(); }
    g.fillStyle=ombra; g.beginPath(); g.moveTo(x-r*1.92,y+r*3.3); g.lineTo(x-r*1.92,y-r*.55); g.bezierCurveTo(x-r*1.92,y-r*1.95,x+r*1.92,y-r*1.95,x+r*1.92,y-r*.55); g.lineTo(x+r*1.92,y+r*3.3); g.fill(); g.fillStyle=legno; g.beginPath(); g.moveTo(x-r*1.84,y+r*3.3); g.lineTo(x-r*1.84,y-r*.5); g.bezierCurveTo(x-r*1.84,y-r*1.82,x+r*1.84,y-r*1.82,x+r*1.84,y-r*.5); g.lineTo(x+r*1.84,y+r*3.3); g.fill(); g.fillStyle=L('#fff3f7','#6e76b4'); g.beginPath(); g.moveTo(x-r*1.6,y+r*3.3); g.lineTo(x-r*1.6,y-r*.3); g.bezierCurveTo(x-r*1.6,y-r*1.4,x+r*1.6,y-r*1.4,x+r*1.6,y-r*.3); g.lineTo(x+r*1.6,y+r*3.3); g.fill(); 
    ell(x,y+r*.3,r*1.46,r*1.02,L('#d5e6fa','#5d66a8')); ell(x,y+r*.24,r*1.42,r*.98,L('#ffffff','#7f88c6'));
    // corpicino nel pigiama
    const b=1+resp, pig=L('#7fc4ff','#4f74b8'), pig2=L('#a9d9ff','#6488c8'); g.save(); g.translate(x,y+r*2.4); g.scale(b,b); g.translate(-x,-y-r*2.4); g.fillStyle=pig; g.beginPath(); g.moveTo(x-r*.55,y+r*.86); g.quadraticCurveTo(x,y+r*1.02,x+r*.55,y+r*.86); g.bezierCurveTo(x+r*1.0,y+r*1.05,x+r*1.05,y+r*1.7,x+r*.95,y+r*2.3); g.lineTo(x+r*.85,y+r*3.3); g.lineTo(x-r*.85,y+r*3.3); g.lineTo(x-r*.95,y+r*2.3); g.bezierCurveTo(x-r*1.05,y+r*1.7,x-r*1.0,y+r*1.05,x-r*.55,y+r*.86); g.fill(); for(const [a,q] of [[-.5,1.5],[.45,1.35],[0,1.75],[-.45,2.15],[.5,2.05],[.05,2.5]]) star(x+a*r,y+q*r,r*.1,'#fff'); g.strokeStyle=pig2; g.lineWidth=r*.05; g.beginPath(); g.moveTo(x,y+r*1.05); g.lineTo(x,y+r*3); g.stroke();
    const su=ride>0, alzate=fase==='alba'&&t>3&&t<4.2; for(const d of [-1,1]){ const hx=x+d*r*(alzate?1.25:1.18), hy=y+r*(alzate?-.55:su?.7+Math.sin(time*11+d)*.18*m:1.62); g.lineCap='round'; g.strokeStyle=pig; g.lineWidth=r*.46; g.beginPath(); g.moveTo(x+d*r*.6,y+r*1.24); g.quadraticCurveTo(x+d*r*1.2,y+r*(alzate?.6:1.4),hx,hy); g.stroke(); g.fillStyle=pig2; manina(hx,hy,r*.24); } g.restore();
    // testa
    g.save(); g.translate(x,y+r*.9); g.rotate((su?Math.sin(time*11)*.045:sonno>.9?-.06:Math.sin(time*1.2)*.02)*m-ang*.35); g.scale(1+j*.03,1-j*.035); g.translate(0,-r*.9); const dorme=sonno>=.97&&!su, s={sx:sg[0]*(1-sonno),sy:mix(sg[1],.5,sonno),occhi:su?'felici':dorme?'chiusi':'aperti',palp:clamp(sonno*1.15-.12+Math.max(0,Math.sin(time*.9))*.25*sonno,0,.96),bocca:su&&ciu.messo<.18?'ride':undefined}; const sb=sbad>=0&&sbad<1.1; if(sb&&!su){ s.occhi='chiusi'; if(ciu.messo<.18) s.m=Math.sin(clamp(sbad/1.1,0,1)*Math.PI); } if(ciu.messo>=.18){ s.ciuccio=1; s.succhia=sonno>.9?Math.max(0,Math.sin(time*2.1))*(Math.sin(time*.45)>.3?1:0):Math.max(0,Math.sin(time*6)); if(sb) s.succhia=2.2; } if(tieni==='ciuccio') s.bocca='oh'; testa(r,s); g.restore();
    if(buio>.02){ g.globalAlpha=buio*.34; g.fillStyle='#1b2258'; g.beginPath(); g.moveTo(x-r*1.6,y+r*3.3); g.lineTo(x-r*1.6,y-r*.3); g.bezierCurveTo(x-r*1.6,y-r*1.4,x+r*1.6,y-r*1.4,x+r*1.6,y-r*.3); g.lineTo(x+r*1.6,y+r*3.3); g.fill(); g.globalAlpha=1; }
    // copertina
    const yc=mix(y+r*2.35,y+r*1.18,cop)+resp*r*2, onda=Math.sin(time*2)*r*.015*m; g.save(); g.beginPath(); g.rect(x-r*1.62,y-r,r*3.24,r*4.3); g.clip(); for(const [c,o] of [[L('#d9732e','#5a4478'),r*.07],[L('#ffa24d','#7a5f98'),0]]){ g.fillStyle=c; g.beginPath(); g.moveTo(x-r*1.7,yc+r*.12+o); g.bezierCurveTo(x-r*.9,yc-r*.1+onda+o,x-r*.5,yc+r*.1+o,x,yc+r*.02+o); g.bezierCurveTo(x+r*.5,yc-r*.06+o,x+r*.9,yc+r*.12-onda+o,x+r*1.7,yc+r*.06+o); g.lineTo(x+r*1.7,y+r*3.5); g.lineTo(x-r*1.7,y+r*3.5); g.fill(); } g.beginPath(); g.rect(x-r*1.62,yc+r*.2,r*3.24,r*4); g.clip(); for(let k=0;k<5;k++) for(let i=-2;i<=2;i++) { const a=x+(i+(k%2)*.5)*r*.72, q=yc+r*.62+k*r*.52; if((i+k)%2) cuore(a,q,r*.12,L('#ffd0a0','#9c84b8')); else star(a,q,r*.13,L('#ffe27a','#a596b8')); } g.restore(); g.strokeStyle=L('#fff3df','#a9a2cf'); g.lineWidth=r*.26; g.lineCap='butt'; g.beginPath(); g.moveTo(x-r*1.6,yc+r*.14); g.bezierCurveTo(x-r*.9,yc-r*.06+onda,x-r*.5,yc+r*.14,x,yc+r*.06); g.bezierCurveTo(x+r*.5,yc-r*.02,x+r*.9,yc+r*.16-onda,x+r*1.6,yc+r*.1); g.stroke();
    if(cop>.6) for(const d of [-1,1]) manina(x+d*r*.62,yc+r*.06,r*.21);
    // sponda davanti
    const yy=y+r*2.75; for(const [c,o] of [[ombra,r*.09],[legno,0]]){ g.fillStyle=c; g.beginPath(); g.moveTo(x-r*2.02,yy+o); g.quadraticCurveTo(x,yy+r*.42+o,x+r*2.02,yy+o); g.lineTo(x+r*1.86,y+r*3.7+o); g.quadraticCurveTo(x,y+r*4.12+o,x-r*1.86,y+r*3.7+o); g.closePath(); g.fill(); } g.strokeStyle=chiaro; g.lineWidth=r*.13; g.lineCap='round'; g.beginPath(); g.moveTo(x-r*1.94,yy+r*.03); g.quadraticCurveTo(x,yy+r*.45,x+r*1.94,yy+r*.03); g.stroke(); cuore(x,y+r*3.45,r*.27,L('#ff7f9f','#8a6a9e')); for(const d of [-1,1]) star(x+d*r*1.05,y+r*3.36,r*.2,L('#ffd98a','#9488b0')); g.restore();
  }
  function cuore(x,y,r,c){ g.fillStyle=c; g.beginPath(); g.moveTo(x,y+r); g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); g.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); g.fill(); }
  function guida(){ if(hint<0||hint>1.7||tieni||fase==='notte'||fase==='alba') return; const r=S.r; let a,b,osc=false; if(fase==='ciuccio'){ if(ciu.messo>=0) return; a=[ciu.x,ciu.y]; b=bocca(); } else if(fase==='coperta'){ const y=mix(S.y+r*2.35,S.y+r*1.18,cop); a=[S.x,y+r*.3]; b=[S.x,S.y+r*1.15]; } else if(fase==='culla'){ a=[S.x-r*1.1,S.y+r*3.4]; b=[S.x+r*1.1,S.y+r*3.4]; osc=true; } else { a=[S.lx+r*.3,S.ly+r*2]; b=[S.lx+r*.3,S.ly+r*3.1]; }
    const e=clamp(hint/1.25,0,1), k=osc?.5-.5*Math.cos(hint*3.7):e*e*(3-2*e), al=clamp(hint*5,0,1)*clamp((1.7-hint)*4,0,1), d=r*.21, x=mix(a[0],b[0],k), y=mix(a[1],b[1],k); g.save(); g.globalAlpha=al*.8; g.strokeStyle='#fff'; g.lineWidth=d*.36; g.lineCap='round'; g.setLineDash([.1,d*.8]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); g.globalAlpha=al*.3; dot(x+2,y+5,d*1.05,'#1b2258'); g.globalAlpha=al*.55; dot(x,y,d*1.35,'#fff'); g.globalAlpha=al; dot(x,y,d*.95,'#fff'); g.restore(); }
  function disegna(){
    const r=S.r; stanza(); culla(); lampada();
    if(ciu.messo<.18&&ciu.via===undefined&&fase==='ciuccio'){ g.globalAlpha=.2; ell(ciu.x,ciu.y+r*.62,r*.5,r*.1,'#1b2258'); g.globalAlpha=1; g.save(); g.translate(ciu.x,ciu.y); const k=(tieni?1.15:1)*mix(2,1,clamp(ciu.messo/.18,0,1)); g.scale(k,k); bebe.ciuccio(r,0,true); g.restore(); }
    if(ciu.via!==undefined&&ciu.via<1.2){ const q=ciu.via, b=bocca(); g.save(); g.translate(b[0]+q*r*2.2,b[1]-q*r*3+q*q*r*6); g.rotate(q*7); bebe.ciuccio(r,0,true); g.restore(); }
    // stelline proiettate e respiri del sonno
    if(buio>.05) for(let i=0;i<16;i++){ const x=(i*.618%1)*W, y=((i*.377+.08)%1)*H*(S.v?.62:.68); if(Math.hypot(x-S.x,y-S.y-r)<r*2.3||Math.hypot(x-S.wx,y-S.wy)<S.w*1.6) continue; g.globalAlpha=buio*(.35+.3*Math.sin(time*1.1+i*1.7)); star(x,y,r*(.1+(i%3)*.04),'#ffe9a0'); } g.globalAlpha=1;
    for(const l of luci){ g.globalAlpha=Math.min(1,l.t*3)*clamp((9-l.t)/3,0,1)*.85; star(l.x,l.y,l.r*(1+.15*Math.sin(time*3+l.x)),'#fff0b0'); } g.globalAlpha=1;
    if(fase==='notte'&&t>1.5||fase==='luce') for(let i=0;i<3;i++){ const q=((time*.24+i/3)%1), x=S.x+r*(1.05+q*1.0+Math.sin(q*7)*.1), y=S.y-r*(.35+q*1.7), z=r*(.1+q*.16); g.globalAlpha=Math.sin(q*Math.PI)*.8; g.strokeStyle='#dfe5ff'; g.lineWidth=z*.36; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); g.moveTo(x-z,y-z); g.lineTo(x+z,y-z); g.lineTo(x-z,y+z); g.lineTo(x+z,y+z); g.stroke(); } g.globalAlpha=1;
    for(const e of stelle) if(e.t>0){ g.globalAlpha=1-e.t*e.t; cuore(e.x,e.y,e.r*Math.min(1,e.t*6),'#ff5d7a'); } g.globalAlpha=1; guida();
  }
  return {
    inizia, resize(){ if(S.r) misure(); }, enter(){ id=null; tieni=null; idle=0; },
    down(i,x,y){ if(tieni) return; id=i; giu(x,y); }, move(i,x,y){ if(i!==id) return; idle=0; moved+=Math.hypot(x-px,y-py); fx=px=x; fy=py=y; }, up(i){ if(i!==id) return; id=null; su(); },
    key(){ idle=0; if(fase==='ciuccio') metti(); else if(fase==='coperta') copri(); else if(fase==='culla') angV+=ang>=0?.45:-.45; else if(fase==='luce') click(); else if(fase==='notte'&&t>1) vai('alba'); },
    update: aggiorna, draw: disegna,
    stato(){ return {fase,t,sonno,cop,ang,angV,S,ciu}; }
  };
})();
