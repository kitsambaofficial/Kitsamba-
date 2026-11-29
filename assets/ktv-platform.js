/* KITSAMBA TV: local video browsing, no external API required. */
(function(){
'use strict';
const player=document.getElementById('ktv-main-video');
if(!player)return;
const tiles=[...document.querySelectorAll('[data-ktv-video]')];
const filters=[...document.querySelectorAll('[data-ktv-filter]')];
const search=document.getElementById('ktv-search-input');
const form=document.getElementById('ktv-search-form');
const title=document.getElementById('ktv-now-title');
const meta=document.getElementById('ktv-now-meta');
const status=document.getElementById('ktv-action-status');
const count=document.getElementById('ktv-count');
const empty=document.getElementById('ktv-empty');
let category='All',index=0;
const data=tiles.map((tile,i)=>({tile,src:tile.querySelector('video').getAttribute('src'),title:tile.querySelector('strong').textContent,category:tile.dataset.category,i}));
function render(){
const term=search.value.trim().toLowerCase();let visible=0;
data.forEach(v=>{let yes=(category==='All'||v.category===category)&&(v.title.toLowerCase().includes(term)||v.category.toLowerCase().includes(term)||'kitsamba tv'.includes(term));v.tile.hidden=!yes;if(yes)visible++});
count.textContent=visible+' video'+(visible===1?'':'s');empty.hidden=visible!==0;
}
function select(i){
const v=data[i];if(!v)return;
index=i;player.pause();player.src=v.src;player.setAttribute('aria-label','Now playing '+v.title);player.load();
title.textContent=v.title;meta.textContent='KITSAMBA TV · '+v.category+' · Video '+String(i+1).padStart(2,'0');status.textContent='';
document.getElementById('ktv-watch').scrollIntoView({behavior:'smooth',block:'start'});
const attempt=player.play();if(attempt&&attempt.catch)attempt.catch(()=>{status.textContent='Press play to watch this video.'});
}
tiles.forEach((tile,i)=>tile.addEventListener('click',()=>select(i)));
filters.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.ktvFilter;filters.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});render()}));
search.addEventListener('input',render);
form.addEventListener('submit',e=>{e.preventDefault();render();document.getElementById('ktv-videos').scrollIntoView({behavior:'smooth'})});
document.getElementById('ktv-next').addEventListener('click',()=>select((index+1)%data.length));
document.getElementById('ktv-share').addEventListener('click',async()=>{const url=new URL(location.href);url.searchParams.set('video',String(index+1));try{if(navigator.share){await navigator.share({title:title.textContent,url:url.href});return}if(navigator.clipboard){await navigator.clipboard.writeText(url.href);status.textContent='Video link copied.';return}}catch(e){if(e.name==='AbortError')return}status.textContent='Copy this link: '+url.href});
const params=new URL(location.href).searchParams;const requested=Number(params.get('video'));if(Number.isInteger(requested)&&requested>0&&requested<=data.length){index=requested-1;player.src=data[index].src;title.textContent=data[index].title;meta.textContent='KITSAMBA TV · '+data[index].category+' · Video '+String(requested).padStart(2,'0');}
render();
})();