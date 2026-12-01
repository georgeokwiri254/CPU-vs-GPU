/* ============================================================================
 * SILICON EMPIRE - realism update for existing saves (DOM-free, loaded after boardparts.js)
 *  Balance 2 (2026-11-30): pipelining gave 4× instructions per clock in one step
 *  (real 386 → 486 was about 2×) and out-of-order 1.4× (now 1.25×). Saves made before
 *  the fix get their chips corrected once, so they match the new research effects.
 *  Market prices (rival chips now get cheaper after launch) and the 15% operating
 *  overhead apply automatically from the next month.
 * ==========================================================================*/
(function (SE) {
  function fixCpu(c, done) {
    if (!c) return false; let ch = false;
    if (done('pipeline') && c.clocksPerCycle === 1 && c.avgCycles < 3) { c.clocksPerCycle = 2; ch = true; }   // old: 4 → 1 clocks per cycle, new: 4 → 2
    if (done('ooo')) { c.avgCycles = Math.max(0.15, c.avgCycles * 0.8 / 0.7); ch = true; }
    return ch;
  }
  const base = SE.restore;
  SE.restore = function (j) {
    const s = base(j); s.flags = s.flags || {};
    if (s.flags.bal2) return s;
    s.flags.bal2 = 1;
    const done = (id) => s.research[id] && s.research[id].state === 'done', pend = (id) => (s.pending || []).includes(id);
    const doneCpu = (id) => done(id) && !pend(id);
    const old = SE.scoreOf(s.cpu, s.board, s.cpu.maxKHz);
    const a = fixCpu(s.cpu, doneCpu), b = fixCpu(s.next, done);
    (s.products || []).forEach(p => { if (p.d && p.d.cpu && fixCpu(p.d.cpu, doneCpu)) p.d.score = SE.scoreOf(p.d.cpu, s.board, p.d.cpu.maxKHz); });
    if (a || b) {
      const now = SE.scoreOf(s.cpu, s.board, s.cpu.maxKHz);
      SE.news('REALISM UPDATE: chip speeds now follow real history (pipelining ≈2× per clock, not 4×). Your ' + s.cpu.name + ' is re-rated from ' + Math.round(old).toLocaleString() + ' to ' + Math.round(now).toLocaleString() + '. Rival prices now fall after launch, and sales/admin/depreciation costs 15% of revenue.', 'info');
    }
    return s;
  };
  const baseNew = SE.newGame;
  SE.newGame = function (o) { const r = baseNew(o); SE.S.flags = SE.S.flags || {}; SE.S.flags.bal2 = 1; return r; };
})(window.SE);

/* Balance 3 (2026-12-01): demand no longer stops falling above 10x the market price, and nobody pays more than
 * about 4x the market price. A save priced far above that would sell nothing, so its chipset price is reset once
 * to the best price (most gross profit) and the reason is posted in the news. */
(function (SE) {
  const base = SE.restore;
  SE.restore = function (j) {
    const s = base(j), S = SE.S; S.flags = S.flags || {};
    if (!S.flags.bal3) {
      S.flags.bal3 = 1;
      const ref = SE.refPrice ? SE.refPrice() : 0;
      if (ref && S.price > ref * 4 && SE.bestPrice) {
        const old = S.price, b = SE.bestPrice(); S.price = Math.round(b.p);
        SE.news('PRICE RESET: the ' + S.cpu.name + ' chipset was priced at ' + SE.fmt$(old) + ', about ' + Math.round(old / ref) + '× the market price (' + SE.fmt$(ref) + '). Real buyers will not pay that for any chip, so the price is now ' + SE.fmt$(S.price) + ' (the most gross profit). Your unit cost is only ' + SE.fmt$(SE.unitCost()) + '.', 'info');
      }
    }
    return s;
  };
  const baseNew = SE.newGame;
  SE.newGame = function (o) { const r = baseNew(o); SE.S.flags = SE.S.flags || {}; SE.S.flags.bal3 = 1; return r; };
})(window.SE);
