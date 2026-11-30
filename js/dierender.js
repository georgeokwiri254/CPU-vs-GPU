/* ============================================================================
 * SILICON EMPIRE - realistic chip renderer (SVG), shared by every product design
 *  DIE.render(p, blocks, info, sel) draws a product chip the way a die photo looks:
 *  the package (QFP, flip-chip substrate, graphics card, AI interposer), the bare
 *  silicon with real-looking textures (standard-cell logic, SRAM arrays, I/O PHYs,
 *  analog circuits, matrix units), bond pads, bond wires, memory chips and traces,
 *  an iridescent sheen and neon linings.
 *  To add a NEW product type later: give it a layout in productsui.js; it gets a
 *  flip-chip package by default (PKG) and each block id is textured by TEX
 *  (default: logic). Nothing else is needed.
 * ==========================================================================*/
window.DIE = (function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = { c: '#00E5FF', m: '#FF00C8', a: '#B6FF00', g: '#FFC940' };
  const PKG = { mcu: 'qfp', gpu: 'card', tpu: 'interposer' };   // everything else: 'fc' (flip-chip on an organic substrate)
  const OFF_DIE = { gddr: 1, hbm: 1 };                          // drawn as separate memory chips, not on the die
  const TEX = {
    cache: 'mem', sram: 'mem', vmem: 'mem', flash: 'mem',
    imc: 'phy', io: 'phy', pcie: 'phy', serial: 'phy', gpio: 'phy', link: 'phy', ici: 'phy',
    pll: 'ana', osc: 'ana', adc: 'ana', pmu: 'ana', modem: 'ana',
    mxu: 'mxu', sm: 'sm', core: 'core', bigcore: 'core', littlecore: 'core'
  };

  /* seeded random so the texture is the same every frame */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* standard-cell logic: rows of cells of random width, metal straps on top */
  function logicTile() {
    const r = rng(7), tones = ['#3b3354', '#2d3a55', '#4a3b4f', '#36464f', '#514660', '#2a3046', '#5a4a3a'];
    let s = '<rect width="64" height="32" fill="#211d33"/>';
    for (let row = 0; row < 8; row++) { let x = 0; while (x < 64) { const w = 2 + Math.floor(r() * 7); s += `<rect x="${x}" y="${row * 4 + 0.4}" width="${Math.min(w, 64 - x) - 0.4}" height="3.2" fill="${tones[Math.floor(r() * tones.length)]}"/>`; x += w; } }
    for (let k = 0; k < 4; k++) s += `<rect x="0" y="${k * 8 + 3.6}" width="64" height=".5" fill="#9c8fb8" opacity=".28"/>`;
    s += '<rect x="20" y="0" width="1" height="32" fill="#c7a86a" opacity=".22"/><rect x="52" y="0" width="1" height="32" fill="#c7a86a" opacity=".22"/>';
    return s;
  }
  const DEFS = `<defs>
    <radialGradient id="dBg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#0a1414"/><stop offset=".7" stop-color="#050909"/><stop offset="1" stop-color="#020303"/></radialGradient>
    <pattern id="dWeave" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#10302a" stroke-width=".7" opacity=".55"/></pattern>
    <linearGradient id="dSi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2645"/><stop offset=".35" stop-color="#1b2338"/><stop offset=".7" stop-color="#2a1f37"/><stop offset="1" stop-color="#151b2b"/></linearGradient>
    <linearGradient id="dSheen" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#00E5FF" stop-opacity=".16"/><stop offset=".3" stop-color="#FF00C8" stop-opacity=".07"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".09"/><stop offset=".62" stop-color="#B6FF00" stop-opacity=".05"/><stop offset="1" stop-color="#FFC940" stop-opacity=".12"/></linearGradient>
    <linearGradient id="dSub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f4a2c"/><stop offset=".5" stop-color="#1b3020"/><stop offset="1" stop-color="#11211a"/></linearGradient>
    <linearGradient id="dEpoxy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f46"/><stop offset=".08" stop-color="#1d2126"/><stop offset="1" stop-color="#0a0b0d"/></linearGradient>
    <linearGradient id="dCavity" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d27a"/><stop offset=".4" stop-color="#b8892f"/><stop offset=".75" stop-color="#e5bd5c"/><stop offset="1" stop-color="#8d6216"/></linearGradient>
    <linearGradient id="dLeadH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".5" stop-color="#f1f4f7"/><stop offset="1" stop-color="#7d848c"/></linearGradient>
    <linearGradient id="dLeadV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d949c"/><stop offset=".5" stop-color="#f1f4f7"/><stop offset="1" stop-color="#7d848c"/></linearGradient>
    <linearGradient id="dInter" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4250"/><stop offset=".5" stop-color="#242a33"/><stop offset="1" stop-color="#323946"/></linearGradient>
    <linearGradient id="dHbm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b4f5a"/><stop offset=".45" stop-color="#2a2d35"/><stop offset="1" stop-color="#3d414b"/></linearGradient>
    <linearGradient id="dPcbCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1712"/><stop offset="1" stop-color="#050a08"/></linearGradient>
    <pattern id="tLogic" width="64" height="32" patternUnits="userSpaceOnUse">${logicTile()}</pattern>
    <pattern id="tMem" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="#1b2846"/><rect x=".6" y=".6" width="3.6" height="2.4" fill="#4b6fae"/><rect x="0" y="4.2" width="6" height=".5" fill="#8fa9d8" opacity=".35"/></pattern>
    <pattern id="tPhy" width="12" height="16" patternUnits="userSpaceOnUse"><rect width="12" height="16" fill="#2a2032"/><rect x="1" y="1" width="4" height="14" fill="#a68a52" opacity=".75"/><rect x="7" y="3" width="3" height="10" fill="#5d4a76"/><rect x="0" y="7.5" width="12" height="1" fill="#d9c38a" opacity=".35"/></pattern>
    <pattern id="tAna" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#1d1f2b"/><path d="M23 23m-18 0a18 18 0 1 0 36 0a18 18 0 1 0 -36 0M23 23m-13 0a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M23 23m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0" fill="none" stroke="#c99545" stroke-width="2.2" opacity=".75"/><rect x="21" y="0" width="4" height="9" fill="#c99545" opacity=".7"/></pattern>
    <pattern id="tMxu" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#101b2b"/><rect x="1" y="1" width="6.5" height="6.5" fill="#2f5d93"/><rect x="1" y="1" width="6.5" height="1.6" fill="#6fa3e0" opacity=".55"/></pattern>
    <pattern id="tRoute" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#1a1828"/><rect y="4.6" width="10" height=".8" fill="#6d6390" opacity=".35"/><rect x="4.6" width=".8" height="10" fill="#8a7a50" opacity=".22"/></pattern>
    <pattern id="tBga" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="3" fill="#c9a24a" opacity=".55"/></pattern>
    <filter id="dGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="dShadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".85"/></filter>
  </defs>`;

  const fill = (kind) => ({ mem: 'tMem', phy: 'tPhy', ana: 'tAna', mxu: 'tMxu', sm: 'tLogic', core: 'tLogic', logic: 'tLogic' }[kind] || 'tLogic');
  const R = (x, y, w, h, a) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" ${a || ''}/>`;

  /* the inside of one functional block */
  function blockBody(b, kind) {
    const { x, y, w, h } = b; let s = R(x, y, w, h, `fill="url(#${fill(kind)})"`);
    if (kind === 'core') {   // a CPU core: L1 caches on top, register file, FPU corner
      s += R(x + 3, y + 3, w - 6, h * 0.2, 'fill="url(#tMem)"') + R(x + 3, y + h * 0.2 + 5, w * 0.28, h * 0.22, 'fill="#3d3060" opacity=".85"') + R(x + w * 0.62, y + h * 0.62, w * 0.35, h * 0.34, 'fill="#283d5a" opacity=".75"');
    } else if (kind === 'sm') {   // shader cluster: register file band + 4 lanes
      s += R(x + 2, y + 2, w - 4, h * 0.22, 'fill="url(#tMem)"');
      for (let k = 0; k < 4; k++) s += R(x + 3 + k * (w - 6) / 4, y + h * 0.3, (w - 6) / 4 - 2, h * 0.66, 'fill="#2b3a58" opacity=".55"');
    } else if (kind === 'mem') {   // SRAM banks with decoder spines
      const cols = Math.max(1, Math.round(w / 120)), rows = Math.max(1, Math.round(h / 90));
      for (let i = 1; i < cols; i++) s += R(x + i * w / cols - 2, y, 4, h, 'fill="#5b4a2f" opacity=".8"');
      for (let j = 1; j < rows; j++) s += R(x, y + j * h / rows - 2, w, 4, 'fill="#5b4a2f" opacity=".8"');
    } else if (kind === 'mxu') {
      s += R(x + 3, y + 3, w - 6, 10, 'fill="#5a4a7a" opacity=".7"') + R(x + 3, y + 3, 10, h - 6, 'fill="#5a4a7a" opacity=".7"');
    }
    return s;
  }
  /* memory chips off the die */
  function memChip(b, kind) {
    const { x, y, w, h } = b;
    if (kind === 'hbm') {   // stacked DRAM dies on the interposer: show the layers
      let s = R(x, y, w, h, 'rx="3" fill="url(#dHbm)" stroke="#8892a0" stroke-width="1"') + R(x + 6, y + 6, w - 12, h - 12, 'fill="url(#tMem)" opacity=".55"');
      for (let k = 1; k < 8; k++) s += R(x, y + h - k * 5, w, 1, 'fill="#c0c8d4" opacity=".25"');
      return s + `<text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="#cfd8e3" opacity=".8">HBM · 8-HI</text>`;
    }
    return R(x, y, w, h, 'rx="4" fill="url(#dEpoxy)" stroke="#3a4048" stroke-width="1"') + `<circle cx="${x + 10}" cy="${y + 10}" r="3" fill="#555c64"/>` +
      `<text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#d8dde2" opacity=".85">GDDR</text><text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#9aa3ad">16 Gb · BGA</text>`;
  }

  function bbox(list) { const x0 = Math.min(...list.map(b => b.x)), y0 = Math.min(...list.map(b => b.y)), x1 = Math.max(...list.map(b => b.x + b.w)), y1 = Math.max(...list.map(b => b.y + b.h)); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
  function pads(D, step) {   // bond / bump pads around the die edge
    let s = ''; for (let x = D.x + 14; x < D.x + D.w - 10; x += step) s += R(x, D.y + 4, 6, 6, 'fill="#cdb886" opacity=".8"') + R(x, D.y + D.h - 10, 6, 6, 'fill="#cdb886" opacity=".8"');
    for (let y = D.y + 14; y < D.y + D.h - 10; y += step) s += R(D.x + 4, y, 6, 6, 'fill="#cdb886" opacity=".8"') + R(D.x + D.w - 10, y, 6, 6, 'fill="#cdb886" opacity=".8"'); return s;
  }
  function smd(x, y, vert) {   // a tiny decoupling capacitor
    return vert ? R(x, y, 9, 18, 'fill="#b9a27a"') + R(x, y, 9, 4, 'fill="#dfe3e8"') + R(x, y + 14, 9, 4, 'fill="#dfe3e8"') : R(x, y, 18, 9, 'fill="#b9a27a"') + R(x, y, 4, 9, 'fill="#dfe3e8"') + R(x + 14, y, 4, 9, 'fill="#dfe3e8"');
  }

  /* packages ------------------------------------------------------------- */
  function pkgQfp(D) {
    const P = { x: D.x - 110, y: D.y - 95, w: D.w + 220, h: D.h + 190 }, C = { x: D.x - 34, y: D.y - 34, w: D.w + 68, h: D.h + 68 }, n = 18;
    let s = '';
    for (let i = 0; i < n; i++) {   // gull-wing leads on four sides
      const fx = P.x + 30 + i * (P.w - 60) / (n - 1), fy = P.y + 30 + i * (P.h - 60) / (n - 1);
      s += R(fx - 5, P.y - 34, 10, 36, 'rx="2" fill="url(#dLeadV)"') + R(fx - 5, P.y + P.h - 2, 10, 36, 'rx="2" fill="url(#dLeadV)"') + R(P.x - 34, fy - 5, 36, 10, 'rx="2" fill="url(#dLeadH)"') + R(P.x + P.w - 2, fy - 5, 36, 10, 'rx="2" fill="url(#dLeadH)"');
    }
    s += `<g filter="url(#dShadow)">${R(P.x, P.y, P.w, P.h, 'rx="10" fill="url(#dEpoxy)" stroke="#4a525c" stroke-width="1.5"')}</g>`;
    s += `<circle cx="${P.x + 28}" cy="${P.y + 28}" r="9" fill="#14171b" stroke="#3b4148"/>`;
    s += R(C.x, C.y, C.w, C.h, 'rx="6" fill="url(#dCavity)" stroke="#6d4c12" stroke-width="2"');
    // lead fingers inside the cavity edge + gold bond wires from die pads
    let wires = '';
    for (let i = 0; i < n; i++) {
      const fx = C.x + 18 + i * (C.w - 36) / (n - 1), fy = C.y + 18 + i * (C.h - 36) / (n - 1), dx = D.x + 16 + i * (D.w - 32) / (n - 1), dy = D.y + 16 + i * (D.h - 32) / (n - 1);
      s += R(fx - 4, C.y + 4, 8, 14, 'fill="#ffe7a3"') + R(fx - 4, C.y + C.h - 18, 8, 14, 'fill="#ffe7a3"') + R(C.x + 4, fy - 4, 14, 8, 'fill="#ffe7a3"') + R(C.x + C.w - 18, fy - 4, 14, 8, 'fill="#ffe7a3"');
      wires += `<path d="M${fx} ${C.y + 12} Q${(fx + dx) / 2} ${C.y - 6} ${dx} ${D.y + 7}M${fx} ${C.y + C.h - 12} Q${(fx + dx) / 2} ${C.y + C.h + 6} ${dx} ${D.y + D.h - 7}M${C.x + 12} ${fy} Q${C.x - 6} ${(fy + dy) / 2} ${D.x + 7} ${dy}M${C.x + C.w - 12} ${fy} Q${C.x + C.w + 6} ${(fy + dy) / 2} ${D.x + D.w - 7} ${dy}"/>`;
    }
    return { under: s, over: `<g fill="none" stroke="#f6d77c" stroke-width="1.3" opacity=".9">${wires}</g>`, P };
  }
  function pkgFc(D) {
    const P = { x: D.x - 120, y: D.y - 100, w: D.w + 240, h: D.h + 200 };
    let s = `<g filter="url(#dShadow)">${R(P.x, P.y, P.w, P.h, 'rx="14" fill="url(#dSub)" stroke="#4f7a4a" stroke-width="1.5"')}</g>`;
    s += R(P.x + 8, P.y + 8, P.w - 16, P.h - 16, 'rx="10" fill="url(#tBga)" opacity=".35"');
    for (let x = P.x + 40; x < P.x + P.w - 40; x += 34) s += smd(x, D.y - 52, false) + smd(x, D.y + D.h + 42, false);
    for (let y = D.y; y < D.y + D.h - 10; y += 34) s += smd(D.x - 52, y, true) + smd(D.x + D.w + 42, y, true);
    s += R(D.x - 10, D.y - 10, D.w + 20, D.h + 20, 'rx="3" fill="#0c0f14" opacity=".85"');   // underfill
    return { under: s, over: '', P };
  }
  function pkgCard(D, mem) {
    const all = bbox(mem.concat([D])), P = { x: all.x - 40, y: all.y - 40, w: all.w + 80, h: all.h + 80 };
    let s = `<g filter="url(#dShadow)">${R(P.x, P.y, P.w, P.h, 'rx="16" fill="url(#dPcbCard)" stroke="#24402f" stroke-width="2"')}</g>` + R(P.x, P.y, P.w, P.h, 'rx="16" fill="url(#dWeave)"');
    // copper traces from every memory chip to the die
    mem.forEach(m => { const cy = m.y + m.h / 2, left = m.x < D.x, x0 = left ? m.x + m.w : m.x, x1 = left ? D.x - 30 : D.x + D.w + 30;
      for (let k = -3; k <= 3; k++) s += `<path d="M${x0} ${cy + k * 6} L${(x0 + x1) / 2} ${cy + k * 6} L${x1} ${D.y + D.h / 2 + k * 6 + (cy - D.y - D.h / 2) * 0.35}" fill="none" stroke="#b87333" stroke-width="1.6" opacity=".55"/>`; });
    const S = { x: D.x - 60, y: D.y - 60, w: D.w + 120, h: D.h + 120 };
    s += R(S.x, S.y, S.w, S.h, 'rx="10" fill="url(#dSub)" stroke="#4f7a4a" stroke-width="1.5"');
    for (let x = S.x + 24; x < S.x + S.w - 24; x += 30) s += smd(x, S.y + 14, false) + smd(x, S.y + S.h - 23, false);
    return { under: s, over: '', P };
  }
  function pkgInterposer(D, mem) {
    const all = bbox(mem.concat([D])), I = { x: all.x - 22, y: all.y - 22, w: all.w + 44, h: all.h + 44 }, P = { x: I.x - 70, y: I.y - 60, w: I.w + 140, h: I.h + 120 };
    let s = `<g filter="url(#dShadow)">${R(P.x, P.y, P.w, P.h, 'rx="14" fill="url(#dSub)" stroke="#4f7a4a" stroke-width="1.5"')}</g>` + R(P.x + 8, P.y + 8, P.w - 16, P.h - 16, 'rx="10" fill="url(#tBga)" opacity=".3"');
    for (let x = P.x + 30; x < P.x + P.w - 30; x += 32) s += smd(x, P.y + 18, false) + smd(x, P.y + P.h - 27, false);
    s += R(I.x, I.y, I.w, I.h, 'rx="4" fill="url(#dInter)" stroke="#9aa6b6" stroke-width="1"') + R(I.x, I.y, I.w, I.h, 'fill="url(#tRoute)" opacity=".35"');
    s += `<text x="${I.x + 10}" y="${I.y + I.h - 8}" font-family="JetBrains Mono" font-size="11" fill="#aeb9c7" opacity=".7">SILICON INTERPOSER · CoWoS-style 2.5D</text>`;
    return { under: s, over: '', P };
  }

  /* the whole chip --------------------------------------------------------- */
  function render(p, blocks, info, sel, title) {
    const pkg = PKG[p.type] || 'fc', on = blocks.filter(b => !OFF_DIE[b.id]), off = blocks.filter(b => OFF_DIE[b.id]);
    const B0 = bbox(on), D = { x: B0.x - 26, y: B0.y - 26, w: B0.w + 52, h: B0.h + 52 };
    const pk = pkg === 'qfp' ? pkgQfp(D) : pkg === 'card' ? pkgCard(D, off) : pkg === 'interposer' ? pkgInterposer(D, off) : pkgFc(D);
    let g = `<rect x="-400" y="-300" width="2400" height="1500" fill="url(#dBg)"/><rect x="-400" y="-300" width="2400" height="1500" fill="url(#dWeave)" opacity=".5"/>`;
    g += pk.under;
    // the die: silicon, routing, pads
    g += `<g filter="url(#dShadow)">${R(D.x, D.y, D.w, D.h, 'rx="3" fill="url(#dSi)"')}</g>` + R(D.x, D.y, D.w, D.h, 'fill="url(#tRoute)" opacity=".8"') + pads(D, 18);
    const hot = (b, body) => {
      const inf = info[b.id] || ['Block', 'c', '', ''], c = COL[inf[1]] || COL.c, hid = 'b_' + b.id + ':' + p.id, isSel = sel === hid;
      const fs = Math.max(9, Math.min(15, b.w / 10)), tw = Math.min(b.w - 8, String(b.label).length * fs * 0.62 + 14);
      return `<g class="hot${isSel ? ' sel' : ''}" data-id="${hid}" data-tip="${esc(inf[0] + ': ' + inf[2])}">${body}` +
        R(b.x, b.y, b.w, b.h, `fill="${c}" opacity="${isSel ? 0.2 : 0.08}"`) + R(b.x + .5, b.y + .5, b.w - 1, b.h - 1, `fill="none" stroke="${c}" stroke-opacity="${isSel ? 1 : 0.7}" stroke-width="${isSel ? 2.6 : 1.3}"`) +
        (b.w > 40 && b.h > 22 ? R(b.x + b.w / 2 - tw / 2, b.y + b.h / 2 - fs * 0.85, tw, fs * 1.6, 'rx="4" fill="#05070b" opacity=".72"') + `<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2 + fs * 0.35}" text-anchor="middle" font-family="JetBrains Mono" font-size="${fs.toFixed(1)}" fill="${c}" style="text-transform:uppercase">${esc(b.label)}</text>` : '') +
        `<rect class="hl" x="${b.x - 4}" y="${b.y - 4}" width="${b.w + 8}" height="${b.h + 8}" rx="6"/></g>`;
    };
    on.forEach(b => { g += hot(b, blockBody(b, TEX[b.id] || 'logic')); });
    g += R(D.x, D.y, D.w, D.h, 'fill="url(#dSheen)" pointer-events="none"');
    g += `<rect x="${D.x - 2}" y="${D.y - 2}" width="${D.w + 4}" height="${D.h + 4}" rx="4" fill="none" stroke="#00E5FF" stroke-opacity=".75" stroke-width="1.6" filter="url(#dGlow)" pointer-events="none"/>`;
    g += pk.over;
    off.forEach(b => { g += hot(b, memChip(b, b.id)); });
    // neon frame and corner brackets around the package
    const P = pk.P, F = { x: P.x - 50, y: P.y - 50, w: P.w + 100, h: P.h + 100 }, k = 30;
    g += `<g fill="none" stroke="#FF00C8" stroke-width="2.2" filter="url(#dGlow)" pointer-events="none"><path d="M${F.x} ${F.y + k}V${F.y}H${F.x + k}M${F.x + F.w - k} ${F.y}H${F.x + F.w}V${F.y + k}M${F.x + F.w} ${F.y + F.h - k}V${F.y + F.h}H${F.x + F.w - k}M${F.x + k} ${F.y + F.h}H${F.x}V${F.y + F.h - k}"/></g>`;
    g += `<text x="${F.x + 4}" y="${F.y - 14}" font-family="Orbitron" font-size="22" fill="#B6FF00" filter="url(#dGlow)">${esc(title)}</text>`;
    g += `<text x="${F.x + F.w}" y="${F.y - 14}" text-anchor="end" font-family="JetBrains Mono" font-size="13" fill="#7d8b99">${esc({ qfp: 'QFP package · lid removed (decapped) · gold bond wires', fc: 'Flip-chip on organic substrate · heat spreader removed', card: 'Graphics card · GPU die on substrate · GDDR memory around it', interposer: '2.5D package · die + HBM stacks on a silicon interposer' }[pkg])}</text>`;
    return { defs: DEFS, body: g, frame: F };
  }
  return { render, PKG, TEX, COL };
})();
