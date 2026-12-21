// Port of lumora_spin_core (read-only analysis): spinner return from lines + scatter; extras reported separately.
const W=[22,20,18,16,12,10,8,6,4,3,3],WT=122,PAY=[8,26,82,9,30,103,15,41,144,18,51,175,26,72,257,36,103,360,51,175,515,87,257,875,175,515,1750,340,1000,3400,0,0,0,226,668,0];
const LN=[1,1,1,1,1,0,0,0,0,0,2,2,2,2,2,0,1,2,1,0,2,1,0,1,2,0,0,1,2,2,2,2,1,0,0,1,0,0,0,1,1,2,2,2,1,1,0,1,2,1];
const N=+process.argv[2]||2e6,SCAT=+process.argv[3]||1;let bet=0,lines=0,scat=0,share=0,jph=0,k6=0,hits=0;
const pick=()=>{let x=Math.random()*WT;for(let c=1;c<=11;c++){x-=W[c-1];if(x<0)return c===11?11:c-1}return 9};
for(let s=0;s<N;s++){bet++;const g=[];let k=0;for(let i=0;i<15;i++){if(Math.random()<.041){g.push(10);k++}else g.push(pick())}
  if(k>=6){k6++;}const kk=Math.min(k,5);let lw=0;
  for(let i=0;i<10;i++){let base=-1;for(let c=0;c<5;c++){const v=g[c*3+LN[i*5+c]];if(v===10)break;if(v!==9){base=v;break}}
    let wn=0;while(wn<5&&g[wn*3+LN[i*5+wn]]===9)wn++;let n=0;if(base>=0){while(n<5&&(g[n*3+LN[i*5+n]]===base||g[n*3+LN[i*5+n]]===9))n++}
    if(base===11&&n===5)jph++;
    const pb=base>=0&&n>=3?PAY[base*3+n-3]:0,pw=wn>=3?PAY[27+wn-3]:0;lw+=Math.max(pb,pw)/10}
  lines+=lw;let sc=0;if(kk>=3){sc=({3:5,4:25,5:100})[kk]*SCAT;scat+=sc;share+=sc*.2}if(lw+sc>0)hits++}
console.log(JSON.stringify({spins:N,spinnerRTP:((lines+scat)/bet*100).toFixed(2)+'%',lines:(lines/bet*100).toFixed(2)+'%',scatter:(scat/bet*100).toFixed(2)+'%',shareToEachOtherPlayer:(share/bet*100).toFixed(2)+'%',jackpotContribution:'1.00% (paid out over time, scaled by bet/maxbet)',sixPlusScatterSpins:'1 in '+Math.round(N/Math.max(1,k6)),hit:(hits/N*100).toFixed(1)+'%'}));
