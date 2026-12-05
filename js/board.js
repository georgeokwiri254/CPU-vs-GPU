/* ============================================================================
 * SILICON EMPIRE - motherboard renderer (SVG)
 *  BOARD.render()     the player's 1971 logic board, drawn from SE.S.board / SE.S.cpu
 *  BOARD.renderModern() the locked 2026 preview board
 *  BOARD.cut(id)      small cutaway diagrams for the inspector
 * Hotspots are <g class="hot" data-id=".."> groups; ui.js handles the clicks.
 * ==========================================================================*/
window.BOARD = (function () {
  const B = { view: { k: 1, tx: 0, ty: 0 }, signals: true, mode: 'render', sel: null };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------------------------------------------------------- layout */
  const L = {
    cpu: { x: 660, y: 150, w: 280, h: 150 },
    rom: (i) => ({ x: 100 + (i % 4) * 130, y: i < 4 ? 130 : 262, w: 104, h: 58 }),
    ram: (i) => ({ x: 1000 + (i % 2) * 140, y: i < 2 ? 130 : 262, w: 104, h: 58 }),
    io: (i) => ({ x: 1000 + i * 140, y: 430, w: 104, h: 58 }),
    busY: 372
  };

  const DEFS = `<defs>
    <radialGradient id="pcb" cx="45%" cy="40%" r="75%"><stop offset="0" stop-color="#0b1c17"/><stop offset=".6" stop-color="#06120e"/><stop offset="1" stop-color="#030806"/></radialGradient>
    <pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#0f2a22" stroke-width=".6" opacity=".5"/></pattern>
    <linearGradient id="ceramic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f2ee"/><stop offset=".55" stop-color="#d9dbd6"/><stop offset="1" stop-color="#a9aca6"/></linearGradient>
    <linearGradient id="goldlid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe39a"/><stop offset=".35" stop-color="#d7a646"/><stop offset=".7" stop-color="#f2cf73"/><stop offset="1" stop-color="#a87420"/></linearGradient>
    <linearGradient id="epoxy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34383d"/><stop offset=".12" stop-color="#1b1e22"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
    <linearGradient id="leg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9da3ab"/><stop offset=".5" stop-color="#eef1f4"/><stop offset="1" stop-color="#8c929a"/></linearGradient>
    <linearGradient id="goldleg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9862c"/><stop offset=".5" stop-color="#ffe39a"/><stop offset="1" stop-color="#a8761f"/></linearGradient>
    <linearGradient id="can" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#9aa2ab"/><stop offset="1" stop-color="#5d646c"/></linearGradient>
    <radialGradient id="capTop" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#cfd6de"/><stop offset=".7" stop-color="#7f8892"/><stop offset="1" stop-color="#4a525b"/></radialGradient>
    <linearGradient id="axial" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe2f0"/><stop offset=".5" stop-color="#3d9db5"/><stop offset="1" stop-color="#1d5868"/></linearGradient>
    <linearGradient id="resist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9b0"/><stop offset=".6" stop-color="#c99f6a"/><stop offset="1" stop-color="#8d6a3f"/></linearGradient>
    <linearGradient id="heat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4250"/><stop offset=".5" stop-color="#1a1f27"/><stop offset="1" stop-color="#0c0f13"/></linearGradient>
    <linearGradient id="ihs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7ebef"/><stop offset=".45" stop-color="#9aa3ad"/><stop offset="1" stop-color="#d4d9de"/></linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".75"/></filter>
  </defs>`;

  /* ---------------------------------------------------------------- parts */
  function legs(x, y, w, h, n, grad) {
    let s = '', step = (w - 16) / (n - 1);
    for (let i = 0; i < n; i++) { const lx = x + 8 + i * step - 3.5; s += `<rect x="${lx}" y="${y - 11}" width="7" height="13" rx="1" fill="url(#${grad})"/><rect x="${lx}" y="${y + h - 2}" width="7" height="13" rx="1" fill="url(#${grad})"/>`; }
    return s;
  }
  function dip(r, label, sub, kind) {
    const { x, y, w, h } = r, n = kind === 'cpu' ? 8 : 8;
    if (kind === 'cpu') return `<g filter="url(#shadow)">${legs(x, y, w, h, n, 'goldleg')}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#ceramic)"/>
      <path d="M${x + 18} ${y + 10} q30 40 0 ${h - 20}" stroke="#c9ccc6" stroke-width="10" fill="none" opacity=".55"/>
      <rect x="${x + 42}" y="${y + 20}" width="${w - 84}" height="${h - 40}" rx="9" fill="url(#goldlid)" stroke="#8a5d14" stroke-width="1.5"/>
      <rect x="${x + 48}" y="${y + 26}" width="${w - 96}" height="${h - 52}" rx="7" fill="none" stroke="#fff3c8" stroke-opacity=".35"/>
      <circle cx="${x + 16}" cy="${y + h - 16}" r="5" fill="#c79a3a"/>
      <text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="30" font-weight="600" fill="#3b2a08" opacity=".85">${esc(label)}</text>
      <text x="${x + w / 2}" y="${y + h / 2 + 24}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="#3b2a08" opacity=".7">${esc(sub)}</text></g>`;
    return `<g filter="url(#shadow)">${legs(x, y, w, h, n, 'leg')}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#epoxy)"/>
      <path d="M${x} ${y + h / 2 - 7} a7 7 0 0 1 0 14" fill="#050607"/>
      <circle cx="${x + 13}" cy="${y + h - 12}" r="3.2" fill="#4a4f55"/>
      <rect x="${x + 22}" y="${y + 13}" width="7" height="7" fill="#9aa1a8" opacity=".7"/>
      <text x="${x + w / 2 + 6}" y="${y + 26}" text-anchor="middle" font-family="JetBrains Mono" font-size="14" fill="#d8dde2" opacity=".85">${esc(label)}</text>
      <text x="${x + w / 2 + 6}" y="${y + 44}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="#aeb5bc" opacity=".7">${esc(sub)}</text></g>`;
  }
  function socket(r, label, locked) {
    const { x, y, w, h } = r; let holes = '';
    if (!locked) for (let i = 0; i < 8; i++) { const hx = x + 8 + i * (w - 16) / 7; holes += `<circle cx="${hx}" cy="${y - 4}" r="3" fill="#000" stroke="#7d6a3a"/><circle cx="${hx}" cy="${y + h + 4}" r="3" fill="#000" stroke="#7d6a3a"/>`; }
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${locked ? 'none' : 'rgba(0,0,0,.45)'}" stroke="${locked ? '#24312c' : '#3c4a44'}" stroke-dasharray="${locked ? '4 5' : '6 4'}"/>${holes}
      <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="11" font-family="Inter" fill="${locked ? '#33433d' : '#6f817a'}">${locked ? '🔒 ' : ''}${esc(label)}</text>`;
  }
  const hot = (id, i, inner, box, cls) => `<g class="hot ${cls || ''}${B.sel === id ? ' sel' : ''}" data-id="${id}"${i != null ? ` data-i="${i}"` : ''}>${inner}<rect class="hl" x="${box.x - 8}" y="${box.y - 16}" width="${box.w + 16}" height="${box.h + 32}" rx="9"/></g>`;
  const silk = (x, y, t, size, anchor, fill) => `<text x="${x}" y="${y}" font-family="Inter" font-weight="600" font-size="${size || 12}" fill="${fill || 'rgba(214,232,226,.62)'}" text-anchor="${anchor || 'start'}" letter-spacing=".04em">${esc(t)}</text>`;

  /* ---------------------------------------------------------------- 1971 board */
  B.sig = () => { const S = SE.S; return [S.board.rom, S.board.romMax, S.board.ram, S.board.ramMax, S.board.io, S.board.psu, S.board.crystalKHz, S.cpu.rev, S.cpu.bits, (S.research.clkgen || {}).state, B.sel, B.signals, SE.S.company].join('|'); };
  B.render = function () {
    const S = SE.S, b = S.board, c = S.cpu, by = L.busY;
    let g = '';
    // board outline with edge-connector tab
    g += `<path d="M40 30 H1560 V780 H1430 V862 H835 V810 H795 V862 H170 V780 H40 Z" fill="url(#pcb)" stroke="#1d3a30" stroke-width="2"/>`;
    g += `<path d="M40 30 H1560 V780 H1430 V862 H835 V810 H795 V862 H170 V780 H40 Z" fill="url(#weave)" opacity=".7"/>`;
    g += `<path d="M42 32 H1558 V778" fill="none" stroke="rgba(0,229,255,.35)" stroke-width="1.5"/>`;
    [[62, 52], [1538, 52], [62, 758], [1538, 758]].forEach(([x, y]) => g += `<circle cx="${x}" cy="${y}" r="11" fill="#000" stroke="#c7a24d" stroke-width="3"/>`);
    g += silk(92, 80, (S.company || '').toUpperCase() + '  ·  ' + c.name + ' MAIN LOGIC BOARD  ·  REV ' + c.rev, 14, 'start', 'rgba(220,240,235,.75)');
    g += silk(1530, 80, 'MADE ' + SE.year(), 12, 'end');
    // power rails (thick gold)
    g += `<path d="M70 560 H1530 M70 560 V108 H1430" fill="none" stroke="#7d5f22" stroke-width="9" opacity=".75"/><path d="M70 560 H1530 M70 560 V108 H1430" fill="none" stroke="#ffc940" stroke-width="1.5" opacity=".35"/>`;
    // ---- bus traces: 4 lines (8 when the CPU is 8-bit)
    const lines = c.bits >= 8 ? 8 : 4, lx0 = 80, lx1 = 1340;
    for (let k = 0; k < lines; k++) g += `<line x1="${lx0}" y1="${by + k * 5}" x2="${lx1}" y2="${by + k * 5}" stroke="#b8893a" stroke-width="2.2" opacity=".8"/>`;
    g += silk(lx1 - 4, by - 6, (lines) + '-BIT DATA / ADDRESS BUS', 10.5, 'end', 'rgba(0,229,255,.7)');
    const paths = [];
    const stub = (cx, x0, y0, up, row1) => { // returns trace path from a chip to the bus
      const mid = by + (lines - 1) * 2.5;
      if (row1) return `M${cx} ${y0} V${y0 + 12} H${x0 - 13} V${mid}`;
      return up ? `M${cx} ${y0} V${mid}` : `M${cx} ${y0} V${mid}`;
    };
    const cpuX = 800, cpuEdge = L.cpu.y + L.cpu.h + 11, mid = by + (lines - 1) * 2.5;
    const cpuToBus = `M${cpuX} ${cpuEdge} V${mid}`;
    const addTarget = (kind, r, row1, fromBelow) => {
      const cx = r.x + r.w / 2, y0 = fromBelow ? r.y - 11 : r.y + r.h + 11;
      const sx = row1 ? r.x - 13 : cx;
      const p = stub(cx, r.x, y0, fromBelow, row1);
      g += `<path d="${p}" fill="none" stroke="#b8893a" stroke-width="3" opacity=".85"/><path d="${p}" fill="none" stroke="#000" stroke-width=".8" opacity=".6"/>`;
      // full signal path CPU -> chip
      const pts = row1 ? `M${cpuX} ${cpuEdge} V${mid} H${sx} V${y0 + 12} H${cx} V${y0}` : `M${cpuX} ${cpuEdge} V${mid} H${sx} V${y0}`;
      const back = row1 ? `M${cx} ${y0} V${y0 + 12} H${sx} V${mid} H${cpuX} V${cpuEdge}` : `M${sx} ${y0} V${mid} H${cpuX} V${cpuEdge}`;
      paths.push({ kind, to: pts, back });
    };
    g += `<path d="${cpuToBus}" fill="none" stroke="#b8893a" stroke-width="4"/>`;
    // ---- ROM bank
    for (let i = 0; i < 8; i++) {
      const r = L.rom(i), row1 = i < 4;
      if (i < b.rom) { addTarget('rom', r, row1, false); g += hot('rom', i, dip(r, 'ROM ' + i, '256 x 8'), r); g += silk(r.x, r.y - 16, 'U' + (10 + i), 10); }
      else if (i < b.romMax) g += hot('rom', i, socket(r, 'ROM socket'), r, 'empty');
      else g += hot('rom', i, socket(r, 'ROM (locked)', true), r, 'locked');
    }
    g += silk(100, 360, 'PROGRAM MEMORY (ROM)', 11, 'start', 'rgba(255,0,200,.75)');
    // ---- RAM bank
    for (let i = 0; i < 4; i++) {
      const r = L.ram(i), row1 = i < 2;
      if (i < b.ram) { addTarget('ram', r, row1, false); g += hot('ram', i, dip(r, 'RAM ' + i, '320 bit'), r); g += silk(r.x, r.y - 16, 'U' + (20 + i), 10); }
      else if (i < b.ramMax) g += hot('ram', i, socket(r, 'RAM socket'), r, 'empty');
      else g += hot('ram', i, socket(r, 'RAM (locked)', true), r, 'locked');
    }
    g += silk(1000, 360, 'DATA MEMORY (RAM)', 11, 'start', 'rgba(255,0,200,.75)');
    // ---- I/O shift registers (below the bus)
    for (let i = 0; i < b.ioMax; i++) {
      const r = L.io(i);
      if (i < b.io) { addTarget('io', r, false, true); g += hot('io', i, dip(r, 'I/O ' + i, 'SHIFT REG'), r); }
      else g += hot('io', i, socket(r, 'I/O socket'), r, 'empty');
    }
    g += silk(1000, 528, 'INPUT / OUTPUT', 11, 'start', 'rgba(182,255,0,.75)');
    // ---- I/O header (right edge)
    let pins = ''; for (let i = 0; i < 12; i++) pins += `<rect x="1468" y="${150 + i * 26}" width="9" height="9" fill="url(#goldleg)"/><rect x="1490" y="${150 + i * 26}" width="9" height="9" fill="url(#goldleg)"/>`;
    g += hot('io', null, `<rect x="1452" y="132" width="64" height="330" rx="6" fill="#e9e6dc" opacity=".92"/><rect x="1458" y="138" width="52" height="318" rx="4" fill="#1a1a1a"/>${pins}`, { x: 1452, y: 140, w: 64, h: 314 });
    g += silk(1484, 485, 'KEYBOARD /', 10, 'middle'); g += silk(1484, 499, 'PRINTER', 10, 'middle');
    // ---- CPU (big ceramic DIP)
    g += hot('cpu', null, dip(L.cpu, c.name, 'rev ' + c.rev + '  ·  ' + c.bits + '-BIT', 'cpu'), L.cpu);
    g += silk(L.cpu.x, L.cpu.y - 20, 'U1  CPU', 12, 'start', 'rgba(0,229,255,.85)');
    // ---- clock: crystal can + clock generator
    const clkGen = (S.research.clkgen || {}).state === 'done';
    const clkPath = `M705 440 V${cpuEdge}`;
    g += `<path d="M705 440 V${cpuEdge}" stroke="#b8893a" stroke-width="2.5" fill="none"/><path d="M745 440 V410 H720 V${cpuEdge}" stroke="#b8893a" stroke-width="2.5" fill="none"/>`;
    let clk = `<rect x="660" y="440" width="96" height="38" rx="19" fill="url(#can)" stroke="#40464d"/><text x="708" y="464" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#1b2027">${SE.fmtHz(b.crystalKHz)}</text>`;
    if (clkGen) clk += dip({ x: 780, y: 438, w: 90, h: 44 }, 'CLK', 'φ1 φ2');
    else for (let i = 0; i < 3; i++) clk += `<path d="M${790 + i * 30} 470 a12 12 0 0 1 24 0 z" fill="#15171a" stroke="#3a3f45"/><rect x="${788 + i * 30}" y="446" width="28" height="9" rx="4" fill="url(#resist)"/>`;
    g += hot('clock', null, clk, { x: 655, y: 440, w: clkGen ? 220 : 190, h: 44 });
    g += silk(660, 506, 'CLOCK  ' + SE.fmtHz(SE.clockKHz()) + (SE.clockKHz() < c.maxKHz ? '  (CPU rated ' + SE.fmtHz(c.maxKHz) + ')' : ''), 11, 'start', 'rgba(0,229,255,.75)');
    // ---- capacitors near chips
    let caps = `<rect x="560" y="402" width="74" height="24" rx="11" fill="url(#axial)"/><text x="597" y="419" text-anchor="middle" font-size="10" font-family="Inter" fill="#062a33">22µF 25V</text><line x1="548" y1="414" x2="560" y2="414" stroke="#ccc" stroke-width="2"/><line x1="634" y1="414" x2="646" y2="414" stroke="#ccc" stroke-width="2"/>`;
    [[630, 120], [960, 200], [620, 330], [975, 330]].forEach(([x, y]) => caps += `<ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="#c47a3a" stroke="#7a4a1e"/>`);
    g += hot('caps', null, caps, { x: 548, y: 400, w: 98, h: 28 });
    // ---- power section
    const reg = b.psu === 'regulated';
    let pw = `<path d="M40 712 C10 712 10 690 -20 690" stroke="#8b4a1d" stroke-width="7" fill="none"/><path d="M40 726 C5 726 5 706 -20 706" stroke="#e36d1c" stroke-width="7" fill="none"/><path d="M40 740 C0 740 0 722 -20 722" stroke="#3fae49" stroke-width="7" fill="none"/>
      <rect x="40" y="696" width="66" height="58" rx="5" fill="#ece8dc"/><rect x="48" y="706" width="50" height="38" rx="3" fill="#d6d1c2"/>
      <rect x="140" y="698" width="54" height="54" rx="6" fill="#16181b" stroke="#3a3f45"/><text x="167" y="730" text-anchor="middle" font-size="11" fill="#aab" font-family="JetBrains Mono">BR1</text>`;
    [[250, 645], [345, 645]].forEach(([x, y]) => pw += `<circle cx="${x}" cy="${y}" r="40" fill="#14365a" stroke="#0a1d33" stroke-width="3"/><circle cx="${x}" cy="${y}" r="33" fill="url(#capTop)"/><path d="M${x - 14} ${y - 6} l14 12 l14 -12" stroke="#3c434b" stroke-width="3" fill="none"/><path d="M${x + 26} ${y - 26} a40 40 0 0 1 10 22" stroke="#e8eef4" stroke-width="6" fill="none"/>`);
    pw += silk(400, 650, '2200µF ×2', 10, 'start');
    if (reg) pw += `<ellipse cx="320" cy="728" rx="70" ry="36" fill="url(#can)" stroke="#3a4048"/><circle cx="262" cy="728" r="6" fill="#222"/><circle cx="378" cy="728" r="6" fill="#222"/><text x="320" y="733" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#1a1f25">REG 15V</text>` +
      Array.from({ length: 7 }, (_, i) => `<rect x="${410 + i * 8}" y="694" width="4" height="70" fill="#7c8590"/>`).join('');
    else pw += `<rect x="250" y="700" width="60" height="18" rx="2" fill="#9aa3ad"/><circle cx="280" cy="709" r="5" fill="#333"/><rect x="250" y="716" width="60" height="40" rx="3" fill="#121417"/><text x="280" y="741" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="#aab">7815</text>`;
    g += hot('psu', null, pw, { x: 40, y: 606, w: 440, h: 156 });
    g += silk(140, 600, 'POWER SUPPLY  ·  ' + (reg ? 'REGULATED 8 W' : 'BASIC 3 W') + (SE.overPower() ? '  ⚠ OVERLOADED' : ''), 11, 'start', SE.overPower() ? '#ff3b3b' : 'rgba(255,201,64,.85)');
    // ---- discrete driver transistors
    let dr = '';
    for (let rI = 0; rI < 3; rI++) for (let col = 0; col < 8; col++) {
      const x = 530 + col * 66, y = 612 + rI * 52;
      dr += `<path d="M${x} ${y + 22} a15 15 0 0 1 30 0 z" fill="#141619" stroke="#3c4249"/><rect x="${x - 4}" y="${y + 30}" width="38" height="11" rx="5" fill="url(#resist)"/>` +
        `<rect x="${x + 4}" y="${y + 30}" width="3" height="11" fill="#c0392b"/><rect x="${x + 11}" y="${y + 30}" width="3" height="11" fill="#e67e22"/><rect x="${x + 18}" y="${y + 30}" width="3" height="11" fill="#6b3b1f"/><rect x="${x + 27}" y="${y + 30}" width="2" height="11" fill="#d4af37"/>`;
    }
    g += hot('drivers', null, dr, { x: 520, y: 612, w: 540, h: 146 });
    g += silk(530, 600, 'PRINTER / DISPLAY DRIVERS  (discrete transistors)', 11, 'start', 'rgba(182,255,0,.75)');
    // ---- traces from drivers to edge fingers
    let tr = '';
    for (let i = 0; i < 34; i++) { const fx = 190 + i * 36 + (i >= 18 ? 50 : 0); if (fx > 1410) break; const dx = 545 + (i % 8) * 66, dy = 770; tr += `<path d="M${fx + 9} 795 V784 L${(fx + dx) / 2} 776 H${dx} V${dy - 6}" stroke="#a37a31" stroke-width="2" fill="none" opacity=".55"/>`; }
    g += tr;
    // ---- edge connector
    let fing = '';
    for (let i = 0; i < 34; i++) { const fx = 190 + i * 36 + (i >= 17 ? 50 : 0); if (fx > 1405) break; fing += `<rect x="${fx}" y="796" width="20" height="60" rx="2" fill="url(#goldleg)"/>`; }
    g += hot('edge', null, fing, { x: 185, y: 798, w: 1230, h: 54 });
    // ---- signals
    let sig = '';
    if (B.signals) {
      const k = SE.clockKHz(), dur = (1.9 * Math.sqrt(500 / k)).toFixed(2);
      paths.forEach((p, i) => {
        const col = p.kind === 'io' ? '#B6FF00' : '#00E5FF', back = p.kind === 'io' ? '#B6FF00' : '#FF00C8';
        sig += `<circle r="4.5" fill="${col}" filter="url(#glow)"><animateMotion dur="${dur}s" begin="${(i * 0.23).toFixed(2)}s" repeatCount="indefinite" path="${p.to}"/></circle>`;
        if (p.kind !== 'io') sig += `<circle r="4.5" fill="${back}" filter="url(#glow)"><animateMotion dur="${dur}s" begin="${(i * 0.23 + dur / 2).toFixed(2)}s" repeatCount="indefinite" path="${p.back}"/></circle>`;
      });
      for (let i = 0; i < 3; i++) sig += `<circle r="3" fill="#00E5FF" filter="url(#glow)"><animateMotion dur="${(dur / 3).toFixed(2)}s" begin="${(i * dur / 9).toFixed(2)}s" repeatCount="indefinite" path="${clkPath}"/></circle>`;
      sig += `<path d="M70 560 H1530" stroke="#FFC940" stroke-width="2" fill="none" opacity=".5" filter="url(#glow)"><animate attributeName="opacity" values=".2;.6;.2" dur="2.4s" repeatCount="indefinite"/></path>`;
    }
    g += `<g style="pointer-events:none">${sig}</g>`;
    return `${DEFS}<g id="cam" transform="translate(${B.view.tx} ${B.view.ty}) scale(${B.view.k})">${g}</g>`;
  };

  /* ---------------------------------------------------------------- 2026 preview board (all locked) */
  B.renderModern = function () {
    let g = `<rect x="40" y="30" width="1520" height="940" rx="14" fill="#07090b" stroke="#1a1f26" stroke-width="2"/><rect x="40" y="30" width="1520" height="940" rx="14" fill="url(#weave)" opacity=".35"/>`;
    g += `<path d="M42 32 H1558" stroke="rgba(255,0,200,.5)" stroke-width="2"/>`;
    const yrNow = SE.S ? SE.year() : 1971, lock = (x, y, id) => { const mp = SE.MODERN_PARTS.find(q => q.id === id); return mp && yrNow >= mp.year ? `<text x="${x}" y="${y}" font-size="20" text-anchor="middle" opacity=".9">✅</text>` : `<text x="${x}" y="${y}" font-size="22" text-anchor="middle" opacity=".9">🔒</text>`; };
    const part = (id, inner, box, lx, ly) => { const p = SE.MODERN_PARTS.find(x => x.id === id); return hot(id, null, inner + lock(lx, ly, id) + `<text x="${box.x}" y="${box.y - 20}" font-family="Orbitron" font-size="12" font-weight="700" fill="#00E5FF" opacity=".85" letter-spacing=".06em">${esc(p.name.split(' (')[0].toUpperCase())} · ${p.year}</text>`, box, (SE.MODERN_PARTS.find(q => q.id === id) || {}).year <= yrNow ? 'modern' : 'locked modern'); };
    // traces (decorative)
    let tr = ''; for (let i = 0; i < 26; i++) tr += `<path d="M${905} ${200 + i * 9} H${1000 + (i % 4) * 4} V${140 + i * 16}" stroke="#2a3340" stroke-width="2" fill="none"/>`;
    g += tr;
    g += part('m_io', `<rect x="70" y="60" width="200" height="380" rx="10" fill="url(#heat)" stroke="#3a4452"/><path d="M80 80 H260" stroke="#00E5FF" stroke-width="2" filter="url(#glow)"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="95" y="${110 + i * 52}" width="70" height="30" rx="3" fill="#0b0e12" stroke="#4a5666"/><rect x="180" y="${110 + i * 52}" width="70" height="30" rx="3" fill="#0b0e12" stroke="#4a5666"/>`).join(''), { x: 70, y: 70, w: 200, h: 360 }, 170, 455);
    g += part('m_vrm', `<rect x="380" y="70" width="560" height="70" rx="8" fill="url(#heat)" stroke="#3a4452"/><rect x="380" y="150" width="70" height="330" rx="8" fill="url(#heat)" stroke="#3a4452"/>` + Array.from({ length: 13 }, (_, i) => `<line x1="${400 + i * 42}" y1="78" x2="${400 + i * 42}" y2="132" stroke="#56606c"/>`).join(''), { x: 380, y: 78, w: 560, h: 400 }, 660, 112);
    g += part('m_power', `<rect x="300" y="44" width="62" height="40" rx="4" fill="#111" stroke="#555"/><rect x="1470" y="280" width="54" height="250" rx="5" fill="#111" stroke="#555"/>` + Array.from({ length: 12 }, (_, i) => `<rect x="1480" y="${290 + i * 19}" width="14" height="13" fill="#222"/><rect x="1500" y="${290 + i * 19}" width="14" height="13" fill="#222"/>`).join(''), { x: 1470, y: 290, w: 54, h: 230 }, 1497, 560);
    g += part('m_cpu', `<rect x="520" y="170" width="300" height="300" rx="10" fill="#15191f" stroke="#59636f" stroke-width="3"/><rect x="560" y="210" width="220" height="220" rx="12" fill="url(#ihs)" filter="url(#shadow)"/><text x="670" y="318" text-anchor="middle" font-family="Orbitron" font-size="26" font-weight="800" fill="#2c333b">CPU</text><text x="670" y="346" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#3c444d">chiplets · 3-4 nm class</text>`, { x: 520, y: 180, w: 300, h: 280 }, 670, 402);
    let dimms = ''; for (let i = 0; i < 4; i++) dimms += `<rect x="${1000 + i * 52}" y="120" width="26" height="460" rx="4" fill="#161a20" stroke="#3a4452"/><rect x="${1003 + i * 52}" y="132" width="20" height="436" rx="3" fill="${i % 2 ? '#28131f' : '#2a0f24'}"/><rect x="${1003 + i * 52}" y="132" width="20" height="10" fill="#FF00C8" filter="url(#glow)"/>`;
    g += part('m_ram', dimms, { x: 1000, y: 130, w: 182, h: 440 }, 1090, 610);
    g += part('m_pcie', `<rect x="160" y="600" width="900" height="26" rx="4" fill="#0f1216" stroke="#7b8796"/><rect x="170" y="606" width="880" height="14" fill="#1d232b"/>`, { x: 160, y: 604, w: 900, h: 20 }, 1100, 622);
    g += part('m_gpu', `<rect x="150" y="640" width="930" height="190" rx="16" fill="rgba(20,24,30,.9)" stroke="#B6FF00" stroke-opacity=".6" stroke-width="2"/>` + [330, 610, 890].map(x => `<circle cx="${x}" cy="735" r="80" fill="#0b0e12" stroke="#3a4452" stroke-width="3"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${x} 735 L${x + 70 * Math.cos(i * 0.7)} ${735 + 70 * Math.sin(i * 0.7)}" stroke="#2c343f" stroke-width="10"/>`).join('') + `<circle cx="${x}" cy="735" r="20" fill="#1a1f26"/>`).join('') + `<text x="615" y="668" text-anchor="middle" font-family="Orbitron" font-size="14" font-weight="800" fill="#B6FF00" opacity=".8">GRAPHICS CARD · GPU</text>`, { x: 150, y: 650, w: 930, h: 170 }, 1040, 672);
    g += part('m_nvme', `<rect x="160" y="860" width="560" height="46" rx="6" fill="url(#heat)" stroke="#3a4452"/><text x="440" y="890" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#7f8a96">M.2 NVMe</text>`, { x: 160, y: 864, w: 560, h: 40 }, 750, 892);
    g += part('m_chipset', `<rect x="1180" y="700" width="200" height="170" rx="14" fill="url(#heat)" stroke="#3a4452"/><path d="M1200 720 L1360 850" stroke="#00E5FF" stroke-width="2" filter="url(#glow)"/>`, { x: 1180, y: 710, w: 200, h: 150 }, 1280, 900);
    g += part('m_bios', `<rect x="1420" y="640" width="56" height="34" rx="3" fill="url(#epoxy)"/><circle cx="1448" cy="760" r="34" fill="url(#can)"/>`, { x: 1412, y: 650, w: 72, h: 140 }, 1448, 830);
    g += part('m_clock', `<rect x="1210" y="610" width="60" height="22" rx="11" fill="url(#can)"/>`, { x: 1205, y: 616, w: 70, h: 14 }, 1290, 640);
    g += `<text x="800" y="990" text-anchor="middle" font-family="Orbitron" font-size="13" fill="rgba(255,0,200,.8)" letter-spacing=".2em">${yrNow >= 2026 ? "2026-CLASS BOARD · EVERY PART IS UNLOCKED IN " + yrNow : "2026 PREVIEW · PARTS UNLOCK WHEN HISTORY REACHES THEIR YEAR (NOW " + yrNow + ")"}</text>`;
    return `${DEFS}<g id="cam" transform="translate(${B.view.tx} ${B.view.ty}) scale(${B.view.k})">${g}</g>`;
  };

  /* ---------------------------------------------------------------- real photo hotspots (percent of the photo) */
  B.PHOTO_HOT = [
    ['rom', 26.3, 13.4, 4.3, 11.6, '4001 ROM'], ['rom', 34.2, 13.4, 4.3, 11.6, '4001 ROM'], ['ram', 42.2, 13.4, 4.3, 11.6, '4002 RAM'],
    ['cpu', 49.8, 13.4, 4.3, 11.6, '4004 CPU'], ['rom', 57.8, 13.4, 4.2, 11.6, '4001 ROM'], ['ram', 65.7, 13.4, 4.3, 11.6, '4002 RAM'], ['rom', 81.9, 13.4, 4.3, 11.6, '4001 ROM'],
    ['io', 20.2, 31, 4.8, 12, '4003 shift register'], ['io', 32.4, 31, 4.9, 12, '4003 shift register'], ['io', 79.5, 71.8, 3.6, 12.7, '4003 shift register'],
    ['drivers', 17.7, 45, 44, 36, 'Discrete driver transistors'], ['edge', 16, 90.8, 82, 7.1, 'Edge connector'], ['psu', 1.2, 75, 18.4, 11, 'Power cable'],
    ['caps', 90.5, 61, 4.2, 11.5, 'Electrolytic capacitor'], ['caps', 37, 25.5, 11, 4.5, 'Capacitor'], ['bus', 63, 30, 14, 14, 'PCB traces']
  ];

  /* ---------------------------------------------------------------- cutaway diagrams */
  B.cut = function (id) {
    const S = SE.S, c = S ? S.cpu : { bits: 4, regs: 8 };
    const box = (x, y, w, h, t, col, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0a1016" stroke="${col}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + h / 2 + (sub ? -2 : 4)}" text-anchor="middle" font-family="Orbitron" font-size="10" font-weight="700" fill="${col}">${t}</text>${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" font-family="Inter" font-size="9" fill="#8a98a8">${sub}</text>` : ''}`;
    const svg = (h, inner) => `<svg viewBox="0 0 360 ${h}">${inner}</svg>`;
    if (id === 'cpu') {
      return svg(200, `<rect x="4" y="4" width="352" height="192" rx="10" fill="#05080b" stroke="#1b2633"/>
        <line x1="20" y1="100" x2="340" y2="100" stroke="#00E5FF" stroke-width="3" opacity=".5"/><text x="180" y="94" text-anchor="middle" font-size="9" fill="#00E5FF" font-family="Inter">internal ${c.bits}-bit bus</text>
        ${box(16, 18, 100, 52, 'PC + STACK', '#00E5FF', (S ? S.cpu.stack + 1 : 3) + ' x 12-bit')}${box(130, 18, 100, 52, 'DECODER', '#00E5FF', 'control unit')}${box(244, 18, 100, 52, 'INSTR REG', '#00E5FF', '8 bits')}
        ${box(16, 126, 100, 56, 'REGISTERS', '#FF00C8', c.regs + ' x ' + c.bits + '-bit')}${box(130, 126, 100, 56, 'ACCUMULATOR', '#FF00C8', c.bits + ' bits')}${box(244, 126, 100, 56, 'ALU', '#B6FF00', 'add · compare')}
        ${[66, 180, 294].map(x => `<line x1="${x}" y1="70" x2="${x}" y2="100" stroke="#00E5FF"/><line x1="${x}" y1="100" x2="${x}" y2="126" stroke="#00E5FF"/>`).join('')}`);
    }
    if (id === 'rom' || id === 'ram') {
      let cells = ''; const rows = 8, cols = 16, isRom = id === 'rom';
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const on = ((r * 7 + q * 13) % 5) < 2; const x = 70 + q * 17, y = 26 + r * 17;
        cells += isRom ? `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="${on ? '#FF00C8' : '#141a22'}" opacity="${on ? .85 : 1}"/>` : `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="#141a22"/><rect x="${x + 3}" y="${y + 13 - (on ? 10 : 2)}" width="7" height="${on ? 10 : 2}" fill="#FF00C8"/>`; }
      return svg(190, `${cells}<rect x="10" y="26" width="48" height="134" rx="5" fill="#0a1016" stroke="#00E5FF"/><text x="34" y="96" text-anchor="middle" font-size="9" fill="#00E5FF" font-family="Orbitron" transform="rotate(-90 34 96)">ROW DECODER</text>
        <text x="206" y="180" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">${isRom ? 'Each pink cell = transistor present (1). Fixed by the factory mask.' : 'Each cell = a tiny capacitor. Charged = 1, empty = 0. Leaks: needs refresh.'}</text>`);
    }
    if (id === 'clock') {
      const wave = (y, off, col, lab) => { let d = `M20 ${y + 20}`; for (let i = 0; i < 8; i++) { const x = 20 + i * 40 + off; d += ` H${x} V${y} H${x + 14} V${y + 20}`; } return `<path d="${d} H340" stroke="${col}" stroke-width="2.5" fill="none" filter="url(#glow)"/><text x="6" y="${y + 14}" font-size="11" fill="${col}" font-family="JetBrains Mono">${lab}</text>`; };
      return svg(130, `${wave(18, 6, '#00E5FF', 'φ1')}${wave(62, 26, '#FF00C8', 'φ2')}<text x="180" y="118" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">Two clock phases that are never high together. 1 period at ${SE.fmtHz(S ? SE.clockKHz() : 740)} = ${(1e6 / ((S ? SE.clockKHz() : 740) * 1000)).toFixed(2)} µs</text>`);
    }
    if (id === 'psu') {
      const steps = [['AC IN', '#FFC940', 'M0 20 q10 -18 20 0 t20 0 t20 0'], ['TRANSFORMER', '#FFC940', 'M0 20 q10 -10 20 0 t20 0 t20 0'], ['RECTIFIER', '#00E5FF', 'M0 20 q10 -14 20 0 q10 -14 20 0 q10 -14 20 0'], ['CAPACITOR', '#FF00C8', 'M0 10 q10 -3 20 0 t20 0 t20 0'], ['REGULATOR', '#B6FF00', 'M0 8 H60']];
      return svg(120, steps.map((s, i) => `<g transform="translate(${8 + i * 70} 18)"><rect width="64" height="80" rx="6" fill="#0a1016" stroke="${s[1]}"/><text x="32" y="16" text-anchor="middle" font-size="7.5" font-family="Orbitron" fill="${s[1]}">${s[0]}</text><g transform="translate(2 34)"><path d="${s[2]}" stroke="${s[1]}" stroke-width="2" fill="none"/></g></g>`).join('') + `<text x="180" y="114" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">wall AC  →  smooth, steady DC for the chips</text>`);
    }
    if (id === 'io') {
      let s = ''; const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
      bits.forEach((v, i) => s += `<rect x="${16 + i * 33}" y="36" width="28" height="28" rx="4" fill="${v ? 'rgba(182,255,0,.2)' : '#0a1016'}" stroke="#B6FF00"/><text x="${30 + i * 33}" y="55" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#B6FF00">${v}</text><line x1="${30 + i * 33}" y1="64" x2="${30 + i * 33}" y2="92" stroke="#B6FF00" opacity=".6"/>`);
      return svg(130, `<text x="10" y="24" font-size="10" fill="#8a98a8" font-family="Inter">serial bits in → shift one place per clock →</text>${s}<text x="180" y="112" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">10 parallel outputs (printer hammers, keyboard rows)</text>`);
    }
    if (id === 'bus') {
      const slots = ['A1', 'A2', 'A3', 'M1', 'M2', 'X1', 'X2', 'X3'], col = (s) => s[0] === 'A' ? '#00E5FF' : s[0] === 'M' ? '#FF00C8' : '#B6FF00';
      return svg(120, slots.map((s, i) => `<rect x="${10 + i * 43}" y="30" width="40" height="40" rx="5" fill="#0a1016" stroke="${col(s)}"/><text x="${30 + i * 43}" y="55" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="${col(s)}">${s}</text>`).join('') +
        `<text x="10" y="20" font-size="10" fill="#8a98a8" font-family="Inter">One 8-clock instruction cycle on the shared 4-bit bus:</text><text x="10" y="92" font-size="10" fill="#00E5FF" font-family="Inter">A = address nibbles</text><text x="130" y="92" font-size="10" fill="#FF00C8" font-family="Inter">M = instruction from ROM</text><text x="270" y="92" font-size="10" fill="#B6FF00" font-family="Inter">X = execute</text>`);
    }
    if (id === 'drivers') return svg(110, `<path d="M40 70 H120" stroke="#00E5FF" stroke-width="2"/><text x="40" y="62" font-size="10" fill="#00E5FF" font-family="Inter">tiny chip signal</text><circle cx="160" cy="70" r="26" fill="none" stroke="#B6FF00" stroke-width="2"/><path d="M134 70 H150 M150 56 V84 M150 62 L176 50 M150 78 L176 90" stroke="#B6FF00" stroke-width="2" fill="none"/><path d="M176 50 V20 H320 M176 90 V100 H320" stroke="#FFC940" stroke-width="5" fill="none"/><text x="220" y="14" font-size="10" fill="#FFC940" font-family="Inter">big current to printer</text>`);
    if (id === 'caps') return svg(110, `<line x1="150" y1="20" x2="150" y2="90" stroke="#FFC940" stroke-width="4"/><line x1="190" y1="20" x2="190" y2="90" stroke="#FFC940" stroke-width="4"/><text x="170" y="60" text-anchor="middle" font-size="11" fill="#FF00C8">+ + + −</text><path d="M30 55 H150 M190 55 H330" stroke="#00E5FF" stroke-width="2"/><text x="170" y="105" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">Q = C × V: charge stored between two plates</text>`);
    if (id === 'edge') return svg(90, Array.from({ length: 12 }, (_, i) => `<rect x="${20 + i * 27}" y="20" width="18" height="50" rx="2" fill="url(#goldleg)"/>`).join('') + `<text x="180" y="86" text-anchor="middle" font-size="10" fill="#8a98a8" font-family="Inter">each gold finger = one wire into the machine</text>`);
    return '';
  };

  /* ---------------------------------------------------------------- mount / interaction */
  B.mount = function (svgEl, onPick) {
    B.svg = svgEl; B.onPick = onPick;
    const wrap = svgEl.parentElement; let drag = null, moved = false;
    const pt = (e) => { const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.getScreenCTM().inverse()); };
    // keep the board on screen: never pan past its edges
    const clampView = () => { const v = B.view, vb = svgEl.viewBox.baseVal; if (!vb || !vb.width) return; v.tx = Math.min(vb.x * (1 - v.k), Math.max((vb.x + vb.width) * (1 - v.k), v.tx)); v.ty = Math.min(vb.y * (1 - v.k), Math.max((vb.y + vb.height) * (1 - v.k), v.ty)); };
    const apply = () => { clampView(); const cam = svgEl.querySelector('#cam'); if (cam) cam.setAttribute('transform', `translate(${B.view.tx} ${B.view.ty}) scale(${B.view.k})`); };
    B.apply = apply;
    B.zoom = (f, at) => { const v = B.view, k2 = Math.max(1, Math.min(5, v.k * f)); at = at || { x: 800, y: 400 }; v.tx = at.x - (at.x - v.tx) * k2 / v.k; v.ty = at.y - (at.y - v.ty) * k2 / v.k; v.k = k2; if (k2 === 1) { v.tx = 0; v.ty = 0; } apply(); };
    const pts = new Set();   // active fingers: two or more = pinch (handled by the phone code), so no dragging
    B.reset = () => { B.view = B.defaultView ? B.defaultView() : { k: 1, tx: 0, ty: 0 }; apply(); };
    wrap.addEventListener('wheel', (e) => { e.preventDefault(); B.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, pt(e)); }, { passive: false });
    wrap.addEventListener('pointerdown', (e) => { pts.add(e.pointerId); if (pts.size > 1) { drag = null; moved = true; return; } drag = { x: e.clientX, y: e.clientY, tx: B.view.tx, ty: B.view.ty, k: B.view.k, p0: pt(e) }; moved = false; });
    window.addEventListener('pointermove', (e) => {
      if (!drag || pts.size > 1) return; const p = pt(e);
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) { moved = true; wrap.classList.add('drag'); }
      if (moved && B.view.k > 1) { B.view.tx = drag.tx + (p.x - drag.p0.x) * B.view.k / drag.k; B.view.ty = drag.ty + (p.y - drag.p0.y) * B.view.k / drag.k; apply(); }
    });
    const up = (e) => { pts.delete(e.pointerId); drag = null; wrap.classList.remove('drag'); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    svgEl.addEventListener('click', (e) => { if (moved) return; const h = e.target.closest('.hot'); if (h) onPick(h.dataset.id, h.dataset.i != null ? +h.dataset.i : null, h.classList.contains('empty') ? 'empty' : h.classList.contains('locked') ? 'locked' : 'chip'); });
  };
  B.draw = function (force) {
    if (!B.svg) return;
    const sig = B.mode + '|' + (B.mode === 'render' && SE.S ? B.sig() : B.sel) + '|' + (SE.S ? SE.year() : 0);
    if (!force && sig === B.lastSig) return;
    B.lastSig = sig;
    B.svg.setAttribute('viewBox', B.mode === 'modern' ? '0 0 1600 1000' : '0 0 1600 870');
    B.svg.innerHTML = B.mode === 'modern' ? B.renderModern() : B.render();
    const mb = typeof document !== 'undefined' && document.querySelector('[data-bm="modern"]'); if (mb && SE.S) mb.textContent = SE.year() >= 2026 ? '2026 board' : '2026 preview 🔒';
  };
  return B;
})();
