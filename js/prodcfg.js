/* ============================================================================
 * SILICON EMPIRE - customizable product boards (DOM-free, loaded after ops.js)
 *  Every product line ships on a board you can customize: memory, power delivery (VRM),
 *  cooling, storage and I/O. Each level costs a one-off engineering fee, adds a little to
 *  the unit cost and makes the product more attractive. Level 0 = budget (cheaper, less appeal).
 *  Numbers are SIM; the part names follow real hardware.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$;
  SE.CFG_KEYS = { pc: ['mem', 'power', 'cool', 'store', 'io'], laptop: ['mem', 'power', 'cool', 'store', 'io'], work: ['mem', 'power', 'cool', 'store', 'io'], dc: ['mem', 'power', 'cool', 'store', 'io'],
    gpu: ['mem', 'power', 'cool', 'io'], tpu: ['mem', 'power', 'cool', 'io'], phone: ['mem', 'power', 'store', 'io'], mcu: ['mem', 'power', 'io'] };
  SE.CFG_TITLE = { mem: 'Memory', power: 'Power delivery (VRM)', cool: 'Cooling', store: 'Storage', io: 'I/O & connectivity' };
  const L = {
    mem: { pc: ['1 DIMM, single channel', '2 DIMMs, dual channel', '4 DIMMs, dual channel', '4 high-speed DIMMs'], work: ['4 DIMMs', '8 DIMMs', '12 DIMMs', '16 DIMMs'], dc: ['8 DIMMs', '12 DIMMs', '16 DIMMs', '24 DIMMs'],
      laptop: ['1 SO-DIMM', '2 SO-DIMMs', 'Soldered LPDDR', 'Fast LPDDR on package'], gpu: ['4 GDDR chips', '6 GDDR chips', '8 GDDR chips', '12 GDDR chips'], tpu: ['2 HBM stacks', '4 HBM stacks', '6 HBM stacks', '8 HBM stacks'],
      phone: ['4 GB LPDDR', '8 GB LPDDR', '12 GB LPDDR', '16 GB LPDDR'], mcu: ['1 KB SRAM', '4 KB SRAM', '16 KB SRAM', '64 KB SRAM'] },
    power: { def: ['4-phase VRM', '6-phase VRM', '10-phase VRM', '16-phase VRM'], phone: ['Basic PMIC', 'PMIC + charger', 'Dual PMIC', 'Dual PMIC + fast charge'], mcu: ['Linear regulator', 'Low-dropout regulator', 'Buck converter', 'Buck + battery charger'] },
    cool: { def: ['Passive heatsink', 'Fan cooler', 'Tower / dual-fan cooler', 'Liquid / vapor chamber'], laptop: ['Thin heatsink', 'Single fan', 'Dual fans', 'Vapor chamber + dual fans'], tpu: ['Air heatsink', 'Big air heatsink', 'Liquid cold plate', 'Immersion-ready cold plate'] },
    store: { def: ['No onboard SSD', '1 M.2 SSD slot', '2 M.2 SSD slots', '3 M.2 SSD slots'], phone: ['64 GB flash', '128 GB flash', '256 GB UFS', '1 TB UFS'] },
    io: { def: ['USB 2 + audio', 'USB 3 + Gigabit Ethernet', 'USB4 + 2.5 GbE + Wi-Fi', 'Thunderbolt + 10 GbE + Wi-Fi 7'], gpu: ['1 display output', '2 display outputs', '3 display outputs', '4 outputs + VR link'],
      tpu: ['1 chip-to-chip link', '2 links', '4 links', '6 links'], phone: ['USB 2', 'USB 3', 'USB 3 + Wi-Fi 6', 'USB4 + Wi-Fi 7 + 5G mmWave'], mcu: ['UART', 'UART + SPI + I²C', '+ USB device', '+ Ethernet / Wi-Fi'] }
  };
  SE.cfgLabel = (p, key, lvl) => { const t = L[key], arr = t[p.type] || t.def || t.pc; return arr[Math.max(0, Math.min(3, lvl))]; };
  SE.pcfg = (p) => p.cfg || (p.cfg = { mem: 1, power: 1, cool: 1, store: 1, io: 1 });
  const W = { mem: 0.04, power: 0.025, cool: 0.03, store: 0.02, io: 0.025 };   // appeal per level above 1
  SE.cfgAppeal = (p) => { const c = SE.pcfg(p), keys = SE.CFG_KEYS[p.type] || []; return keys.reduce((a, k) => a * (1 + W[k] * (c[k] - 1)), 1); };
  SE.cfgUnitAdd = (p, base) => { const c = SE.pcfg(p), keys = SE.CFG_KEYS[p.type] || []; return base * keys.reduce((a, k) => a + 0.03 * (c[k] - 1), 0); };
  SE.cfgCost = (p, lvl) => Math.round(SE.prodLaunchCost(SE.ptype(p.type)) * 0.05 * (lvl + 1) / 1000) * 1000;
  SE.cfgSet = function (pid, key, lvl) {
    const S = SE.S, p = SE.prods().find(x => x.id === pid); if (!p) return 'Not found.';
    if (!(SE.CFG_KEYS[p.type] || []).includes(key)) return 'This board has no ' + SE.CFG_TITLE[key] + ' option.';
    lvl = Math.max(0, Math.min(3, lvl | 0)); const c = SE.pcfg(p); if (c[key] === lvl) return '';
    const cost = lvl > c[key] ? SE.cfgCost(p, lvl) : 0; if (S.cash < cost) return 'The redesign costs ' + fmt$(cost) + '.';
    S.cash -= cost; S.month.exp += cost; S.month.capex = (S.month.capex || 0) + cost;
    const was = SE.cfgLabel(p, key, c[key]); c[key] = lvl;
    SE.logUp && SE.logUp('prod:' + p.type, p.name + ' board: ' + SE.CFG_TITLE[key] + ' ' + was + ' → ' + SE.cfgLabel(p, key, lvl), 'up');
    return '';
  };
  // hook into product sales: appeal and unit cost
  const baseAppeal = SE.prodAppeal; SE.prodAppeal = (p, price) => baseAppeal(p, price) * SE.cfgAppeal(p);
  const baseUC = SE.prodUnitCost; SE.prodUnitCost = (p) => { const b = baseUC(p); return b + SE.cfgUnitAdd(p, b); };
  const baseMonth = SE.productsMonth;
  SE.productsMonth = function () {
    const out = baseMonth();
    SE.prods().forEach(p => { const h = p.hist[p.hist.length - 1]; if (!h || h.d !== SE.S.day) return; const add = h.units * SE.cfgUnitAdd(p, SE.waferCost() / SE.goodDies(p.d) + SE.packCost() * SE.ptype(p.type).pack); h.cogs += add; h.gross -= add; out.cogs += add; });
    return out;
  };
  // the CTO suggests board upgrades that pay back
  SE.cfgAdvice = function () {
    const S = SE.S, out = [];
    SE.prods().forEach(p => {
      const c = SE.pcfg(p), now = SE.prodBestPrice(p).g; let best = null;
      (SE.CFG_KEYS[p.type] || []).forEach(k => { if (c[k] >= 3) return; c[k]++; const g = SE.prodBestPrice(p).g; c[k]--; const gain = g - now, cost = SE.cfgCost(p, c[k] + 1); if (gain > 0 && cost / gain < 18 && (!best || gain / cost > best.r)) best = { k, gain, cost, r: gain / cost }; });
      if (best) out.push({ role: 'cto', pri: 68, title: 'Upgrade ' + p.name + ' board: ' + SE.cfgLabel(p, best.k, c[best.k] + 1), reason: SE.CFG_TITLE[best.k] + ' ' + SE.cfgLabel(p, best.k, c[best.k]) + ' → ' + SE.cfgLabel(p, best.k, c[best.k] + 1) + ' makes the product more attractive: about ' + fmt$(best.gain) + ' more gross profit a month. Payback ' + Math.max(1, Math.round(best.cost / best.gain)) + ' months.', cost: best.cost, act: { t: 'cfg', id: p.id, k: best.k, v: c[best.k] + 1 } });
    });
    const reserve = (SE.fixedMonthly ? SE.fixedMonthly() : 0) * 3;
    out.forEach(a => { a.afford = a.cost <= S.cash; a.within = a.cost <= Math.max(0, S.cash - reserve); });
    return out;
  };
  const baseAdvice = SE.advice; SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().concat(SE.cfgAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice; SE.doAdvice = function (a) { if (a && a.act && a.act.t === 'cfg') { SE.advV++; return SE.cfgSet(a.act.id, a.act.k, a.act.v); } return baseDo(a); };
})(window.SE);
