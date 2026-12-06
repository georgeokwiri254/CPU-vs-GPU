/* ============================================================================
 * SILICON EMPIRE - 🤝 AI labs rent racks in your AI factory (DOM-free; after aiftrain.js,
 *  also in headless_test). Like CoreWeave, Oracle and Nebius renting GPU capacity to OpenAI,
 *  Meta and Microsoft. Each month labs send offers: N racks of one generation for 12/24/36
 *  months at a fixed rent per rack (locked at signing, so it does not fall when newer racks
 *  push the token price down). Rented racks stop making tokens for you; you still pay their
 *  power and upkeep. The CEO accepts offers worth more than the tokens those racks would sell.
 *  Rent is part of the SAME AI-cloud market as tokens (labs are customers too): our total
 *  (tokens + rent) stays within our market share, so renting locks in prices and fills idle
 *  racks but does not create extra demand. Lab names and real deals are REAL; sizes/prices SIM.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v));
  const rnd = () => (SE.rand ? SE.rand() : Math.random());
  // [name, from year, share of lab rental demand, logo ticker or '', note]
  SE.AI_TENANTS = [
    ['OpenAI', 2016, 0.26, '', 'Rents compute from Microsoft Azure, CoreWeave (about $22.4B of contracts by Sept 2025) and Oracle (a reported $300B+, five years from 2027).'],
    ['Google DeepMind', 2016, 0.12, 'GOOGL', 'Mostly runs on Google\'s own TPUs, but also rents GPUs.'],
    ['Meta AI', 2017, 0.16, 'META', 'Signed $14.2B with CoreWeave for GB300 capacity through 2031 (Sept 2025), expanded to about $21B in April 2026.'],
    ['Microsoft AI', 2019, 0.14, 'MSFT', 'Rents extra GPU capacity from neoclouds: Nebius, $17.4B over five years (Sept 2025).'],
    ['Cohere', 2020, 0.02, '', 'Enterprise language models (Toronto).'],
    ['Anthropic', 2021, 0.12, '', 'Trains Claude on Google TPUs, Amazon Trainium and NVIDIA GPUs; signed a multi-year CoreWeave deal in 2026.'],
    ['xAI', 2023, 0.08, '', 'Built the Colossus GPU cluster in Memphis; also rents capacity.'],
    ['Mistral AI', 2023, 0.03, '', 'Paris; open-weight and commercial models.'],
    ['DeepSeek', 2023, 0.03, '', 'Hangzhou; known for training efficiently (DeepSeek-V3 in FP8).'],
    ['Moonshot AI', 2023, 0.02, '', 'Beijing; Kimi models.'],
    ['Helix Minds', 2028, 0.04, '', 'SIM: a fictional future AI lab.'],
    ['Orbital Reasoning', 2031, 0.04, '', 'SIM: a fictional future AI lab.']
  ];
  SE.RENT_TERMS = [[12, 0.9], [24, 0.8], [36, 0.72]];       // months, share of today's token revenue per rack
  SE.RENT_DECAY = 0.963;                                     // token price per rack falls about ×0.4 every 2 years (new generations)
  const st = () => { const A = SE.aif(); A.leases = A.leases || []; A.offers = A.offers || []; A.rentLog = A.rentLog || []; return A; };
  SE.aifLeasedOf = (id) => st().leases.filter(l => l.id === id && l.end > SE.S.day).reduce((a, l) => a + l.n, 0);
  SE.aifFreeRacks = (id) => Math.max(0, (SE.aif().racks[id] || 0) - SE.aifLeasedOf(id));
  SE.aifLeaseIncome = () => st().leases.filter(l => l.end > SE.S.day).reduce((a, l) => a + l.n * l.rate, 0);
  const avgDecay = (m) => (1 - Math.pow(SE.RENT_DECAY, m)) / (m * (1 - SE.RENT_DECAY));

  // tokens: rented racks no longer make tokens for us; their rent is added to revenue
  const baseF = SE.aifForecast;
  SE.aifForecast = function () {
    const f = baseF(), A = SE.S && SE.S.aif; if (!A || !A.leases || !A.leases.some(l => l.end > SE.S.day) || !f.cap) return Object.assign(f, { lease: 0, tokenRev: f.rev, demandAll: f.demand });
    let leasedCap = 0, leasedMW = 0;
    A.leases.forEach(l => { if (l.end <= SE.S.day) return; const r = SE.aifRack(l.id); if (!r) return; const e = SE.aifRackEcon(r, A.own[l.id] || 1); leasedCap += l.n * e.rev; leasedMW += l.n * e.mwr; });
    const used = SE.aifUsedMW(), kf = used > 0 ? f.power / (used * (0.4 + 0.6 * f.util)) : 0;
    const L = SE.aifLeaseIncome(), cap = Math.max(0, f.cap - leasedCap), demand = Math.max(0, f.demand - L), rev = Math.min(cap, demand), util = cap > 0 ? rev / cap : 0;
    const power = kf * (Math.max(0, used - leasedMW) * (0.4 + 0.6 * util) + leasedMW);
    return Object.assign(f, { demandAll: f.demand, demand, tps: f.tps * (f.cap ? cap / f.cap : 0), tokens: f.tokens * (f.rev ? rev / f.rev : 0), cap, rev: rev + L, tokenRev: rev, lease: L, util, power, profit: rev + L - power - f.upkeep });
  };
  // rented racks cannot be retired
  const baseRetire = SE.aifRetire;
  SE.aifRetire = function (id, n) { const free = SE.aifFreeRacks(id); if (!free) return 'All of these racks are rented to AI labs until their contracts end.'; return baseRetire(id, Math.min(n || 1, free)); };

  // what renting n racks of id for m months is worth vs selling tokens with them
  SE.aifRentValue = function (o) {
    const r = SE.aifRack(o.id), e = SE.aifRackEcon(r, SE.aif().own[o.id] || 1), f = SE.aifForecast();
    const needed = f.demand > f.cap - o.n * e.rev;              // would token customers miss these racks?
    const tokenPerRack = needed ? e.rev * avgDecay(o.months) : 0;
    return { tokenPerRack, rentPerRack: o.rate, better: o.rate >= tokenPerRack, gain: (o.rate - tokenPerRack) * o.n * o.months, e };
  };

  SE.aifRentMonth = function () {
    const S = SE.S, A = st(), y = SE.yearFrac();
    // contracts that end: racks come back
    A.leases.filter(l => l.end <= S.day && !l.closed).forEach(l => { l.closed = 1; SE.news('🤝 AI FACTORY: ' + l.lab + '\'s rental of ' + l.n.toLocaleString('en-US') + ' racks ended; they make tokens for us again.', 'info'); });
    A.leases = A.leases.filter(l => !l.closed || S.day - l.end < 400);
    A.offers = A.offers.filter(o => S.day - o.d < 61);
    // new offers for racks we own and have not rented out (newest generation first)
    const own = Object.keys(A.racks).map(id => SE.aifRack(id)).filter(r => r && SE.aifFreeRacks(r.id) > 0).sort((a, b) => b.eff - a.eff);
    if (!own.length) return;
    const market = SE.aifMarketYear() / 12, fc = SE.aifForecast();
    let room = (fc.demandAll || fc.demand) * 0.6 - SE.aifLeaseIncome() - A.offers.reduce((a, o) => a + o.n * o.rate, 0);   // labs rent at most 60% of our market share
    if (room <= 0) return;
    SE.AI_TENANTS.filter(t => y >= t[1]).forEach(t => {
      if (A.offers.length >= 4 || A.offers.some(o => o.lab === t[0]) || A.leases.some(l => l.lab === t[0] && l.end > S.day && S.day - l.start < 180) || rnd() > 0.3) return;
      const r = own[0], free = SE.aifFreeRacks(r.id) - A.offers.filter(o => o.id === r.id).reduce((a, o) => a + o.n, 0); if (free < 1) return;
      const term = SE.RENT_TERMS[Math.floor(rnd() * 3)], e = SE.aifRackEcon(r, A.own[r.id] || 1); if (e.rev <= 0) return;
      const rate = Math.round(e.rev * term[1] * (0.95 + rnd() * 0.1)), budget = market * t[2] * 0.3;
      const n = Math.min(Math.ceil(free * (0.15 + rnd() * 0.3)), Math.floor(Math.min(budget, room) / rate)); if (n < 1) return;
      room -= n * rate;
      A.offers.push({ lab: t[0], logo: t[3], id: r.id, n, months: term[0], rate, d: S.day });
      SE.news('🤝 OFFER: ' + t[0] + ' wants to rent ' + n.toLocaleString('en-US') + ' × ' + r.name + ' for ' + term[0] + ' months at ' + fmt$(rate) + ' per rack a month (' + fmt$(rate * n * term[0]) + ' in total).', 'info');
    });
  };
  SE.aifRentAccept = function (i, who, why) {
    const S = SE.S, A = st(), o = A.offers[i]; if (!o) return 'That offer has gone.';
    if (SE.aifFreeRacks(o.id) < o.n) return 'Only ' + SE.aifFreeRacks(o.id) + ' of those racks are free.';
    A.leases.push({ lab: o.lab, id: o.id, n: o.n, rate: o.rate, months: o.months, start: S.day, end: S.day + Math.round(o.months * 30.44) });
    A.offers.splice(i, 1);
    const r = SE.aifRack(o.id), t = 'Rent ' + o.n.toLocaleString('en-US') + ' × ' + r.name + ' to ' + o.lab + ' for ' + o.months + ' months';
    A.rentLog.unshift({ d: S.day, who: who || 'You', t, total: o.rate * o.n * o.months }); if (A.rentLog.length > 40) A.rentLog.length = 40;
    if (who) { const C = SE.aifCeo(); C.log.unshift({ d: S.day, who, role: 'ceo', t, r: why || '', cost: 0 }); if (C.log.length > 40) C.log.length = 40; S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who, role: 'ceo', t: 'AI factory: ' + t, r: why || '' }); if (S.execLog.length > 60) S.execLog.length = 60; }
    SE.news('🤝 SIGNED: ' + o.lab + ' rents ' + o.n.toLocaleString('en-US') + ' × ' + r.name + ' for ' + o.months + ' months: ' + fmt$(o.rate * o.n) + ' a month, ' + fmt$(o.rate * o.n * o.months) + ' in total.', 'good');
    return '';
  };
  SE.aifRentDecline = function (i) { const A = st(); if (!A.offers[i]) return 'That offer has gone.'; A.offers.splice(i, 1); return ''; };
  // the CEO's view of each open offer
  SE.aifRentCeoView = (o) => {
    const v = SE.aifRentValue(o);
    return { take: v.better, why: v.tokenPerRack <= 0 ? 'Those racks would sit idle: we already make more tokens than customers buy, so any rent is extra money (' + fmt$(o.rate * o.n * o.months) + ' over ' + o.months + ' months).' : v.better ? 'The rent is locked at ' + fmt$(o.rate) + ' per rack a month. Selling tokens, a rack earns ' + fmt$(v.e.rev) + ' today but the price falls as new racks arrive, about ' + fmt$(v.tokenPerRack) + ' a month on average over ' + o.months + ' months. Renting is worth about ' + fmt$(v.gain) + ' more.' : 'Selling tokens with these racks earns about ' + fmt$(v.tokenPerRack) + ' a month on average over ' + o.months + ' months, more than the ' + fmt$(o.rate) + ' rent offered. Keep them.' };
  };

  // monthly: offers arrive; a CEO with power to act accepts the good ones
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    const r = prevAfter ? prevAfter.apply(this, arguments) : undefined;
    const S = SE.S; if (!S || !SE.aifOpen || !SE.aifOpen()) return r;
    SE.aifRentMonth();
    const ceo = S.execs && S.execs.ceo;
    if (ceo && ceo.power === 'act' && SE.aifCeo().on) {
      for (let i = st().offers.length - 1; i >= 0; i--) { const o = st().offers[i], v = SE.aifRentCeoView(o); if (v.take) SE.aifRentAccept(i, ceo.name, v.why); }
    }
    return r;
  };
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice(), S = SE.S; if (!S || !S.execs || !S.execs.ceo || S.execs.ceo.power === 'act' || !S.aif || !S.aif.offers) return out;
    S.aif.offers.forEach((o, i) => { const v = SE.aifRentCeoView(o); if (v.take) out.push({ role: 'ceo', pri: 73, title: 'Rent ' + o.n.toLocaleString('en-US') + ' racks to ' + o.lab + ' for ' + o.months + ' months', reason: v.why, act: { t: 'aifrent', i }, within: true }); });
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (a && a.act && a.act.t === 'aifrent') { SE.advV = (SE.advV || 0) + 1; const o = SE.S.aif.offers[a.act.i]; return o ? SE.aifRentAccept(a.act.i, SE.S.execs.ceo.name, SE.aifRentCeoView(o).why) : 'That offer has gone.'; }
    return baseDo(a);
  };
})(window.SE);
