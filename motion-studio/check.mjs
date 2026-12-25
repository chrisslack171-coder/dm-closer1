// Imports every library; browser-only ones are bundled instead of run.
import {createRequire} from 'node:module';const r=createRequire(import.meta.url);
const names=['gsap','@gsap/react','lottie-web','@motion-canvas/core','@motion-canvas/2d','@paper-design/shaders','@paper-design/shaders-react','@react-three/fiber','@react-three/drei','@tsparticles/engine','@tsparticles/react','@tsparticles/slim','globe.gl','three.quarks','tone','gl-transitions'];
const esbuild=await import('esbuild');let bad=0;
for(const n of names){try{const o=await esbuild.build({stdin:{contents:`import * as x from ${JSON.stringify(n)};globalThis.x=x`,resolveDir:import.meta.dirname},bundle:true,write:false,format:'esm',platform:'browser',logLevel:'silent',loader:{'.glsl':'text','.woff':'empty','.woff2':'empty','.ttf':'empty','.svg':'empty'}});console.log('OK  ',n,r(`./node_modules/${n}/package.json`).version,Math.round(o.outputFiles[0].text.length/1024)+'KB')}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,200))}}
process.exit(bad?1:0);
