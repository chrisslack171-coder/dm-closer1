// The whole film as pure functions of t (seconds). Nothing here remembers a previous frame.
export const FPS=60,DUR=18,FRAMES=FPS*DUR;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u;
export const ss=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
export function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const T={dissolve:1.6,race:1.75,avatar:2.4,pop:3.6,fight:5,grab:7.8,release:8.7,charge:9.2,hit:9.8,flat:10.4,sit:11.55,shrug:12.55,pull:13.95,swap:15.1,out:16};
const AV={claude:[-10,-11.7],grok:[-10,1.96]};
// hops: [takeoff, landing, x, z, height]
export const hops={
 claude:[[3.6,4.1,-4.5,-4,5],[4.98,5.4,-.3,1.4,3],[5.45,5.85,-4.7,-2.4,2.4],[5.9,6.3,-5,3.5,2.6],[6.35,6.75,-.5,-1.3,3],[6.8,7.2,-2.9,0,2.2],[13.2,13.7,-5.2,-2.4,3],[14.5,14.95,-3.3,3,2.6]],
 grok:  [[3.6,4.1, 4.5, 4,5],[4.98,5.4,5.2,3.6,2.4],[5.45,5.85, .9,-1.0,3],[5.9,6.3, 5,-3.5,2.6],[6.35,6.75,5.0,-3.1,2.4],[6.8,7.2,2.9,0,2.2],[13.2,13.7,2.6,10.9,3],[14.5,14.95,3.3,3,2.6]]};
export const landings=['claude','grok'].flatMap(who=>hops[who].map(([,t,x,z])=>({t,x,z,who,p:t>5&&t<8?1:.55})).concat({t:T.flat,x:who==='claude'?-5:5,z:0,who,p:1.2}));
export const blinks={claude:[2.55,4.5,12.3,15.85],grok:[2.55,4.5,12.3,15.85]};
export function pose(who,t){
 const sg=who==='claude'?-1:1;let [x,z]=AV[who],y=0,sc=0,rx=0,ry=0,rz=0,sq=1,arm=0;
 for(const [a,b,hx,hz,h] of hops[who]){
  if(t<a)break;
  if(t<b){const u=(t-a)/(b-a);x=lerp(x,hx,u);z=lerp(z,hz,u);y=4*h*u*(1-u);sq=1+.16*Math.sin(Math.PI*u);arm=Math.sin(Math.PI*u);break}
  x=hx;z=hz;const q=t-b;sq=1-.27*Math.exp(-8*q)*Math.cos(17*q);
 }
 sc=t<3.6?0:ss(3.6,3.95,t);
 if(t>4.1&&t<7.8)ry=-sg*.45;                                  // face each other
 if(t>=4.1&&t<4.98)y+=Math.abs(Math.sin((t-4.1)*9))*.25*ss(4.35,4.6,t);
 if(t>=7.55&&t<T.grab)arm=ss(7.55,T.grab,t)*.35;
 if(t>=T.grab&&t<T.release){const a=2*Math.PI*ss(T.grab,T.release,t);x=sg*2.9*Math.cos(a);z=sg*2.9*Math.sin(a);ry=-a-sg*.25*(1-ss(7.8,8,t));arm=.35;y=.5*Math.sin(Math.PI*ss(7.8,8.7,t))}
 if(t>=T.release&&t<T.charge){const q=t-T.release,u=1-Math.exp(-6*q);x=sg*lerp(2.9,6.3,u);z=0;rz=.3*Math.sin(q*15)*Math.exp(-1.5*q);ry=.5*Math.sin(q*11)*Math.exp(-2*q)}
 if(t>=T.charge&&t<T.hit){const w=ss(9.2,9.45,t),u=clamp((t-9.45)/(T.hit-9.45));x=sg*(lerp(6.25,6.8,w)-(6.8-2.5)*u*u);z=0;ry=-sg*.75*w;rz=sg*(.22*w-.5*u*(1-u*.3));sq=1-.16*w*(1-u)}
 if(t>=T.hit&&t<T.sit){const u=clamp((t-T.hit)/(T.flat-T.hit)),q=t-T.flat;x=sg*lerp(2.5,5,u);z=0;y=4*3.2*u*(1-u);rx=-Math.PI/2*ss(0,1,u);ry=-sg*.75*(1-u);sq=u<1?1-.3*Math.exp(-14*(t-T.hit)):1;if(q>0)y+=.5*Math.abs(Math.sin(q*14))*Math.exp(-9*q);arm=.2}
 if(t>=T.sit&&t<13.2){const q=t-T.sit;x=sg*5;z=0;rx=-Math.PI/2*(1-ss(0,.28,q))+.14*Math.exp(-5*q)*Math.sin(q*14);
  sq=1+.055*Math.sin(q*13)*ss(.25,.4,q)*(1-ss(.9,1.1,q));const s=ss(T.shrug,12.8,t)*(1-ss(13,13.2,t));arm=s*.95;rz=sg*.12*s;ry=-sg*.35*s}
 if(t>=13.7&&t<14.5){const u=ss(13.85,14.05,t)*(1-ss(14.12,14.35,t));ry=who==='claude'?.7:-.7;rz=(who==='claude'?1:-1)*.28*u;arm=ss(13.85,14.3,t)*.9}
 if(t>=14.5){arm=.9;ry=-sg*.45}
 if(t>=T.swap){const q=t-T.swap;arm=.9;rz=sg*.07*Math.sin(q*6)*ss(.4,.7,q)}
 if(t>=16){rx=-Math.PI/2*ss(16,16.95,t);ry*=1-ss(16,16.95,t);z+=2.4*ss(16,16.95,t)} // lie back so faces stay toward the retreating camera
 return{x,y,z,sc,rx,ry,rz,sq,arm};
}
export const lid=(who,t)=>{if(t>=T.flat-.15&&t<T.sit+.1)return .3;let v=1;for(const b of blinks[who])v=Math.min(v,clamp(Math.abs(t-b-.08)/.08,.12,1));return v};
export const look=(who,t)=>who==='claude'?[ss(4.1,4.4,t)*(1-ss(9.8,9.9,t))+ss(14.95,15.1,t),0]:[-ss(4.1,4.4,t)*(1-ss(9.8,9.9,t))-ss(14.95,15.1,t),0];
export const blush=t=>ss(15.35,15.7,t);
// like counters: race with crossings, then equal; every landing kicks both
export function likes(who,t){const s=who==='claude'?1:-1,u=ss(T.race,2.4,t);let n=18000+t*40+4000*u;
 if(t>T.race&&t<2.4)n+=s*150*Math.sin((t-T.race)/(2.4-T.race)*Math.PI*4)*Math.sin(Math.PI*(t-T.race)/(2.4-T.race));
 for(const l of landings)if(l.who===who&&t>=l.t)n+=137*(1-Math.exp(-9*(t-l.t)));
 return Math.floor(n)+(t>=T.pull?1:0)}
export function heart(who,t){if(t<T.pull)return null;
 const b=who==='claude'?[-1.15,.2,-2.4]:[-1.15,.2,11.3],s=ss(T.pull,14.35,t),H=w=>{const p=pose(w,t);const k=ss(16,16.95,t);return[p.x,p.y+lerp(6.6,1.2,k),p.z+.2-6.6*k]};
 const own=H(who),oth=H(who==='claude'?'grok':'claude');let p=b.map((v,i)=>lerp(v,own[i],s));p[1]+=1.2*Math.sin(Math.PI*s);
 const u=ss(T.swap,15.5,t);if(u>0){p=own.map((v,i)=>lerp(v,oth[i],u));p[1]+=Math.sin(Math.PI*u)*(who==='claude'?2:.5);p[2]+=Math.sin(Math.PI*u)*(who==='claude'?-1.2:1.2)}
 return{p,rx:-Math.PI/2*ss(16,16.95,t),s:.4+.6*s+.08*Math.sin(t*10)*ss(15.4,15.6,t)}}
// camera: t, px,py,pz, lx,ly,lz  (feed is the ground plane, +y comes out of the screen)
const K=[[0,0,132,0.02,0,0,0],[1.6,0,48,0.02,0,0,0],[2.05,0,40,9,-1,0,4.4],[2.45,-7.4,25,3,-7.3,0,-4.6],[3.35,-7.6,24.5,3.4,-7.4,0,-4.7],[3.75,-4.5,32,27,-4.2,1,-2],[4.1,-2.19,27.9,39.45,0.7,1.6,-1],[5.0,-7.77,23.08,40.45,0.9,1.6,0],[6.3,8.68,22.72,42.65,-1.4,1.6,0],[7.6,2.58,14.83,33.54,0,2.1,0],[8.7,-4.9,20.53,45.1,0,2.1,0],[9.5,0.0,11.73,48.04,0,3.1,0],[10.0,0.0,12.39,40.42,0,3.1,0],[10.8,0.0,31.3,37.26,0,1.1,0],[11.5,0.0,30.32,36.27,0,1.1,0],[12.6,-3.92,16.62,44.12,0,2.4,0],[13.7,5.88,27.39,41.25,0,1.6,3.5],[14.5,4.9,24.46,41.25,0,2.1,3.5],[15.3,-1.96,14.67,37.31,0,3.4,3],[16,0.0,15.65,37.31,0,3.4,3],[16.4,0,33,30,0,1,1.5],[16.95,0,48,0.8,0,0,0],[18,0,132,0.02,0,0,0]];
const sl=K[0].slice(1).map((_,c)=>K.map((k,i)=>{if(!i||i===K.length-1)return 0;const h0=k[0]-K[i-1][0],h1=K[i+1][0]-k[0],d0=(k[c+1]-K[i-1][c+1])/h0,d1=(K[i+1][c+1]-k[c+1])/h1;return d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)}));
export function camera(t){let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
 const v=sl.map((m,c)=>(1+2*u)*(1-u)**2*a[c+1]+u*(1-u)**2*h*m[i]+u*u*(3-2*u)*b[c+1]+u*u*(u-1)*h*m[i+1]);
 if(t>=T.hit){const q=t-T.hit,e=.7*Math.exp(-7*q);v[0]+=e*Math.sin(q*70);v[1]+=e*Math.cos(q*83)}
 return{pos:v.slice(0,3),look:v.slice(3),up:ss(2.4,3.6,t)*(1-ss(16,16.4,t))}}
export const roomOn=t=>t<1.62||t>16.93;
export const scroll=t=>(1-Math.pow(clamp(t/1.6),1)*(2-clamp(t/1.6)))*770*5;
