/* ============================================================================
 * SILICON EMPIRE - 🏢 Group page: start and manage subsidiaries (loaded after exec.js)
 * Same flow as UAE Capitalism: name (+ 🎲 random) · industry · capital → Create;
 * each subsidiary: inject capital, pay dividend, Manage (settings, CEO, P&L), sell.
 * Also the sandbox "⚡ Max my team" button used on the Leaders and Talent pages.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.subForm = U.subForm || { name: '', seg: 'memory', cap: 0 };
  U.inj = U.inj || {};

  function quick(id, vals) { return `<div class="quick">${vals.map(v => `<button class="btn sm" data-act="subQuick" data-for="${id}" data-v="${v}">${fm(v)}</button>`).join('')}</div>`; }
  function segCard(s) {
    const open = SE.segOpen(s) || SE.S.mode === 'alt', on = U.subForm.seg === s.id;
    return `<button class="segcard ${on ? 'on' : ''} ${open ? '' : 'locked'}" data-act="subSeg" data-seg="${s.id}" ${open ? '' : 'disabled'}><i>${s.icon}</i><b>${esc(s.name)}</b><small>${open ? 'market ' + fm(SE.segMarket(s)) + '/mo' : '🔒 from ' + s.from}</small></button>`;
  }
  function maxBtn() {
    const S = SE.S;
    return S.teamMax ? `<button class="btn gold" data-act="unmaxTeam" data-tip="Sandbox is ON: every executive, engineer and subsidiary CEO stays at skill 99 and full motivation. Click to switch it off (skills stay, motivation returns to normal).">⚡ Team maxed · switch off</button>`
      : `<button class="btn gold" data-act="maxTeam" data-tip="Sandbox: set every executive (CEO, CMO, CTO), engineer and subsidiary CEO to skill 99 and full motivation, and keep them there.">⚡ Max my team</button>`;
  }
  U.maxBtn = maxBtn;

  function subCard(sub) {
    const s = SE.seg(sub.seg), l = sub.hist[sub.hist.length - 1] || {}, open = U.subOpen === sub.id, v = SE.subValue(sub);
    let h = `<div class="panel subco ${open ? 'open' : ''}"><div class="seat-h"><span class="role c">${s.icon} ${esc(sub.name)}</span><span class="tag syn">${esc(s.name.split(' (')[0])}</span></div>
      <div class="tiles" style="margin:6px 0"><div class="tile"><small>Cash</small><b class="${sub.cash < 0 ? 'r' : 'g'}">${fm(sub.cash)}</b></div><div class="tile"><small>Revenue / mo</small><b class="g">${fm(l.rev || 0)}</b></div><div class="tile"><small>Net profit / mo</small><b class="${(l.net || 0) < 0 ? 'r' : 'a'}">${fm(l.net || 0)}</b></div>
        <div class="tile" title="Sold = share of the whole market it actually supplied last month. Wanted = share customers would buy (quality, brand, price; no cap)"><small>Market share</small><b class="c">${pct(l.sold != null ? l.sold : sub.share, 1)}</b><small class="muted" style="display:block">wanted ${pct(sub.share, 0)} · brand ${Math.round(SE.subBrand(sub))}</small></div><div class="tile"><small>Capacity level</small><b>${sub.lvl} / 10${(sub.scale || 1) > 1.05 ? ' <small class="muted">×' + sub.scale.toFixed(1) + '</small>' : ''}</b></div><div class="tile"><small>Value</small><b class="a">${fm(v)}</b></div></div>
      <div class="subrow"><span>Quality / tech</span><div class="skb" style="flex:1"><i class="c" style="width:${sub.quality}%"></i></div><b class="mono">${Math.round(sub.quality)}</b></div>
      <div class="subrow"><span>Capacity used</span><div class="skb" style="flex:1"><i class="${(l.util || 0) > 0.93 ? 'r' : 'a'}" style="width:${(l.util || 0) * 100}%"></i></div><b class="mono">${pct(l.util || 0)}</b></div>
      ${U.subScaleBox ? U.subScaleBox(sub) : ''}${U.subLeadersBox ? U.subLeadersBox(sub) : ''}${open && U.subOrgBox ? U.subOrgBox(sub) : ''}<div class="muted" style="font-size:11.5px;margin:4px 0">CEO <b style="color:#fff">${esc(sub.ceo.name)}</b> · skill ${Math.round(sub.ceo.skill)} · ${fm(sub.ceo.salary)}/mo · founded ${SE.fmtDate(sub.founded)}</div>
      <div class="row-btns"><input type="number" class="qty" style="width:110px" min="1" step="1000" id="inj_${sub.id}" value="${U.inj[sub.id] || Math.round(SE.lvlCost(sub))}"><button class="btn sm gold" data-act="subInject" data-id="${sub.id}">Inject capital</button><button class="btn sm acid" data-act="subDiv" data-id="${sub.id}" ${sub.cash > 0 ? '' : 'disabled'}>Pay dividend</button><button class="btn sm cyan" data-act="subOpen" data-id="${sub.id}">${open ? 'Close ▴' : 'Manage ▾'}</button></div>`;
    if (open) {
      const cost = SE.lvlCost(sub), cands = SE.subCeoCands(sub), hist = sub.hist.slice(-12).reverse();
      h += `<div class="subman">
        <div class="grid2"><div>
          <h4>Strategy</h4>
          <div class="fld"><small>R&amp;D budget (share of revenue)</small><div class="seg">${[0, 5, 10, 20].map(x => `<button data-act="subSet" data-id="${sub.id}" data-k="rndPct" data-v="${x}" class="${sub.rndPct === x ? 'on' : ''}">${x}%</button>`).join('')}</div></div>
          <div class="fld"><small>Price policy</small><div class="seg">${Object.keys(SE.SUB_PRICE).map(k => `<button data-act="subSet" data-id="${sub.id}" data-k="price" data-v="${k}" class="${sub.price === k ? 'on' : ''}">${SE.SUB_PRICE[k].label}</button>`).join('')}</div></div>
          <div class="fld"><small>CEO power</small><div class="seg"><button data-act="subSet" data-id="${sub.id}" data-k="power" data-v="advise" class="${sub.power !== 'act' ? 'on' : ''}">You decide</button><button data-act="subSet" data-id="${sub.id}" data-k="power" data-v="act" class="${sub.power === 'act' ? 'on' : ''}">CEO expands on own</button></div></div>
          <div class="fld"><button class="btn acid" data-act="subUp" data-id="${sub.id}" ${sub.lvl >= 10 || sub.cash < cost ? 'disabled' : ''}>Expand capacity → level ${sub.lvl + 1} (${fm(cost)})</button><div class="why" style="color:var(--muted)">Paid from ${esc(sub.name)}'s own cash. Each level adds ${fm(s.cap * SE.infl())}/mo of sales capacity.</div></div>
          <h4>Helps ${esc(SE.S.company)}</h4><div class="a" style="font-size:12px">${esc(s.synTxt)}</div>
          <h4>About this industry</h4><div class="muted" style="font-size:12px">${esc(s.desc)}<br><b style="color:#fff">Real companies:</b> ${esc(s.real)}</div>
        </div><div>
          <h4>Hire a new CEO</h4>${cands.map((c, i) => `<div class="ri"><span><b>${esc(c.name)}</b> <small class="muted">skill ${c.skill} · ${fm(c.salary)}/mo</small></span><button class="btn sm" data-act="subCeo" data-id="${sub.id}" data-i="${i}">Hire (${fm(c.salary * 2)})</button></div>`).join('')}
          <h4>Last 12 months</h4><table class="t"><tr><th>Month</th><th class="n">Revenue</th><th class="n">Costs</th><th class="n">Tax</th><th class="n">Net</th></tr>${hist.map(x => `<tr><td>${SE.fmtMonth(x.d - 1)}</td><td class="n">${fm(x.rev)}</td><td class="n">${fm(x.cogs + x.fixed + x.rnd + (x.other || 0))}</td><td class="n">${fm(x.tax)}</td><td class="n ${x.net < 0 ? 'r' : 'a'}">${fm(x.net)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No full month yet.</td></tr>'}</table>
          ${sub.hist.length > 1 ? H.chart([{ v: sub.hist.slice(-24).map(x => x.rev), c: '#FFC940', l: 'Revenue' }, { v: sub.hist.slice(-24).map(x => x.net), c: '#B6FF00', l: 'Net' }], 460, 150) : ''}
          <div style="margin-top:8px"><button class="btn sm red" data-act="subSell" data-id="${sub.id}">Sell ${esc(sub.name)} for ${fm(SE.subValue(sub) * 0.9)}</button></div>
        </div></div></div>`;
    }
    return h + '</div>';
  }

  function pGroup() {
    const S = SE.S, subs = SE.subs(), f = U.subForm, ALL = f.seg === 'all', seg = SE.seg(f.seg) || SE.SEGMENTS[0], todo = SE.allSegsToStart(), minAll = SE.allSegsMin();
    if (!f.cap) f.cap = ALL ? minAll : SE.minSubCapital(seg);
    const minC = ALL ? minAll : SE.minSubCapital(seg);
    const last = S.hist[S.hist.length - 1] || {}, sl = (sub) => sub.hist[sub.hist.length - 1] || {};
    const gRev = (last.rev || 0) + subs.reduce((a, x) => a + (sl(x).rev || 0), 0), gNet = (last.profit || 0) + subs.reduce((a, x) => a + (sl(x).net || 0), 0);
    const syn = SE.synList();
    return `<h2>Group: <em>subsidiaries</em></h2><p class="lead">Start companies in other parts of the chip industry. Each subsidiary has its own cash, CEO and profit, and also <b class="a">helps ${esc(S.company)}</b>: a foundry makes your wafers cheaper, a memory maker cheapens memory chips, a software house sells your chips. Help between your own companies is a cost saving, not counted as sales. Markets and margins are <span class="tag syn">SIM</span>.</p>
      <div class="toolbar"><span class="stat">Subsidiaries <b>${subs.length}</b></span><span class="stat">Group revenue last month <b class="g">${fm(gRev)}</b></span><span class="stat">Group net profit <b class="${gNet < 0 ? 'r' : 'a'}">${fm(gNet)}</b></span><span class="stat">Subsidiaries' value <b class="a">${fm(SE.subsValue())}</b></span>${maxBtn()}</div>
      <div class="panel newsub"><h4 class="muted" style="margin:0 0 8px">START A SUBSIDIARY</h4>
        <div class="fld"><small>1 · Industry: which part of the chip business?</small><div class="segs"><button class="segcard all ${ALL ? 'on' : ''}" data-act="subSeg" data-seg="all" ${todo.length ? '' : 'disabled'}><i>🌐</i><b>All industries</b><small>${todo.length ? todo.length + ' to start · from ' + fm(minAll) : 'you are in every industry'}</small></button>${SE.SEGMENTS.map(segCard).join('')}</div></div>
        ${ALL ? `<div class="segdesc"><b>🌐 Venture into every industry at once</b><div class="muted">One subsidiary in each part of the chip business that exists in ${SE.year()} and you do not own yet. The capital is split by each industry's needs. Each company gets your group name plus its industry.</div>${todo.map(s => `<div>${s.icon} <b style="color:#fff">${esc(s.name)}</b> <span class="muted">· ${fm(SE.minSubCapital(s))} minimum · ${esc(s.synTxt)}</span></div>`).join('')}${SE.SEGMENTS.filter(s => !SE.segOpen(s)).length ? `<div class="muted">Later: ${SE.SEGMENTS.filter(s => !SE.segOpen(s)).map(s => s.icon + ' ' + esc(s.name.split(' (')[0]) + ' (' + s.from + ')').join(', ')}</div>` : ''}</div>` : `<div class="segdesc"><b>${seg.icon} ${esc(seg.name)}</b> <span class="tag real">from ${seg.from}</span><div class="muted">${esc(seg.desc)}</div><div><b style="color:#fff">Real companies:</b> <span class="muted">${esc(seg.real)}</span></div><div class="a">Helps your company: ${esc(seg.synTxt)}</div>
          <div class="muted">World market now: <b class="g">${fm(SE.segMarket(seg))}</b>/month · gross margin about ${Math.round((1 - seg.cogs) * 100)}% · minimum capital <b>${fm(SE.minSubCapital(seg))}</b></div></div>`}
        <div class="fld"><small>2 · ${ALL ? 'Group name (each company adds its industry)' : 'Name'}</small><div class="row-btns"><input id="subName" value="${esc(f.name)}" placeholder="Company name" maxlength="40" style="flex:1;min-width:200px"><button class="btn sm" data-act="subRand" title="Random company name">🎲 Random</button></div></div>
        <div class="fld"><small>3 · Starting capital (from ${esc(S.company)}'s cash: ${fm(S.cash)})</small><div class="row-btns"><input type="number" id="subCap" min="1" step="1000" value="${f.cap}" style="width:160px"><button class="btn big cyan" data-act="subCreate">${ALL ? '🌐 Create ' + todo.length + ' subsidiaries' : 'Create subsidiary'}</button></div>${quick('subCap', [minC, minC * 2, minC * 5, minC * 20])}</div>
      </div>
      ${subs.length ? `<h3>Your subsidiaries</h3><div class="subs">${subs.map(subCard).join('')}</div>` : '<p class="muted" style="margin-top:12px">No subsidiaries yet.</p>'}
      ${subs.length ? `<h3>Group overview (last month)</h3><table class="t"><tr><th>Company</th><th>Industry</th><th class="n">Revenue</th><th class="n">Net profit</th><th class="n">Cash</th><th class="n">Value</th></tr>
        <tr class="me"><td><b>${esc(S.company)}</b> (parent)</td><td>Processors</td><td class="n">${fm(last.rev || 0)}</td><td class="n">${fm(last.profit || 0)}</td><td class="n">${fm(S.cash)}</td><td class="n">${fm(SE.companyValue() - SE.subsValue())}</td></tr>
        ${subs.map(x => `<tr><td>${esc(x.name)}</td><td>${SE.seg(x.seg).icon} ${esc(SE.seg(x.seg).name.split(' (')[0])}</td><td class="n">${fm(sl(x).rev || 0)}</td><td class="n ${(sl(x).net || 0) < 0 ? 'r' : 'a'}">${fm(sl(x).net || 0)}</td><td class="n">${fm(x.cash)}</td><td class="n">${fm(SE.subValue(x))}</td></tr>`).join('')}
        <tr class="tot"><td><b>Group total</b></td><td></td><td class="n"><b>${fm(gRev)}</b></td><td class="n ${gNet < 0 ? 'r' : 'a'}"><b>${fm(gNet)}</b></td><td class="n">${fm(S.cash + subs.reduce((a, x) => a + x.cash, 0))}</td><td class="n"><b>${fm(SE.companyValue())}</b></td></tr></table>
        <h3>Synergies working for ${esc(S.company)} now</h3><table class="t">${syn.map(x => `<tr><td>${x.s.icon} ${esc(x.sub.name)}</td><td>${esc(x.s.synTxt)}</td><td class="n a">${x.v > 0 ? '+' : ''}${(x.v * 100).toFixed(1)}%</td></tr>`).join('')}</table>
        <div class="formula">Unit cost now = wafer ${fm(SE.waferCost())} ÷ ${SE.goodDies(S.cpu)} good dies + package &amp; test ${fm(SE.packCost())} + ${SE.memChips()} chips × ${fm(SE.memCost())} = <b>${fm(SE.unitCost())}</b><small>Subsidiary synergies lower these inputs. Same-type subsidiaries add up, to the cap shown.</small></div>` : ''}`;
  }
  U.PAGES.group = pGroup;

  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); };
  Object.assign(U.ACT, {
    subSeg: (el) => { U.subForm.seg = el.dataset.seg; U.subForm.cap = el.dataset.seg === 'all' ? SE.allSegsMin() : SE.minSubCapital(SE.seg(el.dataset.seg)); U.subForm.name = ''; U.page(); },
    subRand: () => { U.subForm.name = U.subForm.seg === 'all' ? SE.randomSubName('x').split(' ')[0] + ' Group' : SE.randomSubName(U.subForm.seg); U.page(); },
    subQuick: (el) => { const v = +el.dataset.v; if (el.dataset.for === 'subCap') U.subForm.cap = v; U.page(); },
    subCreate: () => { const f = U.subForm, name = (document.getElementById('subName') || {}).value || f.name, cap = +((document.getElementById('subCap') || {}).value || f.cap);
      if (f.seg === 'all') { const k = SE.allSegsToStart().length, why = SE.newSubsAll(name, cap); if (!why) { f.name = ''; f.seg = 'memory'; f.cap = 0; U.subOpen = null; } return done(why, why ? '' : k + ' subsidiaries created, one in every industry.'); }
      const why = SE.newSub(name, f.seg, cap); if (!why) { const sub = SE.subs()[SE.subs().length - 1]; U.subOpen = sub.id; f.name = ''; } done(why, why ? '' : 'Subsidiary created.'); },
    subOpen: (el) => { U.subOpen = U.subOpen === el.dataset.id ? null : el.dataset.id; U.page(); },
    subInject: (el) => { const v = +(document.getElementById('inj_' + el.dataset.id) || {}).value; done(SE.subInject(el.dataset.id, v), 'Injected ' + fm(v) + '.'); },
    subDiv: (el) => { const sub = SE.subs().find(x => x.id === el.dataset.id); done(SE.subDividend(el.dataset.id, sub ? sub.cash : 0)); },
    subSet: (el) => { SE.subSet(el.dataset.id, el.dataset.k, el.dataset.v); done(''); },
    subUp: (el) => done(SE.subUpgrade(el.dataset.id)),
    subCeo: (el) => done(SE.subHireCeo(el.dataset.id, +el.dataset.i)),
    subSell: (el) => { const sub = SE.subs().find(x => x.id === el.dataset.id); if (!sub) return; H.modal(`<h2>Sell ${esc(sub.name)}?</h2><p>You receive about <b class="g">${fm(SE.subValue(sub) * 0.9)}</b> (90% of its estimated value). This cannot be undone.</p><div class="row-actions"><button class="btn" data-act="closeModal">Cancel</button><button class="btn red" data-act="subSellYes" data-id="${sub.id}">Sell</button></div>`); },
    subSellYes: (el) => { H.closeModal(); U.subOpen = null; done(SE.subSell(el.dataset.id)); },
    maxTeam: () => done(SE.maxTeam(), 'Team maxed: skill 99, full motivation.'),
    unmaxTeam: () => done(SE.unmaxTeam(), 'Max-team sandbox switched off.')
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'subName') U.subForm.name = e.target.value;
    if (e.target.id === 'subCap') U.subForm.cap = +e.target.value;
    if (e.target.id && e.target.id.startsWith('inj_')) U.inj[e.target.id.slice(4)] = +e.target.value;
  });
})();
