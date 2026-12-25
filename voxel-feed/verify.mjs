// Independent checks on the timeline, the renderer and the encoded file.
import {execFileSync as X} from 'node:child_process';import fs from 'node:fs';import {createHash} from 'node:crypto';
import {T,pose,likes,landings} from './timeline.js';
process.chdir(import.meta.dirname);const plant=process.argv.includes('--plant');let bad=0;
const ok=(n,c,d='')=>{console.log(c?'PASS':'FAIL',n,d);if(!c)bad++};
const G=t=>pose('grok',plant?t-3/60:t),C=t=>pose('claude',t); // planted defect: Grok three frames late
const times=[];for(let t=9.2;t<=13;t+=1/60)times.push(t);
ok('charge, collision, flat and sit-up mirror each other',times.every(t=>{const a=C(t),b=G(t);return Math.abs(a.x+b.x)<1e-6&&Math.abs(a.y-b.y)<1e-6&&Math.abs(a.rx-b.rx)<1e-6}));
let lead=0,flips=0;for(let t=T.race;t<2.4;t+=1/60){const s=Math.sign(likes('claude',t)-likes('grok',t));if(s&&lead&&s!==lead)flips++;if(s)lead=s}ok('counters leapfrog',flips>=2,`${flips} lead changes`);
let mono=true,eq=true;for(let t=1/60;t<18;t+=1/60){for(const w of['claude','grok'])if(likes(w,t)<likes(w,t-1/60))mono=false;if(t>=2.4&&likes('claude',t)!==likes('grok',t))eq=false}
ok('likes never go down',mono);ok('likes equal after the race',eq);
ok('every landing kicks the counter',landings.every(l=>likes(l.who,l.t+.2)-likes(l.who,l.t)>60));
if(!plant){const h=f=>createHash('md5').update(fs.readFileSync(f)).digest('hex'),f='frames/still_9.100.png';X('node',['render.mjs','still','9.1']);const a=h(f);X('node',['render.mjs','still','17','2','9.1']);ok('a frame is identical whatever was drawn before it',a===h(f));
 const v='claude-vs-grok.mp4';if(!fs.existsSync(v))ok('MP4 exists',false);else{const p=JSON.parse(X('ffprobe',['-v','error','-count_packets','-show_streams','-of','json',v]).toString()).streams,s=p.find(x=>x.codec_type==='video');
 ok('MP4 is 1080x1920, 60 fps, 1080 frames, with sound',s.width===1080&&s.height===1920&&s.r_frame_rate==='60/1'&&+s.nb_read_packets===1080&&p.some(x=>x.codec_type==='audio'),`${s.nb_read_packets} frames`)}}
process.exit(bad?1:0);
