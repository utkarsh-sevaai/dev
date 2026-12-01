/* Hero: preloader, the particle number (1 dot = N registered cases) and the
   procedural Bengaluru skyline. Exposes window.Hero. */
(function () {
  'use strict';
  const D = window.DATA;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // deterministic random so the skyline is the same on every visit
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- preloader: counts registrations up to 2023 ----------
  function preloader(done) {
    const el = $('#preloader');
    if (!el) { done(); return; }
    if (RM) { el.remove(); done(); return; }
    const cnt = $('#preCount'), bar = $('#preBar'), ys = $$('.pre-years span');
    const vals = D.series.total.values, end = vals[2], dur = 1800, t0 = performance.now();
    let finished = false;
    const finish = () => { if (finished) return; finished = true; el.classList.add('is-done'); done(); setTimeout(() => el.remove(), 1100); };
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const v = end * e;
      cnt.textContent = D.fmt(v);
      bar.style.transform = `scaleX(${e})`;
      ys.forEach((s, i) => s.classList.toggle('on', v >= vals[i] - .5));
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 280);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 3600);
  }

  // ---------- skyline ----------
  function skyline() {
    const host = $('.skyline'); if (!host) return;
    const R = rng(20231);
    const W = 1600, H = 400;
    const layers = [
      { sel: '.sky-layer.far', minH: 110, maxH: 250, minW: 22, maxW: 58, win: .015 },
      { sel: '.sky-layer.mid', minH: 70, maxH: 190, minW: 32, maxW: 78, win: .05, soudha: true },
      { sel: '.sky-layer.near', minH: 26, maxH: 120, minW: 48, maxW: 130, win: .11, metro: true }
    ];
    layers.forEach(L => {
      const el = $(L.sel); if (!el) return;
      let b = '', w = '', x = -30;
      while (x < W + 30) {
        const bw = L.minW + R() * (L.maxW - L.minW);
        if (L.soudha && x > 700 && x < 960) { x = 962; continue; } // leave room for Vidhana Soudha
        const bh = L.minH + Math.pow(R(), 1.7) * (L.maxH - L.minH);
        const y = H - bh;
        b += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw + 1).toFixed(1)}" height="${bh.toFixed(1)}"/>`;
        if (R() < .22) b += `<rect x="${(x + bw * .3).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="${(bw * .4).toFixed(1)}" height="13"/>`;
        if (R() < .12) b += `<rect x="${(x + bw * .5).toFixed(1)}" y="${(y - 34).toFixed(1)}" width="1.6" height="34"/>`;
        for (let wy = y + 10; wy < H - 10; wy += 11) {
          for (let wx = x + 6; wx < x + bw - 6; wx += 9) {
            if (R() < L.win) w += `<rect class="win${R() < .16 ? ' tw' : ''}" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3.2" height="4.4" opacity="${(.35 + R() * .6).toFixed(2)}"${R() < .16 ? ` style="animation-delay:-${(R() * 5).toFixed(2)}s"` : ''}/>`;
          }
        }
        x += bw + (R() < .3 ? R() * 8 : 0);
      }
      let extra = '';
      if (L.soudha) { // Vidhana Soudha silhouette: wide base, portico, drum, dome, finial, corner domes
        extra = `<g class="b">
          <rect x="700" y="318" width="260" height="82"/><rect x="742" y="292" width="176" height="28"/>
          <polygon points="772,292 888,292 830,272"/><rect x="805" y="252" width="50" height="22"/>
          <path d="M803 254 Q803 214 830 208 Q857 214 857 254 Z"/><rect x="828" y="192" width="4" height="18"/>
          <rect x="708" y="296" width="30" height="24"/><path d="M706 298 Q706 280 723 276 Q740 280 740 298 Z"/>
          <rect x="922" y="296" width="30" height="24"/><path d="M920 298 Q920 280 937 276 Q954 280 954 298 Z"/>
        </g>`;
        for (let cx = 750; cx < 912; cx += 12) w += `<rect class="win" x="${cx}" y="326" width="4" height="12" opacity=".55"/>`;
      }
      if (L.metro) { // Namma Metro viaduct and a purple-line train
        extra += `<g class="b"><rect x="0" y="322" width="${W}" height="8"/>`;
        for (let px = 40; px < W; px += 150) extra += `<rect x="${px}" y="330" width="11" height="70"/>`;
        extra += `</g><g class="train">`;
        for (let c = 0; c < 3; c++) {
          extra += `<rect class="metro-car" x="${c * 78}" y="306" width="74" height="15" rx="3"/>`;
          for (let wi = 0; wi < 6; wi++) extra += `<rect class="metro-win" x="${c * 78 + 6 + wi * 11}" y="309" width="7" height="4"/>`;
        }
        extra += `</g>`;
        for (let t = 0; t < 26; t++) { // rain-tree canopies along the road
          const tx = R() * W, r = 12 + R() * 22;
          extra += `<g class="b"><circle cx="${tx.toFixed(0)}" cy="${(H - r * .45).toFixed(0)}" r="${r.toFixed(0)}"/><circle cx="${(tx + r * .8).toFixed(0)}" cy="${(H - r * .3).toFixed(0)}" r="${(r * .7).toFixed(0)}"/></g>`;
        }
      }
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="b">${b}</g>${extra}<g>${w}</g></svg>`;
    });
    const hero = $('.hero');
    if (!RM && hero && matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
        hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    }
  }

  // ---------- particle number ----------
  function particles() {
    const hero = $('.hero'), canvas = $('#heroCanvas'), stage = $('#stageNumber');
    if (!hero || !canvas || !canvas.getContext || !stage) return null;
    const ctx = canvas.getContext('2d');
    const vals = D.series.total.values;
    const DUST = 260;
    let W = 0, H = 0, per = 20, targets = [], P = [], year = 2, visible = true, raf = 0, auto = !RM, timer = 0;
    const mouse = { x: -9999, y: -9999 };
    let colFg = '#eceef8', colAcc = '#f0b445';
    const R = rng(7);

    const readColors = () => { const cs = getComputedStyle(hero); colFg = cs.getPropertyValue('--fg').trim() || colFg; colAcc = cs.getPropertyValue('--accent').trim() || colAcc; };

    function sample(str, box, n) {
      const w = Math.max(1, Math.round(box.w)), h = Math.max(1, Math.round(box.h));
      const off = document.createElement('canvas'); off.width = w; off.height = h;
      const o = off.getContext('2d', { willReadFrequently: true });
      let fs = 100;
      const setFont = () => {
        o.font = `800 ${fs}px Archivo, "Arial Black", sans-serif`;
        try { o.font = `800 expanded ${fs}px Archivo, "Arial Black", sans-serif`; } catch (e) { /* keep plain */ }
        if ('fontStretch' in o) o.fontStretch = 'expanded';
      };
      setFont();
      fs = Math.min(fs * (w * .94) / o.measureText(str).width, h * 1.12);
      setFont();
      o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
      o.fillText(str, w / 2, h / 2 + fs * .04);
      const data = o.getImageData(0, 0, w, h).data;
      const step = W < 700 ? 2 : 3;
      const pts = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 140) pts.push([box.x + x, box.y + y]);
      for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
      const out = [];
      if (!pts.length) return out;
      for (let i = 0; i < n; i++) { const p = pts[i % pts.length]; out.push(i < pts.length ? p : [p[0] + (R() - .5) * step, p[1] + (R() - .5) * step]); }
      return out;
    }

    function layout() {
      const r = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      per = W < 700 ? 40 : 20;
      const perEl = $('#perDot'); if (perEl) perEl.textContent = per;
      const box = { x: sr.left - r.left, y: sr.top - r.top, w: sr.width, h: sr.height };
      targets = vals.map(v => sample(D.fmt(v), box, Math.round(v / per)));
      const need = Math.max(...targets.map(t => t.length)) + DUST;
      while (P.length < need) P.push({ x: R() * W, y: R() * H, vx: 0, vy: 0, tx: 0, ty: 0, a: 0, ta: 0, amber: false, dust: true, ph: R() * 6.28 });
      assign(year, false);
      if (RM) snap();
    }
    function assign(yi, burst) {
      const t = targets[yi] || [], baseN = (targets[0] || []).length;
      P.forEach((p, i) => {
        if (i < t.length) { p.tx = t[i][0]; p.ty = t[i][1]; p.dust = false; p.amber = i >= baseN; p.ta = 1; }
        else { p.dust = true; p.amber = false; p.tx = R() * W; p.ty = R() * H * .72; p.ta = .12 + R() * .22; }
        if (burst) { p.vx += (R() - .5) * 10; p.vy += (R() - .5) * 10; }
      });
    }
    function snap() { P.forEach(p => { p.x = p.tx; p.y = p.ty; p.a = p.ta; p.vx = p.vy = 0; }); draw(); }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const s = W < 700 ? 1.7 : 2.3;
      ctx.fillStyle = colFg;
      for (const p of P) if (!p.amber) { ctx.globalAlpha = p.a; ctx.fillRect(p.x, p.y, s, s); }
      ctx.fillStyle = colAcc;
      for (const p of P) if (p.amber) { ctx.globalAlpha = p.a; ctx.fillRect(p.x, p.y, s, s); }
      ctx.globalAlpha = 1;
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const k = .05, damp = .83, RAD = 95, R2 = RAD * RAD;
      for (const p of P) {
        if (p.dust) {
          p.ty -= .14; p.tx += Math.sin(now * .0004 + p.ph) * .18;
          if (p.ty < -10) { p.ty = H * (.55 + R() * .4); p.y = p.ty; p.tx = R() * W; p.x = p.tx; }
        }
        let ax = (p.tx - p.x) * k, ay = (p.ty - p.y) * k;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const d = Math.sqrt(d2) || 1, f = (1 - d / RAD) * 7; ax += dx / d * f; ay += dy / d * f; }
        p.vx = (p.vx + ax) * damp; p.vy = (p.vy + ay) * damp;
        p.x += p.vx; p.y += p.vy;
        p.a += (p.ta - p.a) * .07;
      }
      draw();
    }

    const buttons = $$('.year-switch [data-year]');
    const live = $('#stageLive');
    function setYear(i, user) {
      year = i;
      assign(i, !RM);
      if (RM) snap();
      buttons.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.year === i)));
      if (live) live.textContent = `${D.fmt(vals[i])} registered IPC and SLL cases in ${D.years[i]}`;
      if (user) { auto = false; clearTimeout(timer); }
    }
    function cycle() { if (!auto) return; const next = (year + 1) % 3; setYear(next); timer = setTimeout(cycle, next === 2 ? 5200 : 2600); }
    buttons.forEach(b => b.addEventListener('click', () => setYear(+b.dataset.year, true)));

    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 220); });
    document.addEventListener('themechange', readColors);

    function start() {
      readColors();
      layout();
      hero.classList.add('has-canvas');
      if (!RM) { raf = requestAnimationFrame(frame); timer = setTimeout(cycle, 4200); }
    }
    const fontReady = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 100px Archivo'), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve();
    return { ready: fontReady.then(start).catch(start), setYear };
  }

  window.Hero = { preloader, skyline, particles };
})();
