/* ===== Valley of Legends — functional TEST prototype. Every number below is a TEST VALUE awaiting approval. ===== */
const VLT={
  pay:[[0.0,0.0,0.0,57.86,173.63,578.76],[0.0,0.0,0.0,57.86,173.63,578.76],[0.0,0.0,0.0,73.1,216.28,724.96],[0.0,0.0,0.0,18.28,42.64,146.22],[0.0,0.0,0.0,18.28,42.64,146.22],[0.0,0.0,0.0,12.17,30.46,85.3],[0.0,0.0,0.0,12.17,30.46,85.3],[0.0,0.0,0.0,9.14,24.37,73.1],[0.0,0.0,0.0,9.14,24.37,73.1],[0.0,0.0,0.0,85.3,289.38,1157.5]],
  w:[3,3,2.5,7,7,9,9,10,10],scatW:3.5,
  H:[3,4,4,4,3],scatReels:[1,2,3],   /* 18 positions; Scatter only on reels 2-4, max one per reel */
  wildReels:[1,2,3],wildChance:.14,stackChance:.45,
  mult:[[1,30],[2,25],[3,15],[4,10],[5,8],[6,5],[7,3],[8,2],[9,1],[10,1]],
  mcost:[1,1.74,2.49,3.23,3.97,4.71,5.45,6.2,6.94,7.68], /* cost per spin for chosen multiplier ×1..×10 (filled from simulation) */
  scatPay:{3:2,4:10,5:50},retrigger:5,
  fsClock:[[7,30],[8,25],[9,20],[10,15],[11,10]],   /* clock 1: number of free spins (value, weight) */
  wildClock:[[0,1],[1,1],[2,1],[-1,1]],             /* clock 2: which traveller is Wild in free spins (-1 = none) */
  coinP:.03,                                        /* chance per cell of a Coin, free spins only */
  coinFx:[['fs1',45],['fs2',30],['wild',25]]        /* coin flip: +1 spin, +2 spins, extra traveller Wild */
};
const VL={mult:[0,0,0,0,0],m:1,fs:false,fsW:[]};const vlCost=()=>VLT.mcost[VL.m-1];
const VLINES=[[0,1,1,1,1],[1,1,1,1,0],[1,2,2,2,2],[2,2,2,2,1],[0,0,0,0,0],[0,1,1,1,0],[1,1,1,1,1],[1,2,2,2,1],[2,2,2,2,2],[2,3,3,3,2],[0,1,2,1,0],[1,1,0,1,1],[1,2,3,2,1],[2,2,1,2,2],[0,1,1,2,2],[0,1,2,2,2],[2,2,1,1,0],[2,2,2,1,0],[0,0,0,1,1],[0,0,1,1,1],[0,1,1,2,1],[0,1,2,2,1],[1,1,0,0,0],[1,1,1,0,0],[1,1,1,2,2],[1,1,2,2,2],[1,2,1,1,0],[1,2,2,1,0],[1,2,2,3,2],[1,2,3,3,2],[2,2,1,1,1],[2,2,2,1,1],[2,3,2,2,1],[2,3,3,2,1],[0,0,0,1,0],[0,0,1,1,0],[0,1,0,0,0],[0,1,1,0,0],[1,1,1,2,1],[1,1,2,2,1]]; /* 40 fixed lines; row index within each reel's own height */
function _vlPick(sc){const w=sc?VLT.w.concat([VLT.scatW]):VLT.w;let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i===9?10:i}return 0}
function _vlMult(){return VL.m}
function vlWeighted(a){let x=Math.random()*a.reduce((t,b)=>t+b[1],0);for(const [v,w] of a){x-=w;if(x<0)return v}return a[0][0]}
const vlIsW=v=>v===9||(VL.fs&&VL.fsW.includes(v));
function vlCoinFx(){let o=vlWeighted(VLT.coinFx);if(o==='wild'&&VL.fsW.length>=3)o='fs2';return o}
function vlGrid(){
  const q=window.__lmQA&&__lmQA.next;if(q&&q.length){const x=q.shift();VL.mult=x.m.slice();return x.g.map(c=>c.slice())} /* QA harness: scripted grids for tests only */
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
    let m=1;for(let c=0;c<best.n;c++)if(vlIsW(s[c]))m=VL.m;   // TEST rule: any Wild (Eagle or traveller) in the win applies your chosen multiplier
    const amt=bp*lineBet*m;total+=amt;wins.push({line:li,sym:best.sym,n:best.n,amt,mult:m})});
  const sc=[];grid.forEach((col,c)=>col.forEach((v,r)=>{if(v===10)sc.push([c,r])}));const k=Math.min(sc.length,5);let free=0;
  if(k>=3){const amt=VLT.scatPay[k]*lineBet*VLINES.length;total+=amt;free=-1;wins.push({scatter:true,cells:sc,n:k,amt})}
  let coins=0;if(VL.fs)grid.forEach(col=>col.forEach(v=>{if(v===11)coins++}));
  return {total,wins,free,coins};
}
const vlLocked=()=>busy||fsLeft>0||auto>0;
function vlPanel(on){const rs=document.querySelector('#game .sr-reels');if(!rs)return;let p=rs.querySelector('.vlPanel');if(!on){p&&p.remove();return}
  if(!p){p=document.createElement('div');p.className='vlPanel';p.setAttribute('role','group');p.setAttribute('aria-label','Wild multiplier');rs.prepend(p)}
  p.innerHTML=`<small>WILD<br>MULTIPLIER</small><button type="button" class="up" aria-label="Higher multiplier" ${VL.m>=10?'disabled':''}>▲</button><b class="val" aria-live="polite">×${VL.m}</b><i class="cost">${vlCost()===1?'1× bet':vlCost()+'× bet'}</i><button type="button" class="dn" aria-label="Lower multiplier" ${VL.m<=1?'disabled':''}>▼</button><em>test</em>`;
  p.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(vlLocked()){toast('Multiplier is locked during a spin or bonus');return}VL.m=Math.max(1,Math.min(10,VL.m+(b.classList.contains('up')?1:-1)));snd(600+VL.m*30);vlPanel(true);hud()};
  p.classList.toggle('locked',vlLocked())}
function vlBadges(grid){grid.forEach((col,c)=>{col.forEach((v,r)=>{if(!(v===9&&VL.mult[c])&&!(VL.fs&&VL.fsW.includes(v)))return;const el=cellAt(c,r);if(!el.querySelector('.wm')){const b=document.createElement('b');b.className='wm'+(VL.m>=5?' hi':'')+(v!==9?' tw':'');b.textContent=(v!==9?'WILD ':'')+'×'+VL.m;el.appendChild(b)}})})}
function vlClock(title,sub,segs,pick){ /* auto-spinning clock; arcs are proportional to the real chances */
  return new Promise(res=>{
    const tot=segs.reduce((t,x)=>t+x.w,0);let a0=0;const arcs=segs.map(x=>{const a={from:a0,to:a0+x.w/tot*360};a0=a.to;return a});
    const cols=['#1d6b5f','#a87a1e','#2b5c8a','#8a3b2b','#5b4a8a','#3f7a35'],grad=arcs.map((a,i)=>`${cols[i%cols.length]} ${a.from}deg ${a.to}deg`).join(',');
    openOv(`<h2>${title}</h2><p class="vlLead">${sub}</p><div class="vlClock" style="--g:conic-gradient(${grad})"><div class="face"></div>${segs.map((x,i)=>`<div class="seg" style="--a:${(arcs[i].from+arcs[i].to)/2}deg"><span>${x.img?`<img src="${x.img}" alt="">`:''}<b>${x.lab}</b></span></div>`).join('')}<div class="hand"></div><div class="hub"></div></div><p class="vlRes" aria-live="polite">&nbsp;</p><p class="vlTest">TEST VALUES · not approved</p>`);
    const bx=document.querySelector('#ov .box'),hand=bx.querySelector('.hand'),k=segs.findIndex(x=>x.v===pick),A=arcs[k],calm=motionCalm();
    const ang=A.from+(A.to-A.from)*(.2+Math.random()*.6),dur=calm?600:2800,wait=calm?100:500,t0=Date.now()+wait;
    hand.style.transition=`transform ${dur}ms cubic-bezier(.15,.75,.2,1)`;
    const tick=()=>{const t=Date.now()-t0;if(!calm&&t<dur*.85){snd(900,.03,'square',.02);setTimeout(tick,110+t/10)}};
    setTimeout(()=>{hand.style.transform=`translateX(-50%) rotate(${(calm?0:1440)+ang}deg)`;tick()},wait);
    setTimeout(()=>{bx.querySelectorAll('.seg')[k].classList.add('hit');bx.querySelector('.vlRes').innerHTML='<b>'+segs[k].lab+'</b>';chime();
      setTimeout(()=>{closeOv();res(pick)},calm?900:1500)},wait+dur+100);
  });
}
async function vlBonusStart(){
  const n=vlWeighted(VLT.fsClock),nm=M[mi].names;
  await vlClock('Free spins!','The clock decides how many free spins you win.',VLT.fsClock.map(([v,w])=>({v,w,lab:v+' spins'})),n);
  const w=vlWeighted(VLT.wildClock);
  await vlClock('Expedition Wild','The clock decides which traveller becomes Wild.',VLT.wildClock.map(([v,ww])=>({v,w:ww,lab:v<0?'No Wild':nm[v].replace('The ',''),img:v<0?'':'assets/vl-s'+v+'.webp'})),w);
  VL.fs=true;VL.fsW=w<0?[]:[w];fsLeft+=n;hud();
  await modal(n+' free spins',`<p>${w<0?'No traveller Wild this time. Eagle Wilds still count.':'<b>'+nm[w]+'</b> is Wild during your free spins.'}</p><p>Every Wild uses your multiplier <b>×${VL.m}</b>. Land 2 or 3 Coins to flip one.</p><p class="vlTest">TEST VALUES · not approved</p>`,'Start');
}
function vlCoinFlip(n){
  return new Promise(res=>{
    const fx=vlCoinFx(),nm=M[mi].names;let lab=fx==='fs1'?'+1 free spin':fx==='fs2'?'+2 free spins':'',nw=-1;
    if(fx==='wild'){const left=[0,1,2].filter(x=>!VL.fsW.includes(x));nw=left[Math.floor(Math.random()*left.length)];lab=nm[nw].replace('The ','')+' is Wild too'}
    openOv(`<h2>${n} Coins!</h2><p class="vlLead">Pick one coin to flip.</p><div class="vlCoins">${Array.from({length:n},(_,i)=>`<button type="button" class="vlCoin" aria-label="Coin ${i+1}"><span class="cb"><img src="assets/vl-s11.webp" alt=""></span><span class="cf">${nw>=0?`<img src="assets/vl-s${nw}.webp" alt="">`:''}<b>${lab}</b></span></button>`).join('')}</div><p class="vlTest">TEST VALUES · not approved</p>`);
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
