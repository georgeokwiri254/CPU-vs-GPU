/* ============================================================================
 * SILICON EMPIRE - research 2002-2025 (loaded after era2.js)
 *  Fills the gap between multi-core (2005) and today so the player can keep pace with
 *  real chips (Core 2 Quad, Sandy Bridge, Ryzen, Apple M1, Ryzen 7950X/9950X).
 *  Dates and examples REAL; costs, RP and the size of each gain are SIM, tuned so a
 *  player who researches everything on time stays roughly level with the best real chip.
 * ==========================================================================*/
(function (SE) {
  const R = (o) => SE.RESEARCH.push(o);
  R({ id: 'smt', name: 'Simultaneous multithreading (Hyper-Threading)', cat: 'Architecture', cost: 300000000, rp: 250000, days: 220, eng: 10, p: 0.65, year: 2002, req: ['deeppipe'],
    principle: 'One core runs two programs (threads) at once, filling the gaps when one thread waits for memory. Intel Pentium 4 with Hyper-Threading (2002).',
    gain: 'About 15% more work per clock.', diff: 'High', apps: 'Servers, multitasking', lab: 'Core design team', eff: { cpiMult: 0.85, transistors: 5000000 } });
  R({ id: 'quad', name: 'Four cores (quad-core)', cat: 'Architecture', cost: 600000000, rp: 400000, days: 260, eng: 14, p: 0.6, year: 2007, req: ['multicore', 'nm65'],
    principle: 'Four complete cores share the memory system. Intel Core 2 Quad (January 2007), AMD Phenom (November 2007).',
    gain: 'About 1.7× more total work per clock (programs must use the cores); transistors ×2.', diff: 'Extreme', apps: 'Games, video, servers', lab: 'Multi-core validation', eff: { cpiMult: 0.6, transistorsMult: 2 } });
  R({ id: 'turbo', name: 'Turbo Boost & power gating', cat: 'Circuit', cost: 150000000, rp: 120000, days: 160, eng: 6, p: 0.75, year: 2008, req: ['nm45'],
    principle: 'Switch off idle cores completely and use the saved power to clock the busy ones higher. Intel Nehalem (2008).',
    gain: 'Clock rating ×1.2 when few cores are busy.', diff: 'High', apps: 'Desktops, laptops', lab: 'Power-management firmware', eff: { maxKHzMult: 1.2 } });
  R({ id: 'avx', name: 'AVX 256-bit vector maths', cat: 'Logic', cost: 400000000, rp: 300000, days: 220, eng: 10, p: 0.65, year: 2011, req: ['simd', 'nm45'],
    principle: 'One instruction works on eight numbers at once in 256-bit registers. Intel Sandy Bridge (2011).',
    gain: 'Arithmetic +4: much faster maths, video and science.', diff: 'High', apps: 'Video, science, games', lab: 'Vector unit team', eff: { arith: 4, transistors: 50000000 } });
  R({ id: 'fma', name: 'Fused multiply-add (FMA)', cat: 'Logic', cost: 300000000, rp: 250000, days: 200, eng: 8, p: 0.7, year: 2013, req: ['avx'],
    principle: 'Multiply and add in one step (a × b + c) with one rounding: twice the maths per instruction for AI and science. Intel Haswell (2013), AMD (2012).',
    gain: 'Arithmetic +3.', diff: 'High', apps: 'AI, science, graphics', lab: 'Numerics team', eff: { arith: 3 } });
  R({ id: 'octa', name: 'Eight cores for everyone', cat: 'Architecture', cost: 1200000000, rp: 700000, days: 300, eng: 16, p: 0.55, year: 2017, req: ['quad', 'finfet'],
    principle: 'AMD Ryzen (March 2017) brought eight fast cores to normal desktops at a normal price; Intel followed within a year.',
    gain: 'About 1.8× more total work per clock; transistors ×1.8.', diff: 'Extreme', apps: 'Gaming, streaming, content creation', lab: 'Core complex team', eff: { cpiMult: 0.55, transistorsMult: 1.8 } });
  R({ id: 'avx512', name: 'AVX-512 vectors', cat: 'Logic', cost: 600000000, rp: 400000, days: 240, eng: 10, p: 0.6, year: 2017, req: ['fma'],
    principle: '512-bit registers: sixteen numbers per instruction. Intel Skylake-SP Xeon (2017), AMD Zen 4 (2022).',
    gain: 'Arithmetic +4.', diff: 'High', apps: 'Servers, AI, science', lab: 'Vector unit team', eff: { arith: 4, transistors: 100000000 } });
  R({ id: 'wide', name: 'Very wide out-of-order cores', cat: 'Architecture', cost: 2000000000, rp: 1000000, days: 320, eng: 18, p: 0.5, year: 2020, req: ['octa', 'euv7'],
    principle: 'Decode eight instructions per clock and keep hundreds in flight. Apple M1 "Firestorm" cores (November 2020) beat desktop chips while using a fraction of the power.',
    gain: 'About 1.4× more work per clock.', diff: 'Extreme', apps: 'Laptops, desktops', lab: 'Huge simulation farm', eff: { cpiMult: 0.7 } });
  R({ id: 'nm5', name: '5 nm EUV process', cat: 'Process', cost: 5000000000, rp: 1500000, days: 320, eng: 18, p: 0.5, year: 2020, req: ['euv7'],
    principle: 'More layers printed with EUV and denser cells. TSMC N5 went into the Apple A14 and M1 (2020).',
    gain: 'Features 5 nm, 0.7 V, clock ×1.25, transistors ×1.8.', diff: 'Extreme', apps: 'All chips', lab: 'EUV scanners', eff: { featureUm: 0.005, voltage: 0.7, maxKHzMult: 1.25, transistorsMult: 1.8, defectMult: 0.9 } });
  R({ id: 'core16', name: '16 cores on chiplets', cat: 'Architecture', cost: 2000000000, rp: 1000000, days: 300, eng: 16, p: 0.55, year: 2022, req: ['chiplet', 'octa'],
    principle: 'Two 8-core chiplets plus an I/O die in one package: 16 cores on a desktop socket. AMD Ryzen 9 7950X (September 2022).',
    gain: 'About 2× more total work per clock.', diff: 'Extreme', apps: 'Workstations, content creation', lab: 'Advanced packaging', eff: { cpiMult: 0.5 } });
  // many-core SERVER chips (2026-12-03): rival EPYC/Xeon chips had 64-192 cores and nothing in the tree matched them.
  // Per-market speed grading (permarket.js) keeps desktop lines at most 15% above desktop rivals, so these mostly lift server/data-center lines.
  R({ id: 'core64', name: '64-core server chiplets', cat: 'Architecture', cost: 3000000000, rp: 1200000, days: 300, eng: 18, p: 0.55, year: 2019, req: ['chiplet', 'octa'],
    principle: 'Eight 8-core chiplets around one I/O die: 64 cores in one server socket. AMD EPYC 7002 "Rome" (August 2019).',
    gain: 'About 2.5× more total work per clock (servers).', diff: 'Extreme', apps: 'Cloud servers, data centers', lab: 'Advanced packaging', eff: { cpiMult: 0.4 } });
  R({ id: 'core96', name: '96-core server CPUs', cat: 'Architecture', cost: 4000000000, rp: 1500000, days: 320, eng: 20, p: 0.5, year: 2022, req: ['core64', 'euv7'],
    principle: 'Twelve 8-core chiplets with DDR5 and PCIe 5. AMD EPYC 9004 "Genoa" (November 2022).',
    gain: 'About 2× more total work per clock (servers).', diff: 'Extreme', apps: 'Cloud servers, data centers', lab: 'Advanced packaging', eff: { cpiMult: 0.5 } });
  R({ id: 'core192', name: '192 dense cores per socket', cat: 'Architecture', cost: 5000000000, rp: 2000000, days: 340, eng: 22, p: 0.45, year: 2024, req: ['core96', 'nm3'],
    principle: 'Compact "c" cores packed 16 to a chiplet: 192 cores in one socket. AMD EPYC 9005 "Turin Dense" (October 2024).',
    gain: 'About 1.7× more total work per clock (servers).', diff: 'Extreme', apps: 'Cloud servers, AI hosts', lab: 'Advanced packaging', eff: { cpiMult: 0.6 } });
  R({ id: 'amx', name: 'Matrix extensions (AMX / SME)', cat: 'Logic', cost: 1000000000, rp: 600000, days: 260, eng: 12, p: 0.6, year: 2023, req: ['avx512'],
    principle: 'Tile registers and matrix-multiply units inside the CPU for AI inference. Intel Sapphire Rapids AMX (2023), Arm SME (Apple M4, 2024).',
    gain: 'Arithmetic +6 (AI and maths).', diff: 'Extreme', apps: 'AI inference, science', lab: 'AI hardware team', eff: { arith: 6 } });
  R({ id: 'nm3', name: '3 nm process', cat: 'Process', cost: 8000000000, rp: 2000000, days: 340, eng: 20, p: 0.45, year: 2023, req: ['nm5'],
    principle: 'The last generation of FinFETs. TSMC N3 in the Apple A17 Pro and M3 (2023).',
    gain: 'Features 3 nm, clock ×1.08, transistors ×1.6.', diff: 'Extreme', apps: 'All chips', lab: 'EUV + new materials', eff: { featureUm: 0.003, maxKHzMult: 1.08, transistorsMult: 1.6, defectMult: 0.95 } });
  R({ id: 'gaa', name: '2 nm gate-all-around transistors', cat: 'Process', cost: 12000000000, rp: 3000000, days: 360, eng: 22, p: 0.4, year: 2025, req: ['nm3'],
    principle: 'The gate wraps all the way around stacked silicon nanosheets: better control at tiny sizes. TSMC N2 and Intel 18A started production in late 2025.',
    gain: 'Features 2 nm, 0.65 V, clock ×1.08, transistors ×1.3.', diff: 'Extreme', apps: 'All chips', lab: 'Nanosheet line', eff: { featureUm: 0.002, voltage: 0.65, maxKHzMult: 1.08, transistorsMult: 1.3 } });
  const V = (o) => SE.RIVAL_CPUS.push(Object.assign({ clocksPerCycle: 1, prov: 'REAL specs, EST price' }, o));
  V({ id: 'r9950', name: 'AMD Ryzen 9 9950X', maker: 'AMD', date: '2024-08-15', bits: 64, kHz: 4300000, avgCycles: 0.026, regs: 32, arith: 28, transistors: 16600000000, feature: 0.004, price: 649, appeal: 1.4, note: '16 Zen 5 cores, full-width AVX-512.' });
})(window.SE);
