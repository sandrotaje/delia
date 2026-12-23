/* ================= Il bebè: testa condivisa tra la pappa e il cambio =================
   testa(r,s) la disegna centrata in (0,0). s: sx,sy sguardo (-1..1); m bocca aperta 0..1; mast masticata -1..1;
   gonf guance piene 0..1; occhi 'aperti' | 'felici' | 'stretti' | 'tondi'; bocca 'ride' | 'storta' | 'oh'; rosso 0..1 */
const bebe = (()=>{
  const PELLE='#ffd3b0', OMBRA='#f3b48c', CAPELLI='#a86a3c', BOCCA=.55;
  const ell=(x,y,a,b,c)=>{ g.fillStyle=c; g.beginPath(); g.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,TAU); g.fill(); };
  function testa(r,s){
    const px=(s.sx||0)*r*.075, py=(s.sy||0)*r*.06, mast=s.mast||0, m=s.m||0, rosso=s.rosso||0, pelle=rosso?mixc(PELLE,'#ff8a76',rosso*.75):PELLE, ombra=rosso?mixc(OMBRA,'#e8604e',rosso*.7):OMBRA;
    for(const d of [-1,1]){ dot(d*r*1.0,r*.17,r*.2,ombra); dot(d*r*1.0,r*.14,r*.2,pelle); dot(d*r*1.0,r*.15,r*.1,ombra); }
    // testona tonda con guance basse e paffute
    const gu=(s.gonf||0)*r*.09*(1+mast*.35), k=mast*r*.035+m*r*.05; g.fillStyle=pelle; g.beginPath(); g.moveTo(0,-r*.99); g.bezierCurveTo(r*.62,-r*.99,r*.97,-r*.62,r*.97,-r*.12); g.bezierCurveTo(r*.97,r*.03,r*1.09+gu,r*.14,r*1.09+gu,r*.38); g.bezierCurveTo(r*1.09+gu,r*.74,r*.6,r*.93+k,0,r*.93+k); g.bezierCurveTo(-r*.6,r*.93+k,-r*1.09-gu,r*.74,-r*1.09-gu,r*.38); g.bezierCurveTo(-r*1.09-gu,r*.14,-r*.97,r*.03,-r*.97,-r*.12); g.bezierCurveTo(-r*.97,-r*.62,-r*.62,-r*.99,0,-r*.99); g.fill();
    g.save(); g.clip(); g.globalAlpha=.16; ell(0,-r*1.0,r*.72,r*.42,CAPELLI); g.globalAlpha=.4; ell(-r*.38,-r*.6,r*.2,r*.1,'#fff'); g.globalAlpha=1; g.restore();
    // un solo ricciolo e due peletti
    g.strokeStyle=CAPELLI; g.lineCap='round'; g.lineJoin='round'; g.lineWidth=r*.075; g.beginPath(); g.moveTo(-r*.02,-r*.93); g.bezierCurveTo(-r*.24,-r*1.2,r*.02,-r*1.46,r*.2,-r*1.27); g.bezierCurveTo(r*.32,-r*1.1,r*.06,-r*1.02,r*.07,-r*1.19); g.stroke(); g.lineWidth=r*.055; g.beginPath(); g.moveTo(-r*.13,-r*.95); g.quadraticCurveTo(-r*.24,-r*1.06,-r*.36,-r*1.05); g.moveTo(r*.14,-r*.95); g.quadraticCurveTo(r*.3,-r*1.02,r*.4,-r*.96); g.stroke();
    g.globalAlpha=.55+.3*rosso; for(const d of [-1,1]) ell(d*r*.72+px*.6,r*.42+py*.4,r*.2,r*.145,rosso?'#ff5f5a':'#ff9d9d'); g.globalAlpha=1;
    // occhioni scuri, bassi e distanti
    const occ=s.occhi||'aperti', batte=occ==='aperti'&&time%3.9<.12; for(const d of [-1,1]){ const x=d*r*.43+px, y=r*.15+py; g.strokeStyle='#3b2416'; g.lineWidth=r*.07;
      if(occ==='felici'){ g.beginPath(); g.arc(x,y+r*.07,r*.15,1.1*Math.PI,1.9*Math.PI); g.stroke(); }
      else if(occ==='stretti'){ g.beginPath(); g.moveTo(x+d*r*.14,y-r*.11); g.lineTo(x-d*r*.1,y); g.lineTo(x+d*r*.14,y+r*.11); g.stroke(); }
      else if(batte){ g.beginPath(); g.moveTo(x-r*.14,y+r*.03); g.quadraticCurveTo(x,y+r*.08,x+r*.14,y+r*.03); g.stroke(); }
      else { const q=occ==='tondi'?1.18:1, ox=px*.35, oy=py*.35; ell(x+ox,y+oy,r*.165*q,r*.2*q,'#3b2416'); ell(x+ox,y+oy+r*.09*q,r*.1*q,r*.08*q,'#7a4a2c'); dot(x+ox-r*.055,y+oy-r*.08*q,r*.066*q,'#fff'); dot(x+ox+r*.06,y+oy+r*.06,r*.032,'#fff'); }
      g.strokeStyle='#c48a5c'; g.lineWidth=r*.045; const su=(m*.06+(occ==='tondi'?.09:0)+(occ==='felici'?.03:0))*r, giu=occ==='stretti'||s.bocca==='storta'?r*.06:0; g.beginPath(); g.moveTo(x-r*.09,y-r*.31-su+(d<0?0:giu)*(occ==='stretti'?1:-1)); g.quadraticCurveTo(x,y-r*.36-su,x+r*.09,y-r*.31-su+(d<0?giu:0)*(occ==='stretti'?1:-1)); g.stroke(); }
    ell(px*1.3,r*.335+py,r*.075,r*.055,ombra); g.globalAlpha=.7; dot(px*1.3-r*.02,r*.32+py,r*.02,'#fff'); g.globalAlpha=1;
    // boccuccia
    const x=px*.9, y=r*BOCCA+py*.7, scuro='#8a2436';
    if(s.bocca==='ride'||m>.06){ const f=s.bocca==='ride', k=f?.8:m, w=r*(.13+.13*k), h=r*(.05+.22*k); g.save(); g.beginPath(); if(f){ g.moveTo(x-w*1.1,y-h*.45); g.quadraticCurveTo(x,y-h*.2,x+w*1.1,y-h*.45); g.bezierCurveTo(x+w,y+h*.75,x+w*.5,y+h,x,y+h); g.bezierCurveTo(x-w*.5,y+h,x-w,y+h*.75,x-w*1.1,y-h*.45); } else g.ellipse(x,y,w,h,0,0,TAU); g.fillStyle=scuro; g.fill(); g.clip(); ell(x,y+h*.85,w*.8,h*.6,'#ff8494'); g.fillStyle='#fff'; const u=f?y-h*.42:y-h*1.02; box(x-r*.075,u,r*.07,h*.42+r*.02,r*.02); g.fill(); box(x+r*.005,u,r*.07,h*.42+r*.02,r*.02); g.fill(); g.restore(); }
    else if(s.bocca==='oh') ell(x,y,r*.075,r*.095,scuro);
    else { g.strokeStyle='#b04a48'; g.lineWidth=r*.055; g.beginPath(); if(s.bocca==='storta'){ g.moveTo(x-r*.16,y+r*.03); g.bezierCurveTo(x-r*.07,y-r*.07,x-r*.03,y+r*.06,x+r*.03,y); g.quadraticCurveTo(x+r*.09,y-r*.05,x+r*.16,y+r*.03); } else if(s.mastica){ g.moveTo(x-r*.09,y+mast*r*.02); g.quadraticCurveTo(x+mast*r*.06,y+r*.05+mast*r*.04,x+r*.09,y-mast*r*.02); } else g.arc(x,y-r*.1,r*.16,.16*Math.PI,.84*Math.PI); g.stroke(); }
  }
  function manina(x,y,r){ dot(x,y+r*.12,r,OMBRA); dot(x,y,r,PELLE); g.strokeStyle=OMBRA; g.lineWidth=r*.13; g.lineCap='round'; for(const d of [-.36,0,.36]){ g.beginPath(); g.moveTo(x+d*r,y+r*.35); g.lineTo(x+d*r,y+r*.72); g.stroke(); } }
  // verso buffo, volutamente da cartone animato
  function prot(forte){ const q=vary(); note([98*q,70*q,104*q,62*q,92*q,58*q,80*q,48*q],0,.62,.2*forte,'sawtooth'); note([49*q,38*q,52*q,33*q],0,.6,.3*forte,'square'); hiss(320,0,.5,.25*forte,.8); note([130*q,85*q],.7,.12,.16*forte,'sawtooth'); buzz([60,30,60,30,40]); }
  function risata(){ const q=vary(); [0,.13,.26,.4].forEach((t,i)=>note([620*q-i*25,880*q-i*30,660*q-i*30],t,.11,.17,'triangle')); }
  return {testa,manina,prot,risata,ell,PELLE,OMBRA,BOCCA};
})();
