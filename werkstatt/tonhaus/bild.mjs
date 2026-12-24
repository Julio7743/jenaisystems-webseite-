// bild.mjs <seite> <breite> <auswahl> <ziel> [sommer] [ruhe=1]   Abschnittsbild nach dem Laden
import {createRequire} from 'module'; const q=createRequire(process.env.PW||import.meta.url)('playwright-core');
const [,,seite,br,...rest]=process.argv; const paare=[]; let so=false,ruhe=true; for(const r of rest){if(r==='sommer')so=true;else if(r==='leben')ruhe=false;else paare.push(r)}
const b=await q.chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-gpu']});
const c=await b.newContext({viewport:{width:+br,height:+br<700?844:900},deviceScaleFactor:+br<700?2:1,hasTouch:+br<700,isMobile:+br<700,reducedMotion:ruhe?'reduce':'no-preference'}); const p=await c.newPage();
p.on('console',m=>m.type()==='error'&&console.log('KONSOLE',m.text())); p.on('pageerror',e=>console.log('FEHLER',e.message)); p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url()));
await p.route(/web3forms|workers\.dev/,r=>r.abort());
if(so)await p.addInitScript(()=>{const D=Date,v=D.parse('2026-06-20T20:30:00');const n=D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(v+D.now()-n)}static now(){return v+D.now()-n}}});
await p.goto('http://127.0.0.1:8792/'+seite,{waitUntil:'load'}); await p.waitForTimeout(400);
const h=await p.evaluate(()=>document.body.scrollHeight); for(let y=0;y<h;y+=700){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(45)}
await p.waitForTimeout(700); console.log(seite,br,'Überlauf',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
for(let i=0;i<paare.length;i+=2){const e=p.locator(paare[i]).first(); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); await e.screenshot({path:paare[i+1]})}
await b.close();
