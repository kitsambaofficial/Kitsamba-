/* KITSAMBA AI install experience: independent from KITSAMBA Official. */
(function(){
'use strict';
if(location.hostname!=='ai.kitsambawritesafrica.com')return;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/Android/.test(navigator.userAgent);
const mobile=ios||android||/Mobile/i.test(navigator.userAgent);
const installedKey='kitsamba-ai-pwa-installed-v1';
const dismissedKey='kitsamba-ai-pwa-dismissed-until-v1';
const desktopSeenKey='kitsamba-ai-pwa-seen-session-v1';
const dismissDelay=mobile?3*86400000:15*86400000;
const fromOfficial=/^https:\/\/(?:www\.)?kitsambawritesafrica\.com(?:\/|$)/i.test(document.referrer||'');
const get=(key,scope=localStorage)=>{try{return scope.getItem(key)}catch{return null}};
const put=(key,value,scope=localStorage)=>{try{scope.setItem(key,String(value))}catch{}};
let deferred=null,installed=get(installedKey)==='yes';
const banner=document.createElement('section');
banner.className='kitsamba-ai-install-banner';
banner.setAttribute('role','region');
banner.setAttribute('aria-label','Install the separate KITSAMBA AI app');
banner.hidden=true;
banner.innerHTML='<img src="assets/kitsamba-ai-app-192.png" width="46" height="46" alt=""><div class="kitsamba-ai-install-text"><strong>KITSAMBA AI App</strong><small>Install your AI assistant separately from KITSAMBA Official.</small></div><button class="kitsamba-ai-install-action" type="button">Get AI App</button><button class="kitsamba-ai-install-dismiss" type="button" aria-label="Dismiss AI app suggestion" title="Not now">×</button>';
document.body.append(banner);
const action=banner.querySelector('.kitsamba-ai-install-action');
const dismiss=banner.querySelector('.kitsamba-ai-install-dismiss');
const info=document.createElement('dialog');
info.className='kitsamba-ai-install-info';
info.setAttribute('aria-label','How to install the KITSAMBA AI app');
info.innerHTML='<div class="kitsamba-ai-install-info-title"><img src="assets/kitsamba-ai-app-192.png" width="55" height="55" alt=""><strong>Install KITSAMBA AI</strong></div><p class="kitsamba-ai-install-instructions"></p><div class="kitsamba-ai-install-buttons"><button type="button" class="kitsamba-ai-install-confirm" hidden>I’ve installed it</button><button type="button" class="kitsamba-ai-install-done">Close</button></div>';
document.body.append(info);
const instructions=info.querySelector('.kitsamba-ai-install-instructions');
const confirm=info.querySelector('.kitsamba-ai-install-confirm');
const close=info.querySelector('.kitsamba-ai-install-done');
const snooze=(duration=dismissDelay)=>{
  put(dismissedKey,Date.now()+duration);
  banner.hidden=true;
};
const markInstalled=()=>{
  installed=true;put(installedKey,'yes');
  banner.hidden=true;
};
const closeInfo=()=>{if(info.open&&typeof info.close==='function')info.close();else info.hidden=true};
function showInstructions(text,canConfirm=false){
  instructions.textContent=text;
  confirm.hidden=!canConfirm;
  if(typeof info.showModal==='function'&&!info.open)info.showModal();
  else{info.hidden=false;info.setAttribute('open','')};
}
function eligible(){
  return !standalone()&&!installed&&Date.now()>=Number(get(dismissedKey)||0);
}
function showReminder(){
  if(!eligible())return;
  if(!mobile){
    if(get(desktopSeenKey,sessionStorage))return;
    put(desktopSeenKey,'yes',sessionStorage);
  }
  banner.hidden=false;
}
dismiss.addEventListener('click',()=>snooze());
close.addEventListener('click',closeInfo);
info.addEventListener('click',event=>{if(event.target===info)closeInfo()});
confirm.addEventListener('click',()=>{markInstalled();closeInfo()});
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferred=event;
});
window.addEventListener('appinstalled',()=>{
  deferred=null;markInstalled();
});
action.addEventListener('click',async()=>{
  if(!eligible()){banner.hidden=true;return}
  if(deferred){
    const event=deferred;deferred=null;
    try{
      await event.prompt();
      const result=await event.userChoice;
      if(result?.outcome==='dismissed')snooze();
      else banner.hidden=true;
    }catch{
      showInstructions('Your browser could not show the AI install prompt. Use its menu to choose Install app or Add to Home Screen.',false);
    }
    return;
  }
  // Supported Chrome versions may provide a native install() API.
  if(typeof navigator.install==='function'){
    try{await navigator.install();banner.hidden=true;return}catch{}
  }
  if(ios){
    showInstructions('On iPhone or iPad: open KITSAMBA AI in Safari, tap Share, then choose Add to Home Screen and tap Add. Select Open as Web App when offered. This creates a separate KITSAMBA AI icon.',true);
  }else if(android){
    showInstructions('On Android: open Chrome’s ⋮ menu while on the KITSAMBA AI page, choose Install app or Add to Home Screen, and confirm. Your AI app will have a black-and-gold icon, separate from the Official website.',true);
  }else{
    showInstructions('On a computer, open Chrome or Edge’s browser menu and choose Install KITSAMBA AI or Install app. It installs separately from KITSAMBA Official.',false);
  }
});
if(typeof navigator.getInstalledRelatedApps==='function'){
  navigator.getInstalledRelatedApps().then(apps=>{
    if(apps.some(app=>app.platform==='webapp'&&String(app.url||'').includes('ai.kitsambawritesafrica.com'))){
      markInstalled();
    }
  }).catch(()=>{});
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('/ai-sw.js',{scope:'/'}).catch(error=>{
    console.warn('KITSAMBA AI offline shell is unavailable',error?.name||'Error');
  });
}
// Referral from Official site: introduce the separate AI installation promptly.
// On PC otherwise wait 12 seconds; only one reminder per browsing session.
const pause=fromOfficial?1500:(mobile?2000:12000);
setTimeout(showReminder,pause);
})();