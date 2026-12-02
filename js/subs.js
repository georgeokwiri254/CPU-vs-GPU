/* ============================================================================
 * SILICON EMPIRE - subsidiaries (DOM-free, loaded after people.js)
 *  Start companies in other parts of the chip industry. Each one is its own business:
 *  own cash, CEO, capacity level, R&D budget, price policy, P&L. The parent owns 100%.
 *  Subsidiaries also help the parent (synergies): a foundry lowers wafer costs, a memory
 *  maker cheapens memory chips, an EDA house speeds research, etc. Internal help is a
 *  cost saving, never counted as sales (no double counting of internal transfers).
 *  Market sizes and margins are SIM (invented, shaped by real industry history).
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, R = () => SE.rnd(), fmt$ = SE.fmt$;
  const pick = (a) => a[Math.floor(R() * a.length)];

  /* ------------------------------------------------------------ industry segments
   * m0 = world market per month at the start year (SIM, 1971 dollars-ish), g = yearly growth at the start (slows over time)
   * cogs = cost share of revenue, fix = fixed monthly cost at level 1, cap = max monthly revenue per capacity level,
   * lvl = cost of one capacity level, syn = what it does for the parent (per level, capped) */
  SE.SEGMENTS = [
    { id: 'foundry', icon: '🏭', name: 'Contract wafer fab / foundry', from: 1971, m0: 300000, g: 0.22, cogs: 0.55, fix: 2600, cap: 22000, lvl: 35000,
      syn: ['wafer', -0.05, 0.45], synTxt: 'Your wafers cost 5% less per level (max −45%)',
      desc: 'Makes wafers for other chip companies. In 1971 this was "second-source" contract fabbing; Morris Chang turned it into the pure-play foundry model with TSMC in 1987.', real: 'TSMC (1987), UMC (1980), GlobalFoundries (2009), Samsung Foundry' },
    { id: 'memory', icon: '🧠', name: 'Memory chips (DRAM, SRAM, flash)', from: 1971, m0: 600000, g: 0.26, cogs: 0.6, fix: 2500, cap: 15000, lvl: 30000, cycle: true,
      syn: ['mem', -0.06, 0.5], synTxt: 'Memory and I/O chips in your chipsets cost 6% less per level (max −50%)',
      desc: 'DRAM stores bits as charge in tiny capacitors. Intel\'s 1103 (1970) was the first big-selling DRAM. Memory is a boom-and-bust business: prices swing with supply.', real: 'Intel 1103 (1970), Mostek, Samsung (1983), SK hynix, Micron (1978)' },
    { id: 'packaging', icon: '📦', name: 'Packaging & test', from: 1971, m0: 240000, g: 0.18, cogs: 0.66, fix: 1000, cap: 12000, lvl: 20000,
      syn: ['pack', -0.06, 0.5], synTxt: 'Your package & test cost falls 6% per level (max −50%)',
      desc: 'Cuts wafers into dies, mounts them in packages, wires them up and tests every chip. Many plants moved to Asia from the late 1960s.', real: 'Amkor (1968), ASE (1984), JCET' },
    { id: 'tools', icon: '💾', name: 'Developer tools & software', from: 1971, m0: 110000, g: 0.36, cogs: 0.15, fix: 1100, cap: 9000, lvl: 15000,
      syn: ['demand', 0.025, 0.25], synTxt: 'Better software for your chips: +2.5% demand per level (max +25%)',
      desc: 'Assemblers, compilers and operating systems. Chips sell when programmers can easily use them: CP/M (1974) and Microsoft BASIC (1975) built whole platforms.', real: 'Digital Research (1974), Microsoft (1975), Borland (1983)' },
    { id: 'systems', icon: '🖥️', name: 'Calculators & computers', from: 1971, m0: 2000000, g: 0.2, cogs: 0.74, fix: 3500, cap: 40000, lvl: 45000,
      syn: ['demand', 0.03, 0.3], synTxt: 'Builds your chips into its products: +3% demand per level (max +30%)',
      desc: 'Builds finished products: calculators in 1971, then terminals, home computers (1977) and PCs (1981). Big sales but thin margins.', real: 'Busicom, HP, Apple (1976), IBM PC (1981), Dell (1984), Lenovo' },
    { id: 'equipment', icon: '🔭', name: 'Chip-making equipment', from: 1971, m0: 200000, g: 0.2, cogs: 0.55, fix: 2200, cap: 15000, lvl: 32000,
      syn: ['defect', -0.04, 0.4], synTxt: 'Better machines in your fab: defect density −4% per level (max −40%)',
      desc: 'Builds the machines every fab needs: deposition, etching, lithography steppers and inspection tools.', real: 'Applied Materials (1967), ASML (1984), Lam Research (1980), KLA (1975), Tokyo Electron' },
    { id: 'eda', icon: '📐', name: 'Chip design software (EDA)', from: 1981, m0: 120000, g: 0.3, cogs: 0.12, fix: 1800, cap: 12000, lvl: 25000,
      syn: ['rp', 0.03, 0.3], synTxt: 'Your engineers design faster: +3% RP per level (max +30%)',
      desc: 'Software to draw, simulate and check chips. The EDA industry took off in 1981 when chips became too complex to draw by hand.', real: 'Mentor, Daisy, Valid (1981), Synopsys (1986), Cadence (1988)' },
    { id: 'asic', icon: '🧩', name: 'Custom chip design (ASIC)', from: 1981, m0: 300000, g: 0.24, cogs: 0.5, fix: 2400, cap: 18000, lvl: 30000,
      syn: ['rp', 0.02, 0.2], synTxt: 'Shared know-how: +2% RP per level (max +20%)',
      desc: 'Designs chips to order for other companies, from gate arrays (1981) to today\'s custom AI chips.', real: 'LSI Logic (1981), VLSI Technology, Broadcom, Marvell' },
    { id: 'gpu', icon: '🎮', name: 'Graphics chips (GPU)', from: 1982, m0: 400000, g: 0.3, cogs: 0.5, fix: 3000, cap: 25000, lvl: 40000,
      syn: ['demand', 0.02, 0.2], synTxt: 'Graphics bundles: +2% demand per level (max +20%)',
      desc: 'Chips that draw images. From the NEC µPD7220 (1982) to 3D accelerators (1990s) and GPUs that now train AI.', real: 'NEC µPD7220 (1982), ATI (1985), 3dfx (1994), NVIDIA (1993)' },
    { id: 'cloud', icon: '☁️', name: 'Data centers & cloud', from: 2006, m0: 30000000, g: 0.3, cogs: 0.6, fix: 60000, cap: 400000, lvl: 600000,
      syn: ['demand', 0.02, 0.2], synTxt: 'Buys your server chips: +2% demand per level (max +20%)',
      desc: 'Rents computing power by the hour. Amazon Web Services launched EC2 in 2006.', real: 'AWS (2006), Microsoft Azure (2010), Google Cloud, Oracle Cloud, CoreWeave' },
    { id: 'ai', icon: '🤖', name: 'AI research lab', from: 2012, m0: 20000000, g: 0.45, cogs: 0.55, fix: 80000, cap: 300000, lvl: 800000,
      syn: ['rp', 0.03, 0.3], synTxt: 'AI-assisted chip design: +3% RP per level (max +30%)',
      desc: 'Trains neural networks on large GPU clusters. Deep learning took off after AlexNet won ImageNet in 2012.', real: 'DeepMind (2010), OpenAI (2015), Meta AI, Google Brain' }
  ];
  SE.seg = (id) => SE.SEGMENTS.find(s => s.id === id);
  SE.segOpen = (s) => SE.yearFrac() >= s.from;
  SE.SUB_PRICE = { low: { label: 'Low price', price: 0.85, share: 1.4 }, normal: { label: 'Normal', price: 1, share: 1 }, premium: { label: 'Premium', price: 1.25, share: 0.68 } };
  const NAME_A = ['Nova', 'Quantum', 'Helix', 'Vertex', 'Apex', 'Lumen', 'Orbit', 'Cobalt', 'Zenith', 'Pulse', 'Atlas', 'Prism', 'Vector', 'Ion', 'Crystal', 'Summit', 'Photon', 'Delta', 'Nimbus', 'Titan'];
  const NAME_B = { foundry: ['Foundry', 'Wafer Works', 'Fab Services'], memory: ['Memory', 'Storage Devices', 'DRAM'], packaging: ['Packaging', 'Assembly & Test', 'Test Systems'], tools: ['Software', 'Systems Software', 'Code Works'],
    systems: ['Computers', 'Calculators', 'Systems'], equipment: ['Equipment', 'Lithography', 'Process Tools'], eda: ['Design Automation', 'EDA', 'Design Systems'], asic: ['Custom Silicon', 'ASIC Design', 'Semicustom'],
    gpu: ['Graphics', 'Visual Computing', 'Pixel Labs'], cloud: ['Cloud', 'Data Centers', 'Compute'], ai: ['AI', 'Intelligence Lab', 'Neural Labs'] };
  SE.randomSubName = (seg) => pick(NAME_A) + ' ' + pick(NAME_B[seg] || ['Ventures']);

  /* ------------------------------------------------------------ market model */
  SE.segMarket = function (s) {
    const y = SE.yearFrac() - s.from; if (y < 0) return 0;
    let m = s.m0, g = s.g; for (let i = 0; i < Math.floor(y); i++) { m *= 1 + g; g *= 0.96; } m *= Math.pow(1 + g, y - Math.floor(y));
    if (s.cycle) m *= 1 + 0.3 * Math.sin((SE.yearFrac() - 1971) * Math.PI / 2.2);   // memory boom-and-bust (about 4-5 year cycle)
    return m;
  };
  function makeCeo(lo, hi) { const sk = Math.round(lo + R() * (hi - lo)); return { name: pick(['Ana', 'Ben', 'Chen', 'Dara', 'Eli', 'Fatima', 'Hana', 'Ivan', 'Kofi', 'Lena', 'Mateo', 'Nadia', 'Omar', 'Priya', 'Rosa', 'Sven', 'Tariq', 'Wen', 'Yara', 'Zane']) + ' ' + pick(['Ruiz', 'Okafor', 'Chen', 'Novak', 'Haddad', 'Kim', 'Mensah', 'Rossi', 'Kaur', 'Silva', 'Tanaka', 'Park', 'Mwangi', 'Singh', 'Costa', 'Wong', 'Ali', 'Garcia']), skill: sk, salary: Math.round(1200 * (0.6 + sk / 100) * SE.infl() / 10) * 10, sat: 70 }; }
  SE.subCeoCands = function (sub) { if (!sub.cands || sub.candsDay !== Math.floor(SE.S.day / 30)) { sub.candsDay = Math.floor(SE.S.day / 30); sub.cands = [makeCeo(40, 70), makeCeo(50, 80), makeCeo(60, 92)]; } return sub.cands; };
  SE.minSubCapital = (s) => Math.round(Math.max(20000, s.lvl * 0.8) * SE.infl() / 1000) * 1000;

  /* ------------------------------------------------------------ actions */
  SE.subs = () => SE.S.subs || (SE.S.subs = []);
  SE.newSub = function (name, segId, capital) {
    const S = SE.S, s = SE.seg(segId); capital = Math.floor(+capital || 0);
    if (!s) return 'Pick an industry segment.';
    if (!SE.segOpen(s) && S.mode !== 'alt') return s.name + ' only exists from ' + s.from + '.';
    if (!name || !name.trim()) return 'Give the company a name.';
    if (SE.subs().some(x => x.name.toLowerCase() === name.trim().toLowerCase())) return 'You already have a company with that name.';
    const min = SE.minSubCapital(s); if (capital < min) return 'Starting capital for ' + s.name + ' is at least ' + fmt$(min) + '.';
    if (capital > S.cash) return 'Not enough cash in ' + S.company + '.';
    S.cash -= capital; S.month.stockNet = (S.month.stockNet || 0) - capital;
    const q = 38 + Math.min(20, SE.myScore() / 25);
    const sub = { id: 'S' + (S.nextId = (S.nextId || 0) + 1), name: name.trim(), seg: segId, founded: S.day, invested: capital, cash: capital, lvl: 1, quality: q, share: 0, rndPct: 5, price: 'normal',
      ceo: makeCeo(40, 70), power: 'act', hist: [], dividends: 0, negMonths: 0, capex: 0 };
    S.subs.push(sub);
    SE.news('NEW SUBSIDIARY: ' + sub.name + ' (' + s.name + ') founded with ' + fmt$(capital) + ' capital. CEO: ' + sub.ceo.name + '.', 'good');
    return '';
  };
  // 🌐 venture into every industry at once: one subsidiary per open segment you do not own yet
  SE.allSegsToStart = () => SE.SEGMENTS.filter(s => (SE.segOpen(s) || SE.S.mode === 'alt') && !SE.subs().some(x => x.seg === s.id));
  SE.allSegsMin = () => SE.allSegsToStart().reduce((a, s) => a + SE.minSubCapital(s), 0);
  SE.newSubsAll = function (base, capital) {
    const S = SE.S, list = SE.allSegsToStart(); capital = Math.floor(+capital || 0);
    if (!list.length) return 'You already have a subsidiary in every industry that exists in ' + SE.year() + '.';
    const min = SE.allSegsMin(); if (capital < min) return 'Starting in all ' + list.length + ' industries needs at least ' + fmt$(min) + '.';
    if (capital > S.cash) return 'Not enough cash in ' + S.company + '.';
    base = (base || '').trim() || S.company.replace(/\s+(Inc\.?|Corp\.?|Ltd\.?|LLC)$/i, '');
    const made = [];
    for (const sg of list) {
      const cap = Math.floor(capital * SE.minSubCapital(sg) / min); let name = base + ' ' + pick(NAME_B[sg.id] || ['Ventures']);
      while (SE.subs().some(x => x.name.toLowerCase() === name.toLowerCase())) name = base + ' ' + pick(NAME_B[sg.id]) + ' ' + Math.floor(R() * 90 + 10);
      const why = SE.newSub(name, sg.id, cap); if (!why) made.push(sg.name);
    }
    SE.news('GROUP EXPANSION: ' + S.company + ' entered ' + made.length + ' industries at once with ' + fmt$(capital) + '.', 'good');
    return '';
  };
  const subOf = (id) => SE.subs().find(x => x.id === id);
  SE.lvlCost = (sub) => Math.round(SE.seg(sub.seg).lvl * Math.pow(sub.lvl, 1.25) * SE.infl() * (SE.subScale ? SE.subScale(sub) : 1) / 100) * 100;   // bigger plants (subscale.js) cost more per level
  SE.subUpgrade = function (id) {
    const sub = subOf(id); if (!sub) return 'Not found.'; if (sub.lvl >= 10) return 'Already at the top capacity level.';
    const c = SE.lvlCost(sub); if (sub.cash < c) return sub.name + ' needs ' + fmt$(c) + ' in its own cash. Inject capital first.';
    sub.cash -= c; sub.capex += c; sub.lvl++; sub.mCapex = (sub.mCapex || 0) + c;
    SE.news(sub.name + ' expanded to capacity level ' + sub.lvl + ' (' + fmt$(c) + ').', 'good'); return '';
  };
  SE.subInject = function (id, amt) {
    const S = SE.S, sub = subOf(id); amt = Math.floor(+amt || 0); if (!sub) return 'Not found.'; if (amt <= 0) return 'Enter an amount.';
    if (amt > S.cash) return 'Not enough cash in ' + S.company + '.';
    S.cash -= amt; S.month.stockNet = (S.month.stockNet || 0) - amt; sub.cash += amt; sub.invested += amt; sub.negMonths = 0; return '';
  };
  SE.subDividend = function (id, amt) {
    const S = SE.S, sub = subOf(id); amt = Math.floor(+amt || 0); if (!sub) return 'Not found.';
    amt = Math.min(amt, Math.max(0, sub.cash)); if (amt <= 0) return sub.name + ' has no spare cash.';
    sub.cash -= amt; sub.dividends += amt; S.cash += amt; S.month.stockNet = (S.month.stockNet || 0) + amt;
    SE.news(sub.name + ' paid ' + fmt$(amt) + ' up to ' + S.company + '.', 'good'); return '';
  };
  SE.subSet = function (id, key, val) { const sub = subOf(id); if (!sub) return; if (key === 'rndPct') sub.rndPct = +val; if (key === 'price') sub.price = val; if (key === 'power') sub.power = val; };
  SE.subHireCeo = function (id, i) {
    const sub = subOf(id); if (!sub) return 'Not found.'; const c = SE.subCeoCands(sub)[i]; if (!c) return 'Gone.';
    const sign = c.salary * 2; if (sub.cash < sign) return sub.name + ' cannot pay the signing bonus (' + fmt$(sign) + ').';
    sub.cash -= sign; sub.mOther = (sub.mOther || 0) + sign; SE.news(c.name + ' is the new CEO of ' + sub.name + ' (replacing ' + sub.ceo.name + ').', 'good');
    sub.ceo = c; sub.cands.splice(i, 1); return '';
  };
  SE.subValue = function (sub) { const h = sub.hist.slice(-12), np = h.reduce((a, x) => a + x.net, 0) * 12 / Math.max(1, h.length); return Math.max(0, sub.cash + sub.capex * 0.5 + Math.max(0, np) * 5); };
  SE.subsValue = () => SE.S && SE.S.subs ? SE.S.subs.reduce((a, s) => a + SE.subValue(s), 0) : 0;
  SE.subSell = function (id) {
    const S = SE.S, sub = subOf(id); if (!sub) return 'Not found.';
    const v = Math.round(SE.subValue(sub) * 0.9); S.cash += v; S.month.stockNet = (S.month.stockNet || 0) + v;
    S.subs.splice(S.subs.indexOf(sub), 1); SE.news('Sold ' + sub.name + ' for ' + fmt$(v) + ' (90% of its estimated value).', 'good'); return '';
  };

  /* ------------------------------------------------------------ synergies for the parent */
  SE.synMult = function (k) {
    if (!SE.S || !SE.S.subs || !SE.S.subs.length) return 1;
    let tot = 0;
    SE.S.subs.forEach(sub => { const s = SE.seg(sub.seg); if (s.syn[0] !== k) return; tot += s.syn[1] * sub.lvl * (0.6 + sub.quality / 250); });
    const caps = {}; SE.S.subs.forEach(sub => { const s = SE.seg(sub.seg); if (s.syn[0] === k) caps[k] = Math.max(caps[k] || 0, s.syn[2]); });
    tot = Math.sign(tot) * Math.min(Math.abs(tot), caps[k] || 0);
    return 1 + tot;
  };
  SE.synList = function () {
    return SE.subs().map(sub => { const s = SE.seg(sub.seg), v = s.syn[1] * sub.lvl * (0.6 + sub.quality / 250); return { sub, s, v: Math.sign(v) * Math.min(Math.abs(v), s.syn[2]) }; });
  };

  /* ------------------------------------------------------------ monthly simulation of every subsidiary */
  /* Market share has NO cap: customers choose on quality, brand and price (and how well the CEO runs it),
   * against the rest of the industry (appeal 1). Great products can become a near-monopoly.
   * Factory size does not change what customers WANT; it only limits what can be SOLD (subscale.js). */
  SE.subBrand = (sub) => sub.brand != null ? sub.brand : (sub.brand = clamp(20 + ((SE.ops && SE.ops().brand) || 40) * 0.4, 10, 70));
  SE.subBrandMonth = function (sub, sold) {
    const parent = (SE.ops && SE.ops().brand) || 40, target = clamp(0.3 * parent + 0.5 * sub.quality + 25 * Math.min(1, (sold || 0) / 0.3), 0, 100);
    sub.brand = SE.subBrand(sub) + (target - SE.subBrand(sub)) * 0.05;                // reputation builds (and fades) slowly
  };
  SE.subAppeal = function (sub) {
    const P = SE.SUB_PRICE[sub.price];
    return 0.22 * Math.pow(sub.quality / 50, 3) * Math.pow(SE.subBrand(sub) / 50, 1.2) * P.share * (0.7 + sub.ceo.skill / 100 * 0.6);
  };
  SE.subTarget = function (sub) { const a = SE.subAppeal(sub); return a / (1 + a); };
  SE.subsMonth = function () {
    const S = SE.S; if (!S.subs) return;
    for (const sub of S.subs.slice()) {
      const s = SE.seg(sub.seg), P = SE.SUB_PRICE[sub.price], inf = SE.infl(), market = SE.segMarket(s);
      // the CEO runs it: with power, they add capacity when it is nearly full and the money is there
      sub.share += (SE.subTarget(sub) - sub.share) * 0.3;
      const sc = SE.subScale ? SE.subScale(sub) : 1, capRev = sub.lvl * s.cap * inf * sc * (SE.subOpsFactor ? SE.subOpsFactor(sub) : 1), want = market * sub.share * P.price, rev = Math.min(want, capRev), util = capRev ? rev / capRev : 0;
      const cogs = rev * s.cogs * (1.05 - sub.quality / 400), fixed = s.fix * Math.pow(sub.lvl, 0.8) * inf * Math.pow(sc, 0.8) + (SE.subStaffCost ? SE.subStaffCost(sub, rev) : 0), ceoPay = sub.ceo.salary, rnd = rev * sub.rndPct / 100 + (SE.subRdCash ? SE.subRdCash(sub) : 0);   // + any amount from its own cash (suborg.js)
      const pre = rev - cogs - fixed - ceoPay - rnd - (sub.mOther || 0);
      let tax = 0; if (pre > 0) { const tx = Math.max(0, pre - (sub.lossCF || 0)); sub.lossCF = Math.max(0, (sub.lossCF || 0) - pre); tax = tx * SE.taxRate(); } else sub.lossCF = (sub.lossCF || 0) - pre;
      const net = pre - tax; sub.cash += net;
      sub.quality = clamp(sub.quality + rnd / (2500 * inf * Math.sqrt(s.m0 / 300000)) * (0.6 + sub.ceo.skill / 150) - 0.35, 5, 100);
      const sold = market * P.price > 0 ? rev / (market * P.price) : 0; SE.subBrandMonth(sub, sold);
      sub.hist.push({ d: S.day, sold, rev, cogs, fixed: fixed + ceoPay, rnd, pre, tax, net, cash: sub.cash, share: sub.share, util, capex: sub.mCapex || 0, other: sub.mOther || 0, market });
      if (sub.hist.length > 120) sub.hist.shift();
      sub.mCapex = 0; sub.mOther = 0;
      if (sub.power === 'act' && util > 0.93 && sub.lvl < 10 && sub.cash > SE.lvlCost(sub) * 1.4) { SE.subUpgrade(sub.id); }
      if (S.teamMax) { sub.ceo.skill = 99; sub.ceo.sat = 100; }
      sub.ceo.sat = clamp(sub.ceo.sat + ((net > 0 ? 75 : 45) + (sub.power === 'act' ? 8 : 0) - sub.ceo.sat) * 0.2, 0, 100);
      sub.negMonths = sub.cash < 0 ? sub.negMonths + 1 : 0;
      if (sub.negMonths === 1) SE.news(sub.name + ' is out of cash. Inject capital within 3 months or it closes.', 'bad');
      if (sub.negMonths >= 3) { S.subs.splice(S.subs.indexOf(sub), 1); SE.news(sub.name + ' ran out of money and was closed.', 'bad'); }
    }
  };

  /* ------------------------------------------------------------ sandbox: max the whole team */
  SE.unmaxTeam = function () { SE.S.teamMax = false; return ''; };
  SE.maxTeam = function () {
    const S = SE.S;
    Object.values(S.execs || {}).filter(Boolean).forEach(x => { x.sk = { strat: 99, tech: 99, mkt: 99, fin: 99 }; x.sat = 100; });
    (S.staff || []).forEach(e => { e.skill = 99; e.morale = 100; e.perf = 1.5; });
    (S.subs || []).forEach(sub => { sub.ceo.skill = 99; sub.ceo.sat = 100; });
    S.maxed = (S.maxed || 0) + 1; S.teamMax = true;
    SE.news('SANDBOX: every executive, engineer and subsidiary CEO was set to maximum skill and motivation.', 'good');
    return '';
  };
})(window.SE);
