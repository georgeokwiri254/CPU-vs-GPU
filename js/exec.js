/* ============================================================================
 * SILICON EMPIRE - leadership, talent and finance pages (loaded after ui.js)
 *  👔 Leaders  - founder (you), CEO / CMO / CTO seats, their advice and power, cap table, top CEOs, rich list
 *  👷 Talent   - your engineers, morale, bonuses, the talent pool
 *  📑 Finance  - income statement, balance sheet, cash flow, net profit
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  const ROLE = SE.ROLE, RC = { ceo: 'g', cmo: 'm', cto: 'c', founder: 'a' };
  const ICON = { ceo: '🧭', cmo: '📣', cto: '🛠️', founder: '⭐' };
  const bar = (v, cl) => `<div class="skb"><i class="${cl || ''}" style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;
  const skills = (sk) => `<div class="sk">${[['Strategy', 'strat', 'g'], ['Technology', 'tech', 'c'], ['Marketing', 'mkt', 'm'], ['Finance', 'fin', 'a']].map(s => `<div><small>${s[0]}</small>${bar(sk[s[1]], s[2])}<b>${sk[s[1]]}</b></div>`).join('')}</div>`;
  U.leadRole = U.leadRole || 'cto';

  /* ---------------------------------------------------------------- advice card (shared) */
  function adviceRow(a, i) {
    return `<div class="adv"><span class="who ${RC[a.role]}">${ICON[a.role]} ${a.role === 'founder' ? 'FOUNDER' : ROLE[a.role]}</span>
      <div class="body"><b>${esc(a.title)}</b><div class="muted">${esc(a.reason)}</div></div>
      ${a.act ? `<button class="btn sm ${a.afford ? 'acid' : ''}" data-act="doAdv" data-i="${i}" ${a.afford ? '' : 'disabled title="Not enough cash"'}>${a.cost ? fm(a.cost) + ' · ' : ''}Do it</button>` : '<span class="tag est">NOTE</span>'}</div>`;
  }
  U.sideExtra = function () {
    if (!SE.S || !SE.S.staff) return '';
    const adv = (U.lastAdv = SE.adviceC()).slice(0, 3);
    return `<div class="sec"><h4>📣 Executive advice</h4>${adv.length ? adv.map(adviceRow).join('') : '<div class="muted">Nothing urgent. Keep researching.</div>'}<button class="btn sm" data-tab="exec" style="margin-top:6px">👔 Open Leaders</button></div>`;
  };

  /* ---------------------------------------------------------------- 👔 Leaders */
  function execSeat(role) {
    const S = SE.S, x = S.execs[role];
    const effect = { cto: 'Research speed, success chance and better engineers in the talent pool', cmo: 'Demand for your chips, pricing and marketing budget', ceo: 'Team morale and how much the CTO and CMO achieve; can run the whole company when given power' }[role];
    if (!x) return `<div class="panel seat empty"><div class="seat-h"><span class="role ${RC[role]}">${ICON[role]} ${ROLE[role]}</span><span class="muted">VACANT</span></div>
      <div class="muted" style="font-size:12px">${effect}.</div><button class="btn sm cyan" data-act="leadRole" data-role="${role}" style="margin-top:8px">Find a ${ROLE[role]} ▸</button></div>`;
    const days = S.day - x.hiredDay;
    return `<div class="panel seat"><div class="seat-h"><span class="role ${RC[role]}">${ICON[role]} ${ROLE[role]}</span>${x.real ? '<span class="tag real">REAL PERSON</span>' : '<span class="tag syn">FICTIONAL</span>'}</div>
      <h4 class="nm">${esc(x.name)}</h4><div class="muted" style="font-size:11.5px">${esc(x.bio)}</div>
      ${skills(x.sk)}
      <table class="kv"><tr><td>Salary</td><td>${fm(x.salary)}/mo</td></tr><tr><td>Equity</td><td>${x.equity}%</td></tr><tr><td>Satisfaction</td><td class="${x.sat < 35 ? 'r' : x.sat > 70 ? 'a' : ''}">${Math.round(x.sat)} / 100</td></tr><tr><td>With you</td><td>${Math.floor(days / 30)} months · ${x.acts} decisions</td></tr></table>
      <div class="pw"><small class="muted">POWER</small><div class="seg">${[['advise', 'Advise only'], ['act', 'Act on own']].map(p => `<button data-act="power" data-role="${role}" data-p="${p[0]}" class="${x.power === p[0] ? 'on' : ''}">${p[1]}</button>`).join('')}</div>
        ${x.power === 'act' ? `<div class="seg">${[0.1, 0.25, 0.5].map(b => `<button data-act="budget" data-role="${role}" data-b="${b}" class="${x.budget === b ? 'on' : ''}">${b * 100}%</button>`).join('')}</div><small class="muted">Spends at most this share of cash per decision and always keeps 3 months of costs in reserve. Acts once a week.</small>` : '<small class="muted">Gives advice; you decide.</small>'}</div>
      <button class="btn sm red" data-act="fireExec" data-role="${role}" style="margin-top:8px">Replace (severance ${fm(x.salary * 3)})</button></div>`;
  }
  function candidateList(role) {
    const list = SE.candidates(role).slice(0, 14), S = SE.S;
    return `<div class="cards">${list.map(c => {
      const cc = Object.assign({}, c, { role }), sal = SE.execSalary(cc), eq = SE.execEquity(cc), why = SE.canHireExec(role, c);
      return `<div class="card ${why ? 'locked' : 'open'}"><span class="cat tag ${c.real ? 'real' : 'syn'}">${c.real ? 'REAL' : 'FICTIONAL'}</span><h5>${esc(c.name)}</h5>
        <div class="p">${esc(c.bio)}</div>${skills(c.sk)}
        <div class="nums"><div><small>Fit</small><b class="${RC[role]}">${c.fit}</b></div><div><small>Salary</small><b class="g">${fm(sal)}</b></div><div><small>Signing</small><b>${fm(sal * 2)}</b></div><div><small>Equity</small><b class="m">${eq}%</b></div></div>
        <div class="act"><button class="btn ${why ? '' : 'cyan'}" data-act="hireExec" data-role="${role}" data-cid="${esc(c.cid)}" ${why || S.execs[role] ? 'disabled' : ''}>Hire as ${ROLE[role]}</button></div>${why ? `<div class="why">${esc(why)}</div>` : ''}</div>`; }).join('')}</div>`;
  }
  function invBox() {
    const S = SE.S, I = SE.ceoInv(), ceo = S.execs.ceo, plan = SE.ceoInvPlan(), pv = plan.pv, cost = Object.values(S.stocks).reduce((a, s) => a + s.cost, 0);
    return `<div class="panel inv" style="margin-top:10px"><div class="seat-h"><span class="role g">📈 CEO STOCK-MARKET INVESTING</span>${ceo ? '<span class="tag real">' + esc(ceo.name) + ' · finance ' + Math.round(ceo.sk.fin) + '</span>' : '<span class="tag lock">NO CEO</span>'}</div>
      ${ceo ? `<div class="row-btns" style="margin:8px 0"><div class="seg"><button data-act="invSet" data-k="on" data-v="0" class="${I.on ? '' : 'on'}">Off</button><button data-act="invSet" data-k="on" data-v="1" class="${I.on ? 'on' : ''}">CEO may invest</button></div>
        <label class="muted" style="font-size:12px">Invest <input type="number" id="invPct" min="0" max="90" step="1" value="${I.pct}" style="width:64px"> % of cash</label>
        <label class="muted" style="font-size:12px">max <input type="number" id="invMax" min="2" max="100" step="1" value="${I.maxPer}" style="width:60px"> % in one stock</label>
        <label class="muted" style="font-size:12px">spread over <button class="btn sm ${I.picks > 0 ? '' : 'acid'}" data-act="invAll" title="No limit: every listed company with a positive outlook">${I.picks > 0 ? '○' : '✓'} All companies</button> or <input type="number" id="invPicks" min="0" step="1" value="${I.picks > 0 ? I.picks : ''}" placeholder="all" style="width:60px"> stocks</label>
        <button class="btn sm gold" data-act="invNow">Rebalance now</button></div>
        <input type="range" id="invPctR" min="0" max="90" step="1" value="${I.pct}" style="max-width:420px">
        <div class="tiles" style="margin:8px 0"><div class="tile"><small>Cash + shares</small><b class="g">${fm(plan.total)}</b></div><div class="tile"><small>Target invested</small><b class="c">${fm(plan.target)}</b></div><div class="tile"><small>Invested now</small><b>${fm(pv)}</b></div><div class="tile"><small>Gain on shares</small><b class="${pv - cost < 0 ? 'r' : 'a'}">${fm(pv - cost)}</b></div><div class="tile"><small>Cash reserve kept</small><b>${fm(plan.reserve)}</b></div><div class="tile"><small>Next rebalance</small><b>${I.on ? 'month end' : 'off'}</b></div></div>
        <div class="muted" style="font-size:12px">The CEO's picks now: ${plan.want.length ? plan.want.map(w => '<b style="color:#fff">' + esc(w.name) + '</b> ' + Math.round(w.w * 100) + '% (expects ' + (w.x.exp * 100).toFixed(1) + '%/yr, risk ' + Math.round(w.x.risk * 100) + '%)').join(' · ') : 'nothing looks worth buying'}. Target = ${I.pct}% of cash + shares, but never touching the 3-month cash reserve. A higher finance skill means fewer misjudged stocks. 1% brokerage per trade.</div>
        ${I.log.length ? '<div class="newslog" style="margin-top:6px">' + I.log.slice(0, 5).map(l => '<div class="n"><small>' + SE.fmtDate(l.d) + '</small>' + esc(l.t) + '</div>').join('') + '</div>' : ''}` : '<div class="muted" style="font-size:12px;margin-top:6px">Hire a CEO, then give them permission to invest spare cash in other chip companies on the stock market. You choose how much.</div>'}</div>`;
  }
  function hireBox() {
    const S = SE.S, Hc = SE.ceoHire(), ceo = S.execs.ceo, chk = ceo ? SE.ceoHireCheck() : null;
    return `<div class="panel inv" style="margin-top:10px"><div class="seat-h"><span class="role g">👷 CEO HIRING POWER</span>${ceo ? '<span class="tag real">' + esc(ceo.name) + '</span>' : '<span class="tag lock">NO CEO</span>'}</div>
      ${ceo ? `<div class="row-btns" style="margin:8px 0"><div class="seg"><button data-act="hireSet" data-k="on" data-v="0" class="${Hc.on ? '' : 'on'}">Off</button><button data-act="hireSet" data-k="on" data-v="1" class="${Hc.on ? 'on' : ''}">CEO may hire engineers</button></div>
        <label class="muted" style="font-size:12px">up to <input type="number" id="hireMax" min="1" max="200" value="${Hc.max}" style="width:64px"> engineers</label>
        <label class="muted" style="font-size:12px">minimum skill <input type="number" id="hireMin" min="0" max="99" value="${Hc.minSkill}" style="width:58px"></label></div>
        <div class="muted" style="font-size:12px">Team now <b style="color:#fff">${S.staff.length}</b> / ${Hc.max}. Checked weekly. The CEO hires the best-value engineer when everyone is busy or research is waiting for RP, and only if the cash covers 3 months of costs plus 6 months of the new salary.</div>
        <div style="font-size:12px;margin-top:4px" class="${chk.ok ? 'a' : 'muted'}">${chk.ok ? '▶ Next: ' : 'Waiting: '}${esc(chk.why)}</div>` : '<div class="muted" style="font-size:12px;margin-top:6px">Hire a CEO, then let them hire engineers from the talent pool for you.</div>'}</div>`;
  }
  U.hireBox = hireBox;
  function pExec() {
    const S = SE.S, adv = (U.lastAdv = SE.adviceC()), nw = SE.founderNetWorth(), role = U.leadRole;
    const active = S.active.map(a => { const r = SE.RESEARCH.find(x => x.id === a.id), ft = (S.fastTrack || {})[a.id] || 0, c = SE.fastTrackCost(a);
      return `<div class="ri"><span>${esc(r.name)} <small class="muted">${Math.ceil(a.left)} days left</small></span><button class="btn sm magenta" data-act="fastTrack" data-id="${a.id}" ${ft >= 2 || S.cash < c ? 'disabled' : ''}>⚡ Lead it (${fm(c)}, −30% time)${ft ? ' ×' + ft : ''}</button></div>`; }).join('') || '<div class="muted">No research running. Start a project in 🔬 R&amp;D, then lead it here.</div>';
    const rich = SE.richNow();
    const myRank = rich.findIndex(r => r.me) + 1;
    return `<h2>Leadership: <em>founder &amp; executives</em></h2><p class="lead">You are the founder and chairman. You own the company, set its direction and can personally push research. Hire a CEO, a CMO and a CTO: each one studies the company and recommends what to invest in, with the reason. Give them <b>power</b> and they act on their own advice.</p>
      <div class="toolbar">${U.maxBtn ? U.maxBtn() : ''}<span class="muted" style="font-size:11.5px">Sandbox: sets every executive, engineer and subsidiary CEO to skill 99 and full motivation.</span></div>
      <div class="grid2">
        <div class="panel founder"><div class="seat-h"><span class="role a">⭐ FOUNDER · ${esc(S.founder)}</span><span class="tag real">YOU</span></div>
          <div class="tiles" style="margin:8px 0"><div class="tile"><small>Your stake</small><b class="a">${(S.founderStake * 100).toFixed(1)}%</b></div><div class="tile"><small>Your net worth</small><b class="g">${fm(nw)}</b></div><div class="tile"><small>Rich-list rank</small><b class="c">#${myRank}</b></div></div>
          <h4 class="muted" style="margin:6px 0 4px;font:700 10px var(--f-head);letter-spacing:.12em">YOUR FOCUS THIS MONTH</h4>
          <div class="seg">${[['rnd', '🔬 Lead R&D'], ['sales', '🤝 Sell'], ['team', '❤️ Inspire team']].map(f => `<button data-act="focus" data-f="${f[0]}" class="${S.focus === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div>
          <div class="why" style="color:var(--muted)">${{ rnd: 'R&D: +10% RP, +2% research success, every project moves 15% faster.', sales: 'Sales: you visit customers yourself, demand +8%.', team: 'Team: morale target +8, fewer people quit.' }[S.focus]}</div>
          <h4 class="muted" style="margin:10px 0 4px;font:700 10px var(--f-head);letter-spacing:.12em">LEAD A PROJECT PERSONALLY</h4><div class="rlist">${active}</div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm gold" data-act="menu">💰 Invest your money (Menu)</button></div></div>
        <div class="panel"><h4 style="margin:0 0 6px" class="muted">📣 ADVICE FROM YOUR TEAM <span class="tag est">MODELED</span></h4>${adv.length ? adv.map(adviceRow).join('') : '<div class="muted">No advice right now.</div>'}
          ${(S.execLog || []).length ? `<h4 class="muted" style="margin:10px 0 4px">DECISIONS YOUR EXECUTIVES TOOK</h4><div class="newslog">${S.execLog.slice(0, 8).map(l => `<div class="n"><small>${SE.fmtDate(l.d)}</small><b class="${RC[l.role]}">${ROLE[l.role]}</b> ${esc(l.who)}: ${esc(l.t)}</div>`).join('')}</div>` : ''}</div>
      </div>
      <h3>Executive team</h3><div class="grid3">${['ceo', 'cmo', 'cto'].map(execSeat).join('')}</div>
      <div class="panel" style="margin-top:10px"><h4 style="margin:0 0 6px" class="muted">EXECUTIVE PROFIT SHARING</h4><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input type="range" min="0" max="15" step="1" value="${S.execShare || 0}" id="execShareIn" style="max-width:260px"><b class="mono g" id="execShareOut">${S.execShare || 0}%</b><span class="muted" style="font-size:12px">of monthly operating profit shared between executives. Keeps them happy (low satisfaction = they resign).</span></div></div>
      ${invBox()}
      ${hireBox()}
      <h3>Hire: candidates for <div class="seg" style="vertical-align:middle">${['ceo', 'cmo', 'cto'].map(r => `<button data-act="leadRole" data-role="${r}" class="${role === r ? 'on' : ''}">${ICON[r]} ${ROLE[r]}</button>`).join('')}</div></h3>
      <p class="muted" style="font-size:11.5px">Real people appear in the years their careers make it possible. Hiring them is alternative history; their skill ratings are invented for the game <span class="tag syn">SIM</span>. Famous leaders only join once your company is valuable enough.</p>
      ${candidateList(role)}
      <h3>Who owns the company (cap table)</h3><table class="t">${SE.capTable().map(r => `<tr><td>${esc(r[0])}</td><td class="n">${r[1].toFixed(1)}%</td><td style="width:50%">${bar(r[1], 'a')}</td></tr>`).join('')}</table>
      <div class="grid2" style="margin-top:6px">
        <div><h3>Top tech CEOs today (2026) <span class="tag real">REAL</span></h3><table class="t"><tr><th>CEO</th><th>Company</th><th class="n">Since</th></tr>${SE.TOP_CEOS.map(c => `<tr><td><b>${esc(c[0])}</b><br><small class="muted">${esc(c[3])}</small></td><td>${esc(c[1])}</td><td class="n">${c[2]}</td></tr>`).join('')}</table></div>
        <div><h3>Richest tech leaders <span class="tag est">EST</span></h3><table class="t"><tr><th class="n">#</th><th>Name</th><th>Company</th><th class="n">Net worth</th></tr>${rich.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td class="n">${i + 1}</td><td><b>${esc(r.name)}</b> <small class="muted">${esc(r.note)}</small></td><td>${esc(r.co)}</td><td class="n">${fm(r.v)}</td></tr>`).join('')}</table>
          <p class="muted" style="font-size:11px">${SE.year() > 2025 ? "Real rich-list figures from late 2025, grown about " + Math.round((SE.RICH_GROWTH - 1) * 100) + "% a year since (EST)." : "Approximate, rounded public rich-list estimates from late 2025."} Your net worth and your executives' = stake × company value (SIM).</p></div></div>`;
  }

  /* ---------------------------------------------------------------- 👷 Talent */
  function pTalent() {
    const S = SE.S, payroll = S.staff.reduce((a, e) => a + e.salary, 0), am = SE.avgMorale(), best = S.staff.slice().sort((a, b) => b.perf - a.perf)[0];
    const mb = (m) => `<div class="skb" style="width:80px;display:inline-block;vertical-align:middle"><i class="${m < 40 ? 'r' : m > 70 ? 'a' : 'g'}" style="width:${m}%"></i></div> <span class="mono">${Math.round(m)}</span>`;
    return `<h2>Talent: <em>your engineers</em></h2><p class="lead">Research points come from people. Output = skill × morale. Hire from the talent pool (it changes every month), pay performance bonuses to keep good people motivated, and watch morale: unhappy engineers work slower and quit.</p>
      <div class="toolbar"><span class="stat">Engineers <b>${S.staff.length}</b> <span class="muted">(${SE.freeEngineers()} free)</span></span><span class="stat">Payroll <b class="g">${fm(payroll)}</b>/mo</span><span class="stat">Avg morale <b class="${am < 45 ? 'r' : am > 70 ? 'a' : 'g'}">${Math.round(am)}</b></span><span class="stat">Research <b class="m">${SE.rpPerDay().toFixed(1)} RP/day</b></span>${U.maxBtn ? U.maxBtn() : ''}${best ? `<span class="stat">🏆 Engineer of the month <b class="a">${esc(best.name)}</b></span>` : ''}</div>
      <div class="panel"><h4 style="margin:0 0 6px" class="muted">PERFORMANCE BONUS PROGRAMME</h4><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input type="range" min="0" max="30" step="1" value="${S.bonusPct || 0}" id="bonusIn" style="max-width:260px"><b class="mono g" id="bonusOut">${S.bonusPct || 0}%</b><span class="muted" style="font-size:12px" id="bonusNote">of salary each month, split by performance. Costs about <b class="g">${fm(payroll * (S.bonusPct || 0) / 100)}</b>/mo. Ambitious people react most.</span></div></div>
      ${hireBox()}
      <h3>Your team</h3>
      <table class="t"><tr><th>Name</th><th>Specialty</th><th>Trait</th><th class="n">Skill</th><th>Morale</th><th class="n">RP/day</th><th class="n">Perf.</th><th class="n">Salary</th><th class="n">Months</th><th>Actions</th></tr>
        ${S.staff.map(e => `<tr><td><b>${esc(e.name)}</b> <small class="muted">${e.age}</small></td><td>${SE.SPECS[e.spec]}</td><td data-tip="${esc(SE.TRAITS[e.trait])}">${e.trait}</td><td class="n">${Math.round(e.skill)}</td><td>${mb(e.morale)}</td><td class="n">${(SE.engRP(e) * SE.labLevel().rpMult).toFixed(2)}</td><td class="n ${e.perf > 1.1 ? 'a' : e.perf < 0.85 ? 'r' : ''}">${e.perf.toFixed(2)}×</td><td class="n">${fm(e.salary)}</td><td class="n">${e.months}</td>
          <td class="trade"><button class="btn sm acid" data-act="reward" data-id="${e.id}" title="One-off bonus: 2 months' salary">🎁 ${fm(e.salary * 2)}</button> <button class="btn sm" data-act="raise" data-id="${e.id}" title="+10% salary, lasting morale boost">+10%</button> <button class="btn sm red" data-act="letGo" data-id="${e.id}">✕</button></td></tr>`).join('')}</table>
      <h3>Talent pool · ${S.pool.length} candidates <small class="muted" style="text-transform:none;letter-spacing:0">quality rises with your lab level and your CTO</small></h3>
      <div class="cards">${S.pool.slice().sort((a, b) => SE.engRP(b) / b.salary - SE.engRP(a) / a.salary).map((e, i) => `<div class="card open"><span class="cat tag ${i === 0 ? 'real' : 'syn'}">${i === 0 ? 'BEST VALUE' : SE.SPECS[e.spec].split(' ')[0].toUpperCase()}</span><h5>${esc(e.name)}</h5>
        <div class="p">${SE.SPECS[e.spec]} · age ${e.age} · ${esc(SE.TRAITS[e.trait])}</div>
        <div class="nums"><div><small>Skill</small><b class="c">${e.skill}</b></div><div><small>RP/day</small><b class="m">${(SE.engRP(e) * SE.labLevel().rpMult).toFixed(2)}</b></div><div><small>Salary</small><b class="g">${fm(e.salary)}</b></div><div><small>Fee</small><b>${fm(SE.hireCost(e))}</b></div></div>
        <div class="act"><button class="btn ${S.cash >= SE.hireCost(e) ? 'acid' : ''}" data-act="hireEng" data-id="${e.id}" ${S.cash >= SE.hireCost(e) ? '' : 'disabled'}>Hire</button></div></div>`).join('')}</div>
      <div class="formula" style="margin-top:12px">RP per day = Σ (skill / 60 × (0.6 + morale / 125)) × lab multiplier × (1 + CTO tech / 250)<small>A specialist with skill ≥ 70 in a project's field adds +4% success chance. Model values (SIM).</small></div>`;
  }

  /* ---------------------------------------------------------------- 📑 Finance */
  function pFinance() {
    const S = SE.S, H12 = S.hist.slice(-12), last = S.hist[S.hist.length - 1] || {}, all = S.hist;
    const sum = (arr, k) => arr.reduce((a, h) => a + (h[k] || 0), 0);
    const lines = [
      ['Revenue', 'rev', 'g', 1], ['· chips and products', (h) => Math.max(0, (h.rev || 0) - (h.aifRev || 0) - (h.ptnInc || 0))], ['· 🏭 AI factory token sales', 'aifRev'], ['· 🤝 partner licences & royalties', 'ptnInc'], ['Cost of goods sold', 'cogs', '', -1], ['· of which AI factory power & upkeep', 'aifCost', '', -1], ['=Gross profit', (h) => h.rev - h.cogs], ['Research & development projects', 'rnd', '', -1],
      ['Engineer salaries', 'sal', '', -1], ['Performance bonuses', 'bonus', '', -1], ['Executive pay', 'execPay', '', -1], ['Marketing', 'mkt', '', -1], ['Lab rent', 'rent', '', -1], ['Fab line upkeep', 'upkeep', '', -1],
      ['Equipment & upgrades (expensed)', 'capex', '', -1], ['Sales, admin & fab depreciation (15% of revenue)', 'ovh', '', -1], ['Hiring fees & other', (h) => (h.exp || 0) - ['rnd', 'sal', 'bonus', 'execPay', 'mkt', 'rent', 'upkeep', 'capex', 'ovh'].reduce((a, k) => a + (h[k] || 0), 0), '', -1],
      ['=Profit before tax', (h) => h.pre != null ? h.pre : h.rev - h.cogs - h.exp], ['Income tax', 'tax', '', -1], ['=NET PROFIT', (h) => h.profit]];
    const val = (h, l) => typeof l[1] === 'function' ? l[1](h) : (h[l[1]] || 0);
    const col = (arr, l) => arr.reduce((a, h) => a + val(h, l), 0);
    const row = (l) => { const tot = l[0][0] === '='; const nm = tot ? l[0].slice(1) : l[0]; const v = [col(last.d ? [last] : [], l), col(H12, l), col(all, l)];
      return `<tr class="${tot ? 'tot' : ''}"><td>${tot ? '<b>' + nm + '</b>' : '&nbsp;&nbsp;' + nm}</td>${v.map(x => `<td class="n ${tot ? (x < 0 ? 'r' : 'a') : ''}">${(l[3] === -1 && x ? '(' + fm(x) + ')' : fm(x))}</td>`).join('')}</tr>`; };
    const ttmRev = sum(H12, 'rev'), ttmNet = sum(H12, 'profit');
    const pv = SE.portfolioValue(), equip = S.wafers * 1500 + SE.LAB_LEVELS.slice(1, S.labLvl).reduce((a, l) => a + l.cost, 0), ip = S.totalResearch * 0.6;
    const assets = Math.max(0, S.cash) + pv + equip + ip, liab = Math.max(0, -S.cash), equity = assets - liab, retained = equity - (S.paidIn || 0);
    const ocf = (h) => h.rev - h.cogs - (h.exp - (h.capex || 0)) - (h.tax || 0);
    const cf = [['Operating cash flow', ocf], ['Investing: equipment & upgrades', (h) => -(h.capex || 0)], ['Investing: shares bought / sold', (h) => h.stockNet || 0], ['Financing: founder investment', (h) => h.inject || 0]];
    return `<h2>Finance: <em>statements &amp; net profit</em></h2><p class="lead">Your company's books. Net profit = revenue − all costs − tax. Taxes use the real US federal corporate rate of the year (now <b class="g">${Math.round(SE.taxRate() * 100)}%</b>), and losses are carried forward to reduce later taxes.</p>
      <div class="toolbar"><span class="stat">Net profit last month <b class="${(last.profit || 0) < 0 ? 'r' : 'a'}">${fm(last.profit || 0)}</b></span><span class="stat">Last 12 months <b class="${ttmNet < 0 ? 'r' : 'a'}">${fm(ttmNet)}</b></span><span class="stat">Net margin <b>${ttmRev ? pct(ttmNet / ttmRev, 1) : '—'}</b></span><span class="stat">Tax losses carried forward <b>${fm(S.lossCF || 0)}</b></span><span class="stat">Cash runway <b>${isFinite(SE.runway()) ? SE.runway().toFixed(1) + ' mo' : 'profitable'}</b></span></div>
      <div class="panel"><h4 style="margin:0 0 6px" class="muted">NET PROFIT · REVENUE (24 months)</h4>${H.chart([{ v: S.hist.slice(-24).map(x => x.rev), c: '#FFC940', l: 'Revenue' }, { v: S.hist.slice(-24).map(x => x.profit), c: '#B6FF00', l: 'Net profit' }], 560, 190)}</div>
      <h3>Income statement</h3><table class="t fin"><tr><th></th><th class="n">Last month</th><th class="n">Last 12 months</th><th class="n">All time</th></tr>${lines.map(row).join('')}</table>
      <div class="grid2" style="margin-top:4px"><div><h3>Balance sheet (today) <span class="tag est">SIMPLIFIED</span></h3><table class="t fin">
        <tr><td>Cash</td><td class="n">${fm(Math.max(0, S.cash))}</td></tr><tr><td>Shares in other companies</td><td class="n">${fm(pv)}</td></tr><tr><td>Fab line &amp; laboratory <small class="muted">(est. value)</small></td><td class="n">${fm(equip)}</td></tr><tr><td>Research know-how / IP <small class="muted">(60% of R&amp;D spent)</small></td><td class="n">${fm(ip)}</td></tr>
        <tr class="tot"><td><b>Total assets</b></td><td class="n a">${fm(assets)}</td></tr><tr><td>Bank overdraft</td><td class="n">${fm(liab)}</td></tr>
        <tr><td>Founder paid-in capital</td><td class="n">${fm(S.paidIn || 0)}</td></tr><tr><td>Retained earnings &amp; revaluation</td><td class="n ${retained < 0 ? 'r' : ''}">${fm(retained)}</td></tr><tr class="tot"><td><b>Total equity</b></td><td class="n a">${fm(equity)}</td></tr></table></div>
        <div><h3>Cash flow</h3><table class="t fin"><tr><th></th><th class="n">Last month</th><th class="n">Last 12 months</th></tr>${cf.map(c => `<tr><td>${c[0]}</td><td class="n">${fm(last.d ? c[1](last) : 0)}</td><td class="n">${fm(H12.reduce((a, h) => a + c[1](h), 0))}</td></tr>`).join('')}
          <tr class="tot"><td><b>Net change in cash</b></td>${[last.d ? [last] : [], H12].map(a => { const v = a.reduce((s, h) => s + cf.reduce((x, c) => x + c[1](h), 0), 0); return `<td class="n ${v < 0 ? 'r' : 'a'}">${fm(v)}</td>`; }).join('')}</tr></table>
          <h3>Monthly net profit</h3><table class="t"><tr><th>Month</th><th class="n">Revenue</th><th class="n">Before tax</th><th class="n">Tax</th><th class="n">Net profit</th></tr>${S.hist.slice(-12).reverse().map(h => `<tr><td>${SE.fmtMonth(h.d - 1)}</td><td class="n">${fm(h.rev)}</td><td class="n">${fm(h.pre != null ? h.pre : h.profit)}</td><td class="n">${fm(h.tax || 0)}</td><td class="n ${h.profit < 0 ? 'r' : 'a'}">${fm(h.profit)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">The first month has not ended yet.</td></tr>'}</table></div></div>
      <div class="formula" style="margin-top:10px">Gross profit = Revenue − Cost of goods sold<small>Cost of goods = wafers, packaging, testing and the chips sold with each chipset.</small></div>
      <div class="formula">Net profit = Gross profit − Operating costs − Tax<small>Simplification: equipment is expensed when bought instead of depreciated, so months with big purchases look worse than they are.</small></div>`;
  }
  Object.assign(U.PAGES, { exec: pExec, talent: pTalent, finance: pFinance });

  /* ---------------------------------------------------------------- actions */
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); };
  Object.assign(U.ACT, {
    invAll: () => { const I = SE.ceoInv(); SE.ceoInvSet('picks', I.picks > 0 ? 0 : 8); U.refresh(true); },
    doAdv: (el) => { const a = (U.lastAdv || SE.adviceC())[+el.dataset.i]; SE.actor = { who: SE.S.founder, role: 'founder', via: a && a.role !== 'founder' ? a.role : null }; const why = SE.doAdvice(a); SE.actor = null; done(why, a ? 'Done: ' + a.title : ''); },
    leadRole: (el) => { U.leadRole = el.dataset.role; if (U.tab !== 'exec') H.setTab('exec'); else U.page(); },
    hireExec: (el) => done(SE.hireExec(el.dataset.role, el.dataset.cid)),
    fireExec: (el) => done(SE.fireExec(el.dataset.role)),
    power: (el) => { SE.setPower(el.dataset.role, el.dataset.p); done('', el.dataset.p === 'act' ? ROLE[el.dataset.role] + ' may now act on their own advice.' : ''); },
    budget: (el) => { SE.setPower(el.dataset.role, null, +el.dataset.b); done(''); },
    focus: (el) => { SE.S.focus = el.dataset.f; done(''); },
    fastTrack: (el) => done(SE.fastTrack(el.dataset.id)),
    hireEng: (el) => done(SE.hire(el.dataset.id)),
    reward: (el) => done(SE.reward(el.dataset.id)),
    raise: (el) => done(SE.raise(el.dataset.id), 'Salary raised 10%.'),
    letGo: (el) => done(SE.letGo(el.dataset.id)),
    invSet: (el) => { SE.ceoInvSet(el.dataset.k, +el.dataset.v); done('', el.dataset.k === 'on' && +el.dataset.v ? 'The CEO may now invest ' + SE.ceoInv().pct + '% of cash in shares (rebalanced every month).' : ''); },
    invNow: () => done(SE.ceoRebalance(true), 'CEO rebalanced the portfolio.'),
    hireSet: (el) => { SE.ceoHireSet(el.dataset.k, +el.dataset.v); done('', +el.dataset.v && el.dataset.k === 'on' ? 'The CEO may now hire engineers (up to ' + SE.ceoHire().max + ').' : ''); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'bonusIn') { SE.S.bonusPct = +e.target.value; document.getElementById('bonusOut').textContent = e.target.value + '%'; }
    if (e.target.id === 'execShareIn') { SE.S.execShare = +e.target.value; document.getElementById('execShareOut').textContent = e.target.value + '%'; }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'bonusIn' || e.target.id === 'execShareIn') U.refresh(true);
    const inv = { invPct: 'pct', invPctR: 'pct', invMax: 'maxPer', invPicks: 'picks' }[e.target.id]; if (inv) { SE.ceoInvSet(inv, e.target.value); U.refresh(true); }
    const hk = { hireMax: 'max', hireMin: 'minSkill' }[e.target.id]; if (hk) { SE.ceoHireSet(hk, e.target.value); U.refresh(true); }
  });
})();
