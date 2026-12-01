/* Chart specs, part 1: trend (Fig. 1–5) and composition (Fig. 6–14). */
(function () {
  'use strict';
  const { D, S, Y, fmt, pct, share, SANS, MONO, rgba, ink, tt, tip, base, grid, apLine, apShadow, catAxis, valAxis, lineSeries, lawKey, waterfall } = window.CH;
  const NCRB = 'NCRB, Crime in India 2023';
  const BCP = 'Bengaluru City Police 2023 · via Business Standard, 4 Jan 2024';
  const add = s => window.CH.specs.push(s);
  const yoyRow = (k, i) => i ? pct(S[k].yoy[i]) : '—';

  // Fig 1 · line
  add({
    id: 'line', group: 'trend', size: 'w3', type: 'Line chart',
    title: 'Registrations rose in both years',
    why: 'A line suits one measure across ordered years.',
    read: `<b>${fmt(S.total.values[0])} → ${fmt(S.total.values[1])} → ${fmt(S.total.values[2])}.</b> The 2023 rise (${pct(S.total.yoy[2])}) was larger than 2022’s (${pct(S.total.yoy[1])}).`,
    source: `${NCRB} · Table 1B.3`,
    table: () => ({ head: ['Year', 'Total IPC + SLL', 'Change'], rows: Y.map((y, i) => [y, fmt(S.total.values[i]), yoyRow('total', i)]) }),
    option: T => base(T, {
      grid: grid({ top: 36 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => { const i = ps[0].dataIndex; return tt.h(Y[i]) + tt.r(T.c.total, 'Total IPC + SLL', fmt(ps[0].value)) + (i ? tt.s(pct(S.total.yoy[i]) + ' on ' + Y[i - 1]) : ''); } }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 80000 }),
      series: [lineSeries(T, 'total', S.total.values, { area: true, labels: true })]
    })
  });

  // Fig 2 · stacked area
  add({
    id: 'area', group: 'trend', size: 'w3', type: 'Stacked area',
    title: 'IPC and SLL stack up to the total',
    legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']],
    why: 'Stacked areas show the parts and the total at once.',
    read: `IPC is the larger layer in every year; both layers thicken, reaching <b>${fmt(S.ipc.values[2])}</b> and <b>${fmt(S.sll.values[2])}</b> in 2023.`,
    source: `${NCRB} · Table 1B.3`,
    table: () => ({ head: ['Year', 'IPC', 'SLL', 'Total'], rows: Y.map((y, i) => [y, fmt(S.ipc.values[i]), fmt(S.sll.values[i]), fmt(S.total.values[i])]) }),
    option: T => base(T, {
      grid: grid({ top: 20 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => { const i = ps[0].dataIndex; return tt.h(Y[i]) + ps.map(p => tt.r(p.color, p.seriesName, fmt(p.value))).reverse().join('') + tt.s('Total ' + fmt(S.total.values[i])); } }),
      xAxis: catAxis(T, Y, { boundaryGap: false }), yAxis: valAxis(T, { min: 0, max: 80000 }),
      series: ['ipc', 'sll'].map(k => lineSeries(T, k, S[k].values, { extra: { name: S[k].short, stack: 'a', symbolSize: 7, lineStyle: { width: 2, color: T.c[k] }, areaStyle: { color: rgba(T.c[k], .5) } } }))
    })
  });

  // Fig 3 · indexed multi-line
  add({
    id: 'index', group: 'trend', size: 'w2', type: 'Multi-line (indexed)',
    title: 'Cybercrime nearly tripled from its 2021 base',
    legend: [['--c-total', 'Total'], ['--c-women', 'Women'], ['--c-cyber', 'Cyber']],
    why: 'Indexing to 2021 = 100 puts very different volumes on one axis, with no second scale.',
    read: `2023 index: <b>cybercrime ${Math.round(S.cyber.index[2])}</b>, total ${Math.round(S.total.index[2])}, crimes against women ${Math.round(S.women.index[2])}.`,
    source: `${NCRB} · Tables 1B.3, 3B.1, 9B.1`,
    table: () => ({ head: ['Year', 'Total', 'Women', 'Cyber'], rows: Y.map((y, i) => [y, S.total.index[i].toFixed(1), S.women.index[i].toFixed(1), S.cyber.index[i].toFixed(1)]) }),
    option: T => base(T, {
      grid: grid({ top: 20, right: 62 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => tt.h(Y[ps[0].dataIndex] + ' · 2021 = 100') + ps.map(p => tt.r(p.color, p.seriesName, p.value.toFixed(1))).join('') }),
      xAxis: catAxis(T, Y, { boundaryGap: false }), yAxis: valAxis(T, { min: 50, max: 300, interval: 50, axisLabel: { formatter: v => v } }),
      series: ['total', 'women', 'cyber'].map((k, n) => lineSeries(T, k, S[k].index.map(v => +v.toFixed(1)), { extra: {
        name: S[k].short, labelLayout: { moveOverlap: 'shiftY' },
        endLabel: { show: true, formatter: p => Math.round(S[k].index[p.dataIndex]), color: T.fg, fontFamily: MONO, fontSize: 11, distance: 8 },
        markLine: n === 0 ? { silent: true, symbol: 'none', lineStyle: { color: T.axis, type: 'solid', width: 1 }, label: { formatter: '2021 = 100', position: 'insideEndBottom', color: T.fg3, fontFamily: MONO, fontSize: 10 }, data: [{ yAxis: 100 }] } : undefined
      } }))
    })
  });

  // Fig 4 · column
  add({
    id: 'column', group: 'trend', size: 'w2', type: 'Column chart',
    title: 'Crimes against women rose about a quarter each year',
    why: 'Columns compare a few annual counts against one baseline.',
    read: `<b>${fmt(S.women.values[0])} → ${fmt(S.women.values[1])} → ${fmt(S.women.values[2])}</b> (${pct(S.women.yoy[1])}, then ${pct(S.women.yoy[2])}).`,
    source: `${NCRB} · Table 3B.1`,
    table: () => ({ head: ['Year', 'Crimes against women', 'Change'], rows: Y.map((y, i) => [y, fmt(S.women.values[i]), yoyRow('women', i)]) }),
    option: T => base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => { const i = ps[0].dataIndex; return tt.h(Y[i]) + tt.r(T.c.women, 'Crimes against women', fmt(ps[0].value)) + (i ? tt.s(pct(S.women.yoy[i]) + ' on ' + Y[i - 1]) : ''); } }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 6000 }),
      series: [{ type: 'bar', name: 'Crimes against women', data: S.women.values, barWidth: '46%', barMaxWidth: 64,
        itemStyle: { color: T.c.women, borderRadius: [4, 4, 0, 0] },
        label: { show: true, position: 'top', color: T.fg, fontWeight: 600, fontFamily: SANS, fontSize: 12, formatter: p => fmt(p.value) } }]
    })
  });

  // Fig 5 · step line
  add({
    id: 'step', group: 'trend', size: 'w2', type: 'Step line',
    title: 'Cybercrime climbed in two large steps',
    why: 'A step line holds each year at one level, which matches annual counts.',
    read: `<b>+${fmt(S.cyber.steps[1])}</b> cases in 2022, then <b>+${fmt(S.cyber.steps[2])}</b> in 2023.`,
    source: `${NCRB} · Table 9B.1`,
    table: () => ({ head: ['Year', 'Cybercrime', 'Added'], rows: Y.map((y, i) => [y, fmt(S.cyber.values[i]), i ? '+' + fmt(S.cyber.steps[i]) : '—']) }),
    option: T => base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => { const i = ps[0].dataIndex; return tt.h(Y[i]) + tt.r(T.c.cyber, 'Cybercrime', fmt(ps[0].value)) + (i ? tt.s('+' + fmt(S.cyber.steps[i]) + ' on ' + Y[i - 1]) : ''); } }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 20000 }),
      series: [lineSeries(T, 'cyber', S.cyber.values, { area: true, labels: true, extra: { step: 'middle', name: 'Cybercrime' } })]
    })
  });

  // Fig 6 · stacked column
  add({
    id: 'stacked', group: 'composition', size: 'w2', type: 'Stacked column',
    title: 'Each year’s total, split by legal grouping',
    legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']],
    why: 'Stacked columns keep the total visible while showing its two parts.',
    read: `Totals <b>${fmt(S.total.values[0])} · ${fmt(S.total.values[1])} · ${fmt(S.total.values[2])}</b>; IPC is the lower block each year.`,
    source: `${NCRB} · Table 1B.3`,
    table: () => ({ head: ['Year', 'IPC', 'SLL', 'Total'], rows: Y.map((y, i) => [y, fmt(S.ipc.values[i]), fmt(S.sll.values[i]), fmt(S.total.values[i])]) }),
    option: T => base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => { const i = ps[0].dataIndex; return tt.h(Y[i]) + ps.map(p => tt.r(p.color, p.seriesName, fmt(p.value))).reverse().join('') + tt.s('Total ' + fmt(S.total.values[i])); } }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 80000 }),
      series: ['ipc', 'sll'].map((k, n) => ({ type: 'bar', name: S[k].short, stack: 's', data: S[k].values, barWidth: '46%', barMaxWidth: 72,
        itemStyle: { color: T.c[k], borderColor: T.surface, borderWidth: 1, borderRadius: n ? [4, 4, 0, 0] : 0 },
        label: n ? { show: true, position: 'top', color: T.fg, fontWeight: 600, fontFamily: SANS, fontSize: 12, formatter: p => fmt(S.total.values[p.dataIndex]) } : undefined }))
    })
  });

  // Fig 7 · grouped column
  add({
    id: 'grouped', group: 'composition', size: 'w2', type: 'Grouped column',
    title: 'IPC added more cases than SLL',
    legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']],
    why: 'Side-by-side bars compare the two groupings against one baseline.',
    read: `From 2021 to 2023, IPC added <b>${fmt(S.ipc.inc)}</b> cases and SLL added <b>${fmt(S.sll.inc)}</b>.`,
    source: `${NCRB} · Table 1B.3`,
    table: () => ({ head: ['Year', 'IPC', 'SLL'], rows: Y.map((y, i) => [y, fmt(S.ipc.values[i]), fmt(S.sll.values[i])]) }),
    option: T => base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => tt.h(Y[ps[0].dataIndex]) + ps.map(p => tt.r(p.color, p.seriesName, fmt(p.value))).join('') }),
      xAxis: catAxis(T, Y), yAxis: valAxis(T, { min: 0, max: 50000 }),
      series: ['ipc', 'sll'].map(k => ({ type: 'bar', name: S[k].short, data: S[k].values, barMaxWidth: 40, barGap: '8%',
        itemStyle: { color: T.c[k], borderRadius: [4, 4, 0, 0] },
        label: { show: true, position: 'top', color: T.fg2, fontFamily: MONO, fontSize: 10.5, formatter: p => p.dataIndex === 2 ? fmt(p.value) : '' } }))
    })
  });

  // Fig 8 · 100% stacked bar
  add({
    id: 'percent', group: 'composition', size: 'w2', type: '100% stacked bar',
    title: 'The IPC share held near 60%',
    legend: [['--c-ipc', 'IPC'], ['--c-sll', 'SLL']],
    why: 'Scaling every year to 100% separates the mix from the volume.',
    read: `IPC share: <b>${share(D.ipcShare[0])} → ${share(D.ipcShare[1])} → ${share(D.ipcShare[2])}</b>.`,
    source: `${NCRB} · Table 1B.3 · shares derived`,
    table: () => ({ head: ['Year', 'IPC share', 'SLL share'], rows: Y.map((y, i) => [y, share(D.ipcShare[i]), share(D.sllShare[i])]) }),
    option: T => base(T, {
      grid: grid({ top: 10, right: 26 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => tt.h(Y[ps[0].dataIndex]) + ps.map(p => tt.r(p.color, p.seriesName, p.value.toFixed(1) + '%')).join('') }),
      yAxis: catAxis(T, Y, { inverse: true }), xAxis: valAxis(T, { max: 100, interval: 25, axisLabel: { formatter: v => v + '%' } }),
      series: [['ipc', D.ipcShare], ['sll', D.sllShare]].map(([k, arr], n) => ({ type: 'bar', name: S[k].short, stack: 'p', barWidth: '54%',
        data: arr.map(v => +v.toFixed(1)),
        itemStyle: { color: T.c[k], borderColor: T.surface, borderWidth: 1, borderRadius: n ? [0, 4, 4, 0] : [4, 0, 0, 4] },
        label: { show: true, position: 'inside', color: ink(T.c[k]), fontFamily: MONO, fontSize: 11.5, formatter: p => p.value.toFixed(1) + '%' } }))
    })
  });

  // Fig 9 · pie (offence heads, ≤ 6 slices)
  const ipcHeads = D.heads.filter(h => h.law === 'ipc').sort((a, b) => b.value - a.value);
  const sllHeads = D.heads.filter(h => h.law === 'sll').sort((a, b) => b.value - a.value);
  const small = ipcHeads.filter(h => h.value < 100);
  const slices = [
    ...ipcHeads.filter(h => h.value >= 100).map(h => ({ name: h.short, full: h.name, value: h.value, law: 'ipc' })),
    { name: 'Modesty + dowry death', full: small.map(h => h.name).join(' + '), value: small.reduce((s, h) => s + h.value, 0), law: 'ipc' },
    ...sllHeads.map(h => ({ name: h.short, full: h.name, value: h.value, law: 'sll' }))
  ];
  const lawLegend = [['--c-ipc', 'IPC sections'], ['--c-sll', 'Special & local laws']];
  add({
    id: 'pie', group: 'composition', size: 'w2', type: 'Pie chart',
    title: 'Molestation and dowry cases are two-thirds of the listed FIRs',
    legend: lawLegend,
    why: 'A pie reads part-to-whole when there are six or fewer slices, so the two smallest heads are combined.',
    read: `Molestation <b>${share(D.headsSorted[0].share)}</b>, Dowry Prohibition Act <b>${share(D.headsSorted[1].share)}</b>, cruelty ${share(D.headsSorted[2].share)} of ${fmt(D.headsTotal)} FIRs.`,
    source: BCP,
    table: () => ({ head: ['Head', 'Law', 'FIRs', 'Share'], rows: slices.map(s => [s.full, s.law.toUpperCase(), fmt(s.value), share(s.value / D.headsTotal * 100)]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.data.full) + tt.r(p.color, p.data.law === 'ipc' ? 'IPC section' : 'Special law', fmt(p.value)) + tt.s(p.percent.toFixed(1) + '% of listed FIRs') }),
      series: [{ type: 'pie', radius: ['0%', '60%'], center: ['50%', '52%'], startAngle: 100,
        data: slices.map(s => ({ ...s, itemStyle: { color: T.c[lawKey(s.law)], borderColor: T.surface, borderWidth: 2 } })),
        label: { color: T.fg2, fontSize: 11, fontFamily: SANS, formatter: p => `{n|${p.name}}\n{v|${p.percent.toFixed(1)}%}`,
          rich: { n: { color: T.fg2, fontSize: 11, lineHeight: 15 }, v: { color: T.fg, fontSize: 12, fontWeight: 600, fontFamily: MONO, lineHeight: 16 } } },
        labelLine: { lineStyle: { color: T.axis }, length: 6, length2: 8 }, emphasis: { scaleSize: 6 } }]
    })
  });

  // Fig 10 · donut (year share of the three-year total)
  add({
    id: 'donut', group: 'composition', size: 'w2', type: 'Donut chart',
    title: `2023 alone holds ${share(D.yearShare[2])} of three years’ registrations`,
    legend: [['--y21', '2021'], ['--y22', '2022'], ['--y23', '2023']],
    why: 'A donut with the total in the centre shows each year’s share of the combined count.',
    read: `Of <b>${fmt(D.threeYear)}</b> registrations across 2021–23 (about 1.5 lakh), <b>${fmt(S.total.values[2])}</b> came in 2023.`,
    source: `${NCRB} · Table 1B.3 · shares derived`,
    table: () => ({ head: ['Year', 'Registrations', 'Share of 3 years'], rows: Y.map((y, i) => [y, fmt(S.total.values[i]), share(D.yearShare[i])]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.name) + tt.r(p.color, 'Registrations', fmt(p.value)) + tt.s(p.percent.toFixed(1) + '% of ' + fmt(D.threeYear)) }),
      title: { text: fmt(D.threeYear), subtext: '2021–23', left: 'center', top: '43%', itemGap: 4,
        textStyle: { color: T.fg, fontFamily: SANS, fontSize: 20, fontWeight: 700 }, subtextStyle: { color: T.fg3, fontFamily: MONO, fontSize: 11 } },
      series: [{ type: 'pie', radius: ['50%', '72%'], center: ['50%', '52%'], startAngle: 90, padAngle: 1,
        data: Y.map((y, i) => ({ name: y, value: S.total.values[i], itemStyle: { color: T.yr[i], borderColor: T.surface, borderWidth: 2, borderRadius: 4 } })),
        label: { formatter: p => `{y|${p.name}}\n{v|${p.percent.toFixed(1)}%}`, rich: { y: { color: T.fg2, fontFamily: MONO, fontSize: 11, lineHeight: 15 }, v: { color: T.fg, fontWeight: 600, fontFamily: MONO, fontSize: 12, lineHeight: 16 } } },
        labelLine: { lineStyle: { color: T.axis }, length: 6, length2: 8 } }]
    })
  });

  // Fig 11 · nightingale rose
  add({
    id: 'rose', group: 'composition', size: 'w2', type: 'Nightingale rose',
    title: 'Three heads dominate; four are small',
    legend: lawLegend,
    why: 'A rose maps count to radius, which exaggerates big values. Read it beside the ranked bar (Fig. 15).',
    read: `Molestation, the Dowry Prohibition Act and cruelty make up <b>${share(D.headsSorted[2].cum)}</b> of the listed FIRs.`,
    source: BCP,
    table: () => ({ head: ['Head', 'Statute', 'FIRs'], rows: D.headsSorted.map(h => [h.name, h.statute, fmt(h.value)]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.data.full) + tt.r(p.color, p.data.statute, fmt(p.value)) + tt.s(share(p.value / D.headsTotal * 100) + ' of listed FIRs') }),
      series: [{ type: 'pie', roseType: 'radius', radius: ['10%', '70%'], center: ['50%', '52%'],
        data: D.headsSorted.map(h => ({ name: h.short, full: h.name, statute: h.statute, value: h.value,
          itemStyle: { color: T.c[lawKey(h.law)], borderColor: T.surface, borderWidth: 2, borderRadius: 4 },
          label: { show: h.value > 150 }, labelLine: { show: h.value > 150 } })),
        label: { color: T.fg2, fontSize: 11, formatter: p => `{n|${p.name}}  {v|${fmt(p.value)}}`, rich: { n: { color: T.fg2, fontSize: 11 }, v: { color: T.fg, fontFamily: MONO, fontSize: 11 } } },
        labelLine: { lineStyle: { color: T.axis }, length: 6, length2: 8 } }]
    })
  });

  // Fig 12 · waterfall
  add({
    id: 'waterfall', group: 'composition', size: 'w3', type: 'Waterfall chart',
    title: `Where the extra ${fmt(S.total.inc)} registrations came from`,
    legend: [['--c-total', 'Year total'], ['--c-ipc', 'IPC change'], ['--c-sll', 'SLL change']],
    why: 'A waterfall bridges two totals through the changes between them.',
    read: `IPC added <b>${fmt(S.ipc.steps[1])}</b> then <b>${fmt(S.ipc.steps[2])}</b>; SLL added <b>${fmt(S.sll.steps[1])}</b> then <b>${fmt(S.sll.steps[2])}</b>.`,
    source: `${NCRB} · Table 1B.3 · changes derived`,
    table: () => { const w = waterfall({ c: {} }); return { head: ['Step', 'Cases'], rows: w.names.map((n, i) => [n, (w.kinds[i] === 'total' ? '' : '+') + fmt(w.vals[i])]) }; },
    option: T => { const w = waterfall(T); return base(T, {
      grid: grid({ top: 30 }), tooltip: w.tooltip,
      xAxis: catAxis(T, w.cats, { axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 10.5, interval: 0, formatter: v => v.replace(' ', '\n') } }),
      yAxis: valAxis(T, { min: 0, max: 80000 }), series: w.series
    }); }
  });

  // Fig 13 · unit chart (waffle) · custom HTML, one square per case
  add({
    id: 'waffle', group: 'composition', size: 'w3', type: 'Unit chart',
    title: `${fmt(D.child.pocso)} of ${fmt(D.child.total)} child-crime cases were POCSO`,
    legend: [['--c-other', `POCSO · ${fmt(D.child.pocso)}`], ['--fg-2', `Other child crime · ${fmt(D.child.other)}`, true]],
    why: 'One square per case keeps the count literal instead of rounding it to a percentage.',
    read: `<b>${share(D.child.share)}</b> POCSO. The other ${fmt(D.child.other)} cases are derived as ${fmt(D.child.total)} − ${fmt(D.child.pocso)}.`,
    source: BCP,
    table: () => ({ head: ['Category', 'Cases', 'Share'], rows: [['POCSO', fmt(D.child.pocso), share(D.child.share)], ['Other child crime (derived)', fmt(D.child.other), share(100 - D.child.share)], ['Child-crime total', fmt(D.child.total), '100%']] }),
    custom: el => {
      const n = D.child.total, k = D.child.pocso;
      el.innerHTML = `<div class="waffle-box"><div class="waffle">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'p' : 'o'}" style="--i:${i}"></i>`).join('')}</div></div>`;
      const g = el.querySelector('.waffle');
      const fit = () => {
        const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
        let best = 20, size = 0;
        for (let c = 12; c <= 80; c++) { const s = Math.min(w / c, h / Math.ceil(n / c)); if (s > size) { size = s; best = c; } }
        g.style.gridTemplateColumns = `repeat(${best}, 1fr)`;
        g.style.width = Math.floor(size * best) + 'px';
      };
      fit();
      if ('ResizeObserver' in window) new ResizeObserver(fit).observe(el);
    }
  });

  // Fig 14 · gauge
  add({
    id: 'gauge', group: 'composition', size: 'w2', type: 'Gauge',
    title: 'About one in four registrations was a cybercrime case',
    legend: [['--c-cyber', '2023 (outer)'], ['--c-other', '2021 (inner)']],
    why: 'A gauge shows a single ratio against a fixed 0–100% scale.',
    read: `NCRB cybercrime count as a share of IPC + SLL registrations: <b>${share(D.cyberRatio[0])}</b> in 2021, <b>${share(D.cyberRatio[2])}</b> in 2023.`,
    source: `${NCRB} · Tables 1B.3, 9B.1 · ratio derived`,
    table: () => ({ head: ['Year', 'Cybercrime', 'Total IPC + SLL', 'Ratio'], rows: Y.map((y, i) => [y, fmt(S.cyber.values[i]), fmt(S.total.values[i]), share(D.cyberRatio[i])]) }),
    option: T => {
      const ring = (r, w, color, v, show) => ({ type: 'gauge', startAngle: 210, endAngle: -30, min: 0, max: 100, radius: r, center: ['50%', '58%'],
        progress: { show: true, width: w, roundCap: true, itemStyle: { color } }, axisLine: { roundCap: true, lineStyle: { width: w, color: [[1, T.grid]] } },
        pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, anchor: { show: false },
        title: { show: show, offsetCenter: [0, '34%'], color: T.fg3, fontFamily: MONO, fontSize: 11 },
        detail: { show: show, valueAnimation: true, offsetCenter: [0, '0%'], formatter: v => v.toFixed(1) + '%', color: T.fg, fontSize: 32, fontWeight: 700, fontFamily: SANS },
        data: [{ value: +v.toFixed(1), name: show ? 'of registrations, 2023' : '2021' }] });
      return base(T, {
        tooltip: tip(T, { formatter: p => tt.h(p.seriesIndex ? '2021' : '2023') + tt.r(p.color, 'Cybercrime ÷ total', p.value + '%') }),
        series: [ring('94%', 14, T.c.cyber, D.cyberRatio[2], true), ring('74%', 6, T.c.other, D.cyberRatio[0], false)]
      });
    }
  });
})();
