/* ============================================================================
 * SILICON EMPIRE - take YOUR company public (IPO of the parent)
 *  Needs 12 months of results, sales, and a company worth at least $2M (1971 dollars).
 *  The company sells NEW shares: the money (less a 7% bank fee) goes into the company's
 *  cash. Everyone who owns shares now (you, and executives with equity) is diluted by the
 *  same share. You must keep at least 51% to stay in control (same rule as executive
 *  equity), so follow-on offerings stop there.
 *  Being listed costs money every month (audits, reports, investor relations, exchange
 *  fees). The share price moves every day around the company's value per share.
 *  Your net worth = your stake × the market value. You can buy everyone out again with a
 *  25% premium (take it private): your stake and the executives' stakes grow back.
 *  Engine part is DOM-free; the panel on the Group page loads only with the UI.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, clamp = SE.clamp, R = () => SE.rnd();
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  SE.coTicker = () => { const w = SE.S.company.toUpperCase().replace(/\b(INC|CORP|LTD|LLC|CO)\.?$/, '').replace(/[^A-Z ]/g, '').split(/\s+/).filter(Boolean); let t = w.length > 1 ? w.map(x => x[0]).join('') : (w[0] || 'SEMI').slice(0, 4); if (t.length < 3) t = ((w[0] || 'SE') + 'X').slice(0, 2) + (w[1] || 'C')[0] + (w[2] ? w[2][0] : ''); return t.slice(0, 4); };
  SE.coPubCost = () => { const p = SE.S.pub; return p ? Math.max(4000 * SE.infl(), p.shares * p.px * 0.0004) : 0; };   // per month
  SE.coIpoCheck = function () {
    const S = SE.S;
    if (S.pub && S.founderStake <= 0.515) return 'You already own just 51%: selling more would cost you control of ' + S.company.replace(/\.$/, '') + '.';
    if (S.hist.length < 12) return 'Investors want 12 months of results first (' + S.hist.length + ' so far).';
    const rev = S.hist.slice(-12).reduce((a, h) => a + (h.rev || 0), 0); if (rev <= 0) return 'No sales in the last 12 months.';
    const v = SE.companyValue(), min = 2000000 * SE.infl(); if (v < min) return 'Too small to list: worth ' + fmt$(v) + ', the exchange wants ' + fmt$(min) + '.';
    if (S.cash < 0) return 'Cash must be positive.';
    return '';
  };
  SE.coIpoMax = () => Math.max(0, 1 - 0.51 / SE.S.founderStake);     // share of the company that can be sold now
  SE.coIpoQuote = function (pct) {
    const S = SE.S, p = S.pub; pct = clamp(pct, 0, SE.coIpoMax());
    const pre = p ? p.shares * p.px : SE.companyValue() * 0.9;      // IPO: 10% discount; follow-on: market price
    const shares0 = p ? p.shares : Math.max(1e6, Math.round(pre / 20 / 1000) * 1000), px = pre / shares0;
    const n = Math.round(shares0 * pct / (1 - pct)), gross = n * px, fee = gross * 0.07;
    return { pct, px, n, shares: shares0 + n, gross, fee, net: gross - fee, founderAfter: S.founderStake * (1 - pct), cap: (shares0 + n) * px };
  };
  SE.coIpo = function (pct) {
    const S = SE.S, why = SE.coIpoCheck(); if (why) return why;
    const q = SE.coIpoQuote(pct); if (q.n <= 0) return 'Choose how much to sell.';
    const first = !S.pub, k = 1 - q.pct;
    S.founderStake = +(S.founderStake * k).toFixed(5);
    Object.values(S.execs || {}).filter(Boolean).forEach(x => x.equity = +(x.equity * k).toFixed(4));
    if (first) S.pub = { tk: SE.coTicker(), shares: q.shares, px: q.px, ipoPx: q.px, ipoDay: S.day, h: [], raised: 0, pubPct: 0, costs: 0 };
    else S.pub.shares = q.shares;
    S.pub.pubPct = 1 - (1 - S.pub.pubPct) * k;                       // share owned by outside investors
    S.pub.raised += q.net; S.cash += q.net; S.month.stockNet = (S.month.stockNet || 0) + q.net;
    if (first) S.pub.px = q.px * (1.05 + 0.15 * R());
    SE.news((first ? '🔔 IPO: ' + S.company + ' is now listed as ' + S.pub.tk + ' at ' + fmt$(q.px) + ' a share' : S.company + ' sold new shares at ' + fmt$(q.px)) + '. Raised ' + fmt$(q.net) + ' after the 7% bank fee. ' + S.founder + ' now owns ' + (S.founderStake * 100).toFixed(1) + '%.', 'good');
    return '';
  };
  SE.coBuyoutCost = () => { const p = SE.S.pub; return p ? p.shares * p.pubPct * p.px * 1.25 : 0; };
  SE.coBuyout = function () {
    const S = SE.S, p = S.pub; if (!p) return 'Not listed.';
    const c = SE.coBuyoutCost(); if (c > S.cash) return 'Buying out the outside shareholders costs ' + fmt$(c) + ' (market price + 25%).';
    const k = 1 / (1 - p.pubPct);
    S.cash -= c; S.month.stockNet = (S.month.stockNet || 0) - c;
    S.founderStake = +Math.min(1, S.founderStake * k).toFixed(5); Object.values(S.execs || {}).filter(Boolean).forEach(x => x.equity = +(x.equity * k).toFixed(4));
    SE.news(S.company + ' bought back all public shares for ' + fmt$(c) + ' and is private again (' + p.tk + ' delisted).', 'good');
    S.pub = null; return '';
  };
  // daily price around the company's value per share; monthly listing costs
  const baseDay = SE.stockDay;
  SE.stockDay = function (init) {
    const r = baseDay.apply(this, arguments), p = SE.S && SE.S.pub;
    if (p && !init) {
      const fair = Math.max(0.01, SE.companyValue() / p.shares), vol = 0.35;
      p.px = Math.max(0.05, p.px * Math.exp(0.004 * Math.log(fair / p.px) + vol / Math.sqrt(365) * gauss() - vol * vol / 730));
      if (SE.S.day % 7 === 0) { p.h.push(+p.px.toFixed(2)); if (p.h.length > 260) p.h.shift(); }
    }
    return r;
  };
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    if (prevAfter) prevAfter(); const S = SE.S; if (!S || !S.pub) return;
    const c = SE.coPubCost(); S.cash -= c; S.month.exp = (S.month.exp || 0) + c; S.month.other = (S.month.other || 0) + c; S.pub.costs += c;
  };
  SE.coMarketCap = () => SE.S.pub ? SE.S.pub.shares * SE.S.pub.px : 0;
  const baseNW = SE.founderNetWorth;
  SE.founderNetWorth = () => SE.S.pub ? SE.S.founderStake * SE.coMarketCap() : baseNW();
  const baseCap = SE.capTable;
  SE.capTable = function () {
    const S = SE.S, rows = baseCap(); if (!S.pub) return rows;
    const out = rows.filter(r => r[0] !== 'Former executives'), used = out.reduce((a, r) => a + r[1], 0) + S.pub.pubPct * 100;
    out.push(['Public shareholders (' + S.pub.tk + ')', S.pub.pubPct * 100]); if (used < 99.95) out.push(['Former executives', 100 - used]);
    return out;
  };
})(window.SE);

/* ---------------------------------------------------------------- panel on the Group page */
(function () {
  const U = window.UI; if (!U || !U.PAGES || !U.PAGES.group) return;
  const H = U.h, { esc, fm } = H;
  U.coIpoPct = U.coIpoPct || 0.2;
  function panel() {
    const S = SE.S, p = S.pub, why = SE.coIpoCheck(), max = SE.coIpoMax(), opts = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4].filter(x => x <= max + 1e-9);
    if (!opts.includes(U.coIpoPct)) U.coIpoPct = opts.length ? opts[Math.min(2, opts.length - 1)] : 0;
    const q = !why && U.coIpoPct ? SE.coIpoQuote(U.coIpoPct) : null;
    let h = `<div class="panel coipo"><h4 class="muted" style="margin:0 0 8px">${p ? '📈 ' + esc(S.company) + ' ON THE STOCK MARKET · ' + esc(p.tk) : '🔔 TAKE ' + esc(S.company.toUpperCase()) + ' PUBLIC (IPO)'}</h4>`;
    if (p) {
      const ch = p.px / p.ipoPx - 1;
      h += `<div class="tiles"><div class="tile"><small>Share price</small><b class="g">${fm(p.px)} <small class="${ch < 0 ? 'r' : 'g'}">${ch >= 0 ? '+' : ''}${Math.round(ch * 100)}%</small></b></div><div class="tile"><small>Market value</small><b class="a">${fm(SE.coMarketCap())}</b></div><div class="tile"><small>You own</small><b class="c">${(S.founderStake * 100).toFixed(1)}%</b></div><div class="tile"><small>Your shares are worth</small><b class="a">${fm(SE.founderNetWorth())}</b></div><div class="tile"><small>Public owns</small><b>${(p.pubPct * 100).toFixed(1)}%</b></div><div class="tile"><small>Listing costs</small><b class="r">${fm(SE.coPubCost())}/mo</b></div></div>
        ${p.h.length > 1 ? H.chart([{ v: p.h.slice(-104), c: '#B6FF00', l: p.tk + ' share price' }], 640, 140) : '<p class="muted" style="font-size:12px">The price chart starts next week.</p>'}`;
    } else h += `<p class="muted" style="font-size:12.5px;margin:0 0 6px">Sell new shares to outside investors. The money goes into ${esc(S.company)}'s cash; you and executives with equity are diluted, but you keep control (at least 51%). Listed companies pay ${fm(Math.max(4000 * SE.infl(), 0))}+ a month for audits, reports and exchange fees.</p>`;
    if (why) h += `<p class="r" style="font-size:12.5px;margin:6px 0 0">🔒 ${esc(why)}</p>`;
    else if (q) h += `<div class="fld"><small>${p ? 'Sell more new shares (follow-on offering)' : 'How much of the company to sell'}</small><div class="seg">${opts.map(x => `<button data-act="coIpoPct" data-v="${x}" class="${U.coIpoPct === x ? 'on' : ''}">${Math.round(x * 100)}%</button>`).join('')}</div></div>
      <div class="formula">${q.n.toLocaleString()} new shares × ${fm(q.px)}${p ? ' (market price)' : ' (company value less a 10% IPO discount)'} = ${fm(q.gross)} − 7% bank fee = <b class="g">${fm(q.net)}</b> into ${esc(S.company)}<small>Value at this price ${fm(q.cap)} · ${esc(S.founder)} goes from ${(S.founderStake * 100).toFixed(1)}% to <b>${(q.founderAfter * 100).toFixed(1)}%</b></small></div>
      <button class="btn gold" data-act="coIpoGo">${p ? 'Sell new shares' : '🔔 Ring the bell: list ' + esc(S.company)}</button>`;
    if (p) h += ` <button class="btn sm red" data-act="coBuyout">Take private: buy back public shares for ${fm(SE.coBuyoutCost())}</button>`;
    return h + '</div>';
  }
  const base = U.PAGES.group;
  U.PAGES.group = function () { const h = base(), i = h.indexOf('<div class="toolbar">'); return i < 0 ? h : h.slice(0, i) + panel() + h.slice(i); };
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); };
  Object.assign(U.ACT, {
    coIpoPct: (el) => { U.coIpoPct = +el.dataset.v; U.page(); },
    coIpoGo: () => { const first = !SE.S.pub; done(SE.coIpo(U.coIpoPct), first ? '🔔 ' + SE.S.company + ' is listed!' : 'New shares sold.'); },
    coBuyout: () => done(SE.coBuyout(), SE.S.company + ' is private again.')
  });
  if (U.HELP && U.HELP.group) U.HELP.group.push('🔔 IPO for your own company: after 12 months of sales, sell new shares (you keep at least 51%). The cash goes to the company; listing costs money every month; buy the public out later to go private again.');
})();
