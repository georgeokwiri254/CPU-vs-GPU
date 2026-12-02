/* ============================================================================
 * SILICON EMPIRE - subsidiaries run their OWN named R&D projects (a simpler R&D lab)
 *  Every industry has a ladder of real technologies (with the real company/year that
 *  first did it). A subsidiary works on one project at a time, paid by its own R&D
 *  budget (% of its sales, plus its CEO's technology programme). When the money spent
 *  reaches the project's cost, it is done:
 *    + its products get better (quality +4) and it wins more of its market (+6% share pull
 *      per finished project, up to +50%)
 *  Same history rules as the parent (historical mode): a project opens 6 months before
 *  its real year and cannot finish before 3 months after it.
 *  Engine part DOM-free; the Group page shows it on every subsidiary card.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$;
  // [year, name, real first, what it does] - REAL years and examples
  const P = SE.SUB_RD = {
    foundry: [[1971, 'Silicon-gate process for customers', 'Fairchild / Intel, late 1960s', 'Faster, denser chips for the companies you make wafers for.'], [1977, '4-inch (100 mm) wafers', 'industry-wide, late 1970s', 'More chips per wafer: lower cost per chip.'], [1987, 'Pure-play foundry model', 'TSMC, 1987', 'Win customers who design chips but have no factory.'], [1997, 'Copper wiring', 'IBM, 1997', 'Faster on-chip wires, less power.'], [2002, '300 mm wafers', 'Infineon / TSMC, 2001-02', '2.2× the area of a 200 mm wafer: big cost cut.'], [2015, 'FinFET transistors for customers', 'TSMC 16 nm, 2015', '3D transistors that leak much less.'], [2019, 'EUV mass production', 'TSMC N7+, 2019', 'Print the finest features with 13.5 nm light.'], [2025, '2 nm nanosheet transistors', 'TSMC N2, 2025', 'The next big density and power step.']],
    memory: [[1971, '1 kbit DRAM yield program', 'Intel 1103, 1970', 'Make the first big-selling DRAM reliably.'], [1973, '4 kbit DRAM', 'Mostek MK4096, 1973', '4× the bits per chip.'], [1976, '16 kbit DRAM', 'Mostek MK4116, 1976', 'The memory chip of the first home computers.'], [1987, 'Flash memory', 'Toshiba (Fujio Masuoka), 1984-87', 'Memory that keeps data without power and can be rewritten.'], [1993, 'Synchronous DRAM (SDRAM)', 'Samsung, 1993', 'Memory timed by the clock: much faster.'], [2000, 'DDR SDRAM', 'industry standard, 2000', 'Two transfers per clock tick.'], [2013, '3D NAND flash', 'Samsung V-NAND, 2013', 'Stack memory cells in layers like a skyscraper.'], [2015, 'HBM stacked memory', 'SK hynix + AMD, 2015', 'Very fast memory stacked next to GPUs (for AI).']],
    packaging: [[1971, 'Plastic DIP packages', 'industry-wide, 1970s', 'Cheaper than ceramic for everyday chips.'], [1980, 'Surface-mount packages', 'SOIC / PLCC, early 1980s', 'Smaller parts soldered on the board surface.'], [1989, 'Ball grid array (BGA)', 'Motorola, 1989', 'Hundreds of connections under the chip.'], [1997, 'Flip-chip bumps', 'IBM C4 → mainstream late 1990s', 'Chip mounted face-down: shorter, faster connections.'], [2012, '2.5D interposer (CoWoS)', 'TSMC, 2012', 'Put several chips side by side on one silicon base.'], [2019, 'Chiplets & 3D stacking', 'AMD Zen 2 / Intel Foveros, 2019', 'Build big processors from small chips.']],
    tools: [[1971, 'Cross-assembler', 'Intel MCS-4 tools, 1971', 'Programmers write words instead of binary.'], [1974, 'Monitor & debugger', 'early microcomputer kits, 1974', 'Find and fix bugs on the real hardware.'], [1975, 'BASIC interpreter', 'Microsoft BASIC, 1975', 'Anyone can program your chips.'], [1983, 'Integrated development environment', 'Turbo Pascal, 1983', 'Edit, compile and run in one fast tool.'], [1987, 'Optimising C compiler', 'GCC, 1987', 'Faster programs on the same chip.'], [2001, 'Managed runtimes & JIT', 'Java HotSpot / .NET, ~2000', 'Safer programs that still run fast.']],
    systems: [[1971, 'Handheld calculator design', 'Busicom LE-120A, 1971', 'Smaller, battery-powered products.'], [1975, 'Microcomputer kit', 'MITS Altair 8800, 1975', 'Sell computers to hobbyists.'], [1977, 'Ready-built personal computer', 'Apple II, 1977', 'Computers for homes and schools.'], [1981, 'IBM-compatible PC', 'IBM PC, 1981', 'The standard business computer.'], [1989, 'Laptop computer', 'NEC UltraLite, 1989', 'Computers you can carry.'], [2007, 'Smartphone', 'iPhone, 2007', 'A computer in every pocket.']],
    equipment: [[1971, 'Contact aligner', 'Kasper / Cobilt, 1960s-70s', 'Copy chip patterns onto wafers.'], [1973, 'Projection aligner', 'Perkin-Elmer Micralign, 1973', 'No mask contact: fewer defects.'], [1978, 'Wafer stepper', 'GCA, 1978', 'Print one chip at a time, much finer.'], [1995, 'Excimer laser (KrF 248 nm)', 'mainstream mid-1990s', 'Shorter light for smaller features.'], [2006, 'Immersion lithography', 'ASML, 2006', 'Light through water: finer still.'], [2017, 'EUV scanner', 'ASML NXE:3400, 2017', '13.5 nm light: the most advanced machine ever sold.']],
    eda: [[1981, 'Schematic capture & logic simulation', 'Daisy / Mentor / Valid, 1981', 'Check a design before building it.'], [1986, 'Logic synthesis', 'Synopsys, 1986', 'Turn a written description into gates automatically.'], [1988, 'Automatic place & route', 'Cadence, 1988', 'Lay out millions of gates by computer.'], [1995, 'Static timing analysis', 'industry tools, 1990s', 'Prove every signal arrives in time.'], [2020, 'AI-assisted chip design', 'Synopsys DSO.ai, 2020', 'AI explores layouts faster than people.']],
    asic: [[1981, 'Gate arrays', 'LSI Logic, 1981', 'Semi-custom chips in weeks.'], [1985, 'Standard-cell libraries', 'mid-1980s', 'Fully custom chips from ready-made blocks.'], [1985, 'FPGA prototyping', 'Xilinx, 1985', 'Test a chip design on reprogrammable hardware.'], [1999, 'System-on-chip IP reuse', 'late 1990s', 'Whole systems on one chip.'], [2016, 'Custom AI accelerators', 'Google TPU, 2016', 'Chips built just for neural networks.']],
    gpu: [[1982, 'Graphics display controller', 'NEC µPD7220, 1982', 'Draw lines and shapes in hardware.'], [1987, 'VGA graphics', 'IBM VGA, 1987', 'The PC colour standard.'], [1996, '3D texture mapping', '3dfx Voodoo, 1996', 'Real-time 3D games.'], [1999, 'Hardware transform & lighting', 'NVIDIA GeForce 256, 1999', 'The first "GPU".'], [2001, 'Programmable shaders', 'GeForce 3, 2001', 'Developers program the graphics pipeline.'], [2007, 'GPU computing (CUDA)', 'NVIDIA, 2007', 'GPUs for science and later AI.'], [2018, 'Real-time ray tracing', 'NVIDIA RTX, 2018', 'Film-quality light in games.']],
    cloud: [[2006, 'Virtual machines on demand', 'Amazon EC2, 2006', 'Rent computers by the hour.'], [2010, 'Massive object storage', 'S3 / Azure Storage, 2006-10', 'Store anything, almost without limit.'], [2014, 'Containers & orchestration', 'Kubernetes, 2014', 'Run software reliably across thousands of servers.'], [2016, 'Cloud GPUs for AI', 'AWS / Google, 2016', 'Rent AI computing power.'], [2018, 'Custom server chips', 'AWS Graviton, 2018', 'Cheaper, efficient own processors.']],
    ai: [[2012, 'Deep learning on GPUs', 'AlexNet, 2012', 'Neural networks finally work at scale.'], [2014, 'Generative networks (GANs)', 'Goodfellow, 2014', 'AI that creates images.'], [2017, 'Transformers', '"Attention is all you need", 2017', 'The architecture behind modern language AI.'], [2020, 'Large language models', 'GPT-3, 2020', 'AI that writes and answers questions.'], [2023, 'AI agents & reasoning', 'industry, 2023-25', 'AI that plans and uses tools.']],
    os: [[1974, 'Disk operating system', 'CP/M, 1974', 'Save and load programs from floppy disks.'], [1981, 'PC operating system', 'MS-DOS, 1981', 'Software for the IBM-compatible PC.'], [1984, 'Graphical user interface', 'Apple Macintosh, 1984', 'Windows, icons and a mouse.'], [1993, '32-bit protected-mode OS', 'Windows NT, 1993', 'Crash-proof, multitasking systems.'], [2007, 'Mobile touch OS', 'iPhone OS, 2007', 'Phones you control with your fingers.']],
    apps: [[1979, 'Spreadsheet', 'VisiCalc, 1979', 'The "killer app" that sold computers.'], [1983, 'Integrated business suite', 'Lotus 1-2-3, 1983', 'Spreadsheet, charts and database in one.'], [1990, 'Office suite', 'Microsoft Office, 1990', 'Word processing, spreadsheets and slides.'], [1999, 'Software as a service', 'Salesforce, 1999', 'Apps rented over the internet.'], [2008, 'App-store apps', 'App Store, 2008', 'Sell to every smartphone owner.']],
    games: [[1972, 'Arcade video game', 'Pong, 1972', 'Coin-operated games.'], [1977, 'Home cartridge console', 'Atari 2600, 1977', 'Games at home.'], [1993, '3D first-person games', 'Doom, 1993', 'Fast 3D worlds on a PC.'], [2004, 'Online multiplayer worlds', 'World of Warcraft, 2004', 'Millions play together.'], [2008, 'Mobile games', 'App Store, 2008', 'Games in every pocket.']],
    data: [[1979, 'Relational database', 'Oracle, 1979', 'Store data in tables, ask questions in SQL.'], [1990, 'Data warehouse', 'early 1990s', 'Analyse years of business data.'], [2004, 'MapReduce big data', 'Google, 2004', 'Split huge jobs over many servers.'], [2012, 'Cloud data warehouse', 'BigQuery / Snowflake, 2010-12', 'Analysis without owning servers.'], [2016, 'Machine-learning platforms', 'mid-2010s', 'Train AI on company data.']],
    quantum: [[2016, 'Cloud qubits', 'IBM Q Experience, 2016', 'Anyone can try a real quantum computer.'], [2019, 'Beyond-classical demonstration', 'Google Sycamore, 2019', 'A task no supercomputer could match.'], [2023, 'Error-corrected logical qubits', 'Google / Quantinuum, 2023-24', 'Qubits that fix their own errors.'], [2027, 'Fault-tolerant prototype (EST)', 'estimated', 'The first useful quantum computer.']]
  };
  const list = (sub) => P[sub.seg] || [];
  const hist = () => SE.S && SE.S.mode !== 'alt';
  SE.subRd = (sub) => sub.rd || (sub.rd = { i: 0, spent: 0, log: [] });
  SE.subRdCost = (sub, i) => { const s = SE.seg(sub.seg), p = list(sub)[i]; return p ? Math.round(s.cap * 4 * (1 + i * 0.25) * (SE.infl ? SE.infl() : 1) / 1000) * 1000 : 0; };   // a few months of a growing subsidiary R&D budget
  SE.subRdOpen = (sub, i) => { const p = list(sub)[i]; return !!p && (!hist() || SE.yearFrac() >= p[0] - 0.5); };
  SE.subRdHeld = (sub, i) => { const p = list(sub)[i]; return !!p && hist() && p[0] > 1971 && SE.yearFrac() < p[0] + 0.25; };
  SE.subRdBonus = (sub) => 1 + Math.min(0.5, 0.06 * ((sub.rd && sub.rd.i) || 0));
  const baseA = SE.subAppeal;
  SE.subAppeal = function (sub) { return baseA(sub) * SE.subRdBonus(sub); };   // finished R&D projects make customers want it more (no share cap)
  const baseMonth = SE.subsMonth;
  SE.subsMonth = function () {
    baseMonth();
    const d = SE.S.day;
    SE.subs().forEach(sub => {
      const R = SE.subRd(sub), h = sub.hist[sub.hist.length - 1]; if (!h || h.d !== d) return;
      const L = list(sub); if (R.i >= L.length) return;
      if (!SE.subRdOpen(sub, R.i)) return;                       // next technology is not on the horizon yet
      R.spent += (h.rnd || 0);
      const need = SE.subRdCost(sub, R.i);
      if (R.spent >= need && !SE.subRdHeld(sub, R.i)) {
        const p = L[R.i]; R.spent -= need; R.i++; R.log.unshift({ d, t: p[1] }); if (R.log.length > 20) R.log.length = 20;
        sub.quality = Math.min(100, sub.quality + 4);
        SE.news('R&D: ' + sub.name + ' finished "' + p[1] + '" (first done by ' + p[2] + '). ' + p[3] + ' Its products improve and it wins more of its market.', 'research');
      } else if (R.spent >= need) R.spent = Math.min(R.spent, need);   // ready, waiting for the real breakthrough date
    });
  };
})(window.SE);

/* ---------------------------------------------------------------- Group page: R&D on every subsidiary card */
(function () {
  const U = window.UI; if (!U || !U.PAGES || !U.PAGES.group) return;
  const H = U.h, { esc, fm } = H;
  function line(sub) {
    const L = SE.SUB_RD[sub.seg] || [], R = SE.subRd(sub), p = L[R.i];
    if (!p) return `<div class="srd done">🔬 R&amp;D: <b class="g">all ${L.length} known technologies done</b></div>`;
    const need = SE.subRdCost(sub, R.i), pct = Math.min(100, R.spent / Math.max(1, need) * 100), l = sub.hist[sub.hist.length - 1] || {}, per = l.rnd || 0;
    const open = SE.subRdOpen(sub, R.i), held = R.spent >= need && SE.subRdHeld(sub, R.i);
    const eta = !open ? '🔒 starts ' + (p[0] - 0.5 < Math.floor(p[0]) ? 'Jul ' + (p[0] - 1) : p[0]) : held ? '⏳ ready · waits for the real breakthrough (' + p[0] + ')' : per > 0 ? '≈ ' + Math.max(1, Math.ceil((need - R.spent) / per)) + ' months' : '⚠️ R&D budget is 0%: no progress';
    return `<div class="srd"><div class="srd-h">🔬 R&amp;D project ${R.i + 1}/${L.length}: <b>${esc(p[1])}</b> <span class="muted">(${esc(p[2])})</span></div>
      <div class="srd-bar"><i style="width:${pct.toFixed(0)}%"></i></div>
      <div class="srd-f"><span>${fm(R.spent)} / ${fm(need)} · ${per ? fm(per) + '/mo from its R&amp;D budget' : ''}</span><span>${eta}</span></div>
      <div class="muted" style="font-size:11.5px">${esc(p[3])} Finished: ${R.i ? L.slice(0, R.i).map(x => '✅ ' + esc(x[1])).join(' · ') : 'none yet'}.</div></div>`;
  }
  function full(sub) {
    const L = SE.SUB_RD[sub.seg] || [], R = SE.subRd(sub);
    return `<div class="srd-full"><h4>🔬 R&amp;D lab of ${esc(sub.name)}</h4><p class="muted" style="font-size:12px;margin:0 0 6px">Paid by its own R&amp;D budget (the % of sales set under Strategy, plus its CEO's technology programme). Each finished project: quality +4 and +6% pull on its market share (up to +50%). Like your own lab, a project opens 6 months before its real year and finishes no earlier than 3 months after.</p>
      <table class="t"><tr><th>Year</th><th>Technology</th><th>First done by (REAL)</th><th>Status</th></tr>${L.map((p, i) => `<tr class="${i === R.i ? 'me' : ''}"><td class="mono">${p[0]}</td><td><b>${esc(p[1])}</b><div class="muted" style="font-size:11px">${esc(p[3])}</div></td><td class="muted">${esc(p[2])}</td><td>${i < R.i ? '<span class="g">✅ done</span>' : i === R.i ? (SE.subRdOpen(sub, i) ? '<span class="c">🔬 in progress ' + Math.min(100, Math.round(R.spent / Math.max(1, SE.subRdCost(sub, i)) * 100)) + '%</span>' : '<span class="muted">🔒 next</span>') : '<span class="muted">🔒 later</span>'}</td></tr>`).join('')}</table></div>`;
  }
  const base = U.PAGES.group;
  U.PAGES.group = function () {
    let h = base();
    SE.subs().forEach(sub => {
      const i = h.indexOf(`data-act="subOpen" data-id="${sub.id}"`); if (i < 0) return;
      const k = h.lastIndexOf('<div class="row-btns">', i); if (k < 0 || h.lastIndexOf('<div class="panel subco', i) > k) return;
      h = h.slice(0, k) + line(sub) + h.slice(k);
    });
    const open = SE.subs().find(s => s.id === U.subOpen);
    if (open) { const j = h.indexOf('<div class="subman">'); if (j >= 0) h = h.slice(0, j) + full(open) + h.slice(j); }
    return h;
  };
  const css = document.createElement('style'); css.textContent = `
    .srd { border: 1px solid rgba(0,229,255,.28); border-radius: 9px; padding: 7px 9px; margin: 6px 0; background: #050a10; font-size: 12.5px; }
    .srd.done { border-color: rgba(182,255,0,.35); }
    .srd-h { margin-bottom: 4px; } .srd-bar { height: 7px; background: #0c131b; border-radius: 4px; overflow: hidden; } .srd-bar i { display: block; height: 100%; background: linear-gradient(90deg,#00E5FF,#B6FF00); box-shadow: 0 0 8px rgba(0,229,255,.6); }
    .srd-f { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 11.5px; color: #c9d4df; margin: 3px 0; }
    .srd-full { margin: 10px 0; } .srd-full h4 { margin: 0 0 4px; color: var(--cyan); }`;
  document.head.appendChild(css);
  if (U.HELP && U.HELP.group) U.HELP.group.push('🔬 Each subsidiary runs its own R&D lab: a ladder of real technologies for its industry, paid by its R&D budget. Finished projects raise its quality and market share.');
})();
