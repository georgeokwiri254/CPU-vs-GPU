/* ============================================================================
 * SILICON EMPIRE - board realism kit (loaded after productsui.js, before prodboard.js)
 *  Makes the SVG boards look like close-up photos of real hardware:
 *  - solder-mask grain (a noise tile rendered ONCE on a canvas, so zooming stays fast)
 *  - studio lighting: soft key light, glossy sheen, vignette
 *  - dense copper routing: trace bundles with 45° bends, vias, ground-pour hatching
 *  - silkscreen outlines and reference designators (U1, C12, J3...)
 *  - hundreds of tiny SMD resistors / capacitors around the chips
 *  - 3D-shaded chip bodies with bevels, highlights, laser marking and pin-1 dot
 *  Everything is deterministic (seeded), so a board looks the same every redraw.
 * ==========================================================================*/
window.BFX = (function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f1 = (n) => (+n).toFixed(1);
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

  /* ---------------------------------------------------------------- solder-mask grain tile (made once) */
  let NOISE = '';
  try {
    const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), im = x.createImageData(160, 160), r = rng(7);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 90 + (r() < 0.012 ? 70 : 0); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    // a few glass-fibre weave streaks
    x.globalAlpha = 0.08; x.strokeStyle = '#ffffff'; for (let k = 0; k < 18; k++) { x.beginPath(); const y0 = r() * 160; x.moveTo(0, y0); x.lineTo(160, y0 + (r() - 0.5) * 6); x.stroke(); }
    NOISE = c.toDataURL('image/png');
  } catch (e) { NOISE = ''; }

  const DEFS = `<defs>
    ${NOISE ? `<pattern id="fxNoise" width="160" height="160" patternUnits="userSpaceOnUse"><image href="${NOISE}" width="160" height="160"/></pattern>` : ''}
    <radialGradient id="fxKey" cx="28%" cy="18%" r="85%"><stop offset="0" stop-color="#ffffff" stop-opacity=".13"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".02"/><stop offset="1" stop-color="#000000" stop-opacity=".42"/></radialGradient>
    <linearGradient id="fxSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#bfffe6" stop-opacity=".07"/><stop offset=".52" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <pattern id="fxPour" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="none"/><rect width="9" height="1.6" fill="#3fa070" opacity=".22"/></pattern>
    <linearGradient id="fxChip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f46"/><stop offset=".07" stop-color="#25292e"/><stop offset=".85" stop-color="#121417"/><stop offset="1" stop-color="#08090b"/></linearGradient>
    <linearGradient id="fxChipHi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="fxPad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#d9ad52"/><stop offset="1" stop-color="#a77a26"/></linearGradient>
    <linearGradient id="fxTin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#a9b1ba"/><stop offset="1" stop-color="#dfe4e8"/></linearGradient>
    <filter id="fxSoft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".7"/></filter>
  </defs>`;

  /* ---------------------------------------------------------------- surfaces & light */
  // shape = SVG path/rect markup of the board outline (used as a clip so effects stay on the PCB)
  function surface(id, shapeMarkup) {
    return `<clipPath id="clip_${id}">${shapeMarkup}</clipPath><g clip-path="url(#clip_${id})" style="pointer-events:none">${NOISE ? `<rect x="-200" y="-200" width="2000" height="1300" fill="url(#fxNoise)" opacity=".16"/>` : ''}<rect x="-200" y="-200" width="2000" height="1300" fill="url(#fxSheen)"/></g>`;
  }
  const light = () => `<rect x="-400" y="-300" width="2400" height="1500" fill="url(#fxKey)" style="pointer-events:none"/>`;

  /* ---------------------------------------------------------------- copper routing */
  function chamfer(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, c = Math.min(Math.abs(dx), Math.abs(dy)) * 0.6;
    return `M${f1(ax)} ${f1(ay)} L${f1(bx - Math.sign(dx) * c)} ${f1(ay)} L${f1(bx)} ${f1(ay + Math.sign(dy) * c)} L${f1(bx)} ${f1(by)}`;
  }
  // n parallel traces between two points (looks like a real bus), with vias at the ends
  function bundle(ax, ay, bx, by, n, color, opac) {
    let s = ''; const off = 5;
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * off; s += `<path d="${chamfer(ax + o, ay + o, bx + o, by + o)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-opacity="${opac}" stroke-linejoin="round"/>`; }
    return s;
  }
  const via = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="url(#fxPad)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.4" fill="#05110b"/>`;
  // decorative routing that fills the board like a real multilayer PCB
  function routing(parts, box, seed) {
    const r = rng(seed); let s = '';
    // ground pour hatching in two corners
    s += `<rect x="${box.x + 20}" y="${box.y + box.h * 0.62}" width="${box.w * 0.22}" height="${box.h * 0.33}" fill="url(#fxPour)"/><rect x="${box.x + box.w * 0.76}" y="${box.y + 22}" width="${box.w * 0.2}" height="${box.h * 0.26}" fill="url(#fxPour)"/>`;
    const cen = parts.map(p => ({ x: p.x + p.w / 2, y: p.y + p.h / 2, p }));
    for (let i = 0; i < cen.length; i++) {
      const a = cen[i], near = cen.filter(q => q !== a).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)), b = near[Math.floor(r() * Math.min(2, near.length))]; if (!b || Math.hypot(b.x - a.x, b.y - a.y) > 520) continue;   // real boards route between neighbours
      const n = 3 + Math.floor(r() * 6), col = r() < 0.25 ? '#4fbf86' : '#2f7a55';
      s += bundle(a.x + (r() - 0.5) * a.p.w * 0.5, a.y + (r() - 0.5) * a.p.h * 0.5, b.x + (r() - 0.5) * b.p.w * 0.5, b.y + (r() - 0.5) * b.p.h * 0.5, n, col, 0.55);
    }
    // stray short traces + vias everywhere (fan-out)
    for (let k = 0; k < 160; k++) {
      const x = box.x + 25 + r() * (box.w - 50), y = box.y + 25 + r() * (box.h - 50), L = 14 + r() * 50, dir = Math.floor(r() * 4);
      const ex = x + [L, -L, L * 0.7, -L * 0.7][dir], ey = y + [0, 0, L * 0.7, L * 0.7][dir];
      s += `<path d="M${f1(x)} ${f1(y)} L${f1(ex)} ${f1(ey)}" stroke="#2f7a55" stroke-width="1.3" stroke-opacity=".5"/>` + via(ex, ey);
    }
    // stitching vias along the edges
    for (let x = box.x + 40; x < box.x + box.w - 30; x += 46) s += via(x, box.y + 12) + via(x, box.y + box.h - 12);
    return `<g style="pointer-events:none">${s}</g>`;
  }

  /* ---------------------------------------------------------------- SMD passives sprinkled around the chips */
  function passives(parts, box, seed, count) {
    const r = rng(seed + 99); let s = ''; const placed = [];
    const hit = (x, y, w, h) => parts.some(p => x < p.x + p.w + 6 && x + w > p.x - 6 && y < p.y + p.h + 6 && y + h > p.y - 6) || placed.some(q => x < q.x + q.w + 3 && x + w > q.x - 3 && y < q.y + q.h + 3 && y + h > q.y - 3);
    for (let k = 0, tries = 0; k < (count || 220) && tries < 3000; tries++) {
      // cluster near a random chip (decoupling caps sit close to their chip)
      const p = parts[Math.floor(r() * parts.length)], near = r() < 0.75;
      const x = near ? p.x - 30 + r() * (p.w + 60) : box.x + 20 + r() * (box.w - 40), y = near ? p.y - 30 + r() * (p.h + 60) : box.y + 20 + r() * (box.h - 40);
      const vert = r() < 0.4, big = r() < 0.15, w = vert ? (big ? 8 : 6) : (big ? 16 : 11), h = vert ? (big ? 16 : 11) : (big ? 8 : 6);
      if (x < box.x + 8 || y < box.y + 8 || x + w > box.x + box.w - 8 || y + h > box.y + box.h - 8 || hit(x, y, w, h)) continue;
      placed.push({ x, y, w, h }); k++;
      const kind = r(); const body = kind < 0.45 ? '#c7a77c' : kind < 0.8 ? '#16181b' : '#5f4a2a';   // ceramic cap · resistor · tantalum
      s += vert ? `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx=".8" fill="${body}"/><rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h * 0.24}" fill="url(#fxTin)"/><rect x="${f1(x)}" y="${f1(y + h * 0.76)}" width="${w}" height="${h * 0.24}" fill="url(#fxTin)"/>`
        : `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx=".8" fill="${body}"/><rect x="${f1(x)}" y="${f1(y)}" width="${w * 0.24}" height="${h}" fill="url(#fxTin)"/><rect x="${f1(x + w * 0.76)}" y="${f1(y)}" width="${w * 0.24}" height="${h}" fill="url(#fxTin)"/>`;
    }
    return `<g style="pointer-events:none">${s}</g>`;
  }

  /* ---------------------------------------------------------------- silkscreen */
  const PREFIX = { cpu: 'U', socket: 'U', dimm: 'J', sodimm: 'U', vrm: 'L', pcie: 'J', nvme: 'J', pch: 'U', io: 'J', bios: 'U', cmos: 'BT', atx: 'J', sata: 'J', fan: 'FAN', gddr: 'U', hbm: 'U', edge: 'P', disp: 'J', bmc: 'U', nic: 'J', ici: 'J', pmic: 'U', modem: 'U', rf: 'U', ufs: 'U', cam: 'J', bat: 'J', usb: 'J', crystal: 'Y', reg: 'U', header: 'J', led: 'D', btn: 'SW' };
  function silk(parts) {
    const n = {}; let s = '';
    parts.forEach(p => {
      const pre = PREFIX[p.kind] || 'U'; n[pre] = (n[pre] || 0) + 1; const ref = pre + n[pre];
      s += `<rect x="${f1(p.x - 5)}" y="${f1(p.y - 5)}" width="${f1(p.w + 10)}" height="${f1(p.h + 10)}" rx="3" fill="none" stroke="#e9efe9" stroke-opacity=".45" stroke-width="1.1" stroke-dasharray="${p.kind === 'fan' ? '4 4' : 'none'}"/>`;
      s += `<path d="M${f1(p.x - 5)} ${f1(p.y + 9)} L${f1(p.x - 5)} ${f1(p.y - 5)} L${f1(p.x + 9)} ${f1(p.y - 5)}" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="2"/>`;
      s += `<text x="${f1(p.x - 4)}" y="${f1(p.y - 9)}" font-family="JetBrains Mono" font-size="10" fill="#e9efe9" fill-opacity=".7">${ref}</text>`;
    });
    return `<g style="pointer-events:none">${s}</g>`;
  }
  const label = (x, y, txt, size) => `<text x="${x}" y="${y}" font-family="Orbitron" font-size="${size || 14}" fill="#e9efe9" fill-opacity=".55" letter-spacing="2" style="pointer-events:none">${esc(txt)}</text>`;

  /* ---------------------------------------------------------------- 3D chip body */
  function chip3d(r, mark, sub, pins) {
    const { x, y, w, h } = r; let s = '';
    if (pins) { const n = Math.max(4, Math.min(14, Math.round(w / 9))); for (let i = 0; i < n; i++) { const px = x + 5 + i * (w - 10) / (n - 1) - 1.6; s += `<rect x="${f1(px)}" y="${f1(y - 5)}" width="3.2" height="6" fill="url(#fxTin)"/><rect x="${f1(px)}" y="${f1(y + h - 1)}" width="3.2" height="6" fill="url(#fxTin)"/>`; } }
    s += `<g filter="url(#fxSoft)"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="2.5" fill="url(#fxChip)"/></g>`;
    s += `<rect x="${f1(x + 1.5)}" y="${f1(y + 1.5)}" width="${f1(w - 3)}" height="${f1(h - 3)}" rx="2" fill="url(#fxChipHi)"/><rect x="${f1(x)}" y="${f1(y + h - 3)}" width="${f1(w)}" height="3" fill="#000" opacity=".45"/>`;
    s += `<circle cx="${f1(x + 6)}" cy="${f1(y + 6)}" r="2.2" fill="#0a0b0c" stroke="#4b5158" stroke-width=".6"/>`;
    if (mark) s += `<text x="${f1(x + w / 2)}" y="${f1(y + h / 2 + (sub ? -1 : 4))}" text-anchor="middle" font-family="JetBrains Mono" font-size="${Math.min(12, w / 6).toFixed(1)}" fill="#c9cfd5" fill-opacity=".8" letter-spacing=".5">${esc(mark)}</text>`;
    if (sub) s += `<text x="${f1(x + w / 2)}" y="${f1(y + h / 2 + 12)}" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="#8f979f" fill-opacity=".8">${esc(sub)}</text>`;
    return s;
  }

  return { DEFS, surface, light, routing, bundle, chamfer, via, passives, silk, label, chip3d, hash, rng };
})();
/* the original 1971 board gets the same mask grain, sheen and studio light (its parts stay as they are) */
(function () {
  if (!window.BOARD || !BOARD.render) return;
  const base = BOARD.render, SHAPE71 = '<path d="M40 30 H1560 V780 H1430 V862 H835 V810 H795 V862 H170 V780 H40 Z"/>';
  BOARD.render = function () {
    const s = base.apply(this, arguments), i = s.lastIndexOf('</g>'); if (i < 0) return s;
    return s.slice(0, i).replace('<g id="cam"', BFX.DEFS + '<g id="cam"') + BFX.surface('b71', SHAPE71) + BFX.light() + s.slice(i);
  };
})();
