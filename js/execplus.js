/* ============================================================================
 * SILICON EMPIRE - wiser executives & brand (DOM-free, loaded after prodcfg.js)
 *  - CMO prices for value, not for the cheapest possible price: dumping a product far below
 *    the market price hurts the brand, so the price search counts that cost.
 *  - CMO marketing and brand-campaign budgets scale with revenue (not capped at $20k).
 *  - Brand rating = sales history + marketing + product QUALITY + fair PRICES (+ news).
 *  - CEO invests in other industries: starts subsidiaries in open markets with the best
 *    expected return and funds growing ones (backward/forward integration, diversification).
 *  - SE.whyShare(): plain-language reasons behind market shares (for the pie charts).
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, fmt$ = SE.fmt$;
  const lastRev = () => { const h = SE.S.hist[SE.S.hist.length - 1]; return h ? h.rev || 0 : 0; };

  /* ------------------------------------------------------------ marketing that scales with the company */
  SE.marketingMult = function () {
    const S = SE.S; if (!S.execs) return 1;
    const cmo = SE.execSkill('cmo', 'mkt'), spend = S.mktSpend || 0, scale = Math.max(4000 * SE.infl(), lastRev() * 0.02);
    const adv = 0.25 * (1 - Math.exp(-spend / scale)) * (cmo ? 0.6 + cmo / 150 : 0.5);
    return (1 + cmo / 300) * (1 + adv) * (S.focus === 'sales' ? 1.08 : 1);
  };
  // brand target: sales history + marketing share of revenue + product quality vs rivals + fair pricing
  SE.brandParts = function () {
    const S = SE.S, o = SE.ops(), rev = lastRev(), ps = SE.prods();
    const history = 5 + 9 * Math.log10(1 + (o.cumRev || 0) / 1e5);
    const mshare = rev > 0 ? (S.mktSpend || 0) / rev : 0, marketing = 22 * (1 - Math.exp(-mshare / 0.025)) * (0.7 + SE.execSkill('cmo', 'mkt') / 300);
    const rels = ps.map(p => Math.min(1.3, p.d.score / SE.rivalTop(p.type))).concat(S.production ? [Math.min(1.3, SE.myScore() / Math.max(1, ...SE.rivalsNow().map(r => SE.rivalScore(r)), 1))] : []);
    const q = rels.length ? rels.reduce((a, x) => a + x, 0) / rels.length : 0.5, quality = 26 * (q - 0.5);
    const ratios = ps.map(p => p.price / SE.ptype(p.type).price), pr = ratios.length ? ratios.reduce((a, x) => a + x, 0) / ratios.length : 1;
    const price = pr < 0.55 ? -40 * (0.55 - pr) : pr > 1.6 ? -12 * (pr - 1.6) : 0;
    const share = 18 * ((S.hist[S.hist.length - 1] || {}).share || 0);
    return { history, marketing, quality, price, share, total: clamp(history + marketing + quality + price + share, 3, 99) };
  };
  // replace the monthly brand step in ops.js: run after it and move toward the richer target
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { if (prevAfter) prevAfter(); const o = SE.S.ops; if (!o) return; const b = SE.brandParts(); o.brand = clamp(o.brand + (b.total - o.brand) * 0.08, 1, 99); };

  /* ------------------------------------------------------------ CMO: value pricing for product lines */
  SE.prodBestPrice = function (p) {
    const t = SE.ptype(p.type), uc = SE.prodUnitCost(p); let best = { p: p.price, g: -1e18, v: -1e18 };
    for (let k = 0.3; k <= 3.001; k += 0.05) {
      const pr = Math.max(uc * 1.05, Math.round(t.price * k * 100) / 100), s = SE.prodSales(p, pr);
      const brandCost = Math.max(0, 0.55 - pr / t.price) * s.rev * 0.8;   // dumping prices damages the brand (future sales)
      const v = s.gross - brandCost; if (v > best.v) best = { p: pr, g: s.gross, units: s.units, v };
    }
    return best;
  };

  /* ------------------------------------------------------------ advice: brand campaigns + diversification */
  function plusAdvice() {
    const S = SE.S, out = [], rev = lastRev(), reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 3; if (!S.execs || !S.ops) return out;
    // CMO: brand campaign sized to revenue
    if (rev > 0) {
      const b = SE.brandParts(), rivals = SE.ratings('main').filter(r => !r.me), rb = rivals.length ? rivals.reduce((a, r) => a + r.brand, 0) / rivals.length : 60, now = S.mktSpend || 0;
      const want = Math.round(rev * (SE.S.ops.brand < rb ? 0.04 : 0.02) / 1000) * 1000;
      if (Math.abs(want - now) > Math.max(2000, now * 0.25)) out.push({ role: 'cmo', pri: 66, title: (want > now ? 'Raise' : 'Trim') + ' marketing & brand budget to ' + fmt$(want) + '/mo (now ' + fmt$(now) + ')', reason: 'Our brand is ' + Math.round(S.ops.brand) + ' vs rivals\' ' + Math.round(rb) + '. Brand campaigns of about ' + (SE.S.ops.brand < rb ? 4 : 2) + '% of revenue keep it growing; brand raises every product\'s rating and lets us charge fair prices. Today: quality adds ' + Math.round(b.quality) + ', pricing ' + Math.round(b.price) + ', marketing ' + Math.round(b.marketing) + ' points.', cost: 0, act: { t: 'mkt', v: want } });
    }
    // CMO: stop selling far below the market price (it destroys the brand)
    SE.prods().forEach(p => { const t = SE.ptype(p.type); if (p.price >= t.price * 0.55) return; const bp = SE.prodBestPrice(p); if (bp.p > p.price * 1.08) out.push({ role: 'cmo', pri: 75, title: 'Stop price dumping: ' + p.name + ' at ' + fmt$(bp.p) + ' (now ' + fmt$(p.price) + ')', reason: 'We sell at ' + Math.round(p.price / t.price * 100) + '% of the typical ' + t.name.toLowerCase() + ' price (' + fmt$(t.price) + '). Dumping makes customers see us as a cheap brand and lowers every product rating. A value price of ' + fmt$(bp.p) + ' still sells about ' + Math.round(bp.units).toLocaleString() + ' a month.', cost: 0, act: { t: 'pprice', id: p.id, v: bp.p } }); });
    // CEO: diversify into an industry we are not in yet
    const open = (SE.allSegsToStart ? SE.allSegsToStart() : []).map(s => ({ s, ret: SE.segMarket(s) * 0.06 * (1 - s.cogs) - s.fix * SE.infl(), cap: SE.minSubCapital(s) * 4 })).filter(x => x.ret > 0).sort((a, b) => b.ret / b.cap - a.ret / a.cap);
    if (open.length && S.cash - reserve > open[0].cap * 3) { const x = open[0]; out.push({ role: 'ceo', pri: 63, title: 'Invest in a new industry: ' + x.s.icon + ' ' + x.s.name, reason: 'We have spare cash. ' + x.s.name + ' is a ' + fmt$(SE.segMarket(x.s)) + '/month world market with about ' + Math.round((1 - x.s.cogs) * 100) + '% gross margin, and it helps us: ' + x.s.synTxt + '. Starting capital ' + fmt$(x.cap) + '.', cost: x.cap, act: { t: 'csub', seg: x.s.id, cap: x.cap } }); }
    // CEO: fund a profitable subsidiary that is out of capacity
    SE.subs().forEach(sub => { const l = sub.hist[sub.hist.length - 1] || {}; if (l.util > 0.93 && sub.lvl < 10 && l.net > 0 && sub.cash < SE.lvlCost(sub)) { const amt = Math.round(SE.lvlCost(sub) * 1.2 / 1000) * 1000; out.push({ role: 'ceo', pri: 61, title: 'Fund ' + sub.name + ' to expand (' + fmt$(amt) + ')', reason: sub.name + ' is sold out (' + Math.round(l.util * 100) + '% capacity) and profitable (' + fmt$(l.net) + '/month) but cannot pay for the next capacity level itself.', cost: amt, act: { t: 'cinj', id: sub.id, v: amt } }); } });
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = !a.cost || a.cost <= Math.max(0, S.cash - reserve); });
    return out;
  }
  SE.plusAdvice = plusAdvice;
  const baseAdvice = SE.advice; SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().filter(a => !(a.act && a.act.t === 'mkt')).concat(plusAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (a && a.act && a.act.t === 'csub') { SE.advV++; const name = SE.randomSubName(a.act.seg); return SE.newSub(name, a.act.seg, a.act.cap); }
    if (a && a.act && a.act.t === 'cinj') { SE.advV++; const w = SE.subInject(a.act.id, a.act.v); if (!w) SE.subUpgrade(a.act.id); return w; }
    return baseDo(a);
  };

  /* ------------------------------------------------------------ why does a market split the way it does? */
  SE.whyShare = function (rows) {
    const me = rows.find(r => r.me), top = rows[0]; if (!top) return [];
    const why = [];
    if (!me) return ['You do not sell in this market yet.'];
    if (me === top) why.push('You lead this market: your overall rating ' + me.overall + ' is the best.');
    else why.push(top.maker + ' leads with an overall rating of ' + top.overall + ' vs your ' + me.overall + '.');
    const d = (k, name, tip) => { const diff = me[k] - (me === top ? (rows[1] || top)[k] : top[k]); const other = me === top ? (rows[1] || top) : top; if (Math.abs(diff) >= 8) why.push((diff > 0 ? '✔ ' : '✘ ') + name + ': you ' + me[k] + ' vs ' + other.maker + ' ' + other[k] + '. ' + (diff > 0 ? '' : tip)); };
    d('quality', 'Quality', 'Research faster technology and release a new generation.');
    d('brand', 'Brand', 'Spend on marketing / brand campaigns and keep quality high; avoid dumping prices.');
    d('priceR', 'Price rating', 'Lower the price (but not far below the market, which hurts the brand).');
    why.push('Customers weigh quality 45%, price 30% and brand 25% (Capitalism Lab style).');
    return why;
  };
})(window.SE);
