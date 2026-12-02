/* ============================================================================
 * SILICON EMPIRE - historical mode: start research before the real invention date
 *  Real companies did not wait for a rival's launch to start work: everyone in the
 *  industry knew what was coming (papers, conferences, customers asking). So in
 *  HISTORICAL mode a technology opens 6 months before its real date ("pre-development"):
 *    - starting early costs a little more (+2.5% per month early, max +15%) and is a bit
 *      riskier (-1% success per month early, max -6%): nobody has proven it works yet
 *    - you can NOT finish before the real inventor: your version is ready 3 months after
 *      the real date at the earliest (the project waits at "1 day left" until then).
 *      The real leader (Intel, TI, Motorola…) always ships first; you then still need a
 *      tape-out and new products, so their chip is ahead at launch, but you are months
 *      behind instead of a year or more.
 *  Alternative-history mode is unchanged (research any time, at its own premium).
 * ==========================================================================*/
(function (SE) {
  SE.PRE_WINDOW = 0.5;      // years before the real date a project may start
  SE.FOLLOW_LAG = 0.25;     // years after the real date before your version can be ready
  const hist = () => SE.S && SE.S.mode !== 'alt';
  // 🚀 catch-up programme (catchup.js): for 12 months the window is 18 months and nothing is held back
  SE.catchUpOn = () => !!(SE.S && SE.S.catchUp && SE.S.catchUp.until > SE.S.day);
  // during catch-up the window reaches at least 18 months AND always the next generation (the earliest
  // technology not researched yet), so there is always something to work on; the early premium still applies
  SE.nextGenYear = () => { const S = SE.S; let y = Infinity; SE.RESEARCH.forEach(r => { const st = S.research[r.id]; if (st && st.state !== 'done' && r.cat !== 'Quantum' && r.year < y) y = r.year; }); return y; };
  // ... but only while a rival chip still beats ours: the programme lets you CATCH UP, not leapfrog history.
  // Once level or ahead, the normal window and the "real inventor first" rule apply again (checked once a day).
  let behindDay = -1, behindVal = false;
  SE.catchUpBehind = () => { const S = SE.S; if (!SE.catchUpOn()) return false; if (behindDay !== S.day) { behindDay = S.day; behindVal = SE.catchUpThreat ? !!SE.catchUpThreat() : true; } return behindVal; };
  SE.preWin = () => { if (!SE.catchUpBehind()) return SE.PRE_WINDOW; const gap = SE.nextGenYear() - SE.yearFrac() + 1 / 12; return Math.max(1.5, isFinite(gap) ? gap : 0); };
  SE.preOpen = (r) => hist() && SE.yearFrac() >= r.year - SE.preWin() && SE.yearFrac() < r.year;   // inside the early window
  // earliest finish (fractional year). Even a catch-up programme can only beat the real inventor by
  // 6 months (SE.CATCHUP_LEAD): you may START the next generation early, but not finish it years ahead
  // (a test without this cap finished the 1989 pipeline in 1987 and scored 7x the Intel 386).
  SE.CATCHUP_LEAD = 0.5;
  SE.readyFrom = (r) => SE.catchUpBehind() ? r.year - SE.CATCHUP_LEAD : r.year + SE.FOLLOW_LAG;
  SE.readyFromDay = (r) => { const y = Math.floor(SE.readyFrom(r)), m = Math.round((SE.readyFrom(r) - y) * 12); return SE.dayOf(y + '-' + String(m + 1).padStart(2, '0') + '-01'); };
  SE.openFromDay = (r) => { const t = r.year - SE.preWin(), y = Math.floor(t), m = Math.round((t - y) * 12); return SE.dayOf(y + '-' + String(m + 1).padStart(2, '0') + '-01'); };

  // open projects 6 months early
  const baseRefresh = SE.refreshResearch;
  SE.refreshResearch = function () {
    baseRefresh();
    if (!hist()) return;
    SE.RESEARCH.forEach(r => { const st = SE.S.research[r.id]; if (st && st.state === 'locked' && SE.reqMet(r) && SE.yearFrac() >= r.year - SE.preWin()) { st.state = 'open'; st.pre = 1; if (SE.outsideNormal(r)) st.cu = 1; } });
    // not (or no longer) behind: projects only the catch-up programme had opened close again unless started
    if (!SE.catchUpBehind()) SE.RESEARCH.forEach(r => { const st = SE.S.research[r.id]; if (st && st.state === 'open' && st.cu && SE.outsideNormal(r) && !SE.S.active.some(a => a.id === r.id)) { st.state = 'locked'; st.cu = 0; } });
  };
  // a project beyond the normal 6-month window (only the catch-up programme can open it)
  SE.outsideNormal = (r) => r.year - SE.yearFrac() > SE.PRE_WINDOW;
  // catch-up: ONE early project at a time - the one meant to get us past the rival
  // (any running project whose real date has not come yet counts as the catch-up project)
  SE.catchUpProject = () => (SE.S.active || []).find(a => { if (a.cu) return true; const r = SE.RESEARCH.find(x => x.id === a.id); return SE.catchUpOn() && r && r.year > SE.yearFrac(); });
  const baseCanStart = SE.canStart;
  SE.canStart = function (id, fund) {
    const why = baseCanStart(id, fund); if (why || !hist()) return why;
    const r = SE.RESEARCH.find(x => x.id === id), cur = SE.catchUpProject();
    if (r && SE.outsideNormal(r) && cur && cur.id !== id) { const c = SE.RESEARCH.find(x => x.id === cur.id); return 'Catch-up runs one early project at a time (' + (c ? c.name : cur.id) + ' is under way)'; }
    if (r && SE.outsideNormal(r) && !cur && SE.catchUpPick) { const p = SE.catchUpPick(); if (p && p.r.id !== id) return 'Catch-up takes the smallest step that beats the rival: ' + p.r.name; }
    return '';
  };
  const baseStart = SE.startResearch;
  SE.startResearch = function (id, fund) {
    const r = SE.RESEARCH.find(x => x.id === id), early = hist() && r && SE.outsideNormal(r);
    const why = baseStart(id, fund);
    if (!why && early) { const a = SE.S.active.find(x => x.id === id); if (a) a.cu = 1; }
    return why;
  };
  // once we are no longer behind, projects that only the catch-up programme could start (still more than
  // 6 months before their real date) are wound down: money and RP back in full, engineers freed. They open
  // again in the normal window. (Only catch-up can start a project that early, so this never hits normal work.)
  SE.windDownEarly = function () {
    const S = SE.S, early = S.active.filter(a => { const r = SE.RESEARCH.find(x => x.id === a.id); return r && SE.outsideNormal(r); });
    early.forEach(a => {
      const r = SE.RESEARCH.find(x => x.id === a.id), st = S.research[a.id];
      S.active.splice(S.active.indexOf(a), 1);
      S.cash += a.cost || 0; S.rp += a.rp || 0;
      if (S.month) { S.month.rnd = Math.max(0, (S.month.rnd || 0) - (a.cost || 0)); S.month.exp = Math.max(0, (S.month.exp || 0) - (a.cost || 0)); }
      S.totalResearch = Math.max(0, (S.totalResearch || 0) - (a.cost || 0));
      st.state = 'locked'; st.cu = 0;
      SE.news('R&D: ' + r.name + ' paused - our chip already beats every rival, so we follow history again. ' + SE.fmt$(a.cost || 0) + ' and ' + (a.rp || 0).toLocaleString() + ' RP returned; it reopens from ' + SE.fmtDate(SE.openFromDay(r)) + '.', 'research');
    });
    if (early.length) SE.refreshResearch();
  };
  // the moment our chip beats the best rival, the programme has done its job: it ends, and
  // the normal history rules apply again (only a small lead, no run of early projects)
  SE.catchUpDoneCheck = function () {
    const S = SE.S; if (!SE.catchUpOn() || !SE.catchUpThreat || SE.catchUpThreat()) return;
    S.catchUp.until = S.day; S.catchUp.won = S.day; behindDay = -1;
    SE.news('🏁 CATCH-UP DONE: our chip now beats the best rival (score ' + Math.round(Math.max(SE.myScore(), SE.flagScore ? SE.flagScore() : 0)).toLocaleString() + '). The programme ends; research follows history again.', 'good');
    SE.refreshResearch();
  };
  // small premium and risk for starting before the real date
  const baseQuote = SE.quote;
  SE.quote = function (id, fund) {
    const q = baseQuote(id, fund), r = q.r;
    if (hist() && !SE.yearOk(r)) {
      const mo = Math.max(0, Math.min(SE.preWin() * 12, (r.year - SE.yearFrac()) * 12));
      q.cost = Math.round(q.cost * (1 + 0.025 * mo)); q.rp = Math.round(q.rp * (1 + 0.025 * mo)); q.p = Math.max(0.15, q.p - 0.01 * mo);
      q.pre = true; q.monthsEarly = mo;
    }
    if (hist()) { q.readyFrom = SE.readyFrom(r); q.readyFromDay = SE.readyFromDay(r); }
    return q;
  };
  // a project cannot finish before the real inventor has shipped (+3 months)
  const held = (a) => { const r = SE.RESEARCH.find(x => x.id === a.id); return r && r.year > 1971 && hist() && SE.yearFrac() < SE.readyFrom(r) ? r : null; };   // 1971 techs exist at the start
  const baseTick = SE.tick;
  SE.tick = function () {
    const S = SE.S;
    if (S && !S.over && S.active) {
      if (S.catchUp && SE.catchUpOn()) SE.catchUpDoneCheck();
      if (hist() && !SE.catchUpBehind()) SE.windDownEarly();
      const extra = SE.researchSpeed ? SE.researchSpeed() : 0;
      S.active.forEach(a => { const r = held(a); if (r && a.left - 1 - extra <= 0.999) { a.left = Math.round((2 + extra) * 100) / 100; if (!a.wait) { a.wait = 1; SE.news('R&D: ' + r.name + ' is ready on our side, but the industry breakthrough has not happened yet. We can finish it from ' + SE.fmtDate(SE.readyFromDay(r)) + ' (the real inventor ships first, in ' + r.year + ').', 'research'); } } else if (!r && a.wait) a.wait = 0; });
    }
    return baseTick.apply(this, arguments);
  };
  SE.researchHeld = (a) => !!held(a);
  // restore: apply the window to saves at once
  const baseRestore = SE.restore;
  // (new research added since the save was made gets its entry first, or refreshResearch would crash)
  SE.restore = function (j) { const s = baseRestore(j); SE.RESEARCH.forEach(r => { if (!s.research[r.id]) s.research[r.id] = { state: 'locked', tries: 0 }; }); SE.refreshResearch(); return s; };
})(window.SE);
