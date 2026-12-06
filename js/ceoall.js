/* ============================================================================
 * SILICON EMPIRE - 👔 CEO strategic programmes (DOM-free; after aifrent.js, also in headless_test).
 *  Areas no other executive covered. Monthly (afterMonth), when S.ceoAll.on and the CEO can act:
 *   0. Rush (pay to finish) strategic projects that are over a year behind real history.
 *   1. Strategic research the CTO never picks (it only ranks by chip score / margin):
 *      AI-chip features rivals already ship (they cost demand) first, then post-quantum
 *      cryptography, then Ecosystem / AI factory / training / Quantum projects, oldest first.
 *   2. ⚛️ Quantum cloud: build systems while customers wait (payback <= 36 months),
 *      shut down idle systems.
 *   3. 🧩 Ecosystem partners: sign every open partner that costs <= 2% of spare cash.
 *  Budget: S.ceoAll.pct of spare cash per month. Without act power the plan is CEO advice.
 *  Every step is logged with its numbers (S.ceoAll.log + S.execLog -> 🧠 Decisions).
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v)), done = (id) => !!(SE.S.research[id] && SE.S.research[id].state === 'done');
  SE.CEO_Q_PAYBACK = 36;
  SE.ceoAll = function () { const S = SE.S; if (!S.ceoAll) S.ceoAll = { on: true, pct: 0.1, log: [] }; S.ceoAll.log = S.ceoAll.log || []; return S.ceoAll; };
  const STRAT = (r) => SE.NONGEN_CATS && SE.NONGEN_CATS[r.cat];

  SE.ceoAllPlan = function () {
    const S = SE.S, out = []; if (!S) return out;
    let budget = SE.spareCash() * SE.ceoAll().pct, slots = 6;
    // 0. rush overdue strategic projects already running (real history had them more than a year ago)
    const y = SE.yearFrac();
    S.active.forEach(a => { const r = SE.RESEARCH.find(x => x.id === a.id); if (!r || !STRAT(r) || r.year > y - 1) return; const c = SE.rushCost(a); if (c > budget || SE.finishCheck(a)) return;
      out.push({ k: 'rush', id: r.id, cost: c, title: 'Rush: ' + r.name, why: 'Rivals have had this since ' + r.year + ' (' + Math.floor(y - r.year) + ' years ago). Paying ' + fmt$(c) + ' to finish it now ends the wait instead of losing more months.' }); budget -= c; });
    // 1. strategic research
    const missing = new Set([].concat(SE.ecoMissing ? SE.ecoMissing('tpu') : [], SE.ecoMissing ? SE.ecoMissing('gpu') : []));
    const qSoon = SE.qc && !(SE.qc().pqc) && (SE.qRivalUseful ? SE.qRivalUseful() >= 1000 : false);
    const open = SE.RESEARCH.filter(r => STRAT(r) && S.research[r.id] && ['open', 'failed'].includes(S.research[r.id].state) && !S.active.some(a => a.id === r.id));
    const rank = (r) => (missing.has(r.id) ? 0 : r.id === 'q_pqc' && qSoon ? 1 : r.id === 'q_pqc' ? 2 : r.cat === 'Ecosystem' ? 3 : 4) * 10000 + r.year;
    open.sort((a, b) => rank(a) - rank(b)).forEach(r => {
      if (slots <= 0) return; const q = SE.quote(r.id, 1); if (q.cost > budget) return;
      const why = SE.canStart(r.id, 1); if (why) return;
      const reason = missing.has(r.id) ? 'Rivals have shipped this since ' + r.year + ' and our AI chips lose demand without it.' : r.id === 'q_pqc' ? 'Post-quantum cryptography protects our chips\' customers on "Q-Day", when a quantum computer can break today\'s encryption' + (qSoon ? ' (rival quantum computers are getting close).' : '.') : r.cat === 'Quantum' ? 'Next step of our quantum programme: better qubits mean a better quantum cloud.' : r.cat === 'Ecosystem' ? 'Software and developers are our moat: ' + r.gain : r.gain;
      out.push({ k: 'research', id: r.id, cost: q.cost, title: 'Research: ' + r.name, why: reason + ' Costs ' + fmt$(q.cost) + ', ' + Math.round(q.p * 100) + '% success.' });
      budget -= q.cost; slots--;
    });
    // 2. quantum cloud systems
    const Q = SE.qc && SE.qc();
    if (Q && Q.cloud) {
      const f = SE.qForecast(), cap1 = SE.qSystemCap(), cost = SE.qSystemCost(), net = cap1 * 0.7 - SE.qSystemUpkeep(), pay = net > 0 ? cost / net : Infinity;
      if (f.demand > f.cap * 1.02 && pay <= SE.CEO_Q_PAYBACK) {
        const n = Math.min(Math.ceil((f.demand - f.cap) / cap1), Math.floor(budget / cost));
        if (n >= 1) { out.push({ k: 'qbuild', n, cost: n * cost, title: 'Build ' + n + ' quantum system' + (n > 1 ? 's' : ''), why: 'Quantum-cloud customers want ' + fmt$(f.demand) + ' a month and our ' + Q.systems + ' system(s) can serve ' + fmt$(f.cap) + '. Each system costs ' + fmt$(cost) + ' and keeps about ' + fmt$(net) + ' a month after running costs: it pays back in ' + pay.toFixed(1) + ' months (limit ' + SE.CEO_Q_PAYBACK + ').' }); budget -= n * cost; }
      } else if (f.demand > f.cap * 1.02 && isFinite(pay)) out.push({ k: 'note', title: 'Quantum: wait', why: 'A new system would take ' + pay.toFixed(0) + ' months to pay back (limit ' + SE.CEO_Q_PAYBACK + '). Better qubits (quantum research) make each system earn more.' });
      const idle = Q.systems > 1 ? Math.floor((f.cap - f.demand) / cap1) : 0;
      if (idle >= 1 && f.cap > f.demand * 1.3) out.push({ k: 'qretire', n: Math.min(idle, Q.systems - 1), title: 'Shut down ' + Math.min(idle, Q.systems - 1) + ' idle quantum system(s)', why: 'We can serve ' + fmt$(f.cap) + ' a month but customers only want ' + fmt$(f.demand) + '. Each idle system still costs ' + fmt$(SE.qSystemUpkeep()) + ' a month in helium, power and cryogenic engineers.' });
    }
    // 3. ecosystem partners
    if (SE.PARTNERS && SE.ecoOpen && SE.ecoOpen()) SE.PARTNERS.forEach(p => {
      if (SE.partnerHas(p.id) || !SE.partnerOpen(p)) return; const c = SE.partnerCost(p);
      if (c > SE.spareCash() * 0.02 || c > budget) return;
      out.push({ k: 'partner', id: p.id, cost: c, title: 'Sign ' + p.name, why: p.what + ' One-off cost ' + fmt$(c) + ' (under 2% of our spare cash).' }); budget -= c;
    });
    return out;
  };

  SE.ceoAllRun = function (who) {
    const S = SE.S, C = SE.ceoAll(), did = [];
    // repair: a project marked active but missing from S.active can never finish; reopen it (root cause not found yet)
    Object.keys(S.research).forEach(id => { const st = S.research[id]; if (st.state === 'active' && !S.active.some(x => x.id === id)) st.state = 'open'; });
    SE.ceoAllPlan().forEach(p => {
      let w = '';
      if (p.k === 'research') { SE.actor = { who, role: 'ceo' }; w = SE.startResearch(p.id, 1); SE.actor = null; }
      else if (p.k === 'rush') w = SE.finishNow(p.id);
      else if (p.k === 'qbuild') w = SE.qBuild(p.n);
      else if (p.k === 'qretire') { for (let i = 0; i < p.n && !w; i++) w = SE.qRetire(); }
      else if (p.k === 'partner') w = SE.signPartner(p.id);
      else return;
      if (w) return;
      did.push(p);
      C.log.unshift({ d: S.day, who, t: p.title, r: p.why }); if (C.log.length > 50) C.log.length = 50;
      S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who, role: 'ceo', t: p.title, r: p.why }); if (S.execLog.length > 60) S.execLog.length = 60;
    });
    if (did.length) SE.news('👔 CEO ' + who + ': ' + did.map(p => p.title).join('; ') + '.', 'info');
    return did;
  };
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    const r = prevAfter ? prevAfter.apply(this, arguments) : undefined;
    const S = SE.S, ceo = S && S.execs && S.execs.ceo;
    if (ceo && ceo.power === 'act' && SE.ceoAll().on) SE.ceoAllRun(ceo.name);
    return r;
  };
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice(), S = SE.S; if (!S || !S.execs || !S.execs.ceo || S.execs.ceo.power === 'act' || !SE.ceoAll().on) return out;
    const plan = SE.ceoAllPlan().filter(p => p.k !== 'note'); if (!plan.length) return out;
    out.push({ role: 'ceo', pri: 71, title: 'Strategy: ' + plan.slice(0, 3).map(p => p.title).join('; ') + (plan.length > 3 ? ' (+' + (plan.length - 3) + ' more)' : ''), reason: plan.map(p => p.why).join(' '), act: { t: 'ceoall' }, cost: plan.reduce((a, p) => a + (p.cost || 0), 0), within: true });
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (a && a.act && a.act.t === 'ceoall') { SE.advV = (SE.advV || 0) + 1; const d = SE.ceoAllRun(SE.S.execs.ceo ? SE.S.execs.ceo.name : 'CEO'); return d.length ? '' : 'Nothing to do right now.'; }
    return baseDo(a);
  };
  SE.setCeoAll = function (k, v) { const C = SE.ceoAll(); if (k === 'on') C.on = !!v; if (k === 'pct') C.pct = Math.max(0.01, Math.min(1, +v)); return ''; };
})(window.SE);
