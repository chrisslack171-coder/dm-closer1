// node capture.cjs <folder with the style menu page>  -> build/cap/*.jpg, phone screenshots of the real page
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),D=process.argv[2],O=__dirname+'/build/cap/';
const sv=http.createServer((q,r)=>fs.readFile(D+(q.url=='/'?'/index.html':q.url),(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url=='/'?'text/html':q.url.endsWith('mp4')?'video/mp4':'image/jpeg'});r.end(d)})).listen(0,async()=>{
const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:760},deviceScaleFactor:2.4,colorScheme:'light'})).newPage();await p.goto('http://127.0.0.1:'+sv.address().port+'/');
const shot=n=>p.screenshot({path:O+n+'.jpg',type:'jpeg',quality:88}),box=async q=>{const r=await p.locator(q).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2,r.width,r.height].map(Math.round)},pos={};
await p.evaluate(async()=>{const im=[...document.querySelectorAll('#main img')].slice(0,40);im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.decode().catch(()=>{})));await document.fonts.ready});
await p.addStyleTag({content:'.bar{position:static!important}'});await p.screenshot({path:O+'long.jpg',type:'jpeg',quality:86,clip:{x:0,y:0,width:390,height:3400},fullPage:true});
pos.topic=await box('#topic');const T='A realtor selling a house a kid drew';for(let i=0;i<=T.length;i+=3){await p.fill('#topic',T.slice(0,i+3));await shot('type'+i/3)}pos.types=Math.floor(T.length/3)+1;
await p.fill('#q','crayon');await p.evaluate(()=>document.querySelector('.bar').scrollIntoView());await p.waitForTimeout(400);await shot('grid');pos.card=await box('[data-o=crayon-world] .pic');
await p.click('[data-o=crayon-world]');await p.waitForTimeout(500);await shot('dialog');pos.copy=await box('#dc');await p.evaluate(()=>document.getElementById('dc').textContent='Copied');await shot('copied');await p.click('#dx');
await p.fill('#q','');for(const[n,q]of[['setup','.start'],['tools','#repos']]){const y=await p.evaluate(q=>document.querySelector(q).getBoundingClientRect().top+scrollY,q);await p.screenshot({path:O+n+'.jpg',type:'jpeg',quality:88,fullPage:true,clip:{x:0,y,width:390,height:n=='tools'?1700:760}})}
fs.writeFileSync(O+'pos.json',JSON.stringify(pos));console.log(pos);await b.close();sv.close()});
