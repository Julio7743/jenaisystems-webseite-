// schuss.mjs <seite> <breite> <höhe> <auswahl> <versatz> <ziel> [sommer]   Bildschirmfoto an einer Stelle, wie es ein Besucher sieht
import {createRequire} from 'module'; const q=createRequire((process.env.PW||import.meta.url))('playwright-core');
const [,,seite,br,ho,sel,ver,ziel,so]=process.argv,eng=+br<700; const b=await q.chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-gpu']});
const c=await b.newContext({viewport:{width:+br,height:+ho},deviceScaleFactor:eng?2:1,hasTouch:eng,isMobile:eng,reducedMotion:'reduce'}),p=await c.newPage(); await p.route(/web3forms|workers\.dev/,r=>r.abort());
p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url())); p.on('pageerror',e=>console.log('FEHLER',e.message));
if(so)await p.addInitScript(()=>{const D=Date,v=D.parse('2026-06-20T20:30:00');window.Date=class extends D{constructor(...a){a.length?super(...a):super(v)}static now(){return v}}});
await p.goto('http://127.0.0.1:8792/'+seite); await p.waitForTimeout(300); await p.evaluate(([s,v])=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.querySelector(s).getBoundingClientRect().top+scrollY+v)},[sel,+ver]); await p.waitForTimeout(900); await p.screenshot({path:ziel}); await b.close();
