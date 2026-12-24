// film.mjs <seite> <breite> <höhe> <auswahl> <dauer s> <ziel.webm-ordner> [bilder pro s]  Einzelbilder des Auftritts, uhrgenau
import {createRequire} from 'module'; import fs from 'fs'; const q=createRequire(process.env.PW||import.meta.url)('playwright-core');
const [,,seite,br,ho,sel,dauer,ziel,fps='12',so,klick]=process.argv; fs.rmSync(ziel,{recursive:true,force:true}); fs.mkdirSync(ziel,{recursive:true});
const b=await q.chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-gpu']}); const eng=+br<700;
const c=await b.newContext({viewport:{width:+br,height:+ho},deviceScaleFactor:eng?2:1,hasTouch:eng,isMobile:eng}); const p=await c.newPage();
p.on('console',m=>m.type()==='error'&&console.log('KONSOLE',m.text())); p.on('pageerror',e=>console.log('FEHLER',e.message)); p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url())); await p.route(/web3forms|workers\.dev/,r=>r.abort());
// Eigene Uhr: jedes Bild ist genau 1/fps weiter, egal wie lange die Aufnahme dauert
await p.addInitScript(({so,fps})=>{const D=Date,V=so==='sommer'?D.parse('2026-06-20T20:30:00'):D.parse('2026-12-24T16:40:00');window.Date=class extends D{constructor(...a){a.length?super(...a):super(V)}static now(){return V}}},{so,fps});
await p.goto('http://127.0.0.1:8792/'+seite,{waitUntil:'load'}); await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
const y=await p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top+scrollY},sel); await p.evaluate(y=>scrollTo(0,y-1000>0?y-1500:0),y); await p.waitForTimeout(1500);
const cdp=await c.newCDPSession(p); const n=[]; let t0=0; cdp.on('Page.screencastFrame',async f=>{n.push([f.metadata.timestamp,f.data]);cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await p.evaluate(y=>scrollTo(0,y),y-(+process.env.OBEN||60)); await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,everyNthFrame:1}); if(klick)setTimeout(()=>p.locator(klick).first().hover().catch(()=>{}),1000*dauer*.5); for(const z of (process.env.ROLL||'').split(',').filter(Boolean)){const [t,o]=z.split(':');setTimeout(()=>p.evaluate(z=>{const a=scrollY,t0=performance.now();(function f(n){const u=Math.min(1,(n-t0)/1600),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;scrollTo(0,a+(z-a)*e);if(u<1)requestAnimationFrame(f)})(t0)},y+ +o).catch(()=>{}),1000*t)}
await p.waitForTimeout(1000*dauer); await cdp.send('Page.stopScreencast');
t0=n[0][0]; let k=0; for(let i=0;i<dauer*fps;i++){while(k<n.length-1&&n[k+1][0]-t0<=i/fps)k++;fs.writeFileSync(`${ziel}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(n[k][1],'base64'))} console.log('Bilder',n.length,'in',(n[n.length-1][0]-t0).toFixed(1),'s'); await b.close();
