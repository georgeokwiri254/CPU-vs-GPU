/* ============================================================================
 * SILICON EMPIRE - 🌐 Industry page = your operations (loaded after productsui.js)
 *  Sub-menu: Overview · Chip design · Chip making (fabs) · Manufacturing (assembly & test)
 *  · Memory chips · Raw materials · Equipment · Global competitors · World industry.
 *  Every card has a real photo; clicking it shows the details in the right panel.
 *  Also: product ratings (quality, brand, price, overall, competitors) on the Products
 *  page, your products in the Benchmark, and switching the flagship chip.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.indSub = U.indSub || 'overview';
  U.opsSite = U.opsSite || {};
  U.opsMkt = U.opsMkt || 'main';
  const yr = () => SE.yearFrac();
  const SUBS = [['overview', '🏭', 'Overview'], ['design', '📐', 'Chip design'], ['fabs', '⚙️', 'Chip making'], ['mfg', '📦', 'Manufacturing'], ['memory', '🧠', 'Memory chips'], ['mats', '⛏️', 'Raw materials'], ['equip', '🔭', 'Equipment'], ['rivals', '🏆', 'Global competitors'], ['world', '🌐', 'World industry']];
  const MEM_SUP = [['Intel (1103 DRAM)', 1970, 1986], ['Mostek', 1973, 1986], ['Texas Instruments', 1972, 1998], ['NEC', 1977, 2000], ['Hitachi', 1978, 2000], ['Fujitsu', 1978, 1999], ['Toshiba', 1980, 2001], ['Micron', 1981, 2100], ['Samsung', 1984, 2100], ['Hyundai / SK hynix', 1985, 2100], ['Elpida', 1999, 2013], ['Kioxia (flash)', 2017, 2100]];
  const isSel = (id) => U.sel && U.sel.id === id;
  const rb = (v, cls) => `<div class="rbar"><i class="${cls || 'c'}" style="width:${Math.max(2, v)}%"></i><b>${Math.round(v)}</b></div>`;
  const badge = (t, cls) => `<span class="obadge ${cls}">${t}</span>`;
  const card = (o) => `<div class="opcard ${isSel(o.id) ? 'on' : ''} ${o.cls || ''}" data-act="opsSel" data-id="${o.id}"><div class="ph"><img src="${o.img}" alt="" loading="lazy">${o.badge || ''}</div><div class="in"><b>${o.title}</b><small>${o.sub || ''}</small>${o.stats ? `<div class="mini">${o.stats.map(s => `<span><em>${s[0]}</em><b class="${s[2] || ''}">${s[1]}</b></span>`).join('')}</div>` : ''}${o.bar != null ? `<div class="skb"><i class="${o.barCls || 'c'}" style="width:${Math.min(100, o.bar * 100)}%"></i></div>` : ''}</div></div>`;
  const siteImg = (s, kind) => kind === 'atp' ? (s.id === 'penang' ? 'img/penang.jpg' : 'img/bonding.jpg') : kind === 'dc' ? 'img/designctr.jpg' : (s.img || 'img/fab.jpg');
  const sup = (list) => list.filter(r => yr() >= r[1] && yr() < (r[2] || 9999)).map(r => r[0]);
  const machines = (load) => SE.TOOL_CATS.filter(c => !c.from || yr() >= c.from).map(c => ({ c, n: Math.max(1, Math.ceil(load / (c.perW * (1 + Math.max(0, yr() - 1971) * 0.08)))) }));
  const memSubs = () => SE.subs().filter(x => x.seg === 'memory');

  // donut chart of market shares + the reasons behind them
  const PIE_C = ['#00E5FF', '#FFC940', '#B6FF00', '#9b8cff', '#ff8a3d', '#3dd6a0', '#ff5a7a', '#6fa3e0', '#c9b37a'];
  U.pie = function (rows, size) {
    size = size || 190; const R0 = size / 2 - 6, r0 = R0 * 0.58, cx = size / 2, cy = size / 2; let a0 = -Math.PI / 2, s = '', ci = 0;
    const arc = (a1, a2, R, r) => { const big = a2 - a1 > Math.PI ? 1 : 0, p = (a, rr) => (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); return 'M' + p(a1, R) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(a2, R) + ' L' + p(a2, r) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p(a1, r) + 'Z'; };
    const tot = rows.reduce((a, r) => a + r.share, 0) || 1, legend = [];
    rows.forEach(r => { const f = r.share / tot; if (f <= 0) return; const a1 = a0 + f * Math.PI * 2 - 0.004, col = r.me ? '#FF00C8' : PIE_C[ci++ % PIE_C.length]; s += '<path d="' + arc(a0, Math.max(a0 + 0.002, a1), r.me ? R0 + 4 : R0, r0) + '" fill="' + col + '"' + (r.me ? ' filter="drop-shadow(0 0 6px #FF00C8)"' : '') + '><title>' + esc(r.maker) + ': ' + (f * 100).toFixed(1) + '%</title></path>'; legend.push('<div><i style="background:' + col + '"></i>' + (r.me ? '<b>' + esc(r.maker) + '</b>' : esc(r.maker)) + ' <em>' + (f * 100).toFixed(1) + '%</em></div>'); a0 += f * Math.PI * 2; });
    const me = rows.find(r => r.me);
    return '<div class="piebox"><svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' + s + '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-family="JetBrains Mono" font-size="' + (size / 8) + '" font-weight="700" fill="#FF00C8">' + (me ? (me.share * 100).toFixed(1) + '%' : '—') + '</text><text x="' + cx + '" y="' + (cy + size / 11) + '" text-anchor="middle" font-size="' + (size / 17) + '" fill="#8a98a8">your share</text></svg><div class="pieleg">' + legend.join('') + '</div></div>';
  };
  U.whyBox = (rows) => '<div class="why-list">' + SE.whyShare(rows).map(w => '<div class="' + (w[0] === '✔' ? 'a' : w[0] === '✘' ? 'r' : '') + '">' + esc(w) + '</div>').join('') + '</div>';
  /* ---------------------------------------------------------------- sub pages */
  function overview() {
    const S = SE.S, o = SE.ops(), c = SE.opsState(), need = SE.wafersNeeded(), fcap = o.fabs.reduce((a, f) => a + f.cap, 0), acap = o.atps.reduce((a, x) => a + x.cap, 0);
    const plants = SE.MATS.filter(m => o.plants[m.id]).length, mach = o.fabs.reduce((a, f) => a + machines(c.fl[f.id] || f.cap * 0.3).reduce((x, y) => x + y.n, 0), 0), mfabs = memSubs().reduce((a, x) => a + Math.ceil(x.lvl / 2), 0);
    const eqSub = SE.subs().find(x => x.seg === 'equipment'), fdSub = SE.subs().find(x => x.seg === 'foundry'), pkSub = SE.subs().find(x => x.seg === 'packaging');
    const own = c.U ? c.own / c.U : 1, cov = SE.MATS.reduce((a, m) => a + c.cover[m.id], 0) / SE.MATS.length;
    const node = (icon, title, st, txt, sub) => `<div class="cnode ${st}" data-act="opsGo" data-s="${sub}"><i>${icon}</i><b>${title}</b>${badge(st === 'own' ? 'OWN' : st === 'part' ? 'PARTLY OWN' : 'BOUGHT', st)}<small>${txt}</small></div>`;
    return `<div class="toolbar"><span class="stat">Wafer fabs <b class="c">${o.fabs.length}</b></span><span class="stat">Wafer starts <b>${num(need)} / ${num(fcap)}</b>/mo</span><span class="stat">Assembly plants <b class="c">${o.atps.length}</b></span><span class="stat">Design centers <b class="c">${o.dcs.length}</b></span><span class="stat">Researchers <b class="m">${num(S.engineers)}</b></span><span class="stat">Memory fabs <b>${mfabs}</b></span><span class="stat">Material plants <b class="a">${plants}/${SE.MATS.length}</b></span><span class="stat">Fab machines <b>${num(mach)}</b></span><span class="stat">Brand <b class="g">${Math.round(o.brand)}</b></span></div>
      <h3>Your supply chain: from sand to customer</h3><p class="muted" style="margin-top:-4px">Green = you own it, gold = partly, magenta = you buy it from other companies. Owning more of the chain is <b>backward integration</b>: you keep the supplier's margin and are safer in shortages. Click a step.</p>
      <div class="chain2">${node('⛏️', 'Raw materials', cov > 0.9 ? 'own' : cov > 0.05 ? 'part' : 'buy', plants + ' of ' + SE.MATS.length + ' made in-house · ' + Math.round(cov * 100) + '% covered', 'mats')}<i>➜</i>
        ${node('🔭', 'Equipment', eqSub ? 'part' : 'buy', eqSub ? 'Own tool maker ' + esc(eqSub.name) + ' · plus ' + esc(SE.TOOLS[SE.bestTool()].maker) : 'Bought from ' + esc(SE.TOOLS[SE.bestTool()].maker), 'equip')}<i>➜</i>
        ${node('📐', 'Chip design', 'own', o.dcs.length + ' design centers · ' + num(S.engineers) + ' researchers', 'design')}<i>➜</i>
        ${node('⚙️', 'Wafer fabrication', 'own', o.fabs.length + ' fabs · ' + num(need) + ' wafers/mo' + (fdSub ? ' · foundry ' + esc(fdSub.name) : ''), 'fabs')}<i>➜</i>
        ${node('📦', 'Assembly & test', own >= 0.99 ? 'own' : own > 0 ? 'part' : 'buy', Math.round(own * 100) + '% in your ' + o.atps.length + ' plants' + (pkSub ? ' · ' + esc(pkSub.name) : ''), 'mfg')}<i>➜</i>
        ${node('🧠', 'Memory chips', memSubs().length ? 'part' : 'buy', memSubs().length ? mfabs + ' memory fabs of your own' : 'Bought from ' + sup(MEM_SUP).slice(-2).join(', '), 'memory')}<i>➜</i>
        ${node('🚀', 'Customers', 'own', (S.production ? 1 : 0) + SE.prods().length + ' chip lines on sale', 'rivals')}</div>
      <h3>Areas of the business</h3>
      <div class="opgrid">
        ${card({ id: 'go:design', img: 'img/designctr.jpg', title: '📐 Chip design', sub: o.dcs.length + ' design centers · ' + num(S.engineers) + ' researchers', stats: [['RP / day', SE.rpPerDay().toFixed(1), 'm'], ['Projects', S.active.length, 'c']] })}
        ${card({ id: 'go:fabs', img: 'img/fab.jpg', title: '⚙️ Chip making (wafer fabs)', sub: o.fabs.length + ' fabs · ' + num(fcap) + ' wafer starts/mo capacity', stats: [['Used', pct(need / Math.max(1, fcap)), 'a'], ['Yield', pct(SE.yieldOf(S.cpu)), 'c']], bar: need / Math.max(1, fcap) })}
        ${card({ id: 'go:mfg', img: 'img/bonding.jpg', title: '📦 Manufacturing (assembly & test)', sub: o.atps.length + ' plants · ' + num(acap) + ' chips/mo', stats: [['Chips last month', num(c.U)], ['Outsourced', pct(c.U ? c.out / c.U : 0), c.out ? 'r' : 'a']], bar: c.U / Math.max(1, acap), barCls: c.out ? 'r' : 'a' })}
        ${card({ id: 'go:memory', img: 'img/dram.jpg', title: '🧠 Memory chips', sub: memSubs().length ? mfabs + ' own memory fabs' : 'bought from suppliers', stats: [['Chips used/mo', num(SE.memChips() * ((S.hist[S.hist.length - 1] || {}).units || 0))], ['Price', fm(SE.memCost()), 'g']] })}
        ${card({ id: 'go:mats', img: 'img/polysi.jpg', title: '⛏️ Raw materials', sub: plants + ' own supply plants', stats: [['Bought / mo', fm(SE.MATS.reduce((a, m) => a + o.need[m.id] * (1 - c.cover[m.id]), 0)), 'g'], ['In-house', pct(cov), 'a']] })}
        ${card({ id: 'go:equip', img: 'img/stepper.jpg', title: '🔭 Chip-making equipment', sub: num(mach) + ' machines in your fabs', stats: [['Best litho', esc(SE.TOOLS[SE.bestTool()].name.split(' (')[0]), 'c']] })}
        ${card({ id: 'go:rivals', img: 'img/waferdies.jpg', title: '🏆 Global competitors', sub: 'ratings & market share in every market', stats: [['Your brand', Math.round(o.brand), 'g']] })}
      </div>`;
  }
  function design() {
    const S = SE.S, o = SE.ops(), st = SE.dcStaff(), rp = SE.rpPerDay(), eng = Math.max(1, S.engineers);
    const designs = [{ id: 'f_main', img: 'img/cpu4004.jpg', title: '🧩 ' + esc(S.cpu.name) + ' rev ' + S.cpu.rev + (S.production ? '' : ' <span class="tag lock">RETIRED</span>'), sub: 'Your original chipset · technology base for every product', stats: [['Transistors', num(S.cpu.transistors)], ['Process', S.cpu.featureUm >= 1 ? S.cpu.featureUm + ' µm' : Math.round(S.cpu.featureUm * 1000) + ' nm', 'c'], ['Die', SE.dieAreaMm2(S.cpu).toFixed(1) + ' mm²']] }]
      .concat(SE.prods().map(p => { const t = SE.ptype(p.type); return { id: 'f_prod:' + p.id, img: (U.PROD_PHOTO[p.type] || [])[0] || 'img/ic.jpg', title: t.icon + ' ' + esc(p.name) + (S.flagship === p.id ? ' <span class="tag real">★</span>' : ''), sub: t.name + ' · gen ' + p.gen, stats: [['Transistors', num(p.d.transistors)], ['Cores', p.d.cores, 'c'], ['Score', num(p.d.score), 'a']] }; }));
    return `<p class="lead">Your chip designers and researchers work in design centers. New centers open automatically as the team grows (one HQ lab for 30 people, then a center per 40), in real chip-design hubs of the era. Research improves your <b>technology base</b>; every product line takes it on when you release a new generation.</p>
      <div class="toolbar"><span class="stat">Design centers <b class="c">${o.dcs.length}</b></span><span class="stat">Researchers <b class="m">${num(S.engineers)}</b> (${SE.freeEngineers()} free)</span><span class="stat">Research per day <b class="m">${rp.toFixed(1)} RP</b></span><span class="stat">Lab <b>${esc(SE.labLevel().name)}</b></span><button class="btn sm cyan" data-act="opsTab" data-t="talent">👷 Hire researchers</button><button class="btn sm" data-act="opsTab" data-t="research">🔬 Research</button></div>
      <h3>Design centers</h3><div class="opgrid">${o.dcs.map((d, i) => { const s = SE.site(d.site); return card({ id: 'f_dc:' + d.id, img: i === 0 ? 'img/asr33.jpg' : siteImg(s, 'dc'), title: esc(d.name), sub: esc(s.name) + ' · since ' + SE.fmtDate(d.built).slice(-4), stats: [['Researchers', st[i] || 0, 'm'], ['RP / day', (rp * (st[i] || 0) / eng).toFixed(1), 'c']], bar: (st[i] || 0) / (i ? 40 : 30), barCls: 'm' }); }).join('')}</div>
      <h3>Your chip designs</h3><div class="opgrid">${designs.map(card).join('')}</div>`;
  }
  function sitePick(kind) {
    const list = SE.sitesFor(kind), cur = U.opsSite[kind] && list.find(s => s.id === U.opsSite[kind]) ? U.opsSite[kind] : list.slice().sort((a, b) => a[kind][1] - b[kind][1])[0].id; U.opsSite[kind] = cur;
    const later = SE.SITES.filter(s => s[kind] && !SE.siteOpen(s, kind));
    return `<div class="sitepick">${list.map(s => `<button class="pill ${s.id === cur ? 'on' : ''}" data-act="opsSite" data-k="${kind}" data-s="${s.id}" title="${esc(s.note)}">${esc(s.name)} <em class="${s[kind][1] < 0.9 ? 'a' : s[kind][1] > 0.99 ? 'muted' : 'c'}">cost ×${s[kind][1].toFixed(2)}</em></button>`).join('')}</div>${later.length ? `<div class="muted" style="font-size:11px">Later: ${later.map(s => esc(s.name.split(',')[0]) + ' (' + s[kind][0] + ')').join(' · ')}</div>` : ''}<div class="muted" style="font-size:11.5px;margin-top:4px">${esc(SE.site(cur).note)}</div>`;
  }
  function fabs() {
    const S = SE.S, o = SE.ops(), c = SE.opsState(), need = SE.wafersNeeded(), cap = SE.fabCapNow(), cost = SE.fabBuildCost(cap);
    return `<p class="lead">Wafer fabs (the "front end") turn blank silicon wafers into finished dies through hundreds of steps: oxidation, lithography, etch, implantation, deposition and polishing, layer after layer. Your wafer starts (main chip + every product line) are loaded into the <b>cheapest fabs first</b>. Where a fab stands sets its wafer cost; its lithography tools set the defect density (yield). When expansions fill your fabs, a new fab opens automatically. <span class="tag syn">SIM</span> capacities and costs.</p>
      <div class="toolbar"><span class="stat">Fabs <b class="c">${o.fabs.length}</b></span><span class="stat">Wafer starts needed <b>${num(need)}</b>/mo</span><span class="stat">Capacity <b>${num(o.fabs.reduce((a, f) => a + f.cap, 0))}</b></span><span class="stat">Wafer cost now <b class="g">${fm(SE.waferCost())}</b></span><span class="stat">Defect factor <b class="${c.defMix < 0.9 ? 'a' : ''}">×${c.defMix.toFixed(2)}</b></span><span class="stat">Yield (main chip) <b class="c">${pct(SE.yieldOf(S.cpu))}</b></span></div>
      <div class="opgrid">${o.fabs.map(f => { const s = SE.site(f.site), l = c.fl[f.id] || 0, t = SE.TOOLS[f.tool]; return card({ id: 'f_fab:' + f.id, img: siteImg(s, 'fab'), title: '⚙️ ' + esc(f.name), sub: esc(s.name) + ' · ' + esc(t.name.split(' (')[0]), badge: f.tool < SE.bestTool() ? badge('OLD TOOLS', 'buy') : badge('MODERN', 'own'), stats: [['Wafers/mo', num(l) + ' / ' + num(f.cap)], ['Cost', '×' + s.fab[1].toFixed(2), s.fab[1] < 0.95 ? 'a' : ''], ['Defects', '×' + SE.toolDefect(f.tool).toFixed(2), SE.toolDefect(f.tool) > 1.01 ? 'r' : 'c']], bar: l / f.cap, barCls: l / f.cap > 0.95 ? 'r' : 'a' }); }).join('')}</div>
      <div class="panel" style="margin-top:12px"><h4 class="muted" style="margin:0 0 6px">BUILD A NEW FAB · ${num(cap)} wafer starts a month with ${esc(SE.TOOLS[SE.bestTool()].name)}</h4>${sitePick('fab')}
        <div class="row-btns" style="margin-top:8px"><button class="btn ${S.cash >= cost ? 'acid' : ''}" data-act="opsBuildFab" ${S.cash >= cost ? '' : 'disabled'}>⚙️ Build fab in ${esc(SE.site(U.opsSite.fab).name.split(',')[0])} (${fm(cost)})</button><span class="muted" style="font-size:11.5px">A cheaper site takes wafer starts from your expensive fabs straight away.</span></div></div>`;
  }
  function mfg() {
    const S = SE.S, o = SE.ops(), c = SE.opsState(), cap = SE.atpCapNow(), cost = SE.atpBuildCost(cap), pk = SE.subs().find(x => x.seg === 'packaging');
    return `<p class="lead">The "back end": wafers are probed, sawn into dies, each die is attached to a package, wired with gold bond wires (later flip-chip bumps), sealed and tested. Chips beyond your own plants' capacity go to contract assemblers (OSATs such as Amkor and ASE) at <b class="r">+${Math.round((SE.outsourceMult() - 1) * 100)}%</b>${pk ? ' (your packaging subsidiary ' + esc(pk.name) + ' keeps it low)' : '; owning a packaging subsidiary (Group tab) cuts that to +12%'}. Intel built its first offshore assembly plant in Penang in 1972.</p>
      <div class="toolbar"><span class="stat">Plants <b class="c">${o.atps.length}</b></span><span class="stat">Chips last month <b>${num(c.U)}</b></span><span class="stat">Own capacity <b>${num(o.atps.reduce((a, x) => a + x.cap, 0))}</b></span><span class="stat">Outsourced <b class="${c.out ? 'r' : 'a'}">${num(c.out)} (${pct(c.U ? c.out / c.U : 0)})</b></span><span class="stat">Package & test / chip <b class="g">${fm(SE.packCost())}</b></span></div>
      <div class="opgrid">${o.atps.map((a, i) => { const s = SE.site(a.site), l = c.al[a.id] || 0; return card({ id: 'f_atp:' + a.id, img: s.id === 'penang' ? 'img/penang.jpg' : ['img/bonding.jpg', 'img/prober.jpg', 'img/goldwire.jpg', 'img/waferdies.jpg'][i % 4], title: '📦 ' + esc(a.name), sub: esc(s.name), stats: [['Chips/mo', num(l) + ' / ' + num(a.cap)], ['Cost', '×' + s.atp[1].toFixed(2), s.atp[1] < 0.8 ? 'a' : '']], bar: l / a.cap, barCls: l / a.cap > 0.95 ? 'r' : 'a' }); }).join('')}
        ${c.out ? card({ id: 'go:mfg', img: 'img/goldwire.jpg', title: '🤝 Contract assemblers (OSAT)', sub: 'Amkor, ASE and others package what your plants cannot', stats: [['Chips/mo', num(c.out), 'r'], ['Cost', '×' + SE.outsourceMult().toFixed(2), 'r']], cls: 'ext' }) : ''}</div>
      <div class="panel" style="margin-top:12px"><h4 class="muted" style="margin:0 0 6px">BUILD AN ASSEMBLY & TEST PLANT · ${num(cap)} chips a month</h4>${sitePick('atp')}
        <div class="row-btns" style="margin-top:8px"><button class="btn ${S.cash >= cost ? 'acid' : ''}" data-act="opsBuildAtp" ${S.cash >= cost ? '' : 'disabled'}>📦 Build plant in ${esc(SE.site(U.opsSite.atp).name.split(',')[0])} (${fm(cost)})</button></div></div>`;
  }
  function memory() {
    const S = SE.S, l = S.hist[S.hist.length - 1] || {}, used = SE.memChips() * (l.units || 0), subs = memSubs();
    const fabsOf = (x) => Array.from({ length: Math.ceil(x.lvl / 2) }, (_, i) => ({ x, i }));
    return `<p class="lead">Your chipsets need memory chips (ROM, RAM) next to the processor; graphics and AI chips need GDDR and HBM. You buy them from memory makers, or build your own memory business (a memory subsidiary) and its synergy cuts your memory cost. Memory is a boom-and-bust business.</p>
      <div class="toolbar"><span class="stat">Memory chips used <b>${num(used)}</b>/mo</span><span class="stat">Price per chip <b class="g">${fm(SE.memCost())}</b></span><span class="stat">Spend <b class="g">${fm(used * SE.memCost())}</b>/mo</span><span class="stat">Own memory fabs <b class="c">${subs.reduce((a, x) => a + Math.ceil(x.lvl / 2), 0)}</b></span>${subs.length ? '' : '<button class="btn sm cyan" data-act="opsMemSub">🧠 Start a memory company</button>'}</div>
      ${subs.length ? `<h3>Your memory fabs</h3><div class="opgrid">${subs.flatMap(fabsOf).map(({ x, i }) => card({ id: 'f_mem:' + x.id, img: i % 2 ? 'img/ram4002.jpg' : 'img/dram.jpg', title: '🧠 ' + esc(x.name) + ' fab ' + (i + 1), sub: 'Capacity level ' + x.lvl + ' · quality ' + Math.round(x.quality), stats: [['Share', pct(x.share, 1), 'c'], ['Revenue', fm((x.hist[x.hist.length - 1] || {}).rev || 0), 'g']] })).join('')}</div>` : ''}
      <h3>Memory suppliers in ${SE.year()} <span class="tag real">REAL</span></h3><div class="opgrid">${MEM_SUP.filter(r => yr() >= r[1] && yr() < r[2]).map((r, i) => card({ id: 'go:rivals', img: i % 2 ? 'img/ram4002.jpg' : 'img/dram.jpg', title: esc(r[0]), sub: 'memory maker since ' + r[1], stats: [['Brand', SE.BRAND[r[0].split(' ')[0]] || 55, 'g']], cls: 'ext' })).join('')}</div>`;
  }
  function mats() {
    const S = SE.S, o = SE.ops(), c = SE.opsState(), hist = o.hist.slice(-36);
    return `<p class="lead">What your fabs and assembly plants buy every month. Prices follow real history (oil crisis 1973, gold at $850 in 1980, the 2008 polysilicon shortage, the 2022 neon shock). <b>Backward integration</b>: build your own supply plant; what it covers costs 35% less, and spare output is sold to other chip makers. Spending is <span class="tag syn">SIM</span>, suppliers and events are <span class="tag real">REAL</span>.</p>
      <div class="toolbar"><span class="stat">Bought this month <b class="g">${fm(SE.MATS.reduce((a, m) => a + o.need[m.id] * (1 - c.cover[m.id]), 0))}</b></span><span class="stat">Made in-house <b class="a">${fm(SE.MATS.reduce((a, m) => a + o.need[m.id] * c.cover[m.id], 0))}</b></span><span class="stat">Plants <b class="c">${SE.MATS.filter(m => o.plants[m.id]).length}</b></span><span class="stat">Plant sales last month <b class="a">${fm((hist[hist.length - 1] || {}).plantRev || 0)}</b></span></div>
      <div class="opgrid">${SE.MATS.map(m => { const lv = o.plants[m.id], ix = o.idx[m.id]; return card({ id: 'f_mat:' + m.id, img: m.img, title: m.icon + ' ' + esc(m.name), sub: lv ? 'Own ' + esc(m.plant.name.toLowerCase()) + ' · level ' + lv : 'Bought from ' + esc(sup(m.sup).slice(0, 2).join(', ')), badge: badge(lv ? (c.cover[m.id] >= 0.99 ? 'OWN' : 'PARTLY OWN') : 'BOUGHT', lv ? (c.cover[m.id] >= 0.99 ? 'own' : 'part') : 'buy'), stats: [['Need / mo', fm(o.need[m.id]), 'g'], ['Price index', ix.toFixed(2), ix > 1.15 ? 'r' : ix < 0.95 ? 'a' : ''], ['Covered', pct(c.cover[m.id]), 'a']], bar: c.cover[m.id], barCls: 'a' }); }).join('')}</div>
      ${hist.length > 1 ? `<h3>Price index, last ${hist.length} months</h3><div class="panel">${H.chart(SE.MATS.map((m, i) => ({ v: hist.map(h => (h.idx || {})[m.id] || 1), c: ['#00E5FF', '#FF00C8', '#B6FF00', '#FFC940', '#ff8a3d', '#9b8cff'][i], l: m.icon + ' ' + m.name.split(' ')[0] })), 760, 170)}</div>` : ''}`;
  }
  function equip() {
    const S = SE.S, o = SE.ops(), c = SE.opsState(), bt = SE.bestTool(), eq = SE.subs().find(x => x.seg === 'equipment');
    const tot = {}; o.fabs.forEach(f => machines(c.fl[f.id] || f.cap * 0.3).forEach(m => { tot[m.c.id] = (tot[m.c.id] || 0) + m.n; }));
    return `<p class="lead">Every fab is full of machines bought from equipment makers. Lithography matters most: each new generation of steppers and scanners prints finer lines with fewer defects. Retool a fab to the newest generation to raise its yield. ${eq ? '<b class="a">Your equipment subsidiary ' + esc(eq.name) + ' gives you 25% off retooling and 15% off supply plants.</b>' : 'Owning an <b>equipment subsidiary</b> (Group tab) is backward integration into tools: 25% off retooling.'}</p>
      <h3>Lithography generations <span class="tag real">REAL</span></h3><div class="opgrid">${SE.TOOLS.map((t, i) => { const n = o.fabs.filter(f => f.tool === i).length, open = SE.toolOpen(t); return card({ id: 'f_tool:' + i, img: i >= 4 ? 'img/cleanroom2.jpg' : 'img/stepper.jpg', title: (open ? '' : '🔒 ') + esc(t.name), sub: esc(t.maker) + ' · from ' + t.from, badge: i === bt ? badge('NEWEST', 'own') : open ? '' : badge('LOCKED', 'buy'), stats: [['Defects now', '×' + SE.toolDefect(i).toFixed(2), 'c'], ['Your fabs', n, n ? 'a' : 'muted']], cls: open ? '' : 'locked' }); }).join('')}</div>
      <h3>Machines installed in your fabs</h3><div class="opgrid">${SE.TOOL_CATS.filter(x => !x.from || yr() >= x.from).map(x => card({ id: 'f_tcat:' + x.id, img: x.img, title: esc(x.name), sub: esc(x.who()), stats: [['Machines', num(tot[x.id] || 0), 'c']] })).join('')}</div>`;
  }
  function rivals() {
    const mk = SE.ratingMarkets(); if (!mk.find(m => m.id === U.opsMkt)) U.opsMkt = 'main';
    const rows = SE.ratings(U.opsMkt);
    return `<p class="lead">How every company in a market rates, the way Capitalism Lab shows it: <b class="c">quality</b> (performance vs the best in the market), <b class="g">brand</b> (reputation built by sales and marketing), <b class="m">price</b> rating (cheaper than average scores higher) and the <b class="a">overall</b> rating that decides who customers pick. Company names are <span class="tag real">REAL</span>, ratings and shares of rivals are <span class="tag syn">SIM</span>.</p>
      <div class="sitepick">${mk.map(m => `<button class="pill ${m.id === U.opsMkt ? 'on' : ''}" data-act="opsMkt" data-m="${m.id}">${m.icon} ${esc(m.name.split(' (')[0])}</button>`).join('')}</div>
      <div class="grid2 piewhy"><div class="panel"><h4 class="muted" style="margin:0 0 6px">MARKET SHARE</h4>${U.pie(rows)}</div><div class="panel"><h4 class="muted" style="margin:0 0 6px">WHY THE MARKET SPLITS THIS WAY</h4>${U.whyBox(rows)}</div></div>
      <table class="t rtab"><tr><th>#</th><th>Company</th><th>Product</th><th>Quality</th><th>Brand</th><th>Price</th><th>Overall</th><th class="n">Share</th></tr>
      ${rows.map((r, i) => `<tr class="${r.me ? 'me' : ''} clickrow" data-act="opsSel" data-id="f_riv:${U.opsMkt}|${i}"><td class="mono">${i + 1}</td><td><b>${esc(r.maker)}</b></td><td class="muted">${esc(r.name)}</td><td>${rb(r.quality, 'c')}</td><td>${rb(r.brand, 'g')}</td><td>${rb(r.priceR, 'm')}</td><td>${rb(r.overall, 'a')}</td><td class="n"><b>${pct(r.share, 1)}</b></td></tr>`).join('')}</table>`;
  }
  function pOps() {
    const sub = SUBS.find(x => x[0] === U.indSub) || SUBS[0];
    const body = { overview, design, fabs, mfg, memory, mats, equip, rivals, world: () => U.pIndustryWorld() }[sub[0]]();
    return `<h2>Industry: <em>${sub[0] === 'world' ? 'the world chip industry' : 'your operations'}</em></h2>
      <div class="subnav">${SUBS.map(x => `<button class="${x[0] === sub[0] ? 'on' : ''}" data-act="opsGo" data-s="${x[0]}"><i>${x[1]}</i>${x[2]}</button>`).join('')}</div>${body}`;
  }
  U.PAGES.industry = pOps;

  /* ---------------------------------------------------------------- right-panel cards */
  const head = (t, cls) => `<div class="side-h"><h3 class="${cls || 'c'}">${t}</h3><button class="btn sm" data-act="deselect" title="Close (Esc)">✕</button></div>`;
  const hero = (img, cap, cls) => `<figure class="hero ${cls || ''}"><img src="${img}" alt=""><figcaption>${cap} · photo: Wikimedia Commons (see Roadmap → Credits)</figcaption></figure>`;
  const kv = (rows) => `<table class="kv">${rows.map(r => `<tr><td>${r[0]}</td><td class="${r[2] || ''}">${r[1]}</td></tr>`).join('')}</table>`;
  function ratingBlock(me, rows, rank) {
    return `<div class="sec"><h4>Ratings vs competitors · rank #${rank} of ${rows.length}</h4>
      <div class="rgrid"><span>Quality</span>${rb(me.quality, 'c')}<span>Brand</span>${rb(me.brand, 'g')}<span>Price rating</span>${rb(me.priceR, 'm')}<span>Overall</span>${rb(me.overall, 'a')}<span>Market share</span>${rb(me.share * 100, 'c')}</div></div>
      <div class="sec"><h4>Market share</h4>${U.pie(rows, 170)}${U.whyBox(rows)}</div><div class="sec"><h4>Competitors</h4><table class="t mini">${rows.map(r => `<tr class="${r.me ? 'me' : ''}"><td><b>${esc(r.maker)}</b><br><small class="muted">${esc(r.name)}</small></td><td class="n c">${r.quality}</td><td class="n g">${r.brand}</td><td class="n m">${r.priceR}</td><td class="n a"><b>${r.overall}</b></td><td class="n">${pct(r.share, 1)}</td></tr>`).join('')}<tr><td></td><td class="n muted">Q</td><td class="n muted">B</td><td class="n muted">P</td><td class="n muted">All</td><td class="n muted">Share</td></tr></table></div>`;
  }
  function prodCard(p) {
    const S = SE.S, t = SE.ptype(p.type), R = SE.prodRating(p), ph = U.PROD_PHOTO[p.type] || ['img/ic.jpg', 'Integrated circuits'], l = p.hist[p.hist.length - 1] || {}, uc = SE.prodUnitCost(p);
    return head(t.icon + ' ' + esc(p.name), 'a') + hero(ph[0], esc(ph[1].split('. Photo')[0]), 'a') + (ph[2] ? hero(ph[2], esc(ph[3]), 'm') : '') +
      `<div class="sec"><span class="tag est">GEN ${p.gen}</span> <span class="tag syn">${esc(t.name)}</span> ${S.flagship === p.id ? '<span class="tag real">★ FLAGSHIP</span>' : ''}</div>` + ratingBlock(R.me, R.rows, R.rank) +
      `<div class="sec"><h4>Price &amp; cost</h4>${kv([['Your price', fm(p.price), 'g'], ['Typical market price', fm(t.price)], ['Unit cost', fm(uc)], ['Margin', pct(1 - uc / p.price), p.price > uc ? 'a' : 'r'], ['Sold last month', num(l.units || 0) + ' of ' + num(SE.prodCapacity(p)) + ' capacity'], ['Revenue last month', fm(l.rev || 0), 'g'], ['Score', num(p.d.score) + ' (best rival ' + num(SE.rivalTop()) + ')', 'c'], ['Brand', Math.round(SE.myBrand()) + ' / 100', 'g']])}</div>
      <div class="sec row-btns"><button class="btn sm cyan" data-act="pShow" data-id="${p.id}">🧩 Die render</button>${S.flagship === p.id || !SE.canBeFlagship(p) ? '' : `<button class="btn sm gold" data-act="opsFlag" data-id="${p.id}">★ Make flagship</button>`}<button class="btn sm" data-act="opsTab" data-t="products">🚀 Products</button></div>
      <div class="sec muted">${esc(t.desc)}<br><b style="color:#fff">Real examples:</b> ${esc(t.real)}</div>`;
  }
  function mainCard() {
    const S = SE.S, rows = SE.ratings('main'), me = rows.find(r => r.me), l = S.hist[S.hist.length - 1] || {}, obs = SE.mainObsolete();
    return head('🧩 ' + esc(S.cpu.name) + ' rev ' + S.cpu.rev, 'c') + hero('img/cpu4004.jpg', 'Intel C4004, the 1971 chip your company started against', 'c') +
      `<div class="sec">${S.production ? '<span class="tag real">IN PRODUCTION</span>' : '<span class="tag lock">RETIRED</span>'} ${obs ? '<b class="r">Obsolete: under 3% share.</b>' : ''}</div>` + (me ? ratingBlock(me, rows, rows.indexOf(me) + 1) : '') +
      `<div class="sec"><h4>Chip</h4>${kv([['Price', fm(S.price), 'g'], ['Unit cost', fm(SE.unitCost())], ['Sold last month', num(l.units || 0)], ['Wafer starts', num(S.wafers)], ['Score', num(SE.myScore()), 'c']])}</div>
      <div class="sec"><h4>Switch to a new chip</h4>${SE.prods().length ? `<div class="muted" style="margin-bottom:6px">Retiring the old chipset moves its wafer starts (above 20) to the new flagship chip. Research keeps improving your technology base either way.</div><div class="row-btns">${SE.prods().filter(SE.canBeFlagship).map(p => `<button class="btn sm ${S.flagship === p.id ? 'acid' : 'gold'}" data-act="opsFlag" data-id="${p.id}" ${S.flagship === p.id ? 'disabled' : ''}>★ ${esc(p.name)}</button>`).join('')}${S.production ? '' : '<button class="btn sm cyan" data-act="opsFlag" data-id="">Bring the old chipset back</button>'}</div>` : '<div class="muted">Launch a product line first (Products tab, unlocked by research).</div>'}</div>`;
  }
  U.extraCard = function (id) {
    if (!id || !id.startsWith('f_') || !SE.S) return '';
    const S = SE.S, o = SE.ops(), c = SE.opsState(), [k, rest] = id.split(':');
    if (k === 'f_main') return mainCard();
    if (k === 'f_prod') { const p = SE.prods().find(x => x.id === rest); return p ? prodCard(p) : ''; }
    if (k === 'f_fab') {
      const f = o.fabs.find(x => x.id === rest); if (!f) return ''; const s = SE.site(f.site), t = SE.TOOLS[f.tool], l = c.fl[f.id] || 0;
      const up = SE.TOOLS.map((x, i) => ({ x, i })).filter(z => z.i > f.tool && SE.toolOpen(z.x));
      return head('⚙️ ' + esc(f.name)) + hero(siteImg(s, 'fab'), esc(s.name)) + hero(f.tool >= 4 ? 'img/cleanroom2.jpg' : 'img/cleanroom.jpg', 'Inside a wafer fab clean room', 'm') +
        `<div class="sec"><h4>Fab</h4>${kv([['Site', esc(s.name)], ['Opened', SE.fmtDate(f.built)], ['Capacity', num(f.cap) + ' wafer starts / month'], ['Loaded now', num(l) + ' (' + pct(l / f.cap) + ')', l / f.cap > 0.95 ? 'r' : 'a'], ['Site wafer cost', '×' + s.fab[1].toFixed(2), s.fab[1] < 0.95 ? 'a' : ''], ['Lithography', esc(t.name)], ['Tool maker', esc(t.maker)], ['Defect factor (vs newest tools)', '×' + SE.toolDefect(f.tool).toFixed(2), SE.toolDefect(f.tool) > 1.01 ? 'r' : 'a']])}<div class="muted" style="margin-top:6px">${esc(s.note)}</div></div>
        <div class="sec"><h4>Machines in this fab</h4><table class="t mini">${machines(l || f.cap * 0.3).map(m => `<tr><td>${esc(m.c.name)}</td><td class="n c"><b>${m.n}</b></td><td class="muted">${esc(m.c.id === 'litho' ? t.maker : m.c.who())}</td></tr>`).join('')}</table></div>
        <div class="sec"><h4>Retool (upgrade the tools)</h4>${up.length ? up.map(z => `<div class="ri"><span>${esc(z.x.name)} <small class="muted">${esc(z.x.maker)} · defects ×${(SE.toolDefect(z.i)).toFixed(2)}</small></span><button class="btn sm acid" data-act="opsRetool" data-id="${f.id}" data-t="${z.i}" ${S.cash >= SE.retoolCost(f, z.i) ? '' : 'disabled'}>${fm(SE.retoolCost(f, z.i))}</button></div>`).join('') : '<div class="a">This fab has the newest tools available in ' + SE.year() + '.</div>'}</div>` + (U.upHistory ? U.upHistory('ops:fab') : '');
    }
    if (k === 'f_atp') {
      const a = o.atps.find(x => x.id === rest); if (!a) return ''; const s = SE.site(a.site), l = c.al[a.id] || 0, add = Math.max(SE.atpCapNow() / 2, a.cap * 0.5);
      return head('📦 ' + esc(a.name)) + hero(siteImg(s, 'atp'), esc(s.name)) + hero('img/goldwire.jpg', 'Gold bond wire on spools', 'g') +
        `<div class="sec"><h4>Plant</h4>${kv([['Site', esc(s.name)], ['Opened', SE.fmtDate(a.built)], ['Capacity', num(a.cap) + ' chips / month'], ['Loaded now', num(l) + ' (' + pct(l / a.cap) + ')', l / a.cap > 0.95 ? 'r' : 'a'], ['Labour & site cost', '×' + s.atp[1].toFixed(2), s.atp[1] < 0.8 ? 'a' : '']])}<div class="muted" style="margin-top:6px">${esc(s.note)}</div></div>
        <div class="sec"><h4>What happens here</h4><ol style="margin:0;padding-left:18px"><li>Wafer probe: every die is tested; bad ones are inked.</li><li>Dicing: a diamond saw cuts the wafer into dies.</li><li>Die attach: the die is glued into the package.</li><li>Wire bonding: gold wires join die pads to the leads (flip-chip bumps from the late 1990s).</li><li>Molding / sealing, marking.</li><li>Final test and burn-in, then shipping.</li></ol></div>
        <div class="sec"><button class="btn sm acid" data-act="opsAtpExp" data-id="${a.id}" ${S.cash >= SE.atpBuildCost(add) * 0.8 ? '' : 'disabled'}>Expand +${num(add)} chips/mo (${fm(SE.atpBuildCost(add) * 0.8)})</button></div>`;
    }
    if (k === 'f_dc') {
      const i = o.dcs.findIndex(x => x.id === rest), d = o.dcs[i]; if (!d) return ''; const s = SE.site(d.site), n = SE.dcStaff()[i] || 0;
      return head('📐 ' + esc(d.name), 'm') + hero(i === 0 ? 'img/asr33.jpg' : 'img/designctr.jpg', i === 0 ? 'Teletype ASR-33: how 1971 engineers typed programs' : 'A modern semiconductor research center (Taiwan)', 'm') +
        `<div class="sec">${kv([['Site', esc(s.name)], ['Opened', SE.fmtDate(d.built)], ['Researchers here', n + ' / ' + (i ? 40 : 30), 'm'], ['Research here', (SE.rpPerDay() * n / Math.max(1, S.engineers)).toFixed(1) + ' RP / day', 'c'], ['Projects running (company)', S.active.length]])}<div class="muted" style="margin-top:6px">${esc(s.note)}</div></div>
        <div class="sec"><h4>Projects in progress</h4>${S.active.map(a => `<div>${esc((SE.RESEARCH.find(r => r.id === a.id) || {}).name || a.id)} <span class="muted mono">${Math.ceil(a.left)} d</span></div>`).join('') || '<div class="muted">None.</div>'}</div>
        <div class="sec row-btns"><button class="btn sm cyan" data-act="opsTab" data-t="talent">👷 Talent</button><button class="btn sm" data-act="opsTab" data-t="research">🔬 Research</button></div>`;
    }
    if (k === 'f_mat') {
      const m = SE.mat(rest); if (!m) return ''; const lv = o.plants[m.id], nx = lv + 1, cost = SE.plantCost(m, nx), gain = SE.plantGain(m.id, nx) - SE.plantGain(m.id, lv), hist = o.hist.slice(-36);
      return head(m.icon + ' ' + esc(m.name), 'g') + hero(m.img, esc(m.name), 'g') + `<div class="sec">${esc(m.txt)}</div>
        <div class="sec"><h4>This month</h4>${kv([['Needed', fm(o.need[m.id]) + ' / month', 'g'], ['Market price index', o.idx[m.id].toFixed(2) + ' (1.00 = normal)', o.idx[m.id] > 1.15 ? 'r' : ''], ['Share of ' + (m.area === 'wafer' ? 'wafer' : 'package & test') + ' cost', pct(m.share)], ['Made in-house', pct(c.cover[m.id]), 'a'], ['Suppliers now', esc(sup(m.sup).join(', ') || '—')]])}</div>
        ${hist.length > 1 ? `<div class="sec"><h4>Price index</h4>${H.chart([{ v: hist.map(h => (h.idx || {})[m.id] || 1), c: '#FFC940', l: 'Price index' }], 420, 120)}</div>` : ''}
        <div class="sec"><h4>Backward integration: ${esc(m.plant.name)}</h4>${hero(m.plant.img, esc(m.plant.name), 'a')}<div class="muted">${esc(m.plant.txt)}</div>
          ${kv([['Level', lv ? lv + ' / 8' : 'not built'], ['Supplies up to', fm(SE.plantCap(lv)) + ' / month'], ['Running cost', lv ? fm(SE.plantFix(m, lv)) + ' / month' : '—'], ['Gain now', fm(SE.plantGain(m.id, lv)) + ' / month', SE.plantGain(m.id, lv) >= 0 ? 'a' : 'r']])}
          ${lv < 8 ? `<div class="row-btns" style="margin-top:6px"><button class="btn sm acid" data-act="opsPlant" data-id="${m.id}" ${S.cash >= cost ? '' : 'disabled'}>${lv ? 'Expand to level ' + nx : 'Build plant'} (${fm(cost)})</button><span class="${gain > 0 ? 'a' : 'r'}" style="font-size:12px">${gain > 0 ? '+' + fm(gain) + '/mo · payback ' + Math.max(1, Math.round(cost / gain)) + ' mo' : 'not worth it at today\'s volume'}</span></div>` : ''}</div>`;
    }
    if (k === 'f_tool') {
      const i = +rest, t = SE.TOOLS[i]; if (!t) return ''; const users = o.fabs.filter(f => f.tool === i);
      return head('🔭 ' + esc(t.name)) + hero(i >= 4 ? 'img/cleanroom2.jpg' : 'img/stepper.jpg', i >= 4 ? 'A modern clean room' : 'An Autostep i-line wafer stepper') + `<div class="sec">${esc(t.txt)}</div><div class="sec">${kv([['Makers', esc(t.maker)], ['Available from', t.from], ['Defects vs newest tools', '×' + SE.toolDefect(i).toFixed(2), 'c'], ['Your fabs using it', users.map(f => esc(f.name)).join(', ') || 'none']])}</div>`;
    }
    if (k === 'f_tcat') {
      const x = SE.TOOL_CATS.find(z => z.id === rest); if (!x) return ''; const n = o.fabs.reduce((a, f) => a + (machines(c.fl[f.id] || f.cap * 0.3).find(m => m.c.id === x.id) || { n: 0 }).n, 0);
      return head('🔭 ' + esc(x.name)) + hero(x.img, esc(x.name)) + `<div class="sec">${kv([['Machines in your fabs', num(n), 'c'], ['Bought from', esc(x.who())]])}</div><div class="sec muted">${o.fabs.map(f => esc(f.name) + ': ' + (machines(c.fl[f.id] || f.cap * 0.3).find(m => m.c.id === x.id) || { n: 0 }).n).join(' · ')}</div>`;
    }
    if (k === 'f_mem') {
      const x = SE.subs().find(z => z.id === rest); if (!x) return ''; const l = x.hist[x.hist.length - 1] || {};
      return head('🧠 ' + esc(x.name), 'm') + hero('img/dram.jpg', 'DRAM memory chips on a module', 'm') + `<div class="sec">${kv([['Memory fabs', Math.ceil(x.lvl / 2)], ['Capacity level', x.lvl + ' / 10'], ['Quality', Math.round(x.quality), 'c'], ['World share', pct(x.share, 1), 'c'], ['Revenue last month', fm(l.rev || 0), 'g'], ['Net profit', fm(l.net || 0), (l.net || 0) < 0 ? 'r' : 'a'], ['Helps you', esc(SE.seg('memory').synTxt), 'a']])}</div><div class="sec"><button class="btn sm cyan" data-act="opsTab" data-t="group">🏢 Manage in Group</button></div>`;
    }
    if (k === 'f_riv') {
      const [mid, ix] = rest.split('|'), rows = SE.ratings(mid), r = rows[+ix], me = rows.find(z => z.me); if (!r) return '';
      const cmp = (lab, a, b, cls) => `<span>${lab}</span>${rb(a, cls)}${me && !r.me ? `<span class="muted">you</span>${rb(b, 'dim')}` : ''}`;
      return head('🏆 ' + esc(r.maker), r.me ? 'a' : 'c') + hero(mid.startsWith('s:') ? 'img/fab.jpg' : mid === 'main' ? 'img/die4004.jpg' : (U.PROD_PHOTO[mid.slice(2)] || ['img/ic.jpg'])[0], esc(r.name)) +
        `<div class="sec"><h4>${esc(r.name)} · rank #${+ix + 1}</h4><div class="rgrid">${cmp('Quality', r.quality, me ? me.quality : 0, 'c')}${cmp('Brand', r.brand, me ? me.brand : 0, 'g')}${cmp('Price rating', r.priceR, me ? me.priceR : 0, 'm')}${cmp('Overall', r.overall, me ? me.overall : 0, 'a')}${cmp('Share', r.share * 100, me ? me.share * 100 : 0, 'c')}</div></div>
        <div class="sec muted">${r.me ? 'This is you.' : me ? (r.overall > me.overall ? 'They rate higher overall: improve quality (research + new generation), build your brand (CMO, marketing) or lower your price.' : 'You rate higher overall than this rival.') : 'You are not in this market yet.'}</div>`;
    }
    return '';
  };

  /* ---------------------------------------------------------------- Products page, Benchmark, Research, HUD */
  U.prodStrip = function (p) {
    const R = SE.prodRating(p), me = R.me; if (!me) return '';
    return `<div class="pstrip" data-act="opsSel" data-id="f_prod:${p.id}"><span>Quality</span>${rb(me.quality, 'c')}<span>Brand</span>${rb(me.brand, 'g')}<span>Price</span>${rb(me.priceR, 'm')}<span>Overall</span>${rb(me.overall, 'a')}<em>#${R.rank} of ${R.rows.length} · ${esc(R.rows.filter(r => !r.me).slice(0, 3).map(r => r.maker).join(', '))}</em></div>`;
  };
  U.mainChipRow = function () {
    const S = SE.S, rows = SE.ratings('main'), me = rows.find(r => r.me), obs = SE.mainObsolete();
    return `<h3>Your original chipset</h3><div class="panel prod ${isSel('f_main') ? 'picked' : ''}"><div class="seat-h"><span class="role c clickable" data-act="opsSel" data-id="f_main">🧩 ${esc(S.cpu.name)} rev ${S.cpu.rev} ›</span>${S.production ? '<span class="tag real">IN PRODUCTION</span>' : '<span class="tag lock">RETIRED</span>'}${obs ? '<span class="tag lock">OBSOLETE</span>' : ''}</div>
      ${me && S.production ? `<div class="pstrip" data-act="opsSel" data-id="f_main"><span>Quality</span>${rb(me.quality, 'c')}<span>Brand</span>${rb(me.brand, 'g')}<span>Price</span>${rb(me.priceR, 'm')}<span>Overall</span>${rb(me.overall, 'a')}<em>#${rows.indexOf(me) + 1} of ${rows.length} · share ${pct(me.share, 1)}</em></div>` : ''}
      <div class="row-btns">${SE.prods().filter(SE.canBeFlagship).length ? SE.prods().filter(SE.canBeFlagship).map(p => `<button class="btn sm ${S.flagship === p.id ? 'acid' : 'gold'}" data-act="opsFlag" data-id="${p.id}" ${S.flagship === p.id ? 'disabled' : ''}>★ ${S.flagship === p.id ? 'Flagship: ' : 'Switch to '}${esc(p.name)}</button>`).join('') : '<span class="muted">Only a PC, workstation, laptop or data-center processor line can replace the chipset (from 1981). Launch one first.</span>'}${S.production ? '' : '<button class="btn sm cyan" data-act="opsFlag" data-id="">Bring old chipset back</button>'}</div></div>`;
  };
  // chip type shown in the Benchmark table (real use of each rival chip)
  U.CHIP_TYPES = {
    ttl: 'Calculator logic board', i4004: 'Calculator CPU', i8008: 'Terminal CPU', tms1000: 'Microcontroller',
    i8080: 'Home computer CPU', m6800: 'Home computer CPU', m6502: 'Home computer CPU', z80: 'Home computer CPU',
    i8086: 'Desktop PC CPU', m68000: 'Workstation & home CPU', i80286: 'Desktop PC CPU', i80386: 'Desktop PC CPU',
    i80486: 'Desktop PC CPU', am386: 'Desktop PC CPU', pentium: 'Desktop PC CPU', ppro: 'Workstation & server CPU',
    k6: 'Desktop PC CPU', p2: 'Desktop PC CPU', athlon: 'Desktop PC CPU', p4: 'Desktop PC CPU', a64: 'Desktop PC CPU',
    c2d: 'Desktop & laptop CPU', i7: 'Desktop PC CPU', ryzen: 'Desktop PC CPU', m1: 'Laptop & desktop SoC',
    r7950: 'Desktop PC CPU', r9950: 'Desktop PC CPU'
  };
  U.chipType = (r) => r.ctype || (r.me || r.next ? 'Main CPU (your board)' : U.CHIP_TYPES[r.id] || (r.c && r.c.bits <= 4 ? 'Microcontroller' : 'Microprocessor'));
  U.benchExtra = function (rows) {
    const S = SE.S; if (!S.production && rows[0]) rows[0].name += ' · retired';
    SE.prods().forEach(p => {
      const t = SE.ptype(p.type), c = p.d.cpu || Object.assign({}, S.cpu, { bits: p.d.bits, transistors: p.d.transistors, featureUm: p.d.featureUm, maxKHz: p.d.kHz });
      rows.splice(1, 0, { name: t.icon + ' ' + p.name + ' (yours' + (S.flagship === p.id ? ', ★ flagship' : '') + ')', yr: SE.dateOf(p.refreshed).getUTCFullYear(), c, b: SE.benchOf(c, S.board, p.d.kHz), k: p.d.kHz, me: true, prod: true, ptype: p.type, ctype: t.name, price: p.price, score0: p.d.score });
    });
  };
  U.hudScore = () => SE.flagScore();
  U.researchTop = function () {
    const S = SE.S, now = SE.scoreOf(S.cpu, S.board, S.cpu.maxKHz), ps = SE.prods(); if (!ps.length) return '';
    return `<div class="panel infobox"><b class="c">Research upgrades your whole technology base</b>, not just the ${esc(S.cpu.name)}: every product line picks it up when you release a <b>new generation</b>. Technology now scores <b class="a">${num(now)}</b>.
      <div class="row-btns" style="margin-top:6px">${ps.map(p => { const gain = now / p.d.score; return `<span class="pill">${SE.ptype(p.type).icon} ${esc(p.name)} <em class="${gain > 1.05 ? 'a' : 'muted'}">${num(p.d.score)}${gain > 1.05 ? ' → ' + num(now) : ''}</em></span>${gain > 1.05 ? (!SE.lineBehind || SE.lineBehind(p) ? `<button class="btn sm acid" data-act="pRefresh" data-id="${p.id}">New gen</button>` : `<small class="muted" title="New generations are activated only when a rival beats this line">⏸ held: still leading</small>`) : ''}`; }).join('')}</div></div>`;
  };

  /* ---------------------------------------------------------------- actions */
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); };
  Object.assign(U.ACT, {
    opsGo: (el) => { U.indSub = el.dataset.s; if (U.tab !== 'industry') H.setTab('industry'); else U.page(); },
    opsSel: (el) => { const id = el.dataset.id; if (id.startsWith('go:')) { U.indSub = id.slice(3); H.setTab('industry'); return; } U.sel = { id }; if (window.BOARD) BOARD.sel = null; U.side(); U.page(); },
    opsTab: (el) => H.setTab(el.dataset.t),
    opsSite: (el) => { U.opsSite[el.dataset.k] = el.dataset.s; U.page(); },
    opsMkt: (el) => { U.opsMkt = el.dataset.m; U.page(); },
    opsBuildFab: () => done(SE.buildFab(U.opsSite.fab), 'Fab built.'),
    opsBuildAtp: () => done(SE.buildAtp(U.opsSite.atp), 'Assembly & test plant built.'),
    opsAtpExp: (el) => done(SE.expandAtp(el.dataset.id), 'Plant expanded.'),
    opsRetool: (el) => done(SE.retool(el.dataset.id, +el.dataset.t), 'Fab retooled.'),
    opsPlant: (el) => done(SE.buildPlant(el.dataset.id), 'Supply plant ready.'),
    opsFlag: (el) => done(SE.switchFlagship(el.dataset.id || null), el.dataset.id ? 'New flagship chip.' : 'Old chipset back in production.'),
    opsMemSub: () => { U.subForm.seg = 'memory'; U.subForm.cap = SE.minSubCapital(SE.seg('memory')); H.setTab('group'); }
  });
  if (U.CREDITS) U.CREDITS.push('TSMC Fab 18 & Fab 6 - 4300streetcar, CC BY 4.0', 'Intel Penang factory construction - Intel Free Press, CC BY-SA 2.0', 'Integrated circuit wire bonding - Mister rf, CC BY-SA 4.0', 'Gold wire for wire bonding - Manfreeed, public domain', 'Polysilicon compilation - Georg Slickers, Warut Roonguthai, CC BY-SA 3.0', 'Bundle of compressed gas bottles - Ildar Sagdejev, CC BY-SA 4.0', 'Quartz, Tibet - JJ Harrison, CC BY-SA 2.5', 'HYR186420G-653 memory module - Mister rf, CC BY-SA 4.0', 'Wafer prober - GUCCIN, CC BY-SA 3.0', 'Ion implantation machine at LAAS - Guillaume Paumier, CC BY-SA 3.0', 'Wafer track system - Wikimedia Commons, CC BY-SA 3.0', 'Taiwan Semiconductor Research Institute, Tainan - Solomon203, CC BY-SA 4.0', 'PIC microcontrollers - MikeMurphy, public domain', 'NVIDIA GeForce 256 - Konstantin Lanzet, CC BY-SA 3.0', 'GeForce 256 NV10 die - Fritzchens Fritz, CC0', 'AMD EPYC 7302 - Smial, Free Art License', 'Apple A12 - Henriok, CC0', 'Tensor Processing Unit 3.0 - Zinskauf, CC BY-SA 4.0', 'Intel Pentium M - Christiaan Colen, CC BY-SA 2.0', 'Sun UltraSPARC - Konstantin Lanzet, CC BY-SA 3.0', 'UltraSPARC II die - Mister rf, CC BY-SA 4.0', 'Wafer with 90 chips - Eclipse, CC BY-SA 3.0', 'Intel i386DX-33 - Oligopolism, CC0', 'Pentium III Katmai die - Fritzchens Fritz, CC0', 'AMD Zen 2 CCD die (infrared) - Fritzchens Fritz, CC0', 'Intel 8048 die - ZyMOS, CC BY-SA 4.0', 'Semiconductor clean room - Aileen Devlin / Jefferson Lab, public domain');
})();
