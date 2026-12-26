;
/* JS#006 id=sf_v3_s10 (L1327-1332) */
/* Step 10: export filenames. The old rule kept only A-Z a-z 0-9 _ - and space, so names in any other script (Bengali, Hindi, Chinese, accented Latin...) exported as ".pptx". Now only characters that operating systems forbid are removed. */
window.sfSafeName=function(n){var s=String(n==null?'':n);try{s=s.normalize('NFC')}catch(e){}
 s=s.replace(/[\\\/:*?"<>|\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+|[. ]+$/g,'');
 s=Array.from(s).slice(0,80).join('').trim();return s||'presentation'};
;
/* JS#008 (L1467-1473) */
   // Keep dead localhost:3000 redirect hidden unless explicitly running on a companion :3000 dev bridge
   if (window.location.port === '3000') {
     var btn = document.getElementById('slidebetaLocalhostBtn');
     if (btn) btn.style.display = 'none';
   }
 
;
