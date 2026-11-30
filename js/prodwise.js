/* ============================================================================
 * SILICON EMPIRE - the CEO retires product lines WISELY (DOM-free, loaded after quantum.js)
 *  Instead of fixed thresholds, the CEO compares values over a forecast horizon:
 *    KEEP    = gross at the best price, following the share trend and market growth
 *    NEW GEN = what a new generation would earn, minus its cost (if our tech moved on)
 *    RETIRE  = what the line's wafers would earn on the best sold-out line (or the chipset)
 *              minus exit costs (support, warranty, brand) and the option value of the market
 *              (relaunching a growing market later costs a full launch)
 *  The cheapest fix comes first: the CMO reprices, a NEW GEN refreshes, idle wafers are TRIMMED
 *  to sold-out lines. Retire only when it wins clearly for 2 months in a row (3 if new
 *  technology is about to arrive). Horizon: 12 months, longer for a CEO with strong strategy.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, clamp = SE.clamp;
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const sumG = (g, f, n) => { let s = 0, m = 1; for (let k = 1; k <= n; k++) { m *= f; s += g * m; } return s; };

  SE.ceoHorizon = function () { const c = SE.S.execs && SE.S.execs.ceo; const st = c && c.sk ? c.sk.strat : 50; return clamp(Math.round(12 + (st - 50) / 50 * 6), 9, 18); };
  const techComing = () => { const S = SE.S; return S.pending.length > 0 || S.active.some(a => { const r = SE.RESEARCH.find(x => x.id === a.id); return r && r.cat !== 'Quantum' && Object.keys(r.eff).some(k => /KHz|cpi|transistors|feature|bits|arith|avgCycles/.test(k)); }); };

  /* ------------------------------------------------------------ what-if: extra gross per month from w more wafers */
  function gainProd(x, w) { const j = x.wafers, g0 = SE.prodBestPrice(x).g; x.wafers = j + w; const g1 = SE.prodBestPrice(x).g; x.wafers = j; return g1 - g0; }
  function gainMain(w) { const S = SE.S, j = S.wafers, g0 = SE.bestPrice().g; S.wafers = j + w; const g1 = SE.bestPrice().g; S.wafers = j; return g1 - g0; }
  const soldOut = (x) => { const h = x.hist.slice(-2); return h.length === 2 && h.every(l => l.units >= (l.cap || SE.prodCapacity(x)) * 0.97) && !(SE.S.day - (x.waferMove || -1e9) < 180); };
  const mainSoldOut = () => { const S = SE.S, l = S.hist[S.hist.length - 1]; return S.production && !!l && l.units >= SE.capacity() - 1; };
  // the best home for w wafers: the one that adds the most gross; falls back to the chipset (or idle)
  SE.wafersBestHome = function (p, w) {
    const S = SE.S, c = SE.prods().filter(x => x !== p && soldOut(x)).map(x => ({ to: x, gain: gainProd(x, w) }));
    if (mainSoldOut()) c.push({ to: 'main', gain: gainMain(w) });
    c.sort((a, b) => b.gain - a.gain);
    if (c[0] && c[0].gain > 0) return c[0];
    return S.production ? { to: 'main', gain: Math.max(0, gainMain(w)) } : { to: null, gain: 0 };
  };
  SE.prodRetireTarget = (p) => SE.wafersBestHome(p, p.wafers).to;
  const homeName = (to) => to === 'main' ? 'the ' + SE.S.cpu.name + ' chipset' : to ? to.name : 'nowhere (idle)';

  /* ------------------------------------------------------------ the economics of one line */
  const memo = new WeakMap();
  SE.prodEcon = function (p) {
    const S = SE.S, m = memo.get(p); if (m && m.day === S.day && m.v === (SE.advV || 0)) return m.e;
    const t = SE.ptype(p.type), h = p.hist, H = SE.ceoHorizon(), best = SE.prodBestPrice(p), l = h[h.length - 1] || {};
    const s0 = avg(h.slice(-6, -3).map(x => x.share || 0)), s1 = avg(h.slice(-3).map(x => x.share || 0));
    const trend = s0 > 0 ? Math.pow(clamp(s1 / s0, 0.4, 1.6), 1 / 3) : 1;                      // monthly share drift
    const gYear = t.g * Math.pow(0.94, Math.max(0, SE.yearFrac() - t.from)), mg = Math.pow(1 + gYear, 1 / 12);
    const keep = sumG(best.g, trend * mg, H);
    // a new generation, if our technology moved on enough
    const nd = SE.prodDesign(t), canGen = nd.score >= p.d.score * 1.25, genCost = Math.round(SE.prodLaunchCost(t) * 0.5 / 1000) * 1000;
    let gen = -Infinity; if (canGen) { const d0 = p.d; p.d = nd; const g2 = SE.prodBestPrice(p).g; p.d = d0; gen = sumG(g2, mg, H) - genCost; }
    const home = SE.wafersBestHome(p, p.wafers), redeploy = home.gain * H;
    const exit = (l.rev || 0) * 3 * 0.1;                                                         // support, warranty, brand damage
    const option = SE.prodLaunchCost(t) * (gYear > 0.2 ? 0.3 : gYear > 0.08 ? 0.15 : 0.05);    // re-entering later costs a full launch
    const keepBest = Math.max(keep, gen), retireV = redeploy - exit - option, margin = retireV - keepBest;
    const thr = Math.max(Math.abs(keepBest) * 0.15, (l.rev || 0) * 0.5, 1000);
    // trim: unused wafers move to a sold-out line without killing the product
    const usedW = (l.units || 0) / Math.max(1, SE.goodDies(p.d)), idle = Math.floor(p.wafers - usedW * 1.2);
    const lowUse = h.length >= 3 && h.slice(-3).every(x => x.units < SE.prodCapacity(p) * 0.75);
    let trim = null; if (lowUse && idle >= 10 && !(S.day - (p.waferMove || -1e9) < 180)) { const th = SE.wafersBestHome(p, idle); if (th.to && th.gain > 0) { const j = p.wafers; p.wafers = j - idle; const loss = best.g - SE.prodBestPrice(p).g; p.wafers = j; if (th.gain - loss > 500) trim = { n: idle, to: th.to, gain: th.gain - loss }; } }
    const e = { H, best, trend, gYear, keep, gen, canGen, genCost, home, redeploy, exit, option, keepBest, retireV, margin, thr, cand: margin > thr, trim, soon: techComing() };
    memo.set(p, { day: S.day, v: SE.advV || 0, e }); return e;
  };

  /* ------------------------------------------------------------ the verdict (replaces the threshold rule) */
  SE.prodRetireCheck = function (p) {
    const S = SE.S, h = p.hist, age = (S.day - Math.max(p.launched || 0, p.refreshed || 0)) / 365;
    if (S.flagship === p.id) return { retire: false, why: 'Keep: it is the flagship that carries the company.' };
    if (age < 1 || h.length < 6) return { retire: false, why: 'Keep for now: a line needs a year on the market before it can be judged fairly.' };
    const e = SE.prodEcon(p), need = e.soon ? 3 : 2, streak = p.retireStreak || 0, H = e.H;
    const ledger = 'Next ' + H + ' months: keep ' + fmt$(e.keep) + (e.canGen ? ', new generation ' + fmt$(e.gen) + ' after its cost' : '') + '; retire ' + fmt$(e.retireV) + ' (wafers to ' + homeName(e.home.to) + ' ' + fmt$(e.redeploy) + ', exit costs −' + fmt$(e.exit) + ', giving up the market −' + fmt$(e.option) + ').';
    if (e.cand && streak >= need) return { retire: true, e, why: 'Retiring wins by ' + fmt$(e.margin) + ' for ' + streak + ' months running. ' + ledger };
    if (e.cand) return { retire: false, e, why: 'Leaning towards retiring (' + streak + '/' + need + ' months' + (e.soon ? '; new technology is coming, so waiting longer' : '') + '). ' + ledger };
    if (e.canGen && e.gen > e.keep) return { retire: false, e, why: 'Keep and refresh: a new generation is worth more than keeping or retiring. ' + ledger };
    if (e.trim) return { retire: false, e, why: 'Keep, but trim: ' + e.trim.n + ' wafers are unused and would earn ' + fmt$(e.trim.gain) + '/month more on ' + homeName(e.trim.to) + '. ' + ledger };
    return { retire: false, e, why: (e.keep >= 0 ? 'Keep: it earns more than its wafers would elsewhere. ' : 'Keep for now: losing money, but retiring would cost even more. ') + ledger };
  };

  // the streak is counted once a month, after the sales are booked
  const baseMonth = SE.productsMonth;
  SE.productsMonth = function () {
    const o = baseMonth();
    SE.prods().forEach(p => { if (p.hist.length < 6 || SE.S.flagship === p.id || SE.S.day - Math.max(p.launched || 0, p.refreshed || 0) < 365) { p.retireStreak = 0; return; } memo.delete(p); p.retireStreak = SE.prodEcon(p).cand ? (p.retireStreak || 0) + 1 : 0; });
    return o;
  };

  /* ------------------------------------------------------------ trim advice + action */
  SE.prodTrim = function (id, n) {
    const S = SE.S, p = SE.prods().find(x => x.id === id); if (!p) return 'Not found.';
    n = Math.min(n, p.wafers - 10); if (n < 1) return 'Nothing to trim.';
    const to = SE.wafersBestHome(p, n).to; if (!to) return 'No line needs the wafers.';
    p.wafers -= n; p.waferMove = S.day; if (to === 'main') S.wafers += n; else { to.wafers += n; to.waferMove = S.day; }
    SE.logUp('prod:' + p.type, p.name + ': ' + n + ' unused wafers moved to ' + homeName(to), 'up');
    SE.news('CAPACITY: ' + n + ' unused wafer starts a month moved from ' + p.name + ' to ' + homeName(to) + '.', 'info'); return '';
  };
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const S = SE.S; if (!S.staff) return [];
    const out = baseAdvice(), reserve = SE.fixedMonthly() * 3;
    SE.prods().forEach(p => { if (p.hist.length < 3) return; const e = SE.prodEcon(p); if (!e.trim || e.cand) return;
      out.push({ role: 'ceo', pri: 79, title: 'Trim ' + p.name + ': move ' + e.trim.n + ' unused wafers to ' + homeName(e.trim.to), reason: 'For 3 months it used under 75% of its capacity. The spare wafers add about ' + fmt$(e.trim.gain) + ' a month on ' + homeName(e.trim.to) + ', which is sold out. Cheaper than retiring: the product keeps selling.', cost: 0, act: { t: 'ptrim', id: p.id, n: e.trim.n }, afford: true, within: true }); });
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) { if (a && a.act && a.act.t === 'ptrim') { SE.advV = (SE.advV || 0) + 1; return SE.prodTrim(a.act.id, a.act.n); } return baseDo(a); };
})(window.SE);
