/* ============================================================================
 * SILICON EMPIRE - 👔 the CEO runs the 🏭 AI factory (DOM-free; after nvstack.js, also in headless_test).
 *  Monthly (afterMonth), when S.aifCeo.on and the CEO has power to act:
 *   1. retire racks that cost more to run than they earn (or block power a far better rack needs)
 *   2. buy the best-value rack generation to fill free power, if it pays back in <= 24 months
 *   3. build more megawatts when customers still want more tokens (building + racks <= 30 months)
 *   4. train a model: closed API when there is spare capacity, open weights to sell our own AI chips
 *  Budget: S.aifCeo.pct of spare cash per month (cash minus 6 months of fixed costs).
 *  Without act power the plan appears as CEO advice ("Do it" runs it). Every step is logged with
 *  its numbers in S.aifCeo.log and S.execLog (so the 🧠 Decisions tab judges it later).
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v)), done = (id) => !!(SE.S.research[id] && SE.S.research[id].state === 'done');
  const inflK = () => SE.infl ? SE.infl() / SE.infl(2025) : 1;
  SE.AIF_CEO_PAYBACK = 24; SE.AIF_CEO_PAYBACK_BUILD = 30;
  SE.aifCeo = function () { const S = SE.S; if (!S.aifCeo) S.aifCeo = { on: true, pct: 0.2, log: [] }; S.aifCeo.log = S.aifCeo.log || []; return S.aifCeo; };

  // money of ONE rack of a generation at today's token price, if it is fully used
  SE.aifRackEcon = function (r, ownQ) {
    const mwr = r.kw / 1000, f = SE.aifPricePerM();
    const q = ownQ != null ? ownQ : (SE.aifOwnLine() ? SE.aifChipQ() : 1);
    const rev = mwr * SE.AIF_TPS_H100 * r.eff * SE.aifResearchMult() * q * 2.628e6 * 0.85 / 1e6 * f;
    const power = mwr * 730 * 70 * (done('aif_800v') ? 0.85 : 1) * inflK();
    const upkeep = mwr * r.cpm * 0.004 * (done('aif_bf4') ? 0.9 : 1);
    const net = rev - power - upkeep, cost = SE.aifRackCost(r);
    return { r, mwr, rev, power, upkeep, net, cost, payback: net > 0 ? cost / net : Infinity, netPerMW: net / mwr };
  };
  SE.aifBestRack = function () {
    let best = null;
    SE.AIF_RACKS.filter(SE.aifRackOpen).forEach(r => { const e = SE.aifRackEcon(r); if (e.net > 0 && (!best || e.net / e.cost > best.net / best.cost)) best = e; });
    return best;
  };

  // the plan: a list of steps with a reason each (pure: nothing is changed)
  SE.aifCeoPlan = function () {
    const S = SE.S, A = SE.aif(), C = SE.aifCeo(), out = [];
    if (!S || !SE.aifOpen()) return out;
    let budget = SE.spareCash() * C.pct, free = SE.aifFreeMW();
    const f = SE.aifForecast(), best = SE.aifBestRack();
    let gap = Math.max(0, f.demand - f.cap);           // $ a month of tokens customers want but we cannot make
    // 1. retire racks that lose money, or that sit on power a much better rack could use
    Object.keys(A.racks).forEach(id => {
      const r = SE.aifRack(id), n = SE.aifFreeRacks ? SE.aifFreeRacks(id) : A.racks[id]; if (!r || !n) return;   // rented racks stay
      const e = SE.aifRackEcon(r, A.own[id] || 1);
      const blocking = best && gap > 0 && free < best.mwr && e.netPerMW < 0.2 * best.netPerMW;
      if (e.net <= 0 || blocking) {
        out.push({ k: 'retire', id, n, title: 'Retire ' + n + ' × ' + r.name, why: e.net <= 0 ? 'Each one earns ' + fmt$(e.rev) + ' a month but costs ' + fmt$(e.power + e.upkeep) + ' in electricity and upkeep: newer racks pushed the token price down, so it now loses ' + fmt$(-e.net) + ' a month.' : 'Each one earns only ' + fmt$(e.netPerMW) + ' per MW a month; the ' + best.r.name + ' earns ' + fmt$(best.netPerMW) + ' per MW from the same power, and customers are waiting.' });
        free += n * e.mwr; gap += Math.max(0, e.rev) * n;           // freed power; the lost capacity is refilled below
      }
    });
    if (best && best.payback <= SE.AIF_CEO_PAYBACK && gap > 0) {
      // 2. fill free power with the best rack
      const want = Math.ceil(gap / best.rev);
      let n = Math.min(want, Math.floor(free / best.mwr + 1e-9), Math.floor(budget / best.cost));
      if (n >= 1) {
        out.push({ k: 'buy', id: best.r.id, n, cost: n * best.cost, title: 'Buy ' + n.toLocaleString('en-US') + ' × ' + best.r.name, why: 'Customers want ' + fmt$(gap) + ' a month more tokens than we can make. Each rack costs ' + fmt$(best.cost) + ', earns ' + fmt$(best.rev) + ' and keeps ' + fmt$(best.net) + ' a month after power and upkeep: it pays back in ' + best.payback.toFixed(1) + ' months (limit ' + SE.AIF_CEO_PAYBACK + ').' });
        budget -= n * best.cost; free -= n * best.mwr; gap -= n * best.rev;
      }
      // 3. still customers waiting and no power left: build megawatts + racks together
      const shellPerRack = SE.aifShellCost(best.mwr), pay2 = (best.cost + shellPerRack) / best.net;
      if (gap > 0 && pay2 <= SE.AIF_CEO_PAYBACK_BUILD) {
        const n2 = Math.min(Math.ceil(gap / best.rev), Math.floor(budget / (best.cost + shellPerRack)));
        if (n2 >= 1) {
          const mw = Math.max(1, Math.ceil(n2 * best.mwr - Math.max(0, free) + 1e-9));
          out.push({ k: 'build', mw, title: 'Build ' + mw.toLocaleString('en-US') + ' MW of AI factory', cost: SE.aifShellCost(mw), why: 'All power is in use and customers still want ' + fmt$(gap) + ' a month more. Land, substation, building and liquid cooling cost ' + fmt$(SE.aifShellCost(1)) + ' per MW; with its racks each new MW pays back in ' + pay2.toFixed(1) + ' months (limit ' + SE.AIF_CEO_PAYBACK_BUILD + ').' });
          out.push({ k: 'buy', id: best.r.id, n: n2, cost: n2 * best.cost, title: 'Fill it with ' + n2.toLocaleString('en-US') + ' × ' + best.r.name, why: 'The new building is only worth it with racks inside.' });
          budget -= SE.aifShellCost(mw) + n2 * best.cost;
        }
      }
    } else if (best && gap > 0 && best.payback > SE.AIF_CEO_PAYBACK) {
      out.push({ k: 'note', title: 'Wait: racks pay back too slowly', why: 'The best rack (' + best.r.name + ') would take ' + best.payback.toFixed(1) + ' months to pay back at today\'s token price; the limit is ' + SE.AIF_CEO_PAYBACK + '. A better rack generation or research (🚀 Accelerate) will change that.' });
    }
    // 4. models: the CTO decides them when one is hired and can act (SE.aifModelPlan); otherwise the CEO
    if (SE.aifModelBoss().role === 'ceo') SE.aifModelPlan().forEach(p => out.push(p));
    return out;
  };

  /* ------------------------------------------------------------ AI models: CTO (else CEO) */
  // who decides models: a CTO who can act; else a CEO who can act; else whoever is hired advises
  SE.aifModelBoss = function () {
    const S = SE.S, x = (S && S.execs) || {};
    if (x.cto && x.cto.power === 'act') return { role: 'cto', x: x.cto, acts: true };
    if (x.ceo && x.ceo.power === 'act') return { role: 'ceo', x: x.ceo, acts: true };
    if (x.cto) return { role: 'cto', x: x.cto, acts: false };
    if (x.ceo) return { role: 'ceo', x: x.ceo, acts: false };
    return { role: null, x: null, acts: false };
  };
  SE.aifModelPlan = function () {
    const A = SE.aif(), C = SE.aifCeo(), out = []; if (!SE.aifOpen() || A.training || C.models === false) return out;
    const y = SE.yearFrac(), avail = SE.AIF_MODELS.filter(m => y >= m.y); if (!avail.length) return out;
    const boss = SE.aifModelBoss(), tech = boss.x && boss.x.sk ? boss.x.sk.tech || 50 : 50;
    const cash = SE.spareCash() * (0.03 + 0.04 * tech / 100);          // a tech-savvy exec spends a little more on models (3-7% of spare cash)
    const pick = avail.filter(m => SE.aifTrainCost(m) <= cash).pop(); if (!pick) return out;
    const f = SE.aifForecast(), own = SE.aifOwnLine();
    const lastOpen = A.models.filter(m => m.open).map(m => m.y).pop() || 0, lastAny = A.models.map(m => m.y).pop() || 0;
    const closedNow = SE.aifModelBoost(false), openNow = SE.aifModelBoost(true);
    const cost = SE.aifTrainCost(pick), tag = (o) => ({ k: 'train', id: pick.id, open: o, cost, who: boss.role });
    if (f.cap > f.demand * 1.05 && y - lastAny >= 0.5)
      out.push(Object.assign(tag(false), { title: 'Train a ' + pick.name + ' for our paid API', why: 'Our racks can make ' + fmt$(f.cap) + ' of tokens a month but customers only buy ' + fmt$(f.demand) + ': our share of the token market is capped at ' + Math.round(SE.aifShareCap() * 100) + '%. A closed model brings customers to our own cloud (+' + Math.round(pick.w * 100) + ' share points, halving each year). Training costs ' + fmt$(cost) + '.' }));
    else if (own && y - lastOpen >= 1)
      out.push(Object.assign(tag(true), { title: 'Release a ' + pick.name + ' with open weights', why: 'Developers tune open models for the chips they run on. We sell our own ' + own.name + ', so an open model lifts chip demand (+' + Math.round(pick.open * 100) + '%, now +' + Math.round(Math.min(0.25, openNow) * 100) + '% from older models) and research. The last open model was ' + (lastOpen ? (y - lastOpen).toFixed(1) + ' years ago' : 'never') + '. Training costs ' + fmt$(cost) + '.' }));
    else if (closedNow < 0.03 && y - lastAny >= 1)
      out.push(Object.assign(tag(false), { title: 'Refresh our paid model: ' + pick.name, why: 'Our paid models have faded to +' + Math.round(closedNow * 100) + ' share points (each one halves every year as rivals release better ones). A new model keeps our cloud competitive when the factory grows. Training costs ' + fmt$(cost) + '.' }));
    return out;
  };
  const logStep = (p, who, role) => {
    const S = SE.S, C = SE.aifCeo();
    C.log.unshift({ d: S.day, who: who || role.toUpperCase(), role, t: p.title, r: p.why, cost: p.cost || 0 }); if (C.log.length > 40) C.log.length = 40;
    S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: who || role.toUpperCase(), role, t: 'AI factory: ' + p.title, r: p.why }); if (S.execLog.length > 60) S.execLog.length = 60;
  };
  function runSteps(plan, who, role) {
    const did = [];
    plan.forEach(p => {
      let w = '';
      if (p.k === 'retire') w = SE.aifRetire(p.id, p.n);
      else if (p.k === 'buy') w = SE.aifBuyRacks(p.id, p.n);
      else if (p.k === 'build') w = SE.aifBuildMW(p.mw);
      else if (p.k === 'train') w = SE.aifTrain(p.id, p.open);
      else return;
      if (w) return;
      did.push(p); logStep(p, who, role);
    });
    return did;
  }
  SE.aifCeoRun = function (who) {
    const did = runSteps(SE.aifCeoPlan(), who, 'ceo');
    if (did.length) SE.news('👔 CEO ' + (who || '') + ' ran the AI factory: ' + did.map(p => p.title).join('; ') + '.', 'info');
    SE.aifCeo().last = SE.S.day; return did;
  };
  SE.aifModelRun = function (who, role) {
    const did = runSteps(SE.aifModelPlan(), who, role || 'cto');
    if (did.length) SE.news((role === 'ceo' ? '👔 CEO ' : '🛠️ CTO ') + (who || '') + ' started training: ' + did.map(p => p.title).join('; ') + '.', 'info');
    return did;
  };

  // monthly: a CEO with power runs the factory; a CTO with power trains the models
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    const r = prevAfter ? prevAfter.apply(this, arguments) : undefined;
    const S = SE.S; if (!S || !S.execs || !SE.aifOpen() || !SE.aifCeo().on) return r;
    const ceo = S.execs.ceo, boss = SE.aifModelBoss();
    if (ceo && ceo.power === 'act') SE.aifCeoRun(ceo.name);                       // includes models when the CEO is the model boss
    if (boss.role === 'cto' && boss.acts) SE.aifModelRun(boss.x.name, 'cto');
    return r;
  };
  // otherwise the plans are advice ("Do it" runs them)
  const baseAdvice = SE.advice;
  SE.advice = function () {
    const out = baseAdvice(), S = SE.S;
    if (!S || !S.execs || !SE.aifOpen() || !SE.aifCeo().on) return out;
    if (S.execs.ceo && S.execs.ceo.power !== 'act') {
      const plan = SE.aifCeoPlan().filter(p => p.k !== 'note');
      if (plan.length) out.push({ role: 'ceo', pri: 74, title: 'AI factory: ' + plan.map(p => p.title).join('; '), reason: plan.map(p => p.why).join(' '), act: { t: 'aifplan' }, cost: plan.reduce((a, p) => a + (p.cost || 0), 0), within: true });
    }
    const boss = SE.aifModelBoss();
    if (boss.role === 'cto' && !boss.acts) {
      const mp = SE.aifModelPlan();
      if (mp.length) out.push({ role: 'cto', pri: 72, title: 'AI models: ' + mp[0].title, reason: mp[0].why, act: { t: 'aifmodel' }, cost: mp[0].cost, within: true });
    }
    return out.sort((a, b) => b.pri - a.pri);
  };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (a && a.act && a.act.t === 'aifplan') { SE.advV = (SE.advV || 0) + 1; const d = SE.aifCeoRun(SE.S.execs.ceo ? SE.S.execs.ceo.name : 'CEO'); return d.length ? '' : 'Nothing to do in the AI factory right now.'; }
    if (a && a.act && a.act.t === 'aifmodel') { SE.advV = (SE.advV || 0) + 1; const b = SE.aifModelBoss(), d = SE.aifModelRun(b.x ? b.x.name : 'CTO', b.role || 'cto'); return d.length ? '' : 'No model to train right now.'; }
    return baseDo(a);
  };
  SE.setAifCeo = function (k, v) { const C = SE.aifCeo(); if (k === 'on') C.on = !!v; if (k === 'models') C.models = !!v; if (k === 'pct') C.pct = Math.max(0.01, Math.min(1, +v)); return ''; };
})(window.SE);
