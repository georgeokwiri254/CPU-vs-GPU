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
    if ((what === 'tapeout' || what === 'crystal') && !SE.mainBehind()) return heldMsg(what === 'tapeout' ? 'Tape-out of ' + SE.S.cpu.name : 'A faster crystal', best(undefined), SE.myScore());
    return baseUp(what);
  };
  // no "New generation" advice for lines that still lead their market
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice();
    if (!hist()) return out;
    return out.filter(a => { if (!(a.act && a.act.t === 'prefresh')) return true; const p = SE.prods().find(x => x.id === a.act.id); return !p || SE.lineBehind(p); });
  };
})(window.SE);
