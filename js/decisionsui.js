/* ============================================================================
 * SILICON EMPIRE - 🧠 Decisions tab: why your executives do what they do (after softaiui.js)
 *  - CEO stock investing: the reasoning behind every holding
 *  - CMO advertising: what builds the brand rating and why spending more helps
 *  - CTO upgrades: costs, monthly gains and payback of each proposal
 *  - Competitive position in every market, and the CEO's plan to stay on top
 *  - Decision ledger: each action, its reason, and a verdict 3 months later
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.decRole = U.decRole || 'all';
  const ROLE = { ceo: ['🧭', 'CEO', 'c'], cmo: ['📣', 'CMO', 'm'], cto: ['🛠️', 'CTO', 'a'] };
  const bar = (v, max, cls) => `<div class="rbar"><i class="${cls}" style="width:${Math.max(2, Math.min(100, v / max * 100))}%"></i><b>${Math.round(v)}</b></div>`;

  function stocks() {
    const S = SE.S, I = SE.ceoInv ? SE.ceoInv() : null, ceo = S.execs && S.execs.ceo; if (!I) return '';
    const pv = SE.portfolioValue(), reserve = SE.fixedMonthly() * 3, idle = Math.max(0, S.cash - reserve);
    const held = SE.COMPANIES.filter(c => S.stocks[c.id] && S.stocks[c.id].sh).map(c => ({ c, st: S.stocks[c.id], v: SE.stockView(c) })).sort((a, b) => b.st.sh * b.st.px - a.st.sh * a.st.px);
    const ideas = SE.COMPANIES.filter(c => S.stocks[c.id] && S.stocks[c.id].px && !S.stocks[c.id].sh).map(c => ({ c, v: SE.stockView(c) })).filter(x => x.v.exp > 0).sort((a, b) => b.v.score - a.v.score).slice(0, 4);
    const why = (x) => 'expected growth ' + (x.v.exp * 100).toFixed(1) + '%/yr · 3-month trend ' + (x.v.mom >= 0 ? '+' : '') + (x.v.mom * 100).toFixed(0) + '% · risk ' + (x.v.risk * 100).toFixed(0) + '%';
    return `<div class="panel"><h3 style="margin-top:0">🧭 Why the CEO invests in stocks</h3>
      <p class="muted">${I.on ? `${esc(ceo ? ceo.name : 'The CEO')} keeps <b>3 months of costs (${fm(reserve)})</b> in cash for safety and puts up to <b>${I.pct}%</b> of the rest to work. Cash in the bank earns nothing in this game; good chip, software and AI companies grow ${'about 8-22% a year'}. Each holding is capped at ${I.maxPer}% so one bad company cannot sink the portfolio, and the CEO prefers stocks already held (fewer fees).` : 'Stock investing by the CEO is <b>off</b>. Switch it on in the Leaders tab: the CEO will then invest spare cash (above a 3-month safety reserve) in the most promising companies.'}</p>
      <div class="tiles"><div class="tile"><small>Portfolio</small><b class="g">${fm(pv)}</b></div><div class="tile"><small>Safety reserve</small><b>${fm(reserve)}</b></div><div class="tile"><small>Idle cash above reserve</small><b class="a">${fm(idle)}</b></div><div class="tile"><small>Target invested</small><b>${I.pct}%</b></div></div>
      ${held.length ? `<h4 class="muted">WHY EACH HOLDING</h4><table class="t">${held.slice(0, 8).map(x => `<tr><td><b>${esc(x.c.name)}</b> <small class="muted">${esc(x.c.role)}</small></td><td class="n g">${fm(x.st.sh * x.st.px)}</td><td class="muted">${why(x)}</td></tr>`).join('')}</table>` : ''}
      ${ideas.length ? `<h4 class="muted">NEXT IDEAS ON THE CEO'S LIST</h4><table class="t">${ideas.map(x => `<tr><td><b>${esc(x.c.name)}</b></td><td class="muted">${why(x)}</td></tr>`).join('')}</table>` : ''}</div>`;
  }
  function brand() {
    const S = SE.S, b = SE.brandParts(), h = S.hist[S.hist.length - 1] || {}, rev = h.rev || 0, spend = S.mktSpend || 0, cmo = S.execs && S.execs.cmo;
    const rivals = SE.ratings('main').filter(r => !r.me), rb = rivals.length ? rivals.reduce((a, r) => a + r.brand, 0) / rivals.length : 60;
    const parts = [['Sales history', b.history, 'c', 'Every dollar ever sold builds reputation (slowly).'], ['Advertising & campaigns', b.marketing, 'm', 'Money spent on ads and sales visits each month (counts the dollars, not a share of revenue).'], ['Product quality', b.quality, 'a', 'Better products than rivals raise the brand; weak products pull it down.'], ['Fair prices', b.price, 'g', 'Dumping far below the market makes you look cheap.'], ['Market share', b.share, 'c', 'Being the big name in the market.'], ['Brand fund', b.fund || 0, 'g', 'Campaigns paid from spare cash (brand fund, top of this page).']];
    return `<div class="panel"><h3 style="margin-top:0">📣 Why the CMO advertises</h3>
      <p class="muted">${esc(cmo ? cmo.name : 'The CMO')} spends <b class="m">${fm(spend)}/month</b> (${rev ? (spend / rev * 100).toFixed(1) : 0}% of revenue). Our brand is <b class="g">${Math.round(S.ops ? S.ops.brand : 0)}</b> vs rivals' average <b>${Math.round(rb)}</b>. Brand is 25% of every product's overall rating, and higher brand also lets us charge fair prices without losing customers: it multiplies demand by <b class="a">×${(0.9 + (S.ops ? S.ops.brand : 0) / 500).toFixed(2)}</b>. Budgets come from <b>cash, by need</b>: the further we are behind the best rival brand, the bigger the share of spare cash the CMO puts into the brand fund (now ${SE.brandFund && SE.brandFund().on ? SE.brandFund().pct + '%' : 'off'}).</p>
      <h4 class="muted">WHAT THE BRAND RATING IS MADE OF (points, target ${Math.round(b.total)})</h4>
      <div class="rgrid">${parts.map(p => `<span>${p[0]}</span><div>${bar(Math.max(0, p[1]), 60, p[2])}<small class="muted">${p[3]}${p[1] < 0 ? ' <b class="r">(' + Math.round(p[1]) + ')</b>' : ''}</small></div>`).join('')}</div></div>`;
  }
  function cto() {
    const S = SE.S, adv = SE.advice().filter(a => a.role === 'cto').slice(0, 8), done = (S.decisions || []).filter(x => x.role === 'cto').slice(0, 6);
    return `<div class="panel"><h3 style="margin-top:0">🛠️ CTO upgrade analysis</h3>
      <p class="muted">The CTO compares the cost of every technical upgrade with the extra monthly profit it brings (payback = cost ÷ monthly gain). Research makes chips faster (quality rating); retooling fabs raises yield (cheaper chips); board upgrades make products more attractive; cooling and power fixes stop overheating.</p>
      ${adv.length ? `<table class="t"><tr><th>Proposal</th><th class="n">Cost</th><th>Why</th></tr>${adv.map(a => `<tr><td><b>${esc(a.title)}</b></td><td class="n">${a.cost ? fm(a.cost) : '—'}</td><td class="muted" style="white-space:normal;min-width:300px">${esc(a.reason)}</td></tr>`).join('')}</table>` : '<div class="muted">No technical proposals right now.</div>'}
      ${done.length ? `<h4 class="muted">LAST CTO DECISIONS</h4>${done.map(row).join('')}` : ''}</div>`;
  }
  function compete() {
    const mk = SE.ratingMarkets().filter(m => { const r = SE.ratings(m.id); return r.some(x => x.me); });
    const rows = mk.map(m => { const r = SE.ratings(m.id), me = r.find(x => x.me), rank = r.indexOf(me) + 1; return { m, r, me, rank, top: r[0] }; });
    const plan = (x) => x.rank === 1 ? 'Defend: keep quality ahead, keep brand campaigns, avoid price wars.' : x.me.quality < x.top.quality - 10 ? 'Catch up on quality: research + new generation / more engineers.' : x.me.brand < x.top.brand - 10 ? 'Build the brand: more marketing, fair prices.' : 'Sharpen the price: the CMO tests a value price.';
    return `<div class="panel"><h3 style="margin-top:0">🏆 Staying on top: every market you are in</h3>
      <table class="t"><tr><th>Market</th><th class="n">Rank</th><th class="n">Your share</th><th>Leader</th><th>CEO's plan</th></tr>${rows.map(x => `<tr class="${x.rank === 1 ? 'me' : ''}"><td>${x.m.icon} ${esc(x.m.name.split(' (')[0])}</td><td class="n ${x.rank === 1 ? 'a' : x.rank <= 3 ? 'g' : 'r'}"><b>#${x.rank}</b> / ${x.r.length}</td><td class="n">${pct(x.me.share, 1)}</td><td>${x.rank === 1 ? '<b class="a">You</b>' : esc(x.top.maker)}</td><td class="muted" style="white-space:normal;min-width:260px">${plan(x)}</td></tr>`).join('')}</table></div>`;
  }
  function row(x) {
    const R = ROLE[x.role] || ['👤', x.role, ''], a = x.after, b = x.before;
    const delta = a ? `<span class="${a.profit >= b.profit ? 'a' : 'r'}">profit ${fm(b.profit)} → ${fm(a.profit)}</span> · <span class="${a.brand >= b.brand ? 'a' : 'r'}">brand ${Math.round(b.brand)} → ${Math.round(a.brand)}</span> · <span class="${a.share >= b.share ? 'a' : 'r'}">share ${pct(b.share, 1)} → ${pct(a.share, 1)}</span>` : '<span class="muted">verdict in ' + Math.max(0, 91 - (SE.S.day - x.d)) + ' days</span>';
    return `<div class="decrow ${x.verdict || ''}"><div class="dh"><span class="${R[2]}">${R[0]} ${R[1]}</span> <b>${esc(x.t)}</b> <small class="muted">${SE.fmtDate(x.d)} · ${esc(x.who || '')}</small>${x.verdict ? `<span class="tag ${x.verdict === 'good' ? 'real' : x.verdict === 'bad' ? 'lock' : 'est'}">${x.verdict === 'good' ? '✔ PAID OFF' : x.verdict === 'bad' ? '✘ HURT' : '• NEUTRAL'}</span>` : ''}</div><div class="muted">${esc(x.r || '')}</div><div class="dd">${delta}</div></div>`;
  }
  function ledger() {
    const L = (SE.S.decisions || []).filter(x => U.decRole === 'all' || x.role === U.decRole), all = SE.S.decisions || [];
    const judged = all.filter(x => x.verdict), good = judged.filter(x => x.verdict === 'good').length;
    return `<div class="panel"><h3 style="margin-top:0">📒 Decision ledger</h3>
      <div class="toolbar"><div class="seg">${[['all', 'All'], ['ceo', '🧭 CEO'], ['cmo', '📣 CMO'], ['cto', '🛠️ CTO']].map(r => `<button data-act="decRole" data-v="${r[0]}" class="${U.decRole === r[0] ? 'on' : ''}">${r[1]}</button>`).join('')}</div><span class="stat">Decisions <b>${all.length}</b></span><span class="stat">Judged <b>${judged.length}</b></span><span class="stat">Paid off <b class="a">${judged.length ? Math.round(good / judged.length * 100) : 0}%</b></span></div>
      ${L.slice(0, 40).map(row).join('') || '<div class="muted">No executive decisions yet. Give your executives "Act" power on the Leaders tab.</div>'}</div>`;
  }
  U.PAGES.decisions = () => `<h2>Decisions: <em>why your executives act</em></h2>${compete()}<div class="grid2">${brand()}${stocks()}</div>${cto()}${ledger()}`;
  Object.assign(U.ACT, { decRole: (el) => { U.decRole = el.dataset.v; U.page(); } });
  if (U.HELP) U.HELP.decisions = ['Every move your CEO, CMO and CTO make, with the reason they gave and a verdict 3 months later (did profit, brand or market share go up?).', 'See why the CEO buys stocks, what the CMO\'s advertising does for the brand rating, the CTO\'s upgrade paybacks, and where you rank in every market.'];
  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="decisions"]')) { const b = document.createElement('button'); b.dataset.tab = 'decisions'; b.innerHTML = '<i>🧠</i><small>Decisions</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="talent"]')); }
    if (views && !document.getElementById('view-decisions')) { const v = document.createElement('div'); v.id = 'view-decisions'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
})();
