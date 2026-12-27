/* Paketwahl und zusätzliche Aufträge: lokale Schätzung im Browser, ohne Speicherung oder Versand. */
(function(){
  'use strict';
  var $=function(s,r){return(r||document).querySelector(s)};
  var eur=function(n){return new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n)+'\u00a0€'};
  var price=function(k){var e=$('[data-preis="'+k+'"]');return e?Number((e.textContent||'').replace(/[^0-9]/g,''))||0:0};

  /* Eine Hauswand, zwei wählbare Betreuungsstufen. */
  (function(){
    var house=$('article.t-pflege');if(!house)return;
    var titles={basis:'Basis-Betreuung',rundum:'Rundum betreut'};
    var copy={
      basis:{summary:'Website-Betreuung Basis für einfache, technisch passende Bestandsseiten nach kurzer Vorprüfung, besonders standardisierte Seiten.',items:['Hosting und technische Routinepflege','Eine Text- oder Bildänderung pro Monat bis 10 Min.','Kein Neubau, keine aufwendige Übernahme'],once:'betreuung_basis_start',month:'betreuung_basis_monat',topic:'Website-Betreuung Basis',hint:'Keine Google-Pflege, Beiträge oder Werbung. Domain separat; Extras nur nach vorheriger Zustimmung.'},
      rundum:{summary:'Ein Café meldet neue Öffnungszeiten. Wir halten Website und Google-Profil aktuell und zeigen im Monatsbericht, was erledigt ist.',items:['Hosting und Updates, passend zu Ihrem System','Bis zu 2 kleine Änderungen pro Monat','2 kurze Beiträge pro Monat im Google-Profil','Abgestimmte Bewertungsantworten und Monatsübersicht'],once:'rundum_betreut_start',month:'rundum_betreut',topic:'Laufende Website-Betreuung',hint:''}
    };
    function choose(k){var d=copy[k];if(!d)return;
      $('#betreuung-titel').textContent=titles[k];$('#betreuung-kurz').textContent=d.summary;
      $('#betreuung-leistungen').replaceChildren.apply($('#betreuung-leistungen'),d.items.map(function(t){var li=document.createElement('li'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use'),span=document.createElement('span');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#ok');svg.append(use);span.textContent=t;li.append(svg,span);return li}));
      var a=price(d.once),m=price(d.month),first=a+m;
      var once=$('#betreuung-start'),monthly=$('#betreuung-monat');once.dataset.preis=d.once;once.textContent=eur(a);monthly.dataset.preis=d.month;monthly.textContent=eur(m);
      $('#betreuung-preistext').textContent='Erster Monat ab '+eur(first)+' ('+eur(a)+' einmalig + '+eur(m)+' im Monat). Danach ab '+eur(m)+'/Monat.'+(k==='basis'?'':' Zusatzkosten nur nach Ihrem Okay.');
      $('#betreuung-bedingung').innerHTML='<b>Monatlich kündbar.</b> Kein Jahresvertrag.';
      $('#betreuung-hinweis').textContent=d.hint;$('#betreuung-hinweis').hidden=!d.hint;
      $('#betreuung-anfrage').dataset.thema=d.topic;$('#betreuung-anfrage').textContent=k==='basis'?'Basis anfragen':'Betreuung anfragen';
      $$('[data-betreuung]',house).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.betreuung===k))});
    }
    function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
    $$('[data-betreuung]',house).forEach(function(b){b.addEventListener('click',function(){choose(b.dataset.betreuung)})});
    /* Hidden canonical values keep the chooser in sync with content/preise.json. */
    function chooseFromHash(){if(location.hash==='#preise-basis')choose('basis');else if(location.hash==='#preise-rundum')choose('rundum')}
    window.addEventListener('hashchange',chooseFromHash);choose('rundum');chooseFromHash();
  })();

  /* Optional calculator; one-off costs are counted once and the included assistant operation is not doubled. */
  (function(){
    var form=$('#auftragsrechner-form');if(!form)return;
    var plan=$('#ar-plan'),contrib=$('#ar-beitrag'),ads=$('#ar-werbung'),extraOnce=$('#ar-extra-start'),extraMonth=$('#ar-extra-monat'),months=$('#ar-zeitraum'),assistant=$('#ar-assistent'),error=$('#ar-fehler');
    function read(input){var raw=input.value.trim().replace(/\s/g,'');if(!raw)return 0;var n;if(/^\d+(?:[,.]\d{1,2})?$/.test(raw))n=Number(raw.replace(',','.'));else if(/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(raw))n=Number(raw.replace(/\./g,'').replace(',','.'));else if(/^\d{1,3}(?:,\d{3})+\.\d{1,2}$/.test(raw))n=Number(raw.replace(/,/g,''));else if(/^\d{1,3}(?:[.,]\d{3})+$/.test(raw))n=Number(raw.replace(/[.,]/g,''));else return null;return Number.isFinite(n)&&n>=0&&n<=1000000?n:null}
    function count(cost,amount){return cost<=0?0:Math.ceil(cost/amount-1e-10)}
    function set(id,t){$(id).textContent=t}
    function orderText(n,tail){return n+' '+(n===1?'zusätzlicher Auftrag':'zusätzliche Aufträge')+tail}
    function update(){
      var o=plan.selectedOptions[0],isGrowth=o.value==='wachstum';
      assistant.disabled=!isGrowth;ads.disabled=!isGrowth;assistant.closest('.ar-check').hidden=!isGrowth;if(!isGrowth)assistant.checked=false;
      var c=read(contrib),ad=isGrowth?read(ads):0,onceExtra=read(extraOnce),monthExtra=read(extraMonth);
      contrib.setAttribute('aria-invalid',c===null||c<=0);ads.setAttribute('aria-invalid',isGrowth&&ad===null);extraOnce.setAttribute('aria-invalid',onceExtra===null);extraMonth.setAttribute('aria-invalid',monthExtra===null);
      if(c===null||c<=0||(isGrowth&&ad===null)||onceExtra===null||monthExtra===null){error.textContent=c!==null&&c<=0?'Der Beitrag je Auftrag muss größer als 0 € sein.':'Bitte tragen Sie gültige Beträge zwischen 0 und 1.000.000 € ein.';['#ar-erster-kosten','#ar-erster-auftraege','#ar-weitere-kosten','#ar-weitere-auftraege','#ar-gesamt-kosten','#ar-gesamt-auftraege'].forEach(function(id){set(id,'')});return}
      var one=price(o.dataset.once),month=o.dataset.month?price(o.dataset.month):0;
      if(isGrowth&&assistant.checked)one+=price('ki_website_einrichtung');
      var first=one+month+ad+onceExtra+monthExtra,repeat=month+ad+monthExtra,n=Number(months.value),all=first+repeat*(n-1);
      set('#ar-erster-kosten','Ab '+eur(first)+' einschließlich Start und Monat 1.');set('#ar-erster-auftraege',orderText(count(first,c),' im ersten Monat.'));
      set('#ar-weitere-kosten','Ab '+eur(repeat)+' je weiterem Monat.');set('#ar-weitere-auftraege',orderText(count(repeat,c),' je weiterem Monat.'));
      set('#ar-gesamt-kosten','Ab '+eur(all)+' über '+n+' '+(n===1?'Monat':'Monate')+'.');set('#ar-gesamt-auftraege',orderText(count(all,c),' insgesamt.'));
      error.textContent=isGrowth&&assistant.checked?'Die Assistenteneinrichtung wird einmalig addiert; sein Betrieb ist bereits in Sichtbar wachsen enthalten. Es kommt keine zweite Monatsgebühr dazu.':'';
    }
    plan.value='rundum';
    [plan,contrib,ads,extraOnce,extraMonth,months,assistant].forEach(function(e){e.addEventListener('input',update);e.addEventListener('change',update)});
    update();
  })();
})();
