/* ============================================================================
 * SILICON EMPIRE - operations: factories, labs, raw materials, equipment, brand,
 * global competitor ratings (DOM-free, loaded after products.js)
 *  - Wafer fabs (front-end): each fab has a site, a capacity in wafer starts per month
 *    and a generation of lithography tools. Your wafer starts (main chip + every product
 *    line) are loaded into the cheapest fabs first. Site sets the wafer cost, tools set
 *    the defect density (yield).
 *  - Assembly & test plants (back-end): package and test every chip. Chips beyond your
 *    own plant capacity are outsourced to contractors (OSAT) at +30% (+12% if you own a
 *    packaging subsidiary).
 *  - Design centers: open automatically as your research staff grows.
 *  - Raw materials: silicon wafers, resist & chemicals, gases, polysilicon, gold wire and
 *    substrates are bought at market prices that move with real history (gold 1980,
 *    polysilicon 2008, neon 2022...). Backward integration: build your own supply plant;
 *    the part it covers costs 35% less and its surplus is sold to other chip makers.
 *  - Brand rating grows with sales and marketing; it nudges demand.
 *  - Capitalism-Lab-style ratings (quality, brand, price, overall, share) for every market.
 *  Sites, tools, suppliers and price events are REAL history; capacities, costs and
 *  ratings are SIM (gameplay numbers).
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp, fmt$ = SE.fmt$;
  const infl = () => (SE.infl ? SE.infl() : 1);
  const yr = () => SE.yearFrac();
  let ver = 0, cache = null;
  const bump = () => { ver++; cache = null; };
  SE.opsBump = bump;

  /* ------------------------------------------------------------ real sites (year the industry arrived there) */
  // fab / atp = [from year, cost multiplier]; dc = year a design center can open there
  SE.SITES = [
    { id: 'sc', name: 'Santa Clara, California', cc: 'US', fab: [1960, 1], atp: [1960, 1], dc: 1960, img: 'img/fab2.jpg', note: 'Silicon Valley: Fairchild, Intel, AMD and later NVIDIA. Most 1970s fabs were built here.' },
    { id: 'hillsboro', name: 'Hillsboro, Oregon', cc: 'US', fab: [1976, 0.97], dc: 1976, img: 'img/fab2.jpg', note: 'Intel opened its Oregon site in 1976; today its main process R&D fabs (D1X) are here.' },
    { id: 'chandler', name: 'Chandler, Arizona', cc: 'US', fab: [1980, 0.98], img: 'img/fab.jpg', note: 'Intel Fab 6 opened in Chandler in 1980; TSMC Arizona followed in 2024.' },
    { id: 'austin', name: 'Austin, Texas', cc: 'US', fab: [1983, 0.97], dc: 1983, img: 'img/fab2.jpg', note: 'Motorola, AMD and Samsung (1996) built fabs around Austin.' },
    { id: 'singapore', name: 'Singapore', cc: 'SG', fab: [1984, 0.9], atp: [1969, 0.7], img: 'img/fab.jpg', note: 'Assembly plants arrived in 1969; Chartered Semiconductor fabs from 1987.' },
    { id: 'penang', name: 'Penang, Malaysia', cc: 'MY', atp: [1972, 0.62], dc: 1990, img: 'img/penang.jpg', note: 'Intel built its first offshore assembly & test plant here in 1972; AMD, HP and others followed ("Silicon Island").' },
    { id: 'manila', name: 'Manila, Philippines', cc: 'PH', atp: [1974, 0.6], img: 'img/bonding.jpg', note: 'Assembly & test hub since the 1970s (Intel 1974, Texas Instruments 1979).' },
    { id: 'haifa', name: 'Haifa & Kiryat Gat, Israel', cc: 'IL', fab: [1985, 0.94], dc: 1974, img: 'img/designctr.jpg', note: 'Intel\'s first design center outside the US opened in Haifa in 1974 (it later designed the Pentium M); fabs from 1985.' },
    { id: 'kumamoto', name: 'Kumamoto, Japan', cc: 'JP', fab: [1975, 0.95], img: 'img/fab.jpg', note: 'Japan\'s "Silicon Island" Kyushu: NEC, Mitsubishi and Sony fabs; TSMC/JASM in 2024.' },
    { id: 'giheung', name: 'Giheung, South Korea', cc: 'KR', fab: [1983, 0.86], img: 'img/fab.jpg', note: 'Samsung\'s first memory fab (1983); Pyeongtaek became the world\'s largest fab site in 2017.' },
    { id: 'hsinchu', name: 'Hsinchu, Taiwan', cc: 'TW', fab: [1980, 0.84], atp: [1980, 0.7], dc: 1987, img: 'img/fab.jpg', note: 'Hsinchu Science Park opened in 1980; UMC (1980) and TSMC (1987) grew here.' },
    { id: 'bangalore', name: 'Bangalore, India', cc: 'IN', dc: 1985, img: 'img/designctr.jpg', note: 'Texas Instruments opened India\'s first chip design center here in 1985.' },
    { id: 'dublin', name: 'Leixlip (Dublin), Ireland', cc: 'IE', fab: [1990, 0.93], img: 'img/fab2.jpg', note: 'Intel Ireland\'s fabs opened in 1990, Europe\'s biggest private investment.' },
    { id: 'dresden', name: 'Dresden, Germany', cc: 'DE', fab: [1996, 0.92], dc: 1996, img: 'img/fab2.jpg', note: '"Silicon Saxony": Siemens/Infineon and AMD Fab 30 (1996), now GlobalFoundries.' },
    { id: 'shanghai', name: 'Shanghai, China', cc: 'CN', fab: [2000, 0.8], atp: [1995, 0.6], dc: 2005, img: 'img/fab.jpg', note: 'SMIC (2000) and many assembly plants; huge design talent pool.' },
    { id: 'chengdu', name: 'Chengdu, China', cc: 'CN', atp: [2005, 0.56], img: 'img/bonding.jpg', note: 'Intel Chengdu assembly & test opened in 2005.' },
    { id: 'hcmc', name: 'Ho Chi Minh City, Vietnam', cc: 'VN', atp: [2010, 0.54], img: 'img/bonding.jpg', note: 'Intel Products Vietnam (2010) is Intel\'s largest assembly & test site.' }
  ];
  SE.site = (id) => SE.SITES.find(s => s.id === id);
  SE.siteOpen = (s, kind) => { const v = s[kind]; if (!v) return false; const y = Array.isArray(v) ? v[0] : v; return yr() >= y || SE.S.mode === 'alt'; };
  SE.sitesFor = (kind) => SE.SITES.filter(s => SE.siteOpen(s, kind));

  /* ------------------------------------------------------------ lithography tool generations (REAL) */
  SE.TOOLS = [
    { id: 'contact', name: 'Contact & proximity aligners', maker: 'Kasper Instruments, Cobilt', from: 1960, defect: 1.0, txt: 'The mask touches the resist on the wafer. Cheap, but every contact scratches the mask and adds defects.' },
    { id: 'proj', name: 'Projection aligner (Micralign)', maker: 'Perkin-Elmer', from: 1973, defect: 0.85, txt: 'Mirrors project the mask image without touching the wafer: far fewer defects. It made the 1970s microprocessor boom affordable.' },
    { id: 'dsw', name: 'Wafer stepper (DSW 4800)', maker: 'GCA', from: 1978, defect: 0.74, txt: 'Exposes one die at a time and "steps" across the wafer, with a 10× reduction lens. Finer lines, better overlay.' },
    { id: 'iline', name: 'i-line steppers (365 nm)', maker: 'Nikon, Canon, ASML PAS 2500', from: 1985, defect: 0.64, txt: 'Mercury-lamp i-line light. Nikon and Canon took over the market from GCA in the 1980s; ASML was founded in 1984.' },
    { id: 'krf', name: 'KrF 248 nm DUV scanners', maker: 'ASML, Nikon, Canon', from: 1995, defect: 0.56, txt: 'Deep-ultraviolet excimer lasers and step-and-scan exposure for the 250-130 nm era.' },
    { id: 'arfi', name: 'ArF 193 nm immersion scanners', maker: 'ASML TWINSCAN, Nikon', from: 2006, defect: 0.49, txt: 'A film of water between lens and wafer bends light further (immersion), reaching 45 nm and, with multi-patterning, 7 nm.' },
    { id: 'euv', name: 'EUV scanners (13.5 nm)', maker: 'ASML NXE', from: 2019, defect: 0.43, txt: 'Extreme ultraviolet light from tin plasma, mirrors in vacuum. Only ASML makes them (about $150M each).' },
    { id: 'hna', name: 'High-NA EUV', maker: 'ASML EXE:5000', from: 2025, defect: 0.38, txt: 'Larger optics (NA 0.55) for 2 nm and below. Intel received the first in 2024 (about $380M each).' }
  ];
  // a fab with the newest tools of the year = x1.00 defects; older tools are worse (max x1.6). Research sets the base defect density.
  SE.toolDefect = (i) => Math.min(1.6, SE.TOOLS[i].defect / SE.TOOLS[SE.bestTool()].defect);
  SE.toolOpen = (t) => yr() >= t.from || SE.S.mode === 'alt';
  SE.bestTool = () => { let b = 0; SE.TOOLS.forEach((t, i) => { if (SE.toolOpen(t)) b = i; }); return b; };
  // other machines in every fab (display: counts and real vendors by era)
  SE.TOOL_CATS = [
    { id: 'litho', name: 'Lithography', perW: 70, img: 'img/stepper.jpg', who: () => SE.TOOLS[SE.bestTool()].maker },
    { id: 'etch', name: 'Etch', perW: 55, img: 'img/cleanroom.jpg', who: () => yr() < 1980 ? 'Wet benches (built in-house)' : yr() < 1995 ? 'Applied Materials, Lam Research (1980), Tegal' : 'Lam Research, Tokyo Electron, Applied Materials' },
    { id: 'dep', name: 'Deposition (CVD / PVD)', perW: 60, img: 'img/cleanroom.jpg', who: () => yr() < 1987 ? 'Applied Materials, Varian, Tylan' : 'Applied Materials (Precision 5000, 1987), Lam, Tokyo Electron, ASM' },
    { id: 'diff', name: 'Diffusion & oxidation furnaces', perW: 80, img: 'img/cleanroom.jpg', who: () => yr() < 1990 ? 'Thermco, BTU, Tylan' : 'Tokyo Electron, Kokusai Electric, ASM' },
    { id: 'implant', name: 'Ion implantation', perW: 110, img: 'img/implant.jpg', who: () => yr() < 1997 ? 'Varian, Eaton' : 'Applied Materials (Varian 2011), Axcelis' },
    { id: 'cmp', name: 'Chemical-mechanical polishing (CMP)', perW: 120, from: 1990, img: 'img/cleanroom.jpg', who: () => 'IBM-invented (1980s); Applied Materials, Ebara' },
    { id: 'metro', name: 'Inspection & metrology', perW: 90, img: 'img/prober.jpg', who: () => yr() < 1975 ? 'Optical microscopes (Leitz, Nikon)' : 'KLA (1975), Hitachi High-Tech, Nova' },
    { id: 'probe', name: 'Wafer probers & testers', perW: 100, img: 'img/prober.jpg', who: () => yr() < 1983 ? 'Electroglas, Teradyne' : 'Tokyo Electron, Tokyo Seimitsu, Teradyne, Advantest' }
  ];

  /* ------------------------------------------------------------ raw materials (REAL suppliers, SIM shares) */
  // area: which cost it is part of (wafer = fab cost per wafer, pack = package & test per chip); share of that cost
  SE.MATS = [
    { id: 'si', icon: '💿', name: 'Silicon wafers (polished blanks)', area: 'wafer', share: 0.16, img: 'img/wafer.jpg',
      sup: [['Monsanto / MEMC', 1959, 2008], ['Shin-Etsu Handotai', 1967], ['Wacker Siltronic', 1968], ['SK Siltron', 1983], ['SUMCO', 1999], ['GlobalWafers', 2011]],
      plant: { name: 'Crystal-growing & wafer plant', cost: 260000, fix: 3500, img: 'img/ingot.jpg', txt: 'Pull single-crystal ingots from molten silicon (Czochralski), slice them with wire saws and polish the wafers mirror-flat.' },
      txt: 'Every chip starts as a polished disc of ultra-pure single-crystal silicon. 2-inch wafers in 1971, 300 mm today.' },
    { id: 'poly', icon: '🔮', name: 'Polysilicon & quartz', area: 'wafer', share: 0.04, img: 'img/polysi.jpg',
      sup: [['Hemlock Semiconductor', 1961], ['Wacker Chemie', 1960], ['Tokuyama', 1960], ['GCL Technology', 2006]],
      plant: { name: 'Polysilicon refinery', cost: 320000, fix: 4500, img: 'img/quartz.jpg', txt: 'Turn quartz into 99.9999999% ("nine nines") pure polysilicon with the Siemens process.' },
      txt: 'Quartz sand is refined into hyper-pure polysilicon, the feedstock for crystal growing. Prices exploded in 2008 when solar panels competed for it.' },
    { id: 'chem', icon: '🧪', name: 'Photoresist & wet chemicals', area: 'wafer', share: 0.1, img: 'img/track.jpg',
      sup: [['Kodak (KTFR resist)', 1957, 1990], ['Shipley', 1960, 2009], ['Shin-Etsu Chemical', 1960], ['Tokyo Ohka (TOK)', 1968], ['JSR', 1979], ['DuPont', 1960]],
      plant: { name: 'Resist & chemicals plant', cost: 190000, fix: 3000, img: 'img/track.jpg', txt: 'Mix light-sensitive resists, developers, acids and solvents to semiconductor purity.' },
      txt: 'Light-sensitive resist is coated on the wafer before every lithography step; ultra-pure acids and solvents clean and etch it.' },
    { id: 'gas', icon: '🫧', name: 'Specialty gases (N₂, Ar, SiH₄, NF₃, neon)', area: 'wafer', share: 0.06, img: 'img/gas.jpg',
      sup: [['Air Products', 1960], ['Air Liquide', 1960], ['Linde / Praxair', 1960], ['Taiyo Nippon Sanso', 1960]],
      plant: { name: 'On-site gas plant (air separation)', cost: 130000, fix: 2400, img: 'img/gas.jpg', txt: 'Separate nitrogen, oxygen and argon from air next to the fab, and purify process gases.' },
      txt: 'Fabs use huge volumes of nitrogen and argon, plus toxic process gases. Neon for DUV lasers came largely from Ukraine until 2022.' },
    { id: 'gold', icon: '🪙', name: 'Gold bond wire', area: 'pack', share: 0.12, img: 'img/goldwire.jpg',
      sup: [['Tanaka Kikinzoku', 1960], ['Heraeus', 1960], ['Sumitomo Metal Mining', 1960]],
      plant: { name: 'Bond-wire drawing plant', cost: 95000, fix: 1800, img: 'img/goldwire.jpg', txt: 'Draw gold (later copper) into wire thinner than a hair (25 µm) for bonding dies to their packages.' },
      txt: 'Hair-thin gold wires connect each pad on the die to the package leads. Gold prices make this cost swing.' },
    { id: 'sub', icon: '🟫', name: 'Lead frames, ceramic packages & substrates', area: 'pack', share: 0.2, img: 'img/bonding.jpg',
      sup: [['Kyocera (ceramic)', 1959], ['Shinko Electric', 1960], ['Ibiden (substrates)', 1960], ['Unimicron', 1990]],
      plant: { name: 'Package & substrate plant', cost: 160000, fix: 2800, img: 'img/bonding.jpg', txt: 'Make ceramic DIPs and stamped lead frames, later multilayer organic (ABF) substrates for flip-chip.' },
      txt: 'The package carries the die: ceramic DIPs in 1971, plastic packages, then fine-line organic substrates. ABF substrates ran short in 2021.' }
  ];
  SE.mat = (id) => SE.MATS.find(m => m.id === id);
  // real price shocks: [material, from, to, level, news]
  SE.MAT_EVENTS = [
    ['chem', 1973.8, 1975.2, 1.28, 'OIL CRISIS: petrochemical-based resists and solvents jump in price.'],
    ['gas', 1973.8, 1975.2, 1.25, 'OIL CRISIS: industrial gas prices rise with energy costs.'],
    ['gold', 1974.0, 1975.5, 1.35, 'Gold prices climb after the US lets citizens own gold again (31 Dec 1974).'],
    ['gold', 1979.6, 1981.2, 2.1, 'GOLD SPIKE: gold hits $850 an ounce (Jan 1980). Bond wire costs soar; the industry starts testing copper and aluminium wire.'],
    ['si', 1984.6, 1985.8, 0.8, 'CHIP RECESSION: wafer makers cut prices as the 1985 memory crash empties fabs.'],
    ['si', 2000.0, 2000.9, 1.2, 'DOT-COM BOOM: wafer demand outruns supply.'],
    ['poly', 2006.0, 2009.2, 2.2, 'POLYSILICON SHORTAGE: the solar boom drives polysilicon from $30 to over $400 per kg (2008).'],
    ['si', 2006.5, 2009.0, 1.25, 'Wafer prices rise with the polysilicon shortage.'],
    ['gold', 2008.8, 2013.3, 1.7, 'Gold climbs to $1,900 (2011): chip makers switch bond wire from gold to copper.'],
    ['chem', 2019.5, 2020.3, 1.25, 'Japan restricts exports of photoresist and hydrogen fluoride to South Korea (July 2019).'],
    ['si', 2021.0, 2023.0, 1.3, 'GLOBAL CHIP SHORTAGE: every fab runs flat out; wafer prices rise.'],
    ['sub', 2021.0, 2022.9, 1.45, 'ABF SUBSTRATE SHORTAGE: package substrates for CPUs and GPUs are sold out.'],
    ['poly', 2021.0, 2022.6, 1.6, 'Polysilicon prices triple on power cuts in China and solar demand.'],
    ['gas', 2022.15, 2023.2, 2.3, 'NEON SHOCK: the war in Ukraine cuts about half of the world\'s neon supply for DUV lasers.'],
    ['gold', 2020.2, 2030, 1.8, 'Gold reaches new records (2020-2025).']
  ];
  const matTarget = (id) => { let t = 1; SE.MAT_EVENTS.forEach(e => { if (e[0] === id && yr() >= e[1] && yr() < e[2]) t *= e[3]; }); return t; };
  SE.plantCap = (lvl) => lvl ? 40000 * infl() * Math.pow(1.6, lvl - 1) : 0;   // $ of material per month a plant can supply
  SE.plantCost = (m, lvl) => Math.round(m.plant.cost * infl() * Math.pow(1.7, (lvl || 1) - 1) * (SE.subs && SE.subs().some(s => s.seg === 'equipment') ? 0.85 : 1) / 1000) * 1000;
  SE.plantFix = (m, lvl) => m.plant.fix * infl() * Math.pow(lvl, 0.85);

  /* ------------------------------------------------------------ capacities & costs */
  const areaF = () => Math.pow((SE.S.fab.waferCm2 || SE.MARKET.waferAreaCm2) / SE.MARKET.waferAreaCm2, 1.1);
  SE.fabCapAt = (y) => Math.round(100 * Math.pow(1.09, Math.max(0, y - 1971)) / 10) * 10;
  SE.fabCapNow = () => SE.fabCapAt(yr());          // wafer starts / month in a new fab (SIM)
  SE.atpCapAt = (y) => Math.round(5000 * Math.pow(1.15, Math.max(0, y - 1971)) / 100) * 100;
  SE.atpCapNow = () => SE.atpCapAt(yr());       // chips / month in a new assembly plant (SIM)
  SE.fabBuildCost = (cap) => Math.round((cap || SE.fabCapNow()) * 1200 * areaF() * infl() * (1 + SE.bestTool() * 0.1) / 1000) * 1000;
  SE.atpBuildCost = (cap) => Math.round((cap || SE.atpCapNow()) * 12 * infl() / 1000) * 1000;
  SE.retoolCost = (f, ti) => Math.round(f.cap * 900 * areaF() * infl() * Math.sqrt(ti + 1) * (SE.subs && SE.subs().some(s => s.seg === 'equipment') ? 0.75 : 1) / 1000) * 1000;
  SE.outsourceMult = () => (SE.subs && SE.subs().some(s => s.seg === 'packaging') ? 1.12 : 1.3);

  /* ------------------------------------------------------------ state */
  const blank = () => ({ fabs: [], atps: [], dcs: [], plants: {}, idx: {}, need: {}, brand: 0, cumRev: 0, units: 0, starts: 0, ev: {}, hist: [], n: { fab: 0, atp: 0, dc: 0 } });
  SE.ops = function () {
    const S = SE.S; if (S.ops) return S.ops;
    const o = S.ops = blank();
    SE.MATS.forEach(m => { o.idx[m.id] = 1; o.need[m.id] = 0; o.plants[m.id] = 0; });
    o.cumRev = (S.hist || []).reduce((a, h) => a + (h.rev || 0), 0);
    o.brand = clamp(10 + 11 * Math.log10(1 + o.cumRev / 1e4), 5, 70);
    const last = (S.hist || [])[S.hist.length - 1] || {};
    o.units = (last.units || 0) + SE.prods().reduce((a, p) => a + ((p.hist[p.hist.length - 1] || {}).units || 0), 0);
    migrate(o);
    syncDcs(true); bump();
    return o;
  };
  // spread an existing company's capacity over fabs/plants opened through its history (each sized for its year, newest first)
  function migrate(o) {
    const S = SE.S, now = yr(), need = SE.wafersNeeded(), toolAt = (y) => { let b = 0; SE.TOOLS.forEach((t, i) => { if (y >= t.from) b = i; }); return b; };
    const fabSites = ['sc', 'hillsboro', 'chandler', 'austin', 'dublin', 'haifa'], atpSites = ['sc', 'penang', 'manila', 'singapore', 'chengdu', 'hcmc'];
    const plan = (needed, capAt, sites, kind, max) => { const out = [], step = needed / capAt(now) > 5 ? 1 : 3; let left = needed, y = now; while (left > 0 && out.length < max) { const c = capAt(y); out.push({ y, c }); left -= c; y = Math.max(1971, y - step); } if (!out.length) out.push({ y: 1971, c: capAt(1971) }); if (left > 0) { const k = needed / (needed - left); out.forEach(p => { p.c *= k; }); } return out.reverse().map((p, i) => { const open = sites.map(SE.site).filter(s => s && s[kind] && (Array.isArray(s[kind]) ? s[kind][0] : s[kind]) <= p.y); return { ...p, site: (open[i % open.length] || SE.site('sc')).id }; }); };
    plan(need, SE.fabCapAt, fabSites, 'fab', 16).forEach((p, i) => { o.fabs.push({ id: 'F' + (i + 1), name: 'Fab ' + (i + 1), site: p.site, cap: Math.ceil(p.c / 10) * 10, built: Math.max(0, SE.dayOf(Math.floor(p.y) + '-06-01')), tool: toolAt(p.y) }); o.n.fab = i + 1; });
    if (S.day < 400) { o.fabs[0].built = 0; o.fabs[0].tool = 0; }
    plan(Math.ceil(o.units * 1.1), SE.atpCapAt, atpSites, 'atp', 16).forEach((p, i) => { o.atps.push({ id: 'A' + (i + 1), name: 'Assembly & Test ' + (i + 1), site: i === 0 ? 'sc' : p.site, cap: Math.ceil(p.c / 100) * 100, built: Math.max(0, SE.dayOf(Math.floor(p.y) + '-06-01')) }); o.n.atp = i + 1; });
  }
  SE.wafersNeeded = () => (SE.S.wafers || 0) + SE.prods().reduce((a, p) => a + (p.wafers || 0), 0);
  const nm = (o, kind, base) => { o.n[kind] = (o.n[kind] || 0) + 1; return base + ' ' + o.n[kind]; };

  // keep enough fab shells for all wafer starts: expansions you pay for land in existing fabs; a new fab opens when they are full
  function syncFabs(o) {
    const need = SE.wafersNeeded(); let cap = o.fabs.reduce((a, f) => a + f.cap, 0), guard = 0;
    while (cap < need && guard++ < 40) {
      const us = ['sc', 'hillsboro', 'chandler', 'austin'].map(SE.site).filter(s => SE.siteOpen(s, 'fab')), site = us[o.fabs.length % us.length] || SE.site('sc');
      const c = Math.max(SE.fabCapNow(), Math.ceil((need - cap) / 10) * 10), f = { id: 'F' + (o.n.fab + 1), name: nm(o, 'fab', 'Fab'), site: site.id, cap: c, built: SE.S.day, tool: SE.bestTool() };
      o.fabs.push(f); cap += c; bump();
      SE.news('NEW FAB: ' + f.name + ' opened in ' + site.name + ' (' + c.toLocaleString() + ' wafers a month, ' + SE.TOOLS[f.tool].name + ') because your wafer starts outgrew the old fabs.', 'good');
    }
  }
  function syncDcs(quiet) {
    const o = SE.S.ops, eng = SE.S.engineers || 0, want = 1 + Math.ceil(Math.max(0, eng - 30) / 40);
    const order = ['sc', 'haifa', 'austin', 'bangalore', 'hsinchu', 'dresden', 'penang', 'shanghai', 'hillsboro'];
    while (o.dcs.length < want) {
      const used = o.dcs.map(d => d.site), s = order.map(SE.site).find(x => x && SE.siteOpen(x, 'dc') && !used.includes(x.id)) || SE.site('sc');
      const d = { id: 'D' + (o.n.dc + 1), name: o.dcs.length ? nm(o, 'dc', 'Design Center') : (o.n.dc++, 'HQ Research Lab'), site: s.id, built: SE.S.day };
      o.dcs.push(d); if (!quiet) SE.news('NEW DESIGN CENTER: ' + d.name + ' opened in ' + s.name + ' for your growing engineering team.', 'good');
    }
  }
  SE.dcStaff = () => { const o = SE.ops(), eng = SE.S.engineers || 0; return o.dcs.map((d, i) => i === 0 ? Math.min(eng, 30) : Math.max(0, Math.min(40, eng - 30 - (i - 1) * 40))); };

  /* ------------------------------------------------------------ loads and cost mixes (cached per day) */
  function compute() {
    const S = SE.S, o = SE.ops();
    if (cache && cache.day === S.day && cache.ver === ver) return cache;
    const need = SE.wafersNeeded(), fl = {}; let left = need, wsum = 0, dsum = 0, used = 0;
    o.fabs.slice().sort((a, b) => SE.site(a.site).fab[1] * SE.toolDefect(a.tool) - SE.site(b.site).fab[1] * SE.toolDefect(b.tool)).forEach(f => { const l = Math.min(f.cap, Math.max(0, left)); fl[f.id] = l; left -= l; used += l; wsum += l * SE.site(f.site).fab[1]; dsum += l * SE.toolDefect(f.tool); });
    const fabMix = used ? wsum / used : SE.site(o.fabs[0].site).fab[1], defMix = used ? dsum / used : SE.toolDefect(o.fabs[0].tool);
    const U = o.units, al = {}; let ul = U, own = 0, asum = 0;
    o.atps.slice().sort((a, b) => SE.site(a.site).atp[1] - SE.site(b.site).atp[1]).forEach(a => { const l = Math.min(a.cap, Math.max(0, ul)); al[a.id] = l; ul -= l; own += l; asum += l * SE.site(a.site).atp[1]; });
    const out = Math.max(0, U - own), packSite = U > 0 ? (asum + out * SE.outsourceMult()) / U : 1;
    const mat = { wafer: 1, pack: 1 }, cover = {};
    SE.MATS.forEach(m => { const c = o.need[m.id] > 0 ? Math.min(1, SE.plantCap(o.plants[m.id]) / o.need[m.id]) : (o.plants[m.id] ? 1 : 0); cover[m.id] = c; mat[m.area] -= m.share * (1 - o.idx[m.id] * (1 - 0.35 * c)); });
    cache = { day: S.day, ver, fl, al, fabMix, defMix, packSite, out, own, U, mat, cover, brandMult: 0.9 + o.brand / 500 };
    return cache;
  }
  SE.opsState = compute;
  SE.opsMult = function (k) {
    if (!SE.S || !SE.S.fab) return 1; const c = compute();
    if (k === 'wafer') return c.fabMix * c.mat.wafer;
    if (k === 'pack') return c.packSite * c.mat.pack;
    if (k === 'defect') return c.defMix;
    if (k === 'demand') return c.brandMult;
    return 1;
  };
  const baseSyn = SE.synMult;
  SE.synMult = (k) => (baseSyn ? baseSyn(k) : 1) * SE.opsMult(k);
  const baseAppeal = SE.prodAppeal;
  SE.prodAppeal = (p, price) => baseAppeal(p, price) * (SE.S.ops ? compute().brandMult : 1);

  /* ------------------------------------------------------------ actions */
  SE.buildFab = function (siteId) {
    const S = SE.S, o = SE.ops(), s = SE.site(siteId); if (!s || !SE.siteOpen(s, 'fab')) return 'You cannot build a fab there yet.';
    const cap = SE.fabCapNow(), cost = SE.fabBuildCost(cap); if (S.cash < cost) return 'A new fab costs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost;
    const f = { id: 'F' + (o.n.fab + 1), name: nm(o, 'fab', 'Fab'), site: s.id, cap, built: S.day, tool: SE.bestTool() }; o.fabs.push(f); bump();
    SE.logUp && SE.logUp('ops:fab', 'Built ' + f.name + ' in ' + s.name + ' (' + cap + ' wafers/month)', 'up');
    SE.news('NEW FAB: ' + f.name + ' in ' + s.name + ': ' + cap.toLocaleString() + ' wafer starts a month with ' + SE.TOOLS[f.tool].name + ' (' + fmt$(cost) + ').', 'good'); return '';
  };
  SE.buildAtp = function (siteId) {
    const S = SE.S, o = SE.ops(), s = SE.site(siteId); if (!s || !SE.siteOpen(s, 'atp')) return 'You cannot build an assembly plant there yet.';
    const cap = SE.atpCapNow(), cost = SE.atpBuildCost(cap); if (S.cash < cost) return 'A new assembly & test plant costs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost;
    const a = { id: 'A' + (o.n.atp + 1), name: nm(o, 'atp', 'Assembly & Test'), site: s.id, cap, built: S.day }; o.atps.push(a); bump();
    SE.logUp && SE.logUp('ops:atp', 'Built ' + a.name + ' in ' + s.name, 'up');
    SE.news('NEW PLANT: ' + a.name + ' opened in ' + s.name + ': packages and tests ' + cap.toLocaleString() + ' chips a month (' + fmt$(cost) + ').', 'good'); return '';
  };
  SE.expandAtp = function (id) {
    const S = SE.S, a = SE.ops().atps.find(x => x.id === id); if (!a) return 'Not found.';
    const add = Math.max(SE.atpCapNow() / 2, a.cap * 0.5), cost = SE.atpBuildCost(add) * 0.8; if (S.cash < cost) return 'Needs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost; a.cap = Math.round((a.cap + add) / 100) * 100; bump(); return '';
  };
  SE.retool = function (id, ti) {
    const S = SE.S, f = SE.ops().fabs.find(x => x.id === id), t = SE.TOOLS[ti]; if (!f || !t) return 'Not found.';
    if (!SE.toolOpen(t)) return t.name + ' only exists from ' + t.from + '.'; if (ti <= f.tool) return f.name + ' already has that or better.';
    const cost = SE.retoolCost(f, ti); if (S.cash < cost) return 'Retooling costs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost; const old = SE.TOOLS[f.tool].name; f.tool = ti; bump();
    SE.logUp && SE.logUp('ops:fab', f.name + ': ' + old + ' → ' + t.name, 'up');
    SE.news(f.name + ' retooled with ' + t.name + ' from ' + t.maker + ' (' + fmt$(cost) + '): fewer defects, higher yield.', 'good'); return '';
  };
  SE.buildPlant = function (mid) {
    const S = SE.S, o = SE.ops(), m = SE.mat(mid); if (!m) return 'Not found.'; const lvl = o.plants[mid] || 0; if (lvl >= 8) return 'Already at the top level.';
    const cost = SE.plantCost(m, lvl + 1); if (S.cash < cost) return (lvl ? 'Expanding' : 'Building') + ' the ' + m.plant.name.toLowerCase() + ' costs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost; o.plants[mid] = lvl + 1; bump();
    SE.logUp && SE.logUp('ops:mat', (lvl ? 'Expanded ' : 'Built ') + m.plant.name + ' (level ' + (lvl + 1) + ')', 'up');
    SE.news((lvl ? 'EXPANSION: ' : 'BACKWARD INTEGRATION: ') + S.company + (lvl ? ' expanded its ' : ' now makes its own ') + (lvl ? m.plant.name.toLowerCase() + ' to level ' + (lvl + 1) : m.name.toLowerCase() + ' (' + m.plant.name + ')') + ' for ' + fmt$(cost) + '.', 'good'); return '';
  };
  SE.renameFac = function (id, name) { const o = SE.ops(), f = o.fabs.concat(o.atps, o.dcs).find(x => x.id === id); if (f && name && name.trim()) f.name = name.trim().slice(0, 32); };

  /* ------------------------------------------------------------ plant economics (also used by advice) */
  SE.plantGain = function (mid, lvl) {   // monthly gain of running a plant at level lvl (vs buying everything)
    const o = SE.ops(), m = SE.mat(mid), need = o.need[mid] || 0, idx = o.idx[mid], cap = SE.plantCap(lvl); if (!lvl) return 0;
    const covered = Math.min(need, cap), surplus = Math.max(0, cap - need) * 0.6;   // can sell 60% of spare output
    return covered * idx * 0.35 + surplus * idx * 0.25 - SE.plantFix(m, lvl);
  };

  /* ------------------------------------------------------------ monthly */
  function opsMonth() {
    const S = SE.S, o = SE.ops(), last = S.hist[S.hist.length - 1] || {};
    const pu = SE.prods().reduce((a, p) => a + ((p.hist[p.hist.length - 1] || {}).units || 0), 0);
    o.units = (last.units || 0) + pu;
    o.starts = Math.ceil((last.units || 0) / SE.goodDies(S.cpu)) + SE.prods().reduce((a, p) => a + Math.ceil(((p.hist[p.hist.length - 1] || {}).units || 0) / SE.goodDies(p.d)), 0);
    const baseWafer = SE.MARKET.waferCost * (S.fab.waferCostMult || 1), basePack = SE.MARKET.packTest;
    const packUnits = (last.units || 0) + SE.prods().reduce((a, p) => a + ((p.hist[p.hist.length - 1] || {}).units || 0) * SE.ptype(p.type).pack, 0);
    let plantNet = 0, plantRev = 0;
    SE.MATS.forEach(m => {
      // market price moves toward its (historical) target with some noise
      const tg = matTarget(m.id); o.idx[m.id] = clamp(o.idx[m.id] + (tg - o.idx[m.id]) * 0.3 + (SE.rnd() - 0.5) * 0.04, 0.5, 3.5);
      o.need[m.id] = (m.area === 'wafer' ? o.starts * baseWafer : packUnits * basePack) * m.share * o.idx[m.id];
      const lvl = o.plants[m.id]; if (!lvl) return;
      const fix = SE.plantFix(m, lvl), surplus = Math.max(0, SE.plantCap(lvl) - o.need[m.id]) * 0.6, sales = surplus * o.idx[m.id], cost = sales * 0.75 + fix;
      plantRev += sales; plantNet += sales - cost; S.cash += sales - cost; S.month.rev += sales; S.month.cogs += sales * 0.75; S.month.exp += fix;
    });
    SE.MAT_EVENTS.forEach((e, i) => { if (yr() >= e[1] && yr() < e[2] && !o.ev[i]) { o.ev[i] = 1; if (S.day > 40) SE.news('MATERIALS: ' + e[4], e[3] > 1 ? 'warn' : 'good'); } });
    const upkeep = o.atps.reduce((a, x, i) => a + (i ? x.cap * 0.08 * infl() : 0), 0);
    S.cash -= upkeep; S.month.exp += upkeep;
    o.cumRev += last.rev || 0;
    const target = clamp((5 + 9 * Math.log10(1 + o.cumRev / 1e5)) * (0.85 + 0.15 * (SE.marketingMult ? SE.marketingMult() : 1)) + 20 * (last.share || 0), 5, 99);
    o.brand = clamp(o.brand + (target - o.brand) * 0.06, 1, 99);
    syncFabs(o); syncDcs(false); bump();
    const c = compute();
    o.hist.push({ d: S.day, brand: o.brand, out: c.out, units: o.units, starts: o.starts, plantRev, plantNet, idx: Object.assign({}, o.idx) });
    if (o.hist.length > 120) o.hist.shift();
    if (c.U > 0 && c.out / c.U > 0.3 && !(o.warnOut > S.day - 365)) { o.warnOut = S.day; SE.news('Your assembly plants are full: ' + Math.round(c.out / c.U * 100) + '% of chips are packaged by contractors at +' + Math.round((SE.outsourceMult() - 1) * 100) + '%. Build an assembly & test plant (Industry → Manufacturing).', 'warn'); }
  }
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { if (prevAfter) prevAfter(); opsMonth(); };
  // expansions and launches add wafer starts: open fab shells right away
  ['upgrade', 'prodExpand', 'prodLaunch'].forEach(fn => { const f0 = SE[fn]; SE[fn] = function () { const r = f0.apply(this, arguments); if (SE.S && SE.S.ops) { syncFabs(SE.S.ops); bump(); } return r; }; });

  /* ------------------------------------------------------------ brands and rivals for ratings (REAL names, SIM numbers) */
  SE.BRAND = { Intel: 82, AMD: 64, NVIDIA: 84, Apple: 92, Qualcomm: 74, Motorola: 70, 'Texas Instruments': 72, TI: 72, Zilog: 52, 'MOS Technology': 45, IBM: 85, Samsung: 80, MediaTek: 58, Google: 85, Sun: 70, DEC: 66, MIPS: 55, HP: 72, 'ATI / AMD': 66, '3dfx': 60, Matrox: 52, S3: 40, Cyrix: 42, Microchip: 60, Atmel: 52, NXP: 62, STMicroelectronics: 60, Renesas: 58, Amazon: 70, Ampere: 45, HiSilicon: 55, Transmeta: 35, 'VIA / Centaur': 35, 'IBM / Motorola': 70, National: 55, Fairchild: 55, RCA: 55, NEC: 62, Hitachi: 60, Toshiba: 60, Rockwell: 45, Signetics: 40, Mostek: 48 };
  SE.RIV = {
    mcu: [['Intel', 'MCS-48 / 8051', 1976, 1995, 1.0], ['Texas Instruments', 'TMS1000 → MSP430', 1974, 2100, 0.9], ['Motorola', '6801 / 68HC11', 1978, 2004, 0.95], ['Microchip', 'PIC', 1989, 2100, 0.95], ['Atmel', 'AVR', 1996, 2016, 0.95], ['NXP', 'LPC / Kinetis (Arm)', 2006, 2100, 1.0], ['STMicroelectronics', 'STM32 (Arm)', 2007, 2100, 1.05], ['Renesas', 'RX / RA', 2003, 2100, 0.95]],
    pc: [['Intel', '8088 → 386 → Pentium → Core', 1978, 2100, 1.05], ['AMD', 'Am386 → Athlon → Ryzen', 1982, 2100, 0.95], ['Motorola', '68000 family (Mac, Amiga)', 1979, 1994, 0.9], ['Cyrix', '6x86', 1992, 1999, 0.8], ['IBM / Motorola', 'PowerPC (Mac)', 1994, 2006, 0.97], ['VIA / Centaur', 'C3 / Nano', 1999, 2012, 0.6], ['Apple', 'M-series (Mac)', 2020, 2100, 1.12], ['Qualcomm', 'Snapdragon X', 2024, 2100, 0.95]],
    work: [['Motorola', '68020 / 68030', 1984, 1993, 0.9], ['MIPS', 'R2000 → R10000', 1985, 1999, 0.95], ['Sun', 'SPARC / UltraSPARC', 1987, 2010, 0.97], ['HP', 'PA-RISC', 1986, 2008, 0.95], ['IBM', 'POWER', 1990, 2100, 1.05], ['DEC', 'Alpha', 1992, 2001, 1.1], ['Intel', 'Xeon', 1998, 2100, 1.0], ['AMD', 'Opteron → EPYC', 2003, 2100, 1.0]],
    laptop: [['Intel', 'Pentium M → Core Ultra', 1995, 2100, 1.05], ['AMD', 'Turion → Ryzen Mobile', 2004, 2100, 0.95], ['Transmeta', 'Crusoe / Efficeon', 2000, 2005, 0.6], ['Apple', 'M-series', 2020, 2100, 1.15], ['Qualcomm', 'Snapdragon X', 2024, 2100, 1.0]],
    gpu: [['S3', 'ViRGE / Savage', 1995, 2003, 0.6], ['Matrox', 'Millennium / G400', 1994, 2005, 0.8], ['3dfx', 'Voodoo', 1996, 2000, 1.0], ['ATI / AMD', 'Rage → Radeon', 1996, 2100, 0.95], ['NVIDIA', 'RIVA → GeForce → RTX', 1997, 2100, 1.05], ['Intel', 'Arc', 2022, 2100, 0.8]],
    dc: [['Intel', 'Xeon', 2005, 2100, 1.0], ['AMD', 'Opteron → EPYC', 2005, 2100, 1.05], ['Amazon', 'Graviton (Arm)', 2018, 2100, 0.9], ['Ampere', 'Altra', 2020, 2100, 0.85], ['NVIDIA', 'Grace', 2023, 2100, 1.0]],
    phone: [['Texas Instruments', 'OMAP', 2007, 2012, 0.8], ['Qualcomm', 'Snapdragon', 2007, 2100, 1.0], ['MediaTek', 'Helio / Dimensity', 2007, 2100, 0.85], ['Samsung', 'Exynos', 2010, 2100, 0.9], ['Apple', 'A-series', 2010, 2100, 1.15], ['HiSilicon', 'Kirin', 2012, 2100, 0.9]],
    tpu: [['NVIDIA', 'V100 → H100 → Blackwell', 2016, 2100, 1.15], ['Google', 'TPU (in-house)', 2016, 2100, 1.0], ['AMD', 'Instinct', 2018, 2100, 0.9], ['Intel', 'Habana Gaudi', 2019, 2100, 0.75], ['Amazon', 'Trainium', 2021, 2100, 0.8]]
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
  const brandOf = (maker) => SE.BRAND[maker] != null ? SE.BRAND[maker] : 50;
  SE.myBrand = () => SE.ops().brand;

  SE.ratingMarkets = function () {
    const out = [{ id: 'main', icon: '🧩', name: 'Chipsets: ' + SE.S.cpu.name + ' market' }];
    SE.PTYPES.forEach(t => { if (SE.prods().some(p => p.type === t.id) || SE.ptypeOpen(t) || yr() >= t.from) out.push({ id: 'p:' + t.id, icon: t.icon, name: t.name }); });
    SE.SEGMENTS.forEach(s => { if (SE.subs().some(x => x.seg === s.id) || SE.segOpen(s)) out.push({ id: 's:' + s.id, icon: s.icon, name: s.name }); });
    return out;
  };
  function finish(rows) {
    const maxQ = Math.max(1, ...rows.map(r => r.q)), prices = rows.filter(r => r.price > 0), avgP = prices.length ? prices.reduce((a, r) => a + r.price, 0) / prices.length : 1;
    rows.forEach(r => { r.quality = clamp(Math.round(100 * r.q / maxQ), 1, 100); r.priceR = r.price > 0 ? clamp(Math.round(50 * avgP / r.price), 1, 100) : 50; r.brand = Math.round(r.brand); r.overall = Math.round(r.quality * 0.45 + r.brand * 0.25 + r.priceR * 0.3); });
    return rows.sort((a, b) => b.share - a.share);
  }
  SE.ratings = function (mid) {
    const S = SE.S, my = SE.ops().brand;
    if (mid === 'main') {
      return finish(SE.marketShares().map(x => ({ name: x.name, maker: x.me ? S.company : x.maker, me: !!x.me, q: x.score, price: x.price, share: x.share, brand: x.me ? my : brandOf(x.maker) })));
    }
    if (mid.startsWith('p:')) {
      const t = SE.ptype(mid.slice(2)), p = SE.prods().find(x => x.type === t.id), top = SE.rivalTop(t.id), rows = [];
      let riv = (SE.RIV[t.id] || []).filter(r => yr() >= r[2] && yr() < r[3]);
      if (!riv.length) riv = [['Other chip makers', t.name + 's', 0, 9999, 0.85]];
      const myShare = p ? p.share || 0 : 0, w = riv.map(r => Math.pow(r[4], 1.3) * brandOf(r[0]) / 60), ws = w.reduce((a, x) => a + x, 0);
      if (p) rows.push({ name: p.name, maker: S.company, me: true, q: p.d.score, price: p.price, share: myShare, brand: my, pid: p.id });
      riv.forEach((r, i) => rows.push({ name: r[1], maker: r[0], q: top * r[4] * (0.97 + hash(r[0] + t.id) * 0.06), price: t.price * (0.75 + 0.5 * r[4] * (brandOf(r[0]) / 70)), share: (1 - myShare) * w[i] / ws, brand: brandOf(r[0]) }));
      return finish(rows);
    }
    const s = SE.seg(mid.slice(2)), mine = SE.subs().filter(x => x.seg === s.id), rows = [];
    let riv = [...s.real.matchAll(/([^,(]+?)\s*\((\d{4})\)/g)].map(m => [m[1].trim(), +m[2]]).filter(r => r[1] <= yr());
    s.real.split(',').map(x => x.trim()).filter(x => !/\(\d{4}\)/.test(x)).forEach(x => riv.push([x, 0]));
    if (!riv.length) riv = [['Established makers', 0]];
    const myShare = mine.reduce((a, x) => a + x.share, 0), w = riv.map(r => 0.6 + hash(r[0]) + (r[1] && r[1] < 1980 ? 0.4 : 0)), ws = w.reduce((a, x) => a + x, 0);
    mine.forEach(x => rows.push({ name: x.name, maker: S.company, me: true, q: x.quality, price: SE.SUB_PRICE[x.price].price, share: x.share, brand: my * 0.8, sub: x.id }));
    riv.forEach((r, i) => rows.push({ name: r[0], maker: r[0], q: 45 + hash(r[0] + s.id) * 45, price: 0.9 + hash(r[0]) * 0.3, share: (1 - myShare) * w[i] / ws, brand: brandOf(r[0]) || 55 }));
    return finish(rows);
  };
  // the product's own ratings (for the Products page and its side panel)
  SE.prodRating = function (p) { const rows = SE.ratings('p:' + p.type), me = rows.find(r => r.me); return { me, rows, rank: rows.indexOf(me) + 1 }; };

  /* ------------------------------------------------------------ advice: plants, retooling, backward integration */
  function costNow() {   // monthly production cost at current volumes
    const S = SE.S, last = S.hist[S.hist.length - 1] || {};
    return (last.units || 0) * SE.unitCost() + SE.prods().reduce((a, p) => a + ((p.hist[p.hist.length - 1] || {}).units || 0) * SE.prodUnitCost(p), 0);
  }
  function opsAdvice() {
    const S = SE.S, out = []; if (!S.ops || !S.hist.length) return out;
    const o = S.ops, c = compute(), reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 3;
    // 1) assembly & test: stop paying contractors
    if (c.U > 0 && c.out / c.U > 0.15) {
      const s = SE.sitesFor('atp').sort((a, b) => a.atp[1] - b.atp[1])[0], cap = SE.atpCapNow(), cost = SE.atpBuildCost(cap);
      const perChip = SE.packCost() / Math.max(0.01, c.packSite), save = Math.min(cap, c.out) * perChip * (SE.outsourceMult() - s.atp[1]) * c.mat.pack;
      if (save > 0) out.push({ role: 'ceo', pri: 77, title: 'Build an assembly & test plant in ' + s.name, reason: Math.round(c.out).toLocaleString() + ' chips a month (' + Math.round(c.out / c.U * 100) + '%) are packaged by contractors at +' + Math.round((SE.outsourceMult() - 1) * 100) + '%. A plant there saves about ' + fmt$(save) + ' a month: payback ' + Math.max(1, Math.round(cost / save)) + ' months.', cost, act: { t: 'opsBuild', kind: 'atp', site: s.id }, pay: cost / save });
    }
    // 2) retool the busiest fab with older tools
    const bt = SE.bestTool(), f = o.fabs.filter(x => x.tool < bt && (c.fl[x.id] || 0) > 0).sort((a, b) => (c.fl[b.id] || 0) - (c.fl[a.id] || 0))[0];
    if (f) {
      const before = costNow(), keep = f.tool; f.tool = bt; bump(); const after = costNow(); f.tool = keep; bump();
      const save = before - after, cost = SE.retoolCost(f, bt);
      if (save > 0 && cost / save < 48) out.push({ role: 'cto', pri: 73, title: 'Retool ' + f.name + ' with ' + SE.TOOLS[bt].name, reason: f.name + ' still runs ' + SE.TOOLS[keep].name + '. ' + SE.TOOLS[bt].maker + ' tools cut defects, so more good dies per wafer: about ' + fmt$(save) + ' a month cheaper. Payback ' + Math.max(1, Math.round(cost / save)) + ' months.', cost, act: { t: 'opsRetool', id: f.id, tool: bt }, pay: cost / save });
    }
    // 3) a fab in a cheaper country takes load from expensive fabs
    const cheap = SE.sitesFor('fab').sort((a, b) => a.fab[1] - b.fab[1])[0], need = SE.wafersNeeded();
    if (cheap && c.fabMix - cheap.fab[1] > 0.06 && need > 0) {
      const cap = SE.fabCapNow(), cost = SE.fabBuildCost(cap), base = SE.waferCost() / Math.max(0.01, c.fabMix), moved = Math.min(cap, (o.starts || need));
      const save = moved * base * (c.fabMix - cheap.fab[1]);
      if (save > 0 && cost / save < 60) out.push({ role: 'ceo', pri: 71, title: 'Build a fab in ' + cheap.name, reason: 'Wafers there cost about ' + Math.round((1 - cheap.fab[1] / c.fabMix) * 100) + '% less than your fab average. Moving ' + moved.toLocaleString() + ' wafer starts saves about ' + fmt$(save) + ' a month: payback ' + Math.max(1, Math.round(cost / save)) + ' months.', cost, act: { t: 'opsBuild', kind: 'fab', site: cheap.id }, pay: cost / save });
    }
    // 4) backward integration into raw materials
    SE.MATS.forEach(m => {
      const lvl = o.plants[m.id] || 0; if (lvl >= 8 || !(o.need[m.id] > 0)) return;
      const gain = SE.plantGain(m.id, lvl + 1) - SE.plantGain(m.id, lvl), cost = SE.plantCost(m, lvl + 1);
      if (gain > 0 && cost / gain < 40) out.push({ role: 'ceo', pri: lvl ? 64 : 69, title: (lvl ? 'Expand the ' : 'Backward integration: build a ') + m.plant.name.toLowerCase(), reason: 'You buy about ' + fmt$(o.need[m.id]) + ' a month of ' + m.name.toLowerCase() + ' (price index ' + o.idx[m.id].toFixed(2) + '). Making it yourself saves the supplier\'s margin' + (SE.plantCap(lvl + 1) > o.need[m.id] ? ' and the spare output is sold to other chip makers' : '') + ': about ' + fmt$(gain) + ' a month more profit. Payback ' + Math.max(1, Math.round(cost / gain)) + ' months.', cost, act: { t: 'opsMat', id: m.id }, pay: cost / gain });
    });
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = (!a.cost || a.cost <= Math.max(0, S.cash - reserve)); });
    return out;
  }
  SE.opsAdvice = opsAdvice;

  /* ------------------------------------------------------------ flagship chip: move on from an obsolete chip */
  SE.flagship = () => SE.S.flagship ? SE.prods().find(p => p.id === SE.S.flagship) || null : null;
  SE.flagScore = () => { const p = SE.flagship(); return p ? p.d.score : SE.myScore(); };
  // make a product line your flagship: the old chipset stops production and its wafer starts move to the new chip
  // only a general-purpose processor line can take over the chipset's market (a microcontroller, GPU, phone
  // chip or AI accelerator sells to different customers)
  SE.FLAG_TYPES = ['pc', 'work', 'laptop', 'dc'];
  SE.canBeFlagship = (p) => !!p && SE.FLAG_TYPES.includes(p.type);
  SE.switchFlagship = function (pid) {
    const S = SE.S;
    if (pid) { const c = SE.prods().find(x => x.id === pid); if (c && !SE.canBeFlagship(c)) return 'A ' + SE.ptype(c.type).name.toLowerCase() + ' sells to different customers: it cannot replace your processor chipset. Only a PC, workstation, laptop or data-center processor line can.'; }
    if (!pid) { const was = SE.flagship(); S.flagship = null; S.production = true; bump(); SE.news('The ' + S.cpu.name + ' chipset is back in production' + (was ? ' (' + was.name + ' is no longer the flagship)' : '') + '. Add wafer capacity for it on the Company page.', 'good'); return ''; }
    const p = SE.prods().find(x => x.id === pid); if (!p) return 'Not found.';
    const mv = Math.max(0, (S.wafers || 0) - 20); S.flagship = pid; S.production = false; if (mv) { p.wafers += mv; S.wafers -= mv; }
    bump(); SE.logUp && SE.logUp('prod:' + p.type, p.name + ' is the new flagship (' + mv + ' wafers moved from the ' + S.cpu.name + ')', 'up');
    SE.news('NEW FLAGSHIP: ' + p.name + ' replaces the ' + S.cpu.name + ' rev ' + S.cpu.rev + ' chipset, which is retired. ' + (mv ? mv.toLocaleString() + ' wafer starts a month move to the new chip.' : ''), 'good');
    return '';
  };
  // the old chipset is obsolete when it barely sells and a product line is better
  SE.mainObsolete = function () {
    const S = SE.S; if (!S.production || S.flagship) return null;
    const h = S.hist.slice(-6); if (h.length < 6 || h.some(x => (x.share || 0) > 0.03)) return null;   // 6 bad months, not 3
    if (S.pending && S.pending.length) return null;          // a better revision is ready for tape-out: catch up first
    return SE.prods().filter(SE.canBeFlagship).sort((a, b) => b.d.score - a.d.score).find(p => p.d.score > SE.myScore()) || null;
  };
  // repair saves where a non-processor line (e.g. a microcontroller) was made the flagship: bring the chipset back
  const baseRestoreF = SE.restore;
  SE.restore = function (j) {
    const s = baseRestoreF(j), S = SE.S, p = S.flagship ? SE.prods().find(x => x.id === S.flagship) : null;
    if (S.flagship && (!p || !SE.canBeFlagship(p))) {
      const n = (S.news || []).find(x => /^NEW FLAGSHIP: /.test(x.t) && p && x.t.indexOf(p.name) > 0), m = n && n.t.match(/([\d,]+) wafer starts a month move/);
      const moved = m ? +m[1].replace(/,/g, '') : Math.floor(Math.max(0, (p ? p.wafers : 0) - 20) / 2);   // record gone: return half of the spare wafers
      const back = p ? Math.min(Math.max(0, p.wafers - 10), moved) : 0;
      if (back) { p.wafers -= back; S.wafers = (S.wafers || 0) + back; }
      S.flagship = null; S.production = true; bump();
      SE.news('DECISION REVERSED: the ' + S.cpu.name + ' chipset is back in production' + (back ? ' with ' + back.toLocaleString() + ' wafer starts a month' : '') + '. ' + (p ? 'The ' + p.name + ' is a ' + SE.ptype(p.type).name.toLowerCase() + ': it sells to different customers and cannot replace your processor. ' : '') + 'To win the chipset market back: tape out a better revision (R&D → Company).', 'info');
    }
    return s;
  };
  const flagAdvice = () => { const p = SE.mainObsolete(); return p ? [{ role: 'ceo', pri: 82, title: 'Retire the ' + SE.S.cpu.name + ' chipset: make ' + p.name + ' the flagship', reason: 'The old chipset has had under 3% market share for 3 months. ' + p.name + ' scores ' + Math.round(p.d.score).toLocaleString() + ' vs ' + Math.round(SE.myScore()).toLocaleString() + '. Its ' + Math.max(0, SE.S.wafers - 20) + ' spare wafer starts would make the new chip instead.', cost: 0, act: { t: 'flag', id: p.id }, afford: true, within: true }] : []; };
  const baseAdvice = SE.advice;
  SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().concat(opsAdvice(), flagAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (!a || !a.act) return baseDo(a); const t = a.act;
    if (t.t === 'opsBuild') { SE.advV++; return t.kind === 'fab' ? SE.buildFab(t.site) : SE.buildAtp(t.site); }
    if (t.t === 'opsRetool') { SE.advV++; return SE.retool(t.id, t.tool); }
    if (t.t === 'opsMat') { SE.advV++; return SE.buildPlant(t.id); }
    if (t.t === 'flag') { SE.advV++; return SE.switchFlagship(t.id); }
    return baseDo(a);
  };
  const baseRestore = SE.restore;
  SE.restore = function (j) { const s = baseRestore(j); cache = null; ver++; return s; };
  const baseNew = SE.newGame;
  SE.newGame = function (opt) { const s = baseNew(opt); cache = null; ver++; SE.ops(); return s; };
})(window.SE);
