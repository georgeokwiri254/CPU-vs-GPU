/* ============================================================================
 * SILICON EMPIRE - "more projects when behind, new generation only when behind" (historical mode, DOM-free)
 *  (2026-12-03, user: "if behind can run more projects at a time but only activate the new gen when behind")
 *  - BEHIND = a rival chip on sale beats our chip in at least one market we sell in.
 *    While behind the lab gets SE.BEHIND_SLOTS extra research slots, and the catch-up programme may run
 *    several early projects at once (the old one-at-a-time limit in histwindow.js is gone).
 *  - A NEW GENERATION is only activated where we are behind:
 *      product line "New gen"  -> only when the best rival of THAT line's market beats the line
 *      main chip tape-out / faster crystal -> only when a desktop rival beats the main chip
 *    Finished research is kept (S.next / technology base) and waits until a rival gets ahead.
 *    Launching a line in a NEW market is always allowed.
 *  Loaded after newcos.js.
 * ==========================================================================*/
(function (SE) {
  SE.BEHIND_SLOTS = 2;
  const hist = () => SE.S && SE.S.mode !== 'alt';
  const best = (type) => SE.bestRivalScore ? SE.bestRivalScore(type) : 0;
  // behind in this product line's market?
  SE.lineBehind = (p) => !hist() || best(p.type) > p.d.score;
  // main chipset behind its (desktop) market?
  SE.mainBehind = () => !hist() || !SE.S.production || best(undefined) > SE.myScore();
  // behind anywhere we sell (cached per day)
  let bDay = -1, bVal = false;
  SE.behindAny = function () {
    const S = SE.S; if (!S) return false; if (bDay === S.day) return bVal; bDay = S.day;
    return (bVal = SE.myMarkets().some(m => best(m.type) > m.ours));
  };
  // extra lab slots while behind
  const baseLab = SE.labLevel;
  SE.labLevel = function () { const L = baseLab(); return hist() && SE.behindAny() ? Object.assign({}, L, { slots: L.slots + SE.BEHIND_SLOTS, behindBonus: SE.BEHIND_SLOTS }) : L; };

  const heldMsg = (what, r, mine) => what + ' is held: we still lead this market (' + Math.round(mine).toLocaleString() + ' vs ' + Math.round(r).toLocaleString() + ' for the best rival). The new generation is activated as soon as a rival chip beats ours; the research is kept until then.';
  const baseRefresh = SE.prodRefresh;
  if (baseRefresh) SE.prodRefresh = function (id) {
    const p = SE.prods().find(x => x.id === id);
    if (p && !SE.lineBehind(p)) return heldMsg('New generation of ' + p.name, best(p.type), p.d.score);
    return baseRefresh(id);
  };
  const baseUp = SE.upgradeCheck;
  SE.upgradeCheck = function (what) {
    // the tape-out updates the technology base EVERY product line is built from, so it is allowed when ANY market is
    // behind (the main chip itself still ships at most 15% above its own market: binMain in permarket.js)
    if ((what === 'tapeout' || what === 'crystal') && !SE.mainBehind() && !SE.behindAny()) return heldMsg(what === 'tapeout' ? 'Tape-out of ' + SE.S.cpu.name : 'A faster crystal', best(undefined), SE.myScore());
    return baseUp(what);
  };
  // no "New generation" advice for lines that still lead their market
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice();
    if (!hist()) return out;
    return out.filter(a => { if (!(a.act && a.act.t === 'prefresh')) return true; const p = SE.prods().find(x => x.id === a.act.id); return !p || SE.lineBehind(p); });
  };

  /* ---- (2026-12-03, user: "remove early dev locks, we are so behind, CEO should be able to conduct research")
   *  While BEHIND: no history locks at all. Every project whose requirements are met opens at once and can
   *  finish as soon as the work is done (no waiting for the real inventor). When we lead again, projects that
   *  only opened because of this and were not started lock again (running ones keep going). */
  // the catch-up code (histwindow.js) winds early projects down whenever it thinks we are not behind; it only knew
  // about the paid catch-up programme, so it paused what this file had opened (loop: open -> start -> paused).
  // Being behind in any market now counts too.
  const baseCB = SE.catchUpBehind;
  if (baseCB) SE.catchUpBehind = function () { return baseCB() || (hist() && SE.behindAny()); };
  const baseReady = SE.readyFrom;
  if (baseReady) SE.readyFrom = function (r) { return hist() && SE.behindAny() ? -1e9 : baseReady(r); };
  const baseRefresh2 = SE.refreshResearch;
  SE.refreshResearch = function () {
    baseRefresh2.apply(this, arguments);
    const S = SE.S; if (!S || !hist()) return;
    if (SE.behindAny()) SE.RESEARCH.forEach(r => { const st = S.research[r.id]; if (st && st.state === 'locked' && SE.reqMet(r)) { st.state = 'open'; st.bh = 1; } });
    else SE.RESEARCH.forEach(r => { const st = S.research[r.id]; if (st && st.bh && st.state === 'open' && !SE.yearOk(r) && SE.yearFrac() < r.year - (SE.preWin ? SE.preWin() : 0.5)) { st.state = 'locked'; st.bh = 0; } });
  };
  // a day where we fall behind opens everything at once (checked weekly; refreshResearch also runs monthly)
  const baseTick2 = SE.tick;
  SE.tick = function () { const r = baseTick2.apply(this, arguments); const S = SE.S; if (S && !S.over && hist() && S.day % 7 === 3) SE.refreshResearch(); return r; };

  /*  While BEHIND, an executive with power to act (CTO, else CEO) also fills every free lab slot with research
   *  each week (oldest technology first = the next steps rivals already have), crash funding when cash is
   *  plentiful, inside the exec's budget share of cash and a 6-month reserve. */
  SE.behindResearch = function () {
    const S = SE.S; if (!S || S.over || !hist() || !S.execs || !SE.behindAny()) return 0;
    const role = ['cto', 'ceo'].find(r => S.execs[r] && S.execs[r].power === 'act'); if (!role) return 0;
    const x = S.execs[role], reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 6;
    const open = SE.RESEARCH.filter(r => { const st = S.research[r.id]; return st && (st.state === 'open' || st.state === 'failed'); }).sort((a, b) => a.year - b.year);
    let n = 0; const names = [];
    for (const r of open) {
      if (S.active.length >= SE.labLevel().slots) break;
      const budget = Math.max(0, Math.min(S.cash * (x.budget || 0.25), S.cash - reserve));
      const fund = SE.quote(r.id, 2).cost * 20 < budget ? 2 : 1, q = SE.quote(r.id, fund);
      if (q.cost > budget) continue;
      // short of RP but rich: buy it with big lab experiments (each $100M -> 1M RP) if that still fits the budget
      if (/^Not enough RP/.test(SE.canStart(r.id, fund)) && SE.BIG_EXP_RP) {
        const k = Math.ceil((q.rp - S.rp) / SE.BIG_EXP_RP), c = k * SE.BIG_EXP_RP * 100;
        if (k > 0 && k <= 200 && q.cost + c <= budget) { for (let i = 0; i < k; i++) SE.experiment(true); names.push(k + ' big experiment' + (k > 1 ? 's' : '') + ' (' + SE.fmt$(c) + ' for RP)'); }
      }
      if (SE.canStart(r.id, fund)) continue;
      SE.actor = { who: x.name, role }; const why = SE.startResearch(r.id, fund); SE.actor = null;
      if (!why) { n++; names.push(r.name); }
    }
    if (n) {
      x.acts = (x.acts || 0) + 1;
      const t = 'Started ' + n + ' research project' + (n > 1 ? 's' : '') + ' because rivals are ahead: ' + names.join(', ');
      S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: x.name, role, t, r: 'We are behind in at least one market; every free lab slot is put to work.' }); if (S.execLog.length > 60) S.execLog.length = 60;
      SE.news((role === 'cto' ? 'CTO ' : 'CEO ') + x.name + ' acted: ' + t + '.', 'research');
    }
    return n;
  };
  /* ---- save repair (flag cpi3): the old 0.15 floor threw away multi-core research. Replay every finished
   *  project's avgCycles / cpiMult effects (in the order they finished) with the new floor; if that gives a
   *  faster design, it goes into the NEXT chip and waits for a tape-out (new generation) like any research. */
  SE.fixCpiFloor = function () {
    const S = SE.S; if (!S || !S.next) return 0;
    const done = SE.RESEARCH.filter(r => S.research[r.id] && S.research[r.id].state === 'done' && (r.eff.cpiMult || r.eff.avgCycles))
      .sort((a, b) => (S.research[a.id].doneDay || 0) - (S.research[b.id].doneDay || 0) || a.year - b.year);
    let a = 1.35; done.forEach(r => { if (r.eff.avgCycles) a = Math.max(SE.MIN_AVG_CYCLES, a + r.eff.avgCycles); if (r.eff.cpiMult) a = Math.max(SE.MIN_AVG_CYCLES, a * r.eff.cpiMult); });
    if (a >= S.next.avgCycles * 0.98) return 0;
    const was = S.next.avgCycles; S.next.avgCycles = +a.toFixed(5);
    const last = done.filter(r => r.eff.cpiMult).pop(); if (last && !S.pending.includes(last.id)) S.pending.push(last.id);
    SE.news('🔧 Engineering review: our multi-core research was not fully used. The next chip design does ' + (was / a).toFixed(1) + '× more work per clock. Tape out a new revision (and release new generations) to ship it.', 'good');
    return was / a;
  };
  const baseRestore3 = SE.restore;
  // a finished design that is faster than the chip in production but has no tape-out queued (multi-core research
  // used to skip the queue): queue it, so the tape-out / new generation can ship it
  SE.fixPendingDesign = function () {
    const S = SE.S; if (!S || !S.next || !S.cpu || S.pending.length) return false;
    if (SE.scoreOf(S.next, S.board, S.next.maxKHz) <= SE.scoreOf(S.cpu, S.board, S.cpu.maxKHz) * 1.01) return false;
    const last = SE.RESEARCH.filter(r => S.research[r.id] && S.research[r.id].state === 'done' && r.eff.cpiMult).sort((a, b) => (S.research[a.id].doneDay || 0) - (S.research[b.id].doneDay || 0)).pop();
    S.pending.push(last ? last.id : 'core16');
    SE.news('🔧 A finished chip design is waiting: tape out a new revision (and release new generations) to ship it.', 'good');
    return true;
  };
  SE.restore = function (j) { const s = baseRestore3(j); const S = SE.S; S.flags = S.flags || {}; if (!S.flags.cpi4) { SE.fixCpiFloor(); S.flags.cpi3 = S.flags.cpi4 = 1; } SE.fixPendingDesign(); return s; };
  const baseNew3 = SE.newGame;
  SE.newGame = function (o) { const s = baseNew3(o); SE.S.flags = SE.S.flags || {}; SE.S.flags.cpi3 = SE.S.flags.cpi4 = 1; return s; };
  const baseDaily = SE.dailyPeople;
  SE.dailyPeople = function () { const r = baseDaily ? baseDaily.apply(this, arguments) : undefined; const S = SE.S; if (S && S.day % 7 === 0) SE.behindResearch(); return r; };
})(window.SE);
