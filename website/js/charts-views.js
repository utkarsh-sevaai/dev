/* Views built on the chart engine: atlas grid, story states, explorer,
   modal and the descriptive-statistics table. */
(function () {
  'use strict';
  const CH = window.CH;
  const { D, S, Y, fmt, pct, share, SANS, MONO, rgba, tt, tip, base, grid, apLine, apShadow, catAxis, valAxis, lineSeries, waterfall, mount, unmount, legendHTML, tableHTML, esc, strip } = CH;
  const $ = (s, r) => (r || document).querySelector(s);
  const pad = n => String(n).padStart(2, '0');

  // ---------- atlas ----------
  const GROUPS = [['all', 'All'], ['trend', 'Trend'], ['composition', 'Composition'], ['ranking', 'Ranking'], ['distribution', 'Distribution'], ['relationship', 'Relationship'], ['hierarchy', 'Flow & hierarchy']];
  function card(s) {
    return `<article class="card ${s.size}${s.tall ? ' tall' : ''}" data-id="${s.id}" data-group="${s.group}">
      <div class="card-top"><span>Fig. ${pad(s.fig)} · ${s.group}</span><span class="card-type">${s.type}</span></div>
      <h3>${s.title}</h3>
      ${legendHTML(s.legend)}
      <div class="chart" role="img" aria-label="${esc(s.type + '. ' + strip(s.title) + '. ' + strip(s.read))}" data-cursor-chart></div>
      <div class="table-view" hidden data-lenis-prevent>${tableHTML(s.table())}</div>
      <div class="card-foot">
        <p class="card-why"><b>Why this chart.</b> ${s.why}</p>
        <p class="card-read">${s.read}</p>
        <div class="card-meta"><span class="card-src">${s.source}</span>
          <span class="card-actions"><button class="mini-btn" type="button" data-act="table" aria-pressed="false">Table</button><button class="mini-btn" type="button" data-act="expand" data-cursor="Open">Expand</button></span></div>
      </div>
    </article>`;
  }
  function buildAtlas() {
    const gridEl = $('#atlasGrid'), filters = $('#filters');
    if (!gridEl) return;
    CH.specs.forEach((s, i) => { s.fig = i + 1; });
    filters.innerHTML = GROUPS.map(([k, l]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${k === 'all'}">${l} <small>${k === 'all' ? CH.specs.length : CH.specs.filter(s => s.group === k).length}</small></button>`).join('');
    gridEl.innerHTML = CH.specs.map(card).join('');
    CH.specs.forEach(s => {
      const el = gridEl.querySelector(`[data-id="${s.id}"] .chart`);
      s.m = s.custom ? mount(el, null, { custom: s.custom }) : mount(el, s.option);
      if (!s.m && !s.custom) { // no chart library: show the table instead
        el.hidden = true; el.nextElementSibling.hidden = false;
      }
    });
    filters.addEventListener('click', e => {
      const b = e.target.closest('[data-filter]'); if (!b) return;
      const f = b.dataset.filter;
      filters.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      const shown = [];
      gridEl.querySelectorAll('.card').forEach(c => { const on = f === 'all' || c.dataset.group === f; c.hidden = !on; if (on) shown.push(c); });
      CH.specs.forEach(s => { if (s.m && s.m.inst) s.m.inst.resize(); });
      document.dispatchEvent(new CustomEvent('atlas:filter', { detail: shown }));
    });
    gridEl.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const c = b.closest('.card'), s = CH.specs.find(x => x.id === c.dataset.id);
      if (b.dataset.act === 'table') {
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        c.querySelector('.chart').hidden = on;
        c.querySelector('.table-view').hidden = !on;
        if (!on && s.m) { if (s.m.inst) { s.m.inst.resize(); s.m.replay(); } else s.m.replay(); }
      } else openModal(s, b);
    });
  }

  // ---------- modal ----------
  let modalM = null, lastFocus = null;
  function openModal(s, from) {
    const m = $('#modal'); if (!m) return;
    lastFocus = from || document.activeElement;
    $('#modalFig').textContent = `Fig. ${pad(s.fig)} · ${s.type}`;
    $('#modalTitle').innerHTML = s.title;
    $('#modalLegend').innerHTML = legendHTML(s.legend);
    $('#modalWhy').innerHTML = `<b>Why this chart.</b> ${s.why}`;
    $('#modalRead').innerHTML = s.read;
    $('#modalSrc').textContent = s.source;
    $('#modalTable').innerHTML = tableHTML(s.table());
    const el = $('#modalChart');
    el.innerHTML = '';
    m.hidden = false;
    document.dispatchEvent(new CustomEvent('modal:toggle', { detail: true }));
    requestAnimationFrame(() => {
      modalM = s.custom ? mount(el, null, { custom: s.custom, noReplay: true }) : mount(el, s.option, { noReplay: true });
      if (modalM) modalM.replay();
      $('#modalClose').focus();
    });
  }
  function closeModal() {
    const m = $('#modal'); if (!m || m.hidden) return;
    if (modalM) { unmount(modalM); modalM = null; }
    m.hidden = true;
    document.dispatchEvent(new CustomEvent('modal:toggle', { detail: false }));
    if (lastFocus) lastFocus.focus();
  }
  function wireModal() {
    const m = $('#modal'); if (!m) return;
    $('#modalClose').addEventListener('click', closeModal);
    m.addEventListener('click', e => { if (e.target === m) closeModal(); });
    document.addEventListener('keydown', e => {
      if (m.hidden) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = Array.from(m.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  // ---------- story ----------
  const STORY = [
    { label: 'Fig. A · Total IPC + SLL registrations', legend: [['--c-total', 'Total IPC + SLL']] },
    { label: 'Fig. B · IPC and SLL, stacked', legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']] },
    { label: 'Fig. C · Share of each year’s total', legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']] },
    { label: 'Fig. D · Bridge from 2021 to 2023', legend: [['--c-total', 'Year total'], ['--c-ipc', 'IPC change'], ['--c-sll', 'SLL change']] },
    { label: 'Fig. E · Indexed growth, 2021 = 100', legend: [['--c-total', 'Total'], ['--c-women', 'Women'], ['--c-cyber', 'Cyber']] }
  ];
  let storyStep = 0, storyM = null;
  function storyOption(T, step) {
    const ut = { enabled: true };
    const g = grid({ top: 40, right: 28 });
    if (step === 0) return base(T, {
      grid: g, tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => tt.h(Y[ps[0].dataIndex]) + tt.r(T.c.total, 'Total IPC + SLL', fmt(ps[0].value)) }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 80000 }),
      series: [lineSeries(T, 'total', S.total.values, { area: true, labels: true, extra: { id: 'a', symbolSize: 12, lineStyle: { width: 3, color: T.c.total }, universalTransition: ut } })]
    });
    if (step === 1 || step === 2) {
      const pctMode = step === 2;
      return base(T, {
        grid: g, tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => tt.h(Y[ps[0].dataIndex]) + ps.map(p => tt.r(p.color, p.seriesName, pctMode ? p.value.toFixed(1) + '%' : fmt(p.value))).reverse().join('') }),
        xAxis: catAxis(T, Y), yAxis: valAxis(T, pctMode ? { min: 0, max: 100, interval: 25, axisLabel: { formatter: v => v + '%' } } : { min: 0, max: 80000 }),
        series: [['ipc', D.ipcShare], ['sll', D.sllShare]].map(([k, sh], n) => ({ id: n ? 'b' : 'a', type: 'bar', name: S[k].short, stack: 's', barWidth: '50%', barMaxWidth: 110,
          data: pctMode ? sh.map(v => +v.toFixed(1)) : S[k].values, universalTransition: ut,
          itemStyle: { color: T.c[k], borderColor: T.surface, borderWidth: 1, borderRadius: n ? [5, 5, 0, 0] : 0 },
          label: { show: true, position: 'inside', color: CH.ink(T.c[k]), fontFamily: MONO, fontSize: 12, formatter: p => pctMode ? p.value.toFixed(1) + '%' : fmt(p.value) } }))
      });
    }
    if (step === 3) {
      const w = waterfall(T);
      return base(T, { grid: g, tooltip: w.tooltip,
        xAxis: catAxis(T, w.cats, { axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 11, interval: 0, formatter: v => v.replace(' ', '\n') } }),
        yAxis: valAxis(T, { min: 0, max: 80000 }), series: w.series });
    }
    return base(T, {
      grid: grid({ top: 40, right: 70 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => tt.h(Y[ps[0].dataIndex] + ' · 2021 = 100') + ps.map(p => tt.r(p.color, p.seriesName, p.value.toFixed(1))).join('') }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 50, max: 300, interval: 50, axisLabel: { formatter: v => v } }),
      series: ['total', 'women', 'cyber'].map((k, n) => lineSeries(T, k, S[k].index.map(v => +v.toFixed(1)), { extra: {
        id: ['a', 'b', 'c'][n], name: S[k].short, universalTransition: ut, symbolSize: 11, lineStyle: { width: k === 'cyber' ? 3.5 : 2.5, color: T.c[k] }, labelLayout: { moveOverlap: 'shiftY' },
        endLabel: { show: true, formatter: p => S[k].short + '  ' + Math.round(S[k].index[p.dataIndex]), color: T.fg, fontFamily: MONO, fontSize: 11.5, distance: 10 } } }))
    });
  }
  function buildStory() {
    const el = $('#storyChart'); if (!el) return;
    storyM = mount(el, T => storyOption(T, storyStep));
    setStory(0, true);
  }
  function setStory(i, force) {
    if (!force && i === storyStep) return;
    storyStep = i;
    const st = STORY[i];
    const lab = $('#storyLabel'), leg = $('#storyLegend');
    if (lab) lab.textContent = st.label;
    if (leg) leg.innerHTML = legendHTML(st.legend);
    if (storyM && storyM.inst && !force) storyM.inst.setOption(storyOption(CH.tok(storyM.el), i), true);
  }

  // ---------- explorer ----------
  const ex = { mode: 'index', on: new Set(D.order) };
  const NOTES = {
    count: 'Counts show volume. Crimes against women and cybercrime look flat beside the total because they are much smaller series. Switch to the index to compare growth.',
    index: 'Each series is divided by its 2021 value and multiplied by 100, so all five start at 100 and share one axis. No second scale is needed.',
    yoy: 'Year-on-year change for each series. SLL’s rate nearly tripled between the two years; crimes against women held steady near 25%.'
  };
  function explorerOption(T) {
    const keys = D.order.filter(k => ex.on.has(k));
    if (ex.mode === 'yoy') return base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => tt.h(ps[0].name) + ps.map(p => tt.r(p.color, p.seriesName, '+' + p.value.toFixed(1) + '%')).join('') }),
      xAxis: catAxis(T, ['2021 → 2022', '2022 → 2023']), yAxis: valAxis(T, { min: 0, max: 80, axisLabel: { formatter: v => v + '%' } }),
      series: keys.map(k => ({ id: k, type: 'bar', name: S[k].label, data: S[k].yoy.slice(1).map(v => +v.toFixed(1)), barMaxWidth: 36, barGap: '12%',
        itemStyle: { color: T.c[k], borderRadius: [4, 4, 0, 0] }, universalTransition: { enabled: true },
        label: { show: keys.length <= 3, position: 'top', color: T.fg2, fontFamily: MONO, fontSize: 10.5, formatter: p => '+' + p.value.toFixed(1) + '%' } }))
    });
    const idx = ex.mode === 'index';
    return base(T, {
      grid: grid({ top: 30, right: 104 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => tt.h(Y[ps[0].dataIndex] + (idx ? ' · 2021 = 100' : '')) + ps.map(p => tt.r(p.color, p.seriesName, idx ? p.value.toFixed(1) : fmt(p.value))).join('') }),
      xAxis: catAxis(T, Y, { boundaryGap: false }),
      yAxis: valAxis(T, idx ? { min: 50, max: 300, interval: 50, axisLabel: { formatter: v => v } } : { min: 0, max: 80000 }),
      series: keys.map((k, n) => lineSeries(T, k, idx ? S[k].index.map(v => +v.toFixed(1)) : S[k].values, { extra: {
        id: k, name: S[k].label, universalTransition: { enabled: true }, labelLayout: { moveOverlap: 'shiftY' },
        endLabel: { show: true, formatter: p => S[k].short + '  ' + (idx ? Math.round(S[k].index[p.dataIndex]) : fmt(p.value)), color: T.fg, fontFamily: MONO, fontSize: 11, distance: 8 },
        markLine: idx && n === 0 ? { silent: true, symbol: 'none', lineStyle: { color: T.axis, type: 'solid' }, label: { show: false }, data: [{ yAxis: 100 }] } : undefined
      } }))
    });
  }
  function buildExplorer() {
    const el = $('#explorerChart'); if (!el) return;
    const chips = $('#seriesChips');
    chips.innerHTML = D.order.map(k => `<button class="chip" type="button" data-series="${k}" aria-pressed="true" style="--sw:var(--c-${k})"><i></i>${S[k].label}</button>`).join('');
    const m = mount(el, explorerOption);
    const note = $('#explorerNote');
    const update = () => { note.textContent = NOTES[ex.mode]; if (m) m.inst.setOption(explorerOption(CH.tok(el)), true); };
    $('#modeSeg').addEventListener('click', e => {
      const b = e.target.closest('[data-mode]'); if (!b) return;
      ex.mode = b.dataset.mode;
      b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      update();
    });
    chips.addEventListener('click', e => {
      const b = e.target.closest('[data-series]'); if (!b) return;
      const k = b.dataset.series;
      if (ex.on.has(k) && ex.on.size === 1) return; // keep at least one series
      ex.on.has(k) ? ex.on.delete(k) : ex.on.add(k);
      b.setAttribute('aria-pressed', String(ex.on.has(k)));
      update();
    });
    note.textContent = NOTES[ex.mode];
  }

  // ---------- statistics table ----------
  function buildStats() {
    const t = $('#statsTable'); if (!t) return;
    const head = ['Series', 'n', 'Mean', 'Median', 'Min', 'Max', 'Range', 'SD (sample)', 'CV', 'CAGR'];
    const rows = D.order.map(k => { const s = S[k].stats; return [`<span class="swatch" style="--sw:var(--c-${k})"></span> ${S[k].label}`, s.n, fmt(s.mean), fmt(s.median), fmt(s.min), fmt(s.max), fmt(s.range), fmt(s.sd), share(s.cv), share(S[k].cagr)]; });
    t.innerHTML = tableHTML({ head, rows });
  }

  CH.views = {
    init() { buildAtlas(); buildStory(); buildExplorer(); buildStats(); wireModal(); },
    setStory, openModal, closeModal, storyCount: STORY.length
  };
})();
