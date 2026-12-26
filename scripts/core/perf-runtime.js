;
/* JS#001 (L5-5) */
window.SFW=960;window.SFH=540;
;
/* JS#002 id=sf_s17_head (L6-16) */
/* Step 17 (early): Shift+T = teleprompter while presenting; registered first so nothing else swallows it */
(function(){try{
 addEventListener('keydown',function(e){
  var pres=document.getElementById('pres');if(!pres||!pres.classList.contains('on'))return;
  if(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='T'||e.key==='t')){
   e.preventDefault();e.stopImmediatePropagation();
   var b=document.getElementById('sf_hb_tp');if(b)b.click();else if(window.sfPowerSuite&&window.sfPowerSuite.toggleTeleprompter)window.sfPowerSuite.toggleTeleprompter();
  }},true);
}catch(e){}})();
;
/* JS#003 (L17-36) */
/* Step 1 · background-work guard: the 29 timers and 47 observers stacked by earlier add-ons kept running while the tab was hidden, draining phone battery and causing lag on return. Timers now skip their tick while the page is hidden and catch up once when it is shown again. */
(function(){try{
 var _si=window.setInterval,_ci=window.clearInterval,pending=new Map();
 window.setInterval=function(fn,ms){
  if(typeof fn!=='function')return _si.apply(window,arguments);
  var rest=[].slice.call(arguments,2),id;
  var wrap=function(){if(document.hidden){pending.set(id,wrap);return}pending.delete(id);return fn.apply(this,rest)};
  wrap._fn=fn;wrap._rest=rest;
  id=_si.call(window,wrap,ms);
  return id;
 };
 window.clearInterval=function(id){pending.delete(id);return _ci.call(window,id)};
 document.addEventListener('visibilitychange',function(){
  if(document.hidden)return;
  var list=[];pending.forEach(function(w){list.push(w)});pending.clear();
  list.forEach(function(w){try{w._fn.apply(window,w._rest)}catch(e){try{console.error(e)}catch(_){}}});
 });
}catch(e){}})();
;
/* JS#004 (L37-58) */
/* Step 7 · observer coalescing: the 47 MutationObservers added by earlier patches each ran on every single DOM change. Their callbacks are now merged into at most one call per animation frame (all records still delivered, nothing dropped). Counts are in window.sfPerf. */
(function(){try{
 var Nat=window.MutationObserver;if(!Nat||Nat._sfCo)return;
 var perf=window.sfPerf={observers:0,batches:0,merged:0};
 function MO(cb){
  if(typeof cb!=='function')return new Nat(cb);
  var recs=[],raf=0,tm=0,self;
  function flush(){cancelAnimationFrame(raf);clearTimeout(tm);raf=0;tm=0;var r=recs;recs=[];if(!r.length)return;perf.batches++;try{cb.call(self,r,self)}catch(e){try{console.error(e)}catch(_){}}}
  var o=new Nat(function(r){
   perf.merged+=r.length;for(var i=0;i<r.length;i++)recs.push(r[i]);
   if(!raf&&!tm){raf=requestAnimationFrame(flush);tm=setTimeout(flush,250)}
  });
  self=o;perf.observers++;
  o.disconnect=function(){recs=[];cancelAnimationFrame(raf);clearTimeout(tm);raf=0;tm=0;return Nat.prototype.disconnect.call(o)};
  o.takeRecords=function(){var r=recs.concat(Nat.prototype.takeRecords.call(o));recs=[];return r};
  return o;
 }
 MO.prototype=Nat.prototype;MO._sfCo=true;
 window.MutationObserver=MO;
}catch(e){}})();
;
/* JS#005 (L60-71) */
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    /* visit counting is for the public website only: never on this computer (the window an agent opens is one), never in the apps (the Android app's own address is the last one), and never before the page is ready */
    if (window.location.protocol.startsWith('http') && !/^(localhost|127\.|0\.0\.0\.0|\[?::1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.(local|localhost|test)$|^appassets\.androidplatform\.net$/.test(location.hostname) && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
      var _gtagScript = document.createElement('script');
      _gtagScript.async = true;
      _gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-WL5CP12C7Z';
      window.addEventListener('load', function () { setTimeout(function () { document.head.appendChild(_gtagScript); }, 0); });
      gtag('js', new Date());
      gtag('config', 'G-WL5CP12C7Z');
    }
  
