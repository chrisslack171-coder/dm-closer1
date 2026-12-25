// The feed as a 2D drawing of time t. Parody copy; not real posts.
import {likes,scroll,T,ss,lid,landings,rng} from './timeline.js';
export const W=1350,H=3600,PX=56.25,CARD_A=1040,CARD_B=1810,CARD_H=750;
const C={line:'#2F3336',text:'#E7E9EA',mut:'#71767B',acc:'#1D9BF0',like:'#F91880'};
const fill=[['Night Owl','Still up. Still scrolling.','Somebody take my phone.'],['Desk Plant','Day 212 of being watered','only when a render finishes.'],['Second Monitor','I hold one chat window','and I take it seriously.'],['Coffee Mug','I was full an hour ago.','We do not talk about it.'],['Tab Forty One','You said you would read me','later. It is later.'],['Desk Lamp','I have seen every draft.','The first one was fine.']];
const hue=['#7A78C9','#5FA58C','#C98AB8','#B98B5E','#6A9BD1','#D0B46A'];
const I={reply:'M4 11a8 7.5 0 0 1 8-7.5h1a7.5 7.5 0 0 1 2 14.7L10 21v-3a7 7 0 0 1-6-7z',repost:'M3 8l4-4 4 4M7 4v11a3 3 0 0 0 3 3h3M21 16l-4 4-4-4M17 20V9a3 3 0 0 0-3-3h-3',
 like:'M12 20.5C5 16 3 12.5 3 9.3A4.7 4.7 0 0 1 12 7a4.7 4.700 0 0 1 9 2.300C21 12.500 19 16 12 20.500z',views:'M4 20v-6M9.300 20V4M14.600 20v-9M20 20V8',save:'M6 3.500h12v17l-6-4.500-6 4.500z',share:'M12 15V3.500M7.500 8L12 3.500 16.500 8M4 14v6h16v-6'};
const big=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(1)+'K':n.toLocaleString('en-US');
export function drawFeed(g,t){
 const F=(w,s)=>g.font=`${w} ${s}px Inter,"Helvetica Neue",Arial,sans-serif`;
 g.fillStyle='#000000';g.fillRect(0,0,W,H);g.textAlign='left';
 function post(y,name,lines,col,who,seed){
  if(y>H||y+770<0)return;const r=rng(seed*97+5);
  if(who){const ax=112,ay=y+100,out=ss(3.6,3.7,t),R=66;g.save();g.beginPath();g.arc(ax,ay,R,0,7);g.fillStyle='#16181C';g.fill();g.lineWidth=4;g.strokeStyle=C.line;g.stroke();g.clip();
   if(out<1){g.globalAlpha=1-out;const l=lid(who,t),sl=ss(2.75,3.15,t)*13*(who==='claude'?1:-1),e=(ex,rows)=>rows.forEach(([dx,dy,w,h])=>{const cy=4;g.fillRect(ax+ex+dx,ay+cy+sl+dy*l,w,h*l)});
    if(who==='claude'){g.fillStyle='#D97757';g.fillRect(ax-42,ay-30,84,60);g.fillRect(ax-60,ay,18,12);g.fillRect(ax+42,ay,18,12);[-36,-18,6,24].forEach(x=>g.fillRect(ax+x,ay+30,12,18));g.fillStyle='#0F0F0F';e(-24,[[0,-12,12,20]]);e(12,[[0,-12,12,20]])}
    else{g.fillStyle='#EDEDED';g.beginPath();g.ellipse(ax,ay,46,40,0,0,7);g.fill();g.fillStyle='#0F0F0F';for(const x of[-24,6])e(x,[[6,-14,12,14],[0,0,12,14]])}}
   g.restore()}
  else{g.fillStyle=col;g.beginPath();g.arc(112,y+100,60,0,7);g.fill()}
  g.fillStyle=C.text;F(700,48);g.fillText(name,205,y+92);const nw=g.measureText(name).width;g.fillStyle=C.mut;F(400,42);g.fillText(who?'@parody · 1h':'@sample · '+(1+Math.floor(r()*9))+'h',205+nw+18,y+92);
  g.fillStyle=C.text;F(400,66);lines.forEach((l,i)=>g.fillText(l,205,y+215+i*92));
  const n=who?[3800+t*9,6100+t*14,likes(who,t),2.2e6+t*9e3]:[r()*400,r()*900,r()*9000,r()*2e5];
  ['reply','repost','like','views','save','share'].forEach((k,j)=>{const x=[205,390,582,850,1125,1225][j],iy=y+592,on=k==='like'&&who&&t>=T.pull;
   g.save();g.translate(x,iy);g.scale(2.4,2.4);g.lineWidth=1.6;g.lineCap=g.lineJoin='round';g.strokeStyle=on?C.like:C.mut;const p=new Path2D(I[k]);if(on){g.fillStyle=C.like;g.fill(p)}g.stroke(p);g.restore();
   if(j<4){const race=k==='like'&&who;g.fillStyle=on?C.like:race?C.text:C.mut;F(race?600:400,race?46:40);g.fillText(race?n[j].toLocaleString('en-US'):big(Math.floor(n[j])),x+68,iy+46)}});
  g.fillStyle=C.line;g.fillRect(0,y+757,W,4);
 }
 const o=scroll(t);
 for(let k=-8;k<=4;k++){if(k===0||k===1)continue;const i=((k%6)+6)%6,f=fill[i];post(CARD_A+k*770+o,f[0],[f[1],f[2]],hue[i],null,k+20)}
 post(CARD_A+o,'Claude (parody)',['I read the whole thread.','Then I read it again.'],'', 'claude',1);
 post(CARD_B+o,'Grok (parody)',['I also read the whole thread.','I have jokes about it.'],'','grok',2);
 g.fillStyle='#000000';g.fillRect(0,600,W,120);g.fillStyle=C.text;F(700,44);g.textAlign='center';g.fillText('For you',W*.27,672);g.fillStyle=C.mut;F(500,44);g.fillText('Following',W*.73,672);g.fillStyle=C.acc;g.fillRect(W*.27-80,704,160,9);g.fillStyle=C.line;g.fillRect(0,716,W,4);
 for(const l of landings){const a=t-l.t;if(a<0||a>2)continue;const cx=l.x*PX+W/2,cy=l.z*PX+H/2;g.lineWidth=6;g.strokeStyle=C.acc;g.globalAlpha=Math.exp(-3.2*a)*.9;const s=70+230*l.p*(1-Math.exp(-6*a));g.strokeRect(cx-s,cy-s,2*s,2*s);g.globalAlpha=1}
}
