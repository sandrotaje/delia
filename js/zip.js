/* ================= 1. Zip ================= */
const zip = (()=>{
  let G,L,top_,bot,step;
  let o = 1, vel = 0;               // 1 = aperta, 0 = chiusa; vel in px/s
  let hi = 1, lo = 1;               // estremi raggiunti dall'ultimo evento
  let fab = 0, nextFab = 0, wipe = 1;
  let thing = 0, pop = 1, popV = 0, poke = 9, burst = 9;
  let wob = 0, wobV = 0, ang = 0, angV = 0, squash = 0, squashV = 0;
  let held = null, offY = 0, wantY = 0, fingerX = 0;
  let idle = 0, hintT = 9, lastTooth = 0;
  const sy = ()=>mix(top_,bot,o);
  const R = ()=>G*.6;
  const thingY = ()=>mix(H*.8, Math.max(R()*1.25,H*.33), clamp(o*1.15-.1,0,1));

  function onClosed(){
    hi = lo = 0;
    thing = (thing+1)%THINGS.length; pop = 0; popV = 0; poke = 9;
    nextFab = (fab+1)%FABRICS.length; wipe = 0;
    wobV += 60; squashV = 9; angV += 9;
    hiss(700,0,.09,.7,1); note([190,110],0,.14,.5);
    [523,659,784].forEach((f,i)=>note([f],.07+i*.09,.4,.22,'triangle'));
    buzz([18,40,18]);
  }
  function onOpened(){
    hi = lo = 1; popV = 11; burst = 0; squashV = -8; wobV += 90;
    const k = vary(); note([190*k,620*k],0,.26,.4); note([784*k],.2,.35,.18,'triangle'); note([1047*k],.29,.45,.18,'triangle');
    confetti(cx,thingY(),16,['#ffd23f','#ffffff','#6fd6ff','#ff8fab']);
    buzz(28); setTimeout(()=>{ if(cur===zip) speak(THINGS[thing]); },420);
  }
  function touchThing(){
    poke = 0; popV += 6;
    if(THINGS[thing]==='palloncino'){
      hiss(1400,0,.12,1,.6); note([300,90],0,.1,.5); note([220,640],.4,.55,.2);
      pop = 0; popV = 0; confetti(cx,thingY(),12,['#ff4d5e','#ffffff']);
    } else speak(THINGS[thing]);
    buzz(15);
  }

  const near = (x,y)=>Math.abs(x-cx)<Math.max(U*1.15,80) && y>sy()-U*1.1 && y<sy()+U*2.1;
  function grab(id,x,y){ held = id; offY = y-sy(); wantY = sy(); fingerX = x; squashV += 5; hintT = 9; note([420*vary(),560],0,.07,.15); }
  function update(dt){
    idle += dt; poke += dt; burst += dt; hintT += dt;
    const span = bot-top_; let s = sy(), was = s;
    if(held!==null){
      s += (wantY-s)*(1-Math.exp(-dt*32)); vel = (s-was)/dt;
    } else {
      s += vel*dt; vel *= Math.exp(-dt*4.5);
      if(Math.abs(vel)<500){ const p=(s-top_)/span; const end = p<.12?top_:p>.88?bot:null; if(end!==null) s += (end-s)*(1-Math.exp(-dt*11)); }
    }
    s = clamp(s,top_,bot); if(s===top_||s===bot){ if(held===null) vel = 0; }
    o = (s-top_)/span; hi = Math.max(hi,o); lo = Math.min(lo,o);
    if(o<.012 && hi>.25) onClosed(); else if(o>.988 && lo<.75) onOpened();

    // uno scatto per ogni dentino superato
    const tooth = Math.floor(s/step), n = Math.min(3,Math.abs(tooth-lastTooth));
    for(let i=0;i<n;i++) hiss((1500+2600*(1-o))*vary(),i*dt/n,.028,clamp(.25+Math.abs(vel)/2600,.25,.8),3);
    if(n && tooth%3===0) buzz(5);
    lastTooth = tooth;

    // suggerimento quando nessuno tocca
    if(idle>HINT_AFTER && held===null){
      idle = 0; hintT = 0;
      if(o<.05){ wobV += 90; note([150,95],0,.1,.4); note([150,95],.2,.1,.4); }
      angV += 7;
    }
    // molle
    const spring = (x,v,k,c,t=0)=>{ v += ((t-x)*k-v*c)*dt; return [x+v*dt,v]; };
    [wob,wobV] = spring(wob,wobV+(calm?0:vel*dt*.12),190,9);
    const lean = held!==null?clamp((cx-fingerX)/(U*2.5),-.6,.6):0;
    [ang,angV] = spring(ang,angV+Math.sin(time*9)*Math.abs(vel)*dt*.006,130,7,lean);
    [squash,squashV] = spring(squash,squashV,260,13);
    const wantPop = o>.05 ? 1 : pop;   // fa capolino appena si apre
    if(!(THINGS[thing]==='palloncino'&&poke<.4)) [pop,popV] = spring(pop,popV,THINGS[thing]==='palloncino'&&poke<2?45:150,THINGS[thing]==='palloncino'&&poke<2?8:9,wantPop);
    pop = clamp(pop,0,1.5);
    if(wipe<1){ wipe = Math.min(1,wipe+dt/.75); if(wipe===1) fab = nextFab; }
  }
  function gap(y,s){
    if(y>=s) return 0;
    const t = Math.min(1,(s-y)/L);
    return Math.max(0,G*Math.pow(Math.sin(t*Math.PI/2),1.25)+wob*Math.sin(y*.018+time*11)*t);
  }
  function edge(side,s){ for(let y=-20;y<s;y+=8) g.lineTo(cx+side*gap(y,s),y); g.lineTo(cx,s); g.lineTo(cx,H+20); }
  function fabric(p,s){
    for(const side of [-1,1]){
      const far = side<0?-20:W+20;
      g.save();
      g.beginPath(); g.moveTo(far,-20); edge(side,s); g.lineTo(far,H+20); g.closePath();
      g.fillStyle = p.base; g.fill(); g.clip();
      // pois: si spostano con la stoffa
      const q = U*.62, half = W/2;
      for(let r=0,y=q*.4;y<H+q;y+=q*.8,r++) for(let d=q*(r%2?.95:.45);d<half+q;d+=q){
        const k = gap(y,s)*(1-Math.min(1,d/(half*1.25)));
        dot(cx+side*(d+k),y,q*.12,p.dot);
      }
      // tasca con bottone
      const pw = Math.min(W*.27,U*2.3), ph = pw*.95, px = cx+side*(W*.31+gap(H*.66,s)*.2), py = H*.63;
      g.fillStyle = p.dark; box(px-pw/2,py+5,pw,ph,[pw*.1,pw*.1,pw*.38,pw*.38]); g.fill();
      g.fillStyle = p.base; box(px-pw/2,py,pw,ph,[pw*.1,pw*.1,pw*.38,pw*.38]); g.fill();
      g.strokeStyle = p.dot; g.lineWidth = 3; g.setLineDash([9,7]); g.lineCap='round';
      box(px-pw/2+8,py+8,pw-16,ph-16,[pw*.06,pw*.06,pw*.32,pw*.32]); g.stroke();
      g.setLineDash([]); dot(px,py+ph*.27+3,pw*.12,p.dark); dot(px,py+ph*.27,pw*.12,p.metal);
      dot(px-pw*.035,py+ph*.27,pw*.018,p.metalD); dot(px+pw*.035,py+ph*.27,pw*.018,p.metalD);
      // piega, nastro e cucitura lungo la zip
      const line = (w,c,a=1)=>{ g.globalAlpha=a; g.strokeStyle=c; g.lineWidth=w; g.lineJoin='round'; g.beginPath(); edge(side,s); g.stroke(); g.globalAlpha=1; };
      line(U*1.15,p.dark,.28); line(U*.62,p.dark);
      g.save(); g.translate(side*U*.42,0); g.setLineDash([11,8]); line(3,p.dot); g.restore(); g.setLineDash([]);
      g.restore();
      // dentini
      const tw = step*1.15, th = step*.56;
      for(let i=0,y=(side<0?0:step/2)-step;y<H+step;y+=step,i++){
        const e = gap(y,s), sl = y<s-4?(gap(y+4,s)-gap(y-4,s))/8:0;
        g.save(); g.translate(cx+side*e,y); g.scale(-side,1); g.rotate(Math.atan(sl));
        g.fillStyle = p.metalD; box(-tw*.62,-th/2+2.5,tw,th,th*.4); g.fill();
        g.fillStyle = p.metal;  box(-tw*.62,-th/2,tw,th,th*.4); g.fill();
        g.restore();
      }
    }
  }
  function slider(p,s){
    const hint = hintT<1.1&&!calm ? Math.sin(hintT/1.1*Math.PI)*Math.abs(Math.sin(hintT*8))*U*.3*(o<.5?1:-1) : 0;
    g.save(); g.translate(cx,s+hint);
    const big = held!==null?1.08:1; g.scale(big*(1+squash*.25),big*(1-squash*.25));
    g.fillStyle='rgba(0,0,0,.2)'; box(-U*.46,-U*.4+9,U*.92,U*.9,U*.28); g.fill();
    // corpo
    const body = dy=>{ g.beginPath(); g.moveTo(-U*.5,-U*.42+dy); g.quadraticCurveTo(0,-U*.6+dy,U*.5,-U*.42+dy); g.quadraticCurveTo(U*.52,U*.1+dy,U*.3,U*.42+dy); g.quadraticCurveTo(0,U*.54+dy,-U*.3,U*.42+dy); g.quadraticCurveTo(-U*.52,U*.1+dy,-U*.5,-U*.42+dy); g.closePath(); };
    body(6); g.fillStyle=p.metalD; g.fill(); body(0); g.fillStyle=p.metal; g.fill();
    g.strokeStyle='rgba(255,255,255,.65)'; g.lineWidth=U*.06; g.lineCap='round';
    g.beginPath(); g.moveTo(-U*.36,-U*.34); g.quadraticCurveTo(-U*.38,U*.02,-U*.25,U*.26); g.stroke();
    // linguetta
    g.rotate(ang);
    g.fillStyle='rgba(0,0,0,.2)'; box(-U*.27,U*.02+9,U*.54,U*1.5,U*.27); g.fill();
    g.fillStyle=p.metalD; box(-U*.27,U*.02+5,U*.54,U*1.5,U*.27); g.fill();
    g.fillStyle='#fff'; box(-U*.27,U*.02,U*.54,U*1.5,U*.27); g.fill();
    g.fillStyle=p.metal; box(-U*.16,U*.55,U*.32,U*.83,U*.16); g.fill();
    dot(0,U*.24,U*.12,p.metalD); g.restore();
  }
  function draw(){
    const p = FABRICS[fab], s = sy();
    // interno della giacca
    const inn = FABRICS[wipe<1?nextFab:fab];
    g.fillStyle=inn.inside; g.fillRect(0,0,W,H);
    g.fillStyle=inn.stripe; for(let x=cx%(U*.7)-U*.7;x<W;x+=U*.7) g.fillRect(x,0,U*.35,H);
    if(o>.5&&burst<1.4&&!calm){ // raggi dolci all'apertura
      g.save(); g.translate(cx,thingY()); g.rotate(time*.5); g.globalAlpha=.22*(1-burst/1.4); g.fillStyle='#fff';
      for(let i=0;i<10;i++){ g.beginPath(); g.moveTo(0,0); g.arc(0,0,H,i*TAU/10,i*TAU/10+.3); g.fill(); } g.restore();
    }
    if(o>=.03) drawThing(THINGS[thing],cx,thingY(),R(),pop,poke,poke<1.2||burst<1.3,o>.95?1:0);
    g.save(); g.globalAlpha=.25; g.strokeStyle='#000'; g.lineWidth=U*.5; g.lineJoin='round';
    for(const d of [-1,1]){ g.beginPath(); edge(d,s); g.stroke(); } g.restore();
    fabric(p,s);
    if(wipe<1){
      const e = 1-Math.pow(1-wipe,2);
      g.save(); g.beginPath(); g.arc(cx,s,Math.hypot(W,H)*e,0,TAU); g.clip(); fabric(FABRICS[nextFab],s); g.restore();
    }
    slider(wipe<1?FABRICS[nextFab]:p,s);
  }
  return {update,draw,
    resize(){ G = Math.min(W*.37,H*.4); top_ = U*.55; bot = H-U*1.75; L = bot*.62; step = U*.2; lastTooth = Math.floor(sy()/step); },
    enter(){ held = null; idle = 0; },
    down(id,x,y){
      idle = 0;
      if(near(x,y) && held===null) return grab(id,x,y);
      if(o>.55 && Math.hypot(x-cx,y-thingY())<R()*1.2) return touchThing();
      ring(x,y); wobV += 35; angV += x<cx?6:-6; note([240*vary(),180],0,.12,.25);
    },
    move(id,x,y){
      if(held===null && near(x,y)) grab(id,x,y);
      if(id===held){ wantY = clamp(y-offY,top_,bot); fingerX = x; idle = 0; }
    },
    up(id){ if(id===held) held = null; },
    key(k){
      idle = 0;
      if(k==='ArrowUp'||k==='ArrowDown') vel = (k==='ArrowUp'?-1:1)*H*.9;
      if(k===' '&&o>.55) touchThing();
    }};
})();
