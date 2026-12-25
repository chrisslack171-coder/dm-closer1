import * as T3 from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {claude,grok,EYE,DEPTH} from './characters.js';
import {drawFeed,W,H,PX,CARD_A,CARD_B,CARD_H} from './feed.js';
import {pose,lid,look,blush,heart,camera,roomOn,landings,rng,ss,clamp,T,FPS,FRAMES,DUR} from './timeline.js';
const R=new T3.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920);R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;document.body.append(R.domElement);
const env=new T3.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const G=T3.Group,V=T3.Vector3,Col=T3.Color,M=T3.Mesh;
/* ---------- room (own scene, own lights). Built upright, screen at origin, then laid into feed space ---------- */
const RS=new T3.Scene();RS.background=new Col('#3b3768');const room=new G();room.rotation.x=-Math.PI/2;RS.add(room);
const std=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.75,...o}),glow=(c)=>new T3.MeshBasicMaterial({color:c});
const box=(w,h,d,x,y,z,m,r=.35)=>{const b=new M(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),typeof m==='string'?std(m):m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;room.add(b);return b};
{const cream='#efe3cf',lav='#a493dc',peri='#7e86cf';
 for(let i=0;i<8;i++)for(let j=0;j<11;j++){const q=rng(i*31+j*7)();box(9.8,9.8,2,(i-3.5)*10,(j-4.7)*10,-12,new Col(peri).multiplyScalar(.93+.12*q).getStyle(),.25)}
 box(90,3,30,0,-28.5,3,lav);box(90,1,30.4,0,-30.6,3,cream);box(3.5,24,3,-22,-43,8,cream);box(3.5,24,3,22,-43,8,cream);
 box(27,45.4,2,0,0,-1.45,cream,.8);box(4,5,2,0,-24.5,-3,cream);box(14,1,9,0,-26.6,-1,cream);
 const halo=document.createElement('canvas');halo.width=halo.height=256;const h=halo.getContext('2d'),gr=h.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'rgba(120,70,210,.55)');gr.addColorStop(1,'rgba(150,100,255,0)');h.fillStyle=gr;h.fillRect(0,0,256,256);
 const hm=new M(new T3.PlaneGeometry(62,82),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(halo),transparent:true,blending:T3.AdditiveBlending,depthWrite:false}));hm.position.z=-10.8;room.add(hm);
 // window onto a night city
 box(17,30,1.500,22.5,24,-10.8,cream);const sky=new M(new T3.PlaneGeometry(14.5,27.5),glow('#3a2a78'));sky.position.set(22.5,24,-9.95);room.add(sky);
 const r=rng(42);for(let i=0;i<9;i++){const bh=6+r()*13,bx=16+i*1.62;const b=new M(new T3.PlaneGeometry(1.5,bh),glow(['#1f1850','#2a2064','#181243'][i%3]));b.position.set(bx,10.4+bh/2,-9.9);room.add(b);
  for(let k=0;k<bh*1.2;k++)if(r()>.45){const w=new M(new T3.PlaneGeometry(.34,.38),glow(r()>.3?'#ffd58a':'#c9a2ff'));w.position.set(bx+(k%2?-.35:.35),11+Math.floor(k/2)*1.500,-9.85);if(w.position.y<10.2+bh)room.add(w)}}
 const moon=new M(new T3.CircleGeometry(1.7,24),glow('#ffeecb'));moon.position.set(20,33.500,-9.9);room.add(moon);box(.7,28,.8,22.5,24,-9.7,cream);box(15,.7,.8,22.5,24,-9.7,cream);
 // two framed pictures: PLACEHOLDER art until ref/ arrives
 [[29,['#f0a7b8','#8f7ae0','#4a3f96']],[12,['#8fd0c4','#6f8fe0','#3d3f8c']]].forEach(([y,c])=>{box(12,13,1.200,-20.5,y,-10.4,cream);c.forEach((k,i)=>{const p=new M(new T3.PlaneGeometry(9.6,3.6),glow(k));p.position.set(-20.5,y+3.55-i*3.55,-9.75);room.add(p)})});
 // jointed lamp
 box(6,1,6,-21,-26.5,6,cream);const a1=box(.9,13,.9,-22.5,-20.5,6,cream);a1.rotation.z=.25;const a2=box(.9,11,.9,-21,-10,6,cream);a2.rotation.z=-.5;box(1.800,1.800,1.800,-23.8,-14.4,6,lav);const hd=box(6,3.500,5,-17.3,-6.2,6,'#f5b7c6',.6);hd.rotation.z=-.45;const bulb=new M(new RoundedBoxGeometry(4.200,.7,3.800,2,.3),glow('#ffe2a6'));bulb.position.set(-18.1,-8,6);bulb.rotation.z=-.45;room.add(bulb);
 const lp=new T3.PointLight('#ffc078',420,60,1.7);lp.position.set(-17.5,-11,9);room.add(lp);
 // keyboard, mug, plant
 for(let j=0;j<3;j++)for(let i=0;i<11;i++)box(1.35,.8,1.35,(i-5)*1.500,-26.5,9+j*1.500,(i*3+j)%7?cream:'#f5b7c6',.2);
 box(4.200,4.600,4.200,15.500,-24.6,8,'#f5b7c6',.7);box(5,4.500,5,22.5,-24.7,3,cream,.6);const q=rng(9);for(let i=0;i<26;i++)box(2,2,2,22.5+(q()-.5)*7,-21+q()*9,3+(q()-.5)*5,['#5fae8b','#77c49a','#4a9077'][i%3],.25);
 RS.add(new T3.HemisphereLight('#8f8ce0','#3a2d66',.75));const pl=new T3.PointLight('#9a6bff',420,90,1.6);pl.position.set(0,6,14);room.add(pl);
 const dl=new T3.DirectionalLight('#c7c4ff',.35);dl.position.set(-20,70,-40);RS.add(dl)}
/* ---------- feed set ---------- */
const S=new T3.Scene();S.environment=env;S.environmentIntensity=.13;S.add(new T3.HemisphereLight('#ffffff','#b9b2d8',1.25));
const key=new T3.DirectionalLight('#ffffff',2.0);key.position.set(-22,26,34);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:100});key.shadow.normalBias=.03;S.add(key);
const rim=new T3.DirectionalLight('#a98bff',1.300);rim.position.set(12,14,-30);S.add(rim);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),tex=new T3.CanvasTexture(cv);tex.colorSpace=T3.SRGBColorSpace;tex.anisotropy=8;
const fm=new T3.MeshBasicMaterial({map:tex,toneMapped:false});
function strip(y0,y1,nx=1,nz=1){const geo=new T3.PlaneGeometry(24,(y1-y0)/PX,nx,nz),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-(y1-(y1-y0)*uv.getY(i))/H);geo.rotateX(-Math.PI/2);const m=new M(geo,fm);m.position.z=((y0+y1)/2-H/2)/PX;S.add(m);return m}
strip(600,3000);const ext=[strip(0,600),strip(3000,3600)];
const cards=[CARD_A,CARD_B].map(y=>{const top=strip(y,y+CARD_H,72,40);top.userData.base=top.geometry.attributes.position.array.slice();const side=new M(new T3.BoxGeometry(24,1,CARD_H/PX),glow('#2F3336'));side.position.z=top.position.z;S.add(side);return{top,side}});
// glass tiles that dissolve
const gl=new T3.InstancedMesh(new T3.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:'#b9b4ff',transparent:true,opacity:.035,depthWrite:false}),16*28);gl.frustumCulled=false;S.add(gl);
// voxel dust in the night haze
const dust=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:'#8f86d8'}),90);dust.frustumCulled=false;S.add(dust);
const bg=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,'#2b2560');q.addColorStop(.5,'#4a3f92');q.addColorStop(1,'#1f1a48');x.fillStyle=q;x.fillRect(0,0,4,256);const k=new T3.CanvasTexture(c);k.colorSpace=T3.SRGBColorSpace;return k})();
const geo=new RoundedBoxGeometry(.985,.985,.985,2,.07),gloss=()=>new T3.MeshPhysicalMaterial({roughness:.42,clearcoat:.22,clearcoatRoughness:.25,specularIntensity:.35});
function inst(cells,color,ox=0,oy=0){const m=new T3.InstancedMesh(geo,gloss(),cells.length);cells.forEach((v,i)=>{m.setMatrixAt(i,new T3.Matrix4().makeTranslation(v.x-9.5-ox,12.5-v.y-oy,v.z-2.5));m.setColorAt(i,new Col(color))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
function build(d,armY){const root=new G(),flip=new G();root.add(flip);const body=inst(d.body,d.color);flip.add(body);
 const arms=[['armL',-1],['armR',1]].map(([k,s])=>{const xs=d[k].map(v=>v.x),ox=(s<0?Math.max(...xs)+.5:Math.min(...xs)-.5)-9.5,p=new G();p.position.set(ox,armY,0);p.add(inst(d[k],d.color,ox,armY));flip.add(p);return{p,s}});
 const eyes=d.eyes.map(c=>{const ym=c.reduce((a,v)=>a+12.5-v[1],0)/c.length,p=new G();p.position.set(0,ym,.12);p.add(inst(c.map(([x,y])=>({x,y,z:DEPTH-1})),EYE,0,ym));flip.add(p);return p});
 const cheeks=d.cheeks.map(([x,y])=>d.body.findIndex(v=>v.x===x&&v.y===y&&v.z===DEPTH-1));S.add(root);return{root,flip,body,arms,eyes,cheeks,color:new Col(d.color)}}
const A={claude:build(claude(),7),grok:build(grok(),5)},SC=.38;
const HM=['.##.##.','#######','#######','.#####.','..###..','...#...'],hc=HM.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[0,1].map(z=>({x,y,z})):[]));
const hearts={};for(const k in A){const m=new T3.InstancedMesh(geo,gloss(),hc.length);hc.forEach((v,i)=>{m.setMatrixAt(i,new T3.Matrix4().makeTranslation(v.x-3,2.5-v.y,v.z-.5));m.setColorAt(i,new Col('#F91880'))});m.frustumCulled=false;S.add(m);hearts[k]=m}
const bursts=[...landings.map(l=>({...l,n:10,y:.8})),{t:T.hit,x:0,z:0,y:3,p:2.2,n:46}],NS=bursts.reduce((a,b)=>a+b.n,0);
const sp=new T3.InstancedMesh(new T3.BoxGeometry(.3,.3,.3),new T3.MeshBasicMaterial(),NS);sp.frustumCulled=false;S.add(sp);
{let i=0;bursts.forEach(b=>{for(let k=0;k<b.n;k++)sp.setColorAt(i++,new Col(['#D97757','#EDEDED','#1D9BF0'][k%3]))})}
const cam=new T3.PerspectiveCamera(40,1080/1920,1,400),m4=new T3.Matrix4(),q0=new T3.Quaternion(),pink=new Col('#F0668F'),tmp=new Col();
const CH=.7;
/** Pure: every object state below is recomputed from t alone. */
export function renderAt(t){
 drawFeed(g,t);tex.needsUpdate=true;const on=roomOn(t),lift=CH*ss(1.65,2.0,t)*(1-ss(16.5,16.9,t));
 ext[0].visible=false;ext[1].visible=!on;dust.visible=!on;
 const dent=(x,z)=>{let y=0;for(const l of landings){const a=t-l.t;if(a<0)continue;const d=((x-l.x)**2+(z-l.z)**2)/(2.4*l.p+1.2);if(d<8)y-=l.p*.6*Math.exp(-d)*(.25+.75*Math.exp(-1.6*a)*Math.cos(9*a))*Math.exp(-.35*a)}return y};
 cards.forEach(({top,side})=>{top.visible=side.visible=lift>.01;const p=top.geometry.attributes.position,b=top.userData.base;for(let i=0;i<p.count;i++)p.array[i*3+1]=Math.max(-lift+.03,dent(b[i*3],b[i*3+2]+top.position.z));p.needsUpdate=true;top.position.y=lift;side.scale.y=Math.max(.01,lift-.5);side.position.y=(lift-.5)/2});
 gl.material.opacity=.035+.3*ss(1.52,1.64,t)*(1-ss(1.9,2.1,t)); // glass catches light as it breaks
 {const r=rng(7);for(let i=0;i<448;i++){const d=r()*.35,s=1-ss(T.dissolve+d-.05,T.dissolve+d+.12,t);const back=ss(17+d*.5,17.2+d*.5,t),k=Math.max(s,back);gl.setMatrixAt(i,m4.compose(new V((i%16-7.5)*1.5,.9+(1-k)*3,(Math.floor(i/16)-13.5)*1.5),q0,new V(k,k,k)))}gl.instanceMatrix.needsUpdate=true}
 {const r=rng(77);for(let i=0;i<90;i++){const s=r()>.5?1:-1,k=.25+r()*.7;dust.setMatrixAt(i,m4.compose(new V(s*(15+r()*26),-8+r()*22+Math.sin(t*.8+i)*.6,-45+r()*70),q0,new V(k,k,k)))}dust.instanceMatrix.needsUpdate=true}
 for(const who in A){const a=A[who],p=pose(who,t);a.root.visible=p.sc>0;if(!a.root.visible)continue;const s=Math.max(.001,p.sc)*SC,w=1/Math.sqrt(p.sq);
  a.root.position.set(p.x,p.y+lift+Math.max(-.6,dent(p.x,p.z)*.8)+Math.abs(Math.sin(p.rx))*3*SC,p.z);a.root.rotation.set(0,p.ry,0);a.flip.rotation.set(p.rx,0,p.rz);a.root.scale.set(s*w,s*p.sq,s*w);
  a.arms.forEach(({p:q,s:sg})=>q.rotation.z=sg*p.arm*1.1);const l=lid(who,t),[lx]=look(who,t);a.eyes.forEach(e=>{e.scale.y=l;e.position.x=lx});
  const b=blush(t);a.cheeks.forEach(i=>a.body.setColorAt(i,tmp.copy(a.color).lerp(pink,b)));a.body.instanceColor.needsUpdate=true}
 for(const k in hearts){const h=heart(k,t);hearts[k].visible=!!h;if(h){hearts[k].position.set(h.p[0],h.p[1]+lift,h.p[2]);hearts[k].rotation.x=h.rx;hearts[k].scale.setScalar(.3*h.s)}}
 {let i=0;const r=rng(1234);for(const b of bursts)for(let k=0;k<b.n;k++){const a=t-b.t,an=r()*6.283,v=(3+r()*6)*b.p,vy=(6+r()*7)*Math.sqrt(b.p),y=b.y+vy*a-15*a*a,z=a>0&&a<.95&&y>.1?1-a/.95:0;sp.setMatrixAt(i++,m4.compose(new V(b.x+Math.cos(an)*v*a,y+lift,b.z+Math.sin(an)*v*a),q0,new V(z,z,z)))}sp.instanceMatrix.needsUpdate=true}
 const c=camera(t);cam.position.set(...c.pos);cam.up.set(0,c.up,-(1-c.up)).normalize();cam.lookAt(...c.look);
 S.background=on?null:bg;R.clear();if(on)R.render(RS,cam);R.render(S,cam);
}
await document.fonts.ready;
const u=new URLSearchParams(location.search);Object.assign(window,{renderAt,FPS,FRAMES});
if(u.has('t'))renderAt(+u.get('t'));else if(!u.has('capture')){const s=performance.now();(function loop(){renderAt((performance.now()-s)/1000%DUR);requestAnimationFrame(loop)})()}
window.__ready=true;
