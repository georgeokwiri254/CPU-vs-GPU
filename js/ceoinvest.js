/* ============================================================================
 * SILICON EMPIRE - CEO stock-market investing (DOM-free, loaded after subs.js)
 *  You give the CEO permission and choose what share of the company's cash
 *  (cash + shares already held) should be invested. Every month the CEO rebalances:
 *  picks the most promising listed chip companies, spreads the money over them,
 *  sells what no longer looks good, and always keeps 3 months of costs in cash.
 *  A better CEO (finance skill) reads the market better. Prices are SIM.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, clamp = SE.clamp;
  // picks 0 = no limit: every listed company with a positive outlook
  SE.ceoInv = () => { const S = SE.S, I = S.ceoInv || (S.ceoInv = { on: false, pct: 20, maxPer: 35, picks: 0, log: [], lastDay: -1 }); if (I.picksV !== 2) { if (I.picks >= 8) I.picks = 0; I.picksV = 2; } return I; };

  // the CEO's view of a stock: long-run growth + recent trend, judged with more noise if finance skill is low
  SE.stockView = function (c) {
    const S = SE.S, st = S.stocks[c.id], ceo = S.execs && S.execs.ceo, fin = ceo ? SE.execSkill('ceo', 'fin') : 0;
    const h = st.h || [], n = h.length, mom = n >= 13 ? h[n - 1] / h[n - 13] - 1 : 0;      // last ~3 months (weekly prices)
    // a stable per-month "opinion" error: bigger for weak finance skill (seeded from day + id so it does not flicker)
    let hash = 0; const key = c.id + Math.floor(S.day / 91);   // opinion revised each quarter for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
    const noise = ((hash % 1000) / 1000) * (1 - Math.min(1, fin / 100)) * 0.12;
    const exp = c.grow + 0.06 * mom + noise;
    return { exp, mom, risk: c.vol, score: exp / Math.max(0.1, c.vol) };
  };
  SE.ceoInvPlan = function () {
    const S = SE.S, I = SE.ceoInv(), pv = SE.portfolioValue(), reserve = SE.fixedMonthly() * 3;
    const total = S.cash + pv, investable = Math.max(0, S.cash - reserve) + pv;
    const target = Math.min(total * I.pct / 100, investable);
    const list = SE.COMPANIES.filter(c => S.stocks[c.id].px).map(c => { const v = Object.assign({ c }, SE.stockView(c)); if (S.stocks[c.id].sh) v.score *= 1.4;   /* prefer what we already hold: fewer fees */ return v; }).filter(x => x.exp > 0).sort((a, b) => b.score - a.score).slice(0, I.picks > 0 ? I.picks : Infinity);
    const wsum = list.reduce((a, x) => a + x.score, 0) || 1;
    let want = list.map(x => ({ id: x.c.id, name: x.c.name, w: Math.min(I.maxPer / 100, x.score / wsum), x }));
    const ws = want.reduce((a, x) => a + x.w, 0) || 1; want.forEach(x => x.w /= ws);   // normalise after the cap
    want.forEach(x => x.amt = target * x.w);
    return { pv, total, reserve, target, want };
  };
  // one rebalance: returns a list of trades made
  SE.ceoRebalance = function (manual) {
    const S = SE.S, I = SE.ceoInv(), ceo = S.execs && S.execs.ceo; if (!ceo) return 'Hire a CEO first.';
    if (!I.on && !manual) return '';
    const plan = SE.ceoInvPlan(), minTrade = Math.max(500 * SE.infl(), plan.target * 0.03), done = [];
    const wantMap = {}; plan.want.forEach(w => wantMap[w.id] = w.amt);
    // sell first (frees cash): anything not wanted, or held well above its target
    SE.COMPANIES.forEach(c => { const st = S.stocks[c.id]; if (!st.sh || !st.px) return;
      const have = st.sh * st.px, w = wantMap[c.id] || 0, excess = have - w;
      if (excess > minTrade && (w === 0 || excess > w * 0.3)) { const n = w === 0 ? st.sh : Math.floor(excess / st.px); if (n > 0 && !SE.trade(c.id, -n)) done.push(['Sold', c.name, n, n * st.px]); } });
    // then buy what is under target, keeping the cash reserve
    plan.want.forEach(w => { const st = S.stocks[w.id], have = st.sh * st.px, gap = w.amt - have; if (gap < minTrade || (have > 0 && gap < w.amt * 0.3)) return;
      const room = Math.max(0, S.cash - plan.reserve) / 1.01, amt = Math.min(gap, room), n = Math.floor(amt / st.px);
      if (n > 0 && !SE.trade(w.id, n)) done.push(['Bought', w.name, n, n * st.px]); });
    I.lastDay = S.day;
    const txt = done.length ? done.map(d => d[0] + ' ' + d[2].toLocaleString() + ' ' + d[1] + ' (' + fmt$(d[3]) + ')').join('; ') : 'No trades needed: the portfolio is on target.';
    I.log.unshift({ d: S.day, t: txt, pv: SE.portfolioValue(), target: plan.target, n: done.length }); if (I.log.length > 60) I.log.length = 60;
    if (done.length) {
      const why = 'target ' + I.pct + '% of cash invested = ' + fmt$(plan.target) + '; picks: ' + plan.want.map(w => w.name + ' (' + Math.round(w.w * 100) + '%)').join(', ');
      S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: ceo.name, role: 'ceo', t: 'Stock market: ' + txt, r: why }); if (S.execLog.length > 60) S.execLog.length = 60;
      SE.news('CEO ' + ceo.name + ' acted: stock market - ' + txt, 'market');
    }
    return '';
  };
  SE.ceoInvSet = function (k, v) { const I = SE.ceoInv(); if (k === 'on') I.on = !!v; if (k === 'pct') I.pct = clamp(Math.round(+v || 0), 0, 90); if (k === 'maxPer') I.maxPer = clamp(Math.round(+v || 0), 2, 100); if (k === 'picks') I.picks = clamp(Math.round(+v || 0), 0, 999); };
  // monthly: after the month closes
  const prev = SE.afterMonth;
  SE.afterMonth = function () { if (prev) prev(); const S = SE.S; if (S.execs && S.execs.ceo && SE.ceoInv().on) SE.ceoRebalance(false); };
})(window.SE);

/* ---------------------------------------------------------------- CEO hiring power
 * With permission, the CEO checks the team every week and hires the best-value engineer from the talent pool
 * when the team is below the headcount you set and RP or free engineers are the bottleneck, as long as the hire
 * keeps at least the cash reserve (3 months of costs + the new salary for 6 months). */
(function (SE) {
  const fmt$ = SE.fmt$;
  SE.ceoHire = () => { const S = SE.S; return S.ceoHireCfg || (S.ceoHireCfg = { on: false, max: Math.max(6, (S.staff || []).length + 3), minSkill: 50 }); };
  SE.ceoHireSet = function (k, v) { const H = SE.ceoHire(); if (k === 'on') H.on = !!v; if (k === 'max') H.max = SE.clamp(Math.round(+v || 0), 1, 200); if (k === 'minSkill') H.minSkill = SE.clamp(Math.round(+v || 0), 0, 99); };
  // why the CEO would (not) hire right now
  SE.ceoHireCheck = function () {
    const S = SE.S, H = SE.ceoHire(), ceo = S.execs && S.execs.ceo; if (!ceo) return { ok: false, why: 'No CEO.' };
    if (S.staff.length >= H.max) return { ok: false, why: 'Team is at the headcount limit you set (' + H.max + ').' };
    const c = S.pool.filter(e => e.skill >= H.minSkill).sort((a, b) => SE.engRP(b) / b.salary - SE.engRP(a) / a.salary)[0];
    if (!c) return { ok: false, why: 'Nobody in the talent pool meets the minimum skill (' + H.minSkill + ').' };
    const open = SE.RESEARCH.filter(r => ['open', 'failed'].includes(S.research[r.id].state)), blocked = open.map(r => SE.canStart(r.id, 1));
    const need = SE.freeEngineers() < 1 || blocked.some(w => /RP|engineer/.test(w)) || S.active.length < SE.labLevel().slots && open.length > S.active.length;
    if (!need) return { ok: false, why: 'No bottleneck: engineers are free and research is not waiting for RP.' };
    const reserve = SE.fixedMonthly() * 3 + c.salary * 6 + SE.hireCost(c);
    if (S.cash < reserve) return { ok: false, why: 'Cash too low to afford ' + c.name + ' safely (needs ' + fmt$(reserve) + ').' };
    return { ok: true, c, why: 'Hiring ' + c.name + ' (' + SE.SPECS[c.spec] + ', skill ' + c.skill + ', ' + fmt$(c.salary) + '/mo): ' + (SE.freeEngineers() < 1 ? 'every engineer is busy' : 'research is waiting for RP') + '.' };
  };
  const prev = SE.dailyPeople;
  SE.dailyPeople = function () {
    if (prev) prev();
    const S = SE.S; if (!S.execs || !S.execs.ceo || S.day % 7 !== 3 || !SE.ceoHire().on) return;
    const chk = SE.ceoHireCheck(); if (!chk.ok) return;
    const ceo = S.execs.ceo; SE.actor = { who: ceo.name, role: 'ceo' }; const why = SE.hire(chk.c.id); SE.actor = null; if (why) return;
    ceo.acts = (ceo.acts || 0) + 1;
    S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: ceo.name, role: 'ceo', t: 'Hired ' + chk.c.name, r: chk.why }); if (S.execLog.length > 60) S.execLog.length = 60;
    SE.news('CEO ' + ceo.name + ' acted: hired ' + chk.c.name + ' (' + SE.SPECS[chk.c.spec] + ', skill ' + chk.c.skill + ').', 'good');
  };
})(window.SE);
