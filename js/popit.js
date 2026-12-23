/* ================= 2. Pop it =================
   Regola visiva: colorato e gonfio = da schiacciare; pallido e incavato = già fatto.
   La base è bianca, così le bolle ancora da premere si staccano a colpo d'occhio. */
const popit = (()=>{
  // un colore per riga: [base, chiaro, scuro]
  const RAIN = [['#ff3f58','#ff9aa6','#b8143a'],['#ff8a1f','#ffc88a','#c65500'],['#ffc814','#ffee9c','#cc8c00'],['#22c476','#96f0c0','#0c8048'],['#1e9bff','#96d6ff','#0a62b8'],['#8453ff','#c8b2ff','#4f2bc4'],['#ff5cad','#ffb9dc','#c22c7c']];
  const SHAPES = [
    ['XXXX','XXXX','XXXX','XXXX','XXXX'],
    ['XX.XX','XXXXX','XXXXX','.XXX.','..X..'],
    ['.XXX.','XXXXX','XXXXX','XXXXX','.XXX.'],
  ];
  const NOTES = [262,294,330,392,440,523,587,659,784,880,1047];
  const front = document.createElement('canvas'), side = document.createElement('canvas'), shadow = document.createElement('canvas');
  let B = [], c = 60, r = 26, cy = 300, bw = 0, bh = 0, shape = 0, flip = -1, wait = -1, n = 0, idle = 0, sink = 0, sinkV = 0, tx = 0, txV = 0, ty = 0, tyV = 0;
  let drops = [], waves = [], hintT = -1, hintB = null, combo = 0, last = -9;
  const lastP = new Map();
  function build(out){
    let m = SHAPES[shape%SHAPES.length]; if(shape%3===0&&W>H) m = ['XXXXXX','XXXXXX','XXXXXX','XXXXXX'];
    const rows = m.length, cols = m[0].length; c = Math.min((W>H?W-side_*2:W-26)/(cols+.5),(H-(W>H?70:120))/(rows+.5),160); r = c*.405; cy = W>H?H/2-c*.06:(H-70)/2; bw = (cols+.5)*c; bh = (rows+.5)*c;
    B = []; m.forEach((s,j)=>[...s].forEach((q,i)=>{ if(q==='X') B.push({i,j,x:(i-(cols-1)/2)*c,y:(j-(rows-1)/2)*c,c:RAIN[(j+shape)%7],on:!!out,k:out?1:0,v:0,j2:0,jv:0,t:9,lit:9,out:out?.12+(i+j)*.055:0}); }));
    // sagoma di silicone bianco: cerchi uniti tra loro
    const d = Math.min(devicePixelRatio||1,2), pw = bw+20, ph = bh+20;
    const sil = (f,R)=>{ f.lineCap='round'; f.lineJoin='round'; f.lineWidth=R*2; f.beginPath(); for(const b of B) for(const [di,dj] of [[0,0],[1,0],[0,1],[1,1],[-1,1]]) if(B.some(o=>o.i===b.i+di&&o.j===b.j+dj)){ f.moveTo(b.x,b.y); f.lineTo(b.x+di*c+.01,b.y+dj*c); } f.stroke(); };
    for(const [cv,layers] of [[shadow,[['#0b4a66',.63,0]]],[side,[['#d9bfae',.63,0]]],[front,[['#ffffff',.63,0],['#f3e4d8',.585,.012],['#fffaf4',.57,.028]]]]){
      cv.width = pw*d; cv.height = ph*d; const f = cv.getContext('2d'); f.setTransform(d,0,0,d,pw/2*d,ph/2*d);
      for(const [col,R,y] of layers){ f.save(); f.translate(0,y*c); f.strokeStyle=col; sil(f,R*c); f.restore(); }
    }
    n = 0; wait = -1; drops = []; waves = []; hintT = -1; hintB = null;
  }
  // un'onda che parte da una bolla e fa tremare le vicine, una dopo l'altra
  function ripple(b,f,far){ for(const o of B) if(o!==b){ const d = Math.hypot(o.x-b.x,o.y-b.y)/c; if(d<far) waves.push({b:o,t:d*.035,f:f/Math.max(1,d)}); } }
  function press(b){
    idle = 0; hintT = -1;
    b.on = true; b.t = 0; b.v = 34; n++; combo = time-last<.45?Math.min(8,combo+1):0; last = time;
    const f = NOTES[Math.min(NOTES.length-1,Math.floor(n/B.length*NOTES.length))], q = vary();
    // il "pop": tappo che salta, schiocco, tonfo morbido, nota che sale e una piccola eco
    note([260*q,1050*q],0,.034,.85); hiss(2300*q,0,.013,1,.8); note([150,62],.006,.085,.75); hiss(620,.012,.06,.6,.8);
    note([f],.02,.3,.17,'triangle'); note([f*2],.03,.16,.05); note([300*q,900*q],.085,.03,.12); if(combo>2) note([f*1.5],.05,.2,.07,'triangle');
    buzz(24);
    sinkV += 3; txV += b.x/c*.8; tyV += b.y/c*.8; ripple(b,5.5,3.2);
    if(!calm) for(let i=0,N=9+combo;i<N;i++){ const a = i/N*TAU+Math.random()*.5, v = c*(3.4+Math.random()*2.6+combo*.2); drops.push({x:b.x+Math.cos(a)*r*.8,y:b.y+Math.sin(a)*r*.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v-c*1.2,r:c*(.035+Math.random()*.05),t:0,c:i%3?b.c[0]:b.c[1]}); }
    if(n===B.length){ wait = .95; for(const o of B) o.lit = -.28-(o.i+o.j)*.055; }
  }
  const find = (x,y)=>B.find(b=>Math.hypot(x-cx-b.x,y-cy-b.y)<c*.54);
  const hit = (x,y)=>{ if(flip>=0||wait>=0) return; const b = find(x,y); if(b&&!b.on) press(b); return b; };
  function dome(b){
    const R = r*(1+b.j2*.075), k = clamp(b.k,-.45,1.25), [base,lite,dark] = b.c; g.save(); g.translate(b.x,b.y);
    if(k<.5){ // gonfia e lucida: chiede di essere schiacciata
      const h = 1-k*2, up = h*R*.17; g.globalAlpha=.26*clamp(h,0,1); g.fillStyle='#5a2a10'; g.beginPath(); g.ellipse(R*.05,R*.24,R*1.07,R*1.02,0,0,TAU); g.fill(); g.globalAlpha=1;
      dot(0,R*.045,R*1.045,dark); g.translate(0,-up); g.scale(1+(1-h)*.07,1-(1-h)*.14);
      const q = g.createRadialGradient(-R*.28,-R*.4,R*.04,-R*.04,-R*.04,R*1.12); q.addColorStop(0,lite); q.addColorStop(.36,base); q.addColorStop(.76,base); q.addColorStop(1,dark); dot(0,0,R,q);
      const l = clamp(h,0,1); g.globalAlpha=.95*l; g.fillStyle='#fff'; g.beginPath(); g.ellipse(-R*.34,-R*.47,R*.3,R*.155,-.6,0,TAU); g.fill(); dot(-R*.66,-R*.1,R*.065,'#fff');
      g.globalAlpha=.6*l; g.strokeStyle=lite; g.lineWidth=R*.1; g.lineCap='round'; g.beginPath(); g.arc(0,0,R*.79,.16*Math.PI,.58*Math.PI); g.stroke();
    } else { // incavata e pallida: fatta
      const h = clamp((k-.5)*2,0,1.3), fresh = clamp(1-b.t/.5,0,1), glow = b.lit>0&&b.lit<.5?1-b.lit/.5:0, tint = Math.max(fresh,glow), pale = mixc(b.c[0],'#fffaf4',.8), pit = tint>.01?blend(b.c[0],tint):pale;
      dot(0,0,R*1.0,'#fff'); dot(0,-R*.02,R*.96,pit);
      g.save(); g.beginPath(); g.arc(0,-R*.02,R*.96,0,TAU); g.clip(); // ombra del bordo dentro la conca
      g.globalAlpha=.3*Math.min(1,h); g.fillStyle='#7a4a34'; g.beginPath(); g.arc(0,0,R*1.1,0,TAU); g.arc(R*.04,R*.2*h,R*.94,0,TAU,true); g.fill(); g.globalAlpha=.16*Math.min(1,h); g.beginPath(); g.arc(0,0,R*1.1,0,TAU); g.arc(R*.07,R*.36*h,R*.92,0,TAU,true); g.fill(); g.restore();
      g.globalAlpha=.5*Math.min(1,h); g.strokeStyle=base; g.lineWidth=R*.05; g.beginPath(); g.arc(0,-R*.02,R*.98,0,TAU); g.stroke();
      g.globalAlpha=.9*Math.min(1,h); g.strokeStyle='#fff'; g.lineWidth=R*.075; g.lineCap='round'; g.beginPath(); g.arc(0,0,R*.8,.2*Math.PI,.52*Math.PI); g.stroke();
      if(glow>0){ g.globalAlpha=glow; star(0,0,R*.5*(1.3-glow*.3),'#fff'); }
    }
    g.globalAlpha=1; g.restore();
  }
  const blend = (col,t)=>mixc(col,'#fffaf4',.8-.72*t);
  function burst(b){ // anello e raggi al momento dello scoppio
    if(b.t>.36||calm) return; const q = b.t/.36, R = r; g.save(); g.translate(b.x,b.y); g.globalAlpha=1-q; g.strokeStyle=b.c[0]; g.lineWidth=R*.26*(1-q)+.5; g.beginPath(); g.arc(0,0,R*(1+(1-(1-q)*(1-q))*.62),0,TAU); g.stroke();
    g.strokeStyle='#fff'; g.lineCap='round'; g.lineWidth=R*.13*(1-q)+.5; for(let i=0;i<8;i++){ g.rotate(TAU/8); g.beginPath(); g.moveTo(0,-R*(.95+q*.55)); g.lineTo(0,-R*(1.12+q*.72)); g.stroke(); } g.restore();
  }
  return {
    resize(){ build(false); },
    enter(){ lastP.clear(); idle = HINT_AFTER-1; },
    down(id,x,y){
      lastP.set(id,[x,y]); idle = 0; hintT = -1; const b = find(x,y), was = b&&b.on; hit(x,y); if(b&&!was) return;
      // base bianca o bolla già fatta: risposta sorda e morbida, niente festa
      note([150*vary(),105],0,.06,.22); sinkV += .7; if(b){ b.jv += 4; b.v += 6; }
    },
    move(id,x,y){ const [a,b] = lastP.get(id)||[x,y], q = Math.ceil(Math.hypot(x-a,y-b)/(c*.3)); idle = 0; for(let i=1;i<=q;i++) hit(mix(a,x,i/q),mix(b,y,i/q)); lastP.set(id,[x,y]); },
    up(id){ lastP.delete(id); },
    key(){ const b = B.find(b=>!b.on); if(b&&flip<0&&wait<0) press(b); },
    update(dt){
      idle += dt; if(idle>HINT_AFTER&&flip<0&&wait<0){ // le bolle da fare "respirano" in fila e un dito mostra cosa premere
        idle = 0; const l = B.filter(b=>!b.on); for(const b of l) waves.push({b,t:(b.i+b.j)*.06,f:9}); hintB = l.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0]||null; hintT = hintB?0:-1; }
      if(hintT>=0){ const w = hintT; hintT += dt; if(w<.62&&hintT>=.62&&hintB) hintB.jv -= 9; if(hintT>1.35) hintT = -1; }
      for(const w of waves){ w.t -= dt; if(w.t<=0){ w.b.jv += w.f; w.done = true; } } waves = waves.filter(w=>!w.done);
      for(const d of drops){ d.t += dt*1.9; d.vy += c*16*dt; d.vx *= Math.exp(-dt*2.5); d.x += d.vx*dt; d.y += d.vy*dt; } drops = drops.filter(d=>d.t<1);
      [sink,sinkV] = spring(sink,sinkV,240,12,dt); [tx,txV] = spring(tx,txV,170,10,dt); [ty,tyV] = spring(ty,tyV,170,10,dt);
      for(const b of B){
        b.t += dt; const wl = b.lit; b.lit += dt; if(wl<0&&b.lit>=0){ b.jv += 9; note([NOTES[(b.i+b.j)%NOTES.length]*2],0,.16,.07,'triangle'); }
        if(b.out>0&&flip<0){ b.out -= dt; if(b.out<=0){ b.on = false; b.v = -30; b.jv += 7; note([200+(b.i+b.j)*45,420+(b.i+b.j)*80],0,.07,.16); hiss(1500,0,.012,.25,1); } }
        [b.k,b.v] = spring(b.k,b.v,b.on?1000:520,b.on?30:19,dt,b.on?1:0); [b.j2,b.jv] = spring(b.j2,b.jv,330,9,dt);
      }
      if(wait>=0){ wait -= dt; if(wait<0){ flip = 0; hiss(700,0,.35,.5,.6); note([240,560],0,.3,.22); [523,659,784,1047].forEach((f,i)=>note([f],i*.08,.35,.18,'triangle')); confetti(cx,cy,26,RAIN.map(q=>q[0])); buzz([20,40,20]); } }
      if(flip>=0){ const was = flip; flip += dt/.75; if(was<.5&&flip>=.5){ shape++; build(true); } if(flip>=1){ flip = -1; sinkV += 5; note([130,70],0,.12,.5); hiss(500,0,.06,.5); idle = 0; } }
    },
    draw(){
      g.fillStyle='#4fc3e6'; g.fillRect(0,0,W,H); const s=U*.9; for(let y=s*.2,k=0;y<H+s;y+=s*.72,k++) for(let x=k%2?s*.5:0;x<W+s;x+=s) dot(x,y,s*.13,'#6bd0ee');
      const e = flip>=0?(flip<.5?2*flip*flip:1-2*(1-flip)*(1-flip)):0, a = e*Math.PI, co = Math.max(.02,Math.abs(Math.cos(a))), si = Math.sin(a), pw = bw+20, ph = bh+20, z = (1-sink*.05)*(1+si*.08), th = c*.17;
      g.save(); g.translate(cx+tx*3.5,cy+ty*3.5-si*c*.4); g.rotate(tx*.004);
      g.save(); g.translate(0,c*.26+si*c*.5); g.scale(z*co,z); g.globalAlpha=.3-si*.12; g.drawImage(shadow,-pw/2,-ph/2,pw,ph); g.restore();
      g.scale(z,z);
      for(let i=6;i>=1;i--){ g.save(); g.translate(si*th*i/6*(a<Math.PI/2?1:-1),th*i/6*(1-si*.6)); g.scale(co,1); g.drawImage(side,-pw/2,-ph/2,pw,ph); g.restore(); }
      g.save(); g.scale(co,1); g.drawImage(front,-pw/2,-ph/2,pw,ph); for(const b of B) if(b.k>=.5) dome(b); for(const b of B) if(b.k<.5) dome(b); for(const b of B) burst(b); g.restore();
      for(const d of drops){ g.globalAlpha=1-d.t*d.t; dot(d.x,d.y,d.r*(1-d.t*.4),d.c); } g.globalAlpha=1;
      if(hintT>=0&&hintB){ const q = hintT, al = clamp(q*6,0,1)*clamp((1.35-q)*5,0,1), dn = q<.6?1-Math.pow(q/.6,2):q<.8?0:(q-.8)/.55, x = hintB.x+dn*r*.9, y = hintB.y+dn*r*1.3, f = r*(.36+dn*.1); g.globalAlpha=al*.25; dot(x+dn*6,y+4+dn*10,f*1.1,'#3a1c0c'); g.globalAlpha=al*.55; dot(x,y,f*1.45,'#fff'); g.globalAlpha=al; dot(x,y,f,'#fff'); if(q>.6&&q<1){ g.globalAlpha=(1-(q-.6)/.4)*al; g.strokeStyle='#fff'; g.lineWidth=r*.1; g.beginPath(); g.arc(hintB.x,hintB.y,r*(.7+(q-.6)*2),0,TAU); g.stroke(); } g.globalAlpha=1; }
      g.restore();
    }
  };
})();
