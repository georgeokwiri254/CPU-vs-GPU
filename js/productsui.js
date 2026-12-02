/* ============================================================================
 * SILICON EMPIRE - 🚀 Products tab + product designs on the motherboard screen (loaded after uphist.js)
 *  - Products tab: launch product lines, refresh generations, capacity, prices.
 *  - Board: a "Design" selector switches between the original 1971 board and each product's
 *    own chip layout (phone SoC, GPU, TPU, server, microcontroller...). Every block is clickable
 *    and explained in the right panel.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.design = U.design || 'main';

  /* ---------------------------------------------------------------- building blocks (explanations) */
  const B = {
    core: ['CPU core', 'c', 'A complete processor: fetches instructions, decodes them and executes them. More cores = more programs (or threads) at the same time.', 'instructions + data → ALU / FPU → results'],
    bigcore: ['Big (performance) core', 'c', 'Fast, wide cores for demanding apps. Used only when needed because they use more power.', 'heavy app work → fast results'],
    littlecore: ['Little (efficiency) core', 'a', 'Small, slow, very low-power cores for background tasks. Phones mix big and little cores (Arm big.LITTLE, 2011) to save battery.', 'background tasks → done on milliwatts'],
    cache: ['Cache memory (L2/L3)', 'm', 'Fast SRAM on the chip that keeps recently used data close to the cores, so they rarely wait for slow main memory.', 'requests → hit (fast) or miss (go to RAM)'],
    imc: ['Memory controller', 'g', 'Talks to the RAM chips: sends addresses, reads and writes data, refreshes DRAM.', 'core requests → DDR/LPDDR/HBM signals'],
    io: ['I/O & bus interface', 'a', 'Connects the chip to the rest of the computer: system bus, later PCI Express lanes, USB and display.', 'chip data ↔ motherboard slots and devices'],
    pll: ['Clock generator (PLL)', 'g', 'Multiplies the slow crystal frequency up to the core clock and keeps every block in step.', 'crystal → GHz clock'],
    pmu: ['Power management', 'a', 'Turns idle blocks off, lowers voltage and clock when the load is light. Key for laptops and phones.', 'load → voltage & clock per block'],
    igpu: ['Integrated graphics', 'm', 'A small GPU on the same chip for the display, video and light gaming.', 'draw commands → pixels'],
    ras: ['Reliability (ECC, RAS)', 'g', 'Error-correcting memory and checks so a server can run for years without silent data errors.', 'data + check bits → corrected data'],
    link: ['Chip-to-chip links', 'c', 'High-speed links to other processors in the same server (multi-socket) or to other accelerators.', 'data ↔ neighbour chips'],
    flash: ['Program memory (ROM / flash)', 'm', 'Holds the microcontroller\'s program. Masked ROM in the 1970s, then EPROM, now flash.', 'address → instruction'],
    sram: ['On-chip RAM (SRAM)', 'c', 'Small fast working memory for variables.', 'read / write data'],
    timers: ['Timers & counters', 'a', 'Count clock ticks to measure time, make PWM signals for motors and LEDs, or wake the chip up.', 'clock → events, PWM'],
    adc: ['Analog-to-digital converter', 'g', 'Turns a sensor voltage (temperature, light) into a number the CPU can use.', 'voltage → number'],
    gpio: ['GPIO pins', 'a', 'General-purpose input/output pins: read buttons, switch LEDs and relays.', 'pins ↔ bits'],
    serial: ['Serial ports (UART, SPI, I²C)', 'c', 'Send data one bit at a time to other chips, sensors or a PC.', 'bytes ↔ bit streams'],
    osc: ['Oscillator', 'g', 'Generates the clock, from a quartz crystal or a built-in RC circuit.', 'power → steady clock'],
    sm: ['Shader / compute unit', 'c', 'A cluster of many simple cores that run the same instruction on lots of data (pixels, vertices, matrix elements) at once.', 'thousands of threads → shaded pixels / maths'],
    raster: ['Raster & ROP engine', 'm', 'Turns triangles into pixels and writes the final colours into the frame buffer.', 'triangles → pixels'],
    gddr: ['Graphics memory (GDDR)', 'g', 'Very fast memory chips around the GPU, on a wide bus (256-384 bits) for huge bandwidth.', 'textures, frame buffer ↔ GPU'],
    display: ['Display & video engine', 'a', 'Sends the picture to monitors and encodes or decodes video without using the shader cores.', 'frame buffer → monitor, video'],
    pcie: ['Host interface (PCIe)', 'a', 'Connects the card to the CPU through the motherboard slot.', 'CPU commands ↔ card'],
    npu: ['Neural engine (NPU)', 'm', 'A small matrix engine for AI features: face unlock, photo enhancement, speech.', 'images, audio → AI results'],
    isp: ['Image signal processor', 'c', 'Turns raw camera sensor data into a clean photo: noise removal, colour, HDR.', 'sensor data → photo'],
    modem: ['Cellular modem', 'g', 'Talks to the mobile network (3G, 4G LTE, 5G) through the antenna.', 'radio signals ↔ data'],
    dsp: ['Digital signal processor', 'a', 'Efficient maths for audio, sensors and always-on listening ("Hey...").', 'signals → filtered data'],
    secure: ['Secure enclave', 'm', 'A locked-down core that keeps fingerprints, keys and payments safe even if the main OS is hacked.', 'secrets in, yes/no out'],
    mxu: ['Matrix unit (systolic array)', 'c', 'A grid of multiply-add units. Numbers flow through it like a heartbeat ("systolic"), so one matrix multiplication reuses each number many times. The heart of a TPU.', 'weights + activations → matrix products'],
    vector: ['Vector unit', 'a', 'Applies activation functions, normalisation and other element-wise maths to the matrix results.', 'matrix results → activations'],
    scalar: ['Scalar control core', 'g', 'A small CPU that runs the program, issues work to the matrix and vector units and moves data.', 'program → control signals'],
    hbm: ['HBM memory stack', 'g', 'Stacked DRAM dies next to the chip on a silicon interposer: terabytes per second, so the matrix units never starve.', 'model weights ↔ chip'],
    ici: ['Inter-chip interconnect', 'c', 'Direct links between accelerators so thousands of chips can train one giant model together.', 'gradients ↔ other chips'],
    vmem: ['On-chip SRAM buffer', 'm', 'Large on-chip memory that holds the current tiles of activations and weights.', 'tiles in → tiles out']
  };
  SE.BLOCKS = B;

  /* ---------------------------------------------------------------- layout per product type */
  function layout(p) {
    const t = (SE.ptype(p.type) || {}).look || p.type, d = p.d, L = [];   // look: new lines reuse a layout (moretypes.js)
    const box = (id, x, y, w, h, label, i) => L.push({ id, x, y, w, h, label, i });
    const grid = (id, x, y, w, h, cols, rows, n, label) => { const cw = w / cols, ch = h / rows; for (let k = 0; k < Math.min(n, cols * rows); k++) box(id, x + (k % cols) * cw + 4, y + Math.floor(k / cols) * ch + 4, cw - 8, ch - 8, label + ' ' + (k + 1), k); };
    if (t === 'mcu') {
      box('core', 340, 220, 330, 260, 'CPU core'); box('flash', 700, 220, 380, 200, 'Program ROM / flash'); box('sram', 700, 440, 380, 120, 'SRAM');
      box('timers', 1110, 220, 160, 140, 'Timers'); box('adc', 1110, 380, 160, 180, 'ADC'); box('gpio', 340, 500, 330, 120, 'GPIO ports'); box('serial', 700, 580, 380, 80, 'UART · SPI · I²C'); box('osc', 1110, 580, 160, 80, 'Oscillator');
    } else if (t === 'gpu') {
      const n = Math.max(8, Math.min(48, Math.round(Math.log2(d.transistors) * 1.5)));
      const half = Math.ceil(n / 2), rws = Math.ceil(half / 8); grid('sm', 320, 170, 960, 200, 8, rws, half, 'Compute unit'); box('cache', 320, 380, 960, 90, 'L2 cache'); grid('sm', 320, 480, 960, 200, 8, rws, n - half, 'Compute unit');
      box('raster', 1290, 170, 110, 250, 'Raster / ROP'); box('display', 1290, 430, 110, 120, 'Display · video'); box('pcie', 1290, 560, 110, 120, 'PCIe host');
      box('imc', 200, 170, 110, 510, 'Memory controllers');
      [0, 1, 2, 3].forEach(k => { box('gddr', 60, 150 + k * 140, 110, 110, 'GDDR', k); box('gddr', 1430, 150 + k * 140, 110, 110, 'GDDR', k + 4); });
    } else if (t === 'tpu') {
      box('mxu', 360, 180, 420, 300, 'Matrix unit (MXU) 1', 0); box('mxu', 820, 180, 420, 300, 'Matrix unit (MXU) 2', 1);
      box('vector', 360, 500, 420, 90, 'Vector unit'); box('vmem', 820, 500, 420, 90, 'On-chip SRAM'); box('scalar', 360, 610, 280, 70, 'Scalar core'); box('ici', 660, 610, 340, 70, 'Inter-chip links'); box('pcie', 1020, 610, 220, 70, 'PCIe host');
      [0, 1, 2, 3].forEach(k => box('hbm', k < 2 ? 140 : 1290, 180 + (k % 2) * 260, 170, 230, 'HBM stack ' + (k + 1), k));
    } else if (t === 'phone') {
      grid('bigcore', 330, 180, 300, 150, 2, 1, 2, 'Big core'); grid('littlecore', 330, 340, 300, 150, 2, 2, 4, 'Little core'); box('cache', 330, 500, 300, 80, 'Shared cache');
      box('igpu', 660, 180, 330, 230, 'GPU'); box('npu', 660, 420, 330, 160, d.npu ? 'Neural engine (NPU)' : 'Neural engine (later)');
      box('isp', 1020, 180, 250, 130, 'Image processor'); box('modem', 1020, 320, 250, 170, 'Cellular modem'); box('dsp', 1020, 500, 120, 80, 'DSP'); box('secure', 1150, 500, 120, 80, 'Secure');
      box('imc', 330, 600, 470, 80, 'LPDDR memory controller'); box('display', 820, 600, 220, 80, 'Display · video'); box('pmu', 1060, 600, 210, 80, 'Power mgmt');
    } else if (t === 'work' || t === 'dc') {
      const n = t === 'dc' ? Math.max(8, d.cores * 4) : Math.max(1, d.cores), cols = Math.min(8, Math.ceil(Math.sqrt(n * 2))), rows = Math.ceil(n / cols);
      grid('core', 330, 170, 940, 300, cols, rows, n, 'Core'); box('cache', 330, 480, 940, 90, d.cache ? 'Shared L3 cache' : 'Cache (needs research)');
      box('imc', 200, 170, 120, 400, 'Memory ch. ×' + (t === 'dc' ? 8 : 4)); box('link', 1280, 170, 120, 200, 'Chip links'); box('io', 1280, 380, 120, 190, 'PCIe / I/O');
      box('ras', 330, 580, 460, 90, 'ECC · RAS'); box('pll', 800, 580, 220, 90, 'Clocks'); box('pmu', 1030, 580, 240, 90, 'Power mgmt');
    } else {   // pc, laptop
      const n = Math.max(1, d.cores), cols = Math.min(4, n), rows = Math.ceil(n / cols);
      grid('core', 330, 170, 600, 310, cols, rows, n, 'Core');
      box('cache', 950, 170, 320, 310, d.cache ? 'L2/L3 cache' : 'Cache (needs research)'); box('imc', 330, 500, 300, 100, 'Memory controller'); box('io', 640, 500, 290, 100, 'I/O & bus');
      if (d.igpu || t === 'laptop') box('igpu', 950, 500, 320, 170, d.igpu ? 'Integrated graphics' : 'Graphics (needs 3D research)');
      box('pll', 330, 610, 290, 60, 'Clock (PLL)'); box(t === 'laptop' ? 'pmu' : 'pll', 630, 610, 300, 60, t === 'laptop' ? 'Power management' : 'Clock domains');
    }
    return L;
  }
  const COL = { c: '#00E5FF', m: '#FF00C8', a: '#B6FF00', g: '#FFC940' };
  function renderProduct(p) {
    const t = SE.ptype(p.type), d = p.d, L = layout(p), sales = (p.hist[p.hist.length - 1] || {});
    const r = DIE.render(p, L, B, BOARD.sel, t.icon + ' ' + p.name + ' · ' + t.name), F = r.frame, cx = F.x + F.w / 2;
    let g = r.body;
    g += '<text x="' + cx + '" y="' + (F.y + F.h + 40) + '" text-anchor="middle" font-family="JetBrains Mono" font-size="16" fill="#8a98a8">Gen ' + p.gen + ' · ' + num(d.transistors) + ' transistors · ' + (d.featureUm >= 1 ? d.featureUm + ' µm' : Math.round(d.featureUm * 1000) + ' nm') + ' · ' + d.bits + '-bit · ' + d.cores + ' core' + (d.cores > 1 ? 's' : '') + ' · ' + SE.fmtHz(d.kHz) + ' · score ' + num(d.score) + ' (best rival ' + num(SE.rivalTop()) + ')</text>';
    g += '<text x="' + cx + '" y="' + (F.y + F.h + 68) + '" text-anchor="middle" font-family="Inter" font-size="15" fill="#B6FF00">Last month: ' + num(sales.units || 0) + ' sold · ' + pct(p.share || 0, 1) + ' share · revenue ' + fm(sales.rev || 0) + ' · click any block</text>';
    renderProduct.vb = (F.x - 30) + ' ' + (F.y - 60) + ' ' + (F.w + 60) + ' ' + (F.h + 150);
    return r.defs + '<g id="cam" transform="translate(' + BOARD.view.tx + ' ' + BOARD.view.ty + ') scale(' + BOARD.view.k + ')">' + g + '</g>';
  }
  // board: design switch
  const draw = BOARD.draw;
  let lastSig = '';
  BOARD.draw = function (force) {
    const p = U.design !== 'main' && SE.S && SE.prods().find(x => x.id === U.design);
    if (BOARD.mode !== 'prod' || !p) { lastSig = ''; return draw.call(BOARD, force); }
    const sig = p.id + '|' + p.gen + '|' + BOARD.sel + '|' + p.hist.length + '|' + Math.round(p.share * 1000);
    if (!force && sig === lastSig) return; lastSig = sig;
    const html = renderProduct(p); BOARD.svg.setAttribute('viewBox', renderProduct.vb); BOARD.svg.innerHTML = html;
  };
  function fillDesigns() {
    const sel = document.getElementById('designSel'); if (!sel || !SE.S) return;
    const opts = [['main', '🧩 ' + SE.S.cpu.name + ' rev ' + SE.S.cpu.rev + ' (1971 board)']].concat(SE.prods().map(p => [p.id, SE.ptype(p.type).icon + ' ' + p.name]));
    const html = opts.map(o => `<option value="${o[0]}" ${U.design === o[0] ? 'selected' : ''}>${esc(o[1])}</option>`).join('');
    if (sel.dataset.h !== html) { sel.innerHTML = html; sel.dataset.h = html; }
  }
  U.fillDesigns = fillDesigns;
  (function addSelector() {
    const tools = document.querySelector('.board-tools'); if (!tools || document.getElementById('designSel')) return;
    const w = document.createElement('label'); w.className = 'design-pick'; w.innerHTML = '<span>Design</span><select id="designSel" data-tip="Switch the view between your original board and each product\'s chip design."></select>';
    tools.insertBefore(w, tools.firstChild);
  })();
  /* real photo of each product type (+ a die shot where one exists) for the "Real photo" button */
  const PHOTO = {
    mcu: ['img/p_mcu.jpg', 'Microchip PIC microcontrollers in DIP packages. Photo: MikeMurphy, public domain', 'img/d_mcu.png', 'Intel 8048 microcontroller die (1976) · ZyMOS, CC BY-SA 4.0'],
    pc: ['img/p_pc.jpg', 'Intel i386DX-33 desktop processor (the 386 launched in 1985). Photo: Oligopolism, CC0', 'img/d_pc.jpg', 'Pentium III (Katmai) die, 250 nm · Fritzchens Fritz, CC0'],
    work: ['img/p_work.jpg', 'Sun UltraSPARC workstation/server processor. Photo: Konstantin Lanzet, CC BY-SA 3.0', 'img/d_work.jpg', 'UltraSPARC II die · Mister rf, CC BY-SA 4.0'],
    laptop: ['img/p_laptop.jpg', 'Intel Pentium M laptop processor (2003). Photo: Christiaan Colen, CC BY-SA 2.0'],
    gpu: ['img/p_gpu.jpg', 'NVIDIA GeForce 256 (1999), the first chip sold as a "GPU". Photo: Konstantin Lanzet, CC BY-SA 3.0', 'img/d_gpu.jpg', 'GeForce 256 (NV10) die, 220 nm · Fritzchens Fritz, CC0'],
    dc: ['img/p_dc.jpg', 'AMD EPYC 7302 data-center processor. Photo: Smial, Free Art License', 'img/d_dc.jpg', 'AMD Zen 2 core die (infrared), 7 nm · Fritzchens Fritz, CC0'],
    phone: ['img/p_phone.jpg', 'Apple A12 Bionic phone system-on-chip (2018). Photo: Henriok, CC0'],
    tpu: ['img/p_tpu.jpg', 'Google Tensor Processing Unit 3.0 board with its HBM AI chips. Photo: Zinskauf, CC BY-SA 4.0']
  };
  U.PROD_PHOTO = PHOTO;
  const curProd = () => U.design !== 'main' && SE.S && SE.prods().find(x => x.id === U.design);
  function modeLabels() {
    const b = document.querySelector('#boardMode [data-bm="render"]'); if (!b) return;
    const p = curProd(), txt = p ? '🧩 Board' : '1971 board'; if (b.textContent !== txt) b.textContent = txt;
  }
  let busi = null;
  function photoFor() {
    const wrap = document.getElementById('photoWrap'); if (!wrap) return;
    const img = wrap.querySelector('.photo-frame img'), cap = wrap.querySelector('.cap'), hot = document.getElementById('photoHot');
    if (!busi) busi = { src: img.getAttribute('src'), cap: cap.innerHTML };
    const p = curProd(); wrap.classList.toggle('prodphoto', !!p);
    if (!p) { img.setAttribute('src', busi.src); cap.innerHTML = busi.cap; return; }
    const ph = PHOTO[p.type] || ['img/ic.jpg', 'Real integrated circuits'];
    img.setAttribute('src', ph[0]);
    hot.innerHTML = ph[2] ? '<figure class="die-inset"><img src="' + ph[2] + '" alt=""><figcaption>' + esc(ph[3]) + '</figcaption></figure>' : '';
    cap.innerHTML = 'REAL PHOTO · ' + esc(ph[1]) + ' (Wikimedia Commons). Your <b>' + esc(p.name) + '</b> is a ' + esc(SE.ptype(p.type).name) + ' like this. Press <b>Die render</b> to click its blocks.';
  }
  U.boardModeClick = function (m) {
    const p = curProd();
    U.setBoardMode(m === 'render' && p ? 'prod' : m);
    if (m === 'photo') photoFor();
    modeLabels();
  };
  U.showDesign = function (id) {
    U.design = id; U.sel = null; BOARD.sel = null;
    if (BOARD.mode === 'photo') { U.setBoardMode('photo'); photoFor(); }
    else if (id === 'main') U.setBoardMode('render'); else U.setBoardMode('prod');
    modeLabels(); fillDesigns(); U.side();
  };
  document.addEventListener('change', (e) => { if (e.target.id === 'designSel') U.showDesign(e.target.value); });
  setInterval(fillDesigns, 1500);

  // right panel: explain a block of a product design
  U.blockCard = function (sid) {
    const [bid, pid] = sid.slice(2).split(':'), info = B[bid], p = SE.prods().find(x => x.id === pid); if (!info || !p) return '';
    const t = SE.ptype(p.type), d = p.d, l = p.hist[p.hist.length - 1] || {}, rel = d.score / SE.rivalTop(p.type), col = info[1];
    const extra = { core: `This design has <b>${d.cores}</b> core${d.cores > 1 ? 's' : ''}, ${d.bits}-bit${d.fpu ? ', with an FPU' : ''}${d.simd ? ' and SIMD' : ''}${d.x64 ? ', 64-bit' : ''}.`, cache: d.cache ? 'On-chip cache researched.' : '🔒 Research "On-chip cache memory" to add it.', igpu: d.igpu ? 'Graphics researched.' : '🔒 Needs "3D graphics accelerator" research.', npu: d.npu ? 'AI engine researched.' : '🔒 Needs "AI accelerator" research.', hbm: d.hbm ? 'HBM researched.' : '🔒 Needs "HBM" research; for now slower memory is used.' }[bid] || '';
    const refreshCost = Math.round(SE.prodLaunchCost(t) * 0.5 / 1000) * 1000;
    return `<div class="side-h"><h3 class="${col}">${esc(info[0])}</h3><button class="btn sm" data-act="deselect">✕</button></div>
      <div class="sec"><span class="tag syn">${esc(t.icon + ' ' + p.name)}</span> <span class="tag est">GEN ${p.gen}</span></div>
      <div class="sec"><h4>1 · What it is</h4>${esc(info[2])}</div>
      <div class="sec"><h4>Signals: input → process → output</h4><div class="formula">${esc(info[3])}</div></div>
      ${extra ? `<div class="sec"><h4>In this design</h4>${extra}</div>` : ''}
      <div class="sec"><h4>The product</h4><table class="kv"><tr><td>Score vs best rival</td><td class="${rel >= 1 ? 'a' : 'r'}">${num(d.score)} / ${num(SE.rivalTop(p.type))} (${Math.round(rel * 100)}%)</td></tr><tr><td>Price</td><td>${fm(p.price)}</td></tr><tr><td>Unit cost</td><td>${fm(SE.prodUnitCost(p))}</td></tr><tr><td>Sold last month</td><td>${num(l.units || 0)} (${pct(p.share || 0, 1)} share)</td></tr><tr><td>Capacity</td><td>${num(SE.prodCapacity(p))} / month (${p.wafers} wafers)</td></tr><tr><td>Revenue last month</td><td>${fm(l.rev || 0)}</td></tr></table>
        <div class="row-btns" style="margin-top:6px"><button class="btn sm acid" data-act="pRefresh" data-id="${p.id}">New generation (${fm(refreshCost)})</button><button class="btn sm gold" data-act="pExpand" data-id="${p.id}">+${SE.prodExpandAdd(p)} wafers (${fm(SE.prodExpandCost(p))})</button></div></div>
      <div class="sec"><h4>Where it is used</h4><div class="muted">${esc(t.desc)}<br><b style="color:#fff">Real examples:</b> ${esc(t.real)}</div></div>
      ${U.upHistory ? U.upHistory('prod:' + p.type) : ''}`;
  };

  /* ---------------------------------------------------------------- 🚀 Products tab */
  function pProducts() {
    const S = SE.S, prods = SE.prods(), last = S.hist[S.hist.length - 1] || {};
    const card = (t) => {
      const open = SE.ptypeOpen(t), mine = prods.find(p => p.type === t.id), r = SE.RESEARCH.find(x => x.eff.unlock === t.unlock), cost = SE.prodLaunchCost(t);
      return `<div class="card ${mine ? 'done' : open ? 'open' : 'locked'}"><span class="cat tag ${mine ? 'real' : open ? 'est' : 'lock'}">${mine ? 'SELLING' : open ? 'READY' : '🔒 ' + (r ? r.year : '')}</span><h5>${t.icon} ${esc(t.name)}</h5>
        <div class="p">${esc(t.desc)}</div><div class="req"><b>Real:</b> ${esc(t.real)}</div>
        <div class="nums"><div><small>Market</small><b>${num(SE.prodMarket(t))}/mo</b></div><div><small>Typical price</small><b class="g">${fm(t.price)}</b></div><div><small>Launch cost</small><b>${fm(cost)}</b></div><div><small>Since</small><b>${t.from}</b></div></div>
        ${mine ? `<div class="act"><button class="btn sm cyan" data-act="pShow" data-id="${mine.id}">View design on board</button></div>` : open ? `<div class="act"><button class="btn ${S.cash >= cost ? 'acid' : ''}" data-act="pLaunch" data-type="${t.id}" ${S.cash >= cost ? '' : 'disabled'}>🚀 Launch</button></div>` : `<div class="why" style="color:var(--muted)">Research "${esc(r ? r.name : '?')}" to unlock.</div>`}</div>`;
    };
    const row = (p) => {
      const t = SE.ptype(p.type), l = p.hist[p.hist.length - 1] || {}, rel = p.d.score / SE.rivalTop(p.type), refreshCost = Math.round(SE.prodLaunchCost(t) * 0.5 / 1000) * 1000;
      return `<div class="panel prod ${U.sel && U.sel.id === 'f_prod:' + p.id ? 'picked' : ''}"><div class="seat-h"><span class="role c clickable" data-act="opsSel" data-id="f_prod:${p.id}" title="Show quality, brand, price rating and competitors">${t.icon} ${esc(p.name)} ›</span><span class="tag est">GEN ${p.gen}</span>${SE.S.flagship === p.id ? '<span class="tag real">★ FLAGSHIP</span>' : ''}</div>${U.prodStrip ? U.prodStrip(p) : ''}
        <div class="tiles" style="margin:6px 0"><div class="tile"><small>Score vs rival</small><b class="${rel >= 1 ? 'a' : 'r'}">${Math.round(rel * 100)}%</b></div><div class="tile"><small>Share</small><b class="c">${pct(p.share || 0, 1)}</b></div><div class="tile"><small>Sold / capacity</small><b>${num(l.units || 0)} / ${num(SE.prodCapacity(p))}</b></div>
          <div class="tile"><small>Revenue / mo</small><b class="g">${fm(l.rev || 0)}</b></div><div class="tile"><small>Gross / mo</small><b class="${(l.gross || 0) < 0 ? 'r' : 'a'}">${fm(l.gross || 0)}</b></div><div class="tile"><small>Unit cost</small><b>${fm(SE.prodUnitCost(p))}</b></div></div>
        <div class="row-btns"><label class="muted" style="font-size:12px">Price $<input type="number" class="qty" style="width:90px" min="0.5" step="0.5" id="pp_${p.id}" value="${Math.round(p.price * 100) / 100}"></label><button class="btn sm" data-act="pBest" data-id="${p.id}">Best price</button>
          <button class="btn sm acid" data-act="pRefresh" data-id="${p.id}">New gen (${fm(refreshCost)})</button><button class="btn sm gold" data-act="pExpand" data-id="${p.id}">+${SE.prodExpandAdd(p)} wafers (${fm(SE.prodExpandCost(p))})</button><button class="btn sm cyan" data-act="pShow" data-id="${p.id}">🧩 Design</button><button class="btn sm red" data-act="pRetire" data-id="${p.id}">Retire</button></div>
        ${U.addonRow ? U.addonRow(p) : ""}${(() => { const rc = SE.prodRetireCheck(p); return `<div class="why" style="margin:6px 0;color:var(${rc.retire ? "--red" : "--muted"})"><b>👔 CEO view:</b> ${rc.retire ? "<b>RETIRE</b> - " : ""}${esc(rc.why)}</div>`; })()}${p.hist.length > 1 ? H.chart([{ v: p.hist.slice(-24).map(x => x.rev), c: '#FFC940', l: 'Revenue' }, { v: p.hist.slice(-24).map(x => x.gross), c: '#B6FF00', l: 'Gross' }], 560, 140) : ''}</div>`;
    };
    const pr = last.prodRev || 0;
    return `<h2>Products: <em>your chip lines</em></h2><p class="lead">Besides the original chipset, launch chips for other markets as research unlocks them: microcontrollers, PC and server processors, laptop chips, GPUs, data-center CPUs, phone processors and AI accelerators. Each product is a snapshot of your technology when you launch it; rivals keep improving, so release a <b>new generation</b> when your research moves ahead. Each line needs its own wafer capacity. <b>With power, the CEO launches, refreshes and expands products; the CMO prices them, and the CEO retires lines that lose money or have no future.</b></p>
      <div class="toolbar"><span class="stat">Product lines <b>${prods.length}</b></span><span class="stat">Product revenue last month <b class="g">${fm(pr)}</b></span><span class="stat">Best rival chip now <b>${num(SE.rivalTop())}</b></span><span class="stat">Your tech now <b class="c">${num(SE.scoreOf(S.cpu, S.board, S.cpu.maxKHz))}</b></span></div>
      ${U.mainChipRow ? U.mainChipRow() : ''}${prods.length ? `<h3>Selling now</h3><div class="subs">${prods.map(row).join('')}</div>` : ''}
      <h3>All product types</h3><div class="cards">${SE.PTYPES.map(card).join('')}</div>`;
  }
  U.PAGES.products = pProducts;
  const done = (why, ok) => { if (why) H.toast(why, 'bad'); else if (ok) H.toast(ok, 'good'); U.refresh(true); fillDesigns(); };
  Object.assign(U.ACT, {
    pLaunch: (el) => done(SE.prodLaunch(el.dataset.type), 'Product launched.'),
    pRefresh: (el) => done(SE.prodRefresh(el.dataset.id), 'New generation released.'),
    pExpand: (el) => done(SE.prodExpand(el.dataset.id), 'Capacity added.'),
    pBest: (el) => { const p = SE.prods().find(x => x.id === el.dataset.id); if (p) SE.prodPrice(p.id, SE.prodBestPrice(p).p); done('', 'Price set to the most profitable level.'); },
    pRetire: (el) => { const p = SE.prods().find(x => x.id === el.dataset.id); if (!p) return; H.modal(`<h2>Retire ${esc(p.name)}?</h2><p>The product line stops selling. ${(() => { const to = SE.prodRetireTarget(p); return to === "main" ? "Its " + p.wafers + " wafer starts a month move to your " + esc(SE.S.cpu.name) + " chipset." : to ? "Its " + p.wafers + " wafer starts a month move to " + esc(to.name) + " (sold out)." : "Its wafer capacity sits idle."; })()}</p><p class="muted">👔 CEO view: ${esc(SE.prodRetireCheck(p).why)}</p><div class="row-actions"><button class="btn" data-act="closeModal">Cancel</button><button class="btn red" data-act="pRetireYes" data-id="${p.id}">Retire</button></div>`); },
    pRetireYes: (el) => { H.closeModal(); if (U.design === el.dataset.id) U.design = 'main'; done(SE.prodRetire(el.dataset.id)); },
    pShow: (el) => { H.setTab('board'); U.showDesign(el.dataset.id); }
  });
  document.addEventListener('change', (e) => { if (e.target.id && e.target.id.startsWith('pp_')) { SE.prodPrice(e.target.id.slice(3), e.target.value); U.refresh(true); } });
})();
