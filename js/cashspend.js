/* ============================================================================
 * SILICON EMPIRE - executives spend from CASH by NEED (not as a share of revenue)
 *  Real companies fund catch-up and brand pushes from the balance sheet: Intel spent cash
 *  reserves on Intel Inside (1991) and on crash projects, not a fixed % of that month's sales.
 *   - CTO: funds research "Crash" (×2 money: ~35% faster, +5% success) when spare cash covers
 *     it comfortably, or always when a rival chip beats ours and we can afford it.
 *   - CMO: runs the 📣 brand fund (brandfund.js) by need: the further our brand is behind the
 *     best rival, the bigger the share of spare cash it spends. The old "2-4% of revenue"
 *     marketing rule is replaced by this.
 *   - Brand points from advertising count the money spent, not its share of revenue.
 *  Spare cash = cash − 6 months of fixed costs. Engine part DOM-free.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$;
  SE.spareCash = () => Math.max(0, SE.S.cash - (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 6);
  const behind = () => !!(SE.catchUpThreat && SE.catchUpThreat());

  /* ---------------------------------------------------------------- CTO: crash funding */
  SE.ctoFund = function (id) {
    const q2 = SE.quote(id, 2), spare = SE.spareCash();
    if (SE.canStart(id, 2)) return 1;                       // not possible at crash level (engineers, slots…)
    if (spare >= q2.cost * 6) return 2;                     // rich: speed is worth more than the money
    if (behind() && spare >= q2.cost * 2) return 2;         // a rival is ahead: buy time
    return 1;
  };

  /* ---------------------------------------------------------------- CMO: brand fund by need */
  SE.brandNeed = function () {
    const S = SE.S, me = S.ops ? S.ops.brand : 0, rivals = SE.ratings ? SE.ratings('main').filter(r => !r.me) : [];
    const top = rivals.length ? Math.max(...rivals.map(r => r.brand)) : 60, gap = top - me;
    const pct = gap > 12 ? 3 : gap > 5 ? 2 : gap > -2 ? 1 : gap > -8 ? 0.5 : 0;
    return { me, top, gap, pct };
  };

  const baseAdvice = SE.advice;
  SE.advice = function () {
    let out = baseAdvice(); const S = SE.S; if (!S || !S.execs) return out;
    // drop the revenue-sized marketing rule (execplus.js)
    out = out.filter(a => !(a.role === 'cmo' && a.act && a.act.t === 'mkt' && /marketing & brand budget/.test(a.title)));
    // CTO research: pick the funding level from spare cash / need
    out.forEach(a => {
      if (a.role !== 'cto' || !a.act || a.act.t !== 'research') return;
      const f = SE.ctoFund(a.act.id); a.act.fund = f;
      if (f === 2) { const q = SE.quote(a.act.id, 2); a.cost = q.cost; a.title += ' (crash funding)'; a.reason += ' Crash funding: ' + fmt$(q.cost) + ' from spare cash (' + fmt$(SE.spareCash()) + ') makes it about 35% faster and a bit safer' + (behind() ? ', and a rival chip is ahead of ours' : '') + '.'; }
    });
    // CMO: brand fund sized by how far behind the best rival brand we are
    const bf = SE.brandFund ? SE.brandFund() : null;
    if (bf && bf.auto !== false && S.ops) {
      const n = SE.brandNeed(), now = bf.on ? bf.pct : 0;
      if (n.pct !== now) {
        const spend = Math.round(SE.spareCash() * n.pct / 100);
        out.push({ role: 'cmo', pri: 67, title: (n.pct > now ? 'Raise' : 'Lower') + ' the brand fund to ' + (n.pct ? n.pct + '% of spare cash (' + fmt$(spend) + '/mo)' : 'off') + ' (now ' + (now ? now + '%' : 'off') + ')',
          reason: 'Our brand is ' + Math.round(n.me) + ' vs the best rival\'s ' + Math.round(n.top) + '. ' + (n.gap > 0 ? 'We are behind, so we spend more of our spare cash (' + fmt$(SE.spareCash()) + ') on campaigns.' : 'We lead, so a smaller budget defends it and the cash can go elsewhere.') + ' Budgets come from cash, not from this month\'s sales.',
          cost: 0, within: true, afford: true, act: { t: 'bfund', v: n.pct } });
      }
    }
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    const t = a && a.act;
    if (t && t.t === 'research' && t.fund === 2) { SE.advV = (SE.advV || 0) + 1; return SE.startResearch(t.id, 2); }
    if (t && t.t === 'bfund') { SE.advV = (SE.advV || 0) + 1; const f = SE.brandFund(); f.on = t.v > 0; if (t.v > 0) f.pct = t.v; return ''; }
    return baseDo(a);
  };

  /* ---------------------------------------------------------------- brand points: money spent, not % of revenue */
  const baseParts = SE.brandParts;
  if (baseParts) SE.brandParts = function () {
    const b = baseParts(), S = SE.S, spend = S.mktSpend || 0;
    const marketing = 22 * (1 - Math.exp(-spend / (400000 * (SE.infl ? SE.infl() : 1)))) * (0.7 + (SE.execSkill ? SE.execSkill('cmo', 'mkt') : 0) / 300);
    b.total = Math.max(3, Math.min(99, b.total - b.marketing + marketing)); b.marketing = marketing;
    return b;
  };
})(window.SE);
