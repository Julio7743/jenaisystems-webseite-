  // Planetarium: Erst beim Betreten wird geladen. Aus dem Kopfbild fährt die Kamera auf die Kuppel zu.
  (function(){
    var tor=$('.k-auf'),b1=$('.k-test'),b2=$('.k-auf2'),lauf;if(!b1||!window.HTMLDialogElement)return;$('.st-auf').hidden=false;
    function hol(){return window.Kuppel?Promise.resolve():lauf||(lauf=new Promise(function(j,n){var x=document.createElement('script');x.src='kuppel.js'+($('script[src*="welt.js"]').src.match(/\?.*$/)||[''])[0];x.onload=j;x.onerror=function(){lauf=0;n()};document.head.appendChild(x)}))}
    function rein(e,test,von){
      e.preventDefault();var bild=von===tor&&bewegt&&$('.buehne .b-bild'),fahrt=Promise.resolve(),an=[];
      if(bild&&bild.animate){
        var c=$('.b-licht'),s=JSON.parse(c.getAttribute(matchMedia('(max-width: 700px)').matches?'data-hoch':'data-quer')),st=$('.b-stand',bild).getBoundingClientRect(),r=bild.getBoundingClientRect(),x=st.left-r.left+st.width*s.kuppel[0]/100,y=st.top-r.top+st.height*(s.kuppel[1]-1)/100;
        // Dunkle Blende: Die Streben der Kuppel ziehen am Blick vorbei. Läuft auf dem Compositor weiter, auch während das Planetarium lädt.
        var vor=el('div','k-blende'),netz=el('div'),N='http://www.w3.org/2000/svg';vor.appendChild(netz);document.body.appendChild(vor);bild.style.transformOrigin=x+'px '+y+'px';
        [0,1,2].forEach(function(i){var v=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path'),d='',q;v.setAttribute('viewBox','-100 -100 200 200');
          for(q=0;q<20;q++){var w=(q+i*.33)*Math.PI/10,A=Math.cos(w),E=Math.sin(w);d+='M'+(9*A).toFixed(2)+' '+(9*E).toFixed(2)+'L'+(99*A).toFixed(2)+' '+(99*E).toFixed(2)}
          [9,21,38,62,96].forEach(function(r){d+='M'+r+' 0A'+r+' '+r+' 0 1 1 -'+r+' 0A'+r+' '+r+' 0 1 1 '+r+' 0'});p.setAttribute('d',d);v.appendChild(p);netz.appendChild(v);
          v.animate([{transform:'scale('+[.5,.24,.1][i]+') rotate('+(i*7-10)+'deg)',opacity:[.75,.5,0][i]},{opacity:[.75,.5,.5][i],offset:.8},{transform:'scale('+[3.2,2.2,1.5][i]+') rotate('+(i*7+14)+'deg)',opacity:[.2,.4,.5][i]}],{duration:2700,delay:260,easing:'cubic-bezier(.4,.1,.7,.7)',fill:'both'})});
        an=[bild.animate([{transform:'none'},{transform:'translate('+(innerWidth/2-x)*.9+'px,'+(innerHeight/2-y-r.top)*.9+'px) scale(5.5)'}],{duration:1050,easing:'cubic-bezier(.6,.02,.7,.4)',fill:'forwards'}),
          // Das Netz wächst aus der Kuppel heraus zur Bildmitte
          netz.animate([{transform:'translate('+(x+r.left-innerWidth/2)+'px,'+(y+r.top-innerHeight/2)+'px)'},{transform:'none'}],{duration:1050,easing:'cubic-bezier(.6,.02,.7,.4)',fill:'both'})];
        $$('.b-text>*,.b-leiste').forEach(function(t){an.push(t.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}))});
        an.push(vor.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.78},{opacity:1}],{duration:1050,fill:'forwards'}));fahrt=an[0].finished.catch(function(){});
      }
      Promise.all([hol(),fahrt]).then(function(){return Kuppel.auf({test:test,von:von})},function(){location.hash='#selbsttest'}).then(function(){setTimeout(function(){an.forEach(function(a){a.cancel()});var v=$('.k-blende');if(v)v.remove()},bild?620:0)});
    }
    if(tor)tor.addEventListener('click',function(e){rein(e,false,tor)});
    b1.addEventListener('click',function(e){rein(e,true,b1)});b2.addEventListener('click',function(e){rein(e,false,b2)});
    [tor,b1,b2].forEach(function(b){b&&['pointerenter','focus'].forEach(function(n){b.addEventListener(n,function(){hol().catch(function(){})},{once:true})})});
  })();

