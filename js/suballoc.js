/* ============================================================================
 * SILICON EMPIRE - subsidiary allocation: a share of the group's cash for subsidiaries
 *  You choose what % of the group's cash (parent cash + subsidiaries' cash) should be
 *  working in subsidiaries, and how it is split between them:
 *    - Auto: the CEO splits it (more for profitable, sold-out companies; less for
 *      companies that keep losing money). A weak CEO splits more evenly.
 *    - Manual: you set each subsidiary's % of the allocation.
 *  Every month the group treasury rebalances: subsidiaries below their target get capital
 *  from the parent. Money is NEVER taken back automatically: each subsidiary is its own
 *  company and its CEO reinvests it (subreinvest.js). Only YOU can call a dividend
 *  (Pay dividend button). The parent always keeps 3 months of its fixed costs.
 *  Engine part is DOM-free; the Group page panel is added only when the UI is loaded.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, clamp = SE.clamp;
  SE.subAlloc = () => { const S = SE.S; return S.subAlloc || (S.subAlloc = { on: false, pct: 10, mode: 'auto', w: {}, sweep: true, log: [] }); };
  const last = (sub, n) => sub.hist.slice(-n);
  // the CEO's (or an even) split of the allocation
  SE.subAllocWeights = function () {
    const S = SE.S, A = SE.subAlloc(), subs = SE.subs(); if (!subs.length) return {};
    const out = {}, eq = 1 / subs.length;
    if (A.mode === 'manual') {
      let sum = 0; subs.forEach(s => { const v = A.w[s.id] != null ? Math.max(0, +A.w[s.id]) : 100 / subs.length; out[s.id] = v; sum += v; });
      subs.forEach(s => out[s.id] = sum > 0 ? out[s.id] / sum : eq); return out;
    }
    const ceo = S.execs && S.execs.ceo, k = ceo ? clamp(SE.execSkill('ceo', 'strat') / 100, 0, 1) : 0;
    let sum = 0;
    subs.forEach(s => {
      const h = last(s, 6), net = h.reduce((a, x) => a + x.net, 0), l = h[h.length - 1] || {};
      let w = 1;
      if (net > 0) w += 0.5;
      if (l.util > 0.9 && s.lvl < 10 && l.net > 0) w += 2;          // sold out and profitable: money buys growth
      if (h.length >= 6 && net < 0) w = 0.3;                        // half a year of losses: starve it
      if (s.lvl >= 10 && (l.util || 0) < 0.9) w *= 0.6;            // at full size and not sold out: needs less
      out[s.id] = w; sum += w;
    });
    subs.forEach(s => out[s.id] = eq + (out[s.id] / sum - eq) * k);
    return out;
  };
  SE.subAllocPlan = function () {
    const S = SE.S, A = SE.subAlloc(), subs = SE.subs(), lastRev = (S.hist[S.hist.length - 1] || {}).rev || 0;
    const reserve = Math.max((SE.fixedMonthly ? SE.fixedMonthly() : 0) * 6, lastRev * 0.5);   // parent keeps 6 months of fixed costs (or half a month of sales) for its own R&D and plants
    const inSubs = subs.reduce((a, s) => a + Math.max(0, s.cash), 0), total = Math.max(0, S.cash) + inSubs;
    const target = Math.max(0, Math.min(total * A.pct / 100, total - reserve)), W = SE.subAllocWeights();
    const rows = subs.map(s => {
      const t = target * (W[s.id] || 0), l = s.hist[s.hist.length - 1] || {};
      const keep = l.util > 0.9 && s.lvl < 10 ? SE.lvlCost(s) * 1.5 : 0;      // saving up to expand: do not take it away
      const hi = Math.max(t * 1.25, t + keep);
      const cap = Math.min(t, SE.subNeedCash ? SE.subNeedCash(s) : t);   // never more than it can put to work (plants + reserve)
      return { s, w: W[s.id] || 0, t, hi, need: cap, move: s.cash < cap ? cap - s.cash : 0 };   // top-ups only: surplus stays in the subsidiary
    });
    return { reserve, inSubs, total, target, rows };
  };
  SE.subRebalance = function (manual) {
    const S = SE.S, A = SE.subAlloc(); if (!A.on && !manual) return '';
    if (!SE.subs().length) return 'No subsidiaries yet.';
    const plan = SE.subAllocPlan(), minMove = Math.max(1000 * SE.infl(), plan.target * 0.02), done = [];
    // returns first: frees parent cash for the top-ups
    plan.rows.filter(r => r.move < -minMove).forEach(r => { const amt = Math.floor(-r.move); if (!SE.subDividend(r.s.id, amt)) done.push('↑ ' + r.s.name + ' returned ' + fmt$(amt)); });
    plan.rows.filter(r => r.move > minMove).sort((a, b) => b.w - a.w).forEach(r => {
      const room = Math.max(0, S.cash - plan.reserve), amt = Math.floor(Math.min(r.move, room)); if (amt < minMove) return;
      if (!SE.subInject(r.s.id, amt)) done.push('↓ ' + r.s.name + ' +' + fmt$(amt));
    });
    const txt = done.length ? done.join('; ') : 'On target: no transfers needed.';
    A.log.unshift({ d: S.day, t: txt, target: plan.target, n: done.length }); if (A.log.length > 40) A.log.length = 40;
    if (done.length) SE.news('GROUP TREASURY: ' + A.pct + '% of group cash for subsidiaries (' + fmt$(plan.target) + '). ' + txt, 'info');
    return '';
  };
  SE.subAllocSet = function (k, v) {
    const A = SE.subAlloc();
    if (k === 'on') A.on = !!v; if (k === 'pct') A.pct = clamp(Math.round(+v || 0), 0, 80); if (k === 'mode') A.mode = v === 'manual' ? 'manual' : 'auto'; if (k === 'sweep') A.sweep = !!v;
    if (k === 'w') { A.w[v.id] = clamp(Math.round(+v.v || 0), 0, 100); A.mode = 'manual'; }
    if (k === 'even') { A.w = {}; SE.subs().forEach(s => A.w[s.id] = Math.round(100 / SE.subs().length)); A.mode = 'manual'; }
  };
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { if (prevAfter) prevAfter(); if (SE.S && SE.S.subAlloc && SE.S.subAlloc.on) SE.subRebalance(false); };
  // while the allocation runs the funding, the CEO stops asking to fund subsidiaries one by one
  const baseAdvice = SE.advice;
  SE.advice = function () { const a = baseAdvice(); return SE.S && SE.S.subAlloc && SE.S.subAlloc.on ? a.filter(x => !(x.act && x.act.t === 'cinj')) : a; };
})(window.SE);

/* ---------------------------------------------------------------- Group page panel */
(function () {
  const U = window.UI; if (!U || !U.PAGES || !U.PAGES.group) return;
  const H = U.h, { esc, fm } = H;
  function panel() {
    const S = SE.S, A = SE.subAlloc(), subs = SE.subs(); if (!subs.length) return '';
    const p = SE.subAllocPlan(), ceo = S.execs && S.execs.ceo, lg = A.log.slice(0, 3);
    const rows = p.rows.map(r => {
      const act = !A.on ? `<span class="muted">⏸ off${r.move > 0 ? ' · would get ' + fm(r.move) : r.move < 0 ? ' · would return ' + fm(-r.move) : ''}</span>` : r.move > 0 ? `<span class="c">↓ top up ${fm(r.move)}</span>` : r.move < 0 ? `<span class="a">↑ return ${fm(-r.move)}</span>` : '<span class="g">✓ on target</span>';
      const wcell = A.mode === 'manual' ? `<input type="number" class="qty saW" data-id="${r.s.id}" min="0" max="100" step="5" value="${A.w[r.s.id] != null ? A.w[r.s.id] : Math.round(100 / subs.length)}" style="width:70px"> <small class="muted">→ ${Math.round(r.w * 100)}%</small>` : `<b>${Math.round(r.w * 100)}%</b>`;
      return `<tr><td>${SE.seg(r.s.seg).icon} ${esc(r.s.name)}</td><td class="n">${wcell}</td><td class="n">${fm(r.t)}</td><td class="n ${r.s.cash < 0 ? 'r' : ''}">${fm(r.s.cash)}</td><td>${act}</td></tr>`;
    }).join('');
    return `<div class="panel salloc"><h4 class="muted" style="margin:0 0 8px">💰 SUBSIDIARY ALLOCATION · SHARE OF GROUP CASH</h4>
      <div class="row-btns"><div class="seg"><button data-act="saSet" data-k="on" data-v="0" class="${A.on ? '' : 'on'}">Off (you fund them)</button><button data-act="saSet" data-k="on" data-v="1" class="${A.on ? 'on' : ''}">On: rebalance every month</button></div></div>
      ${A.on ? `<div class="g" style="font-size:12.5px;margin:6px 0">✅ ON: every month ${esc(S.company)} moves real cash so each subsidiary reaches its target.</div>` : `<div style="border:1px solid var(--gold);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:12.5px;color:var(--gold)">⏸ The allocation is <b>OFF</b>: no money moves. “Target cash” is only what each company <i>would</i> hold if you switch it on. Each subsidiary's real money is in <b>Cash now</b> (the same figure as its balance sheet). Pick a % or press <b>On</b> to start funding them.</div>`}
      <div class="fld"><small>Keep this share of the group's cash (${fm(p.total)}) in subsidiaries</small><div class="row-btns"><div class="seg">${[5, 10, 20, 30, 50].map(x => `<button data-act="saSet" data-k="pct" data-v="${x}" class="${A.pct === x ? 'on' : ''}">${x}%</button>`).join('')}</div><input type="number" id="saPct" class="qty" min="0" max="80" step="1" value="${A.pct}" style="width:70px"><span>% = <b class="a">${fm(p.target)}</b></span></div></div>
      <div class="fld"><small>Split between subsidiaries</small><div class="row-btns"><div class="seg"><button data-act="saSet" data-k="mode" data-v="auto" class="${A.mode === 'auto' ? 'on' : ''}">Auto: ${ceo ? 'CEO ' + esc(ceo.name) + ' decides' : 'even (hire a CEO to split it wisely)'}</button><button data-act="saSet" data-k="mode" data-v="manual" class="${A.mode === 'manual' ? 'on' : ''}">Manual: my %</button></div>${A.mode === 'manual' ? '<button class="btn sm" data-act="saSet" data-k="even">Split evenly</button>' : ''}
        </div></div>
      <table class="t"><tr><th>Subsidiary</th><th class="n">Share of allocation</th><th class="n">Target cash${A.on ? '' : ' (if on)'}</th><th class="n">Cash now (real)</th><th>Next month</th></tr>${rows}
        <tr class="tot"><td><b>Total</b></td><td class="n">100%</td><td class="n"><b>${fm(p.target)}</b></td><td class="n">${fm(p.inSubs)}</td><td><button class="btn sm cyan" data-act="saNow">Rebalance now</button></td></tr></table>
      <div class="muted" style="font-size:11.5px;margin-top:6px">${esc(S.company)} always keeps 3 months of fixed costs (${fm(p.reserve)}). ${A.mode === 'auto' ? 'Auto gives more to profitable, sold-out companies (money buys growth) and little to ones losing money for 6 months; a CEO with low strategy skill splits more evenly. ' : ''}Subsidiary CEOs with "expands on own" power spend the money on capacity. Money is never taken back: subsidiary CEOs reinvest it (capacity, R&amp;D). Only you can call a dividend (Pay dividend on its card).</div>
      ${lg.length ? `<div style="font-size:12px;margin-top:6px">${lg.map(x => `<div><span class="muted">${SE.fmtDate(x.d)}</span> · ${esc(x.t)}</div>`).join('')}</div>` : ''}</div>`;
  }
  const base = U.PAGES.group;
  U.PAGES.group = function () { const h = base(), pn = panel(); return pn ? h.replace('<div class="panel newsub">', pn + '<div class="panel newsub">') : h; };
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); };
  Object.assign(U.ACT, {
    saSet: (el) => { const k = el.dataset.k; SE.subAllocSet(k, k === 'sweep' ? el.checked : k === 'on' ? el.dataset.v === '1' : el.dataset.v);
      if (k === 'pct' && !SE.subAlloc().on) { SE.subAllocSet('on', true); return done('', 'Allocation switched ON: ' + el.dataset.v + '% of group cash. Money moves at the end of each month (or press Rebalance now).'); }
      done(''); },
    saNow: () => done(SE.subRebalance(true), 'Rebalanced: ' + (SE.subAlloc().log[0] || {}).t)
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!t) return;
    if (t.id === 'saPct') { SE.subAllocSet('pct', t.value); if (!SE.subAlloc().on) SE.subAllocSet('on', true); done('', 'Allocation ON: ' + SE.subAlloc().pct + '% of group cash.'); }
    if (t.classList && t.classList.contains('saW')) { SE.subAllocSet('w', { id: t.dataset.id, v: t.value }); done(''); }
  });
  if (U.HELP && U.HELP.group) U.HELP.group.push('💰 Subsidiary allocation: choose a % of the group\'s cash to keep in subsidiaries, split automatically by the CEO or by your own %. Every month under-funded ones are topped up; money is never taken back (their CEOs reinvest it). Only you can call a dividend.');
})();
