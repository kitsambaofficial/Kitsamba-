/* KITSAMBA site interactions — no external trackers or ad scripts. */
(function(){
  'use strict';
  // KITSAMBA Watch: one active video at a time, accessible native playback controls.
  document.addEventListener('click',function(event){
    const play=event.target.closest('[data-cinema-play]');
    if(!play)return;
    const card=play.closest('[data-cinema-card]');const video=card&&card.querySelector('video');
    if(!video)return;
    document.querySelectorAll('[data-cinema-card] video').forEach(function(other){if(other!==video)other.pause()});
    card.classList.add('is-playing');
    video.controls=true;
    const playing=video.play();
    if(playing&&typeof playing.catch==='function')playing.catch(function(){card.classList.remove('is-playing')});
  });
  document.addEventListener('pause',function(event){
    if(event.target.matches&&event.target.matches('[data-cinema-card] video')){
      // Keep native controls visible for resuming a paused movie.
    }
  },true);
  document.addEventListener('ended',function(event){
    if(event.target.matches&&event.target.matches('[data-cinema-card] video'))event.target.closest('[data-cinema-card]').classList.remove('is-playing');
  },true);

  // If a remote editorial thumbnail is blocked or unavailable, replace it with
  // a matching original KITSAMBA illustration kept in this repository.
  const localTheoryFallbacks=[
    'theory-01-purpose.svg','theory-02-people.svg','theory-03-responsive.svg',
    'theory-04-development.svg','theory-05-domain.svg','theory-06-hosting.svg',
    'theory-07-publishing.svg','theory-08-security.svg',
    'theory-09-improvement.svg','theory-10-innovation.svg'
  ];
  document.querySelectorAll('.page-index .theorytitles .theory-photo').forEach((photo,index)=>{
    if(!/^https?:/i.test(photo.getAttribute('src')||''))return;
    photo.addEventListener('error',()=>{
      if(photo.dataset.localFallback==='tried')return;
      photo.dataset.localFallback='tried';
      const fallback=localTheoryFallbacks[index];
      if(fallback)photo.src='assets/illustrations/'+fallback;
    },{once:true});
  });

  const root=document.documentElement;
  // Sun and moon icon approach adapted from Kitsamba Writes Africa's theme.js.
  const sunIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"></path></svg>';
  const moonIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path></svg>';
  const getStored=()=>{try{return localStorage.getItem('kitsamba-theme')||localStorage.getItem('theme')}catch(e){return null}};
  const setTheme=(mode)=>{
    const theme=mode==='dark'?'dark':'light';
    root.dataset.theme=theme;
    root.style.colorScheme='only light'; // Prevent Android's automatic gray recoloring.
    const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.content=theme==='dark'?'#000000':'#ffffff';
    const b=document.getElementById('kitsamba-theme-floating');
    if(b){b.innerHTML=theme==='dark'?sunIcon:moonIcon;b.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode');b.setAttribute('aria-pressed',String(theme==='dark'));b.title=theme==='dark'?'Switch to white mode':'Switch to black mode'}
    try{localStorage.setItem('kitsamba-theme',theme);localStorage.setItem('theme',theme)}catch(e){}
  };
  setTheme(root.dataset.theme||getStored()||'light');
  const toggle=document.getElementById('kitsamba-theme-floating');
  if(toggle)toggle.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));
  const menuButton=document.getElementById('menu');
  const menu=document.getElementById('nav');

  // Keep the theme switch on the right of the navigation; center Menu with CSS.
  const siteHeader=document.querySelector('header');
  if(siteHeader&&menuButton&&toggle){
    toggle.classList.add('nav-theme');
    siteHeader.insertBefore(toggle,menuButton.nextSibling);
  }
  // Keep the KTV destination visible beside the theme toggle on every page.
  // The existing KITSAMBA TV link inside the full menu is preserved.
  if(siteHeader&&menuButton&&!siteHeader.querySelector('.kitsamba-nav-ktv')){
    const ktv=document.createElement('a');
    ktv.className='kitsamba-nav-ktv';
    ktv.href='tv.html';
    ktv.setAttribute('aria-label','Open KITSAMBA TV');
    ktv.title='Watch KITSAMBA TV';
    const mark=document.createElement('img');
    mark.src='assets/ktv-logo.svg?v=ugtv1';
    mark.alt='';
    mark.width=88;
    mark.height=38;
    // Logo artwork is the complete KTV identity; no duplicate black text.
    ktv.append(mark);
    const themeInHeader=siteHeader.querySelector('#kitsamba-theme-floating');
    siteHeader.insertBefore(ktv,themeInHeader||menuButton.nextSibling);
    if(location.pathname.endsWith('/tv.html'))ktv.setAttribute('aria-current','page');
  }

  // Website Lectures stays on-site, readable and draggable like AssistiveTouch.
  // It is a link: a tap opens WhatsApp, while a drag only changes its position.
  const lessonsLink=document.querySelector('.kitsamba-floating a, .sidebar a.whatsapp');
  if(lessonsLink){
    lessonsLink.classList.add('lessons-float');
    const label=lessonsLink.querySelector('span');
    if(label)label.textContent='Kitsamba Website Lectures';
    lessonsLink.setAttribute('aria-label','Kitsamba Website Lectures on WhatsApp. Drag to move.');
    lessonsLink.title='Kitsamba Website Lectures — drag to move, tap to join';
    document.body.appendChild(lessonsLink);

    const storageKey='kitsamba-lessons-position';
    function placeLessons(left,top){
      const box=lessonsLink.getBoundingClientRect();
      const x=Math.max(8,Math.min(left,window.innerWidth-box.width-8));
      const y=Math.max(8,Math.min(top,window.innerHeight-box.height-8));
      lessonsLink.style.left=x+'px';
      lessonsLink.style.top=y+'px';
      lessonsLink.style.right='auto';
      lessonsLink.style.bottom='auto';
    }
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){
        requestAnimationFrame(()=>placeLessons(saved.x,saved.y));
      }
    }catch(e){}
    let drag=null,dragged=false,suppressClick=false;
    lessonsLink.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      const box=lessonsLink.getBoundingClientRect();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:box.left,top:box.top};
      dragged=false;
      try{lessonsLink.setPointerCapture(event.pointerId)}catch(e){}
    });
    lessonsLink.addEventListener('pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!dragged&&Math.hypot(dx,dy)<7)return;
      dragged=true;
      placeLessons(drag.left+dx,drag.top+dy);
      event.preventDefault();
    });
    function finishDrag(event){
      if(!drag||event.pointerId!==drag.id)return;
      if(dragged){
        suppressClick=true;
        const box=lessonsLink.getBoundingClientRect();
        try{localStorage.setItem(storageKey,JSON.stringify({x:box.left,y:box.top}))}catch(e){}
        setTimeout(()=>{suppressClick=false},500);
      }
      drag=null;
    }
    lessonsLink.addEventListener('pointerup',finishDrag);
    lessonsLink.addEventListener('pointercancel',finishDrag);
    lessonsLink.addEventListener('click',event=>{
      if(suppressClick){event.preventDefault();event.stopImmediatePropagation();suppressClick=false}
    },true);
    window.addEventListener('resize',()=>{
      if(lessonsLink.style.left){
        const box=lessonsLink.getBoundingClientRect();
        placeLessons(box.left,box.top);
      }
    });
  }

  // Add website design to the shared navigation on all official pages.
  if(menu){
    const links=menu.querySelector('.menulinks');
    if(links&&!links.querySelector('a[href="website-design.html"]')){
      const link=document.createElement('a');
      link.href='website-design.html';
      link.textContent='WEBSITE DESIGN';
      links.insertBefore(link,links.querySelector('a[href="contact.html"]')||null);
    }
  }
  function openMenu(open){
    if(!menu||!menuButton)return;
    menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));
    menuButton.textContent=open?'Close ×':'Menu ☰';
    document.body.style.overflow=open?'hidden':'';
    if(open)requestAnimationFrame(()=>menu.querySelector('a[href]')?.focus());
  }
  if(menu&&menuButton){
    openMenu(false);
    menuButton.addEventListener('click',()=>openMenu(menu.hidden));
    document.addEventListener('keydown',e=>{
      if(menu.hidden)return;
      if(e.key==='Escape'){e.preventDefault();openMenu(false);menuButton.focus();return}
      if(e.key==='Tab'){
        const focusables=[menuButton,...menu.querySelectorAll('a[href]')];
        if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables[focusables.length-1].focus()}
        else if(!e.shiftKey&&document.activeElement===focusables[focusables.length-1]){e.preventDefault();focusables[0].focus()}
      }
    });
    menu.querySelectorAll('a').forEach(a=>{
      if(a.getAttribute('href')===(location.pathname.split('/').pop()||'index.html'))a.setAttribute('aria-current','page');
      a.addEventListener('click',()=>openMenu(false));
    });
  }
  document.querySelectorAll('form.preview').forEach(form=>{
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(!form.reportValidity())return;
      const name=form.querySelector('input[autocomplete="name"]')?.value.trim()||'Visitor';
      const email=form.querySelector('input[type="email"]')?.value.trim()||'';
      const message=form.querySelector('textarea')?.value.trim()||'';
      if(!message)return;
      const msg='Hello Kitsamba Joshua, I would like to discuss a partnership.\nName: '+name+'\nEmail: '+email+'\nMessage: '+message;
      const url='https://wa.me/256756208230?text='+encodeURIComponent(msg);
      const s=form.querySelector('[role="status"]');
      if(s)s.textContent='Opening WhatsApp with your message. Please tap Send in WhatsApp.';
      window.location.href=url;
    });
  });
  // Accessible in-page photo gallery: no new tab, arrow keys and Escape supported.
  const photos=Array.from(document.querySelectorAll('[data-gallery-image]'));
  if(photos.length && typeof HTMLDialogElement!=='undefined'){
    const dialog=document.createElement('dialog');dialog.className='gallery-lightbox';dialog.setAttribute('aria-label','KITSAMBA photo viewer');
    const inner=document.createElement('div');inner.className='gallery-lightbox-inner';
    const toolbar=document.createElement('div');toolbar.className='gallery-lightbox-top';
    const counter=document.createElement('strong');counter.setAttribute('aria-live','polite');
    const actions=document.createElement('div');actions.className='gallery-lightbox-controls';
    const button=(label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;return b;};
    const prev=button('← Previous'),next=button('Next →'),close=button('Close ×');
    actions.append(prev,next,close);toolbar.append(counter,actions);
    const img=document.createElement('img');img.className='gallery-lightbox-image';
    const caption=document.createElement('p');caption.className='gallery-lightbox-caption';
    inner.append(toolbar,img,caption);dialog.append(inner);document.body.append(dialog);
    let current=0;
    function show(i){
      current=(i+photos.length)%photos.length;
      const a=photos[current];img.src=a.href;img.alt=a.querySelector('img')?.alt||'Gallery photograph';
      caption.textContent=img.alt;counter.textContent=(current+1)+' / '+photos.length;
      if(!dialog.open)dialog.showModal();close.focus();
    }
    prev.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});
    dialog.addEventListener('close',()=>photos[current]?.focus());
    photos.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();show(i)}));
  }
  const prompt=document.getElementById('prompt');
  const chatForm=document.getElementById('aiform');
  if(prompt&&chatForm){
    const status=document.getElementById('chatstatus');
    const messages=document.getElementById('chatmessages')||document.createElement('div');
    if(!messages.id){messages.id='chatmessages';messages.setAttribute('aria-live','polite');chatForm.parentNode.insertBefore(messages,chatForm)}
    if(status)status.textContent='KITSAMBA on-site guide: instant answers to common questions. This is not a generative AI service.';
    const topics=[
      {keys:['who is','biography','about kitsamba','about joshua'],text:'Kitsamba Joshua is a Ugandan website designer, web developer, writer and creative entrepreneur. Read his full story on the Biography page.'},
      {keys:['kixora','social network','messaging app'],text:'Kixora is a planned social networking and messaging platform for web and mobile. It has not launched; development is on hold while funding is sought.'},
      {keys:['sponsor','funding','partner'],text:'For sponsorship or partnership discussions, contact Kitsamba Joshua via WhatsApp on +256 756 208 230, or visit the Partnership page.'},
      {keys:['price','pricing','cost','quote','hire','client'],text:'Website design pricing depends on the number of pages, design requirements and features. Contact Kitsamba Joshua on WhatsApp (+256 756 208 230) for a personal quotation.'},
      {keys:['contact','whatsapp','telephone','phone','email'],text:'Contact Kitsamba Joshua on WhatsApp +256 756 208 230 or email kitsambajoshua03@gmail.com. You can also use the Contact page.'},
      {keys:['domain','hosting','publish','website design','build a website','development','coding','html','css'],text:'To build a website: define its purpose, plan the pages, design for phones and computers, develop with HTML/CSS/JavaScript, choose a domain and hosting, test, then publish. The full 10-part guide is in Kitsamba’s Web Design Theories.'},
      {keys:['zuckerberg','facebook','meta'],text:'Mark Zuckerberg is an inspiration to Kitsamba Joshua because he began programming early and helped build Facebook. Read the longer biography in the Inspiration page.'},
      {keys:['novel','story','write','book','literature','creative project'],text:'Kitsamba Joshua is also a writer and founder of Kitsamba Writes Africa, an initiative under development. One of his creative works is The Silence at 2 PM.'},
      {keys:['project','portfolio','work'],text:'Explore the Projects and Portfolio pages for Kitsamba Writes Africa, Kixora and website design work. Planned projects are marked as under development.'},
      {keys:['hello','hi','hey'],text:'Hello! Ask about Kitsamba Joshua, his projects, web design, technology, sponsorship or how to contact him.'}
    ];
    function answer(q){
      const lower=q.toLowerCase();
      for(const t of topics)if(t.keys.some(k=>lower.includes(k)))return t.text;
      return 'I can help with questions about Kitsamba Joshua, website design, Kixora, creative projects or sponsorship. For a personal answer, use WhatsApp: +256 756 208 230.';
    }
    function addMessage(label,message){
      const item=document.createElement('div');item.className='chatmsg';
      const who=document.createElement('strong');who.textContent=label;
      const body=document.createElement('span');body.textContent=message;
      item.append(who,body);messages.appendChild(item);messages.scrollTop=messages.scrollHeight;
    }
    chatForm.addEventListener('submit',e=>{
      e.preventDefault();const q=prompt.value.trim();if(!q)return;
      addMessage('You',q);addMessage('KITSAMBA GUIDE',answer(q));prompt.value='';prompt.focus();
    });
    const newChat=document.getElementById('newchat');
    if(newChat)newChat.addEventListener('click',()=>{messages.replaceChildren();prompt.value='';prompt.focus()});
    document.querySelectorAll('.aimode').forEach(b=>b.addEventListener('click',()=>{prompt.value=b.dataset.mode||b.textContent;prompt.focus()}));
  }
})();