/* ============================================================================
 * SILICON EMPIRE - endless future architecture research (data, loaded after era25.js)
 *  After real history runs out (2025), start-up rivals keep improving about 20% a year
 *  (newcos.js NEWCO_PACE), but the research tree used to END, so markets such as
 *  workstations/servers fell further behind every year with nothing left to research.
 *  This adds one speculative architecture generation per year (2027-2076; 2026 is real history): each one
 *  does 25% more work per clock (cpiMult 0.8) and needs the one before it.
 * ==========================================================================*/
(function (SE) {
  const N = 50, NAMES = ['3D-stacked cores', 'Backside power delivery', 'Optical chip-to-chip links', 'Wafer-scale chiplets', 'Near-memory compute',
    '2D-material transistors', 'Cryogenic CMOS', 'Photonic interconnect mesh', 'Spintronic caches', 'Self-optimising microcode'];
  for (let i = 1; i <= N; i++) {
    const tech = NAMES[(i - 1) % NAMES.length], round = Math.floor((i - 1) / NAMES.length);
    SE.RESEARCH.push({
      id: 'fgen' + i, name: 'FUTURE: architecture gen ' + i + ' (' + tech + (round ? ' ' + (round + 1) : '') + ')', cat: 'Architecture',
      cost: Math.round(6e9 * Math.pow(1.12, i - 1)), rp: Math.round(2.5e6 * Math.pow(1.15, i - 1)), days: 180, eng: 24, p: 0.6,
      year: 2026 + i, req: i === 1 ? ['gaa', 'core192'] : ['fgen' + (i - 1)],
      principle: 'Speculative: ' + tech.toLowerCase() + ' lets each core and socket do more work per clock. Rival start-ups improve about 20% a year after real history ends; this keeps pace.',
      gain: 'About 1.25× more work per clock in every product line (taped out in the next revision).',
      diff: 'Extreme', apps: 'Workstations, servers, every product line', lab: 'Advanced packaging', eff: { cpiMult: 0.8 }
    });
  }
})(window.SE);
