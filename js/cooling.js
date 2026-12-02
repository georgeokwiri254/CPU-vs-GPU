/* ============================================================================
 * SILICON EMPIRE - CTO cooling plan: run the main chip at a safe clock
 *  Power (and heat) rises with every clock tick. When the main chip runs over 85 °C it is
 *  throttled by 20% and fails more. Real chip makers then sold the SAME chip at a lower
 *  "speed grade" (e.g. the 386 at 16 MHz before 20 and 25 MHz parts were reliable).
 *  The CTO fits a slower crystal:
 *    - the highest clock that keeps the chip at or under 85 °C (no throttling, fewer failures)
 *    - and, when we are already ahead, no more than ~15% above the best rival chip on sale
 *      (no pointless, unrealistic lead bought with a too-hot chip).
 *  The "fit a faster crystal" advice is held back while the full speed would overheat or
 *  overshoot. Engine part DOM-free.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$;
  SE.SAFE_TEMP = 85;
  SE.LEAD_CAP = 1.15;
  const tempAt = (k) => 25 + SE.cpuPower(SE.S.cpu, k) * (SE.S.board.theta || 90);
  const scoreAt = (k) => SE.scoreFrom(SE.benchOf(SE.S.cpu, SE.S.board, k * (tempAt(k) > SE.SAFE_TEMP ? 0.8 : 1)));
  const bestRival = () => SE.bestRivalScore ? SE.bestRivalScore() : Math.max(0, ...SE.rivalsNow().map(r => SE.rivalScore(r)));   // desktop market (permarket.js)
  // the clock the CTO wants: safe temperature, and only a modest lead when ahead
  SE.coolPlan = function () {
    const S = SE.S, max = S.cpu.maxKHz, now = SE.clockKHz(), riv = bestRival();
    let kCool = max; while (kCool > max * 0.3 && tempAt(kCool) > SE.SAFE_TEMP) kCool = Math.floor(kCool * 0.98);
    let k = kCool, why = 'cool';
    const s = scoreAt(k);
    if (riv > 0 && s > riv * SE.LEAD_CAP) { const kl = Math.floor(k * riv * SE.LEAD_CAP / s); if (kl < k) { k = kl; why = 'lead'; } }
    k = Math.max(Math.round(max * 0.3), k);
    return { k, now, max, kCool, why, riv, tNow: SE.cpuTemp(), tNew: tempAt(k), sNow: SE.myScore(), sNew: scoreAt(k), tMax: tempAt(max), sMax: scoreAt(max) };
  };
  // is the full rated clock a bad idea right now? (overheats, or would overshoot the rivals)
  SE.fullClockBad = function () { const p = SE.coolPlan(); return p.k < p.max * 0.995; };

  const baseAdvice = SE.advice;
  SE.advice = function () {
    let out = baseAdvice(); const S = SE.S; if (!S || !S.cpu || !S.execs) return out;
    const p = SE.coolPlan();
    const hot = p.tNow > SE.SAFE_TEMP;
    if (SE.fullClockBad()) out = out.filter(a => !(a.act && a.act.t === 'upgrade' && a.act.what === 'crystal'));
    // hot: move to the safe clock (replaces "no fix researchable"). Cool: only RAISE the clock, up to the
    // capped speed (a cool chip is never slowed down just to shrink the lead)
    const up = !hot && SE.fullClockBad() && p.k > p.now * 1.01;
    if (up) out.push({ role: 'cto', pri: 90, title: 'Fit a ' + SE.fmtHz(p.k) + ' crystal (now ' + SE.fmtHz(p.now) + ', chip rated ' + SE.fmtHz(p.max) + ')',
      reason: 'Score ' + Math.round(p.sNow).toLocaleString() + ' → ' + Math.round(p.sNew).toLocaleString() + ' at ' + Math.round(p.tNew) + ' °C (best rival ' + Math.round(p.riv).toLocaleString() + '). ' + (p.why === 'lead' ? 'The full ' + SE.fmtHz(p.max) + ' would put us far ahead of every real chip; we keep a ' + Math.round((SE.LEAD_CAP - 1) * 100) + '% lead and a cooler, more reliable chip.' : 'The full rated speed would run over ' + SE.SAFE_TEMP + ' °C.'),
      cost: SE.UPGRADES.crystal.cost, within: true, afford: S.cash >= SE.UPGRADES.crystal.cost, act: { t: 'cool', k: p.k } });
    // only worth it if the cooler chip is not slower than the hot, throttled one - or still beats every rival
    const worth = p.sNew >= p.sNow * 0.98 || (p.riv > 0 && p.sNew >= p.riv * 1.02);
    if (hot && worth && Math.abs(p.k - p.now) > p.now * 0.01) {
      out = out.filter(a => !/no fix researchable/.test(a.title));
      out.push({ role: 'cto', pri: 96, title: 'Run the main chip cooler: fit a ' + SE.fmtHz(p.k) + ' crystal (now ' + SE.fmtHz(p.now) + ')',
        reason: 'It runs at ' + Math.round(p.tNow) + ' °C; over ' + SE.SAFE_TEMP + ' °C it is slowed by 20% and fails more. At ' + SE.fmtHz(p.k) + ' it runs about ' + Math.round(p.tNew) + ' °C: score ' + Math.round(p.sNow).toLocaleString() + ' → ' + Math.round(p.sNew).toLocaleString() + (p.riv ? ' (best rival ' + Math.round(p.riv).toLocaleString() + ')' : '') + '.' + (p.why === 'lead' ? ' We are already ahead, so we keep only a ' + Math.round((SE.LEAD_CAP - 1) * 100) + '% lead instead of pushing a hot chip harder.' : '') + ' Real chip makers sold the same chip at a lower speed grade until it ran reliably faster.',
        cost: SE.UPGRADES.crystal.cost, within: true, afford: S.cash >= SE.UPGRADES.crystal.cost, act: { t: 'cool', k: p.k } });
    }
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    const t = a && a.act;
    if (t && t.t === 'cool') {
      SE.advV = (SE.advV || 0) + 1; const S = SE.S, c = SE.UPGRADES.crystal.cost;
      S.cash -= c; S.month.exp = (S.month.exp || 0) + c; S.month.capex = (S.month.capex || 0) + c;
      S.board.crystalKHz = t.k; S.board.coolCap = t.k;
      if (SE.logUp) SE.logUp('clock', 'Slower crystal fitted (' + SE.fmtHz(t.k) + ') to keep the CPU under ' + SE.SAFE_TEMP + ' °C', 'upgrade');
      return '';
    }
    return baseDo(a);
  };
})(window.SE);
