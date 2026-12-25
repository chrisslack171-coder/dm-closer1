// node render.mjs still 0 1.5 5   -> frames/contact.png
// node render.mjs sound           -> frames/sound.wav
// node render.mjs video [from to] -> frames/00000.jpg...      node render.mjs mux -> dm-closer-promo.mp4
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{execFileSync as X}from'node:child_process';import{build}from'esbuild';
const {chromium}=createRequire(import.meta.url)('playwright'),root=import.meta.dirname,F=root+'/frames',mime={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};fs.mkdirSync(F,{recursive:true});
await build({entryPoints:[root+'/film.js'],bundle:true,format:'esm',outfile:root+'/build/film.js',logLevel:'error'});
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],p=path.join(root,u==='/'?'index.html':u);fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':mime[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
const open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.error('PAGE',e.message));await pg.goto(`http://localhost:${srv.address().port}/?capture`);await pg.waitForFunction('window.__ready',null,{timeout:30000});return{b,pg}};
const shot=async(pg,t,f)=>{await pg.evaluate(t=>renderAt(t),t);await pg.screenshot(f.endsWith('jpg')?{path:f,type:'jpeg',quality:96}:{path:f})};
const [mode,...a]=process.argv.slice(2);
if(mode==='still'){const {b,pg}=await open(),L=[];for(const t of a){const f=`${F}/still_${(+t).toFixed(3)}.png`;await shot(pg,+t,f);L.push(f)}await b.close();const n=L.length,c=Math.min(6,n);
 X('ffmpeg',['-y','-loglevel','error',...L.flatMap(f=>['-i',f]),'-filter_complex',L.map((_,i)=>`[${i}]scale=330:-1,setsar=1[a${i}]`).join(';')+';'+L.map((_,i)=>`[a${i}]`).join('')+(n>1?`xstack=inputs=${n}:fill=white:layout=${L.map((_,i)=>`${(i%c)*334}_${Math.floor(i/c)*591}`).join('|')}`:'null'),'-frames:v','1',F+'/contact.png'])}
if(mode==='sound'){const {b,pg}=await open();fs.writeFileSync(F+'/sound.wav',Buffer.from(await pg.evaluate(()=>renderSound()),'base64'));await b.close()}
if(mode==='video'){let next=+(a[0]??0);const from=next,to=+(a[1]??959),t0=Date.now();await Promise.all([...Array(+(process.env.WORKERS||4))].map(async()=>{const {b,pg}=await open();while(next<=to){const f=next++;await shot(pg,f/60,`${F}/${String(f).padStart(5,'0')}.jpg`)}await b.close()}));console.log('rendered',to-from+1,'frames in',(Date.now()-t0)/1000,'s')}
if(mode==='mux')X('ffmpeg',['-y','-loglevel','error','-framerate','60','-i',F+'/%05d.jpg','-i',F+'/sound.wav','-frames:v','960','-af','loudnorm=I=-16:TP=-2','-ar','48000','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',root+'/dm-closer-promo.mp4']);
srv.close();
