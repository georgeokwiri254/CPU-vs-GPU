/* ============================================================================
 * SILICON EMPIRE - 📣 brand fund (linked to cash)
 *  Brand campaigns used to be sized only to revenue (2-4%), so a company sitting on a huge
 *  pile of cash could not turn it into reputation. The brand fund spends a chosen % of your
 *  SPARE cash every month (cash minus 6 months of fixed costs) on brand campaigns.
 *  The spend builds "brand equity" that fades slowly (5% a month, like real ad memory),
 *  and equity adds up to 30 brand points with diminishing returns (real: Intel Inside 1991,
 *  ~$250M a year, took Intel from a parts maker to one of the best-known brands).
 *  Cost goes through the Marketing row of the books (tax deductible). Engine part DOM-free.
 * ==========================================================================*/
(function (SE) {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  SE.BRAND_FUND_PCTS = [0, 0.5, 1, 2, 3, 5];
  SE.BRAND_EQ_FADE = 0.05;             // share of brand equity forgotten each month
  SE.BRAND_FUND_MAX = 30;              // most points the fund can add
  SE.brandFund = function () {
    const S = SE.S; if (!S) return { on: false, pct: 0 };
    if (!S.brandFund) S.brandFund = { on: true, pct: 1 };
    return S.brandFund;
  };
  SE.brandReserve = () => (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 6;
  // what the fund will spend at the next month end
  SE.brandFundSpend = function () {
    const S = SE.S, f = SE.brandFund(); if (!f.on || !f.pct || !S.ops) return 0;
    return Math.max(0, Math.round((S.cash - SE.brandReserve()) * f.pct / 100));
  };
  // equity needed for about 2/3 of the maximum points (grows with inflation)
  SE.brandEqScale = () => 60e6 * (SE.infl ? SE.infl() : 1);
  SE.brandFundPoints = (eq) => SE.BRAND_FUND_MAX * (1 - Math.exp(-(eq != null ? eq : ((SE.S.ops && SE.S.ops.brandEq) || 0)) / SE.brandEqScale()));

  // the brand target gets a 6th part: the brand fund
  const baseParts = SE.brandParts;
  if (baseParts) SE.brandParts = function () {
    const b = baseParts(), fund = SE.brandFundPoints();
    b.fund = fund; b.total = clamp(b.total + fund, 3, 99);
    return b;
  };
  // spend at month end, booked as marketing
  const basePeople = SE.peopleMonth;
  if (basePeople) SE.peopleMonth = function (gross) {
    const out = basePeople(gross), S = SE.S, spend = SE.brandFundSpend();
    out.mkt = (out.mkt || 0) + spend; S.brandAdLast = spend;
    if (S.ops) S.ops.brandEq = ((S.ops.brandEq || 0) * (1 - SE.BRAND_EQ_FADE)) + spend;
    return out;
  };
  // brand moves a bit faster toward its target while the fund runs (campaigns are visible)
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    if (prevAfter) prevAfter();
    const S = SE.S, o = S.ops; if (!o || !S.brandAdLast) return;
    const b = SE.brandParts(); o.brand = clamp(o.brand + (b.total - o.brand) * 0.05, 1, 99);
  };
})(window.SE);

/* ---------------------------------------------------------------- UI: Finance + Decisions panel */
(function () {
  const U = window.UI; if (!U || !U.PAGES) return;
  const H = U.h, { esc, fm } = H;
  U.brandFundBox = function () {
    const S = SE.S; if (!S || !S.ops) return '';
    const f = SE.brandFund(), spend = SE.brandFundSpend(), eq = S.ops.brandEq || 0, pts = SE.brandFundPoints(), b = SE.brandParts();
    const steadyEq = spend / SE.BRAND_EQ_FADE, steadyPts = SE.brandFundPoints(steadyEq);
    const rivals = SE.ratings ? SE.ratings('main').filter(r => !r.me) : [], top = rivals.length ? Math.max(...rivals.map(r => r.brand)) : 0;
    return `<div class="panel bfund"><h3 style="margin-top:0">📣 Brand fund <span class="tag sim">SIM</span></h3>
      <p class="muted" style="font-size:12.5px">Spend a share of your <b>spare cash</b> (cash minus 6 months of fixed costs = <b class="g">${fm(Math.max(0, S.cash - SE.brandReserve()))}</b>) on brand campaigns every month. Campaigns build brand equity that fades 5% a month, worth up to <b>${SE.BRAND_FUND_MAX}</b> brand points. Real example: Intel Inside (1991) put ~$250M a year into the brand.</p>
      <div class="row-btns"><div class="seg"><button data-act="bfSet" data-v="auto" class="${f.auto !== false ? 'on' : ''}">🤖 Auto: ${S.execs && S.execs.cmo ? 'CMO ' + esc(S.execs.cmo.name) : 'CMO / CEO'} decides</button>${SE.BRAND_FUND_PCTS.map(x => `<button data-act="bfSet" data-v="${x}" class="${f.auto === false && (f.on ? f.pct : 0) === x ? 'on' : ''}">${x ? x + '%' : 'Off'}</button>`).join('')}</div><span class="muted" style="font-size:12px">of spare cash / month${f.auto !== false ? ' · now ' + (f.on ? f.pct + '%' : 'off') + (SE.brandNeed ? ' (brand ' + Math.round(SE.brandNeed().me) + ' vs best rival ' + Math.round(SE.brandNeed().top) + ')' : '') : ''}</span></div>
      ${f.auto !== false ? '<p class="muted" style="font-size:12px;margin:4px 0 0">Auto: the further behind the best rival brand, the more of the spare cash goes into campaigns (behind by 12+ → 3%, 5+ → 2%, level → 1%, ahead → 0.5% or off). An executive with power to act applies it; otherwise it appears as advice.</p>' : ''}
      <div class="rgrid" style="margin-top:8px">
        <span>Next month</span><div><b class="m">${fm(spend)}</b></div>
        <span>Brand equity</span><div><b>${fm(eq)}</b> → about <b>${fm(steadyEq)}</b> if you keep this up</div>
        <span>Brand points</span><div><b class="g">+${pts.toFixed(1)}</b> now → about <b>+${steadyPts.toFixed(1)}</b></div>
        <span>Your brand</span><div><b class="g">${Math.round(S.ops.brand)}</b> (target ${Math.round(b.total)})${top ? ` · best rival <b>${top}</b>` : ''}</div>
      </div></div>`;
  };
  const insert = (html) => { const i = html.indexOf('</h2>'); return i < 0 ? U.brandFundBox() + html : html.slice(0, i + 5) + U.brandFundBox() + html.slice(i + 5); };
  ['finance', 'decisions'].forEach(k => { const base = U.PAGES[k]; if (base) U.PAGES[k] = function () { return insert(base.apply(this, arguments)); }; });
  Object.assign(U.ACT, {
    bfSet: (t) => { const f = SE.brandFund(); if (t.dataset.v === 'auto') { f.auto = true; H.toast('Brand fund on auto: the CMO sizes it by how far our brand is behind.', 'good'); U.refresh(true); return; } const v = +t.dataset.v; f.auto = false; f.on = v > 0; if (v > 0) f.pct = v; H.toast(v ? 'Brand fund: ' + v + '% of spare cash a month (' + fm(SE.brandFundSpend()) + ' next month).' : 'Brand fund off.', 'good'); U.refresh(true); }
  });
})();
