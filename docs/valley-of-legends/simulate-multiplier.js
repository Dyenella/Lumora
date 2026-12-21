global.window={};const fs=require('fs');const src=fs.readFileSync('/home/claude/tulip-spins.html','utf8');
const LINES=eval(src.match(/const LINES=(\[\[.*?\]\]);/)[1]);
let eng=fs.readFileSync('/home/claude/vl_engine.js','utf8');eng=eng.split('const vlLocked')[0];
eval(eng+';global.VLT=VLT;global.VL=VL;global.vlGrid=vlGrid;global.vlEval=vlEval;');
const N=+process.argv[2]||2e6,lb=1/LINES.length,out=[];
for(let R=0;R<10;R++){VL.m=R+1;let bet=0,win=0,trig=0,fsWin=0,maxW=0,hits=0;
for(let i=0;i<N;i++){bet+=1;VL.perk=null;let g=vlGrid(),r=vlEval(g,lb);win+=r.total;if(r.total>0)hits++;let tot=r.total;
  if(r.free){trig++;const ks=Object.keys(VLT.crew);VL.perk=ks[Math.floor(Math.random()*3)];let f=VLT.crew[VL.perk].fs;
    while(f>0){f--;g=vlGrid();const q=vlEval(g,lb);win+=q.total;fsWin+=q.total;tot+=q.total;if(q.free)f+=VLT.retrigger}}
  if(tot>maxW)maxW=tot}
const rtp=win/bet;out.push({mult:'x'+(R+1),spins:N,RTP:(rtp*100).toFixed(2)+'%',trigger:'1 in '+Math.round(N/trig),hitRate:(hits/N*100).toFixed(1)+'%',maxWinXbet:Math.round(maxW),costFactorFor95:(rtp/0.95).toFixed(2)})}
console.log(JSON.stringify(out,null,1));
