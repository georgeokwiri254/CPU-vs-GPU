/* ============================================================================
 * SILICON EMPIRE - installing NEW chips and parts on boards (DOM-free, after prodwise.js)
 *  1) The 1971 board: the CTO installs extra ROM, RAM and I/O chips in empty sockets
 *     when they pay back (what-if on the best-price gross margin).
 *  2) Product boards: add-on parts that are NOT on the board until you install them
 *     (security chip, AI engine, Wi-Fi module, DPU, post-quantum engine...). Each costs a
 *     one-off design fee and a little unit cost, and makes the product more attractive.
 *     The CTO installs the ones that pay back (the CEO covers when the CTO cannot act).
 *  Real years and examples; appeal and cost numbers are SIM.
 * ==========================================================================*/
(function (SE) {
  const fmt$ = SE.fmt$, ALL = ['pc', 'laptop', 'work', 'dc', 'phone', 'gpu', 'tpu'];
  // appeal = attractiveness gain, unit = extra unit cost (share of the base unit cost), fee = one-off design fee (share of the launch cost)
  SE.ADDONS = [
    { id: 'ecc', icon: '✅', name: 'ECC memory controller', types: ['work', 'dc'], from: 1985, appeal: 0.04, unit: 0.01, fee: 0.02,
      desc: 'Adds an extra memory chip per module and checking logic that finds and fixes flipped bits. Servers must not crash from one cosmic ray.', real: 'IBM mainframes, Sun and DEC workstations; every Xeon/EPYC server' },
    { id: 'oc', icon: '⚡', name: 'Overclocking controller & dual BIOS', types: ['pc', 'gpu'], from: 1998, appeal: 0.03, unit: 0.01, fee: 0.02,
      desc: 'A clock generator and voltage controller enthusiasts can tune, plus a backup firmware chip in case an experiment goes wrong.', real: 'ABIT BP6 (1999), Gigabyte DualBIOS (1999), ASUS ROG (2006)' },
    { id: 'wifi', icon: '📶', name: 'Wi-Fi & Bluetooth module', types: ['laptop', 'pc', 'mcu'], from: 1999, appeal: 0.04, unit: 0.03, fee: 0.03,
      desc: 'A small radio module and antenna connectors: no cable needed. For microcontrollers it turns a gadget into an Internet-of-Things device.', real: '802.11b (1999), Intel Centrino (2003), Espressif ESP8266 (2014)' },
    { id: 'tpm', icon: '🔐', name: 'Security chip (TPM / secure enclave)', types: ['pc', 'laptop', 'work', 'dc', 'phone'], from: 2003, appeal: 0.03, unit: 0.01, fee: 0.03,
      desc: 'Stores encryption keys in tamper-proof hardware and checks that the start-up software has not been changed (secure boot).', real: 'TPM 1.2 (2003), Apple Secure Enclave (2013), Windows 11 needs TPM 2.0 (2021)' },
    { id: 'sensor', icon: '🌡️', name: 'Sensor hub co-processor', types: ['phone', 'mcu'], from: 2013, appeal: 0.03, unit: 0.02, fee: 0.02,
      desc: 'A tiny always-on chip that reads motion, temperature and light sensors while the main processor sleeps: longer battery life.', real: 'Apple M7 motion co-processor (2013), Bosch sensor hubs' },
    { id: 'npu', icon: '🧠', name: 'AI engine (NPU)', types: ['phone', 'laptop', 'pc'], from: 2017, appeal: 0.07, unit: 0.05, fee: 0.06,
      desc: 'A matrix-multiply engine for neural networks on the device itself: face unlock, photo enhancement, voice, local AI assistants.', real: 'Apple Neural Engine (A11, 2017), Huawei Kirin 970 (2017), Intel Core Ultra (2023), Copilot+ PCs (2024)' },
    { id: 'dpu', icon: '🌐', name: 'SmartNIC / DPU', types: ['dc', 'tpu'], from: 2019, appeal: 0.05, unit: 0.04, fee: 0.05,
      desc: 'A network card with its own processor that handles networking, storage and security, freeing the main chips for customer work.', real: 'AWS Nitro (2017), NVIDIA BlueField (2019), AMD Pensando (2022)' },
    { id: 'pqc', icon: '🛡️', name: 'Post-quantum crypto engine', types: ALL, req: 'q_pqc', from: 2024, appeal: 0.04, unit: 0.015, fee: 0.04,
      desc: 'Hardware for the new NIST encryption standards (ML-KEM, ML-DSA) that quantum computers cannot break. Worth twice as much after Q-Day.', real: 'NIST FIPS 203/204 (Aug 2024); PQC in HSMs and secure elements (2024-2025)' },
    { id: 'cpo', icon: '💡', name: 'Co-packaged optics', types: ['tpu', 'dc'], from: 2026, est: true, appeal: 0.06, unit: 0.05, fee: 0.08,
      desc: 'Lasers and optical engines right next to the chip instead of pluggable modules: far less power per bit for AI clusters.', real: 'NVIDIA Quantum-X / Spectrum-X Photonics (2025-26), Broadcom CPO switches (EST future boards)' }
  ];
  SE.addon = (id) => SE.ADDONS.find(a => a.id === id);
  SE.addonsOf = (p) => { const c = SE.pcfg(p); return c.add || (c.add = {}); };
  SE.addonOpen = (a) => (SE.yearFrac() >= a.from || SE.S.mode === 'alt') && (!a.req || (SE.S.research[a.req] && SE.S.research[a.req].state === 'done'));
  SE.addonsFor = (p) => SE.ADDONS.filter(a => a.types.includes(p.type));
  SE.addonFee = (p, a) => Math.round(SE.prodLaunchCost(SE.ptype(p.type)) * a.fee / 1000) * 1000;
  const an = (s) => (/^[AEIOU]/i.test(s) ? 'an ' : 'a ') + s;
  const appealOf = (a) => a.appeal * (a.id === 'pqc' && SE.S.qc && SE.S.qc.qday ? 2 : 1);

  // plug into the board customization hooks (prodcfg.js): appeal and unit cost
  const baseAppeal = SE.cfgAppeal, baseUnit = SE.cfgUnitAdd;
  SE.cfgAppeal = (p) => { const add = SE.addonsOf(p); return SE.addonsFor(p).reduce((m, a) => add[a.id] ? m * (1 + appealOf(a)) : m, baseAppeal(p)); };
  SE.cfgUnitAdd = (p, base) => { const add = SE.addonsOf(p); return baseUnit(p, base) + base * SE.addonsFor(p).reduce((s, a) => s + (add[a.id] ? a.unit : 0), 0); };

  SE.addonInstall = function (pid, aid) {
    const S = SE.S, p = SE.prods().find(x => x.id === pid), a = SE.addon(aid); if (!p || !a) return 'Not found.';
    if (!a.types.includes(p.type)) return 'A ' + SE.ptype(p.type).name + ' board has no place for this part.';
    if (!SE.addonOpen(a)) return a.req && SE.yearFrac() >= a.from ? 'Research "' + (SE.RESEARCH.find(r => r.id === a.req) || {}).name + '" first.' : 'Available from ' + a.from + '.';
    const add = SE.addonsOf(p); if (add[aid]) return 'Already installed.';
    const fee = SE.addonFee(p, a); if (S.cash < fee) return 'Designing it in costs ' + fmt$(fee) + '.';
    S.cash -= fee; S.month.exp += fee; S.month.capex = (S.month.capex || 0) + fee; add[aid] = S.day;
    SE.logUp('prod:' + p.type, p.name + ': installed ' + a.name, 'up');
    SE.news('BOARD: ' + p.name + ' now ships with a ' + a.name + ' (' + fmt$(fee) + ' design fee).', 'good'); SE.advV = (SE.advV || 0) + 1; return '';
  };
  SE.addonRemove = function (pid, aid) {
    const p = SE.prods().find(x => x.id === pid), a = SE.addon(aid); if (!p || !a) return 'Not found.';
    const add = SE.addonsOf(p); if (!add[aid]) return 'Not installed.'; delete add[aid];
    SE.logUp('prod:' + p.type, p.name + ': removed ' + a.name, 'up'); SE.news('BOARD: ' + a.name + ' removed from ' + p.name + ' to save unit cost.', 'info'); SE.advV = (SE.advV || 0) + 1; return '';
  };
  // what-if: monthly gross change from installing (or removing) one part, at the best price
  SE.addonGain = function (p, aid, on) {
    const add = SE.addonsOf(p), was = add[aid], g0 = SE.prodBestPrice(p).g;
    if (on) add[aid] = 1; else delete add[aid];
    const g1 = SE.prodBestPrice(p).g; if (was) add[aid] = was; else delete add[aid];
    return g1 - g0;
  };

  /* ------------------------------------------------------------ the 1971 board: install chips in empty sockets */
  function socketGain(what) {
    const b = SE.S.board, j = b[what], g0 = SE.bestPrice().g; b[what] = j + 1; const g1 = SE.bestPrice().g; b[what] = j; return g1 - g0;
  }
  const SOCK = { rom: ['ROM chip', 'more program space: the calculator can do more functions'], ram: ['RAM chip', 'more data memory for numbers and results'], io: ['I/O shift register', '10 more output lines for printers and displays'] };

  function partsAdvice() {
    const S = SE.S, out = [], reserve = SE.fixedMonthly() * 3;
    if (S.production) ['rom', 'ram', 'io'].forEach(w => {
      if (SE.upgradeCheck(w)) return;
      const gain = socketGain(w), cost = SE.UPGRADES[w].cost;
      if (gain > 0 && cost / gain < 12) out.push({ role: 'cto', pri: 71, title: 'Install ' + (w === 'io' ? 'an ' : 'a ') + SOCK[w][0] + ' in an empty socket', reason: 'Adds ' + SOCK[w][1] + '. At the best price this adds about ' + fmt$(gain) + ' gross a month for a ' + fmt$(cost) + ' part: payback ' + Math.max(1, Math.ceil(cost / gain)) + ' month(s).', cost, act: { t: 'upgrade', what: w } });
    });
    SE.prods().forEach(p => {
      const add = SE.addonsOf(p); let best = null;
      SE.addonsFor(p).forEach(a => {
        if (add[a.id] || !SE.addonOpen(a)) return;
        const gain = SE.addonGain(p, a.id, true), fee = SE.addonFee(p, a);
        if (gain > 0 && fee / gain < 18 && (!best || gain / fee > best.r)) best = { a, gain, fee, r: gain / fee };
      });
      if (best) out.push({ role: 'cto', pri: 70, title: 'Install ' + an(best.a.name) + ' on ' + p.name, reason: best.a.desc.split('. ')[0] + '. It makes the product more attractive: about ' + fmt$(best.gain) + ' more gross a month for a ' + fmt$(best.fee) + ' design fee (payback ' + Math.max(1, Math.ceil(best.fee / best.gain)) + ' months).', cost: best.fee, act: { t: 'addon', id: p.id, a: best.a.id } });
      // a part that no longer pays for itself (its unit cost is higher than the extra sales)
      SE.addonsFor(p).forEach(a => { if (!add[a.id] || S.day - add[a.id] < 365) return; const g = SE.addonGain(p, a.id, false);
        if (g > 1000) out.push({ role: 'cto', pri: 60, title: 'Remove the ' + a.name + ' from ' + p.name, reason: 'Customers no longer pay for it: dropping it adds about ' + fmt$(g) + ' gross a month (lower unit cost).', cost: 0, act: { t: 'addonOff', id: p.id, a: a.id } }); });
    });
    out.forEach(a => { a.afford = !a.cost || a.cost <= S.cash; a.within = !a.cost || a.cost <= Math.max(0, S.cash - reserve); });
    return out;
  }
  SE.partsAdvice = partsAdvice;
  const baseAdvice = SE.advice;
  SE.advice = function () { const S = SE.S; if (!S.staff) return []; return baseAdvice().concat(partsAdvice()).sort((a, b) => b.pri - a.pri); };
  const baseDo = SE.doAdvice;
  SE.doAdvice = function (a) {
    if (a && a.act && a.act.t === 'addon') return SE.addonInstall(a.act.id, a.act.a);
    if (a && a.act && a.act.t === 'addonOff') return SE.addonRemove(a.act.id, a.act.a);
    return baseDo(a);
  };
})(window.SE);
