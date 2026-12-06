/* ============================================================================
 * SILICON EMPIRE - simulation engine (DOM-free: runs in the page or in node)
 * State lives in SE.S. One call to SE.tick() = one game day.
 * ==========================================================================*/
(function (SE) {
  const DAY = 864e5, T0 = Date.UTC(1971, 0, 1);
  const CHIP_KEYS = ['bits', 'regs', 'avgCycles', 'cpiMult', 'transistors', 'transistorsMult', 'maxKHz', 'maxKHzMult', 'featureUm', 'voltage', 'clocksPerCycle', 'arith', 'stack'];   // cpiMult/transistorsMult added 2026-12-03: multi-core research never queued a tape-out
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  SE.clamp = clamp;

  /* ------------------------------------------------------------ random (seeded, saved with the game) */
  function rnd() { let t = (SE.S.seed = (SE.S.seed + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function gauss() { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  SE.rnd = rnd;

  /* ------------------------------------------------------------ dates */
  SE.dateOf = (day) => new Date(T0 + day * DAY);
  SE.dayOf = (iso) => Math.round((Date.parse(iso + 'T00:00:00Z') - T0) / DAY);
  SE.today = () => SE.dateOf(SE.S.day);
  SE.year = () => SE.today().getUTCFullYear();
  SE.yearFrac = () => { const d = SE.today(); return d.getUTCFullYear() + (d.getUTCMonth() + d.getUTCDate() / 31) / 12; };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  SE.fmtDate = (day) => { const d = SE.dateOf(day == null ? SE.S.day : day); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  SE.fmtMonth = (day) => { const d = SE.dateOf(day); return MON[d.getUTCMonth()] + ' ' + String(d.getUTCFullYear()).slice(2); };
  const dayOfIpo = (v) => typeof v === 'number' ? SE.dayOf(v + '-01-01') : SE.dayOf(v);

  /* ------------------------------------------------------------ new game */
  SE.newGame = function (opt) {
    opt = opt || {};
    const cpu = { rev: 'A', name: (opt.chip || 'SE-4'), bits: 4, maxKHz: 500, regs: 8, clocksPerCycle: 8, avgCycles: 1.35, arith: 1, transistors: 2100, featureUm: 10, voltage: 15, stack: 2 };
    SE.S = {
      v: 1, seed: (opt.seed || Date.now()) >>> 0,
      company: opt.company || 'Silicon Empire Inc.', founder: opt.founder || 'Founder', mode: opt.mode || 'hist', difficulty: opt.difficulty || 'normal',
      day: 0, cash: SE.START.cash * (opt.difficulty === 'easy' ? 1.5 : opt.difficulty === 'hard' ? 0.7 : 1), rp: 0,
      engineers: SE.START.engineers, labLvl: 1, wafers: 20,
      cpu: cpu, next: JSON.parse(JSON.stringify(cpu)), pending: [],
      board: { rom: 2, romMax: 4, ram: 1, ramMax: 2, io: 1, ioMax: 3, psu: 'basic', crystalKHz: 500 },
      fab: { defectD: 7, reliability: 0.80, boardCost: 0, software: 0, demand: 0 },
      research: {}, active: [], price: 60, production: true,
      month: { rev: 0, cogs: 0, exp: 0, units: 0 }, hist: [], news: [], newsSeen: {},
      stocks: {}, bench: null, obj: {}, flags: {}, negMonths: 0, over: false, totalResearch: 0,
      paidIn: 0, lossCF: 0
    };
    SE.S.paidIn = SE.S.cash;
    if (SE.initPeople) SE.initPeople();
    SE.RESEARCH.forEach(r => SE.S.research[r.id] = { state: 'locked', tries: 0 });
    SE.refreshResearch();
    SE.initStocks();
    SE.news('Founded ' + SE.S.company + ' with $' + Math.round(SE.S.cash).toLocaleString() + '. Your lab has a working 4-bit prototype: the ' + cpu.name + ' rev A.', 'good');
    SE.checkEvents();
    return SE.S;
  };

  /* ------------------------------------------------------------ news */
  SE.NEWS_MAX = 1000;   // events kept in the log (Events tab)
  SE.news = function (text, kind) {
    SE.S.news.unshift({ d: SE.S.day, t: text, k: kind || 'info' });
    if (SE.S.news.length > SE.NEWS_MAX) SE.S.news.length = SE.NEWS_MAX;
    if (SE.onNews) SE.onNews(text, kind);
  };
  SE.checkEvents = function () {
    SE.NEWS_1971.forEach(([iso, t]) => { const d = SE.dayOf(iso); if (d <= SE.S.day && !SE.S.newsSeen[iso]) { SE.S.newsSeen[iso] = 1; if (SE.S.day - d < 3) SE.news(t, 'world'); } });
    SE.RIVAL_CPUS.forEach(r => { if (!r.date) return; const d = SE.dayOf(r.date); if (d <= SE.S.day && !SE.S.newsSeen['cpu:' + r.id]) { SE.S.newsSeen['cpu:' + r.id] = 1; if (SE.S.day - d < 3) {
      SE.news('RIVAL LAUNCH: ' + r.name + ' (' + r.maker + ') - ' + r.bits + '-bit, ' + fmtHz(r.kHz) + '. Modeled score ' + Math.round(SE.scoreOf(r)) + '.', 'rival');
      const co = SE.COMPANIES.find(c => c.name === r.maker || c.name.startsWith(r.maker)); if (co && SE.S.stocks[co.id] && SE.S.stocks[co.id].px) SE.S.stocks[co.id].px *= 1.08; } } });
  };
  const trimZ = (s) => s.indexOf('.') >= 0 ? s.replace(/\.?0+$/, '') : s;   // only trim zeros after a decimal point (300 MHz stays 300)
  const fmtHz = (k) => k >= 1e6 ? trimZ((k / 1e6).toFixed(2)) + ' GHz' : k >= 1000 ? trimZ((k / 1000).toFixed(k % 1000 ? 2 : 0)) + ' MHz' : Math.round(k) + ' kHz';
  SE.fmtHz = fmtHz;

  /* ------------------------------------------------------------ upgrade history per board part (who did it: you or a leader) */
  // SE.actor is set by people.js / the UI while an executive acts or you follow someone's advice
  SE.actorNow = () => SE.actor || { who: SE.S.founder, role: 'founder' };
  SE.logUp = function (part, text, kind, actor) {
    const S = SE.S, a = actor || SE.actorNow(); S.upLog = S.upLog || [];
    S.upLog.unshift({ d: S.day, part, t: text, k: kind || 'up', who: a.who, role: a.role, via: a.via || null });
    if (S.upLog.length > 500) S.upLog.length = 500;
  };
  SE.partsOfResearch = (id) => Object.keys(SE.COMPONENTS || {}).filter(p => (SE.COMPONENTS[p].research || []).includes(id));

  /* ------------------------------------------------------------ research */
  SE.reqMet = (r) => r.req.every(id => SE.S.research[id] && SE.S.research[id].state === 'done');
  SE.yearOk = (r) => SE.yearFrac() >= r.year;
  SE.refreshResearch = function () {
    SE.RESEARCH.forEach(r => {
      const st = SE.S.research[r.id];
      if (st.state === 'locked' && SE.reqMet(r) && (SE.yearOk(r) || SE.S.mode === 'alt')) st.state = 'open';
    });
  };
  SE.labLevel = () => SE.LAB_LEVELS[SE.S.labLvl - 1];
  SE.busyEngineers = () => SE.S.active.reduce((a, p) => a + p.eng, 0);
  SE.freeEngineers = () => SE.S.engineers - SE.busyEngineers();
  // funding: 0.5 / 1 / 2 x the base budget. More money = faster + a bit safer, with diminishing returns
  SE.FUND = { 0.5: { label: 'Lean', days: 1.6, p: -0.08 }, 1: { label: 'Normal', days: 1, p: 0 }, 2: { label: 'Crash', days: 0.65, p: 0.05 } };
  SE.quote = function (id, fund) {
    const r = SE.RESEARCH.find(x => x.id === id), st = SE.S.research[id], F = SE.FUND[fund || 1];
    const early = SE.S.mode === 'alt' && !SE.yearOk(r);           // alternative history: earlier than real life
    const yearsEarly = early ? Math.max(0, r.year - SE.yearFrac()) : 0;
    const cost = Math.round(r.cost * (fund || 1) * (1 + yearsEarly * 0.5));
    const rp = Math.round(r.rp * (1 + yearsEarly * 0.5));
    const days = Math.round(r.days * F.days / SE.labLevel().rpMult ** 0.5);
    const p = clamp(r.p + F.p + (SE.successBonus ? SE.successBonus(r) : 0) + Math.min(0.15, st.tries * 0.07) - yearsEarly * 0.15 + (SE.S.engineers > 6 ? 0.03 : 0), 0.15, 0.97);
    return { r, cost, rp, days, p, eng: r.eng, early };
  };
  SE.canStart = function (id, fund) {
    const st = SE.S.research[id], q = SE.quote(id, fund);
    if (!st || (st.state !== 'open' && st.state !== 'failed')) return 'Not available';
    if (SE.S.active.length >= SE.labLevel().slots) return 'All lab slots busy (upgrade the lab for more)';
    if (SE.freeEngineers() < q.eng) return 'Needs ' + q.eng + ' free engineer' + (q.eng > 1 ? 's' : '');
    if (SE.S.cash < q.cost) return 'Not enough money';
    if (SE.S.rp < q.rp) return 'Not enough RP (' + Math.floor(SE.S.rp) + ' / ' + q.rp + ')';
    return '';
  };
  SE.startResearch = function (id, fund) {
    fund = fund || 1;
    const why = SE.canStart(id, fund); if (why) return why;
    const q = SE.quote(id, fund);
    SE.S.cash -= q.cost; SE.S.rp -= q.rp; SE.S.month.exp += q.cost; SE.S.month.rnd = (SE.S.month.rnd || 0) + q.cost; SE.S.totalResearch += q.cost;
    SE.S.research[id].state = 'active';
    SE.S.active.push({ id, left: q.days, total: q.days, eng: q.eng, p: q.p, fund, cost: q.cost, rp: q.rp, by: SE.actorNow() });
    SE.partsOfResearch(id).forEach(p => SE.logUp(p, 'Research started: ' + q.r.name + ' (' + SE.FUND[fund].label + ' funding, $' + q.cost.toLocaleString() + ')', 'rstart'));
    SE.S.obj.started = 1;
    SE.news('Research started: ' + q.r.name + ' ($' + q.cost.toLocaleString() + ', ' + q.rp + ' RP, ~' + q.days + ' days, ' + Math.round(q.p * 100) + '% chance).', 'research');
    return '';
  };
  SE.cancelResearch = function (id) {
    const i = SE.S.active.findIndex(a => a.id === id); if (i < 0) return;
    const a = SE.S.active[i]; SE.S.active.splice(i, 1);
    SE.S.rp += Math.round(a.rp * 0.5); SE.S.research[id].state = 'open';
    SE.news('Research cancelled: ' + SE.RESEARCH.find(r => r.id === id).name + '. Half the RP recovered; the money is spent.', 'bad');
  };
  // ⚡ finish a running project now instead of waiting the days out: pay the rest of its budget again
  // (rush fee = project cost x share of days left, min $1,000). The success roll still applies, and in
  // historical mode a project cannot finish before the real inventor ships (it then says when).
  // while we are BEHIND a rival (behindgen.js) a project waiting for the industry breakthrough may be rushed too,
  // at the full project cost again; when leading, the history wait stays
  const heldNow = (a) => !!(SE.researchHeld && SE.researchHeld(a));
  SE.rushCost = (a) => heldNow(a) ? Math.max(1000, a.cost || 0) : Math.max(1000, Math.round((a.cost || 0) * Math.max(0, a.left) / Math.max(1, a.total)));
  SE.finishCheck = function (a) {
    if (!a) return 'Not running.';
    if (heldNow(a) && !(SE.behindAny && SE.behindAny())) { const r = SE.RESEARCH.find(x => x.id === a.id); return 'Waiting for the industry breakthrough: it can finish from ' + SE.fmtDate(SE.readyFromDay(r)) + ' (rushing past history is only allowed while a rival is ahead).'; }
    if (SE.leadFreeze && SE.leadFreeze() && (!SE.isScoreResearch || SE.isScoreResearch(a.id))) return 'R&D is paused while we lead by a wide margin.';
    if (SE.S.cash < SE.rushCost(a)) return 'Needs ' + SE.fmt$(SE.rushCost(a)) + ' to rush it.';
    return '';
  };
  SE.finishNow = function (id) {
    const S = SE.S, a = S.active.find(x => x.id === id), why = SE.finishCheck(a); if (why) return why;
    const c = SE.rushCost(a);
    S.cash -= c; S.month.exp += c; S.month.rnd = (S.month.rnd || 0) + c; S.totalResearch += c;
    S.active.splice(S.active.indexOf(a), 1); a.left = 0;
    finishResearch(a);
    return '';
  };
  SE.finishAllNow = function () { let n = 0; SE.S.active.slice().forEach(a => { if (!SE.finishNow(a.id)) n++; }); return n; };
  function finishResearch(a) {
    const r = SE.RESEARCH.find(x => x.id === a.id), st = SE.S.research[a.id];
    if (rnd() < a.p) {
      st.state = 'done'; st.doneDay = SE.S.day;
      applyEffect(r.eff);
      SE.S.obj.finished = 1;
      const chip = Object.keys(r.eff).some(k => CHIP_KEYS.includes(k));
      if (chip) SE.S.pending.push(r.id);
      if (SE.onResearchDone) SE.onResearchDone(r, true);
      SE.partsOfResearch(r.id).forEach(p => SE.logUp(p, 'Research succeeded: ' + r.name + '. ' + r.gain, 'rdone', a.by));
      SE.news('BREAKTHROUGH: ' + r.name + ' succeeded. ' + r.gain + (chip ? ' Tape-out a new CPU revision to put it in silicon.' : ''), 'good');
    } else {
      st.state = 'failed'; st.tries++;
      if (SE.onResearchDone) SE.onResearchDone(r, false);
      SE.partsOfResearch(r.id).forEach(p => SE.logUp(p, 'Research failed: ' + r.name + ' (40% of the RP returned)', 'rfail', a.by));
      SE.S.rp += Math.round(a.rp * 0.4);
      SE.news('Research failed: ' + r.name + '. The team learned from it: 40% of the RP is back and the next attempt is more likely to work.', 'bad');
    }
    SE.refreshResearch();
  }
  // floor for cycles per instruction (multi-core work per clock). Was 0.15, which silently cancelled every
  // multi-core research after ~2007 (quad, octa, wide, 16 cores...) while rivals went down to 0.0035 (2026-12-03).
  SE.MIN_AVG_CYCLES = 1e-7;   // was 0.002 until 2026-12-05: it capped every chip from ~2025, while start-up rivals kept improving
  SE.applyEffect = (eff) => applyEffect(eff);
  function applyEffect(eff) {
    const n = SE.S.next, f = SE.S.fab, b = SE.S.board;
    for (const k in eff) {
      const v = eff[k];
      if (k === 'maxKHz') n.maxKHz = Math.max(n.maxKHz, v * (n.kmult || 1));
      else if (k === 'maxKHzMult') { n.maxKHz = Math.round(n.maxKHz * v); n.kmult = (n.kmult || 1) * v; }
      else if (k === 'regs' || k === 'bits' || k === 'stack') n[k] = Math.max(n[k], v);
      else if (k === 'featureUm' || k === 'voltage') n[k] = Math.min(n[k], v);
      else if (k === 'avgCycles') n.avgCycles = Math.max(SE.MIN_AVG_CYCLES, n.avgCycles + v);
      else if (k === 'clocksPerCycle') n.clocksPerCycle = Math.max(1, n.clocksPerCycle + v);
      else if (k === 'cpiMult') n.avgCycles = Math.max(SE.MIN_AVG_CYCLES, n.avgCycles * v);
      else if (k === 'transistorsMult') n.transistors = Math.round(n.transistors * v);
      else if (k === 'unlock') { SE.S.unlocked = SE.S.unlocked || {}; SE.S.unlocked[v] = SE.S.day; }
      else if (k === 'waferCm2') f.waferCm2 = Math.max(f.waferCm2 || SE.MARKET.waferAreaCm2, v);
      else if (k === 'waferCostMult') f.waferCostMult = (f.waferCostMult || 1) * v;
      else if (k === 'theta') b.theta = Math.min(b.theta || 90, v);
      else if (k === 'psuW') b.psuW = Math.max(b.psuW || 0, v);
      else if (k === 'transistors') n.transistors += v;
      else if (k === 'arith') n.arith += v;
      else if (k === 'reliability') f.reliability = Math.min(0.99, f.reliability + v);
      else if (k === 'defectD') f.defectD = Math.max(0.5, f.defectD + v);
      else if (k === 'defectMult') f.defectD = Math.max(0.5, f.defectD * v);
      else if (k === 'boardCost') f.boardCost += v;
      else if (k === 'software') f.software += v;
      else if (k === 'demand') f.demand += v;
      else if (k === 'romMax' || k === 'ramMax') b[k] = Math.max(b[k], v);
    }
  }

  /* ------------------------------------------------------------ physics / economics models */
  // die area: 4004 = 2,300 transistors in ~12 mm² at 10 µm  ->  0.0052 mm² per transistor at 10 µm, scaling with feature²
  SE.dieAreaMm2 = (c) => Math.max(2, c.transistors * 0.0052 * (c.featureUm / 10) ** 2);
  SE.syn = (k) => SE.synMult ? SE.synMult(k) : 1;   // subsidiary synergies (subs.js): wafer, pack, mem, defect, demand, rp
  SE.yieldOf = (c, D) => Math.exp(-(D == null ? SE.S.fab.defectD * SE.syn('defect') : D) * SE.dieAreaMm2(c) / 100);
  SE.grossDies = (c) => Math.floor((SE.S.fab.waferCm2 || SE.MARKET.waferAreaCm2) / (SE.dieAreaMm2(c) / 100) * 0.85);
  SE.goodDies = (c) => Math.max(1, Math.floor(SE.grossDies(c) * SE.yieldOf(c)));
  // dynamic power P = k * transistors * V² * f  (k calibrated so a 4004 at 740 kHz ~ 0.5 W)  + static leakage of PMOS loads
  // smaller features = smaller gate capacitance C (scales with feature size squared); in big chips only a fraction of transistors switch each clock (activity falls as chips grow)
  SE.cpuPower = (c, kHz) => 1.045e-12 * Math.pow(c.featureUm / 10, 2) * Math.min(1, Math.pow(2300 / Math.max(1, c.transistors), 0.25)) * c.transistors * c.voltage ** 2 * (kHz * 1000) + c.transistors * 4e-5 * (c.featureUm / 10);
  SE.clockKHz = () => Math.min(SE.S.board.crystalKHz, SE.S.cpu.maxKHz);
  SE.boardPower = () => { const b = SE.S.board; return SE.cpuPower(SE.S.cpu, SE.clockKHz()) + b.rom * 0.3 + b.ram * 0.25 + b.io * 0.15 + 0.5; };
  SE.psuWatts = () => Math.max(SE.S.board.psuW || 0, SE.S.board.psu === 'regulated' ? 8 : 3);
  SE.cpuTemp = () => 25 + SE.cpuPower(SE.S.cpu, SE.clockKHz()) * (SE.S.board.theta || 90);   // ceramic DIP ~90 °C/W junction-to-air (EST)
  SE.overPower = () => SE.boardPower() > SE.psuWatts();
  SE.reliability = () => clamp(SE.S.fab.reliability + (SE.S.board.psu === 'regulated' ? 0.04 : 0) - (SE.overPower() ? 0.15 : 0) - (SE.cpuTemp() > 85 ? 0.1 : 0), 0.3, 0.995);

  /* Benchmark model (MODELED ESTIMATE - not manufacturer data)
   *  CPU time = instructions x CPI / f   (CPI here in clock periods = clocksPerCycle x avgCycles) */
  SE.TASKS = [
    { id: 'int', name: 'Integer throughput', unit: 'kIPS', what: 'Simple instructions per second (no maths heavy lifting).' },
    { id: 'add', name: '8-digit decimal add', unit: 'µs', what: 'What a calculator does when you press +. 8 digits = 8 nibbles.' },
    { id: 'mul', name: '8 x 8-digit multiply', unit: 'ms', what: 'Shift-and-add multiply - lots of loops and registers.' },
    { id: 'mem', name: 'Memory scan (256 nibbles)', unit: 'ms', what: 'Read and compare a block of RAM - tests the bus.' }
  ];
  SE.benchOf = function (c, board, kHz) {
    board = board || { rom: 4, ram: 2 };
    const f = (kHz || c.kHz || c.maxKHz) * 1000, cpi = c.clocksPerCycle * c.avgCycles, w = Math.pow(c.bits / 4, 0.9), ar = c.arith || 1;
    const ips = f / cpi;
    const fit = (board.rom || 0) * 256 >= 512 ? 1 : 0.6;                  // program must fit in ROM (else slow overlays)
    const add = (48 / w / ar + 8) * cpi / f * 1e6;
    const mul = ((576 / w / ar) * (c.regs < 16 ? 1.25 : 1) * ((c.stack || 3) < 3 ? 1.1 : 1) + 20) * cpi / f / fit * 1e3;
    const mem = (768 / Math.pow(c.bits / 4, 0.7)) * cpi / f * ((board.ram || 0) >= 1 ? 1 : 3) * 1e3;
    return { ips, add, mul, mem, cpi, f };
  };
  const REF = () => SE.benchOf(SE.RIVAL_CPUS.find(r => r.id === 'i4004'));
  SE.scoreFrom = function (b) {
    const r = REF();
    return 100 * Math.pow((b.ips / r.ips) * (r.add / b.add) * (r.mul / b.mul) * (r.mem / b.mem), 0.25);
  };
  SE.scoreOf = (c, board, kHz) => SE.scoreFrom(SE.benchOf(c, board, kHz));
  const rivalMemo = {};   // rival specs never change: compute each rival's score once
  SE.rivalScore = (r) => rivalMemo[r.id] != null ? rivalMemo[r.id] : (rivalMemo[r.id] = SE.scoreOf(r));
  SE.myBench = () => SE.benchOf(SE.S.cpu, SE.S.board, SE.clockKHz() * (SE.cpuTemp() > 85 ? 0.8 : 1));
  SE.myScore = () => SE.scoreFrom(SE.myBench());
  SE.rivalsNow = () => SE.RIVAL_CPUS.filter(r => (r.date ? SE.dayOf(r.date) <= SE.S.day : SE.year() >= r.from) && (!r.to || SE.year() <= r.to));
  SE.runBenchmark = function () {
    const mine = SE.myBench();
    SE.S.bench = { d: SE.S.day, score: SE.scoreFrom(mine), b: mine };
    SE.S.obj.bench = 1;
    return SE.S.bench;
  };

  /* ------------------------------------------------------------ the market (monthly) */
  SE.demandUnits = function () {
    let u = SE.MARKET.baseUnits, y = 1971, yf = SE.yearFrac();
    const g = SE.MARKET.grow;
    while (y < yf) { const rate = g.filter(x => x[0] <= y).pop()[1]; u *= Math.pow(1 + rate, Math.min(1, yf - y)); y++; }
    return u;
  };
  SE.memChips = () => SE.S.board.rom + SE.S.board.ram + SE.S.board.io;
  SE.waferCost = () => SE.MARKET.waferCost * (SE.S.fab.waferCostMult || 1) * SE.syn('wafer');
  SE.packCost = () => SE.MARKET.packTest * SE.syn('pack');
  SE.memCost = () => 3 * SE.syn('mem');
  SE.boardCost = () => Math.max(0, SE.S.fab.boardCost || 0);   // research can save board cost, but never below zero
  SE.unitCost = () => SE.waferCost() / SE.goodDies(SE.S.cpu) + SE.packCost() + SE.memChips() * SE.memCost() + SE.boardCost();
  SE.capacity = () => SE.S.wafers * SE.goodDies(SE.S.cpu);
  SE.featureFactor = () => 0.7 + 0.3 * Math.min(1, SE.S.board.rom * 256 / 1024) + 0.04 * SE.S.board.io + 0.05 * Math.min(1, SE.S.board.ram / 2);
  SE.bitsFit = (bits) => bits >= 8 ? 1 : clamp(1 - (SE.yearFrac() - 1975) * 0.15, 0.25, 1);
  SE.rivalPrice = (r) => { const y0 = r.date ? +r.date.slice(0, 4) + (+r.date.slice(5, 7) - 1) / 12 : r.from; return Math.max(1, Math.round(r.price * Math.max(0.08, Math.pow(0.8, Math.max(0, SE.yearFrac() - y0))) * 100) / 100); };
  SE.refPrice = () => { const rs = SE.rivalsNow(); return rs.length ? rs.reduce((a, r) => a + SE.rivalPrice(r), 0) / rs.length : 60; };
  SE.appealOf = function (score, price, extra) {
    // price elasticity: customers walk away from expensive chips. (Fixed: the old floor of 0.01 meant demand stopped
    // falling above 10x the market price, so the "best" price ran to the $2,500 ceiling.) Above 4x the market price
    // almost nobody pays any more, however good the chip: buyers switch to a cheaper part or wait.
    const x = Math.max(1, price) / SE.refPrice();
    const pf = Math.min(3, Math.pow(1 / x, 2)) * (x > 4 ? Math.exp(-(x - 4)) : 1);
    return Math.pow(Math.max(1, score) / 100, 1.6) * pf * (extra || 1);
  };
  SE.marketShares = function () {
    const out = [];
    const myScore = SE.myScore(), rel = SE.reliability();
    const mine = SE.S.production && myScore >= 25 ? SE.appealOf(myScore, SE.S.price, rel * rel * (1 + 0.15 * SE.S.fab.software) * SE.featureFactor() * (1 + SE.S.fab.demand) * SE.bitsFit(SE.S.cpu.bits) * 1.5 * (SE.marketingMult ? SE.marketingMult() : 1) * SE.syn('demand')) : 0;
    out.push({ id: 'me', name: SE.S.cpu.name + ' rev ' + SE.S.cpu.rev, maker: SE.S.company, a: mine, score: myScore, price: SE.S.price, me: true });
    SE.rivalsNow().forEach(r => { const s = SE.rivalScore(r); out.push({ id: r.id, name: r.name, maker: r.maker, a: SE.appealOf(s, SE.rivalPrice(r), r.appeal * SE.bitsFit(r.bits)), score: s, price: SE.rivalPrice(r) }); });
    const tot = out.reduce((a, x) => a + x.a, 0) || 1;
    out.forEach(x => x.share = x.a / tot);
    return out;
  };
  function monthEnd() {
    const S = SE.S, M = SE.MARKET;
    const shares = SE.marketShares(), me = shares[0];
    const demand = SE.demandUnits();
    const units = Math.floor(Math.min(demand * me.share, SE.capacity()));
    const rev = units * S.price;
    const waferUsed = Math.ceil(units / SE.goodDies(S.cpu));
    const cogs = waferUsed * SE.waferCost() + units * (SE.packCost() + SE.memChips() * SE.memCost() + SE.boardCost());
    const m = S.month;
    // people costs (engineer salaries + bonuses, executive pay, marketing) come from people.js; fallback = flat salary
    const pc = SE.peopleMonth ? SE.peopleMonth(rev - cogs) : { sal: S.engineers * M.salary, bonus: 0, exec: 0, mkt: 0 };
    const rent = SE.labLevel().rent, upkeep = M.fabUpkeep + (S.wafers - 20) * 30;
    const PR = SE.productsMonth ? SE.productsMonth() : { rev: 0, cogs: 0 };   // product lines (products.js)
    const ovh = (rev + PR.rev) * (SE.OVERHEAD || 0); m.ovh = (m.ovh || 0) + ovh;   // sales, admin, support, fab depreciation
    const exp = pc.sal + pc.bonus + pc.exec + pc.mkt + rent + upkeep + ovh;
    m.prodRev = (m.prodRev || 0) + PR.rev;
    m.sal = (m.sal || 0) + pc.sal; m.bonus = (m.bonus || 0) + pc.bonus; m.execPay = (m.execPay || 0) + pc.exec; m.mkt = (m.mkt || 0) + pc.mkt; m.rent = (m.rent || 0) + rent; m.upkeep = (m.upkeep || 0) + upkeep;
    S.cash += rev + PR.rev - cogs - PR.cogs - exp;
    m.rev += rev + PR.rev; m.cogs += cogs + PR.cogs; m.exp += exp; m.units = units; m.share = me.share; m.demand = demand;
    // corporate income tax on profit before tax, with losses carried forward (US federal rate of the year)
    const pre = m.rev - m.cogs - m.exp; let tax = 0;
    if (pre > 0) { const taxable = Math.max(0, pre - (S.lossCF || 0)); S.lossCF = Math.max(0, (S.lossCF || 0) - pre); tax = taxable * (SE.taxRate ? SE.taxRate() : 0); }
    else S.lossCF = (S.lossCF || 0) - pre;
    S.cash -= tax;
    S.hist.push({ d: S.day, rev: m.rev, cogs: m.cogs, exp: m.exp, rnd: m.rnd || 0, sal: m.sal || 0, bonus: m.bonus || 0, execPay: m.execPay || 0, mkt: m.mkt || 0, rent: m.rent || 0, upkeep: m.upkeep || 0, capex: m.capex || 0, ovh: m.ovh || 0, other: m.other || 0,
      pre, tax, profit: pre - tax, inject: m.inject || 0, stockNet: m.stockNet || 0, cash: S.cash, units, share: me.share, demand, score: me.score, value: SE.companyValue() });
    if (S.hist.length > 240) S.hist.shift();
    if (units > 0 && !S.flags.firstSale) { S.flags.firstSale = 1; SE.news('First customer shipments: ' + units + ' ' + S.cpu.name + ' chipsets sold to calculator makers.', 'good'); }
    if (me.share > 0 && units >= SE.capacity() - 1) SE.news('Your pilot line is SOLD OUT (' + units + ' chips). Add wafer capacity to sell more.', 'warn');
    S.month = { rev: 0, cogs: 0, exp: 0, units: 0, rnd: 0 };
    if (SE.afterMonth) SE.afterMonth();
    S.negMonths = S.cash < 0 ? S.negMonths + 1 : 0;
    if (S.negMonths === 1) SE.news('WARNING: the company is out of money. Three months in the red and the bank closes you down.', 'bad');
    if (S.negMonths >= 3) { S.over = true; SE.news('BANKRUPT: the bank has closed ' + S.company + '.', 'bad'); }
    // stock market: monthly "earnings" surprises
    for (const id in S.stocks) { const st = S.stocks[id]; if (!st.px) continue; if (rnd() < 0.12) { const k = 1 + gauss() * 0.07; st.px *= k; if (Math.abs(k - 1) > 0.09) SE.news(SE.COMPANIES.find(c => c.id === id).name + ' earnings ' + (k > 1 ? 'beat' : 'miss') + ': shares ' + (k > 1 ? '+' : '') + Math.round((k - 1) * 100) + '%.', 'market'); } }
    if (SE.onMonth) SE.onMonth();
  }
  SE.companyValue = function () {
    const S = SE.S, last = S.hist.slice(-6);
    const prof = last.length ? last.reduce((a, h) => a + h.profit, 0) / last.length * 12 : 0;
    return Math.max(0, S.cash + SE.portfolioValue() + Math.max(0, prof) * 6 + S.totalResearch * 0.6 + S.wafers * 1500 + (SE.subsValue ? SE.subsValue() : 0));
  };

  /* ------------------------------------------------------------ board upgrades */
  SE.upgradeCheck = function (what) {
    const S = SE.S, b = S.board, U = SE.UPGRADES;
    const cost = what === 'lab' ? (SE.LAB_LEVELS[S.labLvl] || {}).cost : U[what].cost;
    if (what === 'rom' && b.rom >= b.romMax) return 'All ROM sockets are full (research "Increased memory capacity").';
    if (what === 'ram' && b.ram >= b.ramMax) return 'All RAM sockets are full (research "Increased memory capacity").';
    if (what === 'io' && b.io >= b.ioMax) return 'No free I/O socket.';
    if (what === 'psu' && b.psu === 'regulated') return 'Already installed.';
    if (what === 'crystal' && b.crystalKHz >= S.cpu.maxKHz) return 'The installed CPU is not rated faster' + (S.next.maxKHz > S.cpu.maxKHz ? ' - tape-out the new revision first.' : ' - research "Clock frequency improvements".');
    if (what === 'tapeout' && !S.pending.length) return 'No finished CPU research waiting for silicon.';
    if (what === 'lab' && !SE.LAB_LEVELS[S.labLvl]) return 'Laboratory is at the top level for this era.';
    if (cost && S.cash < cost) return 'Not enough money ($' + cost.toLocaleString() + ').';
    return '';
  };
  SE.upgrade = function (what) {
    const why = SE.upgradeCheck(what); if (why) return why;
    const S = SE.S, b = S.board, U = SE.UPGRADES;
    const cost = what === 'lab' ? SE.LAB_LEVELS[S.labLvl].cost : U[what].cost;
    if (what === 'hire' && SE.hireBest) return SE.hireBest();
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost;
    const pendNames = S.pending.map(id => SE.RESEARCH.find(r => r.id === id).name).join(', '), kHz0 = b.crystalKHz;
    if (what === 'rom') b.rom++;
    else if (what === 'ram') b.ram++;
    else if (what === 'io') b.io++;
    else if (what === 'psu') b.psu = 'regulated';
    else if (what === 'crystal') b.crystalKHz = S.cpu.maxKHz;
    else if (what === 'hire') S.engineers++;
    else if (what === 'fab') S.wafers += SE.fabAdd();
    else if (what === 'lab') { S.labLvl++; SE.news('Laboratory upgraded: ' + SE.labLevel().name + ' (' + SE.labLevel().slots + ' research slots).', 'good'); }
    else if (what === 'tapeout') {
      const prev = S.cpu; S.cpu = JSON.parse(JSON.stringify(S.next)); S.cpu.rev = String.fromCharCode(prev.rev.charCodeAt(0) + 1);
      if (S.cpu.bits >= 8 && prev.bits < 8) S.obj.bit8 = 1;
      if (S.cpu.bits !== prev.bits) { const parts = S.cpu.name.split('-'); if (parts.length > 1 && /^[0-9]+$/.test(parts[parts.length - 1])) { parts[parts.length - 1] = String(S.cpu.bits); S.cpu.name = parts.join('-'); } S.next.name = S.cpu.name; }
      S.next.rev = S.cpu.rev;
      S.news && SE.news('TAPE-OUT: ' + S.cpu.name + ' rev ' + S.cpu.rev + ' is in production (' + S.pending.map(id => SE.RESEARCH.find(r => r.id === id).name).join(', ') + ').', 'good');
      S.pending = []; S.obj.tapeout = 1;
      if (S.board.crystalKHz < S.cpu.maxKHz) SE.news('Tip: the new chip is rated ' + fmtHz(S.cpu.maxKHz) + ' - install a faster crystal on the board to use it.', 'info');
    }
    const L = { rom: ['rom', 'Installed ROM chip #' + b.rom + ' (' + b.rom * 256 + ' bytes of program)'], ram: ['ram', 'Installed RAM chip #' + b.ram], io: ['io', 'Installed I/O chip #' + b.io],
      psu: ['psu', 'Installed the regulated 8 W power supply'], crystal: ['clock', 'Crystal ' + SE.fmtHz(kHz0) + ' → ' + SE.fmtHz(b.crystalKHz)],
      tapeout: ['cpu', 'Tape-out ' + S.cpu.name + ' rev ' + S.cpu.rev + (pendNames ? ': ' + pendNames : '')], fab: ['fab', 'Pilot line +40 wafers (' + S.wafers + '/month)'], lab: ['lab', 'Lab upgraded to ' + SE.labLevel().name] }[what];
    if (L) SE.logUp(L[0], L[1], 'up');
    return '';
  };
  // fab expansion grows with the fab: +50% of current wafers (min 40); cost per wafer-month of capacity rises with wafer size
  SE.fabAdd = () => Math.max(40, Math.round(SE.S.wafers * 0.5));
  SE.fabCost = () => Math.round(SE.fabAdd() * 1000 * Math.pow((SE.S.fab.waferCm2 || SE.MARKET.waferAreaCm2) / SE.MARKET.waferAreaCm2, 1.1) * (SE.infl ? SE.infl() : 1) / 1000) * 1000;
  Object.defineProperty(SE.UPGRADES.fab, 'cost', { get: () => SE.S ? SE.fabCost() : 40000, configurable: true });
  SE.addCash = function (amt) { // founder injection from the menu (sandbox)
    SE.S.cash += amt; SE.S.injected = (SE.S.injected || 0) + amt; SE.S.paidIn = (SE.S.paidIn || 0) + amt; SE.S.month.inject = (SE.S.month.inject || 0) + amt; SE.S.negMonths = 0;
    SE.news('Founder invested $' + Math.round(amt).toLocaleString() + ' of new money into ' + SE.S.company.replace(/\.$/, '') + '.', 'good');
  };
  SE.fire = function () { if (SE.freeEngineers() < 1 || SE.S.engineers <= 1) return 'No free engineer to let go.'; if (SE.fireWeakest) return SE.fireWeakest(); SE.S.engineers--; return ''; };
  // buy lab experiments: money -> RP. big = the large programme: +1,000,000 RP per click at the same $100 per RP ($100M)
  SE.BIG_EXP_RP = 1000000;
  SE.experiment = function (big) {
    const cost = big ? SE.BIG_EXP_RP * 100 : 1500, rp = big ? SE.BIG_EXP_RP : Math.round(15 * SE.labLevel().rpMult);
    if (SE.S.cash < cost) return 'Not enough money (needs ' + SE.fmt$(cost) + ').';
    SE.S.cash -= cost; SE.S.month.exp += cost; SE.S.month.other = (SE.S.month.other || 0) + cost; SE.S.rp += rp;
    if (big) SE.S.totalResearch = (SE.S.totalResearch || 0) + cost;
    return '';
  };

  /* ------------------------------------------------------------ stock market (SIM prices) */
  SE.listed = (c) => {
    const d = SE.S.day, ipo = dayOfIpo(c.ipo);
    if (d < ipo) return false;
    if (c.delist && d >= dayOfIpo(c.delist) && !(c.relist && d >= SE.dayOf(c.relist))) return false;
    return true;
  };
  SE.initStocks = function () {
    SE.COMPANIES.forEach(c => { SE.S.stocks[c.id] = { px: 0, h: [], sh: 0, cost: 0 }; });
    SE.stockDay(true);
  };
  SE.stockDay = function (init) {
    SE.COMPANIES.forEach(c => {
      const st = SE.S.stocks[c.id], on = SE.listed(c);
      if (on && !st.px) { st.px = c.px; st.ipoDay = SE.S.day; if (!init) SE.news('NEW LISTING: ' + c.name + ' (' + c.tk + ') starts trading at $' + c.px.toFixed(2) + ' (SIM price).', 'market'); }
      else if (!on && st.px) {
        if (st.sh) { const v = st.sh * st.px; SE.S.cash += v; SE.news(c.name + ' left the market (acquired / taken private). Your ' + st.sh + ' shares were paid out: $' + Math.round(v).toLocaleString() + '.', 'market'); st.sh = 0; st.cost = 0; }
        st.px = 0;
      }
      if (st.px && !init) { st.px *= Math.exp(c.grow / 365 - c.vol * c.vol / 730 + c.vol / Math.sqrt(365) * gauss()); st.px = Math.max(0.5, st.px); }
      if (st.px && SE.S.day % 7 === 0) { st.h.push(+st.px.toFixed(2)); if (st.h.length > 260) st.h.shift(); }
    });
  };
  SE.portfolioValue = () => Object.values(SE.S.stocks).reduce((a, s) => a + s.sh * s.px, 0);
  SE.trade = function (id, n) {
    const st = SE.S.stocks[id], c = SE.COMPANIES.find(x => x.id === id);
    if (!st || !st.px) return 'Not listed yet.';
    const fee = 0.01;                                          // 1% brokerage (SYN)
    if (n > 0) { const cost = n * st.px * (1 + fee); if (cost > SE.S.cash) return 'Not enough cash.'; SE.S.cash -= cost; SE.S.month.stockNet = (SE.S.month.stockNet || 0) - cost; st.cost += cost; st.sh += n; }
    else { n = Math.min(-n, st.sh); if (!n) return 'You hold no shares.'; const val = n * st.px * (1 - fee); st.cost *= (st.sh - n) / st.sh; st.sh -= n; SE.S.cash += val; SE.S.month.stockNet = (SE.S.month.stockNet || 0) + val; }
    SE.S.obj.trade = 1;
    return '';
  };

  /* ------------------------------------------------------------ objectives (tutorial chain) */
  SE.OBJECTIVES = [
    { id: 'inspect', text: 'Click the CPU on the motherboard to inspect it', reward: { rp: 20 } },
    { id: 'started', text: 'Start your first research project', reward: { rp: 20 } },
    { id: 'finished', text: 'Complete a research project', reward: { cash: 3000 } },
    { id: 'tapeout', text: 'Tape-out a new CPU revision', reward: { cash: 5000 } },
    { id: 'bench', text: 'Run the benchmark lab', reward: { rp: 30 } },
    { id: 'beat4004', text: 'Reach a benchmark score of 100 (Intel 4004 level)', test: () => SE.myScore() >= 100, reward: { cash: 15000 } },
    { id: 'cash250', text: 'Grow company cash to $250,000', test: () => SE.S.cash >= 250000, reward: { rp: 100 } },
    { id: 'bit8', text: 'Ship an 8-bit processor', reward: { cash: 30000 } }
  ];
  SE.checkObjectives = function () {
    const S = SE.S; S.objDone = S.objDone || {};
    SE.OBJECTIVES.forEach(o => {
      if (S.objDone[o.id]) return;
      if (o.test ? o.test() : S.obj[o.id]) {
        S.objDone[o.id] = 1;
        if (o.reward.cash) S.cash += o.reward.cash;
        if (o.reward.rp) S.rp += o.reward.rp;
        SE.news('GOAL COMPLETE: ' + o.text + '  Reward: ' + (o.reward.cash ? '$' + o.reward.cash.toLocaleString() : o.reward.rp + ' RP'), 'goal');
      }
    });
  };
  SE.currentObjective = () => SE.OBJECTIVES.find(o => !(SE.S.objDone || {})[o.id]);

  /* ------------------------------------------------------------ one day */
  SE.rpPerDay = () => (SE.staffRP ? SE.staffRP() : SE.S.engineers) * SE.labLevel().rpMult * SE.syn('rp');
  SE.tick = function () {
    const S = SE.S; if (S.over) return;
    const m0 = SE.today().getUTCMonth();
    S.day++;
    S.rp += SE.rpPerDay();
    const extra = SE.researchSpeed ? SE.researchSpeed() : 0;   // founder / CTO push: extra days of progress per day
    for (const a of S.active.slice()) { a.left = Math.round((a.left - 1 - extra) * 100) / 100; if (a.left <= 0) { S.active.splice(S.active.indexOf(a), 1); finishResearch(a); } }
    SE.stockDay();
    SE.checkEvents();
    if (SE.today().getUTCMonth() !== m0) { monthEnd(); SE.refreshResearch(); }
    SE.checkObjectives();
    if (SE.dailyPeople) SE.dailyPeople();
  };

  /* ------------------------------------------------------------ save / load */
  SE.serialize = () => JSON.stringify(SE.S);
  SE.restore = (json) => { const s = JSON.parse(json); if (!s || s.v !== 1) throw new Error('Not a Silicon Empire save'); SE.S = s; if (SE.migratePeople) SE.migratePeople(); return s; };
  SE.saveMeta = () => JSON.stringify({ company: SE.S.company, date: SE.fmtDate(), cash: Math.round(SE.S.cash), saved: Date.now() });
})(window.SE);
