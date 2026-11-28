/* KITSAMBA site interactions — no external trackers or ad scripts. */
(function(){
  'use strict';
  const root=document.documentElement;
  // Sun and moon icon approach adapted from Kitsamba Writes Africa's theme.js.
  const sunIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"></path></svg>';
  const moonIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path></svg>';
  const getStored=()=>{try{return localStorage.getItem('kitsamba-theme')||localStorage.getItem('theme')}catch(e){return null}};
  const setTheme=(mode)=>{
    const theme=mode==='dark'?'dark':'light';
    root.dataset.theme=theme;
    root.style.colorScheme='only light'; // Prevent Android's automatic gray recoloring.
    const b=document.getElementById('kitsamba-theme-floating');
    if(b){b.innerHTML=theme==='dark'?sunIcon:moonIcon;b.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode');b.setAttribute('aria-pressed',String(theme==='dark'));b.title=theme==='dark'?'Switch to white mode':'Switch to black mode'}
    try{localStorage.setItem('kitsamba-theme',theme);localStorage.setItem('theme',theme)}catch(e){}
  };
  setTheme(root.dataset.theme||getStored()||'light');
  const toggle=document.getElementById('kitsamba-theme-floating');
  if(toggle)toggle.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));
  const menuButton=document.getElementById('menu');
  const menu=document.getElementById('nav');

  // Move WhatsApp to the upper-left of the header and the theme button into the navbar.
  const siteHeader=document.querySelector('header');
  const lessonsLink=document.querySelector('.kitsamba-floating a');
  if(siteHeader&&menuButton&&toggle){
    if(lessonsLink){
      lessonsLink.classList.add('nav-whatsapp');
      siteHeader.insertBefore(lessonsLink,siteHeader.querySelector('.logo')||siteHeader.firstChild);
    }
    toggle.classList.add('nav-theme');
    siteHeader.insertBefore(toggle,menuButton);
  }

  function openMenu(open){
    if(!menu||!menuButton)return;
    menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));
    menuButton.textContent=open?'Close ×':'Menu ☰';
    document.body.style.overflow=open?'hidden':'';
  }
  if(menu&&menuButton){
    openMenu(false);
    menuButton.addEventListener('click',()=>openMenu(menu.hidden));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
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
  const prompt=document.getElementById('prompt');
  const chatForm=document.getElementById('aiform');
  if(prompt&&chatForm){
    const status=document.getElementById('chatstatus');
    const messages=document.getElementById('chatmessages')||document.createElement('div');
    if(!messages.id){messages.id='chatmessages';messages.setAttribute('aria-live','polite');chatForm.parentNode.insertBefore(messages,chatForm)}
    if(status)status.textContent='KITSAMBA on-site guide: instant answers to common questions. This is not a generative AI service.';
    const topics=[
      {keys:['who is','biography','about kitsamba','about joshua'],text:'Kitsamba Joshua is a Ugandan website designer, web developer, writer and creative entrepreneur. Read his full story on the Biography page.'},
      {keys:['kizora','social network','messaging app'],text:'Kizora is a planned social networking and messaging platform for web and mobile. It has not launched; development is on hold while funding is sought.'},
      {keys:['sponsor','funding','partner'],text:'For sponsorship or partnership discussions, contact Kitsamba Joshua via WhatsApp on +256 756 208 230, or visit the Partnership page.'},
      {keys:['price','pricing','cost','quote','hire','client'],text:'Website design pricing depends on the number of pages, design requirements and features. Contact Kitsamba Joshua on WhatsApp (+256 756 208 230) for a personal quotation.'},
      {keys:['contact','whatsapp','telephone','phone','email'],text:'Contact Kitsamba Joshua on WhatsApp +256 756 208 230 or email kitsambajoshua03@gmail.com. You can also use the Contact page.'},
      {keys:['domain','hosting','publish','website design','build a website','development','coding','html','css'],text:'To build a website: define its purpose, plan the pages, design for phones and computers, develop with HTML/CSS/JavaScript, choose a domain and hosting, test, then publish. The full 10-part guide is in Kitsamba’s Web Design Theories.'},
      {keys:['zuckerberg','facebook','meta'],text:'Mark Zuckerberg is an inspiration to Kitsamba Joshua because he began programming early and helped build Facebook. Read the longer biography in the Inspiration page.'},
      {keys:['novel','story','write','book','literature','creative project'],text:'Kitsamba Joshua is also a writer and founder of Kitsamba Writes Africa, an initiative under development. One of his creative works is The Silence at 2 PM.'},
      {keys:['project','portfolio','work'],text:'Explore the Projects and Portfolio pages for Kitsamba Writes Africa, Kizora and website design work. Planned projects are marked as under development.'},
      {keys:['hello','hi','hey'],text:'Hello! Ask about Kitsamba Joshua, his projects, web design, technology, sponsorship or how to contact him.'}
    ];
    function answer(q){
      const lower=q.toLowerCase();
      for(const t of topics)if(t.keys.some(k=>lower.includes(k)))return t.text;
      return 'I can help with questions about Kitsamba Joshua, website design, Kizora, creative projects or sponsorship. For a personal answer, use WhatsApp: +256 756 208 230.';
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