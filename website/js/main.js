/* Main: bindings, theme, smooth scroll, scroll choreography and interactions. */
(function () {
  'use strict';
  const D = window.DATA, S = D.series;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = !!(window.gsap && window.ScrollTrigger);
  if (G) gsap.registerPlugin(ScrollTrigger);

  // ---------- computed text ----------
  $$('[data-k]').forEach(el => { const v = D.text[el.dataset.k]; if (v != null) el.textContent = v; });

  // ---------- ledger tiles ----------
  function spark(vals, big) {
    const w = 300, h = big ? 96 : 46, pad = 8, max = Math.max(...vals) * 1.1;
    const xs = vals.map((_, i) => pad + i * (w - 2 * pad) / (vals.length - 1));
    const ys = vals.map(v => h - (big ? 16 : 4) - (v / max) * (h - (big ? 24 : 12)));
    const pts = xs.map((x, i) => `${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
    const base = h - (big ? 16 : 4);
    const yrs = big ? D.years.map((y, i) => `<text class="sp-year" x="${xs[i]}" y="${h - 2}" text-anchor="${i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}">${y}</text>`).join('') : '';
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polygon class="sp-area" points="${xs[0]},${base} ${pts} ${xs[2]},${base}"/><polyline class="sp-line" points="${pts}"/>${xs.map((x, i) => `<circle class="sp-dot" cx="${x}" cy="${ys[i]}" r="${i === 2 ? 4.5 : 3}"/>`).join('')}${yrs}</svg>`;
  }
  const ledger = $('#ledgerGrid');
  if (ledger) ledger.innerHTML = D.order.map((k, i) => { const s = S[k]; return `
    <article class="kpi${i === 0 ? ' kpi--lead' : ''}" data-tilt style="--sw:var(--c-${k})">
      <div class="kpi-top"><span><i class="swatch"></i>${s.source}</span><span>2023</span></div>
      <h3 class="kpi-label">${s.label}</h3>
      <p class="kpi-value" data-count="${s.values[2]}">${D.fmt(s.values[2])}</p>
      <p class="kpi-delta"><b>${D.pct(s.overall)}</b> since 2021 · ${D.fmt(s.values[0])} → ${D.fmt(s.values[2])}</p>
      ${spark(s.values, i === 0)}
    </article>`; }).join('');

  // ---------- audit terminal (static output first, replayed when seen) ----------
  const term = $('#termBody'), stamp = $('#stamp');
  const lineHTML = l => `<div class="tl ${l.type}">${l.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`;
  if (term) { term.innerHTML = D.audit.lines.map(lineHTML).join(''); if (stamp) stamp.classList.add('is-on'); }

  // ---------- charts ----------
  if (window.CH) window.CH.views.init();

  // ---------- theme ----------
  const themeBtn = $('#themeBtn');
  const current = () => root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  function paintThemeBtn() {
    if (!themeBtn) return;
    const t = current();
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.innerHTML = t === 'dark'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  }
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('blr-theme', t); } catch (e) { /* storage unavailable */ }
    if (window.CH) window.CH.retheme();
    paintThemeBtn();
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  if (themeBtn) themeBtn.addEventListener('click', e => {
    const next = current() === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || RM) { applyTheme(next); return; }
    const x = e.clientX || innerWidth - 60, y = e.clientY || 36;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => new Promise(res => { applyTheme(next); requestAnimationFrame(() => requestAnimationFrame(res)); }));
    vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.2,.7,.1,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (!root.getAttribute('data-theme') && window.CH) { window.CH.retheme(); paintThemeBtn(); } });
  paintThemeBtn();

  // ---------- smooth scroll ----------
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (G) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const loop = t => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }
  const scrollToEl = (el, off) => { if (lenis) lenis.scrollTo(el, { offset: off || 0, duration: 1.5 }); else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.getElementById(id.slice(1)); if (!t) return;
    e.preventDefault(); closeMenu(); scrollToEl(t, id === '#top' ? 0 : -10);
  });
  document.addEventListener('modal:toggle', e => { if (lenis) e.detail ? lenis.stop() : lenis.start(); });

  // ---------- menu ----------
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  function closeMenu() { if (!menu || !menu.classList.contains('is-open')) return; menu.classList.remove('is-open'); menu.setAttribute('inert', ''); menu.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  if (menuBtn) menuBtn.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) { closeMenu(); return; }
    menu.classList.add('is-open'); menu.removeAttribute('inert'); menu.setAttribute('aria-hidden', 'false'); menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // ---------- nav state, progress, active section, night bands ----------
  const nav = $('#nav'), rail = $('.rail'), bar = $('#progressBar');
  const nights = $$('.hero, .marquee, .footer');
  let lastY = 0;
  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 30);
      const menuOpen = menu && menu.classList.contains('is-open');
      nav.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
      const over = py => nights.some(n => { const r = n.getBoundingClientRect(); return r.top <= py && r.bottom >= py; });
      nav.classList.toggle('night', over(36) || menuOpen);
      if (rail) rail.classList.toggle('night', over(innerHeight / 2));
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (menuBtn) menuBtn.addEventListener('click', onScroll);
  const sections = $$('main section[id], footer[id]');
  if ('IntersectionObserver' in window) {
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      $$('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === id));
      $$('.rail a').forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => sio.observe(s));
  }

  // ---------- cursor, magnetic, tilt, spotlight ----------
  if (FINE && !RM) {
    root.classList.add('has-cursor');
    const c = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate3d(${x}px,${y}px,0)`; }, { passive: true });
    (function loop() { rx += (x - rx) * .18; ry += (y - ry) * .18; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => {
      const chart = e.target.closest('.chart, canvas');
      const t = chart ? null : e.target.closest('a, button, [data-cursor]');
      c.classList.toggle('is-chart', !!chart);
      c.classList.toggle('is-hover', !!t);
      label.textContent = t ? (t.dataset.cursor || '') : '';
    });
    document.addEventListener('pointerleave', () => { c.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { c.style.opacity = 1; });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(1000px) rotateX(${((.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - .5) * 8).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.card, .obj-card, .kpi'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });

  // ---------- counters ----------
  if (!RM && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1700;
      const step = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = D.fmt(end * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$('[data-count]').forEach(el => cio.observe(el));
  }

  // ---------- terminal replay + stamp ----------
  if (term && !RM && 'IntersectionObserver' in window) {
    const tio = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; tio.disconnect();
      term.style.minHeight = term.offsetHeight + 'px';
      term.innerHTML = ''; stamp.classList.remove('is-on', 'slam');
      let i = 0;
      const next = () => {
        if (i >= D.audit.lines.length) { stamp.classList.add('is-on', 'slam'); return; }
        const L = D.audit.lines[i++], div = document.createElement('div');
        div.className = 'tl ' + L.type; term.appendChild(div);
        let j = 0;
        const type = () => { div.textContent = L.text.slice(0, ++j); if (j < L.text.length) setTimeout(type, L.type === 'cmd' ? 24 : 7); else setTimeout(next, L.type === 'cmd' ? 180 : 70); };
        type();
      };
      next();
    }, { threshold: .45 });
    tio.observe(term);
  }

  // ---------- story steps ----------
  const steps = $$('.story-step');
  const dots = $('#storyDots');
  if (dots) {
    dots.innerHTML = steps.map((s, i) => `<button type="button" aria-label="Go to step ${i + 1}" aria-current="${i === 0 ? 'step' : 'false'}"><i></i></button>`).join('');
    dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = Array.from(dots.children).indexOf(b); scrollToEl(steps[i], -innerHeight * .3); });
  }
  function setStep(i) {
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    if (dots) Array.from(dots.children).forEach((b, k) => b.setAttribute('aria-current', k === i ? 'step' : 'false'));
    if (window.CH) window.CH.views.setStory(i);
  }
  if (steps.length) {
    // refreshPriority -1: measure after the objectives pin above has added its scroll distance
    if (G) steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 62%', end: 'bottom 62%', refreshPriority: -1, onToggle: self => { if (self.isActive) setStep(i); } }));
    else if ('IntersectionObserver' in window) {
      const stio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(steps.indexOf(e.target)); }), { rootMargin: '-40% 0px -55% 0px' });
      steps.forEach(s => stio.observe(s));
    }
  }

  // ---------- footer word: fit + spotlight ----------
  const fw = $('#footerWord');
  function fitWord() { if (!fw) return; fw.style.fontSize = '100px'; const w = fw.parentElement.clientWidth - 2; const sw = fw.firstElementChild.scrollWidth; fw.style.fontSize = Math.floor(100 * w / sw) + 'px'; }
  if (fw) {
    fitWord(); window.addEventListener('resize', fitWord);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);
    fw.addEventListener('pointermove', e => { const r = fw.getBoundingClientRect(); fw.style.setProperty('--mx', (e.clientX - r.left) + 'px'); fw.style.setProperty('--my', (e.clientY - r.top) + 'px'); fw.style.setProperty('--r', '160px'); });
    fw.addEventListener('pointerleave', () => fw.style.setProperty('--r', '0px'));
  }

  // ---------- scroll choreography (GSAP) ----------
  function splitWords(el) {
    const walk = node => Array.from(node.childNodes).forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el); return $$('.w', el);
  }

  function choreography() {
    if (!G || RM) {
      $$('.step').forEach(s => s.classList.add('is-on'));
      const f = $('#stepsFill'); if (f) f.style.transform = 'scaleY(1)';
      return;
    }
    // hero parallax: far layers lag, content lifts away
    [['.sky-layer.far', 34], ['.sky-layer.mid', 20], ['.sky-layer.near', 8]].forEach(([sel, yp]) =>
      gsap.to(sel, { yPercent: yp, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));
    gsap.to('.hero-bottom', { y: -140, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#heroCanvas', { yPercent: -16, scale: 1.06, opacity: .25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-stage .stage-controls', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '20% top', end: '60% top', scrub: true } });

    // marquee: endless, speeds up and skews with scroll velocity
    const tracks = $$('.marquee-track').map(tr => {
      const dir = +tr.dataset.dir || -1;
      return dir < 0 ? gsap.fromTo(tr, { xPercent: 0 }, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })
                     : gsap.fromTo(tr, { xPercent: -50 }, { xPercent: 0, duration: 46, ease: 'none', repeat: -1 });
    });
    let rs = 0;
    if (lenis) lenis.on('scroll', ({ velocity }) => {
      const v = velocity || 0;
      tracks.forEach(t => gsap.to(t, { timeScale: 1 + Math.min(Math.abs(v) * .35, 7), duration: .3, overwrite: true }));
      gsap.to('.marquee-track', { skewX: Math.max(-10, Math.min(10, -v * .5)), duration: .3, overwrite: 'auto' });
      clearTimeout(rs);
      rs = setTimeout(() => { tracks.forEach(t => gsap.to(t, { timeScale: 1, duration: .9 })); gsap.to('.marquee-track', { skewX: 0, duration: .9 }); }, 140);
    });

    // objectives: pinned horizontal track on desktop
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const track = $('#objTrack'), count = $('#objCount'), obar = $('#objBar');
      const cards = $$('.obj-card', track);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.obj-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .7, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: self => { const n = Math.min(10, Math.max(1, Math.round(self.progress * 9) + 1)); if (count) count.textContent = String(n).padStart(2, '0'); if (obar) obar.style.transform = `scaleX(${.1 + self.progress * .9})`; } } });
      cards.forEach(cd => {
        const num = $('.obj-num', cd); if (!num) return;
        gsap.fromTo(num, { xPercent: 40 }, { xPercent: -20, ease: 'none', scrollTrigger: { trigger: cd, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
    });

    // method rail
    const sw = $('.steps-wrap');
    if (sw) {
      gsap.fromTo('#stepsFill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: sw, start: 'top 60%', end: 'bottom 60%', scrub: true } });
      $$('.step').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 60%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') }));
    }

    // premise: words light up as you read
    $$('[data-fill]').forEach(el => {
      const words = splitWords(el);
      gsap.fromTo(words, { opacity: .2 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 40%', scrub: true } });
    });

    // gentle reveals (start visible, never hidden)
    $$('[data-reveal]').forEach(el => gsap.from(el, { y: 50, opacity: .3, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    gsap.set('.card', { y: 40, opacity: .35 });
    ScrollTrigger.batch('.card', { start: 'top 92%', onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 1, stagger: .08, ease: 'expo.out', overwrite: true }) });
    document.addEventListener('atlas:filter', e => { gsap.fromTo(e.detail, { y: 30, opacity: .3, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .7, stagger: .04, ease: 'expo.out', overwrite: true }); ScrollTrigger.refresh(); });
    $$('.kpi').forEach((k, i) => gsap.from(k, { y: 60, opacity: .3, duration: 1.1, delay: (i % 4) * .06, ease: 'expo.out', scrollTrigger: { trigger: k, start: 'top 92%' } }));

    // findings: giant numbers drift sideways
    $$('.finding-num').forEach((n, i) => gsap.fromTo(n, { xPercent: i % 2 ? -10 : 10 }, { xPercent: i % 2 ? 6 : -6, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } }));
    gsap.fromTo('.footer-word', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  function heroIntro() {
    if (!G || RM) return;
    gsap.from('.hero-title .line > *', { yPercent: 110, duration: 1.3, stagger: .12, ease: 'expo.out' });
    gsap.from('.hero-row, .hero-credit, .hero-top', { y: 24, opacity: 0, duration: 1.1, stagger: .08, delay: .25, ease: 'expo.out' });
    gsap.from('.sky-layer', { yPercent: 40, duration: 1.8, stagger: .12, ease: 'expo.out' });
    gsap.from('.stage-controls', { y: 20, opacity: 0, duration: 1, delay: .5, ease: 'expo.out' });
  }

  // ---------- boot ----------
  window.Hero.skyline();
  const parts = window.Hero.particles();
  choreography();
  window.Hero.preloader(() => { heroIntro(); if (parts) parts.ready.then(() => { if (G) ScrollTrigger.refresh(); }); });
  const refresh = () => { if (G) ScrollTrigger.refresh(); };
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
})();
