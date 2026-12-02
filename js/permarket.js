/* ============================================================================
 * SILICON EMPIRE - rivals PER MARKET (DOM-free). Loaded after leadfreeze.js.
 *  Each product line competes with the chips of ITS market:
 *    🖥️ PC / 💻 laptop / main chipset -> the desktop rivals (SE.RIVAL_CPUS, unchanged)
 *    🗄️ workstation / 🏢 data-center  -> + workstation & server chips (DEC Alpha, SPARC, POWER, Xeon, EPYC…)
 *    🔌 microcontroller                -> ONLY microcontrollers (TMS1000, 8051, PIC, AVR, STM32, ESP32…)
 *    📱 phone                          -> ONLY phone & handheld chips (ARM, Snapdragon, Apple A…)
 *  So the CEO / CTO chase the best chip of every market you sell in (catch-up programme, R&D),
 *  but ONLY the market that is behind moves up: every line ships at a speed grade of at most
 *  LEAD_CAP (15%) above the best rival of its own market (binDesign per type), and the main
 *  chipset is binned the same way after a tape-out. Lines already ahead stay as they are.
 * ==========================================================================*/
(function (SE) {
  const hist = () => SE.S && SE.S.mode !== 'alt';
  SE.MKT_GROUPS = { work: ['ws'], dc: ['ws'], mcu: ['mcu'], phone: ['mobile'] };
  SE.MKT_NAMES = { work: 'workstation & server', dc: 'data-center', mcu: 'microcontroller', phone: 'phone', pc: 'desktop PC', laptop: 'laptop', gpu: 'graphics', tpu: 'AI accelerator' };
  // rival chips on sale in the market of a product type (no type = the main chipset's desktop market)
  // markets with their own chips only (microcontrollers, phones) do not compete with desktop CPUs
  SE.MKT_OWN_ONLY = { mcu: 1, phone: 1 };
  // desktop-type markets (main chipset, PC, laptop, GPU, AI): every desktop chip, never workstation/server-only chips
  SE.DESK_TYPES = { pc: 1, laptop: 1, gpu: 1, tpu: 1 };
  const groupsOf = (r) => r.grp || (SE.benchGroupsOf ? SE.benchGroupsOf(r) : ['pc']);
  SE.rivalsFor = function (type) {
    if (!type || SE.DESK_TYPES[type]) {
      const d = SE.rivalsNow().filter(r => !groupsOf(r).every(x => x === 'ws')).concat(SE.benchChipsNow ? SE.benchChipsNow().filter(r => r.grp.includes('pc')) : []);
      return d.length ? d : SE.rivalsNow();
    }
    const g = type && SE.MKT_GROUPS[type]; let base = SE.rivalsNow();
    if (!g || !SE.benchChipsNow) return base;
    const inG = (r) => (r.grp || (SE.benchGroupsOf ? SE.benchGroupsOf(r) : [])).some(x => g.includes(x));
    if (SE.MKT_OWN_ONLY[type]) base = base.filter(inG);
    const out = base.concat(SE.benchChipsNow().filter(inG));
    return out.length ? out : SE.rivalsNow();
  };
  const top = (list) => list.map(r => ({ r, s: SE.rivalScore(r) })).sort((a, b) => b.s - a.s)[0];
  SE.rivalTop = (type) => Math.max(100, ...SE.rivalsFor(type).map(r => SE.rivalScore(r)));
  SE.bestRivalScore = (type) => Math.max(0, ...SE.rivalsFor(type).map(r => SE.rivalScore(r)));
  // which of our product lines a bench chip competes with (Benchmark page label)
  SE.benchRivalOf = (r) => { if (!r || !r.bonly) return []; const out = (SE.prods ? SE.prods() : []).filter(p => SE.rivalsFor(p.type).includes(r)).map(p => (SE.ptype(p.type).icon || '') + ' ' + p.name); if (SE.S.production && SE.rivalsFor().includes(r)) out.unshift('main chipset'); return out; };
  // the markets we sell in now, with our chip's score in each
  SE.myMarkets = function () {
    const S = SE.S, out = [];
    if (S.production) out.push({ key: 'main', type: undefined, name: 'main chipset (' + S.cpu.name + ')', ours: SE.myScore() });
    const seen = {};
    (SE.prods ? SE.prods() : []).forEach(p => { const k = p.type; if (!seen[k] || p.d.score > seen[k].ours) seen[k] = { key: k, type: k, name: (SE.ptype(k).icon || '') + ' ' + p.name, ours: p.d.score }; });
    return out.concat(Object.values(seen));
  };
  SE.rivalsAll = () => { const ids = {}, out = []; SE.myMarkets().forEach(m => SE.rivalsFor(m.type).forEach(r => { if (!ids[r.id]) { ids[r.id] = 1; out.push(r); } })); return out.length ? out : SE.rivalsNow(); };
  SE.bestRivalAll = () => Math.max(0, ...SE.rivalsAll().map(r => SE.rivalScore(r)));
  // catch-up: the market where a rival is furthest ahead of us
  SE.catchUpThreat = function () {
    // only a real technology gap needs research: if our newest technology already beats the rival, the line just needs a new generation
    const S = SE.S, nx = S.next || S.cpu, tech = Math.max(SE.scoreOf(S.cpu, S.board, S.cpu.maxKHz), SE.scoreOf(nx, S.board, nx.maxKHz));
    let worst = null;
    SE.myMarkets().forEach(m => { const t = top(SE.rivalsFor(m.type)); if (t && t.s > m.ours && t.s > tech) { const ratio = t.s / Math.max(1, m.ours); if (!worst || ratio > worst.ratio) worst = { r: t.r, s: t.s, mine: m.ours, ratio, market: m.name, type: m.type }; } });
    return worst;
  };
  // main chipset: after a tape-out it ships at a speed grade at most LEAD_CAP above ITS market's best rival
  SE.binMain = function () {
    const S = SE.S; if (!hist() || !S.production) return;
    const cap = SE.bestRivalScore() * (SE.LEAD_CAP || 1.15); if (!cap || SE.myScore() <= cap * 1.01) return;
    let k = S.board.crystalKHz;
    for (let i = 0; i < 5; i++) { const s = SE.scoreOf(S.cpu, S.board, Math.min(k, S.cpu.maxKHz)); if (s <= cap * 1.005) break; k = Math.max(1, Math.floor(k * cap / s)); }
    if (k < S.board.crystalKHz) { S.board.binKHz = S.board.crystalKHz; S.board.crystalKHz = k; SE.news('Speed grade: the main chipset ships at ' + SE.fmtHz(k) + ' - already ' + Math.round(((SE.LEAD_CAP || 1.15) - 1) * 100) + '% ahead of the best desktop rival. The new technology goes to the markets that are behind.', 'info'); }
  };
  // lines that are too far ahead of THEIR market are re-graded to a slower speed grade (max LEAD_CAP above it)
  SE.rebinAll = function () {
    if (!hist() || !SE.binDesign || !SE.prods) return;
    SE.prods().forEach(p => { const cap = SE.bestRivalScore(p.type) * (SE.LEAD_CAP || 1.15); if (cap && p.d.score > cap * 1.01) { const was = p.d.score; p.d = SE.binDesign(p.d, p.type); if (p.d.score < was * 0.99) SE.news('Speed grade: ' + p.name + ' now ships at ' + SE.fmtHz(p.d.kHz) + ' (score ' + Math.round(p.d.score).toLocaleString() + '), 15% ahead of the best ' + (SE.MKT_NAMES[p.type] || '') + ' rival.', 'info'); } });
    SE.binMain();
  };
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { const r = prevAfter ? prevAfter.apply(this, arguments) : undefined; SE.rebinAll(); return r; };
  const prevRestore = SE.restore;
  SE.restore = function (j) { const s = prevRestore(j); try { SE.rebinAll(); } catch (e) {} return s; };
  const baseUpgrade = SE.upgrade;
  SE.upgrade = function (what) { const r = baseUpgrade.apply(this, arguments); if (what === 'tapeout' && !r) SE.binMain(); return r; };
  const baseCheck = SE.upgradeCheck;
  SE.upgradeCheck = function (what) {
    const why = baseCheck(what); if (why || what !== 'crystal' || !hist() || !SE.S.production) return why;
    const cap = SE.bestRivalScore() * (SE.LEAD_CAP || 1.15);
    return cap && SE.myScore() >= cap * 0.995 ? 'The main chipset already leads the desktop market by ' + Math.round(((SE.LEAD_CAP || 1.15) - 1) * 100) + '%: it stays at this speed until rivals catch up.' : '';
  };
})(window.SE);
