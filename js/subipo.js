/* ============================================================================
 * SILICON EMPIRE - take a subsidiary public (IPO)
 *  Needs 12 months of trading history and sales. You choose how much of it to sell
 *  (you always keep at least 51%: control and synergies stay).
 *  The subsidiary is its own company: it issues NEW shares and the money always goes into
 *  ITS OWN cash, never to the parent. (The parent's stake is diluted; it can get money
 *  back only through dividends, which are shared with the outside shareholders.)
 *  Valuation (SIM, real-world rules of thumb): cash + the bigger of
 *  sales × (1 + 3 × growth) and yearly profit × (12 + 40 × growth). IPOs are priced
 *  about 10% below that (so the first day usually "pops"), and banks keep a 7% fee.
 *  After the IPO the share price moves every day around the fair value. Outside
 *  shareholders get their share of dividends; you can sell more later (down to 51%)
 *  or buy everyone out again with a 25% premium (take it private).
 *  Engine part is DOM-free; the buttons and the IPO window load only with the UI.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, clamp = SE.clamp, R = () => SE.rnd();
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const subOf = (id) => SE.subs().find(x => x.id === id);
  SE.IPO_FEE = 0.07; SE.IPO_DISCOUNT = 0.9; SE.IPO_MIN_KEEP = 0.51;
  const growthOf = (sub) => { const s = SE.seg(sub.seg), y = Math.max(0, SE.yearFrac() - s.from); return s.g * Math.pow(0.96, y); };
  SE.subFair = function (sub) {
    const h = sub.hist.slice(-12), k = 12 / Math.max(1, h.length), rev = h.reduce((a, x) => a + x.rev, 0) * k, net = h.reduce((a, x) => a + x.net, 0) * k, g = growthOf(sub);
    const q = 0.7 + sub.quality / 150;    // better tech, higher multiple
    return { rev, net, g, v: Math.max(0, sub.cash) + Math.max(rev * (1 + 3 * g) * q, net * (12 + 40 * g) * q, 0) };
  };
  SE.subTicker = (sub) => { const w = sub.name.toUpperCase().replace(/[^A-Z ]/g, '').split(/\s+/).filter(Boolean); let t = w.length > 1 ? w.map(x => x[0]).join('') : (w[0] || 'SUB').slice(0, 4); if (t.length < 3) t = (w[0] || 'SUB').slice(0, 4 - t.length + 1) + t.slice(1); return t.slice(0, 4); };
  SE.subStake = (sub) => sub.pub ? sub.pub.own / sub.pub.shares : 1;
  SE.subCap = (sub) => sub.pub ? sub.pub.shares * sub.pub.px : SE.subFair(sub).v;
  // why it cannot go public (or sell more) right now, '' if it can
  SE.ipoCheck = function (sub) {
    if (!sub) return 'Not found.';
    if (sub.pub && SE.subStake(sub) <= SE.IPO_MIN_KEEP + 0.005) return 'You already sold the most you can (you must keep 51% to control it).';
    if (sub.hist.length < 12) return 'Investors want 12 months of results first (' + sub.hist.length + ' so far).';
    const f = SE.subFair(sub); if (f.rev <= 0) return 'It has no sales yet.';
    const min = 500000 * SE.infl(); if (f.v < min) return 'Too small for the stock market: worth about ' + fmt$(f.v) + ', needs ' + fmt$(min) + '.';
    if (SE.S.cash < 0) return 'The parent company must have positive cash.';
    return '';
  };
  // a preview (and the plan used by SE.subIpo): pct = share of the company offered now, mode 'new' | 'sell'
  SE.ipoQuote = function (sub, pct, mode) {
    const f = SE.subFair(sub), stake = SE.subStake(sub), maxPct = Math.max(0, stake - SE.IPO_MIN_KEEP);
    pct = clamp(pct, 0, maxPct);
    const pre = sub.pub ? sub.pub.shares * sub.pub.px : f.v * SE.IPO_DISCOUNT;     // follow-ons are priced at the market
    const shares0 = sub.pub ? sub.pub.shares : Math.max(1e5, Math.round(pre / 18 / 1000) * 1000), px = pre / shares0;
    let n, own, shares;
    if (mode === 'new') { n = Math.round(shares0 * pct / (1 - pct)); shares = shares0 + n; own = (sub.pub ? sub.pub.own : shares0); if (own / shares < SE.IPO_MIN_KEEP) { n = Math.floor(own / SE.IPO_MIN_KEEP - shares0); shares = shares0 + n; } }
    else { n = Math.round(shares0 * pct); shares = shares0; own = (sub.pub ? sub.pub.own : shares0) - n; }
    const gross = n * px, fee = gross * SE.IPO_FEE;
    return { f, px, n, shares, own: mode === 'new' ? own : own, stakeAfter: (mode === 'new' ? own : own) / shares, gross, fee, net: gross - fee, cap: shares * px, to: mode === 'new' ? sub.name : SE.S.company, maxPct };
  };
  SE.subIpo = function (id, pct) {
    const mode = 'new';   // always new shares: the money belongs to the subsidiary
    const S = SE.S, sub = subOf(id), why = SE.ipoCheck(sub); if (why) return why;
    const q = SE.ipoQuote(sub, pct, mode); if (q.n <= 0) return 'Choose how much to sell.';
    const first = !sub.pub;
    if (first) sub.pub = { tk: SE.subTicker(sub), shares: q.shares, own: q.own, px: q.px, ipoPx: q.px, ipoDay: S.day, h: [], raised: 0 };
    else { sub.pub.shares = q.shares; sub.pub.own = q.own; }
    if (mode === 'new') { sub.cash += q.net; sub.invested += 0; } else { S.cash += q.net; S.month.stockNet = (S.month.stockNet || 0) + q.net; }
    sub.pub.raised += q.net;
    if (first) sub.pub.px = q.px * (1 + 0.05 + 0.1 * R());      // first-day pop
    SE.news((first ? 'IPO: ' + sub.name + ' listed as ' + sub.pub.tk + ' at ' + fmt$(q.px) + ' a share' : sub.name + ' (' + sub.pub.tk + ') sold more shares at ' + fmt$(q.px)) + '. ' + q.n.toLocaleString() + ' shares raised ' + fmt$(q.net) + ' after the 7% bank fee, paid to ' + q.to + '. ' + S.company + ' now owns ' + Math.round(q.stakeAfter * 100) + '%.', 'good');
    return '';
  };
  // take it private again: buy every outside share at a 25% premium
  SE.buyoutCost = (sub) => sub.pub ? (sub.pub.shares - sub.pub.own) * sub.pub.px * 1.25 : 0;
  SE.subBuyout = function (id) {
    const S = SE.S, sub = subOf(id); if (!sub || !sub.pub) return 'It is not listed.';
    const c = SE.buyoutCost(sub); if (c > S.cash) return 'Buying out the other shareholders costs ' + fmt$(c) + ' (market price + 25%).';
    S.cash -= c; S.month.stockNet = (S.month.stockNet || 0) - c;
    SE.news(S.company + ' bought out the other shareholders of ' + sub.name + ' for ' + fmt$(c) + ' and took it private (' + sub.pub.tk + ' delisted).', 'good');
    sub.pub = null; return '';
  };
  // daily share price: random walk pulled toward fair value per share
  const baseDay = SE.stockDay;
  SE.stockDay = function (init) {
    const r = baseDay.apply(this, arguments);
    if (!init && SE.S && SE.S.subs) SE.S.subs.forEach(sub => {
      const p = sub.pub; if (!p) return;
      const fair = Math.max(0.01, SE.subFair(sub).v / p.shares), vol = 0.4;
      p.px = Math.max(0.05, p.px * Math.exp(0.004 * Math.log(fair / p.px) + vol / Math.sqrt(365) * gauss() - vol * vol / 730));
      if (SE.S.day % 7 === 0) { p.h.push(+p.px.toFixed(2)); if (p.h.length > 260) p.h.shift(); }
    });
    return r;
  };
  // dividends are shared with the outside shareholders; capital you add buys new shares at the market price
  const baseDiv = SE.subDividend;
  SE.subDividend = function (id, amt) {
    const sub = subOf(id); if (!sub || !sub.pub) return baseDiv(id, amt);
    const S = SE.S; amt = Math.min(Math.floor(+amt || 0), Math.max(0, sub.cash)); if (amt <= 0) return sub.name + ' has no spare cash.';
    const st = SE.subStake(sub), mine = amt * st; sub.cash -= amt; sub.dividends += mine; S.cash += mine; S.month.stockNet = (S.month.stockNet || 0) + mine;
    SE.news(sub.name + ' (' + sub.pub.tk + ') paid a ' + fmt$(amt) + ' dividend: ' + fmt$(mine) + ' to ' + S.company + ' (' + Math.round(st * 100) + '%), ' + fmt$(amt - mine) + ' to other shareholders.', 'good'); return '';
  };
  const baseInj = SE.subInject;
  SE.subInject = function (id, amt) {
    const sub = subOf(id), w = baseInj(id, amt); if (w || !sub || !sub.pub) return w;
    const n = Math.floor(amt / sub.pub.px); sub.pub.shares += n; sub.pub.own += n; return '';
  };
  // the group owns only its stake of a listed subsidiary
  const baseVal = SE.subValue;
  SE.subValue = (sub) => sub.pub ? sub.pub.own * sub.pub.px : baseVal(sub);
})(window.SE);

/* ---------------------------------------------------------------- buttons on the Group page + IPO window */
(function () {
  const U = window.UI; if (!U || !U.PAGES || !U.PAGES.group) return;
  const H = U.h, { esc, fm } = H;
  U.ipo = U.ipo || { pct: 0.25 }; U.ipo.mode = 'new';
  function extra(sub) {
    const p = sub.pub;
    if (!p) { const why = SE.ipoCheck(sub); return `<button class="btn sm gold" data-act="ipoOpen" data-id="${sub.id}" title="${esc(why || 'List it on the stock market')}">🔔 IPO${why ? ' 🔒' : ''}</button>`; }
    const ch = p.px / p.ipoPx - 1;
    return `<button class="btn sm gold" data-act="ipoOpen" data-id="${sub.id}">📈 ${esc(p.tk)} ${fm(p.px)} <small class="${ch < 0 ? 'r' : 'g'}">${ch >= 0 ? '+' : ''}${Math.round(ch * 100)}%</small></button>`;
  }
  const base = U.PAGES.group;
  U.PAGES.group = function () {
    let h = base();
    SE.subs().forEach(sub => {
      const key = `data-act="subOpen" data-id="${sub.id}"`, i = h.indexOf(key); if (i < 0) return;
      const j = h.indexOf('</button>', i) + 9; h = h.slice(0, j) + extra(sub) + h.slice(j);
      // ownership line: its own shares, owned by the parent (and the public after an IPO)
      const p = sub.pub, own = p ? `👑 ${esc(SE.S.company)} owns <b class="c">${(SE.subStake(sub) * 100).toFixed(1)}%</b> (${Math.round(p.own).toLocaleString()} of ${Math.round(p.shares).toLocaleString()} shares) · public ${((1 - SE.subStake(sub)) * 100).toFixed(1)}% · ${esc(p.tk)}`
        : `👑 Own company, own shares: <b class="c">100%</b> owned by ${esc(SE.S.company)}`;
      const k = h.indexOf('<div class="row-btns">', h.lastIndexOf('data-act="subOpen"', i) > -1 ? h.lastIndexOf('<div class="panel subco', i) : i);
      if (k > -1 && k < i) h = h.slice(0, k) + `<div class="muted" style="font-size:11.5px;margin:0 0 6px">${own}</div>` + h.slice(k);
    });
    return h;
  };
  function win(sub) {
    const p = sub.pub, why = SE.ipoCheck(sub), I = U.ipo, f = SE.subFair(sub), stake = SE.subStake(sub);
    const maxPct = Math.max(0, stake - SE.IPO_MIN_KEEP), opts = [0.1, 0.2, 0.25, 0.3, 0.4, 0.49].filter(x => x <= maxPct + 1e-9);
    if (!opts.includes(I.pct)) I.pct = opts.length ? opts[Math.min(2, opts.length - 1)] : 0;
    const q = !why && I.pct ? SE.ipoQuote(sub, I.pct, I.mode) : null;
    let h = `<h2>${p ? '📈 ' + esc(sub.name) + ' · ' + esc(p.tk) : '🔔 Take ' + esc(sub.name) + ' public (IPO)'}</h2>`;
    if (p) {
      h += `<div class="tiles"><div class="tile"><small>Share price</small><b class="g">${fm(p.px)}</b></div><div class="tile"><small>IPO price</small><b>${fm(p.ipoPx)}</b></div><div class="tile"><small>Market value</small><b class="a">${fm(p.shares * p.px)}</b></div><div class="tile"><small>You own</small><b class="c">${(stake * 100).toFixed(1)}%</b></div><div class="tile"><small>Your stake is worth</small><b class="a">${fm(p.own * p.px)}</b></div><div class="tile"><small>Raised so far</small><b>${fm(p.raised)}</b></div></div>
        ${p.h.length > 1 ? H.chart([{ v: p.h.slice(-104), c: '#FFC940', l: p.tk + ' share price' }], 560, 150) : '<p class="muted">The price chart starts next week.</p>'}`;
    } else {
      h += `<p class="lead">Sell part of ${esc(sub.name)} on the stock market. You keep control (at least 51%), so it keeps helping ${esc(SE.S.company.replace(/\.$/, ''))}. Outside shareholders then get their share of every dividend.</p>
        <div class="tiles"><div class="tile"><small>Sales, last 12 months</small><b class="g">${fm(f.rev)}</b></div><div class="tile"><small>Profit, last 12 months</small><b class="${f.net < 0 ? 'r' : 'a'}">${fm(f.net)}</b></div><div class="tile"><small>Market growth</small><b>${Math.round(f.g * 100)}%/yr</b></div><div class="tile"><small>Fair value</small><b class="a">${fm(f.v)}</b></div></div>`;
    }
    if (why) h += `<p class="r" style="margin-top:10px">🔒 ${esc(why)}</p>`;
    else {
      h += `<h4>${p ? 'Sell more shares (follow-on offering)' : 'How much to sell'}</h4><div class="seg">${opts.map(x => `<button data-act="ipoPct" data-id="${sub.id}" data-v="${x}" class="${I.pct === x ? 'on' : ''}">${Math.round(x * 100)}%</button>`).join('')}</div>
        <h4>Where the money goes</h4><p style="font-size:12.5px;margin:4px 0">💰 ${esc(sub.name)} is its own company: it issues <b>new shares</b> and the money goes into <b class="g">its own cash</b> (to grow it), not to ${esc(SE.S.company.replace(/\.$/, ''))}.${esc(SE.S.company)} keeps all its shares, so its stake becomes a smaller % of a bigger company.</p>`;
      if (q) h += `<div class="formula">${q.n.toLocaleString()} shares × ${fm(q.px)}${p ? ' (market price)' : ' (fair value less a 10% IPO discount)'} = ${fm(q.gross)} − 7% bank fee ${fm(q.fee)} = <b class="g">${fm(q.net)}</b> to ${esc(q.to)}<small>Company value at this price ${fm(q.cap)} · you will own <b>${Math.round(q.stakeAfter * 100)}%</b> (${fm(q.stakeAfter * q.cap)})</small></div>
        <div class="row-actions"><button class="btn" data-act="closeModal">Cancel</button><button class="btn gold" data-act="ipoGo" data-id="${sub.id}">${p ? 'Sell shares' : '🔔 Ring the bell: go public'}</button></div>`;
    }
    if (p) h += `<h4>Take it private again</h4><div class="row-btns"><button class="btn sm red" data-act="ipoBuyout" data-id="${sub.id}">Buy out the other shareholders: ${fm(SE.buyoutCost(sub))}</button><span class="muted" style="font-size:12px">market price + 25% premium</span></div>`;
    if (why || !q) h += `<div class="row-actions"><button class="btn" data-act="closeModal">Close</button></div>`;
    H.modal(h);
  }
  const sub = (el) => SE.subs().find(x => x.id === el.dataset.id);
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else { H.closeModal(); if (ok) H.toast(ok, 'good'); } U.refresh(true); };
  Object.assign(U.ACT, {
    ipoOpen: (el) => { const s = sub(el); if (s) win(s); },
    ipoPct: (el) => { U.ipo.pct = +el.dataset.v; win(sub(el)); },

    ipoGo: (el) => { const s = sub(el), first = !s.pub; done(SE.subIpo(s.id, U.ipo.pct, U.ipo.mode), first ? '🔔 ' + s.name + ' is now listed as ' + (s.pub ? s.pub.tk : '') + '!' : 'Shares sold.'); },
    ipoBuyout: (el) => done(SE.subBuyout(el.dataset.id), 'Taken private again.')
  });
  if (U.HELP && U.HELP.group) U.HELP.group.push('🔔 IPO: after 12 months of sales a subsidiary can go public. Sell up to 49% (you keep control). It is its own company: it issues new shares and the money goes into its own cash, not to the parent. Outside shareholders then share its dividends; buy them out later to take it private.');
})();
