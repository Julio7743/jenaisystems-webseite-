// Nimmt aus der alten Zeichenfläche fertige Kopfbilder auf, je Tageszeit, mit und ohne Schnee: node kopfbild-js/backen.mjs [zeiten] [adresse]
import{createRequire}from'module';import fs from'fs';const{chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const Z={nacht:.95,abend:.755,morgen:+(process.env.MO||.045),vormittag:.2,mittag:.37,nachmittag:.54,gold:.665};const nur=(process.argv[2]||'').split(',').filter(Boolean);
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-gpu']});fs.mkdirSync('out/kopf',{recursive:true});
for(const [art,vw,vh,bw,bh] of [['q',2560,1500,2560,1500],['h',690,1833,900,1833]]){const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>console.log(e.message));
 await p.goto((process.argv[3]||'http://127.0.0.1:8791/')+'index.html');await p.evaluate(([w,h])=>{document.documentElement.style.setProperty('--bw',w+'px');document.documentElement.style.setProperty('--bh',h+'px');dispatchEvent(new Event('resize'))},[bw,bh]);
 await p.waitForFunction(()=>window.BK,null,{timeout:15000});await p.evaluate(()=>BK.t(.3));await p.waitForFunction(()=>BK.da(),null,{timeout:20000});
 for(const sn of [0,1])for(const n in Z){if(nur.length&&!nur.includes(n))continue;await p.evaluate(([t,s])=>{SCHNEE=s;BK.t(t)},[Z[n],sn]);await p.waitForTimeout(350);
  const d=await p.evaluate(()=>{const c=document.querySelector('.b-licht');return[c.width,c.height,c.toDataURL('image/png')]});fs.writeFileSync(`out/kopf/${art}-${n}${sn?'-s':''}.png`,Buffer.from(d[2].split(',')[1],'base64'));if(n==='nacht')console.log(art,d[0],d[1])}
 await p.close()}
await b.close();
