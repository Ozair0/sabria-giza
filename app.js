const brand = "Sabria";
const items = [
  [
    "The Palm Suite",
    "One bedroom · 98 m²",
    "p5",
    "A shaded loggia for slow mornings, a stone bath, and discreet access to the pool pavilion."
  ],
  [
    "Garden Residence",
    "Two bedrooms · 176 m²",
    "p4",
    "A kitchen designed around a single slab of travertine opens to a private palm court."
  ],
  [
    "The Grand Terrace",
    "Three bedrooms · 318 m²",
    "p2",
    "Unbroken views of the plateau from a wraparound terrace with a private plunge pool."
  ]
];
const cta = "Arrange a visit";
const choice = [
  "Visit",
  "Sunrise tour",
  "Afternoon visit",
  "Sunset tour"
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const panel = $('dialog');
const menu = $('.menu');
const nav = $('header nav');
function toggleMenu(open){
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
function display(html){
  $('#content').innerHTML = html;
  panel.setAttribute('aria-label', $('#content h2')?.textContent || brand);
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && (e.clientX<panel.getBoundingClientRect().left || e.clientX>panel.getBoundingClientRect().right || e.clientY<panel.getBoundingClientRect().top || e.clientY>panel.getBoundingClientRect().bottom))panel.close()};
const key=document.title+'-saved';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function saveLabel(i){return saved.includes(i)?'♥ Saved':'♡ Save'}
function markSaved(){
  for (const tile of $$('.tile[data-item]')) tile.classList.toggle('is-kept',saved.includes(Number(tile.dataset.item)));
  for (const button of $$('[data-saved]')) {
    if (!button.dataset.caption) button.dataset.caption=button.textContent.trim();
    button.setAttribute('aria-label',button.dataset.caption+' ('+saved.length+')');
  }
}
saved=Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&items[i]):[];
markSaved();
function detail(i,focus){
  const [name,info,photo,body]=items[i];
  const visible=$$('.tile[data-item]').filter(el=>!el.hidden).map(el=>Number(el.dataset.item));
  const choices=visible.includes(i)?visible:items.map((_,j)=>j);
  const index=choices.indexOf(i);
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="switches" ${choices.length===1?'hidden':''}>
    <button aria-label="Previous property" id="prev-property">←</button>
    <span aria-live="polite">${brand} &nbsp; / &nbsp; ${index+1} of ${choices.length}</span>
    <button aria-label="Next property" id="next-property">→</button></div>
    <h2>${name}</h2><b>${info}</b><p>${body}</p><div class="row">
    <button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save" aria-pressed="${saved.includes(i)}">${saveLabel(i)}</button></div></div>`);
  panel.setAttribute('aria-label',name);
  const change=(step)=>{
    if(choices.length>1)detail(choices[(index+step+choices.length)%choices.length],step>0?'#next-property':'#prev-property');
  };
  $('#next-property').onclick=()=>change(1);
  $('#prev-property').onclick=()=>change(-1);
  if (focus) $(focus).focus({preventScroll:true});
  const picture=$('dialog .detail');
  if(!motion.matches) picture.animate([{opacity:.35},{opacity:1}],{duration:245});
  let start;
  picture.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  picture.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);
    start=null;
  },{passive:true});
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
    $('#save').setAttribute('aria-pressed',saved.includes(i));
    markSaved();
  };
}
panel.addEventListener('keydown',e=>{
  if(!$('#next-property')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    $(e.key==='ArrowLeft'?'#prev-property':'#next-property').click();
  }
});
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<button class="saved-line" data-item="${i}"><img alt="" src="assets/${items[i][2]}.webp"><span>${items[i][0]}<small>${items[i][1]}</small></span>↗</button>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p><button class="action" data-item="0">Browse the collection ↗</button>')+'</div>');
}
function inquiry(topic){
  const today=new Date();
  today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  const min=today.toISOString().slice(0,10);
  display(`<form class="inner" id="request"><div class="eyebrow">${brand}</div><h2>${topic}</h2><p>Prepare a personal request.</p>
    <label>Your name<input required maxlength="80" name="guest" autocomplete="name" placeholder="Full name"></label>
    <div class="row"><label>Preferred date<input type="date" name="date" required min="${min}"></label>
    <label>${choice[0]}<select name="preference">${choice.slice(1).map(t=>'<option>'+t+'</option>').join('')}</select></label></div>
    <label>Notes<textarea name="notes" maxlength="1200" placeholder="What would you like to know?"></textarea></label>
    <button class="action">Prepare request ↗</button><p class="note">Concept site. You can copy or download your draft. Nothing is sent or booked.</p></form>`);
  $('#request').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target);
    const draft=[brand+' — '+topic,data.get('guest'), 'Preferred date: '+data.get('date'),choice[0]+': '+data.get('preference'),data.get('notes')].join('\n');
    display('<div class="inner"><div class="eyebrow">Private draft</div><h2>Your request</h2><textarea aria-label="Your request" readonly></textarea><p class="note">Save this draft for your records. No request has been sent.</p><div class="row"><a class="action" download="request.txt">Download draft ↓</a><button id="copy" class="pill">Copy text</button></div></div>');
    $('.inner textarea').value=draft;
    $('.inner a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(draft);
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(draft);$('#copy').textContent='Copied'}
      catch{$('.inner textarea').select();$('#copy').textContent='Select and copy'}
    };
  };
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.menu'))toggleMenu(false);
  const el=e.target.closest('button,a');
  if(!el)return;
  if(el.hasAttribute('data-item'))detail(+el.dataset.item);
  if(el.dataset.inquire)inquiry(el.dataset.inquire);
  if(el.hasAttribute('data-saved'))shortlist();
});

// Keep the prologue independent of scroll. Start exploring on the first gesture.
(() => {
  const hero = $('.hero');
  const opening = $('.sab-opening');
  const story = $('.sab-story');
  const sticky = $('.sab-sticky');
  const portal = $('.sab-portal');
  const court = $('.sab-portal img');
  const text = $('.sab-paper');
  const flower = $('.sab-ornament svg');
  const caption = $('.sab-portal figcaption');
  const invitation = $('.sab-invitation');
  const mountain = invitation.querySelector('img');

  const skip = () => hero.classList.add('sab-ready');
  if (motion.matches || scrollY > 10 || location.hash) skip();
  opening.addEventListener('animationend', e => { if(e.target === opening) skip(); });
  ['pointerdown','keydown','wheel','scroll'].forEach(type =>
    addEventListener(type, skip, {once:true, passive:true})
  );

  // The same swipe, click and arrow-key behavior is used by both galleries.
  function carousel(region, photos, update) {
    const controls = region.querySelector('.sab-switch');
    const [previous, next] = controls.querySelectorAll('button');
    const counter = controls.querySelector('.sab-index');
    let index=0;
    function advance(step) {
      index = (index + step + photos.length) % photos.length;
      photos.forEach((photo,i)=>{
        photo.classList.toggle('sab-active',i===index);
        photo.setAttribute('aria-hidden', String(i !== index));
      });
      counter.firstChild.textContent = String(index+1).padStart(2,'0')+' ';
      counter.style.setProperty('--sab-fraction',(index+1)/photos.length);
      update(index);
    }
    previous.addEventListener('click', () => advance(-1));
    next.addEventListener('click', () => advance(1));
    region.addEventListener('keydown', e=>{
      if (e.target.closest('nav') || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      advance(e.key==='ArrowLeft'?-1:1);
    });
    let start;
    region.addEventListener('touchstart', e=>{
      start = e.touches.length===1 && !e.target.closest('a,button') ? e.touches[0] : null;
    }, {passive:true});
    region.addEventListener('touchend',e=>{
      if(!start || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX-start.clientX;
      const dy = e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5) advance(dx>0?-1:1);
      start=null;
    },{passive:true});
  }
  carousel(hero, $$('.sab-landscape'), i => {
    hero.dataset.landscape=i;
  });
  carousel($('.sab-gallery'), $$('.sab-frames img'), i => {
    $$('.sab-descriptions article').forEach((el,n)=>el.hidden=i!==n);
    $('.sab-time').style.setProperty('--sab-sun',[-51,20,72][i]+'deg');
  });

  // A single frame reads the visible sections first and only then writes styles.
  const clamp = number => Math.min(1,Math.max(0,number));
  const ease = x => x*x*(3-2*x);
  const wide = matchMedia('(min-width:761px)');
  const low = matchMedia('(max-height:580px)');
  let raf=0;
  function draw(){
    raf=0;
    if(motion.matches) return;
    const h=hero.getBoundingClientRect();
    const r=story.getBoundingClientRect();
    const pin=sticky.clientHeight;
    const f=invitation.getBoundingClientRect();
    const height=innerHeight;
    if (h.bottom>=-30) {
      const progress=clamp(-h.top/h.height);
      hero.style.setProperty('--sab-drift',progress*h.height*.26+'px');
      hero.style.setProperty('--sab-perspective',1+progress*.075);
      hero.style.setProperty('--sab-type-shift',-progress*95+'px');
      hero.style.setProperty('--sab-type-alpha',1-ease(clamp(progress*1.8)));
    }
    if (!low.matches && r.bottom>=0 && r.top<=height) {
      const t=clamp(-r.top/Math.max(1,r.height-pin));
      const open=ease(clamp((t-.035)*1.38));
      const left=1-open;
      const storyText=1-ease(clamp(t*3.1));
      const pull=clamp((height-r.top)/(height+r.height));
      const showCaption=ease(clamp((t-.47)/.33));
      const top=wide.matches ? (innerWidth<height?17:8) : 42;
      const inset=wide.matches ? [top,7,top,53] : [top,6,7,6];
      const arch=(wide.matches?30:55)*left;
      portal.style.clipPath='inset('+inset.map(n=>n*left+'%').join(' ')+' round '+arch+'vw '+arch+'vw 0 0)';
      court.style.transform='translate3d('+(wide.matches?20*left:0)+'%,'+((wide.matches?0:15*left)-7*pull)+'%,0) scale('+(1.08-.08*open)+')';
      flower.style.transform='rotate('+pull*115+'deg)';
      text.style.opacity=storyText;
      text.style.visibility=storyText>0?'visible':'hidden';
      text.style.transform=wide.matches?'translateX('+(-10*open)+'vw)':'translateY('+(-12*open)+'svh)';
      caption.style.opacity=showCaption;
      caption.lastElementChild.style.transform='translateY('+(42*(1-showCaption))+'px)';
    }
    if (f.bottom>=0 && f.top<=height) {
      const t=clamp((height-f.top)/(height+f.height));
      mountain.style.transform='translate3d(0,'+((t-.5)*18)+'%,0)';
    }
  }
  function schedule(){
    if(!raf && !motion.matches) raf=requestAnimationFrame(draw);
  }
  function reset(){
    [hero,text,portal,court,flower,caption,caption.lastElementChild,mountain].forEach(el=>el.removeAttribute('style'));
    schedule();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  motion.addEventListener('change',reset);
  low.addEventListener('change',reset);
  schedule();
})();

// Each chapter arrives once. Keyboard focus and reduced motion keep it readable.
(() => {
  if(motion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry=>entry.isIntersecting).forEach(({target})=>{
      target.classList.replace('sab-soon','sab-shown');
      observer.unobserve(target);
    });
  }, {threshold:0,rootMargin:'0px 0px 3% 0px'});
  const parts = [
    ['.sab-paper > :not(.sab-ornament)',0],
    ['.sab-gallery > .sab-eyebrow,.sab-gallery > h2',0],
    ['.sab-gallery .sab-frames',0],
    ['.sab-gallery .sab-descriptions',.14],
    ['.sab-invitation div > svg,.sab-invitation h2',0],
  ];
  parts.forEach(([selector,delay])=>{
    $$(selector).forEach((el,i)=>{
      el.style.setProperty('--sab-delay',delay+i*.075+'s');
      el.classList.add('sab-soon');
      observer.observe(el);
    });
  });
})();
