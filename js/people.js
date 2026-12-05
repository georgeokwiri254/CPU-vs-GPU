/* ============================================================================
 * SILICON EMPIRE - people (DOM-free, loaded after engine.js)
 *  - Founder (the player): ownership stake, net worth, personal focus, research fast-track
 *  - Executives: CEO, CMO, CTO hired from a candidate list (real tech leaders by era + generated ones)
 *    Each gives reasoned advice; with "power" they act on it themselves within a budget.
 *  - Engineers: named people from a talent pool with skill, specialty, salary, morale and bonuses
 *  - Tax rates, top tech CEOs today and a rich list
 * Ratings of real people are INVENTED for gameplay (SIM). Hiring them is alternative history.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, R = () => SE.rnd();
  const pick = (a) => a[Math.floor(R() * a.length)];
  const fmt$ = (n) => { const a = Math.abs(n), s = n < 0 ? '-$' : '$'; return a >= 1e9 ? s + (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? s + (a / 1e6).toFixed(2) + 'M' : a >= 1e4 ? s + (a / 1e3).toFixed(1) + 'k' : s + Math.round(a).toLocaleString(); };
  SE.fmt$ = fmt$;

  /* ------------------------------------------------------------ economy helpers */
  SE.infl = (y) => Math.pow(1.04, (y || SE.year()) - 1971);            // wage / price inflation (SIM, ~4% a year)
  // US federal top corporate income-tax rate (REAL): 48% 1971-78, 46% 1979-86, 34% 1987-92, 35% 1993-2017, 21% from 2018
  SE.TAX = [[1971, 0.48], [1979, 0.46], [1987, 0.34], [1993, 0.35], [2018, 0.21]];
  SE.taxRate = () => SE.TAX.filter(t => t[0] <= SE.year()).pop()[1];

  /* ------------------------------------------------------------ data: engineers */
  const FIRST = ['Ana', 'Ben', 'Chen', 'Dara', 'Eli', 'Fatima', 'Gus', 'Hana', 'Ivan', 'Jun', 'Kofi', 'Lena', 'Mateo', 'Nadia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sven', 'Tariq', 'Uma', 'Victor', 'Wen', 'Yara', 'Zane', 'Aiko', 'Bruno', 'Carmen', 'Dmitri', 'Esther', 'Farid', 'Grace', 'Hiro', 'Ines', 'Jamal', 'Kirsten', 'Luca', 'Mei', 'Nikhil', 'Olga', 'Pablo', 'Ravi', 'Sofia', 'Tomas', 'Wanjiru', 'Xavier', 'Yusuf', 'Zara'];
  const LAST = ['Ruiz', 'Okafor', 'Chen', 'Novak', 'Haddad', 'Kim', 'Petrov', 'Nakamura', 'Mensah', 'Schmidt', 'Rossi', 'Kaur', 'Silva', 'Lindqvist', 'Abebe', 'Tanaka', 'Moreau', 'Kowalski', 'Ibrahim', 'Park', 'Fischer', 'Mwangi', 'Singh', 'Costa', 'Wong', 'Ali', 'Jensen', 'Garcia', 'Ito', 'Otieno', 'Bauer', 'Reyes', 'Sato', 'Dubois', 'Nair', 'Hughes'];
  SE.SPECS = { logic: 'Logic design', circuit: 'Circuit design', process: 'Process & fab', software: 'Software & tools' };
  const SPEC_CAT = { Architecture: 'logic', Logic: 'logic', Memory: 'circuit', Circuit: 'circuit', Process: 'process', Software: 'software' };
  SE.TRAITS = {
    steady: 'Steady: reliable output, morale changes slowly',
    ambitious: 'Ambitious: works much harder with bonuses, sulks without them',
    loyal: 'Loyal: rarely quits, even in hard times',
    mentor: 'Mentor: raises the skill of the whole team over time',
    genius: 'Brilliant: very high output, expensive and easily bored'
  };

  /* ------------------------------------------------------------ data: executive candidates
   * [name, best role, strategy, tech, marketing, finance, from, to, bio]
   * Real people, real career notes. Ratings are SIM (invented). Available years follow their careers. */
  SE.EXEC_REAL = [
    ['Robert Noyce', 'ceo', 92, 88, 72, 66, 1971, 1989, 'Co-inventor of the integrated circuit, co-founder of Fairchild (1957) and Intel (1968). Called the "Mayor of Silicon Valley".'],
    ['Gordon Moore', 'cto', 86, 93, 52, 72, 1971, 2000, 'Intel co-founder. In 1965 predicted the doubling of transistors per chip: Moore\'s law.'],
    ['Andy Grove', 'ceo', 95, 76, 60, 86, 1971, 2003, 'Intel\'s operations chief, CEO 1987-98. Moved Intel from memory to microprocessors. "Only the paranoid survive."'],
    ['Federico Faggin', 'cto', 78, 96, 55, 60, 1971, 2009, 'Led the design of the Intel 4004 using his silicon-gate method; founded Zilog (Z80) in 1974.'],
    ['Ted Hoff', 'cto', 70, 90, 45, 50, 1971, 1990, 'Intel engineer who proposed the general-purpose 4004 architecture for Busicom.'],
    ['Masatoshi Shima', 'cto', 62, 88, 40, 48, 1971, 2000, 'Busicom engineer who did the 4004 logic design; later worked on the 8080 and Z80.'],
    ['Jerry Sanders', 'cmo', 80, 50, 94, 70, 1971, 2001, 'Former Fairchild sales chief who founded AMD in 1969. A flamboyant, legendary salesman.'],
    ['Charles Sporck', 'ceo', 78, 60, 62, 88, 1971, 1990, 'Ran National Semiconductor from 1967 with famously tight cost control.'],
    ['Morris Chang', 'ceo', 94, 86, 62, 84, 1971, 2018, 'Ran semiconductors at Texas Instruments; founded TSMC in 1987 and invented the pure-play foundry model.'],
    ['Regis McKenna', 'cmo', 82, 45, 96, 60, 1971, 2000, 'Marketing pioneer behind the launches of Intel microprocessors and the Apple II and Macintosh.'],
    ['Chuck Peddle', 'cto', 66, 89, 58, 45, 1974, 1995, 'Led the MOS 6502, a cheap CPU that powered the Apple II, Commodore 64 and NES.'],
    ['Bill Gates', 'ceo', 95, 86, 82, 88, 1975, 2008, 'Co-founded Microsoft in 1975; built the software platform of the PC era.'],
    ['Steve Jobs', 'ceo', 93, 66, 98, 70, 1976, 2011, 'Co-founded Apple in 1976. Product vision, design and unforgettable launches.'],
    ['Steve Wozniak', 'cto', 55, 94, 40, 40, 1976, 2000, 'Designed the Apple I and Apple II computers almost single-handed.'],
    ['Mike Markkula', 'cmo', 82, 55, 86, 90, 1977, 1997, 'Ex-Intel marketing manager who funded and organised early Apple.'],
    ['John Sculley', 'cmo', 76, 30, 92, 78, 1977, 1993, 'Pepsi marketing chief, then Apple CEO 1983-93.'],
    ['Pat Gelsinger', 'cto', 80, 88, 60, 66, 1979, 2024, 'Lead architect of the Intel 80486, later VMware CEO and Intel CEO (2021-24).'],
    ['Jim Keller', 'cto', 72, 98, 40, 50, 1982, 2026, 'Chip architect behind DEC Alpha, AMD K8 and Zen, and Apple A4/A5 work.'],
    ['Mark Papermaster', 'cto', 74, 90, 48, 60, 1982, 2026, 'IBM Power processors, Apple iPhone hardware, then AMD CTO.'],
    ['Michael Dell', 'ceo', 87, 60, 84, 90, 1984, 2026, 'Founded Dell in a university dorm in 1984; build-to-order PCs and servers.'],
    ['Jensen Huang', 'ceo', 97, 90, 86, 82, 1985, 2026, 'Chip designer at LSI Logic; co-founded NVIDIA in 1993 and turned the GPU into the AI engine.'],
    ['Phil Schiller', 'cmo', 70, 55, 91, 60, 1987, 2026, 'Ran Apple\'s worldwide marketing for decades from 1997.'],
    ['Lip-Bu Tan', 'ceo', 86, 70, 62, 93, 1987, 2026, 'Venture investor and Cadence CEO who became Intel CEO in 2025.'],
    ['Hock Tan', 'ceo', 84, 55, 58, 97, 1992, 2026, 'Built Broadcom into a giant through disciplined acquisitions.'],
    ['Satya Nadella', 'ceo', 95, 78, 80, 84, 1992, 2026, 'Joined Microsoft in 1992; CEO from 2014, led the move to cloud and AI.'],
    ['Lisa Su', 'ceo', 94, 92, 72, 86, 1994, 2026, 'Semiconductor device researcher at IBM; AMD CEO from 2014 who led the Zen and Instinct comeback.'],
    ['Raja Koduri', 'cto', 66, 87, 52, 48, 1996, 2026, 'GPU architect at ATI, Apple, AMD and Intel.'],
    ['Tim Cook', 'ceo', 88, 60, 74, 95, 1998, 2026, 'Apple operations chief from 1998 and CEO from 2011; master of supply chains.'],
    ['C. C. Wei', 'cto', 82, 90, 55, 74, 1998, 2026, 'TSMC process and operations leader; TSMC CEO from 2018.'],
    ['Sheryl Sandberg', 'cmo', 84, 50, 88, 86, 2001, 2022, 'Built Google\'s ad business, then Meta COO 2008-22.'],
    ['Sundar Pichai', 'ceo', 90, 76, 84, 80, 2004, 2026, 'Led Chrome and Android at Google; CEO of Google from 2015 and of Alphabet from 2019.'],
    ['Rene Haas', 'ceo', 82, 78, 70, 78, 2013, 2026, 'Ran NVIDIA\'s computing products, then Arm CEO from 2022.']
  ];
  const ROLE = { ceo: 'CEO', cmo: 'CMO', cto: 'CTO' };
  SE.ROLE = ROLE;
  const KEY = { ceo: 'strat', cmo: 'mkt', cto: 'tech' };
  SE.ROLE_KEY = KEY;

  /* ------------------------------------------------------------ data: top tech CEOs today + rich list (EST, public figures) */
  SE.TOP_CEOS = [
    ['Jensen Huang', 'NVIDIA', 1993, 'Co-founder; built the GPU and AI computing platform.'],
    ['Lisa Su', 'AMD', 2014, 'Led AMD\'s turnaround with Ryzen, EPYC and Instinct.'],
    ['C. C. Wei', 'TSMC', 2018, 'Runs the world\'s largest chip foundry.'],
    ['Lip-Bu Tan', 'Intel', 2025, 'Took over Intel in March 2025 to rebuild its products and foundry.'],
    ['Hock Tan', 'Broadcom', 2006, 'Networking and custom AI chips; serial acquirer.'],
    ['Cristiano Amon', 'Qualcomm', 2021, 'Snapdragon mobile and PC processors.'],
    ['Rene Haas', 'Arm', 2022, 'Licenses the CPU designs inside most phones.'],
    ['Sanjay Mehrotra', 'Micron', 2017, 'Memory: DRAM, HBM for AI, NAND flash.'],
    ['Christophe Fouquet', 'ASML', 2024, 'Makes the EUV lithography machines every leading fab needs.'],
    ['Satya Nadella', 'Microsoft', 2014, 'Azure cloud and AI.'],
    ['Sundar Pichai', 'Alphabet / Google', 2015, 'Google Cloud, TPU chips and Gemini AI.'],
    ['Andy Jassy', 'Amazon', 2021, 'Built AWS, the largest cloud; Graviton and Trainium chips.'],
    ['Mark Zuckerberg', 'Meta', 2004, 'Founder; huge AI data-center buyer.'],
    ['Tim Cook', 'Apple', 2011, 'Apple silicon M-series and A-series chips.'],
    ['Michael Dell', 'Dell Technologies', 1984, 'Founder; PCs and AI servers.']
  ];
  // Approximate net worth in US$ billions, rounded, from public rich-list estimates around late 2025.
  // These move every day with share prices. Not all are CEOs today (founders / former CEOs marked).
  SE.RICH_LIST = [
    ['Elon Musk', 'Tesla, SpaceX, xAI', 450, 'CEO'],
    ['Larry Ellison', 'Oracle', 280, 'co-founder, CTO'],
    ['Larry Page', 'Google / Alphabet', 250, 'co-founder'],
    ['Jeff Bezos', 'Amazon', 240, 'founder, former CEO'],
    ['Mark Zuckerberg', 'Meta', 230, 'founder, CEO'],
    ['Sergey Brin', 'Google / Alphabet', 230, 'co-founder'],
    ['Jensen Huang', 'NVIDIA', 160, 'co-founder, CEO'],
    ['Steve Ballmer', 'Microsoft', 150, 'former CEO'],
    ['Michael Dell', 'Dell Technologies', 140, 'founder, CEO'],
    ['Bill Gates', 'Microsoft', 110, 'co-founder, former CEO']
  ];

  // the rich list today: real 2025 figures grown a little each year after 2025 (EST), plus you and every
  // executive who owns part of your company (stake x company value)
  SE.RICH_GROWTH = 1.07;
  SE.richNow = function () {
    const S = SE.S, g = Math.pow(SE.RICH_GROWTH, Math.max(0, SE.yearFrac() - 2025.9)), nw = SE.founderNetWorth();
    const per1 = S.founderStake > 0 ? nw / S.founderStake : SE.companyValue();   // value of 100% of the company
    const out = SE.RICH_LIST.map(r => ({ name: r[0], co: r[1], v: r[2] * 1e9 * g, note: r[3] }));
    out.push({ name: S.founder + ' (you)', co: S.company, v: nw, note: 'founder', me: true });
    Object.values(S.execs || {}).filter(x => x && x.equity > 0).forEach(x => out.push({ name: x.name, co: S.company, v: x.equity / 100 * per1, note: (ROLE[x.role] || x.role) + ', ' + (+x.equity).toFixed(1) + '% stake', mine: true }));
    return out.sort((a, b) => b.v - a.v);
  };

  /* ------------------------------------------------------------ people generators */
  function salaryFor(skill) { return Math.round(SE.MARKET.salary * (0.55 + skill / 100) * SE.infl() / 10) * 10; }
  function makeEngineer(lo, hi) {
    const S = SE.S, skill = Math.round(lo + R() * (hi - lo));
    let trait = pick(['steady', 'steady', 'ambitious', 'ambitious', 'loyal', 'mentor']);
    if (skill >= 88 && R() < 0.5) trait = 'genius';
    const sal = Math.round(salaryFor(skill) * (trait === 'genius' ? 1.3 : 1) / 10) * 10;
    return { id: 'e' + (S.nextId = (S.nextId || 0) + 1), name: pick(FIRST) + ' ' + pick(LAST), skill, spec: pick(Object.keys(SE.SPECS)), trait,
      salary: sal, morale: 62 + Math.floor(R() * 16), age: 22 + Math.floor(R() * 22), months: 0, perf: 1, rewarded: 0 };
  }
  SE.poolQuality = () => { const cto = SE.execSkill('cto', 'tech'); return [30 + SE.S.labLvl * 4 + cto * 0.08, 62 + SE.S.labLvl * 6 + cto * 0.18]; };
  function refillPool(n) {
    const S = SE.S, q = SE.poolQuality();
    while (S.pool.length < 8 && n-- > 0) S.pool.push(makeEngineer(q[0], Math.min(98, q[1])));
  }
  function makeExec(role) {
    const S = SE.S, main = 45 + Math.floor(R() * 35), o = () => 30 + Math.floor(R() * 40);
    const sk = { strat: o(), tech: o(), mkt: o(), fin: o() }; sk[KEY[role]] = main;
    return { cid: 'g' + (S.nextId = (S.nextId || 0) + 1), name: pick(FIRST) + ' ' + pick(LAST), role, real: false, sk, bio: 'Experienced ' + ROLE[role] + ' from the wider industry (fictional).' };
  }

  /* ------------------------------------------------------------ init + migration of older saves */
  SE.initPeople = function () {
    const S = SE.S;
    S.nextId = 0; S.staff = []; S.pool = [];
    for (let i = 0; i < SE.START.engineers; i++) { const e = makeEngineer(52, 66); e.months = 6; S.staff.push(e); }
    S.engineers = S.staff.length;
    refillPool(8);
    S.execs = { ceo: null, cmo: null, cto: null }; S.execPool = []; S.execPoolYear = 0;
    S.founderStake = 1; S.focus = 'rnd'; S.bonusPct = 0; S.mktSpend = 0; S.execShare = 0;
    S.fastTrack = {}; S.morale = { wins: 0, fails: 0 }; S.execLog = [];
    refreshExecPool();
  };
  SE.migratePeople = function () {
    const S = SE.S;
    if (!S.staff) {
      const n = S.engineers || 3; S.nextId = 0; S.staff = []; S.pool = [];
      for (let i = 0; i < n; i++) S.staff.push(makeEngineer(52, 66));
      refillPool(8);
      S.execs = { ceo: null, cmo: null, cto: null }; S.execPool = []; S.execPoolYear = 0;
      S.founderStake = 1; S.focus = 'rnd'; S.bonusPct = 0; S.mktSpend = 0; S.execShare = 0;
      S.fastTrack = {}; S.morale = { wins: 0, fails: 0 }; S.execLog = [];
      S.paidIn = S.paidIn || (SE.START.cash + (S.injected || 0)); S.lossCF = S.lossCF || 0;
      refreshExecPool();
    }
    S.engineers = S.staff.length;
  };
  function refreshExecPool() {
    const S = SE.S; S.execPoolYear = SE.year();
    S.execPool = ['ceo', 'cmo', 'cto', 'ceo', 'cmo', 'cto'].map(makeExec);
  }

  /* ------------------------------------------------------------ engineers */
  SE.engRP = (e) => (e.skill / 60) * (0.6 + e.morale / 125) * (e.trait === 'genius' ? 1.35 : 1);
  SE.staffRP = function () {
    const S = SE.S; if (!S.staff) return S.engineers;
    const base = S.staff.reduce((a, e) => a + SE.engRP(e), 0);
    return base * (1 + SE.execSkill('cto', 'tech') / 250) * (S.focus === 'rnd' ? 1.1 : 1);
  };
  SE.avgMorale = () => { const s = SE.S.staff; return s && s.length ? s.reduce((a, e) => a + e.morale, 0) / s.length : 60; };
  SE.hireCost = (e) => Math.round(e.salary * 1.5);
  SE.hire = function (id) {
    const S = SE.S, i = S.pool.findIndex(e => e.id === id); if (i < 0) return 'That candidate is gone.';
    const e = S.pool[i], fee = SE.hireCost(e);
    if (S.cash < fee) return 'Not enough money for the hiring fee (' + fmt$(fee) + ').';
    S.cash -= fee; S.month.exp += fee; S.month.other = (S.month.other || 0) + fee;
    S.pool.splice(i, 1); e.months = 0; S.staff.push(e); S.engineers = S.staff.length;
    SE.news('Hired ' + e.name + ' (' + SE.SPECS[e.spec] + ', skill ' + e.skill + ', ' + fmt$(e.salary) + '/mo).', 'good');
    return '';
  };
  SE.bestValueCandidate = () => SE.S.pool.slice().sort((a, b) => SE.engRP(b) / b.salary - SE.engRP(a) / a.salary)[0];
  SE.hireBest = function () { const e = SE.bestValueCandidate(); return e ? SE.hire(e.id) : 'The talent pool is empty this month.'; };
  SE.letGo = function (id) {
    const S = SE.S; if (SE.freeEngineers() < 1 || S.staff.length <= 1) return 'Everyone is busy on research (or this is your last engineer).';
    const i = S.staff.findIndex(e => e.id === id); if (i < 0) return 'Not found.';
    const e = S.staff.splice(i, 1)[0]; S.engineers = S.staff.length;
    S.staff.forEach(x => x.morale = Math.max(0, x.morale - 3));
    SE.news(e.name + ' was let go. The team is a little nervous (morale -3).', 'bad');
    return '';
  };
  SE.fireWeakest = function () { const w = SE.S.staff.slice().sort((a, b) => SE.engRP(a) / a.salary - SE.engRP(b) / b.salary)[0]; return SE.letGo(w.id); };
  SE.reward = function (id) {   // one-off performance bonus: 2 months' salary
    const S = SE.S, e = S.staff.find(x => x.id === id); if (!e) return 'Not found.';
    const c = e.salary * 2; if (S.cash < c) return 'Not enough money.';
    S.cash -= c; S.month.exp += c; S.month.bonus = (S.month.bonus || 0) + c;
    e.morale = Math.min(100, e.morale + (e.trait === 'ambitious' ? 32 : 22)); e.rewarded = SE.S.day;
    SE.news('Performance bonus of ' + fmt$(c) + ' paid to ' + e.name + '. Morale up.', 'good');
    return '';
  };
  SE.raise = function (id) {
    const e = SE.S.staff.find(x => x.id === id); if (!e) return 'Not found.';
    e.salary = Math.round(e.salary * 1.1 / 10) * 10; e.morale = Math.min(100, e.morale + 12);
    return '';
  };

  /* ------------------------------------------------------------ executives */
  SE.execSkill = function (role, key) {
    const x = SE.S && SE.S.execs && SE.S.execs[role]; if (!x) return 0;
    const ceo = SE.S.execs.ceo, lead = role !== 'ceo' && ceo ? (ceo.sk.strat - 50) / 250 : 0;   // a strong CEO lifts the others
    return x.sk[key] * (0.8 + x.sat / 250) * (1 + lead);
  };
  SE.execSalary = (c) => { const r = c.sk[KEY[c.role]] || 50, avg = (c.sk.strat + c.sk.tech + c.sk.mkt + c.sk.fin) / 4; return Math.round(2600 * (0.6 + (r * 0.6 + avg * 0.4) / 100) * (c.real ? 1.35 : 1) * SE.infl() / 10) * 10; };
  SE.execEquity = (c) => c.real ? +(1.5 + Math.max(0, (c.sk[KEY[c.role]] - 70)) * 0.15).toFixed(1) : +(0.3 + Math.max(0, c.sk[KEY[c.role]] - 50) * 0.03).toFixed(1);
  SE.execMinValue = (c) => c.real ? Math.round(40000 * Math.pow(2, (Math.max(c.sk.strat, c.sk.tech, c.sk.mkt) - 70) / 5) * SE.infl() / 1000) * 1000 : 0;
  SE.candidates = function (role) {
    const S = SE.S, y = SE.year(), hired = Object.values(S.execs).filter(Boolean).map(x => x.cid);
    const real = SE.EXEC_REAL.filter(r => y >= r[6] && y <= r[7]).map(r => ({ cid: 'r:' + r[0], name: r[0], role: r[1], real: true, sk: { strat: r[2], tech: r[3], mkt: r[4], fin: r[5] }, bio: r[8] }));
    return real.concat(S.execPool).filter(c => !hired.includes(c.cid))
      .map(c => Object.assign({}, c, { fit: c.sk[KEY[role]], best: c.role === role }))
      .sort((a, b) => b.fit + (b.best ? 5 : 0) - a.fit - (a.best ? 5 : 0));
  };
  SE.canHireExec = function (role, c) {
    const S = SE.S, sal = SE.execSalary(Object.assign({}, c, { role })), sign = sal * 2, eq = SE.execEquity(Object.assign({}, c, { role })), mv = SE.execMinValue(c);
    if (S.execs[role]) return 'The ' + ROLE[role] + ' seat is taken. Replace the current one first.';
    if (mv && SE.companyValue() < mv) return c.name + ' will only join a company worth at least ' + fmt$(mv) + ' (you: ' + fmt$(SE.companyValue()) + ').';
    if (S.cash < sign) return 'Signing bonus ' + fmt$(sign) + ' is more than your cash.';
    if (S.founderStake * 100 - eq < 51) return 'That equity grant would drop you below 51% control.';
    return '';
  };
  SE.hireExec = function (role, cid) {
    const S = SE.S, c = SE.candidates(role).find(x => x.cid === cid); if (!c) return 'Candidate not available.';
    const why = SE.canHireExec(role, c); if (why) return why;
    const sal = SE.execSalary(Object.assign({}, c, { role })), eq = SE.execEquity(Object.assign({}, c, { role }));
    S.cash -= sal * 2; S.month.exp += sal * 2; S.month.execPay = (S.month.execPay || 0) + sal * 2;
    S.founderStake = +(S.founderStake - eq / 100).toFixed(4);
    S.execs[role] = { cid: c.cid, name: c.name, real: c.real, sk: c.sk, bio: c.bio, role, salary: sal, equity: eq, sat: 70, power: 'advise', budget: 0.25, hiredDay: S.day, acts: 0 };
    S.execPool = S.execPool.filter(x => x.cid !== cid);
    SE.news(c.name + ' joins as ' + ROLE[role] + ' (' + fmt$(sal) + '/mo + ' + eq + '% equity).', 'good');
    return '';
  };
  SE.fireExec = function (role) {
    const S = SE.S, x = S.execs[role]; if (!x) return '';
    const sev = x.salary * 3; S.cash -= sev; S.month.exp += sev; S.month.execPay = (S.month.execPay || 0) + sev;
    S.execs[role] = null; SE.news(x.name + ' left the ' + ROLE[role] + ' role (severance ' + fmt$(sev) + '). Their vested equity stays with them.', 'bad');
    return '';
  };
  SE.setPower = (role, power, budget) => { const x = SE.S.execs[role]; if (!x) return; if (power) x.power = power; if (budget) x.budget = budget; };

  /* ------------------------------------------------------------ effects used by the engine */
  SE.marketingMult = function () {
    const S = SE.S; if (!S.execs) return 1;
    const cmo = SE.execSkill('cmo', 'mkt'), spend = S.mktSpend || 0;
    const adv = 0.25 * (1 - Math.exp(-spend / (4000 * SE.infl()))) * (cmo ? 0.6 + cmo / 150 : 0.5);
    return (1 + cmo / 300) * (1 + adv) * (S.focus === 'sales' ? 1.08 : 1);
  };
  SE.successBonus = function (r) {
    const S = SE.S; if (!S.staff) return 0;
    const spec = SPEC_CAT[r.cat], expert = S.staff.some(e => e.spec === spec && e.skill >= 70);
    return SE.execSkill('cto', 'tech') / 1000 + (expert ? 0.04 : 0) + (S.focus === 'rnd' ? 0.02 : 0);
  };
  SE.researchSpeed = function () { const S = SE.S; return (S.focus === 'rnd' ? 0.15 : 0) + SE.execSkill('cto', 'tech') / 600; };

  // founder personally fast-tracks a project: pay 25% of its cost, remove 30% of the remaining time (max twice)
  SE.fastTrackCost = (a) => Math.max(Math.round(1000 * SE.infl()), Math.round(a.cost * 0.25));
  SE.fastTrack = function (id) {
    const S = SE.S, a = S.active.find(x => x.id === id); if (!a) return 'Not running.';
    S.fastTrack = S.fastTrack || {}; if ((S.fastTrack[id] || 0) >= 2) return 'Already fast-tracked twice: the team is at full speed.';
    const c = SE.fastTrackCost(a); if (S.cash < c) return 'Not enough money (' + fmt$(c) + ').';
    S.cash -= c; S.month.exp += c; S.month.rnd = (S.month.rnd || 0) + c; S.totalResearch += c;
    const cut = Math.max(1, Math.round(a.left * 0.3)); a.left = Math.max(1, a.left - cut); S.fastTrack[id] = (S.fastTrack[id] || 0) + 1;
    SE.partsOfResearch(id).forEach(pt => SE.logUp(pt, 'Founder push on ' + SE.RESEARCH.find(r => r.id === id).name + ': ' + cut + ' days faster', 'push', { who: S.founder, role: 'founder' }));
    SE.news('FOUNDER PUSH: ' + S.founder + ' personally led "' + SE.RESEARCH.find(r => r.id === id).name + '": ' + cut + ' days faster for ' + fmt$(c) + '.', 'good');
    return '';
  };
  SE.onResearchDone = function (r, ok) {
    const S = SE.S; if (!S.staff) return;
    S.staff.forEach(e => { e.morale = clamp(e.morale + (ok ? 4 : -2), 0, 100); if (ok && SPEC_CAT[r.cat] === e.spec) e.perf = Math.min(2, e.perf + 0.2); });
  };

  /* ------------------------------------------------------------ monthly people update (called by monthEnd before costs) */
  SE.peopleMonth = function (gross) {
    const S = SE.S, out = { sal: 0, bonus: 0, exec: 0, mkt: 0 };
    if (!S.staff) return { sal: S.engineers * SE.MARKET.salary, bonus: 0, exec: 0, mkt: 0 };
    const ceo = SE.execSkill('ceo', 'strat'), mentors = S.staff.filter(e => e.trait === 'mentor').length;
    const busy = SE.busyEngineers() / Math.max(1, S.staff.length);
    // performance this month: output relative to the team average
    const avgRP = S.staff.reduce((a, e) => a + SE.engRP(e), 0) / Math.max(1, S.staff.length);
    S.staff.forEach(e => {
      e.months++; out.sal += e.salary;
      e.perf = clamp(0.7 * e.perf + 0.3 * SE.engRP(e) / Math.max(0.1, avgRP), 0.3, 2);
      // bonus programme: % of salary, paid in proportion to performance
      const b = e.salary * (S.bonusPct || 0) / 100 * e.perf; out.bonus += b;
      let target = 55 + (S.bonusPct || 0) * (e.trait === 'ambitious' ? 1.8 : 1.1) + (ceo ? (ceo - 50) * 0.2 : 0) + (S.focus === 'team' ? 8 : 0) - (busy > 0.9 ? 5 : 0) - (e.trait === 'genius' && busy < 0.5 ? 8 : 0);
      if (e.trait === 'ambitious' && !(S.bonusPct > 0)) target -= 6;
      if (S.teamMax) { target = 100; e.skill = Math.max(e.skill, 99); }   // sandbox: team kept at maximum
      e.morale = clamp(e.morale + (target - e.morale) * (e.trait === 'steady' ? 0.15 : 0.3), 0, 100);
      e.skill = clamp(e.skill + 0.15 * S.labLvl / 2 + mentors * 0.08, 0, 99);
    });
    // quits: unhappy people leave (loyal ones rarely)
    for (const e of S.staff.slice()) {
      const risk = e.morale < 35 ? (35 - e.morale) / (e.trait === 'loyal' ? 400 : 100) : 0;
      if (S.staff.length > 1 && SE.freeEngineers() > 0 && R() < risk) { S.staff.splice(S.staff.indexOf(e), 1); SE.news(e.name + ' quit (morale ' + Math.round(e.morale) + '). Consider a bonus programme.', 'bad'); }
    }
    S.engineers = S.staff.length;
    // executives: salary + profit share
    const opProfit = gross - out.sal - out.bonus;
    Object.values(S.execs).filter(Boolean).forEach(x => {
      out.exec += x.salary;
      if (S.execShare && opProfit > 0) out.exec += opProfit * S.execShare / 100 / 3;
      const tgt = S.teamMax ? 100 : 60 + (S.execShare || 0) * 2 + (opProfit > 0 ? 10 : -10) + (x.power === 'act' ? 8 : 0);
      x.sat = clamp(x.sat + (tgt - x.sat) * 0.25, 0, 100);
    });
    for (const role of ['ceo', 'cmo', 'cto']) { const x = S.execs[role]; if (x && x.sat < 22 && R() < 0.3) { S.execs[role] = null; SE.news(x.name + ' resigned as ' + ROLE[role] + ' (unhappy). Try profit sharing or giving them more power.', 'bad'); } }
    out.mkt = S.mktSpend || 0;
    // talent pool turnover
    S.pool = S.pool.filter(() => R() > 0.3); refillPool(8);
    if (SE.year() !== S.execPoolYear) refreshExecPool();
    return out;
  };
  SE.afterMonth = function () { if (SE.subsMonth) SE.subsMonth(); };

  /* ------------------------------------------------------------ valuation + founder */
  SE.founderNetWorth = () => (SE.S.founderStake || 1) * SE.companyValue();
  SE.capTable = function () {
    const S = SE.S, rows = [[S.founder + ' (founder)', S.founderStake * 100]];
    Object.values(S.execs || {}).filter(Boolean).forEach(x => rows.push([x.name + ' (' + ROLE[x.role] + ')', x.equity]));
    const used = rows.reduce((a, r) => a + r[1], 0); if (used < 99.95) rows.push(['Former executives', 100 - used]);
    return rows;
  };

  /* ------------------------------------------------------------ the advisers: reasoned recommendations */
  function snapshot() { const S = SE.S; return JSON.stringify({ cpu: S.cpu, next: S.next, fab: S.fab, board: S.board, price: S.price, mkt: S.mktSpend, wafers: S.wafers }); }
  function restore(j) { const o = JSON.parse(j), S = SE.S; S.cpu = o.cpu; S.next = o.next; S.fab = o.fab; S.board = o.board; S.price = o.price; S.mktSpend = o.mkt; S.wafers = o.wafers; }
  // monthly gross margin at a price (minus marketing spend): units x (price - unit cost) - marketing
  SE.grossAt = function (price) {
    const S = SE.S, keep = S.price; S.price = price;
    const units = Math.min(SE.demandUnits() * SE.marketShares()[0].share, SE.capacity()), g = units * (price - SE.unitCost()) - (S.mktSpend || 0);
    S.price = keep; return { units, g };
  };
  SE.bestPrice = function () {
    const uc = SE.unitCost(); let best = { p: SE.S.price, g: -1e18, units: 0 };
    const tryP = (p) => { if (p < 5 || p > 2500) return; const r = SE.grossAt(p); if (r.g > best.g) best = { p, g: r.g, units: r.units }; };
    for (let p = Math.max(5, Math.ceil(uc * 1.02)); p <= 2500; p = Math.ceil(p * 1.12)) tryP(p);       // coarse geometric scan, then refine
    const c = best.p, st = Math.max(1, Math.round(c * 0.02)); for (let k = -5; k <= 5; k++) tryP(c + k * st);
    return best;
  };
  function fixedMonthly() { const S = SE.S, M = SE.MARKET; return S.staff.reduce((a, e) => a + e.salary * (1 + (S.bonusPct || 0) / 100), 0) + Object.values(S.execs).filter(Boolean).reduce((a, x) => a + x.salary, 0) + SE.labLevel().rent + M.fabUpkeep + (S.wafers - 20) * 30 + (S.mktSpend || 0); }
  SE.fixedMonthly = fixedMonthly;
  SE.runway = function () { const S = SE.S, g = Math.max(0, SE.grossAt(S.price).g + (S.mktSpend || 0)), burn = fixedMonthly() - g; return burn <= 0 ? Infinity : S.cash / burn; };
  // value of a research project: modeled score gain + monthly gross gain after tape-out at the best price
  SE.researchValue = function (r) {
    const S = SE.S, j = snapshot(), seed = S.seed;
    const g0 = SE.bestPrice().g, s0 = SE.scoreOf(S.next, S.board, S.next.maxKHz);
    SE.applyEffect(r.eff);
    const s1 = SE.scoreOf(S.next, S.board, S.next.maxKHz);
    S.cpu = JSON.parse(JSON.stringify(S.next)); S.board.crystalKHz = Math.max(S.board.crystalKHz, S.cpu.maxKHz);
    const g1 = SE.bestPrice().g;
    restore(j); S.seed = seed;
    const unlocks = SE.RESEARCH.filter(x => x.req.includes(r.id)).length;
    return { ds: s1 - s0, s0, s1, dg: g1 - g0, unlocks };
  };
  SE.advice = function () {
    const S = SE.S, out = []; if (!S.staff) return out;
    const has = (r) => !!S.execs[r], q = (id) => SE.quote(id, 1), reserve = fixedMonthly() * 3, runway = SE.runway();
    const spendable = Math.max(0, S.cash - reserve);
    // ---- CTO: research, tape-out, hiring
    const open = SE.RESEARCH.filter(r => ['open', 'failed'].includes(S.research[r.id].state));
    const ranked = open.map(r => { const v = SE.researchValue(r), c = q(r.id); const worth = (Math.max(0, v.dg) * 24 + Math.max(0, v.ds) * 120 * SE.infl() + v.unlocks * c.cost * 0.6 + (r.eff.unlock ? c.cost * 2 : 0)) / c.cost * c.p; return { r, v, c, worth }; }).sort((a, b) => b.worth - a.worth);
    const top = ranked.find(x => !SE.canStart(x.r.id, 1)) || ranked[0];
    if (S.pending.length) {
      const j = snapshot(), seed = S.seed, s0 = SE.myScore(), g0 = SE.bestPrice().g; S.cpu = JSON.parse(JSON.stringify(S.next)); const s1 = SE.myScore(), g1 = SE.bestPrice().g; restore(j); S.seed = seed;
      out.push({ role: 'cto', pri: 95, title: 'Tape-out ' + S.cpu.name + ' rev ' + String.fromCharCode(S.cpu.rev.charCodeAt(0) + 1), reason: S.pending.length + ' finished upgrade(s) are sitting unused. Putting them in silicon lifts the modeled score ' + Math.round(s0) + ' → ' + Math.round(s1) + ' and monthly gross margin by about ' + fmt$(g1 - g0) + '.', cost: SE.UPGRADES.tapeout.cost, act: { t: 'upgrade', what: 'tapeout' } });
    }
    if (!SE.upgradeCheck('crystal')) out.push({ role: 'cto', pri: 90, title: 'Fit a ' + SE.fmtHz(S.cpu.maxKHz) + ' crystal', reason: 'The chip is rated faster than the board clock. A $' + SE.UPGRADES.crystal.cost + ' part gives free speed.', cost: SE.UPGRADES.crystal.cost, act: { t: 'upgrade', what: 'crystal' } });
    if (SE.overPower() && !SE.upgradeCheck('psu')) out.push({ role: 'cto', pri: 88, title: 'Install the regulated power supply', reason: 'The board draws more than the 3 W supply can give: reliability is falling and customers notice.', cost: SE.UPGRADES.psu.cost, act: { t: 'upgrade', what: 'psu' } });
    if (top) {
      const why = SE.canStart(top.r.id, 1), v = top.v;
      const gain = top.r.eff.unlock ? 'unlocks a new product line (' + top.r.gain.replace('Unlocks the ', '').split(' product')[0] + ')' : v.ds > 0.5 ? 'raises the next chip\'s modeled score ' + Math.round(v.s0) + ' → ' + Math.round(v.s1) : v.dg > 1 ? 'adds about ' + fmt$(v.dg) + ' a month of gross margin' : v.unlocks ? 'unlocks ' + v.unlocks + ' further project' + (v.unlocks > 1 ? 's' : '') : 'improves the product';
      const pay = v.dg > 1 ? ' Pays back in about ' + Math.max(1, Math.round(top.c.cost / v.dg)) + ' months.' : '';
      out.push({ role: 'cto', pri: why ? 60 : 80, title: 'Research: ' + top.r.name, reason: 'Best value of ' + open.length + ' open projects: it ' + gain + ' for ' + fmt$(top.c.cost) + ' (' + Math.round(top.c.p * 100) + '% success).' + pay + (why ? ' Blocked: ' + why + '.' : ''), cost: top.c.cost, act: why ? null : { t: 'research', id: top.r.id } });
      // hiring: RP or people are the bottleneck
      const c = SE.bestValueCandidate();
      if (c && /RP/.test(why || '')) { const need = top.c.rp - S.rp, d0 = need / SE.rpPerDay(), d1 = need / (SE.rpPerDay() + SE.engRP(c) * SE.labLevel().rpMult);
        out.push({ role: 'cto', pri: 70, title: 'Hire ' + c.name + ' (' + SE.SPECS[c.spec] + ', skill ' + c.skill + ')', reason: 'RP is the bottleneck: ' + Math.ceil(need) + ' RP short at ' + SE.rpPerDay().toFixed(1) + '/day = ' + Math.ceil(d0) + ' days. With ' + c.name.split(' ')[0] + ': ' + Math.ceil(d1) + ' days. Best output per dollar in the pool (' + fmt$(c.salary) + '/mo).', cost: SE.hireCost(c), act: { t: 'hire', id: c.id } }); }
      else if (c && /engineer/.test(why || '')) out.push({ role: 'cto', pri: 72, title: 'Hire ' + c.name, reason: 'Every engineer is busy and the best project needs ' + top.c.eng + ' free. ' + c.name.split(' ')[0] + ' has the best output per dollar in the pool.', cost: SE.hireCost(c), act: { t: 'hire', id: c.id } });
    }
    // ---- CMO: price, marketing, capacity
    const bp = SE.bestPrice(), now = SE.grossAt(S.price);
    if (bp.g > now.g * 1.04 + 200 && Math.abs(bp.p - S.price) >= 2) out.push({ role: 'cmo', pri: 78, title: 'Set price to ' + fmt$(bp.p) + ' (now ' + fmt$(S.price) + ')', reason: 'Modeled demand: about ' + Math.round(bp.units) + ' chipsets a month for ' + fmt$(bp.g) + ' gross margin, versus ' + Math.round(now.units) + ' for ' + fmt$(now.g) + ' at today\'s price.', cost: 0, act: { t: 'price', p: bp.p } });
    { const opts = [0, 1000, 2500, 5000, 10000, 20000].map(x => Math.round(x * SE.infl())); const keep = S.mktSpend; let best = { s: keep, g: SE.bestPrice().g };
      opts.forEach(s => { S.mktSpend = s; const g = SE.bestPrice().g; if (g > best.g + 150) best = { s, g }; }); S.mktSpend = keep; const g0 = SE.bestPrice().g;
      if (best.s !== keep) out.push({ role: 'cmo', pri: 62, title: 'Marketing budget ' + fmt$(best.s) + '/mo (now ' + fmt$(keep || 0) + ')', reason: 'Trade-press ads and sales visits: modeled gross margin after the ad cost rises by about ' + fmt$(best.g - g0) + ' a month.', cost: best.s, act: { t: 'mkt', v: best.s } }); }
    if (bp.units >= SE.capacity() * 0.97 && !SE.upgradeCheck('fab')) { const j = snapshot(); S.wafers += SE.fabAdd(); const g2 = SE.bestPrice().g; restore(j); const d = g2 - bp.g;
      if (d > 0) out.push({ role: 'ceo', pri: 74, title: 'Add pilot-line capacity (+' + SE.fabAdd() + ' wafers)', reason: 'We are sold out at the best price. More wafers add about ' + fmt$(d) + ' a month: payback in ' + Math.max(1, Math.round(SE.UPGRADES.fab.cost / d)) + ' months.', cost: SE.UPGRADES.fab.cost, act: { t: 'upgrade', what: 'fab' } }); }
    // ---- CEO: survival, lab, people
    if (runway < 6) out.push({ role: 'ceo', pri: 99, title: 'Cash runway: ' + runway.toFixed(1) + ' months', reason: 'We spend ' + fmt$(fixedMonthly()) + ' a month in fixed costs. Raise the price, cut marketing, delay hiring, or have the founder invest more (Menu → Inject money).', cost: 0, act: null });
    const L2 = SE.LAB_LEVELS[S.labLvl]; if (L2 && S.active.length >= SE.labLevel().slots && open.length >= 2 && S.cash > L2.cost * 2.5) out.push({ role: 'ceo', pri: 66, title: 'Upgrade to ' + L2.name, reason: 'All ' + SE.labLevel().slots + ' research slot(s) are full while ' + open.length + ' projects wait. More slots and +' + Math.round((L2.rpMult / SE.labLevel().rpMult - 1) * 100) + '% RP per engineer.', cost: L2.cost, act: { t: 'upgrade', what: 'lab' } });
    const am = SE.avgMorale(); if (am < 55 && (S.bonusPct || 0) < 15) { const cost = S.staff.reduce((a, e) => a + e.salary, 0) * 0.1;
      out.push({ role: 'ceo', pri: 64, title: 'Start a 10% performance bonus', reason: 'Average morale is ' + Math.round(am) + '. Low morale cuts output and people quit. A 10% bonus paid by performance costs about ' + fmt$(cost) + ' a month and lifts output by roughly ' + Math.round(((0.6 + Math.min(100, am + 11) / 125) / (0.6 + am / 125) - 1) * 100) + '%.', cost, act: { t: 'bonus', v: 10 } }); }
    ['cto', 'cmo', 'ceo'].forEach(role => { if (has(role)) return; const c = SE.candidates(role).find(x => !SE.canHireExec(role, x)); if (c && S.cash > reserve) out.push({ role: 'founder', pri: 40, title: 'Hire a ' + ROLE[role] + ': ' + c.name, reason: (role === 'cto' ? 'A CTO adds research speed, success chance and better recruits' : role === 'cmo' ? 'A CMO lifts demand and sets prices and marketing' : 'A CEO raises morale and the other executives\' impact') + '. ' + c.name + ' rates ' + c.fit + ' for this role.', cost: SE.execSalary(Object.assign({}, c, { role })) * 2, act: { t: 'exec', role, cid: c.cid } }); });
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = !a.cost || a.cost <= spendable; });
    return out.sort((a, b) => b.pri - a.pri);
  };
  // advice is costly (it simulates every project): cache it per game day; UI actions bump SE.advV
  SE.advV = 0; let advCache = null;
  SE.adviceC = function () { const k = Math.floor(SE.S.day / 7) + '|' + SE.advV;   /* recomputed weekly or after any action */ if (!advCache || advCache.k !== k) advCache = { k, list: SE.advice() }; return advCache.list; };
  SE.doAdvice = function (a) {
    SE.advV++;
    if (!a || !a.act) return 'Nothing to do.';
    const t = a.act, S = SE.S;
    if (t.t === 'upgrade') return SE.upgrade(t.what);
    if (t.t === 'research') return SE.startResearch(t.id, 1);
    if (t.t === 'hire') return SE.hire(t.id);
    if (t.t === 'price') { S.price = t.p; return ''; }
    if (t.t === 'mkt') { S.mktSpend = t.v; return ''; }
    if (t.t === 'bonus') { S.bonusPct = t.v; return ''; }
    if (t.t === 'exec') return SE.hireExec(t.role, t.cid);
    return 'Unknown action.';
  };
  // executives with power act on their own top advice once a week, inside their budget and the 3-month cash reserve
  SE.dailyPeople = function () {
    const S = SE.S; if (!S.execs || S.day % 7) return;
    const roles = ['cto', 'cmo', 'ceo', 'ceo'].filter(r => S.execs[r] && S.execs[r].power === 'act'); if (!roles.length) return;
    const adv = SE.advice();
    roles.forEach(role => {
      const x = S.execs[role], mine = adv.filter(a => a.act && (a.role === role || (role === 'ceo' && a.role !== 'founder' && !(S.execs[a.role] && S.execs[a.role].power === 'act'))) && a.within && (!a.cost || a.cost <= S.cash * x.budget));
      const a = mine[0]; if (!a) return;
      SE.actor = { who: x.name, role }; const why = SE.doAdvice(a); SE.actor = null; if (why) return;
      x.acts++; adv.splice(adv.indexOf(a), 1);
      S.execLog = S.execLog || []; S.execLog.unshift({ d: S.day, who: x.name, role, t: a.title, r: a.reason }); if (S.execLog.length > 60) S.execLog.length = 60;
      SE.news(ROLE[role] + ' ' + x.name + ' acted: ' + a.title + '.', 'info');
    });
  };
})(window.SE);
