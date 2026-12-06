/* ============================================================================
 * SILICON EMPIRE - 🎓 research teacher (loaded after assembly.js, before tips.js)
 *  Click a research card (or its 🎓 Explain button) on the R&D tab and the Lab overview
 *  panel becomes a beginner lesson, in the order of the "Universal Visual AI Teacher":
 *  1 intuition + analogy (and its limits) · 2 real photo + mechanism diagram ·
 *  3 mechanism (inputs → parts → process → cause/effect → outputs/limits → real uses) ·
 *  4 compare (before/after, Lean/Normal/Crash) · 5 the maths, worked, + an unsolved exercise ·
 *  6 real evidence · 7/8 simulations & videos (honest: none are listed unless verified) ·
 *  9 a prediction checkpoint · 11 lesson summary.
 *  Also routes the assembly guide (assembly.js) into the same panel on the 🛠️ tab.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H;
  const st = document.createElement('style');
  st.textContent = `.card[data-rid]{cursor:pointer;position:relative}.card.teach-on{outline:2px solid var(--acid);box-shadow:0 0 18px rgba(182,255,0,.25)}
.card .teach-b{width:auto;display:inline-block;margin:4px 0 6px}
.tch h4{margin:0 0 6px}.tch .num{display:inline-block;min-width:22px;height:22px;border-radius:50%;background:rgba(0,229,255,.15);color:var(--cyan);text-align:center;font:700 12px/22px var(--f-head);margin-right:6px}
.tch table{width:100%;border-collapse:collapse;font-size:12px}.tch td,.tch th{border-bottom:1px solid #1c2530;padding:4px 6px;text-align:left}.tch th{color:var(--muted);font-weight:600}
.tch .eq{font-family:var(--f-mono,monospace);background:#05080c;border:1px solid #1d2a38;border-radius:8px;padding:8px;color:var(--acid);white-space:pre-wrap;font-size:12px}
.tch .warn{color:var(--gold)}.tch ol,.tch ul{margin:4px 0;padding-left:18px}`;
  document.head.appendChild(st);

  /* ------------------------------------------------------------ plain-words knowledge per category and keyword */
  const CAT = {
    Process: { an: 'baking: the factory is the oven, the wafer is the tray, and every chip is a cookie. Better ovens and cleaner kitchens give more good cookies per tray.', lim: 'cookies do not have 100 layers patterned to a few nanometres; chips do.', where: 'inside chip factories (fabs) run by TSMC, Intel and Samsung', mistake: 'thinking smaller transistors are always cheaper: each new process node costs far more to set up, and only pays off at high volume.', term: ['wafer', 'die', 'yield', 'lithography'] },
    Logic: { an: 'light switches: a transistor is a switch that electricity can flip on and off, and switches wired together make decisions.', lim: 'real transistors are never perfectly on or off: they leak a little and need time to switch.', where: 'inside every digital chip', mistake: 'forgetting that faster switching also means more heat.', term: ['transistor', 'logic gate', 'voltage'] },
    Architecture: { an: 'a kitchen: the architecture decides how many cooks there are, how the work is split up and how quickly ingredients arrive.', lim: 'cooks can think for themselves; a processor only follows instructions.', where: 'in the design of every CPU, GPU and AI chip', mistake: 'assuming more cores always means more speed: software must be written to use them.', term: ['instruction', 'clock', 'core', 'cache'] },
    Circuit: { an: 'plumbing: voltage is water pressure, current is the flow, and the circuit design decides how smoothly the water reaches every tap.', lim: 'electricity moves at a large fraction of the speed of light and can also leak through insulation.', where: 'on the chip and on the circuit board around it', mistake: 'raising the clock without raising the voltage, or the other way round, without checking heat.', term: ['voltage', 'current', 'clock'] },
    Memory: { an: 'a desk and a filing cabinet: fast memory is the desk (small, close), slow memory is the cabinet (big, far away).', lim: 'memory has no "far away" in metres; distance is measured in clock cycles of waiting.', where: 'next to every processor', mistake: 'thinking more memory always means faster: speed (bandwidth, latency) matters as much as size.', term: ['RAM', 'cache', 'bandwidth'] },
    Software: { an: 'a recipe book: the hardware is the kitchen, software is the recipe that tells it what to do.', lim: 'a computer follows the recipe exactly, even when it is wrong.', where: 'everywhere a chip is used', mistake: 'treating software as free: tools, compilers and drivers decide how fast real programs run on your chip.', term: ['compiler', 'operating system'] },
    Quantum: { an: 'a spinning coin: while it spins it is both heads and tails, and only shows one side when it lands (you measure it).', lim: 'qubits are not really coins; they follow quantum mechanics, where probabilities can cancel each other out.', where: 'in research labs at IBM, Google, Quantinuum and others', mistake: 'thinking quantum computers are faster at everything: they only help with special problems.', term: ['qubit', 'superposition', 'entanglement'] },
    'AI factory': { an: 'a power plant that makes words: electricity goes in, tokens (pieces of AI answers) come out.', lim: 'a power plant makes one thing; an AI factory\'s tokens can be text, images, code or robot actions.', where: 'in giant data centers run by cloud companies and AI labs', mistake: 'looking only at chip price: what matters is tokens per second per megawatt and cost per token.', term: ['token', 'AI factory', 'NVLink'] },
    Ecosystem: { an: 'a games console and its games: people buy the console with the most games, and game makers write for the console most people own.', lim: 'software is not locked in forever: if a rival is much better, developers will slowly port their code.', where: 'in every AI framework, supercomputer and cloud that runs CUDA', mistake: 'thinking the best chip always wins: the chip with the most software usually wins.', term: ['CUDA', 'install base', 'moat'] },
    'AI chips': { an: 'a calculator made only for one kind of sum: it does matrix maths far faster than a general-purpose one.', lim: 'AI models keep changing, so the chip must stay programmable, not just fast at one sum.', where: 'inside GPUs and AI accelerators in data centers', mistake: 'comparing only transistor counts: number formats (FP8, FP4), memory and links matter as much.', term: ['Tensor Core', 'FP8', 'CoWoS'] }
  };
  const KEY = [
    [/cache/i, 'a small drawer right on your desk for the papers you use most, so you do not walk to the filing cabinet every time.'],
    [/pipelin/i, 'a car assembly line: each station does one step, so a new car rolls off every minute even though each takes an hour to build.'],
    [/superscalar|out-of-order|multi.?core|core\d|cores/i, 'adding more cooks to the kitchen, and letting them work on different dishes at the same time.'],
    [/clock|crystal|GHz|MHz/i, 'a metronome: every tick, the whole chip takes one step forward. A faster tick means more steps per second.'],
    [/litho|EUV|stepper|mask/i, 'a stencil and spray paint: light shines through a pattern to "paint" circuits onto the silicon.'],
    [/yield|defect|clean/i, 'baking cookies: one speck of dust on the tray ruins a cookie, so a cleaner kitchen means more good cookies.'],
    [/wafer|300 ?mm|200 ?mm/i, 'a bigger baking tray: more chips made in one go for nearly the same effort.'],
    [/HBM|DRAM|memory|RAM/i, 'a warehouse next to the factory: the closer and wider the doors, the faster goods come in.'],
    [/64.?bit|32.?bit|16.?bit|bits/i, 'a wider road: more lanes let bigger numbers travel in one trip.'],
    [/NVLink|switch|fabric|Ethernet|network/i, 'a motorway system between cities: more lanes and smart traffic lights stop jams.'],
    [/GPU|graphics|shader|tensor|TPU|AI/i, 'thousands of cooks each chopping one carrot at the same time, instead of one master chef.'],
    [/voltage|power|watt/i, 'water pressure in a hose: lower pressure wastes less, but too low and the water does not reach the end.'],
    [/package|chiplet|3D|stack/i, 'building upwards with Lego: stacking or joining smaller blocks instead of carving one giant block.']
  ];
  const PHOTO = [
    [/litho|EUV|stepper|mask/i, 'img/stepper.jpg', 'A lithography stepper: it projects circuit patterns onto wafers'],
    [/yield|defect|clean/i, 'img/cleanroom.jpg', 'A chip-factory clean room: workers in suits keep dust away'],
    [/wafer|300|200 ?mm/i, 'img/wafer.jpg', 'A finished silicon wafer full of chips'],
    [/implant|dop/i, 'img/implant.jpg', 'An ion implanter adds atoms that change how silicon conducts'],
    [/crystal|clock|quartz/i, 'img/crystal.jpg', 'A quartz crystal: it sets the clock speed'],
    [/voltage|power|VRM/i, 'img/vrm.jpg', 'Voltage regulators feeding a processor'],
    [/HBM|DRAM|memory|RAM/i, 'img/dram.jpg', 'A memory chip'],
    [/quantum|qubit/i, 'img/q_fridge.jpg', 'A dilution refrigerator holding quantum processors'],
    [/AI factory|NVLink|rack|Ethernet|DPU|BlueField|Dynamo|CPX|optics|DSX|800 V/i, 'img/sw_dgx.jpg', 'An NVIDIA DGX AI supercomputer'],
    [/GPU|graphics|shader|tensor/i, 'img/gpudie.jpg', 'A GPU die: thousands of small cores'],
    [/TPU|AI accel|superchip/i, 'img/p_tpu.jpg', 'An AI accelerator board'],
    [/software|compiler|operating|assembler/i, 'img/tape.jpg', 'Punched paper tape: how early programs were stored']
  ];
  const CATPHOTO = { Process: ['img/fab.jpg', 'Inside a chip factory (fab)'], Logic: ['img/transistor.jpg', 'Early transistors'], Architecture: ['img/die4004.jpg', 'A processor die seen under a microscope'], Circuit: ['img/ic.jpg', 'An integrated circuit'], Memory: ['img/dram.jpg', 'A memory chip'], Software: ['img/tape.jpg', 'Punched paper tape'], Quantum: ['img/q_fridge.jpg', 'Quantum computer cryostat'], 'AI factory': ['img/sw_datacenter.jpg', 'A data center'] };
  const EFF = {
    reliability: 'chips that fail less often', defectD: 'fewer defects per cm² of wafer', defectMult: 'fewer defects per cm² of wafer', arith: 'more maths done per instruction', transistors: 'more transistors to build with',
    regs: 'more registers (the CPU\'s own scratch-pad)', avgCycles: 'fewer clock ticks per instruction', cpiMult: 'fewer clock ticks per instruction (more work per tick)', maxKHz: 'a higher top clock speed', maxKHzMult: 'a higher top clock speed',
    romMax: 'more program memory it can reach', ramMax: 'more data memory it can reach', software: 'better programming tools', boardCost: 'cheaper circuit boards', bits: 'a wider data word (bigger numbers per step)', stack: 'a hardware stack for subroutines',
    demand: 'more customers wanting your chips', featureUm: 'smaller transistors', voltage: 'a lower operating voltage (less heat)', clocksPerCycle: 'fewer clock ticks per machine cycle', unlock: 'a whole new product line', aif: 'the AI Factory business'
  };
  const effLines = (r) => { const e = r.eff || {}, out = Object.keys(e).filter(k => EFF[k]).map(k => { const v = e[k]; return [EFF[k], typeof v === 'number' ? (/Mult$/.test(k) || k === 'cpiMult' ? '×' + v : String(v)) : String(v)]; }); if (r.q) out.push(['quantum lab abilities', 'see ⚛️ Quantum tab']); if (r.cat === 'AI factory') out.push(['AI factory', r.gain]); return out; };
  const firstSent = (s) => (s || '').split(/(?<=\.)\s/)[0];
  const isFuture = (r) => /^FUTURE/i.test(r.name) || r.year > 2026;

  function lesson(r) {
    const S = SE.S, C = CAT[r.cat] || CAT.Architecture, stt = S.research[r.id] || {}, txt = r.name + ' ' + r.principle + ' ' + (r.apps || '');
    const kan = (KEY.find(k => k[0].test(r.name)) || KEY.find(k => k[0].test(txt)) || [0, C.an])[1];
    const ph = PHOTO.find(p => p[0].test(r.name)) || PHOTO.find(p => p[0].test(txt)), photo = ph ? [ph[1], ph[2]] : (CATPHOTO[r.cat] || CATPHOTO.Architecture);
    const q = [0.5, 1, 2].map(f => [SE.FUND[f].label, SE.quote(r.id, f)]), q1 = SE.quote(r.id, 1), rpd = SE.rpPerDay(), need = Math.max(0, q1.rp - S.rp);
    const reqs = (r.req || []).map(id => (SE.RESEARCH.find(x => x.id === id) || {}).name).filter(Boolean);
    const eff = effLines(r), status = stt.state === 'done' ? '<b class="a">✅ You have this</b>' : stt.state === 'active' ? '<b class="c">⏳ In progress</b>' : stt.state === 'locked' ? '<b class="muted">🔒 Locked</b>' : '<b class="g">Available now</b>';
    const sec = (n, t, body) => `<div class="sec tch"><h4><span class="num">${n}</span>${t}</h4>${body}</div>`;
    const diagram = `<svg viewBox="0 0 330 120" style="width:100%;height:auto;background:#050505;border-radius:8px;border:1px solid #1d2a38">
      <defs><marker id="tchA" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#00E5FF"/></marker></defs>
      <rect x="6" y="20" width="92" height="80" rx="8" fill="#07121a" stroke="#00E5FF"/><text x="52" y="38" fill="#00E5FF" font-size="11" text-anchor="middle" font-weight="700">INPUTS</text><text x="52" y="56" fill="#cfd5db" font-size="10" text-anchor="middle">💰 ${esc(fm(q1.cost))}</text><text x="52" y="72" fill="#cfd5db" font-size="10" text-anchor="middle">🧠 ${Math.round(q1.rp).toLocaleString('en-US')} RP</text><text x="52" y="88" fill="#cfd5db" font-size="10" text-anchor="middle">👷 ${r.eng} engineers</text>
      <path d="M100 60 H124" stroke="#00E5FF" stroke-width="2" marker-end="url(#tchA)"/>
      <rect x="128" y="20" width="84" height="80" rx="8" fill="#14071a" stroke="#FF00C8"/><text x="170" y="38" fill="#FF00C8" font-size="11" text-anchor="middle" font-weight="700">LAB WORK</text><text x="170" y="58" fill="#cfd5db" font-size="10" text-anchor="middle">${q1.days} days</text><text x="170" y="76" fill="#cfd5db" font-size="10" text-anchor="middle">${Math.round(q1.p * 100)}% success</text>
      <path d="M214 60 H238" stroke="#00E5FF" stroke-width="2" marker-end="url(#tchA)"/>
      <rect x="242" y="20" width="82" height="80" rx="8" fill="#0d1405" stroke="#B6FF00"/><text x="283" y="38" fill="#B6FF00" font-size="11" text-anchor="middle" font-weight="700">OUTPUT</text><foreignObject x="246" y="44" width="74" height="54"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#cfd5db;font-size:9px;line-height:1.2;text-align:center">${esc((r.gain || '').slice(0, 70))}</div></foreignObject>
      <text x="165" y="114" fill="#8a98a8" font-size="9" text-anchor="middle">Diagram drawn by the game (not a photo)</text></svg>`;

    return `<div class="side-h"><h3 class="a">🎓 LESSON</h3>${window.desktop && window.desktop.aiStatus ? `<button class="btn sm acid" data-act="aiTopic" data-q="${esc(r.name)}" title="Ask the AI teacher about this (uses your books + Wikipedia)">🤖 Ask AI</button>` : ''}<button class="btn sm" data-act="teachClose" title="Back to the lab overview">✕</button></div>
      <div class="sec"><b style="font-size:15px">${esc(r.name)}</b><div><span class="tag real">${esc(r.cat.toUpperCase())}</span> <span class="tag ${isFuture(r) ? 'est' : 'real'}">${isFuture(r) ? 'FUTURE · EST' : 'REAL · ' + r.year}</span> ${status}</div></div>
      ${sec(1, 'The idea in plain words', `<p><b>What it is.</b> ${esc(firstSent(r.principle))}</p><p><b>Why it matters.</b> ${esc(r.gain)}</p><p><b>Where you meet it.</b> ${esc(r.apps || C.where)}.</p>
        <p><b>Think of it like…</b> ${esc(kan)}</p><p class="muted"><b>Where the comparison breaks:</b> ${esc(C.lim)}</p><p><b>The real principle.</b> ${esc(r.principle)}</p>`)}
      ${sec(2, 'See it', `<figure class="hero a" style="margin:0 0 8px"><img src="${photo[0]}" alt="" loading="lazy"><figcaption>${esc(photo[1])} · real photo (credits: 🗺️ Roadmap → Credits)</figcaption></figure>${diagram}<p class="muted">The photo shows the real hardware world this project belongs to. The diagram shows what YOU put in, what the lab does and what you get out.</p>`)}
      ${sec(3, 'How it works, step by step', `<ol><li><b>Inputs:</b> ${esc(fm(q1.cost))} of money, ${Math.round(q1.rp).toLocaleString('en-US')} research points (RP), ${r.eng} engineers${reqs.length ? ', and earlier knowledge: ' + esc(reqs.join(', ')) : ''}.</li>
        <li><b>Equipment and people:</b> ${esc(r.lab || 'research lab')}. Manufacturing difficulty: ${esc(r.diff || 'medium')}.</li>
        <li><b>Process:</b> the team works for about ${q1.days} days. Research is uncertain: there is a ${Math.round(q1.p * 100)}% chance it works; if it fails you keep the lesson (it is cheaper to retry).</li>
        <li><b>Cause → effect:</b> ${eff.length ? eff.map(e => esc(e[0]) + ' (' + esc(e[1]) + ')').join('; ') : esc(r.gain)} → ${r.cat === 'Process' ? 'cheaper or better chips' : r.cat === 'AI factory' ? 'more tokens per megawatt, more profit' : 'a faster or more capable product'} → more sales.</li>
        <li><b>Outputs and limits:</b> ${esc(r.gain)} ${/tape|clock|cpi|cycles|bits|transistor/i.test(JSON.stringify(r.eff || {})) ? 'Chip improvements only reach customers after you tape out a new chip revision.' : ''} Failure chance: ${Math.round((1 - q1.p) * 100)}%.</li>
        <li><b>Real world:</b> ${esc(r.apps || C.where)}.</li></ol>`)}
      ${sec(4, 'Compare', `<table><tr><th>Funding</th><th>Cost</th><th>Days</th><th>Success</th></tr>${q.map(x => `<tr><td>${esc(x[0])}</td><td>${esc(fm(x[1].cost))}</td><td>${x[1].days}</td><td>${Math.round(x[1].p * 100)}%</td></tr>`).join('')}</table>
        ${eff.length ? `<table style="margin-top:8px"><tr><th>What changes</th><th>Effect</th></tr>${eff.map(e => `<tr><td>${esc(e[0])}</td><td>${esc(e[1])}</td></tr>`).join('')}</table>` : ''}
        <p class="muted">Trade-off: Crash funding buys time with money; Lean funding saves money but is slower and riskier.</p>`)}
      ${sec(5, 'The maths', `<div class="eq">Knowns:   cost c = ${fm(q1.cost)} · success chance p = ${q1.p.toFixed(2)}
          RP needed R = ${Math.round(q1.rp).toLocaleString('en-US')} · RP you have = ${Math.floor(S.rp).toLocaleString('en-US')} · RP per day r = ${rpd.toFixed(1)}
Formula:  expected attempts = 1 / p      expected money ≈ c / p
          days to save the RP = (R − RP you have) / r
Solve:    1 / ${q1.p.toFixed(2)} = ${(1 / q1.p).toFixed(2)} attempts · ≈ ${fm(q1.cost / q1.p)}
          ${need > 0 ? '(' + Math.round(need).toLocaleString('en-US') + ') / ' + rpd.toFixed(1) + ' = ' + Math.ceil(need / Math.max(0.01, rpd)).toLocaleString('en-US') + ' days (or buy RP with experiments)' : 'you already have enough RP'}</div>
        <p class="muted">Meaning: on average a project with ${Math.round(q1.p * 100)}% success needs ${(1 / q1.p).toFixed(1)} tries, so budget for more than one. (A simplified model: each try is independent.)</p>
        <p><b>Try it yourself:</b> with Crash funding the success chance is ${Math.round(q[2][1].p * 100)}% and the cost ${esc(fm(q[2][1].cost))}. What is the expected cost? <details><summary class="muted">Show answer</summary>${esc(fm(q[2][1].cost))} ÷ ${q[2][1].p.toFixed(2)} ≈ <b>${esc(fm(q[2][1].cost / q[2][1].p))}</b></details></p>`)}
      ${sec(6, 'Real-world evidence', isFuture(r) ? `<p class="warn">⚠ This is a FUTURE project: the name, date and numbers are game estimates (EST), not real products or measurements.</p><p>${esc(r.principle)}</p>` : `<p>Historically introduced around <b>${r.year}</b>. ${esc(r.principle)}</p><p class="muted">Costs, RP and success chances are game balance (SIM); the technology, names and years are real.</p>`)}
      ${sec(7, 'Simulations &amp; videos', `<p class="muted">Your teacher asks for five verified interactive simulations and five verified YouTube videos per topic. The game cannot check links while you play, so it does not list any rather than risk invented or broken links.</p><p>Ask your AI teacher: <span class="mono c">"Teach me ${esc(r.name.replace(/^FUTURE:\s*/i, ''))} with five verified simulations and five verified videos."</span></p>`)}
      ${sec(8, 'Checkpoint: predict first', `<p>If you start this project with <b>Lean</b> funding instead of Normal, what happens to the time and to the chance of success?</p><details><summary class="muted">Show the answer after you have guessed</summary><p>Lean: ${q[0][1].days} days and ${Math.round(q[0][1].p * 100)}% success, vs Normal ${q[1][1].days} days and ${Math.round(q[1][1].p * 100)}%. Less money = slower and riskier.</p></details>`)}
      ${sec(9, 'Lesson summary', `<ul><li><b>Main idea:</b> ${esc(r.gain)}</li><li><b>Key terms:</b> ${esc(C.term.join(', '))}</li><li><b>Principle:</b> ${esc(firstSent(r.principle))}</li><li><b>Used in:</b> ${esc(r.apps || C.where)}</li><li><b>Common mistake:</b> ${esc(C.mistake)}</li><li><b>Your checkpoint:</b> would you fund this now, or first raise RP with experiments? Why?</li></ul>`)}`;
  }

  // the panel: research lesson on the R&D tab, assembly guide on the 🛠️ tab
  U.sideFor = function () {
    if (U.tab === 'research' && U.teachR) {
      const r = SE.RESEARCH.find(x => x.id === U.teachR), s = r && SE.S.research[r.id];
      // build once per project/state so open "Show answer" boxes and the scroll position survive the live refresh
      if (s) { if (!U._tc || U._tc.id !== r.id || U._tc.st !== s.state) U._tc = { id: r.id, st: s.state, html: lesson(r) }; return U._tc.html; }
    }
    if (U.tab === 'assemble' && U.asmGuide) return U.asmGuide();
    return null;
  };
  const open = (id) => { U.teachR = id; U._tc = null; document.querySelectorAll('.card.teach-on').forEach(c => c.classList.remove('teach-on')); const c = document.querySelector(`.card[data-rid="${id}"]`); if (c) c.classList.add('teach-on'); U.side(); const sd = document.getElementById('side'); if (sd) sd.scrollTop = 0; };
  Object.assign(U.ACT, { teachR: (el) => open(el.dataset.id), teachClose: () => { U.teachR = null; document.querySelectorAll('.card.teach-on').forEach(c => c.classList.remove('teach-on')); U.side(); } });
  document.addEventListener('click', (e) => {
    if (U.tab !== 'research' || !e.target.closest) return;
    const c = e.target.closest('.card[data-rid]'); if (!c || e.target.closest('button,summary,details,a,input,select')) return;
    open(c.dataset.rid);
  });
})();
