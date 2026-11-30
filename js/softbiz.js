/* ============================================================================
 * SILICON EMPIRE - software businesses, software staff, invention→innovation stages,
 * competitive CEO and the decision ledger (DOM-free, loaded after softai.js)
 *  - New software industries: operating systems, business apps, video games, data platforms
 *    (on top of developer tools, EDA, AI labs and cloud from subs.js).
 *  - Software subsidiaries hire SOFTWARE ENGINEERS (sub.devs): each team raises product
 *    quality every month and wins market share; they cost a salary.
 *  - Every new software company goes through INVENTION (building the first product, tiny
 *    sales) → INNOVATION (making it useful, finding customers) → GROWTH. Real inventions
 *    took years to become useful; here it takes about 6 + 12 months.
 *  - The CEO stays competitive: opens software companies, hires engineers, raises R&D when a
 *    subsidiary loses share, and expands what sells out.
 *  - Decision ledger: every executive action is recorded with its reason and the company's
 *    numbers at that moment, then judged 3 months later (did profit, brand, share go up?).
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, fmt$ = SE.fmt$;
  const NEW = [
    { id: 'os', icon: '🪟', name: 'Operating systems', from: 1974, m0: 150000, g: 0.34, cogs: 0.1, fix: 1500, cap: 12000, lvl: 20000, soft: 1,
      syn: ['demand', 0.03, 0.3], synTxt: 'Your OS is tuned for your chips: +3% demand per level (max +30%)',
      desc: 'The software that runs the computer: memory, files, programs, drivers. CP/M (1974), MS-DOS (1981), Windows, UNIX/Linux, macOS, Android.', real: 'Digital Research (1974), Microsoft (1975), Red Hat (1993)' },
    { id: 'apps', icon: '📊', name: 'Business & productivity apps', from: 1979, m0: 120000, g: 0.33, cogs: 0.12, fix: 1300, cap: 10000, lvl: 18000, soft: 1,
      syn: ['demand', 0.02, 0.2], synTxt: 'Killer apps sell computers: +2% demand per level (max +20%)',
      desc: 'Spreadsheets, word processors, databases, then cloud software (SaaS). VisiCalc (1979) made people buy computers.', real: 'VisiCorp (1979), Lotus (1982), Oracle (1977), Adobe (1982), Salesforce (1999)' },
    { id: 'games', icon: '🕹️', name: 'Video games', from: 1972, m0: 90000, g: 0.3, cogs: 0.3, fix: 1200, cap: 9000, lvl: 15000, soft: 1,
      syn: ['demand', 0.025, 0.25], synTxt: 'Games need faster chips and GPUs: +2.5% demand per level (max +25%)',
      desc: 'From Pong (1972) to 3D worlds. Games pushed graphics chips forward more than anything else.', real: 'Atari (1972), Nintendo, Electronic Arts (1982), id Software (1991), Epic Games' },
    { id: 'data', icon: '🗄️', name: 'Data platforms & analytics', from: 1979, m0: 100000, g: 0.3, cogs: 0.2, fix: 1600, cap: 11000, lvl: 22000, soft: 1,
      syn: ['rp', 0.02, 0.2], synTxt: 'Data analytics on your fab and research: +2% RP per level (max +20%)',
      desc: 'Databases, data warehouses, big-data and analytics platforms: where data engineering and data science run.', real: 'Oracle (1977), Teradata (1979), Snowflake (2012), Databricks (2013), Palantir (2003)' }
  ];
  NEW.forEach(s => { if (!SE.SEGMENTS.some(x => x.id === s.id)) SE.SEGMENTS.push(s); });
  ['tools', 'eda', 'ai', 'cloud'].forEach(id => { const s = SE.seg(id); if (s) s.soft = 1; });
  const NB = { os: ['Systems', 'OS', 'Kernel Works'], apps: ['Software', 'Apps', 'Office Labs'], games: ['Games', 'Interactive', 'Studios'], data: ['Data', 'Analytics', 'Data Systems'], tools: ['Software', 'Dev Tools', 'Code Works'], eda: ['Design Automation', 'EDA'], ai: ['AI', 'Neural Labs', 'Intelligence'], cloud: ['Cloud', 'Compute', 'Data Centers'] };
  const baseName = SE.randomSubName; SE.randomSubName = (seg) => NB[seg] && SE.rnd() < 0.85 ? baseName('x').split(' ')[0] + ' ' + NB[seg][Math.floor(SE.rnd() * NB[seg].length)] : baseName(seg);
  SE.isSoft = (sub) => !!(SE.seg(sub.seg) || {}).soft;

  /* ------------------------------------------------------------ software engineers */
  SE.devSalary = () => Math.round(1500 * SE.infl() / 10) * 10;          // per engineer per month (SIM, US-like)
  SE.devHireCost = (n) => Math.round(n * SE.devSalary() * 1.5);          // recruiting
  SE.subHireDevs = function (id, n) {
    const sub = SE.subs().find(x => x.id === id); if (!sub) return 'Not found.'; n = Math.floor(+n || 0); if (n <= 0) return 'How many engineers?';
    if (!SE.isSoft(sub)) return sub.name + ' is not a software company.';
    const c = SE.devHireCost(n); if (sub.cash < c) return sub.name + ' needs ' + fmt$(c) + ' to recruit them (inject capital first).';
    sub.cash -= c; sub.mOther = (sub.mOther || 0) + c; sub.devs = (sub.devs || 0) + n;
    SE.news(sub.name + ' hired ' + n + ' software engineers (team: ' + sub.devs + ').', 'good'); return '';
  };
  SE.subFireDevs = function (id, n) { const sub = SE.subs().find(x => x.id === id); if (!sub) return 'Not found.'; sub.devs = Math.max(0, (sub.devs || 0) - Math.floor(+n || 0)); return ''; };
  // stage: invention (0-6 months) → innovation (6-18) → growth
  SE.subStage = (sub) => { const m = (SE.S.day - sub.founded) / 30.4; return !SE.isSoft(sub) ? { k: 'growth', t: 'Growth', f: 1 } : m < 6 ? { k: 'inv', t: 'Invention', f: 0.15 + m * 0.03 } : m < 18 ? { k: 'innov', t: 'Innovation', f: 0.35 + (m - 6) / 12 * 0.65 } : { k: 'growth', t: 'Growth', f: 1 }; };
  const baseTarget = SE.subTarget;
  SE.subTarget = function (sub) { const t = baseTarget(sub); if (!SE.isSoft(sub)) return t; return clamp(t * SE.subStage(sub).f * (1 + Math.min(0.8, (sub.devs || 0) / 60)), 0, 0.45); };
  function devMonth() {
    SE.subs().forEach(sub => {
      if (!SE.isSoft(sub) || !sub.devs) return;
      const pay = sub.devs * SE.devSalary(); sub.cash -= pay; const h = sub.hist[sub.hist.length - 1]; if (h) { h.fixed += pay; h.net -= pay; h.cash = sub.cash; }
      sub.quality = clamp(sub.quality + Math.sqrt(sub.devs) * 0.35 * (0.6 + sub.ceo.skill / 150), 5, 100);
    });
  }

  /* ------------------------------------------------------------ competitive CEO advice */
  function softAdvice() {
    const S = SE.S, out = [], reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 3; if (!S.execs) return out;
    // open a software company
    const softOpen = SE.SEGMENTS.filter(s => s.soft && (SE.segOpen(s) || S.mode === 'alt') && !SE.subs().some(x => x.seg === s.id)).map(s => ({ s, ret: SE.segMarket(s) * 0.06 * (1 - s.cogs) - s.fix * SE.infl(), cap: SE.minSubCapital(s) * 4 })).filter(x => x.ret > 0).sort((a, b) => b.ret / b.cap - a.ret / a.cap);
    if (softOpen.length && S.cash - reserve > softOpen[0].cap * 3) { const x = softOpen[0]; out.push({ role: 'ceo', pri: 64, title: 'Open a software company: ' + x.s.icon + ' ' + x.s.name, reason: 'Software has ' + Math.round((1 - x.s.cogs) * 100) + '% gross margins and a ' + fmt$(SE.segMarket(x.s)) + '/month world market. It also sells our chips: ' + x.s.synTxt + '. New software goes through invention (~6 months) and innovation (~12 months) before it grows.', cost: x.cap, act: { t: 'csub', seg: x.s.id, cap: x.cap } }); }
    SE.subs().filter(SE.isSoft).forEach(sub => {
      const s = SE.seg(sub.seg), l = sub.hist[sub.hist.length - 1] || {}, want = Math.max(10, Math.round(Math.sqrt(SE.segMarket(s) / (SE.devSalary() * 40)) * 6)), have = sub.devs || 0;
      // hire engineers: quality is what wins software markets
      if (want - have >= 5 && sub.cash > SE.devHireCost(Math.min(25, want - have)) + SE.devSalary() * (have + 25) * 6) { const n = Math.max(5, Math.min(25, want - have)); out.push({ role: 'ceo', pri: 62, title: 'Hire ' + n + ' software engineers for ' + sub.name, reason: sub.name + ' has ' + have + ' engineers; a competitive team for this market is about ' + want + '. Each team adds product quality every month (quality ' + Math.round(sub.quality) + ' now), which wins market share. Cost ' + fmt$(SE.devHireCost(n)) + ' now + ' + fmt$(n * SE.devSalary()) + '/month.', cost: 0, act: { t: 'cdev', id: sub.id, n } }); }
      // stay on top: losing share → more R&D
      const h = sub.hist.slice(-4); if (h.length >= 4 && h[3].share < h[0].share * 0.95 && sub.rndPct < 20) out.push({ role: 'ceo', pri: 66, title: 'Defend ' + sub.name + ': raise R&D to ' + (sub.rndPct < 10 ? 10 : 20) + '%', reason: 'Its world share fell from ' + (h[0].share * 100).toFixed(1) + '% to ' + (h[3].share * 100).toFixed(1) + '% in 3 months. Rivals are improving; more R&D raises quality and wins customers back.', cost: 0, act: { t: 'crnd', id: sub.id, v: sub.rndPct < 10 ? 10 : 20 } });
    });
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = !a.cost || a.cost <= Math.max(0, S.cash - reserve); });
    return out;
  }
  SE.softAdvice = softAdvice;
  const baseAdvice = SE.advice; SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().concat(softAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    const t = a && a.act; if (!t) return baseDo(a);
    if (t.t === 'csub' && SE.subs().some(x => x.seg === t.seg)) return 'Already in that industry.';   // two advisers may suggest the same move
    if (t.t === 'cdev') { SE.advV++; return SE.subHireDevs(t.id, t.n); }
    if (t.t === 'crnd') { SE.advV++; SE.subSet(t.id, 'rndPct', t.v); return ''; }
    return baseDo(a);
  };

  /* ------------------------------------------------------------ decision ledger: reason now, verdict in 3 months */
  const snap = () => { const S = SE.S, h = S.hist[S.hist.length - 1] || {}; return { profit: h.profit || 0, rev: h.rev || 0, share: h.share || 0, brand: S.ops ? S.ops.brand : 0, value: SE.companyValue(), cash: S.cash }; };
  function ledgerMonth() {
    const S = SE.S, L = S.decisions || (S.decisions = []), seen = S.decSeen || 0;
    (S.execLog || []).filter(e => e.d > seen || (e.d === seen && !L.some(x => x.d === e.d && x.t === e.t))).reverse().forEach(e => {
      if (L.some(x => x.d === e.d && x.t === e.t)) return;
      L.unshift({ d: e.d, who: e.who, role: e.role, t: e.t, r: e.r, before: snap() });
    });
    S.decSeen = S.day;
    L.forEach(x => { if (!x.after && S.day - x.d >= 91) { x.after = snap(); const b = x.before, a = x.after; x.verdict = a.profit > b.profit * 1.02 || a.brand > b.brand + 1 || a.share > b.share * 1.02 ? 'good' : a.profit < b.profit * 0.9 ? 'bad' : 'neutral'; } });
    if (L.length > 150) L.length = 150;
  }
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { if (prevAfter) prevAfter(); devMonth(); ledgerMonth(); };
})(window.SE);
