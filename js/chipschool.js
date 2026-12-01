/* ============================================================================
 * SILICON EMPIRE - 🎓 Chip School: how a chip works, for beginners
 *  Follows "UNIVERSAL VISUAL AI TEACHER - MASTER PROMPT" (CPU vs GPU folder):
 *  intuition first (analogy + its limits + the real principle) -> mostly REAL photos,
 *  diagrams clearly labelled -> mechanism in a fixed order (inputs, parts, process,
 *  cause & effect, outputs/limits/failures, real uses) -> comparisons -> data & maths
 *  with an unsolved exercise -> checkpoints that wait for YOUR answer -> lesson summary.
 *  Hands-on simulators inside the game: transistor switch, logic gates, 4-bit adder,
 *  a tiny CPU you step through, and the chip-making line in real photos.
 *  The 5 simulations and 5 videos were checked on 2026-12-01 (pages load; video title,
 *  channel and length read from YouTube). Progress is kept on this device only.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const H = U.h, esc = H.esc;
  /* ---------------------------------------------------------------- progress (this device only) */
  const KEY = 'se_chipschool';
  let P = { done: {}, ans: {} };
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.done) P = j; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  const C = U.cs = U.cs || { l: 0, vg: 0, gate: 'AND', a: 0, b: 0, x: [0, 1, 0, 1], y: [0, 0, 1, 1], step: 0, fab: 0 };

  /* ---------------------------------------------------------------- shared pieces */
  const photo = (src, cap) => `<figure class="cs-ph"><img src="img/${src}" alt="" loading="lazy"><figcaption><span class="tag real">REAL PHOTO</span> ${esc(cap)}</figcaption></figure>`;
  const diagram = (svg, cap) => `<figure class="cs-dg">${svg}<figcaption><span class="tag syn">DIAGRAM · SIMPLIFIED</span> ${esc(cap)}</figcaption></figure>`;
  const mech = (m) => `<div class="cs-mech">${[['1 · Inputs', m[0]], ['2 · Parts & their jobs', m[1]], ['3 · What happens, step by step', m[2]], ['4 · Cause → effect', m[3]], ['5 · Outputs, limits & failures', m[4]], ['6 · Where it is used', m[5]]].map(r => `<div><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}</div>`;
  const intuition = (o) => `<div class="cs-int"><div><b class="c">WHAT IT IS</b>${o.what}</div><div><b class="a">WHY IT MATTERS</b>${o.why}</div><div><b class="g">THINK OF IT LIKE…</b>${o.like}<small><b class="m">Where the comparison breaks:</b> ${o.limit}</small></div><div><b class="m">THE REAL PRINCIPLE</b>${o.real}</div></div>`;
  const summary = (s) => `<div class="cs-sum"><h4>LESSON SUMMARY</h4><div><b>Main idea</b>${s[0]}</div><div><b>Key words</b>${s[1]}</div><div><b>Rule / formula</b>${s[2]}</div><div><b>In real life</b>${s[3]}</div><div><b class="r">Common mistake</b>${s[4]}</div></div>`;
  function check(id, q, opts, a, why) {
    const pick = P.ans[id];
    const done = pick != null;
    return `<div class="cs-q"><b>🧠 CHECKPOINT</b><p>${q}</p><div class="cs-opts">${opts.map((o, i) => `<button class="btn sm ${done ? (i === a ? 'acid' : i === pick ? 'red' : '') : ''}" data-act="csAns" data-q="${id}" data-i="${i}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${done ? `<p class="${pick === a ? 'g' : 'r'}" style="margin:8px 0 0">${pick === a ? '✔ Right.' : '✘ Not quite: the answer is “' + esc(opts[a]) + '”.'} ${why}</p>` : '<p class="muted" style="margin:8px 0 0;font-size:12px">Pick your answer first: the explanation appears after you choose.</p>'}</div>`;
  }

  /* ---------------------------------------------------------------- simulator 1: the transistor switch */
  function simTransistor() {
    const vg = C.vg, vth = 0.7, on = vg > vth, I = on ? Math.min(1, Math.pow((vg - vth) / 4.3, 2) * 1.6 + 0.08) : 0;
    const dots = on ? [0, 1, 2, 3, 4].map(k => `<circle r="5" fill="#00E5FF"><animateMotion dur="${(1.6 - I).toFixed(2)}s" begin="${k * 0.3}s" repeatCount="indefinite" path="M110 205 L490 205"/></circle>`).join('') : '';
    const svg = `<svg viewBox="0 0 600 300" class="cs-svg">
      <rect x="40" y="190" width="520" height="90" rx="6" fill="#1a1030" stroke="#5a3a8a"/><text x="300" y="270" fill="#b9a6e0" font-size="13" text-anchor="middle">p-type silicon (the body)</text>
      <rect x="60" y="180" width="110" height="40" rx="6" fill="#0b3550" stroke="#00E5FF"/><text x="115" y="205" fill="#fff" font-size="13" text-anchor="middle">SOURCE n+</text>
      <rect x="430" y="180" width="110" height="40" rx="6" fill="#0b3550" stroke="#00E5FF"/><text x="485" y="205" fill="#fff" font-size="13" text-anchor="middle">DRAIN n+</text>
      <rect x="170" y="${on ? 196 : 200}" width="260" height="${on ? 18 : 0}" fill="#00E5FF" opacity="${(0.25 + I * 0.6).toFixed(2)}"/>
      <rect x="180" y="168" width="240" height="10" fill="#d8dde6"/><text x="300" y="162" fill="#9fb0c2" font-size="11" text-anchor="middle">thin glass layer (oxide)</text>
      <rect x="180" y="110" width="240" height="40" rx="6" fill="#3a2a00" stroke="#FFC940"/><text x="300" y="135" fill="#FFC940" font-size="14" text-anchor="middle">GATE  ${vg.toFixed(1)} V</text>
      ${on ? '<text x="300" y="232" fill="#00E5FF" font-size="12" text-anchor="middle">channel of electrons: the switch is ON</text>' : '<text x="300" y="232" fill="#ff5c7a" font-size="12" text-anchor="middle">no channel: the switch is OFF</text>'}
      ${dots}
      <path d="M485 180 V60 H560" stroke="#9fb0c2" fill="none"/><circle cx="572" cy="60" r="16" fill="${on ? '#B6FF00' : '#222'}" opacity="${on ? (0.35 + I * 0.65).toFixed(2) : 1}" stroke="#B6FF00"/><text x="572" y="96" fill="#9fb0c2" font-size="11" text-anchor="middle">lamp</text>
      <path d="M115 180 V60 H40" stroke="#9fb0c2" fill="none"/><text x="40" y="52" fill="#9fb0c2" font-size="11">0 V</text></svg>`;
    return `<div class="cs-sim"><h4>🔬 TRY IT: the transistor switch</h4>${diagram(svg, 'An n-channel MOSFET seen from the side. Real ones are about 50 nm wide; the dots are a picture of current, not real electrons.')}
      <div class="row-btns"><span>Gate voltage:</span><div class="seg">${[0, 0.5, 1, 2, 3.3, 5].map(v => `<button data-act="csVg" data-v="${v}" class="${C.vg === v ? 'on' : ''}">${v} V</button>`).join('')}</div></div>
      <p class="muted" style="font-size:12.5px">Prediction first: what happens at 0.5 V? Then try it. The switch turns on above the <b>threshold voltage</b> (here 0.7 V, a typical teaching value). More gate voltage → a thicker channel → more current (brighter lamp).</p></div>`;
  }
  /* ---------------------------------------------------------------- simulator 2: logic gates */
  const GATES = { NOT: [(a) => 1 - a, 2, 'Flips the input: 1 → 0, 0 → 1.'], AND: [(a, b) => a & b, 6, 'Output 1 only if A AND B are 1.'], OR: [(a, b) => a | b, 6, 'Output 1 if A OR B (or both) is 1.'], NAND: [(a, b) => 1 - (a & b), 4, 'NOT-AND. Any other gate can be built from NANDs alone.'], XOR: [(a, b) => a ^ b, 12, 'Output 1 if the inputs are DIFFERENT. The heart of adding.'] };
  function simGates() {
    const g = GATES[C.gate], one = C.gate === 'NOT', out = one ? g[0](C.a) : g[0](C.a, C.b);
    const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    const lamp = (v, x, y, l) => `<circle cx="${x}" cy="${y}" r="18" fill="${v ? '#B6FF00' : '#1b2430'}" stroke="${v ? '#B6FF00' : '#3a4a5c'}" ${v ? 'filter="url(#csGlow)"' : ''}/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="${v ? '#000' : '#9fb0c2'}" font-weight="700">${v}</text><text x="${x}" y="${y + 36}" text-anchor="middle" font-size="12" fill="#9fb0c2">${l}</text>`;
    const svg = `<svg viewBox="0 0 520 170" class="cs-svg"><defs><filter id="csGlow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      ${lamp(C.a, 60, one ? 85 : 50, 'A')}${one ? '' : lamp(C.b, 60, 120, 'B')}
      <path d="M78 ${one ? 85 : 50} H200" stroke="${C.a ? '#B6FF00' : '#3a4a5c'}" stroke-width="3"/>
      ${one ? '' : `<path d="M78 120 H200" stroke="${C.b ? '#B6FF00' : '#3a4a5c'}" stroke-width="3"/>`}
      <rect x="200" y="35" width="140" height="100" rx="18" fill="#0b1220" stroke="#00E5FF" stroke-width="2"/><text x="270" y="92" text-anchor="middle" font-size="24" fill="#00E5FF" font-weight="800">${C.gate}</text>
      <path d="M340 85 H440" stroke="${out ? '#B6FF00' : '#3a4a5c'}" stroke-width="3"/>${lamp(out, 460, 85, 'OUT')}</svg>`;
    return `<div class="cs-sim"><h4>🔬 TRY IT: logic gates</h4><div class="seg" style="margin-bottom:8px">${Object.keys(GATES).map(k => `<button data-act="csGate" data-v="${k}" class="${C.gate === k ? 'on' : ''}">${k}</button>`).join('')}</div>
      <div class="grid2"><div>${diagram(svg, 'Click the inputs below. 1 = high voltage, 0 = low voltage.')}<div class="row-btns"><button class="btn sm ${C.a ? 'acid' : ''}" data-act="csIn" data-k="a">A = ${C.a}</button>${one ? '' : `<button class="btn sm ${C.b ? 'acid' : ''}" data-act="csIn" data-k="b">B = ${C.b}</button>`}</div></div>
      <div><table class="t"><tr>${one ? '<th>A</th>' : '<th>A</th><th>B</th>'}<th>OUT</th></tr>${rows.map(r => { const o = one ? g[0](r[0]) : g[0](r[0], r[1]), cur = one ? r[0] === C.a : r[0] === C.a && r[1] === C.b; return `<tr class="${cur ? 'me' : ''}">${r.map(v => `<td class="mono">${v}</td>`).join('')}<td class="mono ${o ? 'g' : ''}">${o}</td></tr>`; }).join('')}</table>
      <p style="font-size:12.5px">${esc(g[2])}<br><span class="muted">Built from <b>${g[1]}</b> transistors in CMOS (typical design).</span></p></div></div></div>`;
  }
  /* ---------------------------------------------------------------- simulator 3: 4-bit adder */
  function simAdder() {
    const n = (v) => v.reduce((a, b, i) => a + b * Math.pow(2, i), 0);
    let carry = 0; const sum = [], cs = [];
    for (let i = 0; i < 4; i++) { const t = C.x[i] + C.y[i] + carry; sum.push(t % 2); carry = t > 1 ? 1 : 0; cs.push(carry); }
    const bits = (arr, k) => [3, 2, 1, 0].map(i => `<button class="btn sm cs-bit ${arr[i] ? 'acid' : ''}" data-act="csBit" data-k="${k}" data-i="${i}">${arr[i]}</button>`).join('');
    return `<div class="cs-sim"><h4>🔬 TRY IT: adding with gates (a 4-bit ripple adder)</h4>
      <div class="cs-add"><div><small>A</small>${bits(C.x, 'x')}<b>= ${n(C.x)}</b></div><div><small>B</small>${bits(C.y, 'y')}<b>= ${n(C.y)}</b></div>
      <div><small>carry</small>${[3, 2, 1, 0].map(i => `<span class="cs-c ${cs[i] ? 'on' : ''}">${cs[i]}</span>`).join('')}<b></b></div>
      <div class="tot"><small>SUM</small>${carry ? '<span class="cs-c on">1</span>' : ''}${[3, 2, 1, 0].map(i => `<span class="cs-s ${sum[i] ? 'on' : ''}">${sum[i]}</span>`).join('')}<b>= ${n(sum) + carry * 16}</b></div></div>
      <p class="muted" style="font-size:12.5px">Each column is one <b>full adder</b> (2 XOR + 2 AND + 1 OR gates, about 28 transistors). It adds A, B and the carry from the column on its right. Bit values from right to left: 1, 2, 4, 8.${carry ? ' <b class="a">Overflow:</b> the answer needs a 5th bit (16).' : ''}</p></div>`;
  }
  /* ---------------------------------------------------------------- simulator 4: a tiny CPU */
  const PROG = [['LOAD A, 5', 'A ← 5'], ['LOAD B, 3', 'B ← 3'], ['ADD A, B', 'A ← A + B'], ['OUT A', 'show A on the display'], ['HALT', 'stop']];
  function cpuState(step) {
    const s = { pc: 0, ir: '—', a: 0, b: 0, out: '', ph: 'FETCH', note: 'Ready. Press Step.' };
    for (let k = 0; k < step; k++) {
      const i = Math.floor(k / 3), ph = k % 3; if (i >= PROG.length) break;
      if (ph === 0) { s.ph = 'FETCH'; s.ir = PROG[i][0]; s.note = 'FETCH: read the instruction at address ' + i + ' from memory (ROM) into the instruction register.'; }
      if (ph === 1) { s.ph = 'DECODE'; s.note = 'DECODE: the control unit works out what “' + PROG[i][0] + '” means and which parts to switch on.'; }
      if (ph === 2) { s.ph = 'EXECUTE'; s.pc = i + 1;
        if (i === 0) s.a = 5; if (i === 1) s.b = 3; if (i === 2) s.a = s.a + s.b; if (i === 3) s.out = String(s.a);
        s.note = 'EXECUTE: ' + PROG[i][1] + (i === 2 ? ' (the ALU adds them with gates like the adder above).' : '.') + (i === 4 ? ' Program finished.' : ' The program counter moves to ' + (i + 1) + '.'); }
    }
    return s;
  }
  function simCpu() {
    const s = cpuState(C.step), cur = Math.min(PROG.length - 1, Math.floor(Math.max(0, C.step - 1) / 3)), last = C.step >= PROG.length * 3;
    const ph = ['FETCH', 'DECODE', 'EXECUTE'].map(p => `<span class="cs-ph2 ${s.ph === p && C.step ? 'on' : ''}">${p}</span>`).join('<i>→</i>');
    return `<div class="cs-sim"><h4>🔬 TRY IT: step through a tiny CPU</h4><div class="cs-phases">${ph}</div>
      <div class="grid2"><div><table class="t"><tr><th>Address</th><th>Instruction (in ROM)</th></tr>${PROG.map((p, i) => `<tr class="${C.step && i === cur ? 'me' : ''}"><td class="mono">${i}</td><td class="mono">${p[0]}</td></tr>`).join('')}</table></div>
      <div class="cs-regs"><div><small>PC (program counter)</small><b>${s.pc}</b></div><div><small>IR (instruction register)</small><b class="mono">${esc(s.ir)}</b></div><div><small>Register A</small><b class="c">${s.a}</b></div><div><small>Register B</small><b class="c">${s.b}</b></div><div><small>Display</small><b class="g">${s.out || '·'}</b></div></div></div>
      <p class="cs-note">${esc(s.note)}</p>
      <div class="row-btns"><button class="btn cyan" data-act="csStep" ${last ? 'disabled' : ''}>Step ▶</button><button class="btn sm" data-act="csReset">Restart</button><span class="muted" style="font-size:12px">Step ${C.step} of ${PROG.length * 3} · a real CPU does billions of these steps per second, several at once.</span></div></div>`;
  }
  /* ---------------------------------------------------------------- photo sequence: making a chip */
  const FAB = [['polysi.jpg', 'Sand → pure silicon', 'Quartz sand (silicon dioxide) is purified into polysilicon that is 99.9999999% pure: “nine nines”.'],
    ['ingot.jpg', 'Grow a crystal', 'A seed is dipped into molten silicon (about 1,420 °C) and slowly pulled up: one perfect crystal, the ingot (Czochralski method).'],
    ['wafer.jpg', 'Slice into wafers', 'The ingot is sawn into thin disks and polished mirror-flat. Today 300 mm wide, under 1 mm thick.'],
    ['cleanroom.jpg', 'Into the clean room', 'One dust speck can kill a chip, so fabs filter the air to thousands of times cleaner than a hospital operating room.'],
    ['stepper.jpg', 'Print with light (lithography)', 'A light-sensitive coating is exposed through a mask, like a photo slide. Modern EUV machines use 13.5 nm light.'],
    ['implant.jpg', 'Change the silicon (doping)', 'Ions of boron or phosphorus are fired into the exposed areas, creating the n and p regions of each transistor.'],
    ['waferdies.jpg', 'Repeat, layer after layer', 'Etch, deposit metal, polish… repeated hundreds of times over weeks. One wafer ends up holding hundreds of chips (dies).'],
    ['prober.jpg', 'Test every die', 'Needles touch each die and run tests. Bad dies are marked; the share of good ones is the yield.'],
    ['bonding.jpg', 'Cut and connect', 'The wafer is sawn apart. Each good die is mounted and wired to its package with gold wires thinner than a hair (or tiny solder bumps).'],
    ['cpu4004.jpg', 'A finished chip', 'Sealed, tested again, labelled and shipped. This is the Intel 4004 of 1971: the first commercial microprocessor.']];
  function simFab() {
    const k = C.fab, f = FAB[k];
    return `<div class="cs-sim"><h4>🏭 FROM SAND TO CHIP · step ${k + 1} of ${FAB.length}</h4>${photo(f[0], f[1] + '. (See Roadmap → Credits for the photographer.)')}
      <p><b class="c">${esc(f[1])}:</b> ${esc(f[2])}</p><div class="row-btns"><button class="btn sm" data-act="csFab" data-v="-1" ${k ? '' : 'disabled'}>◀ Back</button><button class="btn sm cyan" data-act="csFab" data-v="1" ${k < FAB.length - 1 ? '' : 'disabled'}>Next ▶</button><span class="cs-dots">${FAB.map((_, i) => `<i class="${i === k ? 'on' : i < k ? 'was' : ''}"></i>`).join('')}</span></div></div>`;
  }
  /* ---------------------------------------------------------------- chart: transistors per chip (log scale) */
  const MOORE = [[1971, 2300, 'Intel 4004'], [1978, 29000, 'Intel 8086'], [1985, 275000, 'Intel 386'], [1993, 3100000, 'Pentium'], [2000, 42000000, 'Pentium 4'], [2006, 291000000, 'Core 2 Duo'], [2011, 1160000000, 'Core i7 (Sandy Bridge)'], [2020, 16000000000, 'Apple M1'], [2023, 92000000000, 'Apple M3 Max']];
  function chartMoore() {
    const W = 640, Hh = 300, x = (y) => 60 + (y - 1970) / 55 * (W - 90), yv = (v) => Hh - 40 - (Math.log10(v) - 3) / 8 * (Hh - 70);
    let g = '';
    for (let e = 3; e <= 11; e++) g += `<line x1="60" x2="${W - 20}" y1="${yv(Math.pow(10, e))}" y2="${yv(Math.pow(10, e))}" stroke="#1b2734"/><text x="54" y="${yv(Math.pow(10, e)) + 4}" fill="#9fb0c2" font-size="11" text-anchor="end">${['1k', '10k', '100k', '1M', '10M', '100M', '1B', '10B', '100B'][e - 3]}</text>`;
    for (let y = 1970; y <= 2025; y += 10) g += `<text x="${x(y)}" y="${Hh - 18}" fill="#9fb0c2" font-size="11" text-anchor="middle">${y}</text>`;
    const pts = MOORE.map(m => x(m[0]) + ',' + yv(m[1])).join(' ');
    const trend = `M${x(1971)},${yv(2300)} L${x(2023)},${yv(2300 * Math.pow(2, (2023 - 1971) / 2))}`;
    return `<svg viewBox="0 0 ${W} ${Hh}" class="cs-svg">${g}<path d="${trend}" stroke="#FF00C8" stroke-dasharray="6 5" stroke-width="2" fill="none"/><polyline points="${pts}" fill="none" stroke="#00E5FF" stroke-width="3"/>
      ${MOORE.map(m => `<circle cx="${x(m[0])}" cy="${yv(m[1])}" r="5" fill="#00E5FF"/><text x="${m[0] > 2015 ? x(m[0]) - 9 : x(m[0]) + 7}" y="${yv(m[1]) - 7}" fill="#e6edf5" font-size="10.5" text-anchor="${m[0] > 2015 ? 'end' : 'start'}">${m[2]}</text>`).join('')}
      <text x="${W - 24}" y="${Hh - 52}" fill="#FF00C8" font-size="11" text-anchor="end">dashed: “doubles every 2 years” (Moore 1975)</text><text x="14" y="18" fill="#9fb0c2" font-size="11">Transistors per chip (log scale: each line is 10×)</text></svg>`;
  }

  /* ---------------------------------------------------------------- the lessons */
  const L = [
    { id: 'what', icon: '💡', t: 'What is a chip?', lvl: 'Beginner', body: () =>
      intuition({ what: 'A chip (integrated circuit) is a thin slice of silicon carrying millions or billions of tiny switches called <b>transistors</b>, plus the metal wires that join them.', why: 'Every phone, car, bank card, game console and AI system runs on chips. Making faster, cheaper chips is what this whole game is about.',
        like: 'A huge city of light switches. Each switch can turn others on or off, so a pattern of switches can follow rules: “if this and this, then that”.', limit: 'Nobody flips these switches by hand: electricity flips them, billions of times a second, and the “city” is smaller than a fingernail.', real: 'A transistor is a switch controlled by voltage. Wired together, switches make logic; logic makes arithmetic and memory; those make a computer.' })
      + `<div class="cs-gal">${photo('die4004.jpg', 'The Intel 4004 die (1971): 2,300 transistors on 12 mm². The lines are its wires.')}${photo('cpu4004.jpg', 'The same chip in its package: the legs carry power and signals in and out.')}${photo('modernboard.jpg', 'A modern board: the big square under the cooler is the processor chip.')}</div>`
      + mech(['Electricity (power), the program (instructions) and data (numbers, keys pressed).', 'Transistors (switches), wires (metal layers), the package with its pins.', 'Instructions arrive as patterns of 1s and 0s → transistors switch → patterns move through logic → new patterns come out.', 'A changed voltage at one transistor changes the next ones: a chain reaction that follows the circuit’s design.', 'Results (numbers, pictures, sound), plus heat. Limits: speed of switching, heat, cost per transistor. Failures: overheating, manufacturing defects.', 'Processors (CPUs), graphics chips (GPUs), memory, phone chips, car controllers, AI accelerators.'])
      + check('what1', 'A chip mostly contains…', ['Tiny light bulbs', 'Billions of voltage-controlled switches (transistors)', 'Small hard disks', 'Liquid that stores numbers'], 1, 'Everything a chip does is built from transistors switching on and off.')
      + summary(['A chip is silicon covered in transistors (switches) wired together to follow rules.', 'Chip / integrated circuit, die, transistor, package.', 'More transistors → more work per chip (but more heat and cost).', 'Every electronic device you own.', 'Thinking a chip “thinks”: it only switches voltages exactly as it was designed and programmed to.']) },
    { id: 'trans', icon: '🔌', t: 'The transistor: a switch made of silicon', lvl: 'Beginner', body: () =>
      intuition({ what: 'A transistor is a switch with no moving parts. A small voltage on its <b>gate</b> decides whether current can flow from the <b>source</b> to the <b>drain</b>.', why: 'It replaced vacuum tubes (hot, big, unreliable). Being tiny and fast, it made computers small enough for desks and pockets.',
        like: 'A water tap: the handle (gate) controls whether water (current) flows through the pipe (channel).', limit: 'A tap needs force on the handle; the gate draws almost no current. It only needs a voltage, so it uses very little energy to hold a state.', real: 'In a MOSFET, a positive gate voltage pulls electrons into a thin channel under an insulating layer. Above the threshold voltage the channel conducts: ON. Below it: OFF.' })
      + `<div class="cs-gal">${photo('tube.jpg', 'Vacuum tubes: what computers used before transistors (ENIAC had 17,468).')}${photo('transistor.jpg', 'Early separate (discrete) transistors.')}${photo('eniac.jpg', 'ENIAC (1946): a room-sized computer built from tubes.')}</div>`
      + simTransistor()
      + mech(['A gate voltage (the control) and a supply voltage across source and drain.', 'Source and drain (n-type silicon), the channel area (p-type), a very thin glass (oxide) layer, the gate electrode.', 'Gate voltage rises → electrons gather under the oxide → above the threshold a channel forms → current flows.', 'Higher gate voltage → stronger channel → more current; gate voltage removed → channel vanishes → OFF.', 'Output: ON/OFF current (a 1 or a 0). Limits: a little leakage even when OFF; heat from switching. Failure: too much voltage breaks the oxide.', 'Every digital chip; also amplifiers in radios and phone signals.'])
      + `<table class="t"><tr><th></th><th>Vacuum tube</th><th>Transistor (1947 → today)</th></tr><tr><td>Size</td><td>a thumb</td><td>~50 nm today (1,000× thinner than a hair)</td></tr><tr><td>Power to stay on</td><td>heater ~1 W</td><td>almost none (only when switching)</td></tr><tr><td>Life</td><td>burns out like a bulb</td><td>decades</td></tr><tr><td>Count per computer</td><td>ENIAC: 17,468 tubes</td><td>Apple M1: 16 billion transistors</td></tr></table>`
      + check('tr1', 'Prediction: the gate is at 0.5 V and the threshold is 0.7 V. Is the switch ON or OFF?', ['ON', 'OFF', 'Half on, lamp at 50%'], 1, '0.5 V is below the 0.7 V threshold, so no channel forms. Try 0.5 V in the simulator above to see it.')
      + summary(['A transistor is a voltage-controlled switch: gate ON → current flows from source to drain.', 'Gate, source, drain, channel, threshold voltage, MOSFET.', 'ON when V(gate) > V(threshold); otherwise OFF.', 'Billions per processor; the reason phones fit in a pocket.', 'Thinking current flows INTO the gate: the gate is insulated, it only needs a voltage.']) },
    { id: 'gates', icon: '🔀', t: 'Logic gates: switches that follow rules', lvl: 'Beginner', body: () =>
      intuition({ what: 'A logic gate is a few transistors wired so the output follows a rule, like AND, OR or NOT, on inputs that are 1 (high voltage) or 0 (low voltage).', why: 'Gates are the alphabet of every digital chip: adding, comparing, remembering and deciding are all made of gates.',
        like: 'Two switches in a row (both must be on: AND) or side by side (either one: OR) to light a lamp.', limit: 'Real CMOS gates use pairs of transistors that pull the output to high OR low, so almost no current flows except while switching.', real: 'CMOS: a NOT gate is 2 transistors, a NAND 4. Any logic at all can be built from NAND gates alone.' })
      + simGates()
      + mech(['Input voltages A and B (1 or 0) and the power supply.', 'Transistors in pull-up (to 1) and pull-down (to 0) networks.', 'Inputs switch some transistors on and others off → the output is connected either to the supply (1) or to ground (0).', 'Change one input → within picoseconds the output follows the gate’s rule.', 'One output bit. Limit: each gate takes a tiny time to switch (gate delay); long chains of gates limit the clock speed.', 'Every decision in a chip: “is this number zero?”, “are these equal?”, “which instruction is this?”'])
      + check('g1', 'Which gate gives output 1 ONLY when the two inputs are different?', ['AND', 'OR', 'XOR', 'NAND'], 2, 'XOR = “exclusive OR”. 0,1 and 1,0 give 1; 0,0 and 1,1 give 0. That is exactly the “sum” digit when you add two bits.')
      + summary(['A few transistors make a gate; a gate turns input bits into an output bit by a fixed rule.', 'Bit, logic gate, AND, OR, NOT, NAND, XOR, truth table, CMOS.', 'AND = A·B, OR = A+B, NOT = Ā, XOR = A⊕B.', 'Calculators, CPUs, traffic-light controllers.', 'Mixing up OR and XOR: OR is also 1 when BOTH inputs are 1.']) },
    { id: 'add', icon: '➕', t: 'Adding numbers with gates', lvl: 'Beginner → Intermediate', body: () =>
      intuition({ what: 'Computers count in <b>binary</b> (only 0 and 1). An <b>adder</b> made of gates adds binary numbers the same way you add on paper: column by column, carrying 1.', why: 'Arithmetic is most of what a processor does. The adder is the core of the ALU (arithmetic logic unit).',
        like: 'Adding 9 + 3 on paper: write 2, carry 1 to the next column. In binary each column can only hold 0 or 1, so you carry as soon as you reach 2.', limit: 'On paper you go slowly from right to left; a fast chip uses clever carry-lookahead circuits so it does not wait for every carry to ripple.', real: 'Sum bit = A XOR B XOR carry-in; carry-out = (A AND B) OR (carry-in AND (A XOR B)).' })
      + simAdder()
      + `<div class="formula">Binary place values: 8 4 2 1 → 1011 = 8 + 0 + 2 + 1 = <b>11</b><small>Each extra bit doubles the largest number: 4 bits → 0-15, 8 bits → 0-255, 32 bits → about 4.3 billion, 64 bits → about 18 quintillion.</small></div>`
      + mech(['Two binary numbers (A and B) and a carry-in of 0.', 'One full adder per bit, each made of XOR, AND and OR gates.', 'The rightmost adder adds its bits → gives a sum bit and a carry → the next adder adds its bits plus that carry → and so on.', 'A carry can ripple all the way left: 0111 + 0001 changes every column.', 'The sum (and an overflow flag if it is too big). Limit: ripple delay grows with the number of bits.', 'Every ALU: counting, addresses, graphics, AI maths (billions of additions per second).'])
      + check('a1', 'In the adder above, set A = 0111 (7) and B = 0001 (1). What is the sum in binary?', ['0111', '1000', '1111', '0110'], 1, '7 + 1 = 8 = 1000. The carry ripples through every column: the slowest case for a ripple adder.')
      + summary(['Gates can add: one full adder per bit, carries passed to the left.', 'Binary, bit, full adder, carry, ALU, overflow.', 'sum = A ⊕ B ⊕ c, carry = A·B + c·(A ⊕ B).', 'The ALU of every processor.', 'Reading binary left-to-right as ones-tens-hundreds: the place values are 1, 2, 4, 8… from the RIGHT.']) },
    { id: 'cpu', icon: '🧠', t: 'The CPU: fetch, decode, execute', lvl: 'Intermediate', body: () =>
      intuition({ what: 'A CPU (processor) repeats one loop forever: <b>fetch</b> the next instruction from memory, <b>decode</b> what it means, <b>execute</b> it. A program is just a list of these instructions.', why: 'This loop lets the same chip run a calculator, a game or a browser: only the program changes.',
        like: 'A cook following a recipe: read the next line, understand it, do it, move to the next line.', limit: 'A cook may skip or improvise; a CPU does exactly what the instruction says, at a rhythm set by the clock.', real: 'A clock ticks millions to billions of times a second. Each tick moves the loop forward. The program counter (PC) holds the address of the next instruction.' })
      + `<div class="cs-gal">${photo('busicomboard.jpg', 'The Busicom calculator board (1971): the 4004 CPU with its ROM (program) and RAM (numbers) chips.')}${photo('crystal.jpg', 'A quartz crystal: the clock that sets the CPU’s rhythm.')}${photo('core.jpg', 'Magnetic core memory: how computers stored numbers before memory chips.')}</div>`
      + simCpu()
      + mech(['The program (in ROM or RAM), data, and clock ticks.', 'Program counter (PC), instruction register (IR), control unit (decoder), registers (tiny fast storage), ALU (the adder and friends).', 'PC → memory → instruction into IR → control unit decodes → ALU / registers do the work → PC moves on.', 'The clock: a faster clock → more loops per second, but more heat. A jump instruction changes the PC → the program can loop and make decisions.', 'Results in registers and memory, output to screens and ports. Limits: memory is slower than the CPU (it waits); heat limits the clock. Failures: a bug in the program, a crash.', 'Every computer. Modern CPUs run many instructions at once (pipelines, several cores), but the loop is the same.'])
      + check('c1', 'In the tiny CPU, which step reads the instruction out of memory?', ['Fetch', 'Decode', 'Execute'], 0, 'Fetch brings the instruction from memory into the instruction register; decode works out its meaning; execute does it.')
      + summary(['A CPU loops fetch → decode → execute, driven by a clock.', 'Instruction, program, program counter, register, ALU, clock, cycle.', 'Clock period T = 1 / f.', 'The CPU in your phone does this billions of times per second.', 'Thinking a faster clock always means a faster computer: work per tick (and memory speed) matter as much.']) },
    { id: 'make', icon: '🏭', t: 'How chips are made', lvl: 'Intermediate', body: () =>
      intuition({ what: 'Chips are printed onto silicon wafers using light, chemicals and heat, layer by layer, in clean rooms. One wafer carries hundreds of chips.', why: 'Making chips is the hardest manufacturing on Earth. A modern fab costs over $20 billion. It is also a key part of this game (Industry tab).',
        like: 'Printing photos: a mask is like a negative; light copies its pattern onto the wafer’s coating.', limit: 'A photo is one layer; a chip needs 50-100+ precisely aligned layers, with features thousands of times smaller than a printed dot.', real: 'Photolithography + doping + etching + deposition, repeated. Yield = the share of dies that work; one defect usually kills a die.' })
      + simFab()
      + mech(['Very pure silicon, chemicals, gases, masks (the design), huge amounts of clean water and power.', 'Crystal pullers, saws, lithography scanners, ion implanters, etchers, testers, packaging lines.', 'Ingot → wafer → (coat → expose → develop → etch / implant / deposit) × hundreds → test → cut → package → test.', 'Smaller features → more chips per wafer and faster transistors, but every defect matters more → yield falls unless the factory is cleaner.', 'Finished chips. Limits: cost, yield, physics of light (that is why EUV was needed). Failures: dust, misaligned layers, contamination.', 'TSMC, Samsung and Intel fabs; in this game, your Industry tab.'])
      + check('m1', 'Why must chip factories be so clean?', ['To make the chips shiny', 'One dust speck can break the tiny wires and kill a chip', 'Dust makes chips heavier', 'Customers inspect the factory'], 1, 'A dust particle can be bigger than hundreds of transistors. That is why yield and clean rooms matter so much.')
      + summary(['Chips are printed in layers with light onto silicon wafers, then tested, cut and packaged.', 'Wafer, ingot, die, lithography, mask, doping, etching, clean room, yield.', 'Good chips per wafer = dies per wafer × yield.', 'Every chip in the world; TSMC makes most of the most advanced ones.', 'Thinking one chip is made at a time: hundreds are made together on each wafer.']) },
    { id: 'faster', icon: '🚀', t: 'Smaller, faster, hotter: Moore’s law & power', lvl: 'Intermediate', body: () =>
      intuition({ what: 'For 50 years, engineers shrank transistors so more fit on a chip. Gordon Moore noticed (1965, updated 1975) that the count doubled about every two years.', why: 'Shrinking made chips faster, cheaper and less power-hungry at the same time. It is the engine of the whole computer industry.',
        like: 'Writing smaller and smaller: the same page holds more words.', limit: 'You cannot write smaller than the ink drop. Transistors are now a few dozen atoms across, so shrinking is slower and costlier.', real: 'Dynamic power P = α·C·V²·f. Lower voltage saves power quadratically; a higher clock costs power linearly. Heat, not transistor count, now limits speed.' })
      + diagram(chartMoore(), 'Line = real transistor counts (manufacturer figures); dashed = doubling every 2 years from the 4004. Log scale.')
      + `<h4>Compare: four real chips</h4><table class="t"><tr><th>Chip</th><th>Year</th><th class="n">Transistors</th><th>Process</th><th class="n">Clock</th><th>Bits</th></tr>
        <tr><td><b>Intel 4004</b></td><td>1971</td><td class="n">2,300</td><td>10 µm</td><td class="n">740 kHz</td><td>4</td></tr><tr><td><b>Intel Pentium</b></td><td>1993</td><td class="n">3.1 million</td><td>0.8 µm</td><td class="n">60-66 MHz</td><td>32</td></tr>
        <tr><td><b>Apple M1</b></td><td>2020</td><td class="n">16 billion</td><td>5 nm (TSMC)</td><td class="n">3.2 GHz</td><td>64</td></tr><tr><td><b>NVIDIA H100</b> (GPU)</td><td>2022</td><td class="n">80 billion</td><td>4 nm (TSMC 4N)</td><td class="n">~1.8 GHz</td><td>—</td></tr></table>
        <p class="muted" style="font-size:11.5px">Sources: Intel (4004, Pentium), Apple newsroom Nov 2020 (M1), NVIDIA (H100). Process names after ~2010 are marketing labels, not one measured length. Trade-off: the GPU has more transistors but a lower clock, because it does thousands of simple jobs at once instead of a few complex ones fast.</p>
        <h4>Worked example: chip power</h4><div class="formula">P = α · C · V² · f<small>P = dynamic power (watts) · α = share of transistors switching each tick (activity, no unit) · C = switched capacitance (farads) · V = supply voltage (volts) · f = clock frequency (hertz)</small></div>
        <ol class="cs-steps"><li><b>Knowns:</b> α = 0.1, C = 100 nF = 100 × 10⁻⁹ F, V = 1.0 V, f = 3 GHz = 3 × 10⁹ Hz. <b>Unknown:</b> P.</li><li><b>Substitute:</b> P = 0.1 × (100 × 10⁻⁹) × (1.0)² × (3 × 10⁹)</li><li><b>Solve:</b> P = 0.1 × 100 × 3 × (10⁻⁹ × 10⁹) = <b>30 W</b></li><li><b>Interpret:</b> about a laptop chip under load. <b>Test assumptions:</b> we ignored leakage power (current that flows even when OFF), which adds 10-30% in real chips. α and C are illustrative values, not from one real chip.</li></ol>`
      + check('f1', 'EXERCISE: same chip, but the voltage is lowered to 0.8 V (everything else equal). What is P now?', ['30 W', '24 W', '19.2 W', '12 W'], 2, 'P = 0.1 × 100 nF × 0.8² × 3 GHz = 30 W × 0.64 = 19.2 W. Lowering V by 20% cuts power by 36%, because V is squared. That is why every new process tries to lower the voltage.')
      + check('f2', 'Clock period: the 4004 ran at 740 kHz. How long is one tick (T = 1/f)?', ['1.35 ms', '1.35 µs', '1.35 ns', '740 µs'], 1, 'T = 1 / 740,000 Hz ≈ 0.00000135 s = 1.35 µs. A 3 GHz chip ticks every 0.33 ns: in that time light travels only about 10 cm.')
      + summary(['Shrinking transistors doubled counts about every 2 years; now heat (power) is the main limit.', 'Moore’s law, process node, clock frequency, voltage, dynamic power, leakage.', 'P = α·C·V²·f; T = 1/f.', 'Phones lower voltage and clock when idle to save battery (DVFS).', 'Thinking the clock can rise forever: power and heat stopped clocks near 3-6 GHz around 2005.']) },
    { id: 'more', icon: '📚', t: 'Course summary & real simulations/videos', lvl: 'All levels', body: () => {
      const sims = [['Logic.ly demo', 'Logic.ly', 'https://logic.ly/demo/', 'Logic gates', 'Drag AND/OR/NOT gates, switches and bulbs; wire them.', 'Build an XOR from AND, OR and NOT. Predict its truth table first, then flip the switches.', 'Beginner', 'Ideal gates only (no voltages or delays). Free demo, no sign-up.'],
        ['n-MOSFET', 'Falstad Circuit Simulator', 'https://www.falstad.com/circuit/e-nmosfet.html', 'Transistor as a switch', 'Click the gate input to change its voltage; watch the current dots.', 'Predict the current at 0 V gate, then raise it. Find the voltage where current starts.', 'Beginner', 'Simplified transistor model; runs in the browser.'],
        ['Full Adder', 'Falstad Circuit Simulator', 'https://www.falstad.com/circuit/e-fulladd.html', 'Adding bits with gates', 'Click the A, B and carry-in inputs.', 'Predict sum and carry for 1 + 1 + 1, then test it. Compare with the 4-bit adder in Lesson 4.', 'Beginner → Intermediate', 'Gate-level only; real adders use faster carry circuits.'],
        ['Little Man Computer', 'Peter Higginson', 'https://peterhigginson.co.uk/lmc/', 'Fetch-decode-execute loop', 'Type a short program (LDA, ADD, OUT), Assemble, then Step or Run slowly.', 'Write a program that adds two inputs. Predict the program counter after each step before pressing Step.', 'Intermediate', 'A teaching CPU (decimal, 100 memory boxes), not a real chip.'],
        ['Visual 6502 in JavaScript', 'visual6502.org', 'http://www.visual6502.org/JSSim/index.html', 'A real CPU, transistor by transistor', 'Run / step the clock; click on the die to highlight wires and transistors.', 'Step a few clock cycles and watch the program counter bus change. Predict which address it reads next.', 'Advanced', 'Very detailed and slow; best on a desktop browser.']];
      const vids = [['How Does a Transistor Work?', 'Veritasium', 'IcrBqCFLHIY', '6:00', 'Live-action + animation', 'Beginner', 'Explains semiconductors, doping and why a transistor switches, with clear physical demos. The best first video for Lesson 2.'],
        ['Boolean Logic & Logic Gates: Crash Course Computer Science #3', 'CrashCourse', 'gI-qXk7XojA', '10:07', 'Animated explainer', 'Beginner', 'Builds AND, OR, NOT and XOR from transistors, with truth tables. Matches Lesson 3.'],
        ['How Computers Calculate - the ALU: Crash Course Computer Science #5', 'CrashCourse', '1I5ZMmrOfnA', '11:09', 'Animated explainer', 'Beginner → Intermediate', 'Half adders, full adders, ripple carry and the ALU. Matches Lesson 4 and the adder simulator.'],
        ['The Central Processing Unit (CPU): Crash Course Computer Science #7', 'CrashCourse', 'FZGugFqdr60', '11:37', 'Animated explainer', 'Intermediate', 'Registers, the control unit and the fetch-decode-execute cycle, stepping through a tiny program like the one in Lesson 5.'],
        ['How are Microchips Made? CPU Manufacturing Process Steps', 'Branch Education', 'dX9CGRZwD-w', '27:48', '3D animation & cutaways', 'Intermediate → Advanced', 'Detailed 3D walk through a modern fab: wafers, lithography, etching, deposition and packaging. Goes with Lesson 6.']];
      return `<div class="cs-sum big"><h4>COURSE SUMMARY</h4><div><b>1 · Main concept</b>A chip is billions of transistors (voltage-controlled switches). Switches → gates → adders and memory → a CPU looping fetch-decode-execute. Chips are printed in layers on silicon.</div>
        <div><b>2 · Key words</b>transistor, gate, threshold voltage, bit, binary, logic gate, truth table, full adder, carry, ALU, register, program counter, clock, wafer, die, lithography, yield, Moore’s law.</div>
        <div><b>3 · Governing rules</b>ON when V(gate) > V(threshold) · sum = A⊕B⊕c · T = 1/f · P = α·C·V²·f (α activity, C capacitance, V volts, f hertz).</div>
        <div><b>4 · Practical use</b>Lower voltage and clock save battery; more cores do more work per watt; better yield makes chips cheaper (all of these are choices in this game).</div>
        <div><b class="r">5 · Common mistake</b>“Faster clock = faster computer.” Work per tick, number of cores and memory speed matter as much, and heat sets the limit.</div>
        <div><b>6 · Final checkpoint</b>${check('fin', 'A chip has 4× more transistors but the same power limit. What is the smartest way to use them?', ['Raise the clock 4×', 'More cores and wider units at a similar clock and lower voltage', 'Turn half of them off forever', 'Raise the voltage'], 1, 'Raising clock or voltage would multiply the power far beyond the limit (V² and f). Spreading the work over more cores at a modest clock is how chips have grown since 2005.')}</div></div>
        <h3>🧪 5 interactive simulations (checked 1 Dec 2026, beginner → advanced)</h3><div class="cs-res">${sims.map((s, i) => `<div class="panel"><b>${i + 1}. <a href="${s[2]}" target="_blank" rel="noopener">${esc(s[0])}</a></b> <span class="tag est">${esc(s[6])}</span><div class="muted" style="font-size:11.5px">${esc(s[1])} · ${esc(s[2])}</div>
          <p><b>Shows:</b> ${esc(s[3])}. <b>Controls:</b> ${esc(s[4])}</p><p><b>Experiment:</b> ${esc(s[5])}</p><p class="muted" style="font-size:12px">Limits: ${esc(s[7])}</p></div>`).join('')}</div>
        <h3>🎬 5 YouTube videos (checked 1 Dec 2026, in learning order)</h3><div class="cs-res">${vids.map((v, i) => `<div class="panel"><b>${i + 1}. <a href="https://www.youtube.com/watch?v=${v[2]}" target="_blank" rel="noopener">${esc(v[0])}</a></b> <span class="tag est">${esc(v[5])}</span><div class="muted" style="font-size:11.5px">${esc(v[1])} · ${v[3]} · ${esc(v[4])} · https://www.youtube.com/watch?v=${v[2]}</div><p>${esc(v[6])}</p></div>`).join('')}</div>
        <p class="muted" style="font-size:11.5px">All ten resources are free in a browser, with no sign-up (the Logic.ly demo is free; the full Logic.ly app is paid). Links open in your web browser. Pages can change after the check date.</p>`;
    } }
  ];
  U.SCHOOL = L;

  /* ---------------------------------------------------------------- the page */
  function pSchool() {
    const l = L[C.l] || L[0], doneN = L.filter(x => P.done[x.id]).length;
    return `<h2>🎓 Chip School: <em>how a chip works</em></h2><p class="lead">From one switch to a whole processor, for complete beginners. Each lesson: the idea in plain words, real photos, how it works step by step, a hands-on simulator, a question for you, and a summary. <span class="muted">${doneN} of ${L.length} lessons done.</span></p>
      <div class="cs-nav">${L.map((x, i) => `<button class="pill ${i === C.l ? 'on' : ''}" data-act="csL" data-i="${i}">${P.done[x.id] ? '✅' : x.icon} ${i + 1}. ${esc(x.t.split(':')[0])}</button>`).join('')}</div>
      <div class="cs-head"><h3>${l.icon} Lesson ${C.l + 1}: ${esc(l.t)}</h3><span class="tag real">${esc(l.lvl)}</span></div>
      ${l.body()}
      <div class="row-btns" style="margin-top:14px">${C.l ? `<button class="btn" data-act="csL" data-i="${C.l - 1}">◀ Previous</button>` : ''}<button class="btn ${P.done[l.id] ? '' : 'acid'}" data-act="csDone">${P.done[l.id] ? '✅ Done' : '✔ Mark lesson done'}</button>${C.l < L.length - 1 ? `<button class="btn cyan" data-act="csL" data-i="${C.l + 1}">Next lesson ▶</button>` : ''}</div>`;
  }
  U.PAGES.school = pSchool;
  U.STATIC = Object.assign(U.STATIC || {}, { school: 1 });   // no live data: only redraw when the player clicks
  const re = () => U.page();
  Object.assign(U.ACT, {
    csL: (el) => { C.l = +el.dataset.i; re(); const v = document.getElementById('view-school'); if (v) v.scrollTop = 0; window.scrollTo(0, 0); },
    csDone: () => { const l = L[C.l]; P.done[l.id] = !P.done[l.id]; save(); re(); },
    csAns: (el) => { if (P.ans[el.dataset.q] == null) { P.ans[el.dataset.q] = +el.dataset.i; save(); } re(); },
    csVg: (el) => { C.vg = +el.dataset.v; re(); },
    csGate: (el) => { C.gate = el.dataset.v; re(); },
    csIn: (el) => { C[el.dataset.k] = 1 - C[el.dataset.k]; re(); },
    csBit: (el) => { const a = C[el.dataset.k]; a[+el.dataset.i] = 1 - a[+el.dataset.i]; re(); },
    csStep: () => { C.step = Math.min(PROG.length * 3, C.step + 1); re(); },
    csReset: () => { C.step = 0; re(); },
    csFab: (el) => { C.fab = Math.max(0, Math.min(FAB.length - 1, C.fab + +el.dataset.v)); re(); }
  });
  // the tab (after the Board tab)
  function addTab() {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-research');
    if (tabs && !tabs.querySelector('[data-tab="school"]')) { const b = document.createElement('button'); b.dataset.tab = 'school'; b.innerHTML = '<i>🎓</i><small>Chip School</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="research"]')); }
    if (views && !document.getElementById('view-school')) { const v = document.createElement('div'); v.id = 'view-school'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  }
  addTab();
  if (U.HELP) U.HELP.school = ['Eight short lessons from one transistor to a whole CPU and the factory that makes it.', 'Each lesson has real photos, a step-by-step “how it works”, a simulator to play with, a question (answer first, then see why) and a summary.', 'The last lesson lists 5 free online simulations and 5 YouTube videos, checked to work.', 'Your progress is kept on this device.'];

  const css = document.createElement('style'); css.textContent = `
    .cs-nav { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin: 8px 0 10px; } .cs-nav .pill { flex: 0 0 auto; }
    .cs-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; } .cs-head h3 { margin: 6px 0; }
    .cs-int { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; margin: 8px 0 12px; }
    .cs-int > div { border: 1px solid rgba(0,229,255,.25); border-radius: 12px; padding: 10px 12px; background: #060a10; font-size: 13.5px; line-height: 1.5; }
    .cs-int > div > b:first-child { display: block; font-size: 11px; letter-spacing: .1em; margin-bottom: 4px; } .cs-int small { display: block; margin-top: 6px; color: var(--muted); font-size: 12px; }
    .cs-gal { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin: 10px 0; }
    .cs-ph, .cs-dg { margin: 0; border: 1px solid rgba(255,0,200,.35); border-radius: 12px; overflow: hidden; background: #000; }
    .cs-ph img { width: 100%; height: 190px; object-fit: cover; display: block; } .cs-sim .cs-ph img { height: 300px; }
    .cs-ph figcaption, .cs-dg figcaption { font-size: 11.5px; padding: 6px 8px; color: #c9d4df; background: #07090d; }
    .cs-svg { width: 100%; height: auto; display: block; background: #050505; max-width: 860px; margin: 0 auto; } .cs-dg { background: #050505; }
    .cs-mech { display: grid; gap: 6px; margin: 12px 0; } .cs-mech > div { display: grid; grid-template-columns: 210px 1fr; gap: 10px; border-left: 3px solid var(--cyan); padding: 6px 10px; background: #070b11; border-radius: 0 8px 8px 0; font-size: 13px; }
    .cs-mech b { color: var(--cyan); font-size: 12px; }
    .cs-sim { border: 1px solid rgba(182,255,0,.4); border-radius: 14px; padding: 12px; margin: 12px 0; background: #050805; box-shadow: 0 0 24px rgba(182,255,0,.08); } .cs-sim h4 { margin: 0 0 8px; color: var(--acid); }
    .cs-q { border: 1px dashed rgba(255,201,64,.6); border-radius: 12px; padding: 10px 12px; margin: 12px 0; background: #0d0a03; } .cs-q > b { color: var(--gold); } .cs-q p { margin: 6px 0; }
    .cs-opts { display: flex; flex-wrap: wrap; gap: 6px; }
    .cs-sum { border: 1px solid rgba(0,229,255,.45); border-radius: 12px; padding: 10px 12px; margin: 14px 0; background: linear-gradient(135deg,#04121a,#0a0614); }
    .cs-sum h4 { margin: 0 0 6px; color: var(--cyan); letter-spacing: .1em; } .cs-sum > div { display: grid; grid-template-columns: 150px 1fr; gap: 10px; padding: 4px 0; border-top: 1px solid #13202c; font-size: 13px; } .cs-sum > div > b { color: #fff; font-size: 12px; }
    .cs-add > div { display: flex; align-items: center; gap: 6px; margin: 4px 0; } .cs-add small { width: 50px; color: var(--muted); } .cs-add b { margin-left: 10px; font: 700 16px var(--f-mono, monospace); color: var(--cyan); }
    .cs-add .tot { border-top: 1px solid #2a3646; padding-top: 6px; } .cs-bit { min-width: 38px; }
    .cs-c, .cs-s { display: inline-flex; width: 38px; height: 30px; align-items: center; justify-content: center; border-radius: 6px; font: 700 14px var(--f-mono, monospace); color: #5b6b7d; border: 1px solid #1d2a38; }
    .cs-c.on { color: var(--gold); border-color: var(--gold); } .cs-s.on { color: #000; background: var(--acid); border-color: var(--acid); }
    .cs-phases { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; } .cs-phases i { color: var(--muted); font-style: normal; }
    .cs-ph2 { padding: 4px 10px; border-radius: 20px; border: 1px solid #2a3646; color: var(--muted); font-size: 12px; letter-spacing: .08em; } .cs-ph2.on { color: #000; background: var(--magenta, #FF00C8); border-color: var(--magenta, #FF00C8); box-shadow: 0 0 12px rgba(255,0,200,.6); }
    .cs-regs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .cs-regs > div { border: 1px solid #1d2a38; border-radius: 8px; padding: 6px 8px; } .cs-regs small { display: block; font-size: 10.5px; color: var(--muted); } .cs-regs b { font-size: 18px; }
    .cs-note { border-left: 3px solid var(--magenta, #FF00C8); padding: 6px 10px; background: #0d050b; font-size: 13px; }
    .cs-dots { display: inline-flex; gap: 4px; margin-left: 6px; } .cs-dots i { width: 9px; height: 9px; border-radius: 50%; background: #1d2a38; } .cs-dots i.was { background: #2c5a66; } .cs-dots i.on { background: var(--cyan); box-shadow: 0 0 8px var(--cyan); }
    .cs-steps li { margin: 4px 0; font-size: 13px; }
    .cs-res { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; } .cs-res p { font-size: 12.5px; margin: 5px 0; } .cs-res a { color: var(--cyan); }
    @media (max-width: 700px) { .cs-mech > div, .cs-sum > div { grid-template-columns: 1fr; gap: 2px; } .cs-ph img { height: 160px; } .cs-sim .cs-ph img { height: 220px; } .cs-bit, .cs-c, .cs-s { min-width: 30px; width: 30px; } .cs-add small { width: 38px; } }`;
  document.head.appendChild(css);
})();
