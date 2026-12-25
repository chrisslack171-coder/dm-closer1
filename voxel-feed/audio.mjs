// Soundtrack synthesised from the same event times as the picture. 138 BPM.
import fs from 'node:fs';import {T,hops,landings,rng,DUR} from './timeline.js';
const SR=48000,N=SR*DUR,L=new Float64Array(N),R=new Float64Array(N),B=60/138,noise=rng(5);
const add=(t,d,f,g=.2,pan=0)=>{const s=Math.round(t*SR);for(let i=0;i<d*SR&&s+i<N;i++){const v=f(i/SR)*g;L[s+i]+=v*(1-pan*.5);R[s+i]+=v*(1+pan*.5)}};
const sin=x=>Math.sin(2*Math.PI*x),hz=m=>440*2**((m-69)/12);
const pluck=(t,m,g,p=0,d=.5)=>add(t,d,a=>(sin(hz(m)*a)+.35*sin(2*hz(m)*a)+.12*sin(3*hz(m)*a))*Math.exp(-7*a)*Math.min(1,a*400)*Math.min(1,(d-a)*50),g,p);
const thump=(t,g,p=0)=>add(t,.35,a=>sin(55*a+9*(1-Math.exp(-14*a)))*Math.exp(-11*a),g,p);
const hiss=(t,d,g,k,p=0)=>{let y=0;add(t,d,a=>{const n=noise()*2-1;y+=(n-y)*.35;return(n-y)*Math.exp(-k*a)},g,p)};
const chords=[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,65]];
for(let b=0;b*B<DUR-.05;b++){const t=b*B,c=chords[Math.floor(b/4)%4],held=t>T.hit-.01&&t<T.sit;       // music drops out for the comic pause
 if(held)continue;const act=t>T.pop&&t<T.hit;pluck(t,c[b%4]+12,.07,b%2?.6:-.6);pluck(t+B/2,c[(b*3+2)%4]+12,.045,b%2?-.6:.6);if(b%4===0)c.forEach(m=>pluck(t,m,.05,0,1.5));
 if(b%2===0)pluck(t,c[0]-12,.14,0,.6);if(act||t<1.6||t>12.5){if(b%2===0)thump(t,.22);else hiss(t,.12,.06,30)}hiss(t+B/2,.04,.025,80)}
for(let i=0;i<26;i++){const t=T.race+.65*i/26;pluck(t,79+(i%5)*2+Math.floor(i/6),.045,i%2?.8:-.8,.08)}
hiss(T.dissolve,.45,.12,6);
for(const t of[2.55,4.5])pluck(t,91,.06,0,.1);
for(const w of['claude','grok'])for(const [a,b] of hops[w])add(a,b-a,q=>sin(260*q+420*q*q/(b-a))*Math.sin(Math.PI*q/(b-a)),.035,w==='claude'?-.7:.7);
for(const l of landings){thump(l.t,.22*l.p,l.who==='claude'?-.5:.5);pluck(l.t,l.who==='claude'?72:76,.07,l.who==='claude'?-.6:.6,.2)}
add(T.grab,.9,q=>sin(300*q+260*(1-Math.cos(Math.PI*q/.9))*.35)*Math.sin(Math.PI*q/.9),.05);
thump(T.hit,.75);hiss(T.hit,.5,.4,9);add(T.hit,.5,a=>sin(190*a*(1-.5*a))*Math.exp(-7*a),.3);
for(const q of[0,.24,.48,.72])hiss(T.sit+.3+q,.14,.06,12);
[76,79,84].forEach((m,i)=>pluck(T.pull+i*.07,m,.1,0,.5));[76,79,83,88].forEach((m,i)=>pluck(T.swap+.4+i*.08,m,.11,0,.9));
const buf=Buffer.alloc(44+N*4);buf.write('RIFF',0);buf.writeUInt32LE(36+N*4,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/(SR*.35));buf.writeInt16LE(Math.round(Math.tanh(L[i]*1.1)*f*32000),44+i*4);buf.writeInt16LE(Math.round(Math.tanh(R[i]*1.1)*f*32000),46+i*4)}
fs.writeFileSync(import.meta.dirname+'/frames/sound.wav',buf);
