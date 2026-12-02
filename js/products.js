/* ============================================================================
 * SILICON EMPIRE - product lines (DOM-free, loaded after ceoinvest.js)
 *  Besides the original chipset (S.cpu), the company can launch products in other markets:
 *  microcontrollers, PC processors, servers, laptop chips, GPUs, data-center CPUs,
 *  phone SoCs and AI accelerators (TPUs). Each is unlocked by research, built from your
 *  current technology (a snapshot at launch), sold in its own market against rivals that
 *  keep improving, and needs its own wafer capacity. Refresh it with new tech to stay ahead.
 *  The CEO (with power) launches, refreshes and expands products; the CMO prices them.
 *  Market sizes and rival curves are SIM, shaped by real history.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, fmt$ = SE.fmt$;
  // units0 = units per month in the start year; price = typical price (EST, real-world shape); die = size vs your main chip
  SE.PTYPES = [
    { id: 'mcu', icon: '🔌', name: 'Microcontroller', unlock: 'mcu', from: 1976, units0: 40000, g: 0.3, price: 6, die: 0.5, pack: 0.6, launch: 150000, rivals: 4,
      desc: 'A whole small computer on one chip: CPU, ROM, RAM and I/O. Inside keyboards, washing machines, cars and toys. Sold by the billion.', real: 'Intel 8048 (1976), TI TMS1000, Microchip PIC, Arm Cortex-M' },
    { id: 'pc', icon: '🖥️', name: 'Desktop PC processor', unlock: 'pc', from: 1981, units0: 30000, g: 0.35, price: 180, die: 1, pack: 1, launch: 1500000, rivals: 3,
      desc: 'The CPU of personal computers. Speed sells: benchmark score matters most.', real: 'Intel 8088 (IBM PC 1981), 386, Pentium, AMD Athlon, Core, Ryzen' },
    { id: 'work', icon: '🗄️', name: 'Workstation & server CPU', unlock: 'work', from: 1985, units0: 3000, g: 0.28, price: 1200, die: 1.6, pack: 2, launch: 6000000, rivals: 3,
      desc: 'Bigger, more reliable processors for workstations and servers. Fewer units, much higher prices.', real: 'Sun SPARC, MIPS, DEC Alpha, Intel Xeon (1998), AMD Opteron (2003)' },
    { id: 'laptop', icon: '💻', name: 'Laptop processor', unlock: 'laptop', from: 1995, units0: 400000, g: 0.25, price: 160, die: 0.8, pack: 1, launch: 20000000, rivals: 3,
      desc: 'Low-voltage chips that sip power so batteries last. Performance per watt matters.', real: 'Intel Pentium M / Centrino (2003), AMD Turion, Apple M-series' },
    { id: 'gpu', icon: '🎮', name: 'Graphics chip (GPU)', unlock: 'gpu', from: 1996, units0: 300000, g: 0.35, price: 150, die: 1.5, pack: 1.5, launch: 30000000, rivals: 3,
      desc: 'Thousands of simple cores that draw 3D graphics. Later also used for science and AI.', real: '3dfx Voodoo (1996), NVIDIA GeForce 256 (1999), ATI Radeon, NVIDIA RTX' },
    { id: 'dc', icon: '🏢', name: 'Data-center processor', unlock: 'dc', from: 2005, units0: 300000, g: 0.2, price: 900, die: 2, pack: 2.5, launch: 100000000, rivals: 3,
      desc: 'Many-core server chips for cloud data centres. Throughput and power efficiency rule.', real: 'AMD Opteron, Intel Xeon, AMD EPYC (2017), AWS Graviton, NVIDIA Grace' },
    { id: 'phone', icon: '📱', name: 'Phone processor (SoC)', unlock: 'phone', from: 2007, units0: 10000000, g: 0.35, price: 30, die: 0.6, pack: 0.8, launch: 200000000, rivals: 4,
      desc: 'A system-on-chip: CPU cores, GPU, AI engine, image processor and modem in one low-power chip for smartphones.', real: 'Samsung (first iPhone, 2007), Qualcomm Snapdragon, Apple A-series, MediaTek' },
    { id: 'tpu', icon: '🧠', name: 'AI accelerator (TPU)', unlock: 'tpu', from: 2016, units0: 50000, g: 0.6, price: 8000, die: 3, pack: 6, launch: 800000000, rivals: 2,
      desc: 'Huge matrix-multiply engines with stacked HBM memory for training and running neural networks.', real: 'Google TPU (2016), NVIDIA V100/A100/H100, AMD Instinct, AWS Trainium' }
  ];
  SE.ptype = (id) => SE.PTYPES.find(t => t.id === id);
  SE.ptypeOpen = (t) => !!(SE.S.unlocked && SE.S.unlocked[t.unlock] != null);
  SE.prods = () => SE.S.products || (SE.S.products = []);
  SE.prodMarket = function (t) {
    const y = SE.yearFrac() - t.from; if (y < 0) return t.units0 * 0.3;   // alternative history: early, small market
    let m = t.units0, g = t.g; for (let i = 0; i < Math.floor(y); i++) { m *= 1 + g; g *= 0.94; } return m * Math.pow(1 + g, y - Math.floor(y));
  };
  // the strongest rival in the market now, as a benchmark score (rivals keep improving)
  SE.rivalTop = () => Math.max(100, ...SE.rivalsNow().map(r => SE.rivalScore(r)));
  SE.prodLaunchCost = (t) => Math.round(t.launch * (SE.infl ? SE.infl() : 1) / 1000) * 1000;
  // a product design is a snapshot of your current chip, scaled for the product type
  function design(t) {
    const S = SE.S, c = S.cpu;
    const done = (id) => S.research[id] && S.research[id].state === 'done';
    const cores = done('chiplet') ? 8 : done('finfet') ? 4 : done('multicore') ? 2 : 1;
    return { transistors: Math.round(c.transistors * t.die), featureUm: c.featureUm, bits: c.bits, score: SE.scoreOf(c, S.board, c.maxKHz), kHz: c.maxKHz, rev: c.rev, cpuName: c.name, voltage: c.voltage,
      cores, cpu: JSON.parse(JSON.stringify(c)), cache: done('cache'), fpu: done('fpu'), simd: done('simd'), igpu: done('gpu3d'), hbm: done('hbm'), npu: done('tpu'), x64: c.bits >= 64 };
  }
  SE.prodDesign = (t) => design(t);
  SE.prodUnitCost = (p) => { const t = SE.ptype(p.type); return SE.waferCost() / SE.goodDies(p.d) + SE.packCost() * t.pack; };
  SE.prodCapacity = (p) => p.wafers * SE.goodDies(p.d);
  SE.prodAppeal = function (p, price) {
    const t = SE.ptype(p.type), rel = p.d.score / SE.rivalTop(p.type);
    return Math.pow(Math.max(0.01, rel), 1.3) * Math.pow(t.price / Math.max(0.5, price), 2) * (1 + 0.1 * SE.S.fab.software) * SE.reliability() * (SE.marketingMult ? SE.marketingMult() : 1);
  };
  SE.prodSales = function (p, price) {
    const t = SE.ptype(p.type), a = SE.prodAppeal(p, price == null ? p.price : price), share = Math.min(0.7, a / (a + t.rivals));
    const units = Math.min(SE.prodMarket(t) * share, SE.prodCapacity(p)), pr = price == null ? p.price : price;
    return { share, units, rev: units * pr, gross: units * (pr - SE.prodUnitCost(p)) };
  };
  SE.prodBestPrice = function (p) {
    const t = SE.ptype(p.type), uc = SE.prodUnitCost(p); let best = { p: p.price, g: -1e18 };
    for (let k = 0.3; k <= 3; k += 0.05) { const pr = Math.max(uc * 1.02, Math.round(t.price * k * 100) / 100), s = SE.prodSales(p, pr); if (s.gross > best.g) best = { p: pr, g: s.gross, units: s.units }; }
    return best;
  };
  SE.prodExpandAdd = (p) => Math.max(40, Math.round(p.wafers * 0.5));
  SE.prodExpandCost = (p) => Math.round(SE.prodExpandAdd(p) * 1000 * Math.pow((SE.S.fab.waferCm2 || SE.MARKET.waferAreaCm2) / SE.MARKET.waferAreaCm2, 1.1) * (SE.infl ? SE.infl() : 1) / 1000) * 1000;

  /* ------------------------------------------------------------ actions */
  SE.prodLaunch = function (typeId, name) {
    const S = SE.S, t = SE.ptype(typeId); if (!t) return 'Unknown product type.';
    if (!SE.ptypeOpen(t)) return 'Research "' + (SE.RESEARCH.find(r => r.eff.unlock === t.unlock) || {}).name + '" first.';
    if (SE.prods().some(p => p.type === typeId)) return 'You already sell a ' + t.name + '. Refresh it with new technology instead.';
    const cost = SE.prodLaunchCost(t); if (S.cash < cost) return 'Launching costs ' + fmt$(cost) + ' (design team, masks, first wafers).';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost; S.totalResearch += cost * 0.5;
    const p = { id: 'P' + (S.nextId = (S.nextId || 0) + 1), type: typeId, name: name || (S.cpu.name.split('-')[0] + '-' + typeId.toUpperCase() + ' 1'), gen: 1, d: design(t), launched: S.day, refreshed: S.day, price: t.price, wafers: 40, share: 0, hist: [] };
    p.price = SE.prodBestPrice(p).p; S.products.push(p);
    SE.logUp('prod:' + p.type, 'Launched ' + p.name + ' (' + t.name + ')', 'up');
    { const sg = SE.binDesign && SE.S.mode !== 'alt' ? SE.binDesign(p.d, p.type).score : p.d.score; SE.news('PRODUCT LAUNCH: ' + p.name + ' - ' + t.name + ' (modeled score ' + Math.round(sg) + (sg < p.d.score * 0.99 ? ', speed grade 15% above its market' : '') + ', ' + fmt$(p.price) + ').', 'good'); }
    return '';
  };
  SE.prodRefresh = function (id) {
    const S = SE.S, p = SE.prods().find(x => x.id === id); if (!p) return 'Not found.'; const t = SE.ptype(p.type);
    const cost = Math.round(SE.prodLaunchCost(t) * 0.5 / 1000) * 1000; if (S.cash < cost) return 'A new generation costs ' + fmt$(cost) + '.';
    const nd = design(t); if (nd.score <= p.d.score * 1.05) return 'Your current technology is not better yet: research and tape-out first.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost;
    const old = p.d.score; p.d = nd; p.gen++; p.refreshed = S.day; p.name = p.name.replace(/ [0-9]+$/, '') + ' ' + p.gen;
    SE.logUp('prod:' + p.type, 'New generation ' + p.name + ': score ' + Math.round(old) + ' → ' + Math.round(nd.score), 'up');
    { const sg = SE.binDesign && SE.S.mode !== 'alt' ? SE.binDesign(nd, p.type).score : nd.score; SE.news('NEW GENERATION: ' + p.name + ' (score ' + Math.round(old) + ' → ' + Math.round(sg) + (sg < nd.score * 0.99 ? ', speed grade 15% above its market' : '') + ').', 'good'); }
    return '';
  };
  SE.prodExpand = function (id) {
    const S = SE.S, p = SE.prods().find(x => x.id === id); if (!p) return 'Not found.';
    const c = SE.prodExpandCost(p), add = SE.prodExpandAdd(p); if (S.cash < c) return 'Needs ' + fmt$(c) + '.';
    S.cash -= c; S.month.exp += c; S.month.capex = (S.month.capex || 0) + c; p.wafers += add;
    SE.logUp('prod:' + p.type, p.name + ': +' + add + ' wafers/month (' + p.wafers + ')', 'up'); return '';
  };
  SE.prodPrice = (id, v) => { const p = SE.prods().find(x => x.id === id); if (p) p.price = Math.max(0.5, +v || p.price); };
  // where a retired line's wafer starts go: the sold-out line that earns the most per wafer, else the original chipset
  SE.prodRetireTarget = function (p) {
    const S = SE.S, gpw = (x) => { const l = x.hist[x.hist.length - 1]; return l ? l.gross / Math.max(1, x.wafers) : 0; };
    const sold = SE.prods().filter(x => x !== p && x.hist.length && x.hist[x.hist.length - 1].units >= SE.prodCapacity(x) * 0.97 && gpw(x) > 0).sort((a, b) => gpw(b) - gpw(a));
    return sold[0] || (S.production ? 'main' : null);
  };
  SE.prodRetire = function (id) {
    const S = SE.S, i = SE.prods().findIndex(x => x.id === id); if (i < 0) return 'Not found.';
    if (S.flagship === id) return 'This is your flagship: make another product the flagship first (Industry tab).';
    const p = S.products[i], to = SE.prodRetireTarget(p); S.products.splice(i, 1);
    let moved = '';
    if (to === 'main') { S.wafers = (S.wafers || 0) + p.wafers; moved = ' Its ' + p.wafers + ' wafer starts a month move to the ' + S.cpu.name + ' chipset.'; }
    else if (to) { to.wafers += p.wafers; moved = ' Its ' + p.wafers + ' wafer starts a month move to ' + to.name + ', which is sold out.'; }
    else moved = ' Its wafer capacity is idle.';
    SE.logUp('prod:' + p.type, 'Retired ' + p.name + '.' + moved, 'down');
    SE.news('Retired the ' + p.name + ' product line.' + moved, 'bad'); return '';
  };
  // the CEO's keep-or-retire judgement for one line (shown on the product card, acted on with power)
  SE.prodRetireCheck = function (p) {
    const S = SE.S, t = SE.ptype(p.type), h = p.hist, age = (S.day - Math.max(p.launched || 0, p.refreshed || 0)) / 365;
    if (S.flagship === p.id) return { retire: false, why: 'Keep: it is the flagship that carries the company.' };
    if (age < 1 || h.length < 6) return { retire: false, why: 'Keep for now: a line needs a year on the market before it can be judged.' };
    const l3 = h.slice(-3), l6 = h.slice(-6), best = SE.prodBestPrice(p), top = SE.rivalTop(p.type), rel = p.d.score / top;
    const nd = design(t), relNew = nd.score / top, canGen = nd.score >= p.d.score * 1.25 && relNew >= 0.6;
    const loss = l3.reduce((a, x) => a + x.gross, 0);
    if (l3.every(x => x.gross < 0) && best.g <= 0 && !canGen)
      return { retire: true, why: 'It lost ' + fmt$(-loss) + ' in the last 3 months, and even the best price (' + fmt$(best.p) + ') cannot cover the unit cost of ' + fmt$(SE.prodUnitCost(p)) + '. A new generation would not fix it (our tech reaches only ' + rp0(relNew) + '% of the best rival).' };
    if (l6.every(x => (x.share || 0) < 0.01) && !canGen)
      return { retire: true, why: 'Under 1% market share for 6 months. It scores ' + rp0(rel) + '% of the best rival, and a new generation would reach only ' + rp0(relNew) + '%. The wafers earn more elsewhere.' };
    const g = (h[h.length - 1] || {}).gross || 0;
    if (g < 0 && canGen) return { retire: false, why: 'Keep, but it is losing money: a new generation would lift it to ' + rp0(relNew) + '% of the best rival.' };
    if (g < 0) return { retire: false, why: 'Watching: it lost money last month. If it keeps losing at the best price for 3 months, retire it.' };
    return { retire: false, why: 'Keep: ' + fmt$(g) + ' gross a month at ' + pct0(p.share || 0) + ' share.' };
  };
  const rp0 = (v) => v < 0.01 ? '<1' : String(Math.round(v * 100));
  const pct0 = (v) => (v * 100).toFixed(1) + '%';

  /* ------------------------------------------------------------ monthly sales (called from engine monthEnd) */
  SE.productsMonth = function () {
    const S = SE.S, out = { rev: 0, cogs: 0 }; if (!S.products) return out;
    S.products.forEach(p => {
      const s = SE.prodSales(p), t = SE.ptype(p.type), used = Math.ceil(s.units / Math.max(1, SE.goodDies(p.d)));
      const cogs = used * SE.waferCost() + s.units * SE.packCost() * t.pack;
      p.share = s.share; p.hist.push({ d: S.day, units: Math.round(s.units), rev: s.rev, cogs, gross: s.rev - cogs, share: s.share, cap: SE.prodCapacity(p), rel: p.d.score / SE.rivalTop(p.type) });
      if (p.hist.length > 120) p.hist.shift();
      out.rev += s.rev; out.cogs += cogs;
    });
    return out;
  };

  /* ------------------------------------------------------------ advice: CEO launches/refreshes/expands, CMO prices */
  function prodAdvice() {
    const S = SE.S, out = [], reserve = SE.fixedMonthly() * 3;
    SE.PTYPES.forEach(t => {
      if (!SE.ptypeOpen(t) || SE.prods().some(p => p.type === t.id)) return;
      const probe = { type: t.id, d: design(t), wafers: 40, price: t.price }; probe.price = SE.prodBestPrice(probe).p; const s = SE.prodSales(probe), cost = SE.prodLaunchCost(t);
      out.push({ role: 'ceo', pri: 86, title: 'Launch ' + t.icon + ' ' + t.name, reason: 'Research unlocked it. Market about ' + Math.round(SE.prodMarket(t)).toLocaleString() + ' units a month. With today\'s technology (score ' + Math.round(probe.d.score) + ' vs best rival ' + Math.round(SE.rivalTop(t.id)) + ') we could sell about ' + Math.round(s.units).toLocaleString() + ' a month at ' + fmt$(probe.price) + ' for ' + fmt$(s.gross) + ' gross margin.' + (s.gross > 0 ? ' Payback about ' + Math.max(1, Math.round(cost / s.gross)) + ' months.' : ''), cost, act: { t: 'plaunch', type: t.id } });
    });
    SE.prods().forEach(p => {
      const t = SE.ptype(p.type), nd = design(t), gain = nd.score / p.d.score, age = (S.day - p.refreshed) / 365, cost = Math.round(SE.prodLaunchCost(t) * 0.5 / 1000) * 1000, rel = p.d.score / SE.rivalTop(p.type);
      if (gain >= 1.25 && age >= 0.75) out.push({ role: 'ceo', pri: 84, title: 'New generation of ' + p.name, reason: 'Our technology moved on: score ' + Math.round(p.d.score) + ' → ' + Math.round(nd.score) + ' (+' + Math.round((gain - 1) * 100) + '%). The product is ' + (rel < 1 ? 'behind' : 'ahead of') + ' the best rival (' + Math.round(rel * 100) + '%).', cost, act: { t: 'prefresh', id: p.id } });
      const bp = SE.prodBestPrice(p), now = SE.prodSales(p);
      if (bp.units >= SE.prodCapacity(p) * 0.97) { const j = p.wafers; p.wafers += SE.prodExpandAdd(p); const g2 = SE.prodBestPrice(p).g; p.wafers = j; const d = g2 - bp.g, c = SE.prodExpandCost(p);
        if (d > 0) out.push({ role: 'ceo', pri: 76, title: 'Expand ' + p.name + ' capacity (+' + SE.prodExpandAdd(p) + ' wafers)', reason: 'Sold out. More wafers add about ' + fmt$(d) + ' a month: payback ' + Math.max(1, Math.round(c / d)) + ' months.', cost: c, act: { t: 'pexpand', id: p.id } }); }
      const rc = SE.prodRetireCheck(p);
      if (rc.retire) { const to = SE.prodRetireTarget(p); out.push({ role: 'ceo', pri: 80, title: 'Retire the ' + p.name + ' product line', reason: rc.why, cost: 0, act: { t: 'pretire', id: p.id } }); }
      if (bp.g > now.gross * 1.04 + 500 && Math.abs(bp.p - p.price) / p.price > 0.03) out.push({ role: 'cmo', pri: 74, title: 'Price ' + p.name + ' at ' + fmt$(bp.p) + ' (now ' + fmt$(p.price) + ')', reason: 'About ' + Math.round(bp.units).toLocaleString() + ' units a month for ' + fmt$(bp.g) + ' gross margin, versus ' + fmt$(now.gross) + ' now.', cost: 0, act: { t: 'pprice', id: p.id, v: bp.p } });
    });
    // overheating or overloaded power supply: cooling / power research comes first
    const hot = SE.cpuTemp() > 85, over = SE.overPower();
    if (hot || over) {
      const fixes = SE.RESEARCH.filter(r => (hot ? r.eff.theta : 0) || (over ? r.eff.psuW : 0)).filter(r => ['open', 'failed'].includes(S.research[r.id].state)), fx = fixes.find(r => !SE.canStart(r.id, 1)) || fixes[0];
      const what = (hot ? 'the CPU runs at ' + Math.round(SE.cpuTemp()) + ' °C (over 85 °C it slows down by 20% and fails more)' : '') + (hot && over ? ' and ' : '') + (over ? 'the board draws ' + SE.boardPower().toFixed(0) + ' W from a ' + SE.psuWatts() + ' W supply' : '');
      if (fx) out.push({ role: 'cto', pri: 97, title: 'Fix heat/power first: research ' + fx.name, reason: 'Urgent: ' + what + '. ' + fx.gain, cost: SE.quote(fx.id, 1).cost, act: SE.canStart(fx.id, 1) ? null : { t: 'research', id: fx.id } });
      else if (!SE.upgradeCheck('psu') && over) out.push({ role: 'cto', pri: 97, title: 'Install the regulated power supply', reason: 'Urgent: ' + what + '.', cost: SE.UPGRADES.psu.cost, act: { t: 'upgrade', what: 'psu' } });
      else out.push({ role: 'cto', pri: 90, title: 'Chip too hot/power-hungry: no fix researchable yet', reason: what + '. The next cooling or power-supply technology is not available yet; a slower crystal or older revision would run cooler.', cost: 0, act: null });
    }
    // nothing left to research: say so, and when the next technology arrives
    const open = SE.RESEARCH.filter(r => ['open', 'failed', 'active'].includes(S.research[r.id].state)), locked = SE.RESEARCH.filter(r => S.research[r.id].state === 'locked');
    if (!open.length) {
      const next = locked.filter(r => SE.reqMet(r)).sort((a, b) => a.year - b.year)[0];
      out.push({ role: 'cto', pri: 58, title: next ? 'All current research done: next is "' + next.name + '" in ' + next.year : 'Every known technology is researched', reason: next ? (S.mode === 'alt' ? 'Alternative history: you may research it early at a premium.' : 'In historical mode we can start development 6 months before the real invention' + (SE.openFromDay ? ' (from ' + SE.fmtDate(SE.openFromDay(next)) + ')' : '') + ' and finish 3 months after the real inventor.') + ' Meanwhile: tape-out, refresh products and grow capacity.' : 'You are at the end of the current research tree. Later decades will be added in a future update.', cost: 0, act: null });
      const idle = SE.freeEngineers();
      if (idle > 6) { const n = Math.floor(idle * 0.5), save = S.staff.slice().sort((a, b) => SE.engRP(a) / a.salary - SE.engRP(b) / b.salary).slice(0, n).reduce((a, e) => a + e.salary, 0);
        out.push({ role: 'ceo', pri: 52, title: 'Let ' + n + ' idle engineers go', reason: idle + ' engineers have no research to work on. Letting the ' + n + ' least productive go saves about ' + fmt$(save) + ' a month.', cost: 0, act: { t: 'fireN', n } }); }
    }
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = !a.cost || a.cost <= Math.max(0, S.cash - reserve); });
    return out;
  }
  SE.prodAdvice = prodAdvice;
  const baseAdvice = SE.advice;
  SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().concat(prodAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (!a || !a.act) return baseDo(a); const t = a.act;
    if (t.t === 'plaunch') { SE.advV++; return SE.prodLaunch(t.type); }
    if (t.t === 'prefresh') { SE.advV++; return SE.prodRefresh(t.id); }
    if (t.t === 'pexpand') { SE.advV++; return SE.prodExpand(t.id); }
    if (t.t === 'pretire') { SE.advV++; const p = SE.prods().find(x => x.id === t.id); if (!p || !SE.prodRetireCheck(p).retire) return 'No longer needed.'; return SE.prodRetire(t.id); }
    if (t.t === 'pprice') { SE.advV++; SE.prodPrice(t.id, t.v); return ''; }
    if (t.t === 'fireN') { SE.advV++; let n = t.n; while (n-- > 0 && SE.freeEngineers() > 0 && SE.S.staff.length > 1) { if (SE.fireWeakest()) break; } return ''; }
    return baseDo(a);
  };

  /* ------------------------------------------------------------ old saves: add the new research entries */
  const restore = SE.restore;
  SE.restore = function (j) { const s = restore(j); SE.RESEARCH.forEach(r => { if (!s.research[r.id]) s.research[r.id] = { state: 'locked', tries: 0 }; }); SE.refreshResearch(); return s; };
})(window.SE);
