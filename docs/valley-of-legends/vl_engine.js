/* ===== Valley of Legends — functional TEST prototype. Every number below is a TEST VALUE awaiting approval. ===== */
const VLT={
  pay:[[0.0,0.0,0.0,18.777,56.349,187.826],[0.0,0.0,0.0,18.777,56.349,187.826],[0.0,0.0,0.0,23.724,70.19,235.273],[0.0,0.0,0.0,5.933,13.838,47.454],[0.0,0.0,0.0,5.933,13.838,47.454],[0.0,0.0,0.0,3.95,9.885,27.683],[0.0,0.0,0.0,3.95,9.885,27.683],[0.0,0.0,0.0,2.966,7.909,23.724],[0.0,0.0,0.0,2.966,7.909,23.724],[0.0,0.0,0.0,27.683,93.913,375.646]],
  w:[3,3,2.5,7,7,9,9,10,10],scatW:3.5,
  H:[3,4,4,4,3],scatReels:[1,2,3],   /* 18 positions; Scatter only on reels 2-4, max one per reel */
  wildReels:[1,2,3],wildChance:.14,stackChance:.45,
  mult:[[1,30],[2,22],[3,15],[4,10],[5,8],[6,5],[7,4],[8,3],[9,2],[10,1]],   /* multiplier reel: drawn every spin (value, weight) */
  scatPay:{3:2,4:10,5:50},retrigger:5,
  fsClock:[[7,30],[8,25],[9,20],[10,15],[11,10]],   /* clock 1: number of free spins (value, weight) */
  wildClock:[[0,1],[1,1],[2,1],[-1,1]],             /* clock 2: which traveller is Wild in free spins (-1 = none) */
  coinP:.03,                                        /* chance per cell of a Coin, free spins only */
  coinFx:[['fs1',45],['fs2',30],['wild',25]]        /* coin flip: +1 spin, +2 spins, extra traveller Wild */
};
const VL={mult:[0,0,0,0,0],m:1,fs:false,fsW:[]};const vlCost=()=>1;
const VLINES=[[0,1,1,1,1],[1,1,1,1,0],[1,2,2,2,2],[2,2,2,2,1],[0,0,0,0,0],[0,1,1,1,0],[1,1,1,1,1],[1,2,2,2,1],[2,2,2,2,2],[2,3,3,3,2],[0,1,2,1,0],[1,1,0,1,1],[1,2,3,2,1],[2,2,1,2,2],[0,1,1,2,2],[0,1,2,2,2],[2,2,1,1,0],[2,2,2,1,0],[0,0,0,1,1],[0,0,1,1,1],[0,1,1,2,1],[0,1,2,2,1],[1,1,0,0,0],[1,1,1,0,0],[1,1,1,2,2],[1,1,2,2,2],[1,2,1,1,0],[1,2,2,1,0],[1,2,2,3,2],[1,2,3,3,2],[2,2,1,1,1],[2,2,2,1,1],[2,3,2,2,1],[2,3,3,2,1],[0,0,0,1,0],[0,0,1,1,0],[0,1,0,0,0],[0,1,1,0,0],[1,1,1,2,1],[1,1,2,2,1]]; /* 40 fixed lines; row index within each reel's own height */
function _vlPick(sc){const w=sc?VLT.w.concat([VLT.scatW]):VLT.w;let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i===9?10:i}return 0}
function _vlMult(){return VL.m}
function vlWeighted(a){let x=Math.random()*a.reduce((t,b)=>t+b[1],0);for(const [v,w] of a){x-=w;if(x<0)return v}return a[0][0]}
const vlIsW=v=>v===9||(VL.fs&&VL.fsW.includes(v));
function vlCoinFx(){let o=vlWeighted(VLT.coinFx);if(o==='wild'&&VL.fsW.length>=3)o='fs2';return o}
function vlGrid(){
  const q=window.__lmQA&&__lmQA.next;if(q&&q.length){const x=q.shift();VL.m=x.x||1;VL.mult=[0,0,0,0,0];return x.g.map(c=>c.slice())}
  VL.m=vlWeighted(VLT.mult); /* QA harness: scripted grids for tests only */
  const g=VLT.H.map((h,c)=>{const sc=VLT.scatReels.includes(c),col=Array.from({length:h},()=>_vlPick(sc));let seen=false;return col.map(v=>{if(v!==10)return v;if(seen)return _vlPick(false);seen=true;return v})});VL.mult=[0,0,0,0,0];
  if(VL.fs)g.forEach(col=>col.forEach((v,r)=>{if(v!==10&&Math.random()<VLT.coinP)col[r]=11}));
  for(const c of VLT.wildReels){if(Math.random()<VLT.wildChance){
    if(Math.random()<VLT.stackChance)g[c]=g[c].map(()=>9);else g[c][Math.floor(Math.random()*g[c].length)]=9;
    VL.mult[c]=_vlMult()}}
  return g}
function vlEval(grid,lineBet){
  const wins=[];let total=0;
  VLINES.forEach((ln,li)=>{
    const s=ln.map((row,c)=>grid[c][row]);let base=-1;for(const v of s){if(v===10||v===11)break;if(!vlIsW(v)){base=v;break}}
    const cand=new Set();if(base>=0)cand.add(base);for(const v of s){if(!vlIsW(v))break;if(v!==9)cand.add(v)}
    let best=null,bp=0;for(const b of cand){let n=0;while(n<5&&(s[n]===b||vlIsW(s[n])))n++;const p=n>=3?VLT.pay[b][n]:0;if(p>bp){bp=p;best={sym:b,n}}}
    let wn=0;while(wn<5&&s[wn]===9)wn++;const pw=wn>=3?VLT.pay[9][wn]:0;if(pw>bp){bp=pw;best={sym:9,n:wn}}
    if(!bp)return;
    const m=VL.m;   // TEST rule: the spin's multiplier applies to every line win of that spin
    const amt=bp*lineBet*m;total+=amt;wins.push({line:li,sym:best.sym,n:best.n,amt,mult:m})});
  const sc=[];grid.forEach((col,c)=>col.forEach((v,r)=>{if(v===10)sc.push([c,r])}));const k=Math.min(sc.length,5);let free=0;
  if(k>=3){const amt=VLT.scatPay[k]*lineBet*VLINES.length;total+=amt;free=-1;wins.push({scatter:true,cells:sc,n:k,amt})}
  let coins=0;if(VL.fs)grid.forEach(col=>col.forEach(v=>{if(v===11)coins++}));
  return {total,wins,free,coins};
}
const vlLocked=()=>busy||fsLeft>0||auto>0;
function vlPanel(on){const rs=document.querySelector('#game .sr-reels');if(!rs)return;let p=rs.querySelector('.vlPanel');if(!on){p&&p.remove();return}
  if(!p){p=document.createElement('div');p.className='vlPanel';p.setAttribute('role','status');p.setAttribute('aria-label','Multiplier reel');rs.prepend(p);
    p.innerHTML=`<small>MULTI<br>PLIER</small><div class="vlMR"><div class="vlMS"><b class="mv m${VL.m}">×${VL.m}</b></div></div><em>test</em>`}
  p.classList.toggle('locked',vlLocked())}
function vlMultSpin(target,quick){ /* multiplier reel: spins with the reels and stops first, before the symbols land */
  return new Promise(res=>{
    const p=document.querySelector('.vlPanel');if(!p){res();return}
    const S=p.querySelector('.vlMS'),win=p.querySelector('.vlMR'),cur=+(S.lastElementChild&&S.lastElementChild.textContent.replace('×',''))||1;
    const N=quick?8:14,vals=[target,...Array.from({length:N},()=>1+Math.floor(Math.random()*10)),cur],n=vals.length;
    S.getAnimations().forEach(a=>a.cancel());win.classList.remove('hit');
    S.innerHTML=vals.map(v=>`<b class="mv m${v}">×${v}</b>`).join('');
    if(motionCalm()){S.innerHTML=`<b class="mv m${target}">×${target}</b>`;win.classList.add('hit');res();return}
    const p0=-(n-1)/n*100,cell=100/n,dur=quick?420:700;
    const an=S.animate([{transform:`translateY(${p0}%)`,easing:'cubic-bezier(.5,0,.6,1)'},{transform:`translateY(${cell*.14}%)`,offset:.88,easing:'ease-in-out'},{transform:'translateY(0%)'}],{duration:dur,fill:'forwards'});
    an.onfinish=()=>{an.cancel();S.innerHTML=`<b class="mv m${target}">×${target}</b>`;win.classList.add('hit');snd(target>=5?880:660,.12,'triangle',.07);if(target>=5)snd(1320,.15,'triangle',.05);res()};
  });
}
function vlBadges(grid){grid.forEach((col,c)=>{col.forEach((v,r)=>{if(!(VL.fs&&VL.fsW.includes(v)&&v!==9))return;const el=cellAt(c,r);if(!el.querySelector('.wm')){const b=document.createElement('b');b.className='wm tw';b.textContent='WILD';el.appendChild(b)}})})}
function vlClock(title,sub,segs,pick){ /* antique brass clock; sector sizes equal the real chances */
  return new Promise(res=>{
    const tot=segs.reduce((t,x)=>t+x.w,0);let a0=0;const arcs=segs.map(x=>{const a={from:a0,to:a0+x.w/tot*360};a0=a.to;return a});
    const cols=['#2fb59a','#f2b33d','#3f86c9','#e0614a','#8a63c9','#6cbf4a'],R=80,pt=(a,r)=>[100+r*Math.sin(a*Math.PI/180),100-r*Math.cos(a*Math.PI/180)].map(v=>v.toFixed(2)).join(',');
    const sect=arcs.map((a,i)=>`<path d="M100,100 L${pt(a.from,R)} A${R},${R} 0 ${a.to-a.from>180?1:0} 1 ${pt(a.to,R)} Z" fill="url(#vlS${i})" stroke="#5a3a0c" stroke-width="1.2"/>`).join('');
    const grads=arcs.map((a,i)=>`<radialGradient id="vlS${i}" cx="100" cy="100" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#fff8e6"/><stop offset=".55" stop-color="${cols[i%cols.length]}" stop-opacity=".75"/><stop offset="1" stop-color="${cols[i%cols.length]}"/></radialGradient>`).join('');
    let ticks='';for(let d=0;d<360;d+=6){const big=d%30===0;ticks+=`<line x1="${pt(d,R-1).split(',')[0]}" y1="${pt(d,R-1).split(',')[1]}" x2="${pt(d,R-(big?9:5)).split(',')[0]}" y2="${pt(d,R-(big?9:5)).split(',')[1]}" stroke="#3a2306" stroke-width="${big?1.6:.8}" stroke-linecap="round"/>`}
    let screws='';for(let d=45;d<360;d+=90)screws+=`<g transform="translate(${pt(d,92)})"><circle r="3.2" fill="url(#vlScrew)" stroke="#5a3a0c" stroke-width=".6"/><line x1="-2" y1="0" x2="2" y2="0" stroke="#5a3a0c" stroke-width=".7" transform="rotate(${d*3})"/></g>`;
    const svgc=`<svg class="vlClockSvg" viewBox="0 0 200 200" aria-hidden="true"><defs>${grads}
      <radialGradient id="vlRim" cx="80" cy="60" r="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#e2b24f"/><stop offset=".7" stop-color="#9c6a14"/><stop offset="1" stop-color="#5a3a0c"/></radialGradient>
      <linearGradient id="vlRim2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5310"/><stop offset=".5" stop-color="#f3d98f"/><stop offset="1" stop-color="#7a5310"/></linearGradient>
      <radialGradient id="vlScrew" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#8a5c12"/></radialGradient>
      <linearGradient id="vlGlass" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="vlHand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a0c"/><stop offset=".5" stop-color="#ffe7a8"/><stop offset="1" stop-color="#7a5310"/></linearGradient>
      <filter id="vlSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2.5" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".55"/></filter></defs>
      <circle cx="100" cy="100" r="99" fill="url(#vlRim)" stroke="#3a2306" stroke-width="1.5"/>
      <circle cx="100" cy="100" r="86" fill="url(#vlRim2)"/>
      <circle cx="100" cy="100" r="${R+2}" fill="#f6ecd2" stroke="#3a2306" stroke-width="1.5"/>
      ${sect}${ticks}${screws}
      <circle cx="100" cy="100" r="${R}" fill="none" stroke="#00000055" stroke-width="6" opacity=".35"/>
    </svg>`;
    const hand=`<svg class="vlHandSvg" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#vlSh)"><path d="M100,24 L106,96 Q100,104 94,96 Z" fill="url(#vlHand)" stroke="#3a2306" stroke-width="1"/><path d="M96,104 L104,104 L102,128 Q100,134 98,128 Z" fill="url(#vlHand)" stroke="#3a2306" stroke-width="1"/><circle cx="100" cy="129" r="5" fill="url(#vlHand)" stroke="#3a2306" stroke-width="1"/><circle cx="100" cy="100" r="9" fill="url(#vlRim)" stroke="#3a2306" stroke-width="1.2"/><circle cx="100" cy="100" r="3" fill="#3a2306"/></g></svg>`;
    const glass=`<svg class="vlGlassSvg" viewBox="0 0 200 200" aria-hidden="true"><path d="M30,80 A72,72 0 0 1 150,40 A90,90 0 0 0 30,80 Z" fill="url(#vlGlass)"/><ellipse cx="72" cy="58" rx="34" ry="14" fill="url(#vlGlass)" transform="rotate(-28 72 58)"/></svg>`;
    openOv(`<h2>${title}</h2><p class="vlLead">${sub}</p><div class="vlClock">${svgc}${segs.map((x,i)=>`<div class="seg" style="--a:${(arcs[i].from+arcs[i].to)/2}deg"><span>${x.img?`<img src="${x.img}" alt="">`:''}<b>${x.lab}</b></span></div>`).join('')}${hand}${glass}</div><p class="vlRes" aria-live="polite">&nbsp;</p><p class="vlTest">TEST VALUES · not approved</p>`);
    const bx=document.querySelector('#ov .box'),H=bx.querySelector('.vlHandSvg'),k=segs.findIndex(x=>x.v===pick),A=arcs[k],calm=motionCalm();
    const ang=A.from+(A.to-A.from)*(.2+Math.random()*.6),turns=calm?0:3*360,fin=turns+ang,dur=calm?500:4200,wait=calm?100:450;
    const bounds=arcs.map(a=>a.from);
    setTimeout(()=>{
      const an=H.animate([{transform:'rotate(0deg)'},{transform:`rotate(${fin+5}deg)`,offset:.9,easing:'cubic-bezier(.12,.6,.25,1)'},{transform:`rotate(${fin-1.5}deg)`,offset:.96,easing:'ease-in-out'},{transform:`rotate(${fin}deg)`}],{duration:dur,fill:'forwards',easing:'linear'});
      if(!calm){let last=-1;const t0=performance.now();const loop=()=>{const t=(performance.now()-t0)/dur;if(t>=1)return;
        const m=new DOMMatrix(getComputedStyle(H).transform),deg=((Math.atan2(m.b,m.a)*180/Math.PI)+360)%360;
        const seg=bounds.filter(b=>b<=deg).length;if(seg!==last){if(last>=0)snd(1400,.025,'square',.035);last=seg}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
      an.onfinish=()=>{bx.querySelectorAll('.seg')[k].classList.add('hit');bx.querySelector('.vlRes').innerHTML='<b>'+segs[k].lab+'</b>';chime();setTimeout(()=>{closeOv();res(pick)},calm?900:1600)};
    },wait);
  });
}
async function vlBonusStart(){
  const n=vlWeighted(VLT.fsClock),nm=M[mi].names;
  await vlClock('Free spins!','The clock decides how many free spins you win.',VLT.fsClock.map(([v,w])=>({v,w,lab:v+' spins'})),n);
  const w=vlWeighted(VLT.wildClock);
  await vlClock('Expedition Wild','The clock decides which traveller becomes Wild.',VLT.wildClock.map(([v,ww])=>({v,w:ww,lab:v<0?'No Wild':nm[v].replace('The ',''),img:v<0?'':'assets/vl-s'+v+'.webp'})),w);
  VL.fs=true;VL.fsW=w<0?[]:[w];fsLeft+=n;hud();
  await modal(n+' free spins',`<p>${w<0?'No traveller Wild this time. Eagle Wilds still count.':'<b>'+nm[w]+'</b> is Wild during your free spins.'}</p><p>The multiplier reel spins on every free spin. Land 2 or 3 Coins to flip one.</p><p class="vlTest">TEST VALUES · not approved</p>`,'Start');
}
function vlCoinFlip(n){
  return new Promise(res=>{
    const fx=vlCoinFx(),nm=M[mi].names;let lab=fx==='fs1'?'+1 free spin':fx==='fs2'?'+2 free spins':'',nw=-1;
    if(fx==='wild'){const left=[0,1,2].filter(x=>!VL.fsW.includes(x));nw=left[Math.floor(Math.random()*left.length)];lab=nm[nw].replace('The ','')+' is Wild too'}
    openOv(`<h2>${n} Coins!</h2><p class="vlLead">Pick one coin to flip.</p><div class="vlCoins">${Array.from({length:n},(_,i)=>`<button type="button" class="vlCoin" aria-label="Coin ${i+1}"><span class="vlCb"><img src="assets/vl-s11.webp" alt=""></span><span class="vlCf">${nw>=0?`<img src="assets/vl-s${nw}.webp" alt="">`:''}<b>${lab}</b></span></button>`).join('')}</div><p class="vlTest">TEST VALUES · not approved</p>`);
    const bx=document.querySelector('#ov .box');let done=false;
    bx.querySelectorAll('.vlCoin').forEach(b=>b.onclick=async()=>{if(done)return;done=true;b.classList.add('open');chime();
      bx.querySelectorAll('.vlCoin').forEach(x=>{if(x!==b)x.disabled=true});
      await sleep(motionCalm()?500:1600);closeOv();
      if(fx==='fs1')fsLeft+=1;else if(fx==='fs2')fsLeft+=2;else VL.fsW.push(nw);hud();res(fx)});
  });
}
async function vlMultDemo(){ /* shows every ×1..×10 label on our own Wild, visual only */
  if(vlLocked()){toast('Demo is available when no spin or bonus is running');return}
  const R=$('reels'),save=R.innerHTML,tb=$('testBadge'),txt=tb.textContent;busy=true;tb.classList.add('demoOn');tb.textContent='DEMO · Wild multipliers ×1–×10 · no payout';
  const m0=VL.m;
  try{for(let r=0;r<4;r++)cellAt(2,r).innerHTML='<img src="assets/vl-s9.webp" alt="" draggable="false">';
    for(let m=1;m<=10;m++){VL.m=m;VL.mult=[0,0,m,0,0];cellAt(2,1).querySelectorAll('.wm').forEach(x=>x.remove());vlBadges([[0,0,0],[0,0,0,0],[9,9,9,9],[0,0,0,0],[0,0,0]]);
      [0,2,3].forEach(r=>cellAt(2,r).querySelectorAll('.wm').forEach(x=>x.remove()));await _sl(650)}
    await _sl(600)}finally{R.innerHTML=save;tb.textContent=txt;tb.classList.remove('demoOn');busy=false;VL.mult=[0,0,0,0,0];VL.m=m0}
}
