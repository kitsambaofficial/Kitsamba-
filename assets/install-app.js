/* KITSAMBA Official: opt-in, dismissible Get App invitation on mobile. */
(function(){
'use strict';
if(!['kitsambawritesafrica.com','www.kitsambawritesafrica.com'].includes(location.hostname))return;
const header=document.querySelector('body.kitsamba-editorial header');
if(!header)return;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroid=/Android/.test(navigator.userAgent);
const isMobile=isIOS||isAndroid||/Mobile/i.test(navigator.userAgent);
const installKey='kitsamba-official-app-installed-v1';
const dismissKey='kitsamba-getapp-dismissed-until-v1';
const MOBILE_SNOOZE=3*24*60*60*1000;
const DESKTOP_SNOOZE=15*24*60*60*1000;
const desktopSeenKey='kitsamba-official-getapp-desktop-session-v1';
const readSession=()=>{try{return sessionStorage.getItem(desktopSeenKey)==='yes'}catch{return false}};
const markSession=()=>{try{sessionStorage.setItem(desktopSeenKey,'yes')}catch{}};
const getValue=key=>{try{return localStorage.getItem(key)}catch{return null}};
const saveValue=(key,value)=>{try{localStorage.setItem(key,String(value))}catch{}};
let installed=getValue(installKey)==='yes',promptEvent=null;
let dismissedUntil=Number(getValue(dismissKey)||0);
const banner=document.createElement('aside');
banner.className='kitsamba-getapp-banner';
banner.setAttribute('role','region');
banner.setAttribute('aria-label','Get the KITSAMBA Official app');
banner.innerHTML='<img class="kitsamba-getapp-icon" src="assets/kitsamba-app-192.png" alt="" width="48" height="48"><div class="kitsamba-getapp-message"><strong>Get KITSAMBA Official</strong><small>Biography, projects, gallery and KTV on your Home Screen.</small></div><button type="button" class="kitsamba-getapp-cta">Get App</button><button type="button" class="kitsamba-getapp-close" aria-label="Dismiss app invitation" title="Not now">×</button>';
header.insertAdjacentElement('afterend',banner);
const getApp=banner.querySelector('.kitsamba-getapp-cta');
const dismiss=banner.querySelector('.kitsamba-getapp-close');
const dialog=document.createElement('dialog');
dialog.className='kitsamba-install-dialog';
dialog.setAttribute('aria-labelledby','kitsambaInstallTitle');
dialog.innerHTML='<div class="kitsamba-install-dialog-head"><img src="assets/kitsamba-app-192.png" width="60" height="60" alt=""><div><h2 id="kitsambaInstallTitle">KITSAMBA Official App</h2><p>Your website, right on your Home Screen.</p></div></div><p id="kitsambaInstallInstructions"></p><div class="kitsamba-install-dialog-actions"><button type="button" class="kitsamba-install-confirm" hidden>I’ve added it</button><button type="button" class="kitsamba-install-close">Close</button></div>';
document.body.append(dialog);
const instructions=dialog.querySelector('#kitsambaInstallInstructions');
const confirm=dialog.querySelector('.kitsamba-install-confirm');
const close=dialog.querySelector('.kitsamba-install-close');
function updateVisibility(){
  // A dismissible offer, not a permanent header button.
  banner.hidden=true;
  if(standalone()||installed||Date.now()<dismissedUntil)return;
  if(isMobile){banner.hidden=false;return}
  // On desktop, at most once per browser-tab session, after 15 seconds.
  if(readSession())return;
  setTimeout(()=>{
    if(standalone()||installed||Date.now()<dismissedUntil||readSession())return;
    markSession();
    banner.hidden=false;
  },15000);
}
function snooze(ms=isMobile?MOBILE_SNOOZE:DESKTOP_SNOOZE){
  dismissedUntil=Date.now()+ms;
  saveValue(dismissKey,dismissedUntil);
  banner.hidden=true;
}
function markInstalled(){
  installed=true;
  saveValue(installKey,'yes');
  banner.hidden=true;
}
function showHelp(message,canConfirm=false){
  instructions.textContent=message;
  confirm.hidden=!canConfirm;
  if(typeof dialog.showModal==='function'){
    if(!dialog.open)dialog.showModal();
  }else{
    dialog.hidden=false;
    dialog.setAttribute('open','');
  }
}
function closeHelp(){
  if(dialog.open&&typeof dialog.close==='function')dialog.close();
  else{dialog.hidden=true;dialog.removeAttribute('open')}
}
dismiss.addEventListener('click',()=>snooze());
close.addEventListener('click',closeHelp);
dialog.addEventListener('click',event=>{if(event.target===dialog)closeHelp()});
confirm.addEventListener('click',()=>{markInstalled();closeHelp()});
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  promptEvent=event;
  // The browser is offering installation; do not overwrite a user's dismissal.
  updateVisibility();
});
window.addEventListener('appinstalled',()=>{
  promptEvent=null;
  markInstalled();
});
getApp.addEventListener('click',async()=>{
  if(installed||standalone()){banner.hidden=true;return}
  if(promptEvent){
    const pending=promptEvent;
    promptEvent=null;
    try{
      await pending.prompt();
      const outcome=await pending.userChoice;
      if(outcome?.outcome==='dismissed')snooze(24*60*60*1000);
      else banner.hidden=true; // appinstalled will record confirmed installation
    }catch{
      showHelp('Open your browser menu and choose Install app or Add to Home Screen.',false);
    }
    return;
  }
  if(isIOS){
    showHelp('On iPhone or iPad, tap the Share button in Safari, choose Add to Home Screen, then tap Add. Select Open as Web App if your device offers it.',true);
  }else if(isAndroid){
    showHelp('On Android, open Chrome’s ⋮ menu and choose Install app or Add to Home Screen. Confirm, then launch KITSAMBA from your Home Screen.',true);
  }else{
    showHelp('Open your browser menu and choose Install app or Create shortcut if supported.',false);
  }
});
if(typeof navigator.getInstalledRelatedApps==='function'){
  navigator.getInstalledRelatedApps().then(apps=>{
    if(apps.some(app=>{
      // Never count the separate ai.kitsambawritesafrica.com app as
      // an installation of KITSAMBA Official.
      if(app.platform!=='webapp'||!app.url)return false;
      try{return new URL(app.url).origin==='https://kitsambawritesafrica.com'}
      catch{return false}
    })){
      markInstalled();
    }
  }).catch(()=>{});
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(error=>{
    console.warn('KITSAMBA offline support unavailable',error?.name||'Error');
  });
}
updateVisibility();
})();