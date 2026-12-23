/* ================= 2. Pop it ================= */
const popit = (()=>{
  // un colore per riga: [base, chiaro, scuro]
  const RAIN = [['#ff4f64','#ff98a3','#c22440'],['#ff9230','#ffc583','#cc600a'],['#ffd02e','#ffeb9a','#d19a08'],['#35c981','#93ebbd','#168a54'],['#2fa8ff','#97d6ff','#1270c0'],['#8a63ff','#c4afff','#5a36c9'],['#ff6fb5','#ffb7da','#c93d84']];
  const SHAPES = [
    ['XXXXX','XXXXX','XXXXX','XXXXX','XXXXX','XXXXX'],
    ['XX..XX','XXXXXX','XXXXXX','XXXXXX','.XXXX.','..XX..'],
    ['.XXXX.','XXXXXX','XXXXXX','XXXXXX','XXXXXX','.XXXX.'],
  ];
  const NOTES = [262,294,330,392,440,523,587,659,784,880,1047];
  const front = document.createElement('canvas'), side = document.createElement('canvas');
  let B = [], c = 60, r = 26, cy = 300, bw = 0, bh = 0, shape = 0, flip = -1, wait = -1, n = 0, idle = 0, scale = 1, sink = 0, sinkV = 0, tx = 0, txV = 0, ty = 0, tyV = 0;
  const lastP = new Map();
  function build(){
    let m = SHAPES[shape%SHAPES.length]; if(shape%3===0&&W>H) m = ['XXXXXX','XXXXXX','XXXXXX','XXXXXX','XXXXXX'];
    const rows = m.length, cols = m[0].length; c = Math.min((W-30)/(cols+.3),(H-(W>H?70:120))/(rows+.3),150); r = c*.4; cy = W>H?H/2:(H-70)/2; bw = (cols+.4)*c; bh = (rows+.4)*c;
    B = []; m.forEach((s,j)=>[...s].forEach((q,i)=>{ if(q==='X') B.push({i,j,x:(i-(cols-1)/2)*c,y:(j-(rows-1)/2)*c,c:RAIN[(j+shape)%7],on:false,k:0,v:0,j2:0,jv:0,t:9}); }));
    // sagoma di silicone: cerchi uniti tra loro, colorata a fasce
    scale = Math.min(devicePixelRatio||1,2); const pw = bw+20, ph = bh+20;
    const sil = (f,R)=>{ f.lineCap='round'; f.lineJoin='round'; f.lineWidth=R*2; f.beginPath(); for(const b of B) for(const [di,dj] of [[0,0],[1,0],[0,1],[1,1],[-1,1]]) if(B.some(o=>o.i===b.i+di&&o.j===b.j+dj)){ f.moveTo(b.x,b.y); f.lineTo(b.x+di*c+.01,b.y+dj*c); } f.stroke(); };
    const bands = (f,q)=>{ for(let j=-1;j<=rows;j++){ f.fillStyle=RAIN[(clamp(j,0,rows-1)+shape)%7][q]; f.fillRect(-pw,(j-rows/2)*c-(j<0?c:0),pw*2,c*(j<0?2:1)+1); } };
    for(const [cv,a,R2] of [[side,2,0],[front,1,1]]){
      cv.width = pw*scale; cv.height = ph*scale; const f = cv.getContext('2d'); f.setTransform(scale,0,0,scale,pw/2*scale,ph/2*scale);
      f.strokeStyle='#000'; sil(f,c*.6); f.globalCompositeOperation='source-atop'; bands(f,a);
      if(R2){ const t = document.createElement('canvas'); t.width=cv.width; t.height=cv.height; const h=t.getContext('2d'); h.setTransform(scale,0,0,scale,pw/2*scale,ph/2*scale); h.strokeStyle='#000'; h.translate(0,c*.02); sil(h,c*.545); h.globalCompositeOperation='source-atop'; bands(h,0); f.setTransform(1,0,0,1,0,0); f.drawImage(t,0,0); }
    }
    n = 0; wait = -1;
  }
  function press(b){
    idle = 0; if(b.on){ return; }
    b.on = true; b.t = 0; b.v = 26; n++;
    const f = NOTES[Math.min(NOTES.length-1,Math.floor(n/B.length*NOTES.length))];
    // il "pop": schiocco secco, colpo d'aria e una nota che sale man mano
    hiss(2600*vary(),0,.014,1,.9); note([170,520*vary()],.004,.055,.75); note([95,60],0,.07,.5); hiss(700,.01,.05,.5,.8); note([f],.02,.22,.13,'triangle'); buzz(18);
    sinkV += 2.2; txV += b.x/c*.5; tyV += b.y/c*.5;
    for(const o of B){ const d = Math.hypot(o.x-b.x,o.y-b.y); if(o!==b&&d<c*2.2) o.jv += 3.4*c/d; }
    if(n===B.length){ wait = .45; }
  }
  const hit = (x,y)=>{ if(flip>=0||wait>=0) return; const b = B.find(b=>Math.hypot(x-cx-b.x,y-cy-b.y)<c*.54); if(b) press(b); return b; };
  function dome(b){
    const R = r*(1+b.j2*.07), k = clamp(b.k,-.2,1.2), [base,lite,dark] = b.c; g.save(); g.translate(b.x,b.y);
    dot(0,R*.05,R*1.1,dark); g.globalAlpha=.55; g.strokeStyle=lite; g.lineWidth=R*.07; g.beginPath(); g.arc(0,R*.04,R*1.09,.15*Math.PI,.85*Math.PI); g.stroke(); g.globalAlpha=1;
    if(k<.5){ // cupola in fuori
      const h = 1-k*2, up = h*R*.13; g.translate(0,-up); g.scale(1+(1-h)*.05,1-(1-h)*.12);
      const q = g.createRadialGradient(-R*.3,-R*.38,R*.05,-R*.05,-R*.05,R*1.12); q.addColorStop(0,lite); q.addColorStop(.42,base); q.addColorStop(.8,base); q.addColorStop(1,dark); dot(0,0,R,q);
      g.globalAlpha=.9*Math.max(0,h); g.fillStyle='#fff'; g.beginPath(); g.ellipse(-R*.36,-R*.46,R*.25,R*.13,-.65,0,TAU); g.fill(); dot(-R*.63,-R*.12,R*.055,'#fff'); g.globalAlpha=.4*Math.max(0,h); g.strokeStyle=lite; g.lineWidth=R*.09; g.lineCap='round'; g.beginPath(); g.arc(0,0,R*.8,.2*Math.PI,.55*Math.PI); g.stroke();
    } else { // conca in dentro
      const h = Math.min(1.15,(k-.5)*2), q = g.createRadialGradient(R*.22,R*.42,R*.05,0,0,R*1.02); q.addColorStop(0,mixc(base,lite,.55)); q.addColorStop(.45,base); q.addColorStop(1,dark); dot(0,0,R,q);
      g.save(); g.beginPath(); g.arc(0,0,R,0,TAU); g.clip(); g.globalAlpha=.38*h; g.fillStyle=mixc(dark,'#200030',.35); g.beginPath(); g.arc(0,0,R*1.05,0,TAU); g.arc(R*.05,R*.24*h,R*.96,0,TAU,true); g.fill(); g.restore();
      g.globalAlpha=.75*h; g.strokeStyle='#fff'; g.lineWidth=R*.07; g.lineCap='round'; g.beginPath(); g.arc(0,0,R*.82,.18*Math.PI,.46*Math.PI); g.stroke();
      g.globalAlpha=.28; dot(R*.03,R*.13,R*.3*h,dark);
    }
    g.globalAlpha=1; g.restore();
    if(b.t<.32&&!calm){ const q=b.t/.32; g.globalAlpha=1-q; g.strokeStyle='#fff'; g.lineWidth=R*.2*(1-q); g.beginPath(); g.arc(b.x,b.y,R*(1.05+q*.65),0,TAU); g.stroke(); g.globalAlpha=1; }
  }
  return {
    resize: build,
    enter(){ lastP.clear(); idle = 0; },
    down(id,x,y){ lastP.set(id,[x,y]); const b = hit(x,y); if(!b||b.t>.05){ if(!b) ring(x,y); note([190*vary(),150],0,.07,.25); sinkV += .8; if(b) b.jv += 5; } },
    move(id,x,y){ const [a,b] = lastP.get(id)||[x,y], q = Math.ceil(Math.hypot(x-a,y-b)/(c*.3)); for(let i=1;i<=q;i++) hit(mix(a,x,i/q),mix(b,y,i/q)); lastP.set(id,[x,y]); },
    up(id){ lastP.delete(id); },
    key(){ const l = B.filter(b=>!b.on); if(l.length&&flip<0) press(l[0]); },
    update(dt){
      idle += dt; if(idle>HINT_AFTER){ idle = 0; const l = B.filter(b=>!b.on); if(l.length) l[Math.floor(Math.random()*l.length)].jv += 26; }
      [sink,sinkV] = spring(sink,sinkV,240,13,dt); [tx,txV] = spring(tx,txV,170,11,dt); [ty,tyV] = spring(ty,tyV,170,11,dt);
      for(const b of B){ b.t += dt; [b.k,b.v] = spring(b.k,b.v,900,34,dt,b.on?1:0); [b.j2,b.jv] = spring(b.j2,b.jv,300,11,dt); }
      if(wait>=0){ const was = wait; wait -= dt; if(wait<0){ flip = 0; hiss(700,0,.35,.5,.6); note([240,560],0,.3,.22); [523,659,784,1047].forEach((f,i)=>note([f],i*.08,.35,.18,'triangle')); confetti(cx,cy,22,RAIN.map(q=>q[0])); buzz([20,40,20]); } }
      if(flip>=0){ const was = flip; flip += dt/.75; if(was<.5&&flip>=.5){ shape++; build(); } if(flip>=1){ flip = -1; sinkV += 5; note([130,70],0,.12,.5); hiss(500,0,.06,.5); for(const b of B) b.jv += 6+Math.random()*4; } }
    },
    draw(){
      g.fillStyle='#fff1dc'; g.fillRect(0,0,W,H); const s=U*.9; for(let y=s*.2,k=0;y<H+s;y+=s*.72,k++) for(let x=k%2?s*.5:0;x<W+s;x+=s) dot(x,y,s*.13,'#ffe3bd');
      const e = flip>=0?(flip<.5?2*flip*flip:1-2*(1-flip)*(1-flip)):0, a = e*Math.PI, co = Math.max(.02,Math.abs(Math.cos(a))), si = Math.sin(a), pw = bw+20, ph = bh+20, z = (1-sink*.05)*(1+si*.08), th = c*.17;
      g.save(); g.translate(cx+tx*3,cy+ty*3-si*c*.4);
      g.save(); g.translate(0,c*.34+si*c*.5); g.scale(z*co,z); g.globalAlpha=.16-si*.06; g.filter='none'; g.beginPath(); g.fillStyle='#8a4b00'; g.drawImage(side,-pw/2,-ph/2,pw,ph); g.restore();
      g.scale(z,z);
      for(let i=6;i>=1;i--){ g.save(); g.translate(si*th*i/6*(a<Math.PI/2?1:-1),th*i/6*(1-si*.6)); g.scale(co,1); g.drawImage(side,-pw/2,-ph/2,pw,ph); g.restore(); }
      g.save(); g.scale(co,1); g.drawImage(front,-pw/2,-ph/2,pw,ph); for(const b of B) dome(b); g.restore();
      g.restore();
    }
  };
})();
