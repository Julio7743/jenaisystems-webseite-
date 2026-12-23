  // Planetarium: Erst beim Betreten wird geladen. Aus dem Kopfbild fährt die Kamera auf die Kuppel zu.
  (function(){
    var tor=$('.k-auf'),b1=$('.k-test'),b2=$('.k-auf2'),lauf;if(!b1||!window.HTMLDialogElement)return;$('.st-auf').hidden=false;
    // Zuerst nur das kleine Skript und die Schattierer, die Bilder erst bei echtem Interesse
    var voll=false;function hol(alles){if(alles&&!voll){voll=true;if(window.Kuppel)Kuppel.warm(true)}return window.Kuppel?Promise.resolve():lauf||(lauf=new Promise(function(j,n){var x=document.createElement('script');x.src='kuppel.js'+($('script[src*="welt.js"]').src.match(/\?.*$/)||[''])[0];x.onload=function(){j();setTimeout(function(){Kuppel.warm(voll)},0)};x.onerror=function(){lauf=0;n()};document.head.appendChild(x)}))}
    var DAUER=1350;function klemm(x,a,b){return x<a?a:x>b?b:x}
    function rein(e,test,von){
      e.preventDefault();var held=$('.buehne'),stern=von!==tor&&$('.stern-bild'),bild=bewegt&&(stern||$('.b-bild',held)),fahrt=Promise.resolve(),an=[];
      if(bild&&bild.animate){
        var r=bild.getBoundingClientRect(),st=r,ku=[50,innerWidth>900?75:77],vorn='';
        if(stern)vorn='translateX(-50%) ';else{ku=JSON.parse($('.b-licht').getAttribute(matchMedia('(max-width: 700px)').matches?'data-hoch':'data-quer')).kuppel;st=$('.b-stand',bild).getBoundingClientRect();held.anflug&&held.anflug(DAUER)}
        var x=st.left-r.left+st.width*ku[0]/100,y=st.top-r.top+st.height*(ku[1]-1)/100;
        // Dunkle Blende: Die Streben der Kuppel ziehen am Blick vorbei. Läuft auf dem Compositor weiter, auch während das Planetarium lädt.
        // Das Netz wird einmal in ein Bild gezeichnet und dreifach verwendet, das hält die Grafikkarte frei.
        var vor=el('div','k-blende'),netz=el('div'),vorlage=0;vor.appendChild(netz);document.body.appendChild(vor);bild.style.transformOrigin=x+'px '+y+'px';
        [0,1,2].forEach(function(i){var v=el('canvas'),k=v.getContext('2d',{willReadFrequently:true}),q,w;v.width=v.height=1000;
          if(vorlage)k.drawImage(vorlage,0,0);else{k.translate(500,500);k.strokeStyle='#8fa9a2';k.lineWidth=2.8;k.beginPath();for(q=0;q<20;q++){w=q*Math.PI/10;k.moveTo(45*Math.cos(w),45*Math.sin(w));k.lineTo(496*Math.cos(w),496*Math.sin(w))}[45,105,190,310,480].forEach(function(r){k.moveTo(r,0);k.arc(0,0,r,0,6.2832)});k.stroke();vorlage=v}
          netz.appendChild(v);
          v.animate([{transform:'scale('+[1,.48,.2][i]+') rotate('+(i*13-10)+'deg)',opacity:[.75,.5,0][i]},{opacity:[.75,.5,.5][i],offset:.8},{transform:'scale('+[6.4,4.4,3][i]+') rotate('+(i*13+14)+'deg)',opacity:[.2,.4,.5][i]}],{duration:2700,delay:560,easing:'cubic-bezier(.4,.1,.7,.7)',fill:'both'})});
        // Gleichmäßiger Flug auf die Kuppel zu: Sie rückt in die Mitte und wächst wie beim echten Näherkommen. Der Bildrand bleibt dabei immer außerhalb.
        var B=[],N_=[],V=[],cx=innerWidth/2,cy=innerHeight*.5,X=x+r.left,Y=y+r.top;
        for(var q=0;q<=24;q++){var u=q/24,e_=u*u*(1.9-.9*u),s_=1/(1-.875*e_),m=u*u*(3-2*u),px=X+(cx-X)*m,py=Y+(cy-Y)*m;
          if(!stern){px=Math.min(px,r.left+x*s_);px=Math.max(px,r.right-(r.width-x)*s_);}py=Math.max(py,r.bottom-(r.height-y)*s_);
          B.push({transform:vorn+'translate('+(px-X).toFixed(1)+'px,'+(py-Y).toFixed(1)+'px) scale('+s_.toFixed(3)+')'});N_.push({transform:'translate('+(px-cx).toFixed(1)+'px,'+(py-innerHeight/2).toFixed(1)+'px)'});V.push({opacity:klemm((u-.62)/.32,0,1)})}
        an=[bild.animate(B,{duration:DAUER,fill:'forwards'}),netz.animate(N_,{duration:DAUER,fill:'both'})];
        $$(stern?'.st-in>*':'.b-text>*,.b-leiste').forEach(function(t){an.push(t.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}))});
an.push(vor.animate(V,{duration:DAUER,fill:'forwards'}));fahrt=an[0].finished.catch(function(){});
      }
      Promise.all([hol(true),fahrt]).then(function(){return Kuppel.auf({test:test,von:von,flug:!!bild})},function(){location.hash='#selbsttest'}).then(function(){setTimeout(function(){an.forEach(function(a){a.cancel()});bild&&(bild.style.transformOrigin='');held.zurueck&&held.zurueck();var v=$('.k-blende');if(v)v.remove()},bild?620:0)});
    }
    if(tor)tor.addEventListener('click',function(e){rein(e,false,tor)});
    b1.addEventListener('click',function(e){rein(e,true,b1)});b2.addEventListener('click',function(e){rein(e,false,b2)});
    if('IntersectionObserver'in window&&bewegt){var na=new IntersectionObserver(function(e){if(e[0].isIntersecting){na.disconnect();hol(true).catch(function(){})}},{rootMargin:'30% 0px'});na.observe($('.st-auf'))}
    [tor,b1,b2].forEach(function(b){b&&['pointerenter','pointerdown','focus'].forEach(function(n){b.addEventListener(n,function(){hol(true).catch(function(){})},{once:true})})});
    if(tor&&bewegt){var gerollt=0;addEventListener('scroll',function(){gerollt=performance.now()},{passive:true});setTimeout(function warte(){if(window.Kuppel||lauf)return;if(document.hidden||performance.now()-gerollt<900)return setTimeout(warte,900);(window.requestIdleCallback||setTimeout)(function(){hol().catch(function(){})})},5600)}
  })();

