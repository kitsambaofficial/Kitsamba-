/* K TV collections: viewers choose a category before seeing videos. */
(function(){
'use strict';
const player=document.getElementById('ktv-main-video');if(!player)return;

// Keep the existing website theme control accessible in K TV's own toolbar.
const themeButton=document.getElementById('kitsamba-theme-floating');
const toolbar=document.querySelector('.ktv-toolbar');
if(themeButton&&toolbar){toolbar.insertBefore(themeButton,toolbar.querySelector('.ktv-search'));}
const mobileMenu=document.getElementById('ktv-mobile-menu');
const sidebar=document.getElementById('ktv-sidebar');
if(mobileMenu&&sidebar){
  mobileMenu.addEventListener('click',()=>{
    const open=sidebar.classList.toggle('is-expanded');
    mobileMenu.setAttribute('aria-expanded',String(open));
    mobileMenu.setAttribute('aria-label',open?'Collapse navigation':'Show navigation');
  });
  sidebar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    sidebar.classList.remove('is-expanded');
    mobileMenu.setAttribute('aria-expanded','false');
  }));
}

const tiles=[...document.querySelectorAll('[data-ktv-video]')];
const filters=[...document.querySelectorAll('[data-ktv-filter]')];
const search=document.getElementById('ktv-search-input');
const form=document.getElementById('ktv-search-form');
const title=document.getElementById('ktv-now-title');
const meta=document.getElementById('ktv-now-meta');
const status=document.getElementById('ktv-action-status');
const count=document.getElementById('ktv-count');
const empty=document.getElementById('ktv-empty');
const categoryCards=[...document.querySelectorAll('[data-ktv-open]')];
const content=document.getElementById('ktv-collection-content');
const watch=document.getElementById('ktv-watch');
const collectionTitle=document.getElementById('ktv-current-collection');
const library=document.getElementById('ktv-videos');
const data=tiles.map((tile,i)=>({tile,src:tile.querySelector('video').getAttribute('src'),title:tile.querySelector('strong').textContent,category:tile.dataset.category,i}));
let collection='',filter='All',index=0;
function render(){
 const term=search.value.trim().toLowerCase();let visible=0;
 data.forEach(v=>{const matched=collection==='Entertainment'&&(filter==='All'||v.category===filter)&&(v.title.toLowerCase().includes(term)||v.category.toLowerCase().includes(term)||'kitsamba entertainment'.includes(term));v.tile.hidden=!matched;if(matched)visible++});
 count.textContent=visible+' video'+(visible===1?'':'s');empty.hidden=visible!==0||collection!=='Entertainment';
}
function openCollection(name,scroll=true){
 collection=name;content.hidden=false;watch.hidden=true;player.pause();
 collectionTitle.textContent=name==='More'?'More from K TV':name;
 library.hidden=name!=='Entertainment';
 document.querySelector('.ktv-chips').hidden=name!=='Entertainment';
 const existing=document.getElementById('ktv-coming-soon');if(existing)existing.remove();
 if(name!=='Entertainment'){
 const p=document.createElement('p');p.id='ktv-coming-soon';p.textContent=name==='Business'?'Business videos will appear here when published.':'More K TV video collections will appear here when published.';p.className='ktv-coming-soon';content.appendChild(p);
 }
 categoryCards.forEach(b=>{const active=b.dataset.ktvOpen===name;b.setAttribute('aria-expanded',String(active));b.classList.toggle('active',active)});
 filter='All';filters.forEach(b=>{b.classList.toggle('active',b.dataset.ktvFilter==='All');b.setAttribute('aria-pressed',String(b.dataset.ktvFilter==='All'))});
 if(scroll)search.value='';render();if(scroll)content.scrollIntoView({behavior:'smooth',block:'start'});
}
function select(i){
 const v=data[i];if(!v)return;
 if(collection!=='Entertainment')openCollection('Entertainment',false);
 index=i;player.pause();player.src=v.src;player.setAttribute('aria-label','Now playing '+v.title);player.load();
 title.textContent=v.title;meta.textContent='KITSAMBA TV · Entertainment · '+v.category;status.textContent='';watch.hidden=false;
 watch.scrollIntoView({behavior:'smooth',block:'start'});
 const result=player.play();if(result&&result.catch)result.catch(()=>{status.textContent='Press play to watch.'});
}
categoryCards.forEach(b=>b.addEventListener('click',()=>openCollection(b.dataset.ktvOpen)));
document.getElementById('ktv-close-collection').addEventListener('click',()=>{player.pause();collection='';content.hidden=true;watch.hidden=true;categoryCards.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-expanded','false')});document.querySelector('.ktv-categories').scrollIntoView({behavior:'smooth'})});
tiles.forEach((tile,i)=>tile.addEventListener('click',()=>select(i)));
filters.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.ktvFilter;filters.forEach(b=>{const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});render()}));
search.addEventListener('input',()=>{if(search.value.trim()&&collection!=='Entertainment')openCollection('Entertainment',false);render()});
form.addEventListener('submit',e=>{e.preventDefault();if(collection!=='Entertainment')openCollection('Entertainment',false);render();library.scrollIntoView({behavior:'smooth'})});
document.getElementById('ktv-next').addEventListener('click',()=>select((index+1)%data.length));
document.getElementById('ktv-share').addEventListener('click',async()=>{const url=new URL(location.href);url.searchParams.set('video',String(index+1));try{if(navigator.share){await navigator.share({title:title.textContent,url:url.href});return}if(navigator.clipboard){await navigator.clipboard.writeText(url.href);status.textContent='Video link copied.';return}}catch(e){if(e.name==='AbortError')return}status.textContent='Video link: '+url.href});
document.querySelectorAll('a[href="#ktv-watch"],a[href="#ktv-videos"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openCollection('Entertainment');}));
const requested=Number(new URL(location.href).searchParams.get('video'));
if(Number.isInteger(requested)&&requested>=1&&requested<=data.length){openCollection('Entertainment',false);index=requested-1;player.src=data[index].src;title.textContent=data[index].title;meta.textContent='KITSAMBA TV · Entertainment · '+data[index].category;watch.hidden=false}
render();
})();