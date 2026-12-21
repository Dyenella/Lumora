// Valley of Legends simulator: 3-4-4-4-3, 40 lines, clocks + coins. Usage: node vlsim5.js N [mults e.g. 1,5,10]
global.window={};const fs=require('fs');
let eng=fs.readFileSync('/home/claude/vl_engine.js','utf8').split('const vlLocked')[0];
eval(eng+';global.VLT=VLT;global.VL=VL;global.vlGrid=vlGrid;global.vlEval=vlEval;global.vlWeighted=vlWeighted;global.vlCoinFx=vlCoinFx;global.VLINES=VLINES;');
const N=+process.argv[2]||1e6,ms=(process.argv[3]||'1,2,3,4,5,6,7,8,9,10').split(',').map(Number),lb=1/VLINES.length,out=[];
for(const m of ms){VL.m=m;let bet=0,win=0,trig=0,fsWin=0,maxW=0,hits=0,fsSpins=0,coinsT=0;
  for(let i=0;i<N;i++){bet+=1;VL.fs=false;VL.fsW=[];let r=vlEval(vlGrid(),lb);win+=r.total;if(r.total>0)hits++;let tot=r.total;
    if(r.free){trig++;let f=vlWeighted(VLT.fsClock);const w=vlWeighted(VLT.wildClock);VL.fs=true;VL.fsW=w<0?[]:[w];
      while(f>0){f--;fsSpins++;const q=vlEval(vlGrid(),lb);win+=q.total;fsWin+=q.total;tot+=q.total;
        if(q.free)f+=VLT.retrigger;
        if(q.coins>=2){coinsT++;const o=vlCoinFx();if(o==='fs1')f+=1;else if(o==='fs2')f+=2;else{const left=[0,1,2].filter(x=>!VL.fsW.includes(x));VL.fsW.push(left[Math.floor(Math.random()*left.length)])}}}
      VL.fs=false;VL.fsW=[]}
    if(tot>maxW)maxW=tot}
  const rtp=win/bet;out.push({mult:'x'+m,spins:N,RTP:(rtp*100).toFixed(2)+'%',bonusShare:(fsWin/win*100).toFixed(1)+'%',trigger:'1 in '+Math.round(N/trig),avgFreeSpins:(fsSpins/trig).toFixed(2),coinFlipsPerBonus:(coinsT/trig).toFixed(2),hitRate:(hits/N*100).toFixed(1)+'%',maxWinXbet:Math.round(maxW),costFactorFor95:(rtp/0.95).toFixed(3)})}
console.log(JSON.stringify(out,null,1));
