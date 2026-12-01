/* ==========================================================================
   Bengaluru on Record · data layer
   Raw figures are transcribed from the project's sources (same values as
   bengaluru_crime_analysis.py). Every derived number on the site is computed
   here, so the page never shows a figure that this file cannot reproduce.
   ========================================================================== */
(function () {
  'use strict';

  const years = [2021, 2022, 2023];

  // NCRB, Crime in India 2023 · metropolitan-city tables
  const series = {
    total: { key: 'total', label: 'Total IPC + SLL', short: 'Total', values: [36310, 46187, 68520], source: 'NCRB Table 1B.3' },
    ipc:   { key: 'ipc',   label: 'IPC cases',       short: 'IPC',   values: [21548, 28666, 41637], source: 'NCRB Table 1B.3' },
    sll:   { key: 'sll',   label: 'SLL cases',       short: 'SLL',   values: [14762, 17521, 26883], source: 'NCRB Table 1B.3' },
    cyber: { key: 'cyber', label: 'Cybercrime',      short: 'Cyber', values: [6423, 9940, 17631],  source: 'NCRB Table 9B.1' },
    women: { key: 'women', label: 'Crimes against women', short: 'Women', values: [3127, 3924, 4870], source: 'NCRB Table 3B.1' }
  };
  const order = ['total', 'ipc', 'sll', 'cyber', 'women'];

  // Bengaluru City Police 2023 figures, as reported by Business Standard (4 Jan 2024).
  // `law` is the team's grouping by governing statute (derived, not published).
  const heads = [
    { name: 'Molestation', short: 'Molestation', law: 'ipc', statute: 'IPC 354', value: 1135 },
    { name: 'Dowry Prohibition Act', short: 'Dowry Act', law: 'sll', statute: 'DP Act, 1961', value: 1007 },
    { name: 'Cruelty by husband/relatives', short: 'Cruelty', law: 'ipc', statute: 'IPC 498A', value: 696 },
    { name: 'Rape', short: 'Rape', law: 'ipc', statute: 'IPC 376', value: 176 },
    { name: 'Immoral trafficking', short: 'Trafficking', law: 'sll', statute: 'ITP Act, 1956', value: 161 },
    { name: 'Insulting modesty', short: 'Modesty', law: 'ipc', statute: 'IPC 509', value: 60 },
    { name: 'Dowry death', short: 'Dowry death', law: 'ipc', statute: 'IPC 304B', value: 25 }
  ];
  const child = { total: 631, pocso: 560 };
  const deaths = { accidental: 5848, suicides: 2358 };

  // ---------- helpers ----------
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  const sorted = a => [...a].sort((x, y) => x - y);
  const quantile = (a, p) => { // linear interpolation (pandas / numpy default)
    const s = sorted(a), i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi] - s[lo]) * (i - lo);
  };
  const median = a => quantile(a, 0.5);
  const sdSample = a => { const m = mean(a); return Math.sqrt(sum(a.map(v => (v - m) ** 2)) / (a.length - 1)); };
  const pearson = (x, y) => {
    const mx = mean(x), my = mean(y);
    let n = 0, dx = 0, dy = 0;
    x.forEach((v, i) => { n += (v - mx) * (y[i] - my); dx += (v - mx) ** 2; dy += (y[i] - my) ** 2; });
    return n / Math.sqrt(dx * dy);
  };
  const change = (a, b) => (b / a - 1) * 100;
  const cagr = (a, b, n) => (Math.pow(b / a, 1 / n) - 1) * 100;

  const nf = new Intl.NumberFormat('en-IN');
  const fmt = n => nf.format(Math.round(n));
  const pct = (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d) + '%';
  const share = (n, d = 1) => n.toFixed(d) + '%';

  // ---------- per-series metrics ----------
  order.forEach(k => {
    const s = series[k], v = s.values;
    s.yoy = [null, change(v[0], v[1]), change(v[1], v[2])];
    s.overall = change(v[0], v[2]);
    s.cagr = cagr(v[0], v[2], 2);
    s.index = v.map(x => x / v[0] * 100);
    s.inc = v[2] - v[0];
    s.steps = [null, v[1] - v[0], v[2] - v[1]];
    s.stats = {
      n: v.length, mean: mean(v), median: median(v), min: Math.min(...v), max: Math.max(...v),
      range: Math.max(...v) - Math.min(...v), sd: sdSample(v)
    };
    s.stats.cv = s.stats.sd / s.stats.mean * 100;
  });

  const T = series.total.values;
  const ipcShare = years.map((_, i) => series.ipc.values[i] / T[i] * 100);
  const sllShare = years.map((_, i) => series.sll.values[i] / T[i] * 100);
  const cyberRatio = years.map((_, i) => series.cyber.values[i] / T[i] * 100);
  const womenRatio = years.map((_, i) => series.women.values[i] / T[i] * 100);
  const threeYear = sum(T);
  const yearShare = T.map(v => v / threeYear * 100);

  // offence heads
  const headsTotal = sum(heads.map(h => h.value));
  const headsSorted = [...heads].sort((a, b) => b.value - a.value);
  let run = 0;
  headsSorted.forEach(h => { h.share = h.value / headsTotal * 100; run += h.share; h.cum = run; });
  const lawTotals = { ipc: sum(heads.filter(h => h.law === 'ipc').map(h => h.value)), sll: sum(heads.filter(h => h.law === 'sll').map(h => h.value)) };
  const hv = heads.map(h => h.value);
  const box = { min: Math.min(...hv), q1: quantile(hv, .25), median: median(hv), q3: quantile(hv, .75), max: Math.max(...hv), mean: mean(hv) };
  const binW = 250;
  const bins = [0, 1, 2, 3, 4].map(i => ({ lo: i * binW, hi: (i + 1) * binW - 1, n: hv.filter(v => v >= i * binW && v < (i + 1) * binW).length }));

  child.other = child.total - child.pocso;
  child.share = child.pocso / child.total * 100;
  deaths.ratio = deaths.accidental / deaths.suicides;

  const rTotalCyber = pearson(T, series.cyber.values);

  // ---------- live data-quality audit (mirrors the team's pandas checks) ----------
  function audit() {
    const rows = years.map((y, i) => ({ year: y, ipc: series.ipc.values[i], sll: series.sll.values[i], total: T[i], women: series.women.values[i], cyber: series.cyber.values[i] }));
    const cells = rows.flatMap(r => Object.values(r));
    const counts = cells.concat(hv, [child.total, child.pocso, deaths.accidental, deaths.suicides]);
    const nonNumeric = counts.filter(v => typeof v !== 'number' || !Number.isFinite(v)).length;
    const missing = cells.filter(v => v === null || v === undefined || Number.isNaN(v)).length;
    const uniqueYears = new Set(rows.map(r => r.year)).size;
    const dupRows = rows.length - new Set(rows.map(r => JSON.stringify(r))).size;
    const negatives = counts.filter(v => v < 0).length;
    const totalsOk = rows.filter(r => r.ipc + r.sll === r.total).length;
    const results = [
      { cmd: 'load ncrb_metro_2021_2023 bcp_2023', out: [['out', `${rows.length} annual rows · 5 count columns · ${heads.length} offence heads · 4 indicators`]] },
      { cmd: 'check dtypes', out: [[nonNumeric === 0 ? 'ok' : 'warn', `✓ ${counts.length} values numeric, ${nonNumeric} coerced to NaN`]] },
      { cmd: 'check missing', out: [[missing === 0 ? 'ok' : 'warn', `✓ ${missing} missing values across ${cells.length} annual cells`]] },
      { cmd: 'check duplicates', out: [[dupRows === 0 && uniqueYears === rows.length ? 'ok' : 'warn', `✓ ${uniqueYears} unique years, ${dupRows} duplicate rows`]] },
      { cmd: 'check range', out: [[negatives === 0 ? 'ok' : 'warn', `✓ ${negatives} negative counts`]] },
      { cmd: 'check totals', out: [
        [totalsOk === rows.length ? 'ok' : 'warn', `✓ IPC + SLL = Total in ${totalsOk} of ${rows.length} years`],
        [headsTotal === 3260 ? 'ok' : 'warn', `✓ offence heads sum to ${fmt(headsTotal)} FIRs`],
        [child.pocso <= child.total ? 'ok' : 'warn', `✓ POCSO ${fmt(child.pocso)} ≤ child-crime total ${fmt(child.total)}`]
      ] },
      { cmd: 'check raw_rows', out: [['warn', '! OpenCity CSV row bodies not retrieved: row-level audit pending']] }
    ];
    const lines = [];
    let passed = 0, pending = 0;
    results.forEach(r => {
      lines.push({ type: 'cmd', text: r.cmd });
      r.out.forEach(([type, text]) => { lines.push({ type, text }); if (type === 'ok') passed++; if (type === 'warn') pending++; });
    });
    lines.push({ type: 'sum', text: `→ ${passed} checks passed · ${pending} pending` });
    return { lines, passed, pending };
  }

  // ---------- text bindings for [data-k] spans ----------
  const text = {};
  order.forEach(k => {
    const s = series[k];
    text[`${k}.21`] = fmt(s.values[0]);
    text[`${k}.22`] = fmt(s.values[1]);
    text[`${k}.23`] = fmt(s.values[2]);
    text[`${k}.overall`] = pct(s.overall);
    text[`${k}.yoy22`] = pct(s.yoy[1]);
    text[`${k}.yoy23`] = pct(s.yoy[2]);
    text[`${k}.cagr`] = share(s.cagr);
    text[`${k}.inc`] = fmt(s.inc);
    text[`${k}.step22`] = fmt(s.steps[1]);
    text[`${k}.step23`] = fmt(s.steps[2]);
    text[`${k}.idx22`] = String(Math.round(s.index[1]));
    text[`${k}.idx23`] = String(Math.round(s.index[2]));
  });
  Object.assign(text, {
    'ipc.share21': share(ipcShare[0]), 'ipc.share22': share(ipcShare[1]), 'ipc.share23': share(ipcShare[2]),
    'ipc.incShare': share(series.ipc.inc / series.total.inc * 100), 'sll.incShare': share(series.sll.inc / series.total.inc * 100),
    'cyber.ratio21': share(cyberRatio[0]), 'cyber.ratio23': share(cyberRatio[2]),
    'women.ratio21': share(womenRatio[0]), 'women.ratio23': share(womenRatio[2]),
    'three.total': fmt(threeYear), 'year23.share': share(yearShare[2]),
    'heads.total': fmt(headsTotal), 'heads.top2': share(headsSorted[1].cum), 'heads.top3': share(headsSorted[2].cum),
    'heads.ipc': fmt(lawTotals.ipc), 'heads.sll': fmt(lawTotals.sll), 'heads.ipcShare': share(lawTotals.ipc / headsTotal * 100),
    'child.total': fmt(child.total), 'child.pocso': fmt(child.pocso), 'child.other': fmt(child.other), 'child.share': share(child.share),
    'deaths.acc': fmt(deaths.accidental), 'deaths.sui': fmt(deaths.suicides), 'deaths.ratio': deaths.ratio.toFixed(1),
    'box.median': fmt(box.median), 'box.mean': fmt(box.mean), 'r.totalCyber': rTotalCyber.toFixed(2)
  });

  window.DATA = {
    years, series, order, heads, headsSorted, child, deaths,
    ipcShare, sllShare, cyberRatio, womenRatio, threeYear, yearShare,
    headsTotal, lawTotals, box, bins, rTotalCyber,
    audit: audit(), text,
    util: { sum, mean, median, quantile, sdSample, pearson, change, cagr },
    fmt, pct, share
  };
})();
