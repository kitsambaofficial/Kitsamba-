/* KITSAMBA Official install experience; separate from KITSAMBA AI. */
(function(){
'use strict';
if(!['kitsambawritesafrica.com','www.kitsambawritesafrica.com'].includes(location.hostname))return;
const header=document.querySelector('body.kitsamba-editorial header');
if(!header)return;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroid=/Android/.test(navigator.userAgent);
const isMobile=isIOS||isAndroid||/Mobile/i.test(navigator.userAgent);
const installedKey='kitsamba-official-app-installed-v1';
const previouslyInstalled=()=>{try{return localStorage.getItem(installedKey)==='yes'}catch(e){return false}};
const setInstalled=value=>{try{if(value)localStorage.setItem(installedKey,'yes');else localStorage.removeItem(installedKey)}catch(e){}};
let promptEvent=null,knownInstalled=previouslyInstalled();
const button=document.createElement('button');
button.id='kitsamba-install-app';
button.type='button';
button.className='kitsamba-install-app';
button.setAttribute('aria-label','Install KITSAMBA Official app');
button.title='Install KITSAMBA Official';
button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/></svg><span>Install App</span>';
header.insertBefore(button,header.querySelector('#kitsamba-theme-floating')||null);
const label=button.querySelector('span');
const dialog=document.createElement('dialog');
dialog.className='kitsamba-install-dialog';
dialog.setAttribute('aria-labelledby','kitsambaInstallTitle');
dialog.innerHTML='<div class="kitsamba-install-dialog-head"><img src="assets/kitsamba-app-192.png" width="60" height="60" alt=""><div><h2 id="kitsambaInstallTitle">KITSAMBA Official App</h2><p>Your website, right on your Home Screen.</p></div></div><p id="kitsambaInstallInstructions"></p><div class="kitsamba-install-dialog-actions"><button type="button" class="kitsamba-install-confirm" hidden>I\'ve added it</button><button type="button" class="kitsamba-install-close">Close</button></div>';
document.body.append(dialog);
const close=dialog.querySelector('.kitsamba-install-close');
const confirm=dialog.querySelector('.kitsamba-install-confirm');
const instructions=dialog.querySelector('#kitsambaInstallInstructions');
close.addEventListener('click',()=>{if(dialog.open)dialog.close();else dialog.hidden=true});
dialog.addEventListener('click',event=>{if(event.target===dialog&&dialog.open)dialog.close()});
function showHelp(message,markOption){
  instructions.textContent=message;
  confirm.hidden=!markOption;
  if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}
  else{dialog.hidden=false;dialog.setAttribute('open','')}
}
function display(){
  if(standalone()){button.hidden=true;return}
  button.hidden=!(isMobile||promptEvent||knownInstalled);
  const installed=knownInstalled;
  label.textContent=installed?'Open App':'Install App';
  button.title=installed?'Open your KITSAMBA app':'Install KITSAMBA Official on your phone';
  button.setAttribute('aria-label',button.title);
  button.classList.toggle('is-installed',installed);
}
confirm.addEventListener('click',()=>{
  setInstalled(true);knownInstalled=true;display();
  if(dialog.open)dialog.close();else dialog.hidden=true;
});
window.addEventListener('beforeinstallprompt',event=>{
  // Chromium provides a browser-controlled confirmation; never install silently.
  event.preventDefault();
  promptEvent=event;
  if(knownInstalled){knownInstalled=false;setInstalled(false)}
  display();
});
window.addEventListener('appinstalled',()=>{
  knownInstalled=true;setInstalled(true);promptEvent=null;display();
});
button.addEventListener('click',async()=>{
  if(knownInstalled){
    showHelp('KITSAMBA is installed on this device. Tap its KITSAMBA icon on your Home Screen to launch it. On supported Android devices, opening its website link may switch to the installed app automatically.',false);
    return;
  }
  if(promptEvent){
    const event=promptEvent;promptEvent=null;
    try{
      await event.prompt();
      const choice=await event.userChoice;
      // appinstalled is the authoritative installation signal.
      if(choice?.outcome==='accepted')setTimeout(display,600);
      else display();
    }catch(error){
      display();
      showHelp('Your browser could not show the install prompt. Open the browser menu and choose Install app or Add to Home Screen.',false);
    }
    return;
  }
  if(typeof navigator.install==='function'){
    try{await navigator.install();return}catch(error){}
  }
  if(isIOS){
    showHelp('On your iPhone or iPad: tap the Share icon in the browser, choose Add to Home Screen, select Open as Web App if shown, then tap Add. The KITSAMBA icon will appear on your Home Screen.',true);
  }else if(isAndroid){
    showHelp('On Android: open Chrome’s ⋮ menu and choose Install app or Add to Home Screen. Confirm the installation, then open KITSAMBA from your phone’s Home Screen.',true);
  }else{
    showHelp('Use your browser’s menu and select Install app or Create shortcut if supported.',false);
  }
});
if(navigator.getInstalledRelatedApps){
  navigator.getInstalledRelatedApps().then(apps=>{
    if(apps.some(app=>app.platform==='webapp'&&(app.url?.includes('kitsambawritesafrica.com')||app.id==='/'))){
      knownInstalled=true;setInstalled(true);display();
    }
  }).catch(()=>{});
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(error=>{
    console.warn('KITSAMBA app offline support unavailable',error?.name||'Error');
  });
}
display();
})();
