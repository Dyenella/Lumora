/* ===== Valley of Legends — functional TEST prototype. Every number below is a TEST VALUE awaiting approval. ===== */
const VLT={
  pay:[[0.0,0.0,0.0,39.06,117.19,390.64],[0.0,0.0,0.0,39.06,117.19,390.64],[0.0,0.0,0.0,49.34,145.98,489.33],[0.0,0.0,0.0,12.34,28.78,98.69],[0.0,0.0,0.0,12.34,28.78,98.69],[0.0,0.0,0.0,8.22,20.56,57.57],[0.0,0.0,0.0,8.22,20.56,57.57],[0.0,0.0,0.0,6.17,16.45,49.34],[0.0,0.0,0.0,6.17,16.45,49.34],[0.0,0.0,0.0,57.57,195.32,781.28]],
  w:[3,3,2.5,7,7,9,9,10,10],scatW:1.7,
  wildReels:[1,2,3],wildChance:.14,stackChance:.45,
  mult:[[1,30],[2,25],[3,15],[4,10],[5,8],[6,5],[7,3],[8,2],[9,1],[10,1]],
  ranges:[{lab:'×1–2',cost:1,v:[[1,60],[2,40]]},{lab:'×2–4',cost:1.74,v:[[2,50],[3,30],[4,20]]},{lab:'×3–6',cost:2.5,v:[[3,40],[4,28],[5,20],[6,12]]},{lab:'×4–10',cost:3.58,v:[[4,30],[5,22],[6,16],[7,12],[8,9],[9,6],[10,5]]}],
  scatPay:{3:2,4:10,5:50},retrigger:5,
  crew:{photographer:{n:0,name:'The Photographer',fs:10,minMult:2,txt:'10 free spins · every Wild is at least ×2'},
        archaeologist:{n:1,name:'The Archaeologist',fs:8,wildBoost:2,txt:'8 free spins · Wilds land twice as often'},
        guide:{n:2,name:'The Mountain Guide',fs:12,txt:'12 free spins · the longest expedition'}}
};
const VL={mult:[0,0,0,0,0],perk:null,range:0};
const _vlw=()=>VLT.w.concat([VLT.scatW]),_vlwt=()=>_vlw().reduce((a,b)=>a+b,0);
function _vlPick(){let x=Math.random()*_vlwt();const w=_vlw();for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i===9?10:i}return 0}
function _vlMult(){const T=(VLT.ranges[VL.range]||VLT.ranges[0]).v,t=T.reduce((a,b)=>a+b[1],0);let x=Math.random()*t;for(const [m,w] of T){x-=w;if(x<0)return m}return T[0][0]}
function vlGrid(){
  const q=window.__lmQA&&__lmQA.next;if(q&&q.length){const x=q.shift();VL.mult=x.m.slice();return x.g.map(c=>c.slice())} /* QA harness: scripted grids for tests only */
  const p=VL.perk&&VLT.crew[VL.perk]||{},g=[0,1,2,3,4].map(()=>[_vlPick(),_vlPick(),_vlPick()]);VL.mult=[0,0,0,0,0];
  for(const c of VLT.wildReels){if(Math.random()<VLT.wildChance*(p.wildBoost||1)){
    if(Math.random()<VLT.stackChance)g[c]=[9,9,9];else g[c][Math.floor(Math.random()*3)]=9;
    VL.mult[c]=Math.max(p.minMult||1,_vlMult())}}
  return g}
function vlEval(grid,lineBet){
  const wins=[];let total=0;
  LINES.forEach((ln,li)=>{
    const s=ln.map((row,c)=>grid[c][row]);let base=-1;for(const v of s){if(v===10)break;if(v!==9){base=v;break}}
    let wn=0;while(wn<5&&s[wn]===9)wn++;let n=0;if(base>=0){while(n<5&&(s[n]===base||s[n]===9))n++}
    const pb=base>=0&&n>=3?VLT.pay[base][n]:0,pw=wn>=3?VLT.pay[9][wn]:0;if(!pb&&!pw)return;
    const best=pb>=pw?{sym:base,n}:{sym:9,n:wn};
    let m=1;for(let c=0;c<best.n;c++)if(s[c]===9)m=Math.max(m,VL.mult[c]||1);   // TEST rule: highest Wild multiplier on the line applies
    const amt=Math.max(pb,pw)*lineBet*m;total+=amt;wins.push({line:li,sym:best.sym,n:best.n,amt,mult:m})});
  const sc=[];grid.forEach((col,c)=>col.forEach((v,r)=>{if(v===10)sc.push([c,r])}));const k=Math.min(sc.length,5);let free=0;
  if(k>=3){const amt=VLT.scatPay[k]*lineBet*LINES.length;total+=amt;free=-1;wins.push({scatter:true,cells:sc,n:k,amt})}
  return {total,wins,free};
}
const vlLocked=()=>busy||fsLeft>0||auto>0;
function vlPanel(on){const rs=document.querySelector('#game .sr-reels');if(!rs)return;let p=rs.querySelector('.vlPanel');if(!on){p&&p.remove();return}
  if(!p){p=document.createElement('div');p.className='vlPanel';p.setAttribute('role','radiogroup');p.setAttribute('aria-label','Wild multiplier range');rs.prepend(p)}
  p.innerHTML='<small>WILD<br>RANGE</small>'+VLT.ranges.map((r,i)=>`<button type="button" role="radio" aria-checked="${i===VL.range}" class="${i===VL.range?'on':''}" data-r="${i}">${r.lab}<i>${r.cost===1?'1× bet':r.cost+'× bet'}</i></button>`).join('')+'<em>test</em>';
  p.onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;if(vlLocked()){toast('Range is locked during a spin or bonus');return}VL.range=+b.dataset.r;snd(660);vlPanel(true);hud()};
  p.classList.toggle('locked',vlLocked())}
function vlBadges(grid){grid.forEach((col,c)=>{if(!VL.mult[c])return;col.forEach((v,r)=>{if(v!==9)return;const el=cellAt(c,r);if(!el.querySelector('.wm')){const b=document.createElement('b');b.className='wm'+(VL.mult[c]>=5?' hi':'');b.textContent='×'+VL.mult[c];el.appendChild(b)}})})}
function vlCrew(){
  return new Promise(res=>{
    const keys=Object.keys(VLT.crew).sort(()=>Math.random()-.5);
    openOv(`<h2>Expedition Crew</h2><p class="vlLead">Choose a traveller to lead your free spins.</p><div class="vlCrew">${keys.map((k,i)=>`<button class="vlCard" data-k="${k}" aria-label="Traveller ${i+1}"><span class="vlBack"><img src="assets/vl-s11.webp" alt=""></span><span class="vlFace"><img src="assets/vl-s${VLT.crew[k].n}.webp" alt=""><b>${VLT.crew[k].name}</b><small>${VLT.crew[k].txt}</small></span></button>`).join('')}</div><p class="vlTest">TEST VALUES · not approved</p>`);
    const box=document.querySelector('#ov .box');let done=false;
    box.querySelectorAll('.vlCard').forEach(b=>b.onclick=async()=>{if(done)return;done=true;b.classList.add('open');chime();
      await sleep(400);box.querySelectorAll('.vlCard').forEach(x=>x.classList.add('open'));await sleep(1400);
      const k=b.dataset.k;closeOv();res(k)});
  });
}
async function vlMultDemo(){ /* shows every ×1..×10 label on our own Wild, visual only */
  if(vlLocked()){toast('Demo is available when no spin or bonus is running');return}
  const R=$('reels'),save=R.innerHTML,tb=$('testBadge'),txt=tb.textContent;busy=true;tb.classList.add('demoOn');tb.textContent='DEMO · Wild multipliers ×1–×10 · no payout';
  try{for(let r=0;r<3;r++)cellAt(2,r).innerHTML='<img src="assets/vl-s9.webp" alt="" draggable="false">';
    for(let m=1;m<=10;m++){VL.mult=[0,0,m,0,0];cellAt(2,1).querySelectorAll('.wm').forEach(x=>x.remove());vlBadges([[0,0,0],[0,0,0],[9,9,9],[0,0,0],[0,0,0]]);
      [0,2].forEach(r=>cellAt(2,r).querySelectorAll('.wm').forEach(x=>x.remove()));await _sl(650)}
    await _sl(600)}finally{R.innerHTML=save;tb.textContent=txt;tb.classList.remove('demoOn');busy=false;VL.mult=[0,0,0,0,0]}
}
