/* ============================================================================
 * SILICON EMPIRE - 🔗 AI superchip (CPU + GPU in one module). Loaded after moretypes.js.
 *  A server CPU and big AI GPUs on one board or package, joined by a fast coherent link so
 *  both share one pool of memory: NVIDIA Grace Hopper GH200 (2023), Grace Blackwell GB200 (2024)
 *  and GB300 (2025), AMD Instinct MI300A (an APU: CPU and GPU chiplets in one package, 2023).
 *  Unlocked by research; sells by units like the other lines and competes in the AI market.
 *  Market size and prices EST.
 * ==========================================================================*/
(function (SE) {
  if (!SE.RESEARCH.some(r => r.id === 'superchip')) SE.RESEARCH.push({
    id: 'superchip', name: 'CPU + GPU superchip (coherent link, shared memory)', cat: 'Architecture', cost: 3000000000, rp: 1200000, days: 280, eng: 20, p: 0.5, year: 2023, req: ['tpu', 'hbm', 'chiplet'],
    principle: 'Put a server CPU and AI GPUs side by side and join them with a link about 7x faster than PCIe, so the GPU can use the CPU\'s large memory as if it were its own. NVIDIA Grace Hopper (2023) and Grace Blackwell GB200 (2024); AMD MI300A puts CPU and GPU chiplets in one package (2023).',
    gain: 'Unlocks the 🔗 AI superchip (CPU + GPU) product line.', diff: 'Extreme', apps: 'AI training clusters, supercomputers', lab: 'AI hardware team', eff: { unlock: 'superchip' }
  });
  if (!SE.PTYPES.some(t => t.id === 'superchip')) SE.PTYPES.push({
    id: 'superchip', icon: '🔗', name: 'AI superchip (CPU + GPU)', unlock: 'superchip', from: 2023, units0: 8000, g: 0.5, price: 40000, die: 5, pack: 12, launch: 2000000000, rivals: 2, look: 'tpu',
    desc: 'A server CPU and AI GPUs on one module with shared memory. Sold to AI clouds by the rack: few units, very high prices.',
    real: 'NVIDIA Grace Hopper GH200 (2023), Grace Blackwell GB200 (2024) and GB300 (2025), AMD Instinct MI300A (2023)'
  });
  // competes in the AI market (desktop-type rivals, like the AI accelerator)
  if (SE.DESK_TYPES) SE.DESK_TYPES.superchip = 1;
  if (SE.MKT_NAMES) SE.MKT_NAMES.superchip = 'AI superchip';
  if (SE.RIV) SE.RIV.superchip = [['NVIDIA', 'Grace Hopper → Grace Blackwell (GB200 / GB300)', 2023, 2100, 1.15], ['AMD', 'Instinct MI300A (CPU + GPU APU)', 2023, 2100, 0.95]];
  if (SE.CFG_KEYS) SE.CFG_KEYS.superchip = ['mem', 'power', 'cool', 'io'];
  const LBL = {
    mem: ['96 GB HBM + 120 GB CPU memory', '192 GB HBM + 480 GB CPU memory', '288 GB HBM3e + 480 GB CPU memory', '384 GB HBM4 + 1.5 TB CPU memory'],
    power: ['1 kW module', '1.2 kW module', '1.4 kW module', '2 kW rack-fed module'],
    cool: ['Big air heatsink', 'Liquid cold plate', 'Fully liquid-cooled tray', 'Rack-scale liquid loop'],
    io: ['Coherent CPU ↔ GPU link', '+ 2 GPU-to-GPU links', '+ 18 links (72-GPU rack)', '+ co-packaged optics']
  };
  const baseLabel = SE.cfgLabel;
  if (baseLabel) SE.cfgLabel = (p, key, lvl) => p.type === 'superchip' && LBL[key] ? LBL[key][Math.max(0, Math.min(3, lvl))] : baseLabel(p, key, lvl);

  if (typeof document === 'undefined' || !window.UI || !window.UI.PROD_PHOTO) return;
  const P = window.UI.PROD_PHOTO; P.superchip = P.superchip || P.tpu;
})(window.SE);
