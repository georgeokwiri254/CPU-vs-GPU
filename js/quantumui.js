/* ============================================================================
 * SILICON EMPIRE - ⚛️ Quantum tab (loaded after decisionsui.js, before tips.js)
 *  Learn (bits vs qubits), a 2-qubit lab (H, X, Z, CNOT, measure, noisy shots),
 *  your quantum business (systems, cloud revenue, rivals) and the timeline to 2040.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H;
  U.qSub = U.qSub || 'learn';
  const st = document.createElement('style');
  st.textContent = `.qamp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0}
.qamp .c{border:1px solid rgba(0,229,255,.3);border-radius:10px;padding:10px;background:#060a10;text-align:center}
.qamp .bar{height:110px;display:flex;align-items:flex-end;justify-content:center;border-bottom:1px solid #2a3646;margin:6px 0}
.qamp .bar i{display:block;width:60%;background:linear-gradient(180deg,#ff00c8,#00e5ff);border-radius:4px 4px 0 0;box-shadow:0 0 14px rgba(0,229,255,.5);transition:height .35s}
.qamp .bar i.neg{background:linear-gradient(180deg,#ffc940,#ff6a00)}
.qamp b.k{font:700 18px var(--f-head);color:var(--cyan)}
.qgates{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.qgates button{min-width:64px}
.qcirc{font-family:var(--f-mono,monospace);background:#05080c;border:1px solid #1d2a38;border-radius:8px;padding:10px;overflow-x:auto;white-space:pre;color:var(--acid);font-size:13px}
.qstat{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}
.qstat div{border:1px solid rgba(255,0,200,.3);border-radius:10px;padding:10px;background:#07050a}.qstat em{display:block;font-style:normal;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}.qstat b{font:700 18px var(--f-head);overflow-wrap:anywhere}.qstat b.sm{font-size:13px}
.qtl{border-left:2px solid var(--cyan);margin:10px 0 0 8px;padding-left:16px}.qtl .e{position:relative;margin:0 0 14px}.qtl .e:before{content:'';position:absolute;left:-23px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--cyan);box-shadow:0 0 10px var(--cyan)}
.qtl .e.est:before{background:var(--gold);box-shadow:0 0 10px var(--gold)}.qtl .e.lock{opacity:.5}
.qwhy{border:1px dashed rgba(182,255,0,.4);border-radius:8px;padding:8px 10px;margin:8px 0;color:var(--acid)}
@media (max-width:700px){.qamp{grid-template-columns:repeat(2,1fr)}.qamp .bar{height:70px}}`;
  document.head.appendChild(st);

  /* ---------------------------------------------------------------- 2-qubit simulator (real amplitudes are enough for H, X, Z, CNOT) */
  const K = ['00', '01', '10', '11'];            // |q1 q0>
  const Q = U.qsim = U.qsim || { a: [1, 0, 0, 0], ops: [], why: 'Both qubits start as 0, like two ordinary bits.', shots: null, noise: 0 };
  const R2 = Math.SQRT1_2;
  function gate(g, q) {
    const a = Q.a.slice(), b = [0, 0, 0, 0], bit = 1 << q;
    if (g === 'H') { for (let i = 0; i < 4; i++) { const j = i ^ bit, on = i & bit; b[i] += on ? -R2 * a[i] : R2 * a[i]; b[j] += R2 * a[i]; } Q.a = b; }
    else if (g === 'X') { for (let i = 0; i < 4; i++) b[i ^ bit] = a[i]; Q.a = b; }
    else if (g === 'Z') { Q.a = a.map((v, i) => i & bit ? -v : v); }
    else if (g === 'CNOT') { for (let i = 0; i < 4; i++) b[i & 1 ? i ^ 2 : i] = a[i]; Q.a = b; }
    Q.a = Q.a.map(v => Math.abs(v) < 1e-12 ? 0 : v);
    Q.ops.push(g === 'CNOT' ? 'CNOT' : g + q); Q.shots = null;
    Q.why = explain(g, q);
  }
  const ent = () => Math.abs(Q.a[0] * Q.a[3] - Q.a[1] * Q.a[2]) > 1e-9;
  function explain(g, q) {
    const nz = Q.a.filter(v => v).length;
    if (g === 'H') return 'H (Hadamard) on qubit ' + q + ': it is now in SUPERPOSITION - both 0 and 1 at once, with equal chances. ' + nz + ' of 4 outcomes are now possible.' + (nz === 1 ? ' (Two H gates cancel out: interference brought it back!)' : '');
    if (g === 'X') return 'X (NOT) on qubit ' + q + ': flips 0 ↔ 1, exactly like a classical NOT gate.';
    if (g === 'Z') return 'Z on qubit ' + q + ': flips the SIGN (phase) of the 1 part. Probabilities stay the same, but the next H gate will interfere differently - this is where quantum speed-ups come from.';
    if (g === 'CNOT') return 'CNOT: if qubit 0 is 1, flip qubit 1.' + (ent() ? ' The qubits are now ENTANGLED: measure one and you instantly know the other. They no longer have separate states.' : ' Not entangled now (qubit 0 was a definite value).');
    return '';
  }
  function measure() {
    let r = Math.random(), k = 3; for (let i = 0; i < 4; i++) { r -= Q.a[i] * Q.a[i]; if (r <= 0) { k = i; break; } }
    Q.a = [0, 0, 0, 0]; Q.a[k] = 1; Q.ops.push('M'); Q.shots = null;
    Q.why = 'MEASURED: the superposition collapsed to |' + K[k] + '⟩. Measuring again gives the same answer - the quantum information is gone. That is why algorithms measure only at the end.';
  }
  function shots(n) {
    const c = [0, 0, 0, 0], p = Q.a.map(v => v * v), e = Q.noise;
    for (let s = 0; s < n; s++) { let r = Math.random(), k = 3; for (let i = 0; i < 4; i++) { r -= p[i]; if (r <= 0) { k = i; break; } } if (Math.random() < e) k ^= Math.random() < 0.5 ? 1 : 2; if (Math.random() < e) k ^= 1 << (Math.random() < 0.5 ? 0 : 1); c[k]++; }
    Q.shots = c;
    Q.why = 'Ran the same circuit ' + n + ' times. A quantum computer gives ONE random answer per run, so we repeat it and count.' + (e ? ' With ' + Math.round(e * 100) + '% noise per qubit, wrong answers creep in - that is why real machines need ERROR CORRECTION.' : '');
  }
  function lab() {
    const preset = [['bell', '🔗 Bell pair', 'H on q0, then CNOT: the famous entangled state (|00⟩ + |11⟩)/√2.'], ['super', '🎲 Two coins', 'H on both: all four answers equally likely - 2 qubits hold 4 amplitudes at once.'], ['inter', '🌊 Interference', 'H, Z, H on q0: amplitudes cancel and the answer is certainly 1.']];
    const bars = K.map((k, i) => { const a = Q.a[i], p = a * a, sh = Q.shots ? Q.shots[i] / Q.shots.reduce((x, y) => x + y, 0) : null;
      return `<div class="c"><b class="k">|${k}⟩</b><div class="bar"><i class="${a < 0 ? 'neg' : ''}" style="height:${Math.max(2, (sh == null ? p : sh) * 100)}%"></i></div><div class="mono">amp ${a.toFixed(3)}</div><div>${sh == null ? 'chance <b>' + pct(p, 0) + '</b>' : 'got <b>' + Q.shots[i] + '</b> (' + pct(sh, 0) + ')'}</div></div>`; }).join('');
    const line = (q) => 'q' + q + ' |0⟩ ─' + Q.ops.map(o => o === 'CNOT' ? (q === 0 ? '●─' : '⊕─') : o === 'M' ? 'M─' : o[1] == q ? o[0] + '─' : '──').join('─') + '─';
    return `<p class="lead">A real 2-qubit simulator. Press gates and watch the four <b>amplitudes</b>. The chance of each answer is the amplitude squared. Orange bars are negative amplitudes: the chances look the same, but they cancel out in interference.</p>
      <div class="toolbar"><div class="seg">${preset.map(p => `<button data-act="qPreset" data-v="${p[0]}" title="${esc(p[2])}">${p[1]}</button>`).join('')}</div><button class="btn" data-act="qReset">↺ Reset</button></div>
      <div class="qgates">${['H', 'X', 'Z'].map(g => [0, 1].map(q => `<button class="btn cyan" data-act="qGate" data-g="${g}" data-q="${q}">${g} q${q}</button>`).join('')).join('')}<button class="btn magenta" data-act="qGate" data-g="CNOT" data-q="0">CNOT q0→q1</button><button class="btn gold" data-act="qMeasure">📏 Measure</button></div>
      <div class="qcirc">${esc(line(0))}\n${esc(line(1))}</div>
      <div class="qwhy">${esc(Q.why)} ${ent() ? '<span class="tag syn">ENTANGLED</span>' : ''}</div>
      <div class="qamp">${bars}</div>
      <div class="toolbar"><span class="stat">Noise per qubit</span><div class="seg">${[[0, 'Perfect'], [0.01, '1% (2024 chip)'], [0.05, '5% (2016 chip)'], [0.15, '15% (1998 NMR)']].map(n => `<button data-act="qNoise" data-v="${n[0]}" class="${Q.noise === n[0] ? 'on' : ''}">${n[1]}</button>`).join('')}</div><button class="btn acid" data-act="qShots" data-v="100">▶ Run 100 shots</button><button class="btn acid" data-act="qShots" data-v="1000">▶ 1000 shots</button></div>`;
  }

  /* ---------------------------------------------------------------- learn */
  function sphere() {
    return `<svg viewBox="0 0 220 220" width="200" height="200" aria-label="Bloch sphere"><defs><radialGradient id="qg" cx="40%" cy="35%"><stop offset="0" stop-color="#1b3550"/><stop offset="1" stop-color="#050a12"/></radialGradient></defs>
      <circle cx="110" cy="110" r="90" fill="url(#qg)" stroke="#00e5ff" stroke-opacity=".6"/><ellipse cx="110" cy="110" rx="90" ry="26" fill="none" stroke="#00e5ff" stroke-opacity=".35" stroke-dasharray="4 4"/>
      <line x1="110" y1="14" x2="110" y2="206" stroke="#2a3646"/><text x="110" y="10" fill="#b6ff00" font-size="14" text-anchor="middle">|0⟩</text><text x="110" y="219" fill="#ff00c8" font-size="14" text-anchor="middle">|1⟩</text>
      <line x1="110" y1="110" x2="172" y2="58" stroke="#ffc940" stroke-width="3"/><circle cx="172" cy="58" r="6" fill="#ffc940"/><text x="150" y="128" fill="#8a98a8" font-size="11">equator = 50 / 50</text></svg>`;
  }
  function learn() {
    const rows = [1, 2, 3, 10, 50, 300].map(n => `<tr><td class="mono">${n}</td><td class="mono">${n}</td><td class="mono">${esc(SE.qStates(n))}</td><td class="muted">${{ 1: 'a coin that is heads AND tails', 2: 'the Bell pair in the lab', 3: 'a byte would need 8 bits to list these', 10: 'a small lab chip', 50: 'more than a laptop can store', 300: 'more numbers than atoms in the universe' }[n]}</td></tr>`).join('');
    const card = (img, t, s) => `<div class="opcard"><div class="ph"><img src="${img}" alt="" loading="lazy"></div><div class="in"><b>${t}</b><small class="swtxt">${s}</small></div></div>`;
    return `<div class="grid2"><div><h3>Bit vs qubit</h3><p>A normal <b>bit</b> is 0 or 1 - a light switch. A <b class="c">qubit</b> can be in a <b>superposition</b> of 0 and 1 at once, like the arrow on this sphere pointing between the poles. When you measure it, it snaps to 0 or 1 at random, with chances set by where the arrow pointed.</p>
      <p><b class="m">Entanglement</b> links qubits so they share one state: measure one and you know the other. <b class="a">Interference</b> lets wrong answers cancel and right answers add up - that is the real trick behind quantum algorithms.</p>
      <p><b class="r">Decoherence</b>: heat, vibration and stray radiation slowly destroy the superposition (in microseconds to seconds). That is why superconducting qubits live in a fridge at 0.01 K, colder than outer space.</p></div>
      <div style="text-align:center">${sphere()}<div class="muted">Bloch sphere: one qubit = one arrow</div></div></div>
      <h3>Why more qubits explode in power</h3><p class="lead">n qubits describe 2ⁿ amplitudes at once. Each extra qubit DOUBLES what a classical computer would need to simulate it.</p>
      <table class="t"><tr><th>Qubits</th><th>Bits to measure</th><th>Amplitudes held</th><th>Feels like</th></tr>${rows}</table>
      <h3>Quantum is NOT a faster CPU</h3><p class="lead">It does not run Windows or games. It wins only on special problems: simulating molecules and materials (new batteries, drugs, chip materials), factoring (breaking RSA), some optimisation and search. For everything else, your CPUs, GPUs and AI chips stay in charge - which is why the future is <b class="c">hybrid</b>: QPUs beside GPUs in the data center.</p>
      <div class="opgrid">${card('img/q_sycamore.jpg', 'Superconducting chips', 'Google Sycamore (2019), IBM Eagle/Condor. Made in chip fabs, run at 10 mK. Fast gates, short coherence.')}${card('img/q_iontrap.jpg', 'Trapped ions', 'NIST planar ion trap. IonQ, Quantinuum: single atoms held by electric fields, flipped by lasers. Very accurate, slower.')}${card('img/q_fridge.jpg', 'Dilution refrigerator', 'The "chandelier": layers of cooling down to 0.01 K, with the QPU at the bottom. Uses rare helium-3.')}${card('img/q_dwave.jpg', 'Quantum annealers', 'D-Wave\'s 512-qubit Vesuvius chip (2013). Special-purpose machines for optimisation problems.')}</div>`;
  }

  /* ---------------------------------------------------------------- your business */
  function biz() {
    const S = SE.S, Qc = SE.qc(), alt = S.mode === 'alt', y = SE.year();
    const qr = SE.RESEARCH.filter(r => r.cat === 'Quantum');
    const tree = `<h3>Quantum research track</h3><table class="t"><tr><th>Project</th><th>Year</th><th>Status</th><th>Gain</th></tr>${qr.map(r => { const s = S.research[r.id] || {}; const fut = r.year > 2025;
      return `<tr><td><b>${esc(r.name.replace('FUTURE: ', ''))}</b> ${fut ? '<span class="tag est">FUTURE · EST</span>' : '<span class="tag real">REAL</span>'}</td><td class="mono">${r.year}</td><td>${s.state === 'done' ? '<span class="a">✓ done</span>' : s.state === 'open' ? '<span class="c">open in R&amp;D</span>' : s.state === 'failed' ? '<span class="r">failed - retry</span>' : '<span class="muted">🔒 ' + (r.year > SE.yearFrac() && !alt ? 'arrives ' + r.year : 'needs ' + r.req.map(id => (SE.RESEARCH.find(x => x.id === id) || {}).name).join(', ')) + '</span>'}</td><td class="muted">${esc(r.gain)}</td></tr>`; }).join('')}</table>`;
    if (!Qc.lab) return `<p class="lead">You have no quantum lab yet. Research <b>Quantum algorithms (Shor &amp; Grover)</b> on the 🔬 R&amp;D tab - it opens in 1994 and needs 32-bit architecture. Until then, the Learn and Qubit lab pages work for everyone.</p>${tree}`;
    const f = SE.qForecast(), riv = SE.qRivalName(), last = Qc.hist.slice(-12);
    const stat = (k, v, c) => `<div><em>${k}</em><b class="${c || ''}">${v}</b></div>`;
    const hw = `<div class="qstat">${stat('Technology', esc(Qc.tech || 'theory only'), 'c sm')}${stat('Physical qubits', Qc.phys.toLocaleString('en-US'), 'c')}${stat('2-qubit gate fidelity', Qc.fid ? (Qc.fid * 100).toFixed(2) + '%' : '-', 'a')}${stat('Coherence time', Qc.coh ? Qc.coh.toLocaleString('en-US') + ' µs' : '-', 'm')}${stat('Logical qubits', (Qc.logical || 0).toLocaleString('en-US'), 'g')}${stat('Useful qubits', SE.qUseful().toLocaleString('en-US'), 'c')}${stat('Best rival (' + riv[3] + ')', Math.round(SE.qRivalUseful()).toLocaleString('en-US'), 'r')}${stat('Post-quantum crypto', Qc.pqc ? '✓ in your chips' : '✗ missing', Qc.pqc ? 'a' : 'r')}</div>
      <p class="muted">Useful qubits = how many qubits can work together before errors win: about √(1 / error rate), capped by the qubits you have - or your logical qubits once error correction works. Best rival now: <b>${esc(riv[2])}</b>.</p>`;
    const cloud = !Qc.cloud ? `<p class="lead">Research <b>Quantum cloud service</b> (2016) to start earning: customers rent time on your machines over the internet.</p>`
      : `<h3>☁️ Quantum cloud business</h3><div class="grid2"><div class="panel"><div class="qstat">${stat('Systems online', Qc.systems, 'c')}${stat('Market share', pct(f.share, 1), 'm')}${stat('Revenue / month', fm(f.rev), 'a')}${stat('Profit / month', fm(f.profit), f.profit >= 0 ? 'a' : 'r')}</div>
        <p>World quantum market ${y}: <b>${fm(SE.qMarketYear())}</b>/year ${y > 2025 ? '<span class="tag est">EST</span>' : '<span class="tag real">REAL est.</span>'}. Customers want <b>${fm(f.demand)}</b>/month from you; your systems can serve <b>${fm(f.cap)}</b>.</p>
        ${f.demand > f.cap ? '<p class="qwhy">Demand is higher than your capacity: build more systems.</p>' : Qc.systems ? '<p class="muted">Capacity is enough. More useful qubits (research) raise your share.</p>' : ''}
        <div class="toolbar"><button class="btn acid" data-act="qBuild" data-v="1">🧊 Build a system (${fm(SE.qSystemCost())})</button><button class="btn acid" data-act="qBuild" data-v="5">×5</button><button class="btn" data-act="qRetire" ${Qc.systems ? '' : 'disabled'}>Retire one</button></div>
        <p class="muted">Each system: dilution fridge + control racks + your QPU chip. Upkeep ${fm(SE.qSystemUpkeep())}/month (helium-3, power, cryo engineers). Serves up to ${fm(SE.qSystemCap())}/month.</p></div>
        <div class="panel"><figure class="hero c"><img src="img/q_ibm.jpg" alt=""><figcaption>IBM Q System One (IBM Research, CC BY 2.0) · Wikimedia Commons</figcaption></figure>
        ${last.length ? `<table class="t"><tr><th>Month</th><th>Revenue</th><th>Profit</th><th>Share</th></tr>${last.slice().reverse().slice(0, 6).map(h => `<tr><td class="mono">${SE.fmtDate ? SE.fmtDate(h.d) : h.d}</td><td class="n">${fm(h.rev)}</td><td class="n ${h.profit >= 0 ? 'a' : 'r'}">${fm(h.profit)}</td><td class="n">${pct(h.share, 1)}</td></tr>`).join('')}</table>` : ''}</div></div>`;
    return hw + cloud + tree;
  }

  /* ---------------------------------------------------------------- timeline */
  function timeline() {
    const y = SE.yearFrac();
    return `<p class="lead">Real milestones (cyan) to 2025, then company roadmaps and forecasts (gold, <span class="tag est">EST</span>). Future events still happen in the game when their year arrives.</p>
      <div class="opgrid">${[['img/q_ohare.jpg', 'IBM Quantum System One on show at O\'Hare airport'], ['img/q_sycamore.jpg', 'Google Sycamore processor (2019)'], ['img/q_fridge.jpg', 'Dilution fridge with quantum processors']].map(p => `<div class="opcard"><div class="ph"><img src="${p[0]}" alt="" loading="lazy"></div><div class="in"><small>${esc(p[1])}</small></div></div>`).join('')}</div>
      <div class="qtl">${SE.Q_HIST.map(e => `<div class="e ${e.r === 'EST' ? 'est' : ''} ${e.y > y + 0.01 ? 'lock' : ''}"><b class="${e.r === 'EST' ? 'g' : 'c'}">${e.y}</b> ${e.r === 'EST' ? '<span class="tag est">FORECAST</span>' : ''} <b>${esc(e.t)}</b><div class="muted">${esc(e.b)}</div></div>`).join('')}</div>
      <h3>Quantum companies <span class="tag real">REAL</span></h3><p class="muted">Listed on the 📈 Stocks tab from their real listing dates (later prices SIM). IBM and Alphabet also run big quantum programs.</p>
      <table class="t">${['QBTS', 'IONQ', 'RGTI'].map(id => SE.COMPANIES.find(c => c.id === id)).filter(Boolean).map(c => `<tr><td><b>${esc(c.name)}</b> <small class="muted">${c.tk}</small></td><td class="mono">${c.founded}</td><td class="mono">${c.ipo}</td><td class="muted">${esc(c.note)}</td></tr>`).join('')}</table>`;
  }

  function pQuantum() {
    const subs = [['learn', '🎓 Learn'], ['lab', '🧪 Qubit lab'], ['biz', '🏢 Your quantum division'], ['time', '🗺️ Timeline → 2040']];
    return `<h2>Quantum <em>computing & qubits</em></h2><div class="toolbar"><div class="seg">${subs.map(s => `<button data-act="qSub" data-v="${s[0]}" class="${U.qSub === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div></div>
      ${({ learn, lab, biz, time: timeline })[U.qSub]()}`;
  }
  U.PAGES.quantum = pQuantum;
  if (U.HELP) U.HELP.quantum = ['Learn how qubits differ from bits, play with real gates in the 2-qubit lab, then run your own quantum division.', 'Quantum research appears on the 🔬 R&D tab (category QUANTUM) from 1994; projects after 2025 follow company roadmaps and are marked FUTURE / EST.', 'From 2016 you can build quantum systems and rent them through the cloud. Research post-quantum cryptography before Q-Day or your chips lose demand.'];
  const go = () => U.page();
  Object.assign(U.ACT, {
    qSub: (el) => { U.qSub = el.dataset.v; go(); },
    qGate: (el) => { gate(el.dataset.g, +el.dataset.q); go(); },
    qMeasure: () => { measure(); go(); },
    qReset: () => { Q.a = [1, 0, 0, 0]; Q.ops = []; Q.shots = null; Q.why = 'Reset: both qubits are 0.'; go(); },
    qPreset: (el) => { Q.a = [1, 0, 0, 0]; Q.ops = []; const v = el.dataset.v; if (v === 'bell') { gate('H', 0); gate('CNOT', 0); } else if (v === 'super') { gate('H', 0); gate('H', 1); } else { gate('H', 0); gate('Z', 0); gate('H', 0); } go(); },
    qNoise: (el) => { Q.noise = +el.dataset.v; if (Q.shots) shots(Q.shots.reduce((a, b) => a + b, 0)); go(); },
    qShots: (el) => { shots(+el.dataset.v); go(); },
    qBuild: (el) => { const w = SE.qBuild(+el.dataset.v); if (w) H.toast(w, 'bad'); U.refresh(true); },
    qRetire: () => { const w = SE.qRetire(); if (w) H.toast(w, 'bad'); U.refresh(true); }
  });
  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="quantum"]')) { const b = document.createElement('button'); b.dataset.tab = 'quantum'; b.innerHTML = '<i>⚛️</i><small>Quantum</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-quantum')) { const v = document.createElement('div'); v.id = 'view-quantum'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
  if (U.CREDITS) U.CREDITS.push('IBM Q System One - IBM Research, CC BY 2.0', 'Google Sycamore chip - Google, CC BY 3.0', 'Dilution fridge with quantum processors - OJB Quantum, CC BY 4.0', 'Planar ion trap - NIST, public domain', 'D-Wave Two Vesuvius chip - Steve Jurvetson, CC BY 2.0', 'IBM Quantum System One at O\'Hare - Brainandforce, CC BY 4.0');

  // glossary terms for tips.js (loaded after this file)
  SE.TIPS_EXTRA = (SE.TIPS_EXTRA || []).concat([
    [['qubit', 'qubits'], 'qubit', 'Qubit (quantum bit): can be 0, 1 or a superposition of both. Measuring it gives 0 or 1 at random. n qubits hold 2ⁿ amplitudes at once.'],
    [['superposition'], 'superpos', 'Superposition: a qubit in a mix of 0 and 1 at the same time, until it is measured.'],
    [['entanglement', 'entangled'], 'entangle', 'Entanglement: two or more qubits share one state. Measure one and you instantly know the others. Needed for every quantum speed-up.'],
    [['interference'], 'interfere', 'Interference: amplitudes can be negative, so paths to wrong answers cancel and paths to right answers add up.'],
    [['decoherence'], 'decoh', 'Decoherence: noise from the environment destroys the quantum state. Coherence time = how long a qubit keeps it.'],
    [['coherence time', 'coherence'], 'coherence', 'Coherence time: how long a qubit keeps its quantum state before noise ruins it (microseconds for superconducting qubits, seconds for ions).'],
    [['logical qubit', 'logical qubits'], 'logicalq', 'Logical qubit: one reliable qubit built from many noisy physical qubits with error correction (often 100 or more physical per logical).'],
    [['error correction'], 'qec', 'Quantum error correction: spread information over many qubits and check them constantly so errors are fixed faster than they appear.'],
    [['dilution refrigerator', 'dilution fridge'], 'dilfridge', 'Dilution refrigerator: a cryostat that mixes helium-3 and helium-4 to reach about 0.01 kelvin, needed for superconducting qubits.'],
    [['transmon'], 'transmon', 'Transmon: a superconducting qubit (Yale, 2007) - a tiny circuit with a Josephson junction that acts like an artificial atom.'],
    [['trapped-ion', 'trapped ions', 'ions'], 'ion', 'Trapped-ion qubits: single charged atoms held in a vacuum by electric fields and controlled by lasers. Very accurate, slower gates.'],
    [['Shor\'s algorithm', 'Shor'], 'shor', 'Shor\'s algorithm (1994): factors large numbers exponentially faster than any known classical method. Enough qubits would break RSA encryption.'],
    [['Grover'], 'grover', 'Grover\'s algorithm (1996): searches N items in about √N steps.'],
    [['post-quantum cryptography', 'post-quantum crypto', 'PQC'], 'pqc', 'Post-quantum cryptography: encryption based on maths (e.g. lattices) that quantum computers cannot break. NIST standards: August 2024.'],
    [['Q-Day'], 'qday', 'Q-Day: the day a quantum computer breaks today\'s public-key encryption (RSA, elliptic curves). Forecasts range from the early 2030s to the 2040s.'],
    [['fidelity'], 'fidelity', 'Gate fidelity: how often a quantum gate does exactly the right thing. 99.9% means one error in a thousand gates.'],
    [['Hadamard'], 'hadamard', 'Hadamard (H) gate: turns a 0 or 1 into an equal superposition. Two in a row undo each other.'],
    [['CNOT'], 'cnot', 'CNOT (controlled NOT): flips the target qubit only when the control qubit is 1. With an H gate it creates entanglement.'],
    [['Bloch sphere'], 'bloch', 'Bloch sphere: a picture of one qubit as an arrow on a ball. North pole = 0, south pole = 1, anywhere else = a superposition.'],
    [['quantum annealer', 'quantum annealing'], 'anneal', 'Quantum annealing: a special-purpose quantum machine (D-Wave) that settles into low-energy answers of optimisation problems.']
  ]);
})();
