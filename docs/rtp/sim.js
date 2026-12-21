// RTP simulator for Lumora local engines. Extracts tables straight from index.html.
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');const N=+process.argv[3]||1e6;const ONLY=process.argv[4];
const grab=(re)=>{const m=src.match(re);if(!m)throw Error('missing '+re);return eval('('+m[1]+')')};
const LINES=grab(/const LINES=(\[\[.*?\]\]);/),PAY=grab(/const PAY=(\[\[.*?\]\]);/),WEIGHTS=grab(/const WEIGHTS=(\[.*?\]);/);
const SCATPAY=grab(/const SCATPAY=(\{.*?\}),FREE=/),FREE=grab(/,FREE=(\{.*?\});/);
const CPAY=grab(/const CPAY=(\[\[.*?\]\]);/),CW=grab(/const CW=(\[.*?\]),CWT/);
const BOARD=grab(/const BOARD=(\[.*?\]);/),LAP=grab(/const LAP=(\d+)/),STAR=grab(/STAR=(\d+)/),KEY_NEED=grab(/KEY_NEED=(\d+)/);
const VAULTS=grab(/const VAULTS=(\[.*?\]);/),VAULT_E=grab(/const VAULT_E=([0-9.]+)/),VFACT=grab(/VFACT=(\[.*?\]);/);
const TULIP=grab(/name:'Tulip Fields'[\s\S]*?eng:(\{pay:\[\[[\s\S]*?\]\],w:\[.*?\],wild:\d+,scat:\d+\})/);
const tm=src.match(/const testEng=\(\)=>\{const t=M\[2\]\.eng;return(\{.*?\})\};/);
const TEST={pay:[...TULIP.pay.slice(0,9),TULIP.pay[10]],w:[...TULIP.w.slice(0,9),TULIP.w[10],TULIP.w[11]],wild:9,scat:10};
const ovr=src.match(/const TEST_PAY_SCALE=([0-9.]+)/);if(ovr)TEST.pay=TEST.pay.map(r=>r.map(x=>x*+ovr[1]));
const STD={pay:PAY,w:WEIGHTS,wild:6,scat:7};
function picker(w){const t=w.reduce((a,b)=>a+b,0);return()=>{let x=Math.random()*t;for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return 0}}
function classic(E,n){const pick=picker(E.w),lb=1/LINES.length;let bet=0,win=0,fsW=0,trig=0,hits=0,mx=0;
  const ev=g=>{let t=0,free=0;LINES.forEach(ln=>{const s=ln.map((r,c)=>g[c][r]);let base=-1;for(const v of s){if(v===E.scat)break;if(v!==E.wild){base=v;break}}
    let wn=0;while(wn<5&&s[wn]===E.wild)wn++;let k=0;if(base>=0){while(k<5&&(s[k]===base||s[k]===E.wild))k++}
    const pb=base>=0&&k>=3?E.pay[base][k]:0,pw=wn>=3?E.pay[E.wild][wn]:0;t+=Math.max(pb,pw)*lb});
    let sc=0;g.forEach(c=>c.forEach(v=>{if(v===E.scat)sc++}));sc=Math.min(sc,5);if(sc>=3){t+=SCATPAY[sc];free=FREE[sc]}return{t,free}};
  const grid=()=>[0,1,2,3,4].map(()=>[pick(),pick(),pick()]);
  for(let i=0;i<n;i++){bet++;let r=ev(grid()),tot=r.t;if(r.t>0)hits++;if(r.free){trig++;let f=r.free;while(f>0){f--;const q=ev(grid());tot+=q.t*2;fsW+=q.t*2;f+=q.free}}win+=tot;if(tot>mx)mx=tot}
  return{rtp:win/bet,fs:fsW/win,trig:n/trig,hit:hits/n,max:mx}}
function candy(n){const pick=picker(CW),CL=LINES.slice(0,9),lb=1/9;let bet=0,win=0,base=0,trailW=0,vaultW=0,potW=0,hits=0,pos=0,keys=0,trig=0;
  const vault=()=>{const v=VAULTS.slice();let own=v[Math.floor(Math.random()*v.length)];const nB=[1,1,2,2,3,4][Math.floor(Math.random()*6)];let mult=1,fin=1;
    for(let b=0;b<nB;b++){const t=Math.floor(Math.random()*4);if(t===1)mult*=2;else if(t===2)fin*=3}return VAULT_E*own*mult*fin}; // strategy: always keep own vault (offers are <= mean)
  for(let i=0;i<n;i++){bet++;const g=[0,1,2,3,4].map(()=>[pick(),pick(),pick()]);let t=0,tc=0,jp=false;
    CL.forEach(ln=>{const s=ln.map((r,c)=>g[c][r]);let b0=-1;for(const v of s){if(v===8)break;if(v!==7){b0=v;break}}let wn=0;while(wn<5&&s[wn]===7)wn++;let k=0;if(b0>=0){while(k<5&&(s[k]===b0||s[k]===7))k++}
      if(b0===6&&k===5){jp=true;return}const pb=b0>=0&&k>=3?CPAY[b0][k]:0,pw=wn>=3?CPAY[7][wn]:0;t+=Math.max(pb,pw)*lb});
    g.forEach(c=>c.forEach(v=>{if(v===8)tc++}));base+=t;let tot=t;
    if(tc>=3){trig++;const d=1+Math.floor(Math.random()*6);let w=0;for(let k=0;k<d;k++){pos=(pos+1)%24;if(pos===0)w+=LAP}const f=BOARD[pos];w+=f==='S'?0:f==='X'?STAR*3:f;trailW+=w;tot+=w}
    const x=Math.random();keys+=x<.02?2:x<.08?1:0;if(keys>=KEY_NEED){keys-=KEY_NEED;const w=vault();vaultW+=w;tot+=w}
    potW+=.03; // pot funded with 3% of every bet and paid out over time (seed excluded)
    if(tot>0)hits++;win+=tot}
  win+=potW;return{rtp:win/bet,base:base/bet,trail:trailW/bet,vault:vaultW/bet,pot:potW/bet,trig:n/trig,hit:hits/n}}
const out={};
if(!ONLY||ONLY==='std')out['Cosmic Voyage / Neon Fruit (classic)']=classic(STD,N);
if(!ONLY||ONLY==='tulip')out['Tulip Fields']=classic(TULIP,N);
if(!ONLY||ONLY==='test')out['Test rooms 1-20 (shared engine)']=classic(TEST,N);
if(!ONLY||ONLY==='candy')out['Candy Works']=candy(N);
const fmt=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='trig'?'1 in '+Math.round(v):k==='max'?Math.round(v)+'x':(v*100).toFixed(2)+'%']));
for(const k in out)console.log(k.padEnd(40),JSON.stringify(fmt(out[k])));
