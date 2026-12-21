// Per-spin win distribution (win / bet, bonus included) for AI-player spins on the server. Output: 10000 sorted samples per engine.
const fs=require('fs');const src=fs.readFileSync('/home/claude/tulip-spins.html','utf8');const N=+process.argv[2]||1e6;
const grab=(re)=>{const m=src.match(re);if(!m)throw Error('missing '+re);return eval('('+m[1]+')')};
const LINES=grab(/const LINES=(\[\[.*?\]\]);/),SCATPAY=grab(/const SCATPAY=(\{.*?\}),FREE=/),FREE=grab(/,FREE=(\{.*?\});/);
const TULIP=grab(/name:'Tulip Fields'[\s\S]*?eng:(\{pay:\[\[[\s\S]*?\]\],w:\[.*?\],wild:\d+,scat:\d+\})/);
const E={pay:[...TULIP.pay.slice(0,9),TULIP.pay[10]],w:[...TULIP.w.slice(0,9),TULIP.w[10],TULIP.w[11]],wild:9,scat:10};
const sc=+src.match(/const TEST_PAY_SCALE=([0-9.]+)/)[1];E.pay=E.pay.map(r=>r.map(x=>x*sc));
const t=E.w.reduce((a,b)=>a+b,0),pick=()=>{let x=Math.random()*t;for(let i=0;i<E.w.length;i++){x-=E.w[i];if(x<0)return i}return 0},lb=1/LINES.length;
const ev=g=>{let s=0,free=0;LINES.forEach(ln=>{const q=ln.map((r,c)=>g[c][r]);let base=-1;for(const v of q){if(v===E.scat)break;if(v!==E.wild){base=v;break}}
  let wn=0;while(wn<5&&q[wn]===E.wild)wn++;let k=0;if(base>=0){while(k<5&&(q[k]===base||q[k]===E.wild))k++}
  s+=Math.max(base>=0&&k>=3?E.pay[base][k]:0,wn>=3?E.pay[E.wild][wn]:0)*lb});
  let n=0;g.forEach(c=>c.forEach(v=>{if(v===E.scat)n++}));n=Math.min(n,5);if(n>=3){s+=SCATPAY[n];free=FREE[n]}return{s,free}};
const grid=()=>[0,1,2,3,4].map(()=>[pick(),pick(),pick()]);
function testSpin(){let r=ev(grid()),tot=r.s;if(r.free){let f=r.free;while(f>0){f--;const q=ev(grid());tot+=q.s*2;f+=q.free}}return tot}
global.window={};let eng=fs.readFileSync('/home/claude/vl_engine.js','utf8').split('const vlLocked')[0];
eval(eng+';global.VLT=VLT;global.VL=VL;global.vlGrid=vlGrid;global.vlEval=vlEval;global.vlWeighted=vlWeighted;global.vlCoinFx=vlCoinFx;global.VLINES=VLINES;');
function vlSpin(){VL.fs=false;VL.fsW=[];const lb=1/VLINES.length;let r=vlEval(vlGrid(),lb),tot=r.total;
  if(r.free){let f=vlWeighted(VLT.fsClock);const w=vlWeighted(VLT.wildClock);VL.fs=true;VL.fsW=w<0?[]:[w];
    while(f>0){f--;const q=vlEval(vlGrid(),lb);tot+=q.total;if(q.free)f+=VLT.retrigger;if(q.coins>=2){const o=vlCoinFx();if(o==='fs1')f+=1;else if(o==='fs2')f+=2;else{const l=[0,1,2].filter(x=>!VL.fsW.includes(x));VL.fsW.push(l[Math.floor(Math.random()*l.length)])}}}
    VL.fs=false;VL.fsW=[]}return tot}
const out={};
for(const [k,fn] of [['test',testSpin],['vl',vlSpin]]){const a=new Float64Array(N);for(let i=0;i<N;i++)a[i]=fn();a.sort();
  const B=10000,q=[];for(let b=0;b<B;b++){let s=0;const lo=Math.floor(b*N/B),hi=Math.floor((b+1)*N/B);for(let i=lo;i<hi;i++)s+=a[i];q.push(+(s/(hi-lo)).toFixed(4))} // bucket means keep the mean exact
  const mean=q.reduce((x,y)=>x+y,0)/B;out[k]={mean:+mean.toFixed(4),zero:+(q.filter(x=>x===0).length/B).toFixed(3),max:q[B-1],q}}
fs.writeFileSync('/home/claude/rtp/ai-dist.json',JSON.stringify(out));for(const k in out)console.log(k,out[k].mean,out[k].zero,out[k].max);
