/* ==========================================================================
   Chart engine: theme tokens → ECharts options, mounting, replay-on-enter,
   re-theming, story states, explorer, modal, atlas cards and stats table.
   Chart specs live in charts-specs.js and register through CH.specs.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.DATA;
  const S = D.series;
  const Y = D.years.map(String);
  const fmt = D.fmt, pct = D.pct, share = D.share;
  const SANS = '"Archivo", system-ui, sans-serif';
  const MONO = '"IBM Plex Mono", ui-monospace, monospace';
  const HAS = !!window.echarts;

  // ---------- tokens ----------
  function tok(el) {
    const cs = getComputedStyle(el);
    const g = n => cs.getPropertyValue(n).trim();
    return {
      fg: g('--fg'), fg2: g('--fg-2'), fg3: g('--fg-3'), surface: g('--bg-raise'), tipBg: g('--bg-tip'),
      line: g('--line-2'), grid: g('--grid'), axis: g('--axis'), accent: g('--accent'),
      c: { total: g('--c-total'), ipc: g('--c-ipc'), sll: g('--c-sll'), cyber: g('--c-cyber'), women: g('--c-women'), other: g('--c-other') },
      yr: [g('--y21'), g('--y22'), g('--y23')],
      heat: [g('--heat-0'), g('--heat-1'), g('--heat-2'), g('--heat-3')]
    };
  }
  function hexRgb(hex) {
    let h = (hex || '#000000').replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  const rgba = (hex, a) => { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; };
  function lum(hex) {
    const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    const [r, g, b] = hexRgb(hex);
    return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  }
  // label ink on a coloured fill: whichever of white / night ink has more contrast
  const ink = hex => { const L = lum(hex); return 1.05 / (L + .05) >= (L + .05) / .0545 ? '#ffffff' : '#0b0e1b'; };
  function mix(stops, t) { // interpolate a ramp of hex stops, t in 0..1
    t = Math.max(0, Math.min(1, t));
    const seg = (stops.length - 1) * t, i = Math.min(stops.length - 2, Math.floor(seg)), f = seg - i;
    const a = hexRgb(stops[i]), b = hexRgb(stops[i + 1]);
    return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, '0')).join('');
  }
  const vgrad = (hex, a0, a1) => HAS ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: rgba(hex, a0) }, { offset: 1, color: rgba(hex, a1) }]) : hex;
  const compact = v => Math.abs(v) >= 1000 ? (v / 1000).toLocaleString('en-IN', { maximumFractionDigits: 1 }) + 'k' : String(v);

  // ---------- option helpers ----------
  const tt = {
    h: t => `<div class="tt-h">${t}</div>`,
    r: (c, k, v) => `<div class="tt-r"><i class="tt-dot" style="background:${c}"></i><span>${k}</span><b class="tt-v">${v}</b></div>`,
    s: t => `<div class="tt-s">${t}</div>`
  };
  function tip(T, o) {
    return Object.assign({
      trigger: 'item', confine: true, className: 'tt', backgroundColor: T.tipBg, borderColor: T.line, borderWidth: 1,
      padding: [10, 12], textStyle: { color: T.fg, fontFamily: SANS, fontSize: 12 },
      extraCssText: 'border-radius:12px;box-shadow:0 18px 40px rgba(0,0,0,.28);'
    }, o || {});
  }
  function base(T, o) {
    return Object.assign({
      backgroundColor: 'transparent', animationDuration: 1100, animationEasing: 'cubicOut',
      animationDurationUpdate: 750, animationEasingUpdate: 'cubicInOut',
      textStyle: { fontFamily: SANS, color: T.fg2 }, tooltip: tip(T)
    }, o);
  }
  const grid = o => Object.assign({ left: 6, right: 18, top: 34, bottom: 4, containLabel: true }, o || {});
  const apLine = T => ({ type: 'line', lineStyle: { color: T.axis, width: 1 } });
  const apShadow = T => ({ type: 'shadow', shadowStyle: { color: rgba(T.fg, .06) } });
  function catAxis(T, data, o) {
    return Object.assign({
      type: 'category', data, axisLine: { lineStyle: { color: T.axis } }, axisTick: { show: false },
      axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 11, margin: 12 }
    }, o || {});
  }
  function valAxis(T, o) {
    const out = Object.assign({
      type: 'value', axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: T.grid } },
      axisLabel: { color: T.fg3, fontFamily: MONO, fontSize: 11, formatter: compact }
    }, o || {});
    if (o && o.axisLabel) out.axisLabel = Object.assign({ color: T.fg3, fontFamily: MONO, fontSize: 11, formatter: compact }, o.axisLabel);
    return out;
  }
  function lineSeries(T, k, data, o) {
    o = o || {};
    const c = o.color || T.c[k];
    return Object.assign({
      type: 'line', name: S[k] ? S[k].label : k, data, symbol: 'circle', symbolSize: 9,
      lineStyle: { width: 2.5, color: c }, itemStyle: { color: c, borderColor: T.surface, borderWidth: 2 },
      emphasis: { focus: 'series' },
      areaStyle: o.area ? { color: vgrad(c, .32, .02) } : undefined,
      label: o.labels ? { show: true, position: 'top', distance: 10, color: T.fg, fontFamily: SANS, fontWeight: 600, fontSize: 12, formatter: p => (o.fmt || fmt)(p.value) } : undefined
    }, o.extra || {});
  }
  const lawKey = law => law === 'ipc' ? 'ipc' : 'sll';

  // shared builders used by both the atlas and the story
  function waterfall(T) {
    const t = S.total.values, ip = S.ipc.values, sl = S.sll.values;
    const dI1 = ip[1] - ip[0], dS1 = sl[1] - sl[0], dI2 = ip[2] - ip[1], dS2 = sl[2] - sl[1];
    const cats = ['2021', 'IPC ’22', 'SLL ’22', '2022', 'IPC ’23', 'SLL ’23', '2023'];
    const vals = [t[0], dI1, dS1, t[1], dI2, dS2, t[2]];
    const bases = [0, t[0], t[0] + dI1, 0, t[1], t[1] + dI2, 0];
    const kinds = ['total', 'ipc', 'sll', 'total', 'ipc', 'sll', 'total'];
    const names = ['2021 total', 'IPC change, 2022', 'SLL change, 2022', '2022 total', 'IPC change, 2023', 'SLL change, 2023', '2023 total'];
    return {
      cats, kinds, vals, names,
      series: [
        { id: 'a', type: 'bar', stack: 'wf', data: bases, itemStyle: { color: 'transparent' }, emphasis: { disabled: true }, silent: true, barWidth: '58%', universalTransition: { enabled: true } },
        { id: 'b', type: 'bar', stack: 'wf', name: 'Cases', universalTransition: { enabled: true },
          data: vals.map((v, i) => ({ value: v, itemStyle: { color: T.c[kinds[i]], borderRadius: 4 } })),
          label: { show: true, position: 'top', color: T.fg, fontFamily: MONO, fontSize: 10.5, formatter: p => (kinds[p.dataIndex] === 'total' ? '' : '+') + fmt(p.value) } }
      ],
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => {
        const p = ps.find(x => x.seriesId === 'b') || ps[ps.length - 1]; const i = p.dataIndex;
        return tt.h(names[i]) + tt.r(T.c[kinds[i]], kinds[i] === 'total' ? 'Registered' : 'Added', (kinds[i] === 'total' ? '' : '+') + fmt(vals[i]));
      } })
    };
  }

  // ---------- mounting ----------
  const mounted = [];
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const m = mounted.find(x => x.el === e.target);
      if (m && !m.played) { m.played = true; m.replay(); }
    });
  }, { threshold: .3 }) : null;

  function mount(el, build, opts) {
    opts = opts || {};
    const m = { el, build, played: false, custom: !!opts.custom };
    if (m.custom) {
      opts.custom(el);
      m.render = () => {};
      m.replay = () => { el.classList.remove('replay'); void el.offsetWidth; el.classList.add('replay'); };
    } else {
      if (!HAS) return null;
      m.inst = echarts.init(el, null, { renderer: 'canvas' });
      m.render = anim => {
        if (!el.clientWidth) return;
        const opt = build(tok(el));
        if (anim === false) opt.animation = false;
        m.inst.setOption(opt, true);
      };
      m.replay = () => { if (!el.clientWidth) return; m.inst.clear(); m.render(true); };
      m.render(false);
      if ('ResizeObserver' in window) new ResizeObserver(() => { if (el.clientWidth) m.inst.resize(); }).observe(el);
    }
    mounted.push(m);
    if (io && !opts.noReplay) io.observe(el); else m.played = true;
    return m;
  }
  function unmount(m) {
    const i = mounted.indexOf(m);
    if (i > -1) mounted.splice(i, 1);
    if (m.inst) m.inst.dispose();
  }
  function retheme() { mounted.forEach(m => m.render(false)); }

  // ---------- small DOM helpers ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const strip = s => String(s).replace(/<[^>]+>/g, '');
  const legendHTML = items => !items || !items.length ? '' :
    `<div class="legend">${items.map(([v, l, ring]) => `<span><i class="${ring ? 'ring' : ''}" style="--sw:var(${v})"></i>${l}</span>`).join('')}</div>`;
  const tableHTML = t => `<table class="data"><thead><tr>${t.head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${
    t.rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  window.CH = {
    D, S, Y, fmt, pct, share, SANS, MONO, HAS,
    tok, rgba, ink, mix, vgrad, compact, tt, tip, base, grid, apLine, apShadow, catAxis, valAxis, lineSeries, lawKey, waterfall,
    mount, unmount, retheme, mounted, esc, strip, legendHTML, tableHTML,
    specs: []
  };
})();
