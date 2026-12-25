// still 1.6 3.6 9.8   -> frames/still_*.png + contact.png      video [from to] -> frames/00000.jpg... then mux
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {execFileSync as X} from 'node:child_process';
const {chromium}=createRequire(import.meta.url)('playwright'),root=import.meta.dirname,mime={'.html':'text/html','.js':'text/javascript'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],p=path.join(root,u==='/'?'index.html':u);fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':mime[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
const open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.error(e.message));await pg.goto(`http://localhost:${srv.address().port}/?capture`);await pg.waitForFunction('window.__ready',null,{timeout:60000});return{b,pg}};
const shot=async(pg,t,file)=>{const jpg=file.endsWith('jpg'),d=await pg.evaluate(([t,j])=>{renderAt(t);return document.querySelector('canvas').toDataURL(j?'image/jpeg':'image/png',.96)},[t,jpg]);fs.writeFileSync(file,Buffer.from(d.split(',')[1],'base64'))};
fs.mkdirSync(root+'/frames',{recursive:true});const [mode,...a]=process.argv.slice(2);
if(mode==='still'){const {b,pg}=await open(),fs_=[];for(const t of a){const f=`${root}/frames/still_${(+t).toFixed(3)}.png`;await shot(pg,+t,f);fs_.push(f)}await b.close();
 const n=fs_.length,c=Math.min(6,n);X('ffmpeg',['-y','-loglevel','error',...fs_.flatMap(f=>['-i',f]),'-filter_complex',fs_.map((_,i)=>`[${i}]scale=330:-1,setsar=1[a${i}]`).join(';')+';'+fs_.map((_,i)=>`[a${i}]`).join('')+(n>1?`xstack=inputs=${n}:fill=white:layout=${fs_.map((_,i)=>`${(i%c)*334}_${Math.floor(i/c)*591}`).join('|')}`:'null'),'-frames:v','1',root+'/frames/contact.png'])}
if(mode==='video'){const FR=1080,from=+(a[0]??0),to=+(a[1]??FR-1),N=+(process.env.WORKERS||4);let next=from;const t0=Date.now();
 await Promise.all([...Array(N)].map(async()=>{const {b,pg}=await open();while(next<=to){const f=next++;await shot(pg,f/60,`${root}/frames/${String(f).padStart(5,'0')}.jpg`)}await b.close()}));console.log('rendered',to-from+1,'in',(Date.now()-t0)/1000,'s')}
srv.close();
