/* ============================================================================
 * SILICON EMPIRE - tips everywhere (loaded last)
 *  - A big glossary of technical, business and people terms.
 *  - After every page / side panel / dialog is drawn, the first mention of each known term
 *    is underlined (dotted) and gets a tip: hover on PC, long-press on the phone.
 *  - Board parts (1971 board and 2026 preview) show a short tip on hover / long-press.
 * ==========================================================================*/
(function () {
  const G = SE.GLOSSARY;
  // [patterns, key, text]   text omitted = the key already exists in SE.GLOSSARY (data.js)
  const T = [
    // ---- binary & logic
    [['bit', 'bits'], 'bit'], [['nibble', 'nibbles'], 'nibble'], [['byte', 'bytes'], 'byte'],
    [['4-bit'], '4bit', '4-bit: the CPU handles 4 binary digits at once (values 0-15), enough for one decimal digit. Bigger numbers take several steps.'],
    [['8-bit'], '8bit', '8-bit: the CPU handles 8 bits at once (values 0-255). About twice the work per instruction of a 4-bit chip; enough for letters and text.'],
    [['binary'], 'binary', 'Binary: counting with only 0 and 1. Each place is worth double the one to its right: 1011 = 8 + 0 + 2 + 1 = 11.'],
    [['logic gate', 'logic gates', 'gates'], 'gate', 'Logic gate: a few transistors that combine 0s and 1s by a rule: AND (both 1), OR (either 1), NOT (flip). Every CPU is built from gates.'],
    [['data path', 'datapath'], 'datapath', 'Data path: the part of the CPU that moves and calculates numbers: registers, ALU and the wires between them. Its width (4 or 8 bits) sets how much it handles per step.'],
    // ---- CPU internals
    [['CPU', 'CPUs', 'processor', 'processors', 'microprocessor', 'microprocessors'], 'cpu', 'CPU (central processing unit): the chip that runs the program, one instruction at a time: fetch it, decode it, execute it.'],
    [['GPU', 'GPUs'], 'gpu', 'GPU (graphics processing unit): a chip with thousands of small cores that do the same maths on many numbers at once. Made for 3D graphics, now the engine of AI.'],
    [['register', 'registers'], 'register'], [['ALU'], 'alu'], [['accumulator'], 'acc', 'Accumulator: the main working register. Results of additions and logic land here.'],
    [['program counter'], 'pc', 'Program counter: a register holding the address of the next instruction. It counts up after each one, or jumps.'],
    [['stack', 'stack depth'], 'stack', 'Stack: a small memory of return addresses, so the CPU can jump into a subroutine and come back. More levels = deeper nested subroutines.'],
    [['instruction', 'instructions'], 'instr', 'Instruction: one basic command the CPU understands, like ADD, LOAD or JUMP. A program is a long list of them.'],
    [['instruction cycle'], 'icycle', 'Instruction cycle: the clock ticks the CPU needs to fetch, decode and execute one instruction (8 ticks on the 4004).'],
    [['interrupt', 'interrupts'], 'irq', 'Interrupt: a signal that makes the CPU pause, handle an urgent event (a key press), then carry on. Makes devices feel responsive.'],
    [['CPI'], 'cpi'], [['kIPS', 'IPS'], 'ips'],
    [['clock', 'clock frequency', 'clock rating'], 'clock'],
    [['kHz'], 'khz', 'kHz (kilohertz): thousand clock ticks per second. The 4004 ran at 740 kHz.'],
    [['MHz'], 'mhz', 'MHz (megahertz): million ticks per second. The 1981 IBM PC ran at 4.77 MHz.'],
    [['GHz'], 'ghz', 'GHz (gigahertz): billion ticks per second. Modern CPUs run at 3-6 GHz.'],
    [['crystal'], 'crystal', 'Quartz crystal: a sliver of quartz that vibrates at a very exact frequency when powered. It sets the beat of the CPU clock.'],
    [['benchmark', 'benchmarks'], 'bench', 'Benchmark: the same test programs run on every chip, so speeds can be compared fairly. Here: score 100 = Intel 4004 (a model estimate).'],
    [['score'], 'score', 'Benchmark score: how fast your chip runs the four test programs compared with the Intel 4004 (= 100). 200 = twice as fast.'],
    [['multiplexed'], 'mux', 'Multiplexed: the same wires carry different things at different moments (first the address, then the data). Saves pins, costs time.'],
    [['bandwidth'], 'bw', 'Bandwidth: how much data moves per second. Bandwidth = transfers per second × bus width ÷ 8 (bytes/s).'],
    [['assembly language', 'assembly'], 'asm', 'Assembly language: short words (ADD, JUMP) that map one-to-one to machine instructions. An assembler turns them into binary.'],
    [['machine code'], 'mcode', 'Machine code: the program as raw binary numbers, exactly what the CPU reads.'],
    [['cross-assembler', 'assembler'], 'xasm', 'Cross-assembler: a program on a big computer that turns assembly language into machine code for your small chip.'],
    // ---- memory, board, power
    [['ROM'], 'rom'], [['RAM'], 'ram'], [['bus'], 'bus'],
    [['I/O', 'shift register'], 'io', 'I/O (input/output): how the computer talks to the outside world. A shift register turns a stream of bits into many output lines (printer hammers, display digits).'],
    [['socket', 'sockets'], 'socket', 'Socket: a holder on the board so a chip can be plugged in. An empty socket = room to add a chip later.'],
    [['motherboard', 'board'], 'board', 'Motherboard / logic board: the printed circuit board that connects CPU, memory, clock and power with copper tracks.'],
    [['PCB', 'printed circuit board'], 'pcb', 'PCB (printed circuit board): fibreglass with copper tracks etched on it instead of wires.'],
    [['power supply', 'PSU'], 'psu', 'Power supply: turns wall electricity (AC) into the steady DC voltages chips need. If the board draws more than its rating, things get unreliable.'],
    [['regulator', 'regulated'], 'reg', 'Voltage regulator: keeps the supply voltage steady when the load changes. Cleaner power = fewer random errors.'],
    [['rectifier'], 'rect', 'Rectifier: diodes that let current flow one way only, turning AC into bumpy DC.'],
    [['transformer'], 'xfmr', 'Transformer: two coils on an iron core that change AC voltage up or down (e.g. 230 V to 15 V).'],
    [['capacitor', 'capacitors', 'decoupling'], 'cap', 'Capacitor: stores a little electric charge (Q = C × V). Big ones smooth the supply; small "decoupling" ones beside each chip absorb sudden current spikes.'],
    [['edge connector', 'gold fingers'], 'edge', 'Edge connector: gold-plated contacts on the board edge that plug into the machine: power in, signals out.'],
    [['drivers', 'driver transistors'], 'drv', 'Drivers: power transistors that amplify the chip\'s tiny signals to move printer hammers and light displays.'],
    [['VRM'], 'vrm', 'VRM (voltage regulator module): the power stages around a modern CPU socket that turn 12 V into about 1 V at hundreds of amps.'],
    [['W', 'watt', 'watts'], 'watt', 'Watt (W): power, energy per second. 1 W = 1 joule each second. Not the same as energy (Wh = watts × hours).'],
    [['voltage', 'V'], 'volt', 'Voltage (V): the electrical "push". Dynamic power grows with voltage squared, so lower voltage = much less heat.'],
    [['power'], 'power'], [['temperature', 'temp', '°C'], 'temp', 'Temperature: chips get hot from power use. Above about 85 °C they slow down or fail early. Heat depends on power and the package\'s thermal resistance.'],
    [['reliability'], 'relia', 'Reliability: the share of products that keep working. Customers buy less from makers whose chips fail.'],
    // ---- manufacturing
    [['transistor', 'transistors'], 'transistor'], [['MOS'], 'mos'],
    [['PMOS'], 'pmos', 'PMOS: transistors that conduct with positive "holes". Easy to make in 1971 but slow and needed about 15 V.'],
    [['NMOS'], 'nmos', 'NMOS: transistors that conduct with electrons, about 2-3× faster than PMOS. Standard from about 1974 (Intel 8080, Z80).'],
    [['CMOS'], 'cmos', 'CMOS: pairs of NMOS + PMOS transistors. Almost no power when idle. Every modern chip is CMOS.'],
    [['silicon-gate', 'silicon gate'], 'sigate', 'Silicon-gate MOS: the transistor gate made of polysilicon instead of aluminium (Faggin, Fairchild 1968). Faster, denser chips: the 4004 used it.'],
    [['wafer', 'wafers'], 'wafer'], [['die', 'dies', 'good dies'], 'die'],
    [['die area'], 'diearea', 'Die area: the size of one chip in mm². Bigger dies cost more silicon and catch more defects, so yield drops.'],
    [['yield'], 'yield'], [['defect density', 'defects'], 'defd', 'Defect density (D): dust and flaws per cm² of wafer. Any defect on a die usually kills it. Clean rooms and better processes lower D.'],
    [['feature size', 'process node', 'µm'], 'feature'], [['mask set', 'mask', 'masks'], 'mask'],
    [['tape-out', 'Tape-out'], 'tapeout', 'Tape-out: sending a finished chip design to be made into masks. Historically the design went out on magnetic tape. Each new revision costs a new mask set.'],
    [['revision', 'rev'], 'rev', 'Revision: an improved version of the same chip (rev A, B, C...). New research only reaches customers after a tape-out.'],
    [['lithography', 'stepper'], 'litho', 'Lithography: printing chip patterns onto the wafer with light through a mask. Shorter light wavelength = smaller transistors (today: EUV at 13.5 nm).'],
    [['clean room'], 'clean', 'Clean room: a factory room with filtered air, thousands of times cleaner than a hospital, because one dust grain can ruin a chip.'],
    [['ingot'], 'ingot', 'Ingot: a large single crystal of ultra-pure silicon, sliced into wafers.'],
    [['packaging', 'package'], 'pkg', 'Packaging: putting the bare die in a protective case with legs or pads, and wiring it up. Modern advanced packaging stacks several dies.'],
    [['DIP'], 'dip'], [['pilot line', 'fab', 'fab line'], 'fab', 'Fab (fabrication plant): the factory that makes chips on wafers. Your pilot line is a small one: wafers per month sets how many chips you can make.'],
    [['capacity'], 'capacity', 'Capacity: the most chips you can make per month = wafers per month × good dies per wafer. Selling out means you could sell more if you add wafers.'],
    [['Moore\'s law'], 'moore', 'Moore\'s law: Gordon Moore\'s 1965 observation that the number of transistors on a chip doubles about every two years (revised from one year in 1975).'],
    [['Amdahl\'s law', 'Amdahl'], 'amdahl'],
    // ---- research & lab
    [['RP', 'research points'], 'rp'], [['research slot', 'research slots', 'slots'], 'slots', 'Research slots: how many projects your lab can run at the same time. Upgrade the lab for more.'],
    [['Lean', 'Crash'], 'fund', 'Funding level: Lean = half the money but slower and riskier. Crash = double the money, about a third faster and a bit safer.'],
    [['success'], 'success', 'Success chance: research can fail. Failure returns 40% of the RP and makes the next try more likely to work. Specialists, a good CTO and your R&D focus raise it.'],
    [['laboratory', 'lab'], 'lab', 'Laboratory: where your engineers work. Higher levels give more research slots and more RP per engineer, but the rent is higher.'],
    // ---- business & finance
    [['revenue'], 'revenue', 'Revenue: money from customers = units sold × price. Before any costs.'],
    [['cost of goods', 'cost of goods sold', 'COGS'], 'cogs', 'Cost of goods sold: what the chips you sold cost to make: wafers, packaging, testing and the other chips in the set.'],
    [['unit cost'], 'unitcost', 'Unit cost: what one chipset costs to make = wafer cost ÷ good dies + packaging & test + the memory/I-O chips. Better yield lowers it.'],
    [['gross profit', 'gross margin'], 'gross', 'Gross profit = revenue − cost of goods sold. What is left to pay salaries, rent, research and tax.'],
    [['margin', 'net margin'], 'margin', 'Margin: profit as a share of the price or of revenue. 40% margin on a $60 chip = $24 profit per chip.'],
    [['net profit', 'profit'], 'net', 'Net profit = revenue − all costs − tax. The real bottom line.'],
    [['opex', 'operating costs'], 'opex', 'Operating costs (opex): the running costs of the company: salaries, rent, upkeep, marketing.'],
    [['capex', 'expensed'], 'capex', 'Capital spending (capex): buying equipment that lasts years. Real accounts spread it over its life (depreciation); this game counts it in the month you buy (simplified).'],
    [['depreciation'], 'deprec', 'Depreciation: spreading the cost of equipment over the years it is used, instead of all at once.'],
    [['tax', 'income tax'], 'tax', 'Corporate income tax: a share of profit paid to the government. US federal top rate: 48% (1971), 46% (1979), 34% (1987), 35% (1993), 21% (2018).'],
    [['carried forward', 'losses carried forward'], 'lcf', 'Loss carry-forward: past losses are subtracted from later profits before tax, so a young company pays no tax until it has earned back its losses.'],
    [['cash flow', 'operating cash flow'], 'cf', 'Cash flow: money actually coming in and going out. Profitable companies can still run out of cash if they spend on equipment faster than they earn.'],
    [['balance sheet'], 'bs', 'Balance sheet: what the company owns (assets) and owes (liabilities) today. Assets − liabilities = equity (the owners\' share).'],
    [['assets'], 'assets', 'Assets: everything the company owns that has value: cash, shares, equipment, know-how.'],
    [['equity'], 'equity', 'Equity: the owners\' share of the company. For people: a slice of ownership, so they win when the company grows.'],
    [['paid-in capital'], 'paidin', 'Paid-in capital: the money the founder (and investors) put into the company.'],
    [['retained earnings'], 'retained', 'Retained earnings: profits kept in the company over the years instead of being paid out.'],
    [['runway', 'cash runway'], 'runway', 'Cash runway: months until the money runs out at the current loss rate = cash ÷ monthly burn. Under 6 months is dangerous.'],
    [['market share', 'share'], 'mshare', 'Market share: your part of all chips sold. Customers weigh speed, price, reliability, software and features against every rival.'],
    [['demand'], 'demand', 'Demand: how many chipsets the whole market wants each month. It grows as computers spread (model estimate).'],
    [['marketing'], 'mkt', 'Marketing: ads, trade shows and sales visits. Raises demand for your chips, with diminishing returns; a good CMO gets more from each dollar.'],
    [['company value', 'valuation'], 'value', 'Company value (SIM): cash + shares + 6 × yearly profit + 60% of research spent + equipment. A simple estimate, not a stock price.'],
    [['IPO', 'went public'], 'ipo', 'IPO (initial public offering): the day a company first sells shares on the stock market.'],
    [['market cap'], 'mcap', 'Market capitalisation: share price × number of shares = what the stock market says the whole company is worth.'],
    [['ticker'], 'ticker', 'Ticker: the short code of a company on the stock exchange (INTC = Intel).'],
    [['brokerage'], 'broker', 'Brokerage fee: what the broker charges per trade (1% here).'],
    [['portfolio'], 'portfolio', 'Portfolio: all the shares you own in other companies.'],
    [['SIM'], 'SIMtag', 'SIM: invented for the game (simulated). Not real data.'],
    [['EST'], 'ESTtag', 'EST: an estimate based on real history, but not an exact figure.'],
    [['REAL'], 'REALtag', 'REAL: a real historical fact (date, spec or company).'],
    [['MODEL', 'MODELED', 'modeled'], 'MODELtag', 'Modeled: calculated by the game\'s simplified engineering model, not measured.'],
    // ---- people
    [['founder'], 'founder', 'Founder: you. You started and own the company, choose your focus each month and can personally lead research.'],
    [['CEO'], 'ceo', 'CEO (chief executive officer): runs the company day to day. Here: lifts morale and the impact of the other executives; with power, can run everything.'],
    [['CMO'], 'cmo', 'CMO (chief marketing officer): owns customers, pricing and marketing. Here: raises demand and finds the most profitable price.'],
    [['CTO'], 'cto', 'CTO (chief technology officer): leads engineering. Here: more RP, higher research success, better recruits, and picks the best projects.'],
    [['cap table', 'stake'], 'cap', 'Cap table: who owns what share of the company. Giving executives equity lowers your stake. Stay above 51% to keep control.'],
    [['net worth'], 'nw', 'Net worth: everything a person owns. Yours = your stake × company value (simplified).'],
    [['morale'], 'morale', 'Morale (0-100): how motivated an engineer is. Output ranges from 0.6× (morale 0) to 1.4× (morale 100). Below 35 people may quit.'],
    [['skill'], 'skill', 'Skill: an engineer\'s ability. RP per day = skill ÷ 60 × morale factor. Grows slowly with experience, lab level and mentors.'],
    [['performance bonus', 'bonus programme', 'bonus', 'bonuses'], 'bonus', 'Performance bonus: extra pay tied to results. Raises morale (ambitious people most), so the team produces more and stays.'],
    [['profit sharing'], 'psharing', 'Profit sharing: executives get a slice of operating profit, so they want the company to earn more. Keeps them satisfied.'],
    [['signing bonus', 'Signing'], 'sign', 'Signing bonus: a one-time payment to persuade someone to join (here: 2 months of salary).'],
    [['severance'], 'sev', 'Severance: pay given when someone leaves the company (here: 3 months of salary).'],
    [['talent pool'], 'pool', 'Talent pool: engineers looking for a job this month. It changes monthly; your lab level and CTO attract better people.'],
    [['satisfaction'], 'sat', 'Satisfaction: how happy an executive is. Profit, profit sharing and real power keep it up. Below about 22 they may resign.'],
    // ---- industry
    [['fabless'], 'fabless', 'Fabless: a company that designs chips but pays a foundry to make them (NVIDIA, AMD, Apple, Qualcomm).'],
    [['foundry', 'foundries'], 'foundry', 'Foundry: a factory that makes chips designed by other companies (TSMC, Samsung Foundry). Invented as a business by Morris Chang in 1987.'],
    [['IDM', 'IDMs'], 'idm', 'IDM (integrated device manufacturer): designs AND makes its own chips (Intel, Samsung, Texas Instruments).'],
    [['EDA'], 'eda', 'EDA (electronic design automation): software to design and verify chips (Synopsys, Cadence, Siemens EDA).'],
    [['IP licensor', 'licenses'], 'iplic', 'IP licensor: sells chip designs for others to build into their own chips (Arm).'],
    [['HBM'], 'hbm', 'HBM (high-bandwidth memory): DRAM chips stacked on top of each other right next to the GPU. Huge bandwidth for AI.'],
    [['EUV'], 'euv', 'EUV (extreme ultraviolet) lithography: 13.5 nm light used to print the smallest chip features. Only ASML makes these machines.'],
    [['chiplet', 'chiplets'], 'chiplet', 'Chiplets: several small dies in one package instead of one giant die. Better yield, mix-and-match.'],
    [['PCIe'], 'pcie', 'PCIe: the fast serial link between CPU and graphics cards, SSDs and network cards.'],
    [['DDR5', 'DDR'], 'ddr', 'DDR SDRAM: the main memory of PCs. DDR transfers data twice per clock tick. DDR5 arrived in 2021.'],
    [['SSD', 'NVMe'], 'ssd', 'SSD: storage on flash chips, no moving parts. NVMe SSDs connect over PCIe and read several GB per second.'],
    [['subsidiary', 'subsidiaries'], 'sub', 'Subsidiary: a company owned by your company. It has its own cash, CEO and profits; its value counts in your company value.'],
    [['synergy', 'synergies'], 'syn', 'Synergy: one of your companies making another better or cheaper, e.g. your own foundry lowers your wafer cost. A cost saving, not extra sales.'],
    [['dividend'], 'div', 'Dividend: a subsidiary sending spare cash up to its parent company.'],
    [['capacity level'], 'caplvl', 'Capacity level (1-10): how much a subsidiary can make and sell per month. Each level costs more than the last.'],
    [['capacity used'], 'util', 'Capacity used: sales ÷ maximum sales. Near 100% = sold out, time to expand.'],
    [['quality', 'Quality / tech'], 'quality', 'Quality / tech: how good the products of a subsidiary are (0-100). R&D raises it; it slowly falls behind if you stop investing, because rivals improve.'],
    [['price policy'], 'ppol', 'Price policy: low price = more customers but less per sale; premium = fewer customers, more per sale.'],
    [['sandbox'], 'sandbox', 'Sandbox: a cheat-style helper for experimenting (like Inject money). It changes the difficulty of the game.'],
    [['AI'], 'ai', 'AI (artificial intelligence): today mostly neural networks trained on huge data sets using thousands of GPUs.']
  ];
  T.push(...(SE.TIPS_EXTRA || []));
  const map = {};
  T.forEach(([pats, key, text]) => { if (text && !G[key]) G[key] = text; if (!G[key]) return; pats.forEach(p => { map[p.toLowerCase()] = key; }); });
  // case rules: all-caps terms (CPU, ROM, V, W) only match exactly; words match any case
  // acronyms and units (CPU, ROM, V, W, kHz) match only with exact case; ordinary words match any case
  const ALL = T.flatMap(t => t[0]);
  const sensitive = (p) => (p.match(/[A-Z]/g) || []).length >= 2 || /^[A-Z]$/.test(p) || /^(kHz|kIPS)$/.test(p);
  const exact = new Set(ALL.filter(sensitive)), loose = new Set(ALL.filter(p => !sensitive(p)).map(p => p.toLowerCase()));
  const pats = Object.keys(map).sort((a, b) => b.length - a.length).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp('(^|[^A-Za-z0-9µ])(' + pats.join('|') + ')(?![A-Za-z0-9])', 'gi');
  const SKIP = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SCRIPT', 'STYLE', 'svg', 'SVG', 'A', 'OPTION', 'H1', 'H2', 'H3', 'H4', 'H5', 'FIGCAPTION']);

  /* ---------------------------------------------------------------- underline + tip the first mention of each term */
  function annotate(root) {
    if (!root) return;
    const seen = new Set([...root.querySelectorAll('.gl')].map(s => s.dataset.tip)), nodes = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(n) {
      if (!n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
      for (let p = n.parentNode; p && p !== root; p = p.parentNode) { if (SKIP.has(p.nodeName) || (p.classList && p.classList.contains('gl')) || (p.hasAttribute && p.hasAttribute('data-tip')) || (p.classList && p.classList.contains('notip'))) return NodeFilter.FILTER_REJECT; }
      return NodeFilter.FILTER_ACCEPT; } });
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const s = n.nodeValue; RE.lastIndex = 0; let m, last = 0, frag = null;
      while ((m = RE.exec(s))) {
        const word = m[2], key = map[word.toLowerCase()];
        if (!key || seen.has(key)) continue;
        if (!loose.has(word.toLowerCase()) && !exact.has(word)) continue;
        seen.add(key);
        frag = frag || document.createDocumentFragment();
        const st = m.index + m[1].length;
        frag.appendChild(document.createTextNode(s.slice(last, st)));
        const sp = document.createElement('span'); sp.className = 'gl'; sp.dataset.tip = key; sp.textContent = word; frag.appendChild(sp);
        last = st + word.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(frag, n); }
    });
  }
  UI.annotate = annotate;

  /* ---------------------------------------------------------------- board parts: tip on hover */
  Object.keys(SE.COMPONENTS).forEach(id => { const C = SE.COMPONENTS[id]; G['comp:' + id] = C.name + ' - ' + (C.beginner || '').split(/(?<=\.)\s/)[0] + ' (Click to inspect.)'; });
  (SE.MODERN_PARTS || []).forEach(p => { G['comp:' + p.id] = p.name + ' (from ' + p.year + ') - ' + String(p.txt || '').split(/(?<=\.)\s/)[0]; });
  function tagBoard(svg) {
    if (!svg) return;
    svg.querySelectorAll('.hot').forEach(h => {
      const id = h.dataset.id; if (!G['comp:' + id]) return;
      const mp = (SE.MODERN_PARTS || []).find(q => q.id === id);
      if (mp) h.dataset.tip = (h.classList.contains('locked') ? '🔒 Locked: arrives in ' + mp.year + '. ' : '✅ Unlocked: standard on today\'s boards. ') + G['comp:' + id];
      else if (h.classList.contains('locked')) h.dataset.tip = '🔒 Locked socket: research "Increased memory capacity" to use it. ' + G['comp:' + id];
      else if (h.classList.contains('empty')) h.dataset.tip = 'Empty socket: you can install a chip here. ' + G['comp:' + id];
      else h.dataset.tip = 'comp:' + id;
    });
  }
  const draw = BOARD.draw;
  BOARD.draw = function (force) { draw.call(BOARD, force); tagBoard(BOARD.svg); };
  // photo hotspots + dialogs (menu, news, prologue, 2026 preview)
  new MutationObserver(() => document.querySelectorAll('#photoHot [data-pick]').forEach(d => { if (!d.dataset.tip && G['comp:' + d.dataset.pick]) d.dataset.tip = 'comp:' + d.dataset.pick; }))
    .observe(document.getElementById('photoHot'), { childList: true });
  new MutationObserver(() => { tagBoard(document.getElementById('modSvg')); annotate(document.getElementById('modalBody')); })
    .observe(document.getElementById('modalBody'), { childList: true });

  /* ---------------------------------------------------------------- tips on the HUD and fixed controls */
  const fixed = { '#hDate': 'Game date. One day passes per tick; speed with the ▶ buttons (Space = pause).', '#hEra': 'Your historical era. New technologies unlock on their real dates.',
    '[data-speed="0"]': 'Pause (Space)', '[data-speed="1"]': 'Normal speed: about 1 day per second', '[data-speed="2"]': 'Fast: about 4 days per second', '[data-speed="3"]': 'Very fast: about 16 days per second',
    '[data-bm="render"]': 'Your board as a clean drawing: click parts to inspect and upgrade them.', '[data-bm="photo"]': 'A real 1971 photo of the Intel 4004 calculator board with clickable chips.', '[data-bm="modern"]': 'Preview of a 2026 motherboard. Locked until history gets there.',
    '#sigBtn': 'Show or hide the animated signals moving between chips (simplified).', '#tickText': 'Latest news. Open the News log for the full history.' };
  for (const k in fixed) document.querySelectorAll(k).forEach(el => { if (!el.dataset.tip) el.dataset.tip = fixed[k]; });
  const tabs = { board: 'The motherboard: inspect and upgrade every part.', research: 'Research & development: invest money and RP in new technology.', bench: 'Benchmark lab: compare your chip\'s speed with every rival.',
    company: 'Production, prices, market share and monthly results.', exec: 'Leaders: you as founder, plus your CEO, CMO and CTO and their advice.', talent: 'Your engineers, their morale and bonuses, and the talent pool.',
    finance: 'Income statement, balance sheet, cash flow and net profit.', group: 'Group: start subsidiaries in other parts of the chip industry and manage them.', events: 'Events: the full company log with filters and search.', products: 'Products: launch chips for new markets (PC, server, GPU, phone, AI) and keep them up to date.', market: 'Stock market: invest spare cash in other chip companies.', industry: 'Who makes chips today and how the supply chain works.', roadmap: 'Eras, development phases and photo credits.' };
  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.dataset.tip = tabs[b.dataset.tab] || '');

  /* ---------------------------------------------------------------- phone: long-press shows the tip */
  const tip = document.getElementById('tip');
  let timer = null, shown = false, sx = 0, sy = 0, hideT = null;
  function showAt(el, x, y) {
    const k = el.dataset.tip; tip.textContent = G[k] || k; tip.style.display = 'block';
    const tw = Math.min(300, innerWidth - 16); tip.style.maxWidth = tw + 'px';
    tip.style.left = Math.max(8, Math.min(innerWidth - tw - 8, x - tw / 2)) + 'px';
    const h = tip.offsetHeight; tip.style.top = (y - h - 18 > 8 ? y - h - 18 : y + 22) + 'px';
    tip.classList.add('lp'); clearTimeout(hideT); hideT = setTimeout(() => { tip.style.display = 'none'; tip.classList.remove('lp'); }, 4500);
  }
  document.addEventListener('touchstart', (e) => {
    UI.lastTouch = Date.now(); clearTimeout(timer); shown = false;
    if (tip.classList.contains('lp')) { tip.style.display = 'none'; tip.classList.remove('lp'); }
    const t = e.touches[0], el = e.target.closest && e.target.closest('[data-tip]'); if (!el || e.touches.length > 1) return;
    sx = t.clientX; sy = t.clientY;
    timer = setTimeout(() => { shown = true; showAt(el, sx, sy); if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) { } }, 450);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) + Math.abs(t.clientY - sy) > 12) clearTimeout(timer); }, { passive: true });
  document.addEventListener('touchend', (e) => { clearTimeout(timer); if (shown) { e.preventDefault(); shown = false; } }, { passive: false });
  document.addEventListener('touchcancel', () => clearTimeout(timer));
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('[data-tip]')) e.preventDefault(); });
})();
