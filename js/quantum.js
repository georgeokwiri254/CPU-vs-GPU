/* ============================================================================
 * SILICON EMPIRE - quantum computing & qubits (DOM-free, loaded after softbiz.js)
 *  A research track from Shor's algorithm (1994) to fault-tolerant machines and the
 *  quantum internet (2040). Dates up to 2025 are REAL; later ones follow public company
 *  roadmaps (IBM Starling 2029, Blue Jay 2033) and are marked FUTURE / EST.
 *  Your quantum division: physical qubits, two-qubit gate fidelity, coherence time and
 *  logical (error-corrected) qubits -> "useful qubits" (a quantum-volume style measure).
 *  Business: quantum cloud systems (dilution refrigerators) rented by the hour.
 *  Q-Day: when quantum computers can break RSA, chips without post-quantum crypto lose demand.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp || ((v, a, b) => Math.max(a, Math.min(b, v))), fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v).toLocaleString());

  /* ------------------------------------------------------------ research (cat 'Quantum'; effects live in r.q) */
  const R = (o) => { o.cat = 'Quantum'; o.eff = o.eff || {}; SE.RESEARCH.push(o); };
  R({ id: 'q_theory', name: 'Quantum algorithms (Shor & Grover)', cost: 20000000, rp: 40000, days: 180, eng: 4, p: 0.7, year: 1994, req: ['bits32'],
    principle: 'Richard Feynman (1982) said nature is quantum, so simulate it with a quantum computer. Peter Shor (1994) found a quantum algorithm that factors huge numbers fast, which would break RSA encryption; Lov Grover (1996) sped up search.',
    gain: 'Opens the ⚛️ Quantum lab. No hardware yet: pure theory.', diff: 'High', apps: 'Cryptography, chemistry, optimisation', lab: 'Theory group', q: { lab: 1 } });
  R({ id: 'q_nmr', name: 'First qubits (NMR, 2 → 7 qubits)', cost: 60000000, rp: 80000, days: 220, eng: 5, p: 0.6, year: 1998, req: ['q_theory'],
    principle: 'The spins of atoms inside a molecule act as qubits, flipped with radio pulses (nuclear magnetic resonance). Oxford and IBM ran 2-qubit algorithms in 1998; IBM factored 15 = 3 × 5 with 7 qubits in 2001.',
    gain: '2 physical qubits, gate fidelity 90%. A real but tiny quantum computer.', diff: 'Very high', apps: 'Proof of principle', lab: 'NMR spectrometer', q: { phys: 7, fid: 0.9, coh: 1000, tech: 'NMR' } });
  R({ id: 'q_transmon', name: 'Superconducting transmon qubits', cost: 200000000, rp: 150000, days: 260, eng: 8, p: 0.55, year: 2007, req: ['q_nmr', 'nm65'],
    principle: 'A tiny superconducting loop with a Josephson junction behaves like an artificial atom with two energy levels. Yale\'s "transmon" (2007) was far less sensitive to noise. It only works at 0.01 K inside a dilution refrigerator.',
    gain: '5 qubits made like chips (on your wafers!), fidelity 98%, coherence 20 µs.', diff: 'Extreme', apps: 'Scalable quantum processors', lab: 'Dilution refrigerator, microwave lab', q: { phys: 5, fid: 0.98, coh: 20, tech: 'Superconducting' } });
  R({ id: 'q_ion', name: 'Trapped-ion qubits', cost: 150000000, rp: 120000, days: 240, eng: 6, p: 0.6, year: 2010, req: ['q_nmr'],
    principle: 'Single charged atoms (ions) float in a vacuum, held by electric fields, and lasers flip their states. Ions are identical by nature, so gates are very accurate but slower (NIST, Innsbruck; IonQ 2015, Quantinuum 2021).',
    gain: 'Gate fidelity +1 step (99%), coherence ×10: fewer errors in every circuit.', diff: 'Very high', apps: 'High-accuracy quantum computers', lab: 'Ion traps, lasers, ultra-high vacuum', q: { fid: 0.99, cohMult: 10 } });
  R({ id: 'q_cloud', name: 'Quantum cloud service', cost: 300000000, rp: 200000, days: 200, eng: 6, p: 0.7, year: 2016, req: ['q_transmon'],
    principle: 'IBM put a 5-qubit processor on the internet in May 2016 (IBM Q Experience). Anyone could run circuits from a web page. Quantum computers are rented, not bought: they need a fridge colder than space.',
    gain: 'Unlocks the ☁️ quantum cloud business: build systems and rent qubit time. 16 qubits.', diff: 'High', apps: 'Researchers, banks, chemists, students', lab: 'Cloud software team', q: { phys: 16, cloud: 1 } });
  R({ id: 'q_advantage', name: 'Quantum advantage (53-qubit chip)', cost: 1200000000, rp: 600000, days: 300, eng: 14, p: 0.5, year: 2019, req: ['q_cloud', 'finfet'],
    principle: 'Google\'s Sycamore (October 2019) did a random-circuit sampling task in 200 seconds that would have taken a supercomputer far longer: the first "quantum supremacy" claim. IBM Q System One (2019) was the first integrated commercial system.',
    gain: '53 qubits, fidelity 99.4%. Brand boost: quantum demand +30%.', diff: 'Extreme', apps: 'Benchmarks, physics research', lab: 'Large dilution refrigerators, cryo wiring', q: { phys: 53, fid: 0.994, coh: 80, brand: 0.3 } });
  R({ id: 'q_eagle', name: '100+ qubit chips & cryo-CMOS control', cost: 1500000000, rp: 700000, days: 300, eng: 14, p: 0.55, year: 2021, req: ['q_advantage'],
    principle: 'Each qubit needs control wires from room temperature down to the fridge. IBM Eagle (2021, 127 qubits) routed them through several chip layers; cold CMOS control chips cut the wiring. Osprey (433, 2022) and Condor (1,121, 2023) followed.',
    gain: '433 physical qubits, coherence 150 µs.', diff: 'Extreme', apps: 'Bigger experiments', lab: '3D integration, cryo-CMOS', q: { phys: 433, coh: 150 } });
  R({ id: 'q_pqc', name: 'Post-quantum cryptography in your chips', cost: 400000000, rp: 250000, days: 200, eng: 8, p: 0.75, year: 2024, req: ['q_theory', 'euv7'],
    principle: 'New encryption maths (lattices, hashes) that even a quantum computer cannot break. NIST published the first standards in August 2024 (ML-KEM, ML-DSA). Chips need hardware accelerators for them.',
    gain: 'Demand +5% now, and your chips stay safe on Q-Day (no demand crash).', diff: 'High', apps: 'Every chip that encrypts: phones, servers, cars', lab: 'Crypto hardware team', eff: { demand: 0.05 }, q: { pqc: 1 } });
  R({ id: 'q_qec', name: 'Error correction below threshold', cost: 3000000000, rp: 1200000, days: 320, eng: 18, p: 0.5, year: 2024, req: ['q_eagle'],
    principle: 'Qubits are fragile; error correction spreads one "logical" qubit over many physical ones and fixes errors faster than they appear. Google Willow (Dec 2024, 105 qubits) showed errors FALL as the code grows: below threshold.',
    gain: 'Fidelity 99.7%, your first logical qubit (about 100 physical qubits each).', diff: 'Extreme', apps: 'The road to fault tolerance', lab: 'Real-time decoders (FPGA / ASIC)', q: { fid: 0.997, coh: 300, logical: 1 } });
  R({ id: 'q_logical', name: 'FUTURE: 200 logical qubits (fault-tolerant module)', cost: 8000000000, rp: 2500000, days: 360, eng: 22, p: 0.45, year: 2029, req: ['q_qec', 'chiplet'],
    principle: 'ROADMAP (EST): IBM plans "Starling" for 2029: about 200 logical qubits running 100 million gates, using efficient qLDPC codes and modules linked together.',
    gain: '200 logical qubits, about 20,000 physical. Real chemistry problems become possible.', diff: 'Extreme', apps: 'Drug and battery chemistry, materials', lab: 'Modular cryostats, couplers', q: { phys: 20000, fid: 0.999, logical: 200 } });
  R({ id: 'q_ft', name: 'FUTURE: 2,000 logical qubits', cost: 15000000000, rp: 4000000, days: 400, eng: 26, p: 0.4, year: 2033, req: ['q_logical'],
    principle: 'ROADMAP (EST): IBM "Blue Jay" (2033+) targets about 2,000 logical qubits and a billion gates. Machines like this start beating supercomputers on useful work.',
    gain: '2,000 logical qubits. Quantum help in your own R&D: +RP for materials and process research.', diff: 'Extreme', apps: 'Materials, fertiliser, catalysts, finance', lab: 'Quantum data center', q: { phys: 200000, fid: 0.9995, logical: 2000, rp: 0.1 } });
  R({ id: 'q_hybrid', name: 'FUTURE: Quantum-AI hybrid supercomputers', cost: 10000000000, rp: 3000000, days: 360, eng: 22, p: 0.5, year: 2035, req: ['q_ft', 'tpu'],
    principle: 'EST: QPUs sit beside GPUs and AI accelerators in the same data center (NVIDIA NVQLink and CUDA-Q started this in 2025). AI designs quantum circuits; quantum computers create training data for AI.',
    gain: 'Your AI accelerators and data-center chips sell more (+10% demand), RP +10%.', diff: 'Extreme', apps: 'AI, chemistry, logistics', lab: 'Hybrid HPC center', eff: { demand: 0.1 }, q: { rp: 0.1, logical: 5000 } });
  R({ id: 'q_crypto', name: 'FUTURE: Cryptographically relevant quantum computer', cost: 25000000000, rp: 6000000, days: 420, eng: 28, p: 0.35, year: 2037, req: ['q_ft'],
    principle: 'EST: about 1 million physical qubits could run Shor\'s algorithm on RSA-2048 in under a week (Gidney 2025 estimate). "Q-Day" is when that happens: old encryption is broken.',
    gain: '1,000,000 physical qubits, 10,000 logical. Governments and banks become customers.', diff: 'Extreme', apps: 'Code breaking, national security', lab: 'Million-qubit facility', q: { phys: 1000000, logical: 10000 } });
  R({ id: 'q_net', name: 'FUTURE: Quantum internet', cost: 20000000000, rp: 5000000, days: 400, eng: 24, p: 0.45, year: 2040, req: ['q_crypto'],
    principle: 'EST: entangled photons link quantum computers across cities, so many QPUs work as one and keys are shared with security guaranteed by physics (quantum key distribution; China\'s Micius satellite did it in 2017).',
    gain: 'Networked QPUs: logical qubits ×3, quantum demand +50%.', diff: 'Extreme', apps: 'Secure networks, distributed quantum computing', lab: 'Quantum repeaters, satellites', q: { logicalMult: 3, brand: 0.5 } });

  /* ------------------------------------------------------------ state */
  SE.qc = function () {
    const S = SE.S; if (!S) return null;
    if (!S.qc) S.qc = { lab: 0, phys: 0, fid: 0, coh: 0, logical: 0, tech: '', cloud: 0, pqc: 0, brand: 0, rp: 0, systems: 0, hist: [], qday: 0, penalty: 0 };
    return S.qc;
  };
  SE.qDone = (id) => !!(SE.S && SE.S.research[id] && SE.S.research[id].state === 'done');
  function applyQ(q) {
    const Q = SE.qc();
    if (q.lab) Q.lab = 1;
    if (q.phys) Q.phys = Math.max(Q.phys, q.phys);
    if (q.fid) Q.fid = Math.max(Q.fid, q.fid);
    if (q.coh) Q.coh = Math.max(Q.coh, q.coh);
    if (q.cohMult) Q.coh = Math.max(20, Q.coh) * q.cohMult;
    if (q.logical) Q.logical = Math.max(Q.logical, q.logical);
    if (q.logicalMult) Q.logical = Math.round(Q.logical * q.logicalMult);
    if (q.tech) Q.tech = Q.tech && Q.tech !== q.tech && Q.tech !== 'NMR' ? Q.tech + ' + ' + q.tech : q.tech;
    if (q.cloud) Q.cloud = 1;
    if (q.pqc) Q.pqc = 1;
    if (q.brand) Q.brand += q.brand;
    if (q.rp) Q.rp += q.rp;
  }
  const baseDone = SE.onResearchDone;
  SE.onResearchDone = function (r, ok) {
    if (baseDone) baseDone(r, ok);
    if (ok && r.q) { applyQ(r.q); if (r.id === 'q_ion' && !SE.qc().tech.includes('ion')) SE.qc().tech = (SE.qc().tech ? SE.qc().tech + ' + ' : '') + 'Trapped ion'; }
  };

  /* ------------------------------------------------------------ physics model (educational, SIM) */
  // quantum-volume style: a circuit of width n and depth n works if n·n·error < 1  ->  n* = sqrt(1/error)
  SE.qQV = function (Q) { Q = Q || SE.qc(); if (!Q || !Q.phys) return 0; const e = Math.max(1e-6, 1 - Q.fid); return Math.max(1, Math.min(Q.phys, Math.floor(Math.sqrt(1 / e)))); };
  // useful qubits: noisy qubits you can really use together, or error-corrected logical qubits
  SE.qUseful = function (Q) { Q = Q || SE.qc(); if (!Q) return 0; return Math.max(SE.qQV(Q), Q.logical || 0); };
  SE.qStates = (n) => n <= 0 ? '1' : n < 50 ? Math.pow(2, n).toLocaleString('en-US') : '2^' + n.toLocaleString('en-US') + ' (≈10^' + Math.floor(n * Math.log10(2)) + ')';

  // the best rival machine of each year (REAL to 2025: IBM, Google, Quantinuum, IonQ; then roadmap EST)
  SE.Q_RIVALS = [
    [1998, 2, 'Oxford / IBM NMR', 'REAL'], [2001, 3, 'IBM 7-qubit NMR (factored 15)', 'REAL'], [2011, 3, 'D-Wave One (128-qubit annealer, not gate-based)', 'REAL'],
    [2016, 4, 'IBM Q Experience (5 qubits)', 'REAL'], [2019, 7, 'Google Sycamore 53 / IBM Q System One', 'REAL'], [2021, 10, 'IBM Eagle 127 / Quantinuum H1', 'REAL'],
    [2023, 16, 'Quantinuum H2 / QuEra 48 logical (demo)', 'REAL'], [2024, 20, 'Google Willow 105 (below threshold)', 'REAL'], [2025, 25, 'Quantinuum Helios 98 / Microsoft Majorana 1', 'REAL'],
    [2029, 200, 'IBM Starling (200 logical) - roadmap', 'EST'], [2033, 2000, 'IBM Blue Jay (2,000 logical) - roadmap', 'EST'], [2037, 10000, 'First RSA-breaking machine - forecast', 'EST'], [2045, 100000, 'Networked quantum data centers - forecast', 'EST']
  ];
  SE.qRivalUseful = function (y) {
    y = y == null ? SE.yearFrac() : y; const T = SE.Q_RIVALS; if (y < T[0][0]) return 0;
    for (let i = 1; i < T.length; i++) if (y < T[i][0]) { const a = T[i - 1], b = T[i], f = (y - a[0]) / (b[0] - a[0]); return Math.exp(Math.log(a[1]) + f * (Math.log(b[1]) - Math.log(a[1]))); }
    return T[T.length - 1][1];
  };
  SE.qRivalName = function (y) { y = y == null ? SE.yearFrac() : y; let n = SE.Q_RIVALS[0]; SE.Q_RIVALS.forEach(r => { if (r[0] <= y) n = r; }); return n; };

  /* ------------------------------------------------------------ business: quantum cloud */
  // world quantum-computing market per YEAR (REAL estimates to 2025, then EST forecasts)
  SE.Q_MARKET = [[2016, 1.5e8], [2020, 4.5e8], [2024, 1.2e9], [2026, 2e9], [2030, 8e9], [2035, 4e10], [2040, 1e11], [2050, 3e11]];
  SE.qMarketYear = function (y) {
    y = y == null ? SE.yearFrac() : y; const T = SE.Q_MARKET; if (y < T[0][0]) return T[0][1] * 0.2;
    for (let i = 1; i < T.length; i++) if (y < T[i][0]) { const a = T[i - 1], b = T[i], f = (y - a[0]) / (b[0] - a[0]); return Math.exp(Math.log(a[1]) + f * (Math.log(b[1]) - Math.log(a[1]))); }
    return T[T.length - 1][1];
  };
  SE.qSystemCost = function () { const y = SE.yearFrac(); return Math.round(Math.max(4e6, 15e6 * Math.pow(0.93, Math.max(0, y - 2019))) * (1 + SE.qUseful() / 400) / 1e5) * 1e5; };
  SE.qSystemUpkeep = () => Math.round(SE.qSystemCost() * 0.012);           // helium-3, power, cryo engineers per month
  SE.qSystemCap = () => Math.round(400000 * (1 + SE.qUseful() / 20));     // cloud revenue one system can serve per month
  SE.qAppeal = function () {
    const Q = SE.qc(), riv = Math.max(1, SE.qRivalUseful()); if (!Q || !Q.cloud) return 0;
    return Math.pow(Math.max(0.05, SE.qUseful() / riv), 1.4) * (1 + Q.brand) * (SE.marketingMult ? Math.sqrt(SE.marketingMult()) : 1);
  };
  SE.qForecast = function () {
    const Q = SE.qc(); if (!Q || !Q.cloud) return { share: 0, demand: 0, rev: 0, cap: 0, cogs: 0, upkeep: 0, profit: 0 };
    const a = SE.qAppeal(), share = Math.min(0.6, a / (a + 4)), demand = SE.qMarketYear() / 12 * share, cap = Q.systems * SE.qSystemCap();
    const rev = Math.min(demand, cap), cogs = rev * 0.3, upkeep = Q.systems * SE.qSystemUpkeep();
    return { share, demand, rev, cap, cogs, upkeep, profit: rev - cogs - upkeep };
  };
  SE.qBuildCheck = function (n) {
    const Q = SE.qc(); if (!Q || !Q.cloud) return 'Research "Quantum cloud service" first.';
    const c = SE.qSystemCost() * (n || 1); if (SE.S.cash < c) return 'One system costs ' + fmt$(SE.qSystemCost()) + ' (dilution refrigerator, control racks, QPU chip).';
    return '';
  };
  SE.qBuild = function (n) {
    n = n || 1; const w = SE.qBuildCheck(n); if (w) return w;
    const S = SE.S, Q = SE.qc(), c = SE.qSystemCost() * n;
    S.cash -= c; S.month.exp += c; S.month.capex = (S.month.capex || 0) + c; Q.systems += n;
    SE.news('QUANTUM: ' + n + ' new quantum system' + (n > 1 ? 's' : '') + ' cooled down to 10 millikelvin (' + fmt$(c) + '). ' + Q.systems + ' online.', 'good');
    if (SE.logUp) SE.logUp('quantum', 'Built ' + n + ' quantum system(s)', 'up');
    return '';
  };
  SE.qRetire = function () { const Q = SE.qc(); if (!Q || !Q.systems) return 'No systems to retire.'; Q.systems--; SE.news('QUANTUM: one quantum system shut down and warmed up.', 'warn'); return ''; };

  // monthly money flows through the product-line hook so it shows in the P&L
  const baseProd = SE.productsMonth;
  SE.productsMonth = function () {
    const o = baseProd ? baseProd() : { rev: 0, cogs: 0 }, Q = SE.qc(); if (!Q) return o;
    const f = SE.qForecast();
    if (Q.cloud) {
      o.rev += f.rev; o.cogs += f.cogs + f.upkeep;
      Q.hist.push({ d: SE.S.day, rev: f.rev, profit: f.profit, share: f.share, useful: SE.qUseful(), rival: SE.qRivalUseful(), sys: Q.systems });
      if (Q.hist.length > 240) Q.hist.shift();
      if (f.demand > f.cap * 1.2 && Q.systems && !(SE.S.day % 5)) { /* quiet */ }
    }
    return o;
  };

  // Q-Day and quantum help in research
  const baseAfter = SE.afterMonth;
  SE.afterMonth = function () {
    if (baseAfter) baseAfter();
    const S = SE.S, Q = SE.qc(); if (!Q) return;
    if (!Q.qday && (SE.qDone('q_crypto') || SE.qRivalUseful() >= 10000)) {
      Q.qday = S.day;
      if (Q.pqc) SE.news('Q-DAY: a quantum computer has broken RSA-2048. Your chips already run post-quantum cryptography: customers switch TO you.', 'good');
      else { Q.penalty = 12; SE.news('Q-DAY: a quantum computer has broken RSA-2048! Your chips have no post-quantum cryptography: demand −15% until you research it.', 'bad'); }
    }
    if (Q.penalty > 0 && Q.pqc) Q.penalty = 0;
  };
  const baseSyn = SE.synMult;
  SE.synMult = function (k) {
    let m = baseSyn ? baseSyn(k) : 1; const S = SE.S, Q = S && S.qc; if (!Q) return m;
    if (k === 'rp' && Q.rp) m *= 1 + Q.rp;
    if (k === 'demand') { if (Q.qday && !Q.pqc) m *= 0.85; else if (Q.qday && Q.pqc) m *= 1.05; }
    return m;
  };

  /* ------------------------------------------------------------ subsidiary segment + stocks + news history */
  if (SE.SEGMENTS && !SE.seg('quantum')) SE.SEGMENTS.push({ id: 'quantum', icon: '⚛️', name: 'Quantum computing', from: 2016, m0: 12000000, g: 0.35, cogs: 0.5, fix: 120000, cap: 250000, lvl: 1500000,
    syn: ['rp', 0.02, 0.2], synTxt: 'Quantum simulation of materials: +2% RP per level (max +20%)',
    desc: 'Builds and rents quantum computers. Superconducting, trapped-ion, neutral-atom and photonic qubits all compete. Tiny revenue today, forecast to grow fast in the 2030s.', real: 'IBM Quantum (2016), Google Quantum AI, IonQ (2015), Rigetti (2013), Quantinuum (2021), D-Wave (1999), PsiQuantum' });
  const QCOS = [
    { id: 'QBTS', name: 'D-Wave Quantum', tk: 'QBTS', role: 'Quantum computing (annealers)', country: 'Canada', founded: 1999, ipo: '2022-08-08', px: 10, vol: 0.9, grow: 0.12, note: 'Sold the first commercial quantum computer (D-Wave One, 2011). Quantum annealing for optimisation.' },
    { id: 'IONQ', name: 'IonQ', tk: 'IONQ', role: 'Quantum computing (trapped ions)', country: 'USA', founded: 2015, ipo: '2021-10-01', px: 10, vol: 0.9, grow: 0.14, note: 'First pure-play quantum company to list (via SPAC, Oct 2021). Trapped-ion qubits.' },
    { id: 'RGTI', name: 'Rigetti Computing', tk: 'RGTI', role: 'Quantum computing (superconducting)', country: 'USA', founded: 2013, ipo: '2022-03-02', px: 10, vol: 0.95, grow: 0.1, note: 'Superconducting QPUs and its own quantum chip fab (Fab-1).' }
  ];
  QCOS.forEach(c => { if (!SE.COMPANIES.some(x => x.id === c.id)) SE.COMPANIES.push(c); });
  if (SE.AI_LABS) SE.AI_LABS.push(['Google Quantum AI', 2014, 'Santa Barbara. Sycamore (2019), Willow (2024).'], ['Quantinuum', 2021, 'Honeywell + Cambridge Quantum. Trapped ions, H-series and Helios.'], ['PsiQuantum', 2016, 'Palo Alto. Photonic qubits made in a commercial chip fab.']);

  SE.Q_HIST = [
    { y: 1982, r: 'REAL', t: 'Feynman: simulate physics with quantum computers', b: 'Richard Feynman pointed out that a normal computer needs exponential time to simulate quantum systems, but a computer made of quantum parts would not.' },
    { y: 1985, r: 'REAL', t: 'Deutsch: the universal quantum computer', b: 'David Deutsch described a quantum Turing machine: a programmable quantum computer.' },
    { y: 1994, r: 'REAL', t: 'Shor\'s factoring algorithm', b: 'Peter Shor showed that a quantum computer could factor large numbers exponentially faster, which would break RSA. Suddenly governments cared.' },
    { y: 1995, r: 'REAL', t: 'Quantum error correction & the word "qubit"', b: 'Shor (and Steane, 1996) showed errors can be corrected without looking at the data. Benjamin Schumacher coined "qubit".' },
    { y: 1996, r: 'REAL', t: 'Grover\'s search algorithm', b: 'Search an unsorted list of N items in about √N steps instead of N.' },
    { y: 1998, r: 'REAL', t: 'First 2-qubit computations (NMR)', b: 'Oxford and IBM/Stanford/MIT ran small algorithms on molecules in liquid.' },
    { y: 2001, r: 'REAL', t: 'IBM factors 15 with 7 qubits', b: 'Shor\'s algorithm, tiny version: 15 = 3 × 5.' },
    { y: 2007, r: 'REAL', t: 'The transmon qubit (Yale)', b: 'A superconducting qubit robust to charge noise: the basis of IBM and Google machines.' },
    { y: 2011, r: 'REAL', t: 'D-Wave One sold to Lockheed Martin', b: 'A 128-qubit quantum annealer, the first commercial quantum computer (special purpose).' },
    { y: 2016, r: 'REAL', t: 'IBM puts a quantum computer in the cloud', b: '5 qubits, free on the web. Over a million people have since run circuits.' },
    { y: 2017, r: 'REAL', t: 'Quantum key distribution from space', b: 'China\'s Micius satellite shared entangled photons over 1,200 km.' },
    { y: 2019, r: 'REAL', t: 'Google Sycamore: quantum supremacy', b: '53 qubits, a sampling task in 200 seconds. IBM Q System One, the first integrated system, shown at CES.' },
    { y: 2021, r: 'REAL', t: 'IBM Eagle 127 qubits; IonQ lists on the NYSE', b: 'More than 100 qubits on one chip. The first pure quantum stock.' },
    { y: 2023, r: 'REAL', t: 'IBM Condor 1,121 qubits; 48 logical qubits', b: 'IBM passes 1,000 physical qubits; Harvard/QuEra run algorithms on 48 logical qubits with neutral atoms.' },
    { y: 2024, r: 'REAL', t: 'Google Willow: below threshold; NIST PQC standards', b: 'Bigger error-correcting codes made FEWER errors - the key milestone. NIST published post-quantum encryption standards in August.' },
    { y: 2025, r: 'REAL', t: 'Majorana 1, Helios, NVQLink', b: 'Microsoft showed a topological-qubit chip; Quantinuum launched Helios (98 ions); NVIDIA linked QPUs to GPUs.' },
    { y: 2029, r: 'EST', t: 'Fault-tolerant module (~200 logical qubits)', b: 'IBM roadmap: Starling, 100 million gates. Useful chemistry begins.' },
    { y: 2033, r: 'EST', t: '~2,000 logical qubits', b: 'IBM roadmap: Blue Jay. Quantum advantage on real business problems.' },
    { y: 2037, r: 'EST', t: 'Q-Day (forecast)', b: 'A machine with about a million physical qubits breaks RSA-2048. Every chip must use post-quantum cryptography.' },
    { y: 2040, r: 'EST', t: 'Quantum internet (forecast)', b: 'Entanglement shared between cities links quantum data centers.' }
  ];
})(window.SE);
