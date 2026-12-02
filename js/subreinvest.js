/* ============================================================================
 * SILICON EMPIRE - subsidiary CEOs reinvest their own money (DOM-free)
 *  A subsidiary is its own company: its CEO keeps the profit and reinvests it. It never
 *  sends dividends up on its own (only YOU can call a dividend from its card).
 *  Every month, a CEO with "expands on own" power:
 *    1. keeps a safety reserve of 6 months of fixed costs
 *    2. EXPANDS capacity as soon as it is 85% used (not only when sold out), up to 2
 *       levels a month, if the money above the reserve pays for it
 *    3. raises the R&D budget with the spare money: 10% of sales, or 20% when it is rich
 *    4. funds an extra TECHNOLOGY PROGRAMME from the spare money (up to +1 quality point a
 *       month, costlier as quality approaches 100) - booked as R&D in its own accounts
 *  Better tech -> more market share -> more sales -> more to reinvest.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp;
  const qCost = (sub) => { const s = SE.seg(sub.seg); return 2500 * SE.infl() * Math.sqrt(s.m0 / 300000) / (0.6 + sub.ceo.skill / 150) * (1 + Math.pow(sub.quality / 70, 3)); };
  SE.subReserve = (sub) => { const l = sub.hist[sub.hist.length - 1] || {}; return Math.max(5000 * SE.infl(), (l.fixed || 0) * 6); };
  SE.subSpare = (sub) => sub.cash - SE.subReserve(sub) - (sub.lvl < 10 ? SE.lvlCost(sub) : 0);
  function expand(sub) {
    for (let k = 0; k < 2; k++) {
      const l = sub.hist[sub.hist.length - 1] || {};
      if (!(l.util > 0.85 && sub.lvl < 10 && sub.cash - SE.lvlCost(sub) > SE.subReserve(sub))) break;
      if (SE.subUpgrade(sub.id)) break;
      sub.reinvested = (sub.reinvested || 0) + 0;      // capex is already in its accounts
    }
  }
  const baseMonth = SE.subsMonth;
  SE.subsMonth = function () {
    const S = SE.S, subs = (S && S.subs) || [], plan = new Map();
    subs.forEach(sub => {
      if (sub.power !== 'act') return;
      expand(sub);                                          // expansion first: it is the best use of money
      const l = sub.hist[sub.hist.length - 1] || {}, spare = SE.subSpare(sub), rev = l.rev || 0;
      let policy = spare <= 0 ? Math.min(sub.rndPct, 5) : spare > rev * 6 ? 20 : 10;
      if (sub.quality >= 99 && rev > 0) policy = Math.min(policy, Math.max(2, Math.ceil(0.4 * qCost(sub) / (1 + Math.pow(sub.quality / 70, 3)) / rev * 100 * 1.3)));   // at the top: only upkeep (quality fades 0.35/mo)
      let extraPct = 0;
      if (spare > 0 && sub.quality < 98 && rev > 0) {
        const spend = Math.min(spare * 0.1, qCost(sub));     // at most about +1 quality point a month
        extraPct = Math.min(60, spend / rev * 100);
      }
      plan.set(sub, policy); sub.rndPct = policy + extraPct; sub.techProg = extraPct > 0 ? 1 : 0;
    });
    baseMonth();
    plan.forEach((policy, sub) => { const h = sub.hist[sub.hist.length - 1]; if (h && sub.techProg) { const extra = h.rev * (sub.rndPct - policy) / 100; h.tech = extra; sub.reinvested = (sub.reinvested || 0) + extra; } sub.rndPct = policy; });
    subs.forEach(sub => { if (sub.power === 'act') expand(sub); });
  };
})(window.SE);
