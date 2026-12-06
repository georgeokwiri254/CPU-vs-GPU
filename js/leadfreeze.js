/* ============================================================================
 * SILICON EMPIRE - big-lead pause (historical mode)
 *  When our best chip beats the best rival chip on sale by more than 30% (SE.LEAD_FREEZE),
 *  all score-raising work stops until a rival comes back within range:
 *    - no new research starts; running projects pause where they are (progress kept)
 *    - no tape-out of the main chip, no faster crystal, no new product generations
 *  Launching a product line in a NEW market, pricing, capacity, plants etc. carry on.
 *  This keeps the game close to real history (leaders were rarely far ahead) instead of
 *  an ever-growing, unrealistic score. Engine part DOM-free.
 * ==========================================================================*/
(function (SE) {
  SE.LEAD_FREEZE = 1.3;
  const hist = () => SE.S && SE.S.mode !== 'alt';
  SE.ourBest = () => Math.max(SE.myScore(), SE.flagScore ? SE.flagScore() : 0, ...(SE.prods ? SE.prods().map(p => p.d.score) : [0]));
  SE.bestRivalScore = () => Math.max(0, ...SE.rivalsNow().map(r => SE.rivalScore(r)));
  let fDay = -1, fVal = null;
  SE.leadFreeze = function () {
    const S = SE.S; if (!hist() || !S) return null;
    if (fDay === S.day && fVal !== undefined) return fVal;
    fDay = S.day; const me = SE.ourBest(), riv = SE.bestRivalAll ? SE.bestRivalAll() : SE.bestRivalScore(), top = (SE.rivalsAll ? SE.rivalsAll() : SE.rivalsNow()).sort((a, b) => SE.rivalScore(b) - SE.rivalScore(a))[0];
    fVal = riv > 0 && me > riv * SE.LEAD_FREEZE ? { me, riv, lead: me / riv, rival: top ? top.name : 'the best rival' } : null;
    return fVal;
  };
  const msg = (f) => 'R&D paused: our chips (' + Math.round(f.me).toLocaleString() + ') already lead the ' + f.rival + ' (' + Math.round(f.riv).toLocaleString() + ') by ' + Math.round((f.lead - 1) * 100) + '%. It resumes when a rival comes within ' + Math.round((SE.LEAD_FREEZE - 1) * 100) + '%.';

  // research that does not raise the chip score (quantum, AI factory, ecosystem, AI-chip parity: SE.NONGEN_CATS) is not paused
  SE.isScoreResearch = (id) => { const r = SE.RESEARCH.find(x => x.id === id); return !(r && SE.NONGEN_CATS && SE.NONGEN_CATS[r.cat]); };
  const baseCanStart = SE.canStart;
  SE.canStart = function (id, fund) { const f = SE.isScoreResearch(id) && SE.leadFreeze(); return f ? msg(f) : baseCanStart(id, fund); };
  const baseUpCheck = SE.upgradeCheck;
  SE.upgradeCheck = function (what) { const f = (what === 'tapeout' || what === 'crystal') && SE.leadFreeze(); return f ? msg(f) : baseUpCheck(what); };
  // speed grade: a new product chip ships at a clock that keeps it at most ~15% above the best
  // rival (SE.LEAD_CAP, cooling.js), like Intel shipping a slower grade first. Faster grades follow
  // with later generations once rivals catch up.
  SE.binDesign = function (d, type) {   // type: the product line, so each market is capped against ITS best rival (permarket.js)
    const riv = SE.bestRivalScore(type), cap = riv * (SE.LEAD_CAP || 1.15);
    if (!hist() || !riv || !d || d.score <= cap) return d;
    let k = d.kHz;
    for (let i = 0; i < 4; i++) { const s = SE.scoreOf(d.cpu || SE.S.cpu, SE.S.board, k); if (s <= cap * 1.005) break; k = Math.max(1, Math.floor(k * cap / s)); }
    return Object.assign({}, d, { kHz: k, score: SE.scoreOf(d.cpu || SE.S.cpu, SE.S.board, k), ratedKHz: d.kHz });
  };
  const baseRefresh = SE.prodRefresh;
  if (baseRefresh) SE.prodRefresh = function (id) {
    const f = SE.leadFreeze(); if (f) return msg(f);
    const p = SE.prods().find(x => x.id === id);
    if (p && hist()) { const nd = SE.binDesign(SE.prodDesign(SE.ptype(p.type)), p.type); if (nd.score <= p.d.score * 1.05) return 'Our chips already sell at the fastest speed grade the market needs (about ' + Math.round(((SE.LEAD_CAP || 1.15) - 1) * 100) + '% above the best rival). A faster grade comes when a rival catches up.'; }
    const why = baseRefresh(id);
    if (!why && p) {
      const full = p.d.score; p.d = SE.binDesign(p.d, p.type);
      // the news was written before the speed grade: show the score it really ships at
      const n = SE.S.news && SE.S.news[0]; if (n && p.d.score < full * 0.99 && n.t.indexOf('NEW GENERATION: ' + p.name) === 0) n.t = n.t.replace(Math.round(full) + ').', Math.round(p.d.score) + ' speed grade, 15% above its market; full technology ' + Math.round(full) + ').');
    }
    return why;
  };
  const baseLaunch = SE.prodLaunch;
  if (baseLaunch) SE.prodLaunch = function (typeId, name) {
    const before = SE.prods().map(p => p.id), why = baseLaunch(typeId, name);
    if (!why) SE.prods().filter(p => !before.includes(p.id)).forEach(p => { p.d = SE.binDesign(p.d, p.type); });
    return why;
  };

  // running research pauses: it sits out of the day's progress while the lead is too big
  const baseTick = SE.tick;
  SE.tick = function () {
    const S = SE.S, f = S && !S.over ? SE.leadFreeze() : null;
    if (S && !S.over) {
      if (f && !S.leadPaused) { S.leadPaused = S.day; SE.news('⏸️ ' + msg(f), 'research'); }
      else if (!f && S.leadPaused) { S.leadPaused = 0; SE.news('▶️ R&D resumes: a rival chip is within ' + Math.round((SE.LEAD_FREEZE - 1) * 100) + '% of ours again.', 'research'); }
    }
    if (!f || !S.active || !S.active.length) return baseTick.apply(this, arguments);
    const held = S.active.filter(a => SE.isScoreResearch(a.id)); S.active = S.active.filter(a => !SE.isScoreResearch(a.id));
    try { return baseTick.apply(this, arguments); } finally { S.active = held.concat(S.active); }
  };
  // advice: no research / tape-out / crystal / new generation while paused, one clear note instead
  const baseAdvice = SE.advice;
  SE.advice = function () {
    let out = baseAdvice(); const f = SE.leadFreeze();
    if (hist()) out = out.filter(a => { if (!(a.act && a.act.t === 'prefresh')) return true; const p = SE.prods().find(x => x.id === a.act.id); return !p || SE.binDesign(SE.prodDesign(SE.ptype(p.type)), p.type).score > p.d.score * 1.05; });
    if (!f) return out;
    out = out.filter(a => !(a.act && ((a.act.t === 'research' && SE.isScoreResearch(a.act.id)) || a.act.t === 'prefresh' || a.act.t === 'cool' || (a.act.t === 'upgrade' && (a.act.what === 'tapeout' || a.act.what === 'crystal')))));
    out.unshift({ role: 'cto', pri: 50, title: 'R&D paused: we lead by ' + Math.round((f.lead - 1) * 100) + '%', reason: msg(f) + ' Meanwhile: build capacity, set prices, grow the brand and open new markets.', cost: 0, act: null });
    return out;
  };
})(window.SE);
