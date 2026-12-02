/* ============================================================================
 * SILICON EMPIRE - each subsidiary is a real company with its OWN organisation (engine + UI)
 *  Five departments with their own people and payroll (sub.org):
 *    📣 Marketing   people + an advertising budget (% of sales)  -> builds the BRAND
 *    🤝 Sales       account managers and distributors             -> customers reached (appeal)
 *    🔬 Engineering product engineers                             -> quality / tech each month
 *    🏭 Operations  plant workers, IT, logistics                  -> how much of the plants can run
 *    🎧 Support     customer service and field engineers          -> keeps customers loyal (appeal + brand)
 *  "Right size" for each department follows the company's sales (operations: its plant capacity),
 *  using revenue per employee (EST, 1971 $, x inflation). Software companies need far fewer plant
 *  workers and more engineers. Payroll is in the subsidiary's fixed costs (subs.js hook).
 *  A CEO with "expands on own" power hires toward the right size (up to +30% a month) and runs
 *  marketing at 3% of sales; otherwise you set it on the card.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp;
  // salary per person per YEAR in 1971 $; revenue per person per YEAR in 1971 $ (hardware / software)
  SE.ORG_DEPTS = [
    { id: 'mkt', icon: '📣', name: 'Marketing', pay: 12000, rph: 4e6, rphSoft: 3e6, what: 'Builds the brand: adverts, trade shows, launches, PR.' },
    { id: 'sales', icon: '🤝', name: 'Sales', pay: 14000, rph: 1.5e6, rphSoft: 1.2e6, what: 'Account managers and distributors: more customers reached.' },
    { id: 'eng', icon: '🔬', name: 'Engineering', pay: 18000, rph: 1.5e6, rphSoft: 4e5, what: 'Product engineers: quality and new technology every month.' },
    { id: 'ops', icon: '🏭', name: 'Operations', pay: 8000, rph: 3e5, rphSoft: 1.5e6, what: 'Plant workers, IT and logistics: without them the plants stand still.' },
    { id: 'sup', icon: '🎧', name: 'Support', pay: 7000, rph: 2.5e6, rphSoft: 1.5e6, what: 'Customer service and field engineers: loyal, happy customers.' }
  ];
  const soft = (sub) => SE.isSoft ? SE.isSoft(sub) : false;
  const last = (sub) => sub.hist[sub.hist.length - 1] || {};
  const capFull = (sub) => { const s = SE.seg(sub.seg); return sub.lvl * s.cap * SE.infl() * (SE.subScale ? SE.subScale(sub) : 1); };
  // the right size of a department (people), from sales or (operations) plant capacity
  SE.orgIdeal = function (sub, d) {
    const D = typeof d === 'string' ? SE.ORG_DEPTS.find(x => x.id === d) : d, rph = (soft(sub) ? D.rphSoft : D.rph) * SE.infl();
    const base = D.id === 'ops' ? capFull(sub) : Math.max(last(sub).rev || 0, capFull(sub) * 0.3);
    return Math.max(2, Math.round(base * 12 / rph));
  };
  SE.subOrg = function (sub) {
    if (!sub.org) {   // older companies start fully staffed (no shock to saves); new ones start small
      const old = sub.hist && sub.hist.length > 0; sub.org = { ad: 3, auto: true };
      SE.ORG_DEPTS.forEach(D => sub.org[D.id] = old ? SE.orgIdeal(sub, D) : 2);
    }
    return sub.org;
  };
  SE.orgRatio = (sub, id) => { const o = SE.subOrg(sub), i = SE.orgIdeal(sub, id); return i ? clamp(o[id] / i, 0, 1.5) : 1; };
  // monthly payroll + advertising
  SE.subStaffCost = function (sub, rev) {
    const o = SE.subOrg(sub), inf = SE.infl();
    const pay = SE.ORG_DEPTS.reduce((a, D) => a + o[D.id] * D.pay * inf / 12, 0);
    return pay + (rev || 0) * (o.ad || 0) / 100 + SE.subAdCash(sub);
  };
  // budgets from the subsidiary's own CASH, any amount a month (never more than the cash it has)
  SE.subRdCash = (sub) => Math.max(0, Math.min(sub.rdCash || 0, sub.cash));
  SE.subAdCash = (sub) => Math.max(0, Math.min(SE.subOrg(sub).adCash || 0, sub.cash));
  SE.subCashBudget = function (sub, kind, amt) { const v = Math.max(0, Math.round(+amt || 0)); if (kind === 'rd') sub.rdCash = v; else { const o = SE.subOrg(sub); o.adCash = v; if (sub.power === 'act') o.adAuto = false; } return ''; };
  SE.subAdPct = (sub) => { const o = SE.subOrg(sub), rev = Math.max((last(sub).rev || 0), 1000 * SE.infl()); return (o.ad || 0) + SE.subAdCash(sub) / rev * 100; };
  SE.subPayroll = (sub) => { const o = SE.subOrg(sub), inf = SE.infl(); return SE.ORG_DEPTS.map(D => ({ D, n: o[D.id], ideal: SE.orgIdeal(sub, D), cost: o[D.id] * D.pay * inf / 12 })); };
  // operations staff decide how much of the plant capacity can run
  SE.subOpsFactor = (sub) => clamp(0.35 + 0.65 * SE.orgRatio(sub, 'ops'), 0.35, 1);
  // marketing brand points (0-30): people + advertising
  SE.subMktPts = (sub) => 30 * (1 - Math.exp(-(0.6 * SE.orgRatio(sub, 'mkt') + SE.subAdPct(sub) / 4)));   // diminishing returns: the first % of sales matters most
  const supPts = (sub) => 6 * Math.min(1, SE.orgRatio(sub, 'sup'));
  // brand: parent brand + quality + market presence + marketing + support  (replaces subs.js version)
  SE.subBrandMonth = function (sub, sold) {
    const parent = (SE.ops && SE.ops().brand) || 40;
    const target = clamp(0.2 * parent + 0.4 * sub.quality + 15 * Math.min(1, (sold || 0) / 0.3) + SE.subMktPts(sub) + supPts(sub), 0, 100);
    sub.brand = SE.subBrand(sub) + (target - SE.subBrand(sub)) * 0.06;
  };
  SE.subSalesF = (sub) => 0.75 + 0.3 * Math.min(1.2, SE.orgRatio(sub, 'sales'));
  SE.subSupF = (sub) => 0.94 + 0.08 * Math.min(1, SE.orgRatio(sub, 'sup'));
  const baseAppeal = SE.subAppeal;
  SE.subAppeal = (sub) => baseAppeal(sub) * SE.subSalesF(sub) * SE.subSupF(sub);
  const baseWhy = SE.subWhy;
  if (baseWhy) SE.subWhy = function (sub) {
    const w = baseWhy(sub);
    w.f.push({ k: 'Sales force', v: SE.subSalesF(sub), txt: SE.subOrg(sub).sales + ' sales people (' + Math.round(SE.orgRatio(sub, 'sales') * 100) + '% of the right size)' });
    w.f.push({ k: 'Customer support', v: SE.subSupF(sub), txt: SE.subOrg(sub).sup + ' support staff (' + Math.round(SE.orgRatio(sub, 'sup') * 100) + '%)' });
    const b = w.f.find(x => x.k === 'Brand'); if (b) b.txt += ' · marketing adds ' + Math.round(SE.subMktPts(sub)) + ' of 30 points (' + SE.subOrg(sub).mkt + ' people, ads ' + SE.subOrg(sub).ad + '% of sales)';
    if (SE.subOpsFactor(sub) < 0.97) w.f.push({ k: 'Operations staff', v: SE.subOpsFactor(sub), txt: 'only ' + Math.round(SE.subOpsFactor(sub) * 100) + '% of the plants can run: hire operations staff' });
    w.appeal = SE.subAppeal(sub); return w;
  };
  // hiring and firing
  SE.subStaffSet = function (sub, id, n) {
    const o = SE.subOrg(sub); if (id === 'ad') { o.ad = clamp(+n || 0, 0, 100); return ''; }
    if (!SE.ORG_DEPTS.some(D => D.id === id)) return 'Unknown department.';
    const want = Math.max(0, Math.round(+n || 0)), add = want - o[id];
    if (add > 0) { const D = SE.ORG_DEPTS.find(x => x.id === id), cost = add * D.pay * SE.infl() / 12; if (sub.cash < cost) return sub.name + ' cannot pay a month of salary for ' + add + ' new people (' + SE.fmt$(cost) + ').'; sub.cash -= cost; sub.mOther = (sub.mOther || 0) + cost; }   // hiring costs one month of pay
    o[id] = want; return '';
  };
  // the CEO runs the organisation
  function ceoStaff(sub) {
    const o = SE.subOrg(sub); if (sub.power !== 'act' || o.auto === false) return;
    SE.ORG_DEPTS.forEach(D => { const i = SE.orgIdeal(sub, D), n = o[D.id]; if (n < i) o[D.id] = Math.min(i, Math.max(n + 2, Math.ceil(n * 1.3))); else if (n > i * 1.3) o[D.id] = Math.max(i, Math.floor(n * 0.9)); });
    if (o.adAuto !== false) o.ad = sub.cash > 0 ? 3 : 1;
  }
  const baseMonth = SE.subsMonth;
  SE.subsMonth = function () {
    (SE.S.subs || []).forEach(sub => { SE.subOrg(sub); ceoStaff(sub); });
    baseMonth();
    // engineers improve the product every month (on top of the R&D budget)
    (SE.S.subs || []).forEach(sub => { sub.quality = clamp(sub.quality + 0.45 * Math.min(1.5, SE.orgRatio(sub, 'eng')) * (0.6 + sub.ceo.skill / 150), 5, 100); });
  };

  /* ---------------------------------------------------------------- Group card (UI only) */
  if (typeof document === 'undefined' || !window.UI) return;
  const U = window.UI, H = U.h;
  U.subOrgBox = function (sub) {
    const o = SE.subOrg(sub), rows = SE.subPayroll(sub), tot = rows.reduce((a, r) => a + r.cost, 0), heads = rows.reduce((a, r) => a + r.n, 0), rev = last(sub).rev || 0;
    const auto = sub.power === 'act' && o.auto !== false;
    return `<div class="panel" style="margin:8px 0"><h4 style="margin:0 0 4px">👥 Organisation · <span class="mono">${H.num(heads)}</span> employees · payroll ${H.fm(tot)}/mo · ads ${H.fm(rev * o.ad / 100)}/mo</h4>
      <div class="muted" style="font-size:11px;margin-bottom:4px">${auto ? `CEO ${H.esc(sub.ceo.name)} staffs every department to the right size each month. <button class="btn sm" data-act="orgAuto" data-id="${sub.id}">Take over</button>` : `You run the organisation. ${sub.power === 'act' ? `<button class="btn sm acid" data-act="orgAuto" data-id="${sub.id}">Let the CEO run it</button>` : '(Set CEO power to "expands on own" to let the CEO run it.)'}`}</div>
      <table class="t mini"><tr><th>Department</th><th class="n">People</th><th class="n">Right size</th><th class="n">Cost / mo</th><th>Effect</th><th></th></tr>
      ${rows.map(r => { const ratio = r.ideal ? r.n / r.ideal : 1; return `<tr><td>${r.D.icon} ${r.D.name}</td><td class="n">${H.num(r.n)}</td><td class="n ${ratio < 0.8 ? 'r' : ratio > 1.3 ? 'g' : 'a'}">${H.num(r.ideal)} <small class="muted">${Math.round(ratio * 100)}%</small></td><td class="n">${H.fm(r.cost)}</td><td class="muted" style="font-size:11px">${H.esc(r.D.what)}</td>
        <td style="white-space:nowrap"><button class="btn sm" data-act="orgSet" data-id="${sub.id}" data-d="${r.D.id}" data-n="${Math.floor(r.n * 0.8)}">−20%</button><button class="btn sm" data-act="orgSet" data-id="${sub.id}" data-d="${r.D.id}" data-n="${Math.max(r.n + 2, Math.ceil(r.n * 1.2))}">+20%</button><button class="btn sm acid" data-act="orgSet" data-id="${sub.id}" data-d="${r.D.id}" data-n="${r.ideal}">Right size</button></td></tr>`; }).join('')}</table>
      <div class="fld" style="margin-top:6px"><small>📣 Advertising budget (share of sales) · marketing gives the brand <b>${Math.round(SE.subMktPts(sub))}</b> of 30 points</small><div class="seg">${[0, 1, 2, 3, 5, 8, 12, 20, 30].map(x => `<button data-act="orgSet" data-id="${sub.id}" data-d="ad" data-n="${x}" class="${o.ad === x ? 'on' : ''}">${x}%</button>`).join('')}</div></div>${U.subBudgetBox(sub)}</div>`;
  };
  // spend ANY amount of the subsidiary's own cash on R&D and marketing
  U.budIn = U.budIn || {};
  U.subBudgetBox = function (sub) {
    const o = SE.subOrg(sub), rev = last(sub).rev || 0, R = sub.rd, cash = Math.max(0, sub.cash);
    const v = (k, d) => U.budIn[sub.id + k] != null ? U.budIn[sub.id + k] : d;
    const pctBtns = (kind) => [0.5, 1, 2, 5, 10].map(x => '<button class="btn sm" data-act="budSet" data-id="' + sub.id + '" data-k="' + kind + '" data-v="' + Math.round(cash * x / 100) + '" title="' + x + '% of its cash every month">' + x + '% of cash</button>').join('');
    const nxt = R && SE.SUB_RD && SE.SUB_RD[sub.seg] && SE.SUB_RD[sub.seg][R.i];
    const rdNote = sub.quality >= 99 ? (nxt ? 'Quality is already 100: R&D money now speeds up its next industry breakthrough (' + H.esc(nxt[1]) + ', opens ' + nxt[0] + '), which wins more customers.' : 'Quality is 100 and every known breakthrough of this industry is done: more R&D money has little effect until history opens the next one.') : 'R&D money raises quality (the biggest reason customers choose you) and funds industry breakthroughs.';
    return '<div class="panel" style="margin:8px 0"><h4 style="margin:0 0 4px">💰 Spend from cash <span class="muted" style="font-size:11px">· ' + H.esc(sub.name) + ' has ' + H.fm(sub.cash) + '</span></h4>' +
      '<div class="fld"><small>🔬 R&amp;D: <b>' + H.fm(sub.rdCash || 0) + '</b>/mo from cash + ' + sub.rndPct + '% of sales (' + H.fm(rev * sub.rndPct / 100) + ') · ' + rdNote + '</small>' +
      '<div class="row-btns bud"><input type="number" class="qty" style="width:130px" min="0" step="100000" id="bud_rd_' + sub.id + '" data-bud="' + sub.id + 'rd" value="' + v('rd', sub.rdCash || 0) + '"><button class="btn sm gold" data-act="budSet" data-id="' + sub.id + '" data-k="rd">Set $/month</button>' + pctBtns('rd') + '<button class="btn sm" data-act="budSet" data-id="' + sub.id + '" data-k="rd" data-v="0">Stop</button></div>' +
      '<div class="row-btns bud" style="margin-top:4px"><small class="muted">or a share of sales:</small> <input type="number" class="qty" style="width:80px" min="0" step="1" id="bud_rdp_' + sub.id + '" data-bud="' + sub.id + 'rdp" value="' + v('rdp', sub.rndPct) + '"><button class="btn sm" data-act="budSet" data-id="' + sub.id + '" data-k="rdp">Set % of sales</button>' + (sub.power === 'act' ? '<small class="muted"> (with "expands on own" the CEO resets the % each month; the $ amount is kept)</small>' : '') + '</div></div>' +
      '<div class="fld" style="margin-top:6px"><small>📣 Marketing: <b>' + H.fm(o.adCash || 0) + '</b>/mo from cash + ' + o.ad + '% of sales · total about ' + SE.subAdPct(sub).toFixed(1) + '% of sales · brand gets ' + Math.round(SE.subMktPts(sub)) + ' of 30 marketing points (returns shrink as you spend more)</small>' +
      '<div class="row-btns bud"><input type="number" class="qty" style="width:130px" min="0" step="100000" id="bud_ad_' + sub.id + '" data-bud="' + sub.id + 'ad" value="' + v('ad', o.adCash || 0) + '"><button class="btn sm gold" data-act="budSet" data-id="' + sub.id + '" data-k="ad">Set $/month</button>' + pctBtns('ad') + '<button class="btn sm" data-act="budSet" data-id="' + sub.id + '" data-k="ad" data-v="0">Stop</button></div>' +
      '<div class="row-btns bud" style="margin-top:4px"><small class="muted">or a share of sales:</small> <input type="number" class="qty" style="width:80px" min="0" max="100" step="1" id="bud_adp_' + sub.id + '" data-bud="' + sub.id + 'adp" value="' + v('adp', o.ad) + '"><button class="btn sm" data-act="budSet" data-id="' + sub.id + '" data-k="adp">Set % of sales</button></div></div>' +
      '<div class="muted" style="font-size:10.5px">Paid every month from ' + H.esc(sub.name) + '’s own cash (never more than it has), booked as R&amp;D and marketing in its accounts.</div></div>';
  };
  document.addEventListener('input', (e) => { const k = e.target && e.target.dataset && e.target.dataset.bud; if (k) U.budIn[k] = e.target.value; });
  const sub = (el) => SE.subs().find(x => x.id === el.dataset.id);
  U.ACT.orgSet = (el) => { const s = sub(el); if (!s) return; const o = SE.subOrg(s); if (s.power === 'act') { o.auto = false; if (el.dataset.d === 'ad') o.adAuto = false; } const why = SE.subStaffSet(s, el.dataset.d, el.dataset.n); if (why) H.toast(why, 'bad'); U.refresh(true); };
  U.ACT.budSet = (el) => {
    const s = sub(el); if (!s) return; const k = el.dataset.k, inp = document.getElementById('bud_' + k + '_' + s.id), val = el.dataset.v != null ? +el.dataset.v : inp ? +inp.value : 0;
    delete U.budIn[s.id + k];
    if (k === 'rd' || k === 'ad') SE.subCashBudget(s, k, val);
    else if (k === 'rdp') s.rndPct = Math.max(0, Math.min(300, Math.round(val || 0)));
    else if (k === 'adp') { const o = SE.subOrg(s); if (s.power === 'act') o.adAuto = false; SE.subStaffSet(s, 'ad', val); }
    H.toast(s.name + ': budget updated.', 'good'); U.refresh(true);
  };
  U.ACT.orgAuto = (el) => { const s = sub(el); if (!s) return; const o = SE.subOrg(s); o.auto = o.auto === false; o.adAuto = o.auto ? true : o.adAuto; U.refresh(true); };
})(window.SE);
