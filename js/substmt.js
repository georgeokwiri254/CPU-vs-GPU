/* ============================================================================
 * SILICON EMPIRE - each subsidiary's own financial statements + its link to the parent
 *  Every month a subsidiary now also records the money that moved between it and the
 *  parent (capital injected, dividends paid, shares sold to the public), so it gets a full
 *  income statement, balance sheet and cash-flow statement of its own.
 *  The parent owns its stake of each subsidiary: that stake's value is part of the
 *  parent's company value (the Group page shows the breakdown).
 *  Balance sheet (simple, SIM): assets = cash + plant & equipment (capacity bought, less
 *  10%/year depreciation, floor 30%); equity = paid-in capital + retained earnings;
 *  outside shareholders' part = minority interest.
 * ==========================================================================*/
(function (SE) {
  const subOf = (id) => SE.subs().find(x => x.id === id);
  // record parent <-> subsidiary money for the month
  const baseInj = SE.subInject;
  SE.subInject = function (id, amt) { const w = baseInj(id, amt); if (!w) { const s = subOf(id); if (s) s.mInj = (s.mInj || 0) + Math.floor(+amt || 0); } return w; };
  const baseDiv = SE.subDividend;
  SE.subDividend = function (id, amt) { const s = subOf(id), c0 = s ? s.cash : 0, w = baseDiv(id, amt); if (!w && s) s.mDiv = (s.mDiv || 0) + (c0 - s.cash); return w; };
  if (SE.subIpo) { const baseIpo = SE.subIpo; SE.subIpo = function (id, pct, mode) { const s = subOf(id), c0 = s ? s.cash : 0, w = baseIpo(id, pct, mode); if (!w && s) s.mEq = (s.mEq || 0) + (s.cash - c0); return w; }; }
  const baseMonth = SE.subsMonth;
  SE.subsMonth = function () {
    baseMonth();
    const d = SE.S.day;
    SE.subs().forEach(s => { const h = s.hist[s.hist.length - 1]; if (h && h.d === d) { h.inj = s.mInj || 0; h.div = s.mDiv || 0; h.eq = s.mEq || 0; s.mInj = 0; s.mDiv = 0; s.mEq = 0; } });
  };
  // statements: totals over the last n months (or a window)
  SE.subStatements = function (sub, from, to) {
    const h = sub.hist.slice(from, to), sum = (k) => h.reduce((a, x) => a + (x[k] || 0), 0);
    const rev = sum('rev'), cogs = sum('cogs'), fixed = sum('fixed'), rnd = sum('rnd'), other = sum('other'), pre = sum('pre'), tax = sum('tax'), net = sum('net');
    const capex = sum('capex'), inj = sum('inj'), div = sum('div'), eq = sum('eq');
    const startCash = h.length ? h[0].cash - (h[0].net - (h[0].capex || 0) + (h[0].inj || 0) - (h[0].div || 0) + (h[0].eq || 0)) : sub.cash;
    return { months: h.length, rev, cogs, gross: rev - cogs, fixed, rnd, other, pre, tax, net, capex, inj, div, eq, opCF: net, invCF: -capex, finCF: inj + eq - div, startCash, endCash: h.length ? h[h.length - 1].cash : sub.cash };
  };
  SE.subBalance = function (sub) {
    const age = (SE.S.day - sub.founded) / 365, plant = sub.capex || 0, dep = plant * Math.min(0.7, age * 0.1), ppe = plant - dep;
    const assets = Math.max(0, sub.cash) + ppe, debt = Math.max(0, -sub.cash);
    const paidIn = (sub.invested || 0) + (sub.pub ? sub.pub.raised : 0), equity = assets - debt, retained = equity - paidIn;
    const stake = SE.subStake ? SE.subStake(sub) : 1;
    return { cash: Math.max(0, sub.cash), plant, dep, ppe, assets, debt, paidIn, retained, equity, stake, minority: equity * (1 - stake), parentEq: equity * stake };
  };
  // how much of the parent's company value comes from each subsidiary
  SE.groupValue = function () {
    const total = SE.companyValue(), subs = SE.subs().map(s => ({ s, stake: SE.subStake ? SE.subStake(s) : 1, v: SE.subValue(s) }));
    const inSubs = subs.reduce((a, x) => a + x.v, 0);
    return { total, own: total - inSubs, inSubs, subs };
  };
})(window.SE);

/* ---------------------------------------------------------------- statements window + Group page link */
(function () {
  const U = window.UI; if (!U || !U.PAGES || !U.PAGES.group) return;
  const H = U.h, { esc, fm } = H;
  U.stTab = U.stTab || 'is';
  const row = (l, a, b, c, cls) => `<tr class="${cls || ''}"><td>${l}</td><td class="n ${a < 0 ? 'r' : ''}">${fm(a)}</td>${b != null ? `<td class="n ${b < 0 ? 'r' : ''}">${fm(b)}</td>` : ''}${c != null ? `<td class="n ${c < 0 ? 'r' : ''}">${fm(c)}</td>` : ''}</tr>`;
  function win(sub) {
    const S = SE.S, n = sub.hist.length, L = SE.subStatements(sub, -1), Y = SE.subStatements(sub, -12), P = n > 12 ? SE.subStatements(sub, Math.max(0, n - 24), n - 12) : null, B = SE.subBalance(sub), s = SE.seg(sub.seg);
    const gv = SE.groupValue(), val = SE.subValue(sub), share = gv.total > 0 ? val / gv.total : 0;
    const tabs = [['is', 'Income statement'], ['bs', 'Balance sheet'], ['cf', 'Cash flow'], ['link', 'Link to ' + S.company]];
    const hd = `<tr><th></th><th class="n">Last month</th><th class="n">Last 12 months</th>${P ? '<th class="n">Year before</th>' : ''}</tr>`;
    const r3 = (l, k, cls, neg) => row(l, (neg ? -1 : 1) * L[k], (neg ? -1 : 1) * Y[k], P ? (neg ? -1 : 1) * P[k] : null, cls);
    let body = '';
    if (U.stTab === 'is') body = `<table class="t">${hd}${r3('Revenue', 'rev', 'g')}${r3('Cost of goods sold', 'cogs', '', 1)}${r3('<b>Gross profit</b>', 'gross', 'tot')}${r3('Fixed costs & CEO pay', 'fixed', '', 1)}${r3('R&amp;D', 'rnd', '', 1)}${r3('Other (CEO signing bonuses)', 'other', '', 1)}${r3('<b>Profit before tax</b>', 'pre', 'tot')}${r3('Tax', 'tax', '', 1)}${r3('<b>Net profit</b>', 'net', 'tot')}</table>
      <p class="muted" style="font-size:12px">Gross margin last 12 months: <b>${Y.rev ? Math.round(Y.gross / Y.rev * 100) : 0}%</b> · net margin <b>${Y.rev ? Math.round(Y.net / Y.rev * 100) : 0}%</b>. Sales to ${esc(S.company)} are cost savings for the group, not revenue (no double counting).</p>`;
    if (U.stTab === 'bs') body = `<div class="grid2"><table class="t"><tr><th>Assets</th><th class="n">Now</th></tr>${row('Cash', B.cash)}${row('Plant &amp; equipment (at cost)', B.plant)}${row('less depreciation', -B.dep)}${row('<b>Total assets</b>', B.assets, null, null, 'tot')}</table>
      <table class="t"><tr><th>Liabilities &amp; equity</th><th class="n">Now</th></tr>${B.debt ? row('Overdraft', B.debt) : ''}${row('Paid-in capital (from ' + esc(S.company) + (sub.pub ? ' + IPO' : '') + ')', B.paidIn)}${row('Retained earnings', B.retained)}${row('<b>Equity</b>', B.equity, null, null, 'tot')}${sub.pub ? row('of which ' + esc(S.company) + ' (' + Math.round(B.stake * 100) + '%)', B.parentEq) + row('of which outside shareholders (minority interest)', B.minority) : ''}</table></div>
      <p class="muted" style="font-size:12px">Book value (equity) ${fm(B.equity)}. Market / estimated value ${fm(sub.pub ? sub.pub.shares * sub.pub.px : SE.subFair ? SE.subFair(sub).v : val)}: investors pay for future profits, not just assets.</p>`;
    if (U.stTab === 'cf') body = `<table class="t">${hd}${r3('Net profit', 'opCF')}${r3('<b>Cash from operations</b>', 'opCF', 'tot')}${r3('Capacity &amp; equipment bought', 'invCF')}${r3('<b>Cash from investing</b>', 'invCF', 'tot')}${r3('Capital from ' + esc(S.company), 'inj')}${r3('Shares sold to the public', 'eq')}${r3('Dividends paid', 'div', '', 1)}${r3('<b>Cash from financing</b>', 'finCF', 'tot')}
      ${row('Cash at start', L.startCash, Y.startCash, P ? P.startCash : null)}${row('<b>Cash at end</b>', L.endCash, Y.endCash, P ? P.endCash : null, 'tot')}</table>`;
    if (U.stTab === 'link') body = `<div class="tiles"><div class="tile"><small>${esc(S.company)} owns</small><b class="c">${(SE.subStake ? SE.subStake(sub) * 100 : 100).toFixed(1)}%</b></div><div class="tile"><small>Value of that stake</small><b class="a">${fm(val)}</b></div><div class="tile"><small>Share of ${esc(S.company)}'s value</small><b class="g">${(share * 100).toFixed(1)}%</b></div><div class="tile"><small>Dividends paid to parent (all time)</small><b>${fm(sub.dividends || 0)}</b></div><div class="tile"><small>Capital put in (all time)</small><b>${fm(sub.invested || 0)}</b></div></div>
      <div class="formula">${esc(S.company)} value ${fm(gv.total)} = own business ${fm(gv.own)} + subsidiaries ${fm(gv.inSubs)}<small>${gv.subs.map(x => esc(x.s.name) + ' ' + fm(x.v) + (x.stake < 1 ? ' (' + Math.round(x.stake * 100) + '% stake)' : '')).join(' · ')}</small></div>
      <p class="muted" style="font-size:12px">${sub.pub ? 'Listed: its value is your stake × the share price.' : 'Private: its value is estimated from its cash, its equipment and 5× its yearly profit.'} When this subsidiary grows, ${esc(S.company)}'s value grows with it. It also helps ${esc(S.company)}: ${esc(s.synTxt)}.</p>`;
    H.modal(`<h2>${U.subLogo ? U.subLogo(sub, 34) : ''} ${esc(sub.name)} <em>financial statements</em></h2><p class="muted" style="margin-top:-6px">${s.icon} ${esc(s.name)} · founded ${SE.fmtDate(sub.founded)} · ${n} months of results${sub.pub ? ' · listed as ' + esc(sub.pub.tk) : ''}</p>
      <div class="seg" style="margin-bottom:10px">${tabs.map(t => `<button data-act="stTab" data-id="${sub.id}" data-v="${t[0]}" class="${U.stTab === t[0] ? 'on' : ''}">${esc(t[1])}</button>`).join('')}</div>${body}
      <div class="row-actions"><button class="btn" data-act="closeModal">Close</button></div>`);
  }
  const base = U.PAGES.group;
  U.PAGES.group = function () {
    let h = base();
    SE.subs().forEach(sub => { const key = `data-act="subOpen" data-id="${sub.id}"`, i = h.indexOf(key); if (i < 0) return; const j = h.indexOf('</button>', i) + 9; h = h.slice(0, j) + `<button class="btn sm" data-act="stOpen" data-id="${sub.id}">📑 Statements</button>` + h.slice(j); });
    if (SE.subs().length) {
      const gv = SE.groupValue();
      const box = `<div class="formula">${esc(SE.S.company)} company value <b class="a">${fm(gv.total)}</b> = own business ${fm(gv.own)} + subsidiaries ${fm(gv.inSubs)} (${gv.total > 0 ? Math.round(gv.inSubs / gv.total * 100) : 0}%)<small>${gv.subs.map(x => esc(x.s.name) + ' ' + fm(x.v) + (x.stake < 1 ? ' (' + Math.round(x.stake * 100) + '%)' : '')).join(' · ')}</small></div>`;
      h = h.replace('<h3>Your subsidiaries</h3>', box + '<h3>Your subsidiaries</h3>');
    }
    return h;
  };
  Object.assign(U.ACT, {
    stOpen: (el) => { const s = SE.subs().find(x => x.id === el.dataset.id); if (s) win(s); },
    stTab: (el) => { U.stTab = el.dataset.v; const s = SE.subs().find(x => x.id === el.dataset.id); if (s) win(s); }
  });
})();
