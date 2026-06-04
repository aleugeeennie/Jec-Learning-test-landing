(function(){
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const nav = $('[data-nav]');
  const progress = $('.progress span');
  const navToggle = $('.nav-toggle');

  function setScrollState(){
    const y = window.scrollY || 0;
    if(nav) nav.classList.toggle('is-scrolled', y > 24);
    if(progress){
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
  }
  setScrollState();
  window.addEventListener('scroll', setScrollState, {passive:true});

  if(navToggle){
    navToggle.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded','false');
    }));
  }

  // Custom cursor
  const dot = $('.cursor-dot');
  const follower = $('.cursor-follower');
  let mouseX = -100, mouseY = -100, followX = -100, followY = -100;
  const canCursor = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(dot && follower && canCursor){
    window.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    }, {passive:true});
    const loop = () => {
      followX += (mouseX - followX) * 0.15;
      followY += (mouseY - followY) * 0.15;
      follower.style.transform = `translate(${followX}px, ${followY}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('a, button, .tilt, input, textarea, select, .faq-item').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
    });
  }

  // Intersection animations + counters
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  function animateCounter(el){
    if(el.dataset.done) return;
    el.dataset.done = 'true';
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const dur = 1300;
    function tick(now){
      const p = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(easeOutCubic(p) * target) + suffix;
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        if(entry.target.classList.contains('counter')) animateCounter(entry.target);
      }
    });
  }, {threshold:0.12, rootMargin:'0px 0px -6% 0px'});

  $$('.reveal, .split-title, .counter').forEach(el => io.observe(el));

  // Button ripple
  $$('.btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  // 3D tilt cards
  const tiltEls = $$('.tilt');
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    tiltEls.forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  // Hero parallax
  const heroTilt = $('[data-hero-tilt]');
  if(heroTilt && window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    window.addEventListener('mousemove', e => {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * -10;
      heroTilt.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }, {passive:true});
  }
  window.addEventListener('scroll', () => {
    if(heroTilt){
      const y = Math.min(70, window.scrollY * 0.08);
      heroTilt.style.setProperty('--parallax', `${y}px`);
    }
  }, {passive:true});

  // Tabs
  $$('[data-tabs]').forEach(tabs => {
    const buttons = $$('.tab-btn', tabs);
    const panels = $$('.tab-panel', tabs);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tab;
        buttons.forEach(b => b.classList.toggle('active', b === btn));
        panels.forEach(panel => panel.classList.toggle('active', panel.dataset.panel === id));
      });
    });
  });

  // FAQ
  $$('.faq-item button').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if(item) item.classList.toggle('active');
    });
  });

  // Form submit to thanks page
  const form = $('[data-lead-form]');
  if(form){
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      try{ sessionStorage.setItem('jecLead', JSON.stringify(data)); }catch(err){}
      const button = form.querySelector('button[type="submit"]');
      if(button){
        button.textContent = 'Solicitud enviada';
        button.disabled = true;
      }
      setTimeout(() => { window.location.href = 'gracias.html'; }, 650);
    });
  }

  // Thanks page personalization
  const nameSlot = $('[data-client-name]');
  if(nameSlot){
    try{
      const lead = JSON.parse(sessionStorage.getItem('jecLead') || '{}');
      if(lead.nombre){
        const first = String(lead.nombre).trim().split(/\s+/)[0];
        nameSlot.textContent = `, ${first}`;
      }
    }catch(err){}
  }

  // Particles
  function initParticles(canvas){
    const ctx = canvas.getContext('2d');
    if(!ctx) return;
    let w = 0, h = 0, dpr = 1, particles = [];
    const palette = ['rgba(24,152,200,.55)','rgba(88,200,120,.45)','rgba(248,148,40,.38)','rgba(14,33,74,.28)'];
    function resize(){
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, rect.width); h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count = Math.max(24, Math.min(70, Math.floor((w * h) / 26000)));
      particles = Array.from({length:count}, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.5,
        vx: -0.15 + Math.random() * 0.3,
        vy: -0.12 + Math.random() * 0.24,
        c: palette[Math.floor(Math.random() * palette.length)]
      }));
    }
    function draw(){
      ctx.clearRect(0,0,w,h);
      particles.forEach((p,i) => {
        p.x += p.vx; p.y += p.vy;
        if(p.x < -10) p.x = w + 10; if(p.x > w + 10) p.x = -10;
        if(p.y < -10) p.y = h + 10; if(p.y > h + 10) p.y = -10;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle = p.c; ctx.fill();
        for(let j=i+1;j<particles.length;j++){
          const q = particles[j];
          const dist = Math.hypot(p.x-q.x,p.y-q.y);
          if(dist < 110){
            ctx.globalAlpha = (1 - dist/110) * 0.16;
            ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.strokeStyle = 'rgba(24,152,200,.55)'; ctx.stroke(); ctx.globalAlpha = 1;
          }
        }
      });
      requestAnimationFrame(draw);
    }
    resize(); draw();
    window.addEventListener('resize', resize, {passive:true});
  }
  $$('canvas[data-particles]').forEach(initParticles);
})();
