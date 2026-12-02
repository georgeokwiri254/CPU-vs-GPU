/* ============================================================================
 * SILICON EMPIRE - research 1987-1988 (loaded after era3.js)
 *  Between the 80386 (1985) and the 486 (1989) the tree had no projects, so a player who
 *  fell behind the 386 had nothing to work on. Real history filled that gap with process
 *  shrinks and faster "steppings" of the same design: the 386 went 16 MHz (1985) →
 *  20 MHz (Feb 1987) → 25 MHz (Apr 1988) → 33 MHz (Apr 1989), and Intel moved from
 *  1.5 µm CHMOS III to 1.0 µm CHMOS IV (1988).
 *  Dates and examples REAL; costs, RP and the size of each gain are SIM.
 * ==========================================================================*/
(function (SE) {
  const R = (o) => SE.RESEARCH.push(o);
  R({ id: 'stepping', name: 'Speed-path tuning & new stepping', cat: 'Circuit', cost: 400000, rp: 3000, days: 110, eng: 4, p: 0.75, year: 1987, req: ['bits32'],
    principle: 'Engineers find the slowest signal paths on the chip (the "critical paths"), resize those transistors and re-route those wires, then make a new mask set (a new "stepping"). Same design, higher clock. Intel shipped a 20 MHz 386 in February 1987 this way.',
    gain: 'Maximum clock ×1.25 (same transistors, small extra power).', diff: 'Medium', apps: 'All CPUs', lab: 'Timing analysis, test lab', eff: { maxKHzMult: 1.25 } });
  R({ id: 'chmos4', name: 'CHMOS IV 1.0 µm process', cat: 'Process', cost: 900000, rp: 6000, days: 170, eng: 6, p: 0.65, year: 1988, req: ['cmos'],
    principle: 'Shrink every transistor from 1.5 µm to 1.0 µm. Smaller transistors switch faster and need less charge, so the same chip runs faster AND cooler. Intel\'s CHMOS IV (1988) carried the 386 to 25 MHz and became the process for the 486.',
    gain: 'Features 1.5 → 1.0 µm: clock ×1.4, about half the power per transistor, defects −20%.', diff: 'Very high', apps: 'All chips', lab: 'New steppers, 1 µm line', eff: { featureUm: 1.0, maxKHzMult: 1.4, defectMult: 0.8 } });
  // the 1989 projects now build on these steps
  const add = (id, req) => { const r = SE.RESEARCH.find(x => x.id === id); if (r && !r.req.includes(req)) r.req = r.req.concat(req); };
  add('submicron', 'chmos4');
  // the clock gain of these two steps (×1.25 × ×1.4 = ×1.75) used to be inside Pipelining's ×2;
  // keep the 1989 total the same, or the player ends up at 35 MHz vs the real 486's 25 MHz
  const pl = SE.RESEARCH.find(x => x.id === 'pipeline');
  if (pl && pl.eff.maxKHzMult === 2) { pl.eff = Object.assign({}, pl.eff, { maxKHzMult: 1.15 }); pl.gain = pl.gain.replace('clock rating ×2', 'clock rating ×1.15 (most of the 1980s clock gain now comes from the 1 µm process and new steppings)'); }
})(window.SE);
