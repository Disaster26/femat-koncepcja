(function(){
 var d=document;
 function $(s,r){return (r||d).querySelector(s)}
 function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
 function liczba(t){var m=String(t).replace(',','.').match(/\d+(\.\d+)?/);return m?parseFloat(m[0]):-1}

 /* menu */
 var burg=$('#burg'),menu=$('#menu');
 if(burg)burg.addEventListener('click',function(){var o=menu.classList.toggle('otw');burg.setAttribute('aria-expanded',o)});

 /* cookies */
 var ck=$('#ciastka'),zg=null;
 try{zg=localStorage.getItem('femat-cookies')}catch(e){}
 if(ck){
  if(!zg)setTimeout(function(){ck.hidden=false},1200);
  $$('button',ck).forEach(function(b){b.addEventListener('click',function(){try{localStorage.setItem('femat-cookies',b.dataset.z)}catch(e){}ck.hidden=true})});
  var u=$('#ust-ciastek');if(u)u.addEventListener('click',function(e){e.preventDefault();ck.hidden=false});
 }

 /* karta serii: zakladki, sortowanie, filtr */
 var zakl=$('.zakl');
 if(zakl){
  var tabs=$$('[role=tab]',zakl),fsr=$('#f-sr'),fnos=$('#f-nos'),ile=$('#ile'),brak=$('#brak');
  function aktywny(){return $('.panel:not([hidden])')}
  function filtruj(){
   var p=aktywny(),sr=fsr.value,nos=parseFloat(fnos.value)||0,n=0,w=0;
   var kol=$$('thead th',p),iNos=-1;
   kol.forEach(function(th,i){var b=$('button b',th);if(b&&b.textContent==='kg')iNos=i});
   $$('tbody tr',p).forEach(function(tr){
    var c=tr.children,ok=true;w++;
    if(sr&&liczba(c[1].textContent)!==parseFloat(sr))ok=false;
    if(nos&&iNos>0&&liczba(c[iNos].textContent)<nos)ok=false;
    tr.hidden=!ok;if(ok)n++;
   });
   function poz(k){return k===1?'pozycja':(k%10>=2&&k%10<=4&&(k%100<10||k%100>=20))?'pozycje':'pozycji'}
   ile.textContent=n===w?w+' '+poz(w):n+' z '+w+' pozycji';
   brak.hidden=n>0;p.querySelector('.przew').hidden=n===0;
  }
  function pokaz(t){
   tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});
   var rys=aktywny().dataset.rys;
   $('.rys-z').hidden=rys!=='zestaw';$('.rys-k').hidden=rys!=='kolo';
   filtruj();cien();
  }
  tabs.forEach(function(t,i){
   t.addEventListener('click',function(){pokaz(t)});
   t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){var n=tabs[(i+k+tabs.length)%tabs.length];n.focus();pokaz(n)}});
  });
  fsr.addEventListener('change',filtruj);fnos.addEventListener('change',filtruj);
  var fs=$('#f-sort');
  fs.addEventListener('change',function(){
   var v=fs.value.split('-');
   $$('.tw').forEach(function(tb){
    var i=-1;$$('thead th',tb).forEach(function(th,j){var b=$('button b',th);if(b&&b.textContent===v[0])i=j});
    $$('thead button',tb).forEach(function(x){delete x.dataset.kier});
    var body=tb.tBodies[0],rows=$$('tr',body);
    rows.sort(function(a,c){
     if(!v[0]||i<0)return a.dataset.i-c.dataset.i;
     var r=liczba(a.children[i].textContent)-liczba(c.children[i].textContent);
     return (v[1]==='m'?-r:r)||a.dataset.i-c.dataset.i;
    });
    rows.forEach(function(r){body.appendChild(r)});
   });
  });
  $$('.tw').forEach(function(tb){
   $$('thead button',tb).forEach(function(b){
    b.addEventListener('click',function(){
     var i=+b.dataset.sort,kier=b.dataset.kier==='r'?'m':'r';
     $$('thead button',tb).forEach(function(x){delete x.dataset.kier});b.dataset.kier=kier;
     var body=tb.tBodies[0],rows=$$('tr',body);
     rows.sort(function(a,c){
      var x=a.children[i].textContent,y=c.children[i].textContent,r;
      r=i===0?x.localeCompare(y,'pl',{numeric:true}):liczba(x)-liczba(y);
      return kier==='r'?r:-r;
     });
     rows.forEach(function(r){body.appendChild(r)});
    });
   });
  });
  function cien(){$$('.przew').forEach(function(p){p.classList.toggle('cien',p.scrollWidth>p.clientWidth+2)})}
  window.addEventListener('resize',cien);
  pokaz(tabs[0]);
  /* zapytanie z wiersza */
  var form=$('#formularz'),sym=$('#f-sym');
  d.addEventListener('click',function(e){
   var b=e.target.closest('.pyt');if(!b)return;
   sym.value=b.dataset.sym;
   form.scrollIntoView({behavior:'smooth',block:'start'});
   form.classList.remove('blysk');void form.offsetWidth;form.classList.add('blysk');
   setTimeout(function(){$('#f-ilosc').focus({preventScroll:true})},600);
  });
 }

 /* formularz pokazowy */
 var f=$('#formularz');
 if(f)f.addEventListener('submit',function(e){e.preventDefault();$('#info').textContent='To wersja pokazowa, formularz jeszcze nie wysyła wiadomości. Prosimy o telefon lub e-mail.'});

 /* karuzela: przeciaganie mysza */
 $$('[data-drag]').forEach(function(k){
  var x0=0,s0=0,ruch=false,wcis=false;
  k.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;wcis=true;ruch=false;x0=e.clientX;s0=k.scrollLeft});
  k.addEventListener('pointermove',function(e){if(!wcis)return;var dx=e.clientX-x0;if(Math.abs(dx)>5){ruch=true;k.classList.add('ciag')}k.scrollLeft=s0-dx});
  function koniec(){wcis=false;setTimeout(function(){k.classList.remove('ciag')},0)}
  k.addEventListener('pointerup',koniec);k.addEventListener('pointerleave',koniec);
  k.addEventListener('click',function(e){if(ruch){e.preventDefault();ruch=false}},true);
  k.addEventListener('dragstart',function(e){e.preventDefault()});
 });

 /* kategoria: filtry */
 var lista=$('#serie');
 if(lista){
  var karty=$$('.kser',lista),kol=karty.slice(),fb=$('#filtr-btn'),fl=$('#filtry'),licz=$('#licz'),fn=$('#filtr-n');
  function zazn(n){return $$('input[name='+n+']:checked',fl).map(function(i){return i.value})}
  function odm(n){return n===1?'seria':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?'serie':'serii'}
  function filtr(){
   var w=zazn('w'),tw=zazn('tw'),p=zazn('p'),podw=zazn('podw').length>0,nos=+$('select[name=nos]',fl).value,n=0;
   karty.forEach(function(k){
    var ok=true,kw=k.dataset.wersje.split(' '),kp=k.dataset.piasta.split(' ');
    w.forEach(function(x){if(kw.indexOf(x)<0)ok=false});
    if(tw.length&&tw.indexOf(k.dataset.tw)<0)ok=false;
    if(p.length&&!p.some(function(x){return kp.indexOf(x)>=0}))ok=false;
    if(podw&&k.dataset.podw!=='1')ok=false;
    if(nos&&+k.dataset.max<nos)ok=false;
    k.hidden=!ok;if(ok)n++;
   });
   var akt=w.length+tw.length+p.length+(podw?1:0)+(nos?1:0);
   licz.textContent=n===karty.length?karty.length+' serii':'Pasuje '+n+' '+odm(n)+' z '+karty.length;
   fn.textContent=akt;fn.hidden=!akt;
   pokazWybrane();
   $('#brak-kat').hidden=n>0;
   $('#pokaz-wyn').textContent=n?'Pokaż '+n+' '+odm(n):'Brak serii, zmień filtry';
  }
  var wyb=$('#wybrane'),wl=$('#wyb-lista'),selN=$('select[name=nos]',fl);
  function pokazWybrane(){
   var ch=[];
   $$('input[type=checkbox]',fl).forEach(function(i){var l=i.closest('label');l.classList.toggle('wyb',i.checked);if(i.checked)ch.push({t:l.textContent.trim(),u:function(){i.checked=false}})});
   selN.classList.toggle('wyb',selN.value!=='0');
   if(selN.value!=='0')ch.push({t:'nośność '+selN.options[selN.selectedIndex].text,u:function(){selN.value='0'}});
   $$('fieldset',fl).forEach(function(f){var n=$$('input:checked',f).length+($('select',f)&&$('select',f).value!=='0'?1:0),lg=$('legend',f),s=$('.ln',lg);if(!s){s=d.createElement('span');s.className='ln';lg.appendChild(s)}s.textContent=n;s.hidden=!n});
   wl.textContent='';
   ch.forEach(function(c){var b=d.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-label','Usuń filtr: '+c.t);b.textContent=c.t+' ';var x=d.createElement('i');x.setAttribute('aria-hidden','true');x.textContent='×';b.appendChild(x);b.addEventListener('click',function(){c.u();filtr()});wl.appendChild(b)});
   wyb.hidden=!ch.length;
  }
  $('#wyczysc2').addEventListener('click',function(){$('#wyczysc').click()});
  $('#pokaz-wyn').addEventListener('click',function(){fl.classList.remove('otw');fb.setAttribute('aria-expanded',false);fb.scrollIntoView({behavior:'smooth',block:'start'})});
  fl.addEventListener('change',filtr);
  $('#wyczysc').addEventListener('click',function(){$$('input',fl).forEach(function(i){i.checked=false});$('select',fl).value='0';filtr()});
  fb.addEventListener('click',function(){var o=fl.classList.toggle('otw');fb.setAttribute('aria-expanded',o)});
  $('#sort').addEventListener('change',function(){
   var v=this.value,s=kol.slice();
   if(v==='min')s.sort(function(a,b){return a.dataset.min-b.dataset.min||a.dataset.max-b.dataset.max});
   if(v==='max')s.sort(function(a,b){return b.dataset.max-a.dataset.max});
   s.forEach(function(k){lista.appendChild(k)});
  });
  filtr();
 }
})();
