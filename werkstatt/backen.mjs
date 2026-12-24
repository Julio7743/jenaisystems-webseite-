// Nimmt aus der Szene die fertigen Anfangs- und Endbilder auf, je Tageszeit, mit und ohne Schnee: node backen.mjs <quer|hoch> [adresse]
import{createRequire}from'module';import fs from'fs';const{chromium}=createRequire(process.env.PW||import.meta.url)('playwright-core');
const art=process.argv[2],basis=process.argv[3]||'http://127.0.0.1:8787/site/',p_=art==='hoch',b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-gpu']});fs.mkdirSync('out/kopf',{recursive:true});
for(const sn of[0,1]){const c=await b.newContext({viewport:p_?{width:450,height:917}:{width:2560,height:1500},deviceScaleFactor:p_?2:1}),p=await c.newPage();p.on('pageerror',e=>console.log('FEHLER',e.message));
 for(const n of process.env.NUR?process.env.NUR.split(","):['nacht','abend','morgen','vormittag','mittag','nachmittag','gold']){
  await p.unroute('**/*').catch(()=>{});
  await p.route('**/start.js*',async r=>{let t=await(await r.fetch()).text();t=t.replace(/winter=\[[^\]]*\][^,]*,n=bild\([^;]*;/,`winter=${sn?'true':'false'},n='${n}';`).replace('i.src=datei','0&&datei');await r.fulfill({body:t,contentType:'text/javascript'})});
  await p.route('**/welt.js*',async r=>{let t=await(await r.fetch()).text();t=t.replace('if(!t0)t0=jetzt;var z=','if(!t0)t0=jetzt;var z=window.BZ!=null?window.BZ:').replace("getContext('webgl2',{alpha:true","getContext('webgl2',{preserveDrawingBuffer:true,alpha:true").replace("function los(){if(!laeuft&&sicht&&B&&b)","window.BL=function(){sicht=true;los();return B&&(!B.g0===(zeit===ABEND))};function los(){if(!laeuft&&sicht&&B&&b)").replace('setTimeout(leben,1700)','0').replace("held.addEventListener('pointermove'","0&&held.addEventListener('pointermove'");await r.fulfill({body:t,contentType:'text/javascript'})});
  await p.addInitScript(()=>{window.BZ=0;addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.buehne:not(.sub){height:100vh!important;max-height:none!important;min-height:0!important}.buehne:not(.sub)>.b-bild{inset:0!important;height:auto!important;-webkit-mask:none!important;mask:none!important}';document.head.append(s)})});
  await p.goto(basis);await p.waitForFunction(()=>document.documentElement.classList.contains('faengt-an'),null,{timeout:20000});await p.waitForTimeout(400);
  for(const[z,e]of[[0,'-aus'],[1,'']]){await p.evaluate(z=>{window.BZ=z;BL()},z);await p.waitForTimeout(350);
   const d=await p.evaluate(()=>{const c=document.querySelector('.b-licht');return[c.width,c.height,c.toDataURL('image/png')]});fs.writeFileSync(`out/kopf/${art[0]}-${n}${e}${sn?"-schnee":""}.png`,Buffer.from(d[2].split(',')[1],'base64'));if(n==='nacht')console.log(art,d[0],d[1])}
 }await c.close()}
await b.close();
