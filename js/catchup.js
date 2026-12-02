/* ============================================================================
 * SILICON EMPIRE - 🚀 catch-up programme (historical mode)
 *  Normally research follows history: start 6 months before a real invention, finish no
 *  earlier than 3 months after the real inventor. When a rival launches a chip that BEATS
 *  yours, you (or a CEO with power to act) can spend $100M on a crash catch-up programme:
 *  for 12 months the history lock is lifted - projects finish as soon as your engineers are
 *  done, and new technology can be started up to 18 months before its real date, and the next generation always opens.
 *  (Real example: Intel's 1980 "Operation Crush" and AMD's crash programmes put huge budgets
 *  behind catching a rival.) Engine part DOM-free; the R&D page shows a banner and button.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$;
  SE.CATCHUP_COST = 100000000;
  const hist = () => SE.S && SE.S.mode !== 'alt';
  const mine = () => Math.max(SE.myScore(), SE.flagScore ? SE.flagScore() : 0);
  // the best rival chip on sale that beats yours
  SE.catchUpThreat = function () {
    const m = mine(), best = SE.rivalsNow().map(r => ({ r, s: SE.rivalScore(r) })).sort((a, b) => b.s - a.s)[0];
    return best && best.s > m ? { r: best.r, s: best.s, mine: m, ratio: best.s / Math.max(1, m) } : null;
  };
  SE.catchUpCheck = function () {
    const S = SE.S;
    if (!hist()) return 'Only in historical mode (alternative history has no history lock).';
    if (SE.catchUpOn()) return 'A catch-up programme is already running.';
    if (!SE.catchUpThreat()) return 'No rival chip beats yours right now.';
    if (S.cash < SE.CATCHUP_COST) return 'Needs ' + fmt$(SE.CATCHUP_COST) + ' (you have ' + fmt$(S.cash) + ').';
    return '';
  };
  SE.startCatchUp = function (by) {
    const why = SE.catchUpCheck(); if (why) return why;
    const S = SE.S, t = SE.catchUpThreat(), c = SE.CATCHUP_COST;
    S.cash -= c; S.month.exp = (S.month.exp || 0) + c; S.month.rnd = (S.month.rnd || 0) + c; S.totalResearch = (S.totalResearch || 0) + c;
    S.catchUp = { from: S.day, until: S.day + 365, rival: t.r.name, cost: c, by: by || 'you' };
    SE.refreshResearch();
    SE.news('🚀 CATCH-UP PROGRAMME: ' + (by ? 'CEO ' + by : S.company) + ' put ' + fmt$(c) + ' behind beating the ' + t.r.name + ' (score ' + Math.round(t.s).toLocaleString() + ' vs our ' + Math.round(t.mine).toLocaleString() + '). For 12 months research can finish up to 6 months before the real inventor, and new technology can start up to 18 months early (always including the next generation).', 'research');
    return '';
  };
  // a CEO with power to act launches it himself when a rival is clearly ahead and the money is easily there
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    if (prevAfter) prevAfter();
    const S = SE.S, ceo = S && S.execs && S.execs.ceo; if (!ceo || ceo.power !== 'act' || SE.catchUpCheck()) return;
    const t = SE.catchUpThreat(), reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 6;
    if (t.ratio < 1.1 || S.cash < SE.CATCHUP_COST * 3 + reserve) return;
    if (!SE.startCatchUp(ceo.name)) {
      S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: ceo.name, role: 'ceo', t: 'Launched a ' + fmt$(SE.CATCHUP_COST) + ' catch-up programme', r: 'The ' + t.r.name + ' beats our chip by ' + Math.round((t.ratio - 1) * 100) + '%. We have the cash; waiting for history would leave us behind for a year or more.' }); if (S.execLog.length > 60) S.execLog.length = 60;
    }
  };
  // otherwise the CEO recommends it
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice(), S = SE.S; if (!S || !S.execs || SE.catchUpCheck()) return out;
    const t = SE.catchUpThreat();
    out.push({ role: 'ceo', pri: 86, title: 'Launch a ' + fmt$(SE.CATCHUP_COST) + ' catch-up programme to beat the ' + t.r.name, reason: 'The ' + t.r.name + ' scores ' + Math.round(t.s).toLocaleString() + ' vs our ' + Math.round(t.mine).toLocaleString() + '. Following history we stay behind; for 12 months this lifts the history lock: research can finish up to 6 months before the real inventor and can start 18 months early.', cost: SE.CATCHUP_COST, act: { t: 'catchup' }, afford: S.cash >= SE.CATCHUP_COST, within: S.cash >= SE.CATCHUP_COST * 2 });
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) { if (a && a.act && a.act.t === 'catchup') { SE.advV = (SE.advV || 0) + 1; return SE.startCatchUp(SE.actor ? SE.actor.who : null); } return baseDo(a); };
})(window.SE);

/* ---------------------------------------------------------------- R&D page banner */
(function () {
  const U = window.UI; if (!U) return;
  const H = U.h, { esc, fm } = H;
  const base = U.researchTop;
  U.researchTop = function () {
    const S = SE.S; let b = '';
    if (S && S.mode !== 'alt') {
      if (SE.catchUpOn()) b = `<div class="panel cu on">🚀 <b>Catch-up programme active</b> until <b class="g">${SE.fmtDate(S.catchUp.until)}</b> (aimed at the ${esc(S.catchUp.rival)}): research can finish up to 6 months before the real inventor, and new technology can start up to 18 months before its real date (always including the next generation).</div>`;
      else { const t = SE.catchUpThreat(); if (t) { const why = SE.catchUpCheck(); b = `<div class="panel cu">⚠️ <b>The ${esc(t.r.name)} beats your chip</b> (score ${Math.round(t.s).toLocaleString()} vs ${Math.round(t.mine).toLocaleString()}). History says you catch up months later. A crash programme lifts the history lock for 12 months.<div class="row-btns" style="margin-top:6px"><button class="btn gold" data-act="catchUp" ${why ? 'disabled' : ''}>🚀 Catch-up programme · ${fm(SE.CATCHUP_COST)}</button>${why ? `<span class="muted" style="font-size:12px">${esc(why)}</span>` : ''}</div></div>`; } }
    }
    return b + (base ? base() : '');
  };
  Object.assign(U.ACT, { catchUp: () => { const w = SE.startCatchUp(); if (w) H.toast(w, 'bad'); else H.toast('🚀 Catch-up programme launched: the history lock is lifted for 12 months.', 'good'); U.refresh(true); } });
  const css = document.createElement('style'); css.textContent = `.panel.cu { border-color: rgba(255,201,64,.6); margin-bottom: 10px; font-size: 13px; } .panel.cu.on { border-color: rgba(182,255,0,.6); box-shadow: 0 0 14px rgba(182,255,0,.15); }`;
  document.head.appendChild(css);
})();
