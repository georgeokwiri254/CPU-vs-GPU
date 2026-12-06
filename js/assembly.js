/* ============================================================================
 * SILICON EMPIRE - 🛠️ Assembly lab (loaded after aifactoryui.js)
 *  Plug parts into a motherboard one step at a time: the part for the current step
 *  is already picked; click the glowing slot or drag the part onto it. Wrong slots
 *  explain why. Two kits: a desktop PC (ATX board, parts named for the game year and
 *  your own products) and an AI compute tray (2 Grace + 4 Blackwell GPUs, like one
 *  of the 18 trays in a GB200 NVL72 rack). Review + a short test at the end.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc } = H;
  const KEY = 'se_asm_v1';
  let A = { kit: 'pc', step: 0, sel: null, msg: '', ok: '', phase: 'build', quiz: null };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.kit) A = Object.assign(A, s); } catch (e) { /* storage may be blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { /* ignore */ } };

  const st = document.createElement('style');
  st.textContent = `.asm{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(280px,1fr);gap:14px;align-items:start}
@media (max-width:820px){.asm{grid-template-columns:1fr}}
.asm-stage{border-radius:14px;overflow:hidden;border:1px solid #2a5866;background:#1d4654;touch-action:none}
.asm-stage svg{display:block;width:100%;height:auto;max-height:78vh}
.asm-slot .o{fill:rgba(255,255,255,0);stroke:none;cursor:pointer;pointer-events:all}
.asm-slot.hot .o{fill:rgba(182,255,0,.12);stroke:#b6ff00;stroke-width:4;stroke-dasharray:10 6;animation:asmP 1s linear infinite}
.asm-slot.drop .o{fill:rgba(0,229,255,.25);stroke:#00e5ff}
@keyframes asmP{to{stroke-dashoffset:-32}}
.asm-in{animation:asmIn .45s ease-out}@keyframes asmIn{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
.asm-side{border:1px solid #1d2a38;border-radius:14px;background:#070b10;padding:14px}
.asm-prog{display:flex;gap:3px;margin:6px 0 12px}.asm-prog i{flex:1;height:5px;border-radius:3px;background:#1c2530}.asm-prog i.d{background:var(--cyan)}.asm-prog i.c{background:var(--acid)}
.asm-tray{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.asm-part{border:1px solid #2a3646;border-radius:10px;padding:8px 10px;background:#0b0f14;cursor:grab;user-select:none;touch-action:none;font-size:13px}
.asm-part.sel{border-color:var(--acid);box-shadow:0 0 12px rgba(182,255,0,.35);color:#ecffc4}.asm-part.used{opacity:.35;cursor:default}
.asm-msg{border-radius:10px;padding:10px;margin:8px 0}.asm-msg.bad{border:1px solid rgba(255,80,80,.5);background:rgba(255,60,60,.08);color:#ffc9c9}.asm-msg.good{border:1px solid rgba(182,255,0,.45);background:rgba(182,255,0,.07);color:#ecffc4}
.asm-ghost{position:fixed;z-index:9999;pointer-events:none;padding:8px 12px;border-radius:10px;background:#0b0f14;border:1px solid var(--acid);color:#ecffc4;font-size:13px;box-shadow:0 6px 24px rgba(0,0,0,.6);transform:translate(-50%,-50%)}
.asm-nav{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
.asm-q button{display:block;width:100%;text-align:left;margin:6px 0}`;
  document.head.appendChild(st);

  /* ------------------------------------------------------------ names that follow the game year and your products */
  const yr = () => Math.floor(SE.yearFrac ? SE.yearFrac() : 2025);
  const prodName = (t) => ((SE.S && SE.S.products || []).find(p => p.type === t) || {}).name;
  const sock = () => yr() >= 2021 ? 'LGA1700' : yr() >= 2015 ? 'LGA1151' : yr() >= 2006 ? 'LGA775' : 'Socket 478';
  const ddr = () => yr() >= 2021 ? 'DDR5' : yr() >= 2014 ? 'DDR4' : yr() >= 2007 ? 'DDR3' : 'DDR2';
  const T = (x, y, s, size, fill, extra) => `<text x="${x}" y="${y}" font-size="${size || 12}" fill="${fill || '#cfd5db'}" font-family="Inter,sans-serif" ${extra || ''}>${esc(s)}</text>`;
  const R = (x, y, w, h, fill, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra || ''}/>`;

  /* ------------------------------------------------------------ KIT 1: desktop PC (ATX) */
  const PC = {
    name: '🖥️ Desktop PC (ATX board)',
    slots: {
      ground: [12, 842, 60, 50, 'Case ground point (bare metal)'], lever: [398, 140, 26, 170, 'Socket retention lever'], sock: [246, 146, 160, 160, 'CPU socket'],
      A1: [466, 96, 24, 350, 'Memory slot DIMM_A1'], A2: [494, 96, 24, 350, 'Memory slot DIMM_A2'], B1: [522, 96, 24, 350, 'Memory slot DIMM_B1'], B2: [550, 96, 24, 350, 'Memory slot DIMM_B2'],
      m2: [196, 462, 236, 52, 'M.2 slot (PCIe NVMe)'], m2screw: [432, 476, 28, 28, 'M.2 standoff and screw hole'], fan: [424, 58, 42, 26, 'CPU_FAN header (4-pin)'],
      pcie16: [104, 552, 412, 34, 'PCIEX16_1: full x16 lanes straight to the CPU'], pcie1: [104, 614, 132, 26, 'PCIEX1 slot (1 lane)'], pcie4: [104, 692, 412, 34, 'PCIEX16_2: x16 size but only x4 lanes, via the chipset'],
      atx24: [592, 236, 44, 132, '24-pin ATX power connector'], eps8: [176, 56, 64, 34, '8-pin EPS CPU power connector']
    },
    parts: { strap: '🔗 Anti-static wrist strap', cpu: '🔲 Processor', ram: '🟩 Memory module', ssd: '💾 M.2 NVMe SSD', screw: '🔩 M.2 screw', paste: '⚪ Thermal paste', cooler: '🌀 CPU cooler', fancable: '🔌 Fan cable', gpu: '🎮 Graphics card', atx: '🔌 24-pin cable', eps: '🔌 8-pin CPU cable' },
    steps: [
      { id: 'strap', part: 'strap', at: 'ground', t: 'Ground yourself', p: 'Clip the anti-static wrist strap to bare metal on the case.', why: 'Your body can carry thousands of volts of static electricity without you feeling it. One spark can kill a chip whose wires are a few nanometres wide.' },
      { id: 'open', at: 'lever', t: 'Open the socket', p: 'Press the lever down, push it sideways and lift it to open the CPU socket.', why: 'Modern sockets are zero insertion force: nothing presses on the pins until the frame is closed.' },
      { id: 'cpu', part: 'cpu', at: 'sock', t: 'Place the processor', p: () => 'Lower the ' + (prodName('pc') || 'processor') + ' into the ' + sock() + ' socket. Match the gold triangle with the mark on the socket. Do not push.', why: 'The notches only fit one way round. On LGA sockets the 1,700 tiny spring pins are on the board, so one dropped CPU can bend them.' },
      { id: 'close', at: 'lever', t: 'Close the socket', p: 'Lower the retention frame and hook the lever back under its clip.', why: 'The frame applies the even pressure that makes all the contacts touch. A little resistance is normal.' },
      { id: 'ram1', part: 'ram', at: 'A2', t: 'First memory module', p: () => 'Open the latches and press a ' + ddr() + ' module into DIMM_A2 until both latches click.', why: 'With two modules use A2 and B2 (the second slot of each channel). The board then runs dual channel: twice the memory bandwidth.', bad: { A1: 'A1 works, but the manual says A2 first: it is the end of the wire, so signals are cleaner at high speed.', B1: 'B1 is the wrong slot for two modules: use A2 and B2 for dual channel.' } },
      { id: 'ram2', part: 'ram', at: 'B2', t: 'Second memory module', p: 'Press the second module into DIMM_B2. Line up the notch first.', why: 'A2 + B2 = one module on each of the two memory channels.', bad: { A1: 'A1 is on the same channel as A2: both modules would share one channel (half the bandwidth).', B1: 'Use B2, the matching slot to A2 on channel B.' } },
      { id: 'ssd', part: 'ssd', at: 'm2', t: 'Install the M.2 SSD', p: 'Slide the NVMe SSD into the M.2 slot at about 30° and press it flat.', why: 'M.2 NVMe drives talk to the CPU over PCIe lanes: 5 to 50× faster than a hard disk. Install it before the graphics card covers the slot.' },
      { id: 'screw', part: 'screw', at: 'm2screw', t: 'Screw the SSD down', p: 'Fit the small screw on the standoff to hold the SSD flat.', why: 'Without it the drive springs back up and loses contact.' },
      { id: 'paste', part: 'paste', at: 'sock', t: 'Thermal paste', p: 'Put a pea-sized dot of thermal paste in the middle of the processor.', why: 'Metal surfaces look flat but have tiny gaps full of air, which blocks heat. Paste fills the gaps; pressure spreads it.' },
      { id: 'cooler', part: 'cooler', at: 'sock', t: 'Fit the CPU cooler', p: 'Place the cooler over the processor and tighten it evenly.', why: 'A desktop CPU can turn 100-250 W into heat on a chip the size of a stamp.' },
      { id: 'fan', part: 'fancable', at: 'fan', t: 'Connect the fan', p: 'Plug the cooler\'s fan cable into the CPU_FAN header.', why: 'The board reads the fan speed. If CPU_FAN shows 0 rpm it refuses to boot, to protect the chip.' },
      { id: 'gpu', part: 'gpu', at: 'pcie16', t: 'Install the graphics card', p: () => 'Push the ' + (prodName('gpu') || 'graphics card') + ' into the top PCIe x16 slot until the latch clicks.', why: 'The top x16 slot is wired with 16 lanes straight to the CPU; the others go through the chipset.', bad: { pcie4: 'That slot is x16 in size but has only 4 lanes, through the chipset: the card would lose speed.', pcie1: 'A x1 slot is far too short and slow for a graphics card.' } },
      { id: 'atx', part: 'atx', at: 'atx24', t: 'Main power', p: 'Plug the 24-pin cable from the power supply into the ATX connector.', why: 'It brings 12 V, 5 V and 3.3 V to the board, plus the "power good" signal.' },
      { id: 'eps', part: 'eps', at: 'eps8', t: 'CPU power', p: 'Plug the 8-pin EPS cable into the connector at the top left.', why: 'The CPU gets its own 12 V feed: its voltage regulators turn it into about 1 V at up to 200 A.' }
    ],
    quiz: [
      ['Why do you wear an anti-static wrist strap?', ['To keep your hands clean', 'A static spark can destroy chips', 'It makes the PC faster'], 1, 'Static from your body can be thousands of volts.'],
      ['Two RAM modules on a 4-slot board go in…', ['A1 and A2', 'A2 and B2', 'Any two slots'], 1, 'One module per channel = dual channel.'],
      ['Which slot should the graphics card use?', ['The top PCIe x16 slot wired to the CPU', 'The bottom x16-size slot', 'A PCIe x1 slot'], 0, 'Only the top slot has all 16 lanes.'],
      ['How much thermal paste?', ['None', 'A pea-sized dot', 'Cover the whole board'], 1, 'Pressure spreads a small dot into a thin layer.'],
      ['Why fit the M.2 SSD before the graphics card?', ['The card can cover the M.2 slot', 'The SSD needs the card\'s power', 'It is the law'], 0, 'Many boards put M.2 under the GPU.']
    ]
  };

  /* ------------------------------------------------------------ KIT 2: AI compute tray (GB200 style) */
  const AI = {
    name: '🔗 AI compute tray (2 Grace + 4 Blackwell)',
    slots: {
      ground: [12, 842, 60, 50, 'Rack ground point'],
      g1: [160, 186, 110, 110, 'Superchip board 1: CPU site'], b1: [125, 336, 180, 140, 'Superchip board 1: GPU site 1'], b2: [125, 506, 180, 140, 'Superchip board 1: GPU site 2'],
      g2: [430, 186, 110, 110, 'Superchip board 2: CPU site'], b3: [395, 336, 180, 140, 'Superchip board 2: GPU site 1'], b4: [395, 506, 180, 140, 'Superchip board 2: GPU site 2'],
      cold: [96, 170, 508, 490, 'Chip area (for the cold plates)'], qd: [70, 64, 120, 52, 'Liquid quick-disconnects (rear)'], nvl: [230, 62, 360, 34, 'NVLink spine connectors (rear)'],
      nic: [90, 700, 250, 56, 'Front PCIe bays (network cards)'], e1s: [360, 700, 250, 56, 'Front E1.S drive bays'], rail: [60, 780, 580, 56, 'Rack rails']
    },
    parts: { strap: '🔗 Wrist strap', grace: '🔲 Grace CPU', gpu: '🟪 Blackwell GPU', cold: '🧊 Cold plates', qd: '💧 Coolant hoses', nvl: '🕸️ NVLink cables', nic: '🌐 ConnectX / BlueField NICs', e1s: '💾 E1.S SSDs', tray: '⬆️ Push the tray in' },
    steps: [
      { id: 'strap', part: 'strap', at: 'ground', t: 'Ground yourself', p: 'Clip the wrist strap to the rack frame.', why: 'One compute tray holds chips worth about $200,000. Static is the cheapest way to destroy them.' },
      { id: 'g1', part: 'grace', at: 'g1', t: 'CPU on board 1', p: () => 'Place the Grace CPU (72 Arm cores)' + (prodName('superchip') ? ' or your ' + prodName('superchip') : '') + ' on the first superchip board.', why: 'Grace feeds the GPUs and holds 480 GB of LPDDR5X memory the GPUs can use directly.', bad: { b1: 'That is a GPU site: the CPU sits at the top of each board.', b2: 'That is a GPU site.' } },
      { id: 'b1', part: 'gpu', at: 'b1', t: 'GPU 1', p: 'Place the first Blackwell GPU (2 dies + 8 HBM3e stacks) below the CPU.', why: 'Each Blackwell is two reticle-size dies joined by a 10 TB/s link so they act as one GPU.' },
      { id: 'b2', part: 'gpu', at: 'b2', t: 'GPU 2', p: 'Place the second GPU on board 1.', why: 'One Grace + two Blackwell = one GB200 superchip, linked by NVLink-C2C at 900 GB/s (7× PCIe Gen 5).' },
      { id: 'g2', part: 'grace', at: 'g2', t: 'CPU on board 2', p: 'Place the second Grace CPU on board 2.', why: 'Each tray carries two superchips: 2 CPUs and 4 GPUs.' },
      { id: 'b3', part: 'gpu', at: 'b3', t: 'GPU 3', p: 'Place GPU 3 on board 2.', why: 'Every GPU will be wired to every other GPU in the rack through NVLink switches.' },
      { id: 'b4', part: 'gpu', at: 'b4', t: 'GPU 4', p: 'Place GPU 4 on board 2.', why: 'Four GPUs at about 1.2 kW each: no fan can move that much heat.' },
      { id: 'cold', part: 'cold', at: 'cold', t: 'Cold plates', p: 'Lower the liquid cold plates onto all six chips.', why: 'Water carries about 3,500× more heat per litre than air. NVL72 racks are about 120-135 kW, fully liquid-cooled.' },
      { id: 'qd', part: 'qd', at: 'qd', t: 'Coolant', p: 'Connect the blue (cold in) and red (hot out) hoses to the rear quick-disconnects.', why: 'Dripless quick-disconnects let a tray be pulled out while the rest of the rack keeps running.' },
      { id: 'nvl', part: 'nvl', at: 'nvl', t: 'NVLink spine', p: 'Plug the NVLink connectors at the rear.', why: 'Behind the rack a spine of 5,000+ copper cables joins 72 GPUs through 9 switch trays: 130 TB/s, so they act as one giant GPU.' },
      { id: 'nic', part: 'nic', at: 'nic', t: 'Network cards', p: 'Slide the ConnectX SuperNICs and BlueField DPU into the front bays.', why: 'NVLink scales UP inside the rack; Ethernet / InfiniBand scales OUT to the other racks in the AI factory.', bad: { e1s: 'Those bays are for E1.S drives.' } },
      { id: 'e1s', part: 'e1s', at: 'e1s', t: 'Local storage', p: 'Insert the E1.S NVMe drives in the front drive bays.', why: 'Fast local flash for checkpoints and model weights.' },
      { id: 'tray', part: 'tray', at: 'rail', t: 'Into the rack', p: 'Push the tray along the rails until the latches click.', why: '18 compute trays + 9 NVLink switch trays + power shelves = one NVL72 rack, about 1.4 tonnes.' }
    ],
    quiz: [
      ['What is a GB200 superchip?', ['One Grace CPU + two Blackwell GPUs', 'A very big CPU', 'A network switch'], 0, 'Linked by NVLink-C2C at 900 GB/s.'],
      ['Why are AI racks liquid-cooled?', ['It looks cool', 'Air cannot remove 120+ kW per rack', 'Water makes chips faster'], 1, 'Water carries far more heat than air.'],
      ['What does the NVLink spine do?', ['Feeds power', 'Joins 72 GPUs so they act as one', 'Connects to the internet'], 1, 'Scale-up inside the rack.'],
      ['What scales OUT to other racks?', ['ConnectX / Spectrum-X networking', 'The cold plates', 'The CPU memory'], 0, 'Ethernet or InfiniBand between racks.'],
      ['How many compute trays in an NVL72 rack?', ['4', '18', '72'], 1, '18 trays × 4 GPUs = 72 GPUs.']
    ]
  };
  const KITS = { pc: PC, ai: AI };
  const kit = () => KITS[A.kit] || PC;
  const done = (id) => { const i = kit().steps.findIndex(s => s.id === id); return i >= 0 && i < A.step; };

  /* ------------------------------------------------------------ drawing */
  function pcBoard() {
    const y = yr(); let g = `<defs><pattern id="asmGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.06)"/></pattern></defs>
      ${R(0, 0, 700, 900, 'url(#asmGrid)')}${R(60, 50, 580, 780, '#15191d', 'rx="8" stroke="#2c333a" stroke-width="2"')}
      <path d="M120 420 C220 380 330 470 460 440 M100 760 C250 700 420 820 630 740 M520 470 L630 520" stroke="#e8edf2" stroke-width="5" fill="none" opacity=".75"/>`;
    [[80, 70], [620, 70], [80, 810], [620, 810], [340, 420]].forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#0b0d10" stroke="#c9a64b" stroke-width="3"/>`);
    g += R(60, 70, 52, 280, '#8a9299', 'rx="3"') + [90, 130, 170, 210, 260, 300].map(yy => R(68, yy, 36, 22, '#2b3036', 'rx="2"')).join('');
    g += R(128, 102, 100, 34, '#d6dbe0', 'rx="4"') + R(128, 150, 36, 180, '#d6dbe0', 'rx="4"') + T(140, 124, 'VRM', 12, '#333');
    g += R(250, 150, 152, 152, '#30353b', 'rx="6" stroke="#8d969e" stroke-width="2"') + R(266, 166, 120, 120, '#9c7d45', 'opacity=".55" rx="3"') + T(272, 318, sock(), 12, '#9aa4ad');
    const open = done('open') && !done('close');
    g += open ? `<path d="M410 300 L478 226" stroke="#c7cdd3" stroke-width="6" stroke-linecap="round"/>${R(250, 92, 152, 60, 'none', 'stroke="#c7cdd3" stroke-width="5" rx="6"')}`
      : `<path d="M410 300 L410 150 L420 150" stroke="#c7cdd3" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    ['A1', 'A2', 'B1', 'B2'].forEach((d, i) => { const x = 470 + i * 28; g += R(x, 100, 16, 342, i % 2 ? '#c9ced4' : '#3a4047', 'rx="3" stroke="#555"') + R(x, 96, 16, 10, '#777') + R(x, 436, 16, 10, '#777') + T(x - 1, 460, d, 11, '#9aa4ad'); });
    g += R(596, 240, 34, 124, '#ebebeb', 'rx="3"') + T(560, 384, 'ATX 24-pin', 11, '#9aa4ad') + R(180, 60, 56, 26, '#ebebeb', 'rx="3"') + T(178, 104, 'EPS 8-pin', 11, '#9aa4ad');
    g += R(428, 62, 34, 16, '#f2f2f2', 'rx="2"') + T(470, 76, 'CPU_FAN', 11, '#9aa4ad');
    g += R(200, 470, 16, 40, '#202428') + `<circle cx="446" cy="490" r="6" fill="#b8963f"/>` + T(250, 495, 'M.2  PCIe ' + (y >= 2021 ? '4.0' : '3.0') + ' x4', 13, '#7d8790');
    g += R(110, 558, 400, 22, '#1d2125', 'stroke="#aab2ba" stroke-width="2" rx="3"') + T(112, 600, 'PCIEX16_1 (CPU, x16)', 11, '#9aa4ad');
    g += R(110, 620, 120, 14, '#1d2125', 'stroke="#555" rx="2"') + T(240, 632, 'PCIEX1', 11, '#9aa4ad');
    g += R(110, 698, 400, 22, '#1d2125', 'stroke="#555" rx="3"') + T(112, 740, 'PCIEX16_2 (chipset, x4)', 11, '#9aa4ad');
    g += R(530, 600, 96, 110, '#d6dbe0', 'rx="6"') + T(548, 660, 'CHIPSET', 11, '#555') + `<circle cx="400" cy="780" r="22" fill="#c9ced4"/>`;
    g += `<circle cx="40" cy="868" r="14" fill="#9aa4ad" stroke="#555"/>` + T(62, 873, 'case ground', 12, '#cfe7ee');
    return g;
  }
  function pcParts() {
    let g = '';
    const put = (id, svg) => { if (done(id)) g += `<g class="${A.last === id ? 'asm-in' : ''}">${svg}</g>`; };
    put('strap', `<path d="M40 868 C120 900 160 850 220 880" stroke="#3a7bd5" stroke-width="5" fill="none"/>${R(26, 858, 28, 20, '#c0c6cc', 'rx="4"')}`);
    put('cpu', `${R(262, 162, 128, 128, '#b9c0c7', 'rx="6" stroke="#8d969e"')}<path d="M266 168 l12 0 l-12 12 z" fill="#d4a017"/>${T(276, 222, (prodName('pc') || 'CPU').slice(0, 14), 13, '#222', 'font-weight="700"')}${T(276, 240, sock(), 11, '#444')}`);
    put('ram1', `${R(495, 98, 14, 346, '#2f7a48', 'rx="2"')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => R(497, 110 + i * 40, 10, 30, '#111')).join('')}`);
    put('ram2', `${R(551, 98, 14, 346, '#2f7a48', 'rx="2"')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => R(553, 110 + i * 40, 10, 30, '#111')).join('')}`);
    put('ssd', `${R(214, 474, 228, 32, '#1e2a23', 'rx="3"')}${R(240, 480, 50, 20, '#111')}${R(300, 480, 50, 20, '#111')}${T(362, 495, 'NVMe', 12, '#b6ff00')}`);
    put('screw', `<circle cx="446" cy="490" r="8" fill="#c0c6cc"/><path d="M441 490 h10 M446 485 v10" stroke="#555" stroke-width="2"/>`);
    if (done('paste') && !done('cooler')) put('paste', `<ellipse cx="326" cy="226" rx="14" ry="12" fill="#e6e6e6"/>`);
    if (done('cooler')) { let b = ''; for (let i = 0; i < 7; i++) b += `<ellipse cx="326" cy="176" rx="18" ry="46" fill="#3c434b" transform="rotate(${i * 51.4} 326 226)"/>`; put('cooler', `<circle cx="326" cy="226" r="108" fill="#1c2026" stroke="#59626b" stroke-width="4"/>${b}<circle cx="326" cy="226" r="26" fill="#2b3036" stroke="#888"/>`); }
    put('fan', `<path d="M400 160 C420 120 430 100 445 78" stroke="#111" stroke-width="5" fill="none"/>${R(430, 62, 30, 14, '#222', 'rx="2"')}`);
    put('gpu', `${R(86, 536, 520, 118, '#1b1f24', 'rx="10" stroke="#5a636c" stroke-width="2"')}<circle cx="200" cy="595" r="46" fill="#2a2f35" stroke="#777"/><circle cx="400" cy="595" r="46" fill="#2a2f35" stroke="#777"/>${T(470, 600, (prodName('gpu') || 'GPU').slice(0, 12), 14, '#b6ff00', 'font-weight="700"')}`);
    put('atx', `${R(594, 238, 38, 128, '#111', 'rx="3"')}<path d="M632 260 C680 260 680 300 700 300 M632 300 C680 300 680 340 700 340" stroke="#222" stroke-width="12" fill="none"/>`);
    put('eps', `${R(178, 58, 60, 30, '#111', 'rx="3"')}<path d="M200 58 C200 20 240 10 260 0" stroke="#222" stroke-width="10" fill="none"/>`);
    return g;
  }
  function aiBoard() {
    let g = `<defs><pattern id="asmGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.06)"/></pattern></defs>${R(0, 0, 700, 900, 'url(#asmGrid)')}
      ${R(50, 50, 600, 790, '#22282e', 'rx="6" stroke="#6b747d" stroke-width="3"')}${T(64, 44, 'REAR', 11, '#cfe7ee')}${T(64, 858, 'FRONT', 11, '#cfe7ee')}`;
    [[90, 'Superchip board 1'], [360, 'Superchip board 2']].forEach(b => g += R(b[0], 140, 250, 530, '#0f3a2a', 'rx="6" stroke="#1f6a4a"') + T(b[0] + 8, 160, b[1], 12, '#8fd1ad'));
    ['g1', 'g2'].forEach(k => { const s = AI.slots[k]; g += R(s[0] + 5, s[1] + 5, s[2] - 10, s[3] - 10, '#163f30', 'stroke="#2d7a58" stroke-dasharray="4 4"'); });
    ['b1', 'b2', 'b3', 'b4'].forEach(k => { const s = AI.slots[k]; g += R(s[0] + 5, s[1] + 5, s[2] - 10, s[3] - 10, '#163f30', 'stroke="#2d7a58" stroke-dasharray="4 4"'); });
    g += `<circle cx="100" cy="88" r="16" fill="#123" stroke="#3a7bd5" stroke-width="3"/><circle cx="160" cy="88" r="16" fill="#311" stroke="#d54a3a" stroke-width="3"/>`;
    for (let i = 0; i < 4; i++) g += R(240 + i * 88, 68, 72, 22, '#15191d', 'stroke="#59626b" rx="3"');
    g += R(90, 700, 250, 56, '#15191d', 'stroke="#59626b" rx="4"') + R(360, 700, 250, 56, '#15191d', 'stroke="#59626b" rx="4"') + T(98, 776, 'PCIe bays', 11, '#9aa4ad') + T(368, 776, 'E1.S drive bays', 11, '#9aa4ad');
    g += R(52, 790, 596, 40, '#2c333a', 'rx="3"') + `<circle cx="40" cy="868" r="14" fill="#9aa4ad" stroke="#555"/>` + T(62, 873, 'rack ground', 12, '#cfe7ee');
    return g;
  }
  function aiParts() {
    let g = ''; const put = (id, svg) => { if (done(id)) g += `<g class="${A.last === id ? 'asm-in' : ''}">${svg}</g>`; };
    const grace = (k) => { const s = AI.slots[k]; return R(s[0] + 8, s[1] + 8, s[2] - 16, s[3] - 16, '#c3c9cf', 'rx="5"') + T(s[0] + 18, s[1] + 50, 'Grace', 15, '#222', 'font-weight="700"') + T(s[0] + 18, s[1] + 68, '72 Arm cores', 10, '#333'); };
    const bw = (k) => { const s = AI.slots[k], x = s[0] + 8, y = s[1] + 8; let h = R(x, y, s[2] - 16, s[3] - 16, '#1a1a22', 'rx="5" stroke="#76b900"') + R(x + 34, y + 22, 46, 80, '#5b5f6a') + R(x + 84, y + 22, 46, 80, '#5b5f6a'); for (let i = 0; i < 4; i++) h += R(x + 8, y + 10 + i * 27, 20, 22, '#9aa4ad') + R(x + 136, y + 10 + i * 27, 20, 22, '#9aa4ad'); return h + T(x + 44, y + 118, 'Blackwell', 12, '#76b900', 'font-weight="700"'); };
    put('strap', `<path d="M40 868 C120 900 160 850 220 880" stroke="#3a7bd5" stroke-width="5" fill="none"/>`);
    ['g1', 'g2'].forEach(k => put(k, grace(k))); ['b1', 'b2', 'b3', 'b4'].forEach(k => put(k, bw(k)));
    put('cold', ['g1', 'b1', 'b2', 'g2', 'b3', 'b4'].map(k => { const s = AI.slots[k]; return R(s[0] + 4, s[1] + 4, s[2] - 8, s[3] - 8, 'rgba(201,122,60,.78)', 'rx="6" stroke="#e0a070" stroke-width="2"'); }).join('') + `<path d="M215 186 V120 H100 V104 M485 186 V120 H160 V104" stroke="#3a7bd5" stroke-width="6" fill="none"/>`);
    put('qd', `<circle cx="100" cy="88" r="16" fill="#3a7bd5"/><circle cx="160" cy="88" r="16" fill="#d54a3a"/><path d="M100 72 V20 M160 72 V20" stroke="#222" stroke-width="12"/>`);
    put('nvl', [0, 1, 2, 3].map(i => R(242 + i * 88, 70, 68, 18, '#76b900', 'rx="3"') + `<path d="M${276 + i * 88} 70 V10" stroke="#333" stroke-width="10"/>`).join(''));
    put('nic', [0, 1, 2, 3].map(i => R(96 + i * 60, 706, 54, 44, '#1d3a5c', 'rx="3" stroke="#4a90d9"')).join('') + T(100, 734, 'CX-8  CX-8  CX-8  BF-3', 10, '#cfe7ff'));
    put('e1s', [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(366 + i * 30, 706, 26, 44, '#333a42', 'rx="2" stroke="#b6ff00"')).join(''));
    put('tray', R(50, 50, 600, 790, 'none', 'rx="6" stroke="#b6ff00" stroke-width="6"') + T(250, 820, '✔ Installed in rack · latched', 16, '#b6ff00', 'font-weight="700"'));
    return g;
  }
  function svg() {
    const K = kit(), cur = K.steps[A.step], hot = A.phase === 'build' && cur ? cur.at : null;
    let ov = ''; Object.keys(K.slots).sort((a, b) => K.slots[b][2] * K.slots[b][3] - K.slots[a][2] * K.slots[a][3]).forEach(id => { const s = K.slots[id]; ov += `<g class="asm-slot ${id === hot ? 'hot' : ''}" data-act="asmSlot" data-v="${id}" data-slot="${id}" data-tip="${esc(s[4])}"><rect class="o" x="${s[0]}" y="${s[1]}" width="${s[2]}" height="${s[3]}" rx="6"/></g>`; });
    // big overlapping targets (socket under cooler, cold area) go first so small slots stay clickable
    return `<svg viewBox="0 0 700 900" xmlns="http://www.w3.org/2000/svg">${A.kit === 'ai' ? aiBoard() + aiParts() : pcBoard() + pcParts()}${ov}</svg>`;
  }

  /* ------------------------------------------------------------ actions */
  function place(slot) {
    const K = kit(), cur = K.steps[A.step]; if (!cur || A.phase !== 'build') return;
    if (cur.part && A.sel !== cur.part) { A.msg = 'Pick the ' + K.parts[cur.part] + ' from the parts tray first.'; A.ok = ''; return render(); }
    if (slot !== cur.at) {
      const s = K.slots[slot]; A.msg = (cur.bad && cur.bad[slot]) || ('Not here: that is the ' + (s ? s[4] : 'wrong place') + '. Look for the glowing outline.'); A.ok = ''; return render();
    }
    A.last = cur.id; A.step++; A.msg = ''; A.ok = '✔ ' + cur.t + '. ' + cur.why;
    const nx = K.steps[A.step]; A.sel = nx ? nx.part || null : null;
    if (!nx) { A.phase = 'done'; A.ok = ''; }
    save(); render();
  }
  function render() { if (U.tab === 'assemble') U.page(); }
  const reset = (kitId) => { A = { kit: kitId || A.kit, step: 0, sel: null, msg: '', ok: '', phase: 'build', quiz: null }; A.sel = kit().steps[0].part || null; save(); render(); };

  function side() {
    const K = kit(), n = K.steps.length;
    const prog = `<div class="asm-prog">${K.steps.map((s, i) => `<i class="${i < A.step ? 'd' : i === A.step && A.phase === 'build' ? 'c' : ''}"></i>`).join('')}</div>`;
    if (A.phase === 'review') return `<h3>📋 Review: each part</h3>${prog}<div class="asm-msg good">${K.steps.map(s => `<div style="margin:6px 0"><b>${esc(s.t)}</b><div class="muted">${esc(s.why)}</div></div>`).join('')}</div><button class="btn acid" data-act="asmQuiz">🎓 Take the test</button> <button class="btn" data-act="asmPhase" data-v="done">◀ Back</button>`;
    if (A.phase === 'quiz') {
      const Q = A.quiz, q = K.quiz[Q.i];
      if (!q) { const sc = Math.round(Q.score * 10) / 10; return `<h3>🎓 Test result</h3><div class="asm-msg ${sc >= 7 ? 'good' : 'bad'}">Score <b>${sc} / 10</b>. ${sc >= 7 ? 'Passed: you could build this for real.' : 'Below 7: review the parts and try again.'}</div><button class="btn acid" data-act="asmQuiz">↺ Retake</button> <button class="btn" data-act="asmPhase" data-v="review">📋 Review</button>`; }
      return `<h3>🎓 Question ${Q.i + 1} / ${K.quiz.length}</h3><p><b>${esc(q[0])}</b></p><div class="asm-q">${q[1].map((o, i) => `<button class="btn" data-act="asmAns" data-v="${i}" ${Q.wrong && Q.wrong.includes(i) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${Q.msg ? `<div class="asm-msg bad">${esc(Q.msg)}</div>` : ''}<p class="muted">Right first time = full marks, after one mistake = half.</p>`;
    }
    if (A.phase === 'done') return `<h3>✅ ${A.kit === 'ai' ? 'Compute tray ready' : 'Motherboard ready'}</h3>${prog}<div class="asm-msg good">${A.kit === 'ai' ? 'You installed 2 Grace CPUs, 4 Blackwell GPUs, cold plates, coolant, NVLink, network cards and drives, and racked the tray. 18 of these + 9 NVLink switch trays = one NVL72 rack.' : 'You installed the processor, memory, M.2 SSD, cooler, graphics card and power cables. Next: the case, power supply and first boot.'}</div>
      <button class="btn acid" data-act="asmPhase" data-v="review">📋 Review assembly</button> <button class="btn magenta" data-act="asmQuiz">🎓 Take the test</button>
      <p class="muted" style="margin-top:10px">${K.quiz.length} questions · score out of 10 · pass at 7.</p><button class="btn" data-act="asmKit" data-v="${A.kit === 'ai' ? 'pc' : 'ai'}">Next lab: ${A.kit === 'ai' ? KITS.pc.name : KITS.ai.name} →</button>`;
    const cur = K.steps[A.step], p = typeof cur.p === 'function' ? cur.p() : cur.p;
    const used = new Set(K.steps.slice(0, A.step).map(s => s.part).filter(x => x && !K.steps.slice(A.step).some(s => s.part === x)));
    const tray = Object.keys(K.parts).map(k => `<div class="asm-part ${A.sel === k ? 'sel' : ''} ${used.has(k) ? 'used' : ''}" data-act="asmPick" data-v="${k}" data-part="${k}">${esc(K.parts[k])}</div>`).join('');
    return `<h3>Step ${A.step + 1} / ${n}: ${esc(cur.t)}</h3>${prog}<p>${esc(p)}</p>
      ${cur.part ? `<div class="muted">Parts tray: the part is already picked. <b>Click the glowing slot</b> or <b>drag the part</b> onto it.</div><div class="asm-tray">${tray}</div>` : '<div class="muted">No part needed: click the glowing lever.</div>'}
      ${A.msg ? `<div class="asm-msg bad">⚠ ${esc(A.msg)}</div>` : ''}${A.ok ? `<div class="asm-msg good">${esc(A.ok)}</div>` : ''}
      <details><summary class="muted">Why this step?</summary><p class="muted">${esc(cur.why)}</p></details>`;
  }
  function pAssemble() {
    const K = kit(); if (A.phase === 'build' && A.sel == null && K.steps[A.step]) A.sel = K.steps[A.step].part || null;
    return `<h2>Assembly lab <em>plug the parts into the board</em></h2>
      <div class="toolbar"><div class="seg">${Object.keys(KITS).map(k => `<button data-act="asmKit" data-v="${k}" class="${A.kit === k ? 'on' : ''}">${KITS[k].name}</button>`).join('')}</div><button class="btn" data-act="asmBack" ${A.step ? '' : 'disabled'}>◀ Step back</button><button class="btn red" data-act="asmReset">↺ Restart</button>${A.kit === 'ai' ? '<button class="btn" data-tab="aifactory">🏭 AI Factory</button>' : ''}</div>
      <div class="asm"><div class="asm-stage">${svg()}</div><div class="asm-side">${side()}</div></div>
      <p class="muted">${A.kit === 'pc' ? 'Parts follow the game year (' + yr() + ': ' + sock() + ' socket, ' + ddr() + ' memory) and use your own product names when you sell PCs or GPUs.' : 'Layout simplified from NVIDIA\'s GB200 NVL72 compute tray (2024). Real trays differ in detail.'} Progress is kept in this browser.</p>`;
  }
  U.PAGES.assemble = pAssemble;
  U.STATIC = Object.assign(U.STATIC || {}, { assemble: 1 });
  if (U.HELP) U.HELP.assemble = ['Build a PC motherboard or an AI compute tray step by step: the part is already picked, click the glowing slot or drag the part onto it.', 'Wrong slots explain what they are for. Finish to review every part and take a 5-question test (pass at 7/10).'];
  Object.assign(U.ACT, {
    asmSlot: (el) => place(el.dataset.v),
    asmPick: (el) => { const k = el.dataset.v; A.sel = k; const cur = kit().steps[A.step]; A.msg = cur && cur.part && cur.part !== k ? 'That part is not needed yet: this step needs the ' + kit().parts[cur.part] + '.' : ''; if (A.msg) A.sel = cur.part; render(); },
    asmKit: (el) => { if (A.kit !== el.dataset.v) reset(el.dataset.v); },
    asmReset: () => reset(),
    asmBack: () => { if (A.step > 0) { A.step--; A.phase = 'build'; A.msg = ''; A.ok = ''; A.last = null; A.sel = kit().steps[A.step].part || null; save(); render(); } },
    asmPhase: (el) => { A.phase = el.dataset.v; save(); render(); },
    asmQuiz: () => { A.phase = 'quiz'; A.quiz = { i: 0, score: 0, wrong: [], msg: '' }; render(); },
    asmAns: (el) => {
      const Q = A.quiz, q = kit().quiz[Q.i], v = +el.dataset.v, pts = 10 / kit().quiz.length;
      if (v === q[2]) { Q.score += Q.wrong.length ? pts / 2 : pts; Q.i++; Q.wrong = []; Q.msg = ''; } else { Q.wrong.push(v); Q.msg = 'Not quite. ' + q[3]; }
      save(); render();
    }
  });

  /* ------------------------------------------------------------ drag a part onto a slot (mouse and touch) */
  let drag = null;
  document.addEventListener('pointerdown', (e) => {
    const p = e.target.closest && e.target.closest('.asm-part'); if (!p || p.classList.contains('used')) return;
    drag = { k: p.dataset.part, x: e.clientX, y: e.clientY, ghost: null, over: null };
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.ghost = document.createElement('div'); drag.ghost.className = 'asm-ghost'; drag.ghost.textContent = kit().parts[drag.k]; document.body.appendChild(drag.ghost); }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    const el = document.elementFromPoint(e.clientX, e.clientY), s = el && el.closest && el.closest('[data-slot]');
    if (drag.over && drag.over !== s) drag.over.classList.remove('drop');
    if (s) s.classList.add('drop'); drag.over = s; e.preventDefault();
  });
  document.addEventListener('pointerup', (e) => {
    if (!drag) return; const d = drag; drag = null; if (!d.ghost) return;
    d.ghost.remove(); if (d.over) d.over.classList.remove('drop');
    const el = document.elementFromPoint(e.clientX, e.clientY), s = el && el.closest && el.closest('[data-slot]');
    A.sel = d.k; const cur = kit().steps[A.step];
    if (cur && cur.part && cur.part !== d.k) { A.msg = 'That part is not needed yet: this step needs the ' + kit().parts[cur.part] + '.'; A.sel = cur.part; render(); }
    else if (s) place(s.dataset.slot);
    U.asmDragEnd = Date.now();
  });
  // a drag ends with a click on the tray item: ignore it
  document.addEventListener('click', (e) => { if (U.asmDragEnd && Date.now() - U.asmDragEnd < 300 && e.target.closest && e.target.closest('.asm-part')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="assemble"]')) { const b = document.createElement('button'); b.dataset.tab = 'assemble'; b.innerHTML = '<i>🛠️</i><small>Assemble</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-assemble')) { const v = document.createElement('div'); v.id = 'view-assemble'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
})();
