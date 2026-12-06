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
.asm-stage{position:relative;border-radius:14px;overflow:hidden;border:1px solid #2a5866;background:radial-gradient(ellipse at 50% 40%,#2b6a7c,#143742 75%);touch-action:none;padding:4px 4px 46px}
.asm-3d{transform-origin:50% 50%;transition:transform .5s ease}
.asm-ctl{position:absolute;right:12px;bottom:10px;display:flex;gap:2px;align-items:center;background:rgba(8,30,38,.92);border:1px solid #2a5866;border-radius:10px;padding:3px 6px;color:#e6f6fb;font-size:13px}
.asm-ctl button{background:none;border:0;color:#e6f6fb;font-size:16px;padding:4px 9px;border-radius:6px;cursor:pointer}.asm-ctl button:hover{background:rgba(255,255,255,.08)}.asm-ctl button.on{background:rgba(182,255,0,.18);color:#b6ff00;font-weight:700}.asm-ctl span{min-width:48px;text-align:center}
.asm-stage svg{display:block;width:100%;height:auto;max-height:78vh}
.asm-slot .o{fill:rgba(255,255,255,0);stroke:none;cursor:pointer;pointer-events:all}
.asm-slot.hot .o{fill:rgba(182,255,0,.12);stroke:#b6ff00;stroke-width:4;stroke-dasharray:10 6;animation:asmP 1s linear infinite}
.asm-slot.drop .o{fill:rgba(0,229,255,.25);stroke:#00e5ff}
@keyframes asmP{to{stroke-dashoffset:-32}}
.asm-in{animation:asmIn .6s cubic-bezier(.2,.9,.3,1.15);transform-box:fill-box;transform-origin:center}@keyframes asmIn{0%{opacity:0;transform:translateY(-80px) scale(1.08)}55%{opacity:1}100%{opacity:1;transform:none}}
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
  /* ------------------------------------------------------------ beginner explanations for the Lab overview panel (b = what it is, a = everyday comparison, s = real numbers) */
  PC.short = '🖥️ Desktop PC'; PC.year = 1990; PC.doneT = 'Motherboard ready';
  PC.doneMsg = 'You installed the processor, memory, M.2 SSD, cooler, graphics card and power cables. Next: the case, power supply and first boot.';
  PC.info = {
    strap: { b: 'A stretchy band with a wire that connects your wrist to bare metal, so static electricity flows away slowly instead of jumping into a chip as a spark.', a: 'Like touching a door handle before you touch a friend, so the shock goes somewhere harmless.', s: 'Contains a 1 MΩ safety resistor.' },
    cpu: { b: 'The processor (CPU) is the brain of the computer. It reads instructions from memory and does them one after another, billions of times a second.', a: 'Like a very fast chef following a recipe, one step at a time.', s: () => sock() + ' socket · 6-24 cores · 65-250 W' },
    ram: { b: 'Memory (RAM) holds the programs and data the CPU is working on right now. It is fast but forgets everything when the power goes off.', a: 'Like the top of your desk: what you are working on today. The SSD is the filing cabinet.', s: () => ddr() + ' · 2 sticks = dual channel = twice the speed' },
    ssd: { b: 'An M.2 NVMe SSD stores your files and programs permanently on flash memory chips. It plugs straight into fast PCIe lanes.', a: 'The filing cabinet: slower than the desk, but nothing is lost when you switch off.', s: 'Reads 3,500-14,000 MB/s (a hard disk: about 200)' },
    screw: { b: 'A tiny screw that holds the SSD flat on its standoff so its gold contacts stay pressed into the slot.', a: 'Like a paper clip keeping a page in place.', s: 'Usually an M2 × 3 mm screw' },
    paste: { b: 'Thermal paste fills microscopic air gaps between the processor lid and the cooler. Air blocks heat; paste lets it through.', a: 'Like butter between bread and a hot pan: better contact.', s: 'A pea-sized dot is enough' },
    cooler: { b: 'The CPU cooler pulls heat out of the processor: a metal base, copper heat pipes or many thin fins, and a fan that blows the heat away.', a: 'Like a car radiator with a fan.', s: 'Removes 65-250 W of heat' },
    fancable: { b: 'A small 4-wire cable: power, ground, a speed signal back to the board, and a control wire so the board can speed the fan up when the CPU gets hot.', a: 'Like the cruise control wire in a car.', s: '4-pin PWM, 12 V' },
    gpu: { b: 'The graphics card (GPU) has thousands of small cores that work in parallel. It draws games and video, and runs AI.', a: 'Instead of one fast chef, a kitchen with 10,000 cooks each chopping one carrot at the same time.', s: () => 'PCIe ' + (yr() >= 2025 ? '5.0' : '4.0') + ' x16 · up to 575 W' },
    atx: { b: 'The main 24-pin power cable brings 12 V, 5 V and 3.3 V from the power supply to the whole board, plus a "power good" signal.', a: 'Like the main water pipe into a house.', s: '24 pins · up to about 300 W for the board' },
    eps: { b: 'A separate 8-pin cable that feeds 12 V straight to the processor\'s power circuits (VRMs), which turn it into about 1 V at up to 200 amps.', a: 'A dedicated fuel line just for the engine.', s: '8 pins · up to 336 W' }
  };
  AI.short = '🔗 GB300 tray'; AI.year = 2024; AI.doneT = 'Compute tray ready';
  AI.doneMsg = 'You installed 2 Grace CPUs, 4 Blackwell GPUs, cold plates, coolant, NVLink, network cards and drives, and racked the tray. 18 of these + 9 NVLink switch trays = one NVL72 rack.';
  AI.info = {
    strap: PC.info.strap,
    grace: { b: 'Grace is NVIDIA\'s data-center CPU: 72 Arm cores and 480 GB of low-power LPDDR5X memory. It prepares work for the GPUs and lends them its memory.', a: 'The project manager who hands tasks to a team of specialists.', s: '72 Arm Neoverse V2 cores · 900 GB/s NVLink-C2C to the GPUs' },
    gpu: { b: 'A Blackwell GPU is two huge silicon dies joined into one chip, with 8 stacks of HBM3e memory right beside them. It does the AI maths.', a: 'A factory floor with thousands of machines working at once, with the warehouse (HBM) next door.', s: '208 billion transistors · 192-288 GB HBM3e · about 1.2 kW' },
    cold: { b: 'Copper cold plates sit on each chip. Cool liquid flows through tiny channels inside them and carries the heat away.', a: 'Like a hot-water bottle in reverse: water carrying heat out instead of in.', s: 'Water carries about 3,500× more heat than the same volume of air' },
    qd: { b: 'Quick-disconnect couplings join the tray to the rack\'s coolant pipes. Blue brings cold liquid in, red takes hot liquid out. They seal themselves when unplugged.', a: 'Like a garden-hose click connector that does not drip.', s: 'Rack: about 120-135 kW of heat' },
    nvl: { b: 'NVLink connectors at the back plug the tray into the rack\'s copper spine, which wires every GPU to every other GPU through switch chips.', a: 'A private motorway between all 72 GPUs, so they act like one giant GPU.', s: '1.8 TB/s per GPU · 130 TB/s for the rack' },
    nic: { b: 'Network cards (ConnectX SuperNICs) connect the tray to other racks. The BlueField DPU runs storage, security and networking so the GPUs only do AI.', a: 'The building\'s phone lines and its receptionist.', s: '800 Gb/s per ConnectX-8' },
    e1s: { b: 'E1.S drives are flash SSDs shaped like rulers, made for servers. They hold model weights and save training checkpoints.', a: 'A fast local bookshelf for the most-used books.', s: 'Hot-swappable NVMe drives' },
    tray: { b: 'The finished tray slides into the rack on rails. Power, liquid and NVLink connect automatically at the back ("blind-mate").', a: 'Like sliding a drawer into a cabinet: it clicks into place.', s: '18 compute trays per NVL72 rack' }
  };

  /* ------------------------------------------------------------ KIT 3: NVIDIA HGX H100 server (Hopper, 2022) */
  const HGX = {
    name: '🟩 HGX H100 server (8 Hopper GPUs)', short: '🟩 HGX H100', year: 2022, doneT: 'DGX H100 server ready',
    doneMsg: 'You built an 8-GPU Hopper server like the DGX H100: 8 GPUs joined by 4 NVSwitch chips, 2 x86 CPUs, 2 TB of memory, 8 network cards and 6 power supplies. Hopper trained the AI wave of 2023.',
    slots: {
      ground: [12, 842, 60, 50, 'Chassis ground point'], psu: [70, 60, 560, 44, 'Power supply bays (rear)'],
      g14: [88, 128, 514, 146, 'GPU baseboard: sockets 1-4'], g58: [88, 290, 514, 146, 'GPU baseboard: sockets 5-8'], nvsw: [150, 448, 400, 44, 'NVSwitch chips (on the baseboard)'],
      hs: [84, 124, 522, 318, 'All eight GPUs (for the heatsinks)'], cpu1: [128, 548, 114, 114, 'CPU socket 1'], cpu2: [458, 548, 114, 114, 'CPU socket 2'],
      dimm: [256, 540, 188, 138, 'Memory slots (32 DIMMs)'], nic: [88, 694, 330, 56, 'Network card cages (OSFP)'], bf: [436, 694, 176, 56, 'DPU slot'], fans: [66, 784, 568, 50, 'Front fan wall']
    },
    parts: { strap: '🔗 Wrist strap', h100: '🟩 4 × H100 SXM5 GPUs', h100b: '🟩 4 more H100 GPUs', nvsw: '🕸️ NVSwitch heatsinks', hs: '🧊 Tall GPU heatsinks', xeon: '🔲 Xeon CPU', dimm: '🟦 32 DDR5 DIMMs', cx7: '🌐 8 × ConnectX-7', bf3: '🛡️ BlueField-3 DPU', psu: '🔌 6 power supplies', fans: '🌀 Fan modules' },
    steps: [
      { id: 'strap', part: 'strap', at: 'ground', t: 'Ground yourself', p: 'Clip the wrist strap to the chassis.', why: 'Eight H100s cost about $250,000.' },
      { id: 'g14', part: 'h100', at: 'g14', t: 'GPUs 1-4', p: 'Lower four H100 SXM5 modules onto the top row of the HGX baseboard.', why: 'SXM modules have no slot: thousands of contacts on the bottom press onto the board, so they can take 700 W and talk over NVLink.', bad: { g58: 'Fill the top row first.' } },
      { id: 'g58', part: 'h100b', at: 'g58', t: 'GPUs 5-8', p: 'Place the other four H100s on the second row.', why: '8 GPUs on one baseboard = one HGX H100.' },
      { id: 'nvsw', part: 'nvsw', at: 'nvsw', t: 'NVSwitch', p: 'Fit the heatsinks on the four NVSwitch chips.', why: 'The NVSwitch chips connect every GPU to every other GPU at 900 GB/s: the "NVLink 8" domain Jensen compared with NVL72.' },
      { id: 'hs', part: 'hs', at: 'hs', t: 'GPU heatsinks', p: 'Mount the tall air heatsinks on all eight GPUs.', why: 'Hopper was still air-cooled: big copper-and-aluminium towers, which is why a DGX H100 is 8 rack units tall.' },
      { id: 'cpu1', part: 'xeon', at: 'cpu1', t: 'CPU 1', p: 'Place an Intel Xeon Platinum in socket 1.', why: 'The x86 host CPUs run the operating system and feed data to the GPUs over PCIe.' },
      { id: 'cpu2', part: 'xeon', at: 'cpu2', t: 'CPU 2', p: 'Place the second Xeon in socket 2.', why: 'Two CPUs with 56 cores each.' },
      { id: 'dimm', part: 'dimm', at: 'dimm', t: 'Memory', p: 'Press the 32 DDR5 modules into the memory slots.', why: '2 TB of system memory to stage training data.' },
      { id: 'nic', part: 'cx7', at: 'nic', t: 'Networking', p: 'Install the eight ConnectX-7 network cards in the OSFP cages.', why: 'One 400 Gb/s port per GPU, so thousands of servers can train one model together.', bad: { bf: 'That slot is for the DPU.' } },
      { id: 'bf', part: 'bf3', at: 'bf', t: 'DPU', p: 'Install the BlueField-3 DPU.', why: 'It handles storage and security traffic so the CPUs do not have to.' },
      { id: 'psu', part: 'psu', at: 'psu', t: 'Power', p: 'Slide the six power supplies into the rear bays.', why: 'The server can draw about 10.2 kW. Six supplies give spare capacity if one fails.' },
      { id: 'fans', part: 'fans', at: 'fans', t: 'Fans', p: 'Snap the fan modules into the front fan wall.', why: 'A wall of fans pushes air through the heatsinks: loud and power-hungry, one reason Blackwell moved to liquid.' }
    ],
    info: {
      strap: PC.info.strap,
      h100: { b: 'The H100 (Hopper) is the GPU that powered the 2023 AI boom. Its Transformer Engine does AI maths in 8-bit numbers, which is fast and accurate enough.', a: 'A specialist calculator built only for the sums AI needs.', s: '80 billion transistors · 80 GB HBM3 · 700 W · TSMC 4N' },
      h100b: { b: 'The other four H100s. All eight sit on one green "baseboard" called HGX.', a: 'Eight workers at one long table.', s: '8 × 80 GB = 640 GB of GPU memory' },
      nvsw: { b: 'NVSwitch chips are traffic switches for NVLink. Every GPU connects to all four, so any GPU can reach any other at full speed.', a: 'A roundabout where every road meets.', s: '900 GB/s per GPU · NVLink 4' },
      hs: { b: 'Tall metal towers with heat pipes and fins. Air from the fans blows through them to cool each GPU.', a: 'Very large versions of a PC CPU cooler.', s: '700 W per GPU' },
      xeon: { b: 'An x86 server CPU from Intel. It runs Linux, loads the data and tells the GPUs what to do.', a: 'The foreman who gives orders but does not do the heavy lifting.', s: 'Xeon Platinum 8480C · 56 cores' },
      dimm: { b: 'Normal server memory sticks. They hold the data before it is copied into the GPUs\' much faster HBM.', a: 'The loading dock before goods go into the factory.', s: '2 TB DDR5 in total' },
      cx7: { b: 'One network card per GPU. They connect this server to thousands of others with InfiniBand or Ethernet.', a: 'A phone line for each worker so teams in other buildings can talk.', s: '400 Gb/s each' },
      bf3: { b: 'A data processing unit: a network card with its own Arm cores that handles storage and security.', a: 'A receptionist who checks visitors so the workers are not interrupted.', s: '16 Arm cores · 400 Gb/s' },
      psu: { b: 'Power supplies turn the data center\'s AC power into the 54 V DC the server uses.', a: 'The power station transformer for this one machine.', s: '6 × 3.3 kW' },
      fans: { b: 'Hot-swappable fan modules that pull cold air in at the front and push hot air out at the back.', a: 'A row of desk fans, but much stronger.', s: 'About 1.5 kW just for fans at full speed' }
    },
    quiz: [
      ['How many GPUs are on one HGX H100 baseboard?', ['4', '8', '72'], 1, 'Eight, linked by NVSwitch.'],
      ['How is an SXM GPU attached?', ['Into a PCIe slot', 'Pressed flat onto the baseboard', 'With a USB cable'], 1, 'SXM modules mount flat with thousands of contacts.'],
      ['What do the NVSwitch chips do?', ['Store files', 'Connect every GPU to every other GPU', 'Cool the board'], 1, 'All-to-all NVLink.'],
      ['How was Hopper cooled in a DGX H100?', ['Air heatsinks and fans', 'Oil bath', 'No cooling'], 0, 'Tall air heatsinks; Blackwell racks moved to liquid.'],
      ['What runs the operating system?', ['The H100s', 'The x86 Xeon CPUs', 'The fans'], 1, 'The host CPUs.']
    ]
  };

  /* ------------------------------------------------------------ KIT 4: Vera Rubin compute tray (as shown at GTC Washington, Oct 2025) */
  const VR = {
    name: '🟣 Vera Rubin tray (2 Vera + 4 Rubin + CPX)', short: '🟣 Vera Rubin tray', year: 2026, tilt: 30, doneT: 'Vera Rubin tray ready',
    doneMsg: 'You built the tray Jensen Huang showed at GTC Washington: 2 Vera CPUs, 4 Rubin packages (8 GPU dies), 8 Rubin CPX context processors, 8 ConnectX-9 SuperNICs and a BlueField-4, completely cableless and 100% liquid-cooled: about 100 petaFLOPS, 100× the 2016 DGX-1.',
    slots: {
      ground: [12, 842, 60, 50, 'Rack ground point'],
      v1: [152, 132, 126, 96, 'Board 1: Vera CPU site'], r1: [106, 246, 218, 124, 'Board 1: Rubin site 1'], r2: [106, 382, 218, 124, 'Board 1: Rubin site 2'],
      v2: [422, 132, 126, 96, 'Board 2: Vera CPU site'], r3: [376, 246, 218, 124, 'Board 2: Rubin site 1'], r4: [376, 382, 218, 124, 'Board 2: Rubin site 2'],
      cpx: [76, 528, 548, 78, 'Context-processor bays (8)'], cx9: [76, 614, 548, 66, 'SuperNIC bays (8)'], bf4: [236, 690, 228, 70, 'DPU / context-memory bay'],
      cold: [96, 126, 508, 386, 'Chip area (for the cold plates)'], qd: [66, 58, 136, 52, 'Liquid manifold (rear)'], latch: [56, 774, 588, 58, 'Front latches']
    },
    parts: { strap: '🔗 Wrist strap', vera: '🔲 Vera CPU', rubin: '🟣 Rubin GPU package', cpx: '📚 8 × Rubin CPX', cx9: '🌐 8 × ConnectX-9', bf4: '🧠 BlueField-4', cold: '🧊 Cold plates', qd: '💧 Coolant couplings', latch: '⬆️ Flip the latches, push in' },
    steps: [
      { id: 'strap', part: 'strap', at: 'ground', t: 'Ground yourself', p: 'Clip the wrist strap to the rack frame.', why: 'This tray is worth far more than a house.' },
      { id: 'v1', part: 'vera', at: 'v1', t: 'Vera CPU 1', p: 'Place the first Vera CPU at the top of board 1.', why: 'Vera has 88 custom Arm cores (176 threads) and twice Grace\'s speed; it links to the GPUs over NVLink-C2C at 1.8 TB/s.', bad: { r1: 'That is a GPU site.' } },
      { id: 'r1', part: 'rubin', at: 'r1', t: 'Rubin package 1', p: 'Place a Rubin package (2 GPU dies + HBM4) below it.', why: 'Each Rubin package holds two reticle-size GPU dies and 288 GB of HBM4 memory.' },
      { id: 'r2', part: 'rubin', at: 'r2', t: 'Rubin package 2', p: 'Place the second Rubin package on board 1.', why: 'One Vera + two Rubin = one Vera Rubin superchip (Jensen held one up on stage).' },
      { id: 'v2', part: 'vera', at: 'v2', t: 'Vera CPU 2', p: 'Place the second Vera CPU on board 2.', why: 'Each tray carries two superchips.' },
      { id: 'r3', part: 'rubin', at: 'r3', t: 'Rubin package 3', p: 'Place Rubin package 3.', why: '4 packages = 8 GPU dies per tray.' },
      { id: 'r4', part: 'rubin', at: 'r4', t: 'Rubin package 4', p: 'Place Rubin package 4.', why: 'The tray now does about 100 petaFLOPS of AI maths.' },
      { id: 'cpx', part: 'cpx', at: 'cpx', t: 'Context processors', p: 'Slide the eight Rubin CPX modules into their bays.', why: 'Jensen: AIs read whole stacks of PDFs, papers and videos before answering. CPX does that "context processing" (prefill) cheaply with GDDR7 memory.', bad: { cx9: 'Those bays are for the SuperNICs.' } },
      { id: 'cx9', part: 'cx9', at: 'cx9', t: 'SuperNICs', p: 'Insert the eight ConnectX-9 SuperNICs.', why: 'They scale the tray OUT to the rest of the AI factory over Spectrum-X Ethernet or Quantum InfiniBand: 1.6 Tb/s each.' },
      { id: 'bf4', part: 'bf4', at: 'bf4', t: 'BlueField-4', p: 'Install the BlueField-4 data processor in the centre bay.', why: 'Jensen called it revolutionary: it stores and retrieves the KV cache, the AI\'s memory of your past conversations, so answers do not slow down as context grows.' },
      { id: 'cold', part: 'cold', at: 'cold', t: 'Cold plates', p: 'Lower the cold plates over all six chips.', why: 'Vera Rubin is 100% liquid-cooled.' },
      { id: 'qd', part: 'qd', at: 'qd', t: 'Coolant', p: 'Click the coolant couplings onto the rear manifold.', why: 'Cold liquid in, hot liquid out. No cables anywhere else: the tray is completely cableless.' },
      { id: 'latch', part: 'latch', at: 'latch', t: 'Into the rack', p: 'Flip the latches open and push the tray in.', why: 'Jensen on stage: just flip these open, shove it in, "even I could do it". Power, NVLink and liquid all blind-mate at the back.' }
    ],
    info: {
      strap: PC.info.strap,
      vera: { b: 'Vera is NVIDIA\'s 2026 CPU: 88 custom Arm cores. Like Grace, it organises work and shares its large memory with the GPUs.', a: 'The head chef who plans the menu while the kitchen cooks.', s: '88 cores · 176 threads · NVLink-C2C 1.8 TB/s' },
      rubin: { b: 'A Rubin package holds two GPU dies and 8 stacks of new HBM4 memory. It does the AI maths: about 50 petaFLOPS each at 4-bit precision.', a: 'Two factory floors glued together with the warehouse next door.', s: '2 dies · 288 GB HBM4 · TSMC 3 nm' },
      cpx: { b: 'Rubin CPX is a cheaper GPU made only to READ: it processes huge prompts (a whole code base, an hour of video) before the main GPUs write the answer.', a: 'A speed-reader who summarises the book for the writer.', s: '128 GB GDDR7 · for million-token contexts' },
      cx9: { b: 'ConnectX-9 SuperNICs are the network cards that connect this tray to every other rack in the AI factory.', a: 'Express phone lines to other buildings.', s: '1.6 Tb/s each' },
      bf4: { b: 'BlueField-4 combines a Grace-class CPU and a ConnectX-9 on one card. It runs storage and security and keeps the AI\'s "memory" (KV cache) close.', a: 'A librarian who remembers every conversation so you do not repeat yourself.', s: 'Announced at GTC Washington, Oct 2025' },
      cold: AI.info.cold, qd: AI.info.qd,
      latch: { b: 'Handles at the front of the tray. Flip them open, slide the tray in, and every connection at the back plugs in by itself.', a: 'Like closing a drawer.', s: 'Third-generation NVLink 72 rack' }
    },
    quiz: [
      ['What is inside one Rubin package?', ['Two GPU dies + HBM4 memory', 'A hard disk', 'A fan'], 0, 'Two dies and 288 GB of HBM4.'],
      ['What does Rubin CPX do?', ['Cools the tray', 'Processes huge contexts (prefill)', 'Supplies power'], 1, 'Context processing before decode.'],
      ['What is new about the Vera Rubin tray?', ['It is completely cableless', 'It uses fans only', 'It has no GPUs'], 0, 'Everything blind-mates.'],
      ['What does BlueField-4 keep for the AI?', ['Its KV cache (memory of past context)', 'Its electricity', 'Its fans'], 0, 'Context memory.'],
      ['How much faster is a Vera Rubin tray than the 2016 DGX-1?', ['2×', 'About 100×', 'The same'], 1, '100 petaFLOPS vs about 1.']
    ]
  };

  /* ------------------------------------------------------------ KIT 5: a complete NVL72 rack (front view) */
  const RACK = {
    name: '🗄️ Complete NVL72 rack', short: '🗄️ NVL72 rack', year: 2024, tilt: 14, doneT: 'NVL72 rack powered on',
    doneMsg: 'You built a complete NVL72 rack: 18 compute trays (72 GPUs + 36 CPUs), 9 NVLink switch trays, the copper spine, 8 power shelves, the busbar, liquid manifolds, the top-of-rack switch and the network. About 2 tons, 1.2 million parts and 120-135 kW. Jensen: a 1 GW AI factory holds about 8,000 of these.',
    slots: {
      ground: [12, 842, 60, 50, 'Rack ground point'], floor: [150, 862, 400, 30, 'Floor anchors'], bus: [522, 60, 30, 790, 'Rear power busbar'], manif: [146, 60, 32, 790, 'Liquid manifolds'],
      pwrT: [186, 74, 332, 72, 'Top power shelves (4)'], ctT: [186, 150, 332, 184, 'Compute tray slots 1-10'], nvs: [186, 336, 332, 166, 'NVLink switch tray slots (9)'],
      ctB: [186, 504, 332, 148, 'Compute tray slots 11-18'], pwrB: [186, 656, 332, 72, 'Bottom power shelves (4)'], spine: [560, 330, 120, 176, 'NVLink spine cartridges (rear)'],
      tor: [186, 38, 332, 32, 'Top-of-rack switch slot'], fiber: [560, 36, 120, 120, 'Overhead cable tray'], cdu: [186, 736, 332, 64, 'Coolant distribution connection'], power: [30, 690, 110, 64, 'Rack power controller (BMC)']
    },
    parts: { strap: '🔗 Wrist strap', anchor: '🔩 Floor anchors', bus: '⚡ DC busbar', manif: '💧 Liquid manifolds', shelf: '🔋 Power shelves', ctray: '🔗 Compute trays', swtray: '🕸️ NVLink switch trays', spine: '🧵 NVLink spine', tor: '🌐 Spectrum-X switch', fiber: '🔆 Fibre cables', cdu: '🌊 Coolant + leak test', power: '⏻ Power on' },
    steps: [
      { id: 'strap', part: 'strap', at: 'ground', t: 'Ground yourself', p: 'Clip the wrist strap to the rack frame.', why: 'The finished rack is worth several million dollars.' },
      { id: 'floor', part: 'anchor', at: 'floor', t: 'Level and anchor', p: 'Level the empty rack and bolt it to the floor.', why: 'A full NVL72 weighs about 2 tons (Jensen: "This is two tons"). It must not tip or move.' },
      { id: 'bus', part: 'bus', at: 'bus', t: 'Power busbar', p: 'Fit the copper DC busbar down the back of the rack.', why: 'Instead of hundreds of power cables, every tray clips onto one thick copper bar carrying about 50 V DC and thousands of amps.', bad: { manif: 'That side is for the liquid manifolds.' } },
      { id: 'manif', part: 'manif', at: 'manif', t: 'Liquid manifolds', p: 'Mount the blue (supply) and red (return) coolant manifolds.', why: 'Every tray will click into these with dripless quick-disconnects.' },
      { id: 'pwrT', part: 'shelf', at: 'pwrT', t: 'Top power shelves', p: 'Slide four power shelves into the top of the rack.', why: 'Power shelves turn the building\'s AC into DC for the busbar: about 33 kW each.', bad: { pwrB: 'Start at the top, then fill the bottom.' } },
      { id: 'pwrB', part: 'shelf', at: 'pwrB', t: 'Bottom power shelves', p: 'Slide four more power shelves into the bottom.', why: '8 shelves give spare capacity: the rack keeps running if one fails.' },
      { id: 'ctT', part: 'ctray', at: 'ctT', t: 'Compute trays 1-10', p: () => 'Install ten ' + gbName() + ' compute trays above the switch section.', why: 'Each tray: 2 Grace CPUs + 4 Blackwell GPUs (build one in the tray lab).', bad: { nvs: 'The middle section is for the NVLink switch trays.', ctB: 'Fill the top compute section first.' } },
      { id: 'nvs', part: 'swtray', at: 'nvs', t: 'NVLink switch trays', p: 'Install the nine NVLink switch trays in the middle.', why: 'Each switch tray has 2 NVLink switch chips with 14.4 TB/s of all-to-all bandwidth. They sit in the middle so the copper cables to every GPU are short.' },
      { id: 'ctB', part: 'ctray', at: 'ctB', t: 'Compute trays 11-18', p: 'Install the last eight compute trays below the switches.', why: '18 trays × 4 GPUs = 72 GPUs.' },
      { id: 'spine', part: 'spine', at: 'spine', t: 'NVLink spine', p: 'Lock the NVLink spine cartridges into the back of the rack.', why: 'About 5,000 copper cables (2 miles) join all 72 GPUs into one giant GPU with 130 TB/s: Jensen said it carries the whole internet\'s peak traffic.' },
      { id: 'tor', part: 'tor', at: 'tor', t: 'Top-of-rack switch', p: 'Install the Spectrum-X Ethernet switch at the top.', why: 'NVLink scales UP inside the rack; Spectrum-X scales OUT to the other racks.' },
      { id: 'fiber', part: 'fiber', at: 'fiber', t: 'Network cables', p: 'Run the fibre cables up into the overhead cable tray.', why: 'Each GPU gets its own 800 Gb/s network port to the rest of the AI factory.' },
      { id: 'cdu', part: 'cdu', at: 'cdu', t: 'Coolant and leak test', p: 'Connect the rack to the coolant distribution unit, fill it and run the leak test.', why: 'A pressure test before power-on: one drip on a live tray is a very expensive mistake.' },
      { id: 'power', part: 'power', at: 'power', t: 'Power on', p: 'Switch on and let the BMC bring every tray up.', why: 'The baseboard management controller checks every tray, link and pump, then the rack is ready to make tokens.' }
    ],
    info: {
      strap: PC.info.strap,
      anchor: { b: 'Heavy bolts and levelling feet that fix the rack to the data-center floor.', a: 'Like bolting a tall bookcase to the wall.', s: 'Rack about 2 tons when full' },
      bus: { b: 'A thick bar of copper down the back of the rack. Trays clip onto it to get power, instead of using hundreds of cables.', a: 'One big water main instead of a garden hose to every room.', s: 'About 50 V DC, thousands of amps' },
      manif: { b: 'Two long pipes down the side: blue carries cold liquid to every tray, red brings the hot liquid back.', a: 'The radiator pipes of a building.', s: '120-135 kW of heat removed' },
      shelf: { b: 'Power shelves hold several power supplies that turn the building\'s alternating current into direct current for the busbar.', a: 'The fuse box and transformer for the rack.', s: '8 shelves × about 33 kW' },
      ctray: { b: 'Compute trays are where the work happens: each has 2 Grace CPUs and 4 Blackwell GPUs, liquid-cooled.', a: 'The workers\' desks.', s: '18 trays = 72 GPUs + 36 CPUs' },
      swtray: { b: 'NVLink switch trays connect every GPU to every other GPU, so the whole rack behaves like one enormous GPU.', a: 'A telephone exchange that connects any caller to any other instantly.', s: '9 trays · 130 TB/s total' },
      spine: { b: 'A wall of about 5,000 copper cables at the back, linking compute trays to switch trays. Copper is used because it needs no power-hungry optics over short distances.', a: 'The nervous system of the rack.', s: 'About 2 miles of copper' },
      tor: { b: 'The top-of-rack switch connects this rack to the rest of the AI factory over AI-tuned Ethernet.', a: 'The building\'s main door to the street.', s: 'Spectrum-X Ethernet' },
      fiber: { b: 'Optical fibre carries data as light to switches far away in the data hall.', a: 'Motorways leaving the city.', s: '800 Gb/s per GPU' },
      cdu: { b: 'The coolant distribution unit pumps liquid between the rack and the building\'s chillers. The leak test checks every joint under pressure.', a: 'Filling and bleeding a car\'s cooling system before driving.', s: 'Warm-water cooling, about 25-45 °C' },
      power: { b: 'The baseboard management controller (BMC) is a small computer that powers up each tray in order and watches temperatures, pumps and links.', a: 'A pilot\'s pre-flight checklist.', s: 'Ready to make tokens' }
    },
    quiz: [
      ['How many GPUs are in one NVL72 rack?', ['8', '72', '576'], 1, '18 trays × 4 GPUs.'],
      ['Why are the NVLink switch trays in the middle?', ['They look nice', 'Copper cables to every GPU stay short', 'They are the heaviest'], 1, 'Short copper links are fast and need no optics.'],
      ['What feeds power to the trays?', ['A copper DC busbar', 'One USB cable each', 'Batteries'], 0, 'Trays clip onto the busbar.'],
      ['About how heavy is a full rack?', ['20 kg', '2 tons', '20 tons'], 1, 'Jensen: "This is two tons."'],
      ['What connects the rack to other racks?', ['The NVLink spine', 'Spectrum-X / InfiniBand switches and fibre', 'The coolant pipes'], 1, 'Scale-out networking.']
    ]
  };
  const gbName = () => { const y = SE.yearFrac ? SE.yearFrac() : 2025; return y >= 2026.7 ? 'Vera Rubin' : y >= 2025.6 ? 'GB300' : 'GB200'; };

  const KITS = { pc: PC, hgx: HGX, ai: AI, vr: VR, rack: RACK };
  const ORDER = ['pc', 'hgx', 'ai', 'vr', 'rack'];
  const kit = () => KITS[A.kit] || PC;
  const done = (id) => { const i = kit().steps.findIndex(s => s.id === id); return i >= 0 && i < A.step; };

  /* ------------------------------------------------------------ drawing: photo-style shading, parts with real depth (top face + front face + shadow) */
  const box = (x, y, w, h, d, top, side, extra) => (d ? R(x, y + h - 1, w, d + 1, side || '#0b0d10') : '') + R(x, y, w, h, top, extra || '');
  const cyl = (cx, cy, r, h, top, side) => `<ellipse cx="${cx}" cy="${cy + h}" rx="${r}" ry="${r * 0.55}" fill="${side}"/>${R(cx - r, cy, 2 * r, h, side)}<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.55}" fill="${top}"/>`;
  const smd = (x0, y0, w, h, n, skip) => { let g = ''; for (let i = 0; i < n; i++) { const x = x0 + ((i * 97 + 13) % w), y = y0 + ((i * 53 + 7) % h); if (skip && skip.some(s => x > s[0] - 6 && x < s[0] + s[2] && y > s[1] - 4 && y < s[1] + s[3])) continue; g += R(x, y, i % 3 ? 6 : 4, i % 3 ? 3 : 6, i % 5 ? '#2c333b' : '#8a6d3b'); } return g; };
  const fan = (cx, cy, r, n) => { let b = ''; for (let i = 0; i < n; i++) b += `<path d="M${cx} ${cy - r * 0.28} C${cx + r * 0.35} ${cy - r * 0.62} ${cx + r * 0.72} ${cy - r * 0.62} ${cx + r * 0.9} ${cy - r * 0.2} C${cx + r * 0.62} ${cy - r * 0.08} ${cx + r * 0.32} ${cy - r * 0.02} ${cx} ${cy - r * 0.28}Z" fill="url(#asFan)" stroke="#0d0f12" stroke-width="1" transform="rotate(${i * 360 / n} ${cx} ${cy})"/>`;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0d1013" stroke="#2e343b" stroke-width="${r * 0.08}"/>${b}<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="url(#asHub)" stroke="#111"/>`; };
  const DEFS = `<defs><pattern id="asGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.07)"/></pattern>
    <linearGradient id="asPcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20262c"/><stop offset=".5" stop-color="#111519"/><stop offset="1" stop-color="#1b2026"/></linearGradient>
    <linearGradient id="asMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f9fa"/><stop offset=".45" stop-color="#c2c9d0"/><stop offset=".55" stop-color="#eceff2"/><stop offset="1" stop-color="#97a0a8"/></linearGradient>
    <linearGradient id="asBrush" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d666f"/><stop offset=".5" stop-color="#7c858e"/><stop offset="1" stop-color="#565f68"/></linearGradient>
    <linearGradient id="asGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#c9962e"/><stop offset="1" stop-color="#f3cd6a"/></linearGradient>
    <linearGradient id="asCopper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6b07a"/><stop offset=".5" stop-color="#b8642c"/><stop offset="1" stop-color="#e8955a"/></linearGradient>
    <linearGradient id="asBlack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#454c55"/><stop offset=".3" stop-color="#22272d"/><stop offset="1" stop-color="#121519"/></linearGradient>
    <linearGradient id="asGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b7a4c"/><stop offset="1" stop-color="#103f26"/></linearGradient>
    <linearGradient id="asRgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff00c8"/><stop offset=".5" stop-color="#00e5ff"/><stop offset="1" stop-color="#b6ff00"/></linearGradient>
    <linearGradient id="asFan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#59626c"/><stop offset="1" stop-color="#1f2328"/></linearGradient>
    <linearGradient id="asDie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5262"/><stop offset=".4" stop-color="#1a1d26"/><stop offset="1" stop-color="#2c3140"/></linearGradient>
    <radialGradient id="asHub" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#6b737c"/><stop offset="1" stop-color="#1a1d21"/></radialGradient>
    <radialGradient id="asCap" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ced4"/><stop offset="1" stop-color="#7d858c"/></radialGradient>
    <radialGradient id="asPaste" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa0a6"/></radialGradient>
    <pattern id="asFins" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#aeb6be"/><rect width="3" height="7" fill="#f1f4f6"/></pattern>
    <pattern id="asPins" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#3a2f1a"/><circle cx="2.5" cy="2.5" r="1.4" fill="#e6bd5c"/></pattern>
    <pattern id="asVent" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#6d767f"/><circle cx="6" cy="6" r="3.6" fill="#0b0d10"/></pattern>
    <pattern id="asTrace" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M0 10h24l8 8h32M0 42h12l10-10h42M30 64V50l6-6" stroke="rgba(150,170,190,.13)" stroke-width="1.5" fill="none"/></pattern>
    <pattern id="asTraceG" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M0 10h24l8 8h32M0 42h12l10-10h42M30 64V50l6-6" stroke="rgba(190,255,210,.16)" stroke-width="1.5" fill="none"/></pattern>
    <filter id="asSh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="3" dy="7" stdDeviation="4" flood-color="#000" flood-opacity=".55"/></filter>
    <filter id="asSh2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="6" dy="16" stdDeviation="9" flood-color="#000" flood-opacity=".6"/></filter></defs>`;
  const chipset = () => { const y = yr(); return y >= 2024 ? 'Z890' : y >= 2021 ? 'B760' : y >= 2015 ? 'Z170' : y >= 2008 ? 'P45' : '865PE'; };
  const brand = () => ((SE.S && SE.S.company) || 'Silicon').split(' ')[0].toUpperCase().slice(0, 10);

  function pcBoard() {
    const y = yr(), big = [[60, 70, 60, 290], [126, 96, 110, 250], [246, 146, 170, 170], [462, 90, 120, 370], [590, 236, 50, 140], [176, 56, 70, 40], [196, 462, 270, 56], [104, 552, 420, 40], [104, 612, 140, 30], [104, 690, 420, 40], [526, 596, 104, 130], [372, 752, 56, 56]];
    let g = DEFS + R(0, 0, 700, 900, 'url(#asGrid)');
    g += `<g filter="url(#asSh2)">${R(60, 50, 580, 788, '#0a0c0e', 'rx="8"')}${R(60, 50, 580, 780, 'url(#asPcb)', 'rx="8"')}</g>${R(60, 50, 580, 780, 'url(#asTrace)', 'rx="8"')}`;
    g += `<path d="M110 420 C220 370 330 480 470 440 M96 770 C250 700 420 830 634 742 M530 470 L634 525" stroke="#eef2f6" stroke-width="7" fill="none" opacity=".85"/><path d="M118 436 C220 392 330 498 470 458 M520 484 L634 540" stroke="#eef2f6" stroke-width="2" fill="none" opacity=".6"/>`;
    g += smd(70, 60, 560, 760, 260, big);
    [[80, 70], [620, 70], [80, 810], [620, 810], [340, 420], [620, 420]].forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#0b0d10" stroke="url(#asGold)" stroke-width="4"/>`);
    // rear I/O: shield + ports
    g += `<g filter="url(#asSh)">${box(60, 70, 54, 282, 12, 'url(#asMetal)', '#6b737b', 'rx="3"')}</g>`;
    g += box(68, 84, 38, 30, 8, '#2b3036', '#0b0d10') + box(72, 90, 30, 8, 3, '#3a7bd5', '#1e4f9a') + box(72, 102, 30, 8, 3, '#3a7bd5', '#1e4f9a');
    g += box(68, 130, 38, 34, 8, '#d9dde1', '#7f878f') + R(74, 136, 26, 18, '#14171a') + `<circle cx="76" cy="160" r="2" fill="#b6ff00"/><circle cx="98" cy="160" r="2" fill="#ffc940"/>`;
    g += box(68, 180, 38, 22, 6, '#1b1e22', '#000') + T(72, 195, 'HDMI', 9, '#9aa4ad') + box(68, 214, 38, 22, 6, '#1b1e22', '#000') + T(76, 229, 'DP', 9, '#9aa4ad');
    g += box(68, 250, 38, 30, 8, '#2b3036', '#0b0d10') + box(72, 256, 30, 8, 3, '#e33', '#911') + box(72, 268, 30, 8, 3, '#3a7bd5', '#1e4f9a');
    ['#7fd34a', '#e8c440', '#e46ad4'].forEach((c, i) => g += cyl(86, 298 + i * 18, 9, 4, c, '#333'));
    // VRM heatsinks with fins + caps
    g += `<g filter="url(#asSh)">${box(126, 98, 108, 40, 16, 'url(#asFins)', '#6f7880', 'rx="3"')}${box(126, 150, 40, 186, 16, 'url(#asFins)', '#6f7880', 'rx="3"')}</g>`;
    g += `<path d="M140 104 l30 28 M160 104 l30 28 M134 170 l26 30 M134 210 l26 30" stroke="#ffffff" stroke-width="5" opacity=".9"/>`;
    for (let i = 0; i < 6; i++) g += cyl(236, 166 + i * 24, 6, 7, 'url(#asCap)', '#5a6168');
    for (let i = 0; i < 5; i++) g += box(258 + i * 28, 128, 18, 14, 5, '#5b636b', '#30363c');
    // CPU socket
    const open = done('open') && !done('close');
    g += `<g filter="url(#asSh)">${box(250, 150, 152, 152, 8, '#22272d', '#0b0d10', 'rx="6"')}</g>` + R(266, 166, 120, 120, 'url(#asPins)') + T(266, 320, sock(), 12, '#9aa4ad', 'font-weight="700"');
    if (!done('cpu')) g += R(286, 186, 80, 80, 'rgba(0,0,0,.35)', 'rx="4"');
    g += open ? `<polygon points="250,150 402,150 392,86 260,86" fill="none" stroke="url(#asMetal)" stroke-width="9" filter="url(#asSh)"/><path d="M410 300 L480 222" stroke="url(#asMetal)" stroke-width="7" stroke-linecap="round" filter="url(#asSh)"/>`
      : `${R(252, 152, 148, 148, 'none', 'stroke="url(#asMetal)" stroke-width="9" rx="5"')}<path d="M410 302 L410 150 L422 150" stroke="url(#asMetal)" stroke-width="7" stroke-linecap="round" fill="none" filter="url(#asSh)"/>`;
    // memory slots
    ['A1', 'A2', 'B1', 'B2'].forEach((d, i) => { const x = 470 + i * 28; g += box(x, 100, 16, 342, 8, i % 2 ? '#d7dbdf' : '#2b3036', i % 2 ? '#7f878f' : '#0b0d10', 'rx="3"') + R(x + 6, 106, 4, 330, '#050607') + box(x - 1, 90, 18, 10, 5, '#eceff2', '#8a9299') + box(x - 1, 438, 18, 10, 5, '#eceff2', '#8a9299') + T(x - 1, 466, d, 11, '#9aa4ad'); });
    // power connectors and fan header
    g += `<g filter="url(#asSh)">${box(596, 240, 34, 124, 12, '#f1f1f1', '#b4b4b4', 'rx="3"')}${box(180, 60, 56, 26, 10, '#f1f1f1', '#b4b4b4', 'rx="3"')}${box(428, 62, 34, 14, 8, '#f1f1f1', '#b4b4b4')}</g>`;
    for (let r = 0; r < 12; r++) for (let c = 0; c < 2; c++) g += R(602 + c * 13, 245 + r * 10, 9, 7, '#2a2a2a', 'rx="1"');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g += R(185 + c * 13, 64 + r * 10, 9, 7, '#2a2a2a', 'rx="1"');
    for (let c = 0; c < 4; c++) g += R(432 + c * 7, 66, 4, 6, url('asGold'));
    g += T(556, 384, 'ATX_24P', 11, '#9aa4ad') + T(176, 108, 'CPU_8P', 11, '#9aa4ad') + T(468, 74, 'CPU_FAN', 11, '#9aa4ad');
    // M.2, PCIe, chipset, battery, SATA
    g += box(200, 470, 16, 40, 8, '#1b1e22', '#000') + cyl(446, 486, 6, 5, 'url(#asGold)', '#8a6d3b') + T(250, 496, 'M.2  PCIe ' + (y >= 2021 ? '4.0' : '3.0') + ' x4  2280', 12, '#7d8790');
    g += `<g filter="url(#asSh)">${box(110, 558, 400, 22, 10, 'url(#asMetal)', '#6b737b', 'rx="3"')}</g>` + R(118, 565, 384, 8, '#0b0d10') + box(504, 552, 14, 32, 8, '#eceff2', '#8a9299') + T(112, 604, 'PCIEX16_1  (CPU, 16 lanes)', 11, '#9aa4ad');
    g += box(110, 620, 120, 14, 8, '#1b1e22', '#000') + R(116, 624, 108, 5, '#000') + T(240, 632, 'PCIEX1', 11, '#9aa4ad');
    g += box(110, 698, 400, 22, 10, '#1b1e22', '#000', 'rx="3"') + R(118, 705, 384, 8, '#000') + T(112, 744, 'PCIEX16_2  (chipset, 4 lanes)', 11, '#9aa4ad');
    g += `<g filter="url(#asSh)">${box(530, 600, 96, 110, 16, 'url(#asMetal)', '#7a838b', 'rx="6"')}</g><path d="M546 690 l60 -70 M560 702 l60 -70" stroke="#2b3036" stroke-width="6"/>` + T(540, 640, brand(), 12, '#2b3036', 'font-weight="800"');
    g += T(250, 680, brand() + ' ' + chipset() + (y >= 2021 ? ' D5' : ''), 22, '#eef2f6', 'font-weight="800" letter-spacing="2"');
    g += cyl(400, 776, 22, 4, 'url(#asCap)', '#6d757c') + box(604, 744, 30, 22, 8, '#1b1e22', '#000') + box(604, 780, 30, 22, 8, '#1b1e22', '#000') + T(560, 820, 'SATA', 10, '#9aa4ad');
    for (let c = 0; c < 10; c++) for (let r = 0; r < 2; r++) g += R(460 + c * 9, 796 + r * 9, 5, 5, url('asGold'));
    g += `<g filter="url(#asSh)">${cyl(40, 862, 15, 6, 'url(#asMetal)', '#6b737b')}</g>` + T(62, 873, 'case ground', 12, '#cfe7ee');
    return g;
  }
  function url(id) { return 'url(#' + id + ')'; }
  function pcParts() {
    let g = '';
    const put = (id, svg, sh) => { if (done(id)) g += `<g class="${A.last === id ? 'asm-in' : ''}" filter="url(#${sh || 'asSh'})">${svg}</g>`; };
    put('strap', `<path d="M40 862 C90 905 150 830 230 885" stroke="#2f6fd0" stroke-width="7" fill="none"/><path d="M40 862 C90 905 150 830 230 885" stroke="#7fb2ff" stroke-width="2" fill="none" opacity=".6"/>${box(26, 850, 30, 16, 6, 'url(#asMetal)', '#6b737b', 'rx="4"')}`);
    put('cpu', `${box(262, 162, 128, 128, 7, 'url(#asMetal)', '#7d868e', 'rx="7"')}${R(274, 174, 104, 104, 'none', 'stroke="rgba(0,0,0,.12)" stroke-width="2" rx="6"')}<path d="M266 168 l14 0 l-14 14 z" fill="url(#asGold)"/>${T(278, 218, (prodName('pc') || 'CPU').slice(0, 13), 13, '#2b3036', 'font-weight="800"')}${T(278, 236, sock() + ' · ' + yr(), 10, '#4a5159')}${T(278, 252, 'X' + (yr() % 100) + 'K8  SRL' + yr() % 7, 9, '#5d656d', 'font-family="monospace"')}`);
    const stick = (x) => `${box(x, 92, 14, 358, 26, 'url(#asBlack)', '#0b0d10', 'rx="2"')}${R(x + 3, 96, 8, 350, 'url(#asRgb)', 'opacity=".9" rx="2"')}${T(x + 11, 300, ddr() + ' ' + (ddr() === 'DDR5' ? '6000' : '3200'), 9, '#eef2f6', 'transform="rotate(-90 ' + (x + 11) + ' 300)"')}`;
    put('ram1', stick(495)); put('ram2', stick(551));
    put('ssd', `${box(214, 474, 228, 32, 5, '#173a25', '#08150d', 'rx="3"')}${R(214, 476, 10, 28, url('asGold'))}${box(236, 479, 46, 22, 3, '#15181c', '#000')}${box(290, 479, 46, 22, 3, '#15181c', '#000')}${R(344, 478, 88, 24, '#eef2f6', 'rx="2"')}${T(350, 494, 'NVMe 2TB', 11, '#111', 'font-weight="700"')}`);
    put('screw', `${cyl(446, 484, 8, 4, 'url(#asMetal)', '#6b737b')}<path d="M441 484 h10 M446 480 v8" stroke="#3a4048" stroke-width="2"/>`);
    if (done('paste') && !done('cooler')) put('paste', `<ellipse cx="326" cy="226" rx="15" ry="12" fill="url(#asPaste)"/>`);
    if (done('cooler')) { let fins = ''; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; fins += `<line x1="${326 + Math.cos(a) * 62}" y1="${226 + Math.sin(a) * 62}" x2="${326 + Math.cos(a) * 112}" y2="${226 + Math.sin(a) * 112}" stroke="${i % 2 ? '#e9edf0' : '#9aa3ab'}" stroke-width="4"/>`; }
      put('cooler', `<ellipse cx="326" cy="244" rx="114" ry="104" fill="#5d666f"/><circle cx="326" cy="226" r="114" fill="#8a939b"/>${fins}${fan(326, 222, 94, 9)}${[[250, 150], [402, 150], [250, 302], [402, 302]].map(p => cyl(p[0], p[1], 8, 6, 'url(#asMetal)', '#6b737b')).join('')}${T(306, 226, brand().slice(0, 6), 10, '#cfd5db', 'font-weight="700"')}`, 'asSh2'); }
    put('fan', `<path d="M396 150 C420 118 428 98 446 76" stroke="#111" stroke-width="7" fill="none"/><path d="M396 150 C420 118 428 98 446 76" stroke="#555" stroke-width="2" fill="none"/>${box(429, 60, 32, 16, 6, '#1b1e22', '#000')}`);
    put('gpu', `${box(86, 528, 520, 124, 34, 'url(#asBlack)', '#0b0d10', 'rx="12"')}${R(86, 652, 520, 4, '#1d6b3c')}${R(96, 536, 500, 3, '#b6ff00', 'opacity=".8"')}${fan(190, 590, 50, 11)}${fan(336, 590, 50, 11)}${R(400, 548, 196, 86, 'rgba(255,255,255,.04)', 'rx="8"')}${T(410, 586, (prodName('gpu') || 'GPU').slice(0, 14), 15, '#b6ff00', 'font-weight="800"')}${T(410, 606, 'PCIe ' + (yr() >= 2025 ? '5.0' : '4.0') + ' x16', 11, '#9aa4ad')}`, 'asSh2');
    let wires = ''; for (let i = 0; i < 12; i++) wires += `<path d="M632 ${246 + i * 10} C668 ${246 + i * 10} 670 ${300 + i * 6} 700 ${300 + i * 6}" stroke="${i % 3 ? '#1a1a1a' : '#2c2c2c'}" stroke-width="7" fill="none"/>`;
    put('atx', `${wires}${box(594, 238, 38, 128, 12, '#151515', '#000', 'rx="3"')}${R(598, 290, 6, 24, '#333')}`);
    let w2 = ''; for (let i = 0; i < 4; i++) w2 += `<path d="M${188 + i * 13} 58 C${188 + i * 13} 30 ${230 + i * 6} 16 ${250 + i * 6} 0" stroke="#1a1a1a" stroke-width="7" fill="none"/>`;
    put('eps', `${w2}${box(178, 58, 60, 30, 12, '#151515', '#000', 'rx="3"')}`);
    return g;
  }
  function aiBoard() {
    let g = DEFS + R(0, 0, 700, 900, 'url(#asGrid)');
    g += `<g filter="url(#asSh2)">${box(50, 50, 600, 790, 16, 'url(#asBrush)', '#3b4249', 'rx="6"')}</g>` + R(60, 60, 580, 770, 'rgba(255,255,255,.03)', 'rx="4"') + T(64, 44, 'REAR  (NVLink spine + liquid manifold)', 11, '#cfe7ee') + T(64, 862, 'FRONT', 11, '#cfe7ee');
    [[90, 'Superchip board 1'], [360, 'Superchip board 2']].forEach(b => g += `<g filter="url(#asSh)">${box(b[0], 140, 250, 530, 5, 'url(#asGreen)', '#0a2a18', 'rx="6"')}</g>` + R(b[0], 140, 250, 530, 'url(#asTraceG)', 'rx="6"') + smd(b[0] + 8, 150, 234, 510, 70, Object.values(AI.slots).map(s => [s[0], s[1], s[2], s[3]]).filter(s => s[2] < 300)) + T(b[0] + 8, 160, b[1], 12, '#bff5d4', 'font-weight="700"'));
    ['g1', 'g2', 'b1', 'b2', 'b3', 'b4'].forEach(k => { const s = AI.slots[k]; g += R(s[0] + 5, s[1] + 5, s[2] - 10, s[3] - 10, k[0] === 'g' ? 'url(#asPins)' : '#123a28', 'stroke="#58c08a" stroke-dasharray="5 4" rx="4"'); });
    g += cyl(100, 84, 16, 8, '#13284a', '#0b0d10') + cyl(160, 84, 16, 8, '#4a1313', '#0b0d10') + `<circle cx="100" cy="84" r="7" fill="#3a7bd5"/><circle cx="160" cy="84" r="7" fill="#d54a3a"/>`;
    for (let i = 0; i < 4; i++) g += box(240 + i * 88, 66, 72, 22, 8, '#15191d', '#000', 'rx="3"') + R(246 + i * 88, 72, 60, 8, url('asGold'), 'opacity=".5"');
    g += box(90, 700, 250, 56, 8, 'url(#asVent)', '#2b3036', 'rx="4"') + box(360, 700, 250, 56, 8, 'url(#asVent)', '#2b3036', 'rx="4"') + T(96, 778, 'PCIe bays', 11, '#cfe7ee') + T(366, 778, 'E1.S drive bays', 11, '#cfe7ee');
    g += box(52, 790, 596, 40, 10, 'url(#asMetal)', '#6b737b', 'rx="3"') + R(70, 800, 560, 4, 'rgba(0,0,0,.25)') + `<g filter="url(#asSh)">${cyl(40, 862, 15, 6, 'url(#asMetal)', '#6b737b')}</g>` + T(62, 873, 'rack ground', 12, '#cfe7ee');
    return g;
  }
  function aiParts() {
    let g = ''; const put = (id, svg, sh) => { if (done(id)) g += `<g class="${A.last === id ? 'asm-in' : ''}" filter="url(#${sh || 'asSh'})">${svg}</g>`; };
    const grace = (k) => { const s = AI.slots[k]; return box(s[0] + 8, s[1] + 8, s[2] - 16, s[3] - 22, 8, 'url(#asMetal)', '#7d868e', 'rx="6"') + T(s[0] + 18, s[1] + 46, 'GRACE', 16, '#2b3036', 'font-weight="800"') + (prodName('superchip') ? T(s[0] + 18, s[1] + 92, prodName('superchip').slice(0, 14), 8, '#3a4048') : '') + T(s[0] + 18, s[1] + 66, '72 Arm cores', 10, '#4a5159') + T(s[0] + 18, s[1] + 80, '480 GB LPDDR5X', 9, '#5d656d'); };
    const bw = (k) => { const s = AI.slots[k], x = s[0] + 8, y = s[1] + 8; let h = box(x, y, s[2] - 16, s[3] - 22, 6, '#1d4d33', '#0a2a18', 'rx="5"') + box(x + 34, y + 18, 46, 78, 5, 'url(#asDie)', '#0b0d10', 'rx="2"') + box(x + 84, y + 18, 46, 78, 5, 'url(#asDie)', '#0b0d10', 'rx="2"');
      for (let i = 0; i < 4; i++) h += box(x + 6, y + 10 + i * 24, 22, 18, 4, 'url(#asMetal)', '#6b737b', 'rx="2"') + box(x + 136, y + 10 + i * 24, 22, 18, 4, 'url(#asMetal)', '#6b737b', 'rx="2"');
      return h + T(x + 44, y + 112, 'BLACKWELL', 11, '#b6ff00', 'font-weight="800"'); };
    put('strap', `<path d="M40 862 C90 905 150 830 230 885" stroke="#2f6fd0" stroke-width="7" fill="none"/>`);
    ['g1', 'g2'].forEach(k => put(k, grace(k))); ['b1', 'b2', 'b3', 'b4'].forEach(k => put(k, bw(k)));
    put('cold', ['g1', 'b1', 'b2', 'g2', 'b3', 'b4'].map(k => { const s = AI.slots[k]; return box(s[0] + 4, s[1] + 4, s[2] - 8, s[3] - 16, 12, 'url(#asCopper)', '#7a3f18', 'rx="8"') + R(s[0] + 16, s[1] + 14, s[2] - 32, 6, 'rgba(255,255,255,.35)', 'rx="3"'); }).join('')
      + `<path d="M215 186 V120 H100 V96 M485 186 V120 H160 V96" stroke="#1f4f9a" stroke-width="11" fill="none"/><path d="M215 186 V120 H100 V96 M485 186 V120 H160 V96" stroke="#6aa2ff" stroke-width="3" fill="none" opacity=".7"/>`, 'asSh2');
    put('qd', `${cyl(100, 80, 13, 10, '#3a7bd5', '#1e4f9a')}${cyl(160, 80, 13, 10, '#d54a3a', '#8a2a1e')}<path d="M100 72 V0 M160 72 V0" stroke="#111" stroke-width="14"/>`);
    put('nvl', [0, 1, 2, 3].map(i => box(242 + i * 88, 64, 68, 20, 8, '#76b900', '#3f6600', 'rx="3"') + `<path d="M${262 + i * 88} 64 V0 M${276 + i * 88} 64 V0 M${290 + i * 88} 64 V0" stroke="#1a1a1a" stroke-width="7"/>`).join(''));
    put('nic', [0, 1, 2, 3].map(i => box(96 + i * 60, 704, 54, 44, 10, i === 3 ? '#3b2a5c' : '#1d3a5c', '#0b1a2b', 'rx="3"') + R(102 + i * 60, 712, 42, 10, '#0b0d10') + `<circle cx="${110 + i * 60}" cy="736" r="3" fill="#b6ff00"/>` + T(104 + i * 60, 744, i === 3 ? 'BF-3' : 'CX-8', 9, '#cfe7ff')).join(''));
    put('e1s', [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(366 + i * 30, 704, 26, 44, 10, '#2b3036', '#0b0d10', 'rx="2"') + `<circle cx="${379 + i * 30}" cy="740" r="2.5" fill="#b6ff00"/>`).join(''));
    put('tray', R(50, 50, 600, 790, 'none', 'rx="6" stroke="#b6ff00" stroke-width="6"') + T(230, 822, '✔ Installed in the NVL72 rack · latched', 16, '#b6ff00', 'font-weight="800"'));
    return g;
  }
  /* ------------------------------------------------------------ drawing: HGX H100 server, Vera Rubin tray, NVL72 rack */
  const putter = () => { let g = ''; const put = (id, svg, sh) => { if (done(id)) g += `<g class="${A.last === id ? 'asm-in' : ''}" filter="url(#${sh || 'asSh'})">${svg}</g>`; }; return { put, get: () => g }; };
  const chassis = (label) => R(0, 0, 700, 900, 'url(#asGrid)') + `<g filter="url(#asSh2)">${box(50, 50, 600, 790, 16, 'url(#asBrush)', '#3b4249', 'rx="6"')}</g>` + R(60, 60, 580, 770, 'rgba(255,255,255,.03)', 'rx="4"') + T(64, 44, label, 11, '#cfe7ee') + T(64, 862, 'FRONT', 11, '#cfe7ee') + `<g filter="url(#asSh)">${cyl(40, 862, 15, 6, 'url(#asMetal)', '#6b737b')}</g>` + T(62, 873, 'ground', 12, '#cfe7ee');
  const site = (s, pins) => R(s[0] + 5, s[1] + 5, s[2] - 10, s[3] - 10, pins ? 'url(#asPins)' : '#123a28', 'stroke="#58c08a" stroke-dasharray="5 4" rx="4"');
  const strapSvg = `<path d="M40 862 C90 905 150 830 230 885" stroke="#2f6fd0" stroke-width="7" fill="none"/>`;

  HGX.draw = function () {
    const S = HGX.slots, P = putter();
    let g = DEFS + chassis('REAR  (power supplies)');
    g += `<g filter="url(#asSh)">${box(82, 120, 526, 384, 5, 'url(#asGreen)', '#0a2a18', 'rx="6"')}</g>` + R(82, 120, 526, 384, 'url(#asTraceG)', 'rx="6"') + T(92, 116, 'HGX H100 8-GPU baseboard', 11, '#bff5d4', 'font-weight="700"');
    for (let i = 0; i < 8; i++) g += site([94 + (i % 4) * 128, 134 + Math.floor(i / 4) * 162, 118, 132]);
    for (let i = 0; i < 4; i++) g += box(170 + i * 96, 456, 60, 30, 3, '#1b1e22', '#000', 'rx="3"') + T(178 + i * 96, 475, 'NVSW', 9, '#76b900');
    g += `<g filter="url(#asSh)">${box(82, 530, 536, 236, 5, 'url(#asPcb)', '#0b0d10', 'rx="6"')}</g>` + R(82, 530, 536, 236, 'url(#asTrace)', 'rx="6"') + T(92, 526, 'CPU motherboard tray', 11, '#cfe7ee');
    g += site(S.cpu1, 1) + site(S.cpu2, 1); for (let i = 0; i < 12; i++) g += box(262 + i * 15, 546, 9, 126, 4, i % 2 ? '#2b3036' : '#d7dbdf', '#555', 'rx="2"');
    g += box(88, 700, 330, 50, 8, 'url(#asVent)', '#2b3036', 'rx="4"') + box(436, 700, 176, 50, 8, '#1b1e22', '#000', 'rx="4"');
    for (let i = 0; i < 6; i++) g += box(76 + i * 92, 64, 84, 36, 6, '#2b3036', '#0b0d10', 'rx="3"');
    g += box(66, 786, 568, 46, 8, 'url(#asVent)', '#2b3036', 'rx="4"');
    const { put } = P; put('strap', strapSvg);
    const h100 = (i) => { const x = 94 + (i % 4) * 128, y = 134 + Math.floor(i / 4) * 162; return box(x + 6, y + 6, 106, 120, 5, '#1d4d33', '#0a2a18', 'rx="4"') + box(x + 26, y + 26, 66, 60, 4, 'url(#asDie)', '#000', 'rx="2"') + [0, 1, 2, 3, 4].map(k => box(x + 14 + k * 18, y + 92, 14, 14, 3, 'url(#asMetal)', '#6b737b')).join('') + T(x + 34, y + 60, 'H100', 13, '#76b900', 'font-weight="800"'); };
    put('g14', [0, 1, 2, 3].map(h100).join('')); put('g58', [4, 5, 6, 7].map(h100).join(''));
    put('nvsw', [0, 1, 2, 3].map(i => box(166 + i * 96, 450, 68, 36, 10, 'url(#asFins)', '#6f7880', 'rx="3"')).join(''));
    if (done('hs')) { let t = ''; for (let i = 0; i < 8; i++) { const x = 94 + (i % 4) * 128, y = 134 + Math.floor(i / 4) * 162; t += box(x + 2, y + 2, 114, 128, 26, 'url(#asFins)', '#59626b', 'rx="4"') + R(x + 2, y + 2, 114, 14, '#c98a3a', 'opacity=".75"') + T(x + 30, y + 74, 'H100 SXM5', 10, '#1b1e22', 'font-weight="800"'); } put('hs', t, 'asSh2'); }
    const xeon = (s) => box(s[0] + 10, s[1] + 10, s[2] - 20, s[3] - 24, 6, 'url(#asMetal)', '#7d868e', 'rx="6"') + T(s[0] + 20, s[1] + 52, 'XEON', 15, '#2b3036', 'font-weight="800"') + T(s[0] + 20, s[1] + 70, 'Platinum 8480C', 9, '#4a5159');
    put('cpu1', xeon(S.cpu1)); put('cpu2', xeon(S.cpu2));
    put('dimm', Array.from({ length: 12 }, (_, i) => box(261 + i * 15, 538, 11, 138, 18, '#173a25', '#08150d', 'rx="1"') + R(262 + i * 15, 545, 9, 120, 'url(#asRgb)', 'opacity=".35"')).join(''));
    put('nic', Array.from({ length: 8 }, (_, i) => box(94 + i * 40, 704, 34, 42, 8, '#1d3a5c', '#0b1a2b', 'rx="3"') + `<circle cx="${104 + i * 40}" cy="738" r="2.5" fill="#b6ff00"/>`).join('') + T(96, 770, '8 × ConnectX-7  400 Gb/s', 10, '#cfe7ff'));
    put('bf', box(444, 704, 160, 42, 8, '#3b2a5c', '#1b0f2b', 'rx="3"') + T(456, 730, 'BlueField-3 DPU', 11, '#e6d4ff', 'font-weight="700"'));
    put('psu', Array.from({ length: 6 }, (_, i) => box(78 + i * 92, 62, 80, 36, 10, '#2b3036', '#0b0d10', 'rx="3"') + `<circle cx="${100 + i * 92}" cy="80" r="11" fill="#0d1013" stroke="#555"/><circle cx="${144 + i * 92}" cy="74" r="3" fill="#b6ff00"/>`).join(''));
    put('fans', Array.from({ length: 6 }, (_, i) => fan(116 + i * 94, 808, 22, 7)).join(''));
    return g + P.get();
  };

  VR.draw = function () {
    const S = VR.slots, P = putter();
    let g = DEFS + chassis('REAR  (liquid manifold + blind-mate NVLink, no cables)');
    [[90, 'Vera Rubin superchip 1'], [360, 'Vera Rubin superchip 2']].forEach(b => g += `<g filter="url(#asSh)">${box(b[0], 118, 250, 398, 5, 'url(#asGreen)', '#0a2a18', 'rx="6"')}</g>` + R(b[0], 118, 250, 398, 'url(#asTraceG)', 'rx="6"') + T(b[0] + 8, 134, b[1], 11, '#bff5d4', 'font-weight="700"'));
    ['v1', 'v2'].forEach(k => g += site(S[k], 1)); ['r1', 'r2', 'r3', 'r4'].forEach(k => g += site(S[k]));
    g += box(76, 528, 548, 78, 6, '#1b1e22', '#000', 'rx="4"') + box(76, 614, 548, 66, 6, 'url(#asVent)', '#2b3036', 'rx="4"') + box(236, 690, 228, 70, 6, '#1b1e22', '#000', 'rx="4"');
    g += T(84, 524, 'Rubin CPX bays', 10, '#cfe7ee') + T(84, 694, 'ConnectX-9', 10, '#cfe7ee');
    g += cyl(102, 80, 16, 8, '#13284a', '#0b0d10') + cyl(166, 80, 16, 8, '#4a1313', '#0b0d10') + `<circle cx="102" cy="80" r="7" fill="#3a7bd5"/><circle cx="166" cy="80" r="7" fill="#d54a3a"/>`;
    for (let i = 0; i < 4; i++) g += box(240 + i * 88, 62, 72, 24, 8, '#15191d', '#000', 'rx="3"') + R(246 + i * 88, 68, 60, 10, 'url(#asGold)', 'opacity=".5"');
    g += box(52, 776, 596, 54, 10, 'url(#asMetal)', '#6b737b', 'rx="3"');
    const { put } = P; put('strap', strapSvg);
    const vera = (k) => { const s = S[k]; return box(s[0] + 8, s[1] + 8, s[2] - 16, s[3] - 20, 7, 'url(#asMetal)', '#7d868e', 'rx="6"') + T(s[0] + 20, s[1] + 44, 'VERA', 16, '#2b3036', 'font-weight="800"') + T(s[0] + 20, s[1] + 62, '88 Arm cores', 9, '#4a5159'); };
    const rubin = (k) => { const s = S[k], x = s[0] + 8, y = s[1] + 8; let h = box(x, y, s[2] - 16, s[3] - 22, 6, '#1d4d33', '#0a2a18', 'rx="5"') + box(x + 44, y + 14, 56, 72, 5, 'url(#asDie)', '#000', 'rx="2"') + box(x + 104, y + 14, 56, 72, 5, 'url(#asDie)', '#000', 'rx="2"');
      for (let i = 0; i < 4; i++) h += box(x + 8, y + 8 + i * 22, 30, 17, 4, 'url(#asMetal)', '#6b737b', 'rx="2"') + box(x + 166, y + 8 + i * 22, 30, 17, 4, 'url(#asMetal)', '#6b737b', 'rx="2"');
      return h + T(x + 62, y + 98, 'RUBIN · HBM4', 10, '#c9a4ff', 'font-weight="800"'); };
    ['v1', 'v2'].forEach(k => put(k, vera(k))); ['r1', 'r2', 'r3', 'r4'].forEach(k => put(k, rubin(k)));
    put('cpx', Array.from({ length: 8 }, (_, i) => box(82 + i * 68, 534, 62, 62, 10, '#2a1f3d', '#120a1f', 'rx="4"') + box(96 + i * 68, 546, 34, 30, 3, 'url(#asDie)', '#000', 'rx="2"') + T(92 + i * 68, 590, 'CPX', 9, '#c9a4ff', 'font-weight="700"')).join(''));
    put('cx9', Array.from({ length: 8 }, (_, i) => box(82 + i * 68, 620, 62, 52, 8, '#1d3a5c', '#0b1a2b', 'rx="3"') + R(90 + i * 68, 628, 46, 12, '#0b0d10') + `<circle cx="${96 + i * 68}" cy="660" r="3" fill="#b6ff00"/>` + T(104 + i * 68, 664, 'CX-9', 8, '#cfe7ff')).join(''));
    put('bf4', box(244, 696, 212, 58, 10, '#3b2a5c', '#1b0f2b', 'rx="4"') + box(260, 706, 50, 36, 3, 'url(#asMetal)', '#6b737b', 'rx="2"') + T(320, 730, 'BlueField-4', 13, '#e6d4ff', 'font-weight="800"'));
    put('cold', ['v1', 'r1', 'r2', 'v2', 'r3', 'r4'].map(k => { const s = S[k]; return box(s[0] + 4, s[1] + 4, s[2] - 8, s[3] - 16, 12, 'url(#asCopper)', '#7a3f18', 'rx="8"') + R(s[0] + 16, s[1] + 14, s[2] - 32, 6, 'rgba(255,255,255,.35)', 'rx="3"'); }).join(''), 'asSh2');
    put('qd', `${cyl(102, 76, 13, 10, '#3a7bd5', '#1e4f9a')}${cyl(166, 76, 13, 10, '#d54a3a', '#8a2a1e')}<path d="M215 128 V108 H102 V90 M485 128 V100 H166 V90" stroke="#1f4f9a" stroke-width="10" fill="none"/>`);
    put('latch', R(50, 50, 600, 790, 'none', 'rx="6" stroke="#c9a4ff" stroke-width="6"') + box(70, 788, 60, 26, 6, '#c9a4ff', '#6b4aa0', 'rx="4"') + box(570, 788, 60, 26, 6, '#c9a4ff', '#6b4aa0', 'rx="4"') + T(178, 808, '✔ Slid into the rack · ~100 petaFLOPS', 15, '#c9a4ff', 'font-weight="800"'));
    return g + P.get();
  };

  RACK.draw = function () {
    const S = RACK.slots, P = putter();
    let g = DEFS + R(0, 0, 700, 900, 'url(#asGrid)');
    g += R(120, 858, 460, 34, '#1b2830', 'rx="4"') + T(130, 896, 'raised floor', 10, '#9fb8c2');
    g += `<g filter="url(#asSh2)">${box(180, 30, 344, 830, 14, '#0f1215', '#050607', 'rx="4"')}</g>`;
    for (let u = 0; u < 46; u++) g += R(184, 36 + u * 18, 4, 2, '#3a424b') + R(516, 36 + u * 18, 4, 2, '#3a424b');
    g += R(180, 30, 8, 830, 'url(#asMetal)') + R(516, 30, 8, 830, 'url(#asMetal)') + T(186, 24, 'NVL72 rack (front)', 12, '#cfe7ee', 'font-weight="700"');
    ['pwrT', 'ctT', 'nvs', 'ctB', 'pwrB'].forEach(k => { const s = S[k]; g += R(s[0] + 4, s[1] + 2, s[2] - 8, s[3] - 4, 'rgba(255,255,255,.025)', 'stroke="#2a323a" stroke-dasharray="4 4"'); });
    g += T(570, 326, 'REAR', 10, '#9fb8c2') + R(560, 330, 120, 176, 'rgba(255,255,255,.03)', 'stroke="#2a5866" stroke-dasharray="4 4" rx="6"') + R(560, 36, 120, 120, 'rgba(255,255,255,.03)', 'stroke="#2a5866" stroke-dasharray="4 4" rx="6"');
    g += `<g filter="url(#asSh)">${box(36, 696, 98, 52, 8, '#1b1e22', '#000', 'rx="6"')}</g>` + T(46, 726, 'BMC  ⏻', 12, '#9aa4ad', 'font-weight="700"');
    g += `<g filter="url(#asSh)">${cyl(40, 862, 15, 6, 'url(#asMetal)', '#6b737b')}</g>`;
    const { put } = P; put('strap', strapSvg);
    const unit = (y, h, kind, i) => {
      if (kind === 'ct') return box(190, y, 324, h - 2, 3, 'url(#asBlack)', '#050607', 'rx="2"') + Array.from({ length: 8 }, (_, k) => R(196 + k * 13, y + 4, 10, h - 10, '#2b3036')).join('') + `<circle cx="${310}" cy="${y + h / 2}" r="2.2" fill="#b6ff00"/><circle cx="${318}" cy="${y + h / 2}" r="2.2" fill="#3a7bd5"/>` + R(330, y + 4, 60, h - 10, '#1d3a5c') + R(398, y + 4, 60, h - 10, '#1d3a5c') + T(466, y + h - 5, gbName().replace('Vera Rubin', 'VR') + ' ' + (i + 1), 8, '#9aa4ad');
      if (kind === 'sw') return box(190, y, 324, h - 2, 3, 'url(#asMetal)', '#59626b', 'rx="2"') + Array.from({ length: 18 }, (_, k) => R(200 + k * 17, y + 4, 12, h - 10, '#15191d')).join('') + `<circle cx="${504}" cy="${y + h / 2}" r="2.4" fill="#76b900"/>`;
      return box(190, y, 324, h - 2, 3, '#2b3036', '#0b0d10', 'rx="2"') + Array.from({ length: 6 }, (_, k) => `<circle cx="${214 + k * 52}" cy="${y + h / 2}" r="${h / 2 - 3}" fill="#0d1013" stroke="#4a525b"/>`).join('') + `<circle cx="${504}" cy="${y + h / 2}" r="2.4" fill="#b6ff00"/>`;
    };
    put('floor', [[196, 850], [496, 850]].map(p => box(p[0] - 14, p[1], 28, 10, 6, 'url(#asMetal)', '#59626b')).join('') + T(260, 856, 'levelled + anchored', 10, '#b6ff00'));
    put('bus', box(526, 60, 22, 790, 6, 'url(#asCopper)', '#7a3f18', 'rx="3"') + T(552, 70, '⚡ DC busbar', 10, '#f6b07a'));
    put('manif', box(150, 60, 12, 790, 4, '#3a7bd5', '#1e4f9a', 'rx="4"') + box(164, 60, 12, 790, 4, '#d54a3a', '#8a2a1e', 'rx="4"'));
    put('pwrT', [0, 1, 2, 3].map(i => unit(76 + i * 17.5, 17.5, 'pw')).join(''));
    put('ctT', Array.from({ length: 10 }, (_, i) => unit(152 + i * 18, 18, 'ct', i)).join(''));
    put('nvs', Array.from({ length: 9 }, (_, i) => unit(338 + i * 18, 18, 'sw')).join(''));
    put('ctB', Array.from({ length: 8 }, (_, i) => unit(506 + i * 18, 18, 'ct', i + 10)).join(''));
    put('pwrB', [0, 1, 2, 3].map(i => unit(658 + i * 17.5, 17.5, 'pw')).join(''));
    put('spine', Array.from({ length: 4 }, (_, i) => box(568 + i * 28, 338, 22, 160, 6, '#15191d', '#000', 'rx="3"') + Array.from({ length: 10 }, (_, k) => R(572 + i * 28, 344 + k * 15, 14, 3, '#c98a3a')).join('')).join('') + T(566, 520, '5,000 copper cables', 9, '#f6b07a'));
    put('tor', box(190, 40, 324, 26, 4, 'url(#asMetal)', '#59626b', 'rx="2"') + Array.from({ length: 16 }, (_, k) => R(198 + k * 19, 46, 14, 14, '#15191d')).join('') + T(470, 62, 'Spectrum-X', 8, '#2b3036', 'font-weight="700"'));
    let fib = ''; for (let i = 0; i < 6; i++) fib += `<path d="M${300 + i * 30} 40 C${300 + i * 30} 10 ${560 + i * 10} 20 ${580 + i * 14} 60 V150" stroke="${['#ffc940', '#00e5ff', '#b6ff00'][i % 3]}" stroke-width="3" fill="none" opacity=".9"/>`;
    put('fiber', fib + R(566, 44, 108, 106, 'rgba(255,201,64,.07)', 'rx="6"'));
    put('cdu', box(190, 740, 324, 54, 8, '#1b2a3a', '#0b131c', 'rx="4"') + cyl(240, 760, 10, 8, '#3a7bd5', '#1e4f9a') + cyl(280, 760, 10, 8, '#d54a3a', '#8a2a1e') + T(310, 772, 'CDU linked · leak test PASS', 12, '#b6ff00', 'font-weight="700"'));
    put('power', R(180, 30, 344, 830, 'none', 'stroke="#b6ff00" stroke-width="5" rx="4"') + box(36, 696, 98, 52, 8, '#173a25', '#08150d', 'rx="6"') + T(46, 726, 'BMC ⏻ ON', 12, '#b6ff00', 'font-weight="800"'));
    return g + P.get();
  };
  function svg() {
    const K = kit(), cur = K.steps[A.step], hot = A.phase === 'build' && cur ? cur.at : null;
    // big overlapping targets (socket under cooler, cold area) go first so small slots stay clickable
    let ov = ''; Object.keys(K.slots).sort((a, b) => K.slots[b][2] * K.slots[b][3] - K.slots[a][2] * K.slots[a][3]).forEach(id => { const s = K.slots[id]; ov += `<g class="asm-slot ${id === hot ? 'hot' : ''}" data-act="asmSlot" data-v="${id}" data-slot="${id}" data-tip="${esc(s[4])}"><rect class="o" x="${s[0]}" y="${s[1]}" width="${s[2]}" height="${s[3]}" rx="6"/></g>`; });
    const V = A.view || (A.view = { d3: 1, zoom: 1.1, rot: 0 });
    const tf = `transform:perspective(1700px) rotateX(${V.d3 ? (K.tilt || 30) : 0}deg) rotateZ(${V.rot}deg) scale(${V.zoom})`;
    return `<div class="asm-3d" style="${tf}"><svg viewBox="0 0 700 900" xmlns="http://www.w3.org/2000/svg">${K.draw ? K.draw() : A.kit === 'ai' ? aiBoard() + aiParts() : pcBoard() + pcParts()}${ov}</svg></div>
      <div class="asm-ctl"><button data-act="asmView" data-v="out" title="Zoom out">−</button><span>${Math.round(V.zoom * 100)} %</span><button data-act="asmView" data-v="in" title="Zoom in">+</button><button data-act="asmView" data-v="l" title="Rotate left">⟲</button><button data-act="asmView" data-v="r" title="Rotate right">⟳</button><button data-act="asmView" data-v="d3" class="${V.d3 ? 'on' : ''}" title="3D tilt on/off">3D</button></div>`;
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
  function render() { if (U.tab === 'assemble') { U.page(); if (U.side) U.side(); } }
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
    if (A.phase === 'done') return `<h3>✅ ${esc(K.doneT)}</h3>${prog}<div class="asm-msg good">${esc(K.doneMsg)}</div>
      <button class="btn acid" data-act="asmPhase" data-v="review">📋 Review assembly</button> <button class="btn magenta" data-act="asmQuiz">🎓 Take the test</button>
      <p class="muted" style="margin-top:10px">${K.quiz.length} questions · score out of 10 · pass at 7.</p>${(() => { const nx = ORDER[(ORDER.indexOf(A.kit) + 1) % ORDER.length]; return '<button class="btn" data-act="asmKit" data-v="' + nx + '">Next lab: ' + esc(KITS[nx].name) + ' →</button>'; })()}`;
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
      <div class="toolbar"><div class="seg">${ORDER.map(k => `<button data-act="asmKit" data-v="${k}" class="${A.kit === k ? 'on' : ''}" title="${esc(KITS[k].name)} (${KITS[k].year})">${KITS[k].short}</button>`).join('')}</div><button class="btn" data-act="asmBack" ${A.step ? '' : 'disabled'}>◀ Step back</button><button class="btn red" data-act="asmReset">↺ Restart</button>${A.kit !== 'pc' ? '<button class="btn" data-tab="aifactory">🏭 AI Factory</button>' : ''}</div>
      <div class="asm"><div class="asm-stage">${svg()}</div><div class="asm-side">${side()}</div></div>
      <p class="muted">${A.kit === 'pc' ? 'Parts follow the game year (' + yr() + ': ' + sock() + ' socket, ' + ddr() + ' memory) and use your own product names when you sell PCs or GPUs.' : 'Layout simplified from NVIDIA\'s GB200 NVL72 compute tray (2024). Real trays differ in detail.'} Progress is kept in this browser.</p>`;
  }
  U.PAGES.assemble = pAssemble;
  U.STATIC = Object.assign(U.STATIC || {}, { assemble: 1 });
  if (U.HELP) U.HELP.assemble = ['Build a PC motherboard or an AI compute tray step by step: the part is already picked, click the glowing slot or drag the part onto it.', 'Wrong slots explain what they are for. Finish to review every part and take a 5-question test (pass at 7/10).'];
  Object.assign(U.ACT, {
    asmSlot: (el) => place(el.dataset.v),
    asmView: (el) => { const V = A.view || (A.view = { d3: 1, zoom: 1.1, rot: 0 }), v = el.dataset.v; if (v === 'in') V.zoom = Math.min(1.6, +(V.zoom + 0.1).toFixed(2)); else if (v === 'out') V.zoom = Math.max(0.6, +(V.zoom - 0.1).toFixed(2)); else if (v === 'l') V.rot -= 15; else if (v === 'r') V.rot += 15; else V.d3 = V.d3 ? 0 : 1; A.last = null; save(); render(); },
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

  /* ------------------------------------------------------------ Lab overview panel: explain every component of the current kit to a beginner */
  const val = (x) => typeof x === 'function' ? x() : x;
  U.asmGuide = function () {
    const K = kit(), cur = A.phase === 'build' ? K.steps[A.step] : null, I = K.info || {}, now = cur && cur.part, inf = now && I[now];
    const order = []; K.steps.forEach(s => { if (s.part && !order.includes(s.part)) order.push(s.part); });
    const state = (p) => { if (A.phase !== 'build') return 'd'; if (now === p) return 'n'; return K.steps.slice(A.step).some(s => s.part === p) ? 'w' : 'd'; };
    const head = `<div class="side-h"><h3 class="a">ASSEMBLY GUIDE</h3></div><div class="sec"><b>${esc(K.name)}</b> <span class="tag real">${K.year}</span><div class="muted">Every part is explained in plain words: what it is, an everyday comparison, and real numbers.</div></div>`;
    const nowBox = inf ? `<div class="sec" style="border:1px solid rgba(182,255,0,.45);border-radius:10px;padding:10px;background:rgba(182,255,0,.05)"><h4>👉 Now installing: ${esc(K.parts[now])}</h4><p><b>What it is.</b> ${esc(inf.b)}</p><p><b>Think of it like…</b> ${esc(inf.a)}</p><p class="muted">📏 ${esc(val(inf.s))}</p><p class="muted"><b>Why this step:</b> ${esc(cur.why)}</p></div>`
      : cur ? `<div class="sec"><h4>👉 ${esc(cur.t)}</h4><p>${esc(typeof cur.p === 'function' ? cur.p() : cur.p)}</p><p class="muted">${esc(cur.why)}</p></div>`
      : `<div class="sec"><h4>✅ ${esc(K.doneT)}</h4><p>${esc(K.doneMsg)}</p></div>`;
    const list = order.map(p => { const x = I[p], st = state(p); return `<details class="sec" ${st === 'n' ? 'open' : ''}><summary>${st === 'd' ? '✅' : st === 'n' ? '👉' : '⬜'} <b>${esc(K.parts[p])}</b></summary>${x ? `<p>${esc(x.b)}</p><p><i>Like:</i> ${esc(x.a)}</p><p class="muted">📏 ${esc(val(x.s))}</p>` : ''}</details>`; }).join('');
    return head + nowBox + `<div class="sec"><h4>All components in this build</h4><div class="muted">✅ installed · 👉 now · ⬜ still to come. Tap one to read about it.</div></div>` + list;
  };

  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="assemble"]')) { const b = document.createElement('button'); b.dataset.tab = 'assemble'; b.innerHTML = '<i>🛠️</i><small>Assemble</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-assemble')) { const v = document.createElement('div'); v.id = 'view-assemble'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
})();
