/* ============================================================================
 * SILICON EMPIRE - product boards (SVG, loaded after productsui.js)
 *  Each product line is shown on the real board it ships on, drawn like the 1971 board:
 *  PC motherboard, laptop board, workstation / dual-socket server board, graphics card,
 *  AI accelerator module, phone logic board and microcontroller dev board.
 *  - every part is clickable: real photo + explanation + its signals + upgrade options
 *  - moving data signals on the buses (memory, PCIe, storage, power), spinning fans, LEDs
 *  - the board reflects your customization (DIMMs filled, VRM phases, cooler, SSDs, ports)
 *  - "Die" view still shows the chip itself (dierender.js)
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.prodView = U.prodView || 'board';
  const COL = { c: '#00E5FF', m: '#FF00C8', a: '#B6FF00', g: '#FFC940' };
  const R = (x, y, w, h, a) => `<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" ${a || ''}/>`;
  const T = (x, y, s, size, fill, extra) => `<text x="${x}" y="${y}" font-family="JetBrains Mono" font-size="${size || 11}" fill="${fill || '#cfd8e3'}" ${extra || ''}>${esc(s)}</text>`;

  /* ---------------------------------------------------------------- part catalogue: name, colour, what it is, signals, photo */
  const P = {
    cpu: ['Your processor', 'c', 'Your own chip, the product itself. It runs the programs and talks to every other part through the buses drawn on the board.', 'instructions + data in → results out on every bus', null],
    socket: ['CPU socket', 'c', 'Holds the processor package and connects its hundreds or thousands of pads to the board. LGA sockets have the pins in the socket, PGA chips carry the pins.', 'chip pads ↔ board traces', 'img/pt_socket.jpg'],
    dimm: ['Memory slots (DIMM)', 'm', 'Main memory modules: each DIMM carries 8-16 DRAM chips. More modules = more capacity and, in two or more channels, more bandwidth.', 'addresses, commands → data back (64-bit per channel)', 'img/pt_dimm.jpg'],
    sodimm: ['Laptop memory (SO-DIMM / LPDDR)', 'm', 'Small-outline memory for laptops, or LPDDR chips soldered right next to the processor to save power and space.', 'addresses → data', 'img/pt_sodimm.jpg'],
    vrm: ['Voltage regulator (VRM)', 'g', 'Converts 12 V into the ~1 V the processor needs, at hundreds of amps. Each "phase" is a choke (the grey squares) plus power transistors; more phases = cleaner, cooler power for higher boost clocks.', '12 V in → ~1 V, up to hundreds of A', 'img/vrm.jpg'],
    pcie: ['PCI Express slot', 'a', 'Expansion slot for graphics cards, network and storage cards. Each lane sends data in both directions at once over two pairs of wires.', 'packets ↔ expansion cards (x16 = 16 lanes)', 'img/pt_pcie.jpg'],
    nvme: ['M.2 NVMe SSD', 'a', 'A solid-state drive the size of a stick of gum: flash memory chips plus a controller, wired straight to the processor over PCIe.', 'read/write commands ↔ flash pages', 'img/pt_nvme.jpg'],
    pch: ['Chipset (PCH)', 'c', 'A helper chip that adds USB, SATA, audio, network and extra PCIe lanes, connected to the processor by a fast link (DMI).', 'CPU link ↔ USB, SATA, audio, LAN', 'img/ic.jpg'],
    io: ['Rear I/O panel', 'a', 'The connectors you plug into: USB, network, audio and display. Better boards add faster USB, faster Ethernet and Wi-Fi.', 'device data ↔ chipset/CPU', 'img/pt_ioshield.jpg'],
    bios: ['Firmware chip (BIOS / UEFI)', 'm', 'A small flash chip holding the first code the processor runs at power-on: it tests the hardware, trains the memory and starts the operating system.', 'boot code → CPU (SPI bus)', 'img/pt_bios.jpg'],
    cmos: ['CMOS battery', 'g', 'A coin cell that keeps the real-time clock running and remembers the settings while the computer is unplugged.', '3 V → clock & settings memory', 'img/pt_battery.jpg'],
    atx: ['Power connector', 'g', 'Brings power from the power supply: 24-pin ATX for the board, 8-pin EPS for the CPU, 12VHPWR for big graphics cards.', 'PSU 12 V / 5 V / 3.3 V in', 'img/transformer.jpg'],
    sata: ['SATA ports', 'a', 'Connectors for hard disks and 2.5" SSDs (up to 6 Gbit/s).', 'disk data ↔ chipset', 'img/pt_ioshield.jpg'],
    fan: ['Cooling', 'g', 'Moves the heat away: a heatsink spreads it, fans blow it out, liquid or vapor chambers carry it further. Better cooling lets the chip boost higher for longer.', 'heat (watts) → air', 'img/pt_cooler.jpg'],
    gddr: ['Graphics memory (GDDR)', 'm', 'Very fast memory chips placed close around the GPU on a wide bus (128-384 bits) for huge bandwidth.', 'textures, frame buffer ↔ GPU', 'img/dram.jpg'],
    hbm: ['HBM stacks', 'm', 'High-bandwidth memory: DRAM dies stacked 8-12 high next to the chip on a silicon interposer, terabytes per second.', 'model weights ↔ accelerator', 'img/p_tpu.jpg'],
    edge: ['PCIe edge connector', 'a', 'The gold fingers that plug the card into the motherboard\'s PCI Express slot.', 'CPU ↔ card (16 lanes)', 'img/pt_pcie.jpg'],
    disp: ['Display outputs', 'a', 'HDMI and DisplayPort connectors that carry the finished picture to monitors.', 'frame buffer → monitor', 'img/p_gpu.jpg'],
    bmc: ['Server management chip (BMC)', 'c', 'A tiny separate computer that lets admins switch the server on and off, watch temperatures and reinstall it remotely.', 'sensors, fans ↔ network', 'img/pt_server.jpg'],
    nic: ['Network card (OCP NIC)', 'a', 'Connects the server to the data-center network at 25-400 Gbit/s.', 'packets ↔ network', 'img/pt_server.jpg'],
    ici: ['Chip-to-chip links', 'c', 'High-speed cables between accelerators so thousands can train one model together.', 'gradients ↔ other accelerators', 'img/p_tpu.jpg'],
    pmic: ['Power management IC', 'g', 'Phone power chip: many small regulators for the SoC, memory, camera and radio, plus battery charging.', 'battery → many rails', 'img/pt_phoneboard.jpg'],
    modem: ['Cellular modem', 'c', 'Talks to the mobile network (4G LTE, 5G). Sits under a metal shield can that blocks interference.', 'radio ↔ data', 'img/pt_phoneboard.jpg'],
    rf: ['RF front-end', 'm', 'Amplifiers, filters and switches between the modem and the antennas.', 'antenna ↔ modem', 'img/pt_phoneboard.jpg'],
    ufs: ['Flash storage (UFS)', 'a', 'The phone\'s storage chip: apps, photos and the operating system.', 'files ↔ SoC', 'img/pt_nvme.jpg'],
    cam: ['Camera connectors', 'c', 'Flex-cable connectors for the camera modules; the image data goes to the SoC\'s image processor.', 'image sensor → SoC', 'img/pt_phoneboard.jpg'],
    bat: ['Battery connector', 'g', 'Connects the lithium-ion battery.', 'battery ↔ PMIC', 'img/pt_phoneboard.jpg'],
    usb: ['USB connector', 'a', 'Power in and data in/out (USB-C on modern devices).', 'host ↔ device', 'img/pt_ioshield.jpg'],
    crystal: ['Crystal oscillator', 'g', 'A quartz crystal that vibrates at an exact frequency and gives the microcontroller its clock.', 'power → steady clock', 'img/crystal.jpg'],
    reg: ['Voltage regulator', 'g', 'Turns the USB or jack voltage into a steady 3.3 / 5 V for the chip.', '5-12 V in → 3.3 / 5 V', 'img/vrm.jpg'],
    header: ['Pin headers (GPIO)', 'a', 'Rows of pins where you connect sensors, buttons, motors and LEDs to the microcontroller.', 'pins ↔ outside world', 'img/pt_mcuboard.jpg'],
    led: ['Status LEDs', 'a', 'Little lights driven by GPIO pins: power, activity, a blinking "hello world".', 'GPIO → light', 'img/pt_mcuboard.jpg'],
    btn: ['Reset button', 'm', 'Restarts the program from the beginning.', 'press → reset line', 'img/pt_mcuboard.jpg']
  };
  const CFG_OF = { dimm: 'mem', sodimm: 'mem', gddr: 'mem', hbm: 'mem', vrm: 'power', pmic: 'power', reg: 'power', fan: 'cool', nvme: 'store', ufs: 'store', io: 'io', disp: 'io', ici: 'io', usb: 'io', nic: 'io', header: 'io' };

  /* ---------------------------------------------------------------- defs */
  const DEFS = `<defs>
    <linearGradient id="qPcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d2219"/><stop offset=".55" stop-color="#081711"/><stop offset="1" stop-color="#040b08"/></linearGradient>
    <linearGradient id="qPcbBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2a4a"/><stop offset="1" stop-color="#061629"/></linearGradient>
    <linearGradient id="qPcbBlack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#141a1f"/><stop offset="1" stop-color="#07090b"/></linearGradient>
    <pattern id="qWeave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#174034" stroke-width=".6" opacity=".45"/></pattern>
    <linearGradient id="qIhs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f5f8"/><stop offset=".45" stop-color="#a3acb6"/><stop offset=".75" stop-color="#dfe4e9"/><stop offset="1" stop-color="#8d96a0"/></linearGradient>
    <linearGradient id="qSub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f5530"/><stop offset="1" stop-color="#173320"/></linearGradient>
    <linearGradient id="qEpoxy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f46"/><stop offset=".1" stop-color="#1c2025"/><stop offset="1" stop-color="#0a0b0d"/></linearGradient>
    <linearGradient id="qDie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2f63"/><stop offset=".4" stop-color="#1d2c4a"/><stop offset=".7" stop-color="#4a2a55"/><stop offset="1" stop-color="#1a2236"/></linearGradient>
    <linearGradient id="qSheen" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#00E5FF" stop-opacity=".25"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".12"/><stop offset="1" stop-color="#FF00C8" stop-opacity=".2"/></linearGradient>
    <linearGradient id="qSlot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b1f24"/><stop offset=".5" stop-color="#2e343b"/><stop offset="1" stop-color="#15181c"/></linearGradient>
    <linearGradient id="qDimm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f5a33"/><stop offset="1" stop-color="#12361f"/></linearGradient>
    <linearGradient id="qHeat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a6370"/><stop offset=".5" stop-color="#2a3038"/><stop offset="1" stop-color="#3c444e"/></linearGradient>
    <linearGradient id="qGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".5" stop-color="#d4a33f"/><stop offset="1" stop-color="#9c7020"/></linearGradient>
    <linearGradient id="qSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f5"/><stop offset=".5" stop-color="#9aa3ad"/><stop offset="1" stop-color="#cfd6dd"/></linearGradient>
    <radialGradient id="qCapTop" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e3e8ee"/><stop offset=".7" stop-color="#8a939d"/><stop offset="1" stop-color="#525a63"/></radialGradient>
    <pattern id="qShield" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#b9c1c9"/><circle cx="5" cy="5" r="1.4" fill="#7b848e"/></pattern>
    <pattern id="qFin" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2a3139"/><rect width="8" height="3" fill="#56606c"/></pattern>
    <filter id="qGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="qShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".75"/></filter>
  </defs>`;

  /* ---------------------------------------------------------------- drawing kit */
  let BOX = { x: 0, y: 0, w: 1600, h: 880 }, SHAPE = '<rect width="1600" height="880"/>';
  const D = {
    board(x, y, w, h, fill) { BOX = { x, y, w, h }; SHAPE = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`; return `<g filter="url(#qShadow)">${R(x, y, w, h, `rx="14" fill="url(#${fill || 'qPcb'})" stroke="#2c5a44" stroke-width="2"`)}</g>${R(x, y, w, h, 'rx="14" fill="url(#qWeave)"')}` + [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="8" fill="#050607" stroke="#c9a24a" stroke-width="3"/>`).join(''); },
    chip(r, label, sub) { return BFX.chip3d(r, label, sub, r.w > 60) + '' || `<g filter="url(#qShadow)">${R(r.x, r.y, r.w, r.h, 'rx="3" fill="url(#qEpoxy)" stroke="#3b424a"')}</g><circle cx="${r.x + 7}" cy="${r.y + 7}" r="2.4" fill="#59616a"/>${label ? T(r.x + r.w / 2, r.y + r.h / 2 + (sub ? -2 : 4), label, Math.min(12, r.w / 6), '#d8dde2', 'text-anchor="middle"') : ''}${sub ? T(r.x + r.w / 2, r.y + r.h / 2 + 12, sub, 8.5, '#8a939c', 'text-anchor="middle"') : ''}`; },
    die(x, y, w, h) { let s = R(x, y, w, h, 'rx="2" fill="url(#qDie)"'); for (let i = 1; i < 4; i++) s += R(x + i * w / 4, y + 3, 1, h - 6, 'fill="#8a7a50" opacity=".35"') + R(x + 3, y + i * h / 4, w - 6, 1, 'fill="#6d6390" opacity=".35"'); return s + R(x, y, w, h, 'fill="url(#qSheen)"'); },
    cpuPkg(r, p, style) {
      const { x, y, w, h } = r; let s = '';
      if (style === 'socket') s += R(x - 14, y - 14, w + 28, h + 28, 'rx="6" fill="#20252b" stroke="#59626c" stroke-width="2"') + `<path d="M${x + w + 14} ${y + 10} h18 v${h - 20} h-18" fill="none" stroke="#b8c0c8" stroke-width="5"/>`;
      if (style === 'socket' || style === 'ihs') { s += `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="5" fill="url(#qSub)"')}</g>` + R(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, 'rx="8" fill="url(#qIhs)" stroke="#6f7882"'); }
      else if (style === 'bga') { s += `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="4" fill="url(#qSub)"')}</g>` + D.die(x + w * 0.22, y + h * 0.22, w * 0.56, h * 0.56); for (let i = 0; i < 6; i++) s += R(x + 8 + i * (w - 16) / 6, y + 6, 8, 5, 'fill="#b9a27a"') + R(x + 8 + i * (w - 16) / 6, y + h - 11, 8, 5, 'fill="#b9a27a"'); }
      else if (style === 'qfp') { const n = 12; for (let i = 0; i < n; i++) { const fx = x + 14 + i * (w - 28) / (n - 1), fy = y + 14 + i * (h - 28) / (n - 1); s += R(fx - 3, y - 14, 6, 15, 'fill="url(#qSilver)"') + R(fx - 3, y + h - 1, 6, 15, 'fill="url(#qSilver)"') + R(x - 14, fy - 3, 15, 6, 'fill="url(#qSilver)"') + R(x + w - 1, fy - 3, 15, 6, 'fill="url(#qSilver)"'); } s += `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="4" fill="url(#qEpoxy)"')}</g><circle cx="${x + 14}" cy="${y + 14}" r="5" fill="#14171b"/>`; }
      if (style !== 'bga') s += T(x + w / 2, y + h / 2 - 4, p.name, Math.min(16, w / 9), style === 'qfp' ? '#d8dde2' : '#2a2f36', 'text-anchor="middle" font-weight="700"') + T(x + w / 2, y + h / 2 + 14, (p.d.featureUm >= 1 ? p.d.featureUm + ' µm' : Math.round(p.d.featureUm * 1000) + ' nm') + ' · gen ' + p.gen, Math.min(11, w / 13), style === 'qfp' ? '#8a939c' : '#4a525c', 'text-anchor="middle"');
      return s;
    },
    dimm(x, y, w, h, filled, vert) {
      let s = R(x, y, w, h, 'rx="2" fill="url(#qSlot)" stroke="#0c0e10"') + (vert ? R(x - 2, y - 8, w + 4, 10, 'rx="2" fill="#e8ecef"') + R(x - 2, y + h - 2, w + 4, 10, 'rx="2" fill="#e8ecef"') : R(x - 8, y - 2, 10, h + 4, 'rx="2" fill="#e8ecef"') + R(x + w - 2, y - 2, 10, h + 4, 'rx="2" fill="#e8ecef"'));
      if (filled) { s += vert ? R(x + 2, y + 4, w - 4, h - 8, 'fill="url(#qDimm)"') : R(x + 4, y + 2, w - 8, h - 4, 'fill="url(#qDimm)"'); const n = 8; for (let i = 0; i < n; i++) s += vert ? R(x + 4, y + 14 + i * (h - 28) / n, w - 8, (h - 28) / n - 6, 'fill="#0d0f12"') : R(x + 14 + i * (w - 28) / n, y + 4, (w - 28) / n - 6, h - 8, 'fill="#0d0f12"'); }
      return s;
    },
    chokes(x, y, n, vert, step) { let s = ''; step = step || 34; for (let i = 0; i < n; i++) { const cx = vert ? x : x + i * step, cy = vert ? y + i * step : y; s += R(cx, cy, 28, 28, 'rx="3" fill="#3a3f45" stroke="#1d2024"') + T(cx + 14, cy + 18, 'R22', 8, '#9aa1a8', 'text-anchor="middle"') + R(vert ? cx + 32 : cx + 4, vert ? cy + 8 : cy + 32, vert ? 10 : 20, vert ? 12 : 9, 'fill="#101214"'); } return s; },
    heatsink(x, y, w, h) { return `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="4" fill="url(#qFin)" stroke="#6b7480"')}</g>`; },
    pcie(x, y, w, h, color) { return R(x, y, w, h, `rx="2" fill="${color || '#1c2025'}" stroke="#8f99a4" stroke-width="1.5"`) + R(x + w * 0.18, y + 3, 3, h - 6, 'fill="#05070a"') + R(x + 6, y + h / 2 - 1, w - 12, 2, 'fill="#c9a24a" opacity=".55"'); },
    m2(x, y, w, h, filled) { let s = R(x - 10, y - 2, 12, h + 4, 'fill="#1c2025"') + `<circle cx="${x + w + 8}" cy="${y + h / 2}" r="5" fill="url(#qSilver)"/>`; if (filled) s += `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="2" fill="#10161c" stroke="#2b343d"')}</g>` + R(x + 12, y + 4, w * 0.22, h - 8, 'fill="#1f2328"') + R(x + w * 0.4, y + 4, w * 0.2, h - 8, 'fill="#05070a"') + R(x + w * 0.66, y + 4, w * 0.2, h - 8, 'fill="#05070a"') + R(x + w * 0.4, y + 2, w * 0.46, 7, 'fill="#e8ecef" opacity=".8"'); return s; },
    atx(x, y, cols, rows, color) { let s = R(x, y, cols * 14 + 6, rows * 14 + 6, `rx="2" fill="${color || '#e9ecee'}" stroke="#8a939c"`); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += R(x + 5 + i * 14, y + 5 + j * 14, 8, 8, 'rx="1" fill="#2b2f33"'); return s; },
    cap(cx, cy, r) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3b2a6a" stroke="#14101f"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="url(#qCapTop)"/><path d="M${cx - r + 5} ${cy}h${2 * r - 10}M${cx} ${cy - r + 5}v${2 * r - 10}" stroke="#6b737c" stroke-width="1"/>`; },
    battery(cx, cy, r) { return `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#1c2025"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#qSilver)" stroke="#6b737c"/>` + T(cx, cy + 4, 'CR2032', 10, '#3a4048', 'text-anchor="middle"'); },
    ports(x, y, w, h, n) { let s = R(x, y, w, h, 'rx="3" fill="url(#qSilver)" stroke="#59616a"'); const kinds = [['#1f4fd1', 'USB'], ['#d12f2f', 'USB'], ['#2b2f33', 'LAN'], ['#2b2f33', 'HDMI'], ['#1a9b3f', 'AUD'], ['#1f4fd1', 'USB'], ['#2b2f33', 'DP'], ['#f2c12e', 'TB']]; for (let i = 0; i < n; i++) { const k = kinds[i % kinds.length], py = y + 8 + i * (h - 16) / n; s += R(x + 8, py, w - 16, (h - 16) / n - 6, `rx="2" fill="${k[0]}" stroke="#0a0c0e"`) + T(x + w / 2, py + ((h - 16) / n - 6) / 2 + 3, k[1], 8, '#fff', 'text-anchor="middle"'); } return s; },
    fan(cx, cy, r, speed) { let blades = ''; for (let i = 0; i < 7; i++) blades += `<path d="M0 0 Q${r * 0.35} ${-r * 0.2} ${r * 0.8} ${-r * 0.05} Q${r * 0.4} ${r * 0.25} 0 0" fill="#3d4550" stroke="#69737f" stroke-width="1" transform="rotate(${i * 51.4})"/>`;
      return `<g><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#0c0f13" stroke="#4b5560" stroke-width="3"/><g transform="translate(${cx} ${cy})"><g>${blades}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${speed || 1.2}s" repeatCount="indefinite"/></g><circle r="${r * 0.22}" fill="#1b1f24" stroke="#00E5FF" stroke-opacity=".6"/></g></g>`; },
    shield(x, y, w, h) { return `<g filter="url(#qShadow)">${R(x, y, w, h, 'rx="3" fill="url(#qShield)" stroke="#e3e7ea"')}</g>`; },
    led(cx, cy, c, dur) { return `<circle cx="${cx}" cy="${cy}" r="6" fill="${c}" filter="url(#qGlow)"><animate attributeName="opacity" values="1;.15;1" dur="${dur || 1.4}s" repeatCount="indefinite"/></circle>`; },
    header(x, y, n, vert) { let s = R(x, y, vert ? 16 : n * 14 + 2, vert ? n * 14 + 2 : 16, 'fill="#0c0e10"'); for (let i = 0; i < n; i++) s += vert ? R(x + 5, y + 5 + i * 14, 6, 6, 'fill="url(#qGold)"') : R(x + 5 + i * 14, y + 5, 6, 6, 'fill="url(#qGold)"'); return s; },
    fingers(x, y, w, h) { let s = ''; for (let px = x; px < x + w - 6; px += 9) s += R(px, y, 6, h, 'fill="url(#qGold)"'); return s; },
    crystal(x, y, w, h) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#qSilver)" stroke="#59616a"/>` + T(x + w / 2, y + h / 2 + 4, '16.000', 9, '#3a4048', 'text-anchor="middle"'); }
  };

  /* ---------------------------------------------------------------- board layouts per product type
   * each part: [id, kind, x, y, w, h]; each bus: [from, to, colour, label] */
  function layout(p) {
    const t = (SE.ptype(p.type) || {}).look || p.type, c = SE.pcfg(p), parts = [], bus = [], art = [];
    const add = (id, kind, x, y, w, h, draw) => parts.push({ id, kind, x, y, w, h, draw });
    if (t === 'pc' || t === 'work' || t === 'dc') {
      const dual = t === 'dc', fill = t === 'pc' ? 'qPcbBlack' : 'qPcb';
      art.push(D.board(dual ? 140 : 300, 30, dual ? 1320 : 1000, 810, fill));
      const sockets = dual ? [[440, 230], [960, 230]] : [[560, 200]];
      sockets.forEach((s, i) => add(i ? 'cpu2' : 'cpu', 'cpu', s[0], s[1], 200, 200, (r) => D.cpuPkg(r, p, 'socket')));
      // VRM above each socket: phases by power level
      sockets.forEach((s, i) => add(i ? 'vrm2' : 'vrm', 'vrm', s[0] - 30, 70, 260, 70, (r) => D.heatsink(r.x, r.y, r.w, 26) + D.chokes(r.x + 6, r.y + 34, Math.min(7, 3 + c.power * 1.5 | 0), false, 36)));
      // DIMMs
      const perSock = dual ? [2, 3, 4, 6][c.mem] : t === 'work' ? [2, 4, 6, 8][c.mem] / 2 : 2, slotsPer = dual ? 6 : t === 'work' ? 4 : 2;
      sockets.forEach((s, si) => { for (let k = 0; k < slotsPer * (dual ? 1 : 2); k++) { const side = dual ? (k < slotsPer / 2 ? -1 : 1) : (k < slotsPer ? 1 : 1); const x = dual ? (side < 0 ? s[0] - 50 - k * 24 : s[0] + 230 + (k - slotsPer / 2) * 24) : s[0] + 250 + k * 30; const filled = dual ? k < perSock : t === 'pc' ? k < [1, 2, 4, 4][c.mem] : k < [2, 4, 6, 8][c.mem]; if (!dual && k >= (t === 'pc' ? 4 : 8)) continue; add('dimm' + si + '_' + k, 'dimm', x, 70, 18, 540, (r) => D.dimm(r.x, r.y, r.w, r.h, filled, true)); } });
      if (t !== 'dc') { add('atx', 'atx', 1240, 260, 40, 180, (r) => D.atx(r.x, r.y, 2, 12)); add('eps', 'atx', 330, 50, 70, 40, (r) => D.atx(r.x, r.y, 4, 2, '#1c2025')); }
      else add('atx', 'atx', 1380, 60, 60, 110, (r) => D.atx(r.x, r.y, 3, 7, '#1c2025'));
      add('io', 'io', dual ? 150 : 245, 60, 80, 330, (r) => D.ports(r.x, r.y, r.w, r.h, 3 + c.io * 2));
      add('pcie1', 'pcie', dual ? 200 : 340, 520, 560, 28, (r) => D.pcie(r.x, r.y, r.w, r.h, '#2a2f36'));
      add('pcie2', 'pcie', dual ? 200 : 340, 650, 560, 28, (r) => D.pcie(r.x, r.y, r.w, r.h));
      if (dual) add('pcie3', 'pcie', 200, 760, 560, 28, (r) => D.pcie(r.x, r.y, r.w, r.h));
      for (let k = 0; k < (SE.CFG_KEYS[t].includes('store') ? Math.max(1, c.store) : 0); k++) add('nvme' + k, 'nvme', dual ? 820 + k * 0 : 380, dual ? 520 + k * 60 : 455 + k * 135 + (k > 0 ? 70 : 0) - (k > 0 ? 0 : 0), 300, 34, (r) => D.m2(r.x, r.y, r.w, r.h, k < c.store));
      add('pch', 'pch', dual ? 1180 : 960, dual ? 560 : 680, 120, 110, (r) => D.heatsink(r.x, r.y, r.w, r.h) + T(r.x + r.w / 2, r.y + r.h / 2 + 4, dual ? 'PCH' : 'CHIPSET', 12, '#cfd8e3', 'text-anchor="middle"'));
      add('bios', 'bios', dual ? 1120 : 1150, dual ? 720 : 610, 50, 30, (r) => D.chip(r, 'BIOS'));
      add('cmos', 'cmos', dual ? 1060 : 1180, 740, 70, 70, (r) => D.battery(r.x + 35, r.y + 35, 28));
      if (dual) { add('bmc', 'bmc', 1300, 360, 90, 70, (r) => D.chip(r, 'BMC', 'AST2600')); add('nic', 'nic', 1080, 780, 300, 40, (r) => R(r.x, r.y, r.w, r.h, 'rx="3" fill="#1a2a1f" stroke="#c9a24a"') + T(r.x + r.w / 2, r.y + 25, 'OCP 3.0 NIC', 12, '#cfd8e3', 'text-anchor="middle"')); }
      else add('sata', 'sata', 1250, 600, 60, 150, (r) => [0, 1, 2, 3].map(i => R(r.x, r.y + i * 38, r.w, 28, 'rx="3" fill="#1c2025" stroke="#c94a3a"')).join(''));
      add('fan', 'fan', dual ? 1300 : 1100, dual ? 150 : 90, 140, 140, (r) => D.fan(r.x + 70, r.y + 70, 52 + c.cool * 4, 1.6 - c.cool * 0.3));
      art.push([...Array(14)].map((_, i) => D.cap(sockets[0][0] - 40 + (i % 7) * 46, i < 7 ? 172 : 440, 11)).join(''));
      bus.push(['cpu', 'dimm0_0', 'm', 'memory'], ['cpu', 'pcie1', 'c', 'PCIe x16'], ['cpu', 'pch', 'c', 'DMI'], ['pch', 'io', 'a', 'USB'], ['vrm', 'cpu', 'g', 'power'], ['atx', 'vrm', 'g', '12 V'], ['bios', 'pch', 'm', 'SPI']);
      if (parts.some(x => x.id === 'nvme0')) bus.push(['cpu', 'nvme0', 'a', 'NVMe']);
      if (dual) bus.push(['cpu', 'cpu2', 'c', 'socket link'], ['cpu2', 'dimm1_5', 'm', 'memory'], ['bmc', 'nic', 'a', 'mgmt']);
    } else if (t === 'laptop') {
      BOX = { x: 200, y: 140, w: 1200, h: 620 }; SHAPE = '<path d="M200 140 H1400 V700 H1060 V760 H560 V700 H200 Z"/>';
      art.push(`<g filter="url(#qShadow)"><path d="M200 140 H1400 V700 H1060 V760 H560 V700 H200 Z" fill="url(#qPcb)" stroke="#2c5a44" stroke-width="2"/></g><path d="M200 140 H1400 V700 H1060 V760 H560 V700 H200 Z" fill="url(#qWeave)"/>`);
      add('cpu', 'cpu', 560, 300, 180, 180, (r) => D.cpuPkg(r, p, 'bga'));
      add('fan', 'fan', 250, 280, 220, 220, (r) => `<path d="M${r.x + 200} ${r.y + 110} H560" stroke="#c87a3a" stroke-width="18" stroke-linecap="round" opacity=".85"/>` + D.fan(r.x + 110, r.y + 110, 80 + c.cool * 3, 1.4 - c.cool * 0.25));
      for (let k = 0; k < 2; k++) add('mem' + k, 'sodimm', 800, 200 + k * 90, 360, 60, (r) => c.mem >= 2 ? [0, 1, 2, 3].map(i => D.chip({ x: r.x + 10 + i * 88, y: r.y + 6, w: 76, h: 48 }, 'LPDDR')).join('') : D.dimm(r.x, r.y, r.w, r.h, k < c.mem + 1, false));
      add('vrm', 'vrm', 560, 510, 200, 70, (r) => D.chokes(r.x, r.y, 2 + c.power, false, 40));
      for (let k = 0; k < Math.max(1, c.store); k++) add('nvme' + k, 'nvme', 820 + k * 0, 440 + k * 70, 320, 36, (r) => D.m2(r.x, r.y, r.w, r.h, k < c.store));
      add('io', 'io', 205, 160, 60, 110, (r) => D.ports(r.x, r.y, r.w, r.h, 2 + c.io));
      add('usb', 'usb', 1330, 200, 60, 120, (r) => D.ports(r.x, r.y, r.w, r.h, 1 + c.io));
      add('bat', 'bat', 620, 700, 140, 40, (r) => D.atx(r.x, r.y, 9, 2, '#1c2025'));
      add('pch', 'pch', 1200, 560, 120, 90, (r) => D.chip(r, 'EC / PCH'));
      bus.push(['cpu', 'mem0', 'm', 'memory'], ['cpu', 'nvme0', 'a', 'NVMe'], ['vrm', 'cpu', 'g', 'power'], ['cpu', 'usb', 'a', 'USB-C'], ['cpu', 'pch', 'c', 'eSPI'], ['bat', 'vrm', 'g', 'battery']);
    } else if (t === 'gpu') {
      art.push(D.board(60, 170, 1480, 520, 'qPcbBlack'), R(20, 160, 46, 560, 'rx="4" fill="url(#qSilver)" stroke="#59616a"'));
      add('cpu', 'cpu', 630, 290, 280, 270, (r) => D.cpuPkg(r, p, 'bga'));
      const n = [4, 6, 8, 12][c.mem], pos = [[590, 196], [727, 196], [864, 196], [590, 584], [727, 584], [864, 584], [520, 330], [944, 330], [520, 440], [944, 440], [453, 196], [1001, 196]];
      for (let k = 0; k < n; k++) add('gddr' + k, 'gddr', pos[k][0], pos[k][1], 86, 66, (r) => D.chip(r, 'GDDR', '16 Gb'));
      add('vrm', 'vrm', 1110, 230, 400, 300, (r) => { const ph = 6 + c.power * 3, per = Math.ceil(ph / 2); return D.heatsink(r.x - 6, r.y - 6, r.w, 28) + D.chokes(r.x, r.y + 34, per, false, 380 / per) + D.chokes(r.x, r.y + 150, ph - per, false, 380 / per) + [...Array(per)].map((_, i) => D.cap(r.x + 14 + i * 380 / per, r.y + 250, 10)).join(''); });
      add('atx', 'atx', 1380, 180, 110, 40, (r) => D.atx(r.x, r.y, 6, 2, '#1c2025'));
      add('disp', 'disp', 24, 220, 38, 440, (r) => [...Array(1 + c.io)].map((_, i) => R(r.x + 6, r.y + 10 + i * 104, 26, 84, 'rx="3" fill="#0a0c0e" stroke="#c9a24a"')).join(''));
      add('edge', 'edge', 300, 690, 700, 30, (r) => D.fingers(r.x, r.y, r.w, r.h));
      add('fan', 'fan', 1150, 560, 120, 120, (r) => D.fan(r.x + 60, r.y + 60, 40 + c.cool * 4, 1.3 - c.cool * 0.25));
      bus.push(['cpu', 'gddr0', 'm', 'GDDR'], ['cpu', 'gddr3', 'm', 'GDDR'], ['cpu', 'edge', 'c', 'PCIe x16'], ['cpu', 'disp', 'a', 'display'], ['vrm', 'cpu', 'g', 'power'], ['atx', 'vrm', 'g', '12 V']);
    } else if (t === 'tpu') {
      art.push(D.board(150, 120, 1300, 640));
      add('cpu', 'cpu', 650, 330, 300, 220, (r) => R(r.x - 130, r.y - 40, r.w + 260, r.h + 80, 'rx="6" fill="#2a3038" stroke="#9aa6b6"') + D.cpuPkg(r, p, 'bga'));
      const hb = [2, 4, 6, 8][c.mem]; for (let k = 0; k < hb; k++) add('hbm' + k, 'hbm', k % 2 ? 960 : 530, 300 + Math.floor(k / 2) * 72, 110, 60, (r) => R(r.x, r.y, r.w, r.h, 'rx="3" fill="url(#qHeat)" stroke="#aab4c2"') + [1, 2, 3, 4, 5].map(i => R(r.x, r.y + r.h - i * 6, r.w, 1, 'fill="#dfe5ec" opacity=".35"')).join('') + T(r.x + r.w / 2, r.y + 24, 'HBM', 11, '#e6ecf3', 'text-anchor="middle"'));
      add('vrm', 'vrm', 200, 200, 260, 480, (r) => { let s = ''; const ph = 6 + c.power * 3; for (let i = 0; i < ph; i++) s += D.chokes(r.x + (i % 3) * 84, r.y + Math.floor(i / 3) * 70, 1, false); return s; });
      add('ici', 'ici', 480, 140, 640, 50, (r) => [...Array(1 + c.io)].map((_, i) => R(r.x + i * 100, r.y, 84, 40, 'rx="3" fill="#0a0c0e" stroke="#00E5FF"')).join(''));
      add('edge', 'edge', 480, 690, 640, 50, (r) => D.atx(r.x, r.y, 22, 2, '#1c2025') + D.atx(r.x + 330, r.y, 22, 2, '#1c2025'));
      add('atx', 'atx', 1300, 160, 110, 50, (r) => D.atx(r.x, r.y, 6, 2, '#1c2025'));
      add('fan', 'fan', 1170, 470, 220, 220, (r) => c.cool >= 2 ? `<path d="M${r.x + 20} ${r.y + 110} H${r.x + 200}" stroke="#2a8cff" stroke-width="16" stroke-linecap="round"/><path d="M${r.x + 20} ${r.y + 150} H${r.x + 200}" stroke="#ff4a3a" stroke-width="16" stroke-linecap="round"/>` + T(r.x + 110, r.y + 70, 'LIQUID LOOP', 12, '#cfd8e3', 'text-anchor="middle"') : D.fan(r.x + 110, r.y + 110, 80, 1.1));
      bus.push(['cpu', 'hbm0', 'm', 'HBM'], ['cpu', 'ici', 'c', 'chip-to-chip'], ['cpu', 'edge', 'a', 'host PCIe'], ['vrm', 'cpu', 'g', 'power'], ['atx', 'vrm', 'g', '54 V']);
    } else if (t === 'phone') {
      BOX = { x: 560, y: 40, w: 480, h: 790 }; SHAPE = '<path d="M560 40 H1040 V500 H960 V830 H640 V500 H560 Z"/>';
      art.push(`<g filter="url(#qShadow)"><path d="M560 40 H1040 V500 H960 V830 H640 V500 H560 Z" fill="url(#qPcb)" stroke="#2c5a44" stroke-width="2"/></g><path d="M560 40 H1040 V500 H960 V830 H640 V500 H560 Z" fill="url(#qWeave)"/>`);
      add('cpu', 'cpu', 700, 180, 180, 180, (r) => D.cpuPkg(r, p, 'bga'));
      add('mem', 'sodimm', 700, 375, 180, 60, (r) => D.chip(r, 'LPDDR', SE.cfgLabel(p, 'mem', c.mem)));
      add('ufs', 'ufs', 700, 450, 180, 50, (r) => D.chip(r, 'UFS', SE.cfgLabel(p, 'store', c.store)));
      add('pmic', 'pmic', 590, 70, 150, 80, (r) => D.chip(r, 'PMIC'));
      add('cam', 'cam', 900, 60, 110, 100, (r) => R(r.x, r.y, 50, 90, 'rx="3" fill="#1c2025" stroke="#c9a24a"') + R(r.x + 60, r.y, 50, 90, 'rx="3" fill="#1c2025" stroke="#c9a24a"'));
      add('modem', 'modem', 900, 200, 120, 140, (r) => D.shield(r.x, r.y, r.w, r.h));
      add('rf', 'rf', 900, 360, 120, 120, (r) => D.shield(r.x, r.y, r.w, r.h));
      add('bat', 'bat', 660, 720, 120, 50, (r) => D.atx(r.x, r.y, 7, 2, '#1c2025'));
      add('usb', 'usb', 840, 780, 100, 45, (r) => R(r.x, r.y, r.w, r.h, 'rx="14" fill="url(#qSilver)" stroke="#59616a"') + R(r.x + 18, r.y + 15, r.w - 36, 14, 'rx="7" fill="#0a0c0e"'));
      add('io', 'io', 660, 560, 280, 120, (r) => D.shield(r.x, r.y, r.w, r.h) + T(r.x + r.w / 2, r.y + r.h / 2, 'Wi-Fi · BT', 12, '#3a4048', 'text-anchor="middle"'));
      bus.push(['cpu', 'mem', 'm', 'LPDDR'], ['cpu', 'ufs', 'a', 'UFS'], ['cpu', 'modem', 'c', 'modem link'], ['modem', 'rf', 'c', 'RF'], ['pmic', 'cpu', 'g', 'power'], ['cam', 'cpu', 'c', 'MIPI camera'], ['bat', 'pmic', 'g', 'battery'], ['cpu', 'usb', 'a', 'USB']);
    } else {   // mcu dev board
      art.push(D.board(300, 150, 1000, 570, 'qPcbBlue'));
      add('cpu', 'cpu', 680, 350, 170, 170, (r) => D.cpuPkg(r, p, 'qfp'));
      add('crystal', 'crystal', 920, 410, 90, 40, (r) => D.crystal(r.x, r.y, r.w, r.h));
      add('usb', 'usb', 250, 220, 120, 90, (r) => R(r.x, r.y, r.w, r.h, 'rx="4" fill="url(#qSilver)" stroke="#59616a"') + R(r.x + 20, r.y + 25, r.w - 30, 40, 'fill="#1c2025"'));
      add('reg', 'reg', 360, 560, 90, 60, (r) => D.chip(r, 'REG', SE.cfgLabel(p, 'power', c.power).split(' ')[0]));
      add('header', 'header', 520, 165, 700, 20, (r) => D.header(r.x, r.y, 26 + c.io * 4 > 48 ? 48 : 26 + c.io * 4));
      add('header2', 'header', 520, 680, 700, 20, (r) => D.header(r.x, r.y, 30));
      add('led', 'led', 1080, 280, 140, 40, (r) => D.led(r.x + 20, r.y + 20, '#B6FF00', 1) + D.led(r.x + 60, r.y + 20, '#FF3B3B', 2.2) + D.led(r.x + 100, r.y + 20, '#FFC940', 0.6));
      add('btn', 'btn', 420, 240, 60, 60, (r) => R(r.x, r.y, r.w, r.h, 'rx="6" fill="url(#qSilver)"') + `<circle cx="${r.x + 30}" cy="${r.y + 30}" r="16" fill="#c93a3a"/>`);
      add('mem', 'sodimm', 920, 480, 140, 60, (r) => D.chip(r, 'SRAM', SE.cfgLabel(p, 'mem', c.mem)));
      if (c.io >= 3) add('io', 'io', 1180, 420, 100, 120, (r) => R(r.x, r.y, r.w, r.h, 'rx="4" fill="url(#qSilver)"') + R(r.x + 15, r.y + 20, r.w - 30, r.h - 40, 'fill="#1c2025"') + T(r.x + r.w / 2, r.y + r.h - 6, 'ETH', 10, '#3a4048', 'text-anchor="middle"'));
      bus.push(['cpu', 'header', 'a', 'GPIO'], ['cpu', 'usb', 'a', 'USB'], ['crystal', 'cpu', 'g', 'clock'], ['reg', 'cpu', 'g', '3.3 V'], ['cpu', 'mem', 'm', 'data'], ['cpu', 'led', 'a', 'GPIO']);
    }
    return { parts, bus, art };
  }

  /* ---------------------------------------------------------------- render */
  const center = (q) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 });
  function busPath(a, b) { const A = center(a), B = center(b); return BFX.chamfer(A.x, A.y, B.x, B.y); }
  function render(p) {
    const t = SE.ptype(p.type), L = layout(p), sel = BOARD.sel, sales = p.hist[p.hist.length - 1] || {}, live = (sales.units || 0) > 0;
    let g = `<rect x="-400" y="-300" width="2400" height="1500" fill="#030506"/>` + L.art.join('');
    const seed = BFX.hash(p.type + p.id);
    g += BFX.surface('pb', SHAPE) + '<g clip-path="url(#clip_pb)">' + BFX.routing(L.parts, BOX, seed) + BFX.passives(L.parts, BOX, seed, p.type === 'phone' ? 140 : 230) + '</g>' + BFX.silk(L.parts);
    g += BFX.label(BOX.x + 34, BOX.y + BOX.h - 28, (p.name + ' · REV ' + String.fromCharCode(64 + Math.min(26, p.gen)) + ' · ' + SE.S.company).toUpperCase(), 13);
    // copper traces under the parts
    L.bus.forEach(b => { const A = L.parts.find(q => q.id === b[0]), B = L.parts.find(q => q.id === b[1]); if (!A || !B) return; const A2 = center(A), B2 = center(B); g += BFX.bundle(A2.x, A2.y, B2.x, B2.y, 7, '#c08040', 0.35) + BFX.bundle(A2.x, A2.y, B2.x, B2.y, 1, COL[b[2]], 0.7); });
    // parts
    L.parts.forEach(q => {
      const info = P[q.kind] || P.cpu, hid = 'q_' + q.id + ':' + p.id, on = sel === hid, col = COL[info[1]];
      g += `<g class="hot${on ? ' sel' : ''}" data-id="${hid}" data-tip="${esc(info[0] + ': ' + info[2])}">${q.draw(q)}<rect class="hl" x="${q.x - 6}" y="${q.y - 6}" width="${q.w + 12}" height="${q.h + 12}" rx="8"/>${on ? R(q.x - 6, q.y - 6, q.w + 12, q.h + 12, `rx="8" fill="${col}" opacity=".12"`) : ''}</g>`;
    });
    // moving data signals
    if (BOARD.signals !== false) {
      let sig = '';
      L.bus.forEach((b, i) => { const A = L.parts.find(q => q.id === b[0]), B = L.parts.find(q => q.id === b[1]); if (!A || !B) return; const d = busPath(A, B), dur = (live ? 1.6 : 3.2) + (i % 3) * 0.4, c = COL[b[2]];
        for (let k = 0; k < 3; k++) sig += `<circle r="5" fill="${c}" filter="url(#qGlow)"><animateMotion dur="${dur}s" begin="${(k * dur / 3 + i * 0.17).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`;
        if (b[2] !== 'g') sig += `<circle r="3.5" fill="#fff" opacity=".8"><animateMotion dur="${dur}s" begin="${(dur / 2 + i * 0.1).toFixed(2)}s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path="${d}"/></circle>`;
        const A2 = center(A), B2 = center(B), L1 = Math.abs(B2.x - A2.x), L2 = Math.abs(B2.y - A2.y), dd = 0.68 * (L1 + L2), lp = dd < L1 ? { x: A2.x + Math.sign(B2.x - A2.x) * dd, y: A2.y - 9, a: 'middle' } : { x: B2.x + 9, y: A2.y + Math.sign(B2.y - A2.y) * (dd - L1), a: 'start' }; sig += '<rect x="' + (lp.a === 'middle' ? lp.x - b[3].length * 3.6 - 4 : lp.x - 3) + '" y="' + (lp.y - 11) + '" width="' + (b[3].length * 7.2 + 8) + '" height="15" rx="3" fill="#030506" opacity=".75"/>' + T(lp.x, lp.y, b[3], 11, c, 'text-anchor="' + lp.a + '"'); });
      g += `<g style="pointer-events:none">${sig}</g>`;
    }
    g += T(40, 22, t.icon + ' ' + p.name + ' · ' + t.name + ' board', 22, '#B6FF00', 'font-family="Orbitron" filter="url(#qGlow)"');
    g += T(800, 862, 'Gen ' + p.gen + ' · score ' + num(p.d.score) + ' · ' + num(sales.units || 0) + ' sold last month · ' + pct(p.share || 0, 1) + ' share · click any part to see it, its signals and upgrades', 14, '#8a98a8', 'text-anchor="middle"');
    if (U.addonSvg) g += U.addonSvg(p);
    g += BFX.light();
    return DEFS + BFX.DEFS + `<g id="cam" transform="translate(${BOARD.view.tx} ${BOARD.view.ty}) scale(${BOARD.view.k})">${g}</g>`;
  }
  U.renderProdBoard = render;

  // board draw: product boards in 'prod' mode unless the die view is chosen
  const draw = BOARD.draw; let last = '';
  BOARD.draw = function (force) {
    const p = BOARD.mode === 'prod' && U.prodView === 'board' && U.design !== 'main' && SE.S && SE.prods().find(x => x.id === U.design);
    if (!p) { last = ''; return draw.call(BOARD, force); }
    const sig = p.id + '|' + p.gen + '|' + JSON.stringify(SE.pcfg(p)) + '|' + BOARD.sel + '|' + p.hist.length + '|' + BOARD.signals;
    if (!force && sig === last) return; last = sig;
    BOARD.svg.setAttribute('viewBox', U.addonView ? U.addonView(p) : '0 0 1600 880'); BOARD.svg.innerHTML = render(p);
  };

  /* ---------------------------------------------------------------- right panel for a board part */
  const baseCard = U.extraCard;
  U.extraCard = function (id) {
    if (!id || !id.startsWith('q_')) return baseCard ? baseCard(id) : '';
    const [qid, pid] = id.slice(2).split(':'), p = SE.prods().find(x => x.id === pid); if (!p) return '';
    const L = layout(p), q = L.parts.find(x => x.id === qid); if (!q) return '';
    const info = P[q.kind] || P.cpu, t = SE.ptype(p.type), key = CFG_OF[q.kind], c = SE.pcfg(p), col = { c: 'c', m: 'm', a: 'a', g: 'g' }[info[1]];
    const photo = q.kind === 'cpu' ? (U.PROD_PHOTO[p.type] || ['img/ic.jpg', ''])[0] : info[4] || 'img/ic.jpg';
    const buses = L.bus.filter(b => b[0] === qid || b[1] === qid).map(b => { const o = L.parts.find(x => x.id === (b[0] === qid ? b[1] : b[0])); return `<div><span class="${b[2]}">●</span> <b>${esc(b[3])}</b> ${b[0] === qid ? '→' : '←'} ${esc((P[o.kind] || P.cpu)[0])}</div>`; }).join('');
    let up = '';
    if (key && (SE.CFG_KEYS[p.type] || []).includes(key)) {
      up = `<div class="sec"><h4>Customize: ${esc(SE.CFG_TITLE[key])}</h4>${[0, 1, 2, 3].map(l => `<div class="ri ${l === c[key] ? 'cur' : ''}"><span>${l === c[key] ? '● ' : ''}${esc(SE.cfgLabel(p, key, l))}</span>${l === c[key] ? '<small class="a">installed</small>' : `<button class="btn sm ${l > c[key] ? 'acid' : ''}" data-act="cfgSet" data-id="${p.id}" data-k="${key}" data-v="${l}" ${l > c[key] && SE.S.cash < SE.cfgCost(p, l) ? 'disabled' : ''}>${l > c[key] ? fm(SE.cfgCost(p, l)) : 'Downgrade'}</button>`}</div>`).join('')}
        <div class="muted" style="font-size:11.5px;margin-top:4px">Better parts raise the product's appeal (and its rating) but add about 3% to the unit cost per level. The board picture changes with your choice.</div></div>`;
    }
    const prodSec = q.kind === 'cpu' ? `<div class="sec"><h4>${esc(p.name)}</h4><table class="kv"><tr><td>Score</td><td class="c">${num(p.d.score)}</td></tr><tr><td>Transistors</td><td>${num(p.d.transistors)}</td></tr><tr><td>Cores</td><td>${p.d.cores}</td></tr><tr><td>Price / unit cost</td><td>${fm(p.price)} / ${fm(SE.prodUnitCost(p))}</td></tr><tr><td>Board appeal bonus</td><td class="a">+${Math.round((SE.cfgAppeal(p) - 1) * 100)}%</td></tr></table>
      <div class="row-btns" style="margin-top:6px"><button class="btn sm cyan" data-act="prodView" data-v="die">🔬 Look inside: die</button><button class="btn sm" data-act="opsSel" data-id="f_prod:${p.id}">🏆 Ratings & rivals</button></div></div>` : '';
    return `<div class="side-h"><h3 class="${col}">${esc(info[0])}</h3><button class="btn sm" data-act="deselect">✕</button></div>
      <figure class="hero ${col}"><img src="${photo}" alt=""><figcaption>Real photo · Wikimedia Commons (see Roadmap → Credits)</figcaption></figure>
      <div class="sec"><span class="tag syn">${esc(t.icon + ' ' + p.name)}</span> <span class="tag est">${esc(t.name)} board</span></div>
      <div class="sec"><h4>1 · What it is</h4>${esc(info[2])}</div>
      <div class="sec"><h4>Signals: input → process → output</h4><div class="formula">${esc(info[3])}</div>${buses ? `<div style="margin-top:6px;font-size:12px">${buses}</div>` : ''}</div>
      ${prodSec}${up}`;
  };
  Object.assign(U.ACT, {
    cfgSet: (el) => { const why = SE.cfgSet(el.dataset.id, el.dataset.k, +el.dataset.v); if (why) H.toast(why, 'bad'); else H.toast('Board updated.', 'good'); U.refresh(true); },
    prodView: (el) => { U.prodView = el.dataset.v; U.sel = null; BOARD.sel = null; U.setBoardMode('prod'); U.boardLabels && U.boardLabels(); U.side(); }
  });
})();
/* Board / Die toggle in the board toolbar (only shown for product designs) */
(function () {
  const U = window.UI;
  function labels() {
    const seg = document.getElementById('boardMode'); if (!seg) return;
    let die = seg.querySelector('[data-bm="die"]');
    if (!die) { die = document.createElement('button'); die.dataset.bm = 'die'; die.textContent = '🔬 Die'; seg.insertBefore(die, seg.children[1]); }
    const prod = U.design !== 'main' && SE.S && SE.prods().some(x => x.id === U.design);
    die.style.display = prod ? '' : 'none';
    const rb = seg.querySelector('[data-bm="render"]'); if (rb && prod && rb.textContent !== '🧩 Board') rb.textContent = '🧩 Board';
    if (BOARD.mode === 'prod') { rb && rb.classList.toggle('on', U.prodView !== 'die'); die.classList.toggle('on', U.prodView === 'die'); } else die.classList.remove('on');
  }
  U.boardLabels = labels;
  const baseClick = U.boardModeClick;
  U.boardModeClick = function (m) {
    if (m === 'die') { U.prodView = 'die'; U.sel = null; BOARD.sel = null; U.setBoardMode('prod'); U.side(); labels(); return; }
    if (m === 'render') U.prodView = 'board';
    baseClick(m); labels();
  };
  const baseShow = U.showDesign; U.showDesign = function (id) { U.prodView = 'board'; baseShow(id); labels(); };
  setInterval(labels, 1000);
})();
