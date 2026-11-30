/* ============================================================================
 * SILICON EMPIRE - 🧪 Software Lab (loaded after softaiui.js)
 *  For every milestone on the software / AI timeline: an animated, cinematic diagram of HOW it
 *  works (Turing machine, von Neumann fetch-execute, compiler stages, data types in bits, SQL
 *  joins, UNIX pipes, client-server web, perceptron, deep network with backpropagation, CNN,
 *  Transformer attention, AI agent loop, search trees, MapReduce) plus the path from
 *  INVENTION (lab) through INNOVATION (making it useful) to ADOPTION, with real years.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc } = H;
  const C = { c: '#00E5FF', m: '#FF00C8', a: '#B6FF00', g: '#FFC940', w: '#e6f0ff', d: '#7d8b99' };
  const T = (x, y, s, size, fill, extra) => `<text x="${x}" y="${y}" font-family="JetBrains Mono" font-size="${size || 16}" fill="${fill || C.w}" ${extra || ''}>${esc(s)}</text>`;
  const box = (x, y, w, h, col, label, sub) => `<g filter="url(#lGlow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col}18" stroke="${col}" stroke-width="2"/></g>${label ? T(x + w / 2, y + h / 2 + (sub ? -4 : 6), label, 17, C.w, 'text-anchor="middle" font-weight="700"') : ''}${sub ? T(x + w / 2, y + h / 2 + 18, sub, 12, C.d, 'text-anchor="middle"') : ''}`;
  const dot = (path, col, dur, begin, r) => `<circle r="${r || 6}" fill="${col}" filter="url(#lGlow)"><animateMotion dur="${dur}s" begin="${begin || 0}s" repeatCount="indefinite" path="${path}"/></circle>`;
  const arrow = (x1, y1, x2, y2, col) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col}" stroke-width="2" marker-end="url(#lArr)" opacity=".8"/>`;
  const DEFS = `<defs><filter id="lGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="lBg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#0d1a24"/><stop offset=".6" stop-color="#05090d"/><stop offset="1" stop-color="#010203"/></radialGradient>
    <radialGradient id="lNode" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#7ff3ff"/><stop offset="1" stop-color="#006b7a"/></radialGradient>
    <radialGradient id="lNodeM" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ff7ae6"/><stop offset="1" stop-color="#6b0058"/></radialGradient>
    <radialGradient id="lNodeA" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d8ff6e"/><stop offset="1" stop-color="#3f5a00"/></radialGradient>
    <marker id="lArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#9fb0c2"/></marker></defs>`;
  function stage(inner, title) {
    let floor = ''; for (let i = 0; i <= 20; i++) { const x = i * 80; floor += `<path d="M800 520 L${x * 2 - 800} 880" stroke="#00E5FF" stroke-opacity=".07"/>`; } for (let j = 0; j < 8; j++) { const y = 540 + j * j * 6; floor += `<path d="M0 ${y} H1600" stroke="#00E5FF" stroke-opacity="${0.03 + j * 0.01}"/>`; }
    let stars = ''; for (let i = 0; i < 70; i++) stars += `<circle cx="${(i * 197) % 1600}" cy="${(i * 89) % 480}" r="${(i % 3) * 0.6 + 0.4}" fill="#9fd8ff" opacity="${0.15 + (i % 5) * 0.08}"/>`;
    return DEFS + `<rect width="1600" height="880" fill="url(#lBg)"/>${stars}${floor}${inner}<text x="40" y="54" font-family="Orbitron" font-size="26" fill="#B6FF00" filter="url(#lGlow)">${esc(title)}</text><rect x="6" y="6" width="1588" height="868" rx="16" fill="none" stroke="#FF00C8" stroke-opacity=".5" stroke-width="2"/>`;
  }

  /* ---------------------------------------------------------------- scenes: [svg, steps[]] */
  const S = {
    turing() {
      let tape = ''; const bits = '1011001110'; for (let i = 0; i < 10; i++) tape += `<rect x="${300 + i * 100}" y="380" width="96" height="96" rx="6" fill="#0b141c" stroke="#00E5FF" stroke-opacity=".6"/>` + T(348 + i * 100, 442, bits[i], 40, C.c, 'text-anchor="middle"');
      return [tape + `<g><polygon points="0,-60 40,-110 -40,-110" fill="#FF00C8" filter="url(#lGlow)"/><rect x="-60" y="-190" width="120" height="76" rx="8" fill="#1a0a18" stroke="#FF00C8"/>${T(0, -160, 'HEAD', 16, C.m, 'text-anchor="middle"')}${T(0, -136, 'state q1', 14, C.w, 'text-anchor="middle"')}<animateTransform attributeName="transform" type="translate" values="348 380;548 380;748 380;548 380;948 380;348 380" dur="9s" repeatCount="indefinite"/></g>`
        + box(1120, 600, 380, 200, C.g, '', '') + T(1140, 640, 'RULE TABLE', 16, C.g) + T(1140, 676, 'q1, read 1 → write 0, move →, q2', 14) + T(1140, 706, 'q2, read 0 → write 1, move ←, q1', 14) + T(1140, 736, 'q2, read 1 → move →, q2', 14) + T(1140, 766, '... halt when done', 14, C.d)
        + T(300, 540, '∞ tape of symbols (the memory)', 16, C.d), ['A tape of cells holds symbols (0/1): the memory.', 'A head reads one cell, looks up a rule for (state, symbol).', 'The rule says what to write, which way to move, and the next state.', 'With the right rule table, this tiny machine can compute anything a modern computer can.']];
    },
    vonneumann() {
      const mem = ['LOAD A,[100]', 'ADD A,[101]', 'STORE A,[102]', 'JMP 0', '100: 7', '101: 5', '102: 12'];
      let m = ''; mem.forEach((x, i) => { m += `<rect x="1080" y="${190 + i * 70}" width="380" height="60" rx="6" fill="${i < 4 ? '#0b1720' : '#1a1020'}" stroke="${i < 4 ? C.c : C.m}" stroke-opacity=".7"/>` + T(1100, 228 + i * 70, x, 18, i < 4 ? C.c : C.m); });
      const bus = 'M1080 400 L700 400';
      return [box(200, 180, 460, 440, C.a, '', '') + T(220, 220, 'CPU', 22, C.a) + box(240, 250, 180, 110, C.c, 'Control unit', 'fetch · decode') + box(440, 250, 180, 110, C.m, 'ALU', '+ − × compare') + box(240, 400, 380, 90, C.g, 'Registers  A=12  PC=3', '') + box(240, 520, 380, 70, C.d, 'Clock ⏱', '') + m + T(1080, 170, 'MEMORY: program + data together', 16, C.d)
        + `<path d="${bus}" stroke="#FFC940" stroke-width="10" opacity=".3"/>` + T(780, 385, 'BUS', 16, C.g) + dot('M1080 228 L700 400', C.c, 2.4, 0) + dot('M1080 508 L700 420', C.m, 2.4, 0.8) + dot('M700 410 L1080 648', C.a, 2.4, 1.6),
        ['FETCH: the control unit sends the program counter (PC) address to memory; the instruction comes back over the bus.', 'DECODE: it works out which operation and which data are needed.', 'EXECUTE: the ALU adds, compares or moves data; results go to registers or back to memory.', 'The PC moves to the next instruction. Program and data share one memory: the stored-program idea (1945).']];
    },
    compiler() {
      const st = [['Source code', 'x = a + b * 2', C.w], ['Lexer → tokens', 'x  =  a  +  b  *  2', C.c], ['Parser → syntax tree', '= ( x, + ( a, * ( b, 2 ) ) )', C.m], ['Optimizer', 'b*2 → b<<1', C.g], ['Machine code', '8B 45 F8 D1 E0 03 45 FC', C.a]];
      let s = ''; st.forEach((x, i) => { const y = 120 + i * 140; s += box(250, y, 1100, 100, x[2], '', '') + T(280, y + 40, (i + 1) + ' · ' + x[0], 18, x[2]) + T(280, y + 76, x[1], 22, C.w); if (i < 4) s += arrow(800, y + 102, 800, y + 136, x[2]) + dot(`M800 ${y + 100} L800 ${y + 140}`, x[2], 1.2, i * 0.3, 5); });
      return [s, ['The compiler reads your text (source code).', 'The lexer cuts it into tokens: names, numbers, symbols.', 'The parser builds a tree that shows the order of operations.', 'The optimizer makes it faster; the code generator emits the CPU\'s binary instructions (here x86).']];
    },
    datatypes() {
      const row = (y, name, bits, cols, note) => { let s = T(120, y + 38, name, 20, C.w); for (let i = 0; i < bits.length; i++) s += `<rect x="${360 + i * 34}" y="${y}" width="30" height="56" rx="4" fill="${cols[i]}22" stroke="${cols[i]}"/>` + T(375 + i * 34, y + 36, bits[i], 18, cols[i], 'text-anchor="middle"'); return s + T(360, y + 82, note, 14, C.d); };
      const f = '0' + '10000001' + '01000000000000000000000', fc = [...f].map((_, i) => i === 0 ? C.m : i < 9 ? C.g : C.c);
      return [row(130, 'int8  = 75', '01001011', Array(8).fill(C.c), '8 bits: 64 + 8 + 2 + 1 = 75') + row(270, "char  = 'K'", '01001011', Array(8).fill(C.a), 'same bits, read as ASCII text: the TYPE decides the meaning')
        + row(410, 'float = 5.0', f.slice(0, 32), fc, 'IEEE 754: sign (magenta) · exponent (gold) · fraction (cyan) → 1.25 × 2²') + `<g transform="translate(0 0)">${T(120, 640, 'array int[4]', 20)}${[3, 1, 4, 1].map((v, i) => `<rect x="${360 + i * 140}" y="600" width="130" height="64" rx="6" fill="#00E5FF18" stroke="#00E5FF"/>` + T(425 + i * 140, 642, String(v), 24, C.c, 'text-anchor="middle"') + T(425 + i * 140, 690, '0x' + (1000 + i * 4).toString(16), 13, C.d, 'text-anchor="middle"')).join('')}${T(120, 760, 'pointer p →', 20, C.m)}<path d="M290 752 C330 752 330 700 380 670" stroke="#FF00C8" stroke-width="3" fill="none" marker-end="url(#lArr)"/></g>`,
        ['Everything in a computer is bits. A TYPE tells the program how to read them.', 'The same 8 bits can be the number 75 or the letter K.', 'Floating point stores a sign, an exponent and a fraction, like scientific notation in binary.', 'Arrays sit side by side in memory; a pointer is just an address.']];
    },
    db() {
      const t1 = [['id', 'customer'], ['1', 'Busicom'], ['2', 'IBM'], ['3', 'Dell']], t2 = [['order', 'cust_id', 'chips'], ['A7', '2', '5,000'], ['B2', '1', '900'], ['C9', '2', '12,000']];
      const tbl = (x, y, rows, col) => rows.map((r, i) => r.map((c, j) => `<rect x="${x + j * 150}" y="${y + i * 54}" width="146" height="50" fill="${i ? '#0b141c' : col + '33'}" stroke="${col}" stroke-opacity=".6"/>` + T(x + 12 + j * 150, y + 32 + i * 54, c, 17, i ? C.w : col)).join('')).join('');
      return [T(160, 140, 'customers', 18, C.c) + tbl(160, 160, t1, C.c) + T(860, 140, 'orders', 18, C.m) + tbl(860, 160, t2, C.m) + `<path d="M310 295 C560 295 640 240 1010 240" stroke="#B6FF00" stroke-width="3" fill="none" opacity=".8"/><path d="M310 295 C560 300 640 350 1010 350" stroke="#B6FF00" stroke-width="3" fill="none" opacity=".8"/>` + dot('M310 295 C560 295 640 240 1010 240', C.a, 2, 0) + dot('M310 295 C560 300 640 350 1010 350', C.a, 2, 1)
        + box(160, 470, 1290, 150, C.g, '', '') + T(190, 520, 'SELECT customer, SUM(chips) FROM customers', 22, C.g) + T(190, 556, 'JOIN orders ON orders.cust_id = customers.id GROUP BY customer;', 22, C.g) + T(190, 596, '→ IBM 17,000 · Busicom 900', 22, C.a),
        ['Data lives in tables of rows and columns.', 'A key (id) links rows in different tables without copying data.', 'SQL describes WHAT you want; the database decides HOW to find it fast (indexes, join order).', 'Transactions (ACID) make sure money and orders are never half-saved.']];
    },
    unix() {
      let s = ''; [[420, C.d, 'hardware'], [330, C.g, 'kernel'], [240, C.c, 'shell'], [150, C.a, 'programs']].forEach((r, i) => { s += `<circle cx="480" cy="460" r="${r[0]}" fill="${r[1]}10" stroke="${r[1]}" stroke-opacity=".7" stroke-width="2"/>` + T(480, 460 - r[0] + 30, r[2], 18, r[1], 'text-anchor="middle"'); });
      const pipe = 'M1000 300 L1180 300 L1180 460 L1360 460 L1360 620 L1500 620';
      return [s + box(940, 260, 160, 80, C.a, 'ls', 'list files') + box(1100, 420, 160, 80, C.a, 'grep chip', 'filter') + box(1280, 580, 160, 80, C.a, 'sort', '') + `<path d="${pipe}" stroke="#00E5FF" stroke-width="3" fill="none" opacity=".5"/>` + dot(pipe, C.c, 3, 0) + dot(pipe, C.c, 3, 1) + dot(pipe, C.c, 3, 2) + T(940, 220, '$ ls | grep chip | sort', 22, C.g),
        ['The kernel controls the hardware: memory, files, processes, devices.', 'The shell lets you type commands; programs run on top.', 'Small tools join with pipes ( | ): the output of one becomes the input of the next.', 'Written in C, UNIX could move to any computer: the ancestor of Linux, macOS, Android and iOS.']];
    },
    web() {
      const p = 'M380 420 C600 300 1000 300 1200 420', q = 'M1200 460 C1000 580 600 580 380 460';
      return [box(150, 340, 230, 200, C.c, 'Browser', 'client') + box(1200, 340, 250, 200, C.m, 'Web server', 'NeXT, CERN 1990') + `<circle cx="790" cy="440" r="90" fill="#B6FF0010" stroke="#B6FF00" stroke-dasharray="6 6"/>` + T(790, 448, 'INTERNET', 18, C.a, 'text-anchor="middle"') + `<path d="${p}" stroke="#00E5FF" fill="none" opacity=".4"/><path d="${q}" stroke="#FF00C8" fill="none" opacity=".4"/>` + dot(p, C.c, 2.5, 0, 8) + dot(q, C.m, 2.5, 1.2, 8) + T(560, 300, 'GET /index.html  (HTTP request)', 18, C.c) + T(560, 610, '200 OK + HTML page (response)', 18, C.m),
        ['You type a URL; the browser sends an HTTP request across the internet.', 'The server finds the page (or builds it from a database) and sends HTML back.', 'Links (hypertext) point to other pages anywhere in the world.', 'Clients + servers + open standards = the World Wide Web (1991).']];
    },
    perceptron() {
      const xs = [[260, 260, 'x₁ = 1', '0.8'], [260, 440, 'x₂ = 0', '−0.4'], [260, 620, 'x₃ = 1', '0.5']];
      let s = ''; xs.forEach(x => { s += `<circle cx="${x[0]}" cy="${x[1]}" r="40" fill="url(#lNode)" filter="url(#lGlow)"/>` + T(x[0] - 120, x[1] + 6, x[2], 18) + `<path d="M300 ${x[1]} L740 440" stroke="#00E5FF" stroke-width="${2 + Math.abs(parseFloat(x[3].replace('−', '-'))) * 6}" opacity=".5"/>` + T(480, (x[1] + 440) / 2 - 8, 'w = ' + x[3], 16, C.g) + dot(`M300 ${x[1]} L740 440`, C.c, 1.6, x[1] / 500); });
      return [s + `<circle cx="790" cy="440" r="60" fill="url(#lNodeM)" filter="url(#lGlow)"/>` + T(790, 450, 'Σ', 36, '#fff', 'text-anchor="middle"') + box(930, 390, 200, 100, C.a, 'step', 'Σ > 0 ?') + arrow(850, 440, 925, 440, C.a) + `<circle cx="1300" cy="440" r="44" fill="url(#lNodeA)" filter="url(#lGlow)"/>` + T(1300, 448, '1', 28, '#000', 'text-anchor="middle"') + arrow(1130, 440, 1250, 440, C.a)
        + box(930, 600, 560, 120, C.g, '', '') + T(950, 640, 'LEARN: w ← w + η · (target − output) · x', 18, C.g) + T(950, 680, 'wrong answer? nudge the weights a little', 16, C.d),
        ['Inputs are multiplied by weights and added up (Σ).', 'If the sum is above zero the perceptron says "yes" (1), else "no" (0).', 'When it is wrong, each weight is nudged toward the right answer: that is learning.', 'One layer cannot learn XOR; stacking layers (and backpropagation, 1986) fixed that.']];
    },
    deepnet() {
      // pseudo-3D: layers recede into depth; nodes are glowing spheres; forward pulses cyan, backward magenta
      const layers = [5, 7, 7, 5, 3], X = (l) => 200 + l * 300, Yc = 430; let edges = '', nodes = '', pulses = ''; const pos = layers.map((n, l) => Array.from({ length: n }, (_, i) => ({ x: X(l) + (i - n / 2) * 10, y: Yc + (i - (n - 1) / 2) * (92 - l * 6), r: 22 - Math.abs(i - (n - 1) / 2) * 1.2 })));
      for (let l = 0; l < layers.length - 1; l++) pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => { const w = Math.sin(i * 3.1 + j * 1.7 + l) ; edges += `<path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke="${w > 0 ? '#00E5FF' : '#FF00C8'}" stroke-width="${0.6 + Math.abs(w) * 1.6}" opacity="${0.12 + Math.abs(w) * 0.25}"/>`; if ((i + j + l) % 4 === 0) { pulses += dot(`M${a.x} ${a.y} L${b.x} ${b.y}`, C.c, 1.4, l * 0.45, 4); pulses += dot(`M${b.x} ${b.y} L${a.x} ${a.y}`, C.m, 1.4, 2.6 + (3 - l) * 0.45, 4); } }));
      pos.forEach((L, l) => L.forEach(n => { nodes += `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="url(#${l === 0 ? 'lNodeA' : l === layers.length - 1 ? 'lNodeM' : 'lNode'})" filter="url(#lGlow)"><animate attributeName="r" values="${n.r};${n.r + 3};${n.r}" dur="${2 + (l % 3) * 0.4}s" repeatCount="indefinite"/></circle>`; }));
      const lab = ['input', 'hidden 1', 'hidden 2', 'hidden 3', 'output'].map((t, l) => T(X(l), 800, t, 16, C.d, 'text-anchor="middle"')).join('');
      return [edges + pulses + nodes + lab + T(1210, 140, 'forward pass →', 18, C.c) + T(1210, 170, '← backpropagation of the error', 18, C.m) + box(1180, 600, 340, 110, C.g, '', '') + T(1200, 640, 'loss = (prediction − truth)²', 16, C.g) + T(1200, 676, 'w ← w − η · ∂loss/∂w', 18, C.w),
        ['FORWARD: each neuron sums its weighted inputs and applies an activation (ReLU, sigmoid); signals flow left to right (cyan).', 'LOSS: compare the output with the right answer.', 'BACKPROPAGATION: the error flows backwards (magenta); the chain rule gives each weight its share of the blame.', 'GRADIENT DESCENT: every weight moves a little downhill. Repeat millions of times on GPUs: the network learns.']];
    },
    cnn() {
      let img = ''; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = ((i - 3.5) ** 2 + (j - 3.5) ** 2 < 9) ? 200 : 40; img += `<rect x="${150 + j * 34}" y="${260 + i * 34}" width="32" height="32" fill="rgb(${v},${v},${v + 30})"/>`; }
      let maps = ''; for (let k = 0; k < 6; k++) maps += `<g transform="translate(${640 + k * 26} ${230 + k * 22}) skewY(-12)"><rect width="200" height="200" fill="#00E5FF${k % 2 ? '18' : '26'}" stroke="#00E5FF" stroke-opacity=".7"/></g>`;
      return [img + `<rect width="102" height="102" fill="none" stroke="#FF00C8" stroke-width="4" filter="url(#lGlow)"><animateMotion dur="4s" repeatCount="indefinite" path="M150 260 L320 260 L320 360 L150 360 L150 430 L320 430 Z"/></rect>` + T(150, 240, 'image (pixels)', 16, C.d) + maps + T(640, 210, 'feature maps (edges → shapes → objects)', 16, C.d) + arrow(440, 400, 620, 400, C.m)
        + box(1120, 330, 160, 140, C.g, 'dense', 'layers') + arrow(990, 400, 1115, 400, C.g) + box(1340, 300, 200, 200, C.a, '', '') + T(1360, 360, 'chip die  91%', 18, C.a) + T(1360, 400, 'wafer     6%', 18, C.d) + T(1360, 440, 'cat       3%', 18, C.d) + arrow(1280, 400, 1335, 400, C.a),
        ['A small filter (magenta) slides over the image and multiplies pixels by its weights: a convolution.', 'Each filter finds one pattern (an edge, a curve); many filters make a stack of feature maps.', 'Deeper layers combine patterns into shapes and whole objects.', 'Dense layers turn features into class probabilities. AlexNet (2012) trained this on two GPUs.']];
    },
    transformer() {
      const tok = ['The', 'new', 'chip', 'is', 'very', 'fast'], x = (i) => 230 + i * 220; let arcs = '';
      [[2, 5, 9, C.m], [2, 1, 5, C.m], [5, 4, 7, C.c], [3, 2, 6, C.c], [0, 2, 3, C.a], [5, 2, 8, C.g]].forEach((a, k) => { const p = `M${x(a[0])} 520 Q${(x(a[0]) + x(a[1])) / 2} ${520 - Math.abs(a[0] - a[1]) * 90 - 60} ${x(a[1])} 520`; arcs += `<path d="${p}" stroke="${a[3]}" stroke-width="${a[2] * 0.9}" fill="none" opacity=".45" filter="url(#lGlow)"/>` + dot(p, a[3], 2.2, k * 0.35, 6); });
      return [arcs + tok.map((t, i) => box(x(i) - 85, 520, 170, 80, i === 2 ? C.m : C.c, t, 'token ' + i)).join('') + T(230, 680, 'Self-attention: every word looks at every other word and decides how much it matters.', 18, C.d) + box(500, 720, 600, 90, C.a, 'next word →  "and"', 'predicted by the model') + T(1180, 180, 'softmax(QKᵀ/√d)·V', 22, C.g),
        ['Text is split into tokens; each becomes a vector of numbers (an embedding).', 'ATTENTION: each token builds a query, compares it with every other token\'s key, and mixes their values by how relevant they are (arc thickness).', 'Many attention heads and layers stack up; all tokens are processed in parallel on GPUs.', 'The model predicts the next token, again and again: that is how large language models write.']];
    },
    agent() {
      const c = [800, 430], R = 250, pts = [['Goal', C.g], ['Plan', C.c], ['Use a tool', C.m], ['Observe', C.a]].map((p, i) => ({ x: c[0] + R * Math.cos(-Math.PI / 2 + i * Math.PI / 2), y: c[1] + R * Math.sin(-Math.PI / 2 + i * Math.PI / 2), t: p[0], col: p[1] }));
      const loop = `M${c[0]} ${c[1] - R} A${R} ${R} 0 1 1 ${c[0] - 0.1} ${c[1] - R}`;
      return [`<path d="${loop}" stroke="#00E5FF" stroke-opacity=".25" stroke-width="3" fill="none"/>` + dot(loop, C.c, 6, 0, 9) + dot(loop, C.m, 6, 3, 7) + pts.map(p => box(p.x - 110, p.y - 45, 220, 90, p.col, p.t, '')).join('') + `<circle cx="${c[0]}" cy="${c[1]}" r="70" fill="url(#lNodeM)" filter="url(#lGlow)"/>` + T(c[0], c[1] + 8, 'LLM', 26, '#fff', 'text-anchor="middle"') + T(1150, 760, 'tools: search · code · files · browser', 16, C.d),
        ['The model gets a goal (for example: fix a bug, book a trip).', 'It reasons step by step and chooses an action.', 'It calls a tool (search, run code, open a file) and reads the result.', 'It loops until the goal is met: an AI agent. Running this needs fast inference chips.']];
    },
    search() {
      let s = ''; const node = (x, y, v, col) => `<circle cx="${x}" cy="${y}" r="30" fill="url(#${col})" filter="url(#lGlow)"/>` + T(x, y + 6, v, 16, '#000', 'text-anchor="middle"');
      const L1 = [400, 800, 1200], L2 = [250, 400, 550, 650, 800, 950, 1050, 1200, 1350];
      L1.forEach((x, i) => { s += `<path d="M800 180 L${x} 380" stroke="#9fb0c2" opacity=".4"/>`; L2.slice(i * 3, i * 3 + 3).forEach(y => { s += `<path d="M${x} 380 L${y} 600" stroke="#9fb0c2" opacity=".3"/>`; }); });
      L2.forEach((x, i) => { s += node(x, 600, String([3, 12, 8, 2, 4, 6, 14, 5, 2][i]), 'lNode'); });
      L1.forEach((x, i) => { s += node(x, 380, ['3', '2', '2'][i], 'lNodeM'); });
      s += node(800, 180, '3', 'lNodeA') + dot('M800 180 L400 380 L250 600', C.a, 3, 0, 7);
      return [s + T(820, 150, 'MAX (my move)', 16, C.a) + T(1250, 380, 'MIN (opponent)', 16, C.m) + T(1250, 650, 'scores of positions', 16, C.c),
        ['Games and planning are searches over a tree of possible moves.', 'Minimax: I pick the move with the best result, assuming the opponent picks their best reply.', 'Alpha-beta pruning skips branches that cannot change the answer; A* uses a distance guess to find paths fast.', 'Deep Blue searched 200 million positions a second; AlphaGo added neural networks to guide the search.']];
    },
    mapreduce() {
      let s = ''; const ys = [200, 330, 460, 590];
      ys.forEach((y, i) => { s += box(200, y, 200, 90, C.c, 'data part ' + (i + 1), '') + box(560, y, 200, 90, C.m, 'map', 'count words') + arrow(400, y + 45, 555, y + 45, C.c); });
      [270, 520].forEach((y, k) => { s += box(1000, y, 220, 110, C.g, 'reduce ' + (k + 1), 'sum counts'); ys.forEach((y2, i) => { const p = `M760 ${y2 + 45} L1000 ${y + 55}`; s += `<path d="${p}" stroke="#FFC940" opacity=".25"/>` + dot(p, C.g, 2, i * 0.4 + k * 0.2, 4); }); });
      return [s + box(1340, 390, 180, 110, C.a, 'result', 'chip: 9,841') + arrow(1220, 325, 1335, 430, C.a) + arrow(1220, 575, 1335, 460, C.a) + T(200, 160, 'thousands of cheap servers work in parallel', 16, C.d),
        ['Huge data is split into parts stored on many servers.', 'MAP: every server processes its own part at the same time (here: count words).', 'SHUFFLE + REDUCE: results with the same key meet on one server and are combined.', 'If a server dies, its part is simply redone elsewhere. Hadoop (2006) and Spark (2010) brought this to every company.']];
    }
  };
  // which scene explains which milestone, and when the invention became really useful (REAL years)
  const MAP = {
    'The Turing machine': ['turing', 1945, 1951, 'Stored-program computers (1948) and the first commercial computer, UNIVAC I (1951), made the theory practical.'],
    'Colossus breaks codes': ['vonneumann', 1945, 1951, 'Secret until the 1970s; electronic computing went public with ENIAC (1946) and UNIVAC (1951).'],
    'ENIAC & the stored program': ['vonneumann', 1948, 1953, 'The Manchester Baby ran the first stored program in 1948; IBM 701 (1952) sold the idea to business.'],
    'The Turing test': ['agent', 1966, 2023, 'Simple chatbots (ELIZA 1966) fooled some people; large language models (2022-23) made natural conversation useful.'],
    'The first compiler': ['compiler', 1957, 1960, 'A-0 (1952) was crude; FORTRAN (1957) and COBOL (1959) made compilers mainstream.'],
    'Dartmouth: "Artificial Intelligence"': ['search', 1959, 1997, 'Early programs played checkers (1959); search-based AI became world class with Deep Blue (1997).'],
    'FORTRAN': ['datatypes', 1958, 1962, 'Within a few years most scientific computing was written in FORTRAN.'],
    'The perceptron: the first neural network': ['perceptron', 1989, 2012, 'Single-layer limits stalled it; multi-layer nets read cheques by 1989 and won ImageNet in 2012.'],
    'SABRE: data online': ['db', 1964, 1970, 'Fully online in 1964; banks and airlines copied it within the decade.'],
    'ELIZA, the first chatbot': ['agent', 1995, 2022, 'Chatbots stayed toys for decades; useful assistants arrived with large language models.'],
    'UNIX and the C language': ['unix', 1977, 1991, 'Licensed to universities (1970s), commercial UNIX (1980s), then Linux (1991) everywhere.'],
    'The relational database': ['db', 1979, 1985, 'Oracle (1979) and IBM DB2 (1983) turned Codd\'s paper into products.'],
    'Shakey the robot': ['search', 1972, 1990, 'A* and planning moved into games, maps and logistics software.'],
    'The graphical user interface': ['web', 1984, 1990, 'Apple Macintosh (1984) and Windows 3.0 (1990) took the Alto\'s ideas mainstream.'],
    'The first AI winter': ['perceptron', 1980, 1986, 'Expert systems (1980s) and backpropagation (1986) revived AI.'],
    'Personal computers & VisiCalc': ['db', 1979, 1983, 'VisiCalc (1979) and Lotus 1-2-3 (1983) made PCs essential in offices.'],
    'MS-DOS and the IBM PC': ['unix', 1982, 1990, 'Compatible clones (1982+) made DOS/Windows the standard.'],
    'Backpropagation': ['deepnet', 1989, 2012, 'Known since 1986, but only GPUs and big data (2012) made deep networks practical.'],
    'Linux and the World Wide Web': ['web', 1993, 1995, 'The Mosaic browser (1993) and Netscape (1994) made the Web popular; Linux took over servers.'],
    'Deep Blue beats Kasparov': ['search', 1997, 2000, 'Chess engines on ordinary PCs soon became stronger than any human.'],
    'Google: data at web scale': ['mapreduce', 2000, 2006, 'AdWords (2000) made it profitable; MapReduce (2004) and Hadoop (2006) spread the method.'],
    '"Data science" is born': ['mapreduce', 2008, 2012, 'Data scientists became a profession around 2008-12 with Python and R tools.'],
    'Hadoop & cloud computing': ['mapreduce', 2008, 2012, 'Cloud and Spark made big data affordable for every company by the 2010s.'],
    'iPhone, app stores and CUDA': ['cnn', 2008, 2012, 'The App Store (2008) exploded; CUDA found its killer app in deep learning (2012).'],
    'Watson wins Jeopardy!': ['search', 2011, 2018, 'Question answering moved into search engines and assistants.'],
    'AlexNet: deep learning takes off': ['cnn', 2013, 2016, 'Within a few years every photo app, phone and car vision system used deep learning.'],
    'AlphaGo and TPUs': ['deepnet', 2016, 2020, 'Reinforcement learning + TPUs led to AlphaFold (2020) for biology.'],
    'Transformers: "Attention is all you need"': ['transformer', 2018, 2022, 'BERT (2018) improved search; GPT-3 (2020) and ChatGPT (2022) showed the power of scale.'],
    'ChatGPT and large language models': ['transformer', 2022, 2024, 'Within two years assistants were used daily for writing, coding and research.'],
    'Nobel prizes for AI': ['deepnet', 2024, 2025, 'Recognition of 40 years of neural-network research.'],
    'AI agents and reasoning models': ['agent', 2025, 2027, 'Agents that use tools are moving from demos into daily work.']
  };
  U.SWMAP = MAP;
  U.swPick = U.swPick == null ? 0 : U.swPick;
  function lab() {
    const open = SE.SWHIST.map((e, i) => ({ e, i })).filter(z => SE.swUnlocked(z.e)); if (!open.length) return '<p class="muted">Nothing invented yet.</p>';
    if (!open.some(z => z.i === U.swPick)) U.swPick = open[open.length - 1].i;
    const e = SE.SWHIST[U.swPick], m = MAP[e.t] || ['vonneumann', e.y + 5, e.y + 10, ''], scene = (S[m[0]] || S.vonneumann)(), y = SE.yearFrac();
    const span = Math.max(1, m[2] - e.y), p = (v) => Math.max(0, Math.min(100, (v - e.y) / (span * 1.15) * 100));
    const phase = y < m[1] ? 'INNOVATION · making it useful' : y < m[2] ? 'ADOPTION · spreading' : 'MAINSTREAM';
    return `<div class="swpick">${open.map(z => `<button class="pill ${z.i === U.swPick ? 'on' : ''}" data-act="swPick" data-i="${z.i}">${z.e.y} · ${esc(z.e.t.length > 26 ? z.e.t.slice(0, 25) + '…' : z.e.t)}</button>`).join('')}</div>
      <div class="swstage"><svg viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid meet">${stage(scene[0], e.y + ' · ' + e.t)}</svg></div>
      <div class="grid2"><div class="panel"><h4 class="muted" style="margin:0 0 6px">HOW IT WORKS, STEP BY STEP</h4><ol class="swsteps">${scene[1].map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <div class="panel"><h4 class="muted" style="margin:0 0 6px">FROM INVENTION TO INNOVATION <span class="tag real">REAL YEARS</span></h4>
          <div class="innov"><div class="lane"><i class="inv" style="left:0;width:${p(m[1])}%"></i><i class="ino" style="left:${p(m[1])}%;width:${p(m[2]) - p(m[1])}%"></i><i class="adp" style="left:${p(m[2])}%;width:${100 - p(m[2])}%"></i>${y >= e.y ? `<b class="now" style="left:${p(Math.min(y, e.y + span * 1.15))}%"></b>` : ''}</div>
            <div class="lbl"><span>🔬 ${e.y} invention</span><span>⚙️ ${m[1]} useful</span><span>🚀 ${m[2]} everywhere</span></div></div>
          <p class="muted" style="font-size:12px">${esc(m[3])}</p><p style="font-size:12px">It took <b class="g">${m[1] - e.y} years</b> from the lab to the first useful products, and <b class="a">${m[2] - e.y} years</b> to be everywhere. Now (${Math.floor(y)}): <b class="c">${phase}</b>.</p>
          ${e.chip ? `<p class="a" style="font-size:12px">For chip makers: ${esc(e.chip)}</p>` : ''}</div></div>`;
  }
  U.swLab = lab;
  // add the lab as the first software sub-page
  const base = U.PAGES.software;
  U.PAGES.software = function () {
    if (U.swSub !== 'lab') return base().replace('<div class="subnav">', `<div class="subnav"><button data-act="swSub" data-v="lab"><i>🧪</i>Software lab</button>`);
    const html = base.call(null); // render the frame, then swap the body
    const i = html.indexOf('</div>', html.indexOf('<div class="subnav">'));
    return html.slice(0, i + 6).replace('<div class="subnav">', `<div class="subnav"><button class="on" data-act="swSub" data-v="lab"><i>🧪</i>Software lab</button>`) + lab();
  };
  Object.assign(U.ACT, { swPick: (el) => { U.swPick = +el.dataset.i; U.page(); } });
  // timeline cards: show the invention → useful years
  const cssAdd = document.createElement('style'); cssAdd.textContent = `
    .swpick { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; scrollbar-width: thin; } .swpick .pill { flex: 0 0 auto; }
    .swstage { border: 1px solid rgba(255,0,200,.45); border-radius: 14px; overflow: hidden; box-shadow: 0 0 30px rgba(255,0,200,.15); margin-bottom: 12px; background: #000; }
    .swstage svg { width: 100%; height: auto; display: block; }
    .swsteps { margin: 0; padding-left: 20px; font-size: 13px; } .swsteps li { margin: 6px 0; }
    .innov .lane { position: relative; height: 18px; background: #0c131b; border: 1px solid #1b2734; border-radius: 9px; overflow: hidden; margin: 8px 0 4px; }
    .innov .lane i { position: absolute; top: 0; bottom: 0; } .innov .inv { background: linear-gradient(90deg,#5a0050,#FF00C8); } .innov .ino { background: linear-gradient(90deg,#8a6200,#FFC940); } .innov .adp { background: linear-gradient(90deg,#4c6b00,#B6FF00); }
    .innov .now { position: absolute; top: -2px; bottom: -2px; width: 3px; background: #fff; box-shadow: 0 0 8px #fff; }
    .innov .lbl { display: flex; justify-content: space-between; font-size: 11px; color: #9fb0c2; }`;
  document.head.appendChild(cssAdd);
  if (U.HELP && U.HELP.software) U.HELP.software.push('🧪 Software lab: pick a milestone to see an animated diagram of how it works, the steps, and how long it took from invention to useful innovation to everywhere.');
})();
/* software teams: engineers + invention/innovation/growth stage of every software company */
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.softTeams = function () {
    const subs = SE.subs().filter(SE.isSoft); if (!subs.length) return '<p class="muted">No software companies yet. Start one above (or let the CEO do it: Leaders → give the CEO "Act" power).</p>';
    return `<h3>Your software teams</h3><table class="t"><tr><th>Company</th><th>Stage</th><th class="n">Engineers</th><th class="n">Quality</th><th class="n">World share</th><th class="n">Revenue / mo</th><th>Hire</th></tr>${subs.map(s => { const st = SE.subStage(s), l = s.hist[s.hist.length - 1] || {}; return `<tr><td>${SE.seg(s.seg).icon} <b>${esc(s.name)}</b></td><td><span class="tag ${st.k === 'growth' ? 'real' : st.k === 'innov' ? 'est' : 'syn'}">${st.k === 'inv' ? '🔬 ' : st.k === 'innov' ? '⚙️ ' : '🚀 '}${st.t}</span></td><td class="n c">${num(s.devs || 0)}</td><td class="n">${Math.round(s.quality)}</td><td class="n">${pct(s.share, 1)}</td><td class="n g">${fm(l.rev || 0)}</td><td><button class="btn sm acid" data-act="devHire" data-id="${s.id}" data-n="10">+10 (${fm(SE.devHireCost(10))})</button> <button class="btn sm" data-act="devHire" data-id="${s.id}" data-n="50">+50</button></td></tr>`; }).join('')}</table>
      <p class="muted" style="font-size:12px">Engineers cost ${fm(SE.devSalary())}/month each. More engineers = quality rises faster = more market share. New software goes 🔬 invention (first ~6 months) → ⚙️ innovation (~12 months, finding customers) → 🚀 growth.</p>`;
  };
  Object.assign(U.ACT, { devHire: (el) => { const w = SE.subHireDevs(el.dataset.id, +el.dataset.n); if (w) H.toast(w, 'bad'); else H.toast('Engineers hired.', 'good'); U.refresh(true); } });
})();
