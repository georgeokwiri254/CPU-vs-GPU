/* ============================================================================
 * SILICON EMPIRE - subsidiaries build BIGGER PLANTS as their market grows (engine + small UI)
 *  Before: one capacity level was a fixed 1971-size plant and level 10 was the top, so by the
 *  1990s every subsidiary was sold out at 100% while turning away ~90% of its customers, and the
 *  money the group treasury sent it just sat in the bank.
 *  Now: sub.scale multiplies the size of every level (capacity, fixed costs and the price of the
 *  next level all scale with it). Growing costs real money from the subsidiary's own cash:
 *  8 months of the new monthly capacity (EST capex for plants, offices, servers, tools).
 *  The plant only grows to match DEMAND: what customers want from it (its share, set by quality,
 *  brand and price, with no cap) plus 10% headroom. A CEO with "expands on own" power builds when it is 85%+ used, up to +50% a
 *  month (construction time), keeping its safety reserve. You can also build from the card.
 * ==========================================================================*/
(function (SE) {
  const CAPEX_MONTHS = 8, STEP = 1.5;
  SE.subScale = (sub) => sub.scale || 1;
  // demand in $/month = market x the share customers want x price policy
  SE.subWant = (sub) => SE.segMarket(SE.seg(sub.seg)) * sub.share * SE.SUB_PRICE[sub.price].price;
  // plant size needed to make everything customers want, +10% headroom (never smaller than the original size)
  SE.subNeedScale = function (sub) { const s = SE.seg(sub.seg); return Math.max(1, SE.subWant(sub) * 1.1 / (sub.lvl * s.cap * SE.infl())); };
  const unitCost = (sub) => { const s = SE.seg(sub.seg); return sub.lvl * s.cap * SE.infl() * ((SE.SEG_CAPEX && SE.SEG_CAPEX[s.id]) || CAPEX_MONTHS); };   // per-industry build cost (segreal.js)   // $ per +1.0 of scale
  SE.subScalePlan = function (sub) {
    const cur = SE.subScale(sub), need = SE.subNeedScale(sub), to = Math.min(need, cur * STEP);
    return { cur, need, to, cost: Math.max(0, (to - cur) * unitCost(sub)), capNow: sub.lvl * SE.seg(sub.seg).cap * SE.infl() * cur };
  };
  // cash a subsidiary can actually put to work: safety reserve + all the plants it still needs + its next level
  SE.subNeedCash = function (sub) { const cur = SE.subScale(sub), need = SE.subNeedScale(sub); return (SE.subReserve ? SE.subReserve(sub) : 0) + Math.max(0, need - cur) * unitCost(sub) + (sub.lvl < 10 ? SE.lvlCost(sub) : 0); };
  // grow the plants with the subsidiary's own cash above its reserve; returns '' or the reason it can't
  SE.subScaleUp = function (sub, quiet) {
    const p = SE.subScalePlan(sub); if (p.to <= p.cur * 1.02) return 'Its plants already match its market.';
    const budget = sub.cash - (SE.subReserve ? SE.subReserve(sub) : 0); if (budget <= 0) return sub.name + ' needs more cash above its safety reserve. Inject capital first.';
    const spend = Math.min(p.cost, budget), to = p.cur + spend / unitCost(sub);
    sub.cash -= spend; sub.capex += spend; sub.scale = to;
    const h = sub.hist[sub.hist.length - 1]; if (h) { h.capex = (h.capex || 0) + spend; h.cash = sub.cash; }
    if (!quiet || to / p.cur > 1.2) SE.news(sub.name + ' built bigger plants: capacity ×' + (to / p.cur).toFixed(2) + ' (' + SE.fmt$(spend) + ').', 'good');
    return '';
  };
  const baseMonth = SE.subsMonth;
  SE.subsMonth = function () {
    baseMonth();
    (SE.S.subs || []).forEach(sub => { const l = sub.hist[sub.hist.length - 1] || {}; if (sub.power === 'act' && (l.util || 0) > 0.85) SE.subScaleUp(sub, true); });
  };

  /* ---------------------------------------------------------------- Group card (UI only) */
  if (typeof document === 'undefined' || !window.UI) return;
  const U = window.UI, fm = (x) => U.h.fm(x);
  U.subScaleBox = function (sub) {
    const p = SE.subScalePlan(sub), want = SE.subWant(sub);
    const short = want > p.capNow * 1.02;
    return `<div class="muted" style="font-size:11.5px;margin:4px 0">🏗️ Plant size <b style="color:#fff">×${p.cur.toFixed(1)}</b> · makes up to <b class="g">${fm(p.capNow)}</b>/mo · customers want <b class="${short ? 'r' : 'a'}">${fm(want)}</b>/mo${short ? ' (sold out)' : ''}
      ${p.to > p.cur * 1.02 ? ` <button class="btn sm gold" data-act="subScale" data-id="${sub.id}" title="Paid from ${U.h.esc(sub.name)}'s own cash">Build bigger plants ×${(p.to / p.cur).toFixed(2)} (${fm(p.cost)})</button>` : ''}</div>`;
  };
  U.ACT.subScale = (el) => { const sub = SE.subs().find(x => x.id === el.dataset.id); const why = sub ? SE.subScaleUp(sub) : 'Not found.'; if (why) U.h.toast(why, 'bad'); U.refresh(true); };
})(window.SE);
