/* Chart specs, part 2: ranking (Fig. 15–18), distribution (19–20),
   relationship (21–26) and flow & hierarchy (27–29). */
(function () {
  'use strict';
  const { D, S, Y, fmt, pct, share, SANS, MONO, rgba, ink, mix, tt, tip, base, grid, apLine, apShadow, catAxis, valAxis, lawKey } = window.CH;
  const NCRB = 'NCRB, Crime in India 2023';
  const BCP = 'Bengaluru City Police 2023 · via Business Standard, 4 Jan 2024';
  const add = s => window.CH.specs.push(s);
  const lawLegend = [['--c-ipc', 'IPC sections'], ['--c-sll', 'Special & local laws']];
  const H = D.headsSorted;
  const lawName = l => l === 'ipc' ? 'IPC section' : 'Special law';

  // Fig 15 · ranked horizontal bar
  add({
    id: 'bar', group: 'ranking', size: 'w2', type: 'Ranked bar',
    title: 'Molestation is the largest listed head',
    legend: lawLegend,
    why: 'Horizontal bars fit long category names and make the ranking easy to scan.',
    read: `<b>${fmt(H[0].value)}</b> molestation FIRs, then <b>${fmt(H[1].value)}</b> under the Dowry Prohibition Act.`,
    source: BCP,
    table: () => ({ head: ['Head', 'Statute', 'FIRs'], rows: H.map(h => [h.name, h.statute, fmt(h.value)]) }),
    option: T => base(T, {
      grid: grid({ top: 6, right: 44 }),
      tooltip: tip(T, { formatter: p => tt.h(H[p.dataIndex].name) + tt.r(p.color, H[p.dataIndex].statute, fmt(p.value)) }),
      yAxis: catAxis(T, H.map(h => h.short), { inverse: true, axisLabel: { color: T.fg2, fontFamily: SANS, fontSize: 12 } }),
      xAxis: valAxis(T, { max: 1300 }),
      series: [{ type: 'bar', barWidth: '60%', data: H.map(h => ({ value: h.value, itemStyle: { color: T.c[lawKey(h.law)], borderRadius: [0, 4, 4, 0] } })),
        label: { show: true, position: 'right', color: T.fg, fontFamily: MONO, fontSize: 11, formatter: p => fmt(p.value) } }]
    })
  });

  // Fig 16 · lollipop (growth ranking, cyber emphasised)
  const growth = D.order.map(k => ({ k, label: S[k].label, v: S[k].overall })).sort((a, b) => b.v - a.v);
  add({
    id: 'lollipop', group: 'ranking', size: 'w2', type: 'Lollipop chart',
    title: 'Growth ranking: cybercrime first, women last',
    legend: [['--c-cyber', 'Cybercrime'], ['--fg-3', 'Other series']],
    why: 'A lollipop shows a ranking with less ink than full bars; one colour marks the series that matters.',
    read: `2021→2023: ${growth.map(g => `${S[g.k].short} <b>${pct(g.v)}</b>`).join(', ')}.`,
    source: `${NCRB} · changes derived`,
    table: () => ({ head: ['Series', '2021', '2023', 'Change'], rows: growth.map(g => [g.label, fmt(S[g.k].values[0]), fmt(S[g.k].values[2]), pct(g.v)]) }),
    option: T => base(T, {
      grid: grid({ top: 6, right: 64 }),
      tooltip: tip(T, { formatter: p => { const g = growth[p.dataIndex]; return tt.h(g.label) + tt.r(g.k === 'cyber' ? T.c.cyber : T.fg3, '2021 → 2023', pct(g.v)); } }),
      yAxis: catAxis(T, growth.map(g => g.label), { inverse: true, axisLabel: { color: T.fg2, fontFamily: SANS, fontSize: 12 } }),
      xAxis: valAxis(T, { max: 200, axisLabel: { formatter: v => '+' + v + '%' } }),
      series: [
        { type: 'bar', data: growth.map(g => +g.v.toFixed(1)), barWidth: 2, itemStyle: { color: T.axis }, silent: true, tooltip: { show: false } },
        { type: 'pictorialBar', symbol: 'circle', symbolSize: 15, symbolPosition: 'end', z: 3,
          data: growth.map(g => ({ value: +g.v.toFixed(1), itemStyle: { color: g.k === 'cyber' ? T.c.cyber : T.fg3, borderColor: T.surface, borderWidth: 2 } })),
          label: { show: true, position: 'right', distance: 12, color: T.fg, fontFamily: MONO, fontSize: 11, formatter: p => '+' + p.value.toFixed(1) + '%' } }
      ]
    })
  });

  // Fig 17 · Pareto (one % axis, no dual scale)
  add({
    id: 'pareto', group: 'ranking', size: 'w3', type: 'Pareto chart',
    title: `Three heads reach ${share(H[2].cum)} of FIRs`,
    legend: [...lawLegend, ['--fg', 'Cumulative share']],
    why: 'Bars give each head’s share and the line adds them up. Both use one percentage axis, so there is no second scale.',
    read: `The cumulative line passes 80% at the third head (cruelty by husband or relatives).`,
    source: `${BCP} · shares derived`,
    table: () => ({ head: ['Head', 'FIRs', 'Share', 'Cumulative'], rows: H.map(h => [h.name, fmt(h.value), share(h.share), share(h.cum)]) }),
    option: T => base(T, {
      grid: grid({ top: 30, right: 10 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => { const h = H[ps[0].dataIndex]; return tt.h(h.name) + tt.r(T.c[lawKey(h.law)], 'Share', share(h.share)) + tt.r(T.fg, 'Cumulative', share(h.cum)) + tt.s(fmt(h.value) + ' FIRs · ' + h.statute); } }),
      xAxis: catAxis(T, H.map(h => h.short), { axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 10, interval: 0, formatter: v => v.replace(' ', '\n') } }),
      yAxis: valAxis(T, { max: 100, interval: 20, axisLabel: { formatter: v => v + '%' } }),
      series: [
        { type: 'bar', name: 'Share', barWidth: '58%', data: H.map(h => ({ value: +h.share.toFixed(1), itemStyle: { color: T.c[lawKey(h.law)], borderRadius: [4, 4, 0, 0] } })) },
        { type: 'line', name: 'Cumulative', data: H.map(h => +h.cum.toFixed(1)), symbol: 'circle', symbolSize: 8,
          lineStyle: { color: T.fg, width: 2 }, itemStyle: { color: T.fg, borderColor: T.surface, borderWidth: 2 },
          label: { show: true, position: 'top', color: T.fg, fontFamily: MONO, fontSize: 10.5, formatter: p => p.dataIndex === 2 ? p.value.toFixed(1) + '%' : '' },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: T.axis, type: 'solid' }, label: { formatter: '80%', color: T.fg3, fontFamily: MONO, fontSize: 10, position: 'insideStartTop' }, data: [{ yAxis: 80 }] } }
      ]
    })
  });

  // Fig 18 · isotype (custom HTML) · 1 figure = 100 cases
  const PERSON = '<circle cx="6.5" cy="4" r="3.4"/><path d="M1.6 21V12.6a4.9 4.9 0 0 1 9.8 0V21z"/>';
  add({
    id: 'isotype', group: 'ranking', size: 'w3', type: 'Isotype (pictogram)',
    title: `Accidental deaths outnumber suicides about ${D.deaths.ratio.toFixed(1)} to 1`,
    why: 'Repeated figures make two large counts tangible. One figure stands for 100 cases; the last is cut to the remainder.',
    read: `<b>${fmt(D.deaths.accidental)}</b> accidental deaths and <b>${fmt(D.deaths.suicides)}</b> suicides in 2023. These are death records, kept apart from crime registrations.`,
    source: BCP,
    table: () => ({ head: ['Indicator', 'Cases', 'Figures (÷100)'], rows: [['Accidental deaths', fmt(D.deaths.accidental), (D.deaths.accidental / 100).toFixed(1)], ['Suicides', fmt(D.deaths.suicides), (D.deaths.suicides / 100).toFixed(1)]] }),
    custom: el => {
      let idx = 0;
      const row = (label, v) => {
        const full = Math.floor(v / 100), frac = v / 100 - full;
        let icons = '';
        for (let i = 0; i < full; i++) icons += `<svg viewBox="0 0 13 21" style="--i:${(idx++) * 9}">${PERSON}</svg>`;
        if (frac > 0) icons += `<svg viewBox="0 0 13 21" style="--i:${(idx++) * 9};clip-path:inset(0 ${((1 - frac) * 100).toFixed(0)}% 0 0)">${PERSON}</svg>`;
        return `<div class="iso-row"><div class="iso-label"><span>${label}</span><b>${fmt(v)}</b></div><div class="iso-icons">${icons}</div></div>`;
      };
      el.innerHTML = `<div class="iso">${row('Accidental deaths', D.deaths.accidental)}${row('Suicides', D.deaths.suicides)}<p class="iso-unit"><svg viewBox="0 0 13 21">${PERSON}</svg>= 100 cases</p></div>`;
    }
  });

  // Fig 19 · box plot + strip
  const B = D.box;
  add({
    id: 'box', group: 'distribution', size: 'w3', type: 'Box plot',
    title: 'Offence-head counts are heavily right-skewed',
    legend: [['--c-other', 'Box: quartiles'], ['--fg', 'Dots: the seven heads']],
    why: 'A box plot summarises spread in five numbers; the dots below show every head, since n is only 7.',
    read: `Median <b>${fmt(B.median)}</b> vs mean <b>${fmt(B.mean)}</b>: a few large heads pull the average up. Q1 ${B.q1.toFixed(1)}, Q3 ${B.q3.toFixed(1)}.`,
    source: `${BCP} · quartiles by linear interpolation`,
    table: () => ({ head: ['Statistic', 'FIRs'], rows: [['Minimum', fmt(B.min)], ['Q1', B.q1.toFixed(1)], ['Median', fmt(B.median)], ['Mean', B.mean.toFixed(1)], ['Q3', B.q3.toFixed(1)], ['Maximum', fmt(B.max)]] }),
    option: T => base(T, {
      grid: grid({ top: 30, bottom: 10, left: 10 }),
      tooltip: tip(T, { formatter: p => p.seriesType === 'boxplot'
        ? tt.h('Seven offence heads') + ['Min', 'Q1', 'Median', 'Q3', 'Max'].map((n, i) => tt.r(T.c.other, n, String(+p.data[i + 1].toFixed(1)))).join('')
        : tt.h(p.data.name) + tt.r(T.fg, 'FIRs', fmt(p.data.value[0])) }),
      yAxis: { type: 'category', data: ['heads'], show: false },
      xAxis: valAxis(T, { min: 0, max: 1200 }),
      series: [
        { type: 'boxplot', layout: 'horizontal', data: [[B.min, B.q1, B.median, B.q3, B.max]], boxWidth: [40, 64],
          itemStyle: { color: rgba(T.c.other, .22), borderColor: T.c.other, borderWidth: 1.6 },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: T.fg, width: 1.5, type: 'solid' },
            label: { color: T.fg, fontFamily: MONO, fontSize: 10.5, formatter: p => 'mean ' + Math.round(p.value) }, data: [{ xAxis: +B.mean.toFixed(1) }] } },
        { type: 'scatter', symbolSize: 11, z: 4,
          data: D.heads.map((h, i) => ({ name: h.name, value: [h.value, 'heads'], symbolOffset: [0, 54 + (i % 2) * 14] })),
          itemStyle: { color: T.fg, borderColor: T.surface, borderWidth: 2 } }
      ]
    })
  });

  // Fig 20 · histogram
  add({
    id: 'histogram', group: 'distribution', size: 'w3', type: 'Histogram',
    title: 'Most heads are small; two are very large',
    why: 'Binning shows the shape of a distribution. With n = 7, read it as a sketch rather than an estimate.',
    read: `${D.bins[0].n} of 7 heads have fewer than 250 FIRs; none fall between 250–499 or 750–999.`,
    source: `${BCP} · bins of 250 FIRs`,
    table: () => ({ head: ['FIRs per head', 'Heads'], rows: D.bins.map(b => [`${fmt(b.lo)}–${fmt(b.hi)}`, b.n]) }),
    option: T => base(T, {
      grid: grid({ top: 30 }),
      tooltip: tip(T, { trigger: 'axis', axisPointer: apShadow(T), formatter: ps => { const b = D.bins[ps[0].dataIndex]; const names = D.heads.filter(h => h.value >= b.lo && h.value <= b.hi).map(h => h.name); return tt.h(`${fmt(b.lo)}–${fmt(b.hi)} FIRs`) + tt.r(T.c.other, 'Heads', b.n) + (names.length ? tt.s(names.join(', ')) : ''); } }),
      xAxis: catAxis(T, D.bins.map(b => `${fmt(b.lo)}–${fmt(b.hi)}`), { axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 10.5, interval: 0 } }),
      yAxis: valAxis(T, { max: 5, interval: 1, minInterval: 1 }),
      series: [{ type: 'bar', barCategoryGap: '0%', data: D.bins.map(b => b.n),
        itemStyle: { color: T.c.other, borderColor: T.surface, borderWidth: 1, borderRadius: [4, 4, 0, 0] },
        label: { show: true, position: 'top', color: T.fg, fontFamily: MONO, fontSize: 11, formatter: p => p.value || '' } }]
    })
  });

  // Fig 21 · connected scatter
  add({
    id: 'scatter', group: 'relationship', size: 'w2', type: 'Connected scatter',
    title: 'Cybercrime rose faster than the total each year',
    why: 'A connected scatter shows how two measures moved together over time.',
    read: `Each step right brings a steeper step up. r = ${D.rTotalCyber.toFixed(2)}, but with n = 3 any two rising series score near 1.`,
    source: `${NCRB} · Tables 1B.3, 9B.1`,
    table: () => ({ head: ['Year', 'Total IPC + SLL', 'Cybercrime'], rows: Y.map((y, i) => [y, fmt(S.total.values[i]), fmt(S.cyber.values[i])]) }),
    option: T => base(T, {
      grid: grid({ top: 30, right: 24, bottom: 18, left: 12 }),
      tooltip: tip(T, { formatter: p => tt.h(Y[p.dataIndex]) + tt.r(T.c.total, 'Total', fmt(p.value[0])) + tt.r(T.c.cyber, 'Cyber', fmt(p.value[1])) }),
      xAxis: valAxis(T, { min: 30000, max: 75000, name: 'Total IPC + SLL →', nameLocation: 'end', nameGap: -2, nameTextStyle: { color: T.fg3, fontFamily: MONO, fontSize: 10, verticalAlign: 'top', padding: [22, 0, 0, 0], align: 'right' }, splitLine: { lineStyle: { color: T.grid } } }),
      yAxis: valAxis(T, { min: 0, max: 20000, name: 'Cybercrime ↑', nameTextStyle: { color: T.fg3, fontFamily: MONO, fontSize: 10, align: 'left' } }),
      series: [{ type: 'line', data: Y.map((y, i) => [S.total.values[i], S.cyber.values[i]]), symbol: 'circle', symbolSize: 13,
        lineStyle: { color: T.axis, width: 1.5 }, itemStyle: { color: T.c.cyber, borderColor: T.surface, borderWidth: 2 },
        label: { show: true, formatter: p => Y[p.dataIndex], position: 'left', distance: 10, color: T.fg2, fontFamily: MONO, fontSize: 11 } }]
    })
  });

  // Fig 22 · bubble (single colour + labels; cyber emphasised)
  const bub = ['ipc', 'sll', 'cyber', 'women'].map(k => ({ k, label: S[k].short, x: S[k].values[0], y: S[k].overall, z: S[k].values[2] }));
  add({
    id: 'bubble', group: 'relationship', size: 'w2', type: 'Bubble chart',
    title: 'Cybercrime stands apart on growth, not on size',
    legend: [['--c-cyber', 'Cybercrime'], ['--fg-3', 'Other series']],
    why: 'A bubble chart carries three measures: two positions and an area.',
    read: `x = 2021 count, y = growth to 2023, area = 2023 count. Cyber grew <b>${pct(S.cyber.overall)}</b> from a mid-sized base.`,
    source: `${NCRB} · Tables 1B.3, 3B.1, 9B.1`,
    table: () => ({ head: ['Series', '2021', 'Growth', '2023'], rows: bub.map(b => [S[b.k].label, fmt(b.x), pct(b.y), fmt(b.z)]) }),
    option: T => base(T, {
      grid: grid({ top: 30, right: 24, bottom: 18, left: 12 }),
      tooltip: tip(T, { formatter: p => { const b = bub[p.dataIndex]; return tt.h(S[b.k].label) + tt.r(p.color, '2021', fmt(b.x)) + tt.r(p.color, 'Growth', pct(b.y)) + tt.r(p.color, '2023', fmt(b.z)); } }),
      xAxis: valAxis(T, { min: 0, max: 25000, name: '2021 count →', nameLocation: 'end', nameGap: -2, nameTextStyle: { color: T.fg3, fontFamily: MONO, fontSize: 10, verticalAlign: 'top', padding: [22, 0, 0, 0], align: 'right' } }),
      yAxis: valAxis(T, { min: 0, max: 200, name: 'growth % ↑', nameTextStyle: { color: T.fg3, fontFamily: MONO, fontSize: 10, align: 'left' }, axisLabel: { formatter: v => v + '%' } }),
      series: [{ type: 'scatter', data: bub.map(b => ({ value: [b.x, +b.y.toFixed(1), b.z], symbolSize: Math.sqrt(b.z) * .3,
        itemStyle: { color: rgba(b.k === 'cyber' ? T.c.cyber : T.fg3, b.k === 'cyber' ? .85 : .45), borderColor: T.surface, borderWidth: 2 } })),
        label: { show: true, position: 'top', distance: 6, color: T.fg, fontFamily: MONO, fontSize: 11, formatter: p => bub[p.dataIndex].label } }]
    })
  });

  // Fig 23 · radar
  add({
    id: 'radar', group: 'relationship', size: 'w2', type: 'Radar chart',
    title: 'Every series grew; cybercrime grew most',
    legend: [['--y21', '2021'], ['--y22', '2022'], ['--y23', '2023']],
    why: 'A radar compares one profile across several measures. Rings sit at 100, 200 and 300 (2021 = 100).',
    read: `The 2023 shape bulges toward cybercrime (<b>${Math.round(S.cyber.index[2])}</b>); women is the flattest side (${Math.round(S.women.index[2])}).`,
    source: `${NCRB} · indices derived`,
    table: () => ({ head: ['Series', '2021', '2022', '2023'], rows: D.order.map(k => [S[k].label, ...S[k].index.map(v => v.toFixed(1))]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.name + ' · 2021 = 100') + D.order.map((k, i) => tt.r(p.color, S[k].short, p.value[i].toFixed(1))).join('') }),
      radar: { indicator: D.order.map(k => ({ name: S[k].short, max: 300, min: 0 })), radius: '64%', center: ['50%', '54%'], splitNumber: 3,
        axisName: { color: T.fg2, fontFamily: MONO, fontSize: 11 }, splitLine: { lineStyle: { color: T.grid } }, splitArea: { show: false }, axisLine: { lineStyle: { color: T.grid } } },
      series: [{ type: 'radar', symbolSize: 6, data: Y.map((y, i) => ({ name: y, value: D.order.map(k => +S[k].index[i].toFixed(1)),
        lineStyle: { color: T.yr[i], width: 2 }, itemStyle: { color: T.yr[i], borderColor: T.surface, borderWidth: 1 },
        areaStyle: { color: rgba(T.yr[i], i === 2 ? .22 : .07) } })) }]
    })
  });

  // Fig 24 · heatmap (colour computed per cell, label ink from the fill)
  const hmCols = ['YoY 2022', 'YoY 2023', 'CAGR'];
  const hmVal = (k, c) => c === 0 ? S[k].yoy[1] : c === 1 ? S[k].yoy[2] : S[k].cagr;
  add({
    id: 'heatmap', group: 'relationship', size: 'w3', type: 'Heatmap',
    title: 'SLL growth accelerated most in 2023',
    why: 'A heatmap lays out a grid of rates on one colour scale; stronger amber means faster growth.',
    read: `SLL went from <b>${pct(S.sll.yoy[1])}</b> to <b>${pct(S.sll.yoy[2])}</b>. Cybercrime had the highest rate in both years.`,
    source: `${NCRB} · rates derived`,
    table: () => ({ head: ['Series', ...hmCols], rows: D.order.map(k => [S[k].label, ...[0, 1, 2].map(c => pct(hmVal(k, c)))]) }),
    option: T => {
      const max = 80;
      const data = [];
      D.order.forEach((k, r) => [0, 1, 2].forEach(c => { const v = hmVal(k, c); const col = mix(T.heat, v / max); data.push({ value: [c, r, +v.toFixed(1)], itemStyle: { color: col }, label: { color: ink(col) } }); }));
      return base(T, {
        grid: grid({ top: 26, right: 6, bottom: 6 }),
        tooltip: tip(T, { formatter: p => tt.h(S[D.order[p.value[1]]].label) + tt.r(p.color, hmCols[p.value[0]], pct(p.value[2])) }),
        xAxis: { type: 'category', data: hmCols, position: 'top', axisLine: { show: false }, axisTick: { show: false }, splitArea: { show: false }, axisLabel: { color: T.fg2, fontFamily: MONO, fontSize: 11 } },
        yAxis: { type: 'category', data: D.order.map(k => S[k].short), inverse: true, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: T.fg2, fontFamily: SANS, fontSize: 12 } },
        series: [{ type: 'heatmap', data, itemStyle: { borderColor: T.surface, borderWidth: 3, borderRadius: 6 },
          label: { show: true, fontFamily: MONO, fontSize: 12, formatter: p => '+' + p.value[2].toFixed(1) + '%' },
          emphasis: { itemStyle: { borderColor: T.fg, borderWidth: 2 } } }]
      });
    }
  });

  // Fig 25 · dumbbell
  const db = [...D.order].sort((a, b) => S[b].values[2] - S[a].values[2]);
  add({
    id: 'dumbbell', group: 'relationship', size: 'w3', type: 'Dumbbell chart',
    title: '2021 against 2023 for every series',
    legend: [['--y21', '2021'], ['--y23', '2023']],
    why: 'A dumbbell shows the start, the end and the gap between them in one mark.',
    read: `Largest gap: total <b>+${fmt(S.total.inc)}</b>. Smallest: crimes against women <b>+${fmt(S.women.inc)}</b>.`,
    source: `${NCRB} · Tables 1B.3, 3B.1, 9B.1`,
    table: () => ({ head: ['Series', '2021', '2023', 'Gap'], rows: db.map(k => [S[k].label, fmt(S[k].values[0]), fmt(S[k].values[2]), '+' + fmt(S[k].inc)]) }),
    option: T => base(T, {
      grid: grid({ top: 6, right: 66 }),
      tooltip: tip(T, { formatter: p => { const k = db[p.dataIndex]; return tt.h(S[k].label) + tt.r(T.yr[0], '2021', fmt(S[k].values[0])) + tt.r(T.yr[2], '2023', fmt(S[k].values[2])) + tt.s(pct(S[k].overall)); } }),
      yAxis: catAxis(T, db.map(k => S[k].label), { inverse: true, axisLabel: { color: T.fg2, fontFamily: SANS, fontSize: 12 } }),
      xAxis: valAxis(T, { min: 0, max: 75000 }),
      series: [
        { type: 'bar', stack: 'd', data: db.map(k => S[k].values[0]), barWidth: 3, itemStyle: { color: 'transparent' }, silent: true, tooltip: { show: false } },
        { type: 'bar', stack: 'd', data: db.map(k => S[k].inc), barWidth: 3, itemStyle: { color: T.axis }, silent: true, tooltip: { show: false } },
        { type: 'scatter', name: '2021', data: db.map(k => [S[k].values[0], S[k].label]), symbolSize: 12, itemStyle: { color: T.yr[0], borderColor: T.surface, borderWidth: 2 }, z: 3 },
        { type: 'scatter', name: '2023', data: db.map(k => [S[k].values[2], S[k].label]), symbolSize: 14, itemStyle: { color: T.yr[2], borderColor: T.surface, borderWidth: 2 }, z: 4,
          label: { show: true, position: 'right', distance: 8, color: T.fg2, fontFamily: MONO, fontSize: 10.5, formatter: p => pct(S[db[p.dataIndex]].overall) } }
      ]
    })
  });

  // Fig 26 · slope chart
  add({
    id: 'slope', group: 'relationship', size: 'w2', type: 'Slope chart',
    title: 'Cybercrime’s ratio to the total rose; women’s fell',
    legend: [['--c-cyber', 'Cybercrime'], ['--c-women', 'Crimes against women']],
    why: 'A slope chart compares two time points for a few series.',
    read: `As a ratio of IPC + SLL registrations: cybercrime <b>${share(D.cyberRatio[0])} → ${share(D.cyberRatio[2])}</b>; women <b>${share(D.womenRatio[0])} → ${share(D.womenRatio[2])}</b>.`,
    source: `${NCRB} · ratios derived (2022 in the table)`,
    table: () => ({ head: ['Year', 'Cyber ÷ total', 'Women ÷ total'], rows: Y.map((y, i) => [y, share(D.cyberRatio[i]), share(D.womenRatio[i])]) }),
    option: T => base(T, {
      grid: { left: 70, right: 70, top: 30, bottom: 30 },
      tooltip: tip(T, { trigger: 'axis', axisPointer: apLine(T), formatter: ps => tt.h(ps[0].name) + ps.map(p => tt.r(p.color, p.seriesName, p.value.toFixed(1) + '%')).join('') }),
      xAxis: catAxis(T, ['2021', '2023'], { boundaryGap: false, axisLine: { show: false } }),
      yAxis: { type: 'value', show: false, min: 0, max: 30 },
      series: [['cyber', D.cyberRatio], ['women', D.womenRatio]].map(([k, arr]) => ({ type: 'line', name: S[k].short, data: [+arr[0].toFixed(1), +arr[2].toFixed(1)],
        symbol: 'circle', symbolSize: 11, lineStyle: { color: T.c[k], width: 2.5 }, itemStyle: { color: T.c[k], borderColor: T.surface, borderWidth: 2 },
        label: { show: true, color: T.fg, fontFamily: MONO, fontSize: 11.5, position: 'left', distance: 12, formatter: p => p.dataIndex ? '' : p.value.toFixed(1) + '%' },
        endLabel: { show: true, color: T.fg, fontFamily: MONO, fontSize: 11.5, distance: 12, formatter: p => p.value.toFixed(1) + '%' } }))
    })
  });

  // Fig 27 · treemap
  const famTree = T => ['ipc', 'sll'].map(l => ({ name: l === 'ipc' ? 'IPC sections' : 'Special & local laws', value: D.lawTotals[l], itemStyle: { color: T.c[l] },
    children: D.heads.filter(h => h.law === l).map(h => ({ name: h.name, value: h.value, statute: h.statute, itemStyle: { color: T.c[l] }, label: { color: ink(T.c[l]) } })) }));
  add({
    id: 'treemap', group: 'hierarchy', size: 'w2', type: 'Treemap',
    title: `IPC sections account for ${D.text['heads.ipcShare']} of the listed FIRs`,
    legend: lawLegend,
    why: 'A treemap nests parts inside groups, with area proportional to count. Law grouping is the team’s, by statute.',
    read: `IPC heads <b>${fmt(D.lawTotals.ipc)}</b>; special & local laws <b>${fmt(D.lawTotals.sll)}</b> (Dowry Prohibition Act and Immoral Traffic Act).`,
    source: `${BCP} · grouping derived`,
    table: () => ({ head: ['Group', 'Head', 'Statute', 'FIRs'], rows: D.heads.map(h => [h.law === 'ipc' ? 'IPC' : 'SLL', h.name, h.statute, fmt(h.value)]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.data.statute || 'Group') + tt.r(p.color, p.name, fmt(p.value)) + tt.s(share(p.value / D.headsTotal * 100) + ' of listed FIRs') }),
      series: [{ type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false }, top: 0, left: 0, right: 0, bottom: 0, data: famTree(T),
        levels: [{ itemStyle: { borderColor: T.surface, borderWidth: 0, gapWidth: 4 } }, { itemStyle: { borderColor: T.surface, borderWidth: 2, gapWidth: 2, borderRadius: 6 } }],
        label: { show: true, color: ink(T.c.ipc), fontFamily: SANS, fontSize: 12, overflow: 'truncate', formatter: p => `{n|${p.name}}\n{v|${fmt(p.value)}}`,
          rich: { n: { fontSize: 12, fontWeight: 600, lineHeight: 16 }, v: { fontFamily: MONO, fontSize: 11, lineHeight: 15 } } },
        upperLabel: { show: false } }]
    })
  });

  // Fig 28 · sunburst
  add({
    id: 'sunburst', group: 'hierarchy', size: 'w2', type: 'Sunburst',
    title: 'Three years, two groupings, one wheel',
    legend: [['--y21', '2021'], ['--y22', '2022'], ['--y23', '2023'], ['--c-ipc', 'IPC'], ['--c-sll', 'SLL']],
    why: 'A sunburst shows a two-level hierarchy as rings: years inside, legal groupings outside.',
    read: `Inner ring: each year’s share of <b>${fmt(D.threeYear)}</b>. Outer ring: IPC and SLL within each year.`,
    source: `${NCRB} · Table 1B.3`,
    table: () => ({ head: ['Year', 'IPC', 'SLL', 'Total'], rows: Y.map((y, i) => [y, fmt(S.ipc.values[i]), fmt(S.sll.values[i]), fmt(S.total.values[i])]) }),
    option: T => base(T, {
      tooltip: tip(T, { formatter: p => tt.h(p.treePathInfo.map(n => n.name).filter(Boolean).join(' · ')) + tt.r(p.color, 'Registrations', fmt(p.value)) }),
      series: [{ type: 'sunburst', radius: ['16%', '90%'], center: ['50%', '52%'], sort: null, nodeClick: false,
        itemStyle: { borderColor: T.surface, borderWidth: 2, borderRadius: 4 },
        data: Y.map((y, i) => ({ name: y, value: S.total.values[i], itemStyle: { color: T.yr[i] }, label: { color: ink(T.yr[i]) },
          children: ['ipc', 'sll'].map(k => ({ name: S[k].short, value: S[k].values[i], itemStyle: { color: T.c[k] }, label: { color: ink(T.c[k]) } })) })),
        levels: [{}, { r0: '16%', r: '50%', label: { rotate: 0, fontFamily: MONO, fontSize: 11 } }, { r0: '50%', r: '90%', label: { rotate: 'tangential', fontFamily: MONO, fontSize: 10.5 } }] }]
    })
  });

  // Fig 29 · sankey
  add({
    id: 'sankey', group: 'hierarchy', size: 'w6', type: 'Sankey diagram',
    title: `From ${fmt(D.headsTotal)} FIRs to seven offence heads`,
    legend: lawLegend,
    why: 'A Sankey diagram follows a total as it splits into groups and then sub-groups; band width is the number of FIRs.',
    read: `The Dowry Prohibition Act alone carries <b>${share(D.heads[1].value / D.lawTotals.sll * 100)}</b> of the special-law flow; molestation carries ${share(D.heads[0].value / D.lawTotals.ipc * 100)} of the IPC flow.`,
    source: `${BCP} · grouping derived`,
    tall: true,
    table: () => ({ head: ['From', 'To', 'FIRs'], rows: [['Listed FIRs', 'IPC sections', fmt(D.lawTotals.ipc)], ['Listed FIRs', 'Special & local laws', fmt(D.lawTotals.sll)], ...D.heads.map(h => [h.law === 'ipc' ? 'IPC sections' : 'Special & local laws', h.name, fmt(h.value)])] }),
    option: T => {
      const fam = { ipc: 'IPC sections', sll: 'Special & local laws' };
      const nodes = [{ name: 'Listed FIRs', itemStyle: { color: T.fg3 } }, { name: fam.ipc, itemStyle: { color: T.c.ipc } }, { name: fam.sll, itemStyle: { color: T.c.sll } },
        ...H.map(h => ({ name: h.name, itemStyle: { color: T.c[h.law] } }))];
      const links = [{ source: 'Listed FIRs', target: fam.ipc, value: D.lawTotals.ipc }, { source: 'Listed FIRs', target: fam.sll, value: D.lawTotals.sll },
        ...H.map(h => ({ source: fam[h.law], target: h.name, value: h.value }))];
      return base(T, {
        tooltip: tip(T, { formatter: p => p.dataType === 'edge' ? tt.h(p.data.source + ' → ' + p.data.target) + tt.r(p.color, 'FIRs', fmt(p.value)) : tt.h(p.name) + tt.r(p.color, 'FIRs', fmt(p.value)) }),
        series: [{ type: 'sankey', left: 4, right: 190, top: 10, bottom: 10, nodeWidth: 14, nodeGap: 12, nodeAlign: 'left', layoutIterations: 0, draggable: false,
          data: nodes, links, emphasis: { focus: 'adjacency' },
          lineStyle: { color: 'source', opacity: .32, curveness: .5 }, itemStyle: { borderWidth: 0, borderRadius: 3 },
          label: { color: T.fg2, fontFamily: SANS, fontSize: 12, formatter: p => `{n|${p.name}}  {v|${fmt(p.value)}}`, rich: { n: { color: T.fg2, fontSize: 12 }, v: { color: T.fg, fontFamily: MONO, fontSize: 11 } } } }]
      });
    }
  });
})();
