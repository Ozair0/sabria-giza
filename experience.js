// Native touch momentum and keyboard navigation. Smooth only precision desktop wheels.
(() => {
  const precise = matchMedia('(hover: hover) and (pointer: fine)');
  let engine;
  function sync() {
    engine?.destroy();
    engine = undefined;
    if (!motion.matches && precise.matches && window.Lenis) {
      engine = new Lenis({
        lerp: .135, smoothWheel: true, syncTouch: false, autoRaf: true,
        stopInertiaOnNavigate: true,
        prevent: node => panel.open || node.matches?.('dialog, select, textarea, [data-native-scroll]')
      });
    }
  }
  sync();
  precise.addEventListener('change', sync);
  motion.addEventListener('change', sync);
  panel.setAttribute('data-lenis-prevent','');
  panel.addEventListener('toggle', () => { if(panel.open) engine?.stop(); else engine?.start() });
  panel.addEventListener('close', () => { engine?.start(); engine?.resize(); });
  // Allow links, filters, and keyboard shortcuts to interrupt wheel momentum.
  function interrupt(){
    if (!panel.open && engine?.isScrolling==='smooth') engine.scrollTo(scrollY,{immediate:true});
  }
  document.addEventListener('pointerdown',interrupt,{passive:true,capture:true});
  document.addEventListener('keydown',interrupt,true);
  document.addEventListener('click',interrupt,true);
  nav.id ||= 'primary-navigation';
  menu.setAttribute('aria-controls',nav.id);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && nav.contains(document.activeElement))menu.focus({preventScroll:true});
  },true);
  menu.addEventListener('click',e=>{
    if (e.detail===0 && nav.classList.contains('open'))nav.querySelector('button,a')?.focus();
  });
  document.addEventListener('focusin',e=>{
    if(!nav.contains(e.target) && !menu.contains(e.target) && nav.classList.contains('open'))toggleMenu(false);
  });
  const bar=document.createElement('div');
  bar.className='reading-line';
  bar.setAttribute('aria-hidden','true');
  document.body.append(bar);

  // Observe each element once. Animation is an enhancement, content starts visible.
  const ease='cubic-bezier(.17,.74,.19,1)';
  const reveal=new IntersectionObserver(changes=>{
    for (const {target:el,isIntersecting} of changes){
      if(!isIntersecting) continue;
      reveal.unobserve(el);
      if(motion.matches || !el.animate)continue;
      const many=el.matches('.tile, [data-stagger]');
      const pos=many?[...el.parentElement.children].filter(x=>!x.hidden).indexOf(el):0;
      const duration=many?780:660;
      const delay=innerWidth>760 ? Math.max(0,pos%3)*78 : 0;
      const anim=el.animate([{opacity:0,translate:'0 '+(many?'38':'22')+'px'},{opacity:1,translate:'0 0'}],
        {duration,delay,easing:ease,fill:'backwards'});
      const revealNow=()=>anim.finish();
      el.addEventListener('focusin',revealNow,{once:true});
      anim.onfinish=()=>el.removeEventListener('focusin',revealNow);
    }
  },{rootMargin:'0px 0px -2% 0px'});
  for(const el of $$('.tile, .section h2, [data-appear], [data-stagger]')){
    if(!el.closest('[data-no-reveal]')) reveal.observe(el);
  }
  const scenes=$$('[data-progress]');
  const dock=$('.voyage');
  let ticking=false, extent=0, exclusionZones=[];
  function measure(){
    extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    if(dock){
      const center=innerWidth/2, margin=dock.offsetWidth/2+6;
      exclusionZones=$$('main button:not(.tile), main summary, .area-select, .times, #chips, .control-set, main .feature, main .story a')
        .filter(el=>!el.closest('header,.hero,.daybook,.salon'))
        .map(el=>el.getBoundingClientRect())
        .filter(box=>box.height && box.left<center+margin && box.right>center-margin)
        .map(box=>[box.top+scrollY-83, box.bottom+scrollY+4]);
    }
    schedule();
  }
  function update(){
    ticking=false;
    const top=Math.max(0,scrollY), vh=innerHeight;
    const boxes=scenes.map(el=>el.getBoundingClientRect());
    const fraction=Math.min(1,top/extent);
    bar.style.transform='scaleX('+fraction+')';
    if(dock){
      const seen=top>vh*.83 && top<extent-100 && vh>540 &&
        !exclusionZones.some(([start,end])=>top+vh>start && top+vh<end);
      dock.classList.toggle('arrived',seen);
      dock.inert=!seen;
    }
    boxes.forEach((box,i)=>{
      const el=scenes[i];
      const clamp=x=>Math.min(1,Math.max(0,x));
      const value=el.dataset.progress==='pin'?clamp(-box.top/Math.max(1,box.height-vh)):
        el.dataset.progress==='opening'?clamp(-box.top/box.height):clamp((vh-box.top)/(box.height+vh));
      const p=motion.matches?(el.dataset.progress==='opening'?0:.5):value;
      if(el._lastProgress!==p){
        el._lastProgress=p;
        el.style.setProperty('--travel',p.toFixed(5));
      }
    });
  }
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  motion.addEventListener('change',schedule);
  measure();
})();
